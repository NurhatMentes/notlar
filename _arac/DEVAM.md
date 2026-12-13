# iby video notları — durum (11.12.2026)

KONUM: Notlar Obsidian kasasında: C:\Users\nurha\OneDrive\Beynim\🔭 400-Arastirma\{10-Kaynaklar,20-Kavramlar,30-Analiz,90-Dokumler}. F:\Nurhat\Arastirma içindeki aynı adlı klasörler oraya junction (mklink /J); site, betikler ve bat'lar F: yolunu kullanmaya devam eder.

TAMAMLANDI
- 41 video → 41 transkript (90-Dokumler), 40 not (10-Kaynaklar; JBidenPedofil kaldırıldı, SIĞINAĞI_2 kopya).
- 86 kişi/yer/kavram notu (20-Kavramlar), zaman çizelgesi (30-Analiz/Zaman çizelgesi.md, 197 olay).
- Çelişkili iddialarda "(çelişki: …)" açıklaması; Kontrol edilecekler maddeleri "- [ ]" kutulu.
- Notlar.html: yerel (klasör bağlı, yazabilir) + çevrim içi (notlar.enc şifreli, yalnız okuma) sürüm.
- Repo: https://github.com/NurhatMentes/notlar (yalnız site + şifreli paket; notlar .gitignore'da).

SİTE SAYFALARI: Genel bakış (rastgele seçim + anlatıcı tablosu), Videolar, İddialar, Kişi/yer/kavram, Çapraz çelişkiler, Zaman çizelgesi (log ölçekli SVG + liste), Kontrol listesi, Bağlantı grafiği (canvas), Karşılaştır (kim ne demiş).
YAYIN: GitHub Pages (repo public kaldıkça) + Cloudflare Pages (Cloudflare Kur.bat bir kez; sonra Yayinla.bat _site/ klasörünü wrangler ile yollar; repo private olabilir).

KİTAPLAR: 30-Analiz/Kitaplar.md (109 kayıt, kitap_brief.md biçimi); sitede Kitaplar sayfası + not sayfasında kartlar.
YOUTUBE EKLEME: "YouTube Ekle.bat" → yt_ekle.py (yt-dlp, 480p mp4 + .json bilgi) → iby/YouTube/ → transcribe.py (transkript frontmatter'ına youtube/kanal yazar) → BEKLEYEN.md.
SİTE ADRESİ: https://notlar.rastirma.workers.dev (Cloudflare Workers static assets; wrangler.jsonc; Yayinla.bat = site_build + wrangler deploy + git push).

V2 (GELİŞTİRME DALI `gelistirme`, COMMIT/PUSH/YAYIN YOK — kullanıcı onayı bekleniyor):
- Yeni uygulama `app/` (index.html, app.css, js/core|store|model|views-a|views-b|app.js). Eski Notlar.html yerinde, yayındaki sürüm o.
- Mimari ve veri modeli: _arac/MIMARI.md. YZ talimatı: _arac/yz_brief.md. Açma: "Yeni Arayuz Ac.bat" (http://127.0.0.1:8765/app/?yerel=1).
- Yeni klasörler (ilk kayıtta uygulama oluşturur, kasadaki 400-Arastirma altında): 40-Kanitlar/{Iddialar,Kaynaklar,Dosyalar}, 50-Olaylar, 60-Arastirma, 70-Raporlar, 80-Gecmis/{YYYY-AA.md,surumler}.
- site_build.py: asıl veri klasörünü junction üzerinden bulur, yeni klasörleri pakete alır; app/ yalnız `_arac/v2_yayin.ok` varsa _site'a kopyalanır (onay kapısı).
- Geçiş için kalan: kullanıcı onayı → v2_yayin.ok oluştur, index.html yönlendirmesini app/ yap, commit + merge + Yayinla.
- Test: 36 sayfa hatasız; yazma akışları bellek ve OPFS (gerçek FileSystem handle) üzerinde doğrulandı; şifreli paket + salt okunur kip doğrulandı. Gerçek kasada showDirectoryPicker ile yazma kullanıcı tarafında denenmedi.

AKIŞ
- Yeni video: videoyu iby klasörüne koy → "Yeni Video Ekle.bat" → BEKLEYEN.md'deki mesajı Claude Code'a ver → notlar yazılır → normalize.py.
- Yayın: "Yayinla.bat" (kullanıcı adı + parola sorar; aynı bilgilerle siteye girilir).
- Ad yazımı standartları: not_brief.md; kavram notu şablonu: kavram_brief.md; zaman: zaman_brief.md.
- Anlatıcı adı: "İlhan Berat Yılmam" (kullanıcı düzeltti).

BİLİNEN EKSİKLER
- YouTube adresi bulunamayanlar (çoğu kaldırılmış İBY videosu): 2 Kasım, 23 Kasım, 30 Kasım canlı yayınları, 3X11NG, Afyonkarahisar Boyut Kapısı, Antarktika, Anunnakiler, Doğmadan Önce Sözleşme, Derin Devlet, Dünya Dışı Varlıklarla İletişim (aday DZWKzYMx_xE), Sirius-Göbeklitepe, Görünenin Ötesinde (aday NO9l70vdQv0), Mars Nükleer, ONLAR BİLİYORDU, ÜZERİ KAPATILMIŞ, videoplayback.

## v2 doğrulama turu (2026-12-11)
- Kullanıcı v2'yi henüz ONAYLAMADI. Commit / push / merge / yayın yok; `_arac/v2_yayin.ok` oluşturulmadı.
- Test sonuçları: `_arac/TEST-RAPORU.md` (71 başarılı, 0 başarısız, 3 denenmedi). Denenmeyen: gerçek klasör seçimiyle kasaya yazma (kullanıcı Ayarlar → "Öz-testi çalıştır" ile dener), tarayıcı yazdır penceresi, yayındaki gerçek paket.
- Veri katmanı: dosya açmak video notunu değiştirmez (bağ: dakika + parmak izi); kalıcı kimlik (`^i-…`) yalnız Ayarlar'daki onaylı geçişle yazılır; mevcut notu değiştiren her işlem önce sorar; geri yükleme önizlemeli ve bayt bayt.
- Deneme alanı: `app/?deneme=1` (tarayıcı içi kopya, gerçek notlara dokunmaz).
- `site_build.py`: `NOTLAR_VERI` + `NOTLAR_OUT` birlikte verilirse başka veri klasöründen deneme paketi üretir (yayını etkilemez).
- Ana sayfa yeniden tasarlandı ("araştırma masası" düzeni); diğer sayfalara dokunulmadı.

## Arayüz yenileme (2026-12-13)
- v2 hâlâ ONAYLANMADI; commit / push / yayın yok.
- Tasarım sistemi v3: `app/app.css` sonundaki merkezi değişkenler (renk, boşluk, yazı, köşe, sayfa genişliği). Sayfa genişliği 1280 → 1760 px.
- Sol menü 6 bölüm (daraltılabilir, alt bağlantılı); rotalar ve kısayollar aynı. `app/js/app.js` NAV_GROUPS / NAV_SUB.
- Ana ekran yeniden yazıldı (`viewMerkez`, `homeFeed`, `videoPairs`, `homeNet` — `app/js/views-a.js`).
- İddia dosyası ve defter kaydı: ana sütun + künye sütunu. Grafik, zaman çizelgesi, kaynak, karşılaştırma: stil düzeyinde.
- Ekran görüntüleri: `_arac/ekran/`. Depo kökündeki iki ZIP eski tasarımı içerir.
- Kullanıcı kendi klasöründe Ayarlar → "Öz-testi çalıştır"ı bu sürümle yeniden çalıştırmalı.
