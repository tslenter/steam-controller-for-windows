#include <stdint.h>
#ifdef ARDUINO
#include "studio.h"
#else
static uint8_t sc[56]={0,0,0,0,0,0,0,0,0,0,0,0,0,64,64,16,0,30,17,30,17};
#endif
#include "xinput_pc_mouse.h"

namespace XinputPc
{
static int32_t clamp(int32_t value, int32_t limit)
{
	return value < -limit ? -limit : value > limit ? limit : value;
}

static void accumulate(int32_t raw, int32_t divisor, int32_t &rem,
		       int32_t &pending)
{
	rem += raw;
	pending = clamp(pending + rem / divisor, 2048);
	rem %= divisor;
}

void PadMouse::reset()
{
	rt = lt = rightPressed = leftPressureDown = false;
	leftNativeDown = leftNativePrevious = false;
	remX = remY = remWheel = dx = dy = wheel = 0;
	buttons = 0;
	head = count = 0;
}

PadPressure readPressure(const uint8_t *report, uint8_t len)
{
	if (!report || !len ||
	    (report[0] != 0x45 && report[0] != 0x42 && report[0] != 0x47))
		return { 0, 0 };
	unsigned int offset = report[0] == 0x47 ? 2 : 0;
	unsigned int right = 28 + offset, left = 22 + offset;
	return { (uint16_t)(len >= right + 2 ?
				    report[right] | report[right + 1] << 8 :
				    0),
		 (uint16_t)(len >= left + 2 ?
				    report[left] | report[left + 1] << 8 :
				    0) };
}

static bool pressureClick(bool touch, uint16_t pressure, bool previous,
			  uint16_t on, uint16_t off)
{
	return touch && pressure <= 32768u && pressure >= (previous ? off : on);
}

void PadMouse::setButtons(uint8_t next)
{
	if (buttons == next)
		return;
	buttons = next;
	// Keep short presses even when the host has not consumed the previous
	// HID packet. Overflow coalesces the newest edge, preserving final state.
	if (count < sizeof edges) {
		edges[(head + count) % sizeof edges] = next;
		count++;
	} else {
		edges[(head + count - 1) % sizeof edges] = next;
	}
}

void PadMouse::update(bool rightTouch, int16_t rx, int16_t ry, bool leftTouch,
		      int16_t ly, bool rightClick, bool leftClick, int divisor,
		      uint16_t rightPressure, uint16_t leftPressure,
		      bool diagnosticRightClick)
{
	if (divisor < 4)
		divisor = 64;
	if (rightTouch && rt) {
		int32_t x=rx-px,y=py-ry;
  if(sc[48]&&(x>1800||x< -1800||y>1800||y< -1800)){x=x*3/2;y=y*3/2;}
  if(sc[49]){x=(smoothX+x)/2;y=(smoothY+y)/2;smoothX=x;smoothY=y;}
  if(sc[47]&&!(buttons&1)&&(rightClick||rightPressure>=100*sc[19])){x=y=0;remX=remY=0;}
  accumulate(x,divisor,remX,dx);
#ifdef ARDUINO
  accumulate(y,sc[14],remY,dy);
#else
  accumulate(y,divisor,remY,dy);
#endif
	} else {
		smoothX=smoothY=remX = remY = 0;
	}
	// Do not reject pressures above half scale: the report is unsigned.
	// Keep native digital click as a fallback, but do not let an old
	// native bit block release of a pressure-driven click.
	bool wasPressureDown = leftPressureDown;
	leftPressureDown = (leftTouch || leftClick) &&
			   leftPressure >= (wasPressureDown ? 100*sc[18] :
							      100*sc[17]);
	if (leftPressureDown || wasPressureDown)
		leftNativeDown = false;
	else if (leftClick && !leftNativePrevious)
		leftNativeDown = true;
	else if (!leftClick || (lt && !leftTouch))
		leftNativeDown = false;
	leftNativePrevious = leftClick;
	bool rightMouse = leftPressureDown || leftNativeDown ||
			  diagnosticRightClick;
	if (rightMouse || (buttons & 2)) {
		// A pressed trackpad is a button, not a simultaneous scroll gesture.
		// Drop pending wheel deltas and rebase on release.
		remWheel = wheel = 0;
	} else if (leftTouch && lt) {
		// Rising Y scrolls up; a full pad swipe is 16 wheel ticks.
		accumulate(((int32_t)ly - pl)*(sc[16]?-1:1), 65536/sc[15], remWheel, wheel);
	} else {
		remWheel = 0;
	}
	px = rx;
	py = ry;
	pl = ly;
	rt = rightTouch;
	lt = leftTouch;
	rightPressed = pressureClick(rightTouch, rightPressure, rightPressed,
				     100*sc[19], 100*sc[20]);
	setButtons(((rightClick || rightPressed) ? 1 : 0) |
		   (rightMouse ? 2 : 0));
}

bool PadMouse::pending() const
{
	return dx || dy || wheel || count || buttons != lastButtons;
}

MouseReport PadMouse::peek() const
{
	uint8_t next = count ? edges[head] : buttons;
	// Send the right-button edge independently from any wheel delta.
	// This is particularly important for the release that opens a menu.
	return { next, (int8_t)clamp(dx, 127), (int8_t)clamp(dy, 127),
		 (int8_t)(((next ^ lastButtons) & 2) ? 0 : clamp(wheel, 127)),
		 0 };
}

void PadMouse::sent(const MouseReport &report)
{
	dx -= report.x;
	dy -= report.y;
	wheel -= report.wheel;
	lastButtons = report.buttons;
	if (count && edges[head] == report.buttons) {
		head = (head + 1) % sizeof edges;
		count--;
	}
}
}
