#define _WIN32_WINNT 0x0A00
#include <windows.h>
#include <setupapi.h>
#include <cfgmgr32.h>
#include <hidsdi.h>
#include <winioctl.h>
#include <initguid.h>
#include <devpkey.h>
#include <stdio.h>
#include "target.h"
#define CAP 1024
static BOOL nl, sameVersion;
static const GUID disk={0x53f56307,0xb6bf,0x11d0,{0x94,0xf2,0,0xa0,0xc9,0x1e,0xfb,0x8b}};
static const WCHAR *title=L"Steam Controller for Windows 1.3.1";
static int dialog(const WCHAR*en,const WCHAR*du,UINT flags){
 return MessageBoxW(NULL,nl?du:en,title,flags|MB_SETFOREGROUND|MB_TOPMOST);
}
// Match the physical USB device, never its HID, storage or composite child.
static BOOL location(DEVINST dn,WCHAR *out){
 for(int i=0;i<10;i++){
  WCHAR id[512]={0};
  if(CM_Get_Device_IDW(dn,id,512,0)!=CR_SUCCESS)return FALSE;
  CharUpperBuffW(id,lstrlenW(id));
  if(!wcsncmp(id,L"USB\\VID_",8)&&!wcsstr(id,L"&MI_")){
   DEVPROPTYPE type;ULONG n=CAP*sizeof(WCHAR);
   if(CM_Get_DevNode_PropertyW(dn,&DEVPKEY_Device_LocationPaths,&type,(PBYTE)out,&n,0)!=CR_SUCCESS||
      type!=DEVPROP_TYPE_STRING_LIST||!out[0])return FALSE;
   out[CAP-1]=0;return wcsstr(out,L"USB(")!=NULL;
  }
  DEVINST p;if(CM_Get_Parent(&p,dn,0)!=CR_SUCCESS)break;dn=p;
 }
 return FALSE;
}
static BOOL number(HANDLE h,DWORD *v){
 STORAGE_DEVICE_NUMBER sn;DWORD got;
 if(!DeviceIoControl(h,IOCTL_STORAGE_GET_DEVICE_NUMBER,NULL,0,&sn,sizeof sn,&got,NULL)||sn.DeviceType!=FILE_DEVICE_DISK)return FALSE;
 *v=sn.DeviceNumber;return TRUE;
}
static HANDLE findDevice(BOOL isDisk,DWORD num,WCHAR*path,BOOL verify){
 GUID g=disk;if(!isDisk)HidD_GetHidGuid(&g);
 HDEVINFO set=SetupDiGetClassDevsW(&g,NULL,NULL,DIGCF_PRESENT|DIGCF_DEVICEINTERFACE);
 HANDLE chosen=INVALID_HANDLE_VALUE;if(set==INVALID_HANDLE_VALUE)return chosen;
 SP_DEVICE_INTERFACE_DATA iface={.cbSize=sizeof iface};
 for(DWORD i=0;SetupDiEnumDeviceInterfaces(set,NULL,&g,i,&iface);i++){
  SP_DEVINFO_DATA info={.cbSize=sizeof info};DWORD size=0;
  SetupDiGetDeviceInterfaceDetailW(set,&iface,NULL,0,&size,NULL);
  if(size<sizeof(SP_DEVICE_INTERFACE_DETAIL_DATA_W))continue;
  PSP_DEVICE_INTERFACE_DETAIL_DATA_W d=calloc(1,size);if(!d)break;
  d->cbSize=sizeof *d;
  BOOL ok=SetupDiGetDeviceInterfaceDetailW(set,&iface,d,size,NULL,&info);
  if(ok&&!isDisk){
   CharLowerBuffW(d->DevicePath,lstrlenW(d->DevicePath));
   ok=wcsstr(d->DevicePath,L"vid_045e&pid_0e60")||wcsstr(d->DevicePath,L"vid_28de&pid_130");
  }
  HANDLE h=ok?CreateFileW(d->DevicePath,isDisk?0:GENERIC_READ|GENERIC_WRITE,FILE_SHARE_READ|FILE_SHARE_WRITE,NULL,OPEN_EXISTING,0,NULL):INVALID_HANDLE_VALUE;free(d);
  if(h==INVALID_HANDLE_VALUE)continue;
  if(isDisk){DWORD dn;ok=number(h,&dn)&&dn==num;}
  else{
   PHIDP_PREPARSED_DATA prep;ok=FALSE;
   if(HidD_GetPreparsedData(h,&prep)){
    HIDP_CAPS caps;BYTE state[61]={7},cfg[61]={9};
    ok=HidP_GetCaps(prep,&caps)==HIDP_STATUS_SUCCESS&&caps.UsagePage==0xff53&&caps.Usage==1&&caps.FeatureReportByteLength==61&&
     HidD_GetFeature(h,state,61)&&!memcmp(state+1,"SC13",4); 
    if(ok){
     BOOL current=HidD_GetFeature(h,cfg,61)&&cfg[57]==1;
     if(verify)ok=current;
     else sameVersion=current;
    }
    HidD_FreePreparsedData(prep);
   }
  }
  WCHAR loc[CAP]={0};
  if(!ok||!location(info.DevInst,loc)||((isDisk||verify)&&path[0]&&lstrcmpiW(path,loc))){CloseHandle(h);continue;}
  if(chosen!=INVALID_HANDLE_VALUE){CloseHandle(h);CloseHandle(chosen);chosen=INVALID_HANDLE_VALUE;break;}
  if(!path[0]||(!isDisk&&!verify))lstrcpyW(path,loc);
  chosen=h;
 }
 SetupDiDestroyDeviceInfoList(set);return chosen;
}

static HWND progress;
static UINT autoMsg;
static WNDPROC originalProc;
static DWORD initialMask,dfuBit;
static LRESULT CALLBACK progressProc(HWND w,UINT msg,WPARAM wp,LPARAM lp){
 // Windows supplies no documented drive identity here. Limit the response
 // to the foreground countdown for one newly verified UF2 drive.
 if(autoMsg && msg==autoMsg && w==GetForegroundWindow() &&
    during_arrival(GetLogicalDrives()&~initialMask,dfuBit))return TRUE;
 return CallWindowProcW(originalProc,w,msg,wp,lp);
}
static void stage(const WCHAR*en,const WCHAR*du){
 if(!progress){
  progress=CreateWindowExW(WS_EX_TOPMOST|WS_EX_TOOLWINDOW,L"STATIC",L"",
   WS_POPUP|WS_BORDER|SS_CENTER|SS_CENTERIMAGE|WS_VISIBLE,
   (GetSystemMetrics(SM_CXSCREEN)-520)/2,(GetSystemMetrics(SM_CYSCREEN)-105)/2,
   520,105,NULL,NULL,GetModuleHandleW(NULL),NULL);
  if(progress){
   autoMsg=RegisterWindowMessageW(L"QueryCancelAutoPlay");
   originalProc=(WNDPROC)SetWindowLongPtrW(progress,GWLP_WNDPROC,(LONG_PTR)progressProc);
  }
 }
 if(progress){SetWindowTextW(progress,nl?du:en);UpdateWindow(progress);}
}
static void pauseUI(void){
 MSG msg;while(PeekMessageW(&msg,NULL,0,0,PM_REMOVE)){TranslateMessage(&msg);DispatchMessageW(&msg);}
 Sleep(200);
}
static void waitForDrive(void){
 DWORD start=GetTickCount();unsigned shown=0;
 for(;;){
  unsigned left=remaining_seconds(GetTickCount()-start);
  if(!left)break;
  if(left!=shown){
   WCHAR label[160];
   swprintf(label,160,nl?L"1/3    Station herkend. Kopiëren begint over %u s.":L"1/3    Drive detected. Copy starts in %u s.",left);
   stage(label,label);shown=left;
  }
  MSG msg;while(PeekMessageW(&msg,NULL,0,0,PM_REMOVE)){TranslateMessage(&msg);DispatchMessageW(&msg);}
  MsgWaitForMultipleObjects(0,NULL,FALSE,40,QS_ALLINPUT);
 }
 dfuBit=0;
}
static int fail(const WCHAR*en,const WCHAR*du){
 if(progress)DestroyWindow(progress);
 dialog(en,du,MB_OK|MB_ICONWARNING);return 1;
}
typedef struct {WCHAR volume[CAP];char info[4096];int valid,index;} Target;
static BOOL inspect(int i,Target *t){
 WCHAR root[]=L"A:\\",file[CAP];root[0]='A'+i;
 if(GetDriveTypeW(root)!=DRIVE_REMOVABLE)return FALSE;
 if(!GetVolumeNameForVolumeMountPointW(root,t->volume,CAP))return FALSE;
 swprintf(file,CAP,L"%lsINFO_UF2.TXT",t->volume);
 HANDLE h=CreateFileW(file,GENERIC_READ,FILE_SHARE_READ|FILE_SHARE_WRITE|FILE_SHARE_DELETE,NULL,OPEN_EXISTING,FILE_FLAG_OPEN_REPARSE_POINT,NULL);
 if(h==INVALID_HANDLE_VALUE)return FALSE;
 DWORD got=0;BOOL ok=ReadFile(h,t->info,sizeof t->info-1,&got,NULL);CloseHandle(h);
 if(!ok||!got)return FALSE;
 t->info[got]=0;t->index=i;t->valid=compatible_info(t->info);return TRUE;
}
static BOOL port(Target *t,WCHAR *loc){
 WCHAR path[CAP];lstrcpyW(path,t->volume);path[lstrlenW(path)-1]=0;
 HANDLE h=CreateFileW(path,0,FILE_SHARE_READ|FILE_SHARE_WRITE,NULL,OPEN_EXISTING,0,NULL);
 if(h==INVALID_HANDLE_VALUE)return FALSE;
 DWORD num;BOOL ok=number(h,&num);CloseHandle(h);if(!ok)return FALSE;
 h=findDevice(TRUE,num,loc,FALSE);if(h==INVALID_HANDLE_VALUE)return FALSE;CloseHandle(h);
 return TRUE;
}
static int scan(DWORD drives,Target *out){
 int count=0;
 for(int i=0;i<26;i++)if(drives&(1u<<i)){
  Target v={0};if(inspect(i,&v)){*out=v;count++;}
 }
 return count;
}
int WINAPI wWinMain(HINSTANCE inst,HINSTANCE prev,LPWSTR args,int show){
 SetErrorMode(SEM_FAILCRITICALERRORS);
 nl=wcsstr(args,L"scw-update://nl")!=NULL||!wcscmp(args,L"nl");
 HANDLE lock=CreateMutexW(NULL,FALSE,L"Local\\SCWUpdater131");
 if(!lock||GetLastError()==ERROR_ALREADY_EXISTS)return fail(L"Updater already running. Check the other window.",L"Updater al actief. Controleer het andere venster.");
 stage(L"Looking for the puck or its DFU drive...",L"Puck of DFU-station zoeken...");
 HRSRC res=FindResourceW(inst,MAKEINTRESOURCEW(101),RT_RCDATA);
 DWORD len=res?SizeofResource(inst,res):0;
 const BYTE*payload=res?LockResource(LoadResource(inst,res)):NULL;
 if(!payload||!valid_app(payload,len))return fail(L"Invalid firmware resource.",L"Ongeldige firmware in de updater.");
 WCHAR loc[CAP]={0};Target target={0};
 HANDLE puck=findDevice(FALSE,0,loc,FALSE);
 BOOL recovery=puck==INVALID_HANDLE_VALUE,confirmed=FALSE;
 DWORD before=GetLogicalDrives();
 if(!before)return fail(L"Cannot enumerate drives.",L"Stations niet beschikbaar.");
 if(!recovery){
  int choice=sameVersion?
   dialog(L"Firmware 1.3.1 is already installed. Flash it again? Yes writes the full firmware to the puck. No leaves it unchanged.",L"Firmware 1.3.1 staat al op de puck. Opnieuw flashen? Met Ja schrijf je de volledige firmware opnieuw. Met Nee blijft alles ongewijzigd.",MB_YESNO|MB_DEFBUTTON2|MB_ICONQUESTION):
   dialog(L"Install or reflash firmware 1.3.1? Close Steam and keep the puck connected.",L"Firmware 1.3.1 installeren of opnieuw flashen? Sluit Steam en laat de puck aangesloten.",MB_YESNO|MB_DEFBUTTON2|MB_ICONQUESTION);
  if(choice!=IDYES){CloseHandle(puck);return 0;}
  before=GetLogicalDrives();BYTE cmd[61]={9,'S','C','W',9};
  if(!before){CloseHandle(puck);return fail(L"Drive list unavailable.",L"Stations niet beschikbaar.");}
  if(progress)SetForegroundWindow(progress);
  // The device can disappear before Windows acknowledges SetFeature.
  HidD_SetFeature(puck,cmd,sizeof cmd);CloseHandle(puck);
 }else loc[0]=0;
 stage(L"1/3    Waiting for the UF2 drive...",L"1/3    Wachten op het UF2-station...");
 BOOL found=FALSE,matched=FALSE;
 for(unsigned tries=0;tries<(recovery?25:225);tries++){
  if(tries)pauseUI();
  DWORD mask=GetLogicalDrives()&~(recovery?0:before);
  int count=scan(mask,&target);
  if(count>1)goto ambiguous;
  if(!count)continue;
  found=TRUE;
  if(!target.valid||(recovery&&target.valid!=1))goto incompatible;
  matched=port(&target,loc);
  if(matched||recovery)break;
 }
 if(!found)return fail(L"No UF2 drive detected. If INFO_UF2.TXT is now visible, run Upgrade again. Nothing copied.",L"Geen UF2-station gevonden. Zie je nu INFO_UF2.TXT? Start de upgrade opnieuw. Niets gekopieerd.");
 if(recovery){
  WCHAR prompt[600];
  swprintf(prompt,600,nl?L"Station %lc: staat al in DFU. Is dit jouw nRF52840 Pro Micro-puck met applicatiestart 0x26000? Bevestig alleen als je dit zeker weet. Firmware 1.3.1 (opnieuw) flashen?":L"Drive %lc: is already in DFU. Is this your nRF52840 Pro Micro puck with application start 0x26000? Only confirm if certain. Flash 1.3.1 even if already installed?",'A'+target.index);
  if(dialog(prompt,prompt,MB_YESNO|MB_DEFBUTTON2|MB_ICONQUESTION)!=IDYES)return 0;
  confirmed=TRUE;
 }else if(!matched)return fail(L"USB port could not be matched. Leave the puck in DFU and run Upgrade again to confirm the drive.",L"USB-poort niet herkend. Laat de puck in DFU en start de upgrade opnieuw om het station te bevestigen.");
 if(!recovery&&matched){
  initialMask=before;dfuBit=1u<<target.index;
 }
 waitForDrive();
 Target check={0};
 if(scan(GetLogicalDrives()&~(recovery?0:before),&check)!=1||check.index!=target.index||
    lstrcmpiW(check.volume,target.volume)||strcmp(check.info,target.info)||
    !allow_copy(check.valid,recovery,confirmed,matched&&port(&check,loc),0))goto ambiguous;
 stage(L"2/3    Copying firmware. Keep the puck connected.",L"2/3    Firmware kopiëren. Laat de puck aangesloten.");
 WCHAR file[CAP];HANDLE f=INVALID_HANDLE_VALUE;DWORD openError=0;
 // An existing copy must never be overwritten. Use a fresh FAT 8.3 name.
 DWORD seed=GetTickCount();
 for(unsigned attempt=0;attempt<32;attempt++){
  swprintf(file,CAP,L"%lsSC%06lX.UF2",target.volume,(seed+attempt)&0xffffffUL);
  f=CreateFileW(file,GENERIC_WRITE,FILE_SHARE_READ,NULL,CREATE_NEW,FILE_FLAG_WRITE_THROUGH|FILE_FLAG_OPEN_REPARSE_POINT,NULL);
  if(f!=INVALID_HANDLE_VALUE)break;
  openError=GetLastError();
  if(openError!=ERROR_FILE_EXISTS&&openError!=ERROR_ALREADY_EXISTS)break;
 }
 if(f==INVALID_HANDLE_VALUE){
  WCHAR msg[256];swprintf(msg,256,nl?L"Kan geen UF2 maken op %lc: (Windows %lu).":L"Cannot create UF2 on %lc: (Windows %lu).",'A'+target.index,openError);
  return fail(msg,msg);
 }
 DWORD total=0,err=0;
 while(total<len){
  DWORD n=len-total>16384?16384:len-total,put=0;
  if(!WriteFile(f,payload+total,n,&put,NULL)){err=GetLastError();break;}
  if(put!=n){total+=put;err=ERROR_WRITE_FAULT;break;}
  total+=put;
 }
 DWORD flushError=0;
 if(total==len&&!err&&!FlushFileBuffers(f))flushError=GetLastError();
 CloseHandle(f);
 stage(L"3/3    Checking firmware after restart...",L"3/3    Firmware controleren na de herstart...");
 if(can_verify(total,len,err,flushError)&&matched)for(unsigned j=0;j<125;j++){
  pauseUI();HANDLE h=findDevice(FALSE,0,loc,TRUE);
  if(h!=INVALID_HANDLE_VALUE){CloseHandle(h);DestroyWindow(progress);
   dialog(L"Firmware 1.3.1 is running. The temporary USB drive disconnected during restart.",
          L"Firmware 1.3.1 is actief. Het tijdelijke USB-station verdween tijdens de herstart.",MB_OK|MB_ICONINFORMATION);
   return 0;}
 }
 if(flushError&&can_verify(total,len,err,flushError))return fail(
 L"All bytes sent, but the DFU drive disconnected before final confirmation. Reconnect and check the firmware version on Dashboard.",
 L"Alle bytes verstuurd, maar het DFU-station verdween voor de bevestiging. Verbind opnieuw en controleer de firmwareversie op het dashboard.");
 if(flushError&&!err)err=flushError;
 if(err||total!=len){
  WCHAR msg[256];swprintf(msg,256,nl?L"Kopie niet bevestigd (%lu/%lu bytes, Windows %lu). Controleer Dashboard.":L"Copy unconfirmed (%lu/%lu bytes, Windows %lu). Check Dashboard.",total,len,err);
  return fail(msg,msg);
 }
 return fail(L"File sent. Version not verified. Reconnect and check Dashboard.",L"Bestand verstuurd. Versie niet bevestigd. Verbind opnieuw en controleer Dashboard.");
ambiguous:
 return fail(L"Drive changed or multiple UF2 drives detected. Nothing copied.",L"Station gewijzigd of meerdere UF2-stations gevonden. Niets gekopieerd.");
incompatible:
 return fail(L"Check INFO_UF2.TXT. Expected nRF52840 with S140 6.1.1 or 6.1.2. Nothing copied.",L"Controleer INFO_UF2.TXT. Verwacht nRF52840 met S140 6.1.1 of 6.1.2. Niets gekopieerd.");
}
