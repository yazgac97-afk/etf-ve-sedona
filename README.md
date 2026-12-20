# EFT ve Sedona

Yaklaşma kaygısı için EFT tapping ve Sedona Yöntemi egzersizleri. Tek kaynak web uygulaması; Windows ve Android
paketleri aynı `index.html` dosyasını kullanır. Kayıtlar yalnızca cihazda kalır; AI isteğe bağlıdır ve yalnızca
kullanıcının seçtiği metni, kendi anahtarıyla gönderir.

| Klasör | İçerik |
|---|---|
| `app/src/` | Uygulama kaynakları (ekranlar, oturum denetleyicisi, içerik, depolama, AI, platform) |
| `app/vendor/fonts/` | Inter ve IBM Plex Mono (OFL), internetsiz |
| `tools/` | `build_web.py` (tek dosya derleme), `build_apk.py` (SDK'sız APK), `package.py` (teslim paketi) |
| `android/` | Android kabuğu (Gradle / Android Studio) |
| `windows/` | Windows başlatıcısı ve 6.2 veri dışa aktarıcı |
| `tests/` | Chrome ile otomatik kabul, klavye, geçiş, katlama ve görsel testler |
| `docs/` | Kurulum ve veri taşıma, sürüm notları, test sonuçları |

    python3 tools/build_web.py
    python3 tools/build_apk.py dist/web/index.html app-deneme.apk --debug
    npm ci && npm test

İmza anahtarı bu depoda yoktur ve eklenmemelidir. Hazır paketler: Releases.
