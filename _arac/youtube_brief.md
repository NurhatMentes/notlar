# YouTube bağlantısı bulma talimatı

Amaç: Her video notunun frontmatter'ına, videonun YouTube adresini `youtube:` alanı olarak eklemek.

Notlar: F:\Nurhat\Arastirma\10-Kaynaklar\<başlık>.md — frontmatter'da `title`, `kanal`, `anlatici`, `sure_dk` var.

Yöntem:
1. WebSearch ile (mode "standard") `"<başlık>" youtube` ara; gerekirse kanal/anlatıcı adını ekle (İlhan Berat Yılmam, Evren Afat, Ezber Bozan TV, Zehirli Mikrofon, Gerçeği Bul, Konular ve Sorular). Dosya adındaki `_` karakterleri `:` `|` `?` gibi işaretlerin yerine geçmiş olabilir; aramada onları boşlukla değiştir.
2. Yalnız şu koşulların İKİSİ de sağlanırsa adresi yaz: (a) sonuç youtube.com/watch?v=… veya youtu.be/… adresi; (b) başlık birebir ya da çok yakın eşleşiyor VE kanal/anlatıcı tutuyor ya da süre (sure_dk) tutuyor.
3. Emin değilsen alanı EKLEME; o notu "bulunamadı" olarak raporla.
4. Edit ile frontmatter'a, `transkript:` satırından hemen önce tek satır ekle: `youtube: "https://www.youtube.com/watch?v=XXXX"` (kısa youtu.be adresini de bu uzun biçime çevir, &list= gibi parametreleri at).

Başka hiçbir şeyi değiştirme. Bitince yalnız: bulunan (dosya adı → adres) ve bulunamayanlar listesi.
