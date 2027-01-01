# Google Play hazırlığı (kontrol: 1 Ocak 2027)

## Güncel şartlar
- Yeni uygulama ve güncellemeler API 36+ hedeflemeli (bu proje 37): https://support.google.com/googleplay/android-developer/answer/11926878
- 13 Kasım 2023'ten sonra açılan kişisel hesaplar: en az 12 test kullanıcısı, kesintisiz 14 gün kapalı test: https://support.google.com/googleplay/android-developer/answer/14151465
- Gizlilik politikası hem mağazada hem uygulama içinde olmalı: https://support.google.com/googleplay/android-developer/answer/10144311
- Veri güvenliği formu veri toplamayan uygulamalar için de zorunlu: https://support.google.com/googleplay/android-developer/answer/10787469

## Mağaza metni (taslak)
**Ad:** Eksik Sepet
**Kısa açıklama:** Haftanın her günü için market listesi, tarifler ve eksik malzemeler.
**Açıklama:** Eksik Sepet ile alışverişini gün gün planla. Kategorilerden ürün seç ya da elle yaz, adet veya kg miktarı belirle. Bir yemek seç; tarifini gör ve eksik malzemeleri listene ekle. Kâğıttaki listenin fotoğrafını çekip yazıyı cihazında okut. Cihazın destekliyorsa sesle ürün ekle. Listelerin telefonunda kalır; temel özellikler internetsiz çalışır. Türkçe ve İngilizce.

**Short:** A grocery list for each weekday, with recipes and missing ingredients.
**Full:** Plan shopping day by day. Pick products by category or type them, set pieces or kg. Choose a dish, see the recipe and add what is missing. Photograph a written list and read it on your device. Add by voice where your device supports it. Lists stay on your phone; core features work offline. Turkish and English.

## Görseller
- Simge 512×512: `store-icon-512.png`
- Öne çıkan görsel 1024×500: hazırlanmalı
- Telefon ekran görüntüsü: en az 2, en çok 8; öneri 1080×1920: Ana ekran, Liste, Kategoriler, Tarif, Fotoğraf okuma, Koyu tema

## Gizlilik politikası
`www/privacy.html` taslağındaki [AD SOYAD] ve [E-POSTA] alanlarını doldurun. URL: `https://KULLANICI.github.io/eksik-sepet/privacy.html`

## Veri güvenliği formu için bilgiler
- Ad, listeler, ayarlar, fotoğraflar: yalnızca cihazda işlenir → "toplanan veri" sayılmaz.
- Reklam, analiz, hesap, geliştirici sunucusu: yok.
- Ses: sistem konuşma hizmeti sesi cihaz dışına gönderebilir. Temkinli seçenek: "Ses kayıtları" — isteğe bağlı, uygulama işlevi, geçici işleme. Son karar geliştiricinindir.
- İzinler: INTERNET, RECORD_AUDIO. Kamera izni istenmez (sistem kamerası kullanılır).
- Android yedeklemesi açık (`allowBackup`).
- Ayrıca: içerik derecelendirme, hedef kitle (13+ önerilir), reklam beyanı (yok), uygulama erişimi (giriş yok).

## Süreç
1. Geliştirici hesabı (ücretli; siz açarsınız) ve kimlik/cihaz doğrulaması.
2. Uygulama oluştur, Play App Signing'i kabul et, AAB'yi önce dahili teste yükle.
3. Kapalı test: 12+ kişi katılım bağlantısından katılsın, 14 gün ayrılmasın; geri bildirimleri not edin. Dahili test bu süreye sayılmaz.
4. Üretim erişimi için başvur, onaydan sonra yayınla.
