#include "windows_key.h"
#include <cassert>
int main(){
 WindowsKey k;
 uint8_t r[8];
 for(int i=0;i<256;i++){
  k.update(true,i); k.report(r);
  bool valid=(i>=4&&i<=164)||(i>=176&&i<=221)||(i>=224&&i<=231);
  assert(k.pending()==valid);
  assert(r[0]==((valid&&i>=224)?1<<(i-224):0));
  assert(r[2]==((valid&&i<224)?i:0));
  k.sent=k.wanted;k.update(false,i);assert(k.pending()==valid);
  k.report(r);for(auto b:r)assert(!b);k.sent=0;
 }
}
