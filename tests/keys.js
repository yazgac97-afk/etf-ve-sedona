/* Keyboard: Space pause/resume, arrows step, Enter primary, Esc closes panel first then pauses; typing keeps native behaviour. */
const { open, sleep } = require('./harness');
(async () => {
  const { browser, page, log } = await open({ viewport: { width: 1280, height: 860 } });
  const st = () => page.evaluate(() => ({ step: ES.Sess.cur && ES.Sess.cur.step, pt: ES.Sess.cur && ES.Sess.cur.data.pt, paused: ES.Sess.cur && ES.Sess.cur.paused, sheet: ES.UI.sheet ? ES.UI.sheet.type : null, guide: ES.UI.guideOpen }));
  const r = {};
  await page.evaluate(() => { ES.Actions.startFlow({ flow: 'eft' }); ES.Actions.eftScen({ v: 'words' }); }); await sleep(50);
  await page.keyboard.press('Enter'); await sleep(60); r.enter1 = await st();           // Konu → Puan
  await page.focus('#main'); await page.keyboard.press('Enter'); await sleep(60); r.enter2 = await st();  // Puan → Kurulum (no score = valid)
  await page.focus('#eft-setup'); await page.keyboard.press('Enter'); await sleep(60); r.typing = await page.evaluate(() => ({ step: ES.Sess.cur.step, val: document.getElementById('eft-setup').value.includes('\n') }));
  await page.evaluate(() => document.activeElement.blur()); await page.keyboard.press('Enter'); await sleep(60); r.enter3 = await st();   // Turu başlat
  await page.keyboard.press('Space'); await sleep(60); r.space = await st();
  await page.keyboard.press('ArrowRight'); await sleep(60); r.right = await st();
  await page.keyboard.press('ArrowLeft'); await sleep(60); r.left = await st();
  await page.keyboard.press('Space'); await sleep(60); r.resume = await st();
  await page.evaluate(() => ES.Actions.guide()); await sleep(60); r.guideOpen = await st();
  await page.keyboard.press('Escape'); await sleep(60); r.esc1 = await st();
  await page.keyboard.press('Escape'); await sleep(60); r.esc2 = await st();
  await page.keyboard.press('Escape'); await sleep(60); r.esc3 = await st();
  const ok = r.enter1.step === 'score' && r.enter2.step === 'setup' && r.typing.step === 'setup' && r.typing.val && r.enter3.step === 'tap' && r.space.paused && r.right.pt === 1 && r.left.pt === 0
    && !r.resume.paused && r.guideOpen.paused && r.esc1.guide === false && r.esc2.sheet === 'exit' && r.esc3.sheet == null && !log.errors.length;
  console.log((ok ? 'PASS' : 'FAIL') + ' [K] keyboard', JSON.stringify(r), log.errors);
  await browser.close();
})();
