# Katkı süreci

Her değişikliği ilgili iş talebinin kabul kriterlerine göre sınırlayın. Geliştirmeye başlamadan README, mimari ve domain belgelerini okuyun.

## Branch ve commit

Branch: `feature/ND-123-short-description`, `fix/ND-124-short-description`, `refactor/ND-125-short-description`, `chore/ND-126-short-description`. `main` teslim edilebilir durumu temsil eder. Küçük, incelenebilir değişiklikler tercih edin.

Commit: Conventional Commits; örneğin `fix(tickets): validate assignment membership`. Tipler `feat`, `fix`, `refactor`, `test`, `docs`, `chore`. Gerçek kimliğinizi kullanın; tarih veya geliştirici geçmişi üretmeyin. Secret, kişisel veri, derleme çıktısı ve `.env` eklemeyin.

## Pull request ve review

İş talebi bağlantısı, somut önce/sonra davranışı, test kanıtı ve migration/config etkisi PR açıklamasında bulunmalıdır. UI değişikliklerinde uygun ekran görüntüsü ekleyin; hassas verileri paylaşmayın. PR şablonunu doldurun. Reviewer tenant sınırı, kaynak yetkisi, transaction/concurrency, hata davranışı ve bakım maliyetini değerlendirir. Onay ve başarılı CI olmadan merge yapılmaz. Geri bildirimler gerekçeli, somut ve saygılı olmalıdır.

## Definition of Done

- Kabul kriterleri karşılanır; değişiklik kendi kapsamıyla sınırlıdır.
- Backend build/test ve frontend typecheck/lint/build geçer.
- Yetkilendirme değişikliklerinde en az iki tenant ve aynı tenant içinde farklı Customer ile negatif senaryolar çalıştırılır.
- Veri modeli değişiklikleri migration içerir; boş ve mevcut veritabanında etkisi değerlendirilir.
- Kullanıcıya dönük hatalar tutarlıdır; loading/empty/error davranışları gözden geçirilir.
- Dokümantasyon ve gereken CHANGELOG güncellenir; secret ve gerçek müşteri verisi içermez.
- PR review tamamlanır; sonuçlar gerçekte çalıştırılan kontrollerle raporlanır.

## Test beklentileri

Domain kuralları ve güvenlik sınırları davranış bazlı test edilir. Hata düzeltmesinde mümkünse hatayı tekrar üreten regresyon testi ekleyin. Veritabanı davranışı PostgreSQL üzerinde doğrulanır; EF InMemory ile tenant/FK güvenliği kanıtlanmış sayılmaz. Test ortamında yalnızca sentetik veri kullanın. Kabul scripti veri eklediği için production'a yönlendirilmez.

## Migration kuralları

Migration ve model snapshot birlikte commit edilir. Paylaşılmış migration değiştirilmez; yeni migration eklenir. `EnsureCreated` kullanılmaz. Destructive değişiklikler veri yedekleme/taşıma ve geri dönüş değerlendirmesi olmadan uygulanmaz. Development başlangıç migration'ı production dağıtım prosedürü değildir. Eşzamanlı birden fazla seed süreci çalıştırmayın.

## Coding standards

İsimlendirme ve teknik terimler İngilizce; açıklayıcı belgeler Türkçe. Nullable referans tipleri ve TypeScript strict açık kalır. Async veri erişimi, DTO doğrulaması, kontrollü exception/ProblemDetails ve yapılandırılmış log kullanın. Tenant kapsamını koruyun; `IgnoreQueryFilters` yalnızca açıkça gerekçelendirilmiş bootstrap/auth akışında kullanılabilir. API'ye gelen TenantId/owner/role alanlarını otorite kabul etmeyin. Ayrıntılar [coding-standards](docs/coding-standards.md).
