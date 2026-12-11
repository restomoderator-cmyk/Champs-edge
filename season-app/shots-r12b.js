// Снимки круга 12, заход 2: сцены во весь экран, форма, газета, аналитика, телефон Малого.
// Запуск: node shots-r12b.js <папка> [фильтр]
const { chromium } = require('playwright'); const D = __dirname; const SH = process.argv[2] || '/tmp/r12b'; const F = process.argv[3] || ''; require('fs').mkdirSync(SH, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const open = async (N, extra, w, h) => { const c = await b.newContext({ viewport: { width: w || 393, height: h || 739 }, deviceScaleFactor: 1, hasTouch: true });
    await c.addInitScript(([N, extra]) => { window.__scenes = 1; if (localStorage.getItem('ce-season-mvp-3')) return; const d = {}, st = {}, rs = {}, pre = {}; for (let i = 1; i <= N; i++) { d[i] = true; st[i] = 2; rs[i] = 1; pre[i] = 1; }
      localStorage.setItem('ce-season-mvp-3', JSON.stringify(Object.assign({ v20: 1, la: 1, sound: false, done: d, stars: st, res: rs, pre: pre, role: 'F', num: '9', name: 'Лёва', values: ['Верность команде', 'Упорство', 'Радость игры'], core: true, taught: true, celeAsk: 1, trust: 2, room: 1, rep: 1, firstTop: true, scAll: 1, tips: { noise: 1, aim: 1, flow: 1, oneT: 1, mate: 1, mirror: 1, pxfame: 1, tone: 1, tone2: 1, tone3: 1 }, sc: {}, calmN: 3, life: {}, reset: { g: 'Стукнуть клюшкой по льду', w: 'Здесь' } }, N >= 20 ? { path1: { o: 'ПУТЬ ПРОЙДЕН', sc: 40 }, p2: { g: 2, gift: 5, mir: [1, 1, 1], anya: 0, kep: null, king: 0, sht: 0 } } : {}, N >= 40 ? { path2: { o: 'ПУТЬ ПРОЙДЕН', sc: 40 } } : {}, extra || {}))); }, [N, extra]);
    const p = await c.newPage(); p.on('pageerror', e => console.log('ОШИБКА', e.message)); await p.goto('file://' + D + '/test-next.html'); await p.waitForTimeout(500); return p; };
  const shot = async (p, n) => { const ov = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1); if (ov) console.log('СДВИГ ВБОК', n); await p.screenshot({ path: SH + '/' + n + '.png' }); };
  const want = n => !F || n.indexOf(F) >= 0;
  let p;
  const scene = async (N, k, i, n, w, h) => { if (!want(n)) return; p = await open(N, null, w, h); await p.evaluate(([k, i]) => window.__scr.scene(k, i), [k, i]); await p.waitForTimeout(900); await shot(p, n); await p.context().close(); };
  const dec = async (N, k, n, w, h, pick) => { if (!want(n)) return; p = await open(N, null, w, h); await p.evaluate((k) => { window.__scr.scene(k, 99); }, k); await p.waitForTimeout(400);
    await p.evaluate(() => { SCNEND_HOOK = 1; }).catch(() => {});
    await p.evaluate(() => window.__t.dec()); await p.waitForTimeout(700); await shot(p, n); if (pick) { await p.click('[data-act="choose"]'); await p.waitForTimeout(600); await shot(p, n + '-vybral'); } await p.context().close(); };
  module.exports = { open, shot, scene, dec };
  for (const [N, k, i, n, w, h] of [[5, '1b', 1, 'scena-1b-393'], [5, '2b', 0, 'scena-2b-393'], [5, '2a', 0, 'scena-2a-393'], [42, '41c', 1, 'scena-41c-402', 402, 758], [42, '42a', 0, 'scena-42a-402', 402, 758]]) await scene(N, k, i, n, w, h);
  const door = async (N, n, w, h, extra) => { if (!want(n)) return; p = await open(N, extra, w, h); const d = await p.$('.hdoor'); if (d) await d.click(); await p.waitForTimeout(800);
    for (let i = 0; i < 80 && !(await p.$('[data-act="choose"]')); i++) { const nx = (await p.$('#pro6b')) || (await p.$('[data-act="scn"]')); if (!nx) break; await nx.click().catch(() => {}); await p.waitForTimeout(320); }
    await p.waitForTimeout(500); await shot(p, n); const c = await p.$('[data-act="choose"]'); if (c) { await c.click(); await p.waitForTimeout(700); await shot(p, n + '-vybral'); } await p.context().close(); };
  await door(20, 'reshenie-21-393'); await door(20, 'reshenie-21-402', 402, 758);
  const ice = async (N, id, n) => { if (!want(n)) return; p = await open(N); await p.evaluate((id) => window.__scr.brief(id), id); await p.waitForTimeout(300);
    for (let i = 0; i < 90; i++) { if (await p.evaluate(() => !!document.getElementById('rink') && !!window.__mvp.g())) break; const go = await p.$('[data-act="go"]'); if (go) await go.click({ timeout: 800 }).catch(() => {}); else { let bs = await p.$$('button.opt'); if (!bs.length) bs = await p.$$('button.btn'); if (bs.length) await bs[0].click({ timeout: 800 }).catch(() => {}); } await p.waitForTimeout(160); }
    await p.evaluate(() => { const g = window.__mvp.g(); if (g) { g.pause = 0; g.pauseHold = false; g.pauseText = null; g.tipQ = []; g.tip = null; } }); await p.waitForTimeout(2500);
    await p.evaluate(() => { const g = window.__mvp.g(); if (g) { g.pause = 0; g.pauseHold = false; g.pauseText = null; g.tipQ = []; g.tip = null; g.msgT = 0; } }); await p.waitForTimeout(400);
    console.log(n, await p.evaluate(() => JSON.stringify((window.__mvp.g() || {}).kit))); await shot(p, n); await p.context().close(); };
  await ice(5, 6, 'forma-led-veter-match6'); await ice(25, 26, 'forma-led-zvezda-match26'); await ice(34, 35, 'forma-led-medvedica-match35'); await ice(44, 45, 'forma-led-stalevary-match45'); await ice(44, 47, 'forma-led-stalevary-match47');
  for (const [N, k, i, n] of [[44, '44a', 0, 'batya-trener-44a'], [47, '47a', 0, 'batya-trener-47a'], [25, '26a', 0, 'razdevalka-zvezda-26a'], [34, '35a', 0, 'razdevalka-medvedica-35a']]) await scene(N, k, i, n);
  for (const [N, n] of [[44, 'glavnyi-ekran-put3'], [25, 'glavnyi-ekran-put2']]) if (want(n)) { p = await open(N); await p.waitForTimeout(1200); await shot(p, n); await p.context().close(); }
  await b.close(); console.log('снимки в ' + SH);
})();
// отдельно: кадры заставок с телефоном (node shots-r12b.js <папка> telefon)
if (process.argv[3] === 'telefon') (async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 393, height: 739 }, deviceScaleFactor: 1 }); const p = await c.newPage(); await p.goto('file://' + D + '/test-next.html'); await p.waitForTimeout(500);
  for (const [n, si, bi, nm] of [[1, 4, 0, 'telefon-malogo-zastavka-1'], [2, 5, 0, 'telefon-malogo-zastavka-2']]) { const u = await p.evaluate(([n, si, bi]) => window.__scr.paint('reel', n, si, bi, 3), [n, si, bi]); require('fs').writeFileSync(SH + '/' + nm + '.png', Buffer.from(u.split(',')[1], 'base64')); }
  await b.close(); })();
