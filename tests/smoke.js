const { open, sleep } = require('./harness');
(async () => {
  const { browser, page, log } = await open();
  await page.screenshot({ path: '/tmp/s_today.png' });
  const txt = await page.$eval('#main', e => e.innerText.slice(0, 400));
  console.log(txt.replace(/\n+/g, ' | '));
  for (const tab of ['practice', 'learn', 'log', 'settings', 'today']) { await page.evaluate(t => ES.Actions.nav({ tab: t }), tab); await sleep(60); }
  console.log('errors', log.errors, log.console, 'requests', log.requests);
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
