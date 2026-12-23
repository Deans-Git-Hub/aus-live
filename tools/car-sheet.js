// One car design from every side, on one sheet: front and rear three-quarter in a dark and a light paint, from
// above and behind, at eye level, the four flat views, and the far-away version. A design that looks right from
// the front can have a rail in the air or a bulging window behind, so look at all of it.
//   node tools/car-sheet.js <id> <outDir> ["also=../tools-cars-x/file.js"]
// Writes <outDir>/<id>-sheet.png and each view as <outDir>/<id>-<view>.png. Needs `npm install` once and Chrome.
const fs = require('fs');
const path = require('path');
let puppeteer;
try { puppeteer = require('puppeteer-core'); } catch (e) { console.error('Run `npm install` in the repository root first.'); process.exit(1); }
const CHROME = [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => p && fs.existsSync(p));
const [id, out, extra] = process.argv.slice(2);
if (!id || !out) { console.error('usage: node tools/car-sheet.js <id> <outDir> ["also=..."]'); process.exit(1); }
const DARK = '%231c1d20', LIGHT = '%23e9e9e6', BLUE = '%232a4a7a', RED = '%238f1f22';
const VIEWS = [
  ['front3-dark', `view=three&color=${DARK}`], ['rear3-dark', `view=rear3&color=${DARK}`], ['front3-light', `view=three&color=${LIGHT}`], ['rear3-light', `view=rear3&color=${LIGHT}`],
  ['above-rear', `cam=-5.2,6.5,3.4&color=${BLUE}`], ['above-front', `cam=5.2,6.5,-3.4&color=${RED}`], ['eye-front', `cam=7.4,1.5,-3.3&color=${RED}`], ['eye-rear', `cam=-7.4,1.5,3.3&color=${BLUE}`],
  ['side', `view=side&color=${LIGHT}`], ['top', `view=top&ppm=50&color=${BLUE}`], ['rear', `view=rear&color=${LIGHT}`], ['far-front3', `view=three&lod=1&color=${BLUE}`],
];
const W = 700, H = 460, COLS = 4;
(async () => {
  const dir = path.resolve(out); fs.mkdirSync(dir, { recursive: true });
  const page0 = 'file://' + path.resolve(__dirname, '../airport/cars/index.html');
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--use-angle=default', '--enable-webgl', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const errors = [];
  let report = null;
  for (const [name, q] of VIEWS) {
    const page = await browser.newPage();
    page.on('pageerror', (e) => errors.push(name + ': ' + e.message));
    await page.setViewport({ width: W, height: H });
    await page.goto(`${page0}?id=${id}&${q}${extra ? '&' + extra : ''}`, { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction('window.__ready', { timeout: 120000 }).catch(() => errors.push(name + ': never became ready'));
    await new Promise((r) => setTimeout(r, 900));
    report = report || (await page.evaluate(() => window.__ready));
    await page.screenshot({ path: path.join(dir, `${id}-${name}.png`) });
    await page.close();
  }
  const html = `<body style="margin:0;background:#222;display:grid;grid-template-columns:repeat(${COLS},${W}px);font:600 15px Helvetica,sans-serif">` +
    VIEWS.map(([name]) => `<div style="position:relative"><img src="${id}-${name}.png" width="${W}" height="${H}" style="display:block"><span style="position:absolute;right:8px;bottom:6px;color:#fff;background:rgba(0,0,0,.55);padding:2px 8px;border-radius:4px">${name}</span></div>`).join('') + '</body>';
  const sheet = path.join(dir, `${id}-sheet.html`);
  fs.writeFileSync(sheet, html);
  const page = await browser.newPage();
  await page.setViewport({ width: W * COLS, height: H * Math.ceil(VIEWS.length / COLS) });
  await page.goto('file://' + sheet, { waitUntil: 'load', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 600));
  await page.screenshot({ path: path.join(dir, `${id}-sheet.png`) });
  await browser.close();
  fs.unlinkSync(sheet);
  console.log(JSON.stringify(report));
  console.log(errors.length ? errors.join('\n') : 'no page errors');
  console.log(path.join(dir, `${id}-sheet.png`));
})().catch((e) => { console.error(e); process.exit(1); });
