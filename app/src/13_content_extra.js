/* Hand-written practice content for 7.0 (TR/EN). Natural sentences, no auto-suffixing of user text. */
ES.EFT_SCENARIOS = {
  before: [
    { id: 'knot', tr: ['İçimdeki düğüm', 'Yaklaşmayı düşündüğümde içimde bir düğüm oluşuyor.', 'İçimdeki düğüm'], en: ['The knot inside', 'When I think about approaching, a knot forms inside me.', 'The knot inside'] },
    { id: 'walk', tr: ['Yanına gitmek', 'Göz göze geldikten sonra yanına gitmekten çekiniyorum.', 'Yanına gitmek'], en: ['Walking over', 'After eye contact I hesitate to walk over.', 'Walking over'] },
    { id: 'words', tr: ['Ne diyeceğimi bilememek', 'Ne diyeceğimi bilememekten korkuyorum.', 'Ne diyeceğimi bilememek'], en: ['Not knowing what to say', 'I’m afraid of not knowing what to say.', 'Not knowing what to say'] },
    { id: 'watched', tr: ['İzlendiğimi düşünmek', 'Başkalarının beni izlediğini düşünüyorum.', 'İzlendiğimi düşünmek'], en: ['Feeling watched', 'I keep thinking other people are watching me.', 'Feeling watched'] }
  ],
  during: [
    { id: 'first', tr: ['İlk cümlede takılmak', 'İlk cümlede takılmaktan çekiniyorum.', 'İlk cümlede takılmak'], en: ['Getting stuck on the first sentence', 'I’m wary of getting stuck on my first sentence.', 'Getting stuck on the first sentence'] },
    { id: 'voice', tr: ['Sesimin titremesi', 'Sesimin titremesinden çekiniyorum.', 'Sesimin titremesi'], en: ['My voice shaking', 'I’m wary of my voice shaking.', 'My voice shaking'] },
    { id: 'silence', tr: ['Sessizlik anı', 'Bir an sessizlik olursa ne yapacağımı bilememekten çekiniyorum.', 'Sessizlik anı'], en: ['A moment of silence', 'I’m wary of not knowing what to do if there’s a moment of silence.', 'A moment of silence'] },
    { id: 'bored', tr: ['Sıkıldığını düşünmek', 'Onun sıkıldığını düşünüp geriliyorum.', 'Sıkıldığını düşünmek'], en: ['Thinking she’s bored', 'I tense up thinking she might be bored.', 'Thinking she’s bored'] }
  ],
  after: [
    { id: 'shame', tr: ['Kalan utanç', 'Reddedilmenin bıraktığı utancı hâlâ hissediyorum.', 'Kalan utanç'], en: ['Leftover embarrassment', 'I still feel the embarrassment the rejection left.', 'Leftover embarrassment'] },
    { id: 'again', tr: ['“Yine olmadı”', '“Yine olmadı” düşüncesi aklımdan çıkmıyor.', '“Yine olmadı”'], en: ['“It didn’t work again”', 'The thought “it didn’t work again” keeps coming back.', '“It didn’t work again”'] },
    { id: 'angry', tr: ['Kendime kızgınlık', 'Kendime kızgınım.', 'Kendime kızgınlık'], en: ['Being angry at myself', 'I’m angry at myself.', 'Being angry at myself'] }
  ]
};
ES.EFT_MOMENTS = { tr: { before: 'Önce', during: 'O sırada', after: 'Sonrasında' }, en: { before: 'Before', during: 'During', after: 'Afterwards' } };
/* body areas with a full, grammatical sentence per language (no suffix glued onto free text) */
ES.BODY_AREAS = [
  { id: 'chest', tr: ['Göğüs', 'Bunu en çok göğsümde hissediyorum.'], en: ['Chest', 'I feel it most in my chest.'] },
  { id: 'stomach', tr: ['Mide', 'Bunu en çok midemde hissediyorum.'], en: ['Stomach', 'I feel it most in my stomach.'] },
  { id: 'throat', tr: ['Boğaz', 'Bunu en çok boğazımda hissediyorum.'], en: ['Throat', 'I feel it most in my throat.'] },
  { id: 'shoulders', tr: ['Omuzlar', 'Bunu en çok omuzlarımda hissediyorum.'], en: ['Shoulders', 'I feel it most in my shoulders.'] },
  { id: 'face', tr: ['Yüz', 'Bunu en çok yüzümde hissediyorum.'], en: ['Face', 'I feel it most in my face.'] },
  { id: 'hands', tr: ['Eller', 'Bunu en çok ellerimde hissediyorum.'], en: ['Hands', 'I feel it most in my hands.'] },
  { id: 'legs', tr: ['Bacaklar', 'Bunu en çok bacaklarımda hissediyorum.'], en: ['Legs', 'I feel it most in my legs.'] }
];
ES.EFT_CLOSERS = {
  tr: { accept: 'Şu an böyle hissetmeme izin verebilirim.', again: 'Bu konuda hâlâ biraz gerginlik kalmış olabilir. Bunu da kabul edebilirim.', againRem: 'Kalan gerginlik', choice: 'Bu durumda sakin ve meraklı kalmayı seçebilirim.', choiceRem: 'Sakin ve meraklı' },
  en: { accept: 'I can let myself feel this way right now.', again: 'There may still be some tension about this. I can accept that too.', againRem: 'The remaining tension', choice: 'In this situation I can choose to stay calm and curious.', choiceRem: 'Calm and curious' }
};
/* Sedona wants: stable ids; descriptions are examples, the user decides */
ES.WANTS = [
  { id: 'approval', tr: ['Onay', 'Örn. beğenilmek, reddedilmemek'], en: ['Approval', 'e.g. being liked, not being rejected'] },
  { id: 'control', tr: ['Kontrol', 'Örn. nasıl gideceğini önceden bilmek'], en: ['Control', 'e.g. knowing in advance how it will go'] },
  { id: 'security', tr: ['Güvenlik', 'Örn. rezil olmamak, güvende kalmak'], en: ['Security', 'e.g. not embarrassing myself, staying safe'] },
  { id: 'separation', tr: ['Ayrılık', 'Örn. kendimi korumak için uzak durmak'], en: ['Separation', 'e.g. keeping distance to protect myself'] }
];
ES.INTENTS = {
  quick: [
    { id: 'hello', tr: 'Sadece selam vereceğim', en: 'I’ll just say hello' },
    { id: 'question', tr: 'Ortam uygunsa kısa bir soru soracağım', en: 'If the moment fits, I’ll ask a short question' },
    { id: 'leave', tr: 'Şimdilik burada bırakacağım', en: 'I’ll leave it here for now' }
  ],
  prep: [
    { id: 'hello', tr: 'Sadece selam vereceğim', en: 'I’ll just say hello' },
    { id: 'observe', tr: 'Tek bir samimi gözlem paylaşacağım', en: 'I’ll share one genuine observation' },
    { id: 'question', tr: 'Ortam uygunsa kısa bir soru soracağım', en: 'If the moment fits, I’ll ask a short question' },
    { id: 'curious', tr: 'Merak ederek gideceğim, kanıtlamak için değil', en: 'I’ll go out of curiosity, not to prove anything' },
    { id: 'leave', tr: 'Şimdilik burada bırakacağım', en: 'I’ll leave it here for now' }
  ]
};
ES.OUTCOMES = [
  { id: 'talked', tr: 'Konuştum', en: 'I talked' },
  { id: 'not_talked', tr: 'Konuşmadım', en: 'I didn’t talk' },
  { id: 'not_suitable', tr: 'Ortam uygun değildi', en: 'The moment wasn’t right' },
  { id: 'unspecified', tr: 'Belirtmedim', en: 'Not specified' }
];
ES.TIPS = {
  tr: ['Hedefin başarılı bir konuşma değil, yalnızca ilk cümle olabilir.', 'Puanın 4 ya da 5 olsa da yaklaşmayı seçebilirsin; 0’ı beklemek şart değil.', 'Ret bir hüküm değil, bir denemeden kalan bilgidir. Karşındakinin sınırına saygı göster ve kendine nazik ol.', 'Hatırlatma ifadesini kendi kelimelerinle yaz; senin cümlen sana daha tanıdık gelir.', 'Sedona’da “hayır” da bir cevaptır. Dürüst bir cevap, zorlanmış bir “evet”ten daha kullanışlıdır.', 'Bir dakika nefes, sonra bir dakika bırakma: kısa bir pratik de sayılır.', '“Onu etkilemeliyim” yerine “Onu merak ediyorum” diye gitmeyi dene.', 'Durmak ve vazgeçmek her zaman geçerli seçimlerdir.'],
  en: ['Your goal can be just the first sentence, not a “successful conversation”.', 'You can choose to approach at a 4 or 5; waiting for 0 isn’t required.', 'A no isn’t a verdict; it’s information from an attempt. Respect the other person’s boundary and be kind to yourself.', 'Write the reminder in your own words; your sentence feels more familiar to you.', 'In Sedona “no” is an answer too. An honest answer is more useful than a forced “yes”.', 'One minute of breathing, then one minute of releasing: a short practice counts.', 'Try going with “I’m curious about her” instead of “I must impress her”.', 'Stopping and walking away are always valid choices.']
};
/* Local, offline "ready suggestions" (editable). Never presented as AI output. */
ES.LOCAL = {
  greetings: {
    tr: ['Merhaba, bir şey sorabilir miyim? Bu kafede neyi önerirsin?', 'Selam. Kitabın ilgimi çekti, nasıl buluyorsun?', 'Merhaba, sıra burada mı başlıyor?', 'Selam, kendimi tanıtmak istedim. Ben …'],
    en: ['Hi, can I ask you something? What would you recommend here?', 'Hi. Your book caught my eye, how are you finding it?', 'Hi, is this where the line starts?', 'Hi, I just wanted to introduce myself. I’m …']
  },
  sedonaSimple: {
    tr: ['Bu hisse bir an yer açabilir misin?', 'Şu an bırakamasan da olur. Bir nefes boyunca kalmasına izin ver.', 'İstersen burada bırakabilirsin.'],
    en: ['Could you make a little room for this feeling?', 'It’s fine if you can’t let go right now. Let it stay for one breath.', 'You can stop here if you like.']
  }
};
ES.CRISIS = {
  tr: { title: 'Zor bir an mı?', body: 'Egzersizi şimdi bırakabilirsin. Güvendiğin biriyle konuşmak iyi gelebilir. Kendin ya da bir başkası için acil bir tehlike varsa Türkiye’de 112’yi ara. Kaygı günlük hayatını zorlaştırıyorsa bir ruh sağlığı uzmanıyla görüşmeyi düşünebilirsin.', stop: 'Egzersizi bırak' },
  en: { title: 'A hard moment?', body: 'You can stop the exercise now. Talking to someone you trust may help. If you or someone else is in immediate danger, call your local emergency number (112 in Turkey and across the EU). If anxiety is making daily life hard, consider talking to a mental health professional.', stop: 'Stop the exercise' },
  /* words that should switch the guide from coaching to safety; checked on the user's own text before sending */
  words: ['intihar', 'kendimi öldür', 'ölmek istiyorum', 'canıma kıy', 'kendime zarar', 'yaşamak istemiyorum', 'suicide', 'kill myself', 'want to die', 'end my life', 'hurt myself', 'self-harm', 'self harm']
};
