# SmartProcure AI – Development Rules

## 1. Genel Geliştirme Yaklaşımı

SmartProcure AI kontrollü, aşamalı ve modüler biçimde geliştirilecektir.

Kod yazmaya başlamadan önce ilgili gereksinim ve mimari incelenmelidir.

Antigravity mevcut dosyaları ve proje yapısını incelemeden yeni dosyalar oluşturmamalı veya mevcut kodu değiştirmemelidir.

Her geliştirme adımında:

1. Mevcut yapı incelenir.
2. Yapılacak işlem açıklanır.
3. Etkilenecek dosyalar belirlenir.
4. Gerekli değişiklik planlanır.
5. Kullanıcı onayı alınır.
6. Kodlama yapılır.
7. Testler çalıştırılır.
8. Sonuçlar raporlanır.

Kullanıcı açıkça uygulama veya kodlama istemediği sürece yalnızca planlama ve analiz yapılmalıdır.

## 2. Teknoloji Kuralları

Ana teknolojiler:

- SAP CAP.
- Node.js.
- CDS.
- OData V4.
- SAP HANA Cloud.
- SAP Fiori/SAPUI5.
- Python.
- FastAPI.
- Ollama.
- LangGraph.
- n8n.
- SAP HANA Cloud Vector Engine.
- SAP BTP.

Teknoloji yığını kullanıcı onayı olmadan değiştirilmemelidir.

Alternatif bir teknoloji önerilmesi gerekiyorsa önce gerekçesi ve mimariye etkisi açıklanmalıdır.

## 3. Veritabanı Kuralları

SAP HANA Cloud, projenin tek kalıcı ilişkisel veritabanıdır.

Kesinlikle kullanılmayacak alternatif kalıcı veritabanları:

- SQLite.
- PostgreSQL.
- MongoDB.
- MySQL.
- Başka bir geçici veya kalıcı veritabanı.

HANA erişimi yokken uygulamanın kalıcı veri işlemleri için alternatif veritabanı oluşturulmamalıdır.

HANA erişimi sağlanana kadar:

- CDS modelleri hazırlanabilir.
- HANA hedefli build işlemleri yapılabilir.
- Veri modeli ve ilişkiler incelenebilir.
- DB'den bağımsız iş kuralları test edilebilir.

Gerçek HANA bağlantısı olmadan veri işlemleri doğrulanmış gibi gösterilmemelidir.

## 4. SAP CAP ve CDS Kuralları

- Gerçek SAP CAP kullanılmalıdır.
- Veri modelleri CDS ile tanımlanmalıdır.
- Servisler OData V4 yaklaşımına uygun hazırlanmalıdır.
- Entity sorumlulukları açık olmalıdır.
- Gereksiz entity ve ilişki oluşturulmamalıdır.
- İş kuralları CAP servis katmanında uygulanmalıdır.
- Veri doğrulamaları backend tarafında yapılmalıdır.
- Hata yönetimi tutarlı olmalıdır.
- Yetkilendirme CDS anotasyonları ve gerekli servis kontrolleriyle sağlanmalıdır.
- HANA'ya özgü özellikler bilinçli ve belgelenmiş şekilde kullanılmalıdır.

CAP'in standart yapıları tercih edilmeli, gereksiz özel altyapılar oluşturulmamalıdır.

## 5. HANA ve BTP Erişim Kuralları

BTP Trial erişimi bulunmadığı dönemde HANA bağlantısı varmış gibi davranılmamalıdır.

`cds add hana` ve `cds add xsuaa` gibi yapılandırma işlemleri uygun aşamada hazırlanabilir.

HANA hedefli derleme yapılabilir. Ancak build çıktısının başarılı olması, gerçek HANA bağlantısının veya deployment'ın başarılı olduğunu kanıtlamaz.

Aşağıdaki işlemler gerçek erişim sağlanana kadar tamamlanmış kabul edilmemelidir:

- HANA Cloud bağlantısı.
- HDI Container oluşturulması.
- Gerçek veri saklama.
- HANA üzerinde CRUD ve transaction testleri.
- XSUAA servis bağlantısı.
- Gerçek token doğrulaması.
- BTP deployment.

BTP gerektiren işler BLOCKED olarak raporlanmalıdır.

## 6. Authentication and Authorization Kuralları

Üç temel uygulama rolü:

- Supplier.
- Approver.
- Administrator.

Yerel geliştirme ortamında CAP mocked authentication kullanılabilir.

Mock kullanıcılar gerçek üretim kimlik doğrulaması değildir.

Production ortamında XSUAA yapılandırması ve gerekli BTP entegrasyonu kullanılacaktır.

Yetkilendirme kuralları:

- Supplier yalnızca kendi profiline, başvurularına, belgelerine, davetli RFQ'larına, kendi fiyat tekliflerine ve kendine iletilen PO'lara erişebilir; rakip teklifleri göremez.
- Approver yalnızca yetkili olduğu iş nesnelerine (`SupplierApplication`, `PR`, `RFQ`, `PO`) erişebilir; kendi oluşturduğu talebi/siparişi onaylayamaz.
- Administrator tanımlı yönetim yetkileri kapsamında (katalog, kriter, kullanıcı/rol, atama, audit) işlem yapabilir.
- Kritik işlemler ve durum geçişleri backend tarafında doğrulanır.
- UI tarafındaki görünürlük kontrolü güvenlik mekanizması olarak kabul edilmez.

## 7. Modüler Kod Yapısı

Kodlar sorumluluklarına göre ayrılmalıdır.

Tek bir dosyada çok fazla farklı iş yapılmamalıdır.

Gereksiz abstraction veya katman oluşturulmamalıdır.

Özellikle:

- CDS modelleri ile servis mantığı karıştırılmamalıdır.
- Controller veya handler dosyaları gereksiz büyütülmemelidir.
- Python AI iş akışları modüler tutulmalıdır.
- n8n workflow'ları tek bir büyük ve kontrolsüz akışa dönüştürülmemelidir.
- Servisler arasında doğrudan ve gereksiz bağımlılık oluşturulmamalıdır.

Kod okunabilir ve test edilebilir olmalıdır.

## 8. Servis Sorumlulukları

### CAP

- Ana iş kuralları (tedarikçi puanlama, PR/RFQ/Quote/PO yaşam döngüleri, bütçe/tutar kontrolleri).
- Veri erişimi ve analitik veri hazırlığı.
- Merkezi çok nesneli onay iş akışı.
- Yetkilendirme ve görev ayrılığı kontrolleri.
- Entegrasyon koordinasyonu ve Audit logging.

### Python/FastAPI

- PDF ve izin verilen belgelerin işlenmesi.
- OCR ve metin çıkarımı.
- Başvuru ve fiyat teklifi belgelerinden yapılandırılmış veri çıkarımı.
- Çoklu teklif karşılaştırması ve fiyat anomali analizleri.
- RAG ile ilgili AI işlemleri.

### LangGraph

- Çok adımlı belge ve teklif analiz workflow'ları.
- Koşullu AI akışları ve çıktı doğrulama.
- İnsan incelemesine (Human-in-the-loop) yönlendirme.

### n8n

- Başvuru, RFQ, onay ve PO bildirimleri.
- Çeviri (TR/EN/DE).
- Zamanlanmış hatırlatma otomasyonları.
- Webhook tabanlı süreçler.

Bu bileşenler birbirlerinin temel sorumluluklarını devralmamalıdır.

Python, LangGraph ve n8n doğrudan HANA tablolarına bağlanmamalıdır.

## 9. AI Geliştirme Kuralları

- AI çıktıları yapılandırılmış JSON şemasında olmalıdır.
- Çıktılar (özellikle fiyat, miktar ve teklif kalemi çıkarımları) CAP ve Pydantic tarafında doğrulanmalıdır.
- Model yanıtları ve fiyat anomali uyarıları kesin ve hatasız kabul edilmemelidir.
- Prompt ve model değişiklikleri kontrollü ve sürüm takipli yapılmalıdır.
- Model bilgisi, prompt sürümü ve analiz zamanı kaydedilmelidir.
- Hassas finansal/gizli bilgiler gereksiz yere AI servisine gönderilmemelidir.
- AI analiz sonucu tek başına tedarikçi seçimi, satın alma onayı veya ret kararı veremez.
- Nihai karar her zaman yetkili Approver'a aittir.

## 10. RAG Kuralları

- RAG için HANA Cloud Vector Engine hedeflenmelidir.
- Ayrı kalıcı vektör veritabanı eklenmemelidir.
- Doküman kaynakları takip edilebilir olmalıdır.
- Chunk ve embedding ilişkileri korunmalıdır.
- Kullanıcı erişim yetkileri retrieval aşamasında uygulanmalıdır.
- Kaynağı bulunmayan bilgiler kesin gerçek gibi sunulmamalıdır.
- HANA entegrasyonu doğrulanmadan RAG veri saklama özelliği tamamlandı olarak gösterilmemelidir.

## 11. Dosya ve Belge Yönetimi

Belge metadata'sı HANA üzerinde tutulmalıdır.

PDF binary saklama çözümü henüz kesinleştirilmemiştir.

Depolama servisi belirlenmeden sahte veya geçici dosya depolama mimarisi kalıcı çözüm olarak oluşturulmamalıdır.

Dosya erişim kontrolleri, dosya türü doğrulaması ve boyut sınırları uygulanmalıdır.

## 12. Testing Rules

- Yeni iş kuralları için test yazılmalıdır.
- Hatalı ve geçersiz girdiler test edilmelidir.
- Yetkilendirme testleri yapılmalıdır.
- Mock testler gerçek entegrasyon testi olarak raporlanmamalıdır.
- HANA gerektiren testler erişim yoksa BLOCKED olmalıdır.
- Test çalıştırılmadan PASS raporlanmamalıdır.
- Başarısız testler gizlenmemelidir.

## 13. Git Rules

- Küçük ve anlamlı commit'ler kullanılmalıdır.
- Commit mesajları yapılan işi açıklamalıdır.
- Çalışan kod gereksiz yere değiştirilmemelidir.
- Secret ve hassas dosyalar Git'e eklenmemelidir.
- Büyük değişiklikler tek commit içinde birleştirilmemelidir.
- Kullanıcı onayı olmadan mevcut branch veya Git geçmişi değiştirilmemelidir.

## 14. Documentation Rules

Kod değişiklikleri ilgili dokümanlara yansıtılmalıdır.

Yeni bir mimari karar alındığında ilgili MD dosyaları güncellenmelidir.

Dokümanlarda çelişki oluşmamalıdır.

Gerçek ortamda doğrulanmamış entegrasyonlar tamamlanmış olarak yazılmamalıdır.

## 15. Antigravity Çalışma Kuralları

Antigravity:

- Önce ilgili dokümanları okumalıdır.
- Mevcut dosyaları incelemelidir.
- Kullanıcıdan gelen talebi doğru kapsamda değerlendirmelidir.
- Gereksiz dosya oluşturmamalıdır.
- Mevcut kodu incelemeden değiştirmemelidir.
- Büyük işlemleri küçük adımlara bölmelidir.
- Kullanıcı onayı olmadan kapsamı genişletmemelidir.
- Test sonuçlarını gerçek çıktılara dayandırmalıdır.
- HANA/BTP erişimi olmayan işlemleri yapılmış gibi göstermemelidir.
- Kod değişikliklerini ve etkilerini açıklamalıdır.

## 16. Kesinlikle Yapılmaması Gerekenler

- SQLite veya alternatif veritabanı eklemek.
- HANA bağlantısı olmadan HANA üzerinde çalışıyormuş gibi davranmak.
- Mock authentication'ı production authentication olarak sunmak.
- n8n veya Python servisinden doğrudan HANA'ya bağlanmak.
- AI'ya nihai onay veya ret yetkisi vermek.
- Kullanıcı onayı olmadan teknoloji değiştirmek.
- Gereksiz karmaşık mimari oluşturmak.
- Mevcut kodu incelemeden üzerine yeni kod yazmak.
- Test edilmemiş kodu doğrulanmış olarak raporlamak.
- Hata ve eksiklikleri gizlemek.