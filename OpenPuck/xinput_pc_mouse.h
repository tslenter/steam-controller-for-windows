#pragma once
#include <stdint.h>

namespace XinputPc
{
// Distinct from retail 045e:028e so Windows can enumerate the composite
// parent instead of binding XUSB to the whole USB device.
constexpr uint16_t VID = 0x045e;
constexpr uint16_t PID = 0x0e60;
constexpr uint8_t MS_VENDOR_CODE = 0x91;
constexpr uint16_t MS_OS_STRING[] = { 0x0312, 'M', 'S', 'F',	       'T',
				      '1',    '0', '0', MS_VENDOR_CODE };
constexpr uint8_t MS_COMPAT_ID[] = { 40,  0,   0,   0,	 0, 1, 4, 0, 1,	  0,
				     0,	  0,   0,   0,	 0, 0, 0, 1, 'X', 'U',
				     'S', 'B', '1', '0', 0, 0, 0, 0, 0,	  0,
				     0,	  0,   0,   0,	 0, 0, 0, 0, 0,	  0 };
static_assert(sizeof MS_COMPAT_ID == 40, "MS OS 1.0 compatible ID size");

struct MouseReport {
	uint8_t buttons;
	int8_t x, y, wheel, pan;
};
static_assert(sizeof(MouseReport) == 5, "HID mouse report size");

// Raw pressure is normalized by SDL against 32768. The fallback thresholds
// are deliberately separate so pressure noise cannot chatter the mouse button.
constexpr uint16_t RIGHT_PRESS_ON = 3000;
constexpr uint16_t RIGHT_PRESS_OFF = 1700;
constexpr uint16_t LEFT_PRESS_ON = 3000;
constexpr uint16_t LEFT_PRESS_OFF = 1700;

// 0x45/0x42 and 0x47 differ by an inserted two-byte trackpad timestamp.
struct PadPressure {
	uint16_t right, left;
};
PadPressure readPressure(const uint8_t *report, uint8_t len);

class PadMouse {
    public:
	void reset();
	void update(bool rightTouch, int16_t rx, int16_t ry, bool leftTouch,
		    int16_t ly, bool rightClick, bool leftClick, int divisor,
		    uint16_t rightPressure = 0, uint16_t leftPressure = 0,
		    bool diagnosticRightClick = false);
	bool pending() const;
	MouseReport peek() const;
	void sent(const MouseReport &report);

    private:
	bool rt = false, lt = false;
	bool rightPressed = false, leftPressureDown = false;
	bool leftNativeDown = false, leftNativePrevious = false;
	int32_t smoothX=0,smoothY=0;
 int32_t px = 0, py = 0, pl = 0;
	int32_t remX = 0, remY = 0, remWheel = 0;
	int32_t dx = 0, dy = 0, wheel = 0;
	uint8_t buttons = 0, lastButtons = 0;
	uint8_t edges[8] = {};
	uint8_t head = 0, count = 0;
	void setButtons(uint8_t next);
};
}
