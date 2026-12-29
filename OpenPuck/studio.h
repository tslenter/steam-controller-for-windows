#pragma once
#include <stdint.h>
extern uint8_t sc[56];
#ifdef ARDUINO
#include <Adafruit_TinyUSB.h>
#define SC_FEATURE(i) 0x85,i,0x09,i,0xb1,2
#define SC_COLLECTION 0x06,0x53,0xff,0x09,1,0xa1,1,0x15,0,0x26,255,0,0x75,8,0x95,60,SC_FEATURE(7),SC_FEATURE(8),SC_FEATURE(9),SC_FEATURE(10),SC_FEATURE(11),SC_FEATURE(12),SC_FEATURE(13),0xc0
void scBind(Adafruit_USBD_HID&);
void scLoad();
void scTask();
void scInput(int slot,const uint8_t*,unsigned);
void scQueue(bool);
void scSubmit(bool);
void scDone(bool);
void scCancel();
extern uint32_t rumbleFails,rumbleRestored;
extern bool lowerPower;
void scTest(uint8_t);
#endif
