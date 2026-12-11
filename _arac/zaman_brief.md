# Zaman çizelgesi çıkarma talimatı

Amaç: Video notlarındaki tarihli iddiaları tek bir zaman çizelgesi dosyasında toplamak; videoların verdiği tarih ile kabul gören tarihi yan yana koymak.

Girdi: F:\Nurhat\Arastirma\10-Kaynaklar\*.md (40 not). İddia satırları `## İddialar` altında, biçim:
`- [hh:mm:ss] iddia — söyleyen: [[Kişi]] — durum: … — ilgili: [[...]]`
Tarihli iddiaları bulmak için Grep kullan: `M\.Ö\.|M\.S\.|yıl önce|bin yıl|milyon yıl|\b1[0-9]{3}\b|\b20[0-9]{2}\b|yüzyıl` gibi desenler.

Çıktı: F:\Nurhat\Arastirma\30-Analiz\Zaman çizelgesi.md

Biçim (site bunu makineyle okuyacak, satır biçimine BİREBİR uy):
```
---
type: analiz
title: "Zaman çizelgesi"
tags: [tur/analiz, islem/ham]
---
## Olaylar
- yıl: -10500 | olay: Büyük Piramit'in inşası | kaynak: [[2 KASIM Çarşamba Canlı Yayını  Antik Yıldız Haritaları]] [00:48:10] | söyleyen: [[Hakan Hoca]] | kabul gören: M.Ö. ~2560 (IV. Hanedan, Khufu) | durum: çelişkili
- yıl: -3000 | olay: … | kaynak: [[Video]] [hh:mm:ss] | söyleyen: [[Kişi]] | kabul gören: — | durum: doğrulanmadı
```
- `yıl:` tam sayı; M.Ö. için negatif, M.S. için pozitif. "12 bin yıl önce" → -10000 civarı (bugünden sayıp yuvarla; "yaklaşık" ise `yıl: ~-10000` DEĞİL, `yıl: -10000` yaz ve olay metnine "(yaklaşık)" ekle). Yüz milyonlarca yıl gibi jeolojik tarihler de olabilir.
- `kaynak:` video başlığı wikilink'i notun `title` alanıyla birebir aynı + dakika.
- `kabul gören:` yaygın kabul gören tarih/bilgi; emin değilsen "—" yaz. Yalnız emin olduğun, yaygın bilinen bilgileri yaz (ör. Göbeklitepe ≈ M.Ö. 9500, Sümer yazısı ≈ M.Ö. 3200, Genç Dryas ≈ M.Ö. 10.800–9.600, Khufu piramidi ≈ M.Ö. 2560, Roswell 1947, Apollo 11 1969).
- `durum:` iddia satırındaki durumu aynen al (doğrulanmadı / çelişkili / destekli / çürütüldü).
- Aynı olay birden çok videoda farklı tarihle anlatılıyorsa her biri ayrı satır; olay metni aynı olsun ki yan yana görünsün.
- Yıla göre artan sırala. Hedef: 80–200 satır; tüm 40 notu tara, hiçbirini atlama.
- Notlardaki 2020-2025 gibi "gelecek" tarihli iddialar (ör. "2025'te döngü değişecek") de girer.

Bitince yalnız satır sayısını döndür.
