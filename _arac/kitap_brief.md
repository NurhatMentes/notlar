# Kitap / yazılı kaynak listesi çıkarma talimatı

Amaç: Video notlarında anılan kitapları ve yazılı kaynakları (kitap, antik metin, kutsal metin, makale, rapor, belge) tek bir dosyada toplamak. Kişiler, YouTube kanalları, filmler ve belgeseller DAHİL DEĞİL (belgesel/film ise `tür: belgesel` olarak girebilirsin ama öncelik yazılı kaynaklar).

Girdi: F:\Nurhat\Arastirma\10-Kaynaklar\*.md (40 not). Her notta `## Anılan kitap / kaynak / kişi` bölümü var; ayrıca `## İddialar` satırlarında da kitap adları geçebilir (Grep: `Kitab|kitap|Tablet|Tevrat|İncil|Kur'an|Enoch|Enuma|Gılgamış|Mahabharata|Papirüs|metin|rapor|makale`).

Çıktı: F:\Nurhat\Arastirma\30-Analiz\Kitaplar.md — biçim (site makineyle okuyacak, BİREBİR uy, her kayıt tek satır):
```
---
type: analiz
title: "Kitaplar"
tags: [tur/analiz, islem/ham]
---
## Kitaplar
- kitap: Enki'nin Kayıp Kitabı | yazar: Zecharia Sitchin | tür: kitap | anılan: [[Mars'ta Yaşanan Antik Nükleer Savaşın İzleri!]] [00:03:10]; [[Yasaklı Tarihi Bilgiler - Saklanan Sırlar]] [00:12:40] | bağlam: anlatıcı Sümer tabletlerinin çevirisi olarak sunuyor | durum: gerçek
- kitap: Enoch'un Kitabı | yazar: — | tür: antik metin | anılan: [[30 Kasım 2022 - DİNLER ve UFO'LAR]] [02:42:55] | bağlam: göğe alınma anlatısı UFO alıkoymasıyla ilişkilendiriliyor | durum: gerçek
```
- `kitap:` özgün ya da Türkçe yaygın adı (aynı kitap farklı videolarda farklı adlandırılmışsa TEK kayıt yap, anılan listesine hepsini ekle).
- `yazar:` biliniyorsa; bilinmiyorsa `—`.
- `tür:` kitap | antik metin | kutsal metin | makale | rapor/belge | belgesel
- `anılan:` `[[Video başlığı]] [hh:mm:ss]` çiftleri `; ` ile ayrılmış. Video başlığı notun `title` alanıyla birebir aynı. Dakika yoksa `[[Video]]` yalnız.
- `bağlam:` videoda ne için anıldığı, 1 cümle.
- `durum:` gerçek (yayımlanmış/bilinen bir eser) | doğrulanmalı (adı/varlığı kesin değil, transkript bozmuş olabilir) | şüpheli (anlatıcının söylediği gibi bir eser bulunmuyor görünüyor)
- Kitap adına göre alfabetik sırala. Hedef 40–120 kayıt; tüm 40 notu tara.

Bitince yalnız kayıt sayısını döndür.
