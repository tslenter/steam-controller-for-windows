#include "xinput_pc_mouse.h"
#include <cassert>
#include <cstring>

int main()
{
	using namespace XinputPc;
	assert(MS_OS_STRING[0] == 0x0312);
	assert(MS_OS_STRING[8] == MS_VENDOR_CODE);
	assert(MS_COMPAT_ID[0] == sizeof MS_COMPAT_ID);
	assert(MS_COMPAT_ID[8] == 1 && MS_COMPAT_ID[16] == 0);
	assert(std::memcmp(MS_COMPAT_ID + 18, "XUSB10", 6) == 0);
	PadMouse m;
	assert(!m.pending());
	m.update(true, -20000, 20000, true, -20000, false, false, 64);
	assert(!m.pending()); // no jump on touchdown
	m.update(true, -19360, 20640, true, -11808, true, true, 64);
	auto r = m.peek();
	assert(r.x == 10 && r.y == -10 && r.wheel == 0 && r.buttons == 3);
	assert(m.pending());
	m.sent(r);
	assert(!m.pending());
	m.update(true, -19328, 20608, true, -11808, true, false, 64);
	r = m.peek();
	assert(r.x == 0 && r.y == 0 && r.buttons == 1);
	m.sent(r);
	m.update(true, -19296, 20576, true, -11808, true, false, 64);
	r = m.peek();
	assert(r.x == 1 && r.y == 1);
	m.sent(r);
	m.update(false, 0, 0, false, 0, false, false, 64);
	r = m.peek();
	assert(r.x == 0 && r.y == 0 && r.buttons == 0);
	m.sent(r);
	m.update(true, 32767, -32768, true, 32767, false, false, 64);
	assert(!m.pending());
	m.update(true, -32768, 32767, true, -32768, true, false, 64);
	r = m.peek();
	assert(r.x == -127 && r.y == -127 && r.wheel == -15);
	m.sent(r);
	assert(m.pending()); // movement beyond one report must be retried
	m.reset();
	r = m.peek();
	assert(r.x == 0 && r.y == 0 && r.wheel == 0 && r.buttons == 0);
	assert(m.pending()); // a sent press still requires a release
	m.sent(r);
	assert(!m.pending());
	m.update(true, 0, 0, false, 0, false, false, 0);
	m.update(true, 64, 0, false, 0, false, false, 0);
	assert(m.peek().x == 1); // invalid sensitivity falls back safely

	uint8_t raw[54] = {};
	raw[0] = 0x45;
	raw[22] = 0xf7;
	raw[23] = 0x4b; // 19447
	raw[28] = 0x52;
	raw[29] = 0x1d; // 7506
	assert(readPressure(raw, 46).left == 19447);
	assert(readPressure(raw, 46).right == 7506);
	assert(readPressure(raw, 28).right == 0);
	assert(readPressure(raw, 23).left == 0);
	raw[0] = 0x42;
	assert(readPressure(raw, 54).right == 7506);
	std::memmove(raw + 24, raw + 22, 8);
	raw[0] = 0x47;
	assert(readPressure(raw, 46).right == 7506);
	assert(readPressure(raw, 46).left == 19447);
	assert(readPressure(raw, 30).right == 0);
	PadMouse pressure;
	pressure.update(true, 0, 0, true, 0, false, false, 64, 900, 900);
	assert(!pressure.pending());
	pressure.update(true, 0, 0, true, 0, false, false, 64, RIGHT_PRESS_ON,
			LEFT_PRESS_ON);
	assert(pressure.peek().buttons == 3);
	pressure.sent(pressure.peek());
	pressure.update(true, 0, 0, true, 0, false, false, 64,
			RIGHT_PRESS_OFF + 100, LEFT_PRESS_OFF - 1);
	assert(pressure.peek().buttons == 1);
	pressure.sent(pressure.peek());
	pressure.update(false, 0, 0, true, 0, false, false, 64, 65535, 0);
	assert(pressure.peek().buttons == 0);
	pressure.sent(pressure.peek());
	assert(!pressure.pending());
	// A full press and release between USB polls still emits both edges.
	pressure.update(true, 0, 0, false, 0, false, false, 64, 5000, 0);
	pressure.update(true, 0, 0, false, 0, false, false, 64, 1000, 0);
	assert(pressure.pending() && pressure.peek().buttons == 1);
	pressure.sent(pressure.peek());
	assert(pressure.pending() && pressure.peek().buttons == 0);
	pressure.sent(pressure.peek());
	assert(!pressure.pending());
	// Left pad regression: scroll normally, then click without emitting a wheel
	// event; a native click can stick high but must not prevent release.
	PadMouse left;
	left.update(false, 0, 0, true, 0, false, false, 64, 0, 421);
	left.update(false, 0, 0, true, 8192, false, false, 64, 0, 900);
	assert(left.peek().wheel == 2 && left.peek().buttons == 0);
	left.sent(left.peek());
	left.update(false, 0, 0, true, 12288, false, true, 64, 0, 3000);
	assert(left.peek().buttons == 2 && left.peek().wheel == 0);
	left.sent(left.peek());
	left.update(false, 0, 0, true, 16384, false, true, 64, 0, 40000);
	assert(!left.pending()); // valid pressure above 32768 remains down
	left.update(false, 0, 0, true, 20480, false, true, 64, 0, 1000);
	assert(left.peek().buttons == 0 && left.peek().wheel == 0);
	left.sent(left.peek());
	left.update(false, 0, 0, true, 20480, false, true, 64, 0, 421);
	assert(!left.pending()); // stuck native flag cannot start another click
	left.update(false, 0, 0, true, 20480, false, false, 64, 0, 421);
	left.update(false, 0, 0, true, 20480, false, true, 64, 0, 0);
	assert(left.peek().buttons == 2); // native-only click
	left.sent(left.peek());
	left.update(false, 0, 0, false, 0, false, true, 64, 0, 0);
	assert(left.peek().buttons ==
	       0); // touch lifted despite stuck native bit
	left.sent(left.peek());
	// Right-click diagnostic bypasses pressure and native flags.
	left.reset();
	left.update(false, 0, 0, false, 0, false, false, 64, 0, 0, true);
	left.update(false, 0, 0, false, 0, false, false, 64, 0, 0, false);
	assert(left.peek().buttons == 2);
	left.sent(left.peek());
	assert(left.peek().buttons == 0);
	left.sent(left.peek());
	assert(!left.pending());
	// Reset while a click is pending must discard the press, not generate it.
	pressure.update(true, 0, 0, false, 0, true, false, 64);
	pressure.reset();
	assert(!pressure.pending());
}
