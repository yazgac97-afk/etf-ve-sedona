/* Promo/release screenshots with clearly fictional sample data. Same size as the 6.2 set (420×900 @2x) plus foldable and desktop. */
const { open, sleep } = require('./harness');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || path.join(__dirname, 'release-shots'); fs.mkdirSync(OUT, { recursive: true });
const CLOCK = () => { const real = Date.now.bind(Date); window.__tOff = 0; Date.now = () => real() + window.__tOff; };
const SAMPLE = () => {
  const day = 864e5, now = Date.now(); const T = ['İlk cümlede takılmak', 'Sessizlik anı', 'Kalabalık kafe', 'Göz göze gelince'];
  [[7, 4, 0, 'talked', 'prep'], [6, 3, 1, 'not_suitable', 'eft'], [8, 5, 2, 'talked', 'sedona'], [5, 5, 3, 'unspecified', 'eft'], [6, 2, 5, 'not_talked', 'prep'], [7, 6, 8, 'unspecified', 'sedona'], [4, 1, 12, 'talked', 'eft']]
    .forEach((r, i) => ES.Data.upsert(ES.newEvent(r[4], { start: r[0], practice: r[1], createdAt: now - r[2] * day - 3600e3 * (i + 1), topic: T[i % 4], outcome: { status: r[3], expected: '', actual: '', at: null } })));
  ES.Data.persist('events');
};
async function shot(page, name, fn, extra) { await page.evaluate(fn); await sleep(250); await page.evaluate(() => document.querySelectorAll('.toast').forEach(x => x.remove())); if (extra) await extra(); await page.screenshot({ path: path.join(OUT, name) }); }
(async () => {
  const phone = async (theme, list) => {
    const { browser, page, log } = await open({ viewport: { width: 420, height: 900, deviceScaleFactor: 2 }, before: CLOCK });
    await page.evaluate((s, th) => { eval('(' + s + ')')(); ES.Data.setSetting('theme', th); ES.Data.setSetting('lang', 'tr'); ES.UI.render(); }, SAMPLE.toString(), theme);
    for (const [n, fn] of list) await shot(page, n, fn);
    if (log.errors.length) console.log('ERR', log.errors); await browser.close();
  };
  await phone('dark', [
    ['01-bugun.png', () => ES.Actions.nav({ tab: 'today' })],
    ['02-1-dakikam-var-nefes.png', () => { ES.Actions.startFlow({ flow: 'quick', force: true }); window.__tOff += 13000; ES.Sess.tick(); }],
    ['03-eft-tur.png', () => { ES.Sess.end(true); ES.Actions.startFlow({ flow: 'eft', force: true }); ES.Actions.eftScen({ v: 'words' }); ES.ScoreTargets.eft0(6); ES.Actions.eftGo({ to: 'setup', seq: String(ES.Sess.cur.seq) }); ES.Actions.eftStartRound({ seq: String(ES.Sess.cur.seq) }); ES.Actions.eftNextPt({ seq: String(ES.Sess.cur.seq) }); ES.Actions.eftNextPt({ seq: String(ES.Sess.cur.seq) }); window.__tOff += 2000; ES.Sess.tick(); }],
    ['04-sedona-soru.png', () => { ES.Sess.end(true); ES.Actions.startFlow({ flow: 'sedona', force: true }); ES.Binds.sedFeel('göğüste sıkışma'); ES.ScoreTargets.sed0(6); ES.Actions.sedGo({ to: 'way', seq: String(ES.Sess.cur.seq) }); ES.Actions.sedWay({ v: 'letgo', seq: String(ES.Sess.cur.seq) }); ES.Actions.sedWant({ v: 'approval', seq: String(ES.Sess.cur.seq) }); ES.Actions.sedNextQ({ seq: String(ES.Sess.cur.seq) }); }],
    ['05-ogren-ders.png', () => { ES.Sess.end(true); ES.Actions.openLesson({ id: 'predict' }); }],
    ['06-kayit.png', () => ES.Actions.nav({ tab: 'log' })],
    ['07-rehber-paneli.png', () => { ES.Actions.nav({ tab: 'today' }); ES.Actions.startFlow({ flow: 'prep', force: true }); ES.Actions.prepGo({ to: 'breath', seq: String(ES.Sess.cur.seq) }); ES.Actions.skipBreath({ seq: String(ES.Sess.cur.seq) }); ES.Actions.guide(); ES.Actions.gdAction({ id: 'eft.pairs' }); const d = document.querySelector('details.gd-prev'); if (d) d.open = true; }],
    ['09-nasil-gecti.png', () => { ES.Guide.toggle(false); ES.Sess.end(true); ES.Actions.startFlow({ flow: 'quick', force: true }); ES.Actions.skipBreath({ seq: String(ES.Sess.cur.seq) }); ES.Actions.pickIntent({ v: 'hello' }); ES.Actions.quickSave({ v: 'later', seq: String(ES.Sess.cur.seq) }); ES.Actions.nav({ tab: 'today' }); }]
  ]);
  await phone('light', [['08-acik-tema.png', () => ES.Actions.nav({ tab: 'today' })]]);
  /* foldable + desktop */
  const big = async (vp, name, fn) => {
    const { browser, page, log } = await open({ viewport: vp, before: CLOCK });
    await page.evaluate((s) => { eval('(' + s + ')')(); ES.Data.setSetting('theme', 'dark'); ES.Data.setSetting('lang', 'tr'); ES.UI.render(); }, SAMPLE.toString());
    await shot(page, name, fn); if (log.errors.length) console.log('ERR', log.errors); await browser.close();
  };
  await big({ width: 360, height: 800, deviceScaleFactor: 2 }, '10-katlanabilir-dis-ekran.png', () => { ES.Actions.startFlow({ flow: 'eft', force: true }); ES.Actions.eftScen({ v: 'words' }); ES.Actions.eftGo({ to: 'setup', seq: String(ES.Sess.cur.seq) }); });
  await big({ width: 884, height: 1104, deviceScaleFactor: 2 }, '11-katlanabilir-acik.png', () => { ES.Actions.startFlow({ flow: 'eft', force: true }); ES.Actions.eftScen({ v: 'words' }); ES.Actions.eftGo({ to: 'setup', seq: String(ES.Sess.cur.seq) }); ES.Actions.eftStartRound({ seq: String(ES.Sess.cur.seq) }); ES.Actions.eftNextPt({ seq: String(ES.Sess.cur.seq) }); ES.Actions.eftNextPt({ seq: String(ES.Sess.cur.seq) }); ES.Actions.togglePause(); });
  await big({ width: 1440, height: 900, deviceScaleFactor: 1 }, '12-genis-masaustu.png', () => { ES.Actions.nav({ tab: 'log' }); ES.Actions.logSel && ES.Actions.logSel({ id: ES.Data.events[0].id }); });
  console.log(fs.readdirSync(OUT).join('\n'));
})();
