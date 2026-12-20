/* Foldable emulation: outer screen → unfolded → hinge (display feature) without reloading; the session must survive. */
const { open, sleep } = require('./harness'); const path = require('path');
(async () => {
  const { browser, page, log } = await open({ viewport: { width: 360, height: 820 } });
  await page.evaluate(() => { ES.Actions.startFlow({ flow: 'eft' }); ES.Actions.eftScen({ v: 'words' }); ES.Actions.eftGo({ to: 'setup', seq: String(ES.Sess.cur.seq) }); ES.Actions.eftStartRound({ seq: String(ES.Sess.cur.seq) }); ES.Actions.eftNextPt({ seq: String(ES.Sess.cur.seq) }); ES.Actions.togglePause(); });
  const s = () => page.evaluate(() => ({ id: ES.Sess.cur.id, pt: ES.Sess.cur.data.pt, rail: !!document.querySelector('.rail') && getComputedStyle(document.querySelector('.rail')).display !== 'none', w: innerWidth }));
  const out = [await s()]; await page.screenshot({ path: 'tests/shots/fold-outer.png' });
  await page.setViewport({ width: 884, height: 1104 }); await sleep(200); out.push(await s()); await page.screenshot({ path: 'tests/shots/fold-open.png' });
  const cdp = await page.target().createCDPSession(); let hinge = 'n/a';
  try { await cdp.send('Emulation.setDisplayFeaturesOverride', { features: [{ orientation: 'vertical', offset: 434, maskLength: 16 }] }); await sleep(200);
    hinge = await page.evaluate(() => matchMedia('(horizontal-viewport-segments: 2)').matches); out.push(await s()); await page.screenshot({ path: 'tests/shots/fold-hinge.png' }); } catch (e) { hinge = 'unsupported: ' + e.message; }
  await page.setViewport({ width: 360, height: 820 }); await sleep(200); out.push(await s());
  console.log(JSON.stringify({ out, hinge, same: out.every(o => o.id === out[0].id && o.pt === 1), err: log.errors }));
  await browser.close();
})();
