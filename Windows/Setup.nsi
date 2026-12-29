Unicode true
RequestExecutionLevel user
!include "MUI2.nsh"
!include "StrFunc.nsh"
!include "x64.nsh"
!include "LogicLib.nsh"
!define RUN "Software\Microsoft\Windows\CurrentVersion\Run"
!macro StopTray
 FindWindow $0 "SCWBatteryWindow12"
 ${If} $0 != 0
  SendMessage $0 0x0010 0 0 /TIMEOUT=2000
  Sleep 300
 ${EndIf}
!macroend
${StrRep}
Name "Steam Controller for Windows based on OpenPuck"
OutFile "..\downloads\SteamController-Windows-Setup-1.3.1.exe"
InstallDir "$LOCALAPPDATA\Programs\Steam Controller for Windows"
BrandingText "Steam Controller for Windows  /  based on OpenPuck"
SetCompressor /SOLID lzma
VIProductVersion "1.3.1.0"
VIAddVersionKey "ProductVersion" "1.3.1"
VIAddVersionKey "ProductName" "Steam Controller for Windows"
VIAddVersionKey "FileDescription" "Steam Controller for Windows Setup"
VIAddVersionKey "LegalCopyright" "OpenPuck contributors • AGPL-3.0"
VIAddVersionKey "FileVersion" "1.3.1"
!define MUI_ICON "Studio.ico"
!define MUI_UNICON "Studio.ico"
!define MUI_WELCOMEFINISHPAGE_BITMAP "Wizard.bmp"
!define MUI_WELCOMEPAGE_TITLE "$(Welcome)"
!define MUI_WELCOMEPAGE_TEXT "$(Intro)"
!insertmacro MUI_PAGE_WELCOME
!define MUI_COMPONENTSPAGE_NODESC
!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_FUNCTION Launch
!define MUI_FINISHPAGE_RUN_TEXT "$(LaunchWizard)"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!define MUI_LANGDLL_WINDOWTITLE "Steam Controller for Windows"
!define MUI_LANGDLL_INFO "Choose your language / Kies je taal"
!insertmacro MUI_LANGUAGE "English"
!insertmacro MUI_LANGUAGE "Dutch"
LangString Welcome ${LANG_ENGLISH} "Welcome to Steam Controller for Windows"
LangString Welcome ${LANG_DUTCH} "Welkom bij Steam Controller for Windows"
LangString Intro ${LANG_ENGLISH} "The offline wizard runs in Edge or Chrome. Setup installs the wizard, firmware and manuals. It does not flash your puck.$\r$\n$\r$\nClose any earlier version of the wizard before continuing."
LangString Intro ${LANG_DUTCH} "Stel je Steam Controller in voor Windows.$\r$\n$\r$\nDe wizard gebruikt Edge of Chrome en werkt offline. Je krijgt de configurator, firmware en handleiding. De installatie verandert niets op je puck.$\r$\n$\r$\nSluit een eerdere versie van de wizard voordat je verdergaat."
LangString LaunchWizard ${LANG_ENGLISH} "Open the setup wizard"
LangString LaunchWizard ${LANG_DUTCH} "Open de configuratiewizard"
LangString BrowserRequired ${LANG_ENGLISH} "Install Microsoft Edge or Google Chrome in its default folder and try again."
LangString BrowserRequired ${LANG_DUTCH} "De wizard heeft Microsoft Edge of Google Chrome nodig. Installeer een van beide in de standaardmap en probeer het opnieuw."
LangString CoreFiles ${LANG_ENGLISH} "Setup wizard, firmware and manuals"
LangString CoreFiles ${LANG_DUTCH} "Configurator, firmware en handleiding"
LangString DesktopLink ${LANG_ENGLISH} "Create a desktop shortcut"
LangString DesktopLink ${LANG_DUTCH} "Snelkoppeling op het bureaublad"
!define KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\SteamControllerWindows"
Var Browser
Var Args
Var Locale
Function un.onInit
 ReadRegStr $LANGUAGE HKCU "${KEY}" "Language"
FunctionEnd
Function .onInit
 StrCpy $LANGUAGE ${LANG_ENGLISH}
 !insertmacro MUI_LANGDLL_DISPLAY
 StrCpy $Locale "en"
 StrCmp $LANGUAGE ${LANG_DUTCH} 0 +2
 StrCpy $Locale "nl"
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
 MessageBox MB_ICONSTOP "$(BrowserRequired)"
 Abort
 found:
 ReadRegStr $0 HKCU "${KEY}" "DisplayVersion"
 ${If} $0 != ""
  IfFileExists "$DESKTOP\Steam Controller for Windows.lnk" +2 0
  SectionSetFlags 1 0
  ReadRegStr $0 HKCU "${RUN}" "SCWBattery"
  ${If} $0 != ""
   SectionSetFlags 2 1
  ${EndIf}
 ${EndIf}
FunctionEnd
Function Launch
 ExecShell "open" "$SMPROGRAMS\Steam Controller for Windows\Steam Controller for Windows.lnk"
FunctionEnd
Section "$(CoreFiles)"
 SectionIn RO
 Delete "$INSTDIR\SteamController-Windows-1.3.uf2"
 SetOutPath "$INSTDIR"
 Delete "$INSTDIR\SteamController-Windows-1.1.uf2"
 !insertmacro StopTray
 DeleteRegValue HKCU "${RUN}" "SCWBattery"
 Delete "$INSTDIR\SteamController-Windows-1.2.1.uf2"
 ${If} ${RunningX64}
  File "SCWBattery.exe"
  File "SCWUpdate.exe"
  WriteRegStr HKCU "Software\Classes\scw-update" "" "URL:Steam Controller firmware"
  WriteRegStr HKCU "Software\Classes\scw-update" "URL Protocol" ""
  WriteRegStr HKCU "Software\Classes\scw-update\shell\open\command" "" '"$INSTDIR\SCWUpdate.exe" "%1"' 
 ${EndIf}
 File "Studio.html"
 File "Studio.js"
 File "Keys.js"
 File "Language.js"
 File "Manual.txt"
 File "Studio.ico"
 File "..\downloads\SteamController-Windows-1.3.1.uf2"
 File "Handleiding.txt"
 File /oname=LICENSE.txt "..\LICENSE"
 ${StrRep} $1 "$INSTDIR" "\" "/"
 ${StrRep} $1 "$1" "%" "%25"
 ${StrRep} $1 "$1" "#" "%23"
 ${StrRep} $1 "$1" " " "%20"
 StrCpy $Args '--app="file:///$1/Studio.html#$Locale"'
 CreateDirectory "$SMPROGRAMS\Steam Controller for Windows"
 CreateShortCut "$SMPROGRAMS\Steam Controller for Windows\Steam Controller for Windows.lnk" "$Browser" "$Args" "$INSTDIR\Studio.ico"
 CreateShortCut "$SMPROGRAMS\Steam Controller for Windows\Firmware.lnk" "$INSTDIR"
 CreateShortCut "$SMPROGRAMS\Steam Controller for Windows\Handleiding.lnk" "$INSTDIR\Handleiding.txt"
 CreateShortCut "$SMPROGRAMS\Steam Controller for Windows\Manual.lnk" "$INSTDIR\Manual.txt"
 WriteRegStr HKCU "${KEY}" "Language" "$LANGUAGE"
 CreateShortCut "$SMPROGRAMS\Steam Controller for Windows\Connection Health.lnk" "$Browser" '--app="file:///$1/Studio.html#health-$Locale"' "$INSTDIR\Studio.ico"
 ${If} ${RunningX64}
  CreateShortCut "$SMPROGRAMS\Steam Controller for Windows\Steam Battery.lnk" "$INSTDIR\SCWBattery.exe" "$Locale" "$INSTDIR\Studio.ico"
 ${EndIf}
 WriteUninstaller "$INSTDIR\Uninstall.exe"
 WriteRegStr HKCU "${KEY}" "DisplayName" "Steam Controller for Windows"
 WriteRegStr HKCU "${KEY}" "DisplayIcon" "$INSTDIR\Studio.ico"
 WriteRegStr HKCU "${KEY}" "DisplayVersion" "1.3.1"
 WriteRegStr HKCU "${KEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
 Delete "$DESKTOP\Steam Controller for Windows.lnk"
 Delete "$SMSTARTUP\Steam Controller for Windows.lnk"
SectionEnd
Section "$(DesktopLink)"
 CreateShortCut "$DESKTOP\Steam Controller for Windows.lnk" "$Browser" "$Args" "$INSTDIR\Studio.ico"
SectionEnd
LangString TrayName ${LANG_ENGLISH} "Battery in taskbar at sign-in (x64)"
LangString TrayName ${LANG_DUTCH} "Batterij in taakbalk bij aanmelden (x64)"
Section /o "$(TrayName)"
 ${If} ${RunningX64}
  WriteRegStr HKCU "${RUN}" "SCWBattery" '"$INSTDIR\SCWBattery.exe" $Locale'
  Exec '"$INSTDIR\SCWBattery.exe" $Locale'
 ${EndIf}
SectionEnd
Section "Uninstall"
 !insertmacro StopTray
 DeleteRegValue HKCU "${RUN}" "SCWBattery"
 DeleteRegValue HKCU "Software\SteamControllerWindows" "Alerts"
 Delete "$INSTDIR\SCWBattery.exe"
 Delete "$INSTDIR\SCWUpdate.exe"
 DeleteRegKey HKCU "Software\Classes\scw-update"
 Delete "$SMPROGRAMS\Steam Controller for Windows\Steam Battery.lnk"
 Delete "$SMPROGRAMS\Steam Controller for Windows\Connection Health.lnk"
 Delete "$INSTDIR\Manual.txt"
 Delete "$INSTDIR\Language.js"
 Delete "$SMPROGRAMS\Steam Controller for Windows\Manual.lnk"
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
 Delete "$INSTDIR\SteamController-Windows-1.3.1.uf2"
 Delete "$INSTDIR\Handleiding.txt"
 Delete "$INSTDIR\LICENSE.txt"
 Delete "$INSTDIR\Uninstall.exe"
 RMDir "$INSTDIR"
 DeleteRegKey HKCU "${KEY}"
SectionEnd
