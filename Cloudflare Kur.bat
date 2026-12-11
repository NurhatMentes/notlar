@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo === Cloudflare girisi (bir kez; giris dusersa tekrar) ===
echo Tarayicida Cloudflare hesabina giris yapip "Allow" de.
npx wrangler login
if errorlevel 1 ( echo Giris yapilamadi. & pause & exit /b 1 )
echo.
echo Tamam. Artik "Yayinla.bat" siteyi https://notlar.rastirma.workers.dev adresine yollar.
pause
