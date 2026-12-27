#include "controllers.h"
#include "config.h"
#include "puck_hid.h"
#include "mode_xinput.h"
IController *g_active = nullptr;
IController *controllerFor(uint8_t mode)
{
	if (mode == MODE_XBOX)
		return &g_xboxCtl;
	return &g_steamPuck;
}
