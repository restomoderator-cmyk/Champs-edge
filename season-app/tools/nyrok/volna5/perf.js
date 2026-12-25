// Замер волны 5: скорость кадра упражнений «Холодная голова» и память за 30 входов и выходов (упражнения и экран вещей).
// DIR=<папка со сборкой season-next.html> [VIEWS=phone,small,desk] node perf.js
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const D = process.env.DIR || __dirname, PAGE = 'file://' + D + '/season-next.html';
const VIEWS = { phone: { w: 390, h: 844, dpr: 2, touch: true }, small: { w: 360, h: 640, dpr: 2, touch: true }, desk: { w: 1280, h: 800, dpr: 1, touch: false } };
const done = {}; for (let i = 1; i <= 20; i++) done[i] = true;
const BASE = { allm: true, lang: 'ru', sound: false, firstTop: true, done, stars: {}, role: 'F', num: '9', values: ['Смелость', 'Упорство', 'Радость игры'], core: true, v20: 1, la: 1, taught: true, calmN: 3, nightN: 1, tips: { prolog: 1 } };
(async () => { const br = await chromium.launch({ args: ['--js-flags=--expose-gc', '--enable-precise-memory-info'] });
  for (const key of (process.env.VIEWS || 'phone,small,desk').split(',')) { const v = VIEWS[key];
    const ctx = await br.newContext({ viewport: { width: v.w, height: v.h }, hasTouch: v.touch, deviceScaleFactor: v.dpr }), p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(PAGE); await p.evaluate(s => { localStorage.clear(); localStorage.setItem('ce-season-mvp-3', s); }, JSON.stringify(BASE)); await p.reload(); await p.waitForFunction(() => !!window.__mvp, null, { timeout: 30000 });
    const wait = ms => p.waitForTimeout(ms), mem = () => p.evaluate(() => { if (window.gc) { gc(); gc(); } return Math.round(performance.memory.usedJSHeapSize / 104857.6) / 10; });
    const fps = ms => p.evaluate(ms => new Promise(r => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < ms) requestAnimationFrame(f); else r(Math.round(n * 1000 / (performance.now() - t0))); }; requestAnimationFrame(f); }), ms);
    await p.evaluate(() => window.__yard.go()); await wait(900);
    for (const ex of ['breath', 'reset', 'critic']) { await p.click('#ydhead'); await wait(400); await p.click('[data-d="ex:' + ex + '"]'); await wait(1500); await p.evaluate(() => window.__dv6.perf(1)); await p.evaluate(() => window.__dv6.down());
      const f = await fps(4000), q = await p.evaluate(() => window.__dv6.perf()); await p.evaluate(() => window.__dv6.up()); console.log(key, ex, 'к/с', f, 'кадр упражнения, мс', q.ms.toFixed(2), 'худший', q.worst.toFixed(1), 'кадров', q.n); await p.evaluate(() => window.__dv6.close()); await wait(400); }
    const m = [];
    for (let i = 1; i <= 30; i++) { await p.evaluate(() => window.__dv6.open('menu')); await wait(120); await p.evaluate(e => window.__dv6.act('ex:' + e), ['breath', 'reset', 'critic'][i % 3]); await wait(350); await p.evaluate(() => window.__dv6.close()); await wait(80);
      await p.evaluate(() => window.__dv6.open('gear')); await wait(250); await p.evaluate(() => window.__dv6.close()); await wait(80); if (i === 5 || i === 15 || i === 30) m.push(await mem()); }
    console.log(key, '30 входов и выходов (упражнение и экран вещей): память после уборки мусора на 5-м, 15-м и 30-м, МБ:', m.join(', '), 'ошибок', errs.length, errs.slice(0, 2).join(' | '));
    await ctx.close(); }
  await br.close(); })();
