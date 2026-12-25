// Ручной обход волны 4Б: двор со строкой, «Буллит дня», «Играй за Штангу», режим мастера. Снимки в OUT.
// DIR=<папка со сборкой season-next.html> OUT=<папка> [VIEWS=phone,small,desk] [LANGS=ru,en] [DATE=2026-12-25T12:00:00] node look.js
const { chromium } = require('/opt/node-tools/node_modules/playwright'); const fs = require('fs');
const D = process.env.DIR || __dirname, OUT = process.env.OUT || require('path').join(require('os').tmpdir(), 'nyrok-volna4b'), PAGE = 'file://' + D + '/season-next.html';
const VIEWS = { phone: { w: 390, h: 844, dpr: 2, touch: true }, small: { w: 360, h: 640, dpr: 2, touch: true }, desk: { w: 1280, h: 800, dpr: 1, touch: false } };
const done = {}, pre = {}; for (let i = 1; i <= 60; i++) { done[i] = true; pre[i] = { heat: 0 }; }
const BASE = { allm: true, lang: 'ru', mirTaught: true, oneTaught: true, sound: false, firstTop: true, done, stars: {}, role: 'F', num: '9', values: ['Смелость', 'Упорство', 'Радость игры'], core: true, trust: 1, room: 1, form: 1, rep: 1, fix: false, reset: { g: 'x', w: 'Здесь' }, life: {}, pre, v20: 1, la: 1, celeAsk: 1, cele: 'knee', numOk: 1, nofight: true, calmN: 3,
  tips: { coreBtn: 1, flow: 1, oneT: 1, mate: 1, mirror: 1, noise: 1, aim: 1, p20: 1, p21: 1, preb: 1, deke5: 1, night5: 1, pd5: 1, rew5: 1, prolog: 1 }, taught: true, dvIntro: false, dvBench: false, dvMem: false };
fs.mkdirSync(OUT, { recursive: true });
(async () => { const br = await chromium.launch();
  for (const key of (process.env.VIEWS || 'phone,small,desk').split(',')) for (const lang of (process.env.LANGS || 'ru,en').split(',')) { const v = VIEWS[key];
    const ctx = await br.newContext({ viewport: { width: v.w, height: v.h }, hasTouch: v.touch, deviceScaleFactor: v.dpr }), p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
    await ctx.addInitScript(d => { window.__dv5Date = d; }, process.env.DATE || '2026-12-25T12:00:00');
    await p.goto(PAGE); await p.evaluate(s => { localStorage.clear(); localStorage.setItem('ce-season-mvp-3', s); }, JSON.stringify(Object.assign({}, BASE, { lang, dvPro: process.env.PRO === '1' })));
    await p.reload(); await p.waitForFunction(() => !!window.__mvp, null, { timeout: 30000 });
    const shot = n => p.screenshot({ path: OUT + '/' + key + '-' + lang + '-' + n + '.png' }), st = () => p.evaluate(() => window.__dv5.st()), wait = ms => p.waitForTimeout(ms);
    const box = async () => p.evaluate(() => { const r = document.getElementById('dv5c').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; });
    const drag = async (dx, hold, up) => { const b = await box(), x0 = b[0] + b[2] * 0.6, y0 = b[1] + b[3] * 0.8; await p.mouse.move(x0, y0); await p.mouse.down(); await p.mouse.move(x0 + dx * b[2] / 320 / 2, y0); await p.mouse.move(x0 + dx * b[2] / 320, y0); await wait(hold); if (up !== false) await p.mouse.up(); };
    await p.evaluate(() => window.__yard.go()); await wait(900); await shot('01-dvor');
    await p.click('#yddaily'); await wait(900); await shot('02-den-kartochka'); await p.click('[data-d="go"]'); await wait(1500); await drag(20, 900, false); await shot('03-den-pricel'); await p.mouse.up(); await wait(350); await shot('04-den-brosok'); await wait(600); await shot('05-den-itog-na-ldu'); await wait(1500); await shot('06-den-rezultat');
    await p.click('[data-d="train"]'); await wait(1600); await drag(-30, 300, false); await shot('07-trenirovka'); await p.click('#dv5x').catch(() => {}); await p.mouse.up(); await wait(300); await shot('08-trenirovka-posle'); await wait(2500); await shot('08b'); console.log(key, lang, 'день', JSON.stringify(await st()).slice(0, 400));
    if (await p.$('[data-d="exit"]')) await p.click('[data-d="exit"]'); else { await p.click('#dv5x'); await p.click('[data-d="exit"]'); } await wait(900); await shot('09-dvor-posle');
    await p.click('#ydpost'); await wait(900); await shot('10-shtanga-kartochka'); await p.click('[data-d="go"]'); await wait(900); await drag(-43, 700, false); await shot('11-shtanga-pricel'); await p.mouse.up(); await wait(450); await shot('12-shtanga-brosok'); await wait(500); await shot('13-shtanga-replika');
    await wait(1200); await p.click('#dv5x'); await wait(200); await shot('14-pauza'); await p.click('[data-d="resume"]');
    for (let i = 0; i < 9; i++) { await wait(900); await drag(i % 2 ? 43 : -43, 500 + i * 60); await wait(1700); } await wait(600); await shot('15-shtanga-konec'); console.log(key, lang, 'штанга', JSON.stringify(await st()).slice(0, 300), JSON.stringify(await p.evaluate(() => window.__dv5.store())), errs.slice(0, 3), await p.evaluate(() => window.__dive.err()));
    await ctx.close(); }
  await br.close(); })();
