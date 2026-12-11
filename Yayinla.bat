@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo === Notlari sifreleyip yayinlama ===
echo Her yayinda ayni kullanici adi ve parolayi gir; siteye girerken de bunlar sorulur.
echo.
python "_arac\site_build.py"
if errorlevel 1 ( echo HATA: paket uretilemedi. & pause & exit /b 1 )
git add -A
git commit -m "Notlar guncellendi %date% %time%"
git push
echo.
echo Bitti. GitHub Pages birkac dakika icinde guncellenir.
pause
