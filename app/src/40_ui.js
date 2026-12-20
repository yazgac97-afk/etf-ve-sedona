/* UI shell: rendering, navigation, sheets, toasts, keyboard and back handling. Screens register in ES.Screens. */
(function () {
  const U = ES.U, D = ES.Data;
  const t = ES.t = (k, ...a) => { const L = D.settings.lang || 'tr'; let v = (ES.T[L] && ES.T[L][k]); if (v == null) v = ES.T.tr[k]; if (v == null) return k; return typeof v === 'function' ? v(...a) : v; };
  ES.L = () => D.settings.lang || 'tr';
  ES.pick = o => o ? (o[ES.L()] != null ? o[ES.L()] : o.tr) : '';
  const esc = U.esc;
  const ICON = {
    today: '<path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-5h-6v5H5a1 1 0 0 1-1-1z"/>',
    practice: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
    learn: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H19v15H5.5A1.5 1.5 0 0 0 4 20.5z"/><path d="M8 8h7M8 11h5"/>',
    log: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
    guide: '<path d="M12 4l1.6 4.4L18 10l-4.4 1.6L12 16l-1.6-4.4L6 10l4.4-1.6z"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>', back: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>',
    pause: '<path d="M9 6v12M15 6v12"/>', play: '<path d="M8 6l10 6-10 6z"/>', help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>',
    star: '<path d="M12 4l2.4 5 5.6.6-4.2 3.8 1.2 5.6L12 16.3 7 19l1.2-5.6L4 9.6 9.6 9z"/>', check: '<path d="M5 12l4 4 10-10"/>',
    search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>', breath: '<circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="8"/>',
    hand: '<path d="M8 13V6a1.5 1.5 0 0 1 3 0v6M11 11V4.5a1.5 1.5 0 0 1 3 0V12M14 11.5V6a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-12 0v-2a1.5 1.5 0 0 1 3 0"/>',
    leaf: '<path d="M5 19c0-8 6-14 14-14 0 8-6 14-14 14zM5 19l7-7"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', trash: '<path d="M5 7h14M9 7V5h6v2M7 7l1 13h8l1-13"/>',
    sound: '<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16 9a4 4 0 0 1 0 6"/>', mute: '<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M17 9l4 6M21 9l-4 6"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>', download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', upload: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>'
  };
  const icon = (n, cls) => `<svg class="ic ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true">${ICON[n] || ''}</svg>`;
  const UI = ES.UI = { route: { tab: 'today' }, sheet: null, toastT: null, guideOpen: false, icon, scroll: {} };

  /* ---------- theme, text scale, reduced motion ---------- */
  UI.androidNight = /EFTveSedonaAndroid/.test(navigator.userAgent || '') ? /ESNight/.test(navigator.userAgent) : null;
  const mqDark = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  const mqRM = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  UI.reducedMotion = () => D.settings.reducedMotion === 'on' || (D.settings.reducedMotion === 'system' && mqRM && mqRM.matches);
  UI.applyTheme = () => {
    /* Android shell reports the system night mode itself (WebView's media query is unreliable on older targets) */
    const sysDark = UI.androidNight != null ? UI.androidNight : !(mqDark && !mqDark.matches);
    const th = D.settings.theme === 'system' ? (sysDark ? 'dark' : 'light') : D.settings.theme;
    document.documentElement.dataset.theme = th;
    document.documentElement.style.fontSize = (16 * (D.settings.textScale || 1)) + 'px';
    document.documentElement.lang = ES.L();
    document.documentElement.classList.toggle('rm', !!UI.reducedMotion());
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = th === 'light' ? '#EEF1F4' : '#101215';
  };
  if (mqDark && mqDark.addEventListener) mqDark.addEventListener('change', () => { if (D.settings.theme === 'system') UI.applyTheme(); });
  if (mqRM && mqRM.addEventListener) mqRM.addEventListener('change', () => { UI.applyTheme(); UI.render(); });

  /* ---------- small components ---------- */
  UI.scorePicker = (name, val, opts) => {
    opts = opts || {};
    const first = !D.meta.sudExplained;
    return `<fieldset class="score" role="radiogroup" aria-label="${esc(opts.label || t('scoreQ'))}">
      <legend class="score-q">${esc(opts.label || t('scoreQ'))}</legend>
      ${first || opts.explain ? `<p class="hint">${esc(t('scoreExplain'))}</p>` : ''}
      <div class="score-row">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `<button type="button" class="sc ${val === n ? 'on' : ''} z${n < 4 ? 0 : n < 8 ? 1 : 2}" role="radio" aria-checked="${val === n}" aria-label="${n}${n === 0 ? ' — ' + esc(t('s0')) : n === 5 ? ' — ' + esc(t('s5')) : n === 10 ? ' — ' + esc(t('s10')) : ''}" data-a="score" data-name="${name}" data-v="${n}">${n}</button>`).join('')}</div>
      <div class="score-lbl"><span>0 · ${esc(t('s0'))}</span><span>5 · ${esc(t('s5'))}</span><span>10 · ${esc(t('s10'))}</span></div>
      ${opts.allowNone !== false ? `<button type="button" class="link ${val === null && opts.noneChosen ? 'on' : ''}" data-a="score" data-name="${name}" data-v="none">${esc(t('noScore'))}</button>` : ''}
    </fieldset>`;
  };
  UI.btn = (label, a, extra) => `<button type="button" class="btn ${extra && extra.cls || ''}" data-a="${a}" ${extra && extra.attrs || ''}>${extra && extra.icon ? icon(extra.icon) : ''}<span>${esc(label)}</span></button>`;
  UI.fmtDate = ms => new Date(ms).toLocaleString(ES.L() === 'tr' ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  UI.fmtDay = ms => new Date(ms).toLocaleDateString(ES.L() === 'tr' ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'short' });
  UI.num = (n, d) => n == null ? '—' : n.toLocaleString(ES.L() === 'tr' ? 'tr-TR' : 'en-GB', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });

  /* ---------- toast + storage error banner ---------- */
  UI.toast = (msg, action) => {
    UI.toastData = { msg, action }; clearTimeout(UI.toastT);
    UI.renderOverlay(); UI.toastT = setTimeout(() => { UI.toastData = null; UI.renderOverlay(); }, action ? 7000 : 3500);
  };
  UI.onPersist = (r) => { if (!r.ok) UI.renderOverlay(); };

  /* ---------- render ---------- */
  const app = () => document.getElementById('app');
  UI.render = () => {
    UI.applyTheme();
    const root = app(); if (!root) return;
    const main = document.getElementById('main');
    if (main) UI.scroll[UI.viewKey || ''] = main.scrollTop;
    const ae = document.activeElement; const focusId = ae && ae.id; const sel = ae && ae.selectionStart != null ? [ae.selectionStart, ae.selectionEnd] : null;
    const inSession = !!(ES.Sess.cur && UI.route.session);
    root.className = 'app ' + (inSession ? 'is-session' : 'is-tabs') + (UI.guideOpen ? ' guide-open' : '');
    let view = '';
    try {
      if (inSession) { const fl = ES.Flows[ES.Sess.cur.flow]; view = fl.render(ES.Sess.cur); UI.viewKey = 'session:' + ES.Sess.cur.flow + ':' + ES.Sess.cur.step; }
      else { const sc = ES.Screens[UI.route.tab] || ES.Screens.today; view = sc.render(UI.route); UI.viewKey = UI.route.tab + ':' + (UI.route.lesson || UI.route.sel || ''); }
    } catch (e) { console.error(e); view = `<div class="panel"><h2>${esc(t('errTitle'))}</h2><p>${esc(String(e && e.message || e))}</p><button class="btn" data-a="nav" data-tab="today">${esc(t('nav_today'))}</button></div>`; }
    root.innerHTML = `${topbar(inSession)}
      <div class="body">${inSession ? sessionRail() : sideNav()}
        <main id="main" tabindex="-1">${UI.persistBanner()}${view}</main>
        <aside id="guide" class="guide" aria-label="${esc(t('guide'))}" ${UI.guideOpen ? '' : 'hidden'}>${UI.guideOpen && ES.Guide ? ES.Guide.render() : ''}</aside>
      </div>
      ${inSession ? '' : bottomNav()}
      <div id="overlay"></div>`;
    UI.renderOverlay();
    const m2 = document.getElementById('main'); if (m2 && UI.scroll[UI.viewKey] != null && !UI.resetScroll) m2.scrollTop = UI.scroll[UI.viewKey]; if (UI.resetScroll && m2) { m2.scrollTop = 0; UI.resetScroll = false; }
    if (focusId) { const el = document.getElementById(focusId); if (el) { el.focus({ preventScroll: true }); if (sel && el.setSelectionRange) try { el.setSelectionRange(sel[0], sel[1]); } catch (e) { } } }
    if (inSession) { const c = ES.Sess.cur; if (c.timer && !c.timer.done) UI.updateTimerDom(ES.Sess.remaining(), c.timer.dur, ES.Sess.active()); }
    if (ES.Guide && UI.guideOpen) ES.Guide.afterRender();
  };
  UI.persistBanner = () => D.dirty.size ? `<div class="banner err" role="alert"><b>${esc(t('saveFailT'))}</b><span>${esc(t('saveFailB'))}</span><div class="row"><button class="btn sm" data-a="retrySave">${esc(t('retry'))}</button><button class="btn sm sec" data-a="exportJson" data-notes="1">${esc(t('downloadBackup'))}</button></div></div>` : '';
  function topbar(inSession) {
    const c = ES.Sess.cur;
    if (inSession) {
      const fl = ES.Flows[c.flow];
      return `<header class="top"><div class="mark" aria-hidden="true">ES</div><div class="ttl"><b>${esc(fl.title(c))}</b><span>${esc(fl.subtitle ? fl.subtitle(c) : '')}</span></div>
        <div class="sp"></div>
        ${D.settings.voice ? `<button class="ib" data-a="toggleVoice" aria-label="${esc(t('voiceOff'))}">${icon('sound')}</button>` : ''}
        <button class="ib lbl" data-a="help" aria-haspopup="dialog" aria-label="${esc(t('help'))}">${icon('help')}<span>${esc(t('help'))}</span></button>
        <button class="ib" data-a="exitSession" aria-label="${esc(t('stop'))}">${icon('close')}</button></header>`;
    }
    return `<header class="top"><div class="mark" aria-hidden="true">ES</div><div class="ttl"><b>EFT ve Sedona</b><span>${esc(t('tagline'))}</span></div><div class="sp"></div>
      ${c ? `<button class="ib lbl resume" data-a="resumeSession" aria-label="${esc(t('continue'))}">${icon('play')}<span>${esc(t('continue'))}</span></button>` : ''}
      <button class="ib lbl" data-a="guide" aria-expanded="${UI.guideOpen}" aria-label="${esc(t('guide'))}">${icon('guide')}<span>${esc(t('guide'))}</span></button>
      <button class="ib" data-a="nav" data-tab="settings" aria-label="${esc(t('nav_settings'))}" ${UI.route.tab === 'settings' ? 'aria-current="page"' : ''}>${icon('settings')}</button></header>`;
  }
  const TABS = ['today', 'practice', 'learn', 'log'];
  function bottomNav() {
    return `<nav class="bnav" aria-label="${esc(t('navLabel'))}">${TABS.map(k => `<button data-a="nav" data-tab="${k}" ${UI.route.tab === k ? 'aria-current="page"' : ''}>${icon(k)}<span>${esc(t('nav_' + k))}</span></button>`).join('')}</nav>`;
  }
  function sideNav() {
    const sub = UI.route.tab === 'practice' ? '' : '';
    return `<nav class="snav" aria-label="${esc(t('navLabel'))}">${TABS.concat(['settings']).map(k => `<button data-a="nav" data-tab="${k}" ${UI.route.tab === k ? 'aria-current="page"' : ''}>${icon(k)}<span>${esc(t('nav_' + k))}</span></button>`).join('')}
      <div class="snav-sub">${['quick', 'prep', 'eft', 'sedona'].map(f => `<button data-a="startFlow" data-flow="${f}">${esc(t('flow_' + f))}</button>`).join('')}</div>${sub}</nav>`;
  }
  /* on wide screens the session shows its steps on the left */
  function sessionRail() {
    const c = ES.Sess.cur; const fl = ES.Flows[c.flow];
    const st = fl.steps ? fl.steps(c) : []; const cur = fl.stepIndex ? fl.stepIndex(c) : 0;
    return `<nav class="rail" aria-label="${esc(t('steps'))}"><ol>${st.map((s, i) => `<li class="${i < cur ? 'done' : i === cur ? 'cur' : ''}" ${i === cur ? 'aria-current="step"' : ''}><span class="n">${i + 1}</span>${esc(s)}</li>`).join('')}</ol></nav>`;
  }
  UI.progress = (c) => {
    const fl = ES.Flows[c.flow]; const st = fl.steps(c); const i = fl.stepIndex(c);
    return `<div class="prog" aria-label="${esc(t('stepOf', i + 1, st.length) + ' · ' + st[i])}"><div class="bars">${st.map((_, j) => `<i class="${j <= i ? 'on' : ''}"></i>`).join('')}</div><span>${esc(t('stepOf', i + 1, st.length))} · ${esc(st[i] || '')}</span></div>`;
  };

  /* ---------- overlay: sheets + toast ---------- */
  UI.renderOverlay = () => {
    const o = document.getElementById('overlay'); if (!o) return;
    let h = '';
    if (UI.sheet) {
      const body = ES.Sheets[UI.sheet.type] ? ES.Sheets[UI.sheet.type](UI.sheet) : '';
      h += `<div class="scrim" data-a="closeSheet"></div><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-t" tabindex="-1">${body}</div>`;
    }
    if (UI.toastData) h += `<div class="toast" role="status"><span>${esc(UI.toastData.msg)}</span>${UI.toastData.action ? `<button class="link" data-a="${UI.toastData.action.a}" data-id="${esc(UI.toastData.action.id || '')}">${esc(UI.toastData.action.label)}</button>` : ''}</div>`;
    o.innerHTML = h;
    if (UI.sheet && UI.sheetFocus) { const s = o.querySelector('.sheet'); if (s) s.focus(); UI.sheetFocus = false; }
  };
  ES.Sheets = {};
  UI.openSheet = (type, data) => { UI.sheet = Object.assign({ type }, data || {}); UI.sheetFocus = true; const sc = ES.Sess.cur; if (sc && UI.route.session && sc.timer && !sc.timer.done && !sc.paused) { ES.Sess.pause('panel'); UI.render(); } UI.renderOverlay(); };
  UI.closeSheet = () => { UI.sheet = null; UI.renderOverlay(); UI.render(); };

  /* ---------- timer DOM updates (no full re-render) ---------- */
  UI.updateTimerDom = (rem, dur, active) => {
    document.querySelectorAll('[data-tm=rem]').forEach(el => { el.textContent = Math.ceil(rem / 1000); });
    document.querySelectorAll('[data-tm=ring]').forEach(el => { const c = +el.getAttribute('data-c'); el.setAttribute('stroke-dashoffset', String(c * (rem / dur))); });
    document.querySelectorAll('[data-tm=bar]').forEach(el => { el.style.width = (100 * (1 - rem / dur)) + '%'; });
    const fl = ES.Sess.cur && ES.Flows[ES.Sess.cur.flow]; if (fl && fl.domTick) fl.domTick(ES.Sess.cur, active, rem);
  };

  /* ---------- actions ---------- */
  const A = ES.Actions = {
    nav(d) { UI.route = { tab: d.tab }; UI.resetScroll = true; if (ES.Sess.cur) UI.route.session = false; UI.render(); const m = document.getElementById('main'); if (m) m.focus({ preventScroll: true }); },
    startFlow(d) { ES.startFlow(d.flow, d); },
    resumeSession() { if (!ES.Sess.cur) return; UI.route.session = true; UI.resetScroll = true; UI.render(); },
    exitSession() { if (ES.Sess.cur && !ES.Sess.cur.paused) ES.Sess.pause('user'); UI.openSheet('exit'); },
    help() { UI.openSheet('help'); },
    closeSheet() { UI.closeSheet(); },
    guide() { if (ES.Guide) ES.Guide.toggle(); },
    togglePause() { ES.Sess.togglePause(); },
    continueSession() { UI.sheet = null; ES.Sess.resume(); UI.render(); },
    later() { UI.sheet = null; if (ES.Sess.cur) { ES.Sess.pause('user'); ES.Sess.save(); } UI.route = { tab: 'today' }; UI.render(); UI.toast(t('savedForLater')); },
    retrySave() { if (D.retry()) UI.toast(t('saved')); UI.render(); },
    toggleVoice() { D.setSetting('voice', !D.settings.voice); ES.Sess.stopVoice(); UI.render(); },
    score(d, el) {
      const v = d.v === 'none' ? null : +d.v;
      if (!D.meta.sudExplained) { D.meta.sudExplained = true; D.persist('meta'); }
      const h = ES.ScoreTargets[d.name]; if (h) h(v, d.v === 'none'); UI.render();
    },
    closeToast() { UI.toastData = null; UI.renderOverlay(); }
  };
  ES.ScoreTargets = {};
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
    const a = el.getAttribute('data-a'); const fn = A[a]; if (!fn) return;
    e.preventDefault();
    if (el.dataset.seq != null && ES.Sess.cur && +el.dataset.seq !== ES.Sess.cur.seq) return; /* stale button */
    fn(Object.assign({}, el.dataset), el, e);
  });
  /* two-way binding for free text: updates state without re-rendering, so typing is never interrupted */
  document.addEventListener('input', e => {
    const el = e.target; const b = el.getAttribute && el.getAttribute('data-bind'); if (!b) return;
    const fn = ES.Binds[b]; if (fn) fn(el.type === 'checkbox' ? el.checked : el.value, el);
  });
  document.addEventListener('change', e => {
    const el = e.target; const b = el.getAttribute && el.getAttribute('data-change'); if (!b) return;
    const fn = ES.Changes[b]; if (fn) fn(el.type === 'checkbox' ? el.checked : el.value, el);
  });
  ES.Binds = {}; ES.Changes = {};

  /* ---------- keyboard: Enter primary, Space pause, arrows steps, Esc panel→pause ---------- */
  const typing = el => el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
  document.addEventListener('keydown', e => {
    if (e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
    const ae = document.activeElement;
    if (e.key === 'Escape') {
      if (UI.sheet) { e.preventDefault(); UI.closeSheet(); return; }
      if (UI.guideOpen) { e.preventDefault(); ES.Guide.toggle(false); return; }
      if (ES.Sess.cur && UI.route.session) { e.preventDefault(); A.exitSession(); return; }
      return;
    }
    if (typing(ae) || UI.sheet) return;
    const inS = ES.Sess.cur && UI.route.session;
    if (e.key === 'Enter') {
      if (ae && (ae.tagName === 'BUTTON' || ae.tagName === 'A' || ae.tagName === 'SUMMARY')) return; /* native behaviour */
      const p = document.querySelector('#main [data-primary]:not([disabled])'); if (p) { e.preventDefault(); p.click(); }
      return;
    }
    if (e.key === ' ' && inS) {
      if (ae && (ae.tagName === 'BUTTON' || ae.tagName === 'A' || ae.tagName === 'SUMMARY')) return;
      const c = ES.Sess.cur; if (c.timer && !c.timer.done) { e.preventDefault(); ES.Sess.togglePause(); }
      return;
    }
    if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && inS) {
      if (ae && ae.getAttribute && ae.getAttribute('role') === 'radio') return; /* score row arrows */
      const sel = e.key === 'ArrowRight' ? '#main [data-key=next]:not([disabled])' : '#main [data-key=prev]:not([disabled])';
      const b = document.querySelector(sel); if (b) { e.preventDefault(); b.click(); }
    }
  });

  /* ---------- Android back / browser back: keyboard → panel → step → pause sheet → tab → exit ---------- */
  window.__esBack = () => {
    const ae = document.activeElement;
    if (typing(ae)) { ae.blur(); return 'handled'; }
    if (UI.sheet) { UI.closeSheet(); return 'handled'; }
    if (UI.guideOpen) { ES.Guide.toggle(false); return 'handled'; }
    if (ES.Sess.cur && UI.route.session) {
      const b = document.querySelector('#main [data-key=prev]:not([disabled])');
      if (b && !(ES.Sess.cur.timer && !ES.Sess.cur.timer.done && !ES.Sess.cur.paused)) { b.click(); return 'handled'; }
      A.exitSession(); return 'handled';
    }
    if (UI.route.lesson) { UI.route = { tab: 'learn' }; UI.render(); return 'handled'; }
    if (UI.route.sel) { UI.route = { tab: 'log' }; UI.render(); return 'handled'; }
    if (UI.route.tab !== 'today') { A.nav({ tab: 'today' }); return 'handled'; }
    if (ES.Platform && ES.Platform.exit) ES.Platform.exit();
    return 'exit';
  };

  /* re-render on layout breakpoint changes (fold/unfold, rotate, split) without touching the session */
  let lastBp = null;
  const bp = () => innerWidth < 700 ? 'n' : innerWidth < 1100 ? 'm' : 'w';
  window.addEventListener('resize', () => { const b = bp(); if (b !== lastBp) { lastBp = b; UI.render(); } });
  lastBp = bp();
  UI.bp = bp;
})();
