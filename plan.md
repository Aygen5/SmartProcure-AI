# SmartProcure AI – Ana Geliştirme Planı (`plan.md`)

## 1. Planın Amacı ve Temel Kurallar

Bu doküman, **SmartProcure AI (AI-Powered Enterprise Procurement Management Platform)** projesinin başından sonuna kadar hangi teknik bağımlılıklarla, hangi sırayla ve hangi doğrulama ölçütleriyle geliştirileceğini tanımlayan ana uygulama yol haritasıdır.

Plan aşağıdaki değiştirilemez proje kurallarına dayanır:

- **Tek Kalıcı İlişkisel Veritabanı:** SAP HANA Cloud. SQLite, PostgreSQL, MongoDB veya MySQL gibi geçici ya da alternatif kalıcı veritabanları kesinlikle kullanılmaz.
- **Tek Vektör Arama Hedefi:** SAP HANA Cloud Vector Engine. Ayrı kalıcı vektör veritabanı eklenmez.
- **Merkezî İş Katmanı:** SAP CAP (Node.js) + CDS + OData V4. Python, LangGraph ve n8n doğrudan HANA tablolarına bağlanmaz; yalnızca tanımlı CAP API'leri üzerinden iletişim kurar.
- **İnsan Kararı İlkesi:** AI çıktıları (belge çıkarımı, teklif karşılaştırma, fiyat anomali tespiti, RAG önerileri) destekleyicidir; nihai tedarikçi seçimi, onay veya ret kararını yalnızca yetkili `Approver` verir.
- **BTP / HANA Erişim Ayrımı:** Mevcut durumda SAP BTP Trial Cockpit erişimi (Global Account) bulunmamaktadır. HANA/BTP gerektirmeyen geliştirme ve statik/birim/mock doğrulamalar **Faz 1–14** arasında yürütülür; gerçek HANA Cloud, XSUAA, HANA Vector Engine ve BTP dağıtımı gerektiren işlemler **`BLOCKED`** statüsüyle son ana bölüm olan **BTP Trial Cockpit Erişimi Sağlandığında Yapılacaklar** kapsamına ayrılmıştır.
- **Mock Auth ve XSUAA Geçiş İlkesi (ÇOK ÖNEMLİ):** Mock Auth bir ürün özelliği değildir; yalnızca BTP erişimimiz olmadığı dönemde geliştirmeye ve teste devam edebilmek için kullanılan kontrollü bir test yöntemidir. Mock Auth ile yazılan tüm yetkilendirme kuralları, gerçek XSUAA'ya geçerken **tek satır iş mantığı değiştirmeden** yeniden kullanılacak şekilde (`req.user`, `@requires`, `@restrict` üzerinden) tasarlanır; iki ayrı yetkilendirme sistemi asla yazılmaz.
- **Sadelik ve Netlik İlkesi (TÜM FAZLAR İÇİN):** Karmaşık, aşırı soyutlanmış veya gereksiz kodlar yazılmaz. Her dosya ve fonksiyon sade, net, tek amaçlı ve kolay anlaşılır tutulur; spagetti kod kesinlikle oluşturulmaz.
- **Durum Disiplini:** Bir fazın kodlanmış olması `COMPLETED` anlamına gelir; gerçek HANA/BTP ortamı gerektiren bileşenler gerçek ortamda çalıştırılıp doğrulanmadıkça `VERIFIED` olarak işaretlenmez.

---

## 2. Fazlar Arası Bağımlılık Özeti

```text
Faz 0 (Dokümantasyon & Onay)
  └─> Faz 1 (Geliştirme Ortamı & Proje İskeleti)
        └─> Faz 2 (CAP Çekirdeği & Kapsamlı CDS Veri Modeli + HANA Build)
              └─> Faz 3 (Mock Auth, XSUAA Hazırlığı, Yetkilendirme & Audit Altyapısı)
                    ├─> Faz 4 (Katalog & Supplier Management + Puanlama)
                    │     └─> Faz 5 (Procurement: Purchase Requisition & RFQ)
                    │           └─> Faz 6 (Procurement: Supplier Quote & Purchase Order)
                    │                 └─> Faz 7 (Merkezi Approval Workflow & Durum Makineleri)
                    │                       ├─> Faz 8 (DocumentService & Python/FastAPI + Ollama AI)
                    │                       │     └─> Faz 9 (Çoklu Teklif Karşılaştırma, Anomali & LangGraph)
                    │                       ├─> Faz 10 (n8n Otomasyon, Çeviri & Bildirimler)
                    │                       ├─> Faz 11 (SAP Fiori / SAPUI5 Arayüzü)
                    │                       └─> Faz 12 (Reporting & Analytics Modülü)
                    │                             └─> Faz 13 (RAG & AI Asistan Uygulama Hazırlığı)
                    │                                   └─> Faz 14 (BTP-Öncesi Güvenlik & Regresyon Doğrulaması)
                    │                                         └─> [BTP Erişimi Sonrası] Faz 15–19 (HANA, Vector Engine, XSUAA, Deployment & VERIFIED)
```

---

## 3. Geliştirme Fazları (BTP / HANA Erişimi Olmadan Yapılabilir Fazlar)

---

### [x] Faz 0 – Proje Kapsamının Genişletilmesi, Dokümantasyon Hizalama ve Onay ✅ TAMAMLANDI

- **Fazın Amacı:** 5 ana işlevsel modülü (`Supplier Management`, `Procurement Management`, `AI Document Processing`, `Approval Workflow`, `Reporting & Analytics`) kapsayacak şekilde tüm teknik dokümantasyonu ve ana geliştirme planını tutarlı hâle getirmek.
- **Yapılacak İşler:**
  - `docs/` altındaki tüm mimari, gereksinim, veri modeli, API, güvenlik, test, kural ve öğrenme dokümanlarını güncellemek.
  - Kök dizinde `plan.md` dosyasını oluşturmak.
  - PDF binary depolama gibi kararlaştırılmamış konuları açık karar olarak işaretlemek.
- **İşlerin Kendi İçindeki Sırası:**
  1. Mevcut dokümanların ve kuralların analizi.
  2. Kapsam, gereksinim ve mimari dokümanlarının güncellenmesi.
  3. Veri modeli (`database-design.md`), API (`api-design.md`) ve güvenlik (`security.md`) tasarımlarının hizalanması.
  4. Yol haritası, kurallar, test stratejisi, öğrenme notları ve `AGENTS.md` güncellemesi.
  5. `plan.md` oluşturulması ve tüm dosyalar arası tutarlılık denetimi.
- **Oluşturulacak / Güncellenecek Dosyalar:** `docs/*.md` (11 dosya), `plan.md`.
- **Kullanılacak Teknolojiler:** Markdown, Mimari & Veri Modelleme Tasarımı.
- **Ön Koşullar:** Mevcut dokümantasyonun incelenmiş olması.
- **Tamamlanma Kriterleri:** 12 doküman arasında varlık, servis, rol, kural ve BTP bağımlılığı çelişkisi kalmaması ve kullanıcı onayı alınması.
- **Test ve Doğrulama Adımları:** Çapraz doküman tutarlılık kontrolü (manuel inceleme).
- **BTP / HANA Erişim Bağımlılığı:** Yok.

---

### [x] Faz 1 – Geliştirme Ortamı, Araç Zinciri ve Modüler Proje İskeleti Kurulumu ✅ TAMAMLANDI

- **Fazın Amacı:** SAP CAP, Python/FastAPI, SAPUI5, Ollama, n8n ve Git geliştirme ortamlarını hazırlamak ve temiz bir monorepo/klasör iskeleti kurmak.
- **Yapılacak İşler:**
  - Node.js, npm, `@sap/cds-dk` (SAP CAP CLI), Python (venv), Git ve `.gitignore` kontrollerini yapmak.
  - Proje klasör yapısını oluşturmak (`db/`, `srv/`, `app/`, `ai-service/`, `automation/n8n/`, `tests/`, `.env.example`).
  - CAP `package.json` başlangıç yapılandırmasını oluşturmak (alternatif DB paketi eklemeden!).
  - Python servisi için `pyproject.toml` / `requirements.txt` temelini hazırlamak.
  - İlk öğrenme notlarını kaydetmek.
- **İşlerin Kendi İçindeki Sırası:**
  1. Kurulu araçların ve sürümlerin doğrulanması (Node.js, npm, cds CLI, Python, Git).
  2. Kök proje klasör yapısının ve `.gitignore` / `.env.example` şablonlarının oluşturulması.
  3. `cds init` veya kontrollü `package.json` kurulumu (SQLite paketleri olmadan).
  4. `ai-service/` Python sanal ortam ve FastAPI temel iskeletinin kurulması.
  5. İlk temel sağlık kontrolü (`cds --version`, Python import kontrolü).
- **Oluşturulacak / Güncellenecek Dosyalar:** `package.json`, `.cdsrc.json`, `.gitignore`, `.env.example`, `db/`, `srv/`, `app/`, `ai-service/`, `docs/learning-notes.md`.
- **Kullanılacak Teknolojiler:** Node.js, npm, SAP CAP CLI, Python, Git.
- **Ön Koşullar:** Faz 0 kullanıcı onayı.
- **Tamamlanma Kriterleri:** Araç zinciri çalışıyor, klasör sınırları ayrılmış, alternatif DB bağımlılığı eklenmemiş ve hassas dosya koruması `.gitignore` ile sağlanmış olmalı.
- **Test ve Doğrulama Adımları:** `cds version`, `python --version`, Git status ve `.gitignore` kontrolü (`PASS` yalnızca çalıştırılan kontroller için).
- **BTP / HANA Erişim Bağımlılığı:** Yok.

---

### [x] Faz 2 – SAP CAP Çekirdeği, Kapsamlı CDS Veri Modeli ve HANA Hedefli Build ✅ TAMAMLANDI

- **Fazın Amacı:** Tüm 5 modülü kapsayan veri modelini SAP CDS ile tanımlamak, HANA hedefli derleme (`cds build`) yapılandırmasını hazırlamak ve veri modeli bütünlüğünü statik olarak doğrulamak.
- **Yapılacak İşler:**
  - Ortak CDS `aspect` ve tiplerini tanımlamak (`cuid`, `managed`, durum enum'ları, para birimi/miktar tipleri, katalog ortak `aspect`'i).
  - Kimlik ve yetki modellerini yazmak (`Users`, `Roles`, `UserRoles`).
  - Tedarikçi yönetimi modellerini yazmak (`Suppliers`, `SupplierApplications`, `SupplierContacts`, `SupplierCategories`, `SupplierEvaluationCriteria`, `SupplierEvaluations`, `SupplierEvaluationScores`).
  - Katalog modellerini yazmak (`Categories`, `Products`, `Services`).
  - Satın alma zinciri modellerini yazmak (`PurchaseRequisitions`, `PurchaseRequisitionItems`, `RFQs`, `RFQItems`, `RFQSuppliers`, `SupplierQuotes`, `SupplierQuoteItems`, `PurchaseOrders`, `PurchaseOrderItems`).
  - Platform/çapraz kesen modelleri yazmak (`Documents`, `Approvals`, `ApprovalHistory`, `Comments`, `AIAnalyses`, `Notifications`, `AuditLogs`).
  - HANA hedefli `cds add hana` yapılandırmasını hazırlamak ve derleme çıktılarını (`gen/db`) incelemek.
- **İşlerin Kendi İçindeki Sırası:**
  1. `db/schema/common.cds` (ortak tipler, enum'lar, aspect'ler).
  2. `db/schema/identity.cds` (`Users`, `Roles`, `UserRoles`).
  3. `db/schema/catalog.cds` (`Categories`, `Products`, `Services`).
  4. `db/schema/supplier.cds` (`Suppliers`, `SupplierApplications`, `SupplierContacts`, `SupplierCategories`, `SupplierEvaluation*`).
  5. `db/schema/procurement.cds` (`PurchaseRequisitions*`, `RFQs*`, `SupplierQuotes*`, `PurchaseOrders*`).
  6. `db/schema/platform.cds` (`Documents`, `Approvals`, `ApprovalHistory`, `Comments`, `AIAnalyses`, `Notifications`, `AuditLogs`).
  7. `db/index.cds` ve HANA hedefli `cds compile` / `cds build` doğrulaması.
- **Oluşturulacak / Güncellenecek Dosyalar:** `db/index.cds`, `db/schema/*.cds`, `package.json` (`cds.requires.db` HANA hedefi).
- **Kullanılacak Teknolojiler:** SAP CAP, SAP CDS, SAP HANA Cloud (hedef derleme).
- **Ön Koşullar:** Faz 1 tamamlanmış olmalı.
- **Tamamlanma Kriterleri:** Tüm entity'ler ve ilişkiler derleniyor, `cds compile` ve HANA hedefli `cds build` hatasız tamamlanıyor; SQLite kullanılmıyor.
- **Test ve Doğrulama Adımları:** CDS sözdizimi derleme testi (`cds compile db/`), HANA hedefli artifact üretim kontrolü (`cds build --production`), OData/HANA CSN doğrulaması. *(Gerçek HANA CRUD testleri bu fazda `BLOCKED` olarak işaretlenir.)*
- **BTP / HANA Erişim Bağımlılığı:** Kısmi — HANA hedefli CDS derlemesi yapılabilir; ancak HANA'ya gerçek deploy ve kalıcı veri testleri BTP/HANA erişimi bekler (`BLOCKED`).

---

### [x] Faz 3 – Kimlik Doğrulama (Mock Auth + XSUAA Hazırlığı), Yetkilendirme ve Audit Altyapısı ✅ TAMAMLANDI

- **Fazın Amacı:** Üç temel rol (`Supplier`, `Approver`, `Administrator`) için CAP servis katmanında yetkilendirme, kayıt sahipliği, görev ayrılığı (Segregation of Duties) ve değiştirilemez `AuditLogs` yazma altyapısını kurmak; üretim için `xs-security.json` şablonunu hazırlamak.
- **Yapılacak İşler:**
  - `UserService` CDS tanımını ve handler'ını yazmak.
  - Yerel test için CAP mocked authentication kullanıcılarını (`supplier1`, `supplier2`, `approver1`, `approver2`, `admin1`) tanımlamak.
  - CDS `@requires` ve `@restrict` şablonlarını tüm servis sınırlarına uyarlamak.
  - Ortak yetkilendirme yardımcılarını yazmak (`assertSupplierOwnership`, `assertApproverAssignment`, `assertSegregationOfDuties`).
  - Merkezi `AuditLogger` yardımcı modülünü ve `CorrelationID` izleme mekanizmasını oluşturmak.
  - `cds add xsuaa` ile `xs-security.json` (Role Template & Scope taslakları) dosyasını hazırlamak.
- **İşlerin Kendi İçindeki Sırası:**
  1. Ortak hata formatı ve `AuditLogger` yardımcısının yazılması.
  2. Rol/kayıt bazlı erişim ve görev ayrılığı yardımcı fonksiyonlarının yazılması.
  3. `srv/user-service.cds` ve `srv/user-service.js` uygulanması.
  4. Mock kullanıcı yapılandırması ve `xs-security.json` taslağının oluşturulması.
  5. DB'den bağımsız birim ve mock yetkilendirme testlerinin yazılması.
- **Oluşturulacak / Güncellenecek Dosyalar:** `srv/user-service.cds`, `srv/user-service.js`, `srv/lib/auth-helpers.js`, `srv/lib/audit-logger.js`, `srv/lib/errors.js`, `xs-security.json`, `.cdsrc.json`.
- **Kullanılacak Teknolojiler:** SAP CAP, Node.js, CDS Annotations, CAP Mocked Auth, XSUAA (`xs-security.json`).
- **Ön Koşullar:** Faz 2 tamamlanmış olmalı.
- **Tamamlanma Kriterleri:** Rol matrisi ve SoD kontrolleri birim testlerinden geçiyor; `AuditLogger` hassas verileri maskeliyor; `xs-security.json` geçerli sözdizimine sahip.
- **Test ve Doğrulama Adımları:** Mock kullanıcılarla birim/yetki testleri (yetkisiz erişim, çapraz supplier izolasyonu, kendi kaydını onaylayamama). *(Gerçek XSUAA JWT doğrulaması `BLOCKED`.)*
- **BTP / HANA Erişim Bağımlılığı:** Kısmi — Yerel mock auth ile geliştirme/test yapılır; gerçek XSUAA servis instance, token doğrulama ve Role Collection testleri BTP erişimi bekler (`BLOCKED`).

---

### [x] Faz 4 – Ürün/Hizmet Kataloğu ve Supplier Management Modülü (Modül 1) ✅ TAMAMLANDI

- **Fazın Amacı:** Katalog ana verilerini (`Categories`, `Products`, `Services`), tedarikçi profili/iletişim/başvuru yaşam döngüsünü ve kriter bazlı tedarikçi puanlama sistemini CAP servisleri olarak geliştirmek.
- **Yapılacak İşler:**
  - `ProductCatalogService` CDS ve handler'ını geliştirmek (kategori döngü kontrolü, SKU/ServiceCode tekilliği, fiyat doğrulamaları).
  - `SupplierService` CDS ve handler'ını geliştirmek:
    - Tedarikçi profili, `SupplierContacts`, `SupplierCategories` yönetimi.
    - `SupplierApplications` oluşturma, güncelleme, gönderme ve `Pending`/`Approved`/`Rejected`/`Inactive` durum kuralları.
    - `SupplierEvaluationCriteria` yönetimi (aktif kriter ağırlıkları toplamı = %100 kontrolü: Fiyat, Kalite, Teslimat, Güvenilirlik).
    - `SupplierEvaluations` ve `SupplierEvaluationScores` ile ağırlıklı puan hesaplama ve `Suppliers.OverallScore` güncelleme mantığı.
- **İşlerin Kendi İçindeki Sırası:**
  1. `srv/catalog-service.cds` ve `srv/catalog-service.js`.
  2. `srv/supplier-service.cds` ve tedarikçi profil/iletişim/kategori handler'ları.
  3. Tedarikçi başvuru gönderme ve doğrulama kuralları.
  4. Değerlendirme kriterleri (%100 ağırlık kuralı) ve ağırlıklı puan hesaplama motoru.
  5. Birim testleri ve OData `$metadata` üretimi doğrulaması.
- **Oluşturulacak / Güncellenecek Dosyalar:** `srv/catalog-service.cds`, `srv/catalog-service.js`, `srv/supplier-service.cds`, `srv/supplier-service.js`, `srv/lib/supplier-scoring.js`, `tests/unit/supplier.test.js`, `tests/unit/catalog.test.js`.
- **Kullanılacak Teknolojiler:** SAP CAP, Node.js, CDS, OData V4.
- **Ön Koşullar:** Faz 2 ve Faz 3 tamamlanmış olmalı.
- **Tamamlanma Kriterleri:** Katalog ve tedarikçi iş kuralları, puanlama formülü ve Supplier sahiplik kontrolleri birim testlerden geçiyor.
- **Test ve Doğrulama Adımları:** Kriter ağırlık toplamı hata testi, ağırlıklı skor hesaplama birim testleri, `Supplier` çapraz erişim reddi testi, OData metadata derleme kontrolü.
- **BTP / HANA Erişim Bağımlılığı:** Gerçek HANA üzerinde kalıcı kayıt ve sorgu testleri `BLOCKED`.

---

### [x] Faz 5 – Procurement Management Çekirdeği: Purchase Requisition & RFQ Süreçleri (Modül 2 – Bölüm 1) ✅ TAMAMLANDI

- **Fazın Amacı:** Satın alma talebi (`PurchaseRequisitions`) ve teklif isteme (`RFQs`, `RFQSuppliers`) servislerini ayrı iş nesneleri ve bağımsız durum makineleriyle geliştirmek.
- **Yapılacak İşler:**
  - `PurchaseRequisitionService` geliştirilmesi: kalem ekleme, katalogdan veya serbest kalemden tutar hesaplama, tahmini bütçe/tarih doğrulaması, taslaktan `Submitted` durumuna geçiş.
  - `RFQService` geliştirilmesi: yalnızca `Approved` durumundaki PR'dan RFQ oluşturma, `RFQItems` eşleme, yalnızca `Suppliers.Status = Approved` olan tedarikçileri `RFQSuppliers` olarak davet etme, `publishRFQ`, `closeRFQ` kuralları.
  - Supplier görünümünde yalnızca davet edildiği RFQ özetinin açılması (diğer davetli tedarikçilerin gizlenmesi).
- **İşlerin Kendi İçindeki Sırası:**
  1. `srv/purchase-requisition-service.cds` ve handler (`PR` tutar/tarih/durum kuralları).
  2. `srv/rfq-service.cds` ve `PR -> RFQ` dönüşüm mantığı.
  3. `RFQSuppliers` onaylı tedarikçi doğrulaması ve davet yönetimi.
  4. Supplier görünüm izolasyonu ve birim testler.
- **Oluşturulacak / Güncellenecek Dosyalar:** `srv/purchase-requisition-service.cds`, `srv/purchase-requisition-service.js`, `srv/rfq-service.cds`, `srv/rfq-service.js`, `tests/unit/procurement-pr-rfq.test.js`.
- **Kullanılacak Teknolojiler:** SAP CAP, Node.js, CDS, OData V4.
- **Ön Koşullar:** Faz 4 tamamlanmış olmalı.
- **Tamamlanma Kriterleri:** Onaysız PR'dan RFQ açılamıyor; `Pending`/`Rejected`/`Inactive` tedarikçi RFQ'ya davet edilemiyor; PR tutar hesapları doğru çalışıyor.
- **Test ve Doğrulama Adımları:** Geçersiz PR durumu geçişi testleri, onaylı olmayan tedarikçi davet reddi testi, Supplier RFQ gizlilik testi.
- **BTP / HANA Erişim Bağımlılığı:** Gerçek HANA kalıcı veri testleri `BLOCKED`.

---

### [x] Faz 6 – Procurement Management Devamı: Supplier Quote & Purchase Order Süreçleri (Modül 2 – Bölüm 2) ✅ TAMAMLANDI

- **Fazın Amacı:** Davetli tedarikçilerin fiyat teklifi vermesini (`SupplierQuoteService`), tekliflerin karşılaştırılmasını ve seçilen tekliften `PurchaseOrder` (`PurchaseOrderService`) oluşturulmasını sağlayarak `PR → RFQ → Quote → PO` zincirini tamamlamak.
- **Yapılacak İşler:**
  - `SupplierQuoteService` geliştirilmesi: yalnızca davetli (`RFQSuppliers`) ve son teslim tarihi geçmemiş açık RFQ'lar için teklif oluşturma/güncelleme/gönderme/geri çekme; kalem ve toplam tutar hesaplama; sıkı `Supplier` veri izolasyonu.
  - `RFQService` içinde teklif karşılaştırma görünümü (`compareQuotes`: fiyat, teslimat süresi, tedarikçi skoru, PR tahmini bütçe farkı) ve kazanan teklif seçim önerisi (`proposeWinningQuote`).
  - `PurchaseOrderService` geliştirilmesi: onaylı teklif seçiminden `PurchaseOrders` + `PurchaseOrderItems` üretimi, PO onayına gönderim, `issuePO`, teslimat/kısmi teslimat kaydı (`recordDelivery`), `completePO` ve geçmiş PO verisinin tedarikçi puanlamasıyla ilişkilendirilmesi.
- **İşlerin Kendi İçindeki Sırası:**
  1. `srv/supplier-quote-service.cds` ve handler (davet + deadline + toplam fiyat + izolasyon kuralları).
  2. `RFQService` karşılaştırma ve kazanan teklif önerisi aksiyonları.
  3. `srv/purchase-order-service.cds` ve `Quote -> PO` üretim + teslimat yaşam döngüsü.
  4. Zincirleme iş kuralı ve izolasyon birim testleri.
- **Oluşturulacak / Güncellenecek Dosyalar:** `srv/supplier-quote-service.cds`, `srv/supplier-quote-service.js`, `srv/rfq-service.js` (güncelleme), `srv/purchase-order-service.cds`, `srv/purchase-order-service.js`, `tests/unit/quote-po.test.js`.
- **Kullanılacak Teknolojiler:** SAP CAP, Node.js, CDS, OData V4.
- **Ön Koşullar:** Faz 5 tamamlanmış olmalı.
- **Tamamlanma Kriterleri:** Tedarikçi yalnızca davetli olduğu RFQ'ya teklif verebiliyor ve rakip teklifi göremiyor; PO yalnızca onaylı tedarikçi ve onaylı teklif seçimi üzerinden üretilebiliyor.
- **Test ve Doğrulama Adımları:** Süresi geçmiş RFQ teklif reddi, rakip teklif okuma engeli, Quote→PO tutar/miktar tutarlılığı testleri.
- **BTP / HANA Erişim Bağımlılığı:** Gerçek HANA kalıcı veri ve transaction testleri `BLOCKED`.

---

### Faz 7 – Merkezi Approval Workflow ve Çok Nesneli Durum Makineleri (Modül 4)

- **Fazın Amacı:** `SupplierApplication`, `PurchaseRequisition`, `QuoteSelection` ve `PurchaseOrder` nesnelerinin onay süreçlerini tek merkezî `ApprovalService` altında ancak birbirine karışmayan ayrı durum makineleriyle yönetmek.
- **Yapılacak İşler:**
  - Merkezi durum geçiş tablosu / state-machine modülü (`srv/lib/state-machines.js`) oluşturmak (her iş nesnesi için geçerli `from -> to` geçiş haritası).
  - `ApprovalService` CDS ve handler'ını geliştirmek: `getPendingApprovals`, `approve`, `reject`, `requestAdditionalInformation`, `addComment`, `getApprovalHistory`.
  - Görev ayrılığı (SoD) kontrolünü her karar işleminde zorunlu kılmak.
  - `Comments` (`Internal` vs `SupplierVisible`) görünürlük filtresini ve otomatik `ApprovalHistory` + `AuditLogs` kaydını bağlamak.
- **İşlerin Kendi İçindeki Sırası:**
  1. 4 iş nesnesi için merkezi state-machine doğrulayıcısının yazılması.
  2. `srv/approval-service.cds` ve `srv/approval-service.js` uygulanması.
  3. Onay sonrası ilgili iş nesnesi durumunun kontrollü güncellenmesi (ör. Application Approved → Supplier Approved; QuoteSelection Approved → Quote Selected; PO Approved → Issue hazır).
  4. `Comments` ve `ApprovalHistory` append-only koruması.
  5. Kapsamlı durum geçişi, SoD ve yetki birim testleri.
- **Oluşturulacak / Güncellenecek Dosyalar:** `srv/lib/state-machines.js`, `srv/approval-service.cds`, `srv/approval-service.js`, `tests/unit/approval-workflow.test.js`.
- **Kullanılacak Teknolojiler:** SAP CAP, Node.js, CDS, OData V4.
- **Ön Koşullar:** Faz 4, Faz 5 ve Faz 6 tamamlanmış olmalı.
- **Tamamlanma Kriterleri:** 4 iş nesnesinin tüm geçerli/geçersiz geçişleri test edilmiş; SoD ihlalleri reddediliyor; `ApprovalHistory` değiştirilemiyor.
- **Test ve Doğrulama Adımları:** Geçersiz durum atlama reddi testleri (`Draft -> Approved` engeli vb.), iç yorum gizliliği testi, SoD testi.
- **BTP / HANA Erişim Bağımlılığı:** Gerçek HANA transaction bütünlüğü testleri `BLOCKED`.

---

### Faz 8 – Belge Metadata Yönetimi (`DocumentService`) ve Python/FastAPI + Ollama AI Belge & Teklif İşleme Servisi (Modül 3 – Bölüm 1)

- **Fazın Amacı:** Belge metadata ve güvenlik kontrollerini CAP tarafında kurmak; Python/FastAPI + Ollama servisi ile hem tedarikçi başvuru PDF'lerini hem de fiyat teklifi PDF'lerini yapılandırılmış JSON'a dönüştürmek.
- **Yapılacak İşler:**
  - `DocumentService` CDS ve handler'ını yazmak (izin verilen MIME/uzantı, dosya boyutu sınırı, güvenli dosya adı temizleme, sahiplik/yetki kontrolü, `StorageReference` soyutlaması).
  - `AIAnalysisService` CDS ve handler'ını yazmak (Python servisi istemcisi, timeout/retry, Pydantic/JSON şema doğrulama, `AIAnalyses` kaydı).
  - `ai-service/` altında FastAPI uygulamasını kurmak:
    - PDF metin çıkarımı (ör. PyMuPDF/pdfplumber) + taranmış belgeler için OCR hattı.
    - Prompt injection'a karşı doküman içeriğini izole eden prompt şablonları.
    - Ollama istemcisi ile yapılandırılmış çıkarım: başvuru belgesi çıkarımı + fiyat teklifi çıkarımı (tedarikçi, ürün/hizmet, miktar, birim fiyat, toplam fiyat, para birimi, teslimat süresi/koşulları).
    - Eksik alan ve belge içi matematiksel tutarsızlık (ör. `miktar * birim fiyat != satır toplamı`) kontrolleri.
- **İşlerin Kendi İçindeki Sırası:**
  1. `srv/document-service.cds` ve `srv/document-service.js` (binary storage soyutlamasıyla).
  2. `ai-service/` Pydantic şemaları (`QuoteExtractionResult`, `SupplierDocAnalysisResult`) ve FastAPI endpoint'leri (`/documents/extract`, `/analysis/supplier-document`, `/analysis/quote-document`).
  3. PDF çıkarım + OCR + Ollama yapılandırılmış çıkarım katmanı.
  4. `srv/ai-analysis-service.cds` / `.js` ile CAP–Python sözleşme entegrasyonu (AI yanıt şema doğrulaması ve hata yönetimi dâhil).
  5. Örnek PDF fixture'ları ile Python ve CAP birim/sözleşme testleri.
- **Oluşturulacak / Güncellenecek Dosyalar:** `srv/document-service.*`, `srv/ai-analysis-service.*`, `ai-service/app/main.py`, `ai-service/app/schemas/*.py`, `ai-service/app/extractors/*.py`, `ai-service/app/llm/*.py`, `ai-service/tests/*.py`.
- **Kullanılacak Teknolojiler:** SAP CAP, Python, FastAPI, Pydantic, Ollama, PDF/OCR kütüphaneleri.
- **Ön Koşullar:** Faz 7 tamamlanmış olmalı.
- **Tamamlanma Kriterleri:** Python servisi doğrudan HANA'ya bağlanmadan CAP sözleşmesiyle çalışıyor; geçersiz dosya/JSON reddediliyor; AI çıktısı onay statülerini değiştiremiyor.
- **Test ve Doğrulama Adımları:** Geçerli/bozuk/boş/OCR gerektiren/boyut aşan/izin verilmeyen dosya testleri; JSON şema uyum testleri; CAP–Python mock/lokal kontrat testleri.
- **BTP / HANA Erişim Bağımlılığı:** Gerçek PDF binary depolama servisi entegrasyonu (açık karar sonuçlanınca) ve HANA kalıcı kayıt testleri `BLOCKED`.

---

### Faz 9 – Çoklu Teklif Karşılaştırma, Fiyat Anomali Analizi ve LangGraph Çok Adımlı İş Akışları (Modül 3 – Bölüm 2)

- **Fazın Amacı:** Aynı RFQ'daki birden fazla tedarikçi teklifini karşılaştıran, fiyat farklarını ve olağan dışı fiyat anomalilerini tespit eden LangGraph tabanlı çok adımlı AI iş akışlarını geliştirmek.
- **Yapılacak İşler:**
  - LangGraph state şeması, node'lar ve conditional edge'lerin tasarlanması:
    - Belge/teklif analizi graph'ı (`extract -> ocr_if_needed -> parse_fields -> validate_math -> check_missing -> assess_risk -> human_review_flag`).
    - Çoklu teklif karşılaştırma & anomali graph'ı (`normalize_quotes -> align_items_currencies -> compare_prices_delivery -> detect_anomalies -> generate_recommendation -> validate_output`).
  - Fiyat anomali tespiti kuralları ve istatistiksel/LLM destekli kontroller (ör. medyan/ortalama teklif fiyatından aşırı sapma, PR tahmini bütçe veya katalog referans fiyatına göre aşırı yüksek/düşük teklif).
  - `AIAnalysisService` üzerinden `requestRFQComparisonAnalysis` akışının bağlanması.
  - Düşük güven skorunda veya hata/timeout durumunda insan incelemesine güvenli düşüş (graceful degradation).
- **İşlerin Kendi İçindeki Sırası:**
  1. Tekil belge analiz LangGraph akışının uygulanması.
  2. Çoklu teklif normalizasyon ve fiyat anomali tespit mantığının yazılması.
  3. Çoklu teklif karşılaştırma LangGraph akışının (`POST /analysis/rfq-compare`) uygulanması.
  4. CAP `AIAnalysisService` entegrasyonu ve öneri metinlerinin Approver inceleme yapısına bağlanması.
  5. LangGraph graph geçişleri, anomali tespiti ve kesinti/retry testleri.
- **Oluşturulacak / Güncellenecek Dosyalar:** `ai-service/app/workflows/*.py`, `ai-service/app/analysis/comparator.py`, `ai-service/app/analysis/anomaly.py`, `srv/ai-analysis-service.js`, `ai-service/tests/test_workflows.py`.
- **Kullanılacak Teknolojiler:** Python, FastAPI, LangGraph, Ollama, SAP CAP.
- **Ön Koşullar:** Faz 8 tamamlanmış olmalı.
- **Tamamlanma Kriterleri:** LangGraph state geçişleri ve conditional routing testlerden geçiyor; fiyat anomalileri yapılandırılmış JSON ile işaretleniyor; AI asla otomatik teklif seçimi yapmıyor.
- **Test ve Doğrulama Adımları:** Çoklu teklif anomali senaryo testleri (aşırı düşük/yüksek fiyat, farklı para birimi/teslimat), geçersiz AI çıktısı/timeout testleri, human-in-the-loop yönlendirme testleri.
- **BTP / HANA Erişim Bağımlılığı:** HANA üzerinde kalıcı analiz kaydı doğrulaması `BLOCKED`.

---

### Faz 10 – n8n Otomasyon, Çok Dilli (TR/EN/DE) Çeviri ve Bildirim Entegrasyonları

- **Fazın Amacı:** `NotificationService` ile n8n arasında güvenli, idempotent webhook ve API otomasyonlarını kurarak bildirim, hatırlatma ve TR/EN/DE çeviri akışlarını çalıştırmak.
- **Yapılacak İşler:**
  - `NotificationService` CDS ve handler'ını yazmak (`IdempotencyKey` kontrolü, webhook imza doğrulama, gönderim durumu güncelleme).
  - n8n workflow şablonlarını JSON olarak hazırlamak (`automation/n8n/`):
    - Başvuru alındı / ek bilgi talebi / onay-ret bildirimi akışı.
    - RFQ daveti ve son teklif tarihi yaklaşan tedarikçiler için zamanlanmış hatırlatma akışı.
    - Onay bekleyen PR/PO SLA hatırlatma akışı ve PO iletildi bildirimi.
    - Türkçe / İngilizce / Almanca (`TR` / `EN` / `DE`) içerik çeviri akışı.
    - Retry ve Error Workflow yapılandırması.
- **İşlerin Kendi İçindeki Sırası:**
  1. `srv/notification-service.cds` ve `srv/notification-service.js` (`IdempotencyKey` + webhook doğrulaması).
  2. n8n webhook ve CAP callback sözleşmelerinin tanımlanması.
  3. Bildirim, hatırlatma ve TR/EN/DE çeviri n8n workflow'larının oluşturulması.
  4. Retry, timeout, yetkisiz webhook reddi ve mükerrer çağrı testleri.
- **Oluşturulacak / Güncellenecek Dosyalar:** `srv/notification-service.cds`, `srv/notification-service.js`, `automation/n8n/*.json`, `tests/unit/notification.test.js`.
- **Kullanılacak Teknolojiler:** SAP CAP, Node.js, n8n, Webhook / REST API.
- **Ön Koşullar:** Faz 7 tamamlanmış olmalı.
- **Tamamlanma Kriterleri:** n8n hiçbir şekilde HANA'ya bağlanmıyor; aynı `IdempotencyKey` ile ikinci bildirim oluşturulmuyor; yetkisiz webhook istekleri reddediliyor.
- **Test ve Doğrulama Adımları:** Geçerli/geçersiz webhook payload testi, yetkisiz webhook reddi, mükerrer çağrı idempotency testi, TR/EN/DE çeviri çıktı testi.
- **BTP / HANA Erişim Bağımlılığı:** HANA üzerinde kalıcı bildirim logu doğrulaması `BLOCKED`.

---

### Faz 11 – SAP Fiori / SAPUI5 Kurumsal Kullanıcı Arayüzü

- **Fazın Amacı:** Tüm 5 modülü ve 3 kullanıcı rolünü kapsayan, OData V4 servislerine bağlanan modüler SAP Fiori / SAPUI5 arayüzlerini geliştirmek.
- **Yapılacak İşler:**
  - `app/` altında Fiori/SAPUI5 proje yapısını, routing'i, OData V4 model tanımlarını ve rol bazlı launchpad/navigasyon yapısını kurmak.
  - **Supplier Portalı:** Profil, iletişim kişileri, başvuru formu, belge metadata listesi, davetli RFQ'lar, fiyat teklifi giriş/gönderme ekranı, gelen PO listesi, bildirimler.
  - **Procurement & Approver Ekranları:** Katalog tarama, PR oluşturma/listeleme, RFQ yönetimi ve teklif karşılaştırma matrisi (AI çıkarımı + fiyat anomali uyarılarıyla), PO oluşturma/teslimat takibi, merkezi Onay Kutusu (Approve / Reject / Request More Info / Yorum), Tedarikçi Değerlendirme/Puanlama ekranı.
  - **Administrator Ekranları:** Kullanıcı/rol yönetimi, ürün/hizmet katalog yönetimi, değerlendirme kriter/ağırlık yönetimi, audit log görüntüleme.
  - **Dashboard & Analitik Ekranları:** Faz 12 `ReportingService` sözleşmesine bağlanan KPI ve grafik/tablo görünümleri.
- **İşlerin Kendi İçindeki Sırası:**
  1. Ortak UI5 shell, i18n (TR/EN/DE hazırlığı), routing ve OData V4 `manifest.json` altyapısı.
  2. Supplier Portalı görünümleri (`XML View` + `Controller`).
  3. Procurement operasyon ekranları (`PR`, `RFQ`, `Teklif Karşılaştırma`, `PO`).
  4. Merkezi Approval ve Tedarikçi Değerlendirme ekranları (AI analiz görünümü dâhil).
  5. Administrator yönetim ekranları ve Dashboard görünümleri.
- **Oluşturulacak / Güncellenecek Dosyalar:** `app/webapp/manifest.json`, `app/webapp/view/*.xml`, `app/webapp/controller/*.js`, `app/webapp/i18n/*.properties`, `app/webapp/Component.js`.
- **Kullanılacak Teknolojiler:** SAP Fiori, SAPUI5, XML Views, OData V4 Model.
- **Ön Koşullar:** Faz 4–7 (CAP servis sözleşmeleri) ve Faz 8–9 (AI analiz yapıları) tamamlanmış olmalı.
- **Tamamlanma Kriterleri:** Tüm ekranlar tanımlı OData V4 servis sözleşmelerine bağlı; iş kuralları ve güvenlik UI'da kopyalanmamış; responsive tasarım ve temel UI validasyonları çalışıyor.
- **Test ve Doğrulama Adımları:** UI5 build/lint kontrolleri, OData metadata binding doğrulaması, rol bazlı navigasyon/görünüm testleri. *(Gerçek HANA veri akışı doğrulaması `BLOCKED`.)*
- **BTP / HANA Erişim Bağımlılığı:** Gerçek HANA üzerinde kalıcı veri akışı ve BTP Launchpad/HTML5 Repo dağıtımı `BLOCKED`.

---

### Faz 12 – Reporting & Analytics Modülü (Modül 5)

- **Fazın Amacı:** Operasyonel satın alma, tedarikçi performansı, harcama, onay darboğazları ve AI analiz verilerinden yönetici dashboard'u ve analitik raporlar üreten `ReportingService`'i geliştirmek.
- **Yapılacak İşler:**
  - `ReportingService` CDS projeksiyonları ve analitik agregasyon handler'larını yazmak:
    - En uygun tedarikçiler sıralaması (`Suppliers.OverallScore` + kriter kırılımı).
    - Tedarikçi performans raporu (zamanında teslimat oranı, puan trendi, PO sayısı).
    - Toplam, kategori bazlı (`Categories`) ve tedarikçi bazlı harcama analizleri (`PurchaseOrders`).
    - Onay bekleyen `PurchaseRequisitions` ve `PurchaseOrders` listesi + süreç durum dağılımları.
    - Tahmini bütçe vs. gerçekleşen PO harcama sapması (`PR.EstimatedTotalAmount` vs `PO.TotalAmount`).
    - RFQ fiyat teklif karşılaştırma raporları.
    - AI analiz raporları (toplam analiz, anomali sayısı, eksik belge oranı) ve `AuditLogs` sorgulama.
  - Rol bazlı veri filtrelemesini (`Supplier` yalnızca kendi özeti, `Approver` yetkili kapsam, `Administrator` sistem geneli) uygulamak.
- **İşlerin Kendi İçindeki Sırası:**
  1. `srv/reporting-service.cds` (analitik view/projection ve function tanımları).
  2. Agregasyon ve KPI hesaplama yardımcılarının (`srv/lib/reporting-metrics.js`) yazılması.
  3. Rol bazlı rapor filtreleme ve `AuditLogs` salt-okunur erişim kuralları.
  4. Fiori Dashboard ekranlarıyla OData bağlantısının tamamlanması.
  5. Metrik hesaplama ve yetki izolasyonu birim testleri.
- **Oluşturulacak / Güncellenecek Dosyalar:** `srv/reporting-service.cds`, `srv/reporting-service.js`, `srv/lib/reporting-metrics.js`, `app/webapp/view/Dashboard*.xml`, `tests/unit/reporting.test.js`.
- **Kullanılacak Teknolojiler:** SAP CAP, CDS Views/Projections, OData V4, SAPUI5.
- **Ön Koşullar:** Faz 4–7 ve Faz 9 tamamlanmış olmalı.
- **Tamamlanma Kriterleri:** Tüm rapor metrikleri formüle edilmiş ve birim testleriyle doğrulanmış; yetkisiz kullanıcılar finansal/rakip harcama verilerini göremiyor.
- **Test ve Doğrulama Adımları:** Bütçe sapması, kategori harcaması ve en uygun tedarikçi sıralama hesaplama birim testleri; rol bazlı rapor erişim testleri. *(HANA üzerinde yüksek hacimli sorgu performansı testleri `BLOCKED`.)*
- **BTP / HANA Erişim Bağımlılığı:** Gerçek HANA analitik sorgu yürütme ve performans testleri `BLOCKED`.

---

### Faz 13 – RAG ve Kurumsal AI Asistanı (Uygulama Katmanı & Retrieval Hazırlığı)

- **Fazın Amacı:** Kurumsal satın alma politikaları, tedarikçi kılavuzları ve yetkili dokümanlar üzerinde kaynak gösterimli ve yetki kontrollü RAG asistanı uygulama akışını geliştirmek (HANA Vector Engine bağlantısı hariç).
- **Yapılacak İşler:**
  - Kurumsal doküman hazırlama, chunking ve metadata (`DocumentID`, `ChunkID`, `SourceReference`, `AccessScope`, `ModelInformation`) üretim modülünü yazmak.
  - Embedding üretim katmanını (Ollama / seçilen lokal embedding modeli) yazmak.
  - Vector Store soyutlama arayüzü (Repository/Adapter pattern) tanımlamak — yalnızca **SAP HANA Cloud Vector Engine** adaptörü hedeflenir; başka kalıcı vektör veritabanı eklenmez!
  - Retrieval sonrası kaynak referansı ekleme, kaynakta olmayan bilgide halüsinasyon engelleme ("bilgi bulunamadı" yanıtı) ve `AccessScope` yetki filtresi mantığını uygulamak.
  - CAP `AIAnalysisService.askAssistant` endpoint'ini Python `/rag/query` ile bağlamak.
- **İşlerin Kendi İçindeki Sırası:**
  1. Chunking ve `AccessScope` metadata üretim hattı.
  2. Embedding istemcisi ve HANA Vector Engine soyut arayüzü (mock/in-memory test arayüzü yalnızca birim test için; kalıcı alternatif DB yok).
  3. Grounded generation + kaynak atfı prompt yapısı.
  4. CAP `askAssistant` entegrasyonu ve RAG güvenlik/halüsinasyon birim testleri.
- **Oluşturulacak / Güncellenecek Dosyalar:** `ai-service/app/rag/chunker.py`, `ai-service/app/rag/embedder.py`, `ai-service/app/rag/vector_store_hana.py` (iskelet/kontrat), `ai-service/app/rag/retriever.py`, `srv/ai-analysis-service.js`, `ai-service/tests/test_rag.py`.
- **Kullanılacak Teknolojiler:** Python, FastAPI, Ollama, LangGraph, SAP CAP, (Hedef: SAP HANA Cloud Vector Engine).
- **Ön Koşullar:** Faz 8 ve Faz 9 tamamlanmış olmalı.
- **Tamamlanma Kriterleri:** Chunking, embedding formatı, `AccessScope` filtreleme mantığı ve kaynak atfı testlerden geçiyor; ayrı kalıcı vektör DB eklenmemiş.
- **Test ve Doğrulama Adımları:** Chunking tutarlılığı, kaynak dışı sorularda reddetme testi, yetki kapsamı filtreleme birim testleri. *(Gerçek vektör saklama ve HANA Vector Engine benzerlik araması `BLOCKED`.)*
- **BTP / HANA Erişim Bağımlılığı:** **Doğrudan bağımlı** — Gerçek vektör saklama, benzerlik araması ve RAG entegrasyon doğrulaması BTP/HANA erişimi sağlanana kadar `BLOCKED`.

---

### Faz 14 – BTP-Öncesi Kapsamlı Doğrulama, Güvenlik Sertleştirme ve Regresyon Testleri

- **Fazın Amacı:** BTP ve HANA Cloud erişimi açılmadan önce yerel olarak doğrulanabilecek tüm CAP iş kurallarını, Python AI servislerini, n8n akışlarını, UI build'lerini ve güvenlik senaryolarını eksiksiz test edip raporlamak.
- **Yapılacak İşler:**
  - Tüm modüller için birim testlerini, mocked authorization testlerini, API sözleşme testlerini ve AI şema/precision testlerini koşmak.
  - Güvenlik taraması ve kontrol listesi doğrulaması (hardcoded secret yok, hassas log yok, input validation tam, prompt injection önlemleri yerinde, SoD çalışıyor).
  - HANA hedefli `cds build --production` ve MTA hazırlık kontrollerini yapmak.
  - Tüm test sonuçlarını `PASS` / `FAIL` / `BLOCKED` / `NOT RUN` statüleriyle net raporlamak.
- **İşlerin Kendi İçindeki Sırası:**
  1. CAP ve Node.js tüm birim + mock yetkilendirme testlerinin çalıştırılması.
  2. Python/FastAPI, LangGraph ve RAG birim/şema testlerinin çalıştırılması.
  3. n8n webhook/idempotency testleri ve Fiori UI5 lint/build kontrolü.
  4. Güvenlik kontrol listesi denetimi ve `docs/` güncelliğinin doğrulanması.
  5. BTP erişimini bekleyen tüm `BLOCKED` maddelerin test raporunda listelenmesi.
- **Oluşturulacak / Güncellenecek Dosyalar:** `tests/integration-contracts/*.js`, `docs/testing-strategy.md` (güncel rapor şablonu), test sonuç raporu.
- **Kullanılacak Teknolojiler:** Node.js test runner / Jest / CAP test araçları, Pytest, UI5 Tooling, SAP CAP CLI.
- **Ön Koşullar:** Faz 1–13 tamamlanmış olmalı.
- **Tamamlanma Kriterleri:** HANA/BTP gerektirmeyen tüm testler `PASS`; bilinen hata/açık bug kalmamış; HANA/BTP bağımlı tüm maddeler dürüstçe `BLOCKED` olarak işaretlenmiş olmalı.
- **Test ve Doğrulama Adımları:** Tam regresyon paketi çalıştırma ve çıktı raporu üretme.
- **BTP / HANA Erişim Bağımlılığı:** HANA, XSUAA, Vector Engine ve gerçek E2E testleri bu aşamada `BLOCKED` olarak kalır.

---

## 4. BTP Trial Cockpit Erişimi Sağlandığında Yapılacaklar

> [!IMPORTANT]
> Bu bölümdeki işlemlerin tamamı şu anda **SAP BTP Trial Cockpit / Global Account erişimi bulunmadığı için `BLOCKED`** durumundadır. Erişim sağlandığında aşağıdaki fazlar **sırasıyla** yürütülmeden hiçbir modül `VERIFIED` olarak işaretlenmeyecektir.

---

### Faz 15 (BTP-1) – BTP Global Account, Subaccount ve Cloud Foundry Ortam Kontrolü

- **Fazın Amacı:** BTP Trial hesabı erişimini doğrulamak, Cloud Foundry ortamını, Entitlements (kota) haklarını ve CLI oturumunu kurmak.
- **Yapılacak İşler ve Sırası:**
  1. SAP BTP Cockpit'e giriş yapıp Global Account ve Trial Subaccount durumunu doğrulamak.
  2. Entitlements bölümünden **SAP HANA Cloud**, **SAP HANA Schemas & HDI Containers** ve **Authorization and Trust Management Service (XSUAA)** kotalarını kontrol etmek / tanımlamak.
  3. Cloud Foundry ortamını etkinleştirmek, `org` ve `space` yapılandırmasını oluşturmak.
  4. Yerel ortamda `cf login` ve BTP CLI oturumunu doğrulamak.
- **Oluşturulacak / Güncellenecek Dosyalar:** BTP ortam notları, `docs/learning-notes.md`.
- **Kullanılacak Teknolojiler:** SAP BTP Cockpit, Cloud Foundry CLI (`cf`), BTP CLI.
- **Ön Koşullar:** Faz 14 tamamlanmış ve aktif BTP Trial Cockpit hesabı erişilebilir olmalı.
- **Tamamlanma Kriterleri:** Subaccount, CF space ve gerekli service plan entitlements aktif ve CLI üzerinden erişilebilir olmalı.
- **Test ve Doğrulama Adımları:** `cf target`, `cf marketplace` çıktılarında `hana` ve `xsuaa` servislerinin görülmesi.
- **BTP / HANA Erişim Bağımlılığı:** %100 BTP erişimi gerektirir (`BLOCKED`).

---

### Faz 16 (BTP-2) – SAP HANA Cloud Instance, HDI Container, CDS Dağıtımı ve Gerçek Veri Doğrulaması

- **Fazın Amacı:** Faz 2'de hazırlanan CDS veri modellerini gerçek SAP HANA Cloud üzerine dağıtmak ve tüm 5 modülün gerçek kalıcı veri işlemlerini doğrulamak.
- **Yapılacak İşler ve Sırası:**
  1. BTP Cockpit üzerinden SAP HANA Cloud instance'ını oluşturmak ve çalışır (`Running`) duruma getirmek (gerekirse IP/uygulama erişim ayarlarını yapmak).
  2. HDI Container servis instance'ını (`hana` / `hdi-shared`) oluşturmak ve CAP uygulamasına bağlamak (`cds bind` / CF service binding).
  3. `cds deploy --to hana` ile tüm tablo, view ve ilişkileri HANA Cloud'a dağıtmak.
  4. SAP HANA Database Explorer / SQL üzerinden tabloların ve constraint'lerin oluştuğunu doğrulamak.
  5. Tüm entity grupları için gerçek CRUD, foreign key, transaction rollback, eşzamanlılık ve analitik sorgu performans testlerini koşmak.
- **Oluşturulacak / Güncellenecek Dosyalar:** `default-env.json` (yalnızca yerel güvenli test, `.gitignore` içinde!), `db/` (gerekli HANA-özgü ince ayarlar), HANA entegrasyon test raporları.
- **Kullanılacak Teknolojiler:** SAP HANA Cloud, HDI Container, SAP CAP (`cds deploy`), SAP HANA Database Explorer.
- **Ön Koşullar:** Faz 15 tamamlanmış olmalı.
- **Tamamlanma Kriterleri:** Tüm tablolar HANA üzerinde oluşturulmuş, tüm CRUD, transaction ve ilişki testleri gerçek HANA üzerinde `PASS` almış olmalı.
- **Test ve Doğrulama Adımları:** `testing-strategy.md` Bölüm 6'daki tüm HANA Database Tests maddelerinin gerçek ortamda çalıştırılması.
- **BTP / HANA Erişim Bağımlılığı:** %100 BTP ve HANA Cloud erişimi gerektirir (`BLOCKED`).

---

### Faz 17 (BTP-3) – SAP HANA Cloud Vector Engine Entegrasyonu ve Yetki Bazlı RAG Doğrulaması

- **Fazın Amacı:** Faz 13'te hazırlanan RAG akışını gerçek **SAP HANA Cloud Vector Engine** ile bağlamak, kesin `REAL_VECTOR` kolon tipini ve yetki kontrollü benzerlik aramasını doğrulamak.
- **Yapılacak İşler ve Sırası:**
  1. HANA Cloud instance'ında Vector Engine desteğini (`REAL_VECTOR`, `COSINE_SIMILARITY` vb.) doğrulamak.
  2. RAG doküman chunk ve embedding tablosunu kesin HANA tip tanımıyla HANA'ya dağıtmak.
  3. `ai-service/app/rag/vector_store_hana.py` adaptörünü CAP/kontrollü erişim katmanı üzerinden HANA Vector Engine sorgularıyla bağlamak (doğrudan yetkisiz tablo erişimi kuralını koruyarak veya CAP servis katmanında vektör erişimini tutarak).
  4. Gerçek embedding ekleme, benzerlik araması, kaynak atfı ve `AccessScope` yetki kısıtlama testlerini gerçekleştirmek.
- **Oluşturulacak / Güncellenecek Dosyalar:** `db/schema/rag.cds` (vektör tipleri), `srv/ai-analysis-service.js`, `ai-service/app/rag/vector_store_hana.py`.
- **Kullanılacak Teknolojiler:** SAP HANA Cloud Vector Engine, SAP CAP, Python/FastAPI, Embedding Modelleri.
- **Ön Koşullar:** Faz 16 tamamlanmış olmalı.
- **Tamamlanma Kriterleri:** Vektör saklama ve similarity retrieval HANA Vector Engine üzerinde çalışıyor; yetkisiz kullanıcıya doküman parçası dönmüyor.
- **Test ve Doğrulama Adımları:** `testing-strategy.md` Bölüm 12'deki tüm RAG testlerinin gerçek HANA Vector Engine üzerinde çalıştırılıp `PASS` alması.
- **BTP / HANA Erişim Bağımlılığı:** %100 HANA Cloud erişimi gerektirir (`BLOCKED`).

---

### Faz 18 (BTP-4) – XSUAA Kimlik Doğrulama, Role Collection ve PDF Binary Depolama Entegrasyonu

- **Fazın Amacı:** Yerel mock authentication yerine gerçek XSUAA servisini devreye almak ve kesinleştirilecek SAP-native PDF binary depolama çözümünü bağlamak.
- **Yapılacak İşler ve Sırası:**
  1. `xs-security.json` yapılandırmasını gözden geçirip BTP üzerinde XSUAA servis instance'ı oluşturmak.
  2. BTP Cockpit'te `Supplier`, `Approver` ve `Administrator` Role Collection'larını oluşturup test kullanıcılarına atamak.
  3. CAP servislerini XSUAA JWT token doğrulamasına bağlamak (`NODE_ENV=production` / BTP profili; mock auth kapalı).
  4. Kararlaştırılan PDF binary depolama çözümünü (ör. SAP Document Management Service / SAP Object Store — ön karar sonrası) `DocumentService` ile entegre etmek.
  5. Gerçek JWT token'larla rol, sahiplik, SoD ve dosya yükleme/indirme güvenlik testlerini çalıştırmak.
- **Oluşturulacak / Güncellenecek Dosyalar:** `xs-security.json`, `srv/document-service.js` (gerçek storage adaptörü), `mta.yaml`.
- **Kullanılacak Teknolojiler:** SAP XSUAA, JWT, SAP CAP, Seçilen SAP-native Depolama Servisi.
- **Ön Koşullar:** Faz 16 tamamlanmış ve PDF binary depolama mimari kararı kesinleşmiş olmalı.
- **Tamamlanma Kriterleri:** Gerçek XSUAA token olmadan korumalı endpoint'lere erişilemiyor; tüm 3 rolün BTP üzerindeki gerçek token'ları beklenen yetkilerle çalışıyor; PDF yükleme/indirme erişim kontrolüyle çalışıyor.
- **Test ve Doğrulama Adımları:** Geçerli/geçersiz/süresi dolmuş JWT testleri, çapraz rol ve çapraz supplier sızma testleri, gerçek dosya upload/download güvenlik testleri.
- **BTP / HANA Erişim Bağımlılığı:** %100 BTP erişimi gerektirir (`BLOCKED`).

---

### Faz 19 (BTP-5) – MTA Yapılandırması, BTP Dağıtımı, Gerçek Ortam E2E Testleri ve Final Doğrulama (`VERIFIED`)

- **Fazın Amacı:** Uygulamayı MTA (Multi-Target Application) olarak paketleyip SAP BTP Cloud Foundry ortamına dağıtmak; güvenlik, performans ve uçtan uca (E2E) testleri tamamlayarak projeyi `VERIFIED` durumuna getirmek.
- **Yapılacak İşler ve Sırası:**
  1. `mta.yaml` dosyasını oluşturmak (`cds add mta` ve servis binding'leri: HANA HDI, XSUAA, App Router / Destination / HTML5 Repo).
  2. `mbt build` ile `.mtar` paketini üretmek ve `cf deploy` ile BTP'ye dağıtmak.
  3. Python AI servisi ve n8n bağlantıları için güvenli BTP Destination / servis iletişim kimlik doğrulamasını ve environment değişkenlerini yapılandırmak.
  4. Gerçek ortamda güvenlik testleri, yük/performans kontrolleri ve log/hata izleme (`cf logs` / Application Logging) doğrulamasını yapmak.
  5. `testing-strategy.md` Bölüm 14'teki Senaryo A (Tedarikçi Katılım & Puanlama) ve Senaryo B (PR → RFQ → Quote → PO → Değerlendirme) uçtan uca testlerini gerçek ortamda çalıştırmak.
  6. Tüm dokümantasyonu güncelleyip final demo hazırlığını tamamlamak.
- **Oluşturulacak / Güncellenecek Dosyalar:** `mta.yaml`, `xs-app.json` (App Router), BTP environment yapılandırmaları, final test raporu, `docs/*.md`.
- **Kullanılacak Teknolojiler:** SAP MTA (`mbt`), Cloud Foundry (`cf deploy`), SAP Approuter, SAP CAP, SAP HANA Cloud, XSUAA, Fiori, Python/FastAPI, LangGraph, n8n.
- **Ön Koşullar:** Faz 16, Faz 17 ve Faz 18 tamamlanmış olmalı.
- **Tamamlanma Kriterleri:** Uygulama BTP üzerinde kesintisiz çalışıyor; tüm E2E, güvenlik, entegrasyon ve performans testleri gerçek ortamda `PASS` almış; `development-roadmap.md` içindeki tüm tamamlanma kriterleri `VERIFIED` statüsüne geçmiş olmalı.
- **Test ve Doğrulama Adımları:** Tam E2E Senaryo A & B, güvenlik sızma/izolasyon testleri, AI & n8n uçtan uca entegrasyon testi, performans/timeout kontrolü.
- **BTP / HANA Erişim Bağımlılığı:** %100 BTP ve HANA Cloud erişimi gerektirir (`BLOCKED`).

---

## 5. Henüz Karar Verilmemiş / Araştırılacak Açık Teknik Konular

Aşağıdaki konular varsayımla karara bağlanmayacak; ilgili faza gelindiğinde kullanıcıyla değerlendirilip netleştirilecektir:

1. **PDF Binary Fiziksel Depolama Çözümü:** Belge metadata'sı kesin olarak SAP HANA Cloud'da (`Documents`) tutulacaktır. PDF binary dosyalarının fiziksel saklanması için SAP-native seçenekler (SAP Document Management Service, SAP Object Store veya BTP üzerinde kontrollü alternatifler) maliyet, BTP Trial kullanılabilirliği ve güvenlik açısından Faz 8/Faz 18 öncesinde netleştirilecektir.
2. **BTP Trial Bölgesi ve Service Plan Uygunluğu:** BTP Trial hesabı açıldığında hangi bölgede (`us10`, `eu10` vb.) HANA Cloud, Vector Engine ve XSUAA kotalarının aktif olduğu doğrulanacaktır.
3. **Ollama Yerel Model Seçimi ve Donanım Uyumu:** Başvuru ve fiyat teklifi PDF'lerinden yapılandırılmış JSON çıkarımı ile TR/EN/DE belge analizi için hangi Ollama modelinin (`qwen2.5`, `llama3.1`, `mistral` vb.) ve embedding modelinin (`nomic-embed-text`, `bge-m3` vb.) kullanılacağı Faz 8'de yerel donanım ve doğruluk testleriyle belirlenecektir.
4. **Python AI Servisi & n8n Barındırma Modeli (Yerel vs. BTP Hibrit):** Geliştirme boyunca Python/FastAPI, Ollama ve n8n yerel Docker/yerel süreç olarak çalışacaktır; BTP dağıtımı aşamasında (Faz 19) BTP CF runtime, güvenli tünel/bağlantı veya bulut barındırma stratejisi netleştirilecektir.
5. **XSUAA Alt Rol Ayrıştırması (`Buyer/Requester`):** Şu anda gereksiz rol çoğaltmasını önlemek için 3 ana rol (`Supplier`, `Approver`, `Administrator`) korunmuş ve görev ayrılığı (SoD) kuralı eklenmiştir. İleride BTP XSUAA aşamasında talep açan (`Requester/Buyer`) ile onaylayan (`Approver`) yetkilerinin ayrı Role Template'lere bölünmesi gerekirse kullanıcı onayıyla ayrıştırılabilir.

