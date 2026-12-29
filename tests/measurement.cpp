#include "measure.h"
#include <cassert>
int main(){
 Measure m;
 m.arrival(0xfffff000);m.queue(true);m.submit(false,0);m.finish(true,6400);
 assert(m.n==1&&m.peak==64&&m.totalPeak==164);
 m.arrival(240000);m.queue(true);m.submit(true,250000);m.finish(true,250100);
 assert(m.n==1&&m.waiting);m.submit(false,250200);m.finish(false,0);
 assert(m.errors==1&&m.waiting);m.submit(false,250600);m.finish(true,260000);assert(m.n==2);
 m.queue(true);m.queue(true);assert(m.merged==1);
 for(unsigned i=1;i<=200;i++){m.arrival(i*256000);m.queue(true);m.submit(false,i*256000+128);m.finish(true,i*256000+640);}
 assert(m.n==202&&m.used==128&&m.hist[4]==10);
}
