@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo === Cloudflare Pages ilk kurulum (bir kez) ===
echo 1) Tarayicida Cloudflare hesabina giris yapman istenecek (hesap yoksa ucretsiz ac: dash.cloudflare.com).
echo 2) Sonra "notlar" adinda bir Pages projesi olusturulur.
echo.
npx --yes wrangler login
if errorlevel 1 ( echo Giris yapilamadi. & pause & exit /b 1 )
npx --yes wrangler pages project create notlar --production-branch main
echo ok> "_arac\cloudflare.ok"
echo.
echo Kurulum tamam. Artik "Yayinla.bat" her seferinde siteyi Cloudflarea da yollar.
echo Site adresi: https://notlar.pages.dev  (ad doluysa yukaridaki ciktida yazan adres)
pause
