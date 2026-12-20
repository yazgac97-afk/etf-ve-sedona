/* EFT: visuals (original SVG face/torso map + hand), the full EFT flow and the short EFT inside Full prep. */
(function () {
  const U = ES.U, D = ES.Data, t = ES.t, esc = U.esc, UI = ES.UI, A = ES.Actions, Sess = ES.Sess;
  /* point order: eyebrow, side of eye, under eye, under nose, chin, collarbone, under arm, top of head */
  const P = [[139, 77], [109, 92], [128, 110], [150, 124], [150, 146], [134, 203], [70, 250], [150, 30]];
  const V = ES.EFTV = {};
  const body = `<g class="fig">
    <ellipse cx="150" cy="96" rx="49" ry="62"/>
    <path d="M114 79q13-7 27-2M159 77q14-5 27 2"/><path d="M118 93q11-6 22 0q-11 6-22 0zM160 93q11-6 22 0q-11 6-22 0z"/>
    <path d="M150 96v19q-6 4 0 7"/><path d="M136 135q14 7 28 0"/><path d="M101 92q-7 3-5 13t8 8M199 92q7 3 5 13t-8 8"/>
    <path d="M134 156v20M166 156v20"/><path d="M134 176q-52 5-73 30q-12 15-14 72M166 176q52 5 73 30q12 15 14 72"/>
    <path d="M118 196q-17-5-36 3M182 196q17-5 36 3"/></g>`;
  V.map = (on, opts) => {
    opts = opts || {};
    const lbl = ES.pick(ES.PRACTICE_TEXT).pts;
    return `<svg class="emap" viewBox="${opts.vb || '20 0 260 290'}" role="img" aria-label="${esc(t('mapLabel'))}">${body}
      ${P.map((p, i) => `<g class="pt ${on === i ? 'on' : ''}" ${opts.click ? `data-a="zoomPoint" data-i="${i}" role="button" tabindex="0" aria-label="${esc((i + 1) + '. ' + lbl[i][0])}"` : ''}>
        ${on === i ? `<circle class="halo" cx="${p[0]}" cy="${p[1]}" r="15"/>` : ''}<circle class="dot" cx="${p[0]}" cy="${p[1]}" r="${on === i ? 10 : 8}"/><text x="${p[0]}" y="${p[1] + 3.6}">${i + 1}</text></g>`).join('')}</svg>`;
  };
  /* hand seen from the palm side; the setup ("karate chop") point is the fleshy outer edge below the little finger */
  V.hand = () => `<svg class="hmap" viewBox="0 0 220 220" role="img" aria-label="${esc(t('handLabel'))}"><g class="fig">
      <path d="M70 200 L70 132 Q58 120 44 104 Q34 92 44 84 Q54 78 64 88 L78 104 L78 48 Q78 38 88 38 Q98 38 98 48 L98 100 L98 32 Q98 22 108 22 Q118 22 118 32 L118 100 L118 38 Q118 28 128 28 Q138 28 138 38 L138 104 L138 56 Q138 46 148 46 Q158 46 158 56 L158 140 Q158 176 146 200"/>
      <path d="M100 160 q16 8 34 0"/></g>
      <g class="pt on"><circle class="halo" cx="158" cy="142" r="15"/><circle class="dot" cx="158" cy="142" r="10"/><text x="158" y="145.6">K</text></g>
      <text class="cap" x="110" y="216">${esc(t('karateShort'))}</text></svg>`;
  V.zoomVb = i => { const p = P[i]; return `${p[0] - 45} ${p[1] - 45} 90 90`; };
  ES.Sheets.zoom = s => {
    const i = +s.i; const T = ES.pick(ES.PRACTICE_TEXT);
    return `<h2 id="sheet-t">${i + 1}. ${esc(T.pts[i][0])}</h2><div class="zoom">${V.map(i, { vb: V.zoomVb(i) })}</div><p>${esc(T.pts[i][1])}.</p><p class="ptd">${T.ptsD[i]}</p>
      <div class="row"><button class="btn sec" data-a="zoomPoint" data-i="${(i + 7) % 8}">${esc(t('prevPoint'))}</button><button class="btn sec" data-a="zoomPoint" data-i="${(i + 1) % 8}">${esc(t('nextPoint'))}</button><button class="btn" data-a="closeSheet" data-primary>${esc(t('close'))}</button></div>`;
  };
  A.zoomPoint = d => { if (UI.sheet && UI.sheet.type === 'zoom') { UI.sheet.i = d.i; UI.renderOverlay(); } else UI.openSheet('zoom', { i: d.i }); };
  V.textList = on => { const T = ES.pick(ES.PRACTICE_TEXT); return `<ol class="ptlist">${T.pts.map((p, i) => `<li class="${on === i ? 'on' : ''}"><b>${i + 1}. ${esc(p[0])}</b> — ${esc(p[1])}</li>`).join('')}</ol>`; };
  /* tap screen shared by EFT and prep: "Tur 1 · Nokta 3/8", name, reminder, remaining time; details behind "Nasıl bulurum?" */
  V.tapScreen = (c, i, roundNo, reminder, opts) => {
    const T = ES.pick(ES.PRACTICE_TEXT); const timed = !!(c.timer && !c.timer.done);
    const sec = c.timer ? Math.ceil(Sess.remaining() / 1000) : null; const R = 26, C = (2 * Math.PI * R).toFixed(1);
    return `<section class="focus tap">${opts.progress || ''}${UI.pausedBar(c)}
      <p class="counter">${esc(t('roundPoint', roundNo, i + 1, 8))}</p>
      <div class="grow tapgrid">
        <div class="tapfig">${D.settings.textView ? V.textList(i) : V.map(i, { click: true })}</div>
        <div class="tapinfo"><h2 class="ptname">${esc(T.pts[i][0])}</h2>${reminder ? `<p class="phrase">“${esc(reminder)}”</p>` : ''}
          ${timed || c.timer ? `<div class="timer" aria-label="${esc(t('timeLeft'))}"><svg viewBox="0 0 64 64" aria-hidden="true"><circle class="tb" cx="32" cy="32" r="${R}"/><circle class="tf" data-tm="ring" data-c="${C}" cx="32" cy="32" r="${R}" stroke-dasharray="${C}" stroke-dashoffset="${C}" transform="rotate(-90 32 32)"/></svg><b class="num" data-tm="rem">${sec ?? ''}</b></div>` : `<p class="hint">${esc(t('manualHint'))}</p>`}
          <details class="opt"><summary>${esc(t('howToFind'))}</summary><p>${esc(T.pts[i][1])}.</p><p class="ptd">${T.ptsD[i]}</p><button class="btn sm sec" data-a="zoomPoint" data-i="${i}">${esc(t('closeUp'))}</button></details>
        </div></div>
      <div class="controls four">
        <button class="btn sec" data-a="${opts.prevA}" data-seq="${c.seq}" data-key="prev" ${i === 0 && !opts.prevAtZero ? 'disabled' : ''}>${UI.icon('back')}<span>${esc(t('prevShort'))}</span></button>
        ${c.timer ? `<button class="btn sec" data-a="togglePause">${UI.icon(c.paused ? 'play' : 'pause')}<span>${esc(c.paused ? t('continue') : t('pause'))}</span></button>` : ''}
        <button class="btn" data-a="${opts.nextA}" data-seq="${c.seq}" data-key="next" ${c.paused ? '' : 'data-primary'}><span>${esc(t('nextShort'))}</span>${UI.icon('next')}</button>
        <button class="btn ghost" data-a="${opts.endA}" data-seq="${c.seq}">${esc(t('endRound'))}</button></div></section>`;
  };

  /* ---------- short EFT inside Full prep ---------- */
  V.prepEft = (c, pr) => {
    const d = c.data;
    if (d.ph === 'setup') return `<section class="focus">${pr}${UI.pausedBar(c)}<div class="grow setupgrid"><div>${V.hand()}</div><div>
      <h2 class="qbig">${esc(t('setupTitle'))}</h2><p class="hint">${esc(t('setupHint'))}</p>
      <label class="fld">${esc(t('setupLbl'))}<textarea id="prep-setup" data-bind="prepSetup" rows="3">${esc(d.setup)}</textarea></label>
      <label class="fld">${esc(t('reminderLbl'))}<input id="prep-rem" data-bind="prepRem" value="${esc(d.reminder)}"></label></div></div>
      <div class="controls"><button class="btn sec" data-a="prepGo" data-to="breath" data-seq="${c.seq}" data-key="prev">${esc(t('back'))}</button>
      <button class="btn ghost" data-a="prepGo" data-to="want" data-seq="${c.seq}">${esc(t('skipEft'))}</button>
      <button class="btn" data-a="prepTap" data-seq="${c.seq}" data-key="next" data-primary>${esc(t('startTapping'))}</button></div></section>`;
    return V.tapScreen(c, d.pt, 1, d.reminder, { progress: pr, prevA: 'prepPrevPt', nextA: 'prepNextPt', endA: 'prepEndEft', prevAtZero: false });
  };
  ES.Binds.prepSetup = v => { Sess.cur.data.setup = v; Sess.save(); };
  ES.Binds.prepRem = v => { Sess.cur.data.reminder = v; Sess.save(); };
  A.prepTap = d => Sess.advance(d.seq, c => { c.data.ph = 'tap'; c.data.pt = 0; Sess.startTimer(3000); });
  A.prepNextPt = d => Sess.advance(d.seq, c => ES.prepNextPoint(c));
  A.prepPrevPt = d => Sess.advance(d.seq, c => { if (c.data.pt > 0) { c.data.pt--; Sess.startTimer(3000); } });
  A.prepEndEft = d => Sess.advance(d.seq, c => { c.data.eftDone = Math.max(c.data.eftDone || 0, c.data.pt + 1); Sess.noTimer(); c.step = 'want'; });

  /* ---------- Turkish/English setup text: whole sentences, never suffixes glued onto user text ---------- */
  const sentence = s => { s = String(s || '').trim(); if (!s) return ''; s = s.charAt(0).toLocaleUpperCase(ES.L() === 'tr' ? 'tr-TR' : 'en') + s.slice(1); return /[.!?…”"]$/.test(s) ? s : s + '.'; };
  V.buildSetup = (d, kind) => {
    const cl = ES.pick(ES.EFT_CLOSERS);
    if (kind === 'choice') return cl.choice;
    const b = d.body ? ES.pick(ES.BODY_AREAS.find(x => x.id === d.body))[1] : '';
    const topic = sentence(d.topic) || (ES.L() === 'tr' ? 'Yaklaşmayı düşününce geriliyorum.' : 'Thinking about approaching makes me tense.');
    return [topic, b, kind === 'again' ? cl.again : cl.accept].filter(Boolean).join(' ');
  };
  V.sentence = sentence;

  /* ---------- full EFT flow ---------- */
  const STEPS = ['topic', 'score', 'setup', 'tap', 'result'];
  const tapMs = () => D.settings.tapMode === 'quick' ? 3000 : D.settings.tapSec * 1000;
  ES.Flows.eft = {
    title: () => t('flow_eft'), subtitle: c => c.data.topic ? c.data.topic : t('eftSub'),
    steps: () => [t('st_topic'), t('st_score'), t('st_setup'), t('st_round'), t('st_result')],
    stepIndex: c => STEPS.indexOf(c.step),
    start(o) {
      o = o || {};
      const d = { moment: o.moment || 'before', scen: null, topic: '', reminder: '', body: null, first: null, firstNone: false, setup: '', setupEdited: false, remEdited: false, round: 1, pt: 0, rounds: [], kind: 'normal', post: null, postNone: false, returnTo: o.returnTo, linked: o.parent || null };
      if (o.pair) { d.topic = ''; d.setup = o.pair.setup; d.reminder = o.pair.reminder; d.setupEdited = true; d.remEdited = true; }
      return Sess.begin('eft', d, o.pair ? 'score' : 'topic');
    },
    onTimerDone(c, seq) { if (c.step === 'tap') Sess.advance(seq, c => nextPoint(c)); },
    render(c) {
      const d = c.data, pr = UI.progress(c), L = ES.L();
      if (c.step === 'topic') {
        const list = ES.EFT_SCENARIOS[d.moment]; const M = ES.EFT_MOMENTS[L];
        return `<section class="focus">${pr}<div class="grow">
          <h2 class="qbig">${esc(t('eftTopicQ'))}</h2>
          <div class="seg" role="tablist">${['before', 'during', 'after'].map(m => `<button role="tab" aria-selected="${d.moment === m}" data-a="eftMoment" data-v="${m}">${esc(M[m])}</button>`).join('')}</div>
          <div class="chips" role="radiogroup" aria-label="${esc(t('readyTopics'))}">${list.map(s => `<button class="chip ${d.scen === s.id ? 'on' : ''}" role="radio" aria-checked="${d.scen === s.id}" data-a="eftScen" data-v="${s.id}">${d.scen === s.id ? UI.icon('check') : ''}${esc(ES.pick(s)[0])}</button>`).join('')}</div>
          <label class="fld">${esc(t('ownWords'))}<textarea id="eft-topic" data-bind="eftTopic" rows="2" placeholder="${esc(t('ownWordsPh'))}">${esc(d.topic)}</textarea></label>
          <label class="fld">${esc(t('reminderLbl'))}<input id="eft-rem" data-bind="eftRem" value="${esc(d.reminder)}" placeholder="${esc(t('reminderPh'))}"></label>
          <p class="lbl">${esc(t('bodyQ'))}</p><div class="chips">${ES.BODY_AREAS.map(b => `<button class="chip ${d.body === b.id ? 'on' : ''}" aria-pressed="${d.body === b.id}" data-a="eftBody" data-v="${b.id}">${esc(ES.pick(b)[0])}</button>`).join('')}</div>
        </div><div class="controls"><button class="btn" data-a="eftGo" data-to="score" data-seq="${c.seq}" data-key="next" data-primary>${esc(t('next'))}</button></div></section>`;
      }
      if (c.step === 'score') return `<section class="focus">${pr}<div class="grow"><p class="eyebrow">${esc(d.topic || d.reminder)}</p>${UI.scorePicker('eft0', d.first, { label: t('scoreStartQ'), noneChosen: d.firstNone })}</div>
        <div class="controls"><button class="btn sec" data-a="eftGo" data-to="topic" data-seq="${c.seq}" data-key="prev">${esc(t('back'))}</button><button class="btn" data-a="eftGo" data-to="setup" data-seq="${c.seq}" data-key="next" data-primary>${esc(t('next'))}</button></div></section>`;
      if (c.step === 'setup') {
        if (!d.setupEdited && !d.setup) d.setup = V.buildSetup(d, d.round > 1 ? 'again' : 'first');
        if (!d.remEdited && !d.reminder) d.reminder = (ES.EFT_SCENARIOS[d.moment].find(s => s.id === d.scen) ? ES.pick(ES.EFT_SCENARIOS[d.moment].find(s => s.id === d.scen))[2] : (d.topic || '').split(/\s+/).slice(0, 5).join(' '));
        const mode = D.settings.tapMode;
        return `<section class="focus">${pr}<div class="grow setupgrid"><div>${V.hand()}</div><div>
          <h2 class="qbig">${esc(d.kind === 'choice' ? t('choiceRound') : t('setupTitle'))}</h2><p class="hint">${esc(t('setupHint'))}</p>
          <label class="fld">${esc(t('setupLbl'))}<textarea id="eft-setup" data-bind="eftSetup" rows="4">${esc(d.setup)}</textarea></label>
          <label class="fld">${esc(t('reminderLbl'))}<input id="eft-rem2" data-bind="eftRem2" value="${esc(d.reminder)}"></label>
          <label class="fld">${esc(t('roundMode'))}<select id="eft-mode" data-change="tapMode"><option value="timed" ${mode === 'timed' ? 'selected' : ''}>${esc(t('modeTimed', D.settings.tapSec))}</option><option value="quick" ${mode === 'quick' ? 'selected' : ''}>${esc(t('modeQuick'))}</option><option value="manual" ${mode === 'manual' ? 'selected' : ''}>${esc(t('modeManual'))}</option></select></label>
        </div></div><div class="controls"><button class="btn sec" data-a="eftGo" data-to="${d.round > 1 ? 'result' : 'score'}" data-seq="${c.seq}" data-key="prev">${esc(t('back'))}</button><button class="btn" data-a="eftStartRound" data-seq="${c.seq}" data-key="next" data-primary>${esc(t('startTapping'))}</button></div></section>`;
      }
      if (c.step === 'tap') return V.tapScreen(c, d.pt, d.round, d.reminder, { progress: pr, prevA: 'eftPrevPt', nextA: 'eftNextPt', endA: 'eftEndRound' });
      /* result */
      const rs = d.rounds; const prev = rs.length > 1 ? rs[rs.length - 2].post : d.first; const cur = d.post;
      let msg = '';
      if (U.isScore(cur) && U.isScore(prev)) msg = cur > prev ? t('resUp') : cur === prev ? t('resSame') : t('resDown');
      return `<section class="focus">${pr}<div class="grow">
        <dl class="trio-scores ${d.rounds.length > 1 ? '' : 'two'}"><div><dt>${esc(t('scoreFirst'))}</dt><dd class="num">${d.first ?? '—'}</dd></div>${d.rounds.length > 1 ? `<div><dt>${esc(t('scorePrev'))}</dt><dd class="num">${prev ?? '—'}</dd></div>` : ''}<div><dt>${esc(t('scoreLast'))}</dt><dd class="num">${cur ?? '—'}</dd></div></dl>
        ${UI.scorePicker('eftN', cur, { label: t('scoreNow'), noneChosen: d.postNone })}
        ${msg ? `<p class="note" role="status">${esc(msg)}</p>` : ''}
      </div><div class="controls wrap">
        <button class="btn" data-a="eftSave" data-seq="${c.seq}" data-primary>${esc(t('finishAndSave'))}</button>
        <button class="btn sec" data-a="eftAgain" data-seq="${c.seq}">${esc(t('oneMoreRound'))}</button>
        <button class="btn sec" data-a="eftChoice" data-seq="${c.seq}">${esc(t('choiceRound'))}</button>
        <button class="btn sec" data-a="eftNewTopic" data-seq="${c.seq}">${esc(t('otherTopic'))}</button>
        <button class="btn ghost" data-a="later">${esc(t('takeBreak'))}</button></div></section>`;
    },
    canSave: c => c.data.rounds.length > 0 || U.isScore(c.data.first),
    saveNow(c) {
      const d = c.data; const last = d.rounds.length ? d.rounds[d.rounds.length - 1].post : null;
      const ev = ES.newEvent('eft', { topic: d.topic || d.reminder || '', body: d.body, start: U.isScore(d.first) ? d.first : null, practice: U.isScore(last) ? last : null, rounds: d.rounds.map(r => Object.assign({}, r)), lang: ES.L() });
      d.savedId = ev.id; return D.upsert(ev);
    },
    helpItems: c => c.step === 'tap' ? `<button class="btn sec" data-a="zoomPoint" data-i="${c.data.pt}">${esc(t('howToFind'))}</button>` : ''
  };
  function nextPoint(c) {
    const d = c.data;
    if (d.pt >= 7) { Sess.noTimer(); toResult(c); return; }
    d.pt++; if (D.settings.tapMode === 'manual') Sess.noTimer(); else Sess.startTimer(tapMs());
    Sess.say(ES.pick(ES.PRACTICE_TEXT).pts[d.pt][0]);
  }
  function toResult(c) {
    const d = c.data; const pre = d.rounds.length ? d.rounds[d.rounds.length - 1].post : d.first;
    d.rounds.push({ type: 'eft', at: Date.now(), pre: U.isScore(pre) ? pre : null, post: null, setup: d.setup, reminder: d.reminder, choice: d.kind === 'choice', points: d.pt + 1 });
    d.post = null; d.postNone = false; c.step = 'result';
  }
  ES.ScoreTargets.eft0 = (v, none) => { const d = Sess.cur.data; d.first = v; d.firstNone = !!none; Sess.save(); };
  ES.ScoreTargets.eftN = (v, none) => { const d = Sess.cur.data; d.post = v; d.postNone = !!none; const r = d.rounds[d.rounds.length - 1]; if (r) r.post = v; Sess.save(); };
  ES.Binds.eftTopic = v => { const d = Sess.cur.data; d.topic = v; if (!d.setupEdited) d.setup = ''; Sess.save(); };
  ES.Binds.eftRem = v => { const d = Sess.cur.data; d.reminder = v; d.remEdited = true; Sess.save(); };
  ES.Binds.eftSetup = v => { const d = Sess.cur.data; d.setup = v; d.setupEdited = true; Sess.save(); };
  ES.Binds.eftRem2 = v => { const d = Sess.cur.data; d.reminder = v; d.remEdited = true; Sess.save(); };
  ES.Changes.tapMode = v => { D.setSetting('tapMode', v); };
  A.eftMoment = d => { Sess.cur.data.moment = d.v; Sess.cur.data.scen = null; Sess.save(); UI.render(); };
  /* picking a ready topic only selects it and fills the editable fields; the page doesn't change */
  A.eftScen = d => {
    const c = Sess.cur; const s = ES.EFT_SCENARIOS[c.data.moment].find(x => x.id === d.v); if (!s) return;
    c.data.scen = s.id; c.data.topic = ES.pick(s)[1]; c.data.reminder = ES.pick(s)[2]; c.data.remEdited = false; if (!c.data.setupEdited) c.data.setup = '';
    Sess.save(); UI.render();
  };
  A.eftBody = d => { const c = Sess.cur; c.data.body = c.data.body === d.v ? null : d.v; if (!c.data.setupEdited) c.data.setup = ''; Sess.save(); UI.render(); };
  A.eftGo = d => Sess.advance(d.seq, c => { Sess.noTimer(); c.step = d.to; });
  A.eftStartRound = d => Sess.advance(d.seq, c => {
    c.data.pt = 0; c.step = 'tap';
    if (D.settings.tapMode === 'manual') Sess.noTimer(); else Sess.startTimer(tapMs());
    Sess.say(ES.pick(ES.PRACTICE_TEXT).pts[0][0]);
  });
  A.eftNextPt = d => Sess.advance(d.seq, c => nextPoint(c));
  A.eftPrevPt = d => Sess.advance(d.seq, c => { if (c.data.pt > 0) { c.data.pt--; if (D.settings.tapMode === 'manual') Sess.noTimer(); else Sess.startTimer(tapMs()); } });
  A.eftEndRound = d => Sess.advance(d.seq, c => { Sess.noTimer(); toResult(c); });
  /* next round keeps the user's own edited sentences; untouched text gets the "remaining" wording */
  A.eftAgain = d => Sess.advance(d.seq, c => { const x = c.data; x.round++; x.kind = 'normal'; if (!x.setupEdited) x.setup = V.buildSetup(x, 'again'); c.step = 'setup'; });
  A.eftChoice = d => Sess.advance(d.seq, c => { const x = c.data; x.round++; x.kind = 'choice'; const cl = ES.pick(ES.EFT_CLOSERS); x.setup = cl.choice; x.reminder = cl.choiceRem; x.setupEdited = false; x.remEdited = false; c.step = 'setup'; });
  A.eftSave = d => { const c = Sess.cur; if (!c || +d.seq !== c.seq) return; c.seq++; if (!ES.Flows.eft.saveNow(c)) { UI.render(); return; } ES.finishSession(c, t('saved')); };
  /* a different topic is a separate, independent session: save this one, start fresh on the topic step */
  A.eftNewTopic = d => {
    const c = Sess.cur; if (!c || +d.seq !== c.seq) return; c.seq++;
    const moment = c.data.moment; const back = c.data.returnTo;
    if (c.data.rounds.length && !ES.Flows.eft.saveNow(c)) { UI.render(); return; }
    ES.Sess.end(true); ES.startFlow('eft', { moment, returnTo: back, force: true }); UI.toast(t('prevTopicSaved'));
  };
})();
