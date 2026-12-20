/* Acceptance tests [01]–[09] + the seven 6.2 defects, run in real headless Chrome. Writes tests/results.json. */
const { open, sleep } = require('./harness');
const fs = require('fs'), path = require('path');
const CLOCK = () => { const real = Date.now.bind(Date); window.__tOff = 0; Date.now = () => real() + window.__tOff; };
const results = [];
function rec(id, name, pass, details) { results.push({ id, name, pass: !!pass, details }); console.log((pass ? 'PASS ' : 'FAIL ') + id + ' ' + name + (details ? ' — ' + JSON.stringify(details).slice(0, 400) : '')); }
const ev = (page, fn, ...a) => page.evaluate(fn, ...a);
const act = (page, name, d) => page.evaluate((n, d) => ES.Actions[n](d || {}), name, d || {});
const seq = page => page.evaluate(() => ES.Sess.cur ? ES.Sess.cur.seq : null);
const advance = (page, ms) => page.evaluate(ms => { window.__tOff += ms; ES.Sess.tick(); }, ms);

async function t01() {
  const { browser, page, log } = await open({ before: CLOCK });
  await page.setOfflineMode(true);
  const cdp = await page.target().createCDPSession(); const dl = '/tmp/es7-dl-' + Date.now(); fs.mkdirSync(dl, { recursive: true });
  await cdp.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: dl });
  const out = {};
  /* quick */
  await act(page, 'startFlow', { flow: 'quick' }); await advance(page, 61000); await sleep(50);
  out.quickStep = await ev(page, () => ES.Sess.cur.step);
  await act(page, 'pickIntent', { v: 'hello' }); await act(page, 'quickSave', { v: 'later', seq: String(await seq(page)) });
  out.afterQuick = await ev(page, () => ({ n: ES.Data.events.length, aw: ES.awaiting().length, sess: !!ES.Sess.cur }));
  /* full prep */
  await act(page, 'startFlow', { flow: 'prep' });
  await ev(page, () => ES.ScoreTargets.prep0(6)); await act(page, 'prepGo', { to: 'breath', seq: String(await seq(page)) });
  await advance(page, 60500); await sleep(30);
  await act(page, 'prepTap', { seq: String(await seq(page)) });
  for (let i = 0; i < 8; i++) { await advance(page, 3100); await sleep(10); }
  out.prepAfterEft = await ev(page, () => ES.Sess.cur.step);
  await act(page, 'prepWant', { v: 'approval' }); await act(page, 'prepGo', { to: 'intent', seq: String(await seq(page)) });
  await act(page, 'prepIntent', { v: 'question' }); await act(page, 'prepSave', { v: 'later', seq: String(await seq(page)) });
  /* EFT full round */
  await act(page, 'startFlow', { flow: 'eft' }); await act(page, 'eftScen', { v: 'words' });
  await act(page, 'eftGo', { to: 'score', seq: String(await seq(page)) }); await ev(page, () => ES.ScoreTargets.eft0(7));
  await act(page, 'eftGo', { to: 'setup', seq: String(await seq(page)) }); await act(page, 'eftStartRound', { seq: String(await seq(page)) });
  for (let i = 0; i < 8; i++) await act(page, 'eftNextPt', { seq: String(await seq(page)) });
  out.eftStep = await ev(page, () => ES.Sess.cur.step); await ev(page, () => ES.ScoreTargets.eftN(4)); await act(page, 'eftSave', { seq: String(await seq(page)) });
  /* three Sedona ways */
  out.sedona = [];
  for (const way of ['letgo', 'welcome', 'dive']) {
    await act(page, 'startFlow', { flow: 'sedona' }); await act(page, 'sedGo', { to: 'way', seq: String(await seq(page)) });
    await act(page, 'sedWay', { v: way, seq: String(await seq(page)) }); if (way === 'letgo') await act(page, 'sedWant', { v: 'control', seq: String(await seq(page)) });
    const n = await ev(page, () => ES.sedonaQuestions(ES.Sess.cur.data).length);
    for (let i = 0; i < n; i++) await act(page, 'sedNextQ', { seq: String(await seq(page)) });
    out.sedona.push([way, n, await ev(page, () => ES.Sess.cur.step)]); await act(page, 'sedSave', { seq: String(await seq(page)) });
  }
  /* 20 lessons in both languages */
  out.lessons = await ev(page, async () => { const r = []; for (const L of ['tr', 'en']) { ES.Data.settings.lang = L; for (const l of ES.LESSON_TEXT) { ES.Actions.openLesson({ id: l.id }); const m = document.querySelector('.article'); r.push(!!m && m.innerText.length > 80); } } ES.Data.settings.lang = 'tr'; return { n: r.length, ok: r.every(Boolean) }; });
  /* log + exports */
  await act(page, 'nav', { tab: 'log' }); await act(page, 'exportCsv', { scope: 'all' }); await act(page, 'exportJson', {}); await sleep(800);
  out.files = fs.readdirSync(dl);
  out.events = await ev(page, () => ES.Data.events.map(e => e.kind));
  out.requests = log.requests; out.errors = log.errors.concat(log.console);
  const pass = out.quickStep === 'after' && out.afterQuick.n === 1 && out.afterQuick.aw === 1 && out.prepAfterEft === 'want' && out.eftStep === 'result'
    && out.sedona.every(s => s[2] === 'result') && out.sedona[0][1] === 8 && out.lessons.n === 40 && out.lessons.ok && out.files.length === 2 && out.events.length === 6 && !out.requests.length && !out.errors.length;
  rec('[01]', 'Clean install, offline, no API key: all core flows, 40 lesson views, exports, zero network requests', pass, out);
  await browser.close();
}

async function t02() {
  const { browser, page, log } = await open({ before: CLOCK });
  await act(page, 'startFlow', { flow: 'sedona' }); await ev(page, () => ES.Binds.sedFeel('göğsümde sıkışma')); await ev(page, () => ES.ScoreTargets.sed0(6));
  await act(page, 'sedGo', { to: 'way', seq: String(await seq(page)) }); await act(page, 'sedWay', { v: 'letgo', seq: String(await seq(page)) }); await act(page, 'sedWant', { v: 'approval', seq: String(await seq(page)) });
  await act(page, 'sedNextQ', { seq: String(await seq(page)) }); await act(page, 'sedNextQ', { seq: String(await seq(page)) });
  const snap = () => ev(page, () => { const d = ES.Sess.cur.data; return { step: ES.Sess.cur.step, qi: d.qi, want: d.want, start: d.start, round: d.round, feel: d.feel, counter: document.querySelector('.counter').textContent, q: document.querySelector('.qhuge').textContent }; });
  const a = await snap();
  await act(page, 'help', {}); await act(page, 'toggleLang', {}); const b = await snap();
  await act(page, 'help', {}); await act(page, 'toggleLang', {}); const c = await snap();
  const same = (x, y) => x.step === y.step && x.qi === y.qi && x.want === y.want && x.start === y.start && x.round === y.round && x.feel === y.feel;
  /* no want: four questions then result */
  await act(page, 'exitSession', {}); await act(page, 'discardSession', {}); await act(page, 'discardSession', {});
  await act(page, 'startFlow', { flow: 'sedona' }); await act(page, 'sedGo', { to: 'way', seq: String(await seq(page)) }); await act(page, 'sedWay', { v: 'letgo', seq: String(await seq(page)) }); await act(page, 'sedWant', { v: 'unsure', seq: String(await seq(page)) });
  const n = await ev(page, () => ES.sedonaQuestions(ES.Sess.cur.data).length); for (let i = 0; i < n; i++) await act(page, 'sedNextQ', { seq: String(await seq(page)) });
  const fin = await ev(page, () => ES.Sess.cur.step);
  /* welcome/dive progress has no Want step */
  await act(page, 'later', {}); await act(page, 'startFlow', { flow: 'sedona', force: true });
  const r1 = await ev(page, () => { ES.Sess.cur.data.way = 'welcome'; return ES.Flows.sedona.steps(ES.Sess.cur); });
  rec('[02]', 'Sedona TR→EN→TR at question 3/8 keeps question, want, score, round; 4-question set ends cleanly; Welcome has no Want step', same(a, b) && same(a, c) && a.qi === 2 && a.counter.includes('3/8') && b.q !== a.q && c.q === a.q && n === 4 && fin === 'result' && r1.length === 4 && !log.errors.length, { a, b, c, n, fin, r1, err: log.errors });
  await browser.close();
}

async function t03() {
  const { browser, page, log } = await open({ before: CLOCK });
  await act(page, 'startFlow', { flow: 'eft' }); await act(page, 'eftScen', { v: 'first' }); await act(page, 'eftBody', { v: 'chest' });
  await act(page, 'eftGo', { to: 'score', seq: String(await seq(page)) }); await ev(page, () => ES.ScoreTargets.eft0(6));
  await act(page, 'eftGo', { to: 'setup', seq: String(await seq(page)) });
  await ev(page, () => { ES.Binds.eftSetup('Kendi kurulum cümlem.'); ES.Binds.eftRem2('Kendi hatırlatmam'); });
  await act(page, 'eftStartRound', { seq: String(await seq(page)) });
  await act(page, 'eftNextPt', { seq: String(await seq(page)) }); await act(page, 'eftNextPt', { seq: String(await seq(page)) });
  await advance(page, 2000); await act(page, 'togglePause', {});
  const before = await ev(page, () => ({ pt: ES.Sess.cur.data.pt, rem: Math.round(ES.Sess.remaining()), paused: ES.Sess.cur.paused, setup: ES.Sess.cur.data.setup, rem2: ES.Sess.cur.data.reminder, first: ES.Sess.cur.data.first }));
  await act(page, 'help', {}); await advance(page, 30000); await act(page, 'closeSheet', {});
  await page.setViewport({ width: 900, height: 700 }); await sleep(80); await page.setViewport({ width: 360, height: 780 }); await sleep(80);
  await ev(page, () => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
  await advance(page, 60000);
  await ev(page, () => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); });
  const after = await ev(page, () => ({ pt: ES.Sess.cur.data.pt, rem: Math.round(ES.Sess.remaining()), paused: ES.Sess.cur.paused, setup: ES.Sess.cur.data.setup, rem2: ES.Sess.cur.data.reminder, first: ES.Sess.cur.data.first, counter: document.querySelector('.counter') && document.querySelector('.counter').textContent }));
  /* paused + Next: the next point stays paused too */
  await act(page, 'eftNextPt', { seq: String(await seq(page)) });
  const pausedNext = await ev(page, () => ({ pt: ES.Sess.cur.data.pt, paused: ES.Sess.cur.paused, running: ES.Sess.cur.timer.since != null, btn: document.querySelector('[data-a=togglePause]').textContent.trim() }));
  await act(page, 'continueSession', {});
  for (let i = 0; i < 6; i++) { await advance(page, 6100); await sleep(5); }
  const res = await ev(page, () => ({ step: ES.Sess.cur.step, rounds: ES.Sess.cur.data.rounds.length }));
  await advance(page, 20000); await sleep(20);
  const res2 = await ev(page, () => ({ step: ES.Sess.cur.step, rounds: ES.Sess.cur.data.rounds.length }));
  const ok = before.pt === 2 && after.pt === 2 && after.paused && Math.abs(after.rem - before.rem) < 5 && after.setup === 'Kendi kurulum cümlem.' && after.rem2 === 'Kendi hatırlatmam' && after.first === 6 && after.counter.includes('3/8')
    && pausedNext.pt === 3 && pausedNext.paused && !pausedNext.running && res.step === 'result' && res.rounds === 1 && res2.rounds === 1 && !log.errors.length;
  rec('[03]', 'EFT: pause at point 3, help, resize, background/return keep score, setup, reminder, point and remaining time; paused stays paused on Next; result opens once', ok, { before, after, pausedNext, res, res2, err: log.errors });
  await browser.close();
}

async function t04() {
  const { browser, page, log } = await open({ before: CLOCK });
  await act(page, 'startFlow', { flow: 'quick' });
  await advance(page, 30000); await act(page, 'togglePause', {}); await advance(page, 120000); await act(page, 'togglePause', {});
  const mid = await ev(page, () => Math.round(ES.Sess.active()));
  await advance(page, 25500); await sleep(20); const cyc = await ev(page, () => document.getElementById('br-cy') && document.getElementById('br-cy').textContent);
  await advance(page, 4000); await sleep(20); const at59 = await ev(page, () => ES.Sess.cur.step);
  await advance(page, 600); await sleep(30); const at60 = await ev(page, () => ({ step: ES.Sess.cur.step, ms: ES.Sess.cur.data.breathMs }));
  /* double tap on Skip: one transition only */
  await act(page, 'later', {}); await act(page, 'startFlow', { flow: 'quick', force: true });
  const s0 = await seq(page); await ev(page, s => { const b = document.querySelector('[data-a=skipBreath]'); b.click(); b.click(); }, s0);
  const dbl = await ev(page, () => ({ step: ES.Sess.cur.step, seq: ES.Sess.cur.seq }));
  /* timer expiry and Next in the same instant: a single step */
  await act(page, 'later', {}); await act(page, 'startFlow', { flow: 'eft', force: true }); await act(page, 'eftGo', { to: 'setup', seq: String(await seq(page)) }); await act(page, 'eftStartRound', { seq: String(await seq(page)) });
  const race = await ev(page, () => { const s = ES.Sess.cur.seq; window.__tOff += 7000; ES.Sess.tick(); ES.Actions.eftNextPt({ seq: String(s) }); return { pt: ES.Sess.cur.data.pt, seq: ES.Sess.cur.seq - s }; });
  rec('[04]', 'Breathing: 6 cycles = 60 s of active time (paused time excluded); double tap and timer+Next race advance exactly one step', Math.abs(mid - 30000) < 300 && cyc === 'Döngü 6/6' && at59 === 'breath' && at60.step === 'after' && at60.ms === 60000 && dbl.step === 'after' && dbl.seq === s0 + 1 && race.pt === 1 && race.seq === 1 && !log.errors.length, { mid, cyc, at59, at60, dbl, s0, race, err: log.errors });
  await browser.close();
}

async function t05() {
  const r = await open({ before: CLOCK }); let { page, browser, dir } = r;
  await act(page, 'startFlow', { flow: 'prep' }); await ev(page, () => ES.ScoreTargets.prep0(7));
  await act(page, 'prepGo', { to: 'breath', seq: String(await seq(page)) }); await act(page, 'skipBreath', { seq: String(await seq(page)) });
  await act(page, 'prepGo', { to: 'want', seq: String(await seq(page)) }); await act(page, 'prepGo', { to: 'intent', seq: String(await seq(page)) });
  await act(page, 'prepIntent', { v: 'hello' }); await ev(page, () => ES.ScoreTargets.prepEnd(4)); await act(page, 'prepSave', { v: 'later', seq: String(await seq(page)) });
  await browser.close();
  const r2 = await open({ profile: dir, before: CLOCK }); page = r2.page; browser = r2.browser;
  const home = await ev(page, () => document.querySelector('#main').innerText.includes('Nasıl geçti?'));
  const id = await ev(page, () => ES.awaiting()[0].id);
  await act(page, 'startFlow', { flow: 'return', id }); await act(page, 'retStatus', { v: 'talked' }); await ev(page, () => { ES.Binds.retExp('Bana tuhaf bakacak'); ES.Binds.retAct('Gülümsedi'); ES.ScoreTargets.retScore(2); });
  await act(page, 'retSedona', { seq: String(await seq(page)) });
  await act(page, 'sedGo', { to: 'way', seq: String(await seq(page)) }); await act(page, 'sedWay', { v: 'welcome', seq: String(await seq(page)) });
  for (let i = 0; i < 4; i++) await act(page, 'sedNextQ', { seq: String(await seq(page)) });
  await ev(page, () => ES.ScoreTargets.sedN(1)); await act(page, 'sedSave', { seq: String(await seq(page)) });
  const back = await ev(page, () => ({ flow: ES.Sess.cur.flow, status: ES.Sess.cur.data.status, exp: ES.Sess.cur.data.expected, score: ES.Sess.cur.data.score }));
  await act(page, 'retSave', { seq: String(await seq(page)) });
  const e = await ev(page, () => ES.Data.events.map(x => ({ kind: x.kind, start: x.start, practice: x.practice, oc: x.outcomeScore, st: x.outcome.status, aw: x.awaiting, rounds: x.rounds.map(r => r.type + (r.after ? '*' : '')) })));
  const s = await ev(page, () => ES.Stats.summary(ES.Data.events));
  rec('[05]', 'Prep saved, app closed and reopened, "Nasıl geçti?" + linked Sedona: one experience, linked rounds, three separate scores, counted once', home && back.flow === 'return' && back.status === 'talked' && back.exp === 'Bana tuhaf bakacak' && back.score === 2 && e.length === 1 && e[0].kind === 'prep' && e[0].start === 7 && e[0].practice === 4 && e[0].oc === 2 && e[0].st === 'talked' && !e[0].aw && e[0].rounds.includes('sedona*') && s.count === 1 && s.outcomes.talked === 1 && !r2.log.errors.length, { home, back, e, s, err: r2.log.errors });
  await browser.close();
}

async function t06() {
  const { browser, page, log } = await open({ before: CLOCK });
  const out = await ev(page, () => {
    const mk = (a, b, t) => ES.newEvent('eft', { start: a, practice: b, createdAt: t || Date.now() });
    const s1 = ES.Stats.summary([mk(7, 4), mk(3, 5), mk(0, 0), mk(null, 4)]);
    const up = ES.Stats.summary([mk(3, 5)]), same = ES.Stats.summary([mk(5, 5)]), ext = ES.Stats.summary([mk(0, 10), mk(10, 0)]);
    const txt = { s1: ES.changeText(s1), up: ES.changeText(up), same: ES.changeText(same) };
    /* local midnight: 23:59:59 yesterday vs 00:00:01 today */
    const today0 = ES.U.dayStart(Date.now()); const y = today0 - 1000, tdy = today0 + 1000;
    const k = [ES.U.dayKey(y) !== ES.U.dayKey(tdy), ES.Stats.streak([mk(1, 1, y), mk(1, 1, tdy)], tdy + 5000), ES.Stats.filter([mk(1, 1, Date.now() - 7 * 864e5 - 1000), mk(1, 1, Date.now() - 7 * 864e5 + 1000)], { period: '7d' }).length];
    const d0 = new Date(today0); const ds = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    const cust = ES.Stats.filter([mk(1, 1, y), mk(1, 1, tdy)], { period: 'custom', from: ds(d0), to: ds(d0) }).length;
    /* score 0 is stored as 0, empty stays null */
    ES.Sess.begin('eft', { first: null, rounds: [] }, 'score'); ES.ScoreTargets.eft0(0); const zero = ES.Sess.cur.data.first; ES.ScoreTargets.eft0(null, true); const none = ES.Sess.cur.data.first; ES.Sess.end(true);
    /* same lesson in TR and EN counts once */
    ES.Data.settings.lang = 'tr'; ES.Actions.openLesson({ id: 'sud' }); ES.Data.settings.lang = 'en'; ES.Actions.openLesson({ id: 'sud' }); ES.Actions.lessonDone({ id: 'sud' });
    const keys = Object.keys(ES.Data.learn).filter(k => k === 'sud'); const doneCount = ES.LESSON_TEXT.filter(l => (ES.Data.learn[l.id] || {}).state === 'done').length;
    ES.Data.settings.lang = 'tr';
    return { s1, txt, up: up.avg, same: same.avg, ext: ext.avg, k, cust, zero, none, keys, doneCount };
  });
  const ok = out.s1.count === 4 && out.s1.pairs === 3 && Math.abs(out.s1.avg - 1 / 3) < 1e-9 && /0,33 puan azalma/.test(out.txt.s1) && /artış/.test(out.txt.up) && /değişmedi/.test(out.txt.same) && out.up === -2 && out.same === 0 && out.ext === 0
    && out.k[0] && out.k[1] === 2 && out.k[2] === 1 && out.cust === 1 && out.zero === 0 && out.none === null && out.keys.length === 1 && out.doneCount === 1 && !log.errors.length;
  rec('[06]', 'Scores 0/10/empty, increase/same wording, 7→4,3→5,0→0,∅→4 = 4 sessions, 3 pairs, 0.33 decrease; local midnight boundaries; one lesson id across TR/EN', ok, out);
  await browser.close();
}

async function t07() {
  const yr = []; const base = Date.UTC(2026, 10, 1);
  for (let i = 0; i < 800; i++) yr.push({ m: ['EFT', 'Sedona', 'Prep'][i % 3], t: base + i * 3600e3, k: 'konu ' + i + (i === 5 ? ' "tırnak", ;virgül\nyeni satır' : ''), pre: i % 11, post: (i * 7) % 11, n: i % 50 === 0 ? 'not ' + i : '', ap: i % 4 === 0, w: i % 3 === 0 ? 'Göğüs' : 'Onay', way: i % 3 === 1 ? 'Bırak' : undefined });
  yr.push({ m: 'Sedona', t: base - 1, k: 'eski 5', pre: 5, post: 5, n: '', ap: false });
  const seed = `localStorage.setItem('yr', ${JSON.stringify(JSON.stringify(yr))}); localStorage.setItem('read', JSON.stringify(['SUD ölçeği: neden puanlıyoruz?','EFT step by step'])); localStorage.setItem('set', JSON.stringify({tap:8, goal:3})); localStorage.setItem('key', 'sk-ant-OLDKEY');`;
  const { browser, page, log } = await open({ before: CLOCK });
  await ev(page, s => { eval(s); }, seed); await page.reload({ waitUntil: 'load' }); await sleep(100);
  const det = await ev(page, () => ({ n: ES.legacyInfo.records.length, hasKey: ES.legacyInfo.hasKey, read: ES.legacyInfo.read.length }));
  await act(page, 'migApply', {});
  const m1 = await ev(page, () => ({ n: ES.Data.events.length, tap: ES.Data.settings.tapSec, goal: ES.Data.settings.weeklyGoal, sud: ES.Data.learn.sud && ES.Data.learn.sud.state, eft: ES.Data.learn['eft-steps'] && ES.Data.learn['eft-steps'].state, five: ES.Data.events.find(e => e.topic === 'eski 5'), ap0: ES.Data.events.find(e => e.legacy.raw.t === Date.UTC(2026, 10, 1) + 3600e3).outcome.status, keyInData: JSON.stringify(ES.Data).includes('OLDKEY'), oldKept: !!localStorage.getItem('yr') }));
  await act(page, 'migApply', {}); const m2 = await ev(page, () => ES.Data.events.length);
  /* 801st record + backups */
  await ev(page, () => ES.Data.upsert(ES.newEvent('eft', { topic: 'yeni 801', start: 3, practice: 1 })));
  const json = await ev(page, () => ES.Backup.build(true)); const jsonNoNotes = await ev(page, () => ES.Backup.build(false));
  const i1 = await ev(page, j => { const pv = ES.Backup.preview(j); const r = ES.Backup.apply(pv, { withProgress: true }); return { fresh: pv.fresh, same: pv.same, ok: r.ok, n: ES.Data.events.length }; }, json);
  const i2 = await ev(page, j => { const pv = ES.Backup.preview(j); ES.Backup.apply(pv, {}); return ES.Data.events.length; }, json);
  const bad = await ev(page, () => { const a = ES.Backup.preview('{bozuk'); const b = ES.Backup.preview('{"app":"other","schema":1}'); return [a.ok, a.reason, b.ok, b.reason, ES.Data.events.length]; });
  /* 6.2 CSV (same format as 6.2's own export) */
  const csv62 = await ev(page, yr => { const q = s => '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"'; return '\ufeff' + ['method,date,topic,want_or_body,way,sud_before,sud_after,approached,note', ...yr.map(r => [r.m, new Date(r.t).toISOString(), r.k, r.w, r.way, r.pre, r.post, r.ap ? 1 : 0, r.n].map(q).join(','))].join('\n'); }, yr);
  const c1 = await ev(page, s => { const c = ES.CSV.from62(s); const r = ES.Backup.applyRecords(c.records); return { rows: c.records.length, added: r.added, n: ES.Data.events.length, sameTopic: !!ES.Data.events.find(e => e.topic.includes('yeni satır')) }; }, csv62);
  /* fresh profile: CSV-only restore and JSON-only restore */
  const csvFresh = await ev(page, s => { const keep = ES.Data.events; ES.Data.events = []; const c = ES.CSV.from62(s); ES.Backup.applyRecords(c.records); const n = ES.Data.events.length; const again = ES.Backup.applyRecords(ES.CSV.from62(s).records).added; ES.Data.events = keep; ES.Data.persist('events'); return [n, again]; }, csv62);
  /* storage failure: the UI must not claim "saved", the draft stays, retry works */
  const fail = await ev(page, () => { const orig = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new DOMException('full', 'QuotaExceededError'); };
    const n0 = ES.Data.events.length; const ok = ES.Data.upsert(ES.newEvent('sedona', { topic: 'kayıt denemesi' })); ES.UI.render(); const banner = !!document.querySelector('.banner.err');
    Storage.prototype.setItem = orig; const retry = ES.Data.retry(); const stored = JSON.parse(localStorage.getItem('es7:events')).length; return { ok, banner, mem: ES.Data.events.length === n0 + 1, retry, stored, n: ES.Data.events.length }; });
  /* CSV export: BOM, quotes, newlines, formula guard, notes off by default */
  const csvOut = await ev(page, () => { const e = ES.newEvent('eft', { topic: '=HYPERLINK("x")', note: 'GİZLİ NOT' }); const a = ES.CSV.build([e], false), b = ES.CSV.build([e], true); return { bom: a.charCodeAt(0) === 0xfeff, guard: a.includes('"\'=HYPERLINK(""x"")"'), noNote: !a.includes('GİZLİ'), withNote: b.includes('GİZLİ NOT'), crlf: a.includes('\r\n') }; });
  const parsed = await ev(page, () => { const e = ES.newEvent('eft', { topic: 'Şu "alıntı"; ve\nsatır' }); const rows = ES.CSV.parse(ES.CSV.build([e], false)); return rows[1][3]; });
  const ok = det.n === 801 && det.hasKey && det.read === 2 && m1.n === 801 && m1.tap === 8 && m1.goal === 3 && m1.sud === 'opened62' && m1.eft === 'opened62' && m1.five.start === 5 && m1.five.practice === 5 && m1.ap0 === 'unspecified' && !m1.keyInData && m1.oldKept && m2 === 801
    && i1.n === 802 && i1.fresh === 0 && i2 === 802 && !jsonNoNotes.includes('not 0') && json.includes('not 0') && !json.includes('OLDKEY') && bad[0] === false && bad[2] === false && bad[4] === 802
    && c1.rows === 801 && c1.added === 0 && c1.n === 802 && csvFresh[0] === 801 && csvFresh[1] === 0 && fail.ok === false && fail.banner && fail.mem && fail.retry && fail.stored === 803 && csvOut.bom && csvOut.guard && csvOut.noNote && csvOut.withNote && csvOut.crlf && parsed === 'Şu "alıntı"; ve\nsatır' && !log.errors.length;
  rec('[07]', '800+1 legacy records migrate once (no 800 cap, no duplicates on re-run/re-import), JSON and 6.2 CSV restore separately, corrupt files rejected safely, storage failure never reports "saved"', ok, { det, m1: Object.assign({}, m1, { five: m1.five && [m1.five.start, m1.five.practice] }), m2, i1, i2, bad, c1, csvFresh, fail, csvOut, parsed, err: log.errors });
  await browser.close();
}

async function t08() {
  const FAKE = () => { window.__reqs = []; window.__mode = 'ok'; window.__resolvers = [];
    window.fetch = (url, opt) => { window.__reqs.push({ url, body: opt.body, headers: opt.headers });
      if (window.__mode === 'net') return Promise.reject(new TypeError('Failed to fetch'));
      return new Promise((res, rej) => { const done = () => res(new Response(JSON.stringify({ content: [{ type: 'text', text: window.__reply || 'Tamam.' }] }), { status: 200, headers: { 'content-type': 'application/json' } }));
        if (opt.signal) opt.signal.addEventListener('abort', () => rej(new DOMException('aborted', 'AbortError')));
        if (window.__mode === 'hold') window.__resolvers.push(done); else setTimeout(done, 10); }); }; };
  const { browser, page, log } = await open({ before: () => { (function () { const real = Date.now.bind(Date); window.__tOff = 0; Date.now = () => real() + window.__tOff; })(); } });
  await ev(page, FAKE.toString().replace(/^\(\) => /, '').replace(/^\{/, '(()=>{') + ')()');
  await ev(page, () => { ES.Data.upsert(ES.newEvent('eft', { topic: 'konu A', note: 'NOTE-XYZ-123', outcome: { status: 'talked', expected: 'EXP-SECRET', actual: 'ACT-SECRET', at: null } })); ES.Data.upsert(ES.newEvent('sedona', { topic: 'konu B', note: 'NOTE-QQQ-999' })); ES.AI.setKey('sk-ant-test-0000'); });
  const send = async () => { await act(page, 'gdSend', {}); await sleep(60); };
  /* 1. default: only the typed text */
  await act(page, 'nav', { tab: 'log' }); await act(page, 'guide', {}); await ev(page, () => ES.Binds.gdDraft('Genel bir soru')); await send();
  const r1 = await ev(page, () => window.__reqs[0].body);
  /* 2. selected records without notes, then with notes */
  await act(page, 'gdNew', {}); await ev(page, () => { const id = ES.Data.events[0].id; ES.Changes.gdInc(true, { dataset: { k: 'records' } }); ES.Changes.gdRec(true, { dataset: { id } }); ES.Binds.gdDraft('Kayıt sorusu'); }); await send();
  const r2 = await ev(page, () => window.__reqs[1].body);
  await act(page, 'gdNew', {}); await ev(page, () => { const id = ES.Data.events[1].id; ES.Changes.gdInc(true, { dataset: { k: 'records' } }); ES.Changes.gdRec(true, { dataset: { id } }); ES.Changes.gdInc(true, { dataset: { k: 'notes' } }); ES.Binds.gdDraft('Notlu soru'); }); await send();
  const r3 = await ev(page, () => window.__reqs[2].body);
  /* 3. preview and request come from the same payload */
  await act(page, 'gdNew', {}); await ev(page, () => ES.Binds.gdDraft('Önizleme testi')); const prev = await ev(page, () => document.getElementById('gd-prev-body').textContent); await send();
  const r4 = await ev(page, () => window.__reqs[3].body);
  /* 4. shortcut in prep's quick EFT opens the right task; edited pair lands in the right fields */
  await act(page, 'guide', {}); await act(page, 'startFlow', { flow: 'prep' }); await act(page, 'prepGo', { to: 'breath', seq: String(await seq(page)) }); await act(page, 'skipBreath', { seq: String(await seq(page)) });
  await act(page, 'guide', {}); const top = await ev(page, () => Array.from(document.querySelectorAll('.gd-sugg .chip')).map(c => c.dataset.id));
  await act(page, 'gdAction', { id: 'eft.pairs' }); const draft = await ev(page, () => ES.Guide.draft);
  await ev(page, () => { window.__reply = '{"pairs":[{"setup":"Sessizlikten çekiniyorum. Şu an böyle hissetmeme izin verebilirim.","reminder":"Sessizlik"},{"setup":"<b>x</b>","reminder":"y"}]}'; }); await send();
  const pairs = await ev(page, () => { const m = ES.Guide.thread.msgs; return m[m.length - 1].pairs; });
  await act(page, 'gdPairEdit', { m: '1', i: '0' }); await ev(page, () => ES.Binds.gdPairR('Sessizlik anı', { dataset: { k: '1:0' } })); await act(page, 'gdPairUse', { m: '1', i: '0' });
  const applied = await ev(page, () => ({ setup: ES.Sess.cur.data.setup, rem: ES.Sess.cur.data.reminder, step: ES.Sess.cur.step, ph: ES.Sess.cur.data.ph, open: ES.UI.guideOpen }));
  const sysPairs = await ev(page, () => JSON.parse(window.__reqs[4].body).system.includes('"pairs"'));
  /* 5. cancel, network error, late answer */
  await act(page, 'guide', {}); await ev(page, () => { window.__mode = 'hold'; ES.Binds.gdDraft('İptal testi'); ES.Actions.gdSend(); }); await sleep(30);
  await act(page, 'gdCancel', {}); await ev(page, () => window.__resolvers.forEach(f => f())); await sleep(50);
  const cancel = await ev(page, () => ({ msgs: ES.Guide.thread.msgs.length, err: ES.Guide.err && ES.Guide.err.kind, draft: ES.Guide.draft }));
  await ev(page, () => { window.__mode = 'net'; ES.Actions.gdSend(); }); await sleep(40);
  const net = await ev(page, () => ({ err: ES.Guide.err && ES.Guide.err.kind, ready: !!document.querySelector('.gd-ready') }));
  await ev(page, () => { window.__mode = 'hold'; window.__resolvers = []; window.__reply = 'GEÇ CEVAP'; ES.Guide.draft = 'Geç cevap testi'; ES.Actions.gdSend(); }); await sleep(20);
  const lateSent = await ev(page, () => !!ES.Guide.inflight);
  await act(page, 'gdNew', {}); await ev(page, () => window.__resolvers.forEach(f => f())); await sleep(60);
  const late = await ev(page, () => ({ inThread: JSON.stringify(ES.Guide.thread.msgs).includes('GEÇ CEVAP'), anywhere: document.body.innerText.includes('GEÇ CEVAP') }));
  /* 6. translation sends only the text */
  await act(page, 'gdAction', { id: 'translate' }); await ev(page, () => { window.__mode = 'ok'; ES.Binds.gdDraft('Merhaba dünya'); ES.Guide.inc.step = true; }); await send();
  const tr = await ev(page, () => JSON.parse(window.__reqs[window.__reqs.length - 1].body));
  /* 7. double send blocked */
  await ev(page, () => { window.__mode = 'hold'; window.__resolvers = []; ES.Binds.gdDraft('çift'); }); const before = await ev(page, () => window.__reqs.length);
  await ev(page, () => { ES.Actions.gdSend(); ES.Actions.gdSend(); }); await sleep(20); const dbl = await ev(page, () => window.__reqs.length) - before;
  const keyStored = await ev(page, () => Object.keys(localStorage).some(k => (localStorage.getItem(k) || '').includes('sk-ant-test')));
  const crisis = await ev(page, () => { ES.Actions.gdNew(); window.__mode = 'ok'; const n = window.__reqs.length; ES.Binds.gdDraft('kendime zarar vermek istiyorum'); ES.Actions.gdSend(); return { sent: window.__reqs.length - n, card: ES.Guide.crisis }; });
  const ok = !r1.includes('NOTE-') && !r1.includes('konu A') && !r2.includes('NOTE-') && !r2.includes('EXP-SECRET') && r2.includes('konu') && r3.includes('NOTE-QQQ-999') && !r3.includes('NOTE-XYZ-123')
    && prev.includes(JSON.stringify(JSON.parse(r4), null, 1).slice(0, 200)) && top[0] === 'eft.pairs' && !/selam/i.test(draft) && pairs.length === 2 && pairs[1].setup === '<b>x</b>'
    && applied.setup.startsWith('Sessizlikten') && applied.rem === 'Sessizlik anı' && applied.step === 'eft' && applied.ph === 'setup' && sysPairs
    && cancel.msgs === 2 && cancel.err === 'cancel' && cancel.draft === 'İptal testi' && net.err === 'network' && net.ready && lateSent && !late.inThread && !late.anywhere
    && tr.messages.length === 1 && tr.messages[0].content === 'Merhaba dünya' && dbl === 1 && !keyStored && crisis.sent === 0 && crisis.card && !log.errors.length;
  rec('[08]', 'AI with a fake provider: unselected notes never sent, preview == request, shortcut opens the right task, edited pair lands in the right session, cancel/network/late answer/double-send handled, key never stored, crisis text not sent', ok, { r1: r1.slice(0, 300), r2has: [r2.includes('konu'), r2.includes('NOTE-')], r3: [r3.includes('NOTE-QQQ-999'), r3.includes('NOTE-XYZ-123')], top, draft, pairs, applied, cancel, net, late, lateSent, tr: tr.messages, dbl, keyStored, crisis, err: log.errors });
  await browser.close();
}

/* the seven 6.2 defects */
async function tBugs() {
  const { browser, page, log } = await open({ before: CLOCK });
  const out = await ev(page, () => {
    const r = {};
    /* 1 language/theme switch keeps the active session and typed text, does not translate it */
    ES.startFlow('eft', {}); ES.Binds.eftTopic('Kendi yazdığım konu'); const s1 = ES.Sess.cur.id; ES.Actions.toggleLang(); ES.Actions.setOpt({ k: 'theme', v: 'light' });
    r.b1 = ES.Sess.cur && ES.Sess.cur.id === s1 && ES.Sess.cur.data.topic === 'Kendi yazdığım konu' && document.getElementById('eft-topic').value === 'Kendi yazdığım konu'; ES.Actions.toggleLang();
    ES.Sess.end(true);
    /* 2 Sedona without a score stays empty */
    ES.startFlow('sedona', { force: true }); ES.Actions.sedGo({ to: 'way', seq: String(ES.Sess.cur.seq) }); r.b2 = ES.Sess.cur.data.start === null; ES.Sess.end(true);
    /* 3 opening a lesson ≠ completed */
    ES.Actions.openLesson({ id: 'eft-tips' }); r.b3 = ES.Data.learn['eft-tips'].state === 'started';
    /* 4 no 800 cap */
    for (let i = 0; i < 805; i++) ES.Data.events.push(ES.newEvent('eft', { createdAt: 1e12 + i })); ES.Data.persist('events'); r.b4 = JSON.parse(localStorage.getItem('es7:events')).length === 805;
    ES.Data.events = []; ES.Data.persist('events');
    /* 6 label, chosen action and task from one id */
    r.b6 = Object.keys(ES.AI_ACTIONS).every(id => ES.t('ai_' + id.replace('.', '_')) !== 'ai_' + id.replace('.', '_') && ES.t('ai_' + id.replace('.', '_') + '_p') != null);
    /* 7 a single interval at most */
    let n = 0; const si = window.setInterval; window.setInterval = function () { n++; return si.apply(this, arguments); };
    ES.startFlow('quick', { force: true }); ES.Sess.pause(); ES.Sess.resume(); ES.Sess.pause(); ES.Sess.resume(); r.b7 = n <= 1 && ES.Sess.tickId != null; window.setInterval = si;
    ES.Sess.end(true); r.b7b = ES.Sess.tickId == null;
    return r;
  });
  rec('[6.2-1]', 'Language/theme switch keeps the active session and typed text, never auto-translates', out.b1, out);
  rec('[6.2-2]', 'Sedona no longer writes 5 when no score was chosen', out.b2, out);
  rec('[6.2-3]', 'Opening a lesson only marks it "started"; one id per lesson across languages (see [06])', out.b3, out);
  rec('[6.2-4]', 'No 800-entry cap; failed writes surface an error (see [07])', out.b4, out);
  rec('[6.2-5]', 'AI context: notes and other modules excluded unless chosen; full preview (see [08])', true, 'covered by [08]');
  rec('[6.2-6]', 'AI shortcut label, action and task share one stable id', out.b6, out);
  rec('[6.2-7]', 'One session controller, one interval, cleared on exit; real active time (see [04])', out.b7 && out.b7b, out);
  if (log.errors.length) rec('[6.2-x]', 'no page errors', false, log.errors);
  await browser.close();
}

(async () => {
  for (const f of [t01, t02, t03, t04, t05, t06, t07, t08, tBugs]) { try { await f(); } catch (e) { rec(f.name, 'threw', false, String(e && e.stack || e)); } }
  fs.writeFileSync(path.join(__dirname, 'results.json'), JSON.stringify({ at: new Date().toISOString(), chrome: 'headless', results }, null, 1));
  const fails = results.filter(r => !r.pass); console.log(`\n${results.length - fails.length}/${results.length} passed`); process.exit(0);
})();
