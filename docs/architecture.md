# SmartProcure AI – System Architecture

## 1. Mimari Genel Bakış

SmartProcure AI, SAP teknolojilerini merkezine alan modüler bir kurumsal satın alma ve tedarikçi yönetim platformudur.

Ana uygulama katmanı SAP CAP ve Node.js üzerinde çalışır. Veri modelleri CDS ile tanımlanır ve servisler OData V4 üzerinden sunulur. Kalıcı ilişkisel veri katmanı SAP HANA Cloud'dur.

Fiori/SAPUI5 kullanıcı arayüzü CAP servisleriyle iletişim kurar.

Python/FastAPI AI servisi tedarikçi belgeleri ile fiyat teklifi PDF'lerinin işlenmesi, yapılandırılmış bilgi çıkarımı, çoklu teklif karşılaştırması ve fiyat anomali analizlerini gerçekleştirir. LangGraph çok adımlı AI analiz ve teklif değerlendirme iş akışlarını yönetir. n8n bildirim, hatırlatma, çeviri ve webhook tabanlı otomasyon süreçlerinde kullanılır.

## 2. Mimari Katmanlar

### 2.1 Presentation Layer

Teknoloji: SAP Fiori / SAPUI5

Sorumluluklar:

- Supplier arayüzü (profil, başvuru, belgeler, davetli RFQ'lar, teklif gönderimi, PO takibi).
- Approver arayüzü (başvuru, PR, teklif karşılaştırma, PO onay ve tedarikçi değerlendirme ekranları).
- Procurement operasyon ekranları (katalog, satın alma talebi, RFQ, teklif ve PO yönetimi).
- Administrator arayüzü (kullanıcı, rol, katalog, kriter yönetimi ve audit izleme).
- Dashboard ve raporlama/analitik ekranları.
- AI analiz, fiyat farkı ve anomali sonuçlarının sunulması.

Arayüz, iş kurallarını kendi içinde tekrar uygulamamalıdır. Kritik doğrulama ve yetkilendirme CAP tarafında gerçekleştirilmelidir.

### 2.2 Application and Business Layer

Teknoloji: SAP CAP / Node.js

Sorumluluklar:

- OData V4 servisleri ve modüler servis sınırları.
- Tüm temel iş nesnelerinin yönetimi (Supplier, Catalog, PR, RFQ, Supplier Quote, PO, Approval, Reporting).
- Satın alma ve tedarikçi iş kuralları (puanlama hesapları, bütçe/kalem tutar kontrolleri, durum makineleri).
- Merkezi çok nesneli onay süreçleri.
- Kullanıcı, rol ve kayıt bazlı yetkilendirme (Supplier izolasyonu dâhil).
- Belge metadata yönetimi ve güvenli erişim.
- AI servis çağrılarının ve sonuç doğrulamalarının koordinasyonu.
- Bildirim ve otomasyon entegrasyonları.
- Analitik veri agregasyonu ve Audit kayıtlarının oluşturulması.

CAP, uygulamanın merkezi iş katmanıdır.

### 2.3 Data Layer

Teknoloji: SAP HANA Cloud

Sorumluluklar:

- Kullanıcı, rol ve yetkilendirme ilişkili uygulama verileri.
- Tedarikçi profilleri, iletişim kişileri, başvurular, kategoriler ve değerlendirme puanları.
- Ürün ve hizmet katalog verileri.
- Purchase Requisition, RFQ, Supplier Quote ve Purchase Order verileri.
- Belge metadata'sı.
- Merkezi onay kayıtları, onay geçmişi ve yorumlar.
- AI analiz sonuçları, karşılaştırma ve anomali metadata'sı.
- Bildirim kayıtları ve Audit log kayıtları.
- Raporlama ve analitik için uygun ilişkisel görünümler/veri yapıları.
- RAG embedding ve vektör arama verileri.

SAP HANA Cloud projenin tek kalıcı ilişkisel veritabanıdır.

SQLite, PostgreSQL, MongoDB veya başka bir alternatif kalıcı veritabanı kullanılmayacaktır.

### 2.4 AI and Document Processing Layer

Teknoloji:

- Python.
- FastAPI.
- Ollama.
- LangGraph.
- Embedding modelleri.
- SAP HANA Cloud Vector Engine.

Sorumluluklar:

- PDF ve desteklenen belgelerden metin çıkarımı ve OCR.
- Tedarikçi başvuru belgelerinin analizi.
- Fiyat teklifi belgelerinden tedarikçi, ürün/hizmet, miktar, birim fiyat, toplam fiyat, para birimi ve teslimat koşulu çıkarımı.
- Eksik bilgi ve tutarsızlık analizi.
- Çoklu tedarikçi tekliflerinin karşılaştırılması ve fiyat farklılıklarının analizi.
- Olağan dışı fiyatların / fiyat anomalilerinin işaretlenmesi.
- Yapılandırılmış AI çıktıları ve teklif değerlendirme önerileri.
- RAG retrieval ve kaynak temelli yanıt üretimi.

AI servisi iş kurallarının sahibi değildir. Tedarikçi seçimi, satın alma onayı veya ret gibi kritik kararlar CAP üzerinden ve yetkili kullanıcı tarafından gerçekleştirilir.

### 2.5 Automation Layer

Teknoloji: n8n

Sorumluluklar:

- Bildirim akışları.
- Hatırlatmalar.
- Çok dilli içerik üretimi.
- Çeviri.
- Webhook tabanlı otomasyonlar.
- Hata ve tekrar deneme süreçleri.

n8n doğrudan HANA tablolarına erişmez. CAP API'leri ve tanımlı servis sözleşmeleri üzerinden iletişim kurar.

## 3. Ana Bileşenler Arası İletişim

### 3.1 Fiori – CAP

Fiori/SAPUI5, CAP tarafından sunulan OData V4 servislerini kullanır.

Kullanıcı işlemleri backend tarafından doğrulanır. Arayüzdeki görünürlük kontrolleri tek başına güvenlik mekanizması olarak kabul edilmez.

### 3.2 CAP – HANA

CAP, CDS modellerini temel alarak HANA üzerinde kalıcı veri işlemlerini yürütür.

HANA erişimi sağlandığında:

- HDI Container hazırlanır.
- CDS modelleri HANA'ya dağıtılır.
- Veri işlemleri test edilir.
- Transaction ve veri bütünlüğü doğrulanır.

BTP/HANA erişimi bulunmayan dönemde gerçek bağlantı veya veri işlemi varmış gibi davranılmaz.

### 3.3 CAP – Python AI Service

CAP, başvuru belgesi veya fiyat teklifi analizi ve çoklu teklif karşılaştırması gerektiğinde Python/FastAPI servisine tanımlı API üzerinden istek gönderir.

Örnek süreç (Satın Alma Teklif Analizi):

1. Supplier davet edildiği RFQ için fiyat teklifini ve teklif PDF'ini iletir.
2. CAP belge ve teklif metadata'sını kaydeder, analiz talebini oluşturur.
3. Belge erişim yöntemi doğrulanır ve Python servisine kontrollü analiz isteği gönderilir.
4. Python belgeyi işler; ürün/hizmet, miktar, fiyat ve teslimat koşullarını çıkarır.
5. Aynı RFQ için birden fazla teklif toplandığında CAP karşılaştırma/anomali analizi talep eder.
6. Yapılandırılmış analiz ve anomali sonucu CAP'e döner.
7. CAP sonucu şema ve iş kuralları yönünden doğrular ve HANA'da kayıt sürecini yönetir.
8. Approver teklif karşılaştırma ve AI analiz sonucunu görüntüler; nihai kararı verir.

Python servisi doğrudan HANA'ya bağlanmaz.

### 3.4 LangGraph – AI Service

LangGraph, AI servisindeki çok adımlı belge analizi ve teklif değerlendirme akışlarını yönetir.

Örnek adımlar:

- Belge/teklif alma ve sınıflandırma.
- Metin çıkarımı / OCR yönlendirmesi.
- Yapılandırılmış alan çıkarımı (tedarikçi, kalem, fiyat, teslimat).
- Eksik alan ve belge içi tutarsızlık kontrolü.
- Çoklu teklif karşılaştırma ve tarihsel fiyatlara göre anomali tespiti.
- Çıktı şema doğrulama ve güven kontrolü.
- İnsan incelemesine (Human-in-the-loop) yönlendirme.

LangGraph iş akışı CAP'in onay kurallarını değiştiremez veya nihai seçim yapamaz.

### 3.5 n8n – CAP

n8n, CAP tarafından sağlanan webhook ve API uç noktalarını kullanır.

Örnekler:

- Tedarikçi başvuru ve durum değişikliği bildirimleri.
- RFQ daveti ve son teklif tarihi hatırlatmaları.
- Onay bekleyen PR/PO hatırlatma otomasyonları.
- Eksik belge hatırlatması.
- Çok dilli (TR/EN/DE) içerik çeviri akışı.
- PO oluşturuldu/iletildi bildirimleri.

n8n işlemleri kimlik doğrulama, yetkilendirme, tekrar deneme ve mükerrer işlem kontrollerine uygun tasarlanmalıdır.

## 4. Temel Veri Modelleri

Genişletilmiş veri modeli beş ana modülü kapsayan şu temel varlık gruplarını içerir:

- **Kimlik ve Yetki:** `Users`, `Roles`, `UserRoles`
- **Tedarikçi Yönetimi:** `Suppliers`, `SupplierApplications`, `SupplierContacts`, `SupplierCategories`, `SupplierEvaluationCriteria`, `SupplierEvaluations`, `SupplierEvaluationScores`
- **Katalog:** `Categories`, `Products`, `Services`
- **Satın Alma Süreci:** `PurchaseRequisitions`, `PurchaseRequisitionItems`, `RFQs`, `RFQItems`, `RFQSuppliers`, `SupplierQuotes`, `SupplierQuoteItems`, `PurchaseOrders`, `PurchaseOrderItems`
- **Belge, Onay, AI ve Platform:** `Documents`, `Approvals`, `ApprovalHistory`, `Comments`, `AIAnalyses`, `Notifications`, `AuditLogs`

İlişkiler, durum makineleri ve alanlar `database-design.md` dosyasında detaylı tanımlanır.

Veri modeli geliştirme sırasında ihtiyaçlara göre genişletilebilir. Yeni entity eklenmesi mevcut sorumlulukları ve ilişkileri bozmamalıdır.

## 5. Kimlik Doğrulama ve Yetkilendirme

### 5.1 Yerel Geliştirme

Yerel geliştirme ve test ortamında CAP mocked authentication kullanılabilir.

Mock kullanıcılar:

- Supplier test kullanıcısı.
- Approver test kullanıcısı.
- Administrator test kullanıcısı.

Mock kullanıcılar yalnızca CAP rol ve erişim kurallarının geliştirilmesi ve test edilmesi içindir.

### 5.2 BTP Ortamı

BTP erişimi sağlandığında XSUAA yapılandırması ve servis bağlantısı tamamlanır.

Gerçek kullanıcı kimlik doğrulaması, token doğrulaması ve rol eşleştirmeleri BTP ortamında test edilir.

CAP tarafındaki iş kuralları ve yetkilendirme anotasyonları üretim ortamında da korunur.

## 6. HANA ve BTP Erişimi Olmadan Geliştirme

BTP Trial erişimi bulunmadığı sürece:

- CDS modelleri yazılabilir.
- CAP servisleri tanımlanabilir.
- İş kuralları geliştirilebilir.
- HANA hedefli build çıktıları hazırlanabilir.
- XSUAA yapılandırma dosyaları hazırlanabilir.
- Mock kullanıcılarla yetkilendirme testleri yapılabilir.
- DB'den bağımsız birim testleri çalıştırılabilir.

Ancak:

- Gerçek HANA bağlantısı kurulmuş sayılmaz.
- HANA üzerinde kalıcı veri işlemleri tamamlanmış sayılmaz.
- XSUAA entegrasyonu doğrulanmış sayılmaz.
- BTP deployment yapılmış sayılmaz.

HANA erişimi sağlandığında önce bağlantı ve temel entegrasyon testleri tamamlanır. Sonra veriye bağımlı modüller gerçek ortamda doğrulanır.

## 7. RAG Mimarisi

RAG sistemi kurumsal dokümanlardan bilgi alarak kaynak temelli yanıt üretir.

Planlanan süreç:

1. Yetkili kurumsal dokümanların alınması.
2. Metin çıkarımı.
3. İçeriğin anlamlı parçalara ayrılması.
4. Embedding oluşturulması.
5. Embedding ve ilgili metadata'nın HANA Vector Engine üzerinde saklanması.
6. Kullanıcı sorgusunun embedding'e dönüştürülmesi.
7. HANA üzerinde benzerlik araması.
8. Yetki kontrolünden geçmiş ilgili içeriklerin alınması.
9. LLM ile yanıt üretilmesi.
10. Yanıtta kaynakların gösterilmesi.

HANA Vector Engine gerçek erişim sağlandıktan sonra doğrulanacaktır. Bu aşamadan önce başka bir kalıcı vektör veritabanı eklenmeyecektir.

## 8. PDF ve Dosya Depolama Mimarisi

Belge metadata'sı HANA üzerinde tutulacaktır.

PDF binary içeriği için fiziksel depolama çözümü henüz belirlenmemiştir.

Değerlendirme yapılırken şu ölçütler kullanılacaktır:

- SAP ekosistemiyle uyumluluk.
- Güvenlik ve erişim kontrolü.
- CAP entegrasyonu.
- Dosya boyutu ve performans.
- Maliyet ve erişilebilirlik.
- BTP ortamında kullanılabilirlik.

Karar verilene kadar dosya saklama çözümü mimariye kesin teknoloji olarak eklenmemelidir.

## 9. Güvenlik İlkeleri

- Tüm kritik işlemler backend tarafında doğrulanmalıdır.
- Rol ve kayıt bazlı yetkilendirme uygulanmalıdır.
- Servisler arası iletişim güvenli olmalıdır.
- Dosya erişimleri kontrol edilmelidir.
- Hassas bilgiler loglanmamalıdır.
- AI çıktıları doğrulanmalıdır.
- Audit kayıtları tutulmalıdır.
- Kullanıcı yetkileri RAG retrieval aşamasında da korunmalıdır.

## 10. Dağıtım Mimarisi

Hedef üretim ortamı SAP BTP'dir.

BTP erişimi sağlandığında gerekli servisler, HANA bağlantıları, kimlik doğrulama ve deployment yapılandırmaları hazırlanacaktır.

Cloud Foundry, MTA ve ilgili BTP servislerinin kesin yapılandırması gerçek hesap ve servis kullanılabilirliği doğrulandıktan sonra yapılacaktır.

## 11. Mimari Değişiklik Kuralları

- Teknoloji yığını kullanıcı onayı olmadan değiştirilmez.
- Alternatif kalıcı veritabanı eklenmez.
- Servis sorumlulukları birbirine karıştırılmaz.
- CAP dışındaki bileşenler CAP iş kurallarını geçersiz kılamaz.
- Gerçek ortamda doğrulanmamış entegrasyonlar tamamlanmış olarak gösterilmez.
- Yeni servis veya teknoloji eklenmeden önce gereksinim ve etkisi açıklanır.