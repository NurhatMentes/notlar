# İBY Araştırma — mimari ve veri modeli (v2)

## 1. Mevcut sistemin analizi (v1)
- **Veri**: Obsidian uyumlu Markdown. `10-Kaynaklar` video notları (frontmatter + Özet / İddialar / Anılan kitap / Kontrol edilecekler), `20-Kavramlar` kişi-yer-kavram notları, `30-Analiz` (Zaman çizelgesi.md, Kitaplar.md; satır başına `- anahtar: değer | …`), `90-Dokumler` transkriptler.
- **İddia satırı**: `- [ss:dd:sn] metin — söyleyen: … — durum: … (çelişki: …) — ilgili: [[…]]`.
- **Uygulama**: tek dosya `Notlar.html`. Yerelde File System Access API ile klasörü okur/yazar; çevrim içi `notlar.enc` (gzip → AES-256-GCM, anahtar PBKDF2-SHA256 600k tur, kullanıcı adı + parola) tarayıcıda çözülür, salt okunur.
- **Araçlar**: `site_build.py` (paket), `normalize.py`, `transcribe.py`, `yt_ekle.py`, `bekleyen.py`; `Yayinla.bat` (paket + Cloudflare + git).
- **Korunacak işlevler**: video notu ve detay, YouTube/yerel video + transkript eşlemesi, iddia durumları, kişi/yer/kavram, videolar arası çelişkiler, zaman çizelgesi, kitaplar, kontrol listesi, bağlantı grafiği, karşılaştırma, yerelde Markdown düzenleme, çevrim içi şifreli salt okunur kullanım.

## 2. v2 kararları
- **Markdown ve şifreleme aynen korunur.** Algoritma, anahtar türetme ve paket biçimi değişmedi; pakete yalnız yeni klasörler eklendi (eski uygulama bunları yok sayar).
- **Tek HTML yerine çok dosyalı, derlemesiz uygulama**: `app/index.html`, `app/app.css`, `app/js/*.js` (klasik script; framework ve bağımlılık yok). Eski `Notlar.html` yerinde durur; geçiş onayla yapılır.
- **Yeni veriler yeni klasörlerde**; mevcut notlar toplu dönüştürülmez. Mevcut bir nota yapılan her yazma tek satırlık/tek alanlık cerrahi değişikliktir ve öncesinde dosyanın kopyası `80-Gecmis/surumler` altına alınır.
- **Kalıcı kimlikler**: yeni kayıt türlerinin hepsinde `id:` (ör. `k-3f9a1c`). İddialar, araştırma dosyası açıldığında satır sonuna Obsidian blok kimliği alır (`^i-7ab2c9`); böylece metin ya da başlık değişse de bağ kopmaz. Video ve kavram notlarına `id:` atamak isteğe bağlıdır (Ayarlar → Kimlik ata; önce yedek).
- **Eşleştirme / tekrar önleme**: `aliases:` (Obsidian yerel alanı) + Türkçe harf katlama ile ad eşleştirme; kaynaklarda URL normalizasyonu.

## 3. Klasörler
| Klasör | İçerik | type |
|---|---|---|
| 10-Kaynaklar | video notları (değişmedi) | kaynak |
| 20-Kavramlar | kişi / yer / kavram profilleri (yeni isteğe bağlı alanlar) | kisi, yer, kavram |
| 30-Analiz | Zaman çizelgesi.md, Kitaplar.md (değişmedi) | analiz |
| 40-Kanitlar/Iddialar | iddia araştırma dosyaları | iddia-dosyasi |
| 40-Kanitlar/Kaynaklar | kaynak kayıtları (tekil; iddialara kanıt olarak bağlanır) | kaynak-kaydi |
| 40-Kanitlar/Dosyalar | eklenen PDF vb. (pakete girmez) | — |
| 50-Olaylar | olay profilleri | olay |
| 60-Arastirma | defter notları, hipotezler, sorular; `_Kuyruk.md`, `_Karsilastirmalar.md` | defter |
| 70-Raporlar | kaydedilen raporlar | rapor |
| 80-Gecmis | aylık değişiklik günlüğü (`YYYY-AA.md`), `surumler/` dosya kopyaları (pakete girmez) | gecmis |
| 90-Dokumler | transkriptler (değişmedi) | transkript |

## 4. Kayıt biçimleri
### İddia dosyası — `40-Kanitlar/Iddialar/<id> <başlık>.md`
```
---
type: iddia-dosyasi
id: i-7ab2c9
baslik: "…"
video: "[[Video başlığı]]"
zaman: "00:12:40"
soyleyen: "…"
kategori: "…"
arastirma: arastiriliyor      # arastirilmadi | arastiriliyor | kaynak-bekliyor | degerlendirme-bekliyor | tamamlandi
ilk_kayit: 2026-12-12
son_arastirma: 2026-12-12
tags: [tur/iddia-dosyasi]
---
## İddia (videodaki hâli)
> …
## Sade açıklama
## Kanıtlar
- kanıt: e-1a2b3c | yön: destekliyor | sınıf: akademik makale | kid: k-3f9a1c | kaynak: [[Kaynak dosya adı]] | bölüm: s. 12 | özet: … | ilişki: … | güven: yüksek | not: … | köken: elle | onay: evet | eklendi: 2026-12-12
## Değerlendirme
### <7 sabit soru başlığı>
## Notlar
```
- `yön`: destekliyor / karşı çıkıyor / bağlam. `köken: yz` + `onay: hayır` olan kanıtlar "onay bekleyen öneri" olarak ayrı gösterilir ve hiçbir sayıma girmez.
- **Doğruluk durumu** (doğrulanmadı / çelişkili / destekli / çürütüldü) video notundaki iddia satırında kalır; **araştırma ilerlemesi** dosyadadır. "Destekli", kesin kanıtlandı demek değildir.

### Kaynak kaydı — `40-Kanitlar/Kaynaklar/<ad>.md`
frontmatter: `id, ad, yazar, kategori (1–10), yayin_tarihi, url, erisim_tarihi, dosya, olcutler: [...], guven, aliases`; bölümler: Açıklama, Güvenilirlik gerekçesi, Araştırmacı notu, İlgili (wikilink listesi).
Gösterge puanı = kategori tabanı + işaretlenen ölçütler; dökümü ekranda gösterilir. Kaynağın güvenilirliği, iddianın doğruluğu değildir.

### Olay — `50-Olaylar/<ad>.md`
frontmatter: `id, title, kategori, tarih, bitis, yer, aliases`; bölümler: Özet, Tanıklar, Belgeler, Farklı anlatımlar, İlgili. Tarih: `1947-07-08`, `1947`, `-9500` (M.Ö.).

### Profil alanları — `20-Kavramlar/*.md` (isteğe bağlı)
`aliases, dogum, olum, meslek, uzmanlik, konum, koordinat, donem, koken`.

### Defter — `60-Arastirma/<başlık>.md`
frontmatter: `id, tur (not | hipotez | soru), title, durum, olusturma, guncelleme, iddialar: [i-…], kaynaklar: [k-…]`.
Hipotez bölümleri: Hipotez, Destekleyen kaynaklar, Karşıt kaynaklar, Test edilecek noktalar, Son değerlendirme.

### Kuyruk — `60-Arastirma/_Kuyruk.md`
`- [ ] kuyruk: q-… | öncelik: yüksek | tür: … | konu: … | bağ: … | eklendi: …` ; bitince `- [x] … | bitti: … | sonuç: …` (silinmez).

### Karşılaştırma kümeleri — `60-Arastirma/_Karsilastirmalar.md`
`- küme: c-… | başlık: … | iddialar: i-a, i-b | ortak: … | çelişen: … | eksik: … | onay: tarih`. Otomatik benzerlik yalnız öneridir; küme kullanıcı onayıyla kaydedilir.

### Merak kartları — `60-Arastirma/_Merak.md`
Uygulamadan eklenen kartlar. Satır: `- merak: m-xxxxxx | başlık: … | metin: … | tür: Belgeli / Araştırmacı görüşü / Rivayet | konu: … | kaynak: … | adres: https://… | ilgili: Ad 1, Ad 2 | eklendi: YYYY-AA-GG`. `ilgili` adları geçen sayfalarda kart kendiliğinden görünür. Hazır kartlar bu dosyada değil, `app/js/curiosities-data.js` içindedir.

### Geçmiş — `80-Gecmis/YYYY-AA.md`
`- 2026-12-12 14:03 | tür: iddia-durum | kayıt: <dosya> | öz: … | önce: … | sonra: …`

## 5. Yapay zekâ hazırlığı
Zorunlu API yok. YZ (ör. Claude Code) öneri yazacaksa: kanıt satırını `köken: yz | onay: hayır` ile ve kaynak URL'si/tarihi/bölümüyle ekler; uygulama bunları "onay bekleyen öneriler" olarak gösterir, kullanıcı onaylayınca `onay: evet` olur. Talimat: `_arac/yz_brief.md`.

## 6. Arama
Tek dizin (tüm kayıt türleri), Türkçe harf katlama. `searchProviders` dizisine ileride anlamsal arama sağlayıcısı eklenebilir.

## Ek (2026-12-11): eski notları koruyan veri katmanı
- **Dosya ↔ iddia bağı**: araştırma dosyası (`40-Kanitlar/Iddialar/i-xxxxxx.md`) iddiayı `video` + `dakika` + `parmak` (iddia metninin özeti) + `sira` alanlarıyla bulur. Video notuna hiçbir şey yazılmaz. Eşleşme sırası: kalıcı kimlik → dakika + parmak izi → notun başka yerinde parmak izi → dakika + sıra → metin benzerliği (≥ 0,7). Bulunamazsa dosya "sahipsiz" olarak Ayarlar'da listelenir.
- **Kalıcı kimlik geçişi** (isteğe bağlı): Ayarlar → geçiş penceresi, değişecek dosyaları ve örnek satırları gösterir; yalnız işaretlenen dosyalara `^i-xxxxxx` eklenir. Eski arayüz bu eki yok sayar.
- **Yazma koruması**: `10-Kaynaklar`, `20-Kavramlar`, `30-Analiz`, `90-Dokumler` içindeki var olan bir dosya değişecekse `askLegacy` onay ister; her değişiklikten önce eski hâl `80-Gecmis/surumler` altına kopyalanır.
- **Geri yükleme**: `readBackup` (JSON/ZIP doğrulama) → `restorePlan` (yeni/farklı/aynı) → `restoreApply` (seçilenler, bayt bayt).
- **Deneme alanı**: `?deneme=1`, tarayıcının özel dosya sistemi (OPFS); gerçek klasörle aynı `FsBackend` kodu.
- **Öz-test**: `fsSelfTest` bağlı klasörde `zz-oztest-…` alt klasöründe çalışır, sonunda siler.

## Ek (2026-12-25): Merak Dolabı, ekran açıklamaları ve tasarım v4
| Dosya | Görevi |
|---|---|
| `app/js/curiosities-data.js` | Hazır kartlar (`CURIOSITIES`), kesinlik türleri (`CURIOSITY_KINDS`), köprü anları (`TIME_ANCHORS`). Yalnız veri; **herkese açıktır**, arşivden bilgi yazılmaz |
| `app/js/curiosities.js` | Kart bileşeni, günün merakı, Zaman Köprüsü, arşivden hesaplanan kartlar, kart ekleme/düzenleme |
| `app/js/guide.js` | "Bu ekran nasıl okunur?" açıklamaları. Yeni sayfa eklenince `GUIDES`'a anahtarı eklenir; durum açıklamaları `ST`'den okunur |

- **Serpiştirme**: `curiositySection(adlar, sınır)` bir sayfadaki adlarla eşleşen kartları basar, eşleşme yoksa hiçbir şey basmaz. Video, iddia, varlık sayfaları kullanır. Boş sonuçlarda `emptyWithCuriosity(ileti)`.
- **Zaman Köprüsü**: kemer genişliği yıl farkıyla orantılıdır; payı %7'nin altındaki kemer görünür kalsın diye büyütülür, sayı gerçektir. Sıfır yılı olmadığından M.Ö.→M.S. farkı bir eksik hesaplanır.
- **"Arşivinden" kartları** yalnız sayımdır, hüküm değildir; her kart "Nasıl hesaplandı?" satırı taşır.
- **Arama**: üst çubuk (`#gs`) ve ana ekran (`#hs`) aynı `drawSearch` işlevini kullanır; sayfa adları da aranır.
- **Renkler** `app/app.css` başındaki `:root` bloğundadır. Tür renkleri (`--t-*`) grafik, çizelge ve envanterde ortaktır; altın (`--gold`) yalnız merak kartlarındadır. Durum renkleri her zaman yazıyla birlikte kullanılır.
- **Yazı tipleri** `app/fonts/` içindedir (Marcellus, Commissioner; OFL 1.1). Dış istek yoktur.
