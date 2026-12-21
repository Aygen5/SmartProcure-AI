# AGENTS.md

## Proje Hakkında

Bu dosya, SmartProcure AI projesinde çalışan yapay zekâ kodlama asistanları için temel geliştirme kurallarını ve proje yönergelerini tanımlar.

Projede herhangi bir geliştirme yapmadan önce `docs/` klasöründeki tüm dokümantasyon dosyalarını oku ve bunları esas al.

## 1. Projenin Amacı

SmartProcure AI; tedarikçi yaşam döngüsü yönetimi, satın alma talepleri (PR), teklif toplama (RFQ & Supplier Quote), satın alma siparişleri (PO), yapay zekâ destekli belge/teklif analizi, merkezi onay iş akışları ve operasyonel raporlamayı SAP teknolojileriyle birleştiren **AI-Powered Enterprise Procurement Management Platform** projesidir.

Proje yalnızca çalışan bir uygulama geliştirmeyi değil, SAP ekosistemini ve kurumsal yazılım geliştirme süreçlerini doğru şekilde öğrenmeyi de amaçlar.

Projenin ana geliştirme yol haritası kök dizindeki `plan.md` dosyasında tanımlıdır.

## 2. Temel Teknoloji Kuralları

Aşağıdaki teknolojiler projenin temelini oluşturur:

- SAP CAP (Node.js)
- SAP CDS
- SAP HANA Cloud
- SAP Fiori / SAPUI5
- Python / FastAPI
- Ollama
- n8n
- LangGraph
- RAG ve SAP HANA Cloud Vector Engine

Teknolojilerin sorumluluklarını birbirine karıştırma. Her bileşen kendi görev alanında çalışmalıdır.

## 3. Veritabanı Kuralları

- Projenin tek kalıcı ilişkisel veritabanı SAP HANA Cloud olacaktır.
- SQLite, PostgreSQL, MongoDB, MySQL veya başka bir veritabanını alternatif ya da geçici çözüm olarak kullanma.
- HANA bağlantısı olmadan gerçek veritabanı işlemlerinin tamamlandığını iddia etme.
- HANA bağlantısı mevcut değilse HANA'ya yönelik CDS modellerini ve proje kodlarını hazırlayabilirsin.
- HANA hedefli derleme ve statik kontroller yapılabilir; ancak bunları gerçek HANA bağlantısı veya başarılı dağıtım olarak değerlendirme.
- Gerçek veri kaydetme, güncelleme, silme ve okuma testlerini HANA Cloud bağlantısı sağlanana kadar tamamlanmış kabul etme.
- RAG sisteminin vektör depolama hedefi SAP HANA Cloud Vector Engine'dir. Başka bir kalıcı vektör veritabanı kullanma.

## 4. Mimari Sorumluluklar

Bileşenlerin sorumluluklarını aşağıdaki şekilde koru:

**SAP CAP / Node.js**
- Temel iş mantığı (Tedarikçi, Katalog, PR, RFQ, Teklif, PO, Onay, Raporlama)
- OData V4 servisleri ve API sözleşmeleri
- Veri erişimi ve analitik hazırlık
- Kullanıcı/rol/kayıt bazlı yetkilendirme ve görev ayrılığı
- Tedarikçi değerlendirme puanlaması ve durum makineleri
- Onay mekanizmaları ve audit log kayıtları
- İş kuralları ve veri doğrulama

**SAP HANA Cloud**
- Kalıcı ilişkisel veri saklama
- Veri bütünlüğü ve raporlama veri yapıları
- İlişkisel veri yönetimi
- Uygun olduğunda vektör verilerinin saklanması

**Python / FastAPI**
- PDF ve belge işleme
- Metin çıkarma ve OCR
- Başvuru ve fiyat teklifi belgelerinden yapılandırılmış veri çıkarımı
- Çoklu teklif karşılaştırması ve fiyat anomali analizi
- Yapılandırılmış analiz sonuçları üretme

**LangGraph**
- Çok adımlı yapay zekâ belge ve teklif analiz iş akışları
- Koşullu yönlendirme
- Analiz ve karşılaştırma adımlarının yönetimi
- İnsan onayının gerektiği süreçler

**n8n**
- Bildirimler (Başvuru, RFQ, Onay, PO)
- Otomatik hatırlatmalar
- Dil çevirileri (TR / EN / DE)
- API ve webhook tabanlı otomasyonlar

**SAP Fiori / SAPUI5**
- Kullanıcı arayüzleri
- Supplier, Approver, Procurement, Administrator ve Dashboard/Raporlama ekranları
- CAP servisleriyle veri iletişimi

Python ve n8n servisleri doğrudan HANA tablolarına erişmemelidir. Sistemler arası iletişim tanımlanmış API'ler üzerinden gerçekleştirilmelidir.

## 5. HANA ve BTP Erişimi Olmadığında Uygulanacak Kurallar

SAP BTP ve HANA Cloud erişimi şu anda mevcut olmayabilir.

Bu durumda:

- HANA'ya yönelik CDS modelleri ve CAP kaynak kodları hazırlanabilir.
- HANA hedefli derleme ve statik kontroller yapılabilir.
- Mimari, API sözleşmeleri ve dokümantasyon geliştirilebilir.
- Veritabanından bağımsız birim testleri yazılabilir.
- CAP'in yerel sahte kimlik doğrulama (mock authentication) özelliğiyle rol bazlı geliştirme testleri yapılabilir.

Ancak:

- SQLite veya başka bir veritabanına geçiş yapma.
- Gerçek HANA veri işlemlerini yapılmış gibi gösterme.
- Mock authentication'ı gerçek kimlik doğrulama olarak değerlendirme.
- Gerçek XSUAA entegrasyonunun tamamlandığını iddia etme.
- BTP dağıtımını yapılmış gibi gösterme.

Gerçek HANA bağlantısı, XSUAA entegrasyonu, BTP servis bağlantıları ve bulut dağıtımı gerekli erişim sağlandığında gerçekleştirilmelidir.

## 6. Kimlik Doğrulama ve Yetkilendirme

- Kullanıcı rolleri Supplier, Approver ve Administrator olarak ayrılmalıdır.
- Yetkilendirme kontrolleri CAP servislerinde uygulanmalıdır.
- Kullanıcıların yalnızca yetkili oldukları verilere erişmesine izin verilmelidir.
- Gerçek ortamda SAP'nin uygun kimlik doğrulama ve yetkilendirme servisleri kullanılmalıdır.
- Yerel mock authentication yalnızca geliştirme ve test amacıyla kullanılmalıdır.
- Gerçek XSUAA ve BTP rol yapılandırmaları, BTP erişimi sağlandığında tamamlanmalıdır.
- Güvenlik kontrollerini yalnızca arayüz tarafında uygulama; sunucu tarafında da doğrula.

## 7. Yapay Zekâ ve Onay Süreçleri

Yapay zekâ, tedarikçi belge inceleme ve satın alma teklif değerlendirme süreçlerinde destekleyici rol üstlenir.

- Başvuru ve fiyat teklifi PDF'lerinden ürün, miktar, fiyat, para birimi ve teslimat bilgisi çıkarabilir.
- Eksik veya tutarsız bilgileri tespit edebilir.
- Çoklu tedarikçi tekliflerini karşılaştırıp olağan dışı fiyat anomalilerini işaretleyebilir.
- Risk göstergeleri ve değerlendirme önerileri sunabilir.

Ancak yapay zekâ tek başına nihai tedarikçi seçimi, satın alma onayı veya ret kararı veremez.

**Son karar her zaman yetkili Approver kullanıcısına aittir.**

Yapay zekâ çıktıları açıklanabilir, izlenebilir ve gerektiğinde yeniden incelenebilir olmalıdır.

## 8. Kod Geliştirme Kuralları

- Kodları modüler ve sorumlulukları ayrılmış şekilde yaz.
- Gereksiz karmaşıklık oluşturma.
- Bir dosyaya birbiriyle ilgisiz çok sayıda sorumluluk yükleme.
- Aynı iş mantığını farklı yerlerde tekrar etme.
- Anlamlı isimlendirmeler kullan.
- Hata yönetimini ihmal etme.
- Veri doğrulamalarını gerekli katmanlarda gerçekleştir.
- Güvenlik ve yetkilendirme kontrollerini atlama.
- Mevcut mimariyi değiştirmeden önce etkilerini değerlendir.
- Çalışan kodları gereksiz yere yeniden yazma.
- Bir özelliği geliştirmeden önce ilgili dokümantasyonu ve mevcut kodları incele.

## 9. Geliştirme Süreci

Her geliştirme aşamasında aşağıdaki sırayı takip et:

1. İlgili dokümantasyonu oku.
2. Mevcut proje yapısını incele.
3. Yapılacak değişikliği ve etkilenecek dosyaları belirle.
4. Gerekli değişiklikleri küçük ve kontrollü adımlarla uygula.
5. Kodun neden ve nasıl çalıştığını açıkla.
6. İlgili testleri çalıştır.
7. Sonuçları değerlendir.
8. Gerekirse dokümantasyonu güncelle.
9. Başarılı ve doğrulanmış değişiklikleri Git üzerinden anlamlı commit'lerle kaydet.

Kullanıcı onayı olmadan kapsamlı mimari değişiklikler yapma.

## 10. Test ve Doğrulama

Test sonuçlarını aşağıdaki durumlarla raporla:

- PASS: Test çalıştırıldı ve başarılı oldu.
- FAIL: Test çalıştırıldı ve başarısız oldu.
- BLOCKED: Gerekli bağlantı, servis veya erişim bulunmadığı için test gerçekleştirilemedi.
- NOT RUN: Test henüz çalıştırılmadı.

Test çalıştırılmadan başarılı olduğunu söyleme.

HANA erişimi gerektiren testleri, HANA bağlantısı bulunmadığında BLOCKED olarak belirt.

Statik kod kontrolü, derleme ve gerçek ortam testlerini birbirinden ayrı değerlendir.

## 11. Dokümantasyon ve Öğrenme

- Dokümantasyonu güncel tut.
- Önemli mimari kararları ve teknik gerekçelerini kaydet.
- Yapılan değişikliklerin mevcut sistem üzerindeki etkisini açıkla.
- Kullanılan SAP teknolojilerinin gerçek çalışma mantığını esas al.
- Öğrenme sürecinde kavramları yalnızca uygulamakla kalma, neden kullanıldıklarını da açıkla.
- Kullanıcı anlamadan bir sonraki karmaşık aşamaya geçme.

## 12. Değişiklik Yapmadan Önce

Herhangi bir geliştirmeye başlamadan önce:

- İlgili dosyaları incele.
- Mevcut mimariyle çelişen bir durum olup olmadığını kontrol et.
- Gerekli bağımlılıkları ve entegrasyonları belirle.
- HANA veya BTP erişimi gerekip gerekmediğini kontrol et.
- Yapılacak değişikliğin hangi aşamaya ait olduğunu belirle.

Eksik bilgi varsa varsayım yaparak kritik karar verme. Önce kullanıcıya danış.

## 13. Genel Öncelik

Bu projede öncelik yalnızca hızlı kod üretmek değildir.

Öncelik sırası:

1. Doğru mimari
2. Gerçek SAP teknolojilerinin kullanılması
3. Güvenli ve tutarlı veri yönetimi
4. Modüler ve sürdürülebilir kod
5. Test edilebilirlik
6. Aşamaların kontrollü ilerlemesi
7. Dokümantasyon
8. Kullanıcının teknik konuları anlayarak öğrenmesi

Bu kurallara ve `docs/` klasöründeki proje dokümantasyonuna uygun hareket et.