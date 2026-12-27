// Проверка «блок при чистой линии» (27 декабря 2026): три расстановки из разбора тестов 19-26 декабря, в виде сверху и в нырке.
//   А. защитник стоит на линии прицела: линия красная, итог БЛОК
//   Б. защитник правее линии, линия его не задевает: линия чистая, блока нет
//   В. защитник сзади-сбоку вплотную к герою: линия чистая, блока нет
// И замер: нарисованная линия (от крюка клюшки к метке в воротах) совпадает с точкой, от которой считает игра, и с путём шайбы в полёте.
// Запуск: node blokcheck.js [папка для снимков]     DIR=папка со сборкой (season-next.html), по умолчанию эта
// Сборка: SEASON_GEO=0 SEASON_OUT=<папка> python3 build_next.py; DIR=<папка> node blokcheck.js
const { chromium } = require('/opt/node-tools/node_modules/playwright'); const fs = require('fs');
const D = process.env.DIR || __dirname, OUT = process.argv[2] || '', PAGE = 'file://' + D + '/season-next.html';
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let fail = 0, n = 0; function ck(name, ok, d) { n++; if (!ok) fail++; console.log((ok ? 'ok   ' : 'FAIL ') + name + (d && (!ok || process.env.V) ? ' :: ' + JSON.stringify(d) : '')); }
const done = {}, pre = {}; for (let i = 1; i <= 60; i++) { done[i] = true; pre[i] = { heat: 0 }; }
const BASE = { allm: true, lang: 'ru', mirTaught: true, oneTaught: true, sound: false, firstTop: true, done, stars: {}, role: 'F', num: '9', values: ['Смелость', 'Упорство', 'Радость игры'], core: true, trust: 1, room: 1, form: 1, rep: 1, fix: false, reset: { g: 'x', w: 'Здесь' }, life: {}, pre, v20: 1, la: 1, celeAsk: 1, cele: 'knee', numOk: 1, nofight: true, calmN: 3,
  tips: { coreBtn: 1, flow: 1, oneT: 1, mate: 1, mirror: 1, noise: 1, aim: 1, p20: 1, p21: 1, preb: 1, deke5: 1, night5: 1, pd5: 1, rew5: 1, prolog: 1 }, taught: true, dvIntro: false, dvBench: false, dvMem: false };
const SC = { A: [112, 180, 'А, защитник на линии'], B: [150, 180, 'Б, защитник правее линии'], C: [135, 318, 'В, защитник сзади-сбоку'] };
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const all = {};
  for (const dive of [false, true]) for (const sc of ['A', 'B', 'C']) {
    const tag = (dive ? 'нырок' : 'сверху') + ', ' + SC[sc][2] + ': ';
    const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2, locale: 'ru-RU' }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(PAGE); await p.evaluate(s => { localStorage.removeItem('ce-season-mvp-log-3'); localStorage.setItem('ce-season-mvp-3', s); }, JSON.stringify(Object.assign({}, BASE, { dive }))); await p.reload(); await p.waitForFunction(() => !!window.__mvp);
    if (await p.$('.hs[data-act="matches"]')) await p.click('.hs[data-act="matches"]'); await p.click('.node[data-act="match"][data-m="8"]');
    for (let i = 0; i < 60; i++) { if (await p.evaluate(() => !!document.getElementById('rink') && !!window.__mvp.g())) break; const b = await p.$('[data-act="go"], [data-act="decided"], [data-skip5], [data-act="choose"], [data-act="after"]'); if (b) await b.click().catch(() => {}); await p.waitForTimeout(150); }
    await p.waitForFunction(() => { const g = window.__mvp.g(); return g && g.puck.s === 'ready' && g.pause <= 0; }, null, { timeout: 30000 });
    const box = await p.evaluate(() => { const c = document.getElementById('rink'), r = c.getBoundingClientRect(); return { x: r.left + c.clientLeft, y: r.top + c.clientTop, w: c.clientWidth, h: c.clientHeight, ex: (c.width - 320) / 2 }; });
    const X = x => box.x + (x + box.ex) / (320 + 2 * box.ex) * box.w, Y = y => box.y + y / 470 * box.h; const cdp = await ctx.newCDPSession(p);
    // герой стоит в (140, 300), вратарь слева и не едет, голова холодная, один защитник стоит на месте
    await p.evaluate(d => { window.__fly = []; window.__keep = setInterval(() => { const g = window.__mvp.g(); if (!g) return; g.mg = Object.assign({}, g.mg, { speed: 0, mirror: false }); g.gx = 112; g.clock = 99; g.press = 0; g.rate = 0; g.heat = 0; g.px = 140; g.py = 300; g.vx = 0; g.vy = 0; g.ch = null; g.defs = [{ x: d[0], y: d[1], v: 0 }];
      const q = g.puck; if (q && q.s === 'fly') { const L = window.__fly; if (!L.length || L[L.length - 1][1] !== q.y) L.push([q.x, q.y]); } }, 1); }, SC[sc]);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: X(240), y: Y(380), id: 2 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: X(246), y: Y(405), id: 2 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: X(252), y: Y(410), id: 2 }] });
    await p.waitForTimeout(1600);
    const d = await p.evaluate(() => { const g = window.__mvp.g(), b = window.__pl.blok(); b.aimX = g.aimX; b.dive = !!(window.__dive && window.__dive.on && window.__dive.on()); return b; });
    if (OUT) await p.screenshot({ path: OUT + '/' + (dive ? 'dive' : 'top') + '_' + sc + '.png' });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [{ x: X(252), y: Y(410), id: 2 }] }); await p.waitForTimeout(800);
    const fly = await p.evaluate(() => window.__fly), sub = await p.evaluate(() => window.__mvp.g().sub || '');
    const res = await p.evaluate(() => window.__mvp.log().filter(r => r.e === 'miss' || r.e === 'goal').slice(-1).map(r => r.e + (r.kind ? ':' + r.kind : ''))[0] || '');
    const st = d.hook || d.s, tx = d.s[0] + Math.tan(d.a) * (d.s[1] - 84), f = y => st[0] + (tx - st[0]) * (st[1] - y) / (st[1] - 84), dev = fly.length ? Math.max(...fly.map(q => Math.abs(q[0] - f(q[1])))) : null;
    const red = !!d.lb, block = res === 'miss:block'; all[(dive ? 'd' : 't') + sc] = [red, res];
    console.log('     ' + tag + 'линия на экране от ' + st.map(Math.round) + ', игра считает от ' + d.s.map(Math.round) + ', метка x ' + Math.round(tx) + ', линия ' + (red ? 'красная' : 'чистая') + ', шайба ушла от линии не больше чем на ' + (dev == null ? 'нет полёта' : dev.toFixed(1)) + ', итог ' + res + (sub ? ' («' + sub + '»)' : ''));
    ck(tag + 'ошибок страницы нет' + (dive ? ', нырок включён' : ''), !errs.length && d.dive === dive, { errs, dive: d.dive });
    ck(tag + 'линия на экране начинается там же, откуда игра считает бросок', !!d.hook && Math.hypot(d.hook[0] - d.s[0], d.hook[1] - d.s[1]) < 0.5, { hook: d.hook, s: d.s });
    ck(tag + 'шайба летит по нарисованной линии (отклонение меньше 2 точек из 320)', sc === 'A' ? fly.length > 0 && dev < 2 : fly.length > 5 && dev < 2, { dev, n: fly.length });
    if (sc === 'A') ck(tag + 'линия красная и итог БЛОК, надпись про защитника на линии', red && block && /НА ЛИНИИ БРОСКА/.test(sub), { red, res, sub });
    else ck(tag + 'линия чистая и блока нет', !red && !block && res !== '', { red, res, sub });
    await ctx.close(); }
  for (const sc of ['A', 'B', 'C']) ck('расстановка ' + sc + ': в нырке то же предупреждение и тот же итог, что сверху', JSON.stringify(all['t' + sc]) === JSON.stringify(all['d' + sc]), [all['t' + sc], all['d' + sc]]);
  await br.close();
  console.log(fail ? 'БЛОК: НЕ ПРОШЛО ' + fail + ' из ' + n : 'БЛОК: ВСЁ В ПОРЯДКЕ (' + n + ' проверок)'); process.exit(fail ? 1 : 0);
})();
