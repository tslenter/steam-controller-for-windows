@echo off
setlocal EnableExtensions DisableDelayedExpansion
cd /d "%~dp0" || exit /b 1
set "PUBLISH_FILE=%~f0"
set "GH_HOST=github.com"
set "GIT_TERMINAL_PROMPT=0"
powershell.exe -NoProfile -Command "$src=[IO.File]::ReadAllText($env:PUBLISH_FILE); & ([scriptblock]::Create(($src -split '(?m)^# BEGIN-PS\r?$',2)[1]))"
set "RC=%errorlevel%"
pause
exit /b %RC%
# BEGIN-PS
$ErrorActionPreference='Stop'
$repo='tslenter/steam-controller-for-windows'
$url="https://github.com/$repo"
$tag='v1.3.1'
$base='733dad37b39dc019e2971f76df98a365b975a906'
$root=(Get-Location).Path
$work=Join-Path $env:TEMP ('Steam13-'+[guid]::NewGuid().ToString('N'))
$nl=(Read-Host '1. English / 2. Nederlands [1]') -eq '2'
function Say($en,$du){if($nl){$du}else{$en}}
function RunCmd([string]$program,[string[]]$argv){
 & $program @argv
 if($LASTEXITCODE -ne 0){throw "$program $($argv[0]) ($LASTEXITCODE)"}
}
function LoginName {
 $result= & gh api user --hostname github.com --jq '.login'
 if($LASTEXITCODE -ne 0 -or !$result){throw 'Check GitHub CLI / gh auth login -h github.com -w'}
 return (($result -join '').Trim())
}
try{
 $login=LoginName
 Write-Host "GitHub.com / $login"
 if($login -ine 'tslenter'){
  if($env:GH_TOKEN -or $env:GITHUB_TOKEN){throw 'Check GH_TOKEN / GITHUB_TOKEN'}
  if((Read-Host (Say 'Switch to tslenter? [y/N]' 'Omschakelen naar tslenter? [j/N]')) -notmatch '^[yj]$'){exit 1}
  RunCmd gh @('auth','switch','-h','github.com','-u','tslenter')
  if((LoginName) -ine 'tslenter'){throw 'GitHub account'}
 }
 $files=@('Manifest.sha256')
 foreach($line in Get-Content -LiteralPath 'Manifest.sha256'){
  if($line -notmatch '^([a-f0-9]{64})  ([a-z0-9_./-]+)$'){throw "Manifest / $line"}
  $rel=$Matches[2];$sum=$Matches[1]
  if($rel.Contains('..') -or $rel.StartsWith('/') -or $rel.StartsWith('.git/')){throw $rel}
  if((Get-FileHash -LiteralPath $rel -Algorithm SHA256).Hash -ine $sum){throw "SHA256 / $rel"}
  $files+=$rel
 }
 RunCmd git @('-c','core.autocrlf=false','clone','--branch','main','--single-branch',"$url.git",$work)
 Set-Location -LiteralPath $work
 RunCmd git @('config','core.autocrlf','false')
 $head=(RunCmd git @('rev-parse','HEAD')).Trim()
 $old=@('downloads/SteamController-Windows-1.2.1.uf2','downloads/SteamController-Windows-Setup-1.2.1.exe')
 foreach($f in $files){
  $dest=Join-Path $work $f
  $null=[IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($dest))
  Copy-Item -LiteralPath (Join-Path $root $f) -Destination $dest -Force
 }
 foreach($f in $old){if(Test-Path -LiteralPath $f){Remove-Item -LiteralPath $f}}
 RunCmd git @('add','-A')
 & git diff --cached --quiet
 $diff=$LASTEXITCODE
 if($diff -gt 1){throw 'git diff'}
 $tagRefs=@(RunCmd git @('ls-remote','--tags','origin',"refs/tags/$tag"))
 if($tagRefs.Count){
  Write-Host (Say 'The tag already exists. Nothing was overwritten.' 'Deze tag bestaat al. Er is niets overschreven.')
  RunCmd gh @('release','view',$tag,'-R',$repo,'--json','url','--jq','.url')
  exit 0
 }
 if($diff -and $head -ne $base){throw (Say 'Main changed since packaging. Review changes before publishing.' 'Main is sinds het inpakken gewijzigd. Controleer eerst de wijzigingen.')}
 RunCmd git @('--no-pager','diff','--cached','--stat')
 Write-Host "$url / $tag"
 if((Read-Host (Say 'Publish main and release v1.3.1? [y/N]' 'Main en release v1.3.1 publiceren? [j/N]')) -notmatch '^[yj]$'){exit 0}
 if($diff){
  RunCmd git @('-c','user.name=tslenter','-c','user.email=tslenter@users.noreply.github.com','commit','-m','Steam Controller for Windows 1.3.1 - Simplified setup and firmware updater')
  RunCmd git @('-c','credential.helper=','-c','credential.helper=!gh auth git-credential','push','origin','main')
 }
 $commit=(RunCmd git @('rev-parse','HEAD')).Trim()
 RunCmd gh @('release','create',$tag,'-R',$repo,'--target',$commit,'--title','Steam Controller for Windows 1.3.1','--notes-file','RELEASE.md','downloads/SteamController-Windows-Setup-1.3.1.exe','downloads/SteamController-Windows-1.3.1.uf2','downloads/SHA256SUMS')
 Write-Host "$url/releases/tag/$tag"
 exit 0
}catch{
 Write-Host $_.Exception.Message -ForegroundColor Red
 Write-Host (Say 'Stopped. No forced updates.' 'Gestopt. Geen geforceerde updates.')
 exit 1
}
