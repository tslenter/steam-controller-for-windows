**English** · [Nederlands](README.nl.md)

![Steam Controller for Windows — based on OpenPuck. The nRF52840 Pro Micro board.](docs/hero.png)

<p align="center">
  <a href="downloads/SteamController-Windows-Setup-1.3.1.exe?raw=true"><img src="docs/download.svg" width="342" alt="Download the Windows installer 1.3.1 including firmware"></a>
  <a href="downloads/SteamController-Windows-1.3.1.uf2?raw=true"><img src="docs/firmware.svg" width="302" alt="Download standalone firmware 1.3.1 (UF2)"></a>
</p>
<p align="center">
  <a href="downloads/SteamController-Windows-1.3.1.uf2?raw=true">Standalone UF2</a> ·
  <a href="docs/manual.md">Manual</a> ·
  <a href="https://makerworld.com/nl/models/3561024-openpuck-dongle-case-slide-in-sled-magnets?from=search#profileId-4075187">Print the case ↗</a> ·
  <a href="downloads/SHA256SUMS">SHA-256</a>
</p>

**Both trackpads support clicks by default in Xbox mode.** Swipe on the right trackpad to move the pointer and press it to **left-click**. Swipe on the left trackpad to scroll and press it to **right-click**. No extra setup is needed.

## Quick start · 1.3.1

1. Check the [hardware requirements](docs/manual.md). Install the suite. English is the default language.
2. Exit Steam. Choose **Firmware → Flash latest firmware** on Windows x64 with puck firmware 1.3 or later. Otherwise use **Manual update**.
3. Open **Controllers** to add or remove a controller. Switch between Xbox and Steam on Dashboard. **View Connection Health** opens diagnostics.

![Dashboard](docs/dashboard.png)

## Connection Health

250 Hz, 120 signal samples, Xbox USB latency, P95/P99 and manual CSV export. No automatic logging to disk. Optional battery app for Windows x64. Screenshots are simulations. Physical Windows testing remains pending. The installer is unsigned.

![Health](docs/health.png)

<details><summary>Buttons</summary>

![Buttons](docs/configurator.png)

</details>

![Case](docs/housing.jpg)

[MakerWorld](https://makerworld.com/nl/models/3561024-openpuck-dongle-case-slide-in-sled-magnets?from=search#profileId-4075187) · [OpenPuck](https://github.com/safijari/openpuck) · [Build](BUILD.txt) · [AGPL v3](LICENSE)
