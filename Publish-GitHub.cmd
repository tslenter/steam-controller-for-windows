@echo off
setlocal EnableExtensions DisableDelayedExpansion
cd /d "%~dp0" || exit /b 1
set "ROOT=%CD%"
set "SCRIPT=%~f0"
echo Steam Controller for Windows 1.2.1  /  GitHub v1.2.1-r2
set "GH_HOST=github.com"
set "REPO=tslenter/steam-controller-for-windows"
set "URL=https://github.com/%REPO%"
set "WORK=%TEMP%\SCW-v121-%RANDOM%-%RANDOM%"
set "GIT_TERMINAL_PROMPT=0"
set "EXE=SteamController-Windows-Setup-1.2.1.exe"
set "UF2=SteamController-Windows-1.2.1.uf2"
set "LANGUAGE_CHOICE=en"
echo 1. English
echo 2. Nederlands
choice /C 12 /D 1 /T 10 /M "Language / Taal"
if errorlevel 2 set "LANGUAGE_CHOICE=nl"
set "PUSHQ=Commit the listed changes and push to main?"
set "RELQ=Publish release v1.2.1-r2 with the installer and firmware?"
set "FAILMSG=Stopped. Check the last message. No forced updates were made."
set "EXISTS=Tag v1.2.1-r2 already exists. Check the release before proceeding."
set "INPUTERR=Use the full 1.2.1 Unified or R2 ZIP. Check the files and download checksums."
set "STOPMSG=Stopped. No new release was requested."
if "%LANGUAGE_CHOICE%"=="nl" (
 set "PUSHQ=Getoonde wijzigingen vastleggen en naar main pushen?"
 set "RELQ=Release v1.2.1-r2 met installer en firmware publiceren?"
 set "FAILMSG=Gestopt. Controleer de laatste melding. Er is niets geforceerd."
 set "EXISTS=Tag v1.2.1-r2 bestaat al. Controleer de release."
 set "INPUTERR=Gebruik de ZIP van 1.2.1 Unified of R2. Controleer de bestanden en controlesommen."
 set "STOPMSG=Gestopt. Geen nieuwe release aangevraagd."
)
where git >nul || goto failed
where gh >nul || goto failed
where powershell.exe >nul || goto failed
if not exist "Windows\Language.js" goto invalid
if not exist "README.nl.md" goto invalid
if not exist "downloads\SHA256SUMS" goto invalid
powershell.exe -NoProfile -NonInteractive -Command "$ErrorActionPreference='Stop'; foreach($name in @($env:EXE,$env:UF2)){ $hash=(Get-FileHash -LiteralPath ('downloads\'+$name) -Algorithm SHA256).Hash; if((Get-Content -LiteralPath 'downloads\SHA256SUMS') -notcontains ($hash+'  '+$name)){exit 1} }" || goto invalid
powershell.exe -NoProfile -NonInteractive -Command "$ErrorActionPreference='Stop'; if((Get-FileHash -LiteralPath ('downloads\'+$env:EXE)).Hash -ne '8f4e1eabaf6de258d8258ef89bb5c686f503f2e656a728cfd53f264390720447'){exit 1}; if((Get-FileHash -LiteralPath ('downloads\'+$env:UF2)).Hash -ne '861336c9060309f6ed6d4e74fa7e8f9ab00ec81411858715d12bf6fa186764ee'){exit 1}" || goto invalid
gh auth status --hostname github.com || goto failed
gh repo view "%REPO%" --json url -q .url || goto failed
if exist "%WORK%" goto failed
echo %WORK%
git -c credential.helper= -c "credential.helper=!gh auth git-credential" clone --single-branch --branch main --no-tags "%URL%.git" "%WORK%" || goto failed
cd /d "%WORK%" || goto failed
call :checktag
if errorlevel 1 goto failed
for %%F in (OpenPuck\git_version.h OpenPuck\mode_xinput.cpp BUILD.nl.txt BUILD.txt PUBLISH.md README.md README.nl.md RELEASE.md Windows\Handleiding.txt Windows\Keys.js Windows\Language.js Windows\Manual.txt Windows\Setup.nsi Windows\Studio.html Windows\Studio.js docs\configurator-nl.png docs\configurator.png docs\download-nl.svg docs\download.svg docs\firmware-nl.svg docs\firmware.svg docs\handleiding.md docs\manual.md downloads\SHA256SUMS downloads\SteamController-Windows-Setup-1.2.1.exe tests\wizard.py downloads\SteamController-Windows-1.2.1.uf2) do (
 if not exist "%ROOT%\%%F" goto invalid
 if not exist "%%~dpF" (
  mkdir "%%~dpF" || goto failed
 )
 copy /b /y "%ROOT%\%%F" "%%F" >nul || goto failed
 git add -- "%%F" || goto failed
)
copy /b /y "%SCRIPT%" "Publish-GitHub.cmd" >nul || goto failed
powershell.exe -NoProfile -NonInteractive -Command "$ErrorActionPreference='Stop'; $p=(Resolve-Path 'PUBLISH.md').Path; $s=[IO.File]::ReadAllText($p).Replace('v1.2.1 exists','v1.2.1-r2 exists').Replace('tag v1.2.1 al','tag v1.2.1-r2 al'); [IO.File]::WriteAllText($p,$s,[Text.UTF8Encoding]::new($false))" || goto failed
git add -- Publish-GitHub.cmd PUBLISH.md || goto failed
git diff --cached --quiet
if errorlevel 2 goto failed
if not errorlevel 1 goto release
git --no-pager diff --cached --stat || goto failed
echo %URL%  [main]
echo git -C "%WORK%" diff --cached
choice /C YN /M "%PUSHQ% Y = Yes / Ja"
if errorlevel 2 goto stop
if not errorlevel 1 goto stop
git -c user.name="tslenter" -c user.email="tslenter@users.noreply.github.com" commit -m "Align firmware and installer versions and remove login startup in 1.2.1" || goto failed
git -c credential.helper= -c "credential.helper=!gh auth git-credential" push origin HEAD:refs/heads/main || goto failed
:release
set "TARGET="
for /f %%I in ('git rev-parse HEAD') do set "TARGET=%%I"
if not defined TARGET goto failed
gh api "repos/%REPO%/commits/main" --jq .sha > "%WORK%\.git\verified-main.txt" || goto failed
set "REMOTE="
set /p REMOTE=<"%WORK%\.git\verified-main.txt"
if not "%REMOTE%"=="%TARGET%" goto failed
echo %URL%/commit/%TARGET%
choice /C YN /M "%RELQ% Y = Yes / Ja"
if errorlevel 2 goto stop
if not errorlevel 1 goto stop
call :checktag
if errorlevel 1 goto failed
gh release create v1.2.1-r2 "downloads\%EXE%" "downloads\%UF2%" downloads\SHA256SUMS --repo "%REPO%" --target "%TARGET%" --title "Steam Controller for Windows 1.2.1 (revision 2)" --notes-file RELEASE.md || goto failed
gh release view v1.2.1-r2 --repo "%REPO%" --json url,assets --jq ".url, .assets[].name" || goto failed
cd /d "%ROOT%"
pause
exit /b 0
:checktag
git -c credential.helper= -c "credential.helper=!gh auth git-credential" ls-remote --exit-code --tags origin refs/tags/v1.2.1-r2
if errorlevel 3 exit /b 1
if errorlevel 2 exit /b 0
if errorlevel 1 exit /b 1
echo %EXISTS%
echo %URL%/releases/tag/v1.2.1-r2
exit /b 1
:invalid
echo %INPUTERR%
:failed
echo %FAILMSG%
cd /d "%ROOT%"
pause
exit /b 1
:stop
echo %STOPMSG%
cd /d "%ROOT%"
pause
exit /b 0
