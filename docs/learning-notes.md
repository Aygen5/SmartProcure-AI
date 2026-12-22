# SmartProcure AI – Learning Notes

## 1. Amaç

Bu doküman, SmartProcure AI geliştirilirken öğrenilmesi gereken teknik konuların takip edilmesi amacıyla hazırlanmıştır.

Öğrenme süreci yalnızca teorik bilgi edinmekten ibaret değildir. Her konu mümkün olduğunca projedeki ilgili modüle uygulanmalıdır.

Öğrenme yaklaşımı:

1. Konuyu öğren.
2. Neden kullanıldığını anla.
3. Projedeki yerini belirle.
4. Küçük bir örnek uygula.
5. Projeye kontrollü biçimde ekle.
6. Test et.
7. Öğrenme notlarını güncelle.

## 2. SAP CAP and Node.js

Öğrenilecek konular:

- Node.js temelleri.
- npm ve package.json.
- SAP CAP mimarisi.
- CAP proje yapısı.
- CDS modelleme.
- CAP service tanımları.
- Service handlers.
- CQL.
- OData V4.
- CRUD operasyonları.
- Validation.
- Error handling.
- CAP authorization.
- CAP test yaklaşımı.
- HANA entegrasyonu.

Uygulama hedefleri:

- Gerçek CAP projesi oluşturmak.
- CDS entity'leri tanımlamak.
- OData servisleri geliştirmek.
- İş kurallarını servis katmanında uygulamak.
- HANA hedefli backend hazırlamak.

## 3. CDS and Data Modeling

Öğrenilecek konular:

- Entity.
- Type.
- Association.
- Composition.
- Key.
- Constraint.
- Annotation.
- Service projection.
- Reuse edilmiş type tanımları.
- Veri modelleme ilkeleri.

Uygulama hedefleri:

- Supplier, SupplierApplication ve SupplierEvaluation modelleri.
- Categories, Products ve Services katalog modelleri.
- PurchaseRequisition, RFQ, SupplierQuote ve PurchaseOrder modelleri.
- Document, Approval, ApprovalHistory, Comment ve AuditLog modelleri.
- AIAnalyses ve Notification modelleri.

## 4. SAP HANA Cloud

Öğrenilecek konular:

- SAP HANA Cloud mimarisi.
- HANA veri türleri.
- SQL temelleri.
- CDS ve HANA ilişkisi.
- HDI Container.
- HANA deployment.
- CAP-HANA bağlantısı.
- Transaction.
- Veri bütünlüğü.
- Index ve sorgu performansı.
- HANA Vector Engine.

Öğrenme sırası:

1. HANA mimarisini öğren.
2. CAP ile HANA ilişkisini anla.
3. HANA hedefli CDS modelini hazırla.
4. HDI Container mantığını öğren.
5. Gerçek HANA bağlantısını kur.
6. Veri işlemlerini test et.
7. HANA Vector Engine özelliklerini öğren.
8. RAG entegrasyonunu uygula.

BTP Trial erişimi bulunmadığı dönemde teorik öğrenme ve erişim gerektirmeyen hazırlık yapılır. Gerçek bağlantı ve veri testleri HANA erişimi sağlandığında gerçekleştirilir.

## 5. SAP BTP and Authentication

Öğrenilecek konular:

- SAP BTP genel mimarisi.
- Global Account.
- Subaccount.
- Cloud Foundry.
- Service Instance.
- Service Binding.
- XSUAA.
- Role Template.
- Role Collection.
- JWT.
- MTA.
- Deployment.

Uygulama hedefleri:

- CAP authentication yapısını hazırlamak.
- Yerel mock kullanıcıları tanımlamak.
- XSUAA security descriptor hazırlamak.
- BTP erişimi sağlandığında gerçek kimlik doğrulamayı uygulamak.

## 6. SAP Fiori and SAPUI5

Öğrenilecek konular:

- SAP Fiori tasarım ilkeleri.
- SAPUI5 proje yapısı.
- XML View.
- Controller.
- Models.
- Data Binding.
- OData V4 Model.
- Routing.
- Form ve Table bileşenleri.
- Fragment.
- Validation.
- Responsive tasarım.

Uygulama hedefleri:

- Supplier portalı (profil, başvuru, RFQ teklif verme, PO takibi).
- Approver ve Procurement operasyon ekranları (PR, RFQ, teklif karşılaştırma, PO, onay kutusu).
- Administrator paneli (katalog, kriter, kullanıcı, audit yönetimi).
- AI analiz, fiyat farkı ve anomali inceleme ekranları.
- Yönetici dashboard ve harcama/performans raporlama ekranları.

## 7. Python and FastAPI

Öğrenilecek konular:

- Python temelleri.
- Type hints.
- Pydantic.
- FastAPI.
- REST API.
- Request/Response.
- Validation.
- Async işlemler.
- Exception handling.
- Environment configuration.
- API testing.

Uygulama hedefleri:

- AI servis yapısı.
- PDF işleme endpoint'leri.
- Analiz endpoint'leri.
- CAP entegrasyonu için API sözleşmeleri.

## 8. PDF Processing and OCR

Öğrenilecek konular:

- PDF yapısı.
- Text extraction.
- OCR.
- Belge sınıflandırma.
- Veri çıkarımı.
- Alan doğrulama.
- Belge kalitesi.
- Çok dilli belge işleme.

Uygulama hedefleri:

- Tedarikçi PDF belgelerinden ve fiyat teklifi PDF'lerinden yapılandırılmış kalem/fiyat/teslimat bilgisi çıkarma.
- Eksik alan tespiti.
- Tutarsızlık ve fiyat anomalisi tespiti.
- Çoklu teklif karşılaştırma verisi üretme.

## 9. LLM and Ollama

Öğrenilecek konular:

- LLM temelleri.
- Token.
- Context window.
- Prompt engineering.
- Structured output.
- Model seçimi.
- Temperature ve diğer parametreler.
- Local inference.
- Model performans değerlendirmesi.
- Prompt injection riskleri.

Uygulama hedefleri:

- Yerel model çalıştırma.
- PDF analizinde model kullanımı.
- Yapılandırılmış AI çıktıları.
- Sonuç doğrulama.

## 10. LangGraph

Öğrenilecek konular:

- Graph kavramı.
- State.
- Node.
- Edge.
- Conditional routing.
- Checkpoint.
- Workflow persistence.
- Human-in-the-loop.
- Error handling.
- Multi-step AI workflows.

Uygulama hedefleri:

- Çok aşamalı PDF ve teklif analiz akışı.
- Çoklu teklif karşılaştırma ve anomali tespit akışı.
- Eksik bilgi ve tutarsızlık kontrolü.
- Sonuç doğrulama.
- İnsan incelemesine yönlendirme.

## 11. n8n

Öğrenilecek konular:

- Workflow.
- Trigger.
- Webhook.
- HTTP Request.
- Data transformation.
- Conditional logic.
- Retry.
- Error workflow.
- Credentials.
- Scheduling.

Uygulama hedefleri:

- Başvuru bildirimleri.
- Hatırlatma.
- Çeviri.
- Durum değişikliği otomasyonu.
- CAP API entegrasyonu.

n8n doğrudan HANA'ya bağlanmamalıdır.

## 12. RAG and Vector Search

Öğrenilecek konular:

- RAG mimarisi.
- Document ingestion.
- Chunking.
- Embedding.
- Vector search.
- Similarity.
- Retrieval.
- Context construction.
- Grounded generation.
- Source citation.
- Permission-aware retrieval.
- Retrieval evaluation.

Hedef teknoloji: SAP HANA Cloud Vector Engine.

Uygulama hedefleri:

- Kurumsal dokümanları hazırlama.
- Embedding üretme.
- HANA üzerinde vektör saklama.
- Benzerlik araması.
- Kaynak temelli yanıt üretme.
- Kullanıcı yetkilerine göre retrieval.

Gerçek HANA Vector Engine entegrasyonu HANA erişimi sağlandıktan sonra uygulanacaktır.

## 13. Testing and Software Quality

Öğrenilecek konular:

- Unit testing.
- Integration testing.
- API testing.
- Authorization testing.
- Test data.
- Mocking.
- Error handling.
- Regression testing.
- Test coverage.
- Security testing.

Uygulama hedefleri:

- CAP testleri.
- Python testleri.
- AI çıktı testleri.
- Workflow testleri.
- HANA entegrasyon testleri.
- E2E testleri.

## 14. Git and Development Workflow

Öğrenilecek konular:

- Git temelleri.
- Branch.
- Commit.
- Merge.
- Pull request.
- .gitignore.
- Environment files.
- Code review.
- GitHub repository yönetimi.

Uygulama hedefleri:

- Küçük ve anlamlı commit'ler.
- Düzenli proje geçmişi.
- Hassas dosyaların korunması.
- Kod değişikliklerinin takip edilmesi.

## 15. Öğrenme Notu Formatı

Her önemli konu için aşağıdaki format kullanılabilir:

### Konu

### Ne öğrendim?

### Neden gerekli?

### SmartProcure AI içerisinde nerede kullanılıyor?

### Küçük örnek

### Uygulamada karşılaşılan sorunlar

### Test sonucu

### Sonraki öğrenme adımı

## 16. Öğrenme İlkesi

Bir teknoloji yalnızca projede kullanıldığı için öğrenilmiş kabul edilmemelidir.

Kodun ne yaptığı, neden kullanıldığı, hangi alternatiflerin bulunduğu ve mimarideki sorumluluğu anlaşılmalıdır.

Öğrenme ve geliştirme birlikte ilerlemelidir.

---

## 17. Faz 1 Öğrenme Kayıtları (Geliştirme Ortamı ve Proje İskeleti)

### Konu: SAP CAP Başlangıç Yapısı (`package.json`, `.cdsrc.json`, `cds add hana`)
- **Ne öğrendim?** `package.json` Node.js/CAP projesinin kimlik kartı ve bağımlılık listesidir; `.cdsrc.json` ise CAP çalışma zamanı ayarlarını (`db.kind = "hana"`) tutar. Klasör adında boşluk bulunduğunda (`SmartProcure AI`) `cds init .` isim doğrulamasından geçmez; bu nedenle `package.json` içinde `"name": "smartprocure-ai"` tanımlanıp `cds add hana` ile `@cap-js/hana` bağlanmıştır.
- **Neden gerekli?** SQLite gibi geçici veritabanı eklemeden doğrudan SAP HANA Cloud hedefli gerçek CAP proje iskeletini kurmak için.
- **Test sonucu:** `npm ls --depth=0` → `PASS` (`@sap/cds@10.2.3`, `@cap-js/hana@3.2.0`, `@sap/cds-dk@10.2.1`); SQLite bağımlılığı `package.json` içinde yoktur.

### Konu: Python Sanal Ortamı (`venv`) ve FastAPI İskeleti
- **Ne öğrendim?** `python -m venv ai-service/.venv` komutu, AI servisinin Python kütüphanelerini bilgisayarın genel Python kurulumundan izole eden ayrı bir klasör oluşturur. FastAPI ise Python'da hızlı, tip güvenli (`Pydantic`) REST API geliştirmek için kullanılır.
- **Neden gerekli?** İleride eklenecek PDF/OCR, LangGraph ve Ollama bağımlılıklarının başka projelerle sürüm çakışması yaşamasını önlemek ve CAP ile konuşacak ayrı AI servis sınırını kurmak için.
- **Test sonucu:** `pytest` ile `ai-service/tests/test_health.py` (`GET /health`) → `PASS` (HTTP 200).
- **Sonraki öğrenme adımı:** Faz 2'de SAP CDS ile entity, aspect, enum ve ilişkilerin modellenmesi.

---

## 18. Faz 2 Öğrenme Kayıtları (CDS Veri Modelleme ve HANA Hedefli Build)

### Konu: SAP CDS (`common.cds`, `aspect`, `enum`, `Association`, `Composition`, `extend entity`)
- **Ne öğrendim?** CDS (Core Data Services), veritabanı tablolarını tek tek ham SQL `CREATE TABLE` yazarak değil, insan tarafından okunabilir ve ilişkileri (`Association`, `Composition`) açık bir bildirim diliyle tanımlamamızı sağlar. `aspect` ortak alanları (`cuid`, `managed`, `CatalogItemBase`) tekrar yazmadan paylaşmaya, `enum` ise durum alanlarına (`Pending`, `Approved`, `Draft` vb.) yalnızca geçerli değerlerin atanmasına yarar. `extend entity` ise dosyalar arası döngüsel bağımlılık (`circular import`) kurmadan mevcut bir entity'ye yeni ilişki eklemeyi sağlar (`SupplierEvaluations` → `PurchaseOrders`).
- **Neden gerekli?** 5 modüldeki 27 iş nesnesini (kimlik, katalog, tedarikçi/puanlama, PR→RFQ→Quote→PO zinciri, belge/onay/AI/audit) tek merkezî doğruluk kaynağı olarak tanımlamak için.
- **Test sonucu:** `npx cds compile db/ --to json` → `PASS` (CSN derlemesi hatasız).

### Konu: `cds build --production` ve HANA Hedefli Artifact Üretimi (`gen/db`)
- **Ne öğrendim?** `cds build --production`, `.cdsrc.json` içinde `"db": { "kind": "hana" }` gördüğü için tüm `.cds` modellerini SAP HANA Cloud'un anlayacağı `.hdbtable`, `.hdbindex`, `.hdbview`, `.hdiconfig` ve `.hdinamespace` dosyalarına dönüştürür.
- **Neden gerekli?** Yerel derleme ve statik doğrulama ile modellerin HANA Cloud'a uyumlu olduğunu görmek için; ancak bu işlem yerel bir veritabanı çalıştırmaz ve gerçek HANA'ya dağıtım (`deploy`) yerine geçmez.
- **Test sonucu:** `npx cds build --production` → `PASS` (`gen/db` altında 64 dosya üretildi); gerçek HANA deploy ve CRUD testleri → `BLOCKED` (BTP/HANA erişimi bekliyor).
- **Sonraki öğrenme adımı:** Faz 3'te SAP CAP servis katmanı, mock authentication, `xs-security.json`, yetkilendirme ve audit log altyapısının kurulması.

---

## 19. Faz 3 Öğrenme Kayıtları (Yetkilendirme, Mock Auth → XSUAA Uyumu ve Audit Altyapısı)

### Konu: `srv/` Katmanı, `@requires` / `@restrict` ve Mock Auth ile XSUAA'nın Aynı Kuralları Paylaşması
- **Ne öğrendim?** `srv/` klasörü backend iş mantığını ve OData V4 servislerini tutar (`*.cds` servis sözleşmesini ve `@requires`/`@restrict` anotasyonlarını, `*.js` ise handler kodunu içerir). CAP, kimlik doğrulama sağlayıcısı ister yerel `[development]` mock kullanıcıları olsun ister üretimde gerçek SAP BTP XSUAA JWT token'ı olsun, hepsini aynı `req.user` nesnesine çevirir. Bu sayede `srv/lib/auth-helpers.js` ve CDS anotasyonları XSUAA'ya geçerken hiç değişmeden yeniden kullanılır.
- **Neden gerekli?** Mock Auth bir ürün özelliği değil, BTP erişimi yokken geliştirme ve test yapmamızı sağlayan geçici test aracıdır; iki ayrı yetkilendirme sistemi yazarsak spagetti kod ve güvenlik açığı oluşur.
- **Test sonucu:** `npm test` (`tests/unit/auth-and-audit.test.js`) → `8/8 PASS` (Sahiplik, Atama, SoD, Audit maskeleme ve `xs-security.json` doğrulaması); gerçek XSUAA token testi → `BLOCKED`.

### Konu: `xs-security.json`, `AuditLogger`, `CorrelationID` ve Görev Ayrılığı (SoD)
- **Ne öğrendim?** `cds add xsuaa`, servis CDS anotasyonlarındaki rolleri okuyup BTP XSUAA için `scopes` ve `role-templates` şablonunu (`xs-security.json`) üretir. `AuditLogger` hassas alanları (`password`, `token`, `secret`) `[REDACTED]` ile maskeleyerek `AuditLogs` kaydı hazırlar ve `CorrelationID` ile aynı isteğe ait tüm logları birbirine bağlar. Görev ayrılığı (SoD) ise bir kullanıcının kendi oluşturduğu talebi/siparişi onaylamasını engeller.
- **Sonraki öğrenme adımı:** Faz 4'te `ProductCatalogService` ve `SupplierService` (profil, başvuru ve ağırlıklı puanlama) geliştirilmesi.

---

## 20. Faz 4 Öğrenme Kayıtları (Katalog Ana Verileri ve Supplier Management)

### Konu: Katalog Ana Verileri (`Categories`, `Products`, `Services`) ve Döngü Engelleme
- **Ne öğrendim?** Kurumsal yazılımlarda "ana veri" (*master data*), süreçlerden bağımsız olarak önceden tanımlanan ve tüm işlemlerde ortak referans alınan temel tanımlardır. Katalog ana verileri sayesinde bir satın alma talebinde (PR) her çalışan aynı kalemi kafasına göre yazmak yerine standart SKU/Hizmet Kodu ve referans fiyat üzerinden talep açar. Ayrıca kategori ağacında `A -> B -> C -> A` şeklinde sonsuz döngü oluşmaması için üst kategori kontrolü yapılır.
- **Neden gerekli?** Harcama raporlarının kategori bazında doğru toplanabilmesi, tedarikçilerin uzmanlık alanlarına göre doğru RFQ'lara davet edilebilmesi ve negatif fiyatların engellenmesi için.
- **Test sonucu:** `tests/unit/catalog.test.js` → `3/3 PASS` (döngü tespiti, negatif fiyat reddi, boş kod reddi), `ProductCatalogService` EDMX derlemesi → `PASS`.

### Konu: `SupplierService`, Ağırlıklı Tedarikçi Puanlama ve İzolasyon
- **Ne öğrendim?** İş kurallarını (kriter ağırlıklarının toplamının %100 olması, `0..maxScore` aralığı, ortalama genel puan, başvuru durum geçişleri) küçük saf JS yardımcı fonksiyonlarına (`srv/lib/supplier-scoring.js`) koymak hem kodu sade tutar hem de HANA bağlantısı olmadan birim test yapılmasını sağlar. `Supplier` kullanıcılarının `status` veya `overallScore` alanlarını doğrudan değiştirmesi servis handler'ında engellenir; yalnızca `submitApplication` aksiyonuyla kontrollü başvuru gönderilebilir.
- **Test sonucu:** `tests/unit/supplier.test.js` → `5/5 PASS`, toplam `16/16 PASS`; `SupplierService` EDMX derlemesi → `PASS`; gerçek HANA kalıcı veri testleri → `BLOCKED`.
- **Sonraki öğrenme adımı:** Faz 5'te `PurchaseRequisitionService` ve `RFQService` geliştirilmesi.

---

## 21. Faz 5 Öğrenme Kayıtları (Purchase Requisition ve RFQ Süreçleri)

### Konu: `PR` ve `RFQ` Kavramları ile Bağımsız İş Nesnesi Tasarımı
- **Ne öğrendim?** `Purchase Requisition (PR)` şirket içi satın alma ihtiyacını ("10 adet laptop lazım, bütçe tahmini şu, teslimat tarihi bu") ifade eder; `Request for Quotation (RFQ)` ise onaylanmış bir PR için onaylı tedarikçilere gönderilen resmi fiyat teklifi toplama davetidir. İkisinin ayrı iş nesneleri ve bağımsız durum makinelerine sahip olması sayesinde bir PR onaylanmadan RFQ açılamaz ve `Pending`/`Rejected`/`Inactive` durumundaki bir tedarikçi teklife davet edilemez.
- **Neden gerekli?** Kurum içi talep/bütçe gizliliğini `Supplier` rolünden tamamen izole etmek ve aynı RFQ'ya davet edilen tedarikçilerin birbirlerinin davetini ya da rakip teklifini görmesini yapısal olarak engellemek için.
- **Test sonucu:** `tests/unit/procurement-pr-rfq.test.js` → `6/6 PASS` (toplam `22/22 PASS`); `PurchaseRequisitionService` ve `RFQService` EDMX derlemesi + `cds build --production` → `PASS`; gerçek HANA kalıcı veri testleri → `BLOCKED`.
- **Sonraki öğrenme adımı:** Faz 6'da `SupplierQuoteService` ve `PurchaseOrderService` geliştirilerek `PR → RFQ → Quote → PO` zincirinin tamamlanması.

---

## 22. Faz 6 Öğrenme Kayıtları (`SupplierQuote`, Teklif Karşılaştırma ve `PurchaseOrder`)

### Konu: `SupplierQuoteService` İzolasyonu ve `RFQService` Teklif Karşılaştırması
- **Ne öğrendim?** `SupplierQuoteService` yalnızca tedarikçilerin kendi tekliflerini yönettiği servistir (`supplier.user.externalSubjectId = $user`). Son teslim tarihi (`submissionDeadline`) geçmiş veya davetli olmayan RFQ'lara teklif verilmesi, aynı tedarikçinin mükerrer aktif teklif göndermesi engellenir. `RFQService` içindeki `compareQuotes` ise kurum içi `Approver` için tüm teklifleri tutar, teslimat süresi, tedarikçi skoru ve PR tahmini bütçe sapması (`budgetVariance`) bazında sıralar.
- **Neden gerekli?** Tedarikçilerin rakip teklifleri görmesini yapısal olarak önlemek ve satın alma karar vericisine nesnel kıyaslama verisi sunmak için.

### Konu: `PurchaseOrderService` ve `PR → RFQ → Quote → PO` Zincirinin Kapanışı
- **Ne öğrendim?** `PurchaseOrder (PO)` yalnızca `Selected` statüsündeki onaylı tekliften ve `Approved` durumundaki tedarikçiden üretilir; `Draft → PendingApproval → Approved → Issued → PartiallyDelivered / Delivered → Completed` adımlarını izler. Tedarikçi yalnızca kendisine `Issued` edilmiş kendi PO'larını görebilir; aşırı teslimat (`received > ordered`) engellenir ve `Completed` olan PO'lar tedarikçi puanlamasıyla ilişkilendirilebilir.
- **Test sonucu:** `tests/unit/quote-po.test.js` → `5/5 PASS` (toplam `27/27 PASS`); tüm servislerin EDMX derlemesi + `cds build --production` → `PASS`; gerçek HANA kalıcı veri testleri → `BLOCKED`.
- **Sonraki öğrenme adımı:** Faz 7'de `SupplierApplication`, `PR`, `QuoteSelection` ve `PO` süreçlerini tek çatı altında yöneten merkezi `ApprovalService` geliştirilmesi.