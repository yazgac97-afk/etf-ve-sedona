/* AI guide: one provider layer (Anthropic Messages API), one guide component (bottom sheet on phones, right panel on wide screens).
   Privacy: by default only the user's own typed text is sent. Context blocks are opt-in per request and shown in full before sending.
   The preview and the real request are built from the same payload object. The API key lives only in memory for this session. */
(function () {
  const U = ES.U, D = ES.Data, t = ES.t, esc = U.esc, UI = ES.UI, A = ES.Actions;
  const ENDPOINT = 'https://api.anthropic.com/v1/messages';
  let KEY = ''; /* never written to storage, URL, logs or exports */
  const AI = ES.AI = {
    status: { kind: '', text: '' },
    hasKey: () => !!KEY,
    setKey(k) { KEY = String(k || '').trim(); },
    headers(masked) { return { 'content-type': 'application/json', 'x-api-key': masked ? (KEY ? KEY.slice(0, 7) + '…' + KEY.slice(-4) : '(' + ES.t('aiErr_nokey') + ')') : KEY, 'anthropic-version': D.settings.ai.version, 'anthropic-dangerous-direct-browser-access': 'true' }; },
    payload(system, messages, maxTokens) { return { model: D.settings.ai.model, max_tokens: maxTokens || D.settings.ai.maxTokens, system, messages }; },
    /* classify every failure separately: cancel, timeout, network, auth/CORS, billing/quota, permission, rate, overload, server, malformed */
    async send(payload, signal) {
      if (!KEY) return { ok: false, kind: 'nokey' };
      if (typeof navigator !== 'undefined' && navigator.onLine === false) return { ok: false, kind: 'offline' };
      let res; try { res = await fetch(ENDPOINT, { method: 'POST', headers: this.headers(false), body: JSON.stringify(payload), signal }); }
      catch (e) { if (e && e.name === 'AbortError') return { ok: false, kind: signal && signal.reason === 'timeout' ? 'timeout' : 'cancel' }; return { ok: false, kind: 'network' }; }
      let j = null; try { j = await res.json(); } catch (e) { return { ok: false, kind: 'bad', status: res.status }; }
      if (!res.ok) {
        const type = j && j.error && j.error.type; const msg = (j && j.error && j.error.message) || '';
        const kind = res.status === 401 ? (/^CORS requests are not allowed/.test(msg) ? 'cors' : 'auth') : res.status === 402 ? 'billing' : res.status === 403 ? 'permission' : res.status === 404 ? 'model' : res.status === 429 ? 'rate' : res.status === 529 ? 'overloaded' : res.status === 400 ? 'request' : 'server';
        return { ok: false, kind, status: res.status, type };
      }
      if (!j || !Array.isArray(j.content)) return { ok: false, kind: 'bad' };
      const text = j.content.filter(c => c && c.type === 'text').map(c => String(c.text || '')).join('').trim();
      if (!text) return { ok: false, kind: 'bad' };
      return { ok: true, text };
    },
    async test() {
      const ctrl = new AbortController(); const to = setTimeout(() => ctrl.abort('timeout'), 20000);
      const r = await this.send(this.payload('Reply with the single word OK.', [{ role: 'user', content: 'ping' }], 5), ctrl.signal); clearTimeout(to); return r;
    },
    errText(r) { return t('aiErr_' + (r.kind || 'server')) + (r.status ? ` (HTTP ${r.status})` : ''); }
  };

  /* ---------- actions with stable ids (never positional) ---------- */
  const ACT = ES.AI_ACTIONS = {
    'eft.pairs': { ctx: ['eft:topic', 'eft:setup', 'eft:result', 'prep:eft', 'eft:score'], inc: { step: true }, expect: 'pairs' },
    'eft.narrow': { ctx: ['eft:topic', 'eft:result'], inc: { step: true } },
    'eft.stuck': { ctx: ['eft:result', 'eft:tap'], inc: { step: true } },
    'prep.greet': { ctx: ['prep:intent', 'quick:after', 'today', 'practice'], inc: {} },
    'prep.intent': { ctx: ['prep:intent', 'quick:after', 'prep:want'], inc: { step: true } },
    'sed.simplify': { ctx: ['sedona:q', 'sedona:feel', 'sedona:way', 'sedona:want'], inc: { step: true } },
    'sed.cant': { ctx: ['sedona:q', 'sedona:result'], inc: { step: true } },
    'learn.quiz': { ctx: ['learn:lesson'], inc: { lesson: true } },
    'learn.simple': { ctx: ['learn:lesson'], inc: { lesson: true } },
    'log.summary': { ctx: ['log'], inc: { stats: true } },
    'translate': { ctx: ['*'], inc: {}, translate: true },
    'free': { ctx: ['*'], inc: {} }
  };
  const ctxKey = () => {
    const c = ES.Sess.cur;
    if (c && UI.route.session) return c.flow + ':' + (c.flow === 'prep' ? c.step : c.step);
    if (UI.route.tab === 'learn' && UI.route.lesson) return 'learn:lesson';
    return UI.route.tab || 'today';
  };
  const scopeKey = () => { const c = ES.Sess.cur; if (c && UI.route.session) return 'session:' + c.id; if (UI.route.lesson) return 'lesson:' + UI.route.lesson; return 'tab:' + UI.route.tab; };
  const relevant = () => { const k = ctxKey(); const all = Object.keys(ACT); const mine = all.filter(id => ACT[id].ctx.includes(k)); const rest = all.filter(id => !mine.includes(id)); return { top: mine.slice(0, 2), more: mine.slice(2).concat(rest.filter(id => id !== 'free')) }; };

  /* ---------- guide state ---------- */
  const G = ES.Guide = { thread: null, draft: '', inc: { step: false, lesson: false, records: false, notes: false, stats: false }, sel: new Set(), inflight: null, action: 'free', showMore: false, err: null, crisis: false, pickRecords: false };
  const newThread = () => { G.thread = { id: U.uid('th'), scope: scopeKey(), sessId: ES.Sess.cur ? ES.Sess.cur.id : null, lesson: UI.route.lesson || null, msgs: [] }; G.draft = ''; G.action = 'free'; G.inc = { step: false, lesson: false, records: false, notes: false, stats: false }; G.sel = new Set(); G.err = null; G.crisis = false; };
  G.toggle = (open) => {
    const want = open == null ? !UI.guideOpen : open;
    if (want) {
      if (!G.thread || G.thread.scope !== scopeKey()) newThread(); /* information from another module never mixes into this chat */
      const c = ES.Sess.cur; if (c && UI.route.session && c.timer && !c.timer.done && !c.paused) ES.Sess.pause('panel');
    } else if (G.inflight) { G.inflight.ctrl.abort(); G.inflight = null; }
    UI.guideOpen = want; UI.render();
    if (want) setTimeout(() => { const ta = document.getElementById('gd-draft'); if (ta) ta.focus(); }, 0);
  };

  /* ---------- explicit context blocks ---------- */
  const stepBlock = () => {
    const c = ES.Sess.cur; if (!c || !UI.route.session) return '';
    const d = c.data; const fl = ES.Flows[c.flow]; const L = []; const st = fl.steps(c)[fl.stepIndex(c)];
    L.push(`${t('flow_' + c.flow)} · ${st}`);
    if (c.flow === 'eft') { if (d.topic) L.push(t('topic') + ': ' + d.topic); if (d.body) L.push(t('bodyArea') + ': ' + ES.pick(ES.BODY_AREAS.find(b => b.id === d.body))[0]); if (d.setup) L.push(t('setupLbl') + ': ' + d.setup); if (d.reminder) L.push(t('reminderLbl') + ': ' + d.reminder); if (U.isScore(d.first)) L.push(t('scoreFirst') + ': ' + d.first); const r = d.rounds[d.rounds.length - 1]; if (r && U.isScore(r.post)) L.push(t('scoreLast') + ': ' + r.post); }
    if (c.flow === 'prep') { if (U.isScore(d.score0)) L.push(t('scoreStart') + ': ' + d.score0); if (c.step === 'eft') { L.push(t('setupLbl') + ': ' + d.setup); L.push(t('reminderLbl') + ': ' + d.reminder); } if (d.want) L.push(t('want') + ': ' + d.want); if (d.intent) L.push(t('intent') + ': ' + ES.intentLabel('prep', d.intent)); }
    if (c.flow === 'quick' && d.intent) L.push(t('intent') + ': ' + ES.intentLabel('quick', d.intent));
    if (c.flow === 'sedona') { if (d.feel) L.push(t('feelIs') + ': ' + d.feel); if (d.way) L.push(t('wayIs') + ': ' + ES.pick(ES.PRACTICE_TEXT).ways[['letgo', 'welcome', 'dive'].indexOf(d.way)][0]); if (d.want && d.want !== 'unsure') L.push(t('wantIs') + ': ' + d.want); if (c.step === 'q') { const Q = ES.sedonaQuestions(d); L.push(t('question') + ': ' + Q[Math.min(d.qi, Q.length - 1)][0]); } if (U.isScore(d.start)) L.push(t('scoreFirst') + ': ' + d.start); }
    return L.join('\n');
  };
  const lessonBlock = () => UI.route.lesson ? ES.learnPlain(UI.route.lesson) : '';
  const recordLine = (e, notes) => {
    const p = [UI.fmtDate(e.createdAt), t('flow_' + e.kind)]; if (e.topic) p.push(t('topic') + ': ' + e.topic);
    p.push(t('before') + ' ' + (e.start ?? '—') + ', ' + t('after') + ' ' + (e.practice ?? '—')); if (e.outcome && e.outcome.status) p.push(t('outcome') + ': ' + e.outcome.status);
    if (notes) { if (e.note) p.push(t('note') + ': ' + e.note); if (e.outcome && e.outcome.expected) p.push(t('expectedQ') + ' ' + e.outcome.expected); if (e.outcome && e.outcome.actual) p.push(t('actualQ') + ' ' + e.outcome.actual); }
    return '- ' + p.join(' · ');
  };
  const recordsBlock = () => Array.from(G.sel).map(id => D.get(id)).filter(Boolean).map(e => recordLine(e, G.inc.notes)).join('\n');
  const statsBlock = () => { const evs = ES.Stats.filter(D.events, ES.logFilter); const s = ES.Stats.summary(evs); return `${t('period')}: ${ES.logFilter.period}; ${t('sessions')}: ${s.count}; ${t('validPairs')}: ${s.pairs}; ${t('avgChangeRaw')}: ${s.avg == null ? '—' : s.avg.toFixed(2)} (${t('positiveMeansDown')}); ${t('talkedCount')}: ${s.outcomes.talked}`; };
  const SYS = () => {
    const L = ES.L();
    return (L === 'tr' ? 'Kullanıcıyla Türkçe konuş. Doğal, sakin ve kısa yaz; İngilizceden çevrilmiş gibi cümle kurma. ' : 'Reply in English. Write naturally, calmly and briefly. ')
      + 'You are a guide inside an app for approach anxiety that uses EFT tapping and the Sedona Method. Offer one useful question or one practical option at a time. Never claim to know the user\'s feelings for certain; don\'t impose your own sentences. No diagnosis, no treatment, no promises of results or score drops. Respect the other person\'s boundaries: never encourage persistence after disinterest or rejection, pressure or manipulation tactics. Stopping or giving up is always a valid choice. If the user mentions intense distress, suggest ending the exercise and reaching a trusted person or a professional; if they mention immediate danger, stop coaching and tell them to contact local emergency services (112 in Turkey). Do not invent phone numbers or resources. Use only the context the user chose to include. You cannot save, delete or start anything in the app.';
  };
  const PAIRS_SYS = () => ` Return ONLY JSON, no prose: {"pairs":[{"setup":"…","reminder":"…"}]} with 2–3 pairs in ${ES.L() === 'tr' ? 'natural Turkish' : 'natural English'}. setup: one or two short sentences naming the concern, then an accepting sentence (e.g. "${ES.L() === 'tr' ? 'İlk cümlede takılmaktan çekiniyorum. Şu an böyle hissetmeme izin verebilirim.' : 'I\'m wary of getting stuck on my first sentence. I can let myself feel this way right now.'}"). reminder: 2–5 words.`;
  /* build the exact payload — used for both the preview and the request */
  G.build = () => {
    const act = ACT[G.action] || ACT.free;
    if (act.translate) {
      const sys = 'Translate the user\'s text between Turkish and English (Turkish→English or English→Turkish, detect it). Keep tone and meaning natural. Output only the translation.';
      return AI.payload(sys, [{ role: 'user', content: G.draft }]);
    }
    const blocks = [];
    if (G.inc.step) { const b = stepBlock(); if (b) blocks.push('[' + t('incStep') + ']\n' + b); }
    if (G.inc.lesson) { const b = lessonBlock(); if (b) blocks.push('[' + t('incLesson') + ']\n' + b); }
    if (G.inc.records && G.sel.size) blocks.push('[' + t('incRecords') + ']\n' + recordsBlock());
    if (G.inc.stats) blocks.push('[' + t('incStats') + ']\n' + statsBlock());
    const msgs = [];
    for (const m of G.thread.msgs) if (m.role === 'user' || m.role === 'assistant') msgs.push({ role: m.role, content: m.sent || m.text });
    const content = (blocks.length ? blocks.join('\n\n') + '\n\n' : '') + G.draft;
    msgs.push({ role: 'user', content });
    return AI.payload(SYS() + (act.expect === 'pairs' ? PAIRS_SYS() : ''), msgs);
  };
  /* structured output: validated, allow-listed; anything else falls back to plain text */
  const parsePairs = txt => {
    const m = /\{[\s\S]*\}/.exec(txt); if (!m) return null;
    let j; try { j = JSON.parse(m[0]); } catch (e) { return null; }
    if (!j || !Array.isArray(j.pairs)) return null;
    const out = j.pairs.slice(0, 5).filter(p => p && typeof p.setup === 'string' && typeof p.reminder === 'string' && p.setup.trim() && p.setup.length <= 400 && p.reminder.length <= 80).map(p => ({ setup: p.setup.trim(), reminder: p.reminder.trim() }));
    return out.length ? out : null;
  };
  const crisisHit = s => { const x = String(s || '').toLocaleLowerCase('tr'); return ES.CRISIS.words.some(w => x.includes(w)); };
  A.gdSend = async () => {
    if (G.inflight || !G.draft.trim()) return; /* no double sends */
    if (crisisHit(G.draft)) { G.crisis = true; UI.render(); return; }
    const thread = G.thread; const act = G.action;
    if (!AI.hasKey()) { G.err = { kind: 'nokey' }; UI.render(); return; }
    const payload = G.build(); const sentUser = payload.messages[payload.messages.length - 1].content;
    const ctrl = new AbortController(); const token = U.uid('rq'); G.inflight = { token, ctrl }; G.err = null;
    thread.msgs.push({ role: 'user', text: G.draft, sent: sentUser }); const draftBefore = G.draft; G.draft = ''; UI.render();
    const to = setTimeout(() => ctrl.abort('timeout'), 45000);
    const r = await AI.send(payload, ctrl.signal); clearTimeout(to);
    /* a late answer is only accepted by the exact request/thread that asked; it never lands in another session's screen */
    if (!G.inflight || G.inflight.token !== token || G.thread !== thread) return;
    G.inflight = null;
    if (!r.ok) { thread.msgs.pop(); G.draft = draftBefore; G.err = r; UI.render(); return; }
    const pairs = ACT[act] && ACT[act].expect === 'pairs' ? parsePairs(r.text) : null;
    thread.msgs.push({ role: 'assistant', text: pairs ? pairs.map(p => p.setup + ' — ' + p.reminder).join('\n') : r.text, pairs });
    G.action = 'free'; UI.render();
  };
  A.gdCancel = () => { if (G.inflight) { G.inflight.ctrl.abort(); G.inflight = null; const th = G.thread; const last = th.msgs[th.msgs.length - 1]; if (last && last.role === 'user') { th.msgs.pop(); G.draft = last.text; } G.err = { kind: 'cancel' }; UI.render(); } };
  A.gdNew = () => { if (G.inflight) { G.inflight.ctrl.abort(); G.inflight = null; } newThread(); UI.render(); };
  A.gdAction = d => { const act = ACT[d.id]; if (!act) return; G.action = d.id; G.draft = t('ai_' + d.id.replace('.', '_') + '_p'); G.inc = Object.assign({ step: false, lesson: false, records: false, notes: false, stats: false }, act.inc); G.showMore = false; G.crisis = false; UI.render(); const ta = document.getElementById('gd-draft'); if (ta) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); } };
  A.gdMore = () => { G.showMore = !G.showMore; UI.render(); };
  ES.Binds.gdDraft = v => { G.draft = v; const p = document.getElementById('gd-prev-body'); if (p) p.textContent = previewText(); const sb = document.querySelector('[data-a=gdSend]'); if (sb) sb.disabled = !v.trim(); };
  ES.Changes.gdInc = (v, el) => { G.inc[el.dataset.k] = v; if (el.dataset.k === 'records' && !v) G.sel.clear(); UI.render(); };
  ES.Changes.gdRec = (v, el) => { if (v) G.sel.add(el.dataset.id); else G.sel.delete(el.dataset.id); UI.render(); };
  A.gdPairUse = d => {
    const th = G.thread; const m = th.msgs[+d.m]; const p = m && m.pairs && m.pairs[+d.i]; if (!p) return;
    const c = ES.Sess.cur;
    if (c && th.sessId === c.id && (c.flow === 'eft' || (c.flow === 'prep' && c.step === 'eft'))) {
      c.data.setup = p.setup; c.data.reminder = p.reminder; c.data.setupEdited = true; c.data.remEdited = true;
      if (c.flow === 'eft' && c.step !== 'setup' && c.step !== 'tap') { c.step = 'setup'; c.seq++; }
      if (c.flow === 'prep') c.data.ph = 'setup';
      ES.Sess.save(); G.toggle(false); UI.toast(t('pairApplied'));
    } else { G.toggle(false); ES.startFlow('eft', { pair: { setup: p.setup, reminder: p.reminder } }); }
  };
  A.gdPairEdit = d => { G.editing = d.m + ':' + d.i; UI.render(); };
  ES.Binds.gdPairS = (v, el) => { const [m, i] = el.dataset.k.split(':'); G.thread.msgs[+m].pairs[+i].setup = v; };
  ES.Binds.gdPairR = (v, el) => { const [m, i] = el.dataset.k.split(':'); G.thread.msgs[+m].pairs[+i].reminder = v; };
  A.gdPairDone = () => { G.editing = null; UI.render(); };
  A.gdPairAlt = d => { const p = G.thread.msgs[+d.m].pairs[+d.i]; G.action = 'eft.pairs'; G.inc = { step: false, lesson: false, records: false, notes: false, stats: false }; G.draft = t('ai_alt_p', p.setup, p.reminder); UI.render(); };
  A.gdLocalUse = d => { const c = ES.Sess.cur; const L = localPairs(); const p = L[+d.i]; if (!p) return; G.thread.msgs.push({ role: 'local', text: '', pairs: [p] }); A.gdPairUse({ m: G.thread.msgs.length - 1, i: 0 }); };
  const previewText = () => { const p = G.build(); return `POST ${ENDPOINT}\n${JSON.stringify(AI.headers(true), null, 1)}\n\n${JSON.stringify(p, null, 1)}`; };

  /* offline "ready suggestions": local, editable, clearly labelled — never presented as AI output */
  const localPairs = () => {
    const c = ES.Sess.cur; const d = c && c.data || {}; const cl = ES.pick(ES.EFT_CLOSERS); const s = ES.EFTV.sentence(d.topic || '') || (ES.L() === 'tr' ? 'Yaklaşmayı düşününce geriliyorum.' : 'Thinking about approaching makes me tense.');
    const rem = d.reminder || (ES.L() === 'tr' ? 'Bu gerginlik' : 'This tension');
    return [{ setup: s + ' ' + cl.accept, reminder: rem }, { setup: s + ' ' + (ES.L() === 'tr' ? 'Bunu şu an değiştirmek zorunda değilim.' : 'I don\'t have to change this right now.'), reminder: rem }];
  };
  const localBlock = () => {
    const id = G.action; const L = ES.L();
    if (id === 'eft.pairs') return `<ul class="gd-local">${localPairs().map((p, i) => `<li><p>${esc(p.setup)}</p><p class="mut">“${esc(p.reminder)}”</p><button class="btn sm sec" data-a="gdLocalUse" data-i="${i}">${esc(t('useInEft'))}</button></li>`).join('')}</ul>`;
    if (id === 'prep.greet') return `<ul class="gd-local">${ES.LOCAL.greetings[L].map(g => `<li>${esc(g)}</li>`).join('')}</ul>`;
    if (id === 'sed.simplify' || id === 'sed.cant') return `<ul class="gd-local">${ES.LOCAL.sedonaSimple[L].map(g => `<li>${esc(g)}</li>`).join('')}</ul>`;
    if (id === 'log.summary') { const s = ES.Stats.summary(ES.Stats.filter(D.events, ES.logFilter)); return `<p>${esc(t('localSummary', s.count, s.pairs, ES.changeText(s), s.outcomes.talked))}</p>`; }
    if (id === 'learn.quiz' || id === 'learn.simple') return `<p>${esc(t('localLearn'))}</p>`;
    return `<p>${esc(t('localNone'))}</p>`;
  };
  const mdSafe = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/^[-•]\s+(.+)$/gm, '• $1').replace(/\n/g, '<br>');
  G.render = () => {
    if (!G.thread) newThread();
    const rel = relevant(); const th = G.thread; const L = ES.L();
    const label = id => t('ai_' + id.replace('.', '_'));
    const msgs = th.msgs.map((m, mi) => {
      if (m.role === 'user') return `<div class="gm u"><p>${esc(m.text)}</p></div>`;
      if (m.pairs) return `<div class="gm a">${m.pairs.map((p, i) => G.editing === mi + ':' + i
        ? `<div class="pair"><label class="fld">${esc(t('setupLbl'))}<textarea data-bind="gdPairS" data-k="${mi}:${i}" rows="3">${esc(p.setup)}</textarea></label><label class="fld">${esc(t('reminderLbl'))}<input data-bind="gdPairR" data-k="${mi}:${i}" value="${esc(p.reminder)}"></label><button class="btn sm" data-a="gdPairDone">${esc(t('done'))}</button></div>`
        : `<div class="pair"><p>${esc(p.setup)}</p><p class="mut">“${esc(p.reminder)}”</p><div class="row wrap"><button class="btn sm sec" data-a="gdPairEdit" data-m="${mi}" data-i="${i}">${esc(t('edit'))}</button><button class="btn sm" data-a="gdPairUse" data-m="${mi}" data-i="${i}">${esc(t('useInEft'))}</button><button class="btn sm ghost" data-a="gdPairAlt" data-m="${mi}" data-i="${i}">${esc(t('anotherWording'))}</button></div></div>`).join('')}</div>`;
      return `<div class="gm a"><p>${mdSafe(m.text)}</p></div>`;
    }).join('');
    const recs = G.inc.records ? `<div class="gd-recs">${D.events.slice(0, 20).map(e => `<label class="check sm"><input type="checkbox" data-change="gdRec" data-id="${esc(e.id)}" ${G.sel.has(e.id) ? 'checked' : ''}><span>${esc(UI.fmtDay(e.createdAt))} · ${esc(t('flow_' + e.kind))}${e.topic ? ' · ' + esc(e.topic.slice(0, 40)) : ''}</span></label>`).join('') || `<p class="mut sm">${esc(t('noRecordsYet'))}</p>`}</div>` : '';
    const canStep = !!(ES.Sess.cur && UI.route.session); const canLesson = !!UI.route.lesson;
    const act = ACT[G.action] || ACT.free;
    const err = G.err ? `<p class="note bad" role="alert">${esc(G.err.kind === 'nokey' ? t('aiNoKeyLocal') : AI.errText(G.err))}</p>${G.err.kind === 'nokey' || G.err.kind === 'offline' || G.err.kind === 'network' ? `<div class="gd-ready"><p class="eyebrow">${esc(t('readySuggestion'))}</p>${localBlock()}</div>` : ''}` : '';
    return `<div class="gd">
      <div class="gd-head"><b id="gd-t">${esc(t('guide'))}</b><span class="mut sm">${esc(t('guideScope'))}</span><div class="sp"></div><button class="ib sm" data-a="gdNew">${esc(t('newChat'))}</button><button class="ib" data-a="guide" aria-label="${esc(t('close'))}">${UI.icon('close')}</button></div>
      <div class="gd-sugg">${rel.top.map(id => `<button class="chip ${G.action === id ? 'on' : ''}" data-a="gdAction" data-id="${id}">${esc(label(id))}</button>`).join('')}<button class="chip" data-a="gdMore" aria-expanded="${G.showMore}">${esc(t('all'))}</button></div>
      ${G.showMore ? `<div class="gd-sugg more">${rel.more.map(id => `<button class="chip" data-a="gdAction" data-id="${id}">${esc(label(id))}</button>`).join('')}</div>` : ''}
      <div class="gd-msgs" aria-live="polite">${msgs || `<p class="mut sm">${esc(t('guideEmpty'))}</p>`}${G.inflight ? `<p class="mut sm"><span class="spin"></span> ${esc(t('aiWaiting'))}</p>` : ''}</div>
      ${G.crisis ? `<div class="note warn"><b>${esc(ES.pick(ES.CRISIS).title)}</b><p>${esc(ES.pick(ES.CRISIS).body)}</p><button class="btn sm sec" data-a="crisisStop">${esc(ES.pick(ES.CRISIS).stop)}</button></div>` : ''}
      ${err}
      <div class="gd-compose">
        ${act.translate ? `<p class="hint">${esc(t('translateHint'))}</p>` : ''}
        <label class="sr" for="gd-draft">${esc(t('yourMessage'))}</label><textarea id="gd-draft" rows="3" data-bind="gdDraft" placeholder="${esc(t('guidePh'))}">${esc(G.draft)}</textarea>
        ${act.translate ? '' : `<div class="gd-inc"><span class="mut sm">${esc(t('alsoSend'))}</span>
          ${canStep ? `<label class="check sm"><input type="checkbox" data-change="gdInc" data-k="step" ${G.inc.step ? 'checked' : ''}><span>${esc(t('incStep'))}</span></label>` : ''}
          ${canLesson ? `<label class="check sm"><input type="checkbox" data-change="gdInc" data-k="lesson" ${G.inc.lesson ? 'checked' : ''}><span>${esc(t('incLesson'))}</span></label>` : ''}
          ${UI.route.tab === 'log' && !UI.route.session ? `<label class="check sm"><input type="checkbox" data-change="gdInc" data-k="stats" ${G.inc.stats ? 'checked' : ''}><span>${esc(t('incStats'))}</span></label>` : ''}
          <label class="check sm"><input type="checkbox" data-change="gdInc" data-k="records" ${G.inc.records ? 'checked' : ''}><span>${esc(t('incRecords'))}${G.sel.size ? ' (' + G.sel.size + ')' : ''}</span></label>
          ${G.inc.records ? `<label class="check sm"><input type="checkbox" data-change="gdInc" data-k="notes" ${G.inc.notes ? 'checked' : ''}><span>${esc(t('incNotes'))}</span></label>` : ''}</div>${recs}`}
        <details class="gd-prev"><summary>${esc(t('reviewSend'))}</summary><p class="hint">${esc(t('reviewSendHint'))}</p><pre id="gd-prev-body">${esc(previewText())}</pre></details>
        <div class="row">${G.inflight ? `<button class="btn sec" data-a="gdCancel">${esc(t('cancel'))}</button>` : `<button class="btn" data-a="gdSend" ${G.draft.trim() ? '' : 'disabled'}>${esc(t('send'))}</button>`}
        ${!AI.hasKey() ? `<button class="btn ghost sm" data-a="gdLocal">${esc(t('readySuggestion'))}</button>` : ''}</div>
        ${!AI.hasKey() ? `<p class="hint">${esc(t('aiNoKeyHint'))} <button class="link sm" data-a="gdSettings">${esc(t('nav_settings'))}</button></p>` : ''}
      </div></div>`;
  };
  A.gdLocal = () => { G.err = { kind: 'nokey' }; UI.render(); };
  A.gdSettings = () => { G.toggle(false); UI.route = { tab: 'settings' }; if (ES.Sess.cur) UI.route.session = false; UI.render(); };
  G.afterRender = () => { };
})();
