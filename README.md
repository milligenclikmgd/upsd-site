# UPSD sitesi

`node scripts/build.mjs` komutu mevcut HTML sayfalarını ve menüdeki editoryal sayfaları `dist/` dizinine üretir. Vercel aynı komutu çalıştırır. Yerelde önizleme için `python -m http.server 8773 --directory dist` komutunu kullanın.

- Header, mobil menü ve bağlantı envanteri `assets/upsd-shared-header.js` dosyasındaki ortak menüden gelir. Mobil görünüm aynı bağlantıları ve başlıkları kullanır.
- Ortak footer ve Global Layout `scripts/build.mjs` içinde tanımlıdır. Kök dizine eklenen HTML sayfaları build sırasında aynı header ve footer'ı alır. Yerleşimin özel bir noktasına eklemek için `<!-- global-header -->` ve `<!-- global-footer -->` işaretleri kullanılabilir.
- Yeni editoryal sayfa eklemek için ortak menüye bağlantıyı ekleyin, ardından `content/pages.txt` dosyasına aynı adresle bir giriş yazın. Her girişte adres, yerleşim, görsel ve üst başlık, giriş paragrafı ve en az üç içerik bölümü yer alır. Build, karşılığı bulunmayan menü bağlantısını hata olarak bildirir.
- Görsel kaynak listesi `content/photos.tsv` dosyasındadır. Yerel WebP sürümleri temsili olarak kullanılır.

### Rakamlarla UPSD

Bu sayfanın veri kaynağı `assets/upsd-statistics.json` dosyasıdır. `metrics` altındaki başlık, değer, yüzde, son ek, ikon, açıklama, yıl, sıra, görünürlük, kaynak ve güncelleme tarihi düzenlenebilir. `groups` göstergelerin yer aldığı bölümleri, `distribution` halka grafik kategorilerini, `history` yıllık serileri belirler. Veriyi yayımlamak için `status: "verified"` ile birlikte `source` ve `updatedAt` girin. `sample` kayıtları önizleme olarak etiketlenir. Etkinlik toplamı, görünür kategori kayıtlarından otomatik hesaplanır. Uluslararası ağ için `partnerships` dizisine ülke adı (`name`), `latitude`, `longitude`, kaynak ve güncelleme tarihi içeren doğrulanmış kayıtlar ekleyin. Harita zemini Natural Earth 1:110m ülke geometrilerinden türetilmiştir (naturalearthdata.com).

### Faaliyet raporları

Raporları `assets/upsd-annual-reports.json` dosyasından yönetin. Her kayıt `year`, `title`, `paragraphs` ve `photos` alanlarını içerir. Fotoğrafları sıralamak için dizideki yerlerini değiştirin. `src` büyük görseli, isteğe bağlı `thumbnail` önizlemeyi, `title` 3–4 kelimelik köşe başlığını belirtir. Yeni bir yıl otomatik olarak menüye eklenir ve en güncel yıl varsayılan olur. Onaylı metin ve fotoğraflar hazır olduğunda `status` alanını `published` yapın. Görsel kontrolü için `AGENTS.md` dosyasını izleyin.

### Organizasyon ekipleri

`content/organization.json` dosyası ekipleri (`teams`), kişileri (`people`) ve görev atamalarını (`memberships`) ayrı tutar. Aynı kişi farklı ekiplerde farklı görev ve sırayla yer alabilir. Kişi ve atama etkin olmalıdır. `draft` ekipler taslak bildirimiyle görüntülenir; `published` ekiplerde örnek profiller gösterilmez. Bir ekip menüdeyken yayından kaldırılacaksa menü bağlantısı da düzenlenir.

Gelecekteki panel bu üç koleksiyonu düzenleyip aynı veri modelini bir derlemeye aktarabilir. Veri tabanına geçilirse derlemedeki JSON okuma adımı yeni veri kaynağına bağlanır; sayfa şablonu ve kartlar aynı veri modelini kullanmaya devam eder. Panel yeni bir ekip için benzersiz URL, durum ve menü bağlantısını da yönetebilir.
