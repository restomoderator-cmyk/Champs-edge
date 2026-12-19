// Снимки сцен сюжета на нужных фонах. Запуск: node snimki_scen.js <страница.html> <папка> [ключи через запятую]
// Игру не меняет. Страница: season-app/test-next.html или пробная копия с вшитыми фонами (proba_fonov.py).
const { chromium } = require('playwright');
const fs = require('fs'); const PAGE = process.argv[2], OUT = process.argv[3]; fs.mkdirSync(OUT, { recursive: true });
const KEYS = (process.argv[4] || '14a,27a,16c,35a,31b,7m,60d').split(',');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
  await c.addInitScript(() => { window.__scenes = 1; if (localStorage.getItem('ce-season-mvp-3')) return; const N = 60, d = {}, st = {}, rs = {}, pre = {}, sk = {};
    for (let i = 1; i <= N; i++) { d[i] = true; st[i] = 2; rs[i] = 1; pre[i] = 1; }
    localStorage.setItem('ce-season-mvp-3', JSON.stringify({ v20: 1, la: 1, sound: false, done: d, stars: st, res: rs, pre: pre, sk: sk, sc: {}, role: 'F', num: '9', name: 'Лёва', values: ['Верность команде', 'Упорство', 'Радость игры'], core: true, taught: true, fix: true, tips: {}, lang: 'ru' })); });
  const p = await c.newPage(); p.on('pageerror', e => { errs.push(e.message); console.log('ОШИБКА', e.message); });
  await p.goto('file://' + PAGE); await p.waitForTimeout(1200);
  for (const k of KEYS) { for (const i of [0, 2]) { try { await p.evaluate(([k, i]) => window.__scr.scene(k, i), [k, i]); await p.waitForTimeout(1500); await p.screenshot({ path: OUT + '/scena-' + k + '-' + i + '.png' }); console.log('снимок', k, i); } catch (e) { console.log('нет', k, e.message.slice(0, 200)); } } }
  console.log('ошибок', errs.length); await b.close();
})();
