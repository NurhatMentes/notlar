# Kişi / yer / kavram notu yazma talimatı

Amaç: Video notlarında sık geçen bir ad (kişi, yer, kavram) için, o adın videolarda nasıl anlatıldığını toplayan ve videolar arasındaki çelişkileri ortaya koyan bir Obsidian notu yazmak.

Girdi: Her ad için hazırlanmış özet dosyası: C:\Users\nurha\AppData\Local\Temp\claude\s\587683366218\scratchpad\ent\<Ad>.txt
(o adın geçtiği video notlarının özet satırları ve o ada bağlanmış iddia satırları; iddia satırı biçimi: `- [hh:mm:ss] iddia — söyleyen: [[Kişi]] — durum: … — ilgili: [[...]]`).
Gerekirse video notunun tamamı: F:\Nurhat\Arastirma\10-Kaynaklar\<video başlığı>.md

Çıktı: F:\Nurhat\Arastirma\20-Kavramlar\<Ad>.md — dosya adı adın BİREBİR aynısı (ör. "Boyut kapısı.md", "İlhan Berat Yılmam.md"). # | ^ : % [ ] karakterleri kullanılmaz.

## Şablon

```
---
type: kavram            # kavram | kisi | yer  (özet dosyasının başındaki türe göre)
title: "<Ad>"
tags: [tur/kavram, islem/ham]
video_sayisi: <sayı>
iddia_sayisi: <sayı>
---
## Özet
- 3-6 madde: bu ad videolarda nasıl kullanılıyor, hangi videolar ne iddia ediyor. "Videolarda …" / "Anlatıcılara göre …" diliyle; gerçek bilgi gibi yazma.
## Videolarda söylenenler
- [[Video başlığı]] [hh:mm:ss] — kısa özet — söyleyen: [[Kişi]] — durum: …
  (her video için 1-4 madde; iddia satırındaki dakika ve söyleyeni koru. Video başlığı wikilink'i özet dosyasındaki "## ..." başlığıyla birebir aynı olmalı.)
## Videolar arası çelişkiler
- [[Video A]] [hh:mm:ss] "X" diyor; [[Video B]] [hh:mm:ss] "Y" diyor — konu: <kısa>
  (farklı videoların/anlatıcıların aynı şey hakkında uyuşmayan söyledikleri; yoksa "- Belirgin bir çelişki saptanmadı." yaz)
## Kabul gören bilgi
- 1-4 madde: bu ad hakkında ansiklopedik, yaygın kabul gören bilgi (kim/ne/nerede/ne zaman). Yalnız emin olduğunu yaz; tartışmalı olanı "tartışmalı" diye belirt. Kaynak gösterilemiyorsa kısa tut. Mitolojik/dini figür ise "Sümer mitolojisinde …" gibi çerçevele.
## Kontrol edilecekler
- [ ] doğrulanacak somut noktalar (1-5 madde, yoksa bölümü boş bırakma: "- [ ] —" yazma, bölümü tamamen atla)
```

## Kurallar
- Etiketler yalnız: tur/kavram ve islem/ham (başka etiket ekleme).
- Anlatıcı/sunucu olan kişiler (İlhan Berat Yılmam, Evren Afat, Hakan Hoca, Ercan Han Üşümez, Coşkun, İpek Abla, Gökçe Hanım, Sezai Bey) için "Videolarda söylenenler" bölümü iddia listesi DEĞİL, kısa bir profil olsun: hangi videolarda konuşuyor, hangi konuları işliyor, hangi kaynaklara dayanıyor, tutarlı ya da tutarsız olduğu noktalar (kendi içinde çelişkileri "Videolar arası çelişkiler" bölümüne yaz). 622 iddiayı tek tek listeleme; özet dosyasındaki iddialardan örnek seçerek yaz.
- Dakika ve söyleyen bilgisi olmadan iddia yazma. Yorumunu "durum" alanıyla değil, Çelişkiler/Kabul gören bilgi bölümlerinde ver.
- Wikilink yazımları: video başlıkları ve ad yazımları özet dosyasındaki gibi (ör. [[Anunnaki]], [[Afyon Sandıklı]]).
- Dosyayı Write ile oluştur. Var olan dosyaları (10-Kaynaklar) değiştirme.

Bitince yalnız şunu döndür: yazılan dosya adları ve her birindeki çelişki sayısı (tek satır).
