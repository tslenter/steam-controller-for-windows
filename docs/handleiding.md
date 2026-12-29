# Steam Controller for Windows 1.3.1 · gebaseerd op OpenPuck

## Hardware

Gebruik de Steam Controller met vier achterknoppen en een eigen nRF52840 Pro Micro met Adafruit UF2-bootloader, S140 en applicatiestart 0x26000. Controleer INFO_UF2.TXT en de documentatie van de printplaat. Gebruik een USB-datakabel. Flash alleen de puck. Plaats de UF2 nooit op de controller of een Valve-ontvanger. Gebruik Windows 10/11 met Edge of Chrome. De optionele taakbalkapp vereist x64 Windows.

## Installeren en bijwerken

1. Start SteamController-Windows-Setup-1.3.1.exe. De installer is niet ondertekend. Engels is standaard. Kies Nederlands in het taalmenu. Installeren wijzigt de puck nog niet.
2. Sluit Steam en andere configurators. Sluit één geschikte puck aan. Controleer S140 6.1.1 / 6.1.2 en applicatiestart 0x26000 voordat je begint.
3. Windows x64 met puckfirmware vanaf 1.3? Kies Firmware → Nieuwste firmware flashen. Geef toestemming om de lokale updater te openen en bevestig de update. De updater start DFU, controleert de USB-poort en het nieuwe UF2-station en kopieert de firmware. Laat de puck aangesloten tot de versie is gecontroleerd.
   Staat 1.3.1 al op de puck? Kies Nieuwste firmware flashen en bevestig met Ja. Alleen het versienummer bewijst niet dat de firmware opnieuw is geschreven.

   Al in DFU? Kies opnieuw Nieuwste firmware flashen en controleer de stationsletter. Houd de updater op de voorgrond tijdens het aftellen van 3 seconden. Het DFU-station verdwijnt bij de herstart. Meldt Verkenner dat het station ontbreekt, wacht dan tot de updater de puck op dezelfde USB-poort heeft gecontroleerd.

4. Handmatig bijwerken kan altijd. Staat de puck al in DFU, ga dan direct naar stap 5. Kies anders Start DFU. Bij oudere firmware gebruik je Steam-modus met Steam afgesloten. Houd L4 + R4 + L5 + R5 vast en druk op A. Gebruik voor een nieuwe print de resetprocedure van de fabrikant.
5. Kopieer SteamController-Windows-1.3.1.uf2 één keer naar het juiste station met INFO_UF2.TXT. Formatteer het nooit. Wacht tot het verdwijnt. Verbind opnieuw en controleer versie 1.3.1 op het dashboard.

## Controllers

Koppel tot vier controllers. Xbox-modus gebruikt één controller tegelijk. Kies Controllers → Controller toevoegen via Steam. Zet de puck in Steam-modus, sluit controller en puck via USB aan en open Steam → Instellingen → Controller → Controller toevoegen. Haal daarna alleen de controllerkabel los.

Kies Verwijderen naast het juiste slot en bevestig. De puck start opnieuw op. Verbind opnieuw om het slot te controleren.

Vervang je de puck? Sluit Steam af. Kies in Steam-modus Controllers → Je puck vervangen? Maak een back-up op de oude puck, sluit alleen de nieuwe aan en zet de back-up terug. Hiermee vervang je alle vier slots. Bewaar dit onversleutelde bestand privé. Instellingen exporteer je apart via Instellingen.

## Bediening

Gebruik alle vier de achterknoppen met A voor Steam Input of X voor Xbox 360 XInput. Na het koppelen kan Steam in Xbox-modus gesloten blijven. L4/L5 drukken de linkerstick in en R4/R5 de rechterstick. De •••-knop opent Start. Rechts beweeg je de muis en druk je voor linksklik. Links scroll je en druk je voor rechtsklik. Trilling, trackpadfeedback en modusgeheugen staan standaard aan. De moduscombinaties blijven gereserveerd.

Bij Knoppen kies je gamepadknoppen voor de achterknoppen en een toetsenbordtoets voor •••. Kies Opslaan op puck. Verbinding toont alleen metingen. De modus blijft gelijk.

Bij Trackpads verhoogt een lagere deler de snelheid. Houd de loslaatdruk lager dan de klikdruk. De oorspronkelijke waarden zijn 3000/1700. Verbind de controller opnieuw na een wijziging in klikdruk of feedback. Laat de sticks bij Sticks & test los voor de driftmeting. De oorspronkelijke respons gebruikt 0% deadzone en 100% maximum en versterking. Draai bij Sticks & test beide sticks langs alle 16 sectoren. Delta toont het verschil tussen de grootste en kleinste gemeten buitenstraal. Controleer Xbox-invoer ook via joy.cpl. Test lage en hoge frequentie of beide tegelijk op een prettige sterkte. De oorspronkelijke trilversterking is 200%.

## Verbinding

Wis de tellers en beweeg in Xbox-modus de sticks. Beide tijden starten bij gedecodeerde radio-invoer. De ene eindigt vlak voor USB-aanbod en de andere bij de bevestiging van de USB-overdracht. Tel de tijden niet op. Controle van knoppen in de controller, radiotransport, Windows en scherm vallen erbuiten. P95 en P99 gebruiken de laatste 128 voltooide rapporten met maximaal 65535 µs per percentielmeting. Gemiddelde en piek lopen door tot een reset. Jitter is het afgevlakte absolute verschil tussen opeenvolgende intervallen. Gemiste antwoorden bewijzen geen pakketverlies. Een radiopauze van 300 ms geeft een onderbreking aan. De oorzaak kan onbekend blijven. Frequenties zijn totalen. Live invoer volgt één slot. USB-latency is alleen beschikbaar in Xbox-modus. De signaalgrafiek bewaart 120 metingen. Diagnostiek en tellers blijven in RAM. Alleen handmatig exporteren maakt een CSV. Instellingen en koppelingen blijven bewaard.

## Energie

USB Sleep vraagt standaard na 10 seconden aanhoudende USB-slaap om uitschakelen. Pas de vertraging aan bij Instellingen. Een USB-poort onder spanning garandeert geen slaapsignaal. Wekken hangt af van moederbord en Windows. Zet de controller zo nodig zelf aan. Gebruik +8 dBm en 250 Hz als uitgangspunt. Automatisch +4/+8 dBm is experimenteel. De optionele taakbalkapp Steam Battery volgt de eerste compatibele puck. Klik rechts voor modi, herstart, uitschakelen, trilling, meldingen en automatisch starten. Dubbelklik voor de suite. Een streepje betekent dat geen meting bevestigd is. Resterende minuten zijn een schatting na drie procentpunten daling in minstens vijf minuten. Laadstatus komt uit het radiorapport. De aanwezigheid van een USB-kabel wordt niet afzonderlijk gemeten.

## Controle

De schermafbeeldingen gebruiken gesimuleerde invoer. Versie 1.3.1 is nog niet op een fysieke Windows-pc met puck getest.
