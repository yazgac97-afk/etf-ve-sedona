/* Today and Practice screens, common sheets (exit, help, crisis, replace-session) and flow launcher. */
(function () {
  const U = ES.U, D = ES.Data, t = ES.t, esc = U.esc, UI = ES.UI, A = ES.Actions;
  ES.Screens = ES.Screens || {};
  const intentLabel = (kind, id) => { const all = ES.INTENTS.prep.concat(ES.INTENTS.quick); const x = all.find(i => i.id === id); return x ? ES.pick(x) : ''; };
  ES.intentLabel = intentLabel;
  ES.awaiting = () => D.events.filter(e => e.awaiting).sort((a, b) => b.createdAt - a.createdAt);

  /* start a flow; if another session is half-done, ask first instead of silently replacing it */
  ES.startFlow = (flow, opts) => {
    opts = opts || {};
    const c = ES.Sess.cur;
    if (c && !opts.force && !(opts.linked)) { UI.openSheet('replace', { flow, opts }); return; }
    UI.sheet = null;
    ES.Flows[flow].start(opts);
    UI.route.session = true; UI.resetScroll = true; UI.render();
    const m = document.getElementById('main'); if (m) m.focus({ preventScroll: true });
  };

  ES.Screens.today = {
    render() {
      const L = ES.L(); const c = ES.Sess.cur; const aw = ES.awaiting();
      const det = ES.legacyInfo;
      let h = '<div class="stack today">';
      if (c) {
        const fl = ES.Flows[c.flow];
        h += `<section class="panel accent"><div class="eyebrow">${esc(t('unfinished'))}</div><h2 class="h">${esc(fl.title(c))}</h2><p class="mut">${esc(fl.subtitle ? fl.subtitle(c) : '')}</p>
          <button class="btn big" data-a="resumeSession" data-primary>${UI.icon('play')}<span>${esc(t('resumeHere'))}</span></button></section>`;
      }
      for (const e of aw.slice(0, 3)) {
        h += `<section class="panel return"><div class="eyebrow">${esc(UI.fmtDate(e.createdAt))}</div><h2 class="h">${esc(t('howDidItGo'))}</h2>
          ${e.intent ? `<p>${esc(t('yourIntent'))}: <b>${esc(intentLabel(e.kind, e.intent))}</b></p>` : ''}
          <div class="row"><button class="btn ${c ? 'sec' : ''}" data-a="startFlow" data-flow="return" data-id="${esc(e.id)}" ${c ? '' : 'data-primary'}>${esc(t('fillNow'))}</button></div></section>`;
      }
      if (det && det.found && !D.meta.migrated62 && !D.meta.migrationDismissed) {
        h += `<section class="panel info"><h2 class="h">${esc(t('migFoundT'))}</h2><p>${esc(t('migFoundB', det.records.length, det.read.length))}</p>
          <div class="row"><button class="btn" data-a="migPreview">${esc(t('migReview'))}</button><button class="btn sec" data-a="migDismiss">${esc(t('notNow'))}</button></div></section>`;
      }
      if (det && det.hasKey && !D.meta.legacyKeyDismissed) {
        h += `<section class="panel warn"><h2 class="h">${esc(t('oldKeyT'))}</h2><p>${esc(t('oldKeyB'))}</p><div class="row"><button class="btn sec" data-a="removeOldKey">${esc(t('removeOldKey'))}</button><button class="btn ghost" data-a="dismissOldKey">${esc(t('keepOldKey'))}</button></div></section>`;
      }
      h += `<section class="panel go">
        <button class="btn hero" data-a="startFlow" data-flow="quick" ${(!c && !aw.length) ? 'data-primary' : ''}>${UI.icon('breath')}<span><b>${esc(t('oneMinute'))}</b><small>${esc(t('oneMinuteSub'))}</small></span></button>
        <button class="btn sec big" data-a="startFlow" data-flow="prep">${UI.icon('practice')}<span><b>${esc(t('fullPrep'))}</b><small>${esc(t('fullPrepSub'))}</small></span></button>
        <div class="trio two">
          <button class="btn sec" data-a="startFlow" data-flow="eft">${UI.icon('hand')}<span>${esc(t('flow_eft'))}</span></button>
          <button class="btn sec" data-a="startFlow" data-flow="sedona">${UI.icon('leaf')}<span>${esc(t('flow_sedona'))}</span></button>
        </div></section>`;
      h += summary();
      h += '</div>';
      return h;
    }
  };
  function summary() {
    const ev = D.events; const st = D.settings;
    const tip = ES.pick(ES.TIPS)[Math.floor(U.dayStart(Date.now()) / 864e5) % ES.TIPS.tr.length];
    const bits = [];
    if (ev.length) {
      if (st.showGoal) bits.push(`<span><b class="num">${ES.Stats.thisWeek(ev)}/${st.weeklyGoal}</b> ${esc(t('thisWeekGoal'))}</span>`);
      const last7 = ES.Stats.summary(ES.Stats.filter(ev, { period: '7d' }));
      bits.push(`<span>${esc(t('last7'))}: ${esc(changeText(last7))}</span>`);
      if (st.showStreak) { const s = ES.Stats.streak(ev); if (s) bits.push(`<span><b class="num">${s}</b> ${esc(t('dayStreak'))}</span>`); }
    }
    return `<section class="panel summary"><h2 class="h sm">${esc(t('summary'))}</h2>${bits.length ? `<div class="sumrow">${bits.join('')}</div>` : `<p class="mut">${esc(t('noDataYet'))}</p>`}<p class="tip"><span class="eyebrow">${esc(t('tipOfDay'))}</span>${esc(tip)}</p></section>`;
  }
  /* wording for the average change: positive = decrease */
  const changeText = ES.changeText = s => {
    if (!s.pairs) return t('noPairs');
    const v = Math.abs(s.avg); const n = UI.num(v, 2);
    if (Math.abs(s.avg) < 0.005) return t('chgSame', s.pairs);
    return s.avg > 0 ? t('chgDown', n, s.pairs) : t('chgUp', n, s.pairs);
  };

  ES.Screens.practice = {
    render() {
      const item = (f, ic, sub) => `<button class="pcard" data-a="startFlow" data-flow="${f}">${UI.icon(ic)}<span><b>${esc(t('flow_' + f))}</b><small>${esc(t(sub))}</small></span>${UI.icon('next', 'chev')}</button>`;
      return `<div class="stack"><section class="panel"><h2 class="h">${esc(t('nav_practice'))}</h2>
        <div class="plist">${item('quick', 'breath', 'quickSub')}${item('prep', 'practice', 'prepSub')}${item('eft', 'hand', 'eftSub')}${item('sedona', 'leaf', 'sedonaSub')}</div></section>
        ${ES.awaiting().length ? `<section class="panel"><h2 class="h sm">${esc(t('pendingReturns'))}</h2>${ES.awaiting().map(e => `<button class="pcard" data-a="startFlow" data-flow="return" data-id="${esc(e.id)}"><span><b>${esc(t('howDidItGo'))}</b><small>${esc(UI.fmtDate(e.createdAt))}${e.intent ? ' · ' + esc(intentLabel(e.kind, e.intent)) : ''}</small></span>${UI.icon('next', 'chev')}</button>`).join('')}</section>` : ''}
        <section class="panel"><button class="link" data-a="openCrisis">${esc(ES.pick(ES.CRISIS).title)}</button></section></div>`;
    }
  };

  /* ---------- sheets ---------- */
  ES.Sheets.replace = s => `<h2 id="sheet-t">${esc(t('replaceT'))}</h2><p>${esc(t('replaceB', ES.Flows[ES.Sess.cur.flow].title(ES.Sess.cur)))}</p>
    <div class="col"><button class="btn" data-a="resumeSession" data-primary>${esc(t('resumeHere'))}</button>
    <button class="btn sec" data-a="replaceSave">${esc(t('saveAndStart'))}</button>
    <button class="btn ghost" data-a="replaceDiscard">${esc(UI.sheet && UI.sheet.confirm ? t('confirmDiscard') : t('discardAndStart'))}</button></div>`;
  A.replaceSave = () => { const s = UI.sheet; const c = ES.Sess.cur; const fl = ES.Flows[c.flow]; if (fl.saveNow) fl.saveNow(c, true); ES.Sess.end(true); ES.startFlow(s.flow, Object.assign({}, s.opts, { force: true })); };
  A.replaceDiscard = () => { const s = UI.sheet; if (!s.confirm) { s.confirm = true; UI.renderOverlay(); return; } ES.Sess.end(true); ES.startFlow(s.flow, Object.assign({}, s.opts, { force: true })); };
  A.resumeSession = (() => { const prev = A.resumeSession; return d => { UI.sheet = null; prev(d); UI.renderOverlay(); }; })();

  ES.Sheets.exit = s => {
    const c = ES.Sess.cur; if (!c) return '';
    const fl = ES.Flows[c.flow]; const canSave = fl.canSave ? fl.canSave(c) : false;
    return `<h2 id="sheet-t">${esc(t('pausedT'))}</h2><p class="mut">${esc(t('pausedB'))}</p><div class="col">
      <button class="btn" data-a="continueSession" data-primary>${UI.icon('play')}<span>${esc(t('continue'))}</span></button>
      <button class="btn sec" data-a="later">${esc(t('finishLater'))}</button>
      ${canSave ? `<button class="btn sec" data-a="saveAndEnd">${esc(t('finishAndSave'))}</button>` : ''}
      <button class="btn ghost danger" data-a="discardSession">${esc(s.confirm ? t('confirmDiscard') : t('exitNoSave'))}</button></div>`;
  };
  A.saveAndEnd = () => { const c = ES.Sess.cur; const fl = ES.Flows[c.flow]; UI.sheet = null; const ok = fl.saveNow(c); if (ok) { ES.finishSession(c, t('saved')); } else UI.render(); };
  A.discardSession = () => { const s = UI.sheet; if (!s.confirm) { s.confirm = true; UI.renderOverlay(); return; } UI.sheet = null; const back = ES.Sess.cur && ES.Sess.cur.data.returnTo; ES.Sess.end(true); UI.route = back && back.lesson ? { tab: 'learn', lesson: back.lesson } : { tab: 'today' }; UI.render(); };
  /* after saving: go back where the user came from (lesson, return screen) or Today */
  ES.finishSession = (c, msg) => {
    const back = c.data.returnTo; ES.Sess.end(true);
    if (back && back.lesson) UI.route = { tab: 'learn', lesson: back.lesson };
    else UI.route = { tab: 'today' };
    UI.resetScroll = !(back && back.lesson);
    UI.render(); if (msg) UI.toast(msg);
  };

  ES.Sheets.help = () => {
    const c = ES.Sess.cur; const fl = c && ES.Flows[c.flow];
    const extra = fl && fl.helpItems ? fl.helpItems(c) : '';
    return `<h2 id="sheet-t">${esc(t('help'))}</h2><div class="col">${extra}
      <button class="btn sec" data-a="guideFromHelp">${UI.icon('guide')}<span>${esc(t('guide'))}</span></button>
      <button class="btn sec" data-a="toggleTextView">${esc(D.settings.textView ? t('picView') : t('textView'))}</button>
      ${('speechSynthesis' in window) ? `<button class="btn sec" data-a="toggleVoice2">${esc(D.settings.voice ? t('voiceOff') : t('voiceOn'))}</button>` : ''}
      <button class="btn sec" data-a="toggleLang" lang="${ES.L() === 'tr' ? 'en' : 'tr'}">${esc(t('toggleLang'))}</button>
      <button class="btn sec" data-a="openCrisis">${esc(ES.pick(ES.CRISIS).title)}</button>
      <button class="btn" data-a="continueSession" data-primary>${esc(t('continue'))}</button></div>`;
  };
  /* language/theme switches only re-render: session, step, timer, scroll, choices and typed text are kept; user text is never translated */
  A.toggleLang = () => { D.setSetting('lang', ES.L() === 'tr' ? 'en' : 'tr'); UI.sheet = null; UI.render(); };
  A.guideFromHelp = () => { UI.sheet = null; UI.renderOverlay(); ES.Guide.toggle(true); };
  A.toggleTextView = () => { D.setSetting('textView', !D.settings.textView); UI.sheet = null; UI.render(); };
  A.toggleVoice2 = () => { D.setSetting('voice', !D.settings.voice); ES.Sess.stopVoice(); UI.sheet = null; UI.render(); };
  ES.Sheets.crisis = () => { const C = ES.pick(ES.CRISIS); return `<h2 id="sheet-t">${esc(C.title)}</h2><p>${esc(C.body)}</p><div class="col">${ES.Sess.cur ? `<button class="btn sec" data-a="crisisStop">${esc(C.stop)}</button>` : ''}<button class="btn" data-a="closeSheet" data-primary>${esc(t('close'))}</button></div>`; };
  A.openCrisis = () => UI.openSheet('crisis');
  A.crisisStop = () => { UI.sheet = null; const c = ES.Sess.cur; if (c) { const fl = ES.Flows[c.flow]; if (fl.canSave && fl.canSave(c)) fl.saveNow(c); ES.Sess.end(true); } UI.route = { tab: 'today' }; UI.render(); };

  /* ---------- migration + old key ---------- */
  A.migPreview = () => UI.openSheet('migrate');
  A.migDismiss = () => { D.meta.migrationDismissed = true; D.persist('meta'); UI.render(); };
  ES.Sheets.migrate = () => {
    const det = ES.legacyInfo; if (!det) return '';
    const r = det.records; const first = r.length ? Math.min(...r.map(e => e.createdAt)) : null, last = r.length ? Math.max(...r.map(e => e.createdAt)) : null;
    const done = D.meta.migrated62;
    return `<h2 id="sheet-t">${esc(t('migT'))}</h2>
      <dl class="kv"><dt>${esc(t('migRecords'))}</dt><dd class="num">${r.length}</dd>${det.invalid ? `<dt>${esc(t('migInvalid'))}</dt><dd class="num">${det.invalid}</dd>` : ''}
      ${first ? `<dt>${esc(t('migRange'))}</dt><dd>${esc(UI.fmtDay(first))} – ${esc(UI.fmtDay(last))}</dd>` : ''}
      <dt>${esc(t('migSettings'))}</dt><dd>${esc(det.settings ? t('yes') : t('no'))}</dd><dt>${esc(t('migLessons'))}</dt><dd class="num">${det.read.length}</dd></dl>
      <p class="mut">${esc(t('migNote'))}</p>
      <div class="col">${done ? `<p>${esc(t('migDone', done.added.length))}</p><button class="btn sec" data-a="migUndo">${esc(t('migUndo'))}</button>` : `<button class="btn" data-a="migApply" data-primary>${esc(t('migApply'))}</button>`}
      <button class="btn ghost" data-a="closeSheet">${esc(t('close'))}</button></div>`;
  };
  A.migApply = () => { const r = ES.Legacy.apply(ES.legacyInfo); UI.sheet = null; UI.render(); UI.toast(r.ok ? t('migApplied', r.added, r.skipped) : t('saveFailT')); };
  A.migUndo = () => { const ok = ES.Legacy.undo(); UI.sheet = null; UI.render(); UI.toast(ok ? t('migUndone') : t('saveFailT')); };
  A.removeOldKey = () => { try { localStorage.removeItem('key'); } catch (e) { } ES.legacyInfo.hasKey = false; UI.render(); UI.toast(t('oldKeyRemoved')); };
  A.dismissOldKey = () => { D.meta.legacyKeyDismissed = true; D.persist('meta'); UI.render(); };
})();
