// Ручной обход волны 5: двор со строкой, «Холодная голова» (три упражнения), экран «Клюшка и краги», настройки. Снимки в OUT.
// DIR=<папка со сборкой season-next.html> OUT=<папка> [VIEWS=phone,small,desk] [LANGS=ru,en] [HANDS=0|1] node look.js
const { chromium } = require('/opt/node-tools/node_modules/playwright'); const fs = require('fs');
const D = process.env.DIR || __dirname, OUT = process.env.OUT || require('path').join(require('os').tmpdir(), 'nyrok-volna5'), PAGE = 'file://' + D + '/season-next.html';
const VIEWS = { phone: { w: 390, h: 844, dpr: 2, touch: true }, small: { w: 360, h: 640, dpr: 2, touch: true }, desk: { w: 1280, h: 800, dpr: 1, touch: false } };
const done = {}, pre = {}, res = {}; for (let i = 1; i <= 60; i++) { done[i] = true; pre[i] = { heat: 0 }; res[i] = i % 2; }
const BASE = { allm: true, lang: 'ru', mirTaught: true, oneTaught: true, sound: false, firstTop: true, done, res, stars: {}, role: 'F', num: '9', values: ['Смелость', 'Упорство', 'Радость игры'], core: true, trust: 1, room: 1, form: 1, rep: 1, fix: false, reset: { g: 'x', w: 'Здесь' }, life: {}, pre, v20: 1, la: 1, celeAsk: 1, cele: 'knee', numOk: 1, nofight: true, calmN: 3, nightN: 1,
  tips: { coreBtn: 1, flow: 1, oneT: 1, mate: 1, mirror: 1, noise: 1, aim: 1, p20: 1, p21: 1, preb: 1, deke5: 1, night5: 1, pd5: 1, rew5: 1, prolog: 1 }, taught: true, dvIntro: false, dvBench: false, dvMem: false };
fs.mkdirSync(OUT, { recursive: true });
(async () => { const br = await chromium.launch();
  for (const key of (process.env.VIEWS || 'phone,small,desk').split(',')) for (const lang of (process.env.LANGS || 'ru,en').split(',')) { const v = VIEWS[key];
    const ctx = await br.newContext({ viewport: { width: v.w, height: v.h }, hasTouch: v.touch, deviceScaleFactor: v.dpr }), p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(PAGE); await p.evaluate(s => { localStorage.clear(); localStorage.setItem('ce-season-mvp-3', s); }, JSON.stringify(Object.assign({}, BASE, { lang, dvHands: +(process.env.HANDS || 0) })));
    await p.reload(); await p.waitForFunction(() => !!window.__mvp, null, { timeout: 30000 });
    const shot = n => p.screenshot({ path: OUT + '/' + key + '-' + lang + '-' + n + '.png' }), st = () => p.evaluate(() => window.__dv6.st()), wait = ms => p.waitForTimeout(ms);
    const hold = async ms => { await p.evaluate(() => window.__dv6.down()); await wait(ms); }, up = () => p.evaluate(() => window.__dv6.up());
    await p.evaluate(() => window.__yard.go()); await wait(900); await shot('01-dvor');
    await p.click('#ydhead'); await wait(900); await shot('02-menu');
    // дышим
    await p.click('[data-d="ex:breath"]'); await wait(700); await shot('03-dyshim-nachalo'); await wait(900); await hold(1800); await shot('04-dyshim-vydoh'); await wait(1500); await up(); await wait(900); await shot('05-dyshim-vdoh'); await wait(2400);
    for (let i = 0; i < 4; i++) { await hold(3200); await up(); await wait(i < 3 ? 3300 : 900); } await shot('06-dyshim-holodnaya'); await wait(1500); await shot('07-dyshim-itog'); console.log(key, lang, 'дышим', JSON.stringify(await st()).slice(0, 300));
    // перезагрузка
    await p.click('[data-d="menu"]'); await wait(300); await p.click('[data-d="ex:reset"]'); await wait(900); await shot('08-reset-nachalo'); await wait(1500); await shot('09-reset-brosok'); await wait(900); await shot('10-reset-mimo'); await wait(900); await shot('11-reset-dvizhenie');
    await hold(120); await up(); await wait(200); await shot('12-reset-vydoh0'); await hold(800); await shot('13-reset-vydoh'); await wait(700); await shot('14-reset-slovo'); await up(); await wait(300); await shot('15-reset-zdes');
    for (let i = 0; i < 4; i++) { await wait(5200); await hold(100); await up(); await wait(150); await hold(1500); await up(); } await wait(2600); await shot('16-reset-itog'); console.log(key, lang, 'перезагрузка', JSON.stringify(await st()).slice(0, 300));
    // критик
    await p.click('[data-d="menu"]'); await wait(300); await p.click('[data-d="ex:critic"]'); await wait(900); await shot('17-kritik-nachalo'); await wait(3500); await shot('18-kritik-mysli'); await hold(1600); await shot('19-kritik-vydoh'); await wait(1500); await shot('20-kritik-uleteli'); await up();
    for (let i = 0; i < 5; i++) { await wait(5600); await hold(3200); await up(); } await wait(1200); await shot('21-kritik-pishet'); await wait(2500); await shot('22-kritik-itog'); console.log(key, lang, 'критик', JSON.stringify(await st()).slice(0, 300));
    await p.click('[data-d="exit"]'); await wait(900); await shot('23-dvor-posle');
    // настройки и вещи
    await p.evaluate(() => { window.__yard.close && window.__yard.close(); }); await p.evaluate(() => { const b = document.querySelector('#ydexit'); if (b) b.click(); }); await wait(500);
    await p.evaluate(() => { const b = document.querySelector('[data-act="settings"]'); if (b) b.click(); }); await wait(500); await p.evaluate(() => { const b = document.querySelector('[data-act="dv6gear"]'); if (b) b.scrollIntoView({ block: 'center' }); }); await wait(200); await shot('24-nastroyki');
    if (await p.$('[data-act="dv6gear"]')) { await p.click('[data-act="dv6gear"]'); await wait(1200); await shot('25-veshi'); await p.click('[data-g="s4"]'); await wait(500); await shot('26-veshi-zakryto'); await p.click('[data-g="s2"]'); await p.click('[data-g="g2"]'); await wait(500); await shot('27-veshi-nadeto'); await p.click('[data-g="s3"]'); await p.click('[data-g="g1"]'); await wait(500); await shot('28-veshi-nadeto2');
      console.log(key, lang, 'вещи', JSON.stringify(await st()).slice(0, 200), JSON.stringify(await p.evaluate(() => [window.__dv6.pick(), window.__dive.w5()]))); await p.click('#dv6x'); await wait(500); await shot('29-nastroyki-posle'); } else console.log(key, lang, 'НЕТ строки вещей в настройках');
    console.log(key, lang, 'ошибки', errs.slice(0, 3), await p.evaluate(() => window.__dive.err()));
    await ctx.close(); }
  await br.close(); })();
