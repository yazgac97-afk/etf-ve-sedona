"""Generates app/src/content_lessons.js from the 6.2 lesson texts (inventory/d62.json) with documented edits."""
import json, sys, os
d = json.load(open(sys.argv[1]))
IDS = ['purpose','sud','eft-steps','eft-map','eft-tips','sed-basics','sed-ways','sed-wants','families','limits',
       'four-moments','reminder','rejection','plan7','faq','aspects','resistance','predict','read-log','sources']
EDITS = {
 'tr': {
  'eft-steps': [
   ('<p><b>3. Kurulum cümlesi.</b> Karate noktasına vururken: “Her ne kadar [sorun] olsa da, kendimi tamamen ve derinden kabul ediyorum.” Bu cümle sorunu kabul eder ve kendini kabul etmeyi ekler.</p>',
    '<p><b>3. Kurulum cümlesi.</b> Elin kenarındaki karate noktasına vururken konuyu adlandıran kısa bir cümle söyle. Uygulama iki doğal cümle önerir: “İlk cümlede takılmaktan çekiniyorum. Şu an böyle hissetmeme izin verebilirim.” Klasik kalıbı da kullanabilirsin: “Her ne kadar …, kendimi tamamen ve derinden kabul ediyorum.”</p>'),
   ('<p><b>5. Yeniden puanla.</b> Puan 0–1 olana kadar turu tekrarla.</p>',
    '<p><b>5. Yeniden puanla.</b> İstersen bir tur daha yap. Puan düşse de, aynı kalsa da, yükselse de bitirmek ya da ara vermek her zaman geçerli bir seçim.</p>'),
   ('Puan düşmüyorsa genelde konu fazla geneldir. Bir sahneye, bir yüze, bir cümleye in.','Puan düşmüyorsa konuyu daraltmayı deneyebilirsin: bir sahne, bir yüz, bir cümle.')],
  'sud': [('Düşünme; ilk gelen sayı genelde doğrudur. Önce ve sonra puanlamak, tekniğin o anda işe yarayıp yaramadığını görmeni ve kayıtlarda zaman içindeki eğilimi izlemeni sağlar.','Uzun düşünmene gerek yok; ilk gelen sayı yeterli. 0 da geçerli bir puandır. Puan vermek istemezsen “Puan vermeden devam et” diyebilirsin. Önce ve sonra puanlamak, o anki değişimi ve kayıtlarda zaman içindeki eğilimi görmeni sağlar.')],
  'eft-tips': [('“Her ne kadar ... olsa da, sakin ve meraklı kalmayı seçiyorum.”','“Bu durumda sakin ve meraklı kalmayı seçebilirim.”')],
  'limits': [('*','<h3>Yöntem</h3><p>Bu uygulama EFT ve Sedona Metodu’nun nasıl uygulandığını anlatır: hangi adımlar, hangi sorular, hangi sıra. Bunlar kendi kendine uygulanan rahatlama yöntemleridir.</p><h3>Kanıt</h3><p>Uygulama, bu yöntemlerin etkinliği hakkında bir iddiada bulunmaz ve puan düşüşü vaat etmez. Bilimsel kanıtı merak ediyorsan güncel, hakemli kaynaklara bakmak ve bir uzmanla konuşmak en sağlıklısı. Kayıtların yalnızca senin deneyimini gösterir; genel bir sonuç kanıtı değildir.</p><h3>Sınırlar</h3><p>Bu uygulama tedavi yerine geçmez. Kaygı günlük hayatını belirgin biçimde kısıtlıyorsa bir ruh sağlığı uzmanıyla görüşmek iyi olur. Acil bir tehlike varsa Türkiye’de 112’yi ara.</p>')],
  'faq': [('<br>Konuyu daralt: bir sahne, bir yüz, bir cümle. Ya da Sedona’ya geç; bazen istek seviyesinde çalışmak daha hızlı açar.</p>','<br>Konuyu daralt: bir sahne, bir yüz, bir cümle. Ya da Sedona’yı dene; farklı bir yol farklı bir açı sunabilir. Ara vermek ya da bitirmek de geçerli.</p>'),
          ('<br>Kısa ve sık, uzun ve seyrekten iyidir. Kayıttaki “seri” sayacı bunun için var.</p>','<br>Sana uyan sıklığı kayıtlarından görebilirsin. Bir dakikalık pratik de sayılır. Seri sayacını istemezsen Ayarlar’dan gizleyebilirsin.</p>')],
  'sources': [('*','<p class="mut">EFT temel akışı: SUD puanı, karate noktasında kurulum cümlesi, yüz ve üst gövde noktaları, yeniden puanlama (Amy Clemente, EFT kursu).<br>Sedona temel soruları: Jack Canfield, “The Basic Releasing Questions”; Hale Dwoskin, The Sedona Method (2003).<br>Dört istek ve üç teknik: Well+Good, “The Sedona Method” makalesi.<br>Acil çağrı: Türkiye’de acil numaralar 112’de birleştirilmiştir (İçişleri Bakanlığı açıklaması, basın haberleri).<br>Fontlar: Inter ve IBM Plex Mono (SIL Open Font License 1.1).</p>')],
 },
 'en': {
  'eft-steps': [
   ('<p><b>3. Setup statement.</b> While tapping the karate chop point: “Even though [problem], I deeply and completely accept myself.” It acknowledges the problem and adds self-acceptance.</p>',
    '<p><b>3. Setup statement.</b> While tapping the karate chop point on the edge of your hand, say a short sentence that names the topic. The app suggests two plain sentences: “I’m wary of getting stuck on my first sentence. I can let myself feel this way right now.” The classic form works too: “Even though …, I deeply and completely accept myself.”</p>'),
   ('<p><b>5. Re-rate.</b> Repeat until the score is 0–1.</p>',
    '<p><b>5. Re-rate.</b> Do another round if you like. Whether the score drops, stays or rises, finishing or taking a break is always a valid choice.</p>'),
   ('If the score won’t drop, the topic is usually too general. Go down to one scene, one face, one sentence.','If the score isn’t dropping, you can try narrowing the topic: one scene, one face, one sentence.')],
  'sud': [('Don’t think; the first number is usually right. Rating before and after shows whether the technique helped in the moment, and the log shows the trend over time.','No need to think long; the first number is enough. 0 is a valid score. If you’d rather not rate, choose “Continue without a score”. Rating before and after shows the change in the moment, and the log shows the trend over time.')],
  'eft-tips': [('“Even though ..., I choose to stay calm and curious.”','“In this situation I can choose to stay calm and curious.”')],
  'limits': [('*','<h3>Method</h3><p>This app explains how EFT and the Sedona Method are practised: which steps, which questions, in what order. They are self-applied relaxation methods.</p><h3>Evidence</h3><p>The app makes no claim about how well these methods work and promises no drop in your score. If you want to know about the scientific evidence, look at current peer-reviewed sources and talk to a professional. Your log shows only your own experience; it is not general proof.</p><h3>Limits</h3><p>This app is not a substitute for treatment. If anxiety clearly limits your daily life, it is worth seeing a mental health professional. If someone is in immediate danger, call your local emergency number (112 in Turkey).</p>')],
  'faq': [('<br>Narrow the topic: one scene, one face, one sentence. Or switch to Sedona; sometimes working at the level of the want opens it faster.</p>','<br>Narrow the topic: one scene, one face, one sentence. Or try Sedona; a different way can offer a different angle. Taking a break or stopping is valid too.</p>'),
          ('<br>Short and frequent beats long and rare. That’s what the streak counter is for.</p>','<br>Your log shows what frequency suits you. A one-minute practice counts too. If you’d rather not see the streak, hide it in Settings.</p>')],
  'sources': [('*','<p class="mut">EFT basic flow: SUD rating, setup statement on the karate chop point, face and upper-body points, re-rating (Amy Clemente, EFT course).<br>Sedona basic questions: Jack Canfield, “The Basic Releasing Questions”; Hale Dwoskin, The Sedona Method (2003).<br>Four wants and three techniques: Well+Good, “The Sedona Method”.<br>Emergency calls: in Turkey all emergency numbers are combined under 112 (Ministry of Interior announcement, press reports).<br>Fonts: Inter and IBM Plex Mono (SIL Open Font License 1.1).</p>')],
 }}
out = {}
for L in ['tr','en']:
    a = d[L]['lessons'][:-1] + d[L]['more_lessons'] + d[L]['deep_lessons'] + d[L]['lessons'][-1:]
    assert len(a) == 20
    for i,(title, body) in enumerate(a):
        lid = IDS[i]
        for old, new in EDITS[L].get(lid, []):
            if old == '*': body = new
            else:
                assert old in body, (L, lid, old[:60]); body = body.replace(old, new)
        import re
        assert not re.search('0–1(?!0)', body), (L, lid)
        out.setdefault(lid, {'id': lid})[L] = {'title': title, 'html': body}
legacy_titles = {}
for L in ['tr','en']:
    a = d[L]['lessons'][:-1] + d[L]['more_lessons'] + d[L]['deep_lessons'] + d[L]['lessons'][-1:]
    for i,(title,_) in enumerate(a): legacy_titles[title] = IDS[i]
js = '/* generated by tools/gen_lessons.py from the 6.2 lesson texts; edit via the generator */\nES.LESSON_TEXT=' + json.dumps([out[i] for i in IDS], ensure_ascii=False, indent=0) + ';\nES.LEGACY_LESSON_TITLES=' + json.dumps(legacy_titles, ensure_ascii=False) + ';\n'
open(sys.argv[2], 'w', encoding='utf-8').write(js)
print('ok', len(js))
