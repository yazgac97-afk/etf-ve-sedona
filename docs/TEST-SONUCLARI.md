# EFT ve Sedona 7.0 — Test sonuçları

Testler 20 Aralık 2026'da, son derlemede (index.html SHA-256 değeri `SHA256.json` dosyasında) çalıştırıldı.
Ortam: Linux, Google Chrome for Testing 158 (headless), Node 22, Python 3.13, puppeteer-core 23.11.1.
Komut: `npm test` (tek tek: `node tests/acceptance.js`, `keys.js`, `delete-all.js`, `upgrade.js`, `fold.js`, `visual.js`).

**Bu bir masaüstü tarayıcı ortamıdır.** Gerçek Android cihaz, gerçek Samsung katlanabilir telefon ve gerçek Windows
bilgisayar bu ortamda yoktu; bunlar aşağıda ayrıca "doğrulanmadı" olarak listelendi.

## Çalıştırılan ve geçen testler

| No | Ne test edildi | Sonuç |
|---|---|---|
| [01] | Temiz kurulum, internet kapalı, anahtar yok: 1 dakikam var, Tam hazırlık (kısa EFT dahil), tam EFT turu, Sedona'nın üç yolu, 20 dersin TR ve EN hâli (40 görünüm), CSV ve JSON dışa aktarma. Sayfanın yaptığı ağ isteği: **0** | Geçti |
| [02] | Sedona Bırak → Onay, soru 3/8'de TR→EN→TR: soru, istek, başlangıç puanı ve tur korunuyor; istek seçmeden 4 soru düzgün bitiyor; Karşıla'da "İstek" adımı yok | Geçti |
| [03] | EFT 3. noktada duraklat → Yardım → pencere boyutu değişimi → arka plana alıp dönme: puan, kurulum cümlesi, hatırlatma, nokta ve kalan süre aynı; duraklatılmışken *Sonraki* duraklatılmış kalıyor; 8. noktadan sonra sonuç ekranı bir kez açılıyor | Geçti |
| [04] | Nefes: 6 döngü = 60 sn **aktif** süre (duraklatılan 120 sn sayılmıyor); çift dokunma ve aynı anda süre bitimi + *Sonraki* yalnızca bir adım ilerletiyor | Geçti |
| [05] | Hazırlık kaydet → uygulamayı kapat/aç → Bugün'de "Nasıl geçti?" → sonuç + beklenti/gerçek + kısa Sedona: tek deneyim, bağlı turlar, üç ayrı puan, istatistikte bir kez sayılıyor | Geçti |
| [06] | 0/10 uçları, boş puan, artış ("artış"), değişmeme ("değişmedi"); örnek 7→4, 3→5, 0→0, boş→4 = 4 oturum, 3 eşleşmiş çift, **0,33 puan azalma**; gece yarısı yerel tarih sınırı; "Son 7 gün" ile "Bu hafta" ayrı; aynı dersin TR/EN açılışı tek ders | Geçti |
| [07] | 800 eski kayıt + 1 (801) aktarımı, 800 sınırı yok; aktarımı ve aynı yedeği iki kez içe aktarma kopya oluşturmuyor; bozuk dosya ve başka uygulamanın dosyası reddediliyor, veri bozulmuyor; depolama hatasında "Kaydedildi" denmiyor, uyarı + *Tekrar dene* çalışıyor; 6.2 CSV ve 7.0 JSON geri yükleme ayrı ayrı; CSV'de BOM, tırnak, satır sonu, formül koruması | Geçti |
| [08] | AI, sahte sağlayıcı ile (gerçek ücretli çağrı yok): seçilmeyen notlar gönderilmiyor; önizleme ile gerçek istek aynı; hazırlıktaki kısa EFT kısayolu doğru görevi açıyor; düzenlenen öneri doğru alana yazılıyor; iptal, ağ hatası, geç gelen yanıt, çift gönderme engeli; anahtar hiçbir depoya yazılmıyor; kriz ifadesi gönderilmeden destek kartı açılıyor | Geçti |
| [6.2-1…7] | 6.2'deki yedi hata (dil/tema sıfırlaması, Sedona'da uydurma 5, ders açma = tamamlandı, 800 sınırı ve sessiz kayıt hatası, AI bağlamına notların sızması, yanlış AI eylemi, setInterval sayma) | 7/7 geçti |
| [K] | Klavye: Enter ana işlem, yazı alanında Enter yeni satır, Boşluk duraklat/devam, ← → adım, Esc önce paneli kapatır sonra oturumu duraklatır | Geçti |
| [D] | Ayarlar → Tüm kayıtları sil + *Geri al* | Geçti |
| [U-A] | **Gerçek 6.2 kodu** ile oluşturulan kayıtlar → 7.0 başka bir klasörden (boşluk, Türkçe harf ve "&" içeren yol) aynı tarayıcı profilinde: kart çıkıyor, 4 kayıt + ayarlar aktarılıyor, eski anahtar kopyalanmıyor, eski veri yerinde | Geçti |
| [U-B] | `eski-veriyi-aktar.html` ile alınan dosya → temiz profilde 7.0'a içe aktarma (kayıtlar + ayarlar, anahtar yok, ikinci içe aktarma kopya üretmiyor) | Geçti |
| [U-C] | 6.2'nin kendi CSV dışa aktarımı → temiz profilde 7.0 (yalnızca kayıtlar) | Geçti |
| [Katlama] | 360 px → 884×1104 → 360 px pencere değişiminde aynı oturum ve aynı nokta; geniş düzende adım listesi görünüyor | Geçti (pencere boyutu ile) |
| [09] | 320, 360, 412, 600×900, 768, 1440 px; koyu/açık; TR/EN; %130 yazı; 17 ekran × 9 yapılandırma = 153 ekran: yatay taşma, ekrandan taşan öğe, 44 px altı dokunma hedefi ve kesilmiş düğme metni → **0 sorun** | Geçti |
| Paket | Android sürüm paketi: `com.eray.yaklasma`, versionCode 10 / 7.0, minSdk 24, targetSdk 29, v1 imza, **sertifika parmak izi 6.2 ile aynı** (35 AA 51 30 …). Deneme paketi: `com.eray.yaklasma.debug`, ayrı imza. DEX ve manifest androguard ile ayrıştırıldı; sınıflar ve yöntemler Java kaynağıyla birebir. Üç paketteki `index.html` bayt bayt aynı. Kaynak ve paketlerde özel anahtar yok | Geçti |

## Doğrulanmadı (bu ortamda yapılamadı)

- **Gerçek Android cihazda kurulum ve çalıştırma.** APK'nın DEX kodu elle derlendi (bu ortamda Android SDK/Gradle
  indirilemiyor). Yapısı ayrıştırılarak kontrol edildi ama ART doğrulayıcısı gerçek cihazda çalıştırılmadı. Kurulumda
  sorun çıkarsa önce `EFT-ve-Sedona-7.0-deneme.apk` dene (ayrı uygulama, 6.2'ye dokunmaz) ve hatayı bana ilet.
  Yeniden üretme: `python3 tools/build_apk.py dist/web/index.html app.apk --debug`. Alternatif: `android/` projesini
  Android Studio'da açıp `assembleDebug`.
- **6.2'den yerinde güncelleme (Android)**: imza ve sürüm kodu uyumlu; gerçek cihazda eski WebView verisinin görünmesi
  denenmedi. Aynı paket adı ve aynı `file://` kaynağı kullanıldığı için verinin görünmesi beklenir; güncellemeden önce 6.2'de
  CSV dışa aktarman güvenli olur.
- **Android geri tuşu, dosya seçici, "Farklı kaydet" penceresi, gece modu bildirimi**: Java/DEX tarafı yazıldı, web
  tarafı tarayıcıda test edildi; cihazda uçtan uca denenmedi.
- **Gerçek katlanabilir cihaz**: pencere boyutu ile test edildi. Menteşe (iki ekran bölümü) taklidi bu Chrome sürümünde
  etkinleşmedi; menteşe düzeni doğrulanmadı.
- **Windows'ta `EFT ve Sedona.bat`**: Windows bu ortamda yok. Yolun doğru `file:///` adresine çevrilmesi ve Türkçe
  harfli/boşluklu klasörden açılış Chrome ile denendi; .bat ve PowerShell satırı gerçek Windows'ta çalıştırılmadı.
  Açılmazsa `index.html` dosyasını Edge ile açmak aynı veriyle çalışır.
- **Sesli okuma**: cihazda yüklü sese bağlı; bu ortamda ses yoktu, yalnızca "ses yok → metin" yolu görüldü.
- **Gerçek Anthropic API çağrısı**: bilerek yapılmadı (ücretli). Model kimliği `claude-haiku-5-5` ve API sürümü
  `2026-10-21` Anthropic'in güncel belgelerinden kontrol edildi; her ikisi de Ayarlar → AI'da değiştirilebilir.
