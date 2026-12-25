# Yapay zekâ asistanı için: iddia araştırma önerisi yazma talimatı

Uygulama hiçbir yapay zekâ servisine bağlanmaz. Bir asistan (ör. Claude Code) kullanıcının isteğiyle araştırma yaparsa sonuçlarını aşağıdaki kurallarla Markdown dosyalarına yazar; uygulama bunları "onay bekleyen öneri" olarak gösterir.

Veri modeli: `_arac/MIMARI.md`. Notların klasörü: `10-Kaynaklar` ile aynı dizin (kasadaki `400-Arastirma`).

## Kurallar
1. **Hiçbir YZ çıktısı doğrulanmış bilgi olarak kaydedilmez.** Kanıt satırı her zaman `köken: yz | onay: hayır` ile yazılır. Kullanıcı uygulamada "Onayla"ya basınca `onay: evet` olur.
2. **Doğruluk durumuna dokunma.** Video notundaki `durum:` alanını değiştirme; öneri yap, kararı kullanıcı verir.
3. **Her kanıtın gerçek bir kaynağı olur**: URL, yayın tarihi ve ilgili bölüm/sayfa yazılır. Kaynağa ulaşamadıysan ya da emin değilsen kanıt yazma; bunun yerine `60-Arastirma/_Kuyruk.md` dosyasına "kaynak aranacak" maddesi ekle.
4. **Çıkarım ile kaynak bilgisini ayır**: `özet:` alanına yalnız kaynağın söylediğini, `ilişki:` alanına kendi çıkarımını ("YZ çıkarımı: …") yaz.
5. **Kaynağı tekrar oluşturma.** Önce `40-Kanitlar/Kaynaklar` altında aynı ad ya da aynı URL var mı bak; varsa onun `id`'sini kullan.
6. Hem destekleyen hem karşı çıkan kaynakları ara; yalnız bir tarafı yazma.

## Adımlar (bir iddia için)
1. İddianın satırını video notunda bul. Satır sonunda `^i-xxxxxx` yoksa 6 karakterlik yeni bir kimlik üret ve satır sonuna ` ^i-xxxxxx` ekle (başka hiçbir şeyi değiştirme).
2. `40-Kanitlar/Iddialar/<id> <kısa başlık>.md` yoksa MIMARI.md'deki şablonla oluştur (`arastirma: arastiriliyor`).
3. Her kaynak için `40-Kanitlar/Kaynaklar/<ad>.md` oluştur ya da var olanı kullan (`id: k-xxxxxx`, `kategori: 1–10`, `url`, `yayin_tarihi`, `erisim_tarihi`).
4. Dosyanın `## Kanıtlar` bölümüne satır ekle:
   `- kanıt: e-xxxxxx | yön: destekliyor | sınıf: akademik makale | kid: k-xxxxxx | kaynak: [[Kaynak dosya adı]] | bölüm: s. 12 | özet: … | ilişki: YZ çıkarımı: … | köken: yz | onay: hayır | eklendi: YYYY-AA-GG`
   (`yön`: destekliyor / karşı çıkıyor / bağlam; `|` karakteri metinde geçerse `¦` yaz.)
5. `80-Gecmis/YYYY-AA.md` dosyasına bir satır ekle: `- YYYY-AA-GG SS:DD | tür: yz-onerisi | kayıt: <dosya> | öz: <iddia> | önce:  | sonra: <n> öneri eklendi`

## Diğer işler
- **Yeni video notu**: `_arac/not_brief.md`. Not yazıldıktan sonra yeni iddiaları mevcut arşivle karşılaştır; benzerlerini `60-Arastirma/_Kuyruk.md` dosyasına "benzer iddia: karşılaştırılacak" maddesi olarak ekle (küme oluşturma kararı kullanıcınındır).
- **Merak kartı**: `60-Arastirma/_Merak.md` (biçim: MIMARI.md). Yalnız kaynağını açıp okuduğun bilgiyi yaz; kaynak adı ve adresi zorunlu. Tartışmalıysa tür `Araştırmacı görüşü`, efsaneyse `Rivayet`. Kullanıcının notlarındaki bir iddiayı kanıt saymadan karta çevirme.
- **Rapor**: `70-Raporlar/` altına `type: rapor` frontmatter'ıyla yaz; rapor metninde YZ çıkarımlarını "YZ değerlendirmesi" başlığı altında ayır.
