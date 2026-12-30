// Кадры «было и стало»: шайба в финтах и празднование «показ на партнёра» (тест 29 декабря).
// node tools/pravki-29dec/finty_pokaz.js <папка сборки> <папка для кадров>
// Часы страницы ручные: кадр = 1/60 с, снимок делается между кадрами, поэтому отметки времени точные.
const { chromium } = require('/opt/node-tools/node_modules/playwright'); const fs = require('fs');
const DIR = process.argv[2], OUT = process.argv[3]; fs.mkdirSync(OUT, { recursive: true });
const hook = () => { const R = window.requestAnimationFrame.bind(window), C = window.cancelAnimationFrame.bind(window), P = performance.now.bind(performance); let man = false, t = 0, q = [], id = 1e6;
  performance.now = () => man ? t : P(); window.requestAnimationFrame = cb => { if (!man) return R(n => { if (man) q.push([++id, cb]); else cb(n); }); q.push([++id, cb]); return id; };
  window.cancelAnimationFrame = i => { if (i >= 1e6) q = q.filter(e => e[0] !== i); else C(i); };
  window.__man = () => { t = P(); man = true; }; window.__step = n => { for (let i = 0; i < n; i++) { t += 1000 / 60; const w = q; q = []; w.forEach(e => e[1](t)); } }; };
const done = {}; for (let i = 1; i <= 20; i++) done[i] = true;
const base = { allm: true, lang: 'ru', v20: 1, la: 1, sound: false, done, stars: {}, role: 'F', num: '9', values: ['Смелость', 'Упорство', 'Радость игры'], core: true, trust: 1, room: 1, form: 1, rep: 1, fix: false, reset: { g: 'x', w: 'Здесь' }, life: {}, pre: {}, celeAsk: 1, cele: 'point', celSeen: { point: 1, knee: 1 }, numOk: 1, nofight: true, calmN: 3, mirTaught: true, oneTaught: true, firstTop: true, taught: true, dvIntro: false, dvBench: false, dvMem: false,
  tips: { coreBtn: 1, flow: 1, oneT: 1, mate: 1, mirror: 1, noise: 1, aim: 1, p20: 1, p21: 1, preb: 1, deke5: 1, night5: 1, pd5: 1, rew5: 1, prolog: 1, know1: 1 } };
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }), meta = {}, errs = [];
  async function open(st) { const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }); await c.addInitScript(hook); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + DIR + '/season-next.html');
    await p.evaluate(s => localStorage.setItem('ce-season-mvp-3', s), JSON.stringify(Object.assign({}, base, st))); await p.reload(); await p.waitForFunction(() => !!window.__mvp); await p.waitForTimeout(500);
    if (await p.$('.hs[data-act="matches"]')) await p.click('.hs[data-act="matches"]'); await p.click('.node[data-act="match"][data-m="3"]');
    for (let i = 0; i < 60; i++) { if (await p.evaluate(() => !!document.getElementById('rink') && !!window.__mvp.g())) break; const q = await p.$('[data-act="go"], [data-act="decided"], [data-skip5], [data-act="choose"], [data-act="after"]'); if (q) await q.click().catch(() => {}); await p.waitForTimeout(150); }
    await p.waitForFunction(() => { const g = window.__mvp.g(); return g && g.puck.s === 'ready' && g.pause <= 0; }, null, { timeout: 30000 }); await p.waitForTimeout(1500);
    await p.evaluate(() => { window.__man(); const g = window.__mvp.g(); g.defs = []; g.ch = null; g.press = 0; g.rate = 0; g.heat = 0; g.clock = 99; g.tip = null; g.tipQ = []; g.fightDone = true; g.lesson = 9; g.mg = Object.assign({}, g.mg, { speed: 0 }); g.t = 3; g.puck = { s: 'ready' }; g.play = null; g.pause = 0; }); return [c, p]; }
  const step = (p, n) => p.evaluate(n => window.__step(n), n);
  for (const k of ['spin', 'fake']) { const [c, p] = await open({ deke: k }); await p.evaluate(() => { const g = window.__mvp.g(); g.px = 200; g.py = 330; g.breath = 1; g.dekeUsed = false; }); await step(p, 2);
    const r = await (await p.$('#rink')).boundingBox(), cw = await p.evaluate(() => document.getElementById('rink').width); await p.touchscreen.tap(r.x + (154 + cw - 320) * r.width / cw, r.y + 418 * r.height / 470); await step(p, 2);
    if (!await p.evaluate(() => !!window.__mvp.g().dkI)) { errs.push('финт не начался ' + k); await c.close(); continue; }
    await p.evaluate(() => { const g = window.__mvp.g(); g.dkI.sv = false; if (g.dkPre) g.dkPre.sv = false; }); const L = meta[k] = []; let i = 0;
    for (const u of k === 'spin' ? [0.86, 0.93, 0.985] : [0.87, 0.93, 0.985]) { for (let n = 0; n < 900 && await p.evaluate(u => { const q = window.__mvp.g().dkI; return q && q.t / q.D < u; }, u); n++) await step(p, 1);
      L.push(await p.evaluate(() => { const q = window.__mvp.g().dkI; return q ? { u: +(q.t / q.D).toFixed(3), x: +(q.plPk || q.pk)[0].toFixed(1), y: +(q.plPk || q.pk)[1].toFixed(1) } : null; })); await p.screenshot({ path: `${OUT}/${k}-${i++}.png` }); }
    for (let n = 0; n < 60 && !await p.evaluate(() => window.__mvp.g().puck.s === 'fly'); n++) await step(p, 1); L.push(await p.evaluate(() => { const g = window.__mvp.g(); return { fly: g.puck.x, vx0: g.puck.vx0 }; })); await p.screenshot({ path: `${OUT}/${k}-${i++}.png` });
    await step(p, 30); L.push(await p.evaluate(() => { const g = window.__mvp.g(); return { you: g.you, msg: g.msg }; })); await c.close(); }
  for (const kind of (process.env.KINDS || 'top,dive').split(',')) for (const cele of (process.env.CELE || 'point').split(',')) { const [c, p] = await open({ cele }), key = kind + '-' + cele;
    const r = await (await p.$('#rink')).boundingBox(), cw = await p.evaluate(() => document.getElementById('rink').width), X = x => r.x + (x + (cw - 320) / 2) * r.width / cw, Y = y => r.y + y * r.height / 470, cdp = await c.newCDPSession(p);
    await p.evaluate(() => { const g = window.__mvp.g(); g.px = 200; g.py = 300; g.gx = 112; }); await step(p, 3);
    if (kind === 'dive') { const S = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: X(x), y: Y(y), id: 2 }] }); await S('touchStart', 240, 380); await S('touchMove', 252, 405); await step(p, 70);
      await p.evaluate(() => { const g = window.__mvp.g(); g.gx = 112; g.breath = 1; }); await step(p, 1); await S('touchEnd'); await step(p, 1); await p.evaluate(() => { const g = window.__mvp.g(); if (g.puck.s === 'fly') g.puck.sure = true; }); }
    else await p.evaluate(() => { window.__mvp.g().puck = { s: 'fly', x: 180, y: 260, y0: 260, vx: 0, vy: -620, sure: true, open: true, top: true, breath: true, from: 200, pierce: 0, skip: 0 }; });
    let n = 0; for (; n < 200 && !await p.evaluate(() => !!window.__mvp.g().cele); n++) await step(p, 1);
    const L = meta[key] = { diveAtGoal: await p.evaluate(() => window.__dive.stat().s), fr: [] }; let end = -1, up = -1, ride = -1;
    for (let f = 0; f < 420; f++) { const s = await p.evaluate(() => { const g = window.__mvp.g(); return { a: g.cele ? g.celA : 0, D: g.celD, s: window.__dive.stat().s, c: !!g.cele, cn: !!g.cn, gt: g.t, fl: g.flow, gh: g.gheat }; }); if (up < 0 && s.s <= 0) up = f; if (end < 0 && s.a <= 0) end = f; if (!s.c && ride < 0) { ride = f; L.last = s; break; }
      if (f % 12 === 0 && f <= 204) { await p.screenshot({ path: `${OUT}/${key}-${String(f).padStart(3, '0')}.png` }); L.fr.push({ f, a: +s.a.toFixed(2), s: +s.s.toFixed(2), cn: s.cn }); } await step(p, 1); }
    Object.assign(L, { up: up / 60, end: end / 60, ride: ride / 60 }); await c.close(); }
  fs.writeFileSync(OUT + '/meta.json', JSON.stringify({ meta, errs }, null, 1)); console.log(JSON.stringify({ meta, errs })); await b.close(); })();
