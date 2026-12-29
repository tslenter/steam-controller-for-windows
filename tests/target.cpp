#include "../Update/target.h"
#include <cassert>
#include <fstream>
#include <vector>
int main(){
 assert(remaining_seconds(0)==3 && remaining_seconds(999)==3);
 assert(remaining_seconds(1000)==2 && remaining_seconds(2000)==1);
 assert(remaining_seconds(2999)==1 && remaining_seconds(3000)==0);
 assert(remaining_seconds(3010)==0);
 assert(during_arrival(8,8));
 assert(!during_arrival(0,0)&&!during_arrival(24,8)&&!during_arrival(16,8)&&!during_arrival(24,24));
 assert(can_verify(389632,389632,0,433));
 assert(can_verify(389632,389632,0,1167));
 assert(!can_verify(389632,389632,433,0));
 assert(!can_verify(389631,389632,0,433));
 assert(!can_verify(389632,389632,0,5));
 assert(!can_verify(0,0,0,0));
 assert(!can_verify(512,1024,0,0));
 assert(!can_verify(1024,1024,5,0));
 assert(can_verify(1024,1024,0,0));
 assert(compatible_info("UF2 Bootloader\nBoard-ID: nRF52840\nSoftDevice: S140 6.1.2"));
 assert(!compatible_info("UF2 Bootloader\nBoard-ID: nRF52833"));
 assert(!compatible_info("UF2 Bootloader\nBoard-ID: nRF52840\nSoftDevice: S140 7.3.0"));
 assert(!compatible_info("nRF52840"));
 assert(compatible_info("UF2 Bootloader 0.9.1\r\nModel: nice!nano\r\nBoard-ID: nRF52840-nicenano\r\nSoftDevice: S140 6.1.1\r\n")==1);
 assert(compatible_info("UF2 Bootloader\nBoard-ID: NRF52840\nSoftDevice: s140 version 6.1.2")==1);
 assert(compatible_info("UF2 Bootloader\nBoard-ID: NRF52840\nSoftDevice: not found")==0);
 assert(compatible_info("UF2 Bootloader\nBoard-ID: NRF52840\nSoftDevice: S140 6.1.10")==0);
 assert(compatible_info("UF2 Bootloader\nBoard-ID: NRF52840")==2);
 assert(allow_copy(1,0,0,1,0));
 assert(!allow_copy(1,0,0,0,0));
 assert(!allow_copy(1,1,0,1,0));
 assert(allow_copy(1,1,1,0,0));
 assert(!allow_copy(1,1,1,1,1));
 assert(!allow_copy(2,1,1,1,0));
 assert(!allow_copy(0,0,0,1,0));
 std::ifstream f("downloads/SteamController-Windows-1.3.1.uf2",std::ios::binary);
 std::vector<unsigned char> data((std::istreambuf_iterator<char>(f)),{});
 assert(valid_app(data.data(),data.size()));
 assert(!valid_app(data.data(),data.size()-512));
 for(int i:{0,8,12,16,20,24,28,508}){
   data[i]^=1;assert(!valid_app(data.data(),data.size()));data[i]^=1;
 }
}
