/* Log: filters, honest statistics, accessible chart + table, record detail/edit/delete-with-undo, export/import. */
(function () {
  const U = ES.U, D = ES.Data, t = ES.t, esc = U.esc, UI = ES.UI, A = ES.Actions;
  const F = ES.logFilter = { period: '30d', from: '', to: '', kind: 'all', q: '' };
  const kindLabel = k => t('flow_' + k);
  const outLabel = s => { const o = ES.OUTCOMES.find(x => x.id === s); return o ? ES.pick(o) : '—'; };
  const filtered = () => ES.Stats.filter(D.events, F);
  ES.Screens.log = {
    render(r) {
      const evs = filtered(); const s = ES.Stats.summary(evs); const sel = r.sel ? D.get(r.sel) : null;
      const wide = UI.bp() === 'w';
      const periodTxt = F.period === 'custom' ? `${F.from || '…'} – ${F.to || '…'}` : t('p_' + F.period);
      let h = `<div class="stack log ${sel && wide ? 'split' : ''}"><div class="logmain">`;
      h += `<section class="panel filters"><h2 class="h">${esc(t('nav_log'))}</h2>
        <div class="seg" role="tablist" aria-label="${esc(t('period'))}">${['7d', '30d', 'all', 'custom'].map(p => `<button role="tab" aria-selected="${F.period === p}" data-a="logPeriod" data-v="${p}">${esc(t('p_' + p))}</button>`).join('')}</div>
        ${F.period === 'custom' ? `<div class="row dates"><label>${esc(t('from'))}<input type="date" id="lf-from" data-change="logFrom" value="${esc(F.from)}"></label><label>${esc(t('to'))}<input type="date" id="lf-to" data-change="logTo" value="${esc(F.to)}"></label></div>` : ''}
        <div class="row"><label class="sel">${esc(t('method'))}<select id="lf-kind" data-change="logKind">${['all', 'quick', 'prep', 'eft', 'sedona'].map(k => `<option value="${k}" ${F.kind === k ? 'selected' : ''}>${esc(k === 'all' ? t('allMethods') : kindLabel(k))}</option>`).join('')}</select></label>
        <label class="search grow">${UI.icon('search')}<input id="lf-q" type="search" data-change="logQ" value="${esc(F.q)}" placeholder="${esc(t('searchTopic'))}" aria-label="${esc(t('searchTopic'))}"></label></div></section>`;
      h += `<section class="panel stats" aria-label="${esc(t('statsLabel'))}"><p class="scope">${esc(t('scopeNote', periodTxt, F.kind === 'all' ? t('allMethods') : kindLabel(F.kind)))}</p>
        <div class="kpis"><div><b class="num">${s.count}</b><span>${esc(t('sessions'))}</span></div><div><b class="num">${s.pairs}</b><span>${esc(t('validPairs'))}</span></div>
        <div class="wide"><b class="num">${s.pairs ? UI.num(Math.abs(s.avg), 2) : '—'}</b><span>${esc(ES.changeText(s))}</span></div><div><b class="num">${s.outcomes.talked}</b><span>${esc(t('talkedCount'))}</span></div></div>
        <p class="mut sm">${esc(t('outcomeBreak', s.outcomes.talked, s.outcomes.not_talked, s.outcomes.not_suitable, s.outcomes.unspecified + s.outcomes.none))}</p>
        ${s.pairs > 0 && s.pairs < 5 ? `<p class="note">${esc(t('fewData'))}</p>` : ''}
        ${goalLine()}</section>`;
      h += chart(evs);
      h += `<section class="panel list"><h2 class="h sm">${esc(t('records'))} <span class="num mut">(${evs.length})</span></h2>${evs.length ? (wide ? table(evs, sel) : cards(evs)) : `<p class="mut">${esc(D.events.length ? t('noMatchFilter') : t('noRecordsYet'))}</p>`}</section>`;
      h += dataPanel(evs);
      h += `</div>`;
      if (sel) h += `<div class="logdetail">${detail(sel)}</div>`;
      return h + '</div>';
    }
  };
  function goalLine() {
    const st = D.settings; const parts = [];
    if (st.showGoal) parts.push(t('weekGoalLine', ES.Stats.thisWeek(D.events), st.weeklyGoal));
    if (st.showStreak) parts.push(t('streakLine', ES.Stats.streak(D.events)));
    return parts.length ? `<p class="mut sm">${esc(parts.join(' · '))} <button class="link sm" data-a="nav" data-tab="settings">${esc(t('hideInSettings'))}</button></p>` : '';
  }
  /* fixed 0–10 axis; bars are buttons; a table carries the same data for screen readers */
  function chart(evs) {
    const rows = evs.slice(0, 14).reverse(); if (!rows.length) return '';
    const W = 340, H = 140, x0 = 26, bw = (W - x0) / rows.length;
    const y = v => 8 + (H - 8) * (1 - v / 10);
    let bars = '';
    rows.forEach((e, i) => {
      const X = x0 + i * bw + bw * 0.14, w = Math.max(4, bw * 0.34);
      const lbl = `${UI.fmtDay(e.createdAt)} · ${kindLabel(e.kind)} · ${t('before')} ${e.start ?? '—'} · ${t('after')} ${e.practice ?? '—'}`;
      bars += `<g class="bar" tabindex="0" role="button" aria-label="${esc(lbl)}" data-a="chartPick" data-txt="${esc(lbl)}">`
        + (U.isScore(e.start) ? `<rect class="b0" x="${X}" y="${y(e.start)}" width="${w}" height="${Math.max(1.5, H - y(e.start))}"/>` : `<text class="miss" x="${X + w / 2}" y="${H - 2}">–</text>`)
        + (U.isScore(e.practice) ? `<rect class="b1" x="${X + w + 1.5}" y="${y(e.practice)}" width="${w}" height="${Math.max(1.5, H - y(e.practice))}"/>` : `<text class="miss" x="${X + w * 1.5 + 1.5}" y="${H - 2}">–</text>`)
        + `<rect class="hit" x="${x0 + i * bw}" y="0" width="${bw}" height="${H}"/></g>`;
    });
    const grid = [0, 5, 10].map(v => `<line x1="${x0}" x2="${W}" y1="${y(v)}" y2="${y(v)}" class="${v === 5 ? 'gmaj' : 'gmin'}"/><text class="ax" x="2" y="${y(v) + 4}">${v}</text>`).join('');
    return `<section class="panel chartp"><h2 class="h sm">${esc(t('chartTitle'))}</h2>
      <figure><svg class="chart" viewBox="0 0 ${W} ${H + 10}" role="group" aria-label="${esc(t('chartAria'))}">${grid}${bars}</svg>
      <figcaption><span class="lg b0"></span>${esc(t('before'))} <span class="lg b1"></span>${esc(t('after'))} · ${esc(t('chartCap'))}</figcaption></figure>
      <p class="mut sm" id="chart-pick" aria-live="polite">${esc(t('chartTap'))}</p>
      <details><summary>${esc(t('showTable'))}</summary><table class="tbl"><caption class="sr">${esc(t('chartTitle'))}</caption><thead><tr><th>${esc(t('date'))}</th><th>${esc(t('method'))}</th><th class="r">${esc(t('before'))}</th><th class="r">${esc(t('after'))}</th></tr></thead>
      <tbody>${rows.slice().reverse().map(e => `<tr><td>${esc(UI.fmtDay(e.createdAt))}</td><td>${esc(kindLabel(e.kind))}</td><td class="r num">${e.start ?? '—'}</td><td class="r num">${e.practice ?? '—'}</td></tr>`).join('')}</tbody></table></details></section>`;
  }
  A.chartPick = d => { const p = document.getElementById('chart-pick'); if (p) p.textContent = d.txt; };
  const scoreTxt = e => `${e.start ?? '—'} → ${e.practice ?? '—'}${U.isScore(e.outcomeScore) ? ' · ' + t('afterEventShort') + ' ' + e.outcomeScore : ''}`;
  function cards(evs) {
    return `<ul class="rlist">${evs.map(e => `<li><button class="rrow" data-a="logSel" data-id="${esc(e.id)}"><span class="d">${esc(UI.fmtDate(e.createdAt))}</span><span class="k">${esc(kindLabel(e.kind))}${e.awaiting ? ' · <b>' + esc(t('awaiting')) + '</b>' : ''}</span><span class="tp">${esc(e.topic || (e.intent ? ES.intentLabel(e.kind, e.intent) : '—'))}</span><span class="sc num">${esc(scoreTxt(e))}</span><span class="oc">${esc(outLabel(e.outcome && e.outcome.status))}</span></button></li>`).join('')}</ul>`;
  }
  function table(evs, sel) {
    return `<div class="tblwrap"><table class="tbl rows"><thead><tr><th>${esc(t('date'))}</th><th>${esc(t('method'))}</th><th>${esc(t('topic'))}</th><th class="r">${esc(t('before'))}</th><th class="r">${esc(t('after'))}</th><th class="r">${esc(t('afterEventShort'))}</th><th>${esc(t('outcome'))}</th></tr></thead>
      <tbody>${evs.map(e => `<tr class="${sel && sel.id === e.id ? 'sel' : ''}" data-a="logSel" data-id="${esc(e.id)}" tabindex="0" ${sel && sel.id === e.id ? 'aria-selected="true"' : ''}><td class="num">${esc(UI.fmtDate(e.createdAt))}</td><td>${esc(kindLabel(e.kind))}</td><td class="tp">${esc(e.topic || (e.intent ? ES.intentLabel(e.kind, e.intent) : '—'))}</td><td class="r num">${e.start ?? '—'}</td><td class="r num">${e.practice ?? '—'}</td><td class="r num">${e.outcomeScore ?? '—'}</td><td>${esc(e.awaiting ? t('awaiting') : outLabel(e.outcome && e.outcome.status))}</td></tr>`).join('')}</tbody></table></div>`;
  }
  /* ---------- detail + edit ---------- */
  const edit = ES.logEdit = { id: null, v: null };
  function detail(e) {
    const ed = edit.id === e.id ? edit.v : null;
    const rounds = (e.rounds || []).map(r => `<li>${esc(t('rt_' + (r.type || 'eft')))}${r.after ? ' · ' + esc(t('afterEvent')) : ''}${(r.pre != null || r.post != null) ? ` · <span class="num">${r.pre ?? '—'} → ${r.post ?? '—'}</span>` : ''}${r.reminder ? ' · “' + esc(r.reminder) + '”' : ''}${r.want ? ' · ' + esc(ES.pick(ES.WANTS.find(w => w.id === r.want) || { tr: [r.want], en: [r.want] })[0]) : ''}</li>`).join('');
    if (!ed) return `<section class="panel detail" aria-label="${esc(t('recordDetail'))}"><div class="art-top"><button class="btn ghost sm" data-a="logClose">${UI.icon('back')}<span>${esc(t('backToList'))}</span></button></div>
      <h2 class="h">${esc(kindLabel(e.kind))} · ${esc(UI.fmtDate(e.createdAt))}</h2>
      <dl class="kv">${e.topic ? `<dt>${esc(t('topic'))}</dt><dd>${esc(e.topic)}</dd>` : ''}
        ${e.intent ? `<dt>${esc(t('intent'))}</dt><dd>${esc(ES.intentLabel(e.kind, e.intent))}</dd>` : ''}
        ${e.body ? `<dt>${esc(t('bodyArea'))}</dt><dd>${esc(ES.pick(ES.BODY_AREAS.find(b => b.id === e.body))[0])}</dd>` : ''}
        ${e.want ? `<dt>${esc(t('want'))}</dt><dd>${esc(ES.pick(ES.WANTS.find(w => w.id === e.want))[0])}</dd>` : ''}
        <dt>${esc(t('scoreStart'))}</dt><dd class="num">${e.start ?? '—'}</dd><dt>${esc(t('scorePractice'))}</dt><dd class="num">${e.practice ?? '—'}</dd><dt>${esc(t('scoreEvent'))}</dt><dd class="num">${e.outcomeScore ?? '—'}</dd>
        <dt>${esc(t('outcome'))}</dt><dd>${esc(e.awaiting ? t('awaiting') : outLabel(e.outcome && e.outcome.status))}</dd>
        ${e.outcome && e.outcome.expected ? `<dt>${esc(t('expectedQ'))}</dt><dd class="pre">${esc(e.outcome.expected)}</dd>` : ''}${e.outcome && e.outcome.actual ? `<dt>${esc(t('actualQ'))}</dt><dd class="pre">${esc(e.outcome.actual)}</dd>` : ''}
        ${e.note ? `<dt>${esc(t('note'))}</dt><dd class="pre">${esc(e.note)}</dd>` : ''}${e.legacy ? `<dt>${esc(t('source'))}</dt><dd>${esc(t('from62'))}</dd>` : ''}</dl>
      ${rounds ? `<h3>${esc(t('linkedWork'))}</h3><ul class="rounds">${rounds}</ul>` : ''}
      <div class="row">${e.awaiting ? `<button class="btn" data-a="startFlow" data-flow="return" data-id="${esc(e.id)}">${esc(t('howDidItGo'))}</button>` : ''}<button class="btn sec" data-a="logEdit" data-id="${esc(e.id)}">${UI.icon('edit')}<span>${esc(t('edit'))}</span></button><button class="btn ghost danger" data-a="logDelete" data-id="${esc(e.id)}">${UI.icon('trash')}<span>${esc(t('delete'))}</span></button></div></section>`;
    return `<section class="panel detail"><h2 class="h">${esc(t('edit'))}</h2>
      <label class="fld">${esc(t('topic'))}<input id="ed-topic" data-bind="edTopic" value="${esc(ed.topic)}"></label>
      ${UI.scorePicker('edStart', ed.start, { label: t('scoreStart') })}${UI.scorePicker('edPractice', ed.practice, { label: t('scorePractice') })}${UI.scorePicker('edEvent', ed.outcomeScore, { label: t('scoreEvent') })}
      <label class="fld">${esc(t('outcome'))}<select id="ed-out" data-change="edOut"><option value="" ${!ed.status ? 'selected' : ''}>—</option>${ES.OUTCOMES.map(o => `<option value="${o.id}" ${ed.status === o.id ? 'selected' : ''}>${esc(ES.pick(o))}</option>`).join('')}</select></label>
      <label class="fld">${esc(t('expectedQ'))}<textarea id="ed-exp" data-bind="edExp" rows="2">${esc(ed.expected)}</textarea></label>
      <label class="fld">${esc(t('actualQ'))}<textarea id="ed-act" data-bind="edAct" rows="2">${esc(ed.actual)}</textarea></label>
      <label class="fld">${esc(t('note'))}<textarea id="ed-note" data-bind="edNote" rows="3">${esc(ed.note)}</textarea></label><p class="hint">${esc(t('privateNoteHint'))}</p>
      <div class="row"><button class="btn" data-a="logSaveEdit" data-primary>${esc(t('save'))}</button><button class="btn sec" data-a="logCancelEdit">${esc(t('cancel'))}</button></div></section>`;
  }
  A.logSel = d => { edit.id = null; UI.route = { tab: 'log', sel: d.id }; UI.render(); if (UI.bp() !== 'w') { const m = document.getElementById('main'); const el = document.querySelector('.logdetail'); if (m && el) m.scrollTop = el.offsetTop - 8; } };
  A.logClose = () => { edit.id = null; UI.route = { tab: 'log' }; UI.render(); };
  A.logEdit = d => { const e = D.get(d.id); edit.id = d.id; edit.v = { topic: e.topic || '', start: e.start, practice: e.practice, outcomeScore: e.outcomeScore, status: e.outcome && e.outcome.status || '', expected: e.outcome && e.outcome.expected || '', actual: e.outcome && e.outcome.actual || '', note: e.note || '' }; UI.render(); };
  A.logCancelEdit = () => { edit.id = null; UI.render(); };
  ES.Binds.edTopic = v => edit.v.topic = v; ES.Binds.edExp = v => edit.v.expected = v; ES.Binds.edAct = v => edit.v.actual = v; ES.Binds.edNote = v => edit.v.note = v;
  ES.Changes.edOut = v => edit.v.status = v || null;
  ES.ScoreTargets.edStart = v => edit.v.start = v; ES.ScoreTargets.edPractice = v => edit.v.practice = v; ES.ScoreTargets.edEvent = v => edit.v.outcomeScore = v;
  A.logSaveEdit = () => {
    const e = D.get(edit.id); if (!e) return; const v = edit.v;
    e.topic = v.topic; e.start = U.isScore(v.start) ? v.start : null; e.practice = U.isScore(v.practice) ? v.practice : null; e.outcomeScore = U.isScore(v.outcomeScore) ? v.outcomeScore : null;
    e.outcome = Object.assign({}, e.outcome, { status: v.status || null, expected: v.expected, actual: v.actual }); if (v.status) e.awaiting = false; e.note = v.note;
    const ok = D.upsert(e); if (ok) { edit.id = null; UI.toast(t('saved')); } UI.render();
  };
  A.logDelete = d => { if (D.remove(d.id)) { edit.id = null; UI.route = { tab: 'log' }; UI.render(); UI.toast(t('deleted'), { a: 'logUndo', id: d.id, label: t('undo') }); } else UI.render(); };
  A.logUndo = d => { UI.toastData = null; if (D.undoRemove(d.id)) UI.toast(t('restored')); UI.render(); };
  A.logPeriod = d => { F.period = d.v; UI.render(); };
  ES.Changes.logFrom = v => { F.from = v; UI.render(); }; ES.Changes.logTo = v => { F.to = v; UI.render(); };
  ES.Changes.logKind = v => { F.kind = v; UI.render(); }; ES.Changes.logQ = v => { F.q = v; UI.render(); };

  /* ---------- export / import ---------- */
  const X = ES.exportOpts = { notes: false };
  function dataPanel(evs) {
    const pv = UI.importPv;
    return `<section class="panel data"><h2 class="h sm">${esc(t('dataTitle'))}</h2>
      <label class="check"><input type="checkbox" data-change="expNotes" ${X.notes ? 'checked' : ''}><span>${esc(t('includeNotes'))}</span></label><p class="hint">${esc(t('notesFields'))}</p>
      <div class="row wrap"><button class="btn sec" data-a="exportCsv" data-scope="filtered">${UI.icon('download')}<span>${esc(t('csvFiltered', evs.length))}</span></button>
      <button class="btn sec" data-a="exportCsv" data-scope="all">${UI.icon('download')}<span>${esc(t('csvAll', D.events.length))}</span></button>
      <button class="btn sec" data-a="exportJson">${UI.icon('download')}<span>${esc(t('jsonBackup'))}</span></button></div>
      <h3>${esc(t('importTitle'))}</h3><p class="hint">${esc(t('importHint'))}</p>
      <div class="row wrap"><label class="btn sec file">${UI.icon('upload')}<span>${esc(t('chooseFile'))}</span><input type="file" id="imp-file" accept=".json,.csv,application/json,text/csv,text/plain" data-change="impFile"></label>
      <button class="btn ghost" data-a="impPasteOpen">${esc(t('pasteText'))}</button>${D.meta.importSnapshot ? `<button class="btn ghost" data-a="impRollback">${esc(t('undoImport'))}</button>` : ''}</div>
      ${ES.legacyInfo && ES.legacyInfo.found ? `<button class="link" data-a="migPreview">${esc(t('mig62Link'))}</button>` : ''}</section>`;
  }
  ES.Changes.expNotes = v => { X.notes = v; };
  const stamp = () => new Date().toISOString().slice(0, 10);
  A.exportCsv = d => { const evs = d.scope === 'all' ? D.events : filtered(); ES.Platform.saveFile(`eft-ve-sedona-${d.scope === 'all' ? 'tum' : 'filtre'}-${stamp()}.csv`, 'text/csv', ES.CSV.build(evs, X.notes)); };
  A.exportJson = d => { const notes = d.notes === '1' ? true : X.notes; ES.Platform.saveFile(`eft-ve-sedona-yedek-${stamp()}.json`, 'application/json', ES.Backup.build(notes)); };
  ES.Changes.impFile = (v, el) => {
    const f = el.files && el.files[0]; if (!f) return;
    const r = new FileReader(); r.onload = () => { el.value = ''; ES.importText(String(r.result || ''), f.name); }; r.onerror = () => UI.toast(t('readFail')); r.readAsText(f, 'utf-8');
  };
  A.impPasteOpen = () => UI.openSheet('paste');
  ES.Sheets.paste = () => `<h2 id="sheet-t">${esc(t('pasteText'))}</h2><p class="hint">${esc(t('pasteHint'))}</p><textarea id="paste-ta" rows="8" data-bind="pasteTa"></textarea><div class="row"><button class="btn" data-a="impPasteGo" data-primary>${esc(t('preview'))}</button><button class="btn sec" data-a="closeSheet">${esc(t('cancel'))}</button></div>`;
  let pasteBuf = ''; ES.Binds.pasteTa = v => pasteBuf = v;
  A.impPasteGo = () => { UI.sheet = null; ES.importText(pasteBuf, ''); pasteBuf = ''; };
  /* detect JSON backup vs 6.2 CSV; always preview, never write before the user confirms */
  ES.importText = (text, name) => {
    const s = String(text || '').trim(); let pv;
    let j62 = null; if (s.startsWith('{')) { try { const j = JSON.parse(s); if (j && j.app === 'eft-ve-sedona-6.2' && Array.isArray(j.yr)) j62 = j; } catch (e) { } }
    if (j62) { const det = ES.Legacy.detect(j62); pv = { ok: det.found, reason: 'format', type: 'legacy62', det, records: det.records, invalid: det.invalid, fresh: det.records.filter(e => !D.get(e.id)).length }; }
    else if (s.startsWith('{')) { pv = ES.Backup.preview(s); pv.type = 'json'; }
    else { const c = ES.CSV.from62(s); pv = c.ok ? { ok: true, type: 'csv62', records: c.records, invalid: c.invalid, fresh: c.records.filter(e => !D.get(e.id)).length } : { ok: false, reason: c.reason, type: 'csv' }; }
    UI.importPv = pv; UI.openSheet('import');
  };
  ES.Sheets.import = () => {
    const pv = UI.importPv; if (!pv) return '';
    if (!pv.ok) return `<h2 id="sheet-t">${esc(t('importTitle'))}</h2><p class="note bad">${esc(t('imp_' + (pv.reason || 'format')))}</p><p class="hint">${esc(t('importSafe'))}</p><button class="btn" data-a="closeSheet" data-primary>${esc(t('close'))}</button>`;
    if (pv.type === 'csv62' || pv.type === 'legacy62') return `<h2 id="sheet-t">${esc(t('import62T'))}</h2><dl class="kv"><dt>${esc(t('impRows'))}</dt><dd class="num">${pv.records.length}</dd><dt>${esc(t('impNew'))}</dt><dd class="num">${pv.fresh}</dd><dt>${esc(t('impDup'))}</dt><dd class="num">${pv.records.length - pv.fresh}</dd><dt>${esc(t('impInvalid'))}</dt><dd class="num">${pv.invalid}</dd></dl>
      <p class="hint">${esc(t(pv.type === 'legacy62' ? 'import62FileNote' : 'import62Note'))}</p><div class="row"><button class="btn" data-a="impApply" data-primary>${esc(t('importDo'))}</button><button class="btn sec" data-a="closeSheet">${esc(t('cancel'))}</button></div>`;
    return `<h2 id="sheet-t">${esc(t('importJsonT'))}</h2><dl class="kv"><dt>${esc(t('impExported'))}</dt><dd>${esc(pv.exportedAt || '—')}</dd><dt>${esc(t('impRows'))}</dt><dd class="num">${pv.events.length}</dd><dt>${esc(t('impNew'))}</dt><dd class="num">${pv.fresh}</dd><dt>${esc(t('impUpdated'))}</dt><dd class="num">${pv.updated}</dd><dt>${esc(t('impSame'))}</dt><dd class="num">${pv.same}</dd><dt>${esc(t('impInvalid'))}</dt><dd class="num">${pv.invalid}</dd><dt>${esc(t('impNotes'))}</dt><dd>${esc(pv.includesNotes ? t('yes') : t('no'))}</dd></dl>
      <label class="check"><input type="checkbox" id="imp-prog" ${UI.impProg !== false ? 'checked' : ''} data-change="impProg"><span>${esc(t('impProgress'))}</span></label>
      <p class="hint">${esc(t('importMergeNote'))}</p><div class="row"><button class="btn" data-a="impApply" data-primary>${esc(t('importDo'))}</button><button class="btn sec" data-a="closeSheet">${esc(t('cancel'))}</button></div>`;
  };
  ES.Changes.impProg = v => UI.impProg = v;
  A.impApply = () => {
    const pv = UI.importPv; UI.sheet = null; UI.importPv = null;
    let r = pv.type === 'csv62' || pv.type === 'legacy62' ? ES.Backup.applyRecords(pv.records) : ES.Backup.apply(pv, { withProgress: UI.impProg !== false });
    if (r.ok && pv.type === 'legacy62') r = ES.Legacy.apply(pv.det);
    UI.render(); UI.toast(r.ok ? t('imported') : t('saveFailT'), r.ok ? { a: 'impRollback', label: t('undo') } : null);
  };
  A.impRollback = () => { UI.toastData = null; UI.toast(ES.Backup.rollback() ? t('importUndone') : t('saveFailT')); UI.render(); };
})();
