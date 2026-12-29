#pragma once
#include <stdint.h>
struct Measure {
 uint32_t previous=0,lastGap=0,jitter=0,peakGap=0,frames=0;
 uint32_t start=0,request=0,transfer=0,n=0,peak=0,totalPeak=0,errors=0,merged=0;
 uint64_t sum=0,total=0;
 uint16_t hist[128]={},pos=0,used=0;
 bool waiting=false,busy=false;
 void arrival(uint32_t t){
  uint32_t dt=(t-previous)/64u;
  if(frames&&dt>peakGap)peakGap=dt;
  if(frames&&dt<50000&&lastGap){uint32_t j=dt>lastGap?dt-lastGap:lastGap-dt;jitter=(jitter*15+j)/16;}
  lastGap=frames&&dt<50000?dt:0;previous=t;frames++;
 }
 void queue(bool fresh){if(waiting)merged++;waiting=fresh;start=previous;}
 void submit(bool neutral,uint32_t now){
  busy=waiting&&!neutral;
  if(busy){request=start;transfer=(now-start)/64;waiting=false;}
 }
 void finish(bool ok,uint32_t t){
  if(!ok)errors++;
  if(!busy)return;
  busy=false;
  if(!ok){if(!waiting){waiting=true;start=request;}return;}
  uint32_t d=(t-request)/64;
  if(d<transfer)return;
  if(n==UINT32_MAX){n=0;sum=total=0;}
  n++;sum+=transfer;total+=d;
  if(peak<transfer)peak=transfer;
  if(totalPeak<d)totalPeak=d;
  hist[pos++%128]=d>65535?65535:d;if(used<128)used++;
 }
};
