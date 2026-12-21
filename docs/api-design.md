# SmartProcure AI – API Design

## 1. Genel Yaklaşım

SmartProcure AI uygulamasının ana backend katmanı SAP CAP ve Node.js ile geliştirilecektir.

Servis modelleri CDS ile tanımlanacak ve OData V4 üzerinden sunulacaktır.

CAP servisleri uygulamanın iş kurallarını, veri erişimini, yetkilendirmesini ve temel süreç yönetimini üstlenir.

Python/FastAPI, n8n ve LangGraph gibi dış bileşenler CAP ile tanımlanmış API sözleşmeleri üzerinden iletişim kurar.

Bu dokümandaki endpoint ve işlem isimleri kavramsal tasarımdır. Gerçek OData V4 URL'leri, entity set isimleri ve action/function yolları CDS servis tanımları ve CAP tarafından üretilen servis metadata'sı üzerinden kesinleştirilir.

## 2. API Tasarım İlkeleri

- API sorumlulukları modüllere göre ayrılmalıdır.
- Servis isimleri ve operasyonlar anlaşılır olmalıdır.
- Girdi doğrulaması backend tarafında yapılmalıdır.
- Yetkilendirme her istekte uygulanmalıdır.
- Supplier sahipliği ve Approver ataması kontrol edilmelidir.
- Hata yanıtları tutarlı olmalıdır.
- Kritik işlemler audit kayıtlarına yansıtılmalıdır.
- Tekrarlanan isteklerin mükerrer işlem oluşturması önlenmelidir.
- Servisler arasında gereksiz doğrudan bağımlılık oluşturulmamalıdır.
- HANA erişimi olmadan gerçek veri işlemi yapılmış gibi gösterilmemelidir.

## 3. Ana CAP OData V4 Servisleri

CAP mimarisinde servis sınırları, iş nesnelerinin yaşam döngülerine ve kullanıcı rollerinin veri izolasyonu gereksinimlerine göre ayrılmıştır. Örneğin tedarikçinin kendi tekliflerini yönettiği `SupplierQuoteService` ile kurumsal satın almacı/onaylayıcının tüm teklifleri karşılaştırdığı `RFQService`'in ayrılması, rakip tekliflerin sızmasını yapısal olarak engeller.

### 3.1 `UserService`
- **Sorumluluklar:** Kullanıcı profil bilgileri, rol görünümleri (`Roles`, `UserRoles`), aktif/pasif kullanıcı durumu ve Administrator kullanıcı yönetimi.
- **Yetkilendirme:** Kullanıcı kendi profilini okur; yönetim işlemleri yalnızca `Administrator` rolüne açıktır. Parola veya ham token bilgileri saklanmaz ve döndürülmez.

### 3.2 `SupplierService`
- **Sorumluluklar:** Tedarikçi profili, iletişim kişileri (`SupplierContacts`), kategori eşlemeleri (`SupplierCategories`), tedarikçi başvuruları (`SupplierApplications`) ve tedarikçi değerlendirme/puanlama (`SupplierEvaluations`, `SupplierEvaluationCriteria`).
- **Önemli İşlemler:** Profil oluşturma/güncelleme, başvuru gönderme (`submitApplication`), değerlendirme kriterlerini yapılandırma (`Administrator`), PO bazlı veya dönemsel tedarikçi puanlama (`Approver`), puan hesaplama.
- **Yetkilendirme:** `Supplier` yalnızca kendi profil ve başvurusuna erişir; `Approver` yetkili olduğu başvuruları görür ve tedarikçi puanlar; `Administrator` kriter ve durum (`Inactive` vb.) yönetimi yapar.

### 3.3 `ProductCatalogService`
- **Sorumluluklar:** Hiyerarşik `Categories`, `Products` ve `Services` ana veri yönetimi ve arama/listeleme.
- **Önemli İşlemler:** Kategori/ürün/hizmet CRUD, aktif/pasif yapma, referans fiyat ve birim sorgulama.
- **Yetkilendirme:** `Administrator` katalog yönetimi yapar; `Approver` katalog kalemlerini okur; `Supplier` yalnızca yetkili olduğu kategori/katalog özetini görür.

### 3.4 `PurchaseRequisitionService`
- **Sorumluluklar:** Satın alma taleplerinin (`PurchaseRequisitions`, `PurchaseRequisitionItems`) oluşturulması, bütçe/teslimat tarihi doğrulamaları, taslak düzenleme ve onaya gönderme.
- **Önemli İşlemler:** `createRequisition`, `updateRequisition`, `submitRequisition`, `cancelRequisition`.
- **Yetkilendirme:** `Approver` ve `Administrator` yetkili kapsamlarında talep oluşturabilir/görüntüleyebilir; `Supplier` bu servise erişemez.

### 3.5 `RFQService`
- **Sorumluluklar:** Onaylı PR'den RFQ oluşturma, kalemleri tanımlama, onaylı tedarikçileri davet etme (`RFQSuppliers`), RFQ yayınlama/kapatma, gelen tekliflerin karşılaştırma görünümü ve kazanan teklif seçimi önerisi.
- **Önemli İşlemler:** `createRFQFromPR`, `inviteSuppliers`, `publishRFQ`, `closeRFQ`, `compareQuotes`, `proposeWinningQuote`.
- **Yetkilendirme:** Kurumsal yönetim işlemleri `Approver`/`Administrator` yetkisindedir. `Supplier` bu servis üzerinden yalnızca davet edildiği açık RFQ özetini görebilir; diğer tedarikçilerin listesini veya tekliflerini göremez.

### 3.6 `SupplierQuoteService`
- **Sorumluluklar:** Tedarikçilerin davetli RFQ'lara fiyat teklifi (`SupplierQuotes`, `SupplierQuoteItems`) hazırlaması, teklif PDF'i bağlaması, teklifi göndermesi veya geri çekmesi.
- **Önemli İşlemler:** `createQuote`, `updateQuoteDraft`, `submitQuote`, `withdrawQuote`, `getMyQuotes`.
- **Yetkilendirme:** Sıkı kayıt sahipliği uygulanır; `Supplier` yalnızca kendi `SupplierID`'sine ait teklifleri okuyup düzenleyebilir ve yalnızca son teklif tarihi geçmemiş davetli RFQ'lar için işlem yapabilir.

### 3.7 `PurchaseOrderService`
- **Sorumluluklar:** Seçilen/onaylanan tekliften `PurchaseOrders` ve `PurchaseOrderItems` üretimi, PO'nun onaya gönderilmesi, tedarikçiye iletilmesi (`issuePO`), teslimat/kısmi teslimat ve tamamlanma durumlarının güncellenmesi.
- **Önemli İşlemler:** `createPOFromQuote`, `submitPOForApproval`, `issuePO`, `recordDelivery`, `completePO`, `cancelPO`.
- **Yetkilendirme:** PO oluşturma ve teslimat takibi yetkili `Approver`/`Administrator` tarafından yapılır; `Supplier` yalnızca kendisine `Issued` edilmiş kendi PO kayıtlarını görüntüler.

### 3.8 `ApprovalService`
- **Sorumluluklar:** Tüm onay gerektiren iş nesneleri (`SupplierApplication`, `PurchaseRequisition`, `QuoteSelection`, `PurchaseOrder`) için merkezi onay kutusu, karar verme, yorum ekleme (`Comments`) ve değiştirilemez `ApprovalHistory` yönetimi.
- **Önemli İşlemler:** `getPendingApprovals`, `approve`, `reject`, `requestAdditionalInformation`, `addComment`, `getApprovalHistory`.
- **Yetkilendirme:** Yalnızca atanmış/yetkili `Approver` karar verebilir; kendi oluşturduğu PR veya PO'yu onaylayamaz (görev ayrılığı). AI servisi bu servisin aksiyonlarını çağıramaz.

### 3.9 `DocumentService`
- **Sorumluluklar:** Başvuru ve fiyat teklifi belgelerinin metadata kaydı (`Documents`), dosya türü/boyut doğrulaması, işlem durumu takibi ve erişim kontrolü.
- **Önemli İşlemler:** `registerDocumentMetadata`, `getAccessibleDocuments`, `requestUploadTarget`, `getDownloadAccess`.
- **Not:** PDF binary saklama çözümü kesinleşmeden gerçek dosya depolama entegrasyonu tamamlanmış kabul edilmez.

### 3.10 `AIAnalysisService`
- **Sorumluluklar:** CAP ile Python/FastAPI + LangGraph arasındaki koordinasyon; tekil belge analizi, fiyat teklifi veri çıkarımı, çoklu teklif karşılaştırma, fiyat anomali tespiti ve kurumsal RAG asistan sorgularının başlatılması/kaydedilmesi.
- **Önemli İşlemler:** `requestDocumentAnalysis`, `requestQuoteExtraction`, `requestRFQComparisonAnalysis`, `getAnalysisResults`, `askAssistant` (RAG).
- **Yetkilendirme:** AI çıktıları kullanıcının erişim yetkisi olan kayıtlar kapsamında sunulur; AI servisinin doğrudan karar verici entity durumlarını değiştirmesine izin verilmez.

### 3.11 `NotificationService`
- **Sorumluluklar:** Başvuru, RFQ daveti, onay hatırlatması, PO iletimi ve ek bilgi talepleri için bildirim kaydı (`Notifications`), idempotency yönetimi ve n8n webhook koordinasyonu.
- **Önemli İşlemler:** `getMyNotifications`, `markAsRead`, `dispatchWebhookEvent`, `updateDeliveryStatus`.

### 3.12 `ReportingService`
- **Sorumluluklar:** Yönetici dashboard KPI'ları, en uygun tedarikçi sıralaması, kategori/tedarikçi bazlı harcama analizleri, onay bekleyen PR/PO listeleri, bütçe–harcama sapmaları, AI anomali istatistikleri ve `AuditLogs` sorgulama.
- **Önemli İşlemler:** `getExecutiveDashboard`, `getTopSuppliers`, `getSupplierPerformanceReport`, `getSpendByCategory`, `getSpendBySupplier`, `getPendingApprovalsSummary`, `getBudgetVsActual`, `getAIInsightsSummary`, `getAuditLogs`.
- **Yetkilendirme:** `Approver` yetki alanındaki operasyonel raporları; `Administrator` tüm sistem metriklerini ve audit kayıtlarını görür; `Supplier` yalnızca kendi performans/sipariş özetine erişebilir.

## 4. Rol Bazlı İşlem Matrisi (Özet)

| Modül / İşlem Grubu | Supplier | Approver | Administrator |
|---|---|---|---|
| **Tedarikçi Profil & Başvuru** | Kendi profil/başvuru/belge CRUD | Atanan başvuruları inceleme, puanlama | Tedarikçi durumu (`Inactive`), kriter ağırlık yönetimi |
| **Ürün / Hizmet Kataloğu** | Yetkili katalog özeti okuma | Katalog okuma | Kategori, ürün, hizmet tam yönetimi |
| **Satın Alma Talebi (PR)** | Erişim yok | Yetkili kapsamda oluşturma/gönderme/inceleme | İzleme ve atama yönetimi |
| **RFQ & Teklif (Quote)** | Davetli RFQ görme, kendi teklifini yönetme | RFQ başlatma, teklif karşılaştırma, seçim önerisi | RFQ atama/süreç izleme |
| **Purchase Order (PO)** | Kendine iletilen PO'ları görme | PO oluşturma, teslimat kaydı, onay süreci | PO süreç izleme |
| **Onay İş Akışı (Approval)** | Ek bilgi taleplerine yanıt verme | Approve / Reject / RequestMoreInfo / Yorum | Onay atamalarını yönetme |
| **Raporlama & Audit** | Kendi performans/PO özeti | Operasyonel harcama, teklif ve AI raporları | Tüm yönetici dashboard'u ve `AuditLogs` |

## 5. Uçtan Uca Satın Alma ve Onay İş Akışı

1. Yetkili kullanıcı `PurchaseRequisitionService` üzerinden `PurchaseRequisition` ve kalemlerini oluşturur, gönderir.
2. `ApprovalService` PR için onay sürecini yürütür; `Approver` (talebi açandan farklı kişi) PR'yi onaylar.
3. Onaylı PR'den `RFQService` ile `RFQ` açılır ve uygun `Approved` tedarikçiler davet edilir; `NotificationService` / n8n davet bildirimi gönderir.
4. Davetli tedarikçiler `SupplierQuoteService` üzerinden fiyat tekliflerini ve teklif PDF'lerini gönderir.
5. `AIAnalysisService` → Python/FastAPI + LangGraph teklif PDF'lerinden verileri çıkarır, çoklu teklifleri karşılaştırır ve fiyat anomalilerini işaretler.
6. `Approver`, `RFQService` ve `ApprovalService` üzerinden teklif karşılaştırmasını ve AI bulgularını inceleyerek kazanan teklifi seçip onaylar.
7. `PurchaseOrderService` seçilen tekliften `PurchaseOrder` oluşturur; `ApprovalService` PO onayını tamamladığında PO tedarikçiye iletilir (`Issued`) ve audit + bildirim tetiklenir.
8. Teslimat sonrasında `SupplierService` üzerinden PO ilişkili tedarikçi değerlendirmesi (`SupplierEvaluations`) yapılır.

## 6. Python/FastAPI Entegrasyonu

Python servisi belge işleme, teklif veri çıkarımı, çoklu teklif karşılaştırması, fiyat anomali analizi ve RAG işlemlerinden sorumludur.

Örnek kavramsal operasyonlar:

- `POST /documents/extract` (Metin/OCR çıkarımı)
- `POST /analysis/supplier-document` (Başvuru belgesi analizi)
- `POST /analysis/quote-document` (Teklif PDF'inden ürün/fiyat/teslimat çıkarımı)
- `POST /analysis/rfq-compare` (Çoklu teklif karşılaştırma ve fiyat anomali tespiti)
- `GET /analysis/{analysisId}` (Analiz durumu ve sonucu)
- `POST /rag/query` (Yetki kapsamlı kurumsal doküman asistanı sorgusu)

Bu yollar kavramsaldır; gerçek servis sözleşmesi Pydantic şemalarıyla birlikte tanımlanacaktır.

Entegrasyon ilkeleri:

- CAP analiz talebini başlatır ve sonuçları doğrular.
- Python servisi kendisine verilen JSON şeması ve görev kapsamı dışında iş kuralı yürütmez.
- Hata, geçersiz AI çıktısı ve timeout durumları kontrollü yönetilir; süreci kilitlemez veya kontrolsüz onay vermez.
- Python servisi doğrudan HANA'ya bağlanmaz.

## 7. n8n Entegrasyonu

n8n, CAP'in sağladığı güvenli API veya webhook mekanizmalarını kullanır.

Kullanım örnekleri:

- Tedarikçi başvuru ve ek bilgi talebi bildirimleri.
- RFQ daveti ve son teklif tarihi hatırlatmaları.
- Onay bekleyen PR/PO için zamanlanmış SLA hatırlatmaları.
- PO oluşturuldu/iletildi bildirimleri.
- Türkçe, İngilizce ve Almanca (`TR`/`EN`/`DE`) bildirim içerik çevirisi.

Entegrasyon kuralları:

- Webhook çağrıları imzalı/kimlik doğrulamalı olmalıdır.
- Mükerrer çağrılara karşı `IdempotencyKey` kullanılmalıdır.
- Retry, timeout ve hata loglama uygulanmalıdır.
- n8n doğrudan HANA tablolarına bağlanmamalıdır.

## 8. LangGraph Entegrasyonu

LangGraph, Python AI servisinin içinde çok adımlı analiz ve teklif değerlendirme iş akışlarını yönetir.

LangGraph sorumlulukları:

- Çok adımlı belge ve teklif analiz akışları (extract → validate → enrich → anomaly check).
- Koşullu yönlendirme (ör. metin yoksa OCR node'una geçiş, güven skoru düşükse insan incelemesine işaretleme).
- Çoklu teklif karşılaştırma ve değerlendirme önerisi akışı.
- Analiz durum ve adım geçmişi yönetimi.

LangGraph, CAP'in onay iş kurallarını geçersiz kılamaz veya otomatik tedarikçi seçimi yapamaz.

## 9. Hata Yönetimi

API'ler tutarlı hata yapısı kullanmalıdır.

Hata kategorileri:

- Authentication error.
- Authorization error.
- Validation error.
- Not found.
- Conflict.
- Business rule violation.
- External service error.
- Timeout.
- Internal server error.

Hata yanıtlarında hassas sistem bilgileri, token'lar, parolalar veya iç servis ayrıntıları gösterilmemelidir.

## 10. API Güvenliği

- Authentication her korumalı işlemde kontrol edilmelidir.
- Role-based authorization uygulanmalıdır.
- Supplier sahipliği doğrulanmalıdır.
- Approver ataması doğrulanmalıdır.
- Dosya erişimleri kontrol edilmelidir.
- İstek gövdeleri doğrulanmalıdır.
- Hassas alanlar gereksiz yere döndürülmemelidir.
- Kritik işlemler audit edilmelidir.

## 11. HANA ve BTP Bağımlılığı

BTP erişimi olmadan servis sözleşmeleri ve CAP kodları hazırlanabilir.

HANA erişimi olmadan gerçek veri işlemleri doğrulanamaz.

BTP erişimi olmadan XSUAA token doğrulaması ve production deployment tamamlanamaz.

Bu nedenle servislerin kodlanmış olması, gerçek HANA/BTP entegrasyonunun tamamlandığı anlamına gelmez.

## 12. API Dokümantasyonu

Her servis için aşağıdakiler belgelenmelidir:

- Servis adı.
- Operasyon.
- HTTP method ve OData davranışı.
- Girdi şeması.
- Çıktı şeması.
- Yetki gereksinimi.
- Hata durumları.
- İş kuralları.
- İlgili entity'ler.
- Test senaryoları.