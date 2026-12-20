/* Lesson structure: stable ids, groups, key idea, example, practice target and check question (TR/EN).
   Lesson body texts live in 10_content_lessons.js (generated). */
ES.LESSON_GROUPS = [
  { id: 'start', tr: 'Başlangıç', en: 'Getting started', lessons: ['purpose', 'sud', 'limits', 'faq'] },
  { id: 'eft', tr: 'EFT', en: 'EFT', lessons: ['eft-steps', 'eft-map', 'eft-tips', 'reminder', 'aspects'] },
  { id: 'sedona', tr: 'Sedona', en: 'Sedona', lessons: ['sed-basics', 'sed-ways', 'sed-wants', 'families', 'resistance'] },
  { id: 'field', tr: 'Sahada', en: 'In the field', lessons: ['four-moments', 'predict', 'rejection', 'plan7'] },
  { id: 'log', tr: 'Kayıt ve kaynaklar', en: 'Log and sources', lessons: ['read-log', 'sources'] }
];

/* practice: which exercise the "Try it" button opens. q: check question; a: index of the correct option. */
ES.LESSON_META = {
  'purpose': {
    tr: { key: 'Yaklaşmadan önce kısa bir hazırlık, sonra kısa bir bırakma ve bir kayıt: uygulamanın bütün akışı bu.',
      ex: 'Kafede birini fark ettin. “1 dakikam var” ile nefes alırsın, niyetini seçersin, döndüğünde “Nasıl geçti?” ekranını doldurursun.' },
    en: { key: 'A short prep before you approach, a short release afterwards and one log entry: that is the whole flow.',
      ex: 'You notice someone in a café. “I have 1 minute” guides your breathing, you pick an intention, and when you’re back you fill in “How did it go?”.' },
    practice: 'quick'
  },
  'sud': {
    tr: { key: '0–10 puanı bir ölçümdür, sınav değil; 0 da geçerli bir puandır.',
      ex: 'Yaklaşmayı düşündüğünde göğsünde bir sıkışma var. Uzun düşünmeden “6” dersin. Puan vermek istemezsen boş bırakırsın.',
      q: 'Puan vermek istemediğinde uygulama ne yapar?',
      o: ['Otomatik olarak 5 yazar', 'Puanı boş bırakır', 'Devam etmene izin vermez'],
      why: '“Puan vermeden devam et” boş değer üretir. Uygulama senin yerine sayı uydurmaz; ortalamalar yalnızca gerçek puanlarla hesaplanır.' },
    en: { key: 'The 0–10 score is a measurement, not a test; 0 is a valid score.',
      ex: 'Thinking about approaching, you notice tightness in your chest. Without thinking long you say “6”. If you’d rather not rate, you leave it empty.',
      q: 'What does the app do when you don’t want to give a score?',
      o: ['It writes 5 automatically', 'It leaves the score empty', 'It won’t let you continue'],
      why: '“Continue without a score” stores an empty value. The app never invents a number for you; averages use real scores only.' },
    a: 1, practice: 'prep'
  },
  'eft-steps': {
    tr: { key: 'Spesifik bir konu seç, kısa bir kurulum cümlesi söyle, sekiz noktada hatırlatmayı tekrarla, sonra yeniden puanla.',
      ex: '“İlk cümlede takılmaktan çekiniyorum. Şu an böyle hissetmeme izin verebilirim.” Hatırlatma: “İlk cümlede takılmak.”',
      q: 'Bir turdan sonra puan aynı kaldı. Hangisi bu uygulamanın yaklaşımına uyar?',
      o: ['Puan 0 olana kadar tur yapmak zorundasın', 'Bir tur daha yapabilir, konuyu değiştirebilir ya da bitirebilirsin', 'Puanı düşük yazarak devam etmelisin'],
      why: 'Belirli bir puana inmek zorunlu değil. Bir tur daha, farklı bir konu, ara vermek ya da bitirmek: hepsi geçerli seçimler.' },
    en: { key: 'Pick a specific topic, say a short setup statement, repeat the reminder at eight points, then rate again.',
      ex: '“I’m wary of getting stuck on my first sentence. I can let myself feel this way right now.” Reminder: “Getting stuck on the first sentence.”',
      q: 'After a round your score stayed the same. Which fits this app’s approach?',
      o: ['You must keep going until it reaches 0', 'You can do another round, change the topic or stop', 'You should write a lower score and move on'],
      why: 'Reaching a particular score is never required. Another round, a different topic, a break or stopping are all valid choices.' },
    a: 1, practice: 'eft'
  },
  'eft-map': { practice: 'eft' },
  'eft-tips': {
    tr: { key: 'Hafif vur, cümleyi istersen içinden söyle; dışarıda kısa versiyon da yeterli.',
      ex: 'Kafede tam tur garip geliyorsa yalnızca karate noktası ve köprücük noktasıyla kısa bir tur yaparsın.',
      q: 'Kalabalık bir yerde tam tur yapmak istemiyorsun. Hangisi uygun?',
      o: ['Hiç yapmamak', 'Kısa bir tur ve cümleyi içinden söylemek', 'Daha sert vurmak'],
      why: 'Cümleyi içinden söyleyebilir, birkaç noktayla kısa bir tur yapabilirsin. Uygulamadaki “Hızlı tur” ayarı bunun için var.' },
    en: { key: 'Tap lightly, say the phrase silently if you like; outside, a short version is enough.',
      ex: 'If a full round feels odd in a café, you do a short round with just the karate chop and the collarbone point.',
      q: 'You’re somewhere crowded and don’t want to do a full round. What fits?',
      o: ['Skip it entirely', 'A short round, saying the phrase silently', 'Tap harder'],
      why: 'You can say the phrase silently and do a short round with a few points. The app’s “Quick round” setting is for this.' },
    a: 1, practice: 'eft'
  },
  'reminder': {
    tr: { key: 'Hatırlatma, kurulum cümlesinin 2–5 kelimelik kısaltmasıdır; kendi kelimelerin en iyisidir.',
      ex: 'Kurulum: “Bir an sessizlik olursa ne yapacağımı bilememekten çekiniyorum.” Hatırlatma: “Sessizlik anı.”',
      q: 'Hangisi daha kullanışlı bir hatırlatma ifadesi?',
      o: ['“Kaygı”', '“Onun bana boş boş bakması”', '“Her şey”'],
      why: 'Somut bir sahneyi anlatan ifade dikkatini konuda tutar. “Kaygı” ya da “her şey” çok geneldir.' },
    en: { key: 'The reminder is a 2–5 word shorthand of the setup statement; your own words work best.',
      ex: 'Setup: “I’m wary of not knowing what to do if there’s a moment of silence.” Reminder: “That moment of silence.”',
      q: 'Which is a more useful reminder phrase?',
      o: ['“Anxiety”', '“Her staring at me blankly”', '“Everything”'],
      why: 'A phrase describing a concrete scene keeps your attention on the topic. “Anxiety” or “everything” is too general.' },
    a: 1, practice: 'eft'
  },
  'aspects': {
    tr: { key: 'Bir konu birkaç yönden oluşabilir; yeni bir yön belirirse onu yeni konu olarak ele al.',
      ex: 'Onun tepkisi artık o kadar korkutmuyor ama arkadaşlarının güleceği düşüncesi belirdi. Bu yeni bir yön.',
      q: 'Bir turdan sonra his mideden boğaza geçti. Bu ne olabilir?',
      o: ['Başarısızlık', 'Yeni bir yön', 'Yanlış yapılan bir tur'],
      why: 'His yer değiştirdiğinde yeni bir yön ortaya çıkmış olabilir. Onu yeni bir puan ve yeni bir cümleyle ele alabilirsin.' },
    en: { key: 'A topic can have several aspects; if a new one appears, treat it as a new topic.',
      ex: 'Her reaction scares you less now, but the thought of her friends laughing has surfaced. That’s a new aspect.',
      q: 'After a round the feeling moved from your stomach to your throat. What might that be?',
      o: ['A failure', 'A new aspect', 'A round done wrong'],
      why: 'When a feeling moves, a new aspect may have surfaced. You can take it with a new score and a new sentence.' },
    a: 1, practice: 'eft'
  },
  'sed-basics': {
    tr: { key: 'Sorular cevap aramaz, yön gösterir; “hayır” da dürüst ve geçerli bir cevaptır.',
      ex: '“Bırakabilir misin?” sorusuna içinden “şu an hayır” dersin. Bu, soruları yanlış yaptığın anlamına gelmez.',
      q: '“Bırakabilir misin?” sorusuna “hayır” dedin. Hangisi doğru?',
      o: ['Yöntemi yanlış uyguluyorsun', '“Hayır” geçerli bir cevap; devam edebilir, yol değiştirebilir ya da bitirebilirsin', 'Cevabını değiştirmelisin'],
      why: 'Sorular bir davettir. Dürüst bir “hayır” sonrasında devam etmek, “Karşıla” yoluna geçmek ya da bitirmek senin seçimin.' },
    en: { key: 'The questions don’t seek an answer, they point a direction; “no” is an honest, valid answer.',
      ex: 'To “Could you let it go?” you answer “not right now” inside. That doesn’t mean you’re doing it wrong.',
      q: 'You answered “no” to “Could you let it go?”. Which is right?',
      o: ['You’re doing the method wrong', '“No” is valid; you can continue, switch ways or stop', 'You should change your answer'],
      why: 'The questions are an invitation. After an honest “no” you can continue, switch to “Welcome” or stop; it’s your choice.' },
    a: 1, practice: 'sedona'
  },
  'sed-ways': {
    tr: { key: 'Bırak, Karşıla ve Dal üç farklı yoldur; birinde takılırsan diğerine geçebilirsin.',
      ex: 'Bırakmaya direnç hissediyorsun. “Karşıla” yolunda hissin bir süre kalmasına izin verirsin.',
      q: 'Bırakmak zor geliyor. Hangi yol önce kalmasına izin vermeyi önerir?',
      o: ['Bırak', 'Karşıla', 'Dal'],
      why: '“Karşıla” yolunda bir şey yapmaya çalışmazsın; hissin olduğu gibi kalmasına izin verirsin.' },
    en: { key: 'Let go, Welcome and Dive in are three different ways; if you’re stuck in one, switch.',
      ex: 'You feel resistance to letting go. On the “Welcome” way you let the feeling stay for a while.',
      q: 'Letting go feels hard. Which way suggests allowing the feeling to stay first?',
      o: ['Let go', 'Welcome', 'Dive in'],
      why: 'On the “Welcome” way you don’t try to do anything; you let the feeling stay as it is.' },
    a: 1, practice: 'sedona'
  },
  'sed-wants': {
    tr: { key: 'Yönteme göre hislerin altında dört temel istek vardır: onay, kontrol, güvenlik, ayrılık.',
      ex: 'Yaklaşmadan önce “Ya beni beğenmezse?” diye düşünüyorsun. Altında onay isteği olabilir; karar senin.',
      q: '“Konuşmanın nasıl gideceğini önceden bilmek istiyorum.” Bu hangi isteğe yakın?',
      o: ['Onay', 'Kontrol', 'Ayrılık'],
      why: 'Sonucu önceden bilmek ve yönetmek istemek, yöntemdeki “kontrol” isteğine karşılık gelir.' },
    en: { key: 'According to the method, four basic wants lie under feelings: approval, control, security, separation.',
      ex: 'Before approaching you think “What if she doesn’t like me?”. Approval may be underneath; you decide.',
      q: '“I want to know in advance how the conversation will go.” Which want is that closest to?',
      o: ['Approval', 'Control', 'Separation'],
      why: 'Wanting to know and steer the outcome in advance matches the “control” want in the method.' },
    a: 1, practice: 'sedona'
  },
  'families': {
    tr: { key: 'Hissi adlandırmak, onunla özdeşleşmek yerine onu gözlemlemeni kolaylaştırır.',
      ex: '“Korkuyorum” yerine “Korku hissediyorum” demek, hisle aranda biraz mesafe açar.',
      q: 'Reddedildikten sonra aklından “Zaten istemiyordum” geçiyor. Yöntem bunu hangi aileye yakın görür?',
      o: ['Gurur', 'Korku', 'Kayıtsızlık'],
      why: 'Yönteme göre “zaten istemiyordum” düşüncesi gurur ailesine yakındır. Adlandırmak zorunlu değildir; yalnızca bir yardımcıdır.' },
    en: { key: 'Naming the feeling makes it easier to observe it instead of identifying with it.',
      ex: 'Saying “I feel fear” instead of “I am afraid” opens a little distance between you and the feeling.',
      q: 'After a rejection you think “I didn’t want it anyway”. Which family does the method see that as closest to?',
      o: ['Pride', 'Fear', 'Apathy'],
      why: 'In the method, “I didn’t want it anyway” sits close to the pride family. Naming is optional; it’s only a help.' },
    a: 0, practice: 'sedona'
  },
  'resistance': {
    tr: { key: 'Direnç de bir histir; aynı sorular ona da sorulabilir.',
      ex: '“Bu saçma, işe yaramaz” düşüncesi geliyor. “Bu direnci karşılayabilir misin?” diye sorarsın.',
      q: 'Sorulara sürekli “hayır” diyorsun. Hangisi uygun bir sonraki adım?',
      o: ['Kendini zorlayıp “evet” demek', 'Direnci de karşılamak, yol değiştirmek ya da bitirmek', 'Uygulamayı silmek'],
      why: 'Direnci karşılamak, “Karşıla” ya da “Dal” yoluna geçmek veya bitirmek geçerli seçimlerdir. Uygulama seni bir döngüye zorlamaz.' },
    en: { key: 'Resistance is a feeling too; the same questions can be asked of it.',
      ex: 'The thought “this is silly, it won’t work” comes up. You ask “Could you welcome this resistance?”.',
      q: 'You keep answering “no”. Which is a fitting next step?',
      o: ['Force yourself to say “yes”', 'Welcome the resistance too, switch ways or stop', 'Delete the app'],
      why: 'Welcoming the resistance, switching to “Welcome” or “Dive in”, or stopping are all valid. The app never forces you into a loop.' },
    a: 1, practice: 'sedona'
  },
  'four-moments': {
    tr: { key: 'Yaklaşma dört andan oluşur: fark etme, erteleme, adım ve sonrası.',
      ex: 'Onu fark ettin, “birazdan” dedin ve on dakika geçti. Bu, erteleme anı.',
      q: '“Şimdi uygun değil, birazdan” diye düşünüyorsun. Bu hangi an?',
      o: ['Fark etme', 'Erteleme', 'Sonrası'],
      why: '“Birazdan” ya da “şimdi uygun değil” düşünceleri erteleme anına aittir. “1 dakikam var” bu an için tasarlandı.' },
    en: { key: 'An approach has four moments: noticing, postponing, the step and afterwards.',
      ex: 'You noticed her, thought “in a minute”, and ten minutes passed. That’s the postponing moment.',
      q: 'You think “not a good time, in a minute”. Which moment is this?',
      o: ['Noticing', 'Postponing', 'Afterwards'],
      why: '“In a minute” or “not a good time” belong to the postponing moment. “I have 1 minute” is designed for it.' },
    a: 1, practice: 'quick'
  },
  'predict': {
    tr: { key: 'Tahmini ve gerçekte olanı ayrı yazmak, yorum ile gözlemi ayırmana yardım eder.',
      ex: 'Beklediğin: “Bana tuhaf bakacak.” Olan: “Gülümsedi, kısa cevap verdi.”',
      q: 'Hangisi bir gözlemdir?',
      o: ['“Beni sıkıcı buldu.”', '“Kısa cevap verip arkadaşına döndü.”', '“Benden hoşlanmadı.”'],
      why: '“Kısa cevap verip arkadaşına döndü” görülebilen bir davranışı anlatır. “Sıkıcı buldu” ve “hoşlanmadı” ise onun içinden geçenler hakkında bir yorumdur.' },
    en: { key: 'Writing your prediction and what actually happened separately helps you tell interpretation from observation.',
      ex: 'Expected: “She’ll look at me weirdly.” Happened: “She smiled and gave a short answer.”',
      q: 'Which one is an observation?',
      o: ['“She found me boring.”', '“She gave a short answer and turned to her friend.”', '“She didn’t like me.”'],
      why: '“She gave a short answer and turned to her friend” describes visible behaviour. “Found me boring” and “didn’t like me” are interpretations of what went on inside her.' },
    a: 1, practice: 'return'
  },
  'rejection': {
    tr: { key: 'Yaklaşmak senin eylemindir; ilgilenmemek karşı tarafın tercihidir ve sınırına saygı gösterilir.',
      ex: '“Şu an ilgilenmiyorum” dedi. Teşekkür eder, uzaklaşırsın. Sonra EFT’de “Sonrasında” anını seçebilirsin.',
      q: 'Karşındaki kişi ilgilenmediğini söyledi. Hangisi uygun?',
      o: ['Fikrini değiştirmesi için ısrar etmek', 'Sınırına saygı gösterip nazikçe ayrılmak', 'Arkadaşlarından yardım istemek'],
      why: 'İlgisizlik ya da ret bir sınırdır. Saygıyla ayrılmak doğru olandır; kalan hisle daha sonra çalışabilirsin.' },
    en: { key: 'Approaching is your action; not being interested is the other person’s choice, and their boundary is respected.',
      ex: 'She said “I’m not interested right now”. You thank her and step away. Later you can pick the “Afterwards” moment in EFT.',
      q: 'The person said they aren’t interested. What fits?',
      o: ['Insist so they change their mind', 'Respect their boundary and leave politely', 'Ask their friends for help'],
      why: 'Disinterest or a no is a boundary. Leaving respectfully is right; you can work with the remaining feeling later.' },
    a: 1, practice: 'eft-after'
  },
  'plan7': { practice: 'plan' },
  'read-log': {
    tr: { key: 'Asıl ölçüt puanın sıfıra inmesi değil; kayıtlar yalnızca senin deneyimini gösterir.',
      ex: 'Bu ay üç kez konuştun. Ortalama değişim küçük ama konuşma sayın arttı.',
      q: 'İki oturumun var: 7→4 ve boş→4. Ortalama değişim kaç oturumla hesaplanır?',
      o: ['İki oturum', 'Bir oturum (yalnızca iki puanı da olan)', 'Hiç'],
      why: 'Ortalama değişim yalnızca hem önce hem sonra puanı olan eşleşmiş oturumlarla hesaplanır. Eksik puan sıfır sayılmaz.' },
    en: { key: 'The real measure isn’t the score hitting zero; your log shows only your own experience.',
      ex: 'This month you talked three times. The average change is small, but the number of conversations went up.',
      q: 'You have two sessions: 7→4 and empty→4. How many sessions are used for the average change?',
      o: ['Two sessions', 'One session (only the one with both scores)', 'None'],
      why: 'The average change uses only matched sessions that have both a before and an after score. A missing score is never counted as zero.' },
    a: 1, practice: 'log'
  },
  'limits': {}, 'faq': {}, 'sources': {}
};

ES.PLAN7 = {
  tr: ['Öğren bölümünden iki ders oku ve evde bir tam EFT turu yap.', 'Evde bir Sedona turu: yaklaşmayı hayal et, hissi karşıla.', 'Dışarıda Tam hazırlığı yap; yaklaşmak zorunda değilsin.', 'Hazırlık + birine saati ya da kısa bir soru sor.', 'Hazırlık + bir gözlem paylaş (“Bu kitap iyi mi?”).', 'Hazırlık + sohbet başlatmayı dene; sonra “Nasıl geçti?” ekranını doldur.', 'Kayıtlarına bak: hangi yol sana daha uygun geldi?'],
  en: ['Read two lessons and do one full EFT round at home.', 'A Sedona round at home: imagine approaching, welcome the feeling.', 'Do the Full prep outside; you don’t have to approach.', 'Prep + ask someone the time or a short question.', 'Prep + share an observation (“Is that book good?”).', 'Prep + try starting a conversation; then fill in “How did it go?”.', 'Look at your log: which way suited you better?']
};
