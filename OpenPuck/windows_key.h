#pragma once
#include <stdint.h>
struct WindowsKey {
 uint8_t wanted=0, sent=0;
 void update(bool down, uint8_t usage) {
   wanted=down && ((usage>=4 && usage<=0xa4) || (usage>=0xb0 && usage<=0xdd) || (usage>=224 && usage<=231)) ? usage : 0;
 }
 bool pending() const { return sent!=wanted; }
 void report(uint8_t (&r)[8]) const {
   for(auto &b:r)b=0;
   if(wanted>=224)r[0]=1u<<(wanted-224);
   else r[2]=wanted;
 }
};
