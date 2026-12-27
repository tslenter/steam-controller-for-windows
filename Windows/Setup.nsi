Unicode true
RequestExecutionLevel user
!include "MUI2.nsh"
!include "StrFunc.nsh"
${StrRep}
Name "Steam Controller for Windows based on OpenPuck"
OutFile "..\downloads\SteamController-Windows-Setup-1.1.exe"
InstallDir "$LOCALAPPDATA\Programs\Steam Controller for Windows"
BrandingText "Steam Controller for Windows  /  based on OpenPuck"
SetCompressor /SOLID lzma
VIProductVersion "1.1.0.0"
VIAddVersionKey "ProductName" "Steam Controller for Windows"
VIAddVersionKey "FileDescription" "Steam Controller for Windows voor Windows"
VIAddVersionKey "LegalCopyright" "OpenPuck contributors • AGPL-3.0"
VIAddVersionKey "FileVersion" "1.1.0"
!define MUI_ICON "Studio.ico"
!define MUI_UNICON "Studio.ico"
!define MUI_WELCOMEFINISHPAGE_BITMAP "Wizard.bmp"
!define MUI_WELCOMEPAGE_TITLE "Welkom bij Steam Controller for Windows"
!define MUI_WELCOMEPAGE_TEXT "Stel je Steam Controller in voor Windows.$\r$\n$\r$\nDe wizard gebruikt Edge of Chrome en werkt offline. Je krijgt de configurator, firmware en handleiding. De installatie verandert niets op je puck.$\r$\n$\r$\nSluit een eerdere versie van de wizard voordat je verdergaat."
!insertmacro MUI_PAGE_WELCOME
!define MUI_COMPONENTSPAGE_NODESC
!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_FUNCTION Launch
!define MUI_FINISHPAGE_RUN_TEXT "Open de configuratiewizard"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Dutch"
!define KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\SteamControllerWindows"
Var Browser
Var Args
Function .onInit
!macro TryBrowser path
 StrCpy $Browser "${path}"
 IfFileExists "$Browser" found
!macroend
 !insertmacro TryBrowser "$PROGRAMFILES32\Microsoft\Edge\Application\msedge.exe"
 !insertmacro TryBrowser "$PROGRAMFILES64\Microsoft\Edge\Application\msedge.exe"
 !insertmacro TryBrowser "$LOCALAPPDATA\Microsoft\Edge\Application\msedge.exe"
 !insertmacro TryBrowser "$PROGRAMFILES64\Google\Chrome\Application\chrome.exe"
 !insertmacro TryBrowser "$PROGRAMFILES32\Google\Chrome\Application\chrome.exe"
 !insertmacro TryBrowser "$LOCALAPPDATA\Google\Chrome\Application\chrome.exe"
 MessageBox MB_ICONSTOP "De wizard heeft Microsoft Edge of Google Chrome nodig. Installeer een van beide in de standaardmap en probeer het opnieuw."
 Abort
 found:
FunctionEnd
Function Launch
 ExecShell "open" "$SMPROGRAMS\Steam Controller for Windows\Steam Controller for Windows.lnk"
FunctionEnd
Section "Configurator, firmware en handleiding"
 SectionIn RO
 SetOutPath "$INSTDIR"
 File "Studio.html"
 File "Studio.js"
 File "Keys.js"
 File "Studio.ico"
 File "..\downloads\SteamController-Windows-1.1.uf2"
 File "Handleiding.txt"
 File /oname=LICENSE.txt "..\LICENSE"
 ${StrRep} $1 "$INSTDIR" "\" "/"
 ${StrRep} $1 "$1" "%" "%25"
 ${StrRep} $1 "$1" "#" "%23"
 ${StrRep} $1 "$1" " " "%20"
 StrCpy $Args '--app="file:///$1/Studio.html"'
 CreateDirectory "$SMPROGRAMS\Steam Controller for Windows"
 CreateShortCut "$SMPROGRAMS\Steam Controller for Windows\Steam Controller for Windows.lnk" "$Browser" "$Args" "$INSTDIR\Studio.ico"
 CreateShortCut "$SMPROGRAMS\Steam Controller for Windows\Firmware.lnk" "$INSTDIR"
 CreateShortCut "$SMPROGRAMS\Steam Controller for Windows\Handleiding.lnk" "$INSTDIR\Handleiding.txt"
 WriteUninstaller "$INSTDIR\Uninstall.exe"
 WriteRegStr HKCU "${KEY}" "DisplayName" "Steam Controller for Windows"
 WriteRegStr HKCU "${KEY}" "DisplayIcon" "$INSTDIR\Studio.ico"
 WriteRegStr HKCU "${KEY}" "DisplayVersion" "1.1"
 WriteRegStr HKCU "${KEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
 Delete "$DESKTOP\Steam Controller for Windows.lnk"
 Delete "$SMSTARTUP\Steam Controller for Windows.lnk"
SectionEnd
Section "Snelkoppeling op het bureaublad"
 CreateShortCut "$DESKTOP\Steam Controller for Windows.lnk" "$Browser" "$Args" "$INSTDIR\Studio.ico"
SectionEnd
Section /o "Wizard openen bij aanmelden bij Windows"
 CreateShortCut "$SMSTARTUP\Steam Controller for Windows.lnk" "$Browser" "$Args" "$INSTDIR\Studio.ico"
SectionEnd
Section "Uninstall"
 Delete "$DESKTOP\Steam Controller for Windows.lnk"
 Delete "$SMSTARTUP\Steam Controller for Windows.lnk"
 Delete "$SMPROGRAMS\Steam Controller for Windows\Steam Controller for Windows.lnk"
 Delete "$SMPROGRAMS\Steam Controller for Windows\Firmware.lnk"
 Delete "$SMPROGRAMS\Steam Controller for Windows\Handleiding.lnk"
 RMDir "$SMPROGRAMS\Steam Controller for Windows"
 Delete "$INSTDIR\Studio.html"
 Delete "$INSTDIR\Studio.js"
 Delete "$INSTDIR\Keys.js"
 Delete "$INSTDIR\Studio.ico"
 Delete "$INSTDIR\SteamController-Windows-1.1.uf2"
 Delete "$INSTDIR\Handleiding.txt"
 Delete "$INSTDIR\LICENSE.txt"
 Delete "$INSTDIR\Uninstall.exe"
 RMDir "$INSTDIR"
 DeleteRegKey HKCU "${KEY}"
SectionEnd
