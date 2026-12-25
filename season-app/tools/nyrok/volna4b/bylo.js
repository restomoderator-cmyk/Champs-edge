// Кадры «было» для листа волны 4Б: двор сборки волны 4А (в строке под двором одна кнопка «НОЧНОЙ КАТОК»). Новых режимов до волны не было совсем.
// Запуск: DIR=<папка со сборкой волны 4А, файл season-next.html> OUT=<папка кадров> node bylo.js
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const VIEWS = { phone: [390, 844, 3], small: [360, 640, 2], desk: [1280, 800, 1] };
(async () => { const br = await chromium.launch();
  for (const key of Object.keys(VIEWS)) { const v = VIEWS[key], ctx = await br.newContext({ viewport: { width: v[0], height: v[1] }, deviceScaleFactor: v[2], hasTouch: key !== 'desk' }), p = await ctx.newPage(); await p.goto('file://' + process.env.DIR + '/season-next.html');
    await p.evaluate(() => { const done = {}; for (let i = 1; i <= 60; i++) done[i] = true; localStorage.setItem('ce-season-mvp-3', JSON.stringify({ allm: true, lang: 'ru', done, taught: true, sound: false, role: 'F', num: '9' })); }); await p.reload(); await p.waitForFunction(() => !!window.__mvp);
    await p.evaluate(() => window.__yard.go()); await p.waitForTimeout(900); await p.screenshot({ path: process.env.OUT + '/volna4b-' + key + '-00-dvor-bylo.png' }); await ctx.close(); }
  await br.close(); })();
