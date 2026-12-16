# UPSD paneli ve cPanel

Panel adresi https://upssd.org.tr/admin/ olarak yapılandırılır. Node uygulamasının başlangıç dosyası scripts/hosting.mjs olmalıdır. UPSD_DATA_DIR proje dışındaki kalıcı dizini, UPSD_ORIGIN ise https://upssd.org.tr adresini göstermelidir. Mevcut yönetici hesabını koruyun.

## Güncelleme

1. cPanel Git Version Control ekranında uzak depoyu güncelleyin.
2. Terminalde Node 24 ortamını etkinleştirin.
3. Depodaki scripts/deploy-node-cpanel.sh dosyasını depo yolu, uygulama yolu ve veri dizini olmak üzere üç argümanla çalıştırın.
4. Betik derlemeyi doğrular, SQLite ve medya yedeği alır, uygulama dosyalarını aktarır ve Passenger yeniden başlatma dosyasını günceller. cPanel Node.js ekranında uygulama durumunu kontrol edin.

Veri dizinini web köküne taşımayın. Yedekler ve yönetici parolaları GitHub'a gönderilmez.

## Test

Node 24 ile npm ci, npm run build ve node tests/cms-smoke.mjs çalıştırın. Test geçici bir veri dizini kullanır ve canlı siteye dokunmaz.
