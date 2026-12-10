// Снимки круга 7 (показатель характера наверху раздевалки): node shots-r7.js <папка> [ширина]
// Экран телефона 393x739 (или заданной ширины). Игру не меняет. Автопроверка тех же мест: charcheck.js
const { chromium } = require('playwright'); const D = __dirname; const OUT = (process.argv[2] || '/tmp/shots-r7') + '/'; const WD = +process.argv[3] || 393; const HT = +process.argv[4] || 739; require('fs').mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const open = async (N, extra) => { const c = await b.newContext({ viewport: { width: WD, height: HT }, deviceScaleFactor: 1, hasTouch: true });
    await c.addInitScript(([N, extra]) => { if (!localStorage.getItem('ce-season-mvp-3')) { const d = {}, st = {}, rs = {}, pre = {}; for (let i = 1; i <= N; i++) { d[i] = true; st[i] = 2; rs[i] = 1; pre[i] = 1; }
      localStorage.setItem('ce-season-mvp-3', JSON.stringify(Object.assign({ v20: 1, la: 1, sound: false, done: d, stars: st, res: rs, pre: pre, role: 'F', num: '9', values: ['Верность команде', 'Упорство', 'Радость игры'], core: true, taught: true, celeAsk: 1, trust: 2, room: 1, rep: 1, firstTop: true, scAll: 1, tips: { noise: 1, aim: 1, flow: 1, oneT: 1, mate: 1, mirror: 1, pxfame: 1 }, sc: {}, calmN: 3, life: {}, reset: { g: 'Стукнуть клюшкой по льду', w: 'Здесь' } }, N >= 20 ? { path1: { o: 'ПУТЬ ПРОЙДЕН', sc: 40 }, p2: { g: 2, gift: 5, mir: [1, 0, 1], anya: 0, kep: null, king: 0, sht: 0 } } : {}, extra || {}))); } }, [N, extra]);
    const p = await c.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto('file://' + D + '/test-next.html'); await p.waitForTimeout(900); return p; };
  const shot = async (p, n) => { await p.screenshot({ path: OUT + n + '.png' }); const o = await p.evaluate(() => { const r = e => { const q = e.getBoundingClientRect(); return [Math.round(q.left), Math.round(q.top), Math.round(q.right), Math.round(q.bottom)]; }; const out = { w: innerWidth, sw: document.documentElement.scrollWidth }; const hc = document.querySelector('.hcard'); if (hc) { out.card = r(hc); out.pips = [...hc.querySelectorAll('.hpips > *')].map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 14) + ':' + r(e).join(',')); } const dr = document.querySelector('.hdoor'); if (dr) out.door = r(dr); out.h = innerHeight; return out; }); console.log(n, JSON.stringify(o)); };
  const C = { c: 5, m: 1, b: 1 };
  let p = await open(8, { chr: C, chrK: 'c' }); await shot(p, '1-put1-kapitan');
  const el = await p.$('#hchr'); if (el) { await el.click(); await p.waitForTimeout(400); await shot(p, '3-opisanie'); await p.evaluate(() => { const s = document.getElementById('stage'); if (s) s.scrollTop = 9999; }); await p.waitForTimeout(200); await shot(p, '3-opisanie-niz'); }
  await p.context().close();
  p = await open(24, { chr: { c: 1, m: 1, b: 5 }, chrK: 'b' }); await shot(p, '2-put2-boec'); await p.context().close();
  p = await open(24, { chr: { c: 1, m: 5, b: 1 }, chrK: 'm', chrNew: 1, chrSeen: 1 }); await shot(p, '4-put2-smena-metka'); await p.context().close();
  p = await open(8, { chr: { c: 1, m: 5, b: 1 }, chrK: 'm', chrNew: 1, chrSeen: 1 }); await shot(p, '4-put1-smena-metka'); await p.context().close();
  p = await open(3, {}); await shot(p, '5-put1-bez-haraktera'); await p.context().close();
  p = await open(24, {}); await shot(p, '5-put2-bez-haraktera'); await p.context().close();
  p = await open(44, { chr: C, chrK: 'c', p3: {} }); await shot(p, '6-put3-kapitan'); await p.context().close();
  await b.close(); console.log('снимки в ' + OUT);
})();
