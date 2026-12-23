// Render one of the project's pages in headless Chrome and save a picture.
//   node tools/shoot.js <page.html> <outDir> <name> "<query string>" [width] [height]
// Prints the page's ready report and any errors. Needs `npm install` once, and Google Chrome or Chromium
// (set CHROME_PATH if it is not in a usual place). Do not pass --disable-gpu: the pages need WebGL.
const fs = require('fs');
const path = require('path');
let puppeteer;
try { puppeteer = require('puppeteer-core'); } catch (e) {
  try { puppeteer = require('puppeteer'); } catch (e2) { console.error('Run `npm install` in the repository root first.'); process.exit(1); }
}
const CHROME = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
].find((p) => p && fs.existsSync(p));

(async () => {
  const [pagePath, out, name, query, w, h] = process.argv.slice(2);
  if (!CHROME) { console.error('Chrome not found. Set CHROME_PATH to its executable.'); process.exit(1); }
  fs.mkdirSync(path.resolve(out), { recursive: true });
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--use-angle=default', '--enable-webgl', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 400)); });
  page.on('requestfailed', (r) => errors.push('failed: ' + r.url().slice(0, 140)));
  await page.setViewport({ width: Number(w) || 1440, height: Number(h) || 900 });
  await page.goto('file://' + path.resolve(pagePath) + (query ? '?' + query : ''), { waitUntil: 'load', timeout: 240000 });   // the page's scripts finish before load; the network never goes quiet on wide views
  await page.waitForFunction('window.__ready', { timeout: 240000 }).catch(() => errors.push('never became ready'));
  await new Promise((r) => setTimeout(r, Number(process.env.DELAY) || 1500));
  console.log(JSON.stringify(await page.evaluate(() => window.__ready)));
  await page.screenshot({ path: path.join(path.resolve(out), name + '.png') });
  console.log(errors.length ? errors.join('\n') : 'no page errors');
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
