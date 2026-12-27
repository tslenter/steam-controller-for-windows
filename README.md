**English** · [Nederlands](README.nl.md)

![Steam Controller for Windows — based on OpenPuck. The nRF52840 Pro Micro board.](docs/hero.png)

<p align="center">
  <a href="downloads/SteamController-Windows-Setup-1.2.1.exe?raw=true"><img src="docs/download.svg" width="342" alt="Download the Windows installer 1.2.1 including firmware"></a>
  <a href="https://github.com/tslenter/steam-controller-for-windows/releases/download/v1.1/SteamController-Windows-1.1.uf2"><img src="docs/firmware.svg" width="302" alt="Download standalone firmware 1.1 (UF2)"></a>
</p>
<p align="center">
  <a href="https://github.com/tslenter/steam-controller-for-windows/releases/download/v1.1/SteamController-Windows-1.1.uf2">Standalone UF2</a> ·
  <a href="docs/manual.md">Manual</a> ·
  <a href="https://makerworld.com/nl/models/3561024-openpuck-dongle-case-slide-in-sled-magnets?from=search#profileId-4075187">Print the case ↗</a> ·
  <a href="downloads/SHA256SUMS">SHA-256</a>
</p>

**Both trackpads support clicks by default in Xbox mode.** Swipe on the right trackpad to move the pointer and press it to **left-click**. Swipe on the left trackpad to scroll and press it to **right-click**. No extra setup is needed.

Windows sees your Steam Controller as an **Xbox 360 controller** in this mode. Once paired, you can play with Steam closed. Switch back to Steam mode to use Steam Input or change your controls.

## Quick start

1. **Install** the [Windows wizard](downloads/SteamController-Windows-Setup-1.2.1.exe?raw=true). It runs offline in Edge or Chrome. English is the default. Choose Nederlands during setup or in the top-right menu. Firmware 1.1-win is included. Already running it? Skip to step 3.
2. **Connect the puck** with a USB data cable. Use only an nRF52840 Pro Micro with a [compatible UF2 bootloader](docs/manual.md#hardware). Select **Firmware → Enter DFU** on a connected OpenPuck or use the existing UF2 drive. Copy the UF2 to the drive and wait for the puck to restart.
3. **Pair and play.** [Pair a new controller once in Steam](docs/manual.md#pairing). Hold all four rear buttons and press **X**.

| Hold L4 + R4 + L5 + R5 | Press | Result |
| --- | :---: | --- |
| Configure | **A** | Steam mode. Click **Connect** again in the wizard. |
| Play | **X** | Xbox mode. The wizard disconnects. |

## Xbox defaults

| Control | Action |
| --- | --- |
| L4 and L5 · R4 and R5 | Left stick click · right stick click |
| ••• | Left Windows key |
| Right trackpad | Swipe to move the pointer · **press to left-click** |
| Left trackpad | Swipe to scroll · **press to right-click** |
| Rumble · trackpad feedback · remember last mode | All enabled |

<details>
<summary><strong>Preview the wizard</strong></summary>

![The Buttons page with the default settings](docs/configurator.png)

Edit offline, connect in Steam mode and choose **Save to puck**.
</details>

## Case

![Sled, opening and partially assembled case with the nRF52840](docs/housing.jpg)

[See the parts](docs/manual.md#case) · [OpenPuck Dongle Case · Slide-in Sled + Magnets on MakerWorld](https://makerworld.com/nl/models/3561024-openpuck-dongle-case-slide-in-sled-magnets?from=search#profileId-4075187)

Check the dimensions against your board before printing.

---

Independent Windows edition of [safijari/OpenPuck](https://github.com/safijari/openpuck). Unofficial project, unaffiliated with Valve or Microsoft. [Build instructions](BUILD.txt) · [AGPL v3](LICENSE)
