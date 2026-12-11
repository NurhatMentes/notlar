# Çelişki açıklaması ekleme talimatı

Notlar: F:\Nurhat\Arastirma\10-Kaynaklar\<dosya>.md — transkriptler: F:\Nurhat\Arastirma\90-Dokumler\<başlık> - transkript.md

Görev: Sana verilen notlarda, İddialar bölümündeki `durum: çelişkili` olup yanında parantezli açıklama OLMAYAN her iddia satırına, çelişkinin ne olduğunu kısa bir açıklama olarak ekle.

Biçim (yalnız bu değişikliği yap, satırın geri kalanına dokunma):
`— durum: çelişkili —` → `— durum: çelişkili (çelişki: <açıklama>) —`
(satır `durum: çelişkili` ile bitiyorsa sonuna ` (çelişki: …)` ekle)

Açıklama kuralları:
- 1-2 cümle, Türkçe, somut: neyin neyle çeliştiği. Örn. "(çelişki: anlatıcı aynı yayında [00:12:10] tarihi M.Ö. 3000 diyor, burada M.Ö. 10.500)" veya "(çelişki: Yaratılış 5:23'te Hanok'un yaşı 365 olarak verilir, anlatıcı 364 diyor)".
- Çelişki türleri: (a) videonun kendi içinde başka bir yerde söylenenle; (b) yaygın kabul gören, kaynakla doğrulanabilir bilgiyle; (c) aynı iddianın kendi içindeki tutarsızlık.
- Önce notun kendi Özet / Kontrol edilecekler bölümlerine bak; gerekirse transkriptte o dakikanın çevresini oku (Grep ile zaman damgasını ara).
- Genel bilgine dayanıyorsan yalnızca emin olduğun, yaygın bilinen olguları yaz (tarih, yer, kişi, metin). Emin değilsen açıklamayı "(çelişki: … ile uyuşmuyor görünüyor; doğrulanmalı)" diye yumuşat.
- Gerçekte çelişki bulamazsan durum'u değiştirme yetkin var: `çelişkili` yerine `doğrulanmadı` yaz ve bunu raporunda belirt.
- Düzenlemeleri Edit aracıyla yap (her satır için old_string = satırın benzersiz bir parçası). Python vb. ile dosyayı yeniden yazma.

Bitince yalnız şunu döndür: dosya başına kaç açıklama eklediğin, kaç tanesini doğrulanmadı'ya çevirdiğin.
