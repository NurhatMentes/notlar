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

AKIŞ
- Yeni video: videoyu iby klasörüne koy → "Yeni Video Ekle.bat" → BEKLEYEN.md'deki mesajı Claude Code'a ver → notlar yazılır → normalize.py.
- Yayın: "Yayinla.bat" (kullanıcı adı + parola sorar; aynı bilgilerle siteye girilir).
- Ad yazımı standartları: not_brief.md; kavram notu şablonu: kavram_brief.md; zaman: zaman_brief.md.
- Anlatıcı adı: "İlhan Berat Yılmam" (kullanıcı düzeltti).

BİLİNEN EKSİKLER
- YouTube adresi bulunamayanlar (çoğu kaldırılmış İBY videosu): 2 Kasım, 23 Kasım, 30 Kasım canlı yayınları, 3X11NG, Afyonkarahisar Boyut Kapısı, Antarktika, Anunnakiler, Doğmadan Önce Sözleşme, Derin Devlet, Dünya Dışı Varlıklarla İletişim (aday DZWKzYMx_xE), Sirius-Göbeklitepe, Görünenin Ötesinde (aday NO9l70vdQv0), Mars Nükleer, ONLAR BİLİYORDU, ÜZERİ KAPATILMIŞ, videoplayback.
