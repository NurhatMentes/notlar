# Cloudflare: gizli repo + telefondan erişim + e-posta ile giriş

## 1. Siteyi Cloudflare Pages'e yollamak (bir kez kurulum)
1. Giriş yapıldı (Cloudflare Kur.bat). `Yayinla.bat` her yayında `_site` klasörünü `npx wrangler deploy` ile yollar (ayar: wrangler.jsonc).
2. Adres: **https://notlar.rastirma.workers.dev**
3. Giriş düşerse (aylar sonra) `Cloudflare Kur.bat` ile yeniden gir.
4. Artık GitHub'daki repoyu gizli yapabilirsin: github.com/NurhatMentes/notlar → Settings → en altta Danger Zone → Change visibility → Private. (GitHub Pages kapanır, Cloudflare adresi çalışmaya devam eder.)

## 2. E-posta doğrulamalı giriş kapısı (Cloudflare Access, ücretsiz)
Şifreli paketin üstüne sunucu tarafında ikinci bir kapı: siteye girmeden önce e-postana gelen 6 haneli kod istenir.
1. dash.cloudflare.com → sol menü **Zero Trust** (ilk seferde ücretsiz "Free" planı seçilir, kart istenebilir ama ücret alınmaz).
2. **Access → Applications → Add an application → Self-hosted**.
3. Application name: `Notlar`. Application domain: `notlar.rastirma.workers.dev`. Session duration: 1 month (telefonda sık sık kod girmemek için).
4. **Policies → Add a policy**: Policy name `Ben`, Action **Allow**, Include → Selector **Emails** → e-posta adresini yaz. Kaydet.
5. **Settings → Authentication → Login methods**: "One-time PIN" açık olsun (varsayılan açık).
6. Kısa yol: **Workers & Pages → notlar → Settings → Domains & Routes → workers.dev → "Enable Cloudflare Access"** düğmesi de aynı işi tek tıkla yapar (e-posta listesini sorar).

Sonuç: Siteye giren herkes önce e-posta ister; yalnız senin adresin kabul edilir, koda sahip olmayan paketi indiremez bile. İçeride yine site parolası sorulur (ikinci katman; istersen sonra `Yayinla.bat`'ta daha kısa bir parola seçebilirsin).

## 3. Telefonda
Adrese gir → e-posta kodu → site parolası → "Bu cihazda açık kalsın" işaretle. Bir ay boyunca tekrar sorulmaz.
