# SmartProcure AI – Database Design

## 1. Genel Yaklaşım

SmartProcure AI projesinin tek kalıcı ilişkisel veritabanı SAP HANA Cloud'dur.

Veri modelleri SAP CAP CDS kullanılarak tanımlanacaktır. CDS modelleri, HANA üzerinde çalışacak kalıcı veri yapılarının temelini oluşturur.

SQLite, PostgreSQL, MongoDB veya başka bir alternatif kalıcı veritabanı kullanılmayacaktır.

BTP Trial erişimi bulunmadığından veri modeli önce CDS kaynak kodu olarak hazırlanacaktır. Gerçek HANA dağıtımı ve veri işlemleri HANA erişimi sağlandıktan sonra gerçekleştirilecektir.

## 2. Veri Modelleme İlkeleri

- Entity isimleri ve sorumlulukları açık olmalıdır.
- Gereksiz veri tekrarından kaçınılmalıdır.
- İlişkiler CDS ile açıkça tanımlanmalıdır.
- Primary key alanları tutarlı olmalıdır.
- Tarih ve zaman alanları uygun veri tipleriyle tanımlanmalıdır.
- Zorunlu alanlar belirtilmelidir.
- İş kuralları yalnızca veritabanı kısıtlarına bırakılmamalıdır.
- Veri bütünlüğü CAP iş kuralları ve HANA kısıtlarıyla korunmalıdır.
- Hassas bilgiler gereksiz yere saklanmamalıdır.
- Silme ve arşivleme davranışları açıkça tanımlanmalıdır.

## 3. Varlık Değerlendirmesi ve Temel Entity Grupları

Yeni kapsam doğrultusunda önerilen aday varlıklar gereklilik, normalizasyon ve CAP/CDS modelleme ilkeleri açısından değerlendirilmiştir:

- **Rol ve Yetki (`Users`, `Roles`, `UserRoles`):** `Users` ve `Roles` ayrı tutulmalı, bir kullanıcının birden fazla role atanabilmesi ve XSUAA role collection eşlemeleriyle uyumlu olması için `UserRoles` köprü tablosu kullanılmalıdır.
- **Tedarikçi Yaşam Döngüsü (`Suppliers`, `SupplierApplications`, `SupplierContacts`, `SupplierCategories`):** Tedarikçinin ana kartı (`Suppliers`) ile sisteme katılım/yeniden değerlendirme başvurusu (`SupplierApplications`) ayrıştırılmıştır; böylece tedarikçi genel durumu (`Pending`, `Approved`, `Rejected`, `Inactive`) ile başvuru iş akışı durumu birbirine karışmaz. Birden fazla yetkili kişi için `SupplierContacts`, çoklu faaliyet alanı için `SupplierCategories` gereklidir.
- **Tedarikçi Puanlama (`SupplierEvaluationCriteria`, `SupplierEvaluations`, `SupplierEvaluationScores`):** Değerlendirme kriterleri ve ağırlıkları (`SupplierEvaluationCriteria`) yönetim tarafından yapılandırılabilmeli, her değerlendirme olayı (`SupplierEvaluations`) ilgili tedarikçi ve opsiyonel olarak tamamlanan `PurchaseOrders` kaydıyla ilişkilendirilmeli, kriter bazlı notlar `SupplierEvaluationScores` içinde tutulmalıdır.
- **Katalog (`Categories`, `Products`, `Services`):** `Categories` hem tedarikçi uzmanlık alanlarını hem de satın alma kalemlerini sınıflandırır. `Products` (stok/SKU/birim) ve `Services` (hizmet kapsamı/SLA) ayrı sorumluluklara sahip olduğundan ayrı entity olarak tanımlanıp ortak alanları CDS `aspect` ile paylaşmalıdır.
- **Satın Alma Zinciri (`PurchaseRequisitions`, `PurchaseRequisitionItems`, `RFQs`, `RFQItems`, `RFQSuppliers`, `SupplierQuotes`, `SupplierQuoteItems`, `PurchaseOrders`, `PurchaseOrderItems`):** PR, RFQ, Supplier Quote ve PO farklı yaşam döngülerine sahip ayrı iş nesneleridir; hiçbir zaman tek tabloda birleştirilmezler. Kalem bazlı kısmi teklif ve karşılaştırma için `RFQItems` eklenmiştir.
- **Belge Yönetimi (`Documents`):** Tedarikçi başvuru belgeleri (`SupplierDocuments` ihtiyacı) ve fiyat teklifi PDF'leri aynı fiziksel saklama soyutlamasını (`StorageReference`) ve güvenlik kurallarını paylaştığından yinelenen metadata tabloları yerine `OwnerEntityType` + opsiyonel dış anahtarlarla (`SupplierID`, `SupplierApplicationID`, `SupplierQuoteID`) tek merkezî `Documents` entity'si tercih edilmiştir.
- **Onay, Yorum, AI, Bildirim ve Audit (`Approvals`, `ApprovalHistory`, `Comments`, `AIAnalyses`, `Notifications`, `AuditLogs`):** Çok nesneli onay iş akışı için aktif onay görevi (`Approvals`) ve değiştirilemez karar/durum geçiş günlüğü (`ApprovalHistory`) ayrı tutulmalıdır.

---

### 3.1 Kimlik ve Yetki Entity'leri

#### `Users`
- **Amaç:** Sistemdeki uygulama kullanıcılarını ve dış kimlik sağlayıcısı (XSUAA / mock auth) eşlemesini tutar.
- **Temel Alanlar:** `ID` (UUID), `ExternalSubjectID`, `Email`, `FullName`, `Department`, `IsActive`, `CreatedAt`, `UpdatedAt`.
- **İlişkiler:** `UserRoles` üzerinden `Roles` ile M:N; `Suppliers` (1:0..1), `PurchaseRequisitions` (Requester), `Approvals` / `ApprovalHistory` (Approver), `Comments`, `Notifications`, `AuditLogs`.
- **Veri Bütünlüğü:** Parola veya JWT/token düz metin saklanmaz; `Email` ve `ExternalSubjectID` tekildir.

#### `Roles` ve `UserRoles`
- **Amaç:** `Supplier`, `Approver`, `Administrator` uygulama rollerini ve kullanıcı–rol atamalarını yönetir.
- **Temel Alanlar (`Roles`):** `ID`, `Code` (`Supplier` | `Approver` | `Administrator`), `Name`, `Description`, `IsActive`.
- **Temel Alanlar (`UserRoles`):** `ID`, `UserID`, `RoleID`, `AssignedAt`, `AssignedBy`.
- **Veri Bütünlüğü:** `(UserID, RoleID)` çifti tekildir; kritik rol değişiklikleri `AuditLogs`'a yazılır.

---

### 3.2 Tedarikçi Yönetimi Entity'leri (Modül 1)

#### `Suppliers`
- **Amaç:** Tedarikçi ana kartı; şirket, vergi, iletişim özeti ve genel operasyonel durumu tutar.
- **Temel Alanlar:** `ID`, `UserID` (ana hesap sahibi), `SupplierCode`, `CompanyName`, `TaxNumber`, `Address`, `Country`, `Website`, `Status`, `OverallScore` (hesaplanmış özet puan), `LastEvaluatedAt`, `CreatedAt`, `UpdatedAt`.
- **Durumlar:** `Pending`, `Approved`, `Rejected`, `Inactive`.
- **İlişkiler:** `Users` (N:1), `SupplierApplications` (1:N), `SupplierContacts` (1:N Composition), `SupplierCategories` (1:N), `SupplierEvaluations` (1:N), `RFQSuppliers` (1:N), `SupplierQuotes` (1:N), `PurchaseOrders` (1:N), `Documents` (1:N).
- **Veri Bütünlüğü:** `TaxNumber` + `Country` bazında mükerrer kayıt engellenir; yalnızca `Approved` durumundaki tedarikçilere `PurchaseOrder` kesilebilir (CAP iş kuralı).

#### `SupplierApplications`
- **Amaç:** Tedarikçi kayıt, onay veya yeniden değerlendirme başvuru sürecini temsil eder.
- **Temel Alanlar:** `ID`, `SupplierID`, `ApplicationNumber`, `ApplicationType` (`Onboarding` | `Requalification`), `Status`, `SubmittedAt`, `AssignedApproverID`, `SummaryNotes`, `CreatedAt`, `UpdatedAt`.
- **Durumlar:** `Draft` → `Submitted` → `UnderReview` ↔ `AdditionalInformationRequired` → `Approved` / `Rejected` / `Cancelled`.
- **Veri Bütünlüğü:** Başvuru `Approved` olduğunda ilişkili `Suppliers.Status` değeri CAP servis katmanında kontrollü olarak `Approved` yapılır; `ApplicationNumber` tekildir.

#### `SupplierContacts`
- **Amaç:** Tedarikçi şirketin yetkili kişi ve iletişim bilgilerini saklar.
- **Temel Alanlar:** `ID`, `SupplierID`, `FullName`, `Title`, `Email`, `Phone`, `IsPrimary`, `IsActive`.
- **İlişkiler:** `Suppliers` (N:1 Composition).
- **Veri Bütünlüğü:** Aktif bir tedarikçide en az bir birincil iletişim kişisi (`IsPrimary`) bulunması önerilir ve doğrulanır.

#### `SupplierCategories`
- **Amaç:** Tedarikçilerin hizmet verebildiği ürün ve hizmet kategorilerini eşler.
- **Temel Alanlar:** `ID`, `SupplierID`, `CategoryID`, `IsVerified`.
- **İlişkiler:** `Suppliers` (N:1), `Categories` (N:1).
- **Veri Bütünlüğü:** `(SupplierID, CategoryID)` çifti tekildir.

#### `SupplierEvaluationCriteria`
- **Amaç:** Tedarikçi puanlamasında kullanılan kurumsal kriterleri ve ağırlıkları tanımlar.
- **Temel Alanlar:** `ID`, `Code` (`PRICE` | `QUALITY` | `DELIVERY` | `RELIABILITY` vb.), `Name`, `Description`, `WeightPercent` (ör. Fiyat %30, Kalite %25, Teslimat %25, Güvenilirlik %20), `MaxScore` (ör. 100), `IsActive`.
- **Veri Bütünlüğü:** Aktif kriterlerin `WeightPercent` toplamı 100 olmalıdır (CAP servis validasyonu).

#### `SupplierEvaluations` ve `SupplierEvaluationScores`
- **Amaç:** Tedarikçinin belirli bir dönem veya tamamlanan satın alma işlemi (`PurchaseOrders`) bazında performans değerlendirmesini ve kriter puanlarını kaydeder.
- **Temel Alanlar (`SupplierEvaluations`):** `ID`, `SupplierID`, `PurchaseOrderID` (opsiyonel), `EvaluatorID` (`Users`), `EvaluationPeriod`, `TotalWeightedScore`, `SummaryComment`, `Status` (`Draft` | `Finalized`), `EvaluatedAt`.
- **Temel Alanlar (`SupplierEvaluationScores`):** `ID`, `EvaluationID`, `CriterionID`, `Score`, `Notes`.
- **İlişkiler:** `Suppliers` (N:1), `PurchaseOrders` (N:0..1), `Users` (Evaluator), `SupplierEvaluationCriteria` (N:1).
- **Veri Bütünlüğü:** `Score` değeri `0..MaxScore` aralığında olmalıdır; `TotalWeightedScore` yalnızca backend tarafından hesaplanır ve `Finalized` kayıtlardan `Suppliers.OverallScore` güncellenir.

---

### 3.3 Katalog Entity'leri (Modül 2)

#### `Categories`
- **Amaç:** Ürünler, hizmetler ve tedarikçi uzmanlık alanları için hiyerarşik sınıflandırma sağlar.
- **Temel Alanlar:** `ID`, `ParentCategoryID` (öz-referans), `Code`, `Name`, `Description`, `IsActive`.
- **Veri Bütünlüğü:** `Code` tekildir; döngüsel ebeveyn-çocuk ilişkisi engellenir.

#### `Products` ve `Services`
- **Amaç:** Şirketin satın aldığı standart ürün ve hizmet tanımlarını tutar (ortak katalog alanları CDS `aspect` ile paylaşılır).
- **Temel Alanlar (`Products`):** `ID`, `CategoryID`, `SKU`, `Name`, `Description`, `UnitOfMeasure`, `ReferenceUnitPrice`, `Currency`, `LeadTimeDays`, `IsActive`.
- **Temel Alanlar (`Services`):** `ID`, `CategoryID`, `ServiceCode`, `Name`, `Description`, `BillingUnit` (Saat/Gün/Proje), `ReferenceRate`, `Currency`, `SLADescription`, `IsActive`.
- **İlişkiler:** `Categories` (N:1), `PurchaseRequisitionItems` / `RFQItems` / `SupplierQuoteItems` / `PurchaseOrderItems` (opsiyonel katalog referansı).
- **Veri Bütünlüğü:** `SKU` ve `ServiceCode` tekildir; negatif referans fiyat girilemez.

---

### 3.4 Satın Alma Süreci Entity'leri (Modül 2)

#### `PurchaseRequisitions` ve `PurchaseRequisitionItems`
- **Amaç:** Kurum içi satın alma ihtiyacını kalem, miktar, tahmini bütçe ve teslimat tarihi bazında tanımlar.
- **Temel Alanlar (`PurchaseRequisitions`):** `ID`, `PRNumber`, `RequesterID` (`Users`), `Title`, `Justification`, `Department`, `EstimatedTotalAmount`, `Currency`, `RequiredDeliveryDate`, `Status`, `AssignedApproverID`, `SubmittedAt`, `CreatedAt`, `UpdatedAt`.
- **Temel Alanlar (`PurchaseRequisitionItems`):** `ID`, `PurchaseRequisitionID`, `LineNumber`, `ItemType` (`Product` | `Service`), `ProductID` (opsiyonel), `ServiceID` (opsiyonel), `CategoryID`, `Description`, `Quantity`, `UnitOfMeasure`, `EstimatedUnitPrice`, `EstimatedLineTotal`, `RequiredDeliveryDate`.
- **Durumlar:** `Draft` → `Submitted` → `UnderReview` ↔ `AdditionalInformationRequired` → `Approved` → `RFQCreated` → `Fulfilled` / `Closed` (veya `Rejected` / `Cancelled`).
- **Veri Bütünlüğü:** `Quantity > 0`, `EstimatedTotalAmount` kalem toplamlarından backend'de hesaplanır; yalnızca `Approved` durumundaki PR'den `RFQ` oluşturulabilir.

#### `RFQs`, `RFQItems` ve `RFQSuppliers`
- **Amaç:** Onaylı satın alma talebi için tedarikçilerden fiyat teklifi toplama sürecini yönetir.
- **Temel Alanlar (`RFQs`):** `ID`, `RFQNumber`, `PurchaseRequisitionID`, `Title`, `Description`, `Currency`, `SubmissionDeadline`, `Status`, `CreatedByID`, `AwardedQuoteID` (seçilen teklif), `CreatedAt`, `UpdatedAt`.
- **Temel Alanlar (`RFQItems`):** `ID`, `RFQID`, `PurchaseRequisitionItemID`, `LineNumber`, `ItemType`, `ProductID`, `ServiceID`, `Description`, `Quantity`, `UnitOfMeasure`, `TargetDeliveryDate`.
- **Temel Alanlar (`RFQSuppliers`):** `ID`, `RFQID`, `SupplierID`, `InvitedAt`, `InvitationStatus` (`Invited` | `Viewed` | `Quoted` | `Declined` | `Expired`), `Notes`.
- **Durumlar (`RFQs`):** `Draft` → `Published` → `Closed` → `UnderEvaluation` → `Awarded` (veya `Cancelled`).
- **Veri Bütünlüğü:** Yalnızca `Suppliers.Status = Approved` olan tedarikçiler `RFQSuppliers` listesine eklenebilir; `(RFQID, SupplierID)` tekildir; son teklif tarihi geçmişte olamaz.

#### `SupplierQuotes` ve `SupplierQuoteItems`
- **Amaç:** Davet edilen tedarikçilerin RFQ'ya yanıt olarak sunduğu fiyat tekliflerini ve kalem detaylarını tutar.
- **Temel Alanlar (`SupplierQuotes`):** `ID`, `QuoteNumber`, `RFQID`, `SupplierID`, `Currency`, `TotalQuotedAmount`, `PaymentTerms`, `DeliveryTerms`, `EstimatedDeliveryDays`, `ValidUntil`, `Status`, `SubmittedAt`, `CreatedAt`, `UpdatedAt`.
- **Temel Alanlar (`SupplierQuoteItems`):** `ID`, `SupplierQuoteID`, `RFQItemID`, `LineNumber`, `OfferedQuantity`, `UnitOfMeasure`, `UnitPrice`, `LineTotal`, `DeliveryDate`, `Notes`.
- **Durumlar:** `Draft` → `Submitted` → `UnderEvaluation` → `Selected` / `NotSelected` / `Withdrawn`.
- **Veri Bütünlüğü:** Yalnızca `RFQSuppliers` içinde davetli olan tedarikçi teklif oluşturabilir; bir RFQ için aynı tedarikçinin aktif mükerrer gönderimi engellenir; `TotalQuotedAmount` kalem toplamlarından backend'de hesaplanır; AI analiz sonucu tek başına `Selected` durumuna geçiş yapamaz.

#### `PurchaseOrders` ve `PurchaseOrderItems`
- **Amaç:** Seçilen ve onaylanan teklife dayanarak tedarikçiye verilen resmî satın alma siparişini temsil eder.
- **Temel Alanlar (`PurchaseOrders`):** `ID`, `PONumber`, `SupplierID`, `PurchaseRequisitionID`, `RFQID`, `SupplierQuoteID`, `CreatedByID`, `AssignedApproverID`, `Currency`, `TotalAmount`, `PaymentTerms`, `DeliveryAddress`, `ExpectedDeliveryDate`, `ActualDeliveryDate`, `Status`, `IssuedAt`, `CreatedAt`, `UpdatedAt`.
- **Temel Alanlar (`PurchaseOrderItems`):** `ID`, `PurchaseOrderID`, `SupplierQuoteItemID`, `LineNumber`, `ItemType`, `ProductID`, `ServiceID`, `Description`, `Quantity`, `UnitOfMeasure`, `UnitPrice`, `LineTotal`, `ReceivedQuantity`.
- **Durumlar:** `Draft` → `PendingApproval` → `Approved` → `Issued` → `PartiallyDelivered` / `Delivered` → `Completed` (veya `Rejected` / `Cancelled`).
- **Veri Bütünlüğü:** `PO` yalnızca `Approved` bir tedarikçiye ve onaylanmış teklif seçimine bağlı olarak oluşturulur; bütçe aşımı ve miktar tutarlılığı CAP servis katmanında doğrulanır; `PONumber` tekildir.

---

### 3.5 Belge, Onay, AI, Bildirim ve Audit Entity'leri

#### `Documents`
- **Amaç:** Tedarikçi başvuru belgeleri, teklif PDF'leri ve sözleşme/PO eklerinin metadata'sını merkezi olarak tutar.
- **Temel Alanlar:** `ID`, `OwnerEntityType` (`Supplier` | `SupplierApplication` | `SupplierQuote` | `PurchaseOrder`), `SupplierID`, `SupplierApplicationID`, `SupplierQuoteID`, `FileName`, `MimeType`, `FileSize`, `DocumentType` (`TaxCertificate` | `TradeRegistry` | `QualityCertificate` | `QuotationPDF` | `Other`), `StorageReference`, `Checksum`, `ProcessingStatus` (`Uploaded` | `Extracted` | `Analyzed` | `Failed`), `UploadedAt`, `UploadedBy`.
- **Veri Bütünlüğü:** PDF binary içeriği burada saklanmaz; `StorageReference` seçilecek SAP-native depolama çözümüne işaret eder. İzin verilen dosya türü ve boyut sınırları backend'de doğrulanır.

#### `Approvals` ve `ApprovalHistory`
- **Amaç:** Tüm iş nesneleri için merkezi onay görevlerini (`Approvals`) ve değiştirilemez karar geçmişini (`ApprovalHistory`) saklar.
- **Temel Alanlar (`Approvals`):** `ID`, `EntityType` (`SupplierApplication` | `PurchaseRequisition` | `QuoteSelection` | `PurchaseOrder`), `EntityID`, `ApproverID` (`Users`), `Decision` (`Pending` | `Approved` | `Rejected` | `AdditionalInformationRequired`), `Reason`, `RequestedAt`, `DecidedAt`.
- **Temel Alanlar (`ApprovalHistory`):** `ID`, `ApprovalID`, `EntityType`, `EntityID`, `FromStatus`, `ToStatus`, `ActionByID`, `Decision`, `Reason`, `CreatedAt`.
- **Veri Bütünlüğü:** `ApprovalHistory` yalnızca ekleme (append-only) yapılabilir; güncellenemez veya silinemez. Onaylayan kullanıcı talebi/siparişi oluşturan kullanıcı ile aynı olamaz (Segregation of Duties).

#### `Comments`
- **Amaç:** Başvuru, satın alma talebi, teklif değerlendirme veya sipariş süreçlerindeki inceleme yorumlarını tutar.
- **Temel Alanlar:** `ID`, `EntityType`, `EntityID`, `UserID`, `CommentText`, `Visibility` (`Internal` | `SupplierVisible`), `CreatedAt`.
- **Veri Bütünlüğü:** İç yorumlar (`Internal`) hiçbir zaman `Supplier` rolüne döndürülmez.

#### `AIAnalyses`
- **Amaç:** Başvuru belgeleri, fiyat teklifi PDF'leri ve çoklu RFQ teklif karşılaştırmaları için üretilen yapılandırılmış AI analiz sonuçlarını saklar.
- **Temel Alanlar:** `ID`, `AnalysisScope` (`SupplierDocument` | `QuoteDocument` | `RFQComparison`), `EntityType`, `EntityID`, `DocumentID` (opsiyonel), `RFQID` (opsiyonel), `Status` (`Queued` | `Completed` | `Failed` | `ValidationError`), `ExtractedDataJSON`, `MissingInformationJSON`, `InconsistenciesJSON`, `PriceAnomaliesJSON`, `RiskScore`, `RiskIndicatorsJSON`, `RecommendationSummary`, `ModelInformation`, `PromptVersion`, `CreatedAt`, `CompletedAt`.
- **Veri Bütünlüğü:** AI çıktısı CAP katmanında şema doğrulamasından geçmeden kaydedilmez/onaylanmaz; karar kaydı (`Approvals`) yerine geçmez.

#### `Notifications`
- **Amaç:** Kullanıcı bildirimlerini ve n8n üzerinden yürütülen çok dilli gönderim durumlarını takip eder.
- **Temel Alanlar:** `ID`, `UserID`, `EntityType`, `EntityID`, `NotificationType`, `Title`, `Message`, `Language` (`TR` | `EN` | `DE`), `Channel` (`InApp` | `Email` | `Webhook`), `IdempotencyKey`, `Status` (`Pending` | `Sent` | `Failed`), `CreatedAt`, `SentAt`.
- **Veri Bütünlüğü:** `IdempotencyKey` tekildir; n8n tekrar çağrılarında mükerrer bildirim üretilmesini engeller.

#### `AuditLogs`
- **Amaç:** Kritik güvenlik, veri ve onay işlemlerini izlenebilir ve değiştirilemez biçimde kaydeder.
- **Temel Alanlar:** `ID`, `UserID`, `UserRole`, `Action`, `EntityType`, `EntityID`, `OldValuesSummary`, `NewValuesSummary`, `CorrelationID`, `CreatedAt`.
- **Veri Bütünlüğü:** Güncellenemez/silinemez; parola, token, tam vergi/finansal gizli anahtarlar loglara yazılmaz.

---

## 4. Temel İlişkiler ve Satın Alma Süreç Zinciri

### 4.1 Satın Alma Akışı (PR → RFQ → Supplier Quote → Purchase Order)

1. **İhtiyaç Tanımı (`PurchaseRequisitions` → `PurchaseRequisitionItems`):** Yetkili kullanıcı katalogdan (`Products`/`Services`) veya serbest kalem olarak ihtiyaçlarını oluşturur; onay sonrası PR `Approved` olur.
2. **Teklif Toplama (`RFQs` → `RFQItems` & `RFQSuppliers`):** Onaylı PR kalemlerinden 1 veya N kalem için `RFQ` açılır ve `Approved` durumundaki uygun kategori tedarikçileri `RFQSuppliers` ile davet edilir.
3. **Teklif Sunumu (`SupplierQuotes` → `SupplierQuoteItems` + `Documents`):** Davetli her tedarikçi kendi `SupplierQuote` kaydını ve teklif PDF belgesini yükler. AI servisi (`AIAnalyses`) PDF'lerden kalem/fiyat çıkarımı ve çoklu teklif anomali karşılaştırması yapar.
4. **Teklif Seçimi ve Sipariş (`Approvals` → `PurchaseOrders` → `PurchaseOrderItems`):** Approver karşılaştırma ve AI bulgularını inceleyip kazanan teklifi (`Selected`) onaylar; sistem seçilen teklif kalemlerinden `PurchaseOrders` ve `PurchaseOrderItems` üretir, PO onay sonrası tedarikçiye iletilir (`Issued`).
5. **Teslimat ve Tedarikçi Değerlendirme (`PurchaseOrders` → `SupplierEvaluations`):** Sipariş teslimatından sonra gerçekleşen süre, kalite ve fiyat uyumu `SupplierEvaluations` üzerinden puanlanarak `Suppliers.OverallScore` değerini besler.

### 4.2 Tedarikçi Başvurusu ile Satın Alma İşlemleri Arasındaki İlişki

- Tedarikçi ancak `SupplierApplications` süreci `Approved` ile sonuçlanıp `Suppliers.Status = Approved` olduktan sonra `RFQSuppliers` ile teklife davet edilebilir ve adına `PurchaseOrders` düzenlenebilir.
- `Suppliers.Status = Inactive` veya `Rejected` durumuna çekildiğinde geçmiş `PurchaseOrders`, `SupplierEvaluations` ve `AuditLogs` kayıtları veri bütünlüğü için korunur; ancak yeni RFQ daveti ve yeni PO oluşturulması CAP iş kurallarıyla engellenir.

---

## 5. Durum Yönetimi ve Geçiş Kuralları

Her iş nesnesi kendi bağımsız durum makinesine sahiptir ve durumlar yalnızca CAP servis aksiyonları üzerinden değiştirilir:

- **Supplier (`Suppliers.Status`):** `Pending` → `Approved` / `Rejected`; `Approved` ↔ `Inactive`.
- **SupplierApplication (`SupplierApplications.Status`):** `Draft` → `Submitted` → `UnderReview` ↔ `AdditionalInformationRequired` → `Approved` / `Rejected` / `Cancelled`.
- **PurchaseRequisition (`PurchaseRequisitions.Status`):** `Draft` → `Submitted` → `UnderReview` ↔ `AdditionalInformationRequired` → `Approved` → `RFQCreated` → `Fulfilled` / `Closed` (veya `Rejected` / `Cancelled`).
- **RFQ (`RFQs.Status`):** `Draft` → `Published` → `Closed` → `UnderEvaluation` → `Awarded` / `Cancelled`.
- **SupplierQuote (`SupplierQuotes.Status`):** `Draft` → `Submitted` → `UnderEvaluation` → `Selected` / `NotSelected` / `Withdrawn`.
- **PurchaseOrder (`PurchaseOrders.Status`):** `Draft` → `PendingApproval` → `Approved` → `Issued` → `PartiallyDelivered` → `Delivered` → `Completed` (veya `Rejected` / `Cancelled`).

Geçersiz durum geçişleri reddedilir ve her kritik geçiş `ApprovalHistory` ile `AuditLogs`'a işlenir.

## 6. HANA ve CDS Kuralları

- Veri modelleri CDS ile tanımlanmalıdır.
- HANA hedefli derleme ve deployment yapısı hazırlanmalıdır.
- HANA'ya özgü özellikler bilinçli ve belgelenmiş şekilde kullanılmalıdır.
- Veritabanına erişim CAP katmanı üzerinden yürütülmelidir.
- Python, n8n ve LangGraph doğrudan uygulama tablolarına bağlanmamalıdır.
- Veri bütünlüğü ve transaction davranışları HANA üzerinde doğrulanmalıdır.

## 7. RAG ve Vektör Verisi

RAG sistemi için embedding ve vektör arama hedefi SAP HANA Cloud Vector Engine'dir.

İlgili veri yapılarında gerektiğinde şu metadata alanları bulunabilir:

- DocumentID
- ChunkID
- SourceReference
- Content
- Embedding
- AccessScope
- CreatedAt
- ModelInformation

Kesin CDS ve HANA veri tipleri, kullanılacak HANA Vector Engine özellikleri doğrulandıktan sonra belirlenmelidir.

Vektör verileri için ayrı bir kalıcı veritabanı eklenmeyecektir.

Kullanıcı yetkileri retrieval sürecinde korunmalıdır.

## 8. PDF Binary Depolama

Belge metadata'sı HANA üzerinde tutulacaktır.

PDF dosyasının fiziksel binary içeriği için henüz kesin bir teknoloji seçilmemiştir.

Değerlendirilecek çözümler SAP ekosistemiyle uyum, güvenlik, erişim kontrolü, maliyet ve BTP kullanılabilirliği açısından incelenecektir.

Depolama çözümü belirlenmeden uygulamaya varsayımsal bir storage servisi eklenmemelidir.

## 9. Veri Güvenliği

- Supplier yalnızca kendi verilerine erişebilmelidir.
- Approver yalnızca yetkili olduğu başvuru, satın alma ve onay kayıtlarına erişebilmelidir.
- Administrator yetkileri tanımlı kapsamda olmalıdır.
- Hassas alanlar korunmalıdır.
- Belge erişimi kontrol edilmelidir.
- Audit kayıtları korunmalıdır.
- RAG kaynak erişimi kullanıcı yetkilerine uygun olmalıdır.

## 10. HANA Erişimi Olmadan Çalışma

HANA erişimi bulunmadığında:

- CDS modelleri hazırlanabilir.
- Model ilişkileri incelenebilir.
- HANA hedefli build çıktıları üretilebilir.
- Veri modeli dokümantasyonu geliştirilebilir.
- DB'den bağımsız testler yapılabilir.

Ancak HANA'ya dağıtım, gerçek CRUD, transaction ve performans testleri tamamlanmış kabul edilmez.

Bu testler HANA Cloud erişimi sağlandığında yapılır.