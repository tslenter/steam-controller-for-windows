![Steam Controller for Windows — based on OpenPuck. Foto van de nRF52840 Pro Micro.](docs/hero.png)

<p align="center">
  <a href="https://github.com/tslenter/steam-controller-for-windows/releases/download/v1.1/SteamController-Windows-Setup-1.1.exe"><img src="docs/download.svg" width="342" alt="Download de Windows-installer 1.1 met firmware"></a>
  <a href="https://github.com/tslenter/steam-controller-for-windows/releases/download/v1.1/SteamController-Windows-1.1.uf2"><img src="docs/firmware.svg" width="302" alt="Download losse firmware 1.1 (UF2)"></a>
</p>
<p align="center">
  <a href="https://github.com/tslenter/steam-controller-for-windows/releases/download/v1.1/SteamController-Windows-1.1.uf2">Losse UF2</a> ·
  <a href="docs/handleiding.md">Handleiding</a> ·
  <a href="https://makerworld.com/nl/models/3561024-openpuck-dongle-case-slide-in-sled-magnets?from=search#profileId-4075187">Behuizing printen ↗</a> ·
  <a href="downloads/SHA256SUMS">SHA-256</a>
</p>

**Beide trackpads werken in Xbox-modus standaard mét klik.** Beweeg de muisaanwijzer met de rechter trackpad en druk erop voor een **linkermuisklik**. Scroll met de linker trackpad en druk erop voor een **rechtermuisklik**. Je hoeft hiervoor niets in te stellen.

Windows herkent je Steam Controller in deze modus als **Xbox 360-controller**. Na het koppelen kan Steam gesloten blijven. Schakel terug naar Steam-modus voor Steam Input of om je knoppen in te stellen.

## Aan de slag

1. **Installeer** de [Windows-wizard](https://github.com/tslenter/steam-controller-for-windows/releases/download/v1.1/SteamController-Windows-Setup-1.1.exe). De firmware zit erbij. De wizard werkt offline met Edge of Chrome.
2. **Sluit de puck aan** met een USB-datakabel. Gebruik alleen een nRF52840 Pro Micro met [geschikte UF2-bootloader](docs/handleiding.md#hardware). Kies **Firmware → DFU starten** op een verbonden OpenPuck of gebruik het bestaande UF2-station. Kopieer de UF2 naar het station en wacht op de herstart.
3. **Koppel en speel.** [Koppel een nieuwe controller eenmalig via Steam](docs/handleiding.md#koppelen). Houd alle vier de achterknoppen vast en druk op **X**.

| Houd L4 + R4 + L5 + R5 vast | Druk op | Resultaat |
| --- | :---: | --- |
| Configureren | **A** | Steam-modus. Klik opnieuw op **Verbinden** in de wizard. |
| Spelen | **X** | Xbox-modus. De wizard verbreekt de verbinding. |

## Standaard in Xbox-modus

| Bediening | Functie |
| --- | --- |
| L4 en L5 · R4 en R5 | Linkerstick indrukken · rechterstick indrukken |
| ••• | Linker Windows-toets |
| Rechter trackpad | Vegen om de muisaanwijzer te bewegen · **indrukken voor linksklik** |
| Linker trackpad | Vegen om te scrollen · **indrukken voor rechtsklik** |
| Rumble · trackpadfeedback · laatste modus onthouden | Alle drie aan |

<details>
<summary><strong>Bekijk de configurator</strong></summary>

![De knoppenpagina met de standaardinstellingen](docs/configurator.png)

Je kunt offline kiezen. Verbind in Steam-modus en klik op **Opslaan op puck** om de wijzigingen te bewaren.
</details>

## Behuizing

![De slede, de opening en de halfopen behuizing met de nRF52840](docs/housing.jpg)

[Foto’s van de onderdelen](docs/handleiding.md#behuizing)

[OpenPuck Dongle Case · Slide-in Sled + Magnets op MakerWorld](https://makerworld.com/nl/models/3561024-openpuck-dongle-case-slide-in-sled-magnets?from=search#profileId-4075187) — open het printprofiel en controleer de afmetingen voor jouw bordje.

---

Onafhankelijke Windows-versie van [safijari/OpenPuck](https://github.com/safijari/openpuck). Geen officieel Valve- of Microsoft-product. [Broncode bouwen](BUILD.txt) · [AGPL v3](LICENSE)
