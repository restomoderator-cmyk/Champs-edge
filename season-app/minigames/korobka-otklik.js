// Замер отклика на джойстик: node korobka-otklik.js. Сравнивает версию 4 (korobka-next-v4.js, korobka-all-v4.html) и нынешнюю. Кадр = 1/60 секунды настоящего времени.
// Без страницы: трогание с места, разворот на 180 градусов, остановка, от борта до борта. На странице (Playwright): сколько кадров от касания пальцем до начала движения Малого.
const path = require('path'); const MAIN = require.main === module;
function measure(file) { const K = require(file), G0 = K.geo();
  const mk = () => { const m = K.mk({ tier: 0, seed: 5, calm: 1, weather: 'clear' }), G = K.geo(), h = m.hero; m.tut = 1; m.ph = 'play'; m.pl.forEach((p, i) => { if (i) { p.x = 30 + i * 40; p.y = G.YT + 30; } }); K.take(m, m.pl[2], 'x'); h.x = 160; h.y = G.CY + 80; h.vx = h.vy = 0; return { m, G, h }; };
  const sp = h => Math.hypot(h.vx, h.vy); let r = {};
  { const { m, h } = mk(); for (let i = 0; i < 5; i++) K.step(m, 1 / 60); const x0 = h.x; m.inp.jx = 1; let a = 0, b = 0, top = 0; for (let i = 1; i <= 120; i++) { K.step(m, 1 / 60); if (!a && h.x - x0 > 0.5) a = i; top = Math.max(top, sp(h)); } const { m: m2, h: h2 } = mk(); m2.inp.jx = 1; for (let i = 1; i <= 120 && !b; i++) { K.step(m2, 1 / 60); if (sp(h2) >= top * 0.95) b = i; } r.start = a; r.full = b; r.top = top; }
  { const { m, h } = mk(); h.x = 80; m.inp.jx = 1; for (let i = 0; i < 40; i++) K.step(m, 1 / 60); m.inp.jx = -1; let a = 0, b = 0; const v0 = sp(h); for (let i = 1; i <= 120 && !b; i++) { K.step(m, 1 / 60); if (!a && h.vx < 0) a = i; if (h.vx <= -v0 * 0.95) b = i; } r.turn = a; r.turnFull = b; }
  { const { m, h } = mk(); h.x = 80; m.inp.jx = 1; for (let i = 0; i < 40; i++) K.step(m, 1 / 60); m.inp.jx = 0; const x0 = h.x; let a = 0; for (let i = 1; i <= 120 && !a; i++) { K.step(m, 1 / 60); if (sp(h) < 3) a = i; } r.stop = a; r.slide = h.x - x0; }
  { const { m, h, G } = mk(); h.x = G.XL + 8; m.inp.jx = 1; let a = 0; for (let i = 1; i <= 400 && !a; i++) { K.step(m, 1 / 60); if (h.x >= G.XR - 9) a = i; } r.cross = a / 60; }
  return r; }
async function page(file) { const { chromium } = require('playwright'); const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true }); await pg.goto('file://' + path.join(__dirname, file) + '?go=1&tier=0&calm=1&seed=3&tut=0&w=clear'); await pg.waitForTimeout(1600);
  const out = [];
  for (let n = 0; n < 8; n++) { await pg.evaluate(() => { const m = window.__run.m, G = window.KOR.geo(); m.tut = 1; m.ph = 'play'; m.pl.forEach((p, i) => { if (i) { p.x = 40 + i * 44; p.y = G.YT + 40; p.vx = p.vy = 0; } }); m.hero.x = 160; m.hero.y = G.CY + 60; m.hero.vx = m.hero.vy = 0; m.hero.commit = 0; window.KOR.take(m, m.pl[2], 'x'); window.__fr = []; window.__ev = 0; const f = () => { window.__fr.push([performance.now(), window.__run.m.hero.x]); if (window.__fr.length < 60) requestAnimationFrame(f); }; requestAnimationFrame(f); addEventListener('pointermove', () => { if (!window.__ev) window.__ev = performance.now(); }, { capture: true, once: true }); });
    await pg.waitForTimeout(120 + n * 7); const cdp = await pg.context().newCDPSession(pg); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 100, y: 600, id: 1 }] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 140, y: 600, id: 1 }] }); await pg.waitForTimeout(500);
    const r = await pg.evaluate(() => { const F = window.__fr, t = window.__ev, x0 = F[0][1]; let k = 0, mv = -1; for (let i = 0; i < F.length; i++) { if (F[i][0] < t) k = i; if (mv < 0 && F[i][0] >= t && Math.abs(F[i][1] - x0) > 0.3) mv = i; } return mv < 0 ? -1 : mv - k; }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await pg.waitForTimeout(80); out.push(r); }
  await b.close(); return out; }
async function all() { const L = [], f = (x, d = 2) => x.toFixed(d).replace('.', ','); const a = measure('./korobka-next-v4.js'), b = measure('./korobka-next.js');
  L.push('Отклик на джойстик, кадры по 1/60 с настоящего времени: версия 4 → версия 5');
  L.push('тронулся с места: ' + a.start + ' → ' + b.start + ' кадр; полная скорость: ' + a.full + ' → ' + b.full + ' кадров (скорость ' + Math.round(a.top) + ' → ' + Math.round(b.top * (require('./korobka-next.js').TEMPO || 1)) + ' точек в настоящую секунду)');
  L.push('разворот на 180 градусов: поехал обратно через ' + a.turn + ' → ' + b.turn + ' кадров, полная скорость обратно через ' + a.turnFull + ' → ' + b.turnFull);
  L.push('отпустил палец: встал через ' + a.stop + ' → ' + b.stop + ' кадров, проехал по инерции ' + f(a.slide, 1) + ' → ' + f(b.slide, 1) + ' точек');
  L.push('от борта до борта: ' + f(a.cross) + ' → ' + f(b.cross) + ' с');
  try { const p4 = await page('korobka-all-v4.html'), p5 = await page('korobka-all.html'); L.push('страница, от касания пальцем до первого кадра, где Малой сдвинулся (8 попыток): версия 4: ' + p4.join(' ') + '; версия 5: ' + p5.join(' ')); } catch (e) { L.push('страница: замер не удался: ' + e.message); }
  return { L, a, b }; }
if (MAIN) all().then(r => console.log(r.L.join('\n'))); module.exports = all;
