// Проверка выбора языка (17 декабря): сам по языку браузера, ?lang=, кнопка в настройках, запоминание.
// Запуск: node langcheck.js  (сборка season-next.html рядом; DIR=папка для другой сборки)
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const D = process.env.DIR || __dirname; const URL = 'file://' + D + '/season-next.html';
const CYR = /[А-Яа-яЁё]/; let fail = 0, n = 0;
function ok(c, name, d) { n++; if (!c) fail++; console.log((c ? 'ok   ' : 'FAIL ') + name + (c || !d ? '' : ' :: ' + d)); }
async function open(br, locale, q, auto) {
  const cx = await br.newContext({ locale, viewport: { width: 390, height: 844 } }); const p = await cx.newPage();
  if (auto) await p.addInitScript(() => { window.__langAuto = 1; });
  await p.goto(URL + (q || '')); await p.waitForTimeout(1500);
  return { cx, p, txt: async () => (await p.evaluate(() => document.body.innerText)).replace('РУССКИЙ', '') };
}
async function act(p, k) { await p.evaluate((k) => { const e = document.createElement('button'); e.setAttribute('data-act', k); e.style.display = 'none'; document.getElementById('app').appendChild(e); e.click(); }, k); }
(async () => {
  const br = await chromium.launch();
  let a = await open(br, 'en-US', '', 1); let t = await a.txt(); ok(!CYR.test(t), 'английский браузер: игра по-английски', t.slice(0, 80)); await a.cx.close();
  a = await open(br, 'ru-RU', '', 1); t = await a.txt(); ok(CYR.test(t), 'русский браузер: игра по-русски', t.slice(0, 80)); await a.cx.close();
  a = await open(br, 'de-DE', '', 1); t = await a.txt(); ok(!CYR.test(t), 'немецкий браузер: игра по-английски', t.slice(0, 80)); await a.cx.close();
  a = await open(br, 'ru-RU', '?lang=en', 1); t = await a.txt(); ok(!CYR.test(t), 'русский браузер и ?lang=en: по-английски', t.slice(0, 80)); await a.cx.close();
  a = await open(br, 'en-US', '?lang=ru', 1); t = await a.txt(); ok(CYR.test(t), 'английский браузер и ?lang=ru: по-русски', t.slice(0, 80));
  // кнопка в настройках и запоминание
  await act(a.p, 'settings'); await a.p.waitForTimeout(400);
  const b = await a.p.$('[data-act="tgl"][data-k="lang"]'); ok(!!b, 'в настройках есть кнопка языка');
  if (b) { await b.click(); await a.p.waitForTimeout(600); t = await a.txt(); ok(!CYR.test(t), 'после кнопки экран настроек по-английски', t.slice(0, 120));
    await a.p.goto(URL); await a.p.waitForTimeout(1500); t = await a.txt(); ok(!CYR.test(t), 'после перезагрузки язык запомнен (английский)', t.slice(0, 80));
    await act(a.p, 'settings'); await a.p.waitForTimeout(400); await a.p.click('[data-act="tgl"][data-k="lang"]'); await a.p.waitForTimeout(600); t = await a.txt(); ok(CYR.test(t), 'обратно на русский', t.slice(0, 80));
    await a.p.goto(URL); await a.p.waitForTimeout(1500); t = await a.txt(); ok(CYR.test(t), 'после перезагрузки язык запомнен (русский)', t.slice(0, 80)); }
  await a.cx.close(); await br.close();
  console.log(fail ? 'FAIL: ' + fail + ' из ' + n : 'PASS: выбор языка работает (' + n + ' проверок)'); process.exit(fail ? 1 : 0);
})();
