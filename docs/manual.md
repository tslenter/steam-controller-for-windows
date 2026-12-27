**English** · [Nederlands](handleiding.md) · [Home](../README.md) · [Windows setup](../downloads/SteamController-Windows-Setup-1.2.1.exe?raw=true)

# Setup and controls

Select **English** or **Nederlands** in setup. English is the default. Use the menu at the top right of the wizard to switch at any time. The wizard remembers your choice on this PC when local browser storage is available.

## Hardware

![Front and back of the nRF52840 Pro Micro](board.jpg)

The board in these photos is marked **ProMicro NRF52840** on the back. That marking does not identify the bootloader.

Use an **nRF52840 Pro Micro** with the Adafruit UF2 bootloader, S140 and application start address `0x26000`. Check the board documentation and `INFO_UF2.TXT` before flashing. This UF2 contains only the application. Never flash it to a Valve receiver or to the controller itself.

You also need a USB data cable, a Steam Controller with four rear buttons and a Windows 10 or 11 PC with Edge or Chrome. The wizard runs locally using WebUSB. Approve USB access when prompted.

## Firmware

On the start page, select **Open firmware**. This only opens the instructions. To enter DFU, connect in Steam mode, select **Enter DFU** and confirm.

**Already running 1.2.1?** Install wizard 1.2.1 and skip flashing. If changing firmware, keep your previous UF2, record your mappings and export your pairings with the previous configurator if possible. Upgrading from the previous Windows keyboard firmware preserves mappings. Older layouts without keyboard support receive the default rear buttons and ••• mapping, rumble and mode memory.

1. Install version 1.2.1 and launch **Steam Controller for Windows**. Setup does not automatically flash the puck.
2. On a supported OpenPuck, close Steam and other configurators. Hold all four rear buttons and press **A**. Click **Connect**, select your puck and choose **Firmware → Enter DFU**.
3. If a USB drive containing `INFO_UF2.TXT` is already visible, skip the connection step. For a blank board, follow the manufacturer's bootloader instructions. Never format the drive.
4. Open **Start → Steam Controller for Windows → Firmware**. Copy [SteamController-Windows-1.2.1.uf2](../downloads/SteamController-Windows-1.2.1.uf2?raw=true) to that drive and wait for it to disappear.
5. If necessary, return to Steam mode with all four rear buttons + **A**. Click **Connect** again and verify `1.2.1`.

## Pairing

Skip this step if wireless play already works. Otherwise close the wizard, connect both the controller and puck over USB in Steam mode and open **Steam → Settings → Controller → Add a Controller**. Follow the prompts and unplug only the controller cable.

## Button mapping

Close Steam. Open **Buttons** in the wizard. Assign an Xbox button or trigger to each rear button and one keyboard key to •••. Special keys depend on Windows and your keyboard layout. Fn is not a standalone standard HID key.

![Default Xbox layout and controls](configurator.png)

Edit offline, then connect in Steam mode and choose **Save to puck**. Wait for confirmation. **Defaults** restores the starting layout in the editor. Save again to apply it. **Test rumble** sends a short vibration command to the paired controller.

By default, L4 and L5 press the left stick, R4 and R5 press the right stick and ••• sends the left Windows key. Rumble, trackpad feedback and mode memory are on by default. An upgrade preserves the previous trackpad feedback setting.

## Testing and recovery

- **Xbox mode** — Hold all four rear buttons and press **X**. The wizard disconnects. Press Win + R, enter `joy.cpl` and check the buttons in Properties.
- **Both trackpads support clicks by default.** Swipe on the right to move the pointer and press to left-click. Swipe on the left to scroll and press to right-click. Test on the Windows desktop. Press ••• to open Start.
- **No connection** — Hold all four rear buttons and press **A**, wait for USB recognition and click **Connect** again. Check the cable, browser and USB permissions. Close other configurators.
- **Rollback** — Repeat the DFU steps with your previous UF2 and verify all mappings. Uninstalling the Windows app leaves the firmware on the puck.

## Case

[Open the print profile on MakerWorld](https://makerworld.com/nl/models/3561024-openpuck-dongle-case-slide-in-sled-magnets?from=search#profileId-4075187)

![The sled on the left and the outer shell on the right](parts.jpg)

The left photo shows the guide rails. The right photo shows the outer shell with the OpenPuck logo.

![Sled rails, case opening and board fitted in the sled](housing.jpg)

Place the board in the sled with the components facing up as shown on the right. Check that the USB-C port stays accessible. Slide the sled into the case without forcing it.
