# Kod standartları

C# tip/metot/property isimleri PascalCase, yerel değişkenler camelCase; TypeScript tip/bileşenler PascalCase, fonksiyon ve değişkenler camelCase olmalıdır. Domain durumları string enum biçiminde taşınır. Kaynak isimleri İngilizce, kullanıcı metinleri ve belgeler Türkçedir. Dosyalar UTF-8; Windows PowerShell scriptleri UTF-8 BOM kullanır.

DTO dışındaki entity alanlarını request body'den bağlamayın. Server-controlled owner, tenant, tarih ve version değerlerinin otoritesi backend'dir. Endpoint'te önce input doğrulaması ve erişim kontrolü, sonra değişiklik yapılır. UI kontrolleri API politikasının yerine geçmez.

EF sorgularında tenant filter'ı koruyun, read-only işlemlerde AsNoTracking/projection tercih edin. Sayfalama üst sınırını koruyun. IO işlemlerini async kullanın. Veriyi ve bağlı geçmişi aynı transaction içinde kaydedin. Kullanıcı/rol gibi birden çok SaveChanges içeren akışta açık transaction kullanın.

Beklenen iş hataları AppException ile, yarışan güncellemeler concurrency kontrolüyle ifade edilir. Exception'ları yutup başarı dönmeyin. Loglarda yapılandırılmış alanlar kullanın; parola, token, cookie, connection string veya gereksiz request body kaydetmeyin.

React'ta API erişimi ortak api modülünden geçer. Mutasyon sonrası ilgili Query cache anahtarları invalid edilir; oturum değişince cache temizlenir. HTML içeriği doğrudan enjekte edilmez. Input label, keyboard focus, loading/error/empty state ve küçük ekran kullanılabilirliği yeni ekranların parçasıdır.

Yeni soyutlama gerçek tekrar veya domain ihtiyacıyla gerekçelendirilmelidir. Bu modular monolith'e sırf teknoloji eklemek için message queue, cache, microservice veya generic repository eklemeyin.
