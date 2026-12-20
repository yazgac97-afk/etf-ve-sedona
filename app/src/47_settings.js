/* Settings: appearance, practice, AI connection (session-only key), data, about. */
(function () {
  const U = ES.U, D = ES.Data, t = ES.t, esc = U.esc, UI = ES.UI, A = ES.Actions;
  const seg = (name, cur, opts) => `<div class="seg" role="radiogroup">${opts.map(([v, l]) => `<button role="radio" aria-checked="${cur === v}" data-a="setOpt" data-k="${name}" data-v="${v}">${esc(l)}</button>`).join('')}</div>`;
  ES.Screens.settings = {
    render() {
      const s = D.settings; const ai = s.ai; const st = ES.AI.status;
      const voices = ('speechSynthesis' in window) ? speechSynthesis.getVoices().filter(v => /^(tr|en)/i.test(v.lang)).length : 0;
      return `<div class="stack settings">
      <section class="panel"><h2 class="h">${esc(t('appearance'))}</h2>
        <p class="lbl">${esc(t('language'))}</p>${seg('lang', ES.L(), [['tr', 'Türkçe'], ['en', 'English']])}
        <p class="lbl">${esc(t('theme'))}</p>${seg('theme', s.theme, [['system', t('th_system')], ['dark', t('th_dark')], ['light', t('th_light')]])}
        <p class="lbl">${esc(t('textSize'))}</p>${seg('textScale', String(s.textScale), [['1', t('ts_1')], ['1.15', t('ts_2')], ['1.3', t('ts_3')]])}
        <p class="lbl">${esc(t('reduceMotion'))}</p>${seg('reducedMotion', s.reducedMotion, [['system', t('th_system')], ['on', t('on')], ['off', t('off')]])}</section>
      <section class="panel"><h2 class="h">${esc(t('practiceSet'))}</h2>
        <label class="fld">${esc(t('tapSec'))}: <b class="num" id="tapsec-v">${s.tapSec}</b><input type="range" min="3" max="12" step="1" value="${s.tapSec}" data-bind="tapSec" aria-label="${esc(t('tapSec'))}"></label>
        <p class="lbl">${esc(t('roundMode'))}</p>${seg('tapMode', s.tapMode, [['timed', t('modeTimedShort')], ['quick', t('modeQuick')], ['manual', t('modeManual')]])}
        <label class="check"><input type="checkbox" data-change="setBool" data-k="textView" ${s.textView ? 'checked' : ''}><span>${esc(t('textViewSet'))}</span></label>
        <label class="check"><input type="checkbox" data-change="setBool" data-k="voice" ${s.voice ? 'checked' : ''} ${voices ? '' : 'disabled'}><span>${esc(t('voiceSet'))}</span></label><p class="hint">${esc(voices ? t('voiceHint') : t('voiceNone'))}</p>
        <label class="fld">${esc(t('weeklyGoal'))}: <b class="num" id="goal-v">${s.weeklyGoal}</b><input type="range" min="1" max="14" value="${s.weeklyGoal}" data-bind="weeklyGoal" aria-label="${esc(t('weeklyGoal'))}"></label>
        <label class="check"><input type="checkbox" data-change="setBool" data-k="showGoal" ${s.showGoal ? 'checked' : ''}><span>${esc(t('showGoal'))}</span></label>
        <label class="check"><input type="checkbox" data-change="setBool" data-k="showStreak" ${s.showStreak ? 'checked' : ''}><span>${esc(t('showStreak'))}</span></label></section>
      <section class="panel"><h2 class="h">${esc(t('aiTitle'))}</h2><p class="hint">${esc(t('aiIntro'))}</p>
        <label class="fld">${esc(t('provider'))}<select disabled><option>Anthropic (Claude)</option></select></label>
        <label class="fld">${esc(t('model'))}<input id="ai-model" data-change="aiModel" value="${esc(ai.model)}" spellcheck="false"></label>
        <label class="fld">${esc(t('apiVersion'))}<input id="ai-ver" data-change="aiVer" value="${esc(ai.version)}" spellcheck="false"></label>
        <p class="hint">${esc(t('modelHint'))}</p>
        <label class="fld">${esc(t('apiKey'))}<input id="ai-key" type="password" autocomplete="off" spellcheck="false" data-change="aiKey" placeholder="${esc(ES.AI.hasKey() ? t('keyInMemory') : 'sk-ant-…')}"></label>
        <p class="hint">${esc(t('keyHint'))}</p>
        <div class="row wrap"><button class="btn sec" data-a="aiTest" ${ES.AI.hasKey() ? '' : 'disabled'}>${esc(t('testConn'))}</button>${ES.AI.hasKey() ? `<button class="btn ghost" data-a="aiForget">${esc(t('forgetKey'))}</button>` : ''}</div>
        <p class="status ${st.kind}" role="status">${esc(st.text || t('aiNotConnected'))}</p>
        ${ES.legacyInfo && ES.legacyInfo.hasKey ? `<div class="note warn"><b>${esc(t('oldKeyT'))}</b> ${esc(t('oldKeyB'))} <button class="link" data-a="removeOldKey">${esc(t('removeOldKey'))}</button></div>` : ''}</section>
      <section class="panel"><h2 class="h">${esc(t('dataTitle'))}</h2><p class="hint">${esc(t('dataPrivacy'))}</p>
        <div class="row wrap"><button class="btn sec" data-a="exportJson">${UI.icon('download')}<span>${esc(t('jsonBackup'))}</span></button><button class="btn sec" data-a="nav" data-tab="log">${esc(t('importExportMore'))}</button>
        ${ES.legacyInfo && ES.legacyInfo.found ? `<button class="btn ghost" data-a="migPreview">${esc(t('mig62Link'))}</button>` : ''}</div>
        ${D.trash.length ? `<p class="hint">${esc(t('trashInfo', D.trash.length))}</p>` : ''}
        ${D.events.length ? `<div class="row wrap"><button class="btn ghost danger" data-a="deleteAllAsk">${UI.icon('trash')}<span>${esc(t('deleteAll'))}</span></button></div>` : ''}</section>
      <section class="panel"><h2 class="h">${esc(t('about'))}</h2><p>EFT ve Sedona <span class="num">${ES.VERSION}</span> · ${esc(ES.Platform.name())}</p><p class="hint">${esc(t('aboutText'))}</p>
        <button class="link" data-a="openCrisis">${esc(ES.pick(ES.CRISIS).title)}</button></section></div>`;
    }
  };
  /* "Tümünü sil" (6.2) kept: two-step confirmation, an automatic snapshot and an Undo, so nothing is lost by one tap */
  ES.Sheets.deleteAll = () => `<h2 id="sheet-t">${esc(t('deleteAllT'))}</h2><p>${esc(t('deleteAllB', D.events.length))}</p>
    <div class="col"><button class="btn sec" data-a="exportJson" data-notes="1">${UI.icon('download')}<span>${esc(t('downloadBackup'))}</span></button>
    <button class="btn danger" data-a="deleteAllDo">${esc(t('deleteAllDo'))}</button><button class="btn ghost" data-a="closeSheet" data-primary>${esc(t('cancel'))}</button></div>`;
  ES.Actions.deleteAllAsk = () => UI.openSheet('deleteAll');
  ES.Actions.deleteAllDo = () => {
    D.meta.importSnapshot = { at: Date.now(), events: JSON.parse(JSON.stringify(D.events)), learn: JSON.parse(JSON.stringify(D.learn)), plan: JSON.parse(JSON.stringify(D.plan)) };
    if (!D.persist('meta')) { D.meta.importSnapshot = null; UI.sheet = null; UI.render(); UI.toast(t('saveFailT')); return; }
    D.events = []; const ok = D.persist('events'); UI.sheet = null; UI.render();
    UI.toast(ok ? t('deletedAll') : t('saveFailT'), ok ? { a: 'impRollback', label: t('undo') } : null);
  };
  A.setOpt = d => {
    let v = d.v; if (d.k === 'textScale') v = +v;
    if (d.k === 'lang') { D.setSetting('lang', v); }
    else D.setSetting(d.k, v);
    UI.render();
  };
  ES.Changes.setBool = (v, el) => { D.setSetting(el.dataset.k, v); if (el.dataset.k === 'voice' && !v) ES.Sess.stopVoice(); UI.render(); };
  ES.Binds.tapSec = v => { D.setSetting('tapSec', +v); const b = document.getElementById('tapsec-v'); if (b) b.textContent = v; };
  ES.Binds.weeklyGoal = v => { D.setSetting('weeklyGoal', +v); const b = document.getElementById('goal-v'); if (b) b.textContent = v; };
  ES.Changes.aiModel = v => { D.settings.ai.model = String(v).trim() || 'claude-haiku-5-5'; D.persist('settings'); };
  ES.Changes.aiVer = v => { D.settings.ai.version = String(v).trim() || '2026-10-21'; D.persist('settings'); };
  ES.Changes.aiKey = (v, el) => { ES.AI.setKey(v); el.value = ''; ES.AI.status = { kind: 'info', text: v ? t('keySet') : '' }; UI.render(); };
  A.aiForget = () => { ES.AI.setKey(''); ES.AI.status = { kind: 'info', text: t('keyForgotten') }; UI.render(); };
  A.aiTest = async () => { ES.AI.status = { kind: 'busy', text: t('testing') }; UI.render(); const r = await ES.AI.test(); ES.AI.status = r.ok ? { kind: 'ok', text: t('connOk', D.settings.ai.model) } : { kind: 'bad', text: ES.AI.errText(r) }; UI.render(); };
})();
