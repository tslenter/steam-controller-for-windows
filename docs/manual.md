# Steam Controller for Windows 1.3.1 · based on OpenPuck

## Hardware

Use the Steam Controller with four rear buttons and a dedicated nRF52840 Pro Micro running an Adafruit UF2 bootloader with S140 and application start 0x26000. Check INFO_UF2.TXT and the board documentation. Use a USB data cable. Flash only the puck. Never copy this UF2 to a Valve receiver or to the controller. Windows 10/11 with Edge or Chrome is required. The optional tray app needs x64 Windows.

## Install and update

1. Run SteamController-Windows-Setup-1.3.1.exe. The installer is unsigned. English is selected by default. Choose Nederlands for Dutch. Installation leaves your puck unchanged.
2. Exit Steam and other configurators. Connect one compatible puck. Check S140 6.1.1 / 6.1.2 and application start 0x26000 before updating.
3. On Windows x64 with puck firmware 1.3 or later, choose Firmware → Flash latest firmware. Allow the local updater to open and confirm the update. It enters DFU, checks the USB port and new UF2 drive, and copies the firmware. Stay connected until the version is verified.
   If 1.3.1 is installed, choose Flash latest firmware and confirm with Yes. A version match alone does not prove a rewrite.

   Already in DFU? Choose Flash latest firmware again and check the drive letter. Keep the updater in front during the 3-second countdown. The DFU drive disappears on restart. If Explorer reports a missing drive, wait for the updater to check the puck on the same USB port.

4. For a manual update, skip to step 5 if already in DFU. Otherwise choose Manual update → Enter DFU. On older firmware use Steam mode with Steam closed. Hold L4 + R4 + L5 + R5 and press A. For a new board follow the manufacturer’s reset procedure.
5. Copy SteamController-Windows-1.3.1.uf2 once to the correct drive containing INFO_UF2.TXT. Never format that drive. Wait for it to disappear, then reconnect and check for version 1.3.1 on Dashboard.

## Controllers

Pair up to four controllers. Xbox mode uses one at a time. Choose Controllers → Add controller via Steam. Switch to Steam mode, connect both devices via USB and open Steam → Settings → Controller → Add a Controller. Then unplug only the controller cable.

Choose Remove next to the correct slot and confirm. The puck restarts. Reconnect to check the slot.

Replacing a puck? Exit Steam. In Steam mode choose Controllers → Replacing your puck? Back up pairings from the old puck, connect only the replacement and restore the file. This replaces all four slots. Keep this unencrypted file private. Export settings separately in Settings.

## Controls

Hold all four rear buttons with A for Steam Input or X for Xbox 360 XInput. After pairing, Xbox mode works with Steam closed. L4/L5 press the left stick and R4/R5 press the right stick. The ••• button opens Start. Swipe the right pad to move the mouse and press to left-click. Swipe the left pad to scroll and press to right-click. Rumble, trackpad feedback and last mode memory default to on. The mode shortcuts remain reserved.

Under Buttons assign gamepad controls to the rear buttons and a keyboard key to •••. Choose Save to puck. View Connection Health opens diagnostics without switching modes.

Under Trackpads a lower divisor moves faster. Keep release below press. The original click thresholds are 3000/1700. Reconnect the controller after changing thresholds or feedback. Under Sticks & test release the sticks for drift measurement. Zero inner deadzone and 100% maximum and gain preserve the original response. Under Sticks & test rotate each stick once through 16 sectors. Delta is the spread of the measured outer radii. Confirm Xbox input separately in joy.cpl. Use low, high or combined rumble tests at a comfortable strength. The original rumble multiplier is 200%.

## Connection Health

Move the sticks in Xbox mode after resetting counters. Both latency timers begin at decoded radio input. One ends just before USB submission and the other at transfer completion. Do not add them. They exclude controller scanning, radio transit, Windows processing and display. P95 and P99 use the last 128 completed reports, capped at 65535 µs per percentile sample. Mean and peak accumulate until reset. Jitter is a smoothed absolute difference between consecutive gaps. Missed responses include periods without a reply and do not prove packet loss. A radio gap of 300 ms indicates an interruption, not its root cause. Rates are aggregate. Detailed live input follows one slot. Only Xbox reports provide USB latency. Signal history retains 120 samples. Counters and diagnostics live in RAM. Only manual export creates a CSV. Settings and pairings persist.

## Power

USB Sleep requests shutdown after 10 seconds of continuous USB suspend by default. Change the delay in Settings. A powered USB port does not guarantee a suspend event. Wake depends on motherboard and Windows settings. Power on the controller manually if needed. Leave +8 dBm and 250 Hz for the baseline. Adaptive +4/+8 dBm is experimental. The optional Steam Battery tray app displays the first compatible puck. Right-click for modes, restart, power, rumble, warnings and startup. Double-click to open the suite. A dash means no confirmed reading. Remaining minutes are an estimate after a drop of three points over at least five minutes. Charge state comes from the radio report. USB cable presence is not independently measured.

## Validation

Screenshots use simulated input. Version 1.3.1 has not yet been tested on a physical Windows PC with a puck.
