"use strict";
/* ================== Bu ekran nasıl okunur? ==================
   Her sayfanın sayı ve terimlerini kendi üstünde açıklar. Anahtar = adresin ilk parçası; ayrıntı sayfaları kendi anahtarını kullanır.
   Doğruluk durumları gibi başka yerde tanımlı terimler buraya kopyalanmaz, kaynağından okunur. */
const statusTerms = () => ST_KEYS.map(k => [ST[k].label, ST[k].desc]);
const TERM = {
  claim: ["İddia", "Videoda söylenen tek bir önerme. Doğru olduğu varsayılmaz."],
  dossier: ["Araştırma dosyası", "Bir iddia için açtığın kayıt: kanıtlar, kaynaklar ve kendi değerlendirmen orada toplanır."],
  conflict: ["Çelişki", "Bir iddianın başka bir videoyla, kendi içinde ya da kabul gören kayıtla uyuşmaması."],
  pills: ["Üç renkli küçük sayı", "Sırayla destekleyen, karşı çıkan ve bağlam veren kanıt sayısı."],
  timestamp: ["[00:12:40]", "Sözün videodaki anı. Tıklayınca video o andan açılır."],
};
const GUIDES = {
  "": () => [["Envanter", "Arşivinde kaç kayıt olduğu. Her sayı kendi sayfasını açar."], TERM.claim, TERM.dossier, ["Günün merakı", "Her gün değişen, kaynaklı bir genel kültür kartı. Notlarından değil, Merak Dolabı'ndan gelir."], ["Arşivinden", "Notlarından hesaplanan bağlantılar. Her birinin altında nasıl hesaplandığı yazar."], ["Araştırma ilerlemesi", "Yalnız dosyası açılmış iddiaları sayar."]],
  videolar: () => [["Üstteki iki sayı", "Süzgece uyan video notu / arşivdeki toplam."], ["Renkli çubuk", "O videodaki iddiaların doğruluk durumuna göre dağılımı."], ...statusTerms()],
  video: () => [TERM.timestamp, TERM.claim, ["Renkli çubuk", "Bu videodaki iddiaların doğruluk durumuna göre dağılımı."], ...statusTerms(), TERM.pills],
  iddialar: () => [["Üstteki iki sayı", "Süzgece uyan iddia / arşivdeki toplam."], ...statusTerms(), TERM.pills, TERM.dossier],
  iddia: () => [...statusTerms(), ["Kanıt dengesi", "Onayladığın kanıtların yönü. Sayının çok olması iddianın doğru olduğunu göstermez."], ["Benzerlik sayısı", "0–100 arası metin benzerliği. Aynı iddia oldukları anlamına gelmez."], ["Onay bekleyen öneri", "Yapay zekâ ya da toplu aktarımla gelen kanıt. Onaylamadan hiçbir sayıma girmez."]],
  kaynaklar: () => [["Kaynak kaydı", "Bir kitap, makale, belge ya da site. Aynı kaynak birden çok iddiaya bağlanabilir."], ["Kanıt bağlantısı", "Bir kaynağın bir iddiaya destekleyen, karşı çıkan ya da bağlam veren olarak bağlanması."], ["Güvenilirlik göstergesi", "Kaynağın türünden gelen taban puan + işaretlediğin ölçütler. İddianın doğruluğunu ölçmez."]],
  kaynak: () => [["Güvenilirlik göstergesi", "Kaynağın türünden gelen taban puan + işaretlediğin ölçütler. Dökümü bu sayfadadır."], ["Kullanıldığı yerler", "Bu kaynağın kanıt olarak bağlandığı iddialar."]],
  varliklar: () => [["Ad", "Notlarda geçen kişi, yer, kavram ya da olay."], ["Video / İddia", "Adın geçtiği video ve ona bağlanan iddia sayısı."], ["Çelişki", "Çelişkili iddialar + profilde yazılı videolar arası çelişkiler."], ["Dosya", "Bu ada bağlı iddialardan kaçına araştırma dosyası açıldığı."], ["● Profil", "Bu ad için yazılmış bir profil notu var."]],
  varlik: () => [["İlişkiler", "Aynı iddiada birlikte geçen adlar; yanındaki sayı birlikte geçtikleri iddia sayısıdır."], ["Renkli çubuk", "Bu ada bağlı iddiaların doğruluk durumuna göre dağılımı."], ...statusTerms(), TERM.pills],
  zaman: () => [["Yatay eksen", "Logaritmiktir: her çizgi bugünden 10 kat daha uzağı gösterir. Yakın geçmiş geniş, uzak geçmiş sıkışık çizilir."], ["Daire", "Videoda söylenen tarih; rengi iddianın durumudur."], ["Baklava", "Olay, yaşam dönemi ya da yayın tarihi."], ["Kabul gören", "Not düşülürken yazılan, yaygın kabul gören tarih."], ...statusTerms()],
  karsilastir: () => [["Konuya göre", "Seçtiğin konuda her anlatıcının söyledikleri yan yana."], ["Küme", "Aynı şeyi söylediğini senin onayladığın iddialar."], ["Çelişki + çürütme", "Bir anlatıcının iddialarından çelişkili ya da çürütülmüş olanların yüzdesi. Az iddiada tek kayıt oranı çok oynatır."], ...statusTerms()],
  grafik: () => [["Daire", "Bir kayıt. Büyüdükçe daha çok bağlantısı var; renk kaydın türü."], ["Kare", "Bir iddia."], ["Çizgi", "İki kaydın bağı; renkli olanlar kanıt ve söyleyen ilişkileri."], ["Yazısı olmayan daire", "Adı başka bir yazıyla çakıştığı için gizlendi; yakınlaştırınca ya da tıklayınca görünür."], ["Adım", "Odaktaki kayda kaç bağlantı uzaklığa kadar gösterileceği."]],
  defter: () => [["Not", "Serbest araştırma notu."], ["Hipotez", "Sınanmayı bekleyen önermen; doğrulanmış bilgi sayılmaz."], ["Soru", "Yanıtını aradığın araştırma sorusu."], ["İddia / Kaynak", "Kayda bağladığın iddia ve kaynak sayısı."]],
  kuyruk: () => [["Listem", "Elle eklediğin ya da otomatikten sabitlediğin işler."], ["Otomatik", "Verilerden hesaplanan eksikler; eksik giderilince kendiliğinden kaybolur."], ["Kontrol maddeleri", "Video ve profil notlarının içindeki “kontrol edilecekler” listeleri."], ["Öncelik", "Yüksek, orta, düşük; liste buna göre sıralanır."]],
  kitaplik: () => [["Gerçek", "Varlığı bilinen eser."], ["Doğrulanmalı", "Adı ya da varlığı henüz kesinleşmemiş eser."], ["Şüpheli", "Böyle bir eser bulunamadı."], ["Anıldığı yer", "Kitabın hangi videoda, hangi dakikada geçtiği."]],
  merak: () => [...Object.values(CURIOSITY_KINDS).map(k => [k.label, k.desc]), ["Arşivinde", "Kartın değdiği konulardan senin notlarında da geçenler."], ["Yıldız", "Kartı saklar. Yalnız bu tarayıcıda durur, dosyalarına yazılmaz."], ["Köprü", "Üç olay arasındaki yıllar, gerçek ölçekle. Altın kemer kısa olandır."]],
  rapor: () => [["Rapor", "Bir konu ya da videonun tüm kayıtlarından derlenen belge."], ["Yedek", "Notlarının tamamını içeren tek dosya."], ["İşlem geçmişi", "Uygulamadan yapılan her değişikliğin kaydı."]],
  ayarlar: () => [["Yerel klasör", "Düzenlemeler doğrudan bilgisayarındaki Markdown dosyalarına yazılır."], ["Çevrim içi", "Şifreli paket tarayıcıda açılır; salt okunurdur."], ["Deneme alanı", "Notlarının tarayıcı içindeki kopyası. Orada yapılanlar gerçek notları değiştirmez."]],
  ara: () => [["Sonuç sayısı", "Yazdığın kelimelerin hepsini içeren kayıtlar."], ["Sıralama", "Adı aradığın sözle başlayanlar önce, iddialar sonra gelir."], ["Klavye", "↑ ↓ ile gez, Enter ile aç, Esc ile kapat."]],
};
const GUIDE_KEY = "iby_rehber";   // açık bırakılan açıklamalar bu cihazda hatırlanır
const openGuides = () => { try { return new Set(JSON.parse(localStorage.getItem(GUIDE_KEY) || "[]")); } catch (e) { return new Set(); } };
function guideHtml(root) {
  const terms = GUIDES[root]; if (!terms) return "";
  return `<details class="guide" data-guide="${esc(root)}" ${openGuides().has(root) ? "open" : ""}><summary>Bu ekran nasıl okunur?</summary><dl>${terms().map(([term, desc]) => `<div><dt>${esc(term)}</dt><dd>${esc(desc)}</dd></div>`).join("")}</dl></details>`;
}
document.addEventListener("toggle", e => {
  const root = e.target.dataset && e.target.dataset.guide; if (root == null) return;
  const open = openGuides(); e.target.open ? open.add(root) : open.delete(root); localStorage.setItem(GUIDE_KEY, JSON.stringify([...open]));
}, true);
