/* [09] Layout checks across widths, themes, languages and text size. Captures screenshots to tests/shots and
   measures horizontal overflow, clipped text and undersized touch targets on every screen. */
const { open, sleep } = require('./harness');
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, 'shots'); fs.mkdirSync(OUT, { recursive: true });
const SAMPLE = () => {
  /* sample data only — clearly fictional */
  const day = 864e5, now = Date.now();
  const mk = (kind, a, b, d, o, extra) => Object.assign(ES.newEvent(kind, { start: a, practice: b, createdAt: now - d * day, topic: ['İlk cümle', 'Sessizlik', 'Reddedilme', 'Kalabalık ortam'][d % 4], outcome: { status: o || 'unspecified', expected: '', actual: '', at: null } }), extra || {});
  [[7, 4, 0, 'talked'], [6, 3, 1, 'not_suitable'], [8, 5, 2, 'talked'], [5, 5, 3], [6, 2, 5, 'not_talked'], [7, 6, 8], [4, 1, 12, 'talked']].forEach((r, i) => ES.Data.upsert(mk(['prep', 'eft', 'sedona'][i % 3], r[0], r[1], r[2], r[3])));
  ES.Data.persist('events');
};
const SCREENS = {
  today: async p => p.evaluate(() => ES.Actions.nav({ tab: 'today' })),
  practice: async p => p.evaluate(() => ES.Actions.nav({ tab: 'practice' })),
  breath: async p => p.evaluate(() => { ES.Actions.nav({ tab: 'today' }); ES.Actions.startFlow({ flow: 'quick', force: true }); window.__tOff = (window.__tOff || 0) + 17000; ES.Sess.tick(); }),
  quickAfter: async p => p.evaluate(() => { ES.Actions.skipBreath({ seq: String(ES.Sess.cur.seq) }); }),
  prepScore: async p => p.evaluate(() => { ES.Sess.end(true); ES.Actions.startFlow({ flow: 'prep', force: true }); }),
  eftTopic: async p => p.evaluate(() => { ES.Sess.end(true); ES.Actions.startFlow({ flow: 'eft', force: true }); ES.Actions.eftScen({ v: 'first' }); }),
  eftSetup: async p => p.evaluate(() => { ES.Actions.eftGo({ to: 'setup', seq: String(ES.Sess.cur.seq) }); }),
  eftTap: async p => p.evaluate(() => { ES.Actions.eftStartRound({ seq: String(ES.Sess.cur.seq) }); ES.Actions.eftNextPt({ seq: String(ES.Sess.cur.seq) }); ES.Actions.eftNextPt({ seq: String(ES.Sess.cur.seq) }); ES.Actions.togglePause(); }),
  eftResult: async p => p.evaluate(() => { ES.Actions.togglePause(); for (let i = 0; i < 6; i++) ES.Actions.eftNextPt({ seq: String(ES.Sess.cur.seq) }); }),
  sedonaWay: async p => p.evaluate(() => { ES.Sess.end(true); ES.Actions.startFlow({ flow: 'sedona', force: true }); ES.Actions.sedGo({ to: 'way', seq: String(ES.Sess.cur.seq) }); }),
  sedonaQ: async p => p.evaluate(() => { ES.Actions.sedWay({ v: 'letgo', seq: String(ES.Sess.cur.seq) }); ES.Actions.sedWant({ v: 'approval', seq: String(ES.Sess.cur.seq) }); ES.Actions.sedNextQ({ seq: String(ES.Sess.cur.seq) }); }),
  learn: async p => p.evaluate(() => { ES.Sess.end(true); ES.Actions.nav({ tab: 'learn' }); }),
  lesson: async p => p.evaluate(() => { ES.Actions.openLesson({ id: 'predict' }); }),
  log: async p => p.evaluate(() => { ES.Actions.nav({ tab: 'log' }); }),
  logDetail: async p => p.evaluate(() => { ES.Actions.logSel({ id: ES.Data.events[0].id }); }),
  settings: async p => p.evaluate(() => { ES.Actions.nav({ tab: 'settings' }); }),
  guide: async p => p.evaluate(() => { ES.Actions.nav({ tab: 'today' }); if (!ES.UI.guideOpen) ES.Actions.guide(); })
};
async function measure(page) {
  return page.evaluate(() => {
    const W = document.documentElement.clientWidth; const r = { overflowX: document.documentElement.scrollWidth - W, wide: [], small: [], clipped: [] };
    document.querySelectorAll('body *').forEach(el => {
      const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') return;
      const b = el.getBoundingClientRect(); if (!b.width || !b.height) return;
      if (b.right > W + 1 && !el.closest('.hscroll,.tablewrap,svg')) r.wide.push((el.className || el.tagName) + ':' + Math.round(b.right));
      if (el.matches('button,a[href],input:not([type=hidden]),select,[role=radio],[role=tab]') && !el.closest('.sr-only') && !(el.matches('.link') && el.parentElement.matches('p')) && el.offsetParent) {
        const tgt = el.matches('input[type=radio],input[type=checkbox]') ? (el.closest('label') || el).getBoundingClientRect() : b;
        if (tgt.height < 43.5 || tgt.width < 43.5) r.small.push((el.getAttribute('data-a') || el.className || el.tagName) + ' ' + Math.round(tgt.width) + 'x' + Math.round(tgt.height));
      }
      if ((el.matches('button,.btn') && el.scrollWidth > el.clientWidth + 2 && cs.overflow !== 'visible')) r.clipped.push(el.textContent.trim().slice(0, 40));
    });
    r.wide = r.wide.slice(0, 6); r.small = Array.from(new Set(r.small)).slice(0, 10); r.clipped = r.clipped.slice(0, 6); return r;
  });
}
(async () => {
  const configs = [
    { w: 320, h: 640, theme: 'dark', lang: 'tr' }, { w: 360, h: 780, theme: 'light', lang: 'tr' }, { w: 412, h: 900, theme: 'dark', lang: 'tr' },
    { w: 412, h: 900, theme: 'light', lang: 'en' }, { w: 412, h: 900, theme: 'dark', lang: 'tr', scale: 1.3 }, { w: 600, h: 900, theme: 'dark', lang: 'tr' },
    { w: 768, h: 1024, theme: 'light', lang: 'tr' }, { w: 1440, h: 900, theme: 'dark', lang: 'tr' }, { w: 1440, h: 900, theme: 'light', lang: 'en' }
  ];
  const only = process.argv[2]; const report = [];
  for (const c of configs) {
    const tag = `${c.w}x${c.h}-${c.theme}-${c.lang}${c.scale ? '-x' + c.scale : ''}`; if (only && !tag.includes(only)) continue;
    const { browser, page, log } = await open({ viewport: { width: c.w, height: c.h }, before: () => { const real = Date.now.bind(Date); window.__tOff = 0; Date.now = () => real() + window.__tOff; } });
    await page.evaluate((c, s) => { eval('(' + s + ')')(); ES.Data.setSetting('theme', c.theme); ES.Data.setSetting('lang', c.lang); if (c.scale) ES.Data.setSetting('textScale', c.scale); ES.UI.render(); }, c, SAMPLE.toString());
    for (const [name, fn] of Object.entries(SCREENS)) {
      await fn(page); await sleep(120);
      const m = await measure(page); const f = `${tag}-${name}.png`;
      await page.screenshot({ path: path.join(OUT, f) });
      report.push({ tag, name, ...m });
      if (m.overflowX > 0 || m.wide.length || m.small.length || m.clipped.length) console.log('ISSUE', tag, name, JSON.stringify(m));
    }
    if (log.errors.length || log.console.length) console.log('ERR', tag, log.errors, log.console);
    await browser.close();
  }
  fs.writeFileSync(path.join(__dirname, 'visual-report.json'), JSON.stringify(report, null, 1));
  console.log('screens', report.length, 'with issues', report.filter(r => r.overflowX > 0 || r.wide.length || r.small.length || r.clipped.length).length);
})();
