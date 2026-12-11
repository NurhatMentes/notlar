@echo off
rem Notlar sitesini yerel bir sunucu uzerinden acar (YouTube oynatici dosyadan acilan sayfada calismaz).
cd /d "%~dp0"
set "URL=http://127.0.0.1:8765/Notlar.html?yerel=1"
set "PY=python"
python --version >nul 2>nul || set "PY=py -3"
%PY% --version >nul 2>nul || goto dosya
start "Notlar sunucusu (kapatma)" /min %PY% -m http.server 8765 --bind 127.0.0.1 --directory "%~dp0"
timeout /t 1 /nobreak >nul
goto ac
:dosya
set "URL=%~dp0Notlar.html"
:ac
where msedge >nul 2>nul && (start "" msedge "%URL%" & exit /b)
if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" (start "" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" "%URL%" & exit /b)
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (start "" "%ProgramFiles%\Google\Chrome\Application\chrome.exe" "%URL%" & exit /b)
start "" "%URL%"
