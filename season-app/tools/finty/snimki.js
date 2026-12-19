// Снимки финтов (19.12.2026): на льду по нескольку кадров в середине движения и планшет финтов.
// node tools/finty/snimki.js <страница.html> <папка> [ширина высота] [ru|en]
// Время замораживается: requestAnimationFrame получает подставное время, кадр финта выставляется прямо (g.dkI.t).
const { chromium } = require('playwright'); const fs = require('fs');
const PAGE = process.argv[2], OUT = process.argv[3], VW = +(process.argv[4] || 390), VH = +(process.argv[5] || 844), LANG = process.argv[6] || 'ru';
fs.mkdirSync(OUT, { recursive: true });
const seed = ([k, lang]) => { try { const d = {}, r = {}, mr = {}, st = {}; for (let i = 1; i <= 16; i++) { d[i] = true; r[i] = 1; st[i] = 2; mr[i] = { w: 1, tops: 2, foc: 1, hot: 0, cooled: 2, you: 5, riv: 3 }; } const sc = {}; for (let i = 1; i <= 20; i++) ['a', 'p', 'b', 'c'].forEach(q => sc[i + q] = 1);
  if (!localStorage.getItem('ce-season-mvp-3')) localStorage.setItem('ce-season-mvp-3', JSON.stringify({ v20: 1, la: 1, lang: lang, sound: false, done: d, res: r, stars: st, mr: mr, role: 'F', num: '9', values: ['Спокойствие', 'Упорство', 'Смелость'], core: false, life: { 1: 1 }, calmN: 3, taught: true, fix: true, deke: k, tips: { aim: 1, coreBtn: 1, flow: 1, oneT: 1, night5: 1, iNight: 1, iFriend: 1, iLab: 1, iDklac: 1, iDkspin: 1, iDkfake: 1, prolog: 1, deke5: 1, mirror: 1, mate: 1, noise: 1, p20: 1, p21: 1, preb: 1, pd5: 1, rew5: 1 }, sc: sc, rep: 2, trust: 2, room: 1, pre: {}, hab: {} })); } catch (e) {}
  const R = window.requestAnimationFrame.bind(window); window.__fakeNow = null; window.requestAnimationFrame = (cb) => R((now) => cb(window.__fakeNow != null ? window.__fakeNow : now)); };
(async () => { const b = await chromium.launch(); const errs = []; const meta = [];
  async function mk(k) { const c = await b.newContext({ viewport: { width: VW, height: VH }, hasTouch: true, deviceScaleFactor: 1 }); await c.addInitScript(seed, [k, LANG]); const p = await c.newPage(); p.on('pageerror', e => errs.push(k + ': ' + e.message)); await p.goto('file://' + PAGE); await p.waitForTimeout(800); return [c, p]; }
  const act = (p, k, extra) => p.evaluate(([k, extra]) => { const e = document.createElement('button'); e.setAttribute('data-act', k); for (const a in (extra || {})) e.setAttribute(a, extra[a]); e.style.display = 'none'; (document.getElementById('app') || document.body).appendChild(e); e.click(); }, [k, extra]);
  // ---- планшет финтов
  for (const k of ['lac', 'spin', 'fake']) { const [c, p] = await mk(k);
    await p.evaluate(() => { window.__fakeNow = 1; }); await act(p, 'lab'); await p.waitForTimeout(500); await act(p, 'dekeprev', { 'data-k': k }); await p.waitForTimeout(400);
    const has = await p.evaluate(() => !!document.getElementById('labdk')); if (!has) { errs.push('нет планшета ' + k); await c.close(); continue; }
        const ts = { lac: [0.4, 1.3, 1.75, 2.05, 2.3, 2.45, 2.7, 2.9, 3.2], spin: [0.5, 1.15, 1.45, 1.75, 2.05, 2.3, 2.42, 2.6, 2.85], fake: [0.5, 0.95, 1.2, 1.45, 1.75, 1.95, 2.2, 2.45, 2.75] }[k];
    for (let i = 0; i < ts.length; i++) { await p.evaluate((t) => { window.__fakeNow = 1 + t * 1000; }, ts[i]); await p.waitForTimeout(120);
      const el = await p.$('#labdk'); await el.screenshot({ path: OUT + '/pad-' + k + '-' + i + '.png' }); const dk = await p.evaluate(() => { const d = window.__pl && window.__pl.dk && window.__pl.dk(); return d ? { fr: d.fr || '', pk: d.pk, on: d.on } : null; }); meta.push({ w: 'pad', k, i, t: ts[i], dk }); }
    await p.evaluate(() => { window.__fakeNow = 1 + 1.6 * 1000; }); await p.waitForTimeout(120); await p.screenshot({ path: OUT + '/pad-' + k + '-ekran.png' });
    await c.close(); }
  // ---- на льду
  const runs = (process.env.RUNS ? JSON.parse(process.env.RUNS) : [['lac', 260, 300], ['lac', 60, 300], ['spin', 60, 340], ['spin', 260, 340], ['fake', 160, 330]]);
  for (const [k, X, Y] of runs) { const [c, p] = await mk(k);
    await p.click('.hdoor').catch(() => {}); await p.waitForTimeout(400);
    for (let i = 0; i < 40; i++) { if (await p.evaluate(() => !!window.__mvp.g() && !!document.getElementById('rink'))) break; const sk = await p.$('[data-skip5]'); const btn = sk || (await p.$('.btn')) || (await p.$('.opt')); if (btn) await btn.click().catch(() => {}); await p.waitForTimeout(450); }
    let ok = false;
    for (let tr = 0; tr < 6 && !ok; tr++) {
      for (let i = 0; i < 100; i++) { const good = await p.evaluate(([X, Y]) => { const g = window.__mvp.g(); if (!g) return false; if (g.pause > 0) { g.pauseHold = false; g.pause = 0.01; } g.tip = null; g.tipQ = []; g.fightDone = true; g.lesson = 9; g.heat = 0; g.breath = 1; g.py = Y; g.px = X; g.vx = 0; g.vy = 0; g.playNext = null; g.dekeUsed = false; g.press = 0; if (g.t > g.segLen - 8) g.t = 3; return g.puck.s === 'ready' && g.pause <= 0 && !g.play && !g.fight && !g.so && !g.dk; }, [X, Y]); if (good) break; await p.waitForTimeout(100); }
      const r = await (await p.$('#rink')).boundingBox(), cw = await p.evaluate(() => document.getElementById('rink').width);
      await p.evaluate(([X, Y]) => { const t0 = performance.now(); (function f() { const g = window.__mvp.g(); if (g && !g.dkI && !g.dekeUsed) { if (g.pause > 0) { g.pauseHold = false; g.pause = 0.01; } g.tip = null; g.tipQ = []; g.heat = 0; g.breath = 1; g.px = X; g.py = Y; } if (performance.now() - t0 < 900) requestAnimationFrame(f); })(); }, [X, Y]); await p.waitForTimeout(60);
      await p.touchscreen.tap(r.x + (154 + (cw - 320)) * (r.width / cw), r.y + 418 * (r.height / 470)); await p.waitForTimeout(80);
      ok = await p.evaluate(() => !!window.__mvp.g().dkI); }
    if (!ok) { errs.push('финт на льду не начался: ' + k + ' ' + X + ' ' + JSON.stringify(await p.evaluate(() => { const g = window.__mvp.g(); return { no: g.dekeNo, why: g.dekeWhy, s: g.puck.s, pause: g.pause, tip: g.tip && (g.tip.h || g.tip.k || 1), heat: g.heat, br: g.breath, px: g.px, py: g.py, used: g.dekeUsed, lesson: g.lesson }; }))); await p.screenshot({ path: OUT + '/oshibka-' + k + '-' + X + '.png' }); await c.close(); continue; }
    const D = await p.evaluate(() => { window.__fakeNow = performance.now(); const q = window.__mvp.g().dkI; return { D: q.D, mv: q.mv || 0, mir: !!q.mir, side: q.side || 0 }; });
    const us = k === 'lac' ? [0.1, 0.35, 0.5, 0.62, 0.72, 0.8, 0.86, 0.92, 0.97] : [0.15, 0.35, 0.45, 0.55, 0.65, 0.75, 0.82, 0.9, 0.96];
    for (let i = 0; i < us.length; i++) {
      await p.evaluate((t) => { const g = window.__mvp.g(); if (g.dkI) g.dkI.t = t; window.__fakeNow += 16; }, us[i] * D.D); await p.waitForTimeout(140);
      const still = await p.evaluate(() => { const q = window.__mvp.g().dkI; const cv = document.getElementById('rink'), bb = cv.getBoundingClientRect(); return q ? { t: q.t, fr: q.plFr || '', pk: q.plPk, k: q.k, tf: q.plTf || null, cv: [cv.width, cv.height, bb.x, bb.y, bb.width, bb.height], px: window.__mvp.g().px, py: window.__mvp.g().py } : null; });
      await p.screenshot({ path: OUT + '/ice-' + k + '-' + X + '-' + i + '.png' }); meta.push({ w: 'ice', k, X, i, u: us[i], D, still }); }
    await c.close(); }
  fs.writeFileSync(OUT + '/meta.json', JSON.stringify({ errs, meta }, null, 1)); console.log('ошибок', errs.length, errs.slice(0, 5)); await b.close(); })();
