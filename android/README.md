# Android kabuğu (EFT ve Sedona 7.0)

Uygulamanın tamamı `assets/index.html` içindedir; Windows paketindeki dosyayla bayt bayt aynıdır.
Bu proje yalnızca ince bir kabuktur: geri tuşu, arka plana geçince duraklatma, gece modu,
sistemin "Farklı kaydet" penceresi ve içe aktarma için dosya seçici.

## İki yoldan derleme

**1) Android SDK ile (Gradle)**

    cd ..            # proje kökü
    python3 tools/build_web.py
    cd android
    gradle assembleDebug                       # com.eray.yaklasma.debug — ayrı uygulama, eskisinin üstüne yazmaz
    ES_KEYSTORE=... ES_KEYSTORE_PASS=... ES_KEY_ALIAS=... ES_KEY_PASS=... gradle assembleRelease

Gradle wrapper bu pakete eklenmedi (bu ortamda Google Maven'a erişilemiyor); kendi Gradle 8.7+ kurulumunla çalıştır
ya da Android Studio'da aç.

**2) SDK olmadan (bu teslimatta kullanılan yol)**

    python3 tools/build_apk.py dist/web/index.html out.apk --key /güvenli/yer/imza.pem
    python3 tools/build_apk.py dist/web/index.html out-debug.apk --debug

`tools/build_apk.py` aynı Java mantığını elle yazılmış DEX olarak üretir (MainActivity.java ve Chrome.java ile birebir).
İmza anahtarı kaynak paketinde yoktur; `--key` ile verilmezse yalnızca `--debug` paketi üretilir.
