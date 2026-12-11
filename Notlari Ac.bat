@echo off
rem Notlar sitesini Edge (yoksa Chrome, yoksa varsayilan tarayici) ile acar.
set "SAYFA=%~dp0Notlar.html"
where msedge >nul 2>nul && (start "" msedge "%SAYFA%" & exit /b)
if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" (start "" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" "%SAYFA%" & exit /b)
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (start "" "%ProgramFiles%\Google\Chrome\Application\chrome.exe" "%SAYFA%" & exit /b)
start "" "%SAYFA%"
