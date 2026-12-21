# SmartProcure AI – Requirements

## 1. Genel Gereksinimler

REQ-001: Sistem Supplier, Approver ve Administrator rollerini desteklemelidir.

REQ-002: Kullanıcılar yetkilerine uygun ekran ve işlemlere erişebilmelidir.

REQ-003: Sistem tedarikçi başvurularının, satın alma taleplerinin (PR), fiyat teklifi süreçlerinin (RFQ/Quote) ve satın alma siparişlerinin (PO) dijital olarak oluşturulmasını ve yönetilmesini sağlamalıdır.

REQ-004: Başvuru süreci boyunca gerçekleştirilen önemli işlemler kayıt altına alınmalıdır.

REQ-005: Sistem modüler, güvenli ve genişletilebilir bir mimariye sahip olmalıdır.

REQ-006: Kullanıcı arayüzü SAP Fiori/SAPUI5 ile geliştirilmelidir.

REQ-007: Ana backend SAP CAP ve Node.js kullanılarak geliştirilmelidir.

REQ-008: Servisler OData V4 ve gerektiğinde tanımlı REST API'ler üzerinden iletişim kurmalıdır.

REQ-009: Kalıcı ilişkisel veri saklama için yalnızca SAP HANA Cloud kullanılmalıdır.

REQ-010: SQLite, PostgreSQL, MongoDB veya başka bir alternatif kalıcı veritabanı kullanılmamalıdır.

## 2. Authentication and Authorization

REQ-011: Sistem kullanıcı kimlik doğrulamasını desteklemelidir.

REQ-012: Supplier, Approver ve Administrator rollerinin yetkileri birbirinden ayrılmalıdır.

REQ-013: Supplier yalnızca kendisine ait profil, başvuru, belge, davet edildiği RFQ, kendi fiyat teklifi ve kendi adına düzenlenen PO kayıtlarını görüntüleyebilmelidir; rakip tedarikçi tekliflerine erişememelidir.

REQ-014: Approver yalnızca yetkili olduğu tedarikçi başvuruları, satın alma talepleri, RFQ teklif değerlendirmeleri ve PO onayları üzerinde işlem yapabilmelidir.

REQ-015: Administrator, tanımlanmış yönetim yetkileri kapsamında kullanıcıları, rolleri, ürün/hizmet kataloglarını, değerlendirme kriterlerini ve sistemi yönetebilmelidir.

REQ-016: CAP servislerinde rol ve kaynak bazlı erişim kontrolleri uygulanmalıdır.

REQ-017: Yerel geliştirmede CAP mocked authentication kullanılabilir.

REQ-018: BTP ortamında gerçek kimlik doğrulama ve token doğrulama XSUAA entegrasyonu üzerinden gerçekleştirilmelidir.

REQ-019: Yerel mock kullanıcılar gerçek üretim kimlik doğrulamasının yerine geçmemelidir.

## 3. Supplier Management (Modül 1)

REQ-020: Supplier kullanıcıları şirket, iletişim ve yetkili kişi (`SupplierContacts`) bilgilerini içeren tedarikçi profili oluşturabilmelidir.

REQ-021: Supplier kullanıcıları kendi profil bilgilerini, yetkili kişilerini ve faaliyet kategorilerini güncelleyebilmelidir.

REQ-022: Tedarikçi başvuru formu doldurulabilmeli, başvuru yaşam döngüsü durumları (`Pending`, `Approved`, `Rejected`, `Inactive` vb.) yönetilebilmelidir.

REQ-023: Tedarikçi ve başvuru formları zorunlu alanları ve vergi numarası/iletişim tutarlılığını kontrol etmelidir.

REQ-024: Supplier gerekli destekleyici belgeleri başvurusuna ve profiline ekleyebilmelidir.

REQ-025: Supplier başvurusunu gönderebilmeli, başvuru durumunu ve geçmişini takip edebilmelidir.

REQ-026: Supplier kendisinden istenen ek bilgi ve belgeleri iletebilmelidir.

REQ-027: Tedarikçiler ürün ve hizmet kategorileriyle ilişkilendirilebilmelidir.

REQ-028: Sistem yapılandırılabilir kriterlere (fiyat, kalite, teslimat performansı, güvenilirlik) dayalı tedarikçi değerlendirme ve puanlama (`SupplierEvaluations`) desteklemelidir.

REQ-028A: Tedarikçi puanları geçmiş satın alma siparişleri (PO) ve teslimat/performans geçmişiyle ilişkilendirilebilmelidir.

REQ-028B: Tedarikçiye ait işlem ve değerlendirme geçmişi izlenebilir olmalıdır.

## 3A. Procurement Management (Modül 2)

REQ-029A: Sistem hiyerarşik ürün ve hizmet kategorilerini (`Categories`) ile ürün (`Products`) ve hizmet (`Services`) kataloglarını yönetebilmelidir.

REQ-029B: Yetkili kullanıcılar miktar, birim, açıklama, tahmini bütçe ve talep edilen teslimat tarihi içeren satın alma talepleri (`PurchaseRequisitions` ve `PurchaseRequisitionItems`) oluşturabilmeli ve güncelleyebilmelidir.

REQ-029C: Satın alma talepleri kendi durum yaşam döngüsüne sahip olmalı ve CAP iş kurallarıyla doğrulanmalıdır.

REQ-029D: Onaylanan satın alma talepleri için bir veya birden fazla tedarikçiye gönderilecek Request for Quotation (`RFQs`, `RFQSuppliers`) süreci başlatılabilmelidir.

REQ-029E: Davet edilen tedarikçiler ilgili RFQ için fiyat, miktar, para birimi, teslimat süresi ve koşul bilgilerini içeren fiyat teklifleri (`SupplierQuotes` ve `SupplierQuoteItems`) ve teklif PDF'leri sunabilmelidir.

REQ-029F: Sistem aynı RFQ altındaki tedarikçi tekliflerini fiyat, miktar, teslimat süresi ve ticari koşullar bazında karşılaştırabilmelidir.

REQ-029G: Değerlendirme sonucu seçilen teklif veya yetkili karar doğrultusunda Purchase Order (`PurchaseOrders` ve `PurchaseOrderItems`) oluşturulabilmelidir.

REQ-029H: Purchase Requisition, RFQ, Supplier Quote ve Purchase Order ayrı iş nesneleri olarak modellenmeli; aralarındaki referanslar ve bağımsız durum geçişleri korunmalıdır.

REQ-029I: Purchase Order yaşam döngüsü (`Draft`, `PendingApproval`, `Approved`, `Issued`, `Delivered`, `Completed`, `Rejected`, `Cancelled`) ve tüm satın alma geçmişi takip edilebilmelidir.

## 4. Approval Workflow (Modül 4)

REQ-029: Approver yetkili olduğu tedarikçi başvurularını, satın alma taleplerini (PR), RFQ teklif seçimlerini ve Purchase Order (PO) kayıtlarını listeleyebilmelidir.

REQ-030: Approver iş nesnesi detaylarını, ilişkili belgeleri ve tedarikçi performans puanlarını inceleyebilmelidir.

REQ-031: Approver AI belge/teklif analiz ve karşılaştırma sonuçlarını görüntüleyebilmelidir.

REQ-032: Approver değerlendirilen kayda yorum (`Comments`) ekleyebilmelidir.

REQ-033: Approver ek bilgi veya belge talep (`RequestAdditionalInformation`) edebilmelidir.

REQ-034: Approver yetkili olduğu tedarikçi başvurusunu, PR'yi, teklif seçimini veya PO'yu onaylayabilmelidir.

REQ-035: Approver yetkili olduğu kayıtları reddedebilmelidir.

REQ-036: Her onay, ret ve ek bilgi talebi işleminde karar veren kullanıcı, zaman ve gerekçe bilgileri `Approvals` ve `ApprovalHistory` kayıtlarında saklanmalıdır.

REQ-037: Tüm iş nesnelerinin durum geçişleri CAP iş kuralları tarafından ayrı ve merkezi durum makineleriyle kontrol edilmelidir; onay süreçleri birbirine karıştırılmamalıdır.

REQ-038: Yetkisiz kullanıcılar ve kendi oluşturduğu talebi onaylamaya çalışan kullanıcılar (görev ayrılığı kuralı) onay işlemi gerçekleştirememelidir.

REQ-039: Tüm iş nesnelerinin onay ve karar geçmişi değiştirilemez biçimde izlenebilir olmalıdır.

REQ-040: AI analiz sonucu tek başına tedarikçi seçimi, onay veya ret işlemi gerçekleştirmemelidir.

## 5. Document Management

REQ-041: Supplier kullanıcıları destekleyici belgeler yükleyebilmelidir.

REQ-042: Dosya türü, boyut ve içerik kontrolleri uygulanmalıdır.

REQ-043: Belge metadata'sı HANA üzerinde saklanmalıdır.

REQ-044: Belge ile tedarikçi ve başvuru ilişkileri tanımlanmalıdır.

REQ-045: Belgeler yetkili kullanıcılar tarafından görüntülenebilmelidir.

REQ-046: Belge işleme ve analiz durumları takip edilebilmelidir.

REQ-047: PDF dosyalarının fiziksel binary saklama çözümü ayrıca kararlaştırılmalıdır.

REQ-048: Fiziksel belge saklama çözümü belirlenmeden kontrolsüz bir depolama servisi veya alternatif veritabanı eklenmemelidir.

## 6. AI Document Processing (Modül 3)

REQ-049: Sistem PDF ve izin verilen diğer belge formatlarından metin çıkarabilmelidir.

REQ-050: Gerektiğinde taranmış belgeler için OCR işlemi desteklenmelidir.

REQ-051: AI servisi hem tedarikçi başvuru belgelerinden hem de fiyat teklifi belgelerinden tedarikçi, ürün/hizmet, miktar, birim fiyat, toplam fiyat, para birimi ve teslimat koşulu bilgilerini yapılandırılmış biçimde çıkarabilmelidir.

REQ-052: Zorunlu alanların eksik olup olmadığı analiz edilebilmelidir.

REQ-053: Belgeler içi ve birden fazla belge/teklif arasındaki tutarsızlıklar belirlenebilmelidir.

REQ-054: Risk göstergeleri, teklifler arası fiyat farklılıkları ve olağan dışı/anomali fiyatlar açıklamalarıyla işaretlenebilmelidir.

REQ-055: AI servisi birden fazla tedarikçi teklifini karşılaştırıp gerekçeli değerlendirme önerisi üretebilmeli ve çıktıları yapılandırılmış JSON formatında sunmalıdır.

REQ-056: AI analiz sonuçları, model bilgisi ve analiz geçmişi HANA üzerinde (`AIAnalyses`) saklanmalıdır.

REQ-057: AI çıktıları Approver tarafından ilgili başvuru, RFQ veya teklif ekranlarında incelenebilmelidir.

REQ-058: AI sonuçları nihai karar veya otomatik tedarikçi seçimi yerine destekleyici bilgi olarak kullanılmalıdır.

REQ-059: AI servis hataları satın alma, başvuru ve onay süreçlerinin kontrolsüz biçimde ilerlemesine neden olmamalıdır.

## 7. Automation and Notifications

REQ-060: Başvuru durum değişikliklerinde bildirim üretilebilmelidir.

REQ-061: Eksik belge ve bilgi talepleri için bildirim gönderilebilmelidir.

REQ-062: Hatırlatma otomasyonları desteklenmelidir.

REQ-063: Türkçe, İngilizce ve Almanca içerik çevirileri desteklenmelidir.

REQ-064: n8n otomasyon süreçlerinde kullanılmalıdır.

REQ-065: n8n iş veritabanına doğrudan bağlanmamalı, tanımlı API'ler üzerinden iletişim kurmalıdır.

REQ-066: Otomasyon hataları izlenebilir olmalıdır.

REQ-067: Tekrarlanan webhook veya API çağrılarının mükerrer işlem oluşturması engellenmelidir.

## 8. LangGraph and AI Workflow

REQ-068: Çok adımlı AI analiz süreçleri LangGraph ile yönetilebilmelidir.

REQ-069: AI iş akışlarında koşullu geçişler desteklenmelidir.

REQ-070: Analiz adımları ve sonuçları izlenebilir olmalıdır.

REQ-071: Gerekli durumlarda insan incelemesi iş akışına dahil edilmelidir.

REQ-072: AI servisleri CAP'in iş kurallarını ve yetkilendirme mekanizmasını devre dışı bırakmamalıdır.

## 9. RAG and Enterprise AI Assistant

REQ-073: Sistem kurumsal dokümanlar üzerinde arama yapabilmelidir.

REQ-074: RAG tabanlı yanıt üretimi desteklenmelidir.

REQ-075: Yanıtlar mümkün olduğunda dayandıkları kaynakları göstermelidir.

REQ-076: Kullanıcı yalnızca erişim yetkisi bulunan dokümanlar üzerinden bilgi alabilmelidir.

REQ-077: Embedding ve vektör arama için öncelikli hedef SAP HANA Cloud Vector Engine olmalıdır.

REQ-078: HANA Vector Engine entegrasyonu gerçek HANA erişimi sağlandıktan sonra doğrulanmalıdır.

REQ-079: Ayrı bir kalıcı vektör veritabanı eklenmemelidir.

REQ-080: Kaynakta bulunmayan bilgilerin kesin gerçek gibi sunulması engellenmelidir.

## 10. Reporting & Analytics ve Audit (Modül 5)

REQ-081: Sistem en uygun tedarikçileri puan kriterlerine göre listeleyebilmeli ve tedarikçi performans raporları sunabilmelidir.

REQ-082: Toplam, kategori bazlı ve tedarikçi bazlı satın alma harcama analizleri üretilebilmelidir.

REQ-082A: Onay bekleyen Purchase Requisition ve Purchase Order kayıtları ile süreç durum dağılımları raporlanabilmelidir.

REQ-082B: Fiyat tekliflerinin karşılaştırmalı raporları ile tahmini bütçe–gerçekleşen harcama takibi yapılabilmelidir.

REQ-082C: Yönetici dashboard'u üzerinden temel satın alma, harcama, onay ve tedarikçi KPI'ları sunulabilmelidir.

REQ-083: Kullanıcı ve onay işlemleri audit kayıtlarıyla takip edilebilmelidir.

REQ-084: AI analiz ve fiyat anomali sonuçları raporlanabilmeli ve geçmişi incelenebilmelidir.

REQ-085: Audit kayıtları yetkisiz kullanıcılar tarafından değiştirilememelidir.

REQ-086: Raporlama ve analitik verileri kullanıcı rolü ve erişim yetkilerine uygun şekilde sunulmalıdır.

## 11. Teknik Gereksinimler

REQ-087: Ana backend SAP CAP ve Node.js ile geliştirilmelidir.

REQ-088: Veri modelleri CDS ile tanımlanmalıdır.

REQ-089: Servis katmanı OData V4 desteklemelidir.

REQ-090: Kalıcı ilişkisel veri SAP HANA Cloud üzerinde tutulmalıdır.

REQ-091: AI ve belge işleme servisi Python/FastAPI ile geliştirilmelidir.

REQ-092: LangGraph çok adımlı AI iş akışları için kullanılmalıdır.

REQ-093: n8n otomasyon süreçleri için kullanılmalıdır.

REQ-094: Kullanıcı arayüzü SAP Fiori/SAPUI5 ile geliştirilmelidir.

REQ-095: Servisler arası iletişim açıkça tanımlanmış API sözleşmeleri üzerinden yürütülmelidir.

REQ-096: Kimlik doğrulama ve yetkilendirme yerel mock ortamı ile BTP üretim ortamı arasında ayrıştırılmalıdır.

## 12. BTP Erişimi ve Geliştirme Kısıtları

REQ-097: BTP erişimi olmadan HANA Cloud bağlantısı varmış gibi davranılmamalıdır.

REQ-098: BTP erişimi olmadan gerçek HANA veri işlemleri tamamlanmış kabul edilmemelidir.

REQ-099: HANA erişimi gerektiren testler BLOCKED olarak raporlanmalıdır.

REQ-100: BTP erişimi olmadan yerel geliştirme, statik kontroller, CDS model hazırlığı ve DB'den bağımsız testler sürdürülebilmelidir.

REQ-101: HANA yerine alternatif kalıcı veritabanı kullanılmamalıdır.

## 13. Kalite ve Güvenlik Gereksinimleri

REQ-102: Kod modüler ve test edilebilir olmalıdır.

REQ-103: Hatalar kontrollü biçimde yönetilmelidir.

REQ-104: Hassas bilgiler loglara yazılmamalıdır.

REQ-105: API girişleri doğrulanmalıdır.

REQ-106: Dosya yükleme işlemleri güvenli olmalıdır.

REQ-107: AI çıktıları şema ve içerik açısından doğrulanmalıdır.

REQ-108: Kritik işlemler audit kayıtlarına yansıtılmalıdır.

REQ-109: Servisler arasında gereksiz doğrudan bağımlılık oluşturulmamalıdır.

REQ-110: Gerçek ortamda test edilmemiş özellikler doğrulanmış gibi raporlanmamalıdır.