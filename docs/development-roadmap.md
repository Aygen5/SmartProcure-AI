# SmartProcure AI – Development Roadmap

## 1. Geliştirme Yaklaşımı

SmartProcure AI aşamalı ve kontrollü biçimde geliştirilecektir. Detaylı, bağımlılık ve tamamlanma kriteri bazlı ana uygulama planı kök dizindeki `plan.md` dosyasında yer alır; bu doküman modüler yol haritasının özet çerçevesini tanımlar.

Her aşama tamamlanmadan sonraki aşamaya kontrolsüz geçilmemelidir.

BTP Trial erişimi bulunmadığından HANA ve BTP'ye bağımlı işlemler plan içinde korunacak, ancak gerçek erişim sağlanana kadar bekletilecektir.

Alternatif veritabanı kullanılmayacaktır.

Her aşamanın durumu şu şekilde takip edilir:

- NOT STARTED
- IN PROGRESS
- BLOCKED
- COMPLETED
- VERIFIED

COMPLETED, ilgili geliştirme işinin tamamlandığını; VERIFIED ise gerekli ortamda çalıştırılıp doğrulandığını ifade eder.

HANA veya BTP erişimi gerektiren işler erişim yokken BLOCKED olarak işaretlenmelidir.

## 2. Aşama 1 – Project Analysis and Architecture

Amaç: Projenin kapsamını, gereksinimlerini ve mimarisini kesinleştirmek.

Yapılacaklar:

- Proje amacı ve kapsamı.
- Kullanıcı rolleri.
- Fonksiyonel gereksinimler.
- Teknik gereksinimler.
- Sistem mimarisi.
- Modül sınırları.
- Veri modeli taslağı.
- API tasarımı.
- Güvenlik yaklaşımı.
- Geliştirme kuralları.
- Test stratejisi.
- Antigravity talimatları.

Çıktılar:

- Proje dokümantasyonu.
- Onaylanmış mimari.
- Geliştirme yol haritası.

Tamamlanma ölçütü:

Dokümanlar birbiriyle tutarlı olmalı ve temel mimari kararlar kesinleşmiş olmalıdır.

## 3. Aşama 2 – Development Environment and SAP Foundations

Amaç: Geliştirme ortamını ve gerekli SAP temellerini hazırlamak.

Yapılacaklar:

- Node.js ve npm kontrolü.
- Python ortamı.
- Git ve GitHub yapılandırması.
- SAP CAP CLI kurulumu.
- CDS temelleri.
- OData V4 temelleri.
- SAP HANA Cloud mimarisi.
- SAP Fiori/SAPUI5 temelleri.
- BTP ve XSUAA mimarisinin öğrenilmesi.
- Proje klasör yapısının hazırlanması.

BTP erişimi gerektiren servisler oluşturulmaz.

Çıktılar:

- Hazır geliştirme ortamı.
- Proje iskeleti.
- Temel SAP öğrenme notları.

## 4. Aşama 3 – SAP CAP and CDS Backend Foundation

Amaç: Gerçek SAP CAP ve CDS tabanlı backend yapısını oluşturmak.

Yapılacaklar:

- CAP projesinin oluşturulması.
- Proje klasörlerinin düzenlenmesi.
- CDS veri modellerinin yazılması.
- Entity ve ilişki tanımları.
- OData V4 servis tanımları.
- Servis sorumluluklarının ayrılması.
- İş kurallarının tasarlanması.
- Girdi doğrulama.
- Hata yönetimi.
- HANA hedefli build yapılandırması.
- HANA deployment çıktılarının incelenmesi.

Bu aşamada CDS modelleri ve CAP kodları hazırlanabilir.

HANA bağlantısı bulunmadığından gerçek kalıcı veri işlemleri tamamlanmış kabul edilmez.

SQLite veya başka bir alternatif veritabanıyla geliştirme yapılmaz.

Çıktılar:

- CAP backend kaynak kodu.
- CDS modelleri.
- OData servis tanımları.
- HANA hedefli build yapılandırması.

## 5. Aşama 4 – SAP HANA Cloud Integration

Amaç: CAP uygulamasını gerçek SAP HANA Cloud üzerinde çalıştırmak.

Ön koşul: HANA Cloud ve gerekli BTP erişimi.

Yapılacaklar:

- BTP hesabı ve subaccount erişiminin doğrulanması.
- HANA Cloud kullanılabilirliğinin kontrol edilmesi.
- HDI Container ve gerekli servislerin hazırlanması.
- CAP-HANA bağlantısının yapılandırılması.
- CDS modellerinin HANA'ya dağıtılması.
- Veri bütünlüğü kontrolleri.
- CRUD testleri.
- Transaction testleri.
- İlişki ve sorgu testleri.
- HANA performans incelemeleri.

Çıktılar:

- Gerçek HANA bağlantısı.
- HANA üzerinde çalışan veri modeli.
- Doğrulanmış veri işlemleri.

HANA erişimi sağlanana kadar bu aşama BLOCKED durumunda tutulur.

## 6. Aşama 5 – Authentication and Authorization

Amaç: Güvenli kullanıcı ve rol yönetimini oluşturmak.

### BTP olmadan yapılabilecekler

- Supplier, Approver ve Administrator rollerinin tanımlanması.
- CAP `@requires` ve `@restrict` anotasyonları.
- Mock kullanıcılar.
- Kayıt sahipliği kontrolleri.
- Yetkilendirme birim testleri.

### BTP erişimi sonrası yapılacaklar

- XSUAA servis yapılandırması.
- Role template tanımları.
- Role collection eşleştirmeleri.
- Gerçek token doğrulaması.
- Gerçek kullanıcı testleri.

Çıktılar:

- Geliştirilmiş CAP authorization yapısı.
- Mock ortamında test edilmiş roller.
- BTP üzerinde doğrulanmış production authentication.

## 7. Aşama 6 – Catalog ve Supplier Management Module (Modül 1)

Amaç: Ürün/hizmet katalogları, tedarikçi yaşam döngüsü ve değerlendirme/puanlama altyapısını geliştirmek.

Yapılacaklar:

- `Categories`, `Products` ve `Services` katalog modelleri ve yönetimi.
- `Suppliers`, `SupplierContacts` ve `SupplierCategories` yönetimi.
- `SupplierApplications` formu, doğrulamaları, taslak ve gönderim akışı.
- Belge metadata yönetimi (`Documents`).
- Tedarikçi değerlendirme kriterleri ve ağırlıkları (`SupplierEvaluationCriteria`: Fiyat, Kalite, Teslimat, Güvenilirlik).
- Geçmiş PO verileriyle ilişkili puanlama (`SupplierEvaluations`, `SupplierEvaluationScores`).
- Tedarikçi durumları (`Pending`, `Approved`, `Rejected`, `Inactive`) ve geçmişi.

HANA erişimi olmadan modülün kodu, servis sözleşmeleri ve DB'den bağımsız testleri hazırlanabilir.

Gerçek veri saklama, dosya depolama ve uçtan uca kalıcı veri testleri ilgili servisler hazır olduğunda tamamlanır.

## 7A. Aşama 6B – Procurement Management (PR → RFQ → Quote → PO) (Modül 2)

Amaç: Kurumsal satın alma zincirini ayrı iş nesneleri ve yaşam döngüleriyle geliştirmek.

Yapılacaklar:

- `PurchaseRequisitions` ve `PurchaseRequisitionItems` (miktar, birim, bütçe, teslimat tarihi, durum makinesi).
- Onaylı PR'den `RFQs`, `RFQItems` ve `RFQSuppliers` daveti oluşturma.
- `SupplierQuotes` ve `SupplierQuoteItems` ile tedarikçi fiyat teklifi gönderimi ve izolasyonu.
- Tekliflerin fiyat, miktar, teslimat süresi ve koşullar açısından karşılaştırılması.
- Kazanan teklif seçimi ve `PurchaseOrders` + `PurchaseOrderItems` oluşturma.
- PO yaşam döngüsü (`Draft`, `PendingApproval`, `Approved`, `Issued`, `Delivered`, `Completed`) ve satın alma geçmişi.

HANA erişimi olmadan tüm iş kuralları, durum makineleri ve izolasyon testleri birim/mock düzeyinde hazırlanabilir; kalıcı veri doğrulaması HANA erişimi sonrası yapılır.

## 8. Aşama 7 – Merkezi Approval Workflow (Modül 4)

Amaç: Tedarikçi başvurusu, satın alma talebi, teklif seçimi ve Purchase Order süreçleri için merkezi onay mekanizmasını geliştirmek.

Yapılacaklar:

- Merkezi onay kutusu (`Approvals`) ve değiştirilemez karar geçmişi (`ApprovalHistory`).
- `SupplierApplication`, `PurchaseRequisition`, `QuoteSelection` ve `PurchaseOrder` için ayrı durum geçiş kontrolleri.
- Görev ayrılığı (kendi PR/PO'sunu onaylayamama) kontrolü.
- Accept / Reject / Request More Information işlemleri.
- Değerlendirme yorumları (`Comments`) ve iç/dış görünürlük ayrımı.
- AI analiz ve fiyat anomali sonuçlarının inceleme ekranlarına bağlanması.
- Kritik işlem audit kayıtları (`AuditLogs`).

AI nihai kararı veremez.

HANA gerektiren gerçek veri işlemleri HANA erişimi sağlandığında doğrulanır.

## 9. Aşama 8 – SAP Fiori / SAPUI5 Frontend

Amaç: Üç kullanıcı rolüne ve beş ana modüle uygun kurumsal arayüz oluşturmak.

Yapılacaklar:

- Fiori tasarım yaklaşımı ve SAPUI5 proje yapısı.
- XML View, Controller, OData V4 model bağlantısı ve data binding.
- Supplier portal ekranları (profil, başvuru, belgeler, davetli RFQ'lar, teklif gönderme, PO izleme).
- Procurement operasyon ekranları (katalog, PR, RFQ, teklif karşılaştırma, PO).
- Approver ekranları (merkezi onay kutusu, AI analiz & fiyat anomali inceleme, tedarikçi puanlama).
- Administrator paneli (kullanıcı, rol, katalog, kriter ağırlıkları, audit).
- Yönetici dashboard ve raporlama/analitik ekranları.
- Responsive tasarım.

Servis bağlantısı gerektiren ekranlar için önce gerçek API sözleşmeleri kullanılmalıdır.

HANA olmadan kalıcı veri akışı doğrulanmış kabul edilmez.

## 10. Aşama 9 – Python AI Document & Quote Processing (Modül 3)

Amaç: Tedarikçi başvuru belgelerini ve fiyat teklifi PDF'lerini işleyen, çoklu teklif karşılaştıran AI servisini geliştirmek.

Yapılacaklar:

- Python proje yapısı ve FastAPI.
- PDF metin çıkarımı ve OCR entegrasyonu.
- Başvuru belgelerinden tedarikçi bilgi çıkarımı.
- Fiyat teklifi PDF'lerinden ürün/hizmet, miktar, birim fiyat, toplam fiyat, para birimi ve teslimat koşulu çıkarımı.
- Eksik bilgi, belge içi tutarsızlık ve risk göstergesi tespiti.
- Birden fazla tedarikçi teklifinin karşılaştırılması, fiyat farkı ve olağan dışı fiyat anomalisi analizi.
- AI destekli teklif değerlendirme önerileri ve yapılandırılmış JSON şemaları.
- Ollama entegrasyonu, model/prompt sürüm yönetimi ve çıktı doğrulama.
- CAP API (`AIAnalysisService`) entegrasyonu.

Çıktılar:

- AI belge ve teklif analiz servisi.
- Tanımlı Pydantic/API sözleşmeleri.
- Birim ve AI şema testleri.
- Yapılandırılmış analiz ve anomali sonuçları.

## 11. Aşama 10 – n8n Automation

Amaç: Tedarikçi, satın alma ve onay süreçlerinin bildirim ve otomasyon akışlarını geliştirmek.

Yapılacaklar:

- n8n ortamı, imzalı webhook yapısı ve CAP API entegrasyonu.
- Başvuru ve ek belge talebi bildirimleri.
- RFQ daveti, son teklif tarihi ve onay bekleyen PR/PO hatırlatmaları.
- PO oluşturuldu/iletildi bildirimleri.
- Türkçe/İngilizce/Almanca (`TR`/`EN`/`DE`) çeviri akışları.
- Zamanlanmış görevler, retry, hata yönetimi ve `IdempotencyKey` ile mükerrer işlem önleme.

n8n doğrudan HANA'ya bağlanmaz.

Gerçek CAP entegrasyon testleri gerekli servisler erişilebilir olduğunda yapılır.

## 12. Aşama 11 – LangGraph AI Workflows

Amaç: Çok adımlı belge analizi ve teklif karşılaştırma AI iş akışlarını yönetmek.

Yapılacaklar:

- LangGraph state tasarımı, node ve conditional routing yapısı.
- Başvuru belgesi analiz graph'ı.
- Teklif PDF çıkarımı → doğrulama → çoklu teklif karşılaştırma → fiyat anomali kontrolü workflow'u.
- Hata, tekrar deneme ve düşük güven durumunda insan incelemesine (human-in-the-loop) yönlendirme.
- AI işlem geçmişi ve workflow testleri.

LangGraph iş kurallarını, tedarikçi seçimini veya Approver kararını devralmaz.

## 13. Aşama 12 – RAG, Enterprise AI Assistant ve Reporting & Analytics (Modül 5)

Amaç: Kurumsal doküman asistanını ve operasyonel raporlama/analitik modülünü geliştirmek.

Yapılacaklar:

- `ReportingService` ve analitik görünümler: en uygun tedarikçiler, tedarikçi performans raporları, kategori/tedarikçi bazlı harcamalar, onay bekleyen PR/PO kuyruğu, bütçe vs. gerçekleşen takibi, AI analiz istatistikleri ve yönetici dashboard verileri.
- RAG mimarisi: doküman hazırlama, chunking, embedding, yetki bazlı retrieval, kaynak gösterimli yanıt üretimi.
- HANA Cloud Vector Engine entegrasyonu (gerçek HANA erişimi sağlandıktan sonra).

Ayrı bir kalıcı vektör veritabanı kullanılmaz.

## 14. Aşama 13 – BTP Deployment and Advanced Integration

Amaç: Uygulamayı gerçek SAP BTP ortamında dağıtmak ve son kontrolleri yapmak.

Ön koşul: BTP Trial veya uygun BTP hesabı ve gerekli servislerin erişilebilir olması.

Yapılacaklar:

- BTP subaccount kontrolü.
- Cloud Foundry ortamı.
- HANA Cloud servisleri.
- HDI Container.
- XSUAA.
- Servis binding'leri.
- MTA yapılandırması.
- Deployment.
- Environment configuration.
- Log ve hata izleme.
- CI/CD değerlendirmesi.
- Güvenlik testleri.
- Performans testleri.
- Integration ve E2E testleri.
- Son demo hazırlığı.

İleri SAP servisleri, Integration Suite, SAP AI Core ve Joule ekosistemi gibi konular ihtiyaç ve erişilebilirlik doğrultusunda ayrıca araştırılır. Bunlar temel mimarinin yerine geçmez.

## 15. Ortak Geliştirme Kuralları

Tüm aşamalarda:

- Modüler kod yapısı korunur.
- Her özellik küçük parçalara ayrılır.
- Önce mevcut yapı incelenir.
- Kullanıcı onayı olmadan büyük değişiklik yapılmaz.
- Birim ve entegrasyon testleri uygun aşamada yazılır.
- Hata yönetimi ihmal edilmez.
- Git commit'leri anlamlı ve küçük tutulur.
- Dokümantasyon güncellenir.
- HANA/BTP bağımlılıkları açıkça işaretlenir.
- Gerçek ortamda doğrulanmamış özellikler VERIFIED olarak raporlanmaz.

## 16. Proje Tamamlanma Kriterleri

Proje aşağıdaki koşullar sağlandığında tamamlanmış kabul edilir:

- Tüm ana kullanıcı rolleri (`Supplier`, `Approver`, `Administrator`) ve görev ayrılığı kuralları çalışır.
- Tedarikçi yönetimi, başvuru ve kriter bazlı puanlama süreci çalışır.
- Ürün/hizmet kataloğu ve PR → RFQ → Supplier Quote → Purchase Order zinciri çalışır.
- Çok nesneli merkezi onay iş akışı (`SupplierApplication`, `PR`, `QuoteSelection`, `PO`) ve audit logging çalışır.
- HANA üzerinde gerçek veri saklama doğrulanır.
- XSUAA authentication ve authorization doğrulanır.
- Başvuru ve teklif PDF analizi, çoklu teklif karşılaştırma ve fiyat anomali tespiti çalışır.
- n8n otomasyonları ve LangGraph workflow'ları çalışır.
- RAG ve HANA Vector Engine entegrasyonu doğrulanır.
- Reporting & Analytics dashboard'u ve harcama/performans raporları doğrulanır.
- Güvenlik ve entegrasyon testleri tamamlanır.
- BTP deployment doğrulanır ve dokümantasyon günceldir.
- Son demo uçtan uca gerçekleştirilebilir.