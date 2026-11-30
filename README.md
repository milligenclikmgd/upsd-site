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

### Temsilcilikler, iş ortakları ve sponsorlar

`content/organization-directory.json` üç sayfanın başlığını ve giriş metnini yönetir. Türkiye haritasının iki kullanımı, derlemede üretilen aynı `assets/upsd-representatives-data.json` kaynağını okur. İl geometrisi daha önce kullanılan 81 il kaynağından aynı koordinat dönüşümüyle yerelleştirilmiştir. Lisans ve atıf `assets/upsd-provinces.LICENSE.txt` dosyasındadır.

| Koleksiyon | Alanlar |
| --- | --- |
| `representatives` | `id`, `provinceCode` (iki haneli plaka kodu), `name`, `representativeName`, `role`, `photo`, `photoAlt`, `address`, `phone`, `email`, `whatsapp` (ülke koduyla), `locationURL`, `active`, `status`, `updatedAt`. İl adı harita dizininden kodla eşleştirilir. Bir ilde birden fazla kayıt olabilir. |
| `institutions` | `id`, `name`, `logo`, `logoAlt`, `website`, `active`, `status`, `createdAt`, `updatedAt`. |
| `affiliations` | `id`, `institutionId`, `type` (`partner` veya `sponsor`), isteğe bağlı `category`, `order`, `active`, `status`, `createdAt`, `updatedAt`. Aynı kuruma iki farklı ilişki atanabilir. |

Yalnızca `active: true` ve `status: "published"` olan doğrulanmış kayıtları yayımlayın. Henüz doğrulanmış kayıt sağlanmadığı için dizin boştur. Gelecekteki panel bu modeli veritabanında veya yapılandırılmış dosyada düzenleyebilir. Kayıt kaynağını derleme adımına bağlayıp her yayında siteyi yeniden derleterek üç sayfayı ve iki haritayı birlikte güncelleyebilir. Yüklenen orijinal logolar ve portreler için proje görsel standardını uygulayın.

### Projeler

`content/projects.json` dosyasındaki `projects` kayıtları proje adı, sayfa başlığı, URL, logo, paragraf metinleri, menü grubu, sıra, yayın durumu ve güncelleme tarihini yönetir. `photos` kayıtları proje kimliğine bağlanır ve dosya, isteğe bağlı küçük görsel, başlık, alternatif metin, sıra, yayın durumu ve temsili görsel bilgisini tutar. Orijinal logo varsa `logo` alanına yerel dosya yolu girilir.

Derleme, yayımlanan projeleri `scripts/projects.mjs` ortak şablonuyla üretir. Sanat ve spor gruplarındaki proje bağlantılarını aynı kayıtlardan merkezi menüye ekler. İleride panel bu veri modelini düzenleyip derlemeyi tetikleyebilir.

### Faaliyetlerimiz

`content/activity-pages.json` içindeki `activities`, `features` ve `photos` kayıtları ortak faaliyet şablonunu besler. Özellikler ile fotoğraflar `activityId` üzerinden bağlanır. `order` sıralamayı, `status: "published"` ve özelliklerde `active` görünürlüğü belirler. `people`, `layers` ve `link` çizgisel ikon seçenekleridir. Yeni yayımlanan faaliyet aynı derlemede sayfa, menü bağlantısı ve site haritası kaydı oluşturur. Gelecekte panel bu modeli düzenleyip derlemeyi tetikleyebilir.

### Yayın arşivi

Altı kategori ve menü sırası `content/publications.json` içindedir. Üst kategoriler kendi kayıtlarını ve doğrudan alt kategorilerinin kayıtlarını listeler. Kategori kayıtları ek olarak `createdAt` ve `updatedAt` alabilir.

PDF içe aktarma için Poppler (`pdfinfo`, `pdftocairo`) gerekir. Yetkili bir depo kullanıcısı aşağıdaki komutla bir kayıt ekleyebilir veya aynı ID ile PDF'yi değiştirebilir.

```sh
node scripts/import-publication.mjs dosya.pdf kayit.json
```

Örnek kayıt:

```json
{"id":"yayin-kimligi","categoryId":"ulusal-sanat","title":"Yayın başlığı","info1":"Yazar veya tür","info2":"Yıl veya sayı","status":"draft"}
```

Varsayılan sınır 50 MiB (`UPSD_PUBLICATION_MAX_BYTES`). Kapak ilk sayfadan JPEG olarak oluşturulur. İsteğe bağlı özel kapak, SHA-256 adıyla `content/publication-files` içine kaydedilir ve `customCover` alanıyla tanımlanır. Bu klasör kaynak dosya deposudur. Yalnızca yayımlanmış, görünür kategorilere ait kayıtların kaynakları build ile `dist` içine aktarılır. Gizli dosyaları paylaşılabilir Git depolarına göndermeyin. Bir kayıt değiştiğinde yeni PDF yeni bir dosya adı alır. Eski kaynak dosyaları, başka kayıttan referans verilmediği doğrulandıktan sonra kaldırılabilir. Arşivlenmiş dağıtımlara önceden yayımlanmış dosyalar için ayrıca dağıtım saklama politikası uygulanır.

Gelecekteki yönetim paneli kategori ve yayın kayıtlarını aynı şemayla tutabilir. PDF doğrulama ve kapak üretimi yetkili bir sunucu işine taşınabilir. Depolama sağlayıcısına bağlanırken dosya erişimi yayın durumuna göre çözülmeli, üretim manifesti yalnızca yayımlanan kayıtları almalı ve yayın değişikliği yeni build tetiklemelidir. Üretimde yükleme uç noktası ve yönetim ekranı bulunmaz.

### Haberler, basın ve galeri

`content/media.json` dosyası ana sayfa, Haberler ve Duyurular, Basında Biz ve Galeri için ortaktır. `contents` kayıtları `news`, `announcement` veya `press` türündedir. Sabit bir ID ve benzersiz, kalıcı bir `.html` adresi verin. ISO yayın tarihi, başlık, özet, metin, kapak ve alternatif metin, ek fotoğraflar, ana sayfa ve öne çıkarma ayarları, sıra, yayın durumu, oluşturulma ve güncellenme tarihleri veri modelinde tutulabilir. Basın kayıtları ayrıca `outlet` ve `sourceUrl` alır. `gallery.photos` kayıtları fotoğraf ID'si, dosya, isteğe bağlı küçük görsel, açıklama, alternatif metin, sıra ve yayın durumunu tutar. `date`, `relatedId`, `createdAt` ve `updatedAt` alanları isteğe bağlıdır.

Gelecekteki yönetim paneli aynı kayıtları veri tabanı ve dosya deposundan sağlayabilir. `buildMedia` yalnızca yayımlanmış kayıtları kullanarak arşiv, kart, detay ve galeri sayfalarını üretir. Yönetim paneli yayım değişikliğinde build tetikleyebilir. Taslak fotoğraf dosyalarını doğrudan halka açık `assets` altında saklamayın.

### UPSD yönetim paneli

Panel adresi `/admin/`. Bağlantı ayarlanmamışsa panel açıkça kurulum durumunu gösterir. UPSD'ye ayrılmış Supabase projesinde `supabase/migrations/20261130_upsd_cms.sql` dosyasını uygulayın. Auth tarafında açık kaydı kapatın ve ilk kullanıcıyı güvenli davet ile tanımlayın. Kullanıcının Auth UUID değerini kullanarak SQL konsolunda yetki kaydını ekleyin:

```sql
insert into public.upsd_staff (user_id, role)
values ('<Auth kullanıcı UUID değeri>', 'super');
```

Vercel sunucu ortamında `UPSD_SUPABASE_URL`, `UPSD_SUPABASE_PUBLISHABLE_KEY` ve `UPSD_SUPABASE_SERVICE_ROLE_KEY` değerlerini yapılandırın. Hizmet rolü anahtarı yalnızca kaynak aktarımı ve yayımlanmış kayıtların build sırasında okunması için kullanılmalıdır. Ardından aynı değişkenlerle `node scripts/seed-cms.mjs` çalıştırın. Var olan kayıtlar korunur. Siteyi tekrar dağıtın.

Slider yayını ana sayfa yeniden açıldığında doğrudan veritabanından okunur. Diğer içerik modülleri mevcut site şablonlarının veri biçimini kullanan gelişmiş JSON editörüne sahiptir ve yayın işlemi sonrası yeni site dağıtımı gerekir. Otomatik dağıtım istenirse Vercel Deploy Hook adresini yalnızca sunucu tarafında tutup yayın alanı değiştiğinde tetikleyen bir veritabanı webhook'u veya ayrı bir yayın işi bağlayın. Deploy Hook değerini tarayıcıya veya Git'e eklemeyin. Geçersiz model veya eksik görsel işaret eden değişiklik build'i durdurabilir, bu durumda önceki başarılı yayın canlı kalır.

Rollerin modül erişimi `public.upsd_staff` tablosunda tanımlanır. Görüntüleyici okuyabilir, yönetici yetkili modülleri yayımlayabilir, editör ayrıntılı yayın iznine bağlıdır. Yetki değişimleri için şu aşamada Supabase konsolu kullanılır. Panel hesabını kapatmak için ilgili yetki kaydındaki `active` alanını kapatın. Yönetim tablosu ve özel medya deposu için yedekleme ayrı ayrı etkinleştirilmelidir. Geri yüklemeyi canlı ortama geçmeden ayrı bir projede sınayın.

Bu sürüm, ayrı bir UPSD veritabanı yapılandırılana kadar yönetim girişini açmaz. Başvuru ve iletişim kutusu, gelişmiş alan formları, PDF yükleme arayüzü, site ayarları ve kullanıcı yönetim ekranı bu sürümde bulunmaz.

### Supabase olmadan Node.js hosting kurulumu

Tek yöneticili hosting için `npm start` kullanılır. Uygulama Node.js 24, HTTPS sağlayan bir ters vekil, sürekli çalışan tek Node.js süreci ve kalıcı yazılabilir disk gerektirir. Kesintisiz süreç ve disk sağlamayan statik hosting bu çalışma modunu desteklemez.

1. Proje dosyalarını hosting'e aktarın ve `npm ci` çalıştırın.
2. Hosting ortam değişkenlerinde `UPSD_ORIGIN` (HTTPS site adresi), `UPSD_ADMIN_EMAIL`, `UPSD_ADMIN_PASSWORD` (en az 16 karakterlik benzersiz parola) ve `UPSD_DATA_DIR` (proje dizininin dışında kalıcı mutlak dizin) değerlerini ayarlayın. Platformun verdiği `PORT` kullanılır. İlk yönetici hesabı bu ayarlardan okunur ve parola istemciye veya veritabanına yazılmaz.
3. Başlangıç komutunu `npm start` yapın. İlk açılışta site derlenir ve SQLite dosyası oluşur. `/admin/` sayfasında oturum açın.
4. Yedeklemede çalışan uygulamayı durdurup kalıcı veri dizinindeki SQLite dosyalarını ve `media/` dizinini birlikte alın. Yayımlanan site derlemeden yeniden üretilebilir. Hosting güncellemelerinde aynı kalıcı veri dizinini kullanın.

Slider görselleri yerel disk, taslaklar ve yayımlar SQLite kullanır. Yayımlanmamış slider görselleri yalnızca oturumla açılır. Slider anında güncellenir. Diğer mevcut veri modüllerini yayımlamak yeni site çıktısı üretir. Derleme başarısız olursa önceki site sunulmaya devam eder. Bu çalışma modu form mesaj kutusu veya PDF dosya yükleme arayüzü eklemez; mevcut yönetim kapsamını Supabase bağımlılığı olmadan çalıştırır.

Vercel'deki statik dağıtım `npm run build` ile çalışmaya devam edebilir. Node.js hosting'in erişim ve yayın doğrulaması tamamlanana kadar DNS'i değiştirmeyin.
