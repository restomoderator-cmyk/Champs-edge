// Проверка нырка камеры (25 декабря 2026) в настоящем Chromium: телефон 390x844 с касаниями, маленький телефон 360x640, компьютер 1280x800 с мышью.
// Что проверяет: слой лежит точно на холсте матча; вход, удержание, бросок, полёт шайбы и возврат; быстрый щелчок без нырка; два пальца; кнопки игры под слоем;
//   срыв прицела (отбор, сирена, пауза); гол и празднование; итог матча и повторный вход; поворот экрана и масштаб страницы; 25 нырков подряд без роста памяти видеокарты;
//   сброс рисунка видеокартой и возврат; игра без WebGL и со сломанным шейдером; выключатель в настройках; английская версия;
//   один и тот же записанный ввод с нырком и без даёт тот же матч (счёт, журнал, состояние, число случайных чисел); время кадра.
// Запуск: node divecheck.js [папка для снимков]     DIR=папка со сборкой (season-next.html), по умолчанию эта
//   ONLY=phone,small,desk,det,perf,misc,head   часть проверок (head: состояния головы в нырке, этап 2а)     SHOTS=1 снять серии кадров (вход, прицел, бросок, гол, возврат)     MATCHES=3,7,12 матчи для обхода
// Сборка: SEASON_GEO=0 SEASON_OUT=<папка> python3 build_next.py; DIR=<папка> node divecheck.js
// Итог: строка «НЫРОК: ВСЁ В ПОРЯДКЕ» или список того, что не прошло; код выхода 1 при ошибках.
const { chromium } = require('/opt/node-tools/node_modules/playwright'); const fs = require('fs');
const D = process.env.DIR || __dirname, OUT = process.argv[2] || '/tmp/season-divecheck', PAGE = 'file://' + D + '/season-next.html';
const ONLY = (process.env.ONLY || 'phone,small,desk,misc,head,det,perf').split(','), SHOTS = process.env.SHOTS === '1', MATCHES = (process.env.MATCHES || '3,7,12').split(',').map(Number);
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
async function detRun(br, dive, frames, mid) {
  const T = await open(br, { view: { w: 390, h: 844, dpr: 1, touch: true }, init: VCLOCK, state: { dive: dive, nofight: false } }), p = T.p;
  await p.evaluate(() => window.__step(30)); if (await p.$('.hs[data-act="matches"]')) await p.click('.hs[data-act="matches"]'); await p.evaluate(() => window.__step(10));
  await p.click(`.node[data-act="match"][data-m="${mid}"]`); await p.evaluate(() => window.__step(10));
  for (let i = 0; i < 30 && !(await p.evaluate(() => !!window.__mvp.g() && !!document.getElementById('rink'))); i++) { const b = await p.$('[data-act="go"], [data-act="decided"], [data-skip5], [data-act="after"]'); if (b) await b.click().catch(() => {}); await p.evaluate(() => window.__step(10)); }
  const res = await p.evaluate(([frames]) => {
    const cv = () => document.getElementById('rink'), snap = []; let dives = 0, was = false;
    const ev = (type, id, x, y) => { const c = cv(); if (!c) return; const r = c.getBoundingClientRect(); c.dispatchEvent(new PointerEvent(type, { pointerId: id, clientX: r.left + x / 320 * r.width, clientY: r.top + y / 470 * r.height, bubbles: true, cancelable: true, pointerType: 'touch' })); };
    // запись ввода, одна и та же в обоих прогонах: цикл 200 кадров. Левый палец водит героя, правый целится разное время и в разные стороны, раз в цикл быстрый щелчок, касание по центру закрывает карточки
    const each = k => { const c = k % 200, n = Math.floor(k / 200), g = window.__mvp.g(); if (!g || !cv()) return;
      if (c === 2) ev('pointerdown', 11, 80, 420); if (c > 2 && c < 150 && c % 4 === 0) ev('pointermove', 11, 80 + 26 * Math.sin(n * 1.3 + c / 40), 420 - 22 * Math.cos(n * 0.7 + c / 55)); if (c === 150) ev('pointerup', 11, 80, 420);
      const hold = 30 + (n * 37) % 90, off = ((n * 53) % 90) - 45;
      if (c === 20) ev('pointerdown', 12, 240, 380); if (c > 20 && c < 20 + hold && c % 3 === 0) ev('pointermove', 12, 240 + off * Math.min(1, (c - 20) / 20), 395); if (c === 20 + hold) ev('pointerup', 12, 240 + off, 395);
      if (c === 160) ev('pointerdown', 13, 160, 220); if (c === 163) ev('pointerup', 13, 160, 220);
      if (c === 175) ev('pointerdown', 14, 250, 300); if (c === 180) ev('pointerup', 14, 250, 300);
      const d = window.__dive && window.__dive.stat().s > 0.5; if (d && !was) dives++; was = !!d;
      if (k % 20 === 0) snap.push([k, +g.px.toFixed(3), +g.py.toFixed(3), +g.heat.toFixed(4), g.puck.s, +g.gx.toFixed(3), g.you, g.riv, g.seg, +(g.t || 0).toFixed(3), +(g.cwS || 0).toFixed(5), window.__rndN]); };
    window.__step(frames, each);
    const L = window.__mvp.log();
    return { dives, snap, rnd: window.__rndN, final: !!document.querySelector('.final'), score: (document.querySelector('.final') || {}).textContent || '', derr: window.__dive ? window.__dive.err() : '',
      log: L.map(r => r.e + ':' + JSON.stringify(Object.keys(r).filter(k => k !== 'ts' && !/^\d\d:\d\d:\d\d$/.test(String(r[k]))).sort().map(k => r[k]))) };
  }, [frames]);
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
  ck(tag + 'с нырком были нырки, ошибок нет', c.dives >= 5 && !c.derr && !c.errs.length, { dives: c.dives, err: c.derr, errs: c.errs });
  ck(tag + 'с нырком и без: тот же счёт, тот же журнал, то же состояние, столько же случайных чисел', cmp(a, c) === '', cmp(a, c));
  note('тот же ввод: матч ' + mid + ', ' + frames + ' кадров, итог «' + a.score.trim().slice(0, 12) + '», бросков ' + shots + ', голов ' + goals + ', событий в журнале ' + a.log.length + ', нырков ' + c.dives + ', случайных чисел ' + a.rnd);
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

// ---------- время кадра ----------
async function perf(br) {
  const tag = 'скорость: ';
  for (const key of ['phone', 'desk']) {
    const T = await open(br, { view: VIEWS[key] }); await T.start(3); await T.freeze();
    const meas = (ms, fin) => T.G(([ms, fin]) => new Promise(res => { window.__dive.dbg.finish = !!fin; window.__dive.reset(); const d0 = HTMLCanvasElement.prototype.getContext; let n = 0, w = 0, sum = 0, t0 = performance.now(), last = t0, js = 0; const L = window.__mvp;
      const f = t => { const now = performance.now(); const gp = now - last; last = now; n++; sum += gp; if (gp > w) w = gp; if (now - t0 < ms) requestAnimationFrame(f); else { const s = window.__dive.stat(); window.__dive.dbg.finish = false; res({ fps: 1000 * n / sum, avg: sum / n, worst: w, layer: s.ms, layerWorst: s.worst, layerFrames: s.frames, tris: s.tris }); } }; requestAnimationFrame(f); }), [ms, fin]);
    // время рисования кадра игрой: обёртка вокруг кадра
    await T.G(() => { const r0 = window.requestAnimationFrame; window.__ft = { n: 0, ms: 0, w: 0 }; window.requestAnimationFrame = function (f) { return r0.call(window, function (t) { const a = performance.now(); f(t); const d = performance.now() - a; window.__ft.n++; window.__ft.ms += d; if (d > window.__ft.w) window.__ft.w = d; }); }; });
    const ft = async () => { const q = await T.G(() => { const q = window.__ft; const r = { ms: q.n ? q.ms / q.n : 0, w: q.w, n: q.n }; q.n = 0; q.ms = 0; q.w = 0; return r; }); return q; };
    await T.wait(400); await ft(); const top = await meas(1500, false), ftTop = await ft();
    await T.aim(10); await T.deep(); await T.G(() => { const g = window.__mvp.g(); g.clock = 99; }); await ft(); const dv = await meas(1500, false), ftDv = await ft(); await T.G(() => { const g = window.__mvp.g(); g.clock = 99; }); const dvF = await meas(1500, true), ftF = await ft();
    await T.allUp(); const s = await T.stat();
    note('скорость, ' + VIEWS[key].name + ': вид сверху ' + top.fps.toFixed(0) + ' к/с, кадр игры ' + ftTop.ms.toFixed(2) + ' мс (худший ' + ftTop.w.toFixed(1) + '); в нырке ' + dv.fps.toFixed(0) + ' к/с, кадр игры ' + ftDv.ms.toFixed(2) + ' мс (худший ' + ftDv.w.toFixed(1) + '), из них слой ' + dv.layer.toFixed(2) + ' мс; с ожиданием видеокарты кадр ' + ftF.ms.toFixed(2) + ' мс (худший ' + ftF.w.toFixed(1) + '), слой ' + dvF.layer.toFixed(2) + ' мс (худший ' + dvF.layerWorst.toFixed(1) + '); треугольников ' + dvF.tris + '; подготовка сцены в начале матча ' + s.warmMs.toFixed(1) + ' мс');
    ck(tag + VIEWS[key].name + ': в нырке кадр игры в среднем короче 8 мс, скорость не ниже 50 к/с', ftDv.ms < 8 && dv.fps >= 50, { ftDv, dv });
    ck(tag + VIEWS[key].name + ': подготовка сцены в начале матча короче 60 мс, худший кадр слоя короче 25 мс', s.warmMs < 60 && dvF.layerWorst < 25, { warm: s.warmMs, worst: dvF.layerWorst });
    await T.close();
  }
}

(async () => {
  const br = await chromium.launch({ args: ['--enable-precise-memory-info'] });
  try {
    for (const key of ['phone', 'small', 'desk']) if (ONLY.indexOf(key) >= 0) await viewRun(br, key);
    if (ONLY.indexOf('misc') >= 0) await misc(br);
    if (ONLY.indexOf('det') >= 0) await det(br);
    if (ONLY.indexOf('perf') >= 0) await perf(br);
    if (ONLY.indexOf('head') >= 0) await heads(br);
    if (SHOTS) await shots(br);
  } catch (e) { fail++; console.log('FAIL проверка оборвалась :: ' + (e && e.stack || e)); }
  await br.close();
  console.log(fail ? 'НЫРОК: НЕ ПРОШЛО ' + fail + ' из ' + n : 'НЫРОК: ВСЁ В ПОРЯДКЕ (' + n + ' проверок)');
  process.exit(fail ? 1 : 0);
})();
