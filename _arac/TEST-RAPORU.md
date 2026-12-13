# Yeni arayüz (v2) doğrulama raporu — 2026-12-11

Dal: `gelistirme` · commit / push / merge / yayın **yapılmadı** · `_arac/v2_yayin.ok` yok (v2 yayına girmez).

## Testlerin koşulduğu ortam

- **Deneme alanı**: tarayıcının kendi özel dosya sistemi (OPFS). Gerçek 173 not dosyasının birebir kopyası buraya alındı. Okuma/yazma gerçek dosya tanıtıcılarıyla (FileSystemHandle) yapılır; yani uygulamanın bilgisayardaki klasöre yazarken kullandığı kodun aynısı çalışır.
- **Gerçek klasör seçimi (`showDirectoryPicker`) ile Beynim kasasına yazma: DENENMEDİ.** Test tarayıcısında klasör seçme penceresi yok; bunu yalnız sen kendi tarayıcında yapabilirsin (aşağıda "Senin yapman gereken").
- Gerçek notların SHA-256 özeti testlerden önce alındı, sonunda yeniden karşılaştırıldı.

Sonuç: 71 otomatik denetim **başarılı**, 0 başarısız, 3 madde **denenmedi**. Testler sırasında 4 hata bulundu ve düzeltildi (en altta).

## 1. Eski notların korunması

| Test | Sonuç |
|---|---|
| Yalnız görüntüleme (16 sayfa + 32 iddia + 6 video + 3 profil) hiçbir dosyaya yazmıyor | başarılı (yazma: 0) |
| Araştırma dosyası açmak video notuna kimlik yazmıyor (bağ: dakika + parmak izi) | başarılı |
| Dosya, kaynak, kanıt, olay, not, hipotez, küme, kuyruk eklendikten sonra eski notlar bayt bayt aynı | başarılı |
| Durum değiştirirken "Mevcut not değişecek" onayı çıkıyor; vazgeçince dosya değişmiyor | başarılı |
| Onaylanınca yalnız o tek video notu değişiyor, önceki hâli sürümlere kopyalanıyor | başarılı |
| Kalıcı kimlik geçişi: değişecek dosyalar önceden listeleniyor, hiçbiri ön-seçili değil | başarılı |
| Hiç dosya seçilmeden onay → hiçbir değişiklik | başarılı |
| Geçiş yalnız seçilen dosyaları değiştiriyor; her birinin eski hâli saklanıyor | başarılı |
| Eski ve yeni arayüz aynı kayıtları okuyor (video, iddia, durum dağılımı, iddia metinleri özeti, kitap, zaman, kontrol, çapraz çelişki, varlık) — eski paket ve geçiş sonrası yeni paketle | başarılı (fark: 0) |

## 2. Gerçek dosya sistemi

| Test | Sonuç |
|---|---|
| Dosya, kaynak, olay, araştırma notu, hipotez oluşturma (deneme alanında, gerçek dosya tanıtıcılarıyla) | başarılı |
| Yeni dosyalar doğru klasörlerde (40-Kanitlar/Iddialar, /Kaynaklar, 50-Olaylar, 60-Arastirma, 80-Gecmis) | başarılı |
| Uygulama kapatılıp açıldıktan sonra sayılar, kimlikler, ilişkiler, Türkçe karakterler, uzun metin aynı | başarılı |
| Mevcut Markdown dosyaları değişmedi | başarılı |
| Uygulama içi öz-test (13 adım) deneme alanında | başarılı |
| **Gerçek klasör seçimiyle (Beynim kasası) aynı senaryo** | **denenmedi** |

## 3. Yedekleme ve geri yükleme

| Test | Sonuç |
|---|---|
| Gerçek veriyle ZIP (4,5 MB) ve JSON (4,2 MB) yedeği, 184 dosya | başarılı |
| ZIP'in bağımsız doğrulaması (Python zipfile, CRC) ve ZIP = JSON içerik eşitliği | başarılı |
| ZIP → ayrı boş test klasörüne geri yükleme: dosyalar bayt bayt aynı, 20 sayım, kimlikler, ilişkiler aynı | başarılı |
| JSON → ayrı boş test klasörüne geri yükleme: aynı karşılaştırmalar | başarılı |
| Önizleme yeni / farklı / aynı dosyaları doğru ayırıyor | başarılı |
| Bozuk / eksik yedekler (yarım ZIP, bozuk bayt, ZIP olmayan veri, boş dosya, yarım JSON, yanlış biçim, eksik dosya sayısı, video notu olmayan yedek, metin olmayan içerik): anlaşılır hata, hiçbir şey yazılmıyor | başarılı (10 senaryo) |
| Klasör dışına çıkan / tanınmayan yollar yok sayılıyor | başarılı |
| Tarayıcının "dosya seç" penceresinden yedek seçme adımı | denenmedi (dosya nesnesi kodla verildi) |

## 4. PDF ve raporlama

| Test | Sonuç |
|---|---|
| Gerçek rapor PDF'i (Göbeklitepe: 8 sayfa; uzun video raporu: 14 sayfa) — Edge'in yazdırma motoruyla | başarılı |
| Türkçe karakterler (ı ğ ü ş ö ç İ Ğ Ü Ş Ö Ç) PDF metninde eksiksiz | başarılı |
| Uzun metinlerde sayfa taşması yok (sayfa kenarını aşan metin bloğu: 0), tablolar sayfa bölünüyor | başarılı |
| Markdown ↔ HTML ↔ PDF: Markdown'daki 85 ve 151 satırın hepsi HTML'de ve PDF'de var | başarılı |
| Uygulamadaki "PDF" düğmesi → tarayıcının yazdır penceresi → "PDF olarak kaydet" | denenmedi (aynı HTML, aynı motorla komut satırından basıldı) |

Örnek çıktı: `_arac/test-ornek-rapor.pdf`

## 5. Şifreleme

Şifreleme algoritması ve anahtar türetme **değiştirilmedi** (AES-256-GCM, PBKDF2-SHA256 600.000).

| Test | Sonuç |
|---|---|
| Eski paket (git geçmişindeki ilk yayın) yeni arayüzde açılıyor; 13 bölüm hatasız | başarılı |
| Yeni klasörler pakete giriyor (dosya, kaynak, olay, not, hipotez, küme, kuyruk, geçmiş) | başarılı |
| Deneme verisinden yeni paket üretildi ve yeniden açıldı; sayılar ve ilişkiler aynı | başarılı |
| Sürüm kopyaları (80-Gecmis/surumler), ekler (40-Kanitlar/Dosyalar) ve transkriptler pakete girmiyor | başarılı |
| Yanlış parola / yanlış kullanıcı adı | başarılı (reddedildi) |
| Bozuk paket: tek bit değişmiş, yarıda kesilmiş şifreli içerik, IV değişmiş, geçersiz JSON, eksik alan, boş nesne, base64 olmayan içerik, paket yerine HTML | başarılı (8 senaryo, hepsi güvenli hata) |
| Salt-okunur modda yazma: 13 yazma işlevi + kontrol işareti hata veriyor, geçmiş yazılmıyor, arka uca ulaşan yazma 0 | başarılı |
| Salt-okunur modda arayüzde düzenleme denetimi kalmıyor (17 sayfa tarandı; yalnız dışa aktarma ve görünüm ayarları var) | başarılı |
| Yayındaki gerçek paketin (notlar.rastirma.workers.dev) yeni arayüzle açılması | denenmedi — parolanı bilmiyorum ve bilmemem gerekiyor |

## 6. Veri bütünlüğü

Gerçek veri (testten önce = testten sonra; gerçek klasöre hiç yazılmadı):

| Kayıt | Sayı |
|---|---|
| Video notu | 42 |
| İddia | 1.861 |
| Kişi / Yer / Kavram | 120 / 101 / 129 |
| Profil notu | 86 |
| Kitap | 111 |
| Zaman çizelgesi satırı | 208 |
| Kontrol maddesi | 852 |
| Videolar arası çelişki | 246 |
| İlişki: varlık–video / iddia–varlık / kitap–video | 1.075 / 1.645 / 177 |

- Deneme alanında tüm testlerden sonra bu 13 sayının hepsi aynı; değişen yalnız bilerek eklenen yeni kayıtlar (3 dosya, 2 kaynak, 2 kanıt, 1 olay, 2 defter kaydı, 1 kuyruk, 1 küme). — başarılı
- Çift kimlik: 0 · kopuk ilişki: 0 · sahipsiz dosya: 0. — başarılı
- Gerçek 173 dosyanın SHA-256 özeti baştaki kayıtla aynı; gerçek klasörde yeni klasör oluşmadı. — başarılı

## Testlerin bulduğu ve düzeltilen hatalar

1. **Yedek geri yüklemede dosya kaybı**: adı noktayla biten notlar (ör. `…Sırlar..md`) "güvensiz yol" sanılıp atlanıyordu (184 dosyadan 2'si, 88 iddia). Yol denetimi düzeltildi.
2. **Geri yükleme bayt bayt aynı değildi**: transkriptlerin Windows satır sonları (CRLF) değişiyordu. Geri yükleme artık içeriğe dokunmadan yazıyor.
3. Rapor başlığındaki eğik yazı işaretleri (`_…_`) PDF'de ham görünüyordu. Düzeltildi.
4. (Test öncesi) aynı saniyede alınan sürüm kopyaları birbirinin üstüne yazabiliyordu. Dosya adına milisaniye + sayaç eklendi.

## Senin yapman gereken (denenmeyen maddeler)

1. `Yeni Arayuz Ac.bat` → "Klasör bağla" → `C:\Users\nurha\OneDrive\Beynim\🔭 400-Arastirma` klasörünü seç.
2. Ayarlar → **Öz-testi çalıştır**. Kendi klasöründe `zz-oztest-…` adlı geçici bir alt klasör açar, 13 adımı gerçek diskte dener, mevcut notların değişmediğini karşılaştırır ve klasörü siler.
3. İstersen Raporlar → bir rapor → PDF düğmesiyle yazdır penceresini dene.
