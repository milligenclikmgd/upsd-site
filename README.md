# UPSD sitesi

`node scripts/build.mjs` komutu mevcut HTML sayfalarını ve menüdeki editoryal sayfaları `dist/` dizinine üretir. Vercel aynı komutu çalıştırır. Yerelde önizleme için `python -m http.server 8773 --directory dist` komutunu kullanın.

- Header, mobil menü ve bağlantı envanteri `assets/upsd-shared-header.js` dosyasındaki ortak menüden gelir. Mobil görünüm aynı bağlantıları ve başlıkları kullanır.
- Ortak footer ve Global Layout `scripts/build.mjs` içinde tanımlıdır. Kök dizine eklenen HTML sayfaları build sırasında aynı header ve footer'ı alır. Yerleşimin özel bir noktasına eklemek için `<!-- global-header -->` ve `<!-- global-footer -->` işaretleri kullanılabilir.
- Yeni editoryal sayfa eklemek için ortak menüye bağlantıyı ekleyin, ardından `content/pages.txt` dosyasına aynı adresle bir giriş yazın. Her girişte adres, yerleşim, görsel ve üst başlık, giriş paragrafı ve en az üç içerik bölümü yer alır. Build, karşılığı bulunmayan menü bağlantısını hata olarak bildirir.
- Görsel kaynak listesi `content/photos.tsv` dosyasındadır. Yerel WebP sürümleri temsili olarak kullanılır.
