#pragma once
#include <string.h>
#include <stdint.h>
#include <ctype.h>
static int compatible_info(const char* text){
 char norm[4096];size_t n=0;
 for(;*text&&n+1<sizeof norm;text++){
  unsigned char ch=(unsigned char)*text;
  if(ch==' '||ch=='\t'||ch=='\r')continue;
  norm[n++]=(char)tolower(ch);
 }
 norm[n]=0;
 if(!strstr(norm,"uf2bootloader")||!strstr(norm,"board-id:")||
    !strstr(norm,"52840")||strstr(norm,"52833")||strstr(norm,"52832"))return 0;
 const char* sd=strstr(norm,"softdevice:");
 if(!sd)return 2; // Only accept when a running SC13 puck was verified at this port.
 sd+=11;
 if(strncmp(sd,"s140",4))return 0;
 sd+=4;
 if(!strncmp(sd,"version",7))sd+=7;
 if(*sd=='v')sd++;
 return (!strncmp(sd,"6.1.1",5)||!strncmp(sd,"6.1.2",5))&&(!sd[5]||sd[5]=='\n'||sd[5]=='(');
}
static int allow_copy(int info,int recovery,int confirmed,int samePort,int ambiguous){
 if(!info||ambiguous)return 0;
 return recovery?(confirmed&&info==1):samePort;
}
static int valid_app(const unsigned char* b,unsigned len){
 if(!len || len%512)return 0;
 uint32_t addr=0x26000;
 for(unsigned i=0;i<len/512;i++,b+=512){
  uint32_t h[8],end;
  memcpy(h,b,sizeof h);memcpy(&end,b+508,4);
  if(h[0]!=0x0A324655||h[1]!=0x9E5D5157||h[2]!=0x2000||h[3]!=addr||
     h[4]!=256||h[5]!=i||h[6]!=len/512||h[7]!=0xada52840||end!=0x0ab16f30)return 0;
  addr+=h[4];if(addr>0x86000)return 0;
 }
 return 1;
}

// Only a disconnect at final flush can be followed by USB verification.
// Never promote a partial write or any other error to a completed transfer.
static int can_verify(unsigned sent,unsigned len,unsigned writeError,unsigned flushError){
 return len>0 && sent==len && !writeError &&
        (flushError==0 || flushError==433 || flushError==1167);
}

#define DFU_SETTLE_MS 3000u
static unsigned remaining_seconds(unsigned elapsed){
 return elapsed>=DFU_SETTLE_MS?0:(DFU_SETTLE_MS-elapsed+999)/1000;
}
static int during_arrival(unsigned added,unsigned targetBit){
 return targetBit && added==targetBit && !(targetBit&(targetBit-1));
}
