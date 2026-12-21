# SmartProcure AI
## AI-Powered Enterprise Procurement Management Platform

## 1. Proje Tanımı

SmartProcure AI; tedarikçi yaşam döngüsü yönetimi, satın alma talepleri (Purchase Requisition), fiyat teklifi toplama (RFQ & Supplier Quote), satın alma siparişi (Purchase Order), yapay zekâ destekli belge/teklif analizi, merkezi onay iş akışları ve operasyonel raporlamayı tek bir platformda birleştiren yapay zekâ destekli kurumsal satın alma yönetim sistemidir.

Platform; tedarikçi başvurularından satın alma siparişinin tamamlanmasına kadar tüm uçtan uca satın alma (Source-to-Order / Procurement) süreçlerini dijitalleştirmeyi, belge ve fiyat teklifi incelemelerini hızlandırmayı, onay süreçlerini izlenebilir hâle getirmeyi ve karar vericilere veriye dayalı içgörüler sunmayı hedefler.

Sistem üç temel kullanıcı rolüne sahiptir:

- Supplier
- Approver
- Administrator

Tedarikçiler sisteme başvurabilir, şirket ve yetkili bilgilerini yönetebilir, belgelerini yükleyebilir, kendilerine gönderilen fiyat teklifi taleplerine (RFQ) teklif sunabilir ve onaylanan satın alma siparişlerini (PO) takip edebilir. Approver kullanıcıları tedarikçi başvurularını, satın alma taleplerini, teklif değerlendirmelerini ve satın alma siparişlerini inceleyerek karar verebilir. Administrator ise kullanıcıları, rolleri, ürün/hizmet kataloglarını, değerlendirme kriterlerini ve sistem süreçlerini yönetebilir.

Yapay zekâ bileşenleri yalnızca başvuru belgelerini değil, fiyat teklifi PDF'lerini de analiz eder; ürün/hizmet kalemlerini ve fiyatları çıkarır, eksik/tutarsız bilgileri tespit eder, çoklu teklifleri karşılaştırır, olağan dışı fiyat anomalilerini işaretler ve karar vericilere öneri sunar. Nihai tedarikçi seçimi, satın alma onayı veya ret kararı her zaman yetkili insan kullanıcı tarafından verilir.

## 2. Projenin Amaçları

- Tedarikçi yaşam döngüsü ve başvuru süreçlerini uçtan uca dijitalleştirmek.
- Satın alma talebi (PR), teklif talebi (RFQ), tedarikçi teklifi (Supplier Quote) ve satın alma siparişi (PO) süreçlerini tek platformda bütünleştirmek.
- Ürün ve hizmet katalogları ile kategori bazlı satın alma yönetimini standartlaştırmak.
- Tedarikçileri fiyat, kalite, teslimat performansı ve güvenilirlik kriterlerine göre nesnel biçimde puanlamak.
- PDF başvuru belgelerinin ve fiyat tekliflerinin yapay zekâ ile otomatik analiz edilmesini, yapılandırılmış bilgi çıkarımını ve çoklu teklif karşılaştırmasını sağlamak.
- Fiyat farklılıklarını ve potansiyel fiyat anomalilerini tespit ederek karar vericilere yardımcı olmak.
- Çok kapsamlı onay iş akışlarını izlenebilir, yetkilendirilmiş ve denetlenebilir hâle getirmek.
- Harcama, tedarikçi performansı, bütçe ve süreç darboğazları için operasyonel raporlama ve yönetici dashboard'ları sunmak.
- Çok dilli bildirim ve otomasyon akışları sağlamak.
- Kurumsal dokümanlar üzerinde RAG tabanlı bir AI asistanı geliştirmek.
- SAP teknolojileriyle kurumsal uygulama geliştirme deneyimi kazanmak.
- Uygulamayı modüler, güvenli ve genişletilebilir bir mimariyle geliştirmek.

## 3. Kullanıcı Rolleri

### 3.1 Supplier

Tedarikçi kullanıcılarıdır.

Yetkileri:

- Kayıt olma ve sisteme giriş yapma.
- Kendi tedarikçi profilini, iletişim/yetkili kişi bilgilerini ve faaliyet kategorilerini oluşturma ve güncelleme.
- Tedarikçi başvuru formunu doldurma ve gerekli belgeleri yükleme.
- Başvuru durumunu, ek bilgi taleplerini ve başvuru geçmişini takip etme.
- Kendisine davet gönderilen RFQ (fiyat teklifi talebi) kayıtlarını görüntüleme.
- İlgili RFQ için fiyat teklifi (Supplier Quote) ve teklif belgeleri sunma.
- Kendisine iletilen onaylı Purchase Order (PO) kayıtlarını ve durumlarını görüntüleme.
- Kendisine ait değerlendirme/bildirim kayıtlarını (yetkili kapsamda) görüntüleme.

Supplier yalnızca kendi profiline, başvurularına, belgelerine, davet edildiği RFQ'lara, kendi fiyat tekliflerine ve kendi adına kesilen PO'lara erişebilir. Başka tedarikçilerin verilerini veya rakip tekliflerini göremez.

### 3.2 Approver

Satın alma ve tedarikçi süreçlerini değerlendiren/onaylayan yetkili kurumsal kullanıcıdır.

Yetkileri:

- Yetkili olduğu tedarikçi başvurularını, satın alma taleplerini (PR), RFQ teklif değerlendirmelerini ve Purchase Order (PO) kayıtlarını görüntüleme.
- Tedarikçi profillerini, performans puanlarını ve belgeleri inceleme.
- Satın alma talebi oluşturma, güncelleme ve RFQ sürecini başlatma/yönetme (yetkilendirildiği organizasyonel kapsamda; ancak kendi oluşturduğu talebi kendi onaylayamama/görev ayrılığı ilkesine tabi).
- Çoklu tedarikçi tekliflerini ve AI analiz/karşılaştırma/anomali sonuçlarını inceleme.
- Değerlendirme yorumu ekleme ve ek bilgi/belge talep etme.
- Başvurular, satın alma talepleri, teklif seçimleri ve PO'lar hakkında Accept / Reject / Request More Information kararı verme.
- Tedarikçi performans değerlendirmesi ve puanlaması yapma.
- Onay ve değerlendirme geçmişini görüntüleme.

Approver yalnızca yetkili olduğu iş nesneleri ve kapsam dâhilinde işlem yapabilir.

### 3.3 Administrator

Sistem ve ana veri yönetiminden sorumlu kullanıcıdır.

Yetkileri:

- Kullanıcıları ve uygulama rollerini görüntüleme ve yönetme.
- Tedarikçi kayıtlarını, kategorilerini ve durumlarını (ör. Inactive alma) yönetme.
- Ürün ve hizmet katalogları ile kategorileri yönetme.
- Tedarikçi değerlendirme kriterlerini ve ağırlıklarını yapılandırma.
- Approver atamalarını ve sistem yapılandırmalarını yönetme.
- Başvuru, satın alma ve onay süreçlerini izleme.
- Sistem bildirimlerini ve otomasyonları yönetme.
- Audit log kayıtlarını, harcama raporlarını ve sistem istatistiklerini inceleme.

Administrator yetkileri de açıkça tanımlanmalı ve gerekli olmadığı durumlarda sınırsız veri erişimi verilmemelidir.

## 4. Ana Modüller

Platform beş temel işlevsel modül ve bunları destekleyen platform katmanlarından oluşur:

### 4.1 Modül 1 – Supplier Management

- Tedarikçi kayıt ve başvuru süreçleri (`Pending`, `Approved`, `Rejected`, `Inactive` vb.).
- Şirket, iletişim, yetkili kişi (`SupplierContacts`) ve kategori/uzmanlık alanı bilgileri.
- Tedarikçi belge yönetimi (`SupplierDocuments` / belge metadata'sı).
- Kriter bazlı tedarikçi değerlendirme ve puanlama sistemi (fiyat, kalite, teslimat performansı, güvenilirlik).
- Geçmiş satın alma işlemleriyle ilişkili tedarikçi performans geçmişi ve işlem kayıtları.

### 4.2 Modül 2 – Procurement Management

- Ürün ve hizmet katalogları ile kategori yönetimi (`Products`, `Services`, `Categories`).
- Satın alma talepleri (`PurchaseRequisitions` ve kalemleri): miktar, birim, açıklama, tahmini bütçe, talep edilen teslimat tarihi.
- Request for Quotation (`RFQs`) süreçleri ve tedarikçi davet yönetimi (`RFQSuppliers`).
- Tedarikçi fiyat teklifleri (`SupplierQuotes` ve kalemleri), fiyat/miktar/teslimat/koşul karşılaştırması.
- Teklif değerlendirme, seçim ve Purchase Order (`PurchaseOrders` ve kalemleri) oluşturma.
- PO yaşam döngüsü ve satın alma geçmişi.

### 4.3 Modül 3 – AI Document Processing

- PDF ve izin verilen belge formatlarından metin çıkarımı ve OCR.
- Tedarikçi başvuru belgelerinin analizi ve yapılandırılmış bilgi çıkarımı.
- Fiyat teklifi belgelerinden tedarikçi, ürün/hizmet, miktar, birim fiyat, toplam fiyat, para birimi ve teslimat koşullarının çıkarılması.
- Eksik veya tutarsız bilgilerin belirlenmesi.
- Birden fazla tedarikçi teklifinin karşılaştırılması, fiyat farklılıklarının analizi ve olağan dışı fiyat anomalilerinin işaretlenmesi.
- AI destekli teklif değerlendirme önerileri ve analiz geçmişinin saklanması.

### 4.4 Modül 4 – Approval Workflow

- Merkezi ve kontrollü çok nesneli onay mekanizması:
  - Tedarikçi başvuru onayı.
  - Satın alma talebi (PR) onayı.
  - RFQ ve tedarikçi teklif seçimi onayı.
  - Purchase Order (PO) onayı.
- Accept / Reject / Request More Information işlemleri, yorumlar ve onay geçmişi.
- İş nesnesi bazlı durum makineleri ve görev ayrılığı kontrolleri.
- Rol/kayıt bazlı yetkilendirme ve değiştirilemez audit log kayıtları.

### 4.5 Modül 5 – Reporting & Analytics

- En uygun tedarikçilerin listelenmesi ve tedarikçi performans raporları.
- Toplam, kategori bazlı ve tedarikçi bazlı satın alma harcama analizleri.
- Onay bekleyen Purchase Requisition ve Purchase Order takibi.
- Fiyat tekliflerinin karşılaştırmalı raporlanması ve satın alma süreçlerinin durum dağılımları.
- Tahmini bütçe vs. gerçekleşen harcama takibi.
- AI analiz sonuçları raporlaması ve yönetici dashboard'u.

### 4.6 Destekleyici Platform Modülleri

- **Authentication and Authorization:** Yerel mocked authentication ve BTP ortamında XSUAA entegrasyonu, rol ve kayıt bazlı erişim kontrolü.
- **Automation and Notifications:** n8n tabanlı bildirim, hatırlatma ve TR/EN/DE çeviri otomasyonları.
- **Enterprise AI Assistant (RAG):** Kurumsal satın alma/tedarikçi dokümanları üzerinde SAP HANA Cloud Vector Engine hedefli kaynak temelli asistan.

## 5. Teknoloji Yığını

### 5.1 SAP ve Backend

- SAP Cloud Application Programming Model (CAP).
- Node.js.
- CDS (Core Data Services).
- OData V4.
- SAP HANA Cloud.
- SAP Fiori / SAPUI5.
- SAP Business Technology Platform (BTP).
- XSUAA, BTP ortamında kimlik doğrulama ve yetkilendirme için.

### 5.2 AI ve Backend Servisleri

- Python.
- FastAPI.
- Ollama.
- LangGraph.
- RAG.
- Embedding modelleri.
- SAP HANA Cloud Vector Engine.

### 5.3 Otomasyon

- n8n.
- Webhook ve API tabanlı entegrasyonlar.

### 5.4 Geliştirme Araçları

- Antigravity IDE.
- Git ve GitHub.
- Docker, ihtiyaç duyulan servislerin geliştirme ve çalıştırma ortamları için.
- REST Client veya eşdeğer HTTP test aracı.

## 6. Mimari Yaklaşım

SAP CAP, uygulamanın ana backend ve iş kuralları katmanıdır.

CDS ile veri modelleri ve servis sözleşmeleri tanımlanır. CAP, OData V4 servislerini sunar. Kalıcı ilişkisel veriler SAP HANA Cloud üzerinde tutulur.

Python/FastAPI, belge işleme ve AI analiz işlemlerini yürütür. LangGraph çok adımlı AI iş akışlarını yönetir. n8n bildirim, çeviri ve otomasyon süreçlerinde kullanılır.

Fiori/SAPUI5, kullanıcı arayüzünü oluşturur.

Servisler arasındaki iletişim tanımlı API ve sözleşmeler üzerinden gerçekleştirilir. Python, n8n ve LangGraph bileşenleri uygulamanın iş veritabanına doğrudan bağlanmaz.

## 7. Veri ve Depolama İlkeleri

SAP HANA Cloud, projenin tek kalıcı ilişkisel veritabanıdır.

SQLite, PostgreSQL, MongoDB veya başka bir alternatif kalıcı veritabanı kullanılmayacaktır.

Tedarikçi profilleri, başvurular, iletişim kişileri, değerlendirme kriterleri/puanları, ürün ve hizmet katalogları, satın alma talepleri (PR), RFQ'lar, tedarikçi fiyat teklifleri (Supplier Quotes), satın alma siparişleri (PO), onaylar, yorumlar, belge metadata'sı, AI analiz sonuçları, bildirimler ve audit kayıtları HANA üzerinde modellenir.

RAG için vektör saklama ve benzerlik arama hedefi SAP HANA Cloud Vector Engine'dir.

PDF dosyalarının fiziksel binary içeriğinin saklanacağı servis henüz kesinleştirilmemiştir. Bu konu SAP-native depolama seçenekleri değerlendirilerek ayrı bir mimari kararla belirlenecektir.

## 8. BTP Erişimi ve Geliştirme Kısıtları

BTP Trial erişimi bulunmadığı sürece HANA Cloud ve BTP servislerine bağlı gerçek entegrasyonlar gerçekleştirilemez.

Bu dönemde:

- CAP ve CDS kodları hazırlanabilir.
- OData servis tanımları geliştirilebilir.
- İş kuralları yazılabilir.
- Yerel mocked kullanıcılarla rol kontrolleri test edilebilir.
- HANA'dan bağımsız birim testleri yapılabilir.
- AI, otomasyon ve arayüz bileşenleri geliştirilebilir.
- HANA ve BTP yapılandırmaları hazırlanabilir.

Ancak HANA üzerinde gerçek veri işlemleri, gerçek XSUAA doğrulaması ve BTP deployment işlemleri erişim sağlanana kadar tamamlanmış kabul edilmez.

HANA yerine geçici veritabanı kullanılmaz.

## 9. Temel Mimari İlkeler

- Modüler ve sürdürülebilir kod yapısı.
- Sorumlulukların açık biçimde ayrılması.
- CAP'in iş kuralları ve veri erişimi için merkezi katman olması.
- Tek kalıcı ilişkisel veritabanı olarak SAP HANA Cloud.
- Servisler arası kontrollü API iletişimi.
- Rol ve kayıt bazlı yetkilendirme.
- Güvenli belge işleme.
- AI çıktılarının doğrulanması.
- İnsan onayının korunması.
- Hata yönetimi ve audit kayıtları.
- Test edilebilir ve genişletilebilir tasarım.
- Gerçekleştirilmemiş entegrasyonların tamamlanmış gibi gösterilmemesi.

## 10. Geliştirme Yaklaşımı

Proje aşamalı olarak geliştirilecektir.

Her aşamada:

1. İlgili gereksinimler incelenir.
2. Mimari ve teknik plan hazırlanır.
3. Kullanıcı onayı alınır.
4. Kodlama gerçekleştirilir.
5. Testler çalıştırılır.
6. Sonuçlar raporlanır.
7. Dokümantasyon güncellenir.
8. Git commit oluşturulur.

HANA veya BTP erişimi gerektiren adımlar, erişim sağlanana kadar BLOCKED olarak işaretlenir.

Bir özelliğin kodunun yazılmış olması, gerçek ortamda çalıştığının doğrulandığı anlamına gelmez.