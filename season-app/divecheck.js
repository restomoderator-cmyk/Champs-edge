// Проверка нырка камеры (25 декабря 2026) в настоящем Chromium: телефон 390x844 с касаниями, маленький телефон 360x640, компьютер 1280x800 с мышью.
// Что проверяет: слой лежит точно на холсте матча; вход, удержание, бросок, полёт шайбы и возврат; быстрый щелчок без нырка; два пальца; кнопки игры под слоем;
//   срыв прицела (отбор, сирена, пауза); гол и празднование; итог матча и повторный вход; поворот экрана и масштаб страницы; 25 нырков подряд без роста памяти видеокарты;
//   сброс рисунка видеокартой и возврат; игра без WebGL и со сломанным шейдером; выключатель в настройках; английская версия;
//   один и тот же записанный ввод с нырком и без даёт тот же матч (счёт, журнал, состояние, число случайных чисел); время кадра;
//   волна 1 «Голова от первого лица» (часть w1): ворота сжимаются и растут, свободный лёд, звук головы и пауза, внутренний критик и человечек с блокнотом, голос со скамейки,
//   «Стоп, дышим» внутри нырка (те же времена и тот же итог, что у тёмного экрана), полупрозрачные плашки, настройки (сила эффектов, только на полном фокусе, вибрация), английский.
// Запуск: node divecheck.js [папка для снимков]     DIR=папка со сборкой (season-next.html), по умолчанию эта
//   ONLY=phone,small,desk,det,perf,misc,head,w1,w2a   часть проверок (head: состояния головы в нырке, этап 2а; w1: волна 1; w2a: модели из Blender)     SHOTS=1 снять серии кадров (вход, прицел, бросок, гол, возврат)     MATCHES=3,7,12 матчи для обхода
// Сборка: SEASON_GEO=0 SEASON_OUT=<папка> python3 build_next.py; DIR=<папка> node divecheck.js
// Итог: строка «НЫРОК: ВСЁ В ПОРЯДКЕ» или список того, что не прошло; код выхода 1 при ошибках.
const { chromium } = require('/opt/node-tools/node_modules/playwright'); const fs = require('fs');
const D = process.env.DIR || __dirname, OUT = process.argv[2] || '/tmp/season-divecheck', PAGE = 'file://' + D + '/season-next.html';
const ONLY = (process.env.ONLY || 'phone,small,desk,misc,head,w1,w2a,det,perf').split(','), SHOTS = process.env.SHOTS === '1', MATCHES = (process.env.MATCHES || '3,7,12').split(',').map(Number);
fs.mkdirSync(OUT, { recursive: true });
let fail = 0, n = 0; const notes = [];
function ck(name, ok, d) { n++; if (!ok) fail++; console.log((ok ? 'ok   ' : 'FAIL ') + name + (d && (!ok || process.env.V) ? ' :: ' + (typeof d === 'string' ? d : JSON.stringify(d)) : '')); }
function note(t) { notes.push(t); console.log('     ' + t); }
const done = {}, pre = {}; for (let i = 1; i <= 60; i++) { done[i] = true; pre[i] = { heat: 0 }; }
const BASE = { allm: true, lang: 'ru', mirTaught: true, oneTaught: true, sound: false, firstTop: true, done, stars: {}, role: 'F', num: '9', values: ['Смелость', 'Упорство', 'Радость игры'], core: true, trust: 1, room: 1, form: 1, rep: 1, fix: false, reset: { g: 'x', w: 'Здесь' }, life: {}, pre, v20: 1, la: 1, celeAsk: 1, cele: 'knee', numOk: 1, nofight: true, calmN: 3,
  tips: { coreBtn: 1, flow: 1, oneT: 1, mate: 1, mirror: 1, noise: 1, aim: 1, p20: 1, p21: 1, preb: 1, deke5: 1, night5: 1, pd5: 1, rew5: 1, prolog: 1 }, taught: true };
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

// ---------- обход одного экрана: матчи, вход, бросок, срывы, итог ----------
async function viewRun(br, key) {
  const v = VIEWS[key], T = await open(br, { view: v }), tag = v.name + ': ';
  const st0 = await T.stat(); ck(tag + 'нырок включён по умолчанию, WebGL есть', st0 && st0.on === true, st0);
  for (const id of MATCHES) {
    await T.start(id); await T.freeze(); await T.wait(250);
    let s = await T.stat(); ck(tag + 'матч ' + id + ': сцена готова в первом кадре матча, без ошибок', s.ok && !s.err && s.warmMs > 0 && s.s === 0, s);
    let r = await T.rects(); ck(tag + 'матч ' + id + ': до нырка слой спрятан', !r.gl || r.gl.vis === 'hidden', r.gl);
        // вход
    await T.aim(30); const okDeep = await T.deep(); s = await T.stat(); ck(tag + 'матч ' + id + ': прицел начался, камера в голове', okDeep && s.deep, s);
    const al = await T.aligned(); ck(tag + 'матч ' + id + ': слой лежит точно на холсте матча', al.ok, al);
    r = al.r; ck(tag + 'матч ' + id + ': слой виден, не ловит нажатия, точки не размыты', r.gl && r.gl.vis === 'visible' && r.gl.op === 1 && r.gl.pe === 'none' && r.hud.pe === 'none' && r.gl.ir === r.rink.ir, r.gl);
    if (id === MATCHES[0]) {
      // два пальца: левый ведёт героя, пока камера в голове
      if (v.touch) { const x0 = await T.G(() => window.__mvp.g().px); await T.down(1, 80, 420); await T.move(1, 112, 420); await T.wait(450); const x1 = await T.G(() => window.__mvp.g().px); s = await T.stat(); ck(tag + 'два пальца: левый ведёт героя, нырок держится', x1 > x0 + 6 && s.phase === 'aim' && s.s >= 1, [x0, x1, s.phase]); await T.up(1); }
      // кнопка «Характер» нажимается сквозь слой
      if (v.touch) { await T.G(() => { const g = window.__mvp.g(); g.heat = 0.5; g.core = true; }); await T.down(3, 262, 418); await T.up(3); await T.wait(200); ck(tag + 'кнопка «Характер» нажимается во время нырка', await T.G(() => { const g = window.__mvp.g(); return g.core === false && g.heat === 0; })); s = await T.stat(); ck(tag + 'после кнопки нырок на месте', s.phase === 'aim', s.phase); }
    }
    // бросок, полёт, возврат
    await T.freeze(); const you0 = await T.G(() => window.__mvp.g().you);
    await T.until(() => window.__mvp.g().wasFull, 3000); await T.G(() => { const g = window.__mvp.g(); g.vx = 0; g.vy = 0; }); await T.phStart(); await T.wait(60);
    await T.up(2); const t0 = Date.now(), back = await T.until(() => /fly.*верх$/.test(window.__ph.join('>')), 6000), dt = Date.now() - t0, r2 = await T.rects(), ph = await T.ph();
    const you1 = await T.G(() => window.__mvp.g().you);
    ck(tag + 'матч ' + id + ': бросок от первого лица, шайба летит, камера возвращается', back && /^aim>fly>(hold>)?out>верх$/.test(ph) && r2.gl.vis === 'hidden' && r2.hud.vis === 'hidden' && dt < 3500, { ph, dt });
    if (id === MATCHES[0]) ck(tag + 'матч ' + id + ': гол засчитан как в виде сверху', you1 === you0 + 1, [you0, you1, await T.G(() => window.__mvp.log().slice(-4))]);
    await T.allUp(); await T.ready();
  }
  // быстрый щелчок: нырка нет
  await T.freeze(); let d0 = (await T.stat()).dives; await T.down(2, 240, 400); await T.up(2); await T.wait(500); let s = await T.stat();
  ck(tag + 'быстрый щелчок: бросок без нырка', s.dives === d0 && s.s === 0 && await T.G(() => { const L = window.__mvp.log(); for (let i = L.length - 1; i >= 0; i--) if (L[i].e === 'shot') return L[i].slap === true; return false; }), s);
  await T.ready();
  // промах: бросок во вратаря
  await T.freeze(); await T.G(() => { const g = window.__mvp.g(); g.gx = 138; }); await T.aim(0); await T.deep(); const m0 = await T.G(() => window.__mvp.log().filter(q => q.e === 'miss').length); await T.wait(300); await T.up(2);
  const missed = await T.until(a => window.__mvp.log().filter(q => q.e === 'miss').length > a, 2500, m0); const backM = await T.upView(4000); ck(tag + 'промах: камера возвращается', missed && backM, { missed, backM });
  await T.ready();
  // срыв: отбор (шайба ушла)
  await T.freeze(); await T.aim(10); await T.deep(); await T.G(() => { const g = window.__mvp.g(); g.puck = { s: 'in', t: 2.5 }; }); let up = await T.upView(1500); ck(tag + 'срыв прицела (шайбу отобрали): камера сразу наверх', up, await T.stat()); await T.allUp(); await T.ready();
  // срыв: сирена (конец периода)
  await T.freeze(); await T.aim(-10); await T.deep(); await T.G(() => { const g = window.__mvp.g(); g.t = g.segLen - 0.05; }); up = await T.upView(2500); s = await T.stat(); const pz = await T.G(() => { const g = window.__mvp.g(); return !!g && (g.pause > 0 || g.seg > 0); });
  ck(tag + 'сирена во время нырка: камера наверх, период сменился', up && pz, s); await T.allUp();
  for (let i = 0; i < 40; i++) { if (await T.G(() => { const g = window.__mvp.g(); return g && g.puck.s === 'ready' && g.pause <= 0; })) break; await T.down(3, 160, 220); await T.up(3); await T.wait(200); }
  // срыв: пауза кнопкой
  await T.ready(); await T.freeze(); await T.aim(12); await T.deep(); await T.p.evaluate(() => document.getElementById('pausebtn').click()); await T.wait(300); await T.allUp();
  let r = await T.rects(); ck(tag + 'пауза во время нырка: экран паузы открыт, слоя нет', !r.rink && (!r.gl || r.gl.vis === 'hidden') && !!(await T.p.$('.h1')), r);
  await T.p.click('[data-act="quitno"]'); await T.wait(400);
  await T.ready(); await T.box(); s = await T.stat(); ck(tag + 'после паузы камера наверху, матч идёт', s.s === 0 && !s.phase, s);
  await T.freeze(); await T.aim(8); let dp = await T.deep(); if (!dp) { await T.allUp(); await T.wait(300); await T.ready(); await T.freeze(); await T.aim(8); dp = await T.deep(); }   /* на медленной машине шайбу могли успеть отобрать: одна повторная попытка */ ck(tag + 'после паузы нырок снова работает', dp, [await T.stat(), await T.G(() => { const g = window.__mvp.g(); return [!!window.__mvp.pr(), g.puck.s, g.pause, !!g.calm, !!g.fight, g.seg, g.t]; })]); const al2 = await T.aligned(); ck(tag + 'после паузы слой снова точно на холсте', al2.ok, al2); await T.up(2); await T.upView(5000);
  // конец матча во время нырка, итог, повторный вход
  await T.ready(); await T.freeze(); await T.aim(5); await T.deep(); await T.G(() => { const g = window.__mvp.g(); g.seg = 2; g.you = g.riv + 2; g.t = g.segLen - 0.05; }); await T.wait(600); await T.allUp();
  let fin = false; for (let i = 0; i < 80 && !fin; i++) { fin = !!(await T.p.$('.final')); if (fin) break; if (await T.G(() => !!document.getElementById('rink'))) { await T.box(); await T.down(3, 160, 220); await T.up(3); await T.G(() => { const g = window.__mvp.g(); if (g && g.so) { g.so.you = 3; g.so.riv = 0; } }); } else { const b = await T.p.$('[data-act="go"], [data-act="after"], [data-skip5]'); if (b) await b.click().catch(() => {}); } await T.wait(250); }
  r = await T.rects(); ck(tag + 'итог матча: экран итога открыт, слоя на нём нет', fin && (!r.gl || r.gl.vis === 'hidden'), [fin, r.gl]);
  const again = await T.p.$('[data-act="again"], [data-act="replay"]'); if (again) { await again.click(); for (let i = 0; i < 40; i++) { if (await T.G(() => !!document.getElementById('rink') && !!window.__mvp.g())) break; const b = await T.p.$('[data-act="go"], [data-act="decided"], [data-skip5]'); if (b) await b.click().catch(() => {}); await T.wait(150); } await T.ready(); await T.box(); }
  else { for (let i = 0; i < 30; i++) { if (await T.p.$('.hs[data-act="matches"], .node[data-act="match"]')) break; const b = await T.p.$('[data-act="after"], [data-act="go"], [data-act="home"], [data-skip5], [data-act="choose"]'); if (b) await b.click().catch(() => {}); await T.wait(200); } await T.start(MATCHES[0]); }
  await T.freeze(); await T.aim(14); const re = await T.deep(), al3 = await T.aligned(); ck(tag + 'повторный вход в матч: нырок работает, слой на месте', re && al3.ok, al3); await T.up(2); await T.upView(5000);
  ck(tag + 'ошибок страницы и консоли нет', !T.errs.length && !T.cons.length, T.errs.concat(T.cons).slice(0, 5));
  await T.close();
}

// ---------- разное: поворот, масштаб, 25 нырков, сброс рисунка, без WebGL, выключатель, английский ----------
async function misc(br) {
  let T = await open(br, { view: VIEWS.phone }); const tag = 'разное: ';
  await T.start(3); await T.freeze();
  // счётчик того, что слой держит в видеокарте
  await T.aim(10); await T.deep();
  await T.G(() => { const gl = window.__dive.peek().gl, c = window.__glc = { tex: 0, buf: 0, fb: 0, rb: 0 }; [['Texture', 'tex'], ['Buffer', 'buf'], ['Framebuffer', 'fb'], ['Renderbuffer', 'rb']].forEach(q => { const cr = gl['create' + q[0]].bind(gl), de = gl['delete' + q[0]].bind(gl); gl['create' + q[0]] = function () { c[q[1]]++; return cr(); }; gl['delete' + q[0]] = function (o) { if (o) c[q[1]]--; return de(o); }; }); });
  // поворот экрана во время нырка
  await T.p.setViewportSize({ width: 844, height: 390 }); await T.wait(500); await T.box(); let al = await T.aligned(), s = await T.stat(); ck(tag + 'поворот экрана во время нырка: слой снова точно на холсте', al.ok && s.ok && !s.err, al); if (SHOTS) await T.shot('misc-povorot');
  await T.p.setViewportSize({ width: 390, height: 844 }); await T.wait(500); await T.box(); al = await T.aligned(); ck(tag + 'поворот обратно: слой точно на холсте', al.ok, al); await T.allUp(); await T.upView(5000); await T.ready();
  // масштаб страницы
  await T.G(() => { document.body.style.zoom = '1.25'; window.dispatchEvent(new Event('resize')); }); await T.wait(300); await T.box(); await T.freeze(); await T.aim(10); await T.deep(); al = await T.aligned(); ck(tag + 'масштаб страницы 125%: слой точно на холсте', al.ok, al);
  await T.allUp(); await T.upView(5000); await T.G(() => { document.body.style.zoom = ''; window.dispatchEvent(new Event('resize')); }); await T.wait(300); await T.box(); await T.ready();
  // 25 нырков подряд: текстуры, буферы, память
  const res0 = await T.G(() => Object.assign({}, window.__glc)), mem0 = await T.G(() => performance.memory ? performance.memory.usedJSHeapSize : 0); let res5 = null, spr5 = 0, worst = 0;
  for (let i = 0; i < 25; i++) { await T.ready(); await T.freeze(); await T.G(() => window.__dive.reset()); await T.aim((i % 5 - 2) * 14); await T.deep(); await T.wait(120); if (i % 3 === 0) { await T.up(2); } else { await T.G(() => { const g = window.__mvp.g(); g.puck = { s: 'in', t: 0.5 }; }); await T.allUp(); } await T.upView(5000); worst = Math.max(worst, (await T.stat()).worst); if (i === 4) { res5 = await T.G(() => Object.assign({}, window.__glc)); spr5 = (await T.stat()).spr; } }
  const res25 = await T.G(() => Object.assign({}, window.__glc)), mem1 = await T.G(() => performance.memory ? performance.memory.usedJSHeapSize : 0); s = await T.stat();
  ck(tag + '25 нырков: текстур и буферов в видеокарте не прибавляется', res25.tex - s.spr === res5.tex - spr5 && res25.buf === res5.buf && res25.fb === res5.fb && res25.rb === res5.rb && s.spr < 120, { res0, res5, spr5, res25, spr: s.spr });
  note('25 нырков: кадров игроков в видеокарте ' + s.spr + ', текстур сверх начала ' + (res25.tex - res0.tex) + ', память страницы ' + (mem0 / 1048576).toFixed(1) + ' → ' + (mem1 / 1048576).toFixed(1) + ' МБ, худший кадр слоя ' + worst.toFixed(1) + ' мс');
  ck(tag + '25 нырков: нырок всё ещё работает, ошибок нет', s.ok && !s.err && !T.errs.length, [s, T.errs]);
  // вкладку свернули во время нырка
  await T.ready(); await T.freeze(); await T.aim(10); await T.deep(); await T.G(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); }); await T.wait(400);
  await T.G(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); }); await T.wait(600); await T.allUp(); for (let i = 0; i < 30; i++) { if (await T.G(() => { const g = window.__mvp.g(); return g && g.pause <= 0 && !g.calm; })) break; await T.down(3, 160, 220); await T.wait(60); await T.up(3); await T.wait(200); }
  const upV = await T.upView(6000); s = await T.stat(); ck(tag + 'вкладку свернули и вернули во время нырка: без ошибок, камера возвращается', upV && s.ok && !s.err && !T.errs.length, [s, T.errs]);
  // видеокарта сбросила рисунок
  await T.ready(); await T.freeze(); await T.aim(10); await T.deep();
  await T.G(() => { const gl = window.__dive.peek().gl; window.__lose = gl.getExtension('WEBGL_lose_context'); window.__lose.loseContext(); }); await T.wait(400); s = await T.stat(); let r = await T.rects(); const gT0 = await T.G(() => window.__mvp.g().T); await T.wait(250); const prl = await T.G(a => window.__mvp.g().T > a + 0.1, gT0);
  ck(tag + 'сброс рисунка видеокартой во время нырка: слой спрятан, матч идёт в виде сверху', s.lost === 1 && !s.ok && r.gl.vis === 'hidden' && prl && !T.errs.length, [s.lost, s.ok, r.gl.vis, prl, T.errs]);
  await T.up(2); await T.wait(900); await T.G(() => window.__lose.restoreContext()); await T.wait(500); await T.ready(); await T.freeze(); await T.aim(10); const reD = await T.deep(); s = await T.stat(); al = await T.aligned();
  ck(tag + 'рисунок вернули: нырок снова работает', reD && s.ok && al.ok && !T.errs.length, [s, T.errs]); if (SHOTS) await T.shot('misc-posle-sbrosa'); await T.allUp(); await T.upView(5000);
  ck(tag + 'ошибок страницы и консоли нет', !T.errs.length && !T.cons.length, T.errs.concat(T.cons).slice(0, 5));
  await T.close();
  // буллиты: нырок работает и там (решено по кадрам: табло сверху, вратарь и ворота крупно)
  T = await open(br, { view: VIEWS.phone }); await T.start(3); await T.freeze(); await T.G(() => { const g = window.__mvp.g(); g.seg = 3; g.you = g.riv; g.t = g.segLen - 0.05; });
  let so = false; for (let i = 0; i < 90 && !so; i++) { so = await T.G(() => { const g = window.__mvp.g(); return !!(g && g.so && g.puck.s === 'ready' && g.pause <= 0); }); if (so) break; if (await T.p.$('#rink')) { await T.box(); await T.down(3, 160, 220); await T.up(3); } await T.wait(250); }
  await T.box(); await T.aim(14); const soD = await T.deep(), soA = await T.aligned(); if (SHOTS) await T.shot('misc-bullit'); await T.phStart(); await T.wait(60); await T.up(2); const soB = await T.until(() => /верх$/.test(window.__ph.join('>')) && window.__ph.length > 1, 6000);
  ck(tag + 'буллиты: нырок на прицеле, слой на месте, после броска камера возвращается, ошибок нет', so && soD && soA.ok && soB && !T.errs.length && !T.cons.length, { so, soD, soB, ph: await T.ph(), e: T.errs.concat(T.cons).slice(0, 3) }); await T.close();
  // выключатель в настройках
  T = await open(br, { view: VIEWS.phone });
  await T.p.evaluate(() => { const e = document.createElement('button'); e.setAttribute('data-act', 'settings'); e.style.display = 'none'; document.getElementById('app').appendChild(e); e.click(); });
  let bt = await T.p.$('[data-act="tgl"][data-k="dive"]'), tx = bt ? await bt.textContent() : ''; ck(tag + 'настройки: есть строка «Нырок камеры», включён', /НЫРОК КАМЕРЫ: ВКЛЮЧЁН/.test(tx), tx);
  if (bt) await bt.click(); await T.wait(150); bt = await T.p.$('[data-act="tgl"][data-k="dive"]'); tx = bt ? await bt.textContent() : ''; ck(tag + 'настройки: нажатие выключает и запоминает', /НЫРОК КАМЕРЫ: ВЫКЛЮЧЕН/.test(tx) && await T.G(() => window.__mvp.s().dive === false && JSON.parse(localStorage.getItem('ce-season-mvp-3')).dive === false), tx);
  if (SHOTS) await T.shot('misc-nastrojki');
  await T.p.click('[data-act="home"]'); await T.start(3); await T.freeze(); await T.aim(10); await T.wait(900); let s2 = await T.stat(); r = await T.rects();
  ck(tag + 'нырок выключен: прицел в виде сверху, слой не создаётся', s2.on === false && s2.dives === 0 && !r.gl && await T.G(() => !!window.__mvp.pr()), s2); await T.up(2); await T.wait(900);
  ck(tag + 'нырок выключен: бросок прошёл как раньше, ошибок нет', await T.G(() => window.__mvp.log().some(q => q.e === 'shot')) && !T.errs.length, T.errs); await T.close();
  // без WebGL
  T = await open(br, { view: VIEWS.phone, init: () => { const g0 = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t) { if (/webgl/.test(t)) return null; return g0.apply(this, arguments); }; } });
  await T.p.evaluate(() => { const e = document.createElement('button'); e.setAttribute('data-act', 'settings'); e.style.display = 'none'; document.getElementById('app').appendChild(e); e.click(); });
  tx = await T.p.evaluate(() => document.getElementById('app').innerText); ck(tag + 'без WebGL: в настройках сказано, что нырок недоступен', /НЫРОК КАМЕРЫ: НЕДОСТУПЕН/.test(tx), tx.slice(0, 80));
  await T.p.click('[data-act="home"]'); await T.start(3); await T.freeze(); await T.aim(10); await T.wait(700); s2 = await T.stat(); await T.up(2); await T.wait(900);
  ck(tag + 'без WebGL: матч идёт как раньше, молча', s2.on === false && await T.G(() => window.__mvp.log().some(q => q.e === 'shot')) && !T.errs.length && !T.cons.length, [s2, T.errs, T.cons]); await T.close();
  // шейдер не собрался (плохая видеокарта)
  T = await open(br, { view: VIEWS.phone, init: () => { const g0 = WebGLRenderingContext.prototype.getShaderParameter; WebGLRenderingContext.prototype.getShaderParameter = function (s, q) { if (q === this.COMPILE_STATUS) return false; return g0.apply(this, arguments); }; } });
  await T.start(3); await T.freeze(); await T.aim(10); await T.wait(700); s2 = await T.stat(); r = await T.rects(); await T.up(2); await T.wait(900);
  ck(tag + 'шейдер не собрался: нырок молча выключился, матч идёт в виде сверху', !s2.ok && s2.s === 0 && (!r.gl || r.gl.vis === 'hidden') && await T.G(() => window.__mvp.log().some(q => q.e === 'shot')) && !T.errs.length, [s2, T.errs]); await T.close();
  // английская версия
  T = await open(br, { view: VIEWS.phone, state: { lang: 'en' }, locale: 'en-US' });
  await T.p.evaluate(() => { const e = document.createElement('button'); e.setAttribute('data-act', 'settings'); e.style.display = 'none'; document.getElementById('app').appendChild(e); e.click(); }); await T.wait(300);
  bt = await T.p.$('[data-act="tgl"][data-k="dive"]'); tx = bt ? await bt.textContent() : ''; ck(tag + 'английский: строка настроек переведена', /CAMERA DIVE: ON/.test(tx) && !/[А-Яа-яЁё]/.test(tx), tx);
  if (bt) { await bt.click(); await T.wait(200); bt = await T.p.$('[data-act="tgl"][data-k="dive"]'); tx = bt ? await bt.textContent() : ''; ck(tag + 'английский: выключенная строка переведена', /CAMERA DIVE: OFF/.test(tx) && !/[А-Яа-яЁё]/.test(tx), tx); await bt.click(); await T.wait(200); }
  await T.p.click('[data-act="home"]'); await T.start(3); await T.freeze(); await T.G(() => { const g = window.__mvp.g(); g.heat = 0.7; }); await T.aim(10); await T.deep(); await T.wait(500); if (SHOTS) await T.shot('misc-en'); await T.up(2); await T.upView(5000);
  ck(tag + 'английский: во время нырка на льду нет русских букв', !T.leaks.length && !T.errs.length, T.leaks.slice(0, 5).concat(T.errs)); await T.close();
}

// ---------- один и тот же записанный ввод с нырком и без ----------
const VCLOCK = () => {
  // виртуальные часы и свой счётчик случайных чисел: кадры идут только по команде __step
  let vt = 1000, q = [], id = 0, seed = 20261225; const d0 = 1798000000000;
  window.__rndN = 0; Math.random = function () { window.__rndN++; seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  performance.now = function () { return vt; }; Date.now = function () { return d0 + Math.floor(vt); };
  window.requestAnimationFrame = function (f) { q.push([++id, f]); return id; };
  window.cancelAnimationFrame = function (i) { q = q.filter(function (e) { return e[0] !== i; }); };
  let tm = []; window.setTimeout = function (f, ms) { const a = [].slice.call(arguments, 2); tm.push([vt + (ms || 0), f, a, ++id]); return id; };
  window.clearTimeout = function (i) { tm = tm.filter(function (e) { return e[3] !== i; }); };
  window.__step = function (n, each) { for (let k = 0; k < n; k++) { vt += 1000 / 60; const due = tm.filter(function (e) { return e[0] <= vt; }); tm = tm.filter(function (e) { return e[0] > vt; }); due.forEach(function (e) { try { e[1].apply(null, e[2]); } catch (x) {} });
    if (each) each(k); const c = q; q = []; c.forEach(function (e) { e[1](vt); }); } };
};
async function detRun(br, dive, frames, mid, opt) {
  opt = opt || {}; const T = await open(br, { view: { w: 390, h: 844, dpr: 1, touch: true }, init: VCLOCK, state: Object.assign({ dive: dive, nofight: false }, opt.state || {}) }), p = T.p;
  await p.evaluate(() => window.__step(30)); if (await p.$('.hs[data-act="matches"]')) await p.click('.hs[data-act="matches"]'); await p.evaluate(() => window.__step(10));
  await p.click(`.node[data-act="match"][data-m="${mid}"]`); await p.evaluate(() => window.__step(10));
  for (let i = 0; i < 30 && !(await p.evaluate(() => !!window.__mvp.g() && !!document.getElementById('rink'))); i++) { const b = await p.$('[data-act="go"], [data-act="decided"], [data-skip5], [data-act="after"]'); if (b) await b.click().catch(() => {}); await p.evaluate(() => window.__step(10)); }
  const res = await p.evaluate(([frames, long]) => {
    const cv = () => document.getElementById('rink'), snap = []; let dives = 0, was = false, calmIn = 0, wasC = false, calms = 0, wasG = false, crit = null; const CY = long ? 280 : 200;
    const ev = (type, id, x, y) => { const c = cv(); if (!c) return; const r = c.getBoundingClientRect(); c.dispatchEvent(new PointerEvent(type, { pointerId: id, clientX: r.left + x / 320 * r.width, clientY: r.top + y / 470 * r.height, bubbles: true, cancelable: true, pointerType: 'touch' })); };
    // запись ввода, одна и та же в обоих прогонах: цикл 200 кадров. Левый палец водит героя, правый целится разное время и в разные стороны, раз в цикл быстрый щелчок, касание по центру закрывает карточки
    const each = k => { const c = k % CY, n = Math.floor(k / CY), g = window.__mvp.g(); if (!g || !cv()) return;
      if (c === 2) ev('pointerdown', 11, 80, 420); if (c > 2 && c < 150 && c % 4 === 0) ev('pointermove', 11, 80 + 26 * Math.sin(n * 1.3 + c / 40), 420 - 22 * Math.cos(n * 0.7 + c / 55)); if (c === 150) ev('pointerup', 11, 80, 420);
      const hold = long ? 40 + (n * 61) % 200 : 30 + (n * 37) % 90, off = ((n * 53) % 90) - 45;   /* long: правый палец держит до четырёх секунд, чтобы «Стоп, дышим» можно было довести до конца */
      if (c === 20) ev('pointerdown', 12, 240, 380); if (c > 20 && c < 20 + hold && c % 3 === 0) ev('pointermove', 12, 240 + off * Math.min(1, (c - 20) / 20), 395); if (c === 20 + hold) ev('pointerup', 12, 240 + off, 395);
      if (c === 160) ev('pointerdown', 13, 160, 220); if (c === 163) ev('pointerup', 13, 160, 220);
      if (c === 175) ev('pointerdown', 14, 250, 300); if (c === 180) ev('pointerup', 14, 250, 300);
      const d = window.__dive && window.__dive.stat().s > 0.5; if (d && !was) dives++; was = !!d; const ci = !!(window.__dive && window.__dive.calmIn()); if (ci && !wasC) calmIn++; wasC = ci; const cg = !!(g.calm && g.calm.mode !== 'back'); if (cg && !wasG) calms++; wasG = cg; if (g.crit) crit = [g.crit.n, g.crit.off];
      if (k % 20 === 0) snap.push([k, +g.px.toFixed(3), +g.py.toFixed(3), +g.heat.toFixed(4), g.puck.s, +g.gx.toFixed(3), g.you, g.riv, g.seg, +(g.t || 0).toFixed(3), +(g.cwS || 0).toFixed(5), window.__rndN]); };
    window.__step(frames, each);
    const L = window.__mvp.log();
    return { dives, calmIn, calms, crit, snap, rnd: window.__rndN, final: !!document.querySelector('.final'), score: (document.querySelector('.final') || {}).textContent || '', derr: window.__dive ? window.__dive.err() : '', bl: window.__dive && window.__dive.bl ? window.__dive.bl() : null,
      log: L.map(r => r.e + ':' + JSON.stringify(Object.keys(r).filter(k => k !== 'ts' && !/^\d\d:\d\d:\d\d$/.test(String(r[k]))).sort().map(k => r[k]))) };
  }, [frames, !!opt.long]);
  res.errs = T.errs; await T.close(); return res;
}
async function det(br) {
  const frames = +process.env.DETF || 14000, mid = +process.env.DETM || 3, tag = 'тот же ввод: ';
  const a = await detRun(br, false, frames, mid), b = await detRun(br, false, frames, mid), c = await detRun(br, true, frames, mid);
  const cmp = (x, y) => { for (let i = 0; i < Math.max(x.snap.length, y.snap.length); i++) if (JSON.stringify(x.snap[i]) !== JSON.stringify(y.snap[i])) return 'состояние расходится с кадра ' + (x.snap[i] || y.snap[i])[0] + ': ' + JSON.stringify(x.snap[i]) + ' / ' + JSON.stringify(y.snap[i]);
    for (let i = 0; i < Math.max(x.log.length, y.log.length); i++) if (x.log[i] !== y.log[i]) return 'журнал расходится, строка ' + i + ': ' + x.log[i] + ' / ' + y.log[i]; return x.score !== y.score ? 'счёт расходится' : x.rnd !== y.rnd ? 'разное число случайных чисел' : ''; };
  const shots = a.log.filter(l => /^shot:/.test(l)).length, goals = a.log.filter(l => /^goal:/.test(l)).length;
  ck(tag + 'матч ' + mid + ' доигран до итога, в нём есть броски и голы', a.final && shots >= 5 && goals >= 1, { final: a.final, shots, goals });
  ck(tag + 'проверка честная: два прогона без нырка совпадают', cmp(a, b) === '', cmp(a, b));
  ck(tag + 'с нырком были нырки, ошибок нет', c.dives >= 5 && !c.derr && !c.errs.length && !!c.bl && !!c.bl.model && !c.bl.err, { bl: c.bl, dives: c.dives, err: c.derr, errs: c.errs });
  ck(tag + 'с нырком и без: тот же счёт, тот же журнал, то же состояние, столько же случайных чисел', cmp(a, c) === '', cmp(a, c));
  // второй ввод: звук включён, сила эффектов «сильно», «Стоп, дышим» ещё не пройден (первые разы красной головы), правый палец держит подолгу
  if (process.env.DET2 !== '0') { const st = { calmN: 0, sound: true }, f2 = +process.env.DETF2 || 9000, d2 = await detRun(br, false, f2, mid, { state: st, long: true }), e2 = await detRun(br, true, f2, mid, { state: Object.assign({ dvFx: 2, dvHands: 1 }, st), long: true });
    ck(tag + 'второй ввод (звук включён, долгие удержания): в матче был «Стоп, дышим», с нырком были нырки, ошибок нет', d2.calms >= 1 && e2.calms === d2.calms && e2.dives >= 5 && !!e2.bl && !!e2.bl.model && e2.bl.hands === 1 && !e2.derr && !e2.errs.length && !d2.errs.length, { bl: e2.bl, calms: [d2.calms, e2.calms], dives: e2.dives, err: e2.derr, errs: e2.errs.concat(d2.errs) });
    ck(tag + 'второй ввод, с нырком (сила «сильно») и без: тот же счёт, тот же журнал, то же состояние, столько же случайных чисел', cmp(d2, e2) === '', cmp(d2, e2));
    note('второй ввод: ' + f2 + ' кадров, «Стоп, дышим» ' + d2.calms + ' раз, из них внутри нырка ' + e2.calmIn + ', нырков ' + e2.dives + ', критик лез ' + (e2.crit ? e2.crit[0] : 0) + ' раз, отправлен на трибуну ' + (e2.crit ? e2.crit[1] : 0) + ' раз (в последнем матче прогона), случайных чисел ' + d2.rnd); }
  note('тот же ввод: матч ' + mid + ', ' + frames + ' кадров, итог «' + a.score.trim().slice(0, 12) + '», бросков ' + shots + ', голов ' + goals + ', событий в журнале ' + a.log.length + ', нырков ' + c.dives + ', критик лез ' + (c.crit ? c.crit[0] : 0) + ' раз, отправлен ' + (c.crit ? c.crit[1] : 0) + ' раз, случайных чисел ' + a.rnd);
}

// ---------- серии кадров: вход, прицел, бросок, полёт, гол, возврат (часы виртуальные, каждый кадр снимается точно) ----------
async function shots(br) {
  for (const key of (process.env.SHOTVIEWS || 'phone,desk,small').split(',')) for (const id of (process.env.SHOTM || String(MATCHES[0])).split(',').map(Number)) for (const vr of (process.env.SHOTVAR || 'gol,promah').split(',')) {
    const v = Object.assign({}, VIEWS[key], { dpr: key === 'desk' ? 1 : 2 }), T = await open(br, { view: v, init: VCLOCK, state: { lang: process.env.SHOTLANG || 'ru' } }), p = T.p, st = n => p.evaluate(k => window.__step(k), n);
    await st(30); if (await p.$('.hs[data-act="matches"]')) await p.click('.hs[data-act="matches"]'); await st(10); await p.click(`.node[data-act="match"][data-m="${id}"]`); await st(10);
    for (let i = 0; i < 30 && !(await p.evaluate(() => !!window.__mvp.g() && !!document.getElementById('rink'))); i++) { const b = await p.$('[data-act="go"], [data-act="decided"], [data-skip5], [data-act="after"]'); if (b) await b.click().catch(() => {}); await st(10); }
    for (let i = 0; i < 60 && !(await p.evaluate(() => { const g = window.__mvp.g(); return g.puck.s === 'ready' && g.pause <= 0; })); i++) { await p.evaluate(() => { const c = document.getElementById('rink'), r = c.getBoundingClientRect(), e = t => c.dispatchEvent(new PointerEvent(t, { pointerId: 9, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, bubbles: true, cancelable: true })); e('pointerdown'); e('pointerup'); }); await st(20); }
    const ev = (type, x, y) => p.evaluate(([type, x, y]) => { const c = document.getElementById('rink'), r = c.getBoundingClientRect(), ex = (c.width - 320) / 2; c.dispatchEvent(new PointerEvent(type, { pointerId: 12, clientX: r.left + c.clientLeft + (x + ex) / (320 + 2 * ex) * c.clientWidth, clientY: r.top + c.clientTop + y / 470 * c.clientHeight, bubbles: true, cancelable: true, pointerType: 'touch' })); }, [type, x, y]);
    const nm = (k, t) => key + '-m' + id + '-' + vr + '-' + String(k).padStart(2, '0') + '-' + t; let k = 0;
    await p.evaluate(() => { const g = window.__mvp.g(); g.clock = 99; g.heat = 0.2; }); await st(2); await T.shot(nm(k++, 'sverhu'));
    await ev('pointerdown', 240, 380); await ev('pointermove', 252, 400); await st(1);
    for (const q of [5, 4, 4, 4, 5]) { await st(q); await T.shot(nm(k++, 'vhod')); }
    await st(45); await T.shot(nm(k++, 'pricel'));
    const ax = vr === 'gol' ? 262 : 236; await p.evaluate(v => { const g = window.__mvp.g(); g.gx = v ? 112 : 138; g.mg = Object.assign({}, g.mg, { speed: 0, mirror: false }); g.clock = 99; }, vr === 'gol'); await ev('pointermove', ax, 402); await st(40); await T.shot(nm(k++, 'pricel-v-ugol'));
    await ev('pointerup', ax, 402); await st(2); await T.shot(nm(k++, 'brosok'));
    for (const q of [4, 5, 6]) { await st(q); await T.shot(nm(k++, 'polet')); }
    for (const q of [8, 10, 12, 10, 12, 20, 40]) { await st(q); await T.shot(nm(k++, 'posle')); }
    ck('кадры, ' + VIEWS[key].name + ', матч ' + id + ', ' + vr + ': сняты, ошибок нет', !T.errs.length && !T.cons.length && !(await p.evaluate(() => window.__dive.err())), T.errs.concat(T.cons).slice(0, 3));
    await T.close();
  }
}

// ---------- состояния головы в нырке (этап 2а): холодная, выдох, кипит слабо и сильно, характер, «Зона», подписи над партнёром ----------
async function heads(br) {
  const tag = 'голова: ';
  for (const key of (process.env.HEADVIEWS || 'phone,small,desk').split(',')) {
    const v = Object.assign({}, VIEWS[key], { dpr: key === 'desk' ? 1 : 2 }), T = await open(br, { view: v, init: VCLOCK, state: { lang: process.env.SHOTLANG || 'ru' } }), p = T.p, st = n => p.evaluate(k => window.__step(k), n), vt = VIEWS[key].name + ', ';
    const hid = +process.env.HEADM || 3;
    await st(30); if (await p.$('.hs[data-act="matches"]')) await p.click('.hs[data-act="matches"]'); await st(10); await p.click(`.node[data-act="match"][data-m="${hid}"]`); await st(10);
    for (let i = 0; i < 30 && !(await p.evaluate(() => !!window.__mvp.g() && !!document.getElementById('rink'))); i++) { const b = await p.$('[data-act="go"], [data-act="decided"], [data-skip5], [data-act="after"]'); if (b) await b.click().catch(() => {}); await st(10); }
    const ev = (type, x, y, id) => p.evaluate(([type, x, y, id]) => { const c = document.getElementById('rink'), r = c.getBoundingClientRect(), ex = (c.width - 320) / 2; c.dispatchEvent(new PointerEvent(type, { pointerId: id || 12, clientX: r.left + c.clientLeft + (x + ex) / (320 + 2 * ex) * c.clientWidth, clientY: r.top + c.clientTop + y / 470 * c.clientHeight, bubbles: true, cancelable: true, pointerType: 'touch' })); }, [type, x, y, id]);
    for (let i = 0; i < 60 && !(await p.evaluate(() => { const g = window.__mvp.g(); return g.puck.s === 'ready' && g.pause <= 0; })); i++) { await ev('pointerdown', 160, 220, 9); await ev('pointerup', 160, 220, 9); await st(20); }
    // шаги с удержанием состояния: шкала головы и прочее ставятся перед каждым кадром (сама игра их меняет)
    const hold = (n, o) => p.evaluate(([n, o]) => window.__step(n, () => { const g = window.__mvp.g(); if (!g) return; g.clock = 99; g.defs = []; g.ch = null; g.gx = 112; g.press = 0; g.rate = 0; g.mg = Object.assign({}, g.mg, { speed: 0, mirror: false }); for (const k in o) g[k] = o[k]; }), [n, o || {}]);
    const hd = () => p.evaluate(() => Object.assign({ th: window.__dive.peek().cam.th, lab: window.__dive.labels(), core: window.__mvp.g().core, heat: window.__mvp.g().heat, breath: window.__mvp.g().breath, s: window.__dive.stat().s, err: window.__dive.err() }, window.__dive.head()));
    const shot = n => T.shot('golova-' + key + '-' + n);
    await hold(3, { heat: 0 }); await ev('pointerdown', 240, 380); await ev('pointermove', 262, 402); await hold(26, { heat: 0, breath: 0 });
    let h = await hd(); const th0 = h.th; ck(tag + vt + 'холодная: красного нет, поле зрения широкое, пара нет', h.s >= 1 && h.hot < 0.02 && !h.err, h); await shot('1-holodnaya');
    ck(tag + vt + 'подпись партнёра «ШТАНГА» видна в нырке', h.lab.some(q => /^name\|/.test(q)), h.lab);
    await hold(70, { heat: 0 }); h = await hd(); ck(tag + vt + 'выдох: палец держит, пар и кольцо у метки, камера чуть ниже и ближе', h.breath > 0.8 && h.th < th0 - 0.01, h); await shot('2-vydoh');
    await ev('pointerup', 262, 402); await hold(140, { heat: 0 }); for (let i = 0; i < 40 && !(await p.evaluate(() => { const g = window.__mvp.g(); return g.puck.s === 'ready' && g.pause <= 0 && !g.cn; })); i++) { await ev('pointerdown', 160, 220, 9); await ev('pointerup', 160, 220, 9); await hold(20, { heat: 0 }); }
    await ev('pointerdown', 240, 380); await ev('pointermove', 262, 402); await hold(40, { heat: 0.45, breath: 0 }); h = await hd(); const hot1 = h.hot; ck(tag + vt + 'кипит слабо: красное по краям появляется плавно', h.s >= 1 && h.hot > 0.08 && h.hot < 0.55, h); await shot('3-kipit-slabo');
    await hold(40, { heat: 0.62, breath: 0 }); h = await hd(); ck(tag + vt + 'сила растёт вместе со шкалой, без ступеньки на красном', h.hot > hot1 + 0.1 && h.hot < 0.8, [hot1, h.hot]);
    await hold(40, { heat: 0.85, breath: 0, core: true }); h = await hd(); ck(tag + vt + 'кипит сильно: края красные, поле зрения уже, гул трибун', h.hot > 0.8 && h.th < th0 - 0.05 && !h.err, h); await shot('4-kipit-silno'); await hold(5, { heat: 0.85, breath: 0, core: true }); await shot('4-kipit-silno-b');
    // характер: кнопка на своём месте, нажимается вторым пальцем
    const cb = await p.evaluate(() => (document.getElementById('rink').width - 320) / 2); await ev('pointerdown', 262 + cb, 418, 15); await ev('pointerup', 262 + cb, 418, 15); await hold(3, {}); h = await hd();
    ck(tag + vt + 'характер: кнопка нажимается в нырке на прежнем месте, вспышка пошла', h.core === false && h.heat < 0.1 && h.flash > 0 && h.s >= 1, h); await shot('5-harakter-vspyshka');
    await hold(12, {}); await shot('5-harakter-vspyshka-b'); await hold(50, {}); h = await hd(); ck(tag + vt + 'после характера: красное ушло, руки спокойны', h.hot < 0.05 && h.flash === 0, h); await shot('6-harakter-posle');
    // «Зона»: темнеет всё, кроме ворот
    await hold(150, { heat: 0 }); await hold(30, { heat: 0, zoneA: 1 }); const zp = await p.evaluate(() => { const c = document.querySelector('.dive-hud'), x = c.getContext('2d'), q = (a, b) => { const d = x.getImageData(Math.round(a), Math.round(b), 1, 1).data; return d[3]; }, n = window.__dive.peek(), ex = (c.width - 320) / 2; const np = (() => { const m = n.VP, X = 160, Y = 82, Z = 22, w = m[3] * X + m[7] * Y + m[11] * Z + m[15]; return [(0.5 + 0.5 * (m[0] * X + m[4] * Y + m[8] * Z + m[12]) / w) * c.width, (0.5 - 0.5 * (m[1] * X + m[5] * Y + m[9] * Z + m[13]) / w) * c.height]; })(); return { net: Math.min(q(np[0] - 40, np[1] - 6), q(np[0] + 40, np[1] - 6), q(np[0] - 30, np[1] + 16), q(np[0] + 30, np[1] + 16)), corner: q(6, c.height - 120), np }; });
    ck(tag + vt + '«Зона»: ворота светлые, края тёмные', zp.net < 110 && zp.corner > zp.net + 100, zp); await shot('7-zona');
    // подсказка комбинации и шкала головы партнёра
    await hold(6, { heat: 0, zoneA: 0, play: { one: true, k: 'one' } }).catch(() => {}); h = await hd(); ck(tag + vt + 'подсказка «БЕЙ!» видна в нырке у своей клюшки', h.lab.some(q => /^tag\|me\|/.test(q)) && !T.errs.length, [h.lab, T.errs]); await shot('8-bej');
    ck(tag + vt + 'ошибок страницы и консоли нет', !T.errs.length && !T.cons.length, T.errs.concat(T.cons).slice(0, 4));
    await T.close();
  }
}


// ---------- волна 1 «Голова от первого лица»: ворота, лёд, звук, критик, голос со скамейки, «Стоп, дышим» в нырке, плашки, настройки ----------
// Часы виртуальные (каждый кадр по команде), поэтому числа повторяются от запуска к запуску. Вибрация телефона подменена записью вызовов.
const VIBREC = () => { window.__vib = []; try { Object.defineProperty(Navigator.prototype, 'vibrate', { configurable: true, value: function (p) { window.__vib.push([].concat(p)); return true; } }); } catch (e) {} };
async function w1Open(br, key, state, extra) {
  const v = Object.assign({}, VIEWS[key], { dpr: key === 'desk' ? 1 : 2 }), T = await open(br, { view: v, init: extra ? new Function('(' + VCLOCK.toString() + ')(); (' + VIBREC.toString() + ')(); (' + extra.toString() + ')();') : new Function('(' + VCLOCK.toString() + ')(); (' + VIBREC.toString() + ')();'), state: Object.assign({ lang: process.env.SHOTLANG || 'ru' }, state || {}), locale: state && state.lang === 'en' ? 'en-US' : 'ru-RU' }), p = T.p;
  T.st = n => p.evaluate(k => window.__step(k), n);
  T.ev = (type, x, y, id) => p.evaluate(([type, x, y, id]) => { const c = document.getElementById('rink'), r = c.getBoundingClientRect(), ex = (c.width - 320) / 2; c.dispatchEvent(new PointerEvent(type, { pointerId: id || 12, clientX: r.left + c.clientLeft + (x + ex) / (320 + 2 * ex) * c.clientWidth, clientY: r.top + c.clientTop + y / 470 * c.clientHeight, bubbles: true, cancelable: true, pointerType: 'touch' })); }, [type, x, y, id]);
  // шаги с удержанием состояния: шкала головы и прочее ставятся перед каждым кадром (сама игра их меняет)
  T.hold = (n, o) => p.evaluate(([n, o]) => window.__step(n, () => { const g = window.__mvp.g(); if (!g) return; g.clock = 99; g.defs = []; g.ch = null; g.gx = 112; g.press = 0; g.rate = 0; if (g.t > 4) g.t = 4; g.mg = Object.assign({}, g.mg, { speed: 0, mirror: false }); for (const k in o) g[k] = o[k]; }), [n, o || {}]);
  T.match = async id => { await T.st(30); if (await p.$('.hs[data-act="matches"]')) await p.click('.hs[data-act="matches"]'); await T.st(10); await p.click(`.node[data-act="match"][data-m="${id}"]`); await T.st(10);
    for (let i = 0; i < 30 && !(await p.evaluate(() => !!window.__mvp.g() && !!document.getElementById('rink'))); i++) { const b = await p.$('[data-act="go"], [data-act="decided"], [data-skip5], [data-act="after"]'); if (b) await b.click().catch(() => {}); await T.st(10); }
    for (let i = 0; i < 60 && !(await p.evaluate(() => { const g = window.__mvp.g(); return g.puck.s === 'ready' && g.pause <= 0; })); i++) { await T.ev('pointerdown', 160, 220, 9); await T.ev('pointerup', 160, 220, 9); await T.st(20); } };
  T.again = async o => { for (let i = 0; i < 60 && !(await p.evaluate(() => { const g = window.__mvp.g(); return g.puck.s === 'ready' && g.pause <= 0 && !g.cn && !g.calm; })); i++) { await T.ev('pointerdown', 160, 220, 9); await T.ev('pointerup', 160, 220, 9); await T.hold(20, o || { heat: 0 }); } };
  T.hd = () => p.evaluate(() => { const g = window.__mvp.g(), d = window.__dive; return Object.assign({ th: d.peek().cam ? d.peek().cam.th : 0, s: d.stat().s, phase: d.stat().phase, err: d.err(), heat: g.heat, breath: g.breath, crit: g.crit || null, calm: g.calm ? { hold: g.calm.hold, out: g.calm.out, n: g.calm.n, t: g.calm.t } : null, calmIn: d.calmIn() }, d.head(), { C: d.crit(), D: d.ded(), S: d.snd() }); });
  // точка слоя надписей: насколько она закрашена (0 прозрачно, 255 сплошь) и её цвет
  T.px = (x, y) => p.evaluate(([x, y]) => { const c = document.querySelector('.dive-hud'); if (!c) return null; const d = c.getContext('2d').getImageData(Math.round(x < 0 ? c.width + x : x), Math.round(y), 1, 1).data; return [d[0], d[1], d[2], d[3]]; }, [x, y]);
  T.shotN = n => T.shot('volna1-' + key + '-' + n);
  return T;
}
async function wave1(br) {
  const tag = 'волна 1: ';
  for (const key of (process.env.W1VIEWS || 'phone,small,desk').split(',')) {
    const vt = VIEWS[key].name + ', ', first = key === 'phone';
    // ----- ворота, лёд, красное по краям, критик, голос со скамейки
    let T = await w1Open(br, key, { sound: true }), p = T.p; await T.match(+process.env.HEADM || 3);
    await T.hold(3, { heat: 0 }); await T.ev('pointerdown', 240, 380); await T.ev('pointermove', 262, 402); await T.hold(50, { heat: 0, breath: 0 });
    let h = await T.hd(); ck(tag + vt + 'холодная голова: свободные углы ворот светятся, вратарь обычного размера', h.s >= 1 && h.gl > 0.3 && h.gk < 1.01 && h.sq < 0.03 && h.ch > 0.4 && !h.err, h); await T.shotN('01-holodnaya-ugly-i-led');
    ck(tag + vt + 'холодная голова: свободный лёд впереди подсвечен', h.ice >= 4, h.ice);
    ck(tag + vt + 'холодная голова: сердца, гула и критика нет', h.S.beats === 0 && h.S.hum < 0.001 && h.C.vis === 0 && !(h.crit && h.crit.n), [h.S, h.crit]);
    // плавность: голова нагревается, вратарь растёт без скачков
    const steps = await p.evaluate(() => { const out = []; let last = window.__dive.head().gk, lastSq = window.__dive.head().sq; window.__step(70, () => { const g = window.__mvp.g(); g.clock = 99; g.defs = []; g.ch = null; g.gx = 112; g.press = 0; g.rate = 0; g.heat = 0.85; g.breath = 0; g.core = true; const q = window.__dive.head(); out.push(Math.abs(q.gk - last), Math.abs(q.sq - lastSq)); last = q.gk; lastSq = q.sq; }); return Math.max.apply(null, out); });
    h = await T.hd(); ck(tag + vt + 'кипит: вратарь кажется крупнее, свободные углы темнее, подсветки льда и углов нет', h.gk > 1.08 && h.sq > 0.25 && h.gl < 0.03 && h.ice === 0 && !h.err, h);
    ck(tag + vt + 'ворота меняются плавно, без скачков (самый большой шаг за кадр меньше 0,06)', steps < 0.06, steps); await T.shotN('02-kipit-vorota-szhalis');
    // красное остаётся по краям кадра: трибуны в середине своего цвета
    const rw = await p.evaluate(() => document.querySelector('.dive-hud').width), pc = await T.px(3, 3), pm = await T.px(rw / 2, 96), pe = await T.px(3, 235);
    ck(tag + vt + 'красное по краям кадра и в углах, трибуны в середине своего цвета', pc && pc[3] > 110 && pc[0] > pc[2] * 3 && pm[3] < 12 && pe[3] > 25, { corner: pc, mid: pm, edge: pe });
    // критик
    ck(tag + vt + 'кипит: по краям всплывают мысли критика, счёт матча запомнил', h.C.on && h.C.vis >= 1 && h.crit && h.crit.n === 1 && h.crit.off === 0, [h.C, h.crit]);
    ck(tag + vt + 'мысли критика целиком в кадре', h.C.box.every(q => q[0] >= 0 && q[0] + q[2] <= rw && q[1] > 60 && q[1] + q[3] < 340), h.C.box);
    ck(tag + vt + 'человечек с блокнотом на трибуне виден в кадре', h.C.man && h.C.man[0] > 10 && h.C.man[0] < rw - 10 && h.C.man[1] > 20 && h.C.man[1] < 300, h.C.man);
    ck(tag + vt + 'кипит: стучит сердце, трибуны давят, телефон вибрирует в такт', h.S.beats >= 1 && h.S.hum > 0.01 && h.S.low > 0.02 && h.S.vib >= 1 && (await p.evaluate(() => window.__vib.some(q => q.join() === '14,120,9'))) && await p.evaluate(() => window.__dive.master()), h.S);
    // голос со скамейки: после двух с половиной секунд кипения, и не чаще раза в 20 секунд
    await T.hold(110, { heat: 0.85, breath: 0, core: true, bark: null }); h = await T.hd(); ck(tag + vt + 'голова кипит долго: голос со скамейки облачком', h.D.n === 1 && h.D.t > 0 && /Выдохни|Breathe/.test(h.D.txt), h.D); await T.shotN('03-kritik-i-golos-so-skamejki');
    await T.hold(420, { heat: 0.85, breath: 0, core: true, bark: null }); h = await T.hd(); ck(tag + vt + 'голос со скамейки не повторяется раньше чем через 20 секунд', h.D.n === 1 && h.D.t === 0, h.D);
    if (first) { await T.hold(800, { heat: 0.85, breath: 0, core: true, bark: null }); await p.waitForTimeout(700); h = await T.hd(); ck(tag + vt + 'через 20 секунд тренер говорит снова, вторая реплика Деда с записанным голосом', h.D.n === 2 && /остуди/.test(h.D.txt) && h.D.voice === 1, h.D); await T.hold(170, { heat: 0.85, breath: 0, core: true, bark: null }); }
    // выдох отправляет критика на трибуну
    h = await T.hd(); const n0 = h.crit.n, off0 = h.crit.off; ck(tag + vt + 'критик лезет всё время, пока голова кипит (один заход)', h.C.on && n0 === 1, [h.C, h.crit]);
    await T.hold(14, { heat: 0.85, breath: 0.95, core: true }); h = await T.hd(); ck(tag + vt + 'выдох: мысли критика летят к человечку с блокнотом, звук глохнет', h.C.fly >= 1 && !h.C.on && h.crit.off === off0 + 1 && h.S.lp < 3000 && h.S.br > 0.005, [h.C, h.crit, h.S]); await T.shotN('04-vydoh-kritik-uletaet');
    await T.hold(40, { heat: 0.85, breath: 0.95, core: true }); h = await T.hd(); ck(tag + vt + 'после отправки человечек записывает', h.C.fly === 0 && h.C.wr > 0 && h.C.vis === 0, h.C); await T.shotN('05-chelovechek-zapisyvaet');
    // выдох кончился, голова всё ещё кипит: критик возвращается (второй заход), «Характер» отправляет его снова
    await T.hold(150, { heat: 0.85, breath: 0, core: true }); h = await T.hd(); ck(tag + vt + 'голова всё ещё кипит: критик вернулся, это второй заход', h.C.on && h.crit.n === n0 + 1 && h.S.lp > 15000, [h.C, h.crit, h.S.lp]);
    const cb = await p.evaluate(() => (document.getElementById('rink').width - 320) / 2); await T.ev('pointerdown', 262 + cb, 418, 15); await T.ev('pointerup', 262 + cb, 418, 15); await T.hold(4, {}); h = await T.hd();
    ck(tag + vt + '«Характер»: критик отправлен на трибуну второй раз', h.flash > 0 && h.crit.off === off0 + 2 && !h.C.on, [h.crit, h.C]); await T.hold(8, {}); await T.shotN('06-harakter-kritik-uletaet');
    // пауза: звук головы затихает
    await T.hold(60, { heat: 0.85, breath: 0, core: true }); const sA = (await T.hd()).S; await p.waitForTimeout(900); const sB = (await T.hd()).S;
    ck(tag + vt + 'кадры остановились (пауза): гул, нажим трибун и дыхание затихают сами', sB.humG < 0.004 && sB.lowG < 0.004 && sB.brG < 0.004 && sB.beats === sA.beats, { sA, sB });
    // штанга: телефон вибрирует
    await T.ev('pointerup', 262, 402); await T.hold(120, { heat: 0 }); await T.again(); await p.evaluate(() => { window.__vib.length = 0; });
    await T.ev('pointerdown', 240, 380); await T.ev('pointermove', 262, 402); await T.hold(30, { heat: 0, breath: 0 }); await T.ev('pointerup', 262, 402);
    await p.evaluate(() => window.__step(80, () => { const g = window.__mvp.g(); if (g && g.puck && g.puck.s === 'fly') { g.puck.x = 104; g.puck.vx = 0; } }));
    ck(tag + vt + 'удар в штангу: телефон вибрирует', await p.evaluate(() => window.__mvp.log().slice(-6).some(q => q.e === 'miss' && q.kind === 'post') && window.__vib.some(q => q.join() === '24,40,18')), await p.evaluate(() => [window.__vib, window.__mvp.log().slice(-4)]));
    ck(tag + vt + 'ошибок страницы и консоли нет', !T.errs.length && !T.cons.length && !(await p.evaluate(() => window.__dive.err())), T.errs.concat(T.cons).slice(0, 4)); await T.close();

    // ----- «Стоп, дышим» внутри нырка: те же времена и тот же итог, что у тёмного экрана
    const calmRun = async (dive, shots) => { const T = await w1Open(br, key, { calmN: 0, dive: dive, sound: false }), p = T.p; await T.match(+process.env.HEADM || 3);
      await T.hold(3, { heat: 0 }); await T.ev('pointerdown', 240, 380); await T.ev('pointermove', 262, 402); await T.hold(40, { heat: 0, breath: 0 });
      const res = { dive };
      // голова стала красной во время прицела: с этого кадра считаем
      res.frames = await p.evaluate(() => { let n = 0, on = -1, hold = -1, out = -1, end = -1; const c = document.getElementById('rink'), r = c.getBoundingClientRect(), pe = t => c.dispatchEvent(new PointerEvent(t, { pointerId: 12, clientX: r.left + r.width * 0.75, clientY: r.top + r.height * 0.85, bubbles: true, cancelable: true, pointerType: 'touch' }));
        window.__w1 = { deepAtStart: window.__dive.on() && window.__dive.deep() }; window.__mvp.g().heat = 0.7;
        window.__step(30, () => { const g = window.__mvp.g(); n++; if (g.calm && on < 0) { on = n; window.__w1.inDive = window.__dive.calmIn(); window.__w1.heat0 = g.heat; } }); return { on }; });
      if (shots) { await T.st(60); await T.shotN('07-stop-dyshim-v-nyrke-nachalo'); } else await T.st(60);
      res.a = await T.hd(); res.w = await p.evaluate(() => window.__w1);
      res.dark = await p.evaluate(() => { const c = document.getElementById('rink'), d = c.getContext('2d').getImageData(8, 300, 1, 1).data; return d[0] + d[1] + d[2]; });
      res.hudA = dive ? await T.px(8, 300) : null;
      await T.ev('pointerup', 262, 402); await T.st(5); await T.ev('pointerdown', 200, 380, 21); await T.st(90); res.b = await T.hd(); if (shots) await T.shotN('08-stop-dyshim-v-nyrke-vydoh');
      // до конца выдоха и до конца «Голова остыла»: сколько кадров от нажатия до конца
      res.t = await p.evaluate(() => { let n = 90, out = -1, end = -1; window.__step(400, () => { const g = window.__mvp.g(); n++; if (g.calm && g.calm.out > 0 && out < 0) out = n; if (!g.calm && end < 0) { end = n; window.__w1.heat1 = g.heat; window.__w1.crit = g.crit ? Object.assign({}, g.crit) : null; } if (out > 0 && n === out + 40) window.__w1.mid = { C: window.__dive.crit(), ph: window.__dive.stat().phase, s: window.__dive.stat().s }; }); return { out, end }; });
      if (shots) { /* кадр «Голова остыла» снимается отдельным проходом ниже */ }
      res.w = await p.evaluate(() => window.__w1); res.calmN = await p.evaluate(() => window.__mvp.s().calmN); res.log = await p.evaluate(() => window.__mvp.log().filter(q => /^calm_/.test(q.e)).map(q => q.e + ':' + (q.m || '') + ':' + (q.ok == null ? '' : q.ok)));
      await T.ev('pointerup', 200, 380, 21); res.end = await T.hd(); await T.st(120); res.after = await T.hd();
      // после выдоха нырок снова работает
      if (dive) { await T.again({ heat: 0.2 }); await T.ev('pointerdown', 240, 380); await T.ev('pointermove', 262, 402); await T.hold(40, { heat: 0.2, breath: 0 }); res.re = await T.hd(); await T.ev('pointerup', 262, 402); }
      res.errs = T.errs.concat(T.cons); res.derr = await p.evaluate(() => window.__dive.err()); await T.close(); return res; };
    const cd = await calmRun(true, true), ct = await calmRun(false, false);
    ck(tag + vt + '«Стоп, дышим» застал в нырке: выдох идёт внутри нырка, камера остаётся в голове, тёмного экрана нет', cd.w.deepAtStart && cd.w.inDive && cd.a.phase === 'calm' && cd.a.s >= 1 && cd.a.calmIn && cd.hudA && cd.hudA[3] < 200, { w: cd.w, phase: cd.a.phase, s: cd.a.s, hudA: cd.hudA });
    ck(tag + vt + 'без нырка тёмный экран остался', !ct.w.inDive && ct.dark < 60 && ct.a.calm, { w: ct.w, dark: ct.dark });
    ck(tag + vt + 'в нырке на выдохе: пар и кольцо у метки растут вместе с выдохом, критик был', cd.b.breath > 0.3 && cd.b.calm && cd.b.calm.hold > 0.3 && cd.b.crit && cd.b.crit.n >= 1, { breath: cd.b.breath, calm: cd.b.calm, crit: cd.b.crit });
    ck(tag + vt + 'выдох закончен: критик улетел на трибуну, человечек записывает', cd.w.mid && cd.w.mid.ph === 'calm' && (cd.w.mid.C.wr > 0 || cd.w.mid.C.fly > 0) && cd.w.crit && cd.w.crit.off >= 1, [cd.w.mid, cd.w.crit]);
    ck(tag + vt + 'те же времена, что у тёмного экрана (кадр начала, конца выдоха и конца «Голова остыла»)', cd.frames.on === ct.frames.on && cd.t.out === ct.t.out && cd.t.end === ct.t.end && cd.t.out > 150 && cd.t.end > cd.t.out + 140, { dive: [cd.frames, cd.t], top: [ct.frames, ct.t] });
    ck(tag + vt + 'тот же итог для головы и тот же журнал, что у тёмного экрана', cd.w.heat1 === ct.w.heat1 && cd.w.heat1 <= 0.3 && cd.calmN === 1 && ct.calmN === 1 && cd.log.join() === ct.log.join() && /calm_off:red:1/.test(cd.log.join()), { dive: [cd.w.heat1, cd.calmN, cd.log], top: [ct.w.heat1, ct.calmN, ct.log] });
    ck(tag + vt + 'после выдоха камера возвращается наверх, новый прицел снова ныряет', cd.after.s === 0 && !cd.after.phase && cd.re && cd.re.s >= 1 && cd.re.phase === 'aim', [cd.after.s, cd.after.phase, cd.re && cd.re.phase]);
    ck(tag + vt + '«Стоп, дышим»: ошибок нет', !cd.errs.length && !ct.errs.length && !cd.derr, cd.errs.concat(ct.errs).slice(0, 4));
    // кадры «Голова остыла» и тёмного экрана
    T = await w1Open(br, key, { calmN: 0 }); p = T.p; await T.match(+process.env.HEADM || 3); await T.hold(3, { heat: 0 }); await T.ev('pointerdown', 240, 380); await T.ev('pointermove', 262, 402); await T.hold(40, { heat: 0, breath: 0 }); await p.evaluate(() => { window.__mvp.g().heat = 0.7; }); await T.st(90); await T.ev('pointerup', 262, 402); await T.ev('pointerdown', 200, 380, 21); await T.st(215); await T.shotN('09-stop-dyshim-v-nyrke-golova-ostyla'); await T.st(190); await T.ev('pointerup', 200, 380, 21); await T.close();
    if (first) { T = await w1Open(br, key, { calmN: 0 }); p = T.p; await T.match(+process.env.HEADM || 3); await T.hold(3, { heat: 0 }); await p.evaluate(() => { window.__mvp.g().heat = 0.7; }); await T.st(100); await T.shotN('10-stop-dyshim-vne-nyrka-tyomnyj-ekran'); await T.close(); }

    // ----- плашки у нижнего края в нырке полупрозрачные
    T = await w1Open(br, key, {}); p = T.p; await T.match(+process.env.HEADM || 3); await T.hold(3, { heat: 0.2, core: false }); await T.ev('pointerdown', 240, 380); await T.ev('pointermove', 262, 402); await T.hold(40, { heat: 0.2, breath: 0, core: false, strip: null });
    const stripY = await p.evaluate(() => { const g = window.__mvp.g(); return g.strip ? 366 : 441; }), sp = await T.px(14, stripY + 20), dk = await p.evaluate(() => { const c = document.querySelector('.dive-hud'), x = c.getContext('2d'), ex = (c.width - 320) / 2, d = x.getImageData(Math.round(320 - 118 - 6 - 84 + ex + 3), 396 + 38, 1, 1).data; return [d[0], d[1], d[2], d[3]]; });
    ck(tag + vt + 'строка «заряд характера» в нырке полупрозрачная', sp && sp[3] > 40 && sp[3] < 170, sp);
    ck(tag + vt + 'кнопка «ФИНТ» в нырке полупрозрачная, пока её рано жать', dk && (dk[3] === 0 || dk[3] < 170), dk); await T.shotN('11-plashki-poluprozrachnye');
    await T.close();
  }
  // ----- настройки: сила эффектов, нырок только на полном фокусе, вибрация
  for (const lang of ['ru', 'en']) {
    const T = await open(br, { view: VIEWS.phone, state: { lang }, locale: lang === 'en' ? 'en-US' : 'ru-RU', init: VIBREC }), p = T.p, vt = lang === 'en' ? 'английский, ' : '';
    await p.evaluate(() => { const e = document.createElement('button'); e.setAttribute('data-act', 'settings'); e.style.display = 'none'; document.getElementById('app').appendChild(e); e.click(); }); await T.wait(300);
    const tx = async k => { const b = await p.$('[data-act="tgl"][data-k="' + k + '"]'); return b ? (await b.textContent()) : ''; }, cyr = t => /[А-Яа-яЁё]/.test(t), seq = [];
    for (let i = 0; i < 4; i++) { seq.push(await tx('dvfx')); await p.click('[data-act="tgl"][data-k="dvfx"]'); await T.wait(120); }
    ck(tag + vt + 'настройки: сила эффектов идёт по кругу средне, сильно, слабо, средне и запоминается', (lang === 'en' ? /MEDIUM/.test(seq[0]) && /HIGH/.test(seq[1]) && /LOW/.test(seq[2]) && /MEDIUM/.test(seq[3]) && !seq.some(cyr) : /СРЕДНЕ/.test(seq[0]) && /СИЛЬНО/.test(seq[1]) && /СЛАБО/.test(seq[2]) && /СРЕДНЕ/.test(seq[3])) && await p.evaluate(() => window.__mvp.s().dvFx === 2 && JSON.parse(localStorage.getItem('ce-season-mvp-3')).dvFx === 2), seq);
    await p.click('[data-act="tgl"][data-k="dvfx"]'); await p.click('[data-act="tgl"][data-k="dvfx"]'); await T.wait(120);   // вернули «средне»
    const f0 = await tx('dvfull'); await p.click('[data-act="tgl"][data-k="dvfull"]'); await T.wait(120); const f1 = await tx('dvfull');
    ck(tag + vt + 'настройки: «нырок только на полном фокусе» выключен по умолчанию, включается и запоминается', (lang === 'en' ? /FULL FOCUS: OFF/.test(f0) && /FULL FOCUS: ON/.test(f1) && !cyr(f0 + f1) : /ФОКУСЕ: ВЫКЛЮЧЕНО/.test(f0) && /ФОКУСЕ: ВКЛЮЧЕНО/.test(f1)) && await p.evaluate(() => window.__mvp.s().dvFull === true), [f0, f1]);
    const v0 = await tx('vib'); await p.click('[data-act="tgl"][data-k="vib"]'); await T.wait(120); const v1 = await tx('vib');
    ck(tag + vt + 'настройки: вибрация включена по умолчанию, выключается и запоминается', (lang === 'en' ? /VIBRATION: ON/.test(v0) && /VIBRATION: OFF/.test(v1) && !cyr(v0 + v1) : /ВИБРАЦИЯ: ВКЛЮЧЕНА/.test(v0) && /ВИБРАЦИЯ: ВЫКЛЮЧЕНА/.test(v1)) && await p.evaluate(() => window.__mvp.s().vib === false), [v0, v1]);
    if (lang === 'ru') await T.shot('volna1-nastrojki'); ck(tag + vt + 'настройки: ошибок нет', !T.errs.length && !T.cons.length && !T.leaks.length, T.errs.concat(T.cons, T.leaks).slice(0, 4)); await T.close();
  }
  // без вибрации в телефоне строки «Вибрация» в настройках нет, игра молчит
  { const T = await open(br, { view: VIEWS.phone, init: () => { try { delete Navigator.prototype.vibrate; } catch (e) {} } }); await T.p.evaluate(() => { const e = document.createElement('button'); e.setAttribute('data-act', 'settings'); e.style.display = 'none'; document.getElementById('app').appendChild(e); e.click(); }); await T.wait(300);
    const has = await T.p.evaluate(() => typeof navigator.vibrate); ck(tag + 'телефон без вибрации: строки в настройках нет, ошибок нет', has === 'function' || (!(await T.p.$('[data-act="tgl"][data-k="vib"]')) && !T.errs.length), has); await T.close(); }
  // сила эффектов и «только на полном фокусе» в матче; вибрация выключена
  { const run = async st => { const T = await w1Open(br, 'phone', Object.assign({ sound: true }, st)), p = T.p; await T.match(3); await T.hold(3, { heat: 0 }); await T.ev('pointerdown', 240, 380); await T.ev('pointermove', 262, 402); await T.hold(12, { heat: 0.85, breath: 0, wasFull: false }); const early = await T.hd(); await T.hold(70, { heat: 0.85, breath: 0, wasFull: !!st.full }); const h = await T.hd(), vib = await p.evaluate(() => window.__vib.length); if (st.shot) await T.shot(st.shot); const e = T.errs.concat(T.cons); await T.close(); return { early, h, vib, e }; };
    const lo = await run({ dvFx: 0, shot: 'volna1-sila-slabo' }), mid = await run({}), hi = await run({ dvFx: 2, shot: 'volna1-sila-silno' }), nv = await run({ vib: false }), ff = await run({ dvFull: true }), ff2 = await run({ dvFull: true, full: true });
    ck(tag + 'сила эффектов: слабо, средне, сильно дают разную силу (поле зрения, вратарь)', lo.h.fx < mid.h.fx && mid.h.fx < hi.h.fx && lo.h.gk < mid.h.gk && mid.h.gk < hi.h.gk && lo.h.th > mid.h.th && mid.h.th > hi.h.th && !lo.e.length && !hi.e.length, [lo.h.fx, lo.h.gk, lo.h.th, mid.h.gk, mid.h.th, hi.h.fx, hi.h.gk, hi.h.th]);
    ck(tag + 'вибрация выключена в настройках: телефон не вибрирует', nv.vib === 0 && mid.vib > 0, [nv.vib, mid.vib]);
    ck(tag + '«нырок только на полном фокусе»: до полного фокуса вид сверху, на полном фокусе камера в голове', ff.h.s === 0 && !ff.h.phase && ff2.early.s === 0 && ff2.h.s >= 1 && ff2.h.phase === 'aim' && mid.early.s > 0, [ff.h.s, ff.h.phase, ff2.early.s, ff2.h.s, mid.early.s]); }
  // звук выключен: ни сердца, ни гула
  { const T = await w1Open(br, 'phone', { sound: false }); await T.match(3); await T.hold(3, { heat: 0 }); await T.ev('pointerdown', 240, 380); await T.ev('pointermove', 262, 402); await T.hold(80, { heat: 0.85, breath: 0 }); const h = await T.hd(), vib = await T.p.evaluate(() => window.__vib.length);
    ck(tag + 'звук игры выключен: сердце не стучит, гула нет, вибрации нет, критик на месте', h.S.beats === 0 && h.S.humG === 0 && vib === 0 && h.C.on && !T.errs.length, [h.S, vib]); await T.close(); }
  // английская версия: критик, голос со скамейки, «Стоп, дышим» в нырке
  { const T = await w1Open(br, 'phone', { lang: 'en', calmN: 3 }), p = T.p; await T.match(3); await T.hold(3, { heat: 0 }); await T.ev('pointerdown', 240, 380); await T.ev('pointermove', 262, 402); const seen = {}; let dtx = '';
    for (let i = 0; i < 40; i++) { await T.hold(40, { heat: 0.85, breath: 0, core: true, bark: null }); const h = await T.hd(); h.C.texts.forEach(t => { seen[t] = 1; }); if (h.D.t > 0) dtx = h.D.who + ': ' + h.D.txt; if (i === 5) await T.shotN('12-en-kritik'); }
    const all = Object.keys(seen); ck(tag + 'английский: мысли критика переведены (видели ' + all.length + ' из 10), русских букв нет', all.length >= 8 && !all.some(t => /[А-Яа-яЁё]/.test(t)) && !T.leaks.length, all.concat(T.leaks));
    ck(tag + 'английский: голос со скамейки переведён', /GRAMPS: /.test(dtx) && !/[А-Яа-яЁё]/.test(dtx) && (await T.hd()).D.voice === 0, dtx); note('английский, критик: ' + all.join(' | ')); await T.close();
    const T2 = await w1Open(br, 'phone', { lang: 'en', calmN: 0 }); await T2.match(3); await T2.hold(3, { heat: 0 }); await T2.ev('pointerdown', 240, 380); await T2.ev('pointermove', 262, 402); await T2.hold(40, { heat: 0, breath: 0 }); await T2.p.evaluate(() => { window.__mvp.g().heat = 0.7; }); await T2.st(90); await T2.shotN('13-en-stop-dyshim'); await T2.ev('pointerup', 262, 402); await T2.ev('pointerdown', 200, 380, 21); await T2.st(215); await T2.shotN('14-en-golova-ostyla'); await T2.st(200);
    ck(tag + 'английский: «Стоп, дышим» в нырке без русских букв и ошибок', !T2.leaks.length && !T2.errs.length && !T2.cons.length, T2.leaks.concat(T2.errs, T2.cons).slice(0, 5)); await T2.close(); }
  // русские тексты: все десять мыслей критика показываются, длинного тире нет
  { const T = await w1Open(br, 'phone', {}); await T.match(3); await T.hold(3, { heat: 0 }); await T.ev('pointerdown', 240, 380); await T.ev('pointermove', 262, 402); const seen = {};
    for (let i = 0; i < 60; i++) { await T.hold(30, { heat: 0.85, breath: 0, core: true, bark: null }); (await T.hd()).C.texts.forEach(t => { seen[t] = 1; }); }
    const all = Object.keys(seen); ck(tag + 'все десять мыслей критика показываются, длинного тире в них нет', all.length === 10 && !all.some(t => /\u2014/.test(t)), all); note('критик: ' + all.join(' | ')); await T.close(); }
}

// ---------- волна 2А «Арены из Blender»: семь арен, зрители, критик, ворота, руки А и Б, запасные пути ----------
const ARENAS = ['shkola', 'ded', 'medved', 'stal', 'zvezda', 'gosti_a', 'gosti_b'], KIT_G = { j: '#3e8948', d: '#265c42', t: '#ffffff' };
async function w2Open(br, key, state, extra) {
  const T = await w1Open(br, key, state, extra), p = T.p; let id = 20;
  T.place = async (a, o, n) => { o = Object.assign({ heat: 0, breath: 0, vx: 0, vy: 0, noise: 0, cw: 0 }, a ? { pl2Ar: a } : {}, o || {}); id++; await T.hold(3, o); await T.ev('pointerdown', 240, 380, id); await T.ev('pointermove', 240, 405, id); await T.ev('pointermove', 240 + (T.dx || 0), 412, id);
    // картинки моделей раскодируются браузером в настоящем времени, поэтому кадры идут с паузами
    for (let i = 0; i < 60; i++) { await T.hold(4, o); if (i > 10 && await p.evaluate(a => { const d = window.__dive, b = d.bl ? d.bl() : { model: a }; return d.stat().s >= 1 && (!a || b.model === a || !!b.err); }, a)) break; await T.wait(25); } await T.hold(n || 20, o); T.last = o; };
  T.off = async () => { await p.evaluate(() => { const g = window.__mvp.g(); if (g) g.puck = { s: 'in', t: 0.5 }; }); await T.ev('pointerup', 240, 412, id); for (let i = 0; i < 30 && (await p.evaluate(() => window.__dive.stat().s)) > 0; i++) await T.hold(10, {}); await T.again({ heat: 0 }); };
  T.shoot = async () => { await T.ev('pointerup', 240 + (T.dx || 0), 412, id); };
  T.bl = () => p.evaluate(() => Object.assign({ derr: window.__dive.err(), s: window.__dive.stat().s, ok: window.__dive.stat().ok, tris: window.__dive.stat().tris }, window.__dive.bl ? window.__dive.bl() : {}));
  // точки готового кадра слоя: доля чисто чёрных, число разных цветов на трибунах, светлый ли лёд внизу
  T.pic = o => p.evaluate(o => new Promise(res => { window.__step(1, () => { const g = window.__mvp.g(); for (const k in o) g[k] = o[k]; }); const c = document.querySelector('.dive-gl'), q = document.createElement('canvas'); q.width = c.width; q.height = c.height; const x = q.getContext('2d'); x.drawImage(c, 0, 0); const w = q.width, h = q.height, d = x.getImageData(0, 0, w, h).data; let blk = 0, set = new Set(), ice = 0, n = 0; for (let i = 0; i < w * h; i++) { const r = d[i * 4], G = d[i * 4 + 1], b = d[i * 4 + 2], y = Math.floor(i / w) / h; if (r + G + b < 6) blk++; if (y > 0.05 && y < 0.45) set.add((r >> 4) * 256 + (G >> 4) * 16 + (b >> 4)); if (y > 0.55 && y < 0.75) { n++; if (r + G + b > 540) ice++; } } res({ black: blk / (w * h), colors: set.size, ice: ice / n }); }), o || T.last);
  T.shotV = n => p.locator('#rink').evaluate(e => { e.parentNode.setAttribute('data-shot', 1); }).then(() => p.locator('[data-shot]').first().screenshot({ path: OUT + '/volna2a-' + key + '-' + n + '.png' }));
  return T;
}
async function wave2a(br) {
  const tag = 'волна 2А: ', BR = process.env.BEFORE === '1';   // BEFORE=1: только снять те же кадры на прежней сборке (для листа «было и стало»)
  for (const key of (process.env.W2VIEWS || 'phone,small,desk').split(',')) {
    const vt = VIEWS[key].name + ', ', T = await w2Open(br, key, {}), p = T.p; await T.match(4);
    let c0 = null, c1 = null;
    if (!BR) await p.evaluate(() => { const gl = window.__dive.peek().gl, c = window.__glc = { tex: 0, buf: 0 }; if (!gl) return; [['Texture', 'tex'], ['Buffer', 'buf']].forEach(q => { const cr = gl['create' + q[0]].bind(gl), de = gl['delete' + q[0]].bind(gl); gl['create' + q[0]] = function () { c[q[1]]++; return cr(); }; gl['delete' + q[0]] = function (o) { if (o) c[q[1]]--; return de(o); }; }); });
    for (const a of ARENAS) {
      const kit = a.indexOf('gosti') === 0 ? { kit: await p.evaluate(k => Object.assign({}, window.__mvp.g().kit, { rv: k }), KIT_G) } : {};
      await T.place(a, Object.assign({ px: 176, py: 470 }, kit)); const b = await T.bl(), q = await T.pic(); await T.shotV('arena-' + a);
      if (!BR) { ck(tag + vt + 'арена ' + a + ': стоит своя модель, ошибок нет', b.model === a && !b.err && !b.derr && b.s >= 1, b);
        ck(tag + vt + 'арена ' + a + ': нет чёрных дыр, трибуны и зал нарисованы, лёд светлый', q.black < 0.01 && q.colors > 24 && q.ice > 0.8, q);
        ck(tag + vt + 'арена ' + a + ': фигурки первого ряда только на маленьких и полупустых', ['shkola', 'ded', 'medved'].indexOf(a) >= 0 ? b.fans > 0 : b.fans === 0, b.fans);
        await T.pic(Object.assign({}, T.last, { cw: 1 })); await T.hold(40, Object.assign({}, T.last, { cw: 1 })); const u = await T.bl(); await T.hold(60, Object.assign({}, T.last, { cw: -1 })); const d = await T.bl();
        ck(tag + vt + 'арена ' + a + ': зрители сидят, радуются и огорчаются вместе с полосками вида сверху, гости наоборот', b.mood.join() === '0,0' && u.mood.join() === '1,2' && d.mood.join() === '2,1', [b.mood, u.mood, d.mood]); }
      await T.off();
      const other = { px: 290, py: 420 }; await T.place(a, Object.assign(other, kit)); await T.shotV('bort-' + a); if (!BR) { const q2 = await T.pic(); ck(tag + vt + 'арена ' + a + ', герой у самого борта: нет чёрных дыр', q2.black < 0.02 && !(await T.bl()).derr, q2); } await T.off();
      if (!BR && a === 'gosti_b') c0 = await p.evaluate(() => Object.assign({ spr: window.__dive.stat().spr }, window.__glc)); }
    if (!BR) { for (const a of ARENAS) { await T.place(a, { px: 176, py: 470 }); await T.off(); } c1 = await p.evaluate(() => Object.assign({ spr: window.__dive.stat().spr }, window.__glc));
      ck(tag + vt + 'семь арен по второму кругу: модели прошлых матчей освобождены, память видеокарты не растёт', Math.abs((c1.tex - c1.spr) - (c0.tex - c0.spr)) <= 0 && c1.buf === c0.buf, [c0, c1]); }
    // гол и сейв
    // первый гол матча закрывает экран празднованием; смотрим тот, что виден из нырка: сетка дёргается, трибуны встают
    let gl0 = null, sv0 = false; T.dx = -6; for (let k = 0; k < 12 && !(gl0 && sv0); k++) { await T.place('ded', { px: 160, py: 330 }); await T.shoot(); let res = ''; for (let i = 0; i < 60 && !res; i++) { await T.hold(1, {}); res = await p.evaluate(() => { const g = window.__mvp.g(); return g.net > 0 ? 'гол' : g.puck.s !== 'fly' ? 'мимо' : ''; }); }
      await T.hold(5, {}); const st = await p.evaluate(() => ({ s: window.__dive.stat().s, ph: window.__dive.stat().phase, net: window.__mvp.g().net, la: !!window.__mvp.g().la, mood: window.__dive.bl ? window.__dive.bl().mood : [] })); if (res === 'гол' && !gl0 && st.s >= 1 && !st.la) { gl0 = st; await T.shotV('gol-ded'); await T.hold(18, {}); await T.shotV('gol-ded-1'); gl0.m2 = (await T.bl()).mood; } if (res === 'мимо' && !sv0 && st.s >= 1) { sv0 = true; await T.shotV('sejv-ded'); }
      for (let i = 0; i < 60 && await p.evaluate(() => { const g = window.__mvp.g(); return !!g.la || !!g.cele || window.__dive.stat().s > 0; }); i++) { await T.ev('pointerdown', 160, 220, 9); await T.ev('pointerup', 160, 220, 9); await T.hold(15, {}); } await T.again({ heat: 0 }); }
    if (!BR) ck(tag + vt + 'гол из нырка: сетка дёргается, камера ещё внизу, свои трибуны радуются; сейв тоже в кадре', gl0 && gl0.net > 0 && gl0.m2[0] === 1 && sv0, [gl0, sv0]);
    let e = await T.bl(); if (!BR) ck(tag + vt + 'бросок вблизи: ошибок нет', !e.derr && !e.err, e); await T.close();
    // критик: лезет, получает листки, пишет
    { const T = await w2Open(br, key, {}), p = T.p; await T.match(4); await T.place('stal', { px: 200, py: 330, heat: 0.85, core: true }, 120); await T.shotV('kritik-lezet'); if (!BR) { const cr = await T.hd(); await T.hold(14, { heat: 0.85, breath: 0.95, core: true, px: 200, py: 330 }); await T.shotV('kritik-listki'); await T.hold(40, { heat: 0.85, breath: 0.95, core: true, px: 200, py: 330 }); await T.shotV('kritik-pishet'); const cz = await T.hd(); ck(tag + vt + 'критик: был в голове, после выдоха листки улетели к нему на трибуну, он в кадре', cr.C.on && !cz.C.on && cz.crit.off >= 1 && !!cz.C.man && !cz.err, [cr.C, cz.C, cz.crit]); } await T.close(); }
    // руки Б
    if (!BR) { const T = await w2Open(br, key, { dvHands: 1 }), p = T.p; await T.match(4); await T.place('stal', { px: 176, py: 470 }); await T.shotV('ruki-b'); let b = await T.bl(); ck(tag + vt + 'руки Б: модель в кадре, ошибок нет', b.hands === 1 && !b.err && !b.derr, b);
      const shake = async h => { await T.hold(60, { heat: h, breath: 0, px: 176, py: 470, core: true }); return p.evaluate(h => { const c = document.querySelector('.dive-gl'), q = document.createElement('canvas'); q.width = c.width; q.height = Math.round(c.height * 0.25); const x = q.getContext('2d'); let last = null, sum = 0; for (let i = 0; i < 12; i++) { window.__step(1, () => { const g = window.__mvp.g(); g.heat = h; g.clock = 99; g.defs = []; g.px = 176; g.py = 470; g.vx = g.vy = 0; g.mg = Object.assign({}, g.mg, { speed: 0 }); }); x.drawImage(c, 0, -(c.height - q.height)); const d = x.getImageData(0, 0, q.width, q.height).data; if (last) for (let k = 0; k < d.length; k += 16) sum += Math.abs(d[k] - last[k]) > 24 ? 1 : 0; last = d; } return sum; }, h); };
      const s0 = await shake(0), s1 = await shake(0.9); await T.shotV('ruki-b-kipit'); ck(tag + vt + 'руки Б: при кипящей голове дрожат сильнее, чем при холодной', s1 > s0 * 1.3 + 50, [s0, s1]); await T.hold(5, { heat: 0 }); await T.shoot(); await T.hold(5, {}); await T.shotV('ruki-b-brosok'); b = await T.bl(); ck(tag + vt + 'руки Б: бросок без ошибок', !b.derr && !b.err, b); await T.close(); }
    // герой-защитник: площадка длиннее на 200
    { const T = await w2Open(br, key, { role: 'D' }), p = T.p; await T.match(4); const wh = await p.evaluate(() => window.__mvp.g().u4D || 0); await T.place('', { px: 176, py: 560 }); await T.shotV('zashchitnik'); if (!BR) { const b = await T.bl(), q = await T.pic(); ck(tag + vt + 'герой-защитник (длинная площадка): модель растянута по площадке, дыр нет', wh === 200 && !!b.model && b.arx[1] > 1.15 && q.black < 0.01 && !b.derr, [wh, b, q]); } await T.close(); }
  }
  if (BR) return;
  // настройка рук
  for (const lang of ['ru', 'en']) { const T = await open(br, { view: VIEWS.phone, state: { lang }, locale: lang === 'en' ? 'en-US' : 'ru-RU' }), p = T.p; await p.evaluate(() => { const e = document.createElement('button'); e.setAttribute('data-act', 'settings'); e.style.display = 'none'; document.getElementById('app').appendChild(e); e.click(); }); await T.wait(300);
    const tx = async () => (await (await p.$('[data-act="tgl"][data-k="dvhands"]')).textContent()), a = await tx(); await p.click('[data-act="tgl"][data-k="dvhands"]'); await T.wait(150); const b = await tx(), sv = await p.evaluate(() => JSON.parse(localStorage.getItem('ce-season-mvp-3')).dvHands); if (lang === 'ru') await (await p.$('[data-act="tgl"][data-k="dvhands"]')).scrollIntoViewIfNeeded(); await T.shot('volna2a-nastrojki-' + lang); await p.click('[data-act="tgl"][data-k="dvhands"]'); await T.wait(150); const c = await tx();
    ck(tag + (lang === 'en' ? 'английский, ' : '') + 'настройки: руки А по умолчанию, переключаются на Б и обратно, выбор запоминается', (lang === 'en' ? /HANDS: A/.test(a) && /HANDS: B/.test(b) && !/[А-Яа-я]/.test(a + b) : /РУКИ: А/.test(a) && /РУКИ: Б/.test(b)) && sv === 1 && c === a && !T.errs.length && !T.leaks.length, [a, b, c, sv, T.leaks]); await T.close(); }
  // запасные пути: не собрался шейдер моделей; не загрузилась текстура модели; не раскодировались картинки
  const bad = { 'шейдер моделей не собрался': () => { const a = WebGLRenderingContext.prototype.shaderSource, b = WebGLRenderingContext.prototype.getShaderParameter; WebGLRenderingContext.prototype.shaderSource = function (s, t) { if (/uCut/.test(t)) s.__bad = 1; return a.call(this, s, t); }; WebGLRenderingContext.prototype.getShaderParameter = function (s, q) { return s.__bad && q === this.COMPILE_STATUS ? false : b.call(this, s, q); }; },
    'модель арены не собралась': () => { const a = WebGLRenderingContext.prototype.texImage2D; WebGLRenderingContext.prototype.texImage2D = function () { if (arguments[1] > 0) throw new Error('проверка: текстура не влезла'); return a.apply(this, arguments); }; },
    'картинки моделей не раскодировались': () => { const d = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src'); Object.defineProperty(HTMLImageElement.prototype, 'src', { configurable: true, get: d.get, set: function (v) { const st = String(new Error().stack); d.set.call(this, /blPix/.test(st) ? 'data:image/png;base64,AAAA' : v); } }); } };
  for (const k in bad) { const T = await w2Open(br, 'phone', { dvHands: 1 }, bad[k]), p = T.p; await T.match(4); await T.place('', { px: 176, py: 470 }); const b = await T.bl(), q = await T.pic(); await T.shotV('zapas-' + Object.keys(bad).indexOf(k)); T.dx = 0; await T.shoot(); await T.hold(60, {});
    ck(tag + k + ': нырок молча идёт с прежней сценой, бросок засчитан, ошибок нет', b.ok && b.s >= 1 && !b.model && !b.derr && q.ice > 0.8 && await p.evaluate(() => window.__mvp.log().some(q => q.e === 'shot')) && !T.errs.length && !T.cons.length, [b, q, T.errs, T.cons]); await T.close(); }
}
// ---------- время кадра ----------
async function perf(br) {
  const tag = 'скорость: ';
  for (const key of ['phone', 'small', 'desk']) {
    const T = await open(br, { view: VIEWS[key] }); await T.start(3); await T.freeze();
    const meas = (ms, fin) => T.G(([ms, fin]) => new Promise(res => { window.__dive.dbg.finish = !!fin; window.__dive.reset(); const d0 = HTMLCanvasElement.prototype.getContext; let n = 0, w = 0, sum = 0, t0 = performance.now(), last = t0, js = 0; const L = window.__mvp;
      const f = t => { const now = performance.now(); const gp = now - last; last = now; n++; sum += gp; if (gp > w) w = gp; if (now - t0 < ms) requestAnimationFrame(f); else { const s = window.__dive.stat(); window.__dive.dbg.finish = false; res({ fps: 1000 * n / sum, avg: sum / n, worst: w, layer: s.ms, layerWorst: s.worst, layerFrames: s.frames, tris: s.tris }); } }; requestAnimationFrame(f); }), [ms, fin]);
    // время рисования кадра игрой: обёртка вокруг кадра
    await T.G(() => { const r0 = window.requestAnimationFrame; window.__ft = { n: 0, ms: 0, w: 0 }; window.requestAnimationFrame = function (f) { return r0.call(window, function (t) { const a = performance.now(); f(t); const d = performance.now() - a; window.__ft.n++; window.__ft.ms += d; if (d > window.__ft.w) window.__ft.w = d; }); }; });
    const ft = async () => { const q = await T.G(() => { const q = window.__ft; const r = { ms: q.n ? q.ms / q.n : 0, w: q.w, n: q.n }; q.n = 0; q.ms = 0; q.w = 0; return r; }); return q; };
    await T.wait(400); await ft(); const top = await meas(1500, false), ftTop = await ft();
    await T.aim(10); await T.deep(); await T.G(() => { const g = window.__mvp.g(); g.clock = 99; }); await ft(); const dv = await meas(1500, false), ftDv = await ft(); await T.G(() => { const g = window.__mvp.g(); g.clock = 99; }); const dvF = await meas(1500, true), ftF = await ft();
    // кипящая голова: красные края, критик, сердце, тёмные углы ворот (волна 1)
    await T.G(() => { window.__hotI = setInterval(() => { const g = window.__mvp.g(); if (g) { g.heat = 0.85; g.clock = 99; g.breath = 0; g.wasFull = false; g.over = 0; } }, 12); }); await T.wait(900); await ft(); const dvH = await meas(1500, false), ftH = await ft(), crH = await T.G(() => { clearInterval(window.__hotI); return window.__dive.crit ? window.__dive.crit().on : null; });
    await T.allUp(); const s = await T.stat();
    note('скорость, ' + VIEWS[key].name + ': вид сверху ' + top.fps.toFixed(0) + ' к/с, кадр игры ' + ftTop.ms.toFixed(2) + ' мс (худший ' + ftTop.w.toFixed(1) + '); в нырке ' + dv.fps.toFixed(0) + ' к/с, кадр игры ' + ftDv.ms.toFixed(2) + ' мс (худший ' + ftDv.w.toFixed(1) + '), из них слой ' + dv.layer.toFixed(2) + ' мс; с ожиданием видеокарты кадр ' + ftF.ms.toFixed(2) + ' мс (худший ' + ftF.w.toFixed(1) + '), слой ' + dvF.layer.toFixed(2) + ' мс (худший ' + dvF.layerWorst.toFixed(1) + '); с кипящей головой кадр ' + ftH.ms.toFixed(2) + ' мс (худший ' + ftH.w.toFixed(1) + '), слой ' + dvH.layer.toFixed(2) + ' мс; треугольников ' + dvF.tris + '; подготовка сцены в начале матча ' + s.warmMs.toFixed(1) + ' мс');
    ck(tag + VIEWS[key].name + ': в нырке кадр игры в среднем короче 8 мс, скорость не ниже 50 к/с', ftDv.ms < 8 && dv.fps >= 50, { ftDv, dv });
    ck(tag + VIEWS[key].name + ': с кипящей головой (красные края, критик) кадр игры в среднем короче 8 мс, скорость не ниже 50 к/с', ftH.ms < 8 && dvH.fps >= 50 && crH !== false, { ftH, dvH, crH });
    ck(tag + VIEWS[key].name + ': подготовка сцены в начале матча короче 60 мс, худший кадр слоя короче 25 мс', s.warmMs < 60 && dvF.layerWorst < 25, { warm: s.warmMs, worst: dvF.layerWorst });
    await T.close();
  }
}

(async () => {
  const br = await chromium.launch({ args: ['--enable-precise-memory-info', '--autoplay-policy=no-user-gesture-required'] });
  try {
    for (const key of ['phone', 'small', 'desk']) if (ONLY.indexOf(key) >= 0) await viewRun(br, key);
    if (ONLY.indexOf('misc') >= 0) await misc(br);
    if (ONLY.indexOf('det') >= 0) await det(br);
    if (ONLY.indexOf('perf') >= 0) await perf(br);
    if (ONLY.indexOf('head') >= 0) await heads(br);
    if (ONLY.indexOf('w1') >= 0) await wave1(br);
    if (ONLY.indexOf('w2a') >= 0) await wave2a(br);
    if (SHOTS) await shots(br);
  } catch (e) { fail++; console.log('FAIL проверка оборвалась :: ' + (e && e.stack || e)); }
  await br.close();
  console.log(fail ? 'НЫРОК: НЕ ПРОШЛО ' + fail + ' из ' + n : 'НЫРОК: ВСЁ В ПОРЯДКЕ (' + n + ' проверок)');
  process.exit(fail ? 1 : 0);
})();
