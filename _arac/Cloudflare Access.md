# Cloudflare: gizli repo + telefondan erişim + e-posta ile giriş

## 1. Siteyi Cloudflare Pages'e yollamak (bir kez kurulum)
1. `Cloudflare Kur.bat` çalıştır. Tarayıcı açılır; Cloudflare hesabına gir (hesap yoksa ücretsiz aç) ve "Allow" de.
2. Betik `notlar` adında bir Pages projesi açar. Bundan sonra `Yayinla.bat` her yayında `_site` klasörünü Cloudflare'e yollar.
3. Adres: https://notlar.pages.dev (ad doluysa Cloudflare farklı bir ad verir; betik çıktısında yazar).
4. Artık GitHub'daki repoyu gizli yapabilirsin: github.com/NurhatMentes/notlar → Settings → en altta Danger Zone → Change visibility → Private. (GitHub Pages kapanır, Cloudflare adresi çalışmaya devam eder.)

## 2. E-posta doğrulamalı giriş kapısı (Cloudflare Access, ücretsiz)
Şifreli paketin üstüne sunucu tarafında ikinci bir kapı: siteye girmeden önce e-postana gelen 6 haneli kod istenir.
1. dash.cloudflare.com → sol menü **Zero Trust** (ilk seferde ücretsiz "Free" planı seçilir, kart istenebilir ama ücret alınmaz).
2. **Access → Applications → Add an application → Self-hosted**.
3. Application name: `Notlar`. Application domain: `notlar.pages.dev` (Pages adresin neyse). Session duration: 1 month (telefonda sık sık kod girmemek için).
4. **Policies → Add a policy**: Policy name `Ben`, Action **Allow**, Include → Selector **Emails** → e-posta adresini yaz. Kaydet.
5. **Settings → Authentication → Login methods**: "One-time PIN" açık olsun (varsayılan açık).
6. Son olarak Pages projesinde erişimi Access'e bağla: **Workers & Pages → notlar → Settings → Enable access policy** (ya da Access uygulamasında domain olarak Pages adresini verdiğin için zaten devreye girer; adrese girip kontrol et).

Sonuç: Siteye giren herkes önce e-posta ister; yalnız senin adresin kabul edilir, koda sahip olmayan paketi indiremez bile. İçeride yine site parolası sorulur (ikinci katman; istersen sonra `Yayinla.bat`'ta daha kısa bir parola seçebilirsin).

## 3. Telefonda
Adrese gir → e-posta kodu → site parolası → "Bu cihazda açık kalsın" işaretle. Bir ay boyunca tekrar sorulmaz.
