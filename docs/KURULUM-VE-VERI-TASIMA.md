# EFT ve Sedona 7.0 — Kurulum ve eski kayıtları taşıma

Bu sürümde iki paket var ve ikisi de **aynı uygulama dosyasını** (`index.html`) kullanır.
Kayıtların, notların ve ders ilerlemen yalnızca kendi cihazında durur.

---

## Android

**Dosya:** `EFT-ve-Sedona-7.0.apk`

1. Dosyayı telefona indir ve aç. Android "bilinmeyen kaynak" uyarısı gösterirse, bu izni yalnızca dosyayı açtığın uygulama
   (ör. Dosyalar, Chrome) için ver. Cihazın genel korumalarını kapatman gerekmez.
2. **6.2 telefonda kuruluysa:** 7.0 onun üzerine *güncelleme* olarak kurulur (aynı paket adı `com.eray.yaklasma`,
   aynı imza, sürüm kodu 9 → 10). 6.2'yi silme — silersen eski kayıtlar da silinir.
3. Uygulamayı aç. Bugün ekranında **"6.2 verin bulundu"** kartı çıkar. *İncele* de, kayıt sayısını ve tarih aralığını gör, sonra *Aktar* de.
   - Aktarım eski veriyi silmez ve iki kez çalışsa bile kopya oluşturmaz.
   - Eski sürümdeki API anahtarı yeni sürüme **kopyalanmaz** ve ekranda gösterilmez. Ayarlar → AI'da
     *Eski anahtarı sil* düğmesi vardır.

**Deneme paketi:** `EFT-ve-Sedona-7.0-deneme.apk` ayrı bir uygulamadır (`com.eray.yaklasma.debug`, adı
"EFT ve Sedona (deneme)", ayrı bir imza). Asıl uygulamanın yanına kurulur, onun verisini görmez ve onun üzerine yazmaz.
Sadece denemek istersen kullan.

Gece modu: Ayarlar → Görünüm → Tema "Sistem" seçiliyse telefonun koyu/açık modunu izler.

## Windows

**Dosya:** `EFT-ve-Sedona-7.0-Windows.zip`

1. ZIP'i istediğin bir klasöre çıkar (ör. `Belgeler\EFT ve Sedona 7.0`). Klasör adında boşluk veya Türkçe harf olabilir.
2. `EFTveSedona` klasöründeki **`EFT ve Sedona.bat`** dosyasına çift tıkla. Microsoft Edge uygulama penceresinde, ekranına
   göre boyutlanmış olarak açılır. Edge bulunamazsa `index.html` varsayılan tarayıcında açılır.
3. Windows ilk açılışta "Windows kişisel bilgisayarınızı korudu" uyarısı gösterebilir: dosya internetten indirildiği için.
   *Ek bilgi → Yine de çalıştır* diyebilir ya da doğrudan `index.html` dosyasını Edge ile açabilirsin. Güvenlik
   ayarlarını kapatman gerekmez.

### 6.2 kayıtların Windows'ta nasıl taşınır?

Kayıtlar klasörde değil, Edge'in **tarayıcı profilinde** durur. 6.2 de 7.0 da Edge'in aynı varsayılan profilini kullanır.
Bu yüzden iki durum var:

| Durum | Ne yapmalı |
|---|---|
| 7.0'ı aynı bilgisayarda, aynı Windows kullanıcısıyla açıyorsun (eski klasörün üzerine çıkarsan da, yeni bir klasöre çıkarsan da) | Hiçbir şey. 7.0 açılınca **"6.2 verin bulundu"** kartı çıkar → *İncele* → *Aktar*. |
| Kart çıkmıyor (başka tarayıcı, başka Windows kullanıcısı ya da başka bilgisayar) | Aşağıdaki "dosya ile taşıma" yollarından birini kullan. |

**Dosya ile taşıma — 1. yol (önerilen, ayarlar ve açılmış dersler de gelir):**
1. ZIP'teki `eski-veriyi-aktar.html` dosyasını **6.2'yi kullandığın tarayıcıda** aç (Edge'e sürükleyip bırakabilirsin).
2. Sayfa kaç kayıt bulduğunu gösterir. *Dosyayı kaydet* de. API anahtarı bu dosyaya yazılmaz.
3. 7.0'da **Kayıt → İçe aktar** ile bu dosyayı seç, önizlemeyi kontrol et, *İçe aktar* de.

**Dosya ile taşıma — 2. yol (yalnızca kayıtlar):** 6.2'de Kayıt → *CSV dışa aktar* ile aldığın `yaklasma-kayit.csv`
dosyasını 7.0'da Kayıt → İçe aktar ile seç. CSV'de ayarlar ve ders ilerlemesi olmadığı için bunlar gelmez.

İçe aktarma her zaman önce önizleme gösterir; aynı dosyayı iki kez içe aktarmak kopya oluşturmaz; içe aktarmadan hemen
sonra *Geri al* ile önceki duruma dönebilirsin.

## Yedekleme

- **Kayıt → JSON yedek (geri yüklenebilir)** (veya Ayarlar → Veri): kayıtlar, ayarlar, ders ilerlemesi ve 7 günlük plan. Özel notlar yalnızca Kayıt ekranındaki
  *Özel notları dahil et* kutusunu işaretlersen dahil edilir. API anahtarı hiçbir yedeğe yazılmaz.
- **Kayıt → CSV**: Excel'de açılabilen tablo (Türkçe karakterler, tırnaklar ve satır sonları korunur). Filtrelenmiş
  kayıtlar ya da tümü. Notlar varsayılan olarak dahil değildir.
- Yeni bir cihaza geçerken JSON yedeği diğer cihazda Kayıt → İçe aktar ile yükle.

## AI rehberi (isteğe bağlı)

Uygulamanın bütün egzersizleri, dersleri ve kayıtları internetsiz ve anahtarsız çalışır. AI kullanmak istersen
Ayarlar → AI'ya kendi Anthropic API anahtarını gir.

- Anahtar yalnızca uygulama açıkken bellekte tutulur; diske, yedeğe, adrese veya hata kayıtlarına yazılmaz.
  Uygulamayı kapatınca tekrar girmen gerekir. (Bu bir tarayıcı uygulaması olduğu için güvenli anahtar deposu yoktur;
  bu yüzden kalıcı saklama bilerek yapılmıyor.)
- Varsayılan olarak yalnızca **senin yazdığın metin** gönderilir. Adım bilgisi, ders bölümü, seçtiğin kayıtlar ve notlar
  ayrı ayrı işaretlenir. *Gönderilecek veriyi incele* bölümünde isteğin tamamı (adres, başlıklar, metin) gönderilmeden önce görünür.
- *Bağlantıyı dene* düğmesine basmadan bağlantı başarılı sayılmaz. Ücretli bir istek yalnızca sen *Gönder* veya
  *Bağlantıyı dene* dediğinde yapılır.

## Kaynaktan yeniden derleme

Kaynak paketi (`EFT-ve-Sedona-7.0-kaynak.zip`):

    python3 tools/build_web.py                                   # dist/web/index.html
    python3 tools/build_apk.py dist/web/index.html app.apk --key <6.x imza anahtarı .pem>
    python3 tools/build_apk.py dist/web/index.html app-deneme.apk --debug
    npm ci && npm test                                           # Chrome ile otomatik testler (CHROME=... ile yol verilebilir)

`android/` klasörü Android Studio / Gradle ile açılabilen aynı kabuğun Java kaynağıdır. İmza anahtarı kaynak paketinde yoktur.
