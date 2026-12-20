@echo off
rem EFT ve Sedona 7.0 - bu klasordeki index.html dosyasini Edge uygulama penceresinde, ekran boyutuna gore acar.
rem Klasor adinda bosluk, Turkce harf, & veya % olsa da calisir: yol PowerShell icinde dogru bir file:/// adresine cevrilir.
rem Edge, 6.2 ile ayni varsayilan profili kullanir; bu yuzden eski kayitlar 7.0 icinde gorunur.
setlocal
set "ES_DIR=%~dp0"
powershell -NoProfile -NonInteractive -WindowStyle Hidden -Command "$ErrorActionPreference='Stop'; $f=Join-Path $env:ES_DIR 'index.html'; $u=([System.Uri]$f).AbsoluteUri; try { Add-Type -AssemblyName System.Windows.Forms; $a=[System.Windows.Forms.Screen]::PrimaryScreen.WorkingArea } catch { $a=New-Object System.Drawing.Rectangle 0,0,1280,860 }; $w=[Math]::Max(380,[Math]::Min(1280,[int]($a.Width*0.82))); $h=[Math]::Max(560,[Math]::Min(940,[int]($a.Height*0.92))); $x=$a.X+[int](($a.Width-$w)/2); $y=$a.Y+[int](($a.Height-$h)/2); $p=@('--app='+$u,'--window-size='+$w+','+$h,'--window-position='+$x+','+$y); $e=@(@([Environment]::GetFolderPath('ProgramFilesX86'),[Environment]::GetFolderPath('ProgramFiles'),[Environment]::GetFolderPath('LocalApplicationData')) | Where-Object { $_ } | ForEach-Object { Join-Path $_ 'Microsoft\Edge\Application\msedge.exe' }) | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1; if ($e) { Start-Process -FilePath $e -ArgumentList $p } else { Start-Process -FilePath 'msedge' -ArgumentList $p }"
if errorlevel 1 start "" "%~dp0index.html"
endlocal
