# İBY Araştırma Notları

Ezoterik / UFO / antik uygarlık konulu YouTube videolarının araştırma notları ve bunları okumak için tek dosyalık bir site.

Bu depo yalnızca siteyi (`Notlar.html`) ve **şifreli** not paketini (`notlar.enc`) içerir.
Notların kendisi depoda yoktur; paket, doğru kullanıcı adı ve parola girilince tarayıcıda çözülür.

## Nasıl çalışır
- Notlar Obsidian uyumlu Markdown dosyalarıdır (`10-Kaynaklar`: video notları, `20-Kavramlar`: kişi/yer/kavram notları, `30-Analiz`: zaman çizelgesi).
- `_arac/site_build.py` bu dosyaları gzip + AES-256-GCM ile tek pakete çevirir. Anahtar, kullanıcı adı ve paroladan PBKDF2-HMAC-SHA256 (600.000 tur) ile türetilir. Parola hiçbir yere yazılmaz ve gönderilmez.
- `Notlar.html` paketi indirir, tarayıcıda çözer; arama, filtre ve bağlantılar tamamen yerelde çalışır.
- Bilgisayarda açıldığında aynı sayfa klasörü doğrudan okur ve değişiklikleri `.md` dosyalarına yazar (iddia durumu, kontrol kutuları, not düzenleme).

## Güvenlik sınırı
GitHub Pages statik bir sunucudur; sunucu tarafında oturum veya deneme sınırı yoktur. Koruma tamamen şifrelemeye dayanır:
paketi indiren biri parolayı bilmeden içeriği okuyamaz, ama çevrim dışı deneme yapabilir. Bu yüzden uzun bir parola cümlesi kullanın.

## Dosyalar
- `Notlari Ac.bat` — siteyi bilgisayarda açar (Edge/Chrome).
- `Yayinla.bat` — paketi üretir (kullanıcı adı/parola sorar), commit eder, GitHub'a gönderir.
- `Yeni Video Ekle.bat` — yeni videoları Whisper ile yazıya döker, not bekleyenleri listeler.
- `_arac/normalize.py` — notlardaki ad yazımlarını tekleştirir, iddiaları dakikaya göre sıralar.
