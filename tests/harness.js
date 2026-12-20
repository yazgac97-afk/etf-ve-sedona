/* Test harness: real headless Chrome via puppeteer-core. Records page errors, console errors and every network request. */
const puppeteer = require(process.env.PUPPETEER_CORE || 'puppeteer-core');
const fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.resolve(__dirname, '..');
const URL = 'file://' + path.join(ROOT, 'dist/web/index.html');
async function open(opts) {
  opts = opts || {};
  const dir = opts.profile || fs.mkdtempSync(path.join(os.tmpdir(), 'es7-'));
  const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', userDataDir: dir, args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--font-render-hinting=none', '--disable-background-networking', '--disable-component-update', '--no-default-browser-check'] });
  const page = await browser.newPage();
  const log = { errors: [], console: [], requests: [] };
  page.on('pageerror', e => log.errors.push(String(e && e.message || e)));
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') log.console.push(m.type() + ': ' + m.text()); });
  page.on('request', r => { const u = r.url(); if (!u.startsWith('file:') && !u.startsWith('data:') && !u.startsWith('blob:')) log.requests.push(u); });
  await page.setViewport(Object.assign({ width: 412, height: 900, deviceScaleFactor: 1 }, opts.viewport || {}));
  if (opts.before) await page.evaluateOnNewDocument(opts.before);
  await page.goto(opts.url || URL, { waitUntil: 'load' });
  await new Promise(r => setTimeout(r, 150));
  return { browser, page, log, dir };
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function click(page, sel) { const el = await page.$(sel); if (!el) throw new Error('no element ' + sel); await el.click(); await sleep(40); }
module.exports = { open, sleep, click, URL, ROOT };
