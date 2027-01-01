# Eksik Sepet
Market listesi uygulaması (TR/EN): web (PWA) + Android (Capacitor 9). Kodlar `www/` içinde.

## Bilgisayarda çalıştırma
Gerekli: Node.js 24+, Python 3.
```bash
npm ci
npm run build     # OCR dosyalarını kopyalar, sw.js'i günceller
npm start         # http://127.0.0.1:5173
```
`www/` içinde her değişiklikten sonra `npm run build` çalıştırın.

## GitHub Pages
1. GitHub'da `eksik-sepet` adlı depo açın; bu klasörün içeriğini `main` dalına gönderin.
2. Settings → Pages → Source: **GitHub Actions**.
3. Adres: `https://KULLANICI.github.io/eksik-sepet/`
- Android: Chrome menüsü → Ana ekrana ekle. iPhone: Safari → Paylaş → Ana Ekrana Ekle.
- OCR dosyaları ilk kullanımda önbelleğe alınır; web'de fotoğraf okumayı her dil için bir kez internet açıkken kullanın.

## APK / AAB (APK ve AAB henüz üretilmedi)
**GitHub ile (kurulum gerektirmez):** Actions → "Android APK ve AAB" → Run workflow. `test-apk` dosyasını indirip telefona yükleyin.

**Bilgisayarda:** JDK 21, Android Studio, Android SDK Platform 37.
```bash
npm run sync
cd android
./gradlew assembleDebug     # Windows: gradlew.bat
```
APK: `android/app/build/outputs/apk/debug/app-debug.apk`

### İmzalı AAB
Yükleme anahtarını bir kez oluşturun, depo **dışında** saklayıp yedekleyin:
```bash
keytool -genkeypair -v -keystore upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
```
- GitHub: Settings → Secrets → Actions altına `KEYSTORE_BASE64` (dosyanın base64 hali), `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD` ekleyin. AAB `play-aab` olarak iner.
- Yerelde: aynı parolaları ve `KEYSTORE_FILE` yolunu ortam değişkeni yapıp `./gradlew bundleRelease`. Çıktı: `android/app/build/outputs/bundle/release/app-release.aab`
- Her yüklemede `VERSION_CODE` artmalı (GitHub'da otomatik).

## Uygulama kimliği
Öneri: `com.eksiksepet.app`. Yayından sonra değiştirilemez; alan adınız varsa onu kullanın (`capacitor.config.json` ve `android/app/build.gradle` + `MainActivity` paketi).

## Dosya boyutu
OCR paketi `www/vendor` diskte yaklaşık 18 MB (Türkçe+İngilizce dil verisi 9,5 MB). APK içinde sıkıştırıldığı için artışın daha az olması beklenir; derlemeden ölçülemedi.

## Test durumu
**Geçti (başsız Chromium, `/eksik-sepet/` yolu; `test.js`):** ekleme, silme, miktar artırma, gün seçimi, yeniden yüklemede veri, 320/390 px TR/EN yatay taşma, tarif önerisi, TR/EN OCR (bilgisayarda çizilmiş düz yazıyla), internetsiz yeniden açılış ve OCR.

**Yapılmadı:** Android derlemesi, gerçek cihazda kurulum, uçak modunda ilk açılış, kamera/galeri seçimi, gerçek fotoğraf/el yazısı okuma, mikrofon ve sesli yanıt, Android/iPhone ana ekrana ekleme, açılış ekranı, çentik/sistem çubuğu boşlukları, klavye ve geri tuşu, GitHub iş akışları.

## Bilinen sınırlar
- Ses tanıma cihazın konuşma hizmetine bağlıdır, internet isteyebilir; elle ekleme her zaman çalışır.
- Android'de sesli *yanıt* WebView'da çalışmayabilir; yazılı yanıt görünür.
- Android geri tuşu uygulama içi ekranlarda geri gitmek yerine uygulamadan çıkabilir.
- Elle eklenen ürünlerin "Elle" etiketi İngilizce'de de Türkçe görünüyor (orijinal davranış).
- "AI asistan" yerleşik tarif/kural tabanlıdır, üretken yapay zekâ değildir.

## Liste paylaşımı
Liste ekranında "WhatsApp ile paylaş" o günün işaretlenmemiş ürünlerini bağlantı olarak gönderir. Bağlantı web sürümünü açar; Android uygulaması kuruluysa oradaki "Android uygulamasında aç" düğmesi kullanılır. iPhone ana ekran uygulamasında "Gelen bağlantıyı yapıştır" kullanılır. Adres `www/share.js` içindeki `BASE` değeridir.
