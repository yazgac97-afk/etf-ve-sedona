/* Upgrade paths with the real 6.2 build:
   A) 6.2 used in one folder → 7.0 opened from another folder (spaces, Turkish letters, &) in the same browser profile → migration card.
   B) eski-veriyi-aktar.html export in the old profile → import into 7.0 in a clean profile.
   C) 6.2's own CSV export → import into 7.0 in a clean profile.
   Records are written through 6.2's own save() and csv() functions. */
const { open, sleep } = require('./harness');
const fs = require('fs'), path = require('path'), os = require('os'), url = require('url');
const ROOT = path.resolve(__dirname, '..');
const OLD = '/home/claude/w7/base/EFT-ve-Sedona-6.2-Tanitim/uygulama/d/EFTveSedona/index.html';
const base = fs.mkdtempSync(path.join(os.tmpdir(), 'up-'));
const oldDir = path.join(base, 'eski klasör', 'EFTveSedona'); const newDir = path.join(base, 'Yeni Şube ğüı & yüzde', 'EFTveSedona');
fs.mkdirSync(oldDir, { recursive: true }); fs.mkdirSync(newDir, { recursive: true });
fs.copyFileSync(OLD, path.join(oldDir, 'index.html')); fs.copyFileSync(path.join(ROOT, 'dist/web/index.html'), path.join(newDir, 'index.html'));
fs.copyFileSync(path.join(ROOT, 'windows/eski-veriyi-aktar.html'), path.join(oldDir, 'eski-veriyi-aktar.html'));
const u = p => url.pathToFileURL(p).href;   // percent-encodes like .NET Uri.AbsoluteUri
const results = [];
const rec = (id, name, pass, d) => { results.push({ id, name, pass: !!pass, details: d }); console.log((pass ? 'PASS ' : 'FAIL ') + id + ' ' + name + ' ' + JSON.stringify(d).slice(0, 600)); };
(async () => {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'prof-'));
  /* 6.2: create records through its own code */
  let r = await open({ profile, url: u(path.join(oldDir, 'index.html')) });
  const made = await r.page.evaluate(() => {
    const now = Date.now();
    save('EFT', 'İlk cümle "tırnak", virgül', 7, 3, { w: 'Göğüs' });
    save('Sedona', 'Sessizlik', 6, 4, { w: 'Onay', way: 'Bırak' });
    save('Prep', 'Kafe', 8, null, { w: 'Kontrol' });
    save('Sedona', 'Not denemesi', 5, 5, {});
    LS.s('set', Object.assign(LS.g('set', {}), { tap: 9, goal: 4 })); LS.s('key', 'sk-ant-FAKE-6-2');
    return store.get().length;
  });
  const csv62 = await r.page.evaluate(() => { let t = null; const C = URL.createObjectURL; URL.createObjectURL = b => { b.text().then(x => window.__csv = x); return C(b); }; try { csv(); } catch (e) { } return true; });
  await sleep(300); const csvText = await r.page.evaluate(() => window.__csv || null);
  const dl = path.join(base, 'dl'); fs.mkdirSync(dl);
  const cdp = await r.page.target().createCDPSession(); await cdp.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: dl });
  await r.page.goto(u(path.join(oldDir, 'eski-veriyi-aktar.html'))); await sleep(200);
  const expSum = await r.page.evaluate(() => document.getElementById('sum').innerText);
  await r.page.click('#go'); await sleep(800);
  await r.browser.close();
  const expFile = fs.readdirSync(dl).find(f => f.endsWith('.json')); const expText = expFile ? fs.readFileSync(path.join(dl, expFile), 'utf8') : '';

  /* A) 7.0 from a different folder, same profile */
  r = await open({ profile, url: u(path.join(newDir, 'index.html')) });
  const a1 = await r.page.evaluate(() => ({ card: document.querySelector('#main').innerText, det: ES.legacyInfo && ES.legacyInfo.records.length, key: ES.legacyInfo && ES.legacyInfo.hasKey }));
  await r.page.evaluate(() => ES.Actions.migApply({})); await sleep(100);
  const a2 = await r.page.evaluate(() => ({ n: ES.Data.events.length, tap: ES.Data.settings.tapSec, goal: ES.Data.settings.weeklyGoal, prep: ES.Data.events.find(e => e.kind === 'prep'), keyCopied: Object.keys(localStorage).filter(k => k.startsWith('es7:')).some(k => localStorage.getItem(k).includes('FAKE-6-2')), oldYr: JSON.parse(localStorage.getItem('yr')).length, oldKey: localStorage.getItem('key') !== null }));
  rec('[U-A]', '6.2 → 7.0 from another folder (spaces, Turkish letters, &) in the same browser profile', made === 4 && /6\.2/.test(a1.card) && a1.det === 4 && a1.key && a2.n === 4 && a2.tap === 9 && a2.goal === 4 && a2.prep.practice === null && !a2.keyCopied && a2.oldYr === 4 && a2.oldKey && !r.log.errors.length, { made, a1: { det: a1.det, key: a1.key }, a2: Object.assign({}, a2, { prep: a2.prep && [a2.prep.start, a2.prep.practice] }), err: r.log.errors });
  await r.browser.close();

  /* B) exporter file → clean profile */
  r = await open({});
  const b = await r.page.evaluate(t => { ES.importText(t, 'x.json'); const pv = ES.UI.importPv; const s = { type: pv.type, n: pv.records.length, fresh: pv.fresh }; ES.Actions.impApply(); const again = (ES.importText(t, 'x.json'), ES.UI.importPv.fresh); ES.UI.sheet = null; return Object.assign(s, { after: ES.Data.events.length, tap: ES.Data.settings.tapSec, again, hasKeyInFile: t.includes('FAKE') }); }, expText);
  rec('[U-B]', 'eski-veriyi-aktar.html export → 7.0 import in a clean profile (records + settings, no key, no duplicates)', expFile && /Kayıt\s*4/.test(expSum) && b.type === 'legacy62' && b.n === 4 && b.after === 4 && b.tap === 9 && b.again === 0 && !b.hasKeyInFile && !r.log.errors.length, { expFile, expSum, b, err: r.log.errors });
  await r.browser.close();

  /* C) 6.2's own CSV → clean profile */
  r = await open({});
  const c = await r.page.evaluate(t => { ES.importText(t, 'yaklasma-kayit.csv'); const pv = ES.UI.importPv; const s = { type: pv.type, n: pv.records && pv.records.length }; ES.Actions.impApply(); return Object.assign(s, { after: ES.Data.events.length, topic: (ES.Data.events.find(e => e.kind === 'eft') || {}).topic, tap: ES.Data.settings.tapSec }); }, csvText || '');
  rec('[U-C]', "6.2's own CSV export → 7.0 import (records only; settings and lesson progress are not in a CSV)", csvText && c.type === 'csv62' && c.n === 4 && c.after === 4 && c.topic === 'İlk cümle "tırnak", virgül' && c.tap !== 9 && !r.log.errors.length, { c, err: r.log.errors });
  await r.browser.close();
  fs.writeFileSync(path.join(__dirname, 'upgrade-results.json'), JSON.stringify(results, null, 1));
})();
