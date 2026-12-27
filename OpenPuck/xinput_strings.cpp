#include "config.h"
#include "xinput_pc_mouse.h"
#include <Adafruit_TinyUSB.h>

extern "C" const uint16_t *__real_tud_descriptor_string_cb(uint8_t index,
							   uint16_t langid);

extern "C" const uint16_t *__wrap_tud_descriptor_string_cb(uint8_t index,
							   uint16_t langid)
{
	if (g_usbMode == MODE_XBOX && index == 0xEE)
		return XinputPc::MS_OS_STRING;
	return __real_tud_descriptor_string_cb(index, langid);
}