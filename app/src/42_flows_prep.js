/* Flows: "1 dakikam var" (quick), Full prep (prep), "Nasıl geçti?" (return). Shared breath guide. */
(function () {
  const U = ES.U, D = ES.Data, t = ES.t, esc = U.esc, UI = ES.UI, A = ES.Actions, Sess = ES.Sess;
  const BREATH_MS = 60000, IN_MS = 4000, OUT_MS = 6000, CYCLE = IN_MS + OUT_MS;

  /* ---------- shared: paused bar + breath guide ---------- */
  UI.pausedBar = c => c.paused ? `<div class="pausedbar" role="status"><span>${esc(c.needResume ? t('pausedBack') : t('pausedT'))}</span><button class="btn sm" data-a="continueSession" data-primary>${UI.icon('play')}<span>${esc(t('continue'))}</span></button></div>` : '';
  const breathPhase = active => {
    const a = Math.min(active, BREATH_MS); const cyc = Math.min(5, Math.floor(a / CYCLE)); const p = a - cyc * CYCLE;
    const inh = p < IN_MS; const left = inh ? IN_MS - p : CYCLE - p;
    return { cyc: cyc + 1, inh, left: Math.ceil(left / 1000), prog: inh ? p / IN_MS : 1 - (p - IN_MS) / OUT_MS };
  };
  ES.breathView = (c, progress) => {
    const own = !!c.data.own; const rm = UI.reducedMotion();
    const ph = breathPhase(Sess.active());
    return `<section class="focus">${progress || ''}${UI.pausedBar(c)}
      <div class="grow center">
        ${own ? `<p class="qbig" id="br-l">${esc(t('ownRhythm'))}</p>` : `<p class="qbig" id="br-l" aria-live="polite">${esc(ph.inh ? t('breatheIn') : t('breatheOut'))}</p>`}
        ${(!own && !rm) ? `<div class="bcircle" aria-hidden="true"><i id="br-c" style="transform:scale(${(0.55 + 0.45 * ph.prog).toFixed(3)})"></i></div>` : `<div class="bstatic" aria-hidden="true"><b id="br-n" class="num">${own ? '' : ph.left}</b></div>`}
        <p class="meta num"><span data-tm="rem">${Math.ceil(Sess.remaining() / 1000)}</span> ${esc(t('secLeft'))}${own ? '' : ` · <span id="br-cy">${esc(t('cycle', ph.cyc, 6))}</span>`}</p>
        <p class="hint">${esc(own ? t('ownRhythmHint') : t('breathHint'))}</p>
      </div>
      <div class="controls">
        <button class="btn sec" data-a="togglePause">${UI.icon(c.paused ? 'play' : 'pause')}<span>${esc(c.paused ? t('continue') : t('pause'))}</span></button>
        <button class="btn sec" data-a="toggleOwn" aria-pressed="${own}">${esc(own ? t('guidedRhythm') : t('ownRhythmBtn'))}</button>
        <button class="btn" data-a="skipBreath" data-seq="${c.seq}" data-key="next" ${c.paused ? '' : 'data-primary'}>${esc(t('skip'))}</button>
      </div></section>`;
  };
  let lastPh = null;
  ES.breathTick = (c, active) => {
    if (c.data.own) return;
    const ph = breathPhase(active); const key = ph.cyc + (ph.inh ? 'i' : 'o');
    const l = document.getElementById('br-l'); const ci = document.getElementById('br-c'); const n = document.getElementById('br-n'); const cy = document.getElementById('br-cy');
    if (ci) ci.style.transform = 'scale(' + (0.55 + 0.45 * ph.prog).toFixed(3) + ')';
    if (n) n.textContent = ph.left;
    if (cy) cy.textContent = t('cycle', ph.cyc, 6);
    if (key !== lastPh) { lastPh = key; if (l) l.textContent = ph.inh ? t('breatheIn') : t('breatheOut'); Sess.say(ph.inh ? t('breatheIn') : t('breatheOut')); }
  };
  A.toggleOwn = () => { const c = Sess.cur; c.data.own = !c.data.own; Sess.save(); UI.render(); };
  A.skipBreath = d => { const c = Sess.cur; const fl = ES.Flows[c.flow]; Sess.advance(d.seq, c => { c.data.breathMs = Math.round(Sess.active()); Sess.noTimer(); fl.afterBreath(c); }); };

  /* ---------- QUICK: one tap → 60 s guided breathing, then intention ---------- */
  ES.Flows.quick = {
    title: () => t('flow_quick'), subtitle: c => c.step === 'breath' ? t('breathSub') : t('afterSub'),
    steps: () => [t('st_breath'), t('st_intent')], stepIndex: c => c.step === 'breath' ? 0 : 1,
    start() { const c = Sess.begin('quick', { own: false, intent: null, score: null, scoreNone: false }, 'breath'); Sess.startTimer(BREATH_MS, { kind: 'breath' }); Sess.say(t('breatheIn')); return c; },
    onTick(c, active) { if (c.step === 'breath') ES.breathTick(c, active); },
    onTimerDone(c, seq) { Sess.advance(seq, c => { c.data.breathMs = BREATH_MS; Sess.noTimer(); this.afterBreath(c); }); },
    afterBreath(c) { c.step = 'after'; },
    render(c) {
      if (c.step === 'breath') return ES.breathView(c);
      const it = c.data.intent;
      return `<section class="focus">${UI.pausedBar(c)}<div class="grow">
        <h2 class="qbig">${esc(t('whatToday'))}</h2>
        <div class="choices" role="radiogroup" aria-label="${esc(t('whatToday'))}">${ES.INTENTS.quick.map(x => `<button class="choice ${it === x.id ? 'on' : ''}" role="radio" aria-checked="${it === x.id}" data-a="pickIntent" data-v="${x.id}">${UI.icon(it === x.id ? 'check' : 'next')}<span>${esc(ES.pick(x))}</span></button>`).join('')}</div>
        <details class="opt" ${c.data.score != null ? 'open' : ''}><summary>${esc(t('addScoreOpt'))}</summary>${UI.scorePicker('quickAfter', c.data.score, { label: t('scoreNow'), noneChosen: c.data.scoreNone })}</details>
      </div><div class="controls">
        ${it === 'leave' ? `<button class="btn" data-a="quickSave" data-v="leave" data-seq="${c.seq}" data-primary>${esc(t('finish'))}</button>`
          : `<button class="btn" data-a="quickSave" data-v="later" data-seq="${c.seq}" ${it ? 'data-primary' : 'disabled'}>${esc(t('finishLater'))}</button>
             <button class="btn sec" data-a="quickSave" data-v="now" data-seq="${c.seq}" ${it ? '' : 'disabled'}>${esc(t('completeNow'))}</button>`}
        ${it ? '' : `<button class="btn ghost" data-a="quickSave" data-v="none" data-seq="${c.seq}">${esc(t('finishNoIntent'))}</button>`}
      </div></section>`;
    },
    canSave: c => c.step === 'after',
    saveNow(c, silent) {
      const ev = ES.newEvent('quick', { intent: c.data.intent, practice: U.isScore(c.data.score) ? c.data.score : null, rounds: [{ type: 'breath', at: c.startedAt, ms: c.data.breathMs || Math.round(Sess.active()) }], awaiting: !!c.data.intent && c.data.intent !== 'leave', lang: ES.L() });
      c.data.savedId = ev.id; return D.upsert(ev);
    },
    helpItems: () => ''
  };
  ES.ScoreTargets.quickAfter = (v, none) => { const c = Sess.cur; c.data.score = v; c.data.scoreNone = !!none; Sess.save(); };
  A.pickIntent = d => { const c = Sess.cur; c.data.intent = d.v; Sess.save(); UI.render(); };
  A.quickSave = d => {
    const c = Sess.cur; if (!c || +d.seq !== c.seq) return;
    if (d.v === 'none') c.data.intent = null;
    c.seq++;
    const ok = ES.Flows[c.flow].saveNow(c);
    if (!ok) { UI.render(); return; }
    const id = c.data.savedId;
    if (d.v === 'now') { ES.Sess.end(true); ES.startFlow('return', { id, force: true }); return; }
    ES.finishSession(c, d.v === 'later' ? t('savedReturn') : t('saved'));
  };

  /* ---------- PREP: score → breath → short EFT → want → intention ---------- */
  const PREP_STEPS = ['score0', 'breath', 'eft', 'want', 'intent'];
  ES.Flows.prep = {
    title: () => t('flow_prep'), subtitle: c => t('prepSub'),
    steps: () => [t('st_score'), t('st_breath'), t('st_quickEft'), t('st_want'), t('st_intent')],
    stepIndex: c => PREP_STEPS.indexOf(c.step),
    start(o) {
      const L = ES.L(); const cl = ES.pick(ES.EFT_CLOSERS);
      return Sess.begin('prep', { score0: null, score0None: false, own: false, setup: (L === 'tr' ? 'Yaklaşmayı düşününce geriliyorum. ' : 'Thinking about approaching makes me tense. ') + cl.accept, reminder: L === 'tr' ? 'Bu gerginlik' : 'This tension', ph: 'setup', pt: 0, want: null, intent: null, scoreEnd: null, scoreEndNone: false, returnTo: o && o.returnTo }, 'score0');
    },
    onTick(c, active) { if (c.step === 'breath') ES.breathTick(c, active); },
    onTimerDone(c, seq) {
      if (c.step === 'breath') Sess.advance(seq, c => { c.data.breathMs = BREATH_MS; Sess.noTimer(); this.afterBreath(c); });
      else if (c.step === 'eft' && c.data.ph === 'tap') Sess.advance(seq, c => prepNextPoint(c));
    },
    afterBreath(c) { c.step = 'eft'; c.data.ph = 'setup'; },
    render(c) {
      const pr = UI.progress(c);
      if (c.step === 'score0') return `<section class="focus">${pr}<div class="grow">${UI.scorePicker('prep0', c.data.score0, { label: t('scoreStartQ'), noneChosen: c.data.score0None })}</div>
        <div class="controls"><button class="btn" data-a="prepGo" data-to="breath" data-seq="${c.seq}" data-key="next" data-primary>${esc(t('next'))}</button></div></section>`;
      if (c.step === 'breath') return ES.breathView(c, pr);
      if (c.step === 'eft') return ES.EFTV.prepEft(c, pr);
      if (c.step === 'want') {
        const w = c.data.want; const W = w && w !== 'unsure' ? ES.WANTS.find(x => x.id === w) : null;
        const qs = W ? ES.pick(ES.PRACTICE_TEXT).wqs.map(q => q[0].replace('{w}', ES.L() === 'en' ? ES.pick(W)[0].toLowerCase() : ES.pick(W)[0])) : [];
        return `<section class="focus">${pr}${UI.pausedBar(c)}<div class="grow"><h2 class="qbig">${esc(t('wantQ'))}</h2><p class="hint">${esc(t('wantHint'))}</p>
          <div class="choices two" role="radiogroup">${ES.WANTS.map(x => `<button class="choice ${w === x.id ? 'on' : ''}" role="radio" aria-checked="${w === x.id}" data-a="prepWant" data-v="${x.id}"><span><b>${esc(ES.pick(x)[0])}</b><small>${esc(ES.pick(x)[1])}</small></span></button>`).join('')}
          <button class="choice ${w === 'unsure' ? 'on' : ''}" role="radio" aria-checked="${w === 'unsure'}" data-a="prepWant" data-v="unsure"><span><b>${esc(t('unsure'))}</b></span></button></div>
          ${qs.length ? `<ol class="qlist">${qs.map(q => `<li>${esc(q)}</li>`).join('')}</ol><p class="hint">${esc(t('answerInside'))}</p>` : ''}</div>
          <div class="controls"><button class="btn sec" data-a="prepGo" data-to="eft" data-seq="${c.seq}" data-key="prev">${esc(t('back'))}</button><button class="btn" data-a="prepGo" data-to="intent" data-seq="${c.seq}" data-key="next" data-primary>${esc(t('next'))}</button></div></section>`;
      }
      const it = c.data.intent;
      return `<section class="focus">${pr}${UI.pausedBar(c)}<div class="grow"><h2 class="qbig">${esc(t('whatToday'))}</h2><p class="hint">${esc(t('intentHint'))}</p>
        <div class="choices" role="radiogroup">${ES.INTENTS.prep.map(x => `<button class="choice ${it === x.id ? 'on' : ''}" role="radio" aria-checked="${it === x.id}" data-a="prepIntent" data-v="${x.id}">${UI.icon(it === x.id ? 'check' : 'next')}<span>${esc(ES.pick(x))}</span></button>`).join('')}</div>
        <details class="opt" ${c.data.scoreEnd != null ? 'open' : ''}><summary>${esc(t('addScoreOpt'))}</summary>${UI.scorePicker('prepEnd', c.data.scoreEnd, { label: t('scoreNow'), noneChosen: c.data.scoreEndNone })}</details></div>
        <div class="controls"><button class="btn sec" data-a="prepGo" data-to="want" data-seq="${c.seq}" data-key="prev">${esc(t('back'))}</button>
        ${it === 'leave' ? `<button class="btn" data-a="prepSave" data-v="leave" data-seq="${c.seq}" data-primary>${esc(t('finish'))}</button>` : `<button class="btn" data-a="prepSave" data-v="later" data-seq="${c.seq}" ${it ? 'data-primary' : 'disabled'}>${esc(t('finishLater'))}</button>`}
        ${it ? '' : `<button class="btn ghost" data-a="prepSave" data-v="none" data-seq="${c.seq}">${esc(t('finishNoIntent'))}</button>`}</div></section>`;
    },
    canSave: c => true,
    saveNow(c) {
      const d = c.data; const rounds = [];
      if (d.breathMs) rounds.push({ type: 'breath', ms: d.breathMs });
      if (d.eftDone) rounds.push({ type: 'eft', quick: true, setup: d.setup, reminder: d.reminder, points: d.eftDone });
      if (d.want) rounds.push({ type: 'want', want: d.want });
      const ev = ES.newEvent('prep', { start: U.isScore(d.score0) ? d.score0 : null, practice: U.isScore(d.scoreEnd) ? d.scoreEnd : null, want: d.want && d.want !== 'unsure' ? d.want : null, intent: d.intent, rounds, awaiting: !!d.intent && d.intent !== 'leave', lang: ES.L() });
      d.savedId = ev.id; return D.upsert(ev);
    },
    helpItems: c => c.step === 'eft' && c.data.ph === 'tap' ? `<button class="btn sec" data-a="zoomPoint" data-i="${c.data.pt}">${esc(t('howToFind'))}</button>` : ''
  };
  function prepNextPoint(c) {
    const d = c.data; d.eftDone = Math.max(d.eftDone || 0, d.pt + 1);
    if (d.pt >= 7) { Sess.noTimer(); c.step = 'want'; return; }
    d.pt++; Sess.startTimer(3000);
  }
  ES.prepNextPoint = prepNextPoint;
  ES.ScoreTargets.prep0 = (v, none) => { const c = Sess.cur; c.data.score0 = v; c.data.score0None = !!none; Sess.save(); };
  ES.ScoreTargets.prepEnd = (v, none) => { const c = Sess.cur; c.data.scoreEnd = v; c.data.scoreEndNone = !!none; Sess.save(); };
  A.prepGo = d => Sess.advance(d.seq, c => {
    Sess.noTimer(); c.step = d.to;
    if (d.to === 'breath') { Sess.startTimer(BREATH_MS, { kind: 'breath' }); Sess.say(t('breatheIn')); }
    if (d.to === 'eft') { c.data.ph = 'setup'; }
  });
  A.prepWant = d => { const c = Sess.cur; c.data.want = d.v; Sess.save(); UI.render(); };
  A.prepIntent = d => { const c = Sess.cur; c.data.intent = d.v; Sess.save(); UI.render(); };
  A.prepSave = d => {
    const c = Sess.cur; if (!c || +d.seq !== c.seq) return; c.seq++;
    if (d.v === 'none') c.data.intent = null;
    if (!ES.Flows.prep.saveNow(c)) { UI.render(); return; }
    ES.finishSession(c, d.v === 'later' ? t('savedReturn') : t('saved'));
  };

  /* ---------- RETURN: "Nasıl geçti?" ---------- */
  ES.Flows.return = {
    title: () => t('howDidItGo'), subtitle: c => { const e = D.get(c.data.id); return e ? UI.fmtDate(e.createdAt) : ''; },
    steps: () => [t('howDidItGo')], stepIndex: () => 0,
    start(o) {
      const e = D.get(o.id); const dr = (e && e.returnDraft) || {};
      return Sess.begin('return', { id: o.id, status: dr.status || null, score: dr.score ?? null, scoreNone: false, expected: dr.expected || (e && e.outcome.expected) || '', actual: dr.actual || (e && e.outcome.actual) || '', note: dr.note ?? (e ? e.note : '') }, 'main');
    },
    render(c) {
      const e = D.get(c.data.id);
      if (!e) return `<section class="focus"><p>${esc(t('recordMissing'))}</p><div class="controls"><button class="btn" data-a="discardSessionNow" data-primary>${esc(t('close'))}</button></div></section>`;
      const sed = (e.rounds || []).filter(r => r.type === 'sedona' && r.after);
      return `<section class="focus ret"><div class="grow">
        <p class="eyebrow">${esc(UI.fmtDate(e.createdAt))} · ${esc(t('flow_' + e.kind))}</p>
        ${e.intent ? `<p class="intent">${esc(t('yourIntent'))}: <b>${esc(ES.intentLabel(e.kind, e.intent))}</b></p>` : ''}
        <fieldset class="choices" role="radiogroup"><legend class="qbig">${esc(t('howDidItGo'))}</legend>${ES.OUTCOMES.map(o => `<button class="choice ${c.data.status === o.id ? 'on' : ''}" role="radio" aria-checked="${c.data.status === o.id}" data-a="retStatus" data-v="${o.id}">${UI.icon(c.data.status === o.id ? 'check' : 'next')}<span>${esc(ES.pick(o))}</span></button>`).join('')}</fieldset>
        <details class="opt" ${c.data.score != null ? 'open' : ''}><summary>${esc(t('addScoreAfterEvent'))}</summary>${UI.scorePicker('retScore', c.data.score, { label: t('scoreAfterEvent'), noneChosen: c.data.scoreNone })}</details>
        <details class="opt" ${(c.data.expected || c.data.actual) ? 'open' : ''}><summary>${esc(t('compareOpt'))}</summary>
          <div class="cmp"><label>${esc(t('expectedQ'))}<textarea id="ret-exp" data-bind="retExp" rows="3">${esc(c.data.expected)}</textarea></label>
          <label>${esc(t('actualQ'))}<textarea id="ret-act" data-bind="retAct" rows="3">${esc(c.data.actual)}</textarea></label></div>
          <p class="hint">${esc(t('privateNoteHint'))}</p></details>
        ${sed.length ? `<p class="mut">${esc(t('sedLinked', sed.length))}</p>` : ''}
      </div><div class="controls">
        <button class="btn sec" data-a="retSedona" data-seq="${c.seq}">${UI.icon('leaf')}<span>${esc(t('shortSedona'))}</span></button>
        <button class="btn" data-a="retSave" data-seq="${c.seq}" data-primary>${esc(t('save'))}</button></div></section>`;
    },
    canSave: () => true,
    saveNow(c) {
      const e = D.get(c.data.id); if (!e) return false; const d = c.data;
      e.outcome = { status: d.status || 'unspecified', expected: d.expected || '', actual: d.actual || '', at: Date.now() };
      e.outcomeScore = U.isScore(d.score) ? d.score : null; e.awaiting = false; delete e.returnDraft;
      return D.upsert(e);
    }
  };
  ES.ScoreTargets.retScore = (v, none) => { const c = Sess.cur; c.data.score = v; c.data.scoreNone = !!none; Sess.save(); };
  ES.Binds.retExp = v => { Sess.cur.data.expected = v; Sess.save(); };
  ES.Binds.retAct = v => { Sess.cur.data.actual = v; Sess.save(); };
  A.retStatus = d => { Sess.cur.data.status = d.v; Sess.save(); UI.render(); };
  A.retSave = d => { const c = Sess.cur; if (!c || +d.seq !== c.seq) return; c.seq++; if (!ES.Flows.return.saveNow(c)) { UI.render(); return; } ES.finishSession(c, t('saved')); };
  /* the Sedona round started here is attached to this same experience; the partly filled answers are kept on the record */
  A.retSedona = d => {
    const c = Sess.cur; if (!c || +d.seq !== c.seq) return;
    const e = D.get(c.data.id); if (!e) return;
    e.returnDraft = { status: c.data.status, score: c.data.score, expected: c.data.expected, actual: c.data.actual };
    if (!D.upsert(e)) { UI.render(); return; }
    ES.Sess.end(true); ES.startFlow('sedona', { parent: e.id, force: true });
  };
  A.discardSessionNow = () => { ES.Sess.end(true); UI.route = { tab: 'today' }; UI.render(); };
})();
