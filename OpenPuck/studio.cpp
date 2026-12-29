#include <Arduino.h>
#include "studio.h"
#include "measure.h"
#include "config.h"
#include "radio.h"
#include "rf_link.h"
#include "bonds.h"
#include "haptics.h"
#include "usb_mount.h"
#include "fault_diag.h"
#include "triton.h"
#include "xinput_pc_mouse.h"
#include <Adafruit_LittleFS.h>
#include <InternalFileSystem.h>
#include <algorithm>
using namespace Adafruit_LittleFS_Namespace;
// 0..8 maps/flags. 9..16 sleep, rumble, speed. 17..20 click thresholds in 100s.
// 21..30 sticks, triggers. 31..34 centers biased by 128. 35..46 reserved (ignored on import).
//  47..50 motion options. 51 RF power.
uint8_t sc[56]={7,8,7,8,227,0,1,1,1,10,1,100,0,64,64,16,0,30,17,30,17,0,0,100,100,100,100,0,0,100,100,128,128,128,128};
static Measure m;
uint32_t rumbleFails=0,rumbleRestored=0;
bool lowerPower=false;
static uint8_t trail[120],cursor;
static int goodSignal;
static uint8_t reports[7][60],command[60];
static volatile uint8_t pending;
static int selected=-1;
static uint32_t lastSeen,losses,rejoin,lostAt,planned,lastSample,baseRecover;
static bool online;
extern "C" char* _sbrk(int);
extern "C" unsigned char __HeapLimit[];
static uint16_t p95,p99;
static void w16(uint8_t*p,uint16_t v){memcpy(p,&v,2);}
static void w32(uint8_t*p,uint32_t v){memcpy(p,&v,4);}
static void syncSettings(){
 auto &x=g_type[ET_XBOX];
 memcpy(sc,x.back,4);sc[4]=x.qamMap;sc[5]=x.abSwap;sc[6]=x.padHaptics;sc[7]=x.rumble;sc[8]=g_persistMode;
 sc[10]=g_suspendOff;sc[11]=g_rumbleScale/2;sc[12]=g_rumbleStyle;
}
static bool valid(const uint8_t*v){
 for(int i=0;i<4;i++)if(v[i]>20||(v[i]>15&&v[i]<19))return false;
 for(int i=5;i<=8;i++)if(v[i]>1)return false;
 if(v[4]>231||v[9]<5||v[9]>60||v[10]>1||v[11]<5||v[11]>250||v[12]>6||!v[13]||!v[14]||!v[15]||v[15]>64||v[16]>1)return false;
 for(int i=0;i<2;i++)if(!v[18+i*2]||v[17+i*2]<=v[18+i*2]||v[21+i]>=v[23+i]||v[23+i]>100||!v[25+i]||v[25+i]>200||v[27+i]>=v[29+i]||v[29+i]>100)return false;
 return v[51]<=2&&v[47]<=1&&v[48]<=1&&v[49]<=1&&v[50]<=1;
}
void scLoad(){
 File f(InternalFS);uint8_t tmp[56];
 if(f.open("/studio13",FILE_O_READ)){
  if(f.read(tmp,56)==56&&valid(tmp))memcpy(sc,tmp,56);
  f.close();
 }
 memset(sc+35,0,12);syncSettings();lowerPower=sc[51]==1;
 CoreDebug->DEMCR|=CoreDebug_DEMCR_TRCENA_Msk;DWT->CTRL|=DWT_CTRL_CYCCNTENA_Msk;
}
static bool commit(uint8_t*v){
 memset(v+35,0,12);if(!valid(v))return false;
 if(!memcmp(v,sc,56))return true;
 InternalFS.remove("/studio.tmp");File f(InternalFS);
 if(!f.open("/studio.tmp",FILE_O_WRITE))return false;
 bool ok=f.write(v,56)==56;f.close();
 if(!ok||!InternalFS.rename("/studio.tmp","/studio13"))return false;
 auto &x=g_type[ET_XBOX];memcpy(x.back,v,4);x.qamMap=v[4];x.abSwap=v[5];x.padHaptics=v[6];x.rumble=v[7];
 g_persistMode=v[8];g_suspendOff=v[10];g_rumbleScale=v[11]*2;g_rumbleStyle=v[12];
 memcpy(sc,v,56);applyActiveType();saveCfg();return true;
}
void scInput(int slot,const uint8_t*r,unsigned len){
 if(slot<0||slot>=NSLOT||len<28)return;
 uint32_t now=DWT->CYCCNT;
 if(selected!=slot&&selected>=0&&millis()-lastSeen<300)return;
 selected=slot;lastSeen=millis();m.arrival(now);
 auto p=reports[3];memcpy(p,r,len>48?48:len);
 auto q=XinputPc::readPressure(r,len);w16(p+48,q.left);w16(p+50,q.right);w32(p+52,btnsOf(r));
}
void scQueue(bool fresh){m.queue(fresh&&millis()-lastSeen<100);}
void scSubmit(bool neutral){m.submit(neutral,DWT->CYCCNT);}
void scDone(bool ok){m.finish(ok,DWT->CYCCNT);}
void scCancel(){m.busy=m.waiting=false;}
static uint16_t get(uint8_t id,hid_report_type_t t,uint8_t*b,uint16_t n){
 if(id<7||id>13||t!=HID_REPORT_TYPE_FEATURE||n<60)return 0;
 memcpy(b,reports[id-7],60);return 60;
}
static void set(uint8_t id,hid_report_type_t t,const uint8_t*b,uint16_t n){
 if(id!=9||n!=60||t!=HID_REPORT_TYPE_FEATURE||pending||memcmp(b,"SCW",3)||!b[3])return;
 memcpy(command,b,60);__DMB();pending=b[3];
}
void scBind(Adafruit_USBD_HID&hid){hid.setReportCallback(get,set);}
static void percentiles(){
 static uint16_t tmp[128];taskENTER_CRITICAL();unsigned n=m.used;memcpy(tmp,m.hist,n*2);taskEXIT_CRITICAL();
 if(n){std::sort(tmp,tmp+n);p95=tmp[(95*n+99)/100-1];p99=tmp[(99*n+99)/100-1];}
}
// Single-slot deletion. Verify the record still matches the on-screen selection.
// Prepare and read back a complete replacement before atomically renaming.
static bool forgetSlot(uint8_t idx,const uint8_t *uuid){
 if(idx>=NSLOT||!g_slot[idx].used||memcmp(uuid,g_slot[idx].rec,8))return false;
 uint8_t image[NSLOT*25]={},check[NSLOT*25]={};
 for(unsigned i=0;i<NSLOT;i++)if(i!=idx&&g_slot[i].used){
  image[25*i]=1;memcpy(image+25*i+1,g_slot[i].rec,24);
 }
 const char *path="/remove.tmp";
 InternalFS.remove(path);File f(InternalFS);
 if(!f.open(path,FILE_O_WRITE))return false;
 bool ok=f.write(image,sizeof image)==sizeof image;f.close();
 if(!ok||!f.open(path,FILE_O_READ))return false;
 ok=f.read(check,sizeof check)==sizeof check&&!memcmp(image,check,sizeof image);f.close();
 if(!ok||g_dirty||!g_slot[idx].used||memcmp(uuid,g_slot[idx].rec,8))return false;
 for(unsigned i=0;i<NSLOT;i++)if(i!=idx&&(g_slot[i].used!=bool(image[i*25])||
   (g_slot[i].used&&memcmp(image+i*25+1,g_slot[i].rec,24))))return false;
 if(!InternalFS.rename(path,"/bonds.bin"))return false;
 modeSwitchReboot(255);return true;
}
void scTask(){
 static uint32_t tick;static uint8_t ack;
 auto now=millis();
 if(!pending&&now-tick<100)return;
 tick=now;
 if(pending){
  __DMB();uint8_t op=pending;
  if(op==11&&command[13]==0xD1&&!forgetSlot(command[4],command+5))ack=3;
  if(op==1)ack=commit(command+4)?1:2;
  if(op==2){taskENTER_CRITICAL();m=Measure{};taskEXIT_CRITICAL();losses=rejoin=planned=p95=p99=0;baseRecover=g_rfStallRecover;rumbleFails=rumbleRestored=cursor=0;memset(trail,0,120);memset(reports[4],0,120);}
  if(op>=3&&op<=5)scTest(op-3);
  if(op==6)hapticSendShutdown();
  if(op==7||op==8)modeSwitchReboot(op-7);
  if(op==9){delay(20);enterUf2Dfu();}
  if(op==10)modeSwitchReboot(g_usbMode);
  pending=0;
 }
 bool up=selected>=0&&g_connReplyMs[selected]&&now-g_connReplyMs[selected]<300;
 if(up!=online){
  if(up&&lostAt){rejoin=now-lostAt;lostAt=0;}
  if(!up){lostAt=now;g_battery[selected]=0;g_batteryState[selected]=0;if(tud_suspended())planned++;else losses++;memset(reports[3],0,60);}
  online=up;
 }
 if(now-lastSample>=1000){lastSample=now;percentiles();
  uint8_t db=up?g_linkRssi[selected]:0;
  trail[cursor]=db;cursor=(cursor+1)%120;
  for(unsigned i=0;i<120;i++)reports[4+i/60][i%60]=trail[(cursor+i)%120];
  if(sc[51]==2){
   if(!db||db>66||g_norxps>3){goodSignal=0;lowerPower=false;}
   else if(db<51){if(goodSignal<15)goodSignal++;if(goodSignal>=15)lowerPower=true;}
   else goodSignal=0;
  }else lowerPower=sc[51]==1;
  if(NRF_RADIO->STATE==RADIO_STATE_STATE_Disabled)NRF_RADIO->TXPOWER=lowerPower?4:8;
}
 uint8_t a[60]={},b[60]={};memcpy(a,"SC13",4);
 a[4]=g_usbMode;a[5]=up;a[6]=up?g_battery[selected]:0;a[7]=up?g_batteryState[selected]:0;
 a[8]=up?g_linkRssi[selected]:0;a[9]=g_sessCh;a[10]=bondedSlotCount();a[11]=selected+1;
 w32(a+12,now);w16(a+16,g_pollsps);w16(a+18,g_newps);w16(a+20,g_crcps);w16(a+22,g_norxps);
 w32(a+24,losses);w32(a+28,rejoin);w32(a+32,planned);w16(a+36,g_rfStallRecover-baseRecover);
 w16(a+38,faultDiagUsbdStackFree());w16(a+40,faultDiagLoopStackFree());a[42]=ack;a[43]=g_qos;
 a[44]=(NRF_RADIO->TXPOWER&255);a[45]=g_loopWorst;w16(a+46,g_loopPeriodUs);
 for(unsigned i=0;i<4;i++){a[48+3*i]=g_connReplyMs[i]&&now-g_connReplyMs[i]<300;a[49+3*i]=g_battery[i];a[50+3*i]=g_linkRssi[i];}
 taskENTER_CRITICAL();uint32_t n=m.n;uint64_t q=m.sum,d=m.total;
 w32(b,n);w32(b+8,m.peak);w32(b+16,m.totalPeak);w32(b+20,m.merged);w32(b+24,m.errors);
 w32(b+28,m.jitter);w32(b+32,m.peakGap);w32(b+36,m.frames);taskEXIT_CRITICAL();
 w32(b+44,rumbleFails);w32(b+48,rumbleRestored);b[52]=faultDiagHangStage();b[53]=faultDiagReason();
 w32(b+54,(uintptr_t)__HeapLimit-(uintptr_t)_sbrk(0));
 w32(b+4,n?q/n:0);w32(b+12,n?d/n:0);w16(b+40,p95);w16(b+42,p99);
 syncSettings();
 taskENTER_CRITICAL();memcpy(reports[0],a,60);memcpy(reports[1],b,60);memcpy(reports[2],sc,56);
 reports[2][56]=1; // 1.3 patch level
 uint8_t* paired=reports[6];memset(paired,0,60);
 for(unsigned i=0;i<NSLOT;i++)if(g_slot[i].used){
  paired[0]|=1u<<i;memcpy(paired+1+i*8,g_slot[i].rec,8);
 }
 taskEXIT_CRITICAL();
}
