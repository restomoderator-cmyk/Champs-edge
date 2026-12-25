// Общая часть ручных замеров волны 4А: открывает сборку так же, как divecheck.js (копия его open()). DIR=<папка со сборкой season-next.html>, OUT=<папка снимков>
const { chromium } = require('/opt/node-tools/node_modules/playwright'); const fs = require('fs');
const D = process.env.DIR || __dirname, OUT = process.env.OUT || require('path').join(require('os').tmpdir(), 'nyrok-volna4a'), PAGE = 'file://' + D + '/season-next.html';
const ONLY = (process.env.ONLY || 'phone,small,desk,misc,head,w1,w2a,w2b,w3,det,perf').split(','), SHOTS = process.env.SHOTS === '1', MATCHES = (process.env.MATCHES || '3,7,12').split(',').map(Number);
fs.mkdirSync(OUT, { recursive: true });
let fail = 0, n = 0; const notes = [];
function ck(name, ok, d) { n++; if (!ok) fail++; console.log((ok ? 'ok   ' : 'FAIL ') + name + (d && (!ok || process.env.V) ? ' :: ' + (typeof d === 'string' ? d : JSON.stringify(d)) : '')); }
function note(t) { notes.push(t); console.log('     ' + t); }
const done = {}, pre = {}; for (let i = 1; i <= 60; i++) { done[i] = true; pre[i] = { heat: 0 }; }
const BASE = { allm: true, lang: 'ru', mirTaught: true, oneTaught: true, sound: false, firstTop: true, done, stars: {}, role: 'F', num: '9', values: ['Смелость', 'Упорство', 'Радость игры'], core: true, trust: 1, room: 1, form: 1, rep: 1, fix: false, reset: { g: 'x', w: 'Здесь' }, life: {}, pre, v20: 1, la: 1, celeAsk: 1, cele: 'knee', numOk: 1, nofight: true, calmN: 3,
  tips: { coreBtn: 1, flow: 1, oneT: 1, mate: 1, mirror: 1, noise: 1, aim: 1, p20: 1, p21: 1, preb: 1, deke5: 1, night5: 1, pd5: 1, rew5: 1, prolog: 1 }, taught: true, dvIntro: false, dvBench: false, dvMem: false };   // скамейка и вспышки памяти (волна 3) в прежних проверках выключены: их проверяет часть w3, а закон «тот же ввод» идёт с ними. Выход на лёд в начале матча (волна 2Б) в прежних проверках выключен: его проверяет часть w2b, а закон «тот же ввод» идёт с ним
const VIEWS = { phone: { w: 390, h: 844, dpr: 3, touch: true, name: 'телефон 390x844' }, small: { w: 360, h: 640, dpr: 2, touch: true, name: 'телефон 360x640' }, desk: { w: 1280, h: 800, dpr: 1, touch: false, name: 'компьютер 1280x800' } };

async function open(br, o) {
  o = o || {}; const v = o.view || VIEWS.phone;
  const ctx = await br.newContext({ viewport: { width: v.w, height: v.h }, hasTouch: !!v.touch, deviceScaleFactor: v.dpr || 1, locale: o.locale || 'ru-RU' });
  if (o.init) await ctx.addInitScript(o.init);
  const p = await ctx.newPage(), errs = [], cons = [], leaks = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => { let t; try { t = m.text(); } catch (e) { return; } if (t.indexOf('ENLEAK\t') === 0) { leaks.push(t.split('\t')[1]); return; } if ((m.type() === 'error' || m.type() === 'warning') && !/GPU stall due to ReadPixels|willReadFrequently/.test(t)) cons.push(m.type() + ': ' + t.slice(0, 200)); });
  await p.goto(PAGE);
  await p.evaluate(s => { localStorage.removeItem('ce-season-mvp-log-3'); localStorage.setItem('ce-season-mvp-3', s); }, JSON.stringify(Object.assign({}, BASE, o.state || {})));
  await p.reload(); await p.waitForFunction(() => !!window.__mvp, null, { timeout: 30000 });
  const cdp = await ctx.newCDPSession(p), pts = {}; let box = null;
  const T = { ctx, p, errs, cons, leaks, cdp, v };
  const send = type => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: Object.entries(pts).map(([id, q]) => ({ x: q.x, y: q.y, id: +id })) });
  T.box = async () => { box = await p.evaluate(() => { const c = document.getElementById('rink'); if (!c) return null; const r = c.getBoundingClientRect(); return { x: r.left + c.clientLeft, y: r.top + c.clientTop, w: c.clientWidth, h: c.clientHeight, ex: (c.width - 320) / 2 }; }); return box; };
  const X = x => box.x + (x + box.ex) / (320 + 2 * box.ex) * box.w, Y = y => box.y + y / 470 * box.h;
  // пальцы (на компьютере: мышь вместо правого пальца, стрелки вместо левого)
  T.down = async (id, x, y) => { if (!v.touch) { await p.mouse.move(X(x), Y(y)); await p.mouse.down(); return; } pts[id] = { x: X(x), y: Y(y) }; await send('touchStart'); };
  T.move = async (id, x, y) => { if (!v.touch) { await p.mouse.move(X(x), Y(y)); return; } if (!pts[id]) return; pts[id] = { x: X(x), y: Y(y) }; await send('touchMove'); };
  T.up = async id => { if (!v.touch) { await p.mouse.up(); return; } const q = pts[id]; if (!q) return; delete pts[id]; await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [{ x: q.x, y: q.y, id: +id }] }); };
  T.allUp = async () => { if (!v.touch) { await p.mouse.up().catch(() => {}); return; } for (const k of Object.keys(pts)) await T.up(k); };
  T.wait = ms => p.waitForTimeout(ms); T.G = (f, a) => p.evaluate(f, a);
  T.ready = () => p.waitForFunction(() => { const g = window.__mvp.g(); return g && document.getElementById('rink') && g.puck.s === 'ready' && g.pause <= 0; }, null, { timeout: 30000 });
  T.start = async id => { await T.allUp(); if (await p.$('#rink')) { await p.reload(); await p.waitForFunction(() => !!window.__mvp, null, { timeout: 30000 }); } if (await p.$('.hs[data-act="matches"]')) await p.click('.hs[data-act="matches"]'); await p.click(`.node[data-act="match"][data-m="${id}"]`);
    for (let i = 0; i < 60; i++) { if (await p.evaluate(() => !!document.getElementById('rink') && !!window.__mvp.g())) break; const b = await p.$('[data-act="go"], [data-act="decided"], [data-skip5], [data-act="choose"], [data-act="after"]'); if (b) await b.click().catch(() => {}); await T.wait(150); }
    await T.ready(); await T.box(); };
  T.freeze = () => T.G(() => { const g = window.__mvp.g(); g.mg = Object.assign({}, g.mg, { speed: 0, mirror: false }); g.gx = 112; g.defs = []; g.ch = null; g.clock = 99; g.press = 0; g.rate = 0; g.heat = 0; });
  T.stat = () => T.G(() => window.__dive ? Object.assign({ on: window.__dive.on(), err: window.__dive.err(), deep: window.__dive.deep() }, window.__dive.stat()) : null);
  T.until = (f, ms, a) => p.waitForFunction(f, a, { timeout: ms || 3000 }).then(() => true, () => false);
  // слой и холст матча: рамки на экране и размеры в точках
  T.rects = () => T.G(() => { const r = e => { if (!e) return null; const q = e.getBoundingClientRect(), cs = getComputedStyle(e), zk = e.offsetWidth ? q.width / e.offsetWidth : 1; return { x: q.left + e.clientLeft * zk, y: q.top + e.clientTop * zk, w: e.clientWidth, h: e.clientHeight, pw: e.width, ph: e.height, vis: cs.visibility, op: +cs.opacity, z: cs.zIndex, pe: cs.pointerEvents, ir: cs.imageRendering, par: e.parentNode && e.parentNode.id }; };
    return { rink: r(document.getElementById('rink')), gl: r(document.querySelector('.dive-gl')), hud: r(document.querySelector('.dive-hud')), n: document.querySelectorAll('.dive-gl').length }; });
  T.aligned = async () => { const r = await T.rects(); if (!r.rink || !r.gl || !r.hud) return { ok: false, r }; const d = q => Math.max(Math.abs(q.x - r.rink.x), Math.abs(q.y - r.rink.y), Math.abs(q.w - r.rink.w), Math.abs(q.h - r.rink.h)); const dd = Math.max(d(r.gl), d(r.hud));
    return { ok: dd <= 0.6 && r.gl.pw === r.rink.pw && r.gl.ph === r.rink.ph && r.hud.pw === r.rink.pw && r.hud.ph === r.rink.ph && r.n === 1, d: dd, r }; };
  T.aim = async (dx, ms) => { await T.down(2, 240, 380); await T.move(2, 240 + (dx || 0) / 2, 405); await T.move(2, 240 + (dx || 0), 410); if (ms) await T.wait(ms); };
  T.deep = () => T.until(() => { const s = window.__dive.stat(); return s.s >= 1 && s.phase === 'aim'; }, 3000);
  T.upView = ms => T.until(() => { const s = window.__dive.stat(); return s.s <= 0 && !s.phase; }, ms || 4000);
  T.shot = name => p.screenshot({ path: OUT + '/' + name + '.png' });
  // запись смены фаз нырка внутри страницы: короткую фазу опросом снаружи можно пропустить
  T.phStart = () => T.G(() => { window.__ph = []; if (window.__phOn) return; window.__phOn = 1; let last = null; const f = () => { const q = window.__dive.stat().phase; if (q !== last) { last = q; window.__ph.push(q || 'верх'); } requestAnimationFrame(f); }; requestAnimationFrame(f); });
  T.ph = () => T.G(() => window.__ph.join('>'));
  T.close = () => ctx.close();
  return T;
}


module.exports = { chromium, open, VIEWS, BASE, ck, note, fs, OUT, stats: () => ({ n, fail }) };
