/* Sedona flow: feeling → way → (want, only for "Let go") → questions (4 or 8) → result. No timers, no required answers. */
(function () {
  const U = ES.U, D = ES.Data, t = ES.t, esc = U.esc, UI = ES.UI, A = ES.Actions, Sess = ES.Sess;
  const WAYS = ['letgo', 'welcome', 'dive'];
  const questions = d => {
    const T = ES.pick(ES.PRACTICE_TEXT);
    if (d.way === 'welcome') return T.welc.map((q, i) => [q[0], q[1], T.welcD[i]]);
    if (d.way === 'dive') return T.dive.map((q, i) => [q[0], q[1], T.diveD[i]]);
    const base = T.qs.map((q, i) => [q[0], q[1], T.qsD[i]]);
    const W = d.want && d.want !== 'unsure' ? ES.WANTS.find(x => x.id === d.want) : null;
    if (!W) return base;
    const w = ES.L() === 'en' ? ES.pick(W)[0].toLowerCase() : ES.pick(W)[0];
    return base.concat(T.wqs.map((q, i) => [q[0].replace('{w}', w), q[1], T.wqsD[i]]));
  };
  ES.sedonaQuestions = questions;
  const stepsFor = d => d.way && d.way !== 'letgo' ? ['feel', 'way', 'q', 'result'] : ['feel', 'way', 'want', 'q', 'result'];
  ES.Flows.sedona = {
    title: () => t('flow_sedona'), subtitle: c => c.data.parent ? t('linkedSub') : (c.data.way ? ES.pick(ES.PRACTICE_TEXT).ways[WAYS.indexOf(c.data.way)][0] : t('sedonaSub')),
    steps: c => stepsFor(c.data).map(s => t('sst_' + s)),
    stepIndex: c => stepsFor(c.data).indexOf(c.step),
    start(o) {
      o = o || {};
      return Sess.begin('sedona', { feel: '', fam: null, start: null, startNone: false, way: null, want: null, qi: 0, round: 1, rounds: [], post: null, postNone: false, parent: o.parent || null, returnTo: o.returnTo, wayFixed: o.way || null }, o.way ? 'feel' : 'feel');
    },
    render(c) {
      const d = c.data, pr = UI.progress(c), T = ES.pick(ES.PRACTICE_TEXT);
      if (c.step === 'feel') return `<section class="focus">${pr}<div class="grow">
        <h2 class="qbig">${esc(t('feelQ'))}</h2><p class="hint">${esc(t('feelHint'))}</p>
        <label class="fld">${esc(t('feelLbl'))}<textarea id="sed-feel" data-bind="sedFeel" rows="2" placeholder="${esc(t('feelPh'))}">${esc(d.feel)}</textarea></label>
        <p class="lbl">${esc(t('famQ'))}</p><div class="chips">${T.fams.map((f, i) => `<button class="chip ${d.fam === i ? 'on' : ''}" aria-pressed="${d.fam === i}" data-a="sedFam" data-v="${i}">${esc(f)}</button>`).join('')}</div>
        ${UI.scorePicker('sed0', d.start, { label: t('scoreStartQ'), noneChosen: d.startNone })}
      </div><div class="controls"><button class="btn" data-a="sedGo" data-to="way" data-seq="${c.seq}" data-key="next" data-primary>${esc(t('next'))}</button></div></section>`;
      if (c.step === 'way') return `<section class="focus">${pr}<div class="grow"><h2 class="qbig">${esc(t('wayQ'))}</h2>
        <div class="choices">${WAYS.map((w, i) => `<button class="choice tall ${d.way === w ? 'on' : ''}" data-a="sedWay" data-v="${w}" data-seq="${c.seq}"><span><b>${esc(T.ways[i][0])}</b><small>${esc(T.ways[i][1])}</small></span>${UI.icon('next')}</button>`).join('')}</div>
        ${d.rounds.length ? `<p class="mut">${esc(t('roundsKept', d.rounds.length))}</p>` : ''}</div>
        <div class="controls"><button class="btn sec" data-a="sedGo" data-to="feel" data-seq="${c.seq}" data-key="prev">${esc(t('back'))}</button></div></section>`;
      if (c.step === 'want') return `<section class="focus">${pr}<div class="grow"><h2 class="qbig">${esc(t('wantQ'))}</h2><p class="hint">${esc(t('wantHint'))}</p>
        <div class="choices two">${ES.WANTS.map(x => `<button class="choice ${d.want === x.id ? 'on' : ''}" data-a="sedWant" data-v="${x.id}" data-seq="${c.seq}"><span><b>${esc(ES.pick(x)[0])}</b><small>${esc(ES.pick(x)[1])}</small></span></button>`).join('')}
        <button class="choice ${d.want === 'unsure' ? 'on' : ''}" data-a="sedWant" data-v="unsure" data-seq="${c.seq}"><span><b>${esc(t('unsure'))}</b><small>${esc(t('unsureSub'))}</small></span></button></div></div>
        <div class="controls"><button class="btn sec" data-a="sedGo" data-to="way" data-seq="${c.seq}" data-key="prev">${esc(t('back'))}</button></div></section>`;
      if (c.step === 'q') {
        const Q = questions(d); const i = Math.min(d.qi, Q.length - 1); const q = Q[i];
        return `<section class="focus sq">${pr}${UI.pausedBar(c)}<p class="counter">${esc(t('roundQ', d.round, i + 1, Q.length))}</p>
          <div class="grow center"><h2 class="qhuge">${esc(q[0])}</h2><p class="hint">${esc(q[1])}</p>
          <details class="opt"><summary>${esc(t('explainMore'))}</summary><p>${esc(q[2] || '')}</p></details>
          <p class="mut sm">${[d.feel ? esc(t('feelIs')) + ': <b>' + esc(d.feel) + '</b>' : '', d.want && d.want !== 'unsure' ? esc(t('wantIs')) + ': <b>' + esc(ES.pick(ES.WANTS.find(x => x.id === d.want))[0]) + '</b>' : ''].filter(Boolean).join(' · ')}</p></div>
          <div class="controls four"><button class="btn sec" data-a="sedPrevQ" data-seq="${c.seq}" data-key="prev">${UI.icon('back')}<span>${esc(t('prevShort'))}</span></button>
          <button class="btn ghost" data-a="sedCant">${esc(t('cantNow'))}</button>
          <button class="btn" data-a="sedNextQ" data-seq="${c.seq}" data-key="next" data-primary><span>${esc(i < Q.length - 1 ? t('nextShort') : t('endRoundSed'))}</span>${UI.icon('next')}</button></div></section>`;
      }
      const rs = d.rounds; const prev = rs.length > 1 ? rs[rs.length - 2].post : d.start;
      return `<section class="focus">${pr}<div class="grow">
        <dl class="trio-scores ${d.rounds.length > 1 ? '' : 'two'}"><div><dt>${esc(t('scoreFirst'))}</dt><dd class="num">${d.start ?? '—'}</dd></div>${d.rounds.length > 1 ? `<div><dt>${esc(t('scorePrev'))}</dt><dd class="num">${prev ?? '—'}</dd></div>` : ''}<div><dt>${esc(t('scoreLast'))}</dt><dd class="num">${d.post ?? '—'}</dd></div></dl>
        ${UI.scorePicker('sedN', d.post, { label: t('scoreNow'), noneChosen: d.postNone })}
        <p class="hint">${esc(t('sedMore'))}</p></div>
        <div class="controls wrap"><button class="btn" data-a="sedSave" data-seq="${c.seq}" data-primary>${esc(d.parent ? t('saveToExperience') : t('finishAndSave'))}</button>
        <button class="btn sec" data-a="sedAgain" data-seq="${c.seq}">${esc(t('oneMoreRound'))}</button>
        <button class="btn sec" data-a="sedOtherWay" data-seq="${c.seq}">${esc(t('otherWay'))}</button>
        <button class="btn ghost" data-a="later">${esc(t('takeBreak'))}</button></div></section>`;
    },
    canSave: c => c.data.rounds.length > 0 || U.isScore(c.data.start),
    saveNow(c) {
      const d = c.data;
      if (d.parent) {
        const e = D.get(d.parent); if (!e) return false;
        for (const r of d.rounds) e.rounds.push(Object.assign({}, r, { after: true }));
        return D.upsert(e);
      }
      const last = d.rounds.length ? d.rounds[d.rounds.length - 1].post : null;
      const ev = ES.newEvent('sedona', { topic: d.feel || '', want: d.want && d.want !== 'unsure' ? d.want : null, way: d.way, start: U.isScore(d.start) ? d.start : null, practice: U.isScore(last) ? last : null, rounds: d.rounds.map(r => Object.assign({}, r)), lang: ES.L() });
      if (d.fam != null) ev.family = d.fam;
      d.savedId = ev.id; return D.upsert(ev);
    }
  };
  function toResult(c) {
    const d = c.data; const pre = d.rounds.length ? d.rounds[d.rounds.length - 1].post : d.start;
    d.rounds.push({ type: 'sedona', at: Date.now(), way: d.way, want: d.want, q: Math.min(d.qi + 1, questions(d).length), qTotal: questions(d).length, pre: U.isScore(pre) ? pre : null, post: null });
    d.post = null; d.postNone = false; c.step = 'result';
  }
  ES.ScoreTargets.sed0 = (v, none) => { const d = Sess.cur.data; d.start = v; d.startNone = !!none; Sess.save(); };
  ES.ScoreTargets.sedN = (v, none) => { const d = Sess.cur.data; d.post = v; d.postNone = !!none; const r = d.rounds[d.rounds.length - 1]; if (r) r.post = v; Sess.save(); };
  ES.Binds.sedFeel = v => { Sess.cur.data.feel = v; Sess.save(); };
  A.sedFam = d => { const x = Sess.cur.data; x.fam = x.fam === +d.v ? null : +d.v; Sess.save(); UI.render(); };
  A.sedGo = d => Sess.advance(d.seq, c => { c.step = d.to; });
  A.sedWay = d => Sess.advance(d.seq, c => { c.data.way = d.v; c.data.qi = 0; if (d.v !== 'letgo') c.data.want = null; c.step = d.v === 'letgo' ? 'want' : 'q'; });
  A.sedWant = d => Sess.advance(d.seq, c => { c.data.want = d.v; c.data.qi = 0; c.step = 'q'; });
  A.sedNextQ = d => Sess.advance(d.seq, c => { const n = questions(c.data).length; if (c.data.qi >= n - 1) toResult(c); else c.data.qi++; });
  A.sedPrevQ = d => Sess.advance(d.seq, c => { if (c.data.qi > 0) c.data.qi--; else c.step = c.data.way === 'letgo' ? 'want' : 'way'; });
  A.sedAgain = d => Sess.advance(d.seq, c => { c.data.round++; c.data.qi = 0; c.step = 'q'; });
  A.sedOtherWay = d => Sess.advance(d.seq, c => { c.data.round++; c.data.qi = 0; c.step = 'way'; });
  A.sedSave = d => {
    const c = Sess.cur; if (!c || +d.seq !== c.seq) return; c.seq++;
    if (!ES.Flows.sedona.saveNow(c)) { UI.render(); return; }
    if (c.data.parent) { const id = c.data.parent; ES.Sess.end(true); ES.startFlow('return', { id, force: true }); UI.toast(t('sedAdded')); return; }
    ES.finishSession(c, t('saved'));
  };
  /* "I can't let go right now": a gentle offer, never a loop */
  ES.Sheets.cant = () => `<h2 id="sheet-t">${esc(t('cantT'))}</h2><p>${esc(t('cantB'))}</p><div class="col">
    <button class="btn" data-a="cantStay" data-primary>${esc(t('cantStay'))}</button>
    <button class="btn sec" data-a="cantWay">${esc(t('otherWay'))}</button>
    <button class="btn sec" data-a="cantEnd">${esc(t('endHere'))}</button></div><p class="hint">${esc(t('noIsValid'))}</p>`;
  A.sedCant = () => UI.openSheet('cant');
  A.cantStay = () => { UI.sheet = null; ES.Sess.resume(); UI.render(); };
  A.cantWay = () => { UI.sheet = null; const c = Sess.cur; Sess.advance(c.seq, c => { toResult(c); c.data.post = null; c.data.round++; c.data.qi = 0; c.step = 'way'; }); };
  A.cantEnd = () => { UI.sheet = null; const c = Sess.cur; Sess.advance(c.seq, c => toResult(c)); };
})();
