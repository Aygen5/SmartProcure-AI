# SmartProcure AI – Testing Strategy

## 1. Test Yaklaşımı

SmartProcure AI projesinde testler geliştirme sürecinin her aşamasında uygulanmalıdır.

Amaç yalnızca kodun çalıştığını görmek değil; iş kurallarının, yetkilendirme mekanizmalarının, veri bütünlüğünün ve servisler arası iletişimin doğru çalıştığını doğrulamaktır.

Testler aşağıdaki seviyelerde yürütülür:

- Unit Tests.
- Integration Tests.
- Authorization Tests.
- API Tests.
- Database Tests.
- AI Tests.
- Workflow Tests.
- End-to-End Tests.
- Security Tests.

Testlerin hangi ortamda gerçekleştirildiği açıkça belirtilmelidir.

## 2. Test Durumları

Her test sonucu aşağıdaki statülerden biriyle raporlanmalıdır:

### PASS

Test gerçekten çalıştırılmış ve beklenen sonucu vermiştir.

### FAIL

Test çalıştırılmış ancak beklenen sonucu vermemiştir.

### BLOCKED

Testin çalışması için gerekli HANA, BTP veya dış servis erişimi bulunmamaktadır.

### NOT RUN

Test henüz çalıştırılmamıştır.

Bir test dosyasının oluşturulması, testin başarılı olduğu anlamına gelmez.

Mock ortamında geçen test, gerçek HANA veya XSUAA entegrasyonunun doğrulandığını göstermez.

## 3. Unit Tests

Amaç: Tekil fonksiyon ve iş kurallarının doğruluğunu test etmek.

CAP tarafında:

- Tedarikçi, PR, RFQ, SupplierQuote ve PO durum geçişleri.
- Zorunlu alan, pozitif miktar/fiyat ve bütçe tutarlılık kontrolleri.
- Tedarikçi değerlendirme kriter ağırlığı (%100 toplamı) ve puan hesaplama kuralları.
- Supplier sahiplik ve davetli RFQ kuralları.
- Approver yetki ve görev ayrılığı (kendi PR/PO'sunu onaylayamama) kuralları.
- AI çıktı doğrulaması.
- Bildirim oluşturma ve idempotency kuralları.

Python tarafında:

- PDF metin çıkarımı ve OCR fonksiyonları.
- Başvuru belgesi ve fiyat teklifi kalem/fiyat/para birimi/teslimat çıkarımı.
- Veri normalizasyonu ve JSON şema doğrulaması.
- Eksik bilgi ve belge içi tutarsızlık kontrolleri.
- Çoklu teklif karşılaştırma ve fiyat anomali hesaplama fonksiyonları.
- Prompt ve çıktı işleme fonksiyonları.

Testler mümkün olduğunca dış servis ve veritabanından bağımsız olmalıdır.

## 4. CDS and CAP Tests

BTP/HANA erişimi olmadan yapılabilecek kontroller:

- CDS model sözdizimi.
- Servis tanımları.
- OData metadata üretimi.
- CAP proje build kontrolleri.
- Servis anotasyonları.
- Kod ve yapılandırma kontrolleri.
- DB'den bağımsız iş kuralı testleri.

HANA hedefli build işlemi, HANA üzerinde başarılı deployment anlamına gelmez.

Gerçek HANA dağıtımı ve veri işlemleri ayrı entegrasyon testleridir.

## 5. Authorization Tests

Üç kullanıcı rolü test edilmelidir.

### Supplier Tests

- Kendi profilini, iletişim kişilerini ve başvurusunu görüntüleyebilir/güncelleyebilir.
- Davet edildiği RFQ'yu görüntüleyip kendi fiyat teklifini gönderebilir.
- Kendisine `Issued` edilmiş PO'ları görüntüleyebilir.
- Başka Supplier'ın profiline, başvurusuna, rakip teklifine veya PO'suna erişemez.
- Davet edilmediği RFQ'ya teklif veremez.
- Approver veya Administrator işlemi yapamaz.

### Approver Tests

- Yetkili olduğu tedarikçi başvurularını, PR, RFQ ve PO kayıtlarını görüntüleyebilir.
- Yetkisiz iş nesnelerine erişemez.
- Kendi oluşturduğu PR veya PO üzerinde onay işlemi yapamaz (görev ayrılığı).
- Yorum ekleyebilir, ek bilgi talep edebilir, onaylayabilir veya reddedebilir.
- Tedarikçi değerlendirme puanlaması yapabilir ve operasyonel raporları görebilir.
- Administrator yönetim işlemlerini gerçekleştiremez.

### Administrator Tests

- Kullanıcı, rol ve Approver atama işlemlerini yapabilir.
- Katalog (`Categories`, `Products`, `Services`) ve değerlendirme kriter ağırlıklarını yönetebilir.
- Sistem istatistiklerini, yönetici dashboard raporlarını ve `AuditLogs` kayıtlarını görüntüleyebilir.
- Yetki sınırları dışındaki işlemleri gerçekleştiremez.

Yerel testlerde CAP mocked authentication kullanılabilir.

Gerçek XSUAA doğrulaması BTP erişimi sağlandığında ayrıca test edilmelidir.

## 6. HANA Database Tests

Ön koşul: Gerçek SAP HANA Cloud erişimi.

Testler:

- HANA bağlantısı.
- HDI Container.
- CDS deployment.
- Entity oluşturma.
- Veri ekleme.
- Veri güncelleme.
- Veri silme.
- İlişkiler.
- Transaction davranışı.
- Veri bütünlüğü.
- Constraint kontrolleri.
- Sorgu performansı.
- Eşzamanlı işlem senaryoları.

HANA erişimi yoksa bu testler BLOCKED olarak raporlanmalıdır.

SQLite veya başka bir veritabanı üzerinde çalıştırılarak HANA testi yapılmış gibi gösterilmemelidir.

## 7. API Tests

Testler:

- Doğru girdi.
- Eksik girdi.
- Geçersiz girdi.
- Yetkisiz istek.
- Bulunamayan kaynak.
- Geçersiz durum geçişi.
- Dış servis hatası.
- Timeout.
- Tekrarlanan istek.
- Mükerrer işlem engelleme.

API testleri mock ve gerçek entegrasyon ortamı olarak ayrı raporlanmalıdır.

## 8. Document Processing Tests

Test edilecek senaryolar:

- Geçerli PDF.
- Bozuk PDF.
- Boş PDF.
- Metin içeren PDF.
- OCR gerektiren PDF.
- Desteklenmeyen dosya türü.
- Boyut sınırını aşan dosya.
- Eksik bilgi içeren belge.
- Tutarsız bilgi içeren belge.
- Birden fazla belge arasındaki çelişki.

Dosya yükleme ve erişim kontrolleri de test edilmelidir.

## 9. AI Tests

AI testlerinde aşağıdaki kriterler değerlendirilmelidir:

- Çıktı formatı ve JSON şema uyumu.
- Başvuru belgesi ve teklif PDF'lerinden ürün, miktar, birim fiyat, toplam fiyat, para birimi ve teslimat çıkarım doğruluğu.
- Eksik bilgi tespit başarısı.
- Tutarsızlık tespiti.
- Çoklu teklif karşılaştırma doğruluğu ve fiyat anomali işaretleme başarısı.
- Yanlış pozitif ve yanlış negatif sonuçlar.
- Tekrarlanabilirlik, model hata yönetimi, timeout ve kesinti davranışı.

AI analizinin başarısı yalnızca modelin yanıt üretmesiyle değerlendirilmemelidir.

Test veri seti hazırlanmalı ve mümkün olduğunda precision, recall ve diğer uygun ölçütler kullanılmalıdır.

AI sonuçları nihai tedarikçi seçimi veya onay kararı olarak test edilmemelidir.

## 10. n8n Tests

Testler:

- Webhook çağrısı.
- Geçerli ve geçersiz payload.
- CAP API erişimi.
- Bildirim akışı.
- Çeviri akışı.
- Retry.
- Timeout.
- Mükerrer çağrı.
- Hata loglama.
- Yetkisiz webhook erişimi.

n8n'in HANA'ya doğrudan bağlanmadığı doğrulanmalıdır.

## 11. LangGraph Tests

Testler:

- State başlangıcı.
- Node çalışması.
- Edge geçişleri.
- Conditional routing.
- Hata yönetimi.
- Retry.
- Analiz akışının tamamlanması.
- İnsan incelemesine yönlendirme.
- Geçersiz AI çıktısı.
- Kesintiye uğrayan workflow.

LangGraph iş akışının CAP iş kurallarını ihlal etmediği doğrulanmalıdır.

## 12. RAG Tests

HANA Vector Engine erişimi sağlandığında gerçek entegrasyon testleri yapılır.

Testler:

- Doküman parçalama.
- Embedding üretimi.
- Vektör saklama.
- Benzerlik araması.
- Retrieval doğruluğu.
- Kaynak referansları.
- Yetki bazlı retrieval.
- İlgisiz sorular.
- Kaynakta olmayan sorular.
- Yanlış veya desteklenmeyen yanıtlar.

HANA erişimi bulunmadığında RAG veri saklama ve retrieval entegrasyonu tamamlandı olarak raporlanmaz.

## 13. Security Tests

Testler:

- Yetkisiz erişim.
- Rol ihlali.
- Kayıt sahipliği ihlali.
- Geçersiz token.
- Hassas veri sızıntısı.
- Dosya erişim ihlali.
- Zararlı dosya.
- Prompt injection.
- RAG yetki ihlali.
- API girdi manipülasyonu.

## 14. End-to-End Tests

Gerçek ortam hazır olduğunda aşağıdaki ana senaryolar uçtan uca test edilmelidir:

### Senaryo A – Tedarikçi Katılım ve Puanlama
1. Supplier sisteme giriş yapar, profil, iletişim kişisi ve başvuru oluşturup belgelerini yükler.
2. CAP kaydı yönetir; Python/LangGraph başvuru belgelerini analiz eder.
3. Approver başvuruyu ve AI analizini inceler, gerekirse ek bilgi ister, ardından onaylar (`Approved`).
4. Audit ve n8n bildirim akışları çalışır.

### Senaryo B – Uçtan Uca Satın Alma (PR → RFQ → Quote → PO → Değerlendirme)
1. Yetkili kullanıcı `PurchaseRequisition` oluşturur ve gönderir; farklı bir Approver PR'yi onaylar.
2. Onaylı PR'den `RFQ` açılır ve `Approved` tedarikçiler davet edilir; n8n davet bildirimlerini gönderir.
3. Davetli tedarikçiler fiyat tekliflerini (`SupplierQuote`) ve teklif PDF'lerini yükler (birbirlerinin teklifini göremedikleri doğrulanır).
4. Python/FastAPI + LangGraph teklif PDF'lerini çıkarır, çoklu teklifleri karşılaştırır ve fiyat anomalilerini işaretler.
5. Approver karşılaştırma ve AI sonuçlarını inceler, kazanan teklifi seçip onaylar.
6. Seçilen tekliften `PurchaseOrder` oluşturulur, PO onayı tamamlanır ve tedarikçiye iletilir (`Issued`).
7. Teslimat sonrası PO ilişkili tedarikçi değerlendirmesi (`SupplierEvaluations`) yapılır ve `ReportingService` harcama/performans metriklerini günceller.

## 15. Regression Tests

Yeni özellik eklendiğinde daha önce çalışan kritik süreçler yeniden test edilmelidir.

Özellikle:

- Supplier profil, başvuru ve puanlama.
- Katalog ve Purchase Requisition akışı.
- RFQ, Supplier Quote (izolasyon dâhil) ve Purchase Order zinciri.
- Merkezi Approval Workflow ve görev ayrılığı.
- Belge erişimi, AI teklif çıkarımı ve anomali analizi.
- Bildirim akışları ve raporlama/audit tutarlılığı.

## 16. Test Raporlama

Her test raporunda şu bilgiler bulunmalıdır:

- Test adı.
- Test amacı.
- Test ortamı.
- Ön koşullar.
- Girdi.
- Beklenen sonuç.
- Gerçek sonuç.
- Test durumu.
- Hata ayrıntıları.
- İlgili dosya veya servis.

HANA/BTP erişimi gerektiren testler BLOCKED olarak işaretlenmeli ve sebebi yazılmalıdır.

## 17. Tamamlanma Kriterleri

Bir modül tamamlandı olarak işaretlenmeden önce:

- Kod incelemesi yapılmalı.
- İlgili birim testleri çalıştırılmalı.
- Hata senaryoları değerlendirilmelidir.
- Yetkilendirme kontrolleri yapılmalıdır.
- Dokümantasyon güncellenmelidir.
- Gerekli entegrasyon testleri çalıştırılmalıdır.

HANA/BTP bağımlılığı olan modüller, gerçek ortamda doğrulanmadan VERIFIED olarak işaretlenmemelidir.