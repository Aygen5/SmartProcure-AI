# SmartProcure AI – Security Design

## 1. Genel Güvenlik Yaklaşımı

SmartProcure AI, tedarikçi bilgileri, başvuru belgeleri ve kurumsal değerlendirme verileri işlediği için güvenlik temel mimari gereksinimlerden biridir.

Güvenlik yaklaşımı aşağıdaki prensiplere dayanır:

- Authentication ve authorization ayrımı.
- En az yetki prensibi.
- Rol bazlı erişim kontrolü.
- Kayıt ve kaynak bazlı erişim kontrolü.
- Güvenli API iletişimi.
- Güvenli dosya işleme.
- Hassas veri koruması.
- Audit ve izlenebilirlik.
- Servisler arası güvenli iletişim.
- AI çıktılarının kontrollü kullanılması.

## 2. Kullanıcı Rolleri ve Modül Bazlı Yetki Sınırları

Sistem gereksiz rol çoğaltmasına gitmeden üç ana uygulama rolünü korur; yeni modüllerin (Satın Alma, Teklif Değerlendirme, Raporlama) yetki ve görev ayrılığı kuralları bu üç rol kapsamında netleştirilmiştir (BTP XSUAA aşamasında gerekirse `Buyer/Requester` alt kapsamı ayrıca değerlendirilebilir):

### Supplier

- Kendi tedarikçi profilini, yetkili kişilerini (`SupplierContacts`) ve faaliyet kategorilerini görüntüleyip güncelleyebilir.
- Kendi tedarikçi başvurusunu oluşturabilir, gönderebilir ve belgelerini yönetebilir.
- Kendisine davet gönderilen RFQ kayıtlarını görüntüleyebilir ve yalnızca kendi adına `SupplierQuote` ile teklif PDF'i sunabilir.
- Kendisine iletilen (`Issued`) kendi Purchase Order (PO) kayıtlarını görüntüleyebilir.
- Kendi başvuru/teklif durumlarını ve kendisine iletilen talepleri/bildirimleri görüntüleyebilir.

Başka bir Supplier'ın profiline, belgelerine, fiyat tekliflerine veya PO verilerine **kesinlikle erişemez**. Kurum içi yorumları (`Internal`), bütçe limitlerini ve diğer tedarikçilerin AI karşılaştırma sonuçlarını göremez.

### Approver

- Yetkili olduğu tedarikçi başvurularını, satın alma taleplerini (PR), RFQ teklif değerlendirmelerini ve Purchase Order (PO) kayıtlarını görüntüleyebilir.
- Yetkili olduğu kapsamda satın alma talebi ve RFQ başlatabilir; ancak görev ayrılığı (Segregation of Duties) gereği **kendi oluşturduğu PR veya PO üzerinde kendi onayını veremez**.
- Başvuru ve teklif belgelerini, AI analiz/anomali sonuçlarını ve tedarikçi puan geçmişini inceleyebilir.
- Yorum ekleyebilir, ek bilgi talep edebilir ve yetkili olduğu iş nesnelerinde (`SupplierApplication`, `PR`, `QuoteSelection`, `PO`) Accept / Reject / Request More Information kararı verebilir.
- Tamamlanan satın alma işlemleri sonrasında tedarikçi değerlendirme puanlaması yapabilir.
- Operasyonel satın alma ve tedarikçi raporlarını yetki sınırları dâhilinde görüntüleyebilir.

Atanmadığı veya erişim yetkisi bulunmadığı iş nesnelerine, finansal kayıtlara ve başka birimlerin gizli tekliflerine erişemez.

### Administrator

- Kullanıcıları, uygulama rollerini ve Approver atamalarını yönetebilir.
- Ürün/hizmet kataloglarını (`Categories`, `Products`, `Services`) ve tedarikçi değerlendirme kriter/ağırlıklarını (`SupplierEvaluationCriteria`) yönetebilir.
- Tedarikçi kayıtlarının durum yönetimini (`Inactive` alma vb.) ve sistem ayarlarını yürütebilir.
- Tüm sistem süreçlerini, yönetici dashboard raporlarını ve değiştirilemez `AuditLogs` kayıtlarını görüntüleyebilir.

Administrator yetkileri de en az yetki prensibiyle sınırlandırılmalı ve kritik değişiklikler audit edilmelidir.

## 3. Authentication

### 3.1 Yerel Geliştirme

BTP erişimi bulunmayan geliştirme ortamında CAP mocked authentication kullanılabilir.

Mock kullanıcılar, geliştirme ve test amacıyla tanımlanır.

Örnek:

- supplier1
- approver1
- admin1

Bu kullanıcılar için rol eşleştirmeleri yapılır.

Mock authentication gerçek kimlik doğrulama sistemi değildir. Üretim ortamında kullanılmamalıdır.

### 3.2 BTP Üretim Ortamı

BTP erişimi sağlandığında XSUAA yapılandırması ve bağlantısı gerçekleştirilir.

Yapılacak işlemler:

- XSUAA servis instance oluşturma.
- Security descriptor yapılandırması.
- Role template tanımları.
- Role collection eşleştirmeleri.
- Token doğrulama.
- CAP servisleriyle entegrasyon.
- Gerçek kullanıcılarla test.

Kesin yapılandırma, kullanılacak BTP ortamı ve güncel SAP servis seçenekleri doğrulandıktan sonra belirlenir.

## 4. Authorization

Yetkilendirme CAP servis katmanında uygulanmalıdır.

CDS üzerinde uygun `@requires` ve `@restrict` anotasyonları kullanılabilir.

Ancak yalnızca rol kontrolü yeterli değildir.

Aşağıdaki kayıt, durum ve finansal veri kontrolleri de uygulanmalıdır:

- `Supplier` yalnızca kendi tedarikçi kaydına, başvurusuna, belgelerine, davetli olduğu RFQ'lara, kendi `SupplierQuote` kayıtlarına ve kendine iletilen `Issued` PO'lara erişebilmelidir.
- `Supplier` rakip tedarikçilerin fiyat tekliflerini, teklif PDF'lerini ve bütçe bilgilerini kesinlikle göremez.
- `Approver` yalnızca atanmış veya yetkili olduğu iş nesnelerine (`SupplierApplication`, `PR`, `RFQ`, `PO`) erişebilmelidir.
- Görev ayrılığı (Segregation of Duties): Bir kullanıcı kendi oluşturduğu PR veya PO üzerinde onay kararı veremez.
- `Administrator` yalnızca tanımlı yönetim işlemlerini gerçekleştirebilmelidir.
- Belge erişimleri ve AI analiz sonuçları ilgili iş nesnesi ve kullanıcı yetkilerine göre filtrelenmelidir.
- Kritik durum değişiklikleri yalnızca yetkili CAP servis operasyonlarıyla yapılmalıdır.
- Satın alma tutarları, bütçe limitleri ve tedarikçi banka/vergi bilgileri gibi hassas finansal veriler yetkisiz rollere döndürülmemelidir.

## 5. Parola ve Kimlik Bilgileri

- Kullanıcı parolaları uygulama veritabanında düz metin saklanmamalıdır.
- Kimlik doğrulama sağlayıcısının sorumlulukları uygulama veritabanıyla karıştırılmamalıdır.
- API key, token ve secret değerleri kaynak koduna yazılmamalıdır.
- Hassas yapılandırmalar güvenli environment veya platform secret mekanizmalarıyla yönetilmelidir.
- Gerçek secret değerleri Git deposuna eklenmemelidir.

## 6. API Güvenliği

- Korunan API işlemleri authentication gerektirmelidir.
- Authorization her işlemde uygulanmalıdır.
- Girdi doğrulaması yapılmalıdır.
- İstek boyutları sınırlandırılmalıdır.
- Hassas hata detayları istemciye gönderilmemelidir.
- Dış servis çağrılarında timeout ve hata yönetimi uygulanmalıdır.
- Gerekli durumlarda rate limiting kullanılmalıdır.
- Webhook çağrıları doğrulanmalıdır.
- Mükerrer kritik işlemlere karşı idempotency kontrolü yapılmalıdır.

## 7. Dosya Güvenliği

Belge yükleme işlemleri özel güvenlik kontrollerine tabi olmalıdır.

- İzin verilen dosya türleri kontrol edilmelidir.
- Dosya boyutu sınırlandırılmalıdır.
- MIME type ve dosya içeriği kontrol edilmelidir.
- Dosya adı güvenli biçimde ele alınmalıdır.
- Zararlı içerik ve kötü amaçlı dosya taraması ihtiyacı değerlendirilmelidir.
- Dosya erişimi yetkilendirilmelidir.
- Dosya bağlantıları herkese açık olmamalıdır.
- Dosya saklama referansları kontrollü yönetilmelidir.

PDF binary saklama çözümü henüz kesinleşmemiştir. Seçilecek SAP-native veya uygun kurumsal depolama çözümünün güvenlik özellikleri ayrıca incelenmelidir.

## 8. AI Güvenliği

- Kullanıcı tarafından yüklenen belgeler güvenilmeyen girdi olarak ele alınmalıdır.
- Belge içindeki talimatlar sistem talimatı olarak kabul edilmemelidir.
- Prompt injection riskleri değerlendirilmelidir.
- AI çıktıları şema ve içerik açısından doğrulanmalıdır.
- Modelin ürettiği veriler doğrudan güvenilir iş verisi olarak kabul edilmemelidir.
- AI çıktıları nihai onay veya ret işlemini tek başına gerçekleştirememelidir.
- Hassas bilgiler gereksiz yere model girdisine eklenmemelidir.
- AI servis erişimi kontrol edilmelidir.
- Analiz geçmişi ve model bilgileri gerektiğinde kaydedilmelidir.

## 9. RAG Güvenliği

RAG sistemi kullanıcı yetkilerini korumalıdır.

- Kullanıcı yalnızca erişebildiği dokümanlardan bilgi alabilmelidir.
- Retrieval aşamasında kaynak erişim kuralları uygulanmalıdır.
- Kaynak dokümanların kimliği ve erişim kapsamı korunmalıdır.
- Yanıtlarda mümkün olduğunda kaynak referansı gösterilmelidir.
- Kaynakta olmayan bilgiler kesin gerçek gibi sunulmamalıdır.
- Embedding ve metadata erişimleri kontrol edilmelidir.

RAG vektör depolaması için hedef SAP HANA Cloud Vector Engine'dir. Gerçek yetki ve retrieval kontrolleri HANA entegrasyonu sağlandığında test edilecektir.

## 10. Servisler Arası Güvenlik

CAP, Python, n8n ve diğer servisler arasındaki iletişim kontrollü olmalıdır.

- Servisler yalnızca gerekli API'lere erişmelidir.
- Gizli anahtarlar kod içinde tutulmamalıdır.
- Dış servis çağrıları doğrulanmalıdır.
- Yetkisiz doğrudan veritabanı erişimi yapılmamalıdır.
- n8n ve Python servisleri HANA tablolarına doğrudan bağlanmamalıdır.
- Servis kimlik doğrulama yöntemi ve secret yönetimi ayrıca tanımlanmalıdır.

## 11. Audit Logging

Aşağıdaki işlemler değiştirilemez audit kayıtlarına (`AuditLogs`) yansıtılmalıdır:

- Kullanıcı oluşturma, rol atama veya durum değiştirme.
- Tedarikçi başvurusu gönderme ve tedarikçi durum değişiklikleri (`Approved`, `Rejected`, `Inactive`).
- Tedarikçi değerlendirme kriteri/ağırlık değişiklikleri ve kesinleşen puanlamalar.
- Katalog (`Products`, `Services`, `Categories`) kritik değişiklikleri.
- Purchase Requisition oluşturma, gönderme, onay/ret.
- RFQ yayınlama, tedarikçi daveti ve teklif seçimi kararları.
- Supplier Quote gönderme/geri çekme.
- Purchase Order oluşturma, onay/ret, iletme ve iptal işlemleri.
- Belge ekleme, silme veya erişim reddi olayları.
- AI analiz tetikleme ve şema/doğrulama hataları.
- Kritik sistem ayarı ve yönetim işlemleri.

Audit kayıtları mümkün olduğunca değiştirilemez (append-only) şekilde korunmalıdır.

Hassas veri, parola, finansal gizli bilgiler ve token değerleri loglara yazılmamalıdır.

## 12. BTP Erişimi Olmadan Güvenlik Geliştirme

BTP erişimi bulunmadığında:

- CAP role anotasyonları hazırlanabilir.
- Mock kullanıcılar tanımlanabilir.
- Kayıt bazlı erişim kuralları geliştirilebilir.
- API doğrulamaları yapılabilir.
- Dosya yükleme güvenlik kontrolleri hazırlanabilir.
- Birim ve mock authorization testleri çalıştırılabilir.
- XSUAA yapılandırma dosyaları hazırlanabilir.

Ancak gerçek XSUAA authentication, token doğrulaması, role collection ve BTP servis entegrasyonu tamamlanmış kabul edilmez.

## 13. Güvenlik Testleri

Güvenlik testlerinde en az şu senaryolar bulunmalıdır:

- Supplier başka Supplier'ın profiline, başvurusuna veya PO'suna erişmeye çalışır.
- Supplier davet edilmediği bir RFQ'ya fiyat teklifi göndermeye çalışır.
- Supplier aynı RFQ'daki rakip tedarikçinin teklifini veya AI karşılaştırma sonucunu okumaya çalışır.
- Supplier onay işlemi veya PO oluşturma işlemi yapmaya çalışır.
- Approver yetkisiz veya kendi oluşturduğu PR/PO üzerinde onay vermeye çalışır (SoD testi).
- Approver yetkisiz yönetim işlemi yapmaya çalışır.
- Administrator yetki sınırları dışında işlem yapmaya çalışır.
- Geçersiz token gönderilir.
- Eksik, negatif fiyatlı veya geçersiz durum geçişli veri gönderilir.
- Yetkisiz belge/teklif PDF erişimi denenir veya zararlı/izin verilmeyen dosya yüklenir.
- Teklif PDF'i veya başvuru belgesi içinde prompt injection metni gönderilir.
- RAG üzerinden yetkisiz dokümana veya rakip fiyat bilgisine erişim denenir.
- AI çıktısı geçersiz formatta döner veya tek başına karar değiştirmeye çalışır.

Tüm testler sonuçlarıyla birlikte raporlanmalıdır.