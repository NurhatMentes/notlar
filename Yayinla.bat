@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo === Notlari sifreleyip yayinlama ===
echo Her yayinda ayni kullanici adi ve parolayi gir; siteye girerken de bunlar sorulur.
echo.
set "PY=python"
python --version >nul 2>nul || set "PY=py -3"
%PY% -c "import cryptography" >nul 2>nul || (echo Gerekli paket kuruluyor... & %PY% -m pip install -q cryptography)
%PY% "_arac\site_build.py"
if errorlevel 1 ( echo HATA: paket uretilemedi. & pause & exit /b 1 )
echo.
echo Cloudflarea yollaniyor (https://notlar.rastirma.workers.dev)...
set WRANGLER_HIDE_BANNER=true
npx wrangler deploy
if errorlevel 1 echo Cloudflare yuklemesi basarisiz. Giris dusmus olabilir: "Cloudflare Kur.bat" calistir.
git add -A
git commit -m "Notlar guncellendi %date% %time%"
git push
echo.
echo Bitti.
pause
