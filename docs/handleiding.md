[English](manual.md) · **Nederlands** · [Startpagina](../README.nl.md) · [Download voor Windows](../downloads/SteamController-Windows-Setup-1.2.1.exe?raw=true)

# Installeren en spelen

Kies **English** of **Nederlands** tijdens de installatie. Engels is de standaardtaal. Via het menu rechtsboven kun je altijd wisselen. De wizard onthoudt je keuze als lokale browseropslag beschikbaar is. De wizard werkt offline met WebUSB. Geef USB-toestemming als daarom wordt gevraagd.

## Hardware

![Voor- en achterkant van de nRF52840 Pro Micro](board.jpg)

Op de achterkant van dit bordje staat **ProMicro NRF52840**. De opdruk alleen vertelt je niet welke bootloader is geïnstalleerd.

Gebruik een **nRF52840 Pro Micro** met Adafruit UF2-bootloader, S140 en applicatiestart `0x26000`. De UF2 bevat alleen de applicatie. Controleer de borddocumentatie en `INFO_UF2.TXT` voordat je flasht. Gebruik dit bestand nooit op de originele Valve-dongle of de controller zelf.

Je hebt ook een USB-datakabel, een Steam Controller met vier achterknoppen en Windows 10 of 11 met Edge of Chrome nodig.

## Firmware

Kies op de startpagina **Naar firmware** om de uitleg te openen. Verbind in Steam-modus, kies **DFU starten** en bevestig.

**Staat 1.2.1 al op de puck?** Installeer alleen wizard 1.2.1 en sla het flashen over.

**Bij een upgrade** bewaar je eerst de vorige UF2. Noteer je knopinstellingen en exporteer zo mogelijk je koppelingen via de oude configurator. Bij een upgrade vanaf de vorige Windows-firmware met toetsenbordondersteuning blijven de instellingen behouden. Oudere indelingen zonder toetsenbordondersteuning krijgen de standaardinstellingen voor de achterknoppen, •••, rumble en modusgeheugen.

1. Installeer versie 1.2.1. Open **Steam Controller for Windows**. De installer flasht niets automatisch.
2. Zit er al ondersteunde OpenPuck-firmware op? Sluit Steam en andere configurators. Houd alle vier de achterknoppen vast en druk op **A**. Klik op **Verbinden**, kies je puck en open **Firmware → DFU starten**.
3. Zie je al een USB-station met `INFO_UF2.TXT`? Sla de verbindingsstap over. Gebruik bij een nieuw bord anders de bootloaderinstructies van de fabrikant. Formatteer het station nooit.
4. Open **Start → Steam Controller for Windows → Firmware**. Kopieer alleen [SteamController-Windows-1.2.1.uf2](../downloads/SteamController-Windows-1.2.1.uf2?raw=true) naar het UF2-station. Wacht tot het verdwijnt.
5. Keer zo nodig met alle achterknoppen + **A** terug naar Steam-modus. Klik opnieuw op **Verbinden** en controleer of je `1.2.1` ziet.

## Koppelen

Als de controller al draadloos werkt, kun je deze stap overslaan. Sluit anders de wizard, sluit puck en controller via USB aan in Steam-modus en kies in Steam **Instellingen → Controller → Controller toevoegen**. Volg de aanwijzingen en verwijder daarna alleen de kabel van de controller.

## Knoppen wijzigen

Sluit Steam. Kies in de wizard **Knoppen**. De vier achterknoppen kunnen elk een Xbox-knop of trigger bedienen. Kies bij ••• één toetsenbordtoets. Speciale toetsen hangen af van de Windows-indeling. Fn is geen losse standaard HID-toets.

![Knoppen kiezen in de wizard](configurator-nl.png)

Verbind in Steam-modus en klik op **Opslaan op puck**. Controleer de bevestiging. Met **Standaard** laad je de beginwaarden. Sla daarna opnieuw op. **Test trilling** stuurt een korte test naar de gekoppelde controller.

Standaard drukken L4 en L5 de linkerstick in en R4 en R5 de rechterstick. ••• stuurt de linker Windows-toets. Rumble, trackpadfeedback en het onthouden van de laatste modus staan standaard aan. Bij een upgrade blijft de eerdere keuze voor trackpadfeedback behouden. Beide trackpads werken standaard met klik.

## Controleren

- **Xbox-modus** — houd de vier achterknoppen vast en druk op **X**. De USB-configuratie sluit. Druk op Win + R en voer `joy.cpl` uit om de knoppen te controleren.
- **Bureaublad** — beweeg de rechter trackpad en klik links. Scroll met de linker trackpad en druk voor een rechtsklik. Druk kort op ••• om Start te openen.
- **Geen verbinding** — gebruik alle achterknoppen + **A**, wacht op USB-herkenning en klik opnieuw op **Verbinden**. Controleer kabel, browser en USB-toestemming. Sluit eventuele andere configurators.
- **Terug naar een oudere versie** — herhaal de DFU-stappen met je bewaarde UF2. Controleer daarna alle knoptoewijzingen. Het verwijderen van de Windows-app verandert de firmware niet.

## Behuizing

[Open het printprofiel op MakerWorld](https://makerworld.com/nl/models/3561024-openpuck-dongle-case-slide-in-sled-magnets?from=search#profileId-4075187)

![Links de losse slede en rechts de buitenkant van de OpenPuck-behuizing](parts.jpg)

Links zie je de geleiders van de slede. Rechts zie je de buitenkant met het OpenPuck-logo.

![Van links naar rechts de geleiders, de opening en het bordje in de slede](housing.jpg)

Leg de printplaat met de componenten naar boven in de slede, zoals op de rechterfoto. Controleer of de USB-C-aansluiting bereikbaar blijft. Schuif de slede zonder kracht in de behuizing.
