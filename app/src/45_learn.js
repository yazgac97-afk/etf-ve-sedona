/* Learn: groups, search, favourites, review list, reading position, text size, explicit "Completed", check questions, 7-day plan. */
(function () {
  const U = ES.U, D = ES.Data, t = ES.t, esc = U.esc, UI = ES.UI, A = ES.Actions;
  const lessonById = id => ES.LESSON_TEXT.find(l => l.id === id);
  const order = () => ES.LESSON_GROUPS.flatMap(g => g.lessons);
  const st = id => D.learn[id] || {};
  const stateLabel = id => { const s = st(id).state; return s === 'done' ? t('lDone') : s === 'started' ? t('lStarted') : s === 'opened62' ? t('lOpened62') : ''; };
  const plain = html => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const learnUI = { q: '', filter: 'all' };
  ES.learnPlain = id => { const l = lessonById(id); const x = ES.pick(l); const m = ES.pick(ES.LESSON_META[id] || {}) || {}; return x.title + '\n' + (m.key ? m.key + '\n' : '') + plain(x.html) + (m.ex ? '\n' + m.ex : ''); };

  ES.Screens.learn = {
    render(r) { return r.lesson ? lessonView(r.lesson) : listView(); }
  };
  function listView() {
    const q = learnUI.q.trim().toLocaleLowerCase(); const f = learnUI.filter; const ids = order();
    const done = ids.filter(id => st(id).state === 'done').length;
    const match = id => { const l = ES.pick(lessonById(id)); if (f === 'fav' && !st(id).fav) return false; if (f === 'review' && !(st(id).wrong)) return false; if (!q) return true; return (l.title + ' ' + plain(l.html)).toLocaleLowerCase().includes(q); };
    const lastId = D.meta.lastLesson && lessonById(D.meta.lastLesson) ? D.meta.lastLesson : null;
    let h = `<div class="stack learn"><section class="panel"><h2 class="h">${esc(t('nav_learn'))}</h2>
      <p class="mut">${esc(t('learnProgress', done, ids.length))}</p>
      ${lastId && st(lastId).state !== 'done' ? `<button class="btn sec" data-a="openLesson" data-id="${lastId}">${UI.icon('play')}<span>${esc(t('continueReading'))}: ${esc(ES.pick(lessonById(lastId)).title)}</span></button>` : ''}
      <label class="search">${UI.icon('search')}<input id="learn-q" type="search" data-bind="learnQ" value="${esc(learnUI.q)}" placeholder="${esc(t('searchLessons'))}" aria-label="${esc(t('searchLessons'))}"></label>
      <div class="seg" role="tablist">${['all', 'fav', 'review'].map(k => `<button role="tab" aria-selected="${f === k}" data-a="learnFilter" data-v="${k}">${esc(t('lf_' + k))}</button>`).join('')}</div></section>`;
    let any = false;
    for (const g of ES.LESSON_GROUPS) {
      const ls = g.lessons.filter(match); if (!ls.length) continue; any = true;
      h += `<section class="panel"><h3 class="gh">${esc(ES.pick(g))}</h3><ul class="llist">${ls.map(id => { const l = ES.pick(lessonById(id)); const n = order().indexOf(id) + 1; const s = st(id); return `<li><button class="lrow ${s.state === 'done' ? 'done' : ''}" data-a="openLesson" data-id="${id}"><span class="n num">${String(n).padStart(2, '0')}</span><span class="tt">${esc(l.title)}${s.fav ? ' <span class="fav" aria-label="' + esc(t('favorite')) + '">★</span>' : ''}</span><span class="badge">${esc(stateLabel(id))}</span></button></li>`; }).join('')}</ul></section>`;
    }
    if (!any) h += `<section class="panel"><p class="mut">${esc(f === 'review' ? t('reviewEmpty') : f === 'fav' ? t('favEmpty') : t('noMatch'))}</p></section>`;
    return h + '</div>';
  }
  ES.Binds.learnQ = v => { learnUI.q = v; UI.render(); };
  A.learnFilter = d => { learnUI.filter = d.v; UI.render(); };
  A.openLesson = d => {
    const L = D.learn[d.id] || (D.learn[d.id] = {});
    if (L.state === 'opened62') { L.legacyOpened = true; L.state = 'started'; } else if (!L.state) L.state = 'started';
    D.meta.lastLesson = d.id; D.persist('learn'); D.persist('meta');
    UI.route = { tab: 'learn', lesson: d.id }; UI.resetScroll = false; UI.scroll['learn:' + d.id] = L.pos || 0; UI.render();
  };

  function lessonView(id) {
    const l = lessonById(id); if (!l) return '';
    const x = ES.pick(l); const meta = ES.LESSON_META[id] || {}; const m = ES.pick(meta) || {}; const s = st(id);
    const n = order().indexOf(id); const prev = order()[n - 1], next = order()[n + 1];
    const size = D.settings.lessonSize || 17;
    let quiz = '';
    if (m.q) {
      const opts = U.seeded(m.o, id); const ans = s.quizAns;
      quiz = `<section class="quiz" aria-labelledby="qz-${id}"><h3 id="qz-${id}">${esc(t('checkQ'))}</h3><p class="qtext">${esc(m.q)}</p>
        <div class="choices">${opts.map(([txt, idx]) => { const chosen = ans === idx; const right = idx === meta.a; const cls = ans == null ? '' : right ? 'right' : chosen ? 'wrong' : ''; return `<button class="choice ${cls}" data-a="quizAns" data-id="${id}" data-v="${idx}" ${ans != null ? 'aria-disabled="true"' : ''}>${ans != null && right ? UI.icon('check') : ''}<span>${esc(txt)}</span></button>`; }).join('')}</div>
        ${ans != null ? `<p class="note ${ans === meta.a ? 'ok' : 'bad'}" role="status"><b>${esc(ans === meta.a ? t('quizRight') : t('quizWrong'))}</b> ${esc(m.why)}</p><button class="link" data-a="quizReset" data-id="${id}">${esc(t('quizAgain'))}</button>` : ''}</section>`;
    }
    const practice = meta.practice && meta.practice !== 'plan' ? `<button class="btn sec" data-a="lessonPractice" data-id="${id}" data-p="${meta.practice}">${UI.icon('play')}<span>${esc(t('tryIt_' + meta.practice.split('-')[0]))}</span></button>` : '';
    const plan = meta.practice === 'plan' ? `<section class="plan"><h3>${esc(t('planTitle'))}</h3><ol>${ES.pick(ES.PLAN7).map((p, i) => `<li><label class="check"><input type="checkbox" data-change="planDay" data-i="${i}" ${D.plan['d' + i] ? 'checked' : ''}><span>${esc(t('dayN', i + 1))} · ${esc(p)}</span></label></li>`).join('')}</ol></section>` : '';
    return `<article class="panel article" style="--lsize:${size}px">
      <div class="art-top"><button class="btn ghost sm" data-a="nav" data-tab="learn">${UI.icon('back')}<span>${esc(t('allLessons'))}</span></button><div class="sp"></div>
        <button class="ib" data-a="lessonSize" data-v="-1" aria-label="${esc(t('textSmaller'))}">A−</button><button class="ib" data-a="lessonSize" data-v="1" aria-label="${esc(t('textBigger'))}">A+</button>
        <button class="ib ${s.fav ? 'on' : ''}" data-a="lessonFav" data-id="${id}" aria-pressed="${!!s.fav}" aria-label="${esc(t('favorite'))}">${UI.icon('star')}</button></div>
      <p class="eyebrow">${esc(ES.pick(ES.LESSON_GROUPS.find(g => g.lessons.includes(id))))} · ${String(n + 1).padStart(2, '0')}${s.legacyOpened ? ' · ' + esc(t('lOpened62')) : ''}</p>
      <h2 class="lt">${esc(x.title)}</h2>
      ${m.key ? `<p class="keyidea"><b>${esc(t('keyIdea'))}</b> ${esc(m.key)}</p>` : ''}
      <div class="ltext">${x.html === 'MAP' ? mapLesson() : x.html}</div>
      ${m.ex ? `<div class="example"><b>${esc(t('example'))}</b><p>${esc(m.ex)}</p></div>` : ''}
      ${practice}${plan}${quiz}
      <div class="art-end">${s.state === 'done' ? `<p class="note ok">${UI.icon('check')}<span>${esc(t('lDone'))}</span></p><button class="link" data-a="lessonUndone" data-id="${id}">${esc(t('markNotDone'))}</button>` : `<button class="btn" data-a="lessonDone" data-id="${id}">${UI.icon('check')}<span>${esc(t('completed'))}</span></button>`}</div>
      <nav class="pager">${prev ? `<button class="btn sec" data-a="openLesson" data-id="${prev}">${UI.icon('back')}<span>${esc(ES.pick(lessonById(prev)).title)}</span></button>` : '<span></span>'}${next ? `<button class="btn sec" data-a="openLesson" data-id="${next}"><span>${esc(ES.pick(lessonById(next)).title)}</span>${UI.icon('next')}</button>` : ''}</nav></article>`;
  }
  function mapLesson() {
    const T = ES.pick(ES.PRACTICE_TEXT);
    return `<div class="maplesson"><div class="mapfig">${ES.EFTV.map(-1, { click: true })}</div><div>${ES.EFTV.hand()}</div></div>
      <p><b>K</b> · ${esc(t('karateShort'))}: ${esc(t('karateLong'))}</p>${T.pts.map((p, i) => `<h3>${i + 1}. ${esc(p[0])}</h3><p>${esc(p[1])}.</p><p class="ptd">${T.ptsD[i]}</p>`).join('')}`;
  }
  A.lessonDone = d => { const L = D.learn[d.id] || (D.learn[d.id] = {}); L.state = 'done'; L.doneAt = Date.now(); if (D.persist('learn')) UI.toast(t('lessonMarked')); UI.render(); };
  A.lessonUndone = d => { const L = D.learn[d.id]; if (L) { L.state = 'started'; D.persist('learn'); } UI.render(); };
  A.lessonFav = d => { const L = D.learn[d.id] || (D.learn[d.id] = {}); L.fav = !L.fav; D.persist('learn'); UI.render(); };
  A.lessonSize = d => { D.setSetting('lessonSize', U.clamp((D.settings.lessonSize || 17) + (+d.v), 15, 24)); UI.render(); };
  A.quizAns = d => {
    const L = D.learn[d.id] || (D.learn[d.id] = {}); if (L.quizAns != null) return;
    L.quizAns = +d.v; const right = +d.v === ES.LESSON_META[d.id].a; if (!right) L.wrong = true; else if (L.wrong && L.retry) L.wrong = false;
    D.persist('learn'); UI.render();
  };
  A.quizReset = d => { const L = D.learn[d.id]; if (L) { L.quizAns = null; L.retry = true; D.persist('learn'); } UI.render(); };
  ES.Changes.planDay = (v, el) => { D.plan['d' + el.dataset.i] = v; D.persist('plan'); };
  /* "Try it" opens the matching exercise; finishing it returns here at the same reading position */
  A.lessonPractice = d => {
    const p = d.p; const back = { lesson: d.id };
    const m = document.getElementById('main'); if (m) { const L = D.learn[d.id] || (D.learn[d.id] = {}); L.pos = m.scrollTop; D.persist('learn'); UI.scroll['learn:' + d.id] = m.scrollTop; }
    if (p === 'log') { UI.route = { tab: 'log' }; UI.render(); return; }
    if (p === 'return') { const aw = ES.awaiting()[0]; if (aw) { ES.startFlow('return', { id: aw.id }); return; } UI.toast(t('noPendingReturn')); return; }
    const flow = p.startsWith('eft') ? 'eft' : p;
    ES.startFlow(flow, { returnTo: back, moment: p === 'eft-after' ? 'after' : undefined });
  };
  /* remember reading position (throttled) */
  let sT = null;
  document.addEventListener('scroll', e => {
    if (!UI.route.lesson || UI.route.session || !e.target || e.target.id !== 'main') return;
    clearTimeout(sT); const id = UI.route.lesson; const y = e.target.scrollTop;
    sT = setTimeout(() => { const L = D.learn[id] || (D.learn[id] = {}); L.pos = y; D.persist('learn'); }, 400);
  }, true);
})();
