# Test yaklaşımı

`dotnet test NovaDesk.sln` xUnit paketini çalıştırır. Domain geçiş matrisi, çözüm için atama, yeniden açma/kapatma tarihleri, farklı tenant/rol/sahip için resource handler ve tenant write guard test edilir. PostgreSQL gerektirmeyen bu testler tek başına veritabanı izolasyon kanıtı değildir.

`node scripts/smoke.mjs` çalışan Development API ve gerçek PostgreSQL üzerinde HTTP kabul testlerini yürütür. `.env` içinden port ve sentetik parola okur; alternatif API adresi `API_URL` process değişkeniyle verilebilir. Girişler, talep oluşturma/okuma/güncelleme akışı, durum geçişi, reopen, comments/history, pagination, validation, version conflict, admin yönetimi, son admin, token rotation/replay/logout ve tenant negatif senaryoları kapsanır.

Atlas ve Poyraz kullanıcılarıyla çift yönlü kaynak erişimi, başka firmanın kategorisi/personeli/kullanıcısı, rol kısıtları, aynı firmanın farklı Customer erişimi ve istemcinin TenantId/owner sahteciliği denenir. Meridyen seed'i de giriş ve listeyle doğrulanır. Script her çalıştırmada kapatılan bir talep ve pasifleştirilen sentetik bir kullanıcı bırakır. Mevcut iş verisini silmez. Development dışındaki ortama yönlendirmeyin.

Sonuçlar `TestResults/backend.trx` ve `TestResults/smoke.json` altında tutulur ve Git'e alınmaz. Teslim özetinde çalıştırma tarihi ve gerçek sayımlar `verification.md` içine yazılır. Bir kontrol başarısızsa test beklentisini gevşetmek yerine nedeni incelenir.

Frontend doğrulaması `npm run typecheck`, `npm run lint`, `npm run build` ile yapılır. Tarayıcı kontrolünde login, rol navigasyonu, liste, detay, yeni talep, yönetim formları ve responsive görünüm değerlendirilir. Mevcut kapsam tüm bileşen ve uç durumları kapsayan bir test sertifikası değildir.

GitHub Actions aynı backend/frontend kontrollerini, Docker config/build/start ve HTTP smoke akışını çalıştırır. Workflow'un yerel dosyasının bulunması uzaktaki çalışmanın başarılı olduğu anlamına gelmez; uzak CI ancak repository yayımlanıp çalışınca doğrulanır.

9 DTO validation regresyon testi boş/kısa başlık, enum değerleri, yorum, e-posta ve parola girdilerini kapsar. Görsel doğrulama için [manuel arayüz kontrol listesi](manual-ui-checklist.md) kullanılır.

ND-005 atama filtreleri `scripts/assignment-filters.mjs` üzerinden mevcut smoke akışında çalışır; ayrıca komut gerekmez. İki tenant için toplam 10 sentetik talep oluşturur ve bunları silmez. Kesin kayıt kimlikleri, sıralama, total/page/pageSize, birleşik filtreler, mine davranışı, Admin/SupportAgent/Customer yetkileri, hatalı parametreler ve çift yönlü tenant izolasyonu gerçek API/PostgreSQL üzerinde doğrulanır. Her çalıştırmanın benzersiz arama etiketi önceki test kayıtlarını ayırır.
