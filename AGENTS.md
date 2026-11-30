# UPSD proje talimatları

## Kurumsal görsel standardı

- Bu standart tüm sayfalarda, haberlerde, sliderlarda, bannerlarda, galeri fotoğraflarında, arka planlarda, posterlerde ve videolarda geçerlidir. Stok, kurum arşivi ve yapay zekâ üretimleri aynı şekilde değerlendirilir.
- Çıplaklık veya kısmi çıplaklık, açıkta kalan kalça, göğüs, bel, karın veya kalçayı ön plana çıkaran kadrajlar, aşırı açık, kısa, transparan ya da vücut hatlarını belirginleştiren kıyafetler, mayo, bikini, iç çamaşırı ve cinsel çağrışımlı poz veya kompozisyonlar kullanılmaz. Dans, bale, tiyatro ve performans sanatı istisna değildir.
- Kadın ve erkek katılımcılarda sade, ölçülü ve kapalı kıyafetler tercih edilir. Boş tiyatro ve kültür salonları, perdeler, ışıklar, enstrümanlar, uygun kıyafetli topluluklar, atölyeler ve kurumsal toplantılar önceliklidir. Görselin uygunluğu belirsizse boş sahne, mekân veya sanat objesi kullanılır.
- Yayımdan önce yeni ve değiştirilen görselleri gerçek görüntü üzerinden denetle. Masaüstü ve mobil kırpmaları, `srcset` varyantlarını, galeri büyütmelerini, CSS arka planlarını ve video karelerini kontrol et. Kaynak ve kullanım hakkını `content/photos.tsv` dosyasında belgele. Temsili kareleri kurumun gerçekleşmiş etkinliği olarak sunma.
- Bu kontrol, yeni içerik eklerken ve mevcut sayfaları güncellerken uygulanır. Bir görsel uygun değilse onu kullanan tüm sayfa, şablon ve stillerdeki başvurularını uygun kaynakla değiştirip derleme çıktısını yeniden kontrol et.

## Organizasyon sayfaları

- Ekip sayfalarını `content/organization.json` veri modeli ve `scripts/organization.mjs` ortak şablonuyla oluştur. Kart yerleşimini `assets/upsd-organization.css` içinde yönet. Yönetim Kurulu bu şablonun kapsamı dışındadır.
- Kişiyi tekrar kaydetmek yerine ekip üyeliği kaydı ekle. Görev, ekip içindeki unvan, sıra ve görünürlük üyelik kaydına aittir. Temsili profilleri taslakta göster ve yayımlanmış ekiplerden çıkar.

## Faaliyet sayfaları

- Faaliyetlerimiz menüsüne bağlı sayfalarda `content/activity-pages.json` veri kaynağını, `scripts/activity-pages.mjs` ortak şablonunu ve `assets/upsd-activity-pages.css` stilini kullan. Galeri gezinmesinde ortak yatay kaydırma ve fotoğraf büyütme davranışını kullan.

## Faaliyet raporu

- Yıllık başlık, paragraflar ve sıralı fotoğraflar için `assets/upsd-annual-reports.json` kaynağını kullan. Yeni yıllar aynı sayfada listelenir. Doğrulanmamış içerikleri taslak olarak kaydet ve raporu web metni olarak sun.

## Yayın arşivi

- Yayın kategorilerini ve kayıtlarını `content/publications.json` dosyasından yönet. Yayın kartları ve menü aynı kaynaktan üretilir.
- Yetkili depo erişimiyle PDF ekle veya yenile. İlk sayfa kapağı için `scripts/import-publication.mjs` kullan. PDF içeriğinin kullanım iznini, güvenliğini ve kapak görselini yayımdan önce kontrol et. Taslak dosyaları üretim çıktısına ekleme. Faaliyet Raporu web metni arşivini ayrı tut.
