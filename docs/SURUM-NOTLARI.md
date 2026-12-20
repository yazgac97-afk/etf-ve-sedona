# EFT ve Sedona 7.0 — Sürüm notları

## Öne çıkanlar

- **"1 dakikam var"**: tek dokunuşla, internetsiz, sessiz 60 saniyelik nefes rehberi (4 sn al, 6 sn ver, 6 döngü).
  İstediğin an *Geç*, *Duraklat* veya *Kendi ritmimle*. Ardından tek soru: "Bugün ne yapmak istersin?"
  (Sadece selam vereceğim / Ortam uygunsa kısa bir soru soracağım / Şimdilik burada bırakacağım). *Sonra tamamla* dersen
  Bugün ekranında **"Nasıl geçti?"** kartı seni bekler; niyetini yeniden yazman gerekmez.
- **Nasıl geçti?** akışı: sonuç (Konuştum / Konuşmadım / Ortam uygun değildi / Belirtmedim), "Ne olacağını düşündüm?" ve
  "Gerçekte ne oldu?" ayrı alanlar, istersen kısa bir Sedona turu. Hepsi **tek deneyim** olarak sayılır; başlangıç,
  çalışma sonrası ve olay sonrası puanları ayrı saklanır.
- **Tam hazırlık · 3–5 dk**: puan → 1 dakika nefes → kısa EFT → altındaki istek → niyet (+ isteğe bağlı son puan).
- **Tek oturum denetleyicisi**: süreler gerçek geçen aktif zamana göre ölçülür. Panel açılınca, uygulama arka plana
  geçince ya da duraklatınca süre durur; dönüşte bilinçli olarak *Devam et* dersin. Aynı anda gelen "Sonraki" + süre bitimi
  ya da çift dokunma yalnızca bir adım ilerletir. Yarım kalan oturum kapanıp açılınca *Kaldığım yerden devam et* ile döner.
- **Yeni görünüm**: Trading Technologies / Autospreader disiplini; koyu (#101215) ve açık (#EEF1F4) tema, Sistem seçeneği.
  Inter + IBM Plex Mono yazı tipleri uygulamanın içinde (internetsiz). Egzersiz ekranlarında tek talimat, tek ana düğme.
- **Telefon, katlanabilir ve masaüstü düzeni**: dar ekranda alt menü; 700 px üstünde sol menü/adım listesi;
  1100 px üstünde sağda Rehber paneli. Katlama/açma, döndürme ve bölünmüş ekran oturumu yeniden başlatmaz.
  Windows'ta 760 px sınırı kaldırıldı; pencere ekran boyutuna göre açılır; kayıt listesi ve ayrıntı yan yana.
- **Klavye**: Enter ana işlem, Boşluk duraklat/devam, ← → adım, Esc önce paneli kapatır sonra oturumu duraklatır.
  Android geri tuşu: klavye → panel → adım; oturum asla kaybolmaz.
- **Öğren**: 20 ders (TR/EN aynı kimlikle), grup ve arama, kaldığın paragraftan devam, favoriler, yazı boyutu,
  açıkça *Tamamladım*. Uygulamalı derslerde ana fikir, gerçekçi örnek, kısa pratik ve gerekçeli kontrol sorusu.
  Pratik düğmesi egzersizi açar ve bitince okuduğun yere döner. 7 günlük plan işaretlenebilir.
- **Kayıt**: tarih (Son 7 gün / Son 30 gün / Tümü / Özel aralık), yöntem ve konu filtresi; sayıların hangi filtreye
  göre olduğu yazılır. Ortalama değişim yalnızca hem önce hem sonra puanı olan oturumlardan hesaplanır
  (ör. 7→4, 3→5, 0→0, boş→4 = 4 oturum, 3 eşleşmiş çift, ortalama 0,33 puan azalma). Grafik ekseni sabit 0–10,
  sütunlar dokunulabilir, tablo görünümü var. Düzenle, sil, geri al.
- **Rehber (AI)**: tek panel; her adımda en yararlı iki öneri + *Tümü*. Varsayılan olarak yalnızca yazdığın metin gider;
  adım, ders bölümü, seçtiğin kayıtlar ve notlar ayrı ayrı eklenir. Gönderilecek isteğin tamamı önceden görülebilir.
  EFT önerileri seçilebilir "kurulum cümlesi + hatırlatma" çiftleri olarak gelir; *EFT'de kullan* düzenlenebilir hâlde
  doğru oturuma yazar. İptal, zaman aşımı, ağ, anahtar, kota hataları ayrı ayrı anlatılır; geç gelen yanıt başka ekrana yazılmaz.
  Anahtar olmadan *Hazır öneri* internetsiz çalışır.

## 6.2'deki hataların düzeltmeleri

1. Dil/tema değiştirmek artık açık oturumu sıfırlamıyor; tur, soru, süre, seçimler ve yazdığın metin korunuyor.
   Yazdığın metin otomatik çevrilmiyor.
2. Sedona'da puan seçilmediğinde 5 yazılmıyor; puan boş kalıyor. Eski gerçek 5'ler değiştirilmedi.
3. Ders açmak "tamamlandı" sayılmıyor. TR ve EN başlıklar tek ders kimliğine bağlı; 6.2'de açılmış dersler
   "Daha önce açıldı" olarak geliyor.
4. 800 kayıt sınırı kaldırıldı. Kaydetme başarısız olursa "Kaydedildi" denmiyor; taslak korunuyor, *Tekrar dene* ve
   *Yedeği indir* çıkıyor.
5. AI'ya son 30 kaydın notları kendiliğinden eklenmiyor; başka modüllerin konuları sızmıyor; önizleme kesilmiyor.
6. Hazırlıktaki kısa EFT'de AI düğmesinin adı, yaptığı iş ve görevi aynı kaynaktan geliyor.
7. Süreler setInterval sayarak ilerlemiyor; tek denetleyici gerçek aktif süreyi ölçüyor; ekran kapanınca
   dinleyiciler, sayaçlar ve istekler temizleniyor.

## Yeri değişen özellikler (6.2 → 7.0)

| 6.2'de | 7.0'da |
|---|---|
| 7 sekmeli alt menü (Ana, Hazırlık, EFT, Sedona, Öğren, Kayıt, AI) | 4 sekme: **Bugün, Pratik, Öğren, Kayıt**. Hazırlık, EFT ve Sedona *Pratik* altında ayrı ayrı; Bugün ekranından da doğrudan açılır |
| AI sekmesi ve yüzen ✦ düğmesi | Üst çubukta **Rehber** (telefonda alttan açılan panel, masaüstünde sağ panel); egzersiz sırasında **Yardım** içinde |
| Üst çubukta saniyeli saat ve "AI READY" | Kaldırıldı (anahtar varlığı bağlantı başarısı gibi gösterilmiyor) |
| Üst çubukta EN düğmesi ve tema düğmesi | **Ayarlar** (üstteki dişli) → Görünüm; egzersiz sırasında **Yardım** içinde dil değiştirme |
| Kayıt ekranında "Ayarlar" kartı, API anahtarı alanı | **Ayarlar** ekranı; anahtar artık yalnızca oturum süresince bellekte |
| Kayıt → CSV dışa aktar | Kayıt → Dışa aktar: filtrelenmiş veya tüm kayıtlar; ayrıca geri yüklenebilir **JSON yedek** |
| Kayıt → Tümünü sil | **Ayarlar → Veri → Tüm kayıtları sil** (iki adımlı onay, öncesinde yedek önerisi, *Geri al*) ve kayıt başına Sil + Geri al |
| AI çeviri | Rehber → *TR ↔ EN çeviri* (yalnızca çevrilecek metin gönderilir) |
| "Neden?" açılır kutuları | "Nasıl bulurum?" (EFT) ve "Biraz daha açıkla" (Sedona) |
| Dersteki "puan 0–1 olana kadar tekrarla" | Kaldırıldı; her turdan sonra durmak geçerli bir seçenek |

## Bilinen sınırlar

- Android'de yalnızca v1 (JAR) imzası var (6.2 ile aynı); hedef SDK 29 olduğu için kurulum ve güncelleme için yeterli.
- Anahtar kalıcı saklanmıyor: tarayıcı tabanlı uygulamada güvenli bir anahtar deposu yok.
- Çevrimdışı sesli okuma, cihazda Türkçe/İngilizce ses varsa çalışır; yoksa metin gösterilir.
