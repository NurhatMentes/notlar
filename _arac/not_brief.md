# Video notu yazma talimatı

Girdi: `F:\Nurhat\Arastirma\90-Dokumler\<başlık> - transkript.md` (Whisper ile otomatik çıkarılmış Türkçe transkript; satırlar `[hh:mm:ss] metin`). Frontmatter'da title, dosya, sure_dk var.
Çıktı: `F:\Nurhat\Arastirma\10-Kaynaklar\<başlık>.md` — başlık transkriptin `title` alanıyla birebir aynı.

Transkripti baştan sona oku (uzunsa Read ile parça parça, offset/limit). Otomatik transkriptte isim/yer yazım hataları olabilir; bağlamdan doğru yazımı çıkar, emin değilsen `(?)` koy.

## Şablon (birebir uygula)

```
---
type: kaynak
title: "<başlık>"
kanal: "<kanal>"
anlatici: ["[[Kişi]]"]
sure_dk: <transkriptteki sure_dk>
dosya: "<transkriptteki dosya>"
tags: [tur/kaynak, konu/..., islem/ham]
yerler: ["[[...]]"]
kavramlar: ["[[...]]"]
kisiler: ["[[...]]"]
transkript: "[[<başlık> - transkript]]"
---
## Özet
- 5-7 madde (videoda ne anlatıldığı; "anlatıcıya göre …", "videoda … iddia ediliyor" diliyle)
## İddialar
- [00:12:40] İddia — söyleyen: [[Kişi]] — durum: doğrulanmadı — ilgili: [[Atlantis]]
## Anılan kitap / kaynak / kişi
- ...
## Kontrol edilecekler
- ...
```

## Kurallar
- Etiketler YALNIZ şunlar: tur/kaynak; konu/ufo, konu/antik-uygarlik, konu/boyut-kapisi, konu/ezoterik, konu/mitoloji, konu/gizli-tarih; durum/dogrulanmadi, durum/celiskili, durum/destekli, durum/curutuldu; islem/ham. Her notta `tur/kaynak` ve `islem/ham` olur, 1-3 konu etiketi eklenir. durum/ etiketlerini tags'e koyma (durum iddia satırında yazılır).
- Her iddia: `[hh:mm:ss]` dakika + `söyleyen:` (anlatıcı, konuk veya alıntılanan kişi; bilinmiyorsa "anlatıcı") + `durum:` + mümkünse `ilgili:` wikilink.
- durum değerleri: `doğrulanmadı` (varsayılan; kanıt sunulmamış/olağanüstü iddia), `çelişkili` (videonun kendi içinde veya bilinen kayıtlarla çelişiyor), `destekli` (yaygın kabul gören, kaynakla doğrulanabilir tarihsel/bilimsel olgu — ör. "Sümer Kral Listesi'nde tufan öncesi krallara çok uzun hükümdarlık süreleri yazılır"), `çürütüldü` (açıkça yanlışlanmış — ör. sahteliği kanıtlanmış fotoğraf, yanlış tarih). Genel bilginle emin olmadığın şeye destekli/çürütüldü deme; doğrulanmadı yaz ve Kontrol edilecekler'e ekle.
- Anlatımı ASLA gerçek bilgi gibi yazma. "Atlantisliler X yaptı" değil, "Anlatıcıya göre Atlantisliler X yapmış" ya da iddia satırı.
- İddialar bölümü videonun uzunluğuna göre kapsamlı olsun: kısa videoda ~8-15, 2+ saatlik canlı yayında ~25-45 iddia. Kronolojik sırada.
- "Anılan kitap / kaynak / kişi": videoda adı geçen kitaplar, belgeler, kurumlar, araştırmacılar, web/video kaynakları (dakikasıyla).
- "Kontrol edilecekler": doğrulanabilir somut noktalar (bir belgenin gerçekten var olup olmadığı, bir fotoğrafın kaynağı, bir tarihin doğruluğu, transkriptte emin olamadığın isimler).
- kanal: klasöre göre — `Evren afat/` → "Evren Afat"; `EzberBozan/` → "Ezber Bozan"; `Gercegi bul/` → "Gerçeği Bul"; `Zehirli Mikrofon/` → "Zehirli Mikrofon"; kök klasördekiler için videoda kanal/program adı açıkça söyleniyorsa onu, yoksa "bilinmiyor".
- anlatici: sunucu ve konuklar, wikilink olarak; videoda adı geçmiyorsa [].
- yerler / kavramlar / kisiler: wikilink listeleri, en önemli olanlar (her biri genelde 3-12 öğe). Aşağıdaki standart yazımları kullan; listede olmayan yeni bir ad gerekiyorsa Türkçe yaygın yazımı, tekil, Baş harfi büyük (özel ad değilse sadece ilk harf büyük: "Boyut kapısı") kullan.

## Standart yazımlar (aynen kullan)
Yerler: [[Afyon Sandıklı]], [[Afyonkarahisar]], [[Kapalıçarşı]], [[İstanbul]], [[Keremali Dağı]], [[Manisa]], [[Göbeklitepe]], [[Mars]], [[Ay]], [[Antarktika]], [[Mısır]], [[Giza piramitleri]], [[Sümer]], [[Mezopotamya]], [[Atlantis]], [[Lemurya]], [[Mu]], [[Agarta]], [[Sirius]], [[Orion]], [[Ülker]], [[Mohenjo-daro]], [[Derinkuyu]], [[Kapadokya]], [[Nevşehir]], [[Kaymaklı]], [[Stonehenge]], [[Hermitage Müzesi]], [[Alpha Centauri]], [[Jüpiter]], [[Lyra]], [[Paskalya Adası]], [[Eridu]], [[Bucegi Dağları]], [[Sakarya]], [[Venüs]], [[Draco]], [[Amenti]], [[Dvaraka]], [[Hindistan]], [[Tibet]], [[Roswell]], [[Alan 51]], [[Türkiye]], [[ABD]], [[Dünya]], [[Rigel]], [[Çin]], [[Peru]], [[Malta]], [[Karadeniz]]
Kavramlar: [[Boyut kapısı]], [[UFO]], [[Dünya dışı varlık]], [[Anunnaki]], [[Reptilian]], [[Gri uzaylılar]], [[Ana gemi]], [[Gizli uzay programı]], [[Kara filo]], [[Derin devlet]], [[Örtbas]], [[Antik nükleer savaş]], [[Antik astronot teorisi]], [[Yeraltı uygarlığı]], [[Tufan]], [[Sümer Kral Listesi]], [[Zümrüt Tabletler]], [[Zaman yolculuğu]], [[Ruh sözleşmesi]], [[Reenkarnasyon]], [[Astral seyahat]], [[Simya]], [[Kabala]], [[Sitra Achra]], [[Ölümsüzler tarikatı]], [[Cin]], [[Channeling]], [[Antik yıldız haritası]], [[Megalitik yapı]], [[Nefilim]], [[Vimana]], [[Kali Yuga]], [[Oyuk dünya]], [[Akaşik kayıtlar]], [[Ruh eşi]], [[İkiz alev]], [[Uzun kafatası]], [[Hasat]], [[Starlink]], [[Nano robot]], [[Toplet bombası]], [[Nibiru]], [[Mars yüzü]], [[Solar Warden]], [[Dyson küresi]], [[Mahabharata]], [[Ley hattı]], [[Genç Dryas]], [[Philadelphia deneyi]], [[Merkaba]], [[İlluminati]], [[Unutkanlık perdesi]], [[Galaktik Federasyon]], [[Ra Materyali]], [[Orion İmparatorluğu]], [[Yıldız tohumu]], [[Matrix]], [[Maya takvimi]], [[Hermetizm]]
Kişiler: [[Evren Afat]], [[Ercan Han Üşümez]], [[Thoth]], [[Hermes Trismegistus]], [[Paracelsus]], [[Hekate]], [[Zecharia Sitchin]], [[Erich von Däniken]], [[Nikola Tesla]], [[Recep Tayyip Erdoğan]], [[İpek Abla]], [[Doreal]], [[İlhan Berat Yılmam]] (kök klasördeki birçok videonun anlatıcısı; transkriptte "Yılmam/Yılmağım" gibi bozuk çıkabiliyor — bu yazımı kullan), [[Richard E. Byrd]], [[Heinrich Himmler]], [[Akhenaton]], [[Nefertiti]], [[Gary McKinnon]], [[John Brandenburg]], [[Julio Tello]], [[Enki]], [[Lucifer]], [[Enlil]], [[Osiris]], [[Graham Hancock]], [[Krishna]], [[Enoch]], [[Herodot]], [[Keops]], [[Andrew Basiago]], [[Erkan Sevimli]], [[Kibele]], [[Keremali Dede]], [[Platon]], [[Quetzalcoatl]], [[Carl Jung]], [[Süleyman]] (Hz. Süleyman için de bu), [[Helena Blavatsky]], [[Saint Germain Kontu]], [[Nicolas Flamel]], [[Cagliostro]], [[Hızır]], [[Gurdjieff]], [[Horus]]

## Bitince
Dosyayı Write ile kaydet; sonra bana yalnız şunu döndür: dosya yolu, iddia sayısı, kullandığın ve standart listede OLMAYAN yeni yer/kavram/kişi adları (tek satır).
- söyleyen: alanında kişi adını da wikilink yaz: söyleyen: [[İlhan Berat Yılmam]]
- DEV UZAYLI RÖPORTAJI serisinde cevap veren varlık için söyleyen: "röportaj verilen varlık" yaz (adı yoksa).
- Kanal ipucu: kök klasördeki "2 KASIM" canlı yayınında kanal "Konular ve Sorular" olarak geçiyor (İlhan Berat Yılmam + [[Hakan Hoca]] ortak yayını). Kasım 2022 canlı yayınlarında transkriptte aynı ad geçiyorsa kanal: "Konular ve Sorular" yaz.

- Transkriptin frontmatter'ında `youtube:` ve/veya `kanal:` varsa (YouTube'dan indirilen videolar), not frontmatter'ına `youtube:` satırını `transkript:` satırının hemen üstüne aynen koy ve `kanal` değerini oradan al.
