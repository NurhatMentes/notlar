@echo off
rem Yeni arayuzu (v2, gelistirme surumu) yerel sunucu uzerinden acar. Eski arayuz: "Notlari Ac.bat"
cd /d "%~dp0"
set "URL=http://127.0.0.1:8765/app/?yerel=1"
set "PY=python"
python --version >nul 2>nul || set "PY=py -3"
start "Notlar sunucusu (kapatma)" /min %PY% -m http.server 8765 --bind 127.0.0.1
timeout /t 1 /nobreak >nul
where msedge >nul 2>nul && (start "" msedge "%URL%" & exit /b)
if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" (start "" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" "%URL%" & exit /b)
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (start "" "%ProgramFiles%\Google\Chrome\Application\chrome.exe" "%URL%" & exit /b)
start "" "%URL%"
