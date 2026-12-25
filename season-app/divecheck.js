// Проверка нырка камеры (25 декабря 2026) в настоящем Chromium: телефон 390x844 с касаниями, маленький телефон 360x640, компьютер 1280x800 с мышью.
// Что проверяет: слой лежит точно на холсте матча; вход, удержание, бросок, полёт шайбы и возврат; быстрый щелчок без нырка; два пальца; кнопки игры под слоем;
//   срыв прицела (отбор, сирена, пауза); гол и празднование; итог матча и повторный вход; поворот экрана и масштаб страницы; 25 нырков подряд без роста памяти видеокарты;
//   сброс рисунка видеокартой и возврат; игра без WebGL и со сломанным шейдером; выключатель в настройках; английская версия;
//   один и тот же записанный ввод с нырком и без даёт тот же матч (счёт, журнал, состояние, число случайных чисел); время кадра;
//   волна 1 «Голова от первого лица» (часть w1): ворота сжимаются и растут, свободный лёд, звук головы и пауза, внутренний критик и человечек с блокнотом, голос со скамейки,
//   «Стоп, дышим» внутри нырка (те же времена и тот же итог, что у тёмного экрана), полупрозрачные плашки, настройки (сила эффектов, только на полном фокусе, вибрация), английский.
// Запуск: node divecheck.js [папка для снимков]     DIR=папка со сборкой (season-next.html), по умолчанию эта
//   волна 3 «Вне броска» (часть w3): скамейка между периодами, вспышки памяти, урок выдоха в нырке, экраны после матча («Что было в голове», разбор с критиком, повтор гола, карточка, ролик), пути 2 и 3.
//   волна 4А «Двор» (часть w4a): хвосты волны 3 (палец на экране итога, «промах» с добиванием, память на 100 нырках и 10 повторах), ночной каток и 3 на 3 во дворе от первого лица, закон «тот же ввод» для обоих.
//   волна 4Б (часть w4b): «Буллит дня» и «Играй за Штангу» во дворе от первого лица (три экрана, английский), режим мастера (настройка, матч, закон «тот же ввод»). Её части W5=row,day,post,once,pro,law.
//   волна 5 (часть w5): вещи (клюшки и краги), вывески на бортах, «Холодная голова», пауза 3 на 3 под пальцем, руки Б и кнопка «Характер», верх кадра на Школе и катке Деда.
//     W5P=pause,gear,ads,ex,row,hb,law   части волны 5; W5VIEWS=phone,small,desk; W5F=кадров в прогонах «тот же ввод» с вещами (по умолчанию 6000)
//   ONLY=phone,small,desk,det,perf,misc,head,w1,w2a,w2b,w3,w4a,w4b,w5   часть проверок (head: состояния головы в нырке, этап 2а; w1: волна 1; w2a: модели из Blender; w2b: волна 2Б; w3: волна 3, её части W3=bench,mem,les,res,vid,path,set; w4a: волна 4А, её части W4=tail,mem,night,r3,law)     SHOTS=1 снять серии кадров (вход, прицел, бросок, гол, возврат)     MATCHES=3,7,12 матчи для обхода
// Сборка: SEASON_GEO=0 SEASON_OUT=<папка> python3 build_next.py; DIR=<папка> node divecheck.js
// Итог: строка «НЫРОК: ВСЁ В ПОРЯДКЕ» или список того, что не прошло; код выхода 1 при ошибках.
const { chromium } = require('/opt/node-tools/node_modules/playwright'); const fs = require('fs');
const D = process.env.DIR || __dirname, OUT = process.argv[2] || '/tmp/season-divecheck', PAGE = 'file://' + D + '/season-next.html';
const ONLY = (process.env.ONLY || 'phone,small,desk,misc,head,w1,w2a,w2b,w3,w4a,w4b,w5,det,perf').split(','), SHOTS = process.env.SHOTS === '1', MATCHES = (process.env.MATCHES || '3,7,12').split(',').map(Number);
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
  if (o.init2) await ctx.addInitScript(o.init2);   // волна 5: второй скрипт до загрузки (вещи, надетые заранее)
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
  await T.freeze(); await T.G(() => { const g = window.__mvp.g(); g.gx = 138; }); await T.aim(0); await T.deep(); const m0 = await T.G(() => window.__mvp.log().filter(q => q.e === 'miss' || q.e === 'rebound').length); await T.wait(300); await T.up(2);
  /* волна 4А: отбитый бросок иногда даёт добивание (rebound), и тогда запись «промах» появляется только после него, через 2–3 секунды: раньше проверка ждала одну запись «промах» 2,5 секунды и раз в десятки прогонов не дожидалась. Не гол это и в том, и в другом случае */
  const missed = await T.until(a => window.__mvp.log().filter(q => q.e === 'miss' || q.e === 'rebound').length > a, 2500, m0); const backM = await T.upView(6000); ck(tag + 'промах: камера возвращается', missed && backM, { missed, backM });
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
  /* волна 4А: нажатие этой же проверки (она тапает по катку, пока ждёт итог) могло прийтись уже на экран итога, на кнопку «ЧТО БЫЛО В ГОЛОВЕ» или «ПОВТОР ГОЛА»: открывался их экран, закрывал «ДАЛЬШЕ», и проверка ждала по 30 секунд на нажатие. Теперь игра первые полсекунды экрана итога эти две кнопки не слушает */
  const ovFin = !!(await T.p.$('#dvov')); ck(tag + 'итог матча: палец, оставшийся на экране в момент сирены, не открывает «Что было в голове» и повтор', !ovFin, ovFin); if (ovFin) await T.p.click('[data-act="dvclose"]', { timeout: 2500 }).catch(() => {});
  const again = await T.p.$('[data-act="again"], [data-act="replay"]'); if (again) { await again.click(); for (let i = 0; i < 40; i++) { if (await T.G(() => !!document.getElementById('rink') && !!window.__mvp.g())) break; const b = await T.p.$('[data-act="go"], [data-act="decided"], [data-skip5]'); if (b) await b.click().catch(() => {}); await T.wait(150); } await T.ready(); await T.box(); }
  else { for (let i = 0; i < 30; i++) { if (await T.p.$('.hs[data-act="matches"], .node[data-act="match"]')) break; const b = await T.p.$('[data-act="dvclose"]') || await T.p.$('[data-act="after"], [data-act="go"], [data-act="home"], [data-skip5], [data-act="choose"]'); if (b) { const what = await b.evaluate(e => (e.getAttribute('data-act') || 'skip') + ', экран «' + ((document.querySelector('.tag') || {}).textContent || '').slice(0, 30) + '», видна: ' + !!(e.offsetWidth || e.offsetHeight)).catch(() => ''); await b.click({ timeout: 2500 }).catch(() => { note('после итога кнопка не нажалась за 2,5 с (' + what + '): проверка идёт дальше'); }); } await T.wait(200); } await T.start(MATCHES[0]); }   /* без своего срока нажатие на невидимую кнопку ждёт 30 секунд, и так до 30 раз */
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
  // настоящие часы можно вернуть (запись ролика повтора идёт в настоящем времени)
  const R0 = { raf: window.requestAnimationFrame.bind(window), caf: window.cancelAnimationFrame.bind(window), now: performance.now.bind(performance), st: window.setTimeout.bind(window), ct: window.clearTimeout.bind(window), dn: Date.now };
  window.__realClock = function () { window.requestAnimationFrame = R0.raf; window.cancelAnimationFrame = R0.caf; performance.now = R0.now; window.setTimeout = R0.st; window.clearTimeout = R0.ct; Date.now = R0.dn; };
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
  opt = opt || {}; const T = await open(br, { view: { w: 390, h: 844, dpr: 1, touch: true }, init: VCLOCK, init2: opt.init2, state: Object.assign({ dive: dive, nofight: false, dvIntro: true, dvBench: true, dvMem: true }, opt.state || {}) }), p = T.p;   // выход на лёд (волна 2Б) в этих прогонах включён, как у игрока
  if (opt.pre) await p.evaluate(opt.pre);   // волна 5: вещи надеваются до матча, одинаково в обоих прогонах
  await p.evaluate(() => window.__step(30)); if (opt.night) await p.evaluate(() => { window.__dive.night(true); window.__step(10); });   /* волна 4А: ночной каток за гаражами, вход тот же при включённом и выключенном нырке */
  else { if (await p.$('.hs[data-act="matches"]')) await p.click('.hs[data-act="matches"]'); await p.evaluate(() => window.__step(10));
  await p.click(`.node[data-act="match"][data-m="${mid}"]`); await p.evaluate(() => window.__step(10)); }
  for (let i = 0; i < 30 && !(await p.evaluate(() => !!window.__mvp.g() && !!document.getElementById('rink'))); i++) { const b = await p.$('[data-act="go"], [data-act="decided"], [data-skip5], [data-act="after"]'); if (b) await b.click().catch(() => {}); await p.evaluate(() => window.__step(10)); }
  const res = await p.evaluate(([frames, long, soAt, screens, clicks]) => {
    const cv = () => document.getElementById('rink'), snap = []; let bench = 0, memWhy = {}, les = 0, lesMax = -1, dives = 0, was = false, calmIn = 0, wasC = false, calms = 0, wasG = false, crit = null, soShots = 0, soWas = -1, early = 0, wasE = false, cnHold = 0, wasH = false, glance = 0, wasGl = false, model = ''; const CY = long ? 280 : 200;
    const ev = (type, id, x, y) => { const c = cv(); if (!c) return; const r = c.getBoundingClientRect(); c.dispatchEvent(new PointerEvent(type, { pointerId: id, clientX: r.left + x / 320 * r.width, clientY: r.top + y / 470 * r.height, bubbles: true, cancelable: true, pointerType: 'touch' })); };
    // запись ввода, одна и та же в обоих прогонах: цикл 200 кадров. Левый палец водит героя, правый целится разное время и в разные стороны, раз в цикл быстрый щелчок, касание по центру закрывает карточки
    const seenScr = {}; const each = k => { const c = k % CY, n = Math.floor(k / CY), g = window.__mvp.g();
      /* экраны между периодами в матчах путей 2 и 3 (выбор, шкафчик): раз в полсекунды нажимается первая кнопка продолжения, одинаково в обоих прогонах; экран итога не трогается */
      if (clicks && !cv() && k % 30 === 0 && !document.querySelector('.final')) { const b = document.querySelector('[data-act="decided"], [data-skip5], [data-act="choose"], [data-act="go"], .opt[data-act], .btn[data-act]'); if (b && b.getAttribute('data-act') !== 'after' && b.getAttribute('data-act') !== 'home' && b.getAttribute('data-act') !== 'dvnyard') { seenScr[b.getAttribute('data-act') || 'skip'] = 1; b.click(); } }
      if (!g || !cv()) return;
      if (soAt && k === soAt && !g.so) { g.seg = 3; g.t = g.segLen - 0.3; g.riv = g.you; }   /* буллиты: одна и та же правка состояния на одном и том же кадре в обоих прогонах (овертайм кончается вничью) */
      if (g.so && g.so.n !== soWas) { soWas = g.so.n; soShots++; } if (window.__dive && window.__dive.w2b) { const s2 = window.__dive.stat(), w2 = window.__dive.w2b(), e = s2.phase === 'aim' && g.puck.s === 'in'; if (e && !wasE) early++; wasE = e; if (w2.cnHold && !wasH) cnHold++; wasH = !!w2.cnHold; const gl = s2.phase === 'glance'; if (gl && !wasGl) glance++; wasGl = gl; if (window.__dive.bl().model) model = window.__dive.bl().model; }
      if (c === 2) ev('pointerdown', 11, 80, 420); if (c > 2 && c < 150 && c % 4 === 0) ev('pointermove', 11, 80 + 26 * Math.sin(n * 1.3 + c / 40), 420 - 22 * Math.cos(n * 0.7 + c / 55)); if (c === 150) ev('pointerup', 11, 80, 420);
      const hold = long ? 40 + (n * 61) % 200 : 30 + (n * 37) % 90, off = ((n * 53) % 90) - 45;   /* long: правый палец держит до четырёх секунд, чтобы «Стоп, дышим» можно было довести до конца */
      if (c === 20) ev('pointerdown', 12, 240, 380); if (c > 20 && c < 20 + hold && c % 3 === 0) ev('pointermove', 12, 240 + off * Math.min(1, (c - 20) / 20), 395); if (c === 20 + hold) ev('pointerup', 12, 240 + off, 395);
      if (c === 160) ev('pointerdown', 13, 160, 220); if (c === 163) ev('pointerup', 13, 160, 220);
      if (c === 175) ev('pointerdown', 14, 250, 300); if (c === 180) ev('pointerup', 14, 250, 300);
      if (window.__dive && window.__dive.w3) { const w3 = window.__dive.w3(); if (w3.bn) bench++; if (w3.memWhy) memWhy[w3.memWhy] = 1; if (w3.les) les++; } if (g.lesson < 9 && g.lesson > lesMax) lesMax = g.lesson;
      const d = window.__dive && window.__dive.stat().s > 0.5; if (d && !was) dives++; was = !!d; const ci = !!(window.__dive && window.__dive.calmIn()); if (ci && !wasC) calmIn++; wasC = ci; const cg = !!(g.calm && g.calm.mode !== 'back'); if (cg && !wasG) calms++; wasG = cg; if (g.crit) crit = [g.crit.n, g.crit.off];
      if (k % 20 === 0) snap.push([k, +g.px.toFixed(3), +g.py.toFixed(3), +g.heat.toFixed(4), g.puck.s, +g.gx.toFixed(3), g.you, g.riv, g.seg, +(g.t || 0).toFixed(3), +(g.cwS || 0).toFixed(5), window.__rndN, g.so ? g.so.n + ':' + g.so.you + ':' + g.so.riv : '', g.cn ? +g.cn.t.toFixed(3) : -1, +(g.recvAge || 0).toFixed(3), g.buzz || 0]); };
    window.__step(frames, each);
    // волна 3: после матча открываются новые экраны (только в прогоне с нырком; кадров в обоих прогонах проходит поровну)
    const scr = {}, tap = a => { const e = document.querySelector('[data-act="' + a + '"]'); if (e) e.click(); return !!e; }; let w3end = null;
    if (screens) { if (window.__dive && window.__dive.w3state) window.__dive.w3state.resAt = 0; scr.res = !!document.getElementById('dvres'); scr.head = tap('dvhead'); window.__step(5); scr.says = document.querySelectorAll('#dvov .dvsay').length; tap('dvclose'); window.__step(3); scr.rep = tap('dvrep'); window.__step(420); scr.repDone = !!(window.__dive && window.__dive.w3 && window.__dive.w3().repS && window.__dive.w3().repS.done); scr.card = tap('dvcard'); window.__step(5); scr.cardOk = !!document.querySelector('#dvcardbox img, #dvcardbox canvas'); tap('dvclose'); window.__step(5); scr.closed = !document.getElementById('dvov'); }
    if (window.__dive && window.__dive.w3) { const w = window.__dive.w3(); w3end = { memTot: w.memTot, res: w.res }; }
    // сохранение игрока без выключателей нырка: прогресс, награды, звёзды, очки
    const sortd = v => Array.isArray(v) ? v.map(sortd) : v && typeof v === 'object' ? Object.keys(v).sort().reduce((o, k) => { o[k] = sortd(v[k]); return o; }, {}) : v; let save = ''; try { const s = JSON.parse(localStorage.getItem('ce-season-mvp-3')); Object.keys(s).forEach(k => { if (/^dv/.test(k) || k === 'dive') delete s[k]; }); save = JSON.stringify(sortd(s)); } catch (e) { save = 'нет: ' + e; }
    const L = window.__mvp.log();
    return { save, scr, w3end, nightEnd: !!document.querySelector('[data-act="dvnyard"]'), seenScr: Object.keys(seenScr), bench, memWhy: Object.keys(memWhy), les, lesMax, dives, calmIn, calms, crit, snap, rnd: window.__rndN, final: !!document.querySelector('.final'), score: (document.querySelector('.final') || {}).textContent || '', derr: window.__dive ? window.__dive.err() : '', bl: window.__dive && window.__dive.bl ? window.__dive.bl() : null, soShots, early, cnHold, glance, model, peeks: window.__dive ? window.__dive.stat().peeks || 0 : 0, w2b: window.__dive && window.__dive.w2b ? window.__dive.w2b() : null, w5: window.__dive && window.__dive.w5 ? window.__dive.w5() : null,
      log: L.map(r => r.e + ':' + JSON.stringify(Object.keys(r).filter(k => k !== 'ts' && !/^\d\d:\d\d:\d\d$/.test(String(r[k]))).sort().map(k => r[k]))) };
  }, [frames, !!opt.long, opt.so || 0, !!opt.screens, !!opt.clicks]);
  res.errs = T.errs; await T.close(); return res;
}
async function det(br) {
  const frames = +process.env.DETF || 14000, mid = +process.env.DETM || 3, tag = 'тот же ввод: ';
  const a = await detRun(br, false, frames, mid, { screens: true }), b = await detRun(br, false, frames, mid, { screens: true }), c = await detRun(br, true, frames, mid, { screens: true });
  const cmp = (x, y) => { for (let i = 0; i < Math.max(x.snap.length, y.snap.length); i++) if (JSON.stringify(x.snap[i]) !== JSON.stringify(y.snap[i])) return 'состояние расходится с кадра ' + (x.snap[i] || y.snap[i])[0] + ': ' + JSON.stringify(x.snap[i]) + ' / ' + JSON.stringify(y.snap[i]);
    for (let i = 0; i < Math.max(x.log.length, y.log.length); i++) if (x.log[i] !== y.log[i]) return 'журнал расходится, строка ' + i + ': ' + x.log[i] + ' / ' + y.log[i]; if (x.save !== y.save) { let sa = {}, sb = {}; try { sa = JSON.parse(x.save); sb = JSON.parse(y.save); } catch (e) {} const k = Object.keys(Object.assign({}, sa, sb)).filter(k => JSON.stringify(sa[k]) !== JSON.stringify(sb[k])); return 'сохранение расходится: ' + k.slice(0, 5).join(', ') + ' :: ' + JSON.stringify(sa[k[0]]).slice(0, 120) + ' / ' + JSON.stringify(sb[k[0]]).slice(0, 120); }
    return x.score !== y.score ? 'счёт расходится' : x.rnd !== y.rnd ? 'разное число случайных чисел' : ''; };
  const shots = a.log.filter(l => /^shot:/.test(l)).length, goals = a.log.filter(l => /^goal:/.test(l)).length;
  ck(tag + 'матч ' + mid + ' доигран до итога, в нём есть броски и голы', a.final && shots >= 5 && goals >= 1, { final: a.final, shots, goals });
  ck(tag + 'проверка честная: два прогона без нырка совпадают', cmp(a, b) === '', cmp(a, b));
  ck(tag + 'с нырком были нырки, ошибок нет', c.dives >= 5 && !c.derr && !c.errs.length && !!c.bl && !!c.bl.model && !c.bl.err, { bl: c.bl, dives: c.dives, err: c.derr, errs: c.errs });
  ck(tag + 'с нырком и без: тот же счёт, тот же журнал, то же состояние, столько же случайных чисел, то же сохранение (прогресс, звёзды, очки)', cmp(a, c) === '', cmp(a, c));
  // волна 3: в прогоне с нырком после матча открыты «Что было в голове», повтор гола и карточка; сохранение сравнивается уже после них
  ck(tag + 'волна 3: в прогоне с нырком была скамейка между периодами; после матча открыты новые экраны (голова, разбор, повтор до конца, карточка) и закрыты', c.bench >= 100 && c.scr.res && c.scr.head && c.scr.says >= 2 && c.scr.rep && c.scr.repDone && c.scr.card && c.scr.cardOk && c.scr.closed && !a.scr.res, { bench: c.bench, scr: c.scr, a: a.scr });
  ck(tag + 'волна 3: сохранение не пустое, в нём пройденный матч', a.save.length > 500 && /"done"/.test(a.save), a.save.slice(0, 80));
  // второй ввод: звук включён, сила эффектов «сильно», «Стоп, дышим» ещё не пройден (первые разы красной головы), правый палец держит подолгу
  if (process.env.DET2 !== '0') { const st = { calmN: 0, sound: true }, f2 = +process.env.DETF2 || 9000, d2 = await detRun(br, false, f2, mid, { state: st, long: true }), e2 = await detRun(br, true, f2, mid, { state: Object.assign({ dvFx: 2, dvHands: 1 }, st), long: true });
    ck(tag + 'второй ввод (звук включён, долгие удержания): в матче был «Стоп, дышим», с нырком были нырки, ошибок нет', d2.calms >= 1 && e2.calms === d2.calms && e2.dives >= 5 && !!e2.bl && !!e2.bl.model && e2.bl.hands === 1 && !e2.derr && !e2.errs.length && !d2.errs.length, { bl: e2.bl, calms: [d2.calms, e2.calms], dives: e2.dives, err: e2.derr, errs: e2.errs.concat(d2.errs) });
    ck(tag + 'второй ввод, с нырком (сила «сильно») и без: тот же счёт, тот же журнал, то же состояние, столько же случайных чисел', cmp(d2, e2) === '', cmp(d2, e2));
    note('второй ввод: ' + f2 + ' кадров, «Стоп, дышим» ' + d2.calms + ' раз, из них внутри нырка ' + e2.calmIn + ', нырков ' + e2.dives + ', критик лез ' + (e2.crit ? e2.crit[0] : 0) + ' раз, отправлен на трибуну ' + (e2.crit ? e2.crit[1] : 0) + ' раз (в последнем матче прогона), случайных чисел ' + d2.rnd); }
  // волна 2Б, третий ввод: матч 20 против «Звезды Столицы» на её арене: бросок в касание, комбинации с пасом, Принц, выход на лёд, вставки празднования
  if (process.env.DET3 !== '0') { const st = { calmN: 0, sound: true }, f3 = +process.env.DETF3 || 9000, m3 = +process.env.DETM3 || 20, a3 = await detRun(br, false, f3, m3, { state: st, long: true }), b3 = await detRun(br, true, f3, m3, { state: st, long: true });
    ck(tag + 'третий ввод (матч ' + m3 + ', арена из Blender, выход на лёд включён): с нырком были нырки и выход на лёд, ошибок нет', b3.dives >= 5 && !!b3.model && b3.w2b && b3.w2b.tuns >= 1 && !b3.derr && !b3.errs.length && !a3.errs.length, { model: b3.model, dives: b3.dives, tuns: b3.w2b && b3.w2b.tuns, err: b3.derr, errs: b3.errs.concat(a3.errs) });
    ck(tag + 'третий ввод, с нырком и без: тот же счёт, тот же журнал, то же состояние, столько же случайных чисел', cmp(a3, b3) === '', cmp(a3, b3));
    note('третий ввод: матч ' + m3 + ', арена ' + b3.model + ', ' + f3 + ' кадров, нырков ' + b3.dives + ', из них до приёма паса (бросок в касание) ' + b3.early + ', голов с показом до вставки празднования ' + b3.cnHold + ', взглядов на партнёра из нырка ' + b3.glance + ', в виде сверху ' + b3.peeks + ', Принц подмигнул ' + (b3.w2b ? b3.w2b.winks : 0) + ' раз, выходов на лёд ' + (b3.w2b ? b3.w2b.tuns : 0) + ', «Стоп, дышим» ' + b3.calms + ' (в нырке ' + b3.calmIn + '), событий в журнале ' + a3.log.length + ', случайных чисел ' + a3.rnd);
    // четвёртый ввод: буллиты. Овертайм кончается вничью одной и той же правкой состояния на 400-м кадре в обоих прогонах, дальше только записанный ввод
    const f4 = +process.env.DETF4 || 6000, a4 = await detRun(br, false, f4, m3, { state: st, long: true, so: 400 }), b4 = await detRun(br, true, f4, m3, { state: st, long: true, so: 400 }), so4 = a4.log.filter(l => /^shootout:/.test(l)).length;
    ck(tag + 'четвёртый ввод (буллиты): серия буллитов была, в ней были броски, с нырком были нырки, ошибок нет', so4 >= 1 && a4.soShots >= 2 && b4.soShots === a4.soShots && b4.dives >= 3 && !b4.derr && !b4.errs.length && !a4.errs.length, { so4, soShots: [a4.soShots, b4.soShots], dives: b4.dives, err: b4.derr, errs: b4.errs.concat(a4.errs) });
    ck(tag + 'четвёртый ввод (буллиты), с нырком и без: тот же счёт, тот же журнал, то же состояние, столько же случайных чисел', cmp(a4, b4) === '', cmp(a4, b4));
    note('четвёртый ввод: буллиты, ' + f4 + ' кадров, попыток ' + a4.soShots + ', нырков ' + b4.dives + ', вспышек памяти ' + (b4.w3end ? b4.w3end.memTot : 0) + ' (' + b4.memWhy.join(', ') + '), итог «' + a4.score.trim().slice(0, 12) + '», случайных чисел ' + a4.rnd); }
  // волна 3, пятый и шестой ввод: матчи путей 2 и 3 (другой клуб, другой тренер, другая арена; в пятом герой защитник на длинной площадке)
  if (process.env.DET5 !== '0') for (const [m5, role, nm] of [[+process.env.DETM5 || 28, 'D', 'пятый'], [+process.env.DETM6 || 44, 'F', 'шестой']]) { const st = { calmN: 0, sound: true, role }, f5 = +process.env.DETF5 || 16000, a5 = await detRun(br, false, f5, m5, { state: st, long: true, screens: true, clicks: true }), b5 = await detRun(br, true, f5, m5, { state: st, long: true, screens: true, clicks: true }), sh5 = a5.log.filter(l => /^shot:/.test(l)).length;
    ck(tag + nm + ' ввод (матч ' + m5 + ', путь ' + (m5 <= 40 ? 2 : 3) + (role === 'D' ? ', герой защитник' : '') + '): ' + (nm === 'пятый' ? 'матч доигран до итога, после него открыты новые экраны; ' : 'пройдены экраны шкафчика между периодами; ') + 'были броски, с нырком были нырки и скамейка, ошибок нет', (nm === 'пятый' ? a5.final && b5.final && b5.scr.res && b5.scr.head && b5.scr.repDone && b5.scr.closed : a5.seenScr.length >= 1 && b5.bench >= 150) && sh5 >= 3 && b5.dives >= 5 && b5.bench >= 40 && !b5.derr && !b5.errs.length && !a5.errs.length, { fin: [a5.final, b5.final], scrn: a5.seenScr, sh5, dives: b5.dives, bench: b5.bench, scr: b5.scr, err: b5.derr, errs: b5.errs.concat(a5.errs).slice(0, 3) });
    ck(tag + nm + ' ввод, с нырком и без: тот же счёт, тот же журнал, то же состояние, столько же случайных чисел, то же сохранение', cmp(a5, b5) === '', cmp(a5, b5));
    note(nm + ' ввод: матч ' + m5 + ', арена ' + (b5.model || 'прежняя сцена') + ', ' + f5 + ' кадров, итог «' + a5.score.trim().slice(0, 12) + '», бросков ' + sh5 + ', нырков ' + b5.dives + ', экраны между периодами: ' + (a5.seenScr.join(', ') || 'нет') + ', кадров на скамейке ' + b5.bench + ', вспышек памяти ' + (b5.w3end ? b5.w3end.memTot : 0) + ' (' + b5.memWhy.join(', ') + '), экраны после матча: ' + JSON.stringify(b5.scr) + ', случайных чисел ' + a5.rnd); }
  // седьмой ввод: первый матч с уроком (подсказки игры, в нырке они сжаты и стоят над воротами): шаги урока и исход те же
  if (process.env.DET7 !== '0') { const st = { taught: false, calmN: 0 }, f7 = +process.env.DETF7 || 7000, a7 = await detRun(br, false, f7, 1, { state: st, long: true }), b7 = await detRun(br, true, f7, 1, { state: st, long: true });
    ck(tag + 'седьмой ввод (первый матч с уроком): урок шёл, с нырком подсказка урока была в нырке, ошибок нет', a7.lesMax >= 1 && b7.lesMax === a7.lesMax && b7.les >= 20 && b7.dives >= 3 && !b7.derr && !b7.errs.length && !a7.errs.length, { les: [a7.lesMax, b7.lesMax, b7.les], dives: b7.dives, errs: b7.errs.concat(a7.errs).slice(0, 3) });
    ck(tag + 'седьмой ввод, с нырком и без: те же шаги урока, тот же счёт, журнал, состояние, случайные числа и сохранение', cmp(a7, b7) === '', cmp(a7, b7));
    note('седьмой ввод: матч 1 с уроком, ' + f7 + ' кадров, шаг урока дошёл до ' + a7.lesMax + ', кадров с подсказкой в нырке ' + b7.les + ', нырков ' + b7.dives + ', случайных чисел ' + a7.rnd); }
  note('волна 3 в первом вводе: кадров на скамейке ' + c.bench + ', вспышек памяти ' + (c.w3end ? c.w3end.memTot : 0) + ' (' + c.memWhy.join(', ') + '), экраны после матча ' + JSON.stringify(c.scr));
  note('тот же ввод: матч ' + mid + ', ' + frames + ' кадров, итог «' + a.score.trim().slice(0, 12) + '», бросков ' + shots + ', голов ' + goals + ', событий в журнале ' + a.log.length + ', нырков ' + c.dives + ', взглядов на партнёра ' + (c.peeks + c.glance) + ', критик лез ' + (c.crit ? c.crit[0] : 0) + ' раз, отправлен ' + (c.crit ? c.crit[1] : 0) + ' раз, случайных чисел ' + a.rnd);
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
    /* волна 2Б: поле зрения меряется без приближения дальнего броска (оно зависит от места героя, а не от головы) */
    const hd = () => p.evaluate(() => Object.assign({ th: window.__dive.peek().cam.th * (window.__dive.w2b ? window.__dive.w2b().zoom : 1), lab: window.__dive.labels(), core: window.__mvp.g().core, heat: window.__mvp.g().heat, breath: window.__mvp.g().breath, s: window.__dive.stat().s, err: window.__dive.err() }, window.__dive.head()));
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
  T.hd = () => p.evaluate(() => { const g = window.__mvp.g(), d = window.__dive; return Object.assign({ th: d.peek().cam ? d.peek().cam.th * (d.w2b ? d.w2b().zoom : 1) : 0, s: d.stat().s, phase: d.stat().phase, err: d.err(), heat: g.heat, breath: g.breath, crit: g.crit || null, calm: g.calm ? { hold: g.calm.hold, out: g.calm.out, n: g.calm.n, t: g.calm.t } : null, calmIn: d.calmIn() }, d.head(), { C: d.crit(), D: d.ded(), S: d.snd() }); });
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
// ---------- волна 2Б «Моменты»: выход на лёд, «Стоп, дышим» из вида сверху, гол до вставки празднования, приближение на дальнем броске, взгляд на партнёра,
// приём под бросок в касание, игроки и вратарь лицом к камере, характер вратаря, Принц, надписи под воротами, приёмка картинки 2А ----------
async function wave2b(br) {
  const tag = 'волна 2Б: ', BR = process.env.BEFORE === '1', KEYS = (process.env.W2VIEWS || 'phone,small,desk').split(','), DEV = process.env.W2BDEV === '1', PART = (process.env.W2B || 'tun,calm,goal,zoom,pass,one,spr,gk,wink,msg,art,deke,set').split(',');
  const dev = (n, o) => { if (DEV) console.log('     [' + n + '] ' + JSON.stringify(o)); };
  const open2 = async (key, state, extra) => { const T = await w2Open(br, key, state || {}, extra), p = T.p;
    T.w = () => p.evaluate(() => { const d = window.__dive, g = window.__mvp.g(); return Object.assign({ deep: d.deep(), err: d.err(), ps: g && g.puck.s, cn: g && g.cn ? g.cn.t : -1 }, d.stat(), d.w2b ? d.w2b() : {}); });
    T.shotB = n => p.locator('#rink').evaluate(e => { e.parentNode.setAttribute('data-shot', 1); }).then(() => p.locator('[data-shot]').first().screenshot({ path: OUT + '/volna2b-' + key + '-' + n + (BR ? '-bylo' : '') + '.png' }));
    // вход в матч без касаний по льду (касание пропускает выход на лёд)
    T.enter = async id => { await T.st(30); if (await p.$('.hs[data-act="matches"]')) await p.click('.hs[data-act="matches"]'); await T.st(10); await p.click(`.node[data-act="match"][data-m="${id}"]`); await T.st(4);
      for (let i = 0; i < 40 && !(await p.evaluate(() => !!window.__mvp.g() && !!document.getElementById('rink'))); i++) { const b = await p.$('[data-act="go"], [data-act="decided"], [data-skip5], [data-act="after"]'); if (b) await b.click().catch(() => {}); await T.st(2); } };
    // кадры по одному с записью: что было после каждого кадра
    T.trace = (n, o, pre) => p.evaluate(([n, o, pre]) => { const out = [], d = window.__dive, hud = document.querySelector('.dive-hud'), glc = document.querySelector('.dive-gl'); if (pre) { const g = window.__mvp.g(); for (const k in pre) g[k] = pre[k]; }
      const rec = () => { const g = window.__mvp.g(), s = d.stat(), w = d.w2b ? d.w2b() : {}; let ha = -1; try { const cvs = hud && hud.style.visibility !== 'hidden' ? hud : document.getElementById('rink'), x2 = cvs.getContext('2d'); let nd = 0; [[6, 22], [6, 424], [cvs.width - 7, 424]].forEach(q => { const d = x2.getImageData(q[0], q[1], 1, 1).data; if (d[3] > 200 && d[0] + d[1] + d[2] < 90) nd++; }); ha = nd >= 2 ? 1 : 0; } catch (e) {}
        out.push({ ph: s.phase, s: +s.s.toFixed(3), T: g ? +(g.T || 0).toFixed(3) : -1, ps: g ? g.puck.s : '', cn: g && g.cn ? +g.cn.t.toFixed(3) : -1, cnH: !!w.cnHold, gf: w.gf == null ? -1 : +w.gf.toFixed(3), tun: w.tun == null ? -1 : +w.tun.toFixed(3), wait: w.wait || 0, zoom: w.zoom == null ? 1 : +w.zoom.toFixed(4), yaw: +(w.yaw || 0).toFixed(4), pk: +(w.pk || 0).toFixed(3), wink: w.wink == null ? -1 : +w.wink.toFixed(2), dark: ha, you: g ? g.you : 0, riv: g ? g.riv : 0, calm: g && g.calm ? g.calm.mode : '', calmIn: !!w.calm, glv: glc ? glc.style.visibility : '', net: g ? +(g.net || 0).toFixed(2) : 0, th: +(w.th || 0).toFixed(4), cam: w.cam ? w.cam.map(v => +v.toFixed(1)) : null }); };
      window.__step(n, () => { const g = window.__mvp.g(); if (g && o) { g.clock = 99; g.press = 0; g.rate = 0; for (const k in o) g[k] = o[k]; } rec(); }); rec(); return out.slice(1); }, [n, o || null, pre || null]);
    return T; };
  const seqOf = tr => tr.map(q => q.ph || 'верх').filter((v, i, a) => !i || a[i - 1] !== v).join('>');

  // ===== 1. выход на лёд в начале матча
  if (PART.indexOf('tun') >= 0) for (const key of KEYS) {
    const vt = VIEWS[key].name + ', '; let T = await open2(key, BR ? {} : { dvIntro: true }), p = T.p; await T.enter(3);
    let tr = []; for (let i = 0; i < 60; i++) { tr = tr.concat(await T.trace(3)); if (i === 9 || i === 16) await T.shotB('01-vyhod-na-lyod-' + (i === 9 ? 'a' : 'b')); await T.wait(15); if (tr.length > 40 && !tr[tr.length - 1].ph) break; }
    if (BR) { await T.close(); continue; }
    const tn = tr.filter(q => q.ph === 'tun'), run = tn.filter(q => !q.wait), w = await T.w(); dev('tun ' + key, { seq: seqOf(tr), tun: tn.length, run: run.length, T0: tn.length ? tn[0].T : null, T1: tn.length ? tn[tn.length - 1].T : null, tuns: w.tuns, first: tr.slice(0, 3) });
    ck(tag + vt + 'матч начинается с выхода на лёд: один раз, камера у льда с первого кадра, идёт не дольше 1,3 с, потом вид сверху', tn.length > 20 && run.length >= 60 && run.length <= 78 && w.tuns === 1 && /^tun>out>верх/.test(seqOf(tr)) && tn[0].s >= 1 && !w.err, { seq: seqOf(tr), tun: tn.length, run: run.length, tuns: w.tuns, err: w.err });
    ck(tag + vt + 'выход на лёд: матч в это время идёт (часы матча не стоят), шайба идёт к герою как обычно', run.length > 10 && run[run.length - 1].T - run[0].T > 0.8, [run.length && run[0].T, run.length && run[run.length - 1].T]);
    await T.again({ heat: 0 }); tr = await T.trace(400, { heat: 0 }); const w2 = await T.w();
    ck(tag + vt + 'выход на лёд не повторяется в том же матче', w2.tuns === 1 && !tr.some(q => q.ph === 'tun'), w2.tuns);
    ck(tag + vt + 'выход на лёд: ошибок страницы и консоли нет', !T.errs.length && !T.cons.length && !w2.err, T.errs.concat(T.cons).slice(0, 3)); await T.close();
    if (key !== KEYS[0]) continue;
    // касание пропускает
    T = await open2(key, { dvIntro: true }); p = T.p; await T.enter(3); tr = []; for (let i = 0; i < 40; i++) { tr = tr.concat(await T.trace(2)); await T.wait(15); if (tr[tr.length - 1].tun > 0.25) break; }
    const before = tr[tr.length - 1]; await T.ev('pointerdown', 60, 430, 9); const aft = await T.trace(3); await T.ev('pointerup', 60, 430, 9); const aft2 = await T.trace(40);
    ck(tag + 'выход на лёд: любое касание пропускает его сразу, камера уходит наверх', before.ph === 'tun' && aft[1].ph !== 'tun' && !aft2[aft2.length - 1].ph && aft2[aft2.length - 1].s === 0, [before.ph, before.tun, aft.map(q => q.ph), aft2[aft2.length - 1]]); await T.close();
    // прицел во время выхода: камера остаётся внизу, сразу идёт прицеливание
    T = await open2(key, { dvIntro: true }); p = T.p; await T.enter(3); tr = []; for (let i = 0; i < 60; i++) { tr = tr.concat(await T.trace(2, { heat: 0 })); await T.wait(15); if (tr[tr.length - 1].ps === 'ready' && tr[tr.length - 1].ph === 'tun') break; }
    const rdy = tr[tr.length - 1]; await T.ev('pointerdown', 240, 380, 31); await T.ev('pointermove', 240, 405, 31); const am = await T.trace(30, { heat: 0 });
    ck(tag + 'выход на лёд: начал целиться во время выхода: камера не уходит наверх, сразу прицел', rdy.ph !== 'tun' || (am[am.length - 1].ph === 'aim' && am.every(q => q.s >= 0.99)), [rdy.ph, rdy.ps, seqOf(am), Math.min.apply(null, am.map(q => q.s))]); await T.ev('pointerup', 240, 405, 31); await T.close();
    // выключатель
    T = await open2(key, { dvIntro: false }); await T.enter(3); tr = []; for (let i = 0; i < 12; i++) { tr = tr.concat(await T.trace(5)); await T.wait(10); } const w3 = await T.w();
    ck(tag + 'настройка «ВЫХОД НА ЛЁД» выключена: матч начинается сразу в виде сверху', w3.tuns === 0 && !tr.some(q => q.ph === 'tun' || q.s > 0), [w3.tuns, seqOf(tr)]); await T.close();
  }
  // ===== 2. «Стоп, дышим» из вида сверху: камера ныряет, правила и времена те же, что на тёмном экране
  if (PART.indexOf('calm') >= 0) {
    const calmTop = async (state, mode, shots) => { const T = await open2('phone', Object.assign({ calmN: 0, sound: false }, mode === 'stop' ? { hotL: 2 } : {}, state)), p = T.p, r = { errs: T.errs }; await T.match(3); if (mode === 'red') await T.hold(3, { heat: 0 });
      r.top0 = await T.w();
      r.on = await p.evaluate(mode => { let n = 0, on = -1; if (mode === 'red') window.__mvp.g().heat = 0.7; window.__w = {}; window.__step(40, () => { const g = window.__mvp.g(); n++; if (g.calm && on < 0) { on = n; window.__w.mode = g.calm.mode; window.__w.need = g.calm.need; window.__w.heat0 = g.heat; } }); return on; }, mode);
      const tr = await T.trace(50); r.seq = seqOf(tr); r.a = tr[tr.length - 1]; r.w = await p.evaluate(() => window.__w); if (shots) await T.shotB('02-stop-dyshim-sverhu-' + mode + '-nachalo');
      r.dark = await p.evaluate(() => { const c = document.getElementById('rink'), d = c.getContext('2d').getImageData(8, 300, 1, 1).data; return d[0] + d[1] + d[2]; });
      await T.ev('pointerdown', 200, 380, 21); const t2 = await T.trace(100); r.b = t2[t2.length - 1]; r.hold = await p.evaluate(() => { const c = window.__mvp.g().calm; return c ? c.hold : -1; }); if (shots) await T.shotB('02-stop-dyshim-sverhu-' + mode + '-vydoh');
      r.t = await p.evaluate(() => { let n = 100, out = -1, end = -1; window.__step(900, () => { const g = window.__mvp.g(); n++; if (g.calm && g.calm.out > 0 && out < 0) out = n; if (!g.calm && end < 0) { end = n; window.__w.heat1 = g.heat; } }); return { out, end }; });
      await T.ev('pointerup', 200, 380, 21); const t3 = await T.trace(90); r.after = t3[t3.length - 1]; r.calmN = await p.evaluate(() => window.__mvp.s().calmN); r.hotL = await p.evaluate(() => window.__mvp.s().hotL);
      r.w = await p.evaluate(() => window.__w); r.log = await p.evaluate(() => window.__mvp.log().filter(q => /^calm_/.test(q.e)).map(q => q.e + ':' + (q.m || '') + ':' + (q.ok == null ? '' : q.ok))); r.derr = await p.evaluate(() => window.__dive.err()); r.cons = T.cons;
      if (!BR && state.dive !== false && state.dvCalm !== false) { await T.again({ heat: 0.2 }); await T.ev('pointerdown', 240, 380, 33); await T.ev('pointermove', 262, 402, 33); await T.hold(40, { heat: 0.2, breath: 0 }); r.re = await T.w(); await T.ev('pointerup', 262, 402, 33); }
      await T.close(); return r; };
    for (const mode of ['red', 'stop']) {
      const nm = mode === 'red' ? 'красная голова' : 'два поражения с горячей головой';
      const a = await calmTop({}, mode, true); if (BR) continue; const b = await calmTop({ dvCalm: false }, mode, false), c = await calmTop({ dive: false }, mode, false);
      dev('calm ' + mode, { a: { on: a.on, seq: a.seq, a: a.a, b: a.b, hold: a.hold, t: a.t, w: a.w, calmN: a.calmN, hotL: a.hotL, log: a.log, after: a.after, re: a.re && a.re.phase }, b: { on: b.on, seq: b.seq, t: b.t, w: b.w, log: b.log, dark: b.dark }, c: { on: c.on, t: c.t, w: c.w, log: c.log, dark: c.dark } });
      ck(tag + '«Стоп, дышим» из вида сверху (' + nm + '): камера ныряет, выдох идёт от первого лица, тёмного экрана нет', (mode === 'stop' || a.top0.s === 0) && a.on > 0 && a.w.mode === mode && a.a.ph === 'calm' && a.a.s >= 1 && a.a.calmIn && a.a.dark === 0 && /calm/.test(a.seq), { on: a.on, seq: a.seq, a: a.a });
      ck(tag + '«Стоп, дышим» из вида сверху (' + nm + '): выдох растёт, пока палец прижат', a.hold > 0.2 && a.b.ph === 'calm', [a.hold, a.b.ph]);
      ck(tag + '«Стоп, дышим» из вида сверху (' + nm + '): те же кадры начала, конца выдоха и конца упражнения, что на тёмном экране', a.on === c.on && a.t.out === c.t.out && a.t.end === c.t.end && a.t.out > (mode === 'stop' ? 500 : 150) && a.t.end > a.t.out + 140, { dive: [a.on, a.t], top: [c.on, c.t] });
      ck(tag + '«Стоп, дышим» из вида сверху (' + nm + '): тот же итог для головы, тот же счётчик и тот же журнал, что на тёмном экране', a.w.heat1 === c.w.heat1 && a.calmN === c.calmN && a.hotL === c.hotL && a.log.join() === c.log.join() && new RegExp('calm_off:' + mode + ':1').test(a.log.join()), { dive: [a.w.heat1, a.calmN, a.hotL, a.log], top: [c.w.heat1, c.calmN, c.hotL, c.log] });
      ck(tag + '«Стоп, дышим» из вида сверху (' + nm + '): после выдоха камера возвращается наверх, новый прицел снова ныряет', a.after.s === 0 && !a.after.ph && a.re && a.re.s >= 1 && a.re.phase === 'aim', [a.after.s, a.after.ph, a.re && a.re.phase]);
      ck(tag + 'настройка «СТОП, ДЫШИМ В НЫРКЕ» выключена (' + nm + '): выдох на тёмном экране, времена и итог те же', !b.a.calmIn && b.a.s === 0 && b.dark < 60 && b.on === c.on && b.t.out === c.t.out && b.t.end === c.t.end && b.w.heat1 === c.w.heat1 && b.log.join() === c.log.join(), { b: [b.a.calmIn, b.a.s, b.dark, b.on, b.t], c: [c.on, c.t] });
      ck(tag + '«Стоп, дышим» из вида сверху (' + nm + '): ошибок нет', !a.errs.length && !a.cons.length && !a.derr && !b.derr, a.errs.concat(a.cons).slice(0, 3));
    }
    if (!BR) { // выдох после возврата на вкладку остаётся на тёмном экране; выдох с выключенной настройкой в самом нырке тоже тёмный
      let T = await open2('phone', {}), p = T.p; await T.match(3); await T.hold(3, { heat: 0 }); await p.evaluate(() => window.__away(true)); await T.st(5); await p.evaluate(() => window.__away(false)); const tr = await T.trace(20);
      ck(tag + 'пауза после возврата на вкладку: как раньше, на тёмном экране, камера не ныряет', tr[5].calm === 'back' && !tr.some(q => q.calmIn || q.s > 0), [tr[5].calm, seqOf(tr)]); await T.close();
      T = await open2('phone', { calmN: 0, dvCalm: false }); p = T.p; await T.match(3); await T.place(null, { heat: 0 }, 10); await p.evaluate(() => { window.__mvp.g().heat = 0.7; }); const t2 = await T.trace(60), dk = await p.evaluate(() => { const c = document.getElementById('rink'), d = c.getContext('2d').getImageData(8, 300, 1, 1).data; return d[0] + d[1] + d[2]; });
      ck(tag + 'настройка «СТОП, ДЫШИМ В НЫРКЕ» выключена: выдох, заставший в нырке, тоже идёт на тёмном экране', t2[t2.length - 1].calm === 'red' && !t2[t2.length - 1].calmIn && dk < 60, [t2[t2.length - 1], dk]); await T.close(); }
  }

  // ===== 3. гол от первого лица до вставки празднования
  if (PART.indexOf('goal') >= 0) {
    const goalRun = async (state, tapAt, shots) => { const T = await open2('phone', state), p = T.p, r = { errs: T.errs, cons: T.cons }; await T.match(12); T.dx = 34;
      await T.hold(3, { heat: 0, breath: 1 }); await T.ev('pointerdown', 240, 380, 41); await T.ev('pointermove', 240, 405, 41); await T.ev('pointermove', 274, 412, 41); for (let i = 0; i < 16; i++) { await T.hold(4, { heat: 0, breath: 1 }); await T.wait(25); }   // один и тот же ввод с нырком и без
      if (shots) await T.shotB('03-gol-0-pricel'); await T.ev('pointerup', 274, 412, 41);
      let tr = []; const N = 330; for (let i = 0; i < N; i++) { const q = await T.trace(1, null); tr.push(q[0]); if (tapAt && q[0].cn >= tapAt && !r.tapped) { r.tapped = i; await T.ev('pointerdown', 160, 220, 9); await T.ev('pointerup', 160, 220, 9); }
        if (shots && q[0].cn >= 0) { const c = q[0].cn; for (const [nm, t] of [['1-shajba-v-setke', 0.1], ['2-setka', 0.4], ['3-pered-vstavkoj', 0.7], ['4-vstavka', 1.3]]) if (c >= t && !r['s' + nm]) { r['s' + nm] = 1; await T.shotB('03-gol-' + nm); } } }
      r.tr = tr; r.first = tr.findIndex(q => q.cn >= 0); r.last = tr.map(q => q.cn >= 0).lastIndexOf(true); r.you = tr[tr.length - 1].you; r.T = tr[tr.length - 1].T; r.derr = await p.evaluate(() => window.__dive.err());
      r.log = await p.evaluate(() => window.__mvp.log().filter(q => /^(goal|shot)/.test(q.e)).map(q => q.e).join()); await T.close(); return r; };
    const a = await goalRun({}, 0, true);
    if (!BR) { const c = await goalRun({ dive: false }, 0, false), cn = a.tr.filter(q => q.cn >= 0), held = cn.filter(q => q.cnH), ins = cn.filter(q => !q.cnH);
      dev('goal', { first: [a.first, c.first], last: [a.last, c.last], you: [a.you, c.you], T: [a.T, c.T], held: held.length, seqA: seqOf(a.tr), h0: held[0], hN: held[held.length - 1], i0: ins[0], gf: held.map(q => q.gf).slice(0, 6), dark: cn.map(q => q.dark).join(''), log: [a.log, c.log] });
      ck(tag + 'гол: вставка празднования есть, она начинается и кончается в тех же кадрах, что без нырка; счёт и время матча те же', a.first > 0 && a.first === c.first && a.last === c.last && a.you === 1 && c.you === 1 && a.T === c.T && a.log === c.log && a.last - a.first > 150, { dive: [a.first, a.last, a.you, a.T], top: [c.first, c.last, c.you, c.T] });
      ck(tag + 'гол: первые 0,75 с вставки камера остаётся в голове героя, вставка не нарисована', held.length >= 42 && held.length <= 56 && held.every(q => q.s >= 0.99 && q.ph === 'hold' && q.dark === 0), { held: held.length, bad: held.filter(q => !(q.s >= 0.99 && q.ph === 'hold' && q.dark === 0)).slice(0, 2) });
      ck(tag + 'гол: в это время шайба в сетке и сетка дёргается по своим часам', held.length > 10 && held[0].gf >= 0 && held[held.length - 1].gf > 0.6 && held.every((q, i) => !i || q.gf > held[i - 1].gf), held.map(q => q.gf).slice(0, 5));
      ck(tag + 'гол: потом вставка празднования закрывает кадр, как раньше', ins.length > 100 && ins.slice(4).every(q => q.dark === 1), { ins: ins.length, bad: ins.slice(4).findIndex(q => q.dark !== 1) });
      ck(tag + 'гол: ошибок нет', !a.errs.length && !a.cons.length && !a.derr, a.errs.concat(a.cons).slice(0, 3));
      const d = await goalRun({}, 0.55, false), e = await goalRun({ dive: false }, 0.55, false);
      ck(tag + 'гол: касание пропускает вставку в том же кадре, что без нырка', d.tapped > 0 && d.tapped === e.tapped && d.last === e.last && d.last < a.last - 60 && d.T === e.T, { dive: [d.tapped, d.last, d.T], top: [e.tapped, e.last, e.T] });
      const f = await goalRun({ dvGoal: false }, 0, false); ck(tag + 'гол: без своего показа (внутренний выключатель) вставка идёт сразу, времена те же', f.first === c.first && f.last === c.last && !f.tr.some(q => q.cnH), [f.first, f.last]); }
  }

  // ===== 3б. гол с сиреной: тот же показ, в верхних углах красный свет сирены
  if (PART.indexOf('goal') >= 0 && !BR) { const T = await open2('phone', {}), p = T.p; await T.match(12); T.dx = 34; await T.place(null, { heat: 0, breath: 1 }, 16); await p.evaluate(() => { const g = window.__mvp.g(); g.t = g.segLen - 0.7; }); await T.shoot(); let tr = [], bz = 0, red = 0;
    for (let i = 0; i < 150; i++) { const q = await p.evaluate(() => { window.__step(1, () => { const g = window.__mvp.g(); g.clock = 99; g.rate = 0; }); const w = window.__dive.w2b(), g = window.__mvp.g(), h = document.querySelector('.dive-hud'), s = window.__dive.stat(); let r = 0; if (w.buzz) { const d = h.getContext('2d').getImageData(2, 2, 12, 12).data; for (let j = 0; j < d.length; j += 4) if (d[j] > d[j + 1] + 25 && d[j] > d[j + 2] + 25 && d[j + 3] > 20) r++; } let wh = 0; if (w.buzz && g.cn && g.cn.t > 0.35 && g.cn.t < 0.7) { const d = h.getContext('2d').getImageData(Math.round(h.width / 2) - 6, Math.round(h.height * 0.62), 12, 12).data; for (let j = 0; j < d.length; j += 4) if (d[j] > 240 && d[j + 1] > 240 && d[j + 2] > 240 && d[j + 3] > 60) wh++; } return [w.buzz, r, g.buzz || 0, g.you, s.phase, +s.s.toFixed(2), +(g.pause || 0).toFixed(2), g.cn ? 1 : 0, wh]; }); tr.push(q); if (q[0]) bz++; red = Math.max(red, q[1]); if (q[0] && bz === 12 && !T.bzShot) { T.bzShot = 1; await T.shotB('03-gol-s-sirenoj'); } if (q[0] && bz === 30 && process.env.W2BDEV === '1') { await T.shotB('03-gol-s-sirenoj-pozzhe'); dev('buzzEl', await p.evaluate(() => { const g = window.__mvp.g(); return [document.elementsFromPoint(100, 300).slice(0, 6).map(e => e.tagName + '.' + e.className + ' op=' + getComputedStyle(e).opacity + ' bg=' + getComputedStyle(e).backgroundColor), 'flash=' + g.flash + ' wipe=' + g.wipe + ' white=' + g.white + ' fade=' + g.fade + ' end=' + g.end + ' seg=' + g.seg + ' over=' + g.over]; })); } }
    const lg = await p.evaluate(() => window.__mvp.log().filter(q => q.e === 'buzzer').length);
    dev('buzz', tr.filter((q, i) => i % 6 === 0).map(q => q.join(' ')));
    ck(tag + 'гол с сиреной: белая вспышка игры гаснет за 0,3 с и не висит весь показ гола (игра под вставкой стоит)', tr.every(q => q[8] < 20) && tr.some(q => q[7] === 1 && q[4] === 'hold'), tr.filter(q => q[8] > 0).length);
    ck(tag + 'гол с сиреной (событие игры «ГОЛ С СИРЕНОЙ!»): в нырке показ гола идёт с красным светом сирены в верхних углах', lg === 1 && tr[tr.length - 1][2] >= 1 && bz >= 20 && red > 60, { lg, bz, red, last: tr[tr.length - 1] }); await T.close(); }

  // ===== 3в. выход 2 в 0: кого закрыл вратарь, видно и от первого лица (сверху это пунктир от вратаря и кольца)
  if (PART.indexOf('goal') >= 0) { const T = await open2('phone', {}), p = T.p; await T.match(12);
    for (const who of ['me', 'mate']) { const O = { heat: 0, px: 230, py: 300, vx: 0, vy: 0 }; await p.evaluate(who => { const g = window.__mvp.g(); g.mate = { x: 70, y: 290 }; g.play = { k: '20', defs: [], seg: g.seg, gk: who, gt: 30 }; g.ch = null; g.defs = []; }, who); T.dx = -20; await T.place(null, O, 20);
      await p.evaluate(who => { const g = window.__mvp.g(); if (g.play) { g.play.gk = who; g.play.gt = 30; } }, who); const tr = await T.trace(6, O); await T.shotB('07-vyhod-2-v-0-' + (who === 'me' ? 'zakryt-ya' : 'zakryt-partnyor'));
      if (!BR) { const w = await T.w(), lb = await p.evaluate(() => window.__dive.labels()); ck(tag + 'выход 2 в 0, вратарь закрыл ' + (who === 'me' ? 'героя' : 'партнёра') + ': в нырке есть пунктир от вратаря и кольцо у партнёра, подписи те же, что сверху', w.cover === who && w.phase === 'aim' && lb.some(l => /ЗАКРЫТ/.test(l)), { cover: w.cover, ph: w.phase, lb }); }
      await T.off(); }
    await T.close(); }

  // ===== 4. дальний бросок: плавное приближение до полутора раз
  if (PART.indexOf('zoom') >= 0) { const T = await open2('phone', {}), p = T.p; await T.match(12);
    await T.place(null, { heat: 0, px: 140, py: 200 }, 30); const near = await T.w(); await T.shotB('04-dalnij-brosok-blizko');
    const tr = await T.trace(150, { heat: 0, px: 140, py: 590, vx: 0, vy: 0, defs: [], ch: null, gx: 112 }); const far = await T.w(); await T.shotB('04-dalnij-brosok-daleko');
    if (!BR) { const zs = tr.map(q => q.zoom), dz = zs.map((z, i) => i ? Math.abs(z - zs[i - 1]) : 0), back = await T.trace(150, { heat: 0, px: 140, py: 200, vx: 0, vy: 0, defs: [], ch: null, gx: 112 }), mid = await T.trace(120, { heat: 0, px: 140, py: 400, vx: 0, vy: 0, defs: [], ch: null, gx: 112 });
      dev('zoom', { near: [near.zoom, near.th], far: [far.zoom, far.th], maxStep: Math.max.apply(null, dz), back: back[back.length - 1].zoom, mid: mid[mid.length - 1].zoom });
      ck(tag + 'дальний бросок: вблизи приближения нет, издали ворота ближе, само приближение не больше чем в полтора раза (выдох сужает взгляд ещё до 8%, как в волне 1)', Math.abs(near.zoom - 1) < 0.01 && far.zoom > 1.3 && far.zoom <= 1.5001 && near.th / far.th > 1.3 && near.th / far.th <= 1.5001 * 1.08, [near.zoom, far.zoom, near.th / far.th]);
      const hotF = await T.trace(60, { heat: 0.85, breath: 0, core: true, px: 140, py: 590, vx: 0, vy: 0, defs: [], ch: null, gx: 112 }), hw = await T.w(); await T.shotB('04-dalnij-brosok-daleko-kipit'); ck(tag + 'дальний бросок: издали горячая голова по-прежнему сужает взгляд (приближение не съедает это состояние)', hw.th < far.th - 0.04 && hw.zoom <= 1.5001, [far.th, hw.th, hw.zoom]); await T.trace(40, { heat: 0, px: 140, py: 590, vx: 0, vy: 0, defs: [], ch: null, gx: 112 });
      ck(tag + 'дальний бросок: приближение плавное (за кадр меняется меньше чем на 0,03), на средней дистанции промежуточное, вблизи возвращается', Math.max.apply(null, dz) < 0.03 && mid[mid.length - 1].zoom > 1.05 && mid[mid.length - 1].zoom < far.zoom - 0.05 && back[back.length - 1].zoom < 1.01, [Math.max.apply(null, dz), mid[mid.length - 1].zoom, back[back.length - 1].zoom]);
      await T.off(); const up = await T.w(); ck(tag + 'дальний бросок: после возврата наверх приближение сброшено', up.s === 0 && up.zoom === 1, [up.s, up.zoom]); }
    await T.close(); }
  // ===== 5. пас: без нырка, короткий «взгляд» на партнёра. В виде сверху кадр чуть наезжает и поворачивается; из нырка взгляд провожает шайбу
  const PASS = (mx, my) => `(() => { const g = window.__mvp.g(); g.mate = { x: ${mx}, y: ${my} }; g.play = { k: '21', defs: [], seg: g.seg, n: 1, set: true }; g.ch = null; g.puck = { s: 'wait' }; g.play.pass = { ph: 'to', t: 0.25, t0: 0.25, fx: g.px + 20, fy: g.py + 20 }; })()`;
  if (PART.indexOf('pass') >= 0) { let T = await open2('phone', {}), p = T.p; await T.match(12); const O = { heat: 0, px: 210, py: 620, vx: 0, vy: 0 }; await T.hold(30, O); await T.shotB('05-pas-sverhu-do');
    const r0 = await p.evaluate(() => { const c = document.getElementById('rink'); return c.toDataURL().length; });
    await p.evaluate(PASS(60, 600)); const tr = await T.trace(8, O), pe = await p.evaluate(() => getComputedStyle(document.querySelector('.dive-gl')).pointerEvents); await T.shotB('05-pas-sverhu-vzglyad'); const tr2 = await T.trace(70, O), all = tr.concat(tr2);
    if (!BR) { const mx = Math.max.apply(null, all.map(q => q.pk)), up = all.findIndex(q => q.pk >= 0.99), st = await T.w(); dev('pass top', { mx, up, seq: seqOf(all), end: all[all.length - 1], pks: all.map(q => q.pk).join(' ').slice(0, 300), peeks: st.peeks });
      ck(tag + 'пас в виде сверху: нырка нет, кадр на мгновение наезжает к партнёру и возвращается (не дольше 0,8 с)', mx >= 0.99 && up >= 0 && up <= 9 && all.every(q => q.s === 0 && !q.ph) && all[all.length - 1].pk === 0 && all.filter(q => q.pk > 0).length <= 48 && st.peeks === 1, { mx, up, n: all.filter(q => q.pk > 0).length, peeks: st.peeks });
      ck(tag + 'пас в виде сверху: слой на это время виден и не ловит нажатия, потом спрятан', tr[5].glv === 'visible' && pe === 'none' && all[all.length - 1].glv === 'hidden', [tr[5].glv, pe, all[all.length - 1].glv]);
      const pic = await p.evaluate(src => new Promise(res => { eval(src); window.__step(6, () => { const g = window.__mvp.g(); g.clock = 99; }); const c = document.querySelector('.dive-gl'), r = document.getElementById('rink'), m = n => { const q = document.createElement('canvas'); q.width = 40; q.height = 40; const x = q.getContext('2d'); x.drawImage(n, n.width / 2 - 20, n.height / 2 - 20, 40, 40, 0, 0, 40, 40); const d = x.getImageData(0, 0, 40, 40).data; let a = [0, 0, 0]; for (let i = 0; i < 1600; i++) { a[0] += d[i * 4]; a[1] += d[i * 4 + 1]; a[2] += d[i * 4 + 2]; } return a.map(v => v / 1600); }; res([m(c), m(r)]); }), PASS(60, 600));
      ck(tag + 'пас в виде сверху: на слое тот же кадр игры (середина кадра того же цвета), холст игры не тронут', Math.max.apply(null, pic[0].map((v, i) => Math.abs(v - pic[1][i]))) < 45 && pic[0][0] + pic[0][1] + pic[0][2] > 60, pic); await T.trace(60, O); }
    // из нырка: взгляд на партнёра
    await T.hold(5, { heat: 0, px: 210, py: 330 }); await T.place(null, { heat: 0, px: 210, py: 330 }, 20); const y0 = (await T.w()).yaw; await p.evaluate(PASS(40, 300)); const g1 = await T.trace(14, { heat: 0, px: 210, py: 330, vx: 0, vy: 0 }); await T.shotB('05-pas-iz-nyrka-vzglyad'); const g2 = await T.trace(90, { heat: 0, px: 210, py: 330, vx: 0, vy: 0 }), gl = g1.concat(g2);
    if (!BR) { const gy = gl.filter(q => q.ph === 'glance'), my = Math.min.apply(null, gy.map(q => q.yaw)); dev('pass dive', { y0, my, seq: seqOf(gl), n: gy.length, s: Math.min.apply(null, gy.map(q => q.s)) });
      ck(tag + 'пас из нырка: взгляд поворачивается к партнёру (он слева), камера в это время остаётся внизу', gy.length >= 10 && my < y0 - 0.2 && gy.every(q => q.s >= 0.99), { y0, my, n: gy.length });
      ck(tag + 'пас из нырка: партнёр бросил сразу: камера досматривает его бросок и возвращается наверх', /^(aim>)?glance>fly>hold>out>верх/.test(seqOf(gl)) || /^(aim>)?glance>out>верх/.test(seqOf(gl)), seqOf(gl));
      ck(tag + 'пас: ошибок нет', !T.errs.length && !T.cons.length && !(await T.w()).err, T.errs.concat(T.cons).slice(0, 3)); }
    await T.ev('pointerup', 240, 412, 99); await T.close(); }

  // ===== 6. бросок в касание: нырок на приём (правый палец стоит заранее), окно броска в касание видно над шкалой головы
  if (PART.indexOf('one') >= 0) { const run = async (mid, shots) => { const T = await open2('phone', {}), p = T.p, O = { heat: 0, px: 210, py: 330, vx: 0, vy: 0, defs: [], ch: null }; await T.match(mid); await T.hold(10, O);
      await p.evaluate(() => { const g = window.__mvp.g(); g.mate = { x: 40, y: 300 }; g.puck = { s: 'in', t: 1.1, cut: true, go: true, rolled: true }; }); await T.ev('pointerdown', 240, 380, 51); await T.ev('pointermove', 252, 402, 51);
      const a = await T.trace(34, O); if (shots) await T.shotB('06-v-kasanie-1-palec-stoit'); const b = await T.trace(22, O); if (shots) await T.shotB('06-v-kasanie-2-shajba-idyot'); let c = await T.trace(14, O); if (shots) await T.shotB('06-v-kasanie-3-prinyal'); const one1 = (await T.w()).one; c = c.concat(await T.trace(80, O)); const one2 = (await T.w()).one;
      const yel = await p.evaluate(() => { const h = document.querySelector('.dive-hud'); if (!h) return -1; const d = h.getContext('2d').getImageData(h.width / 2 - 40, 280, 80, 170).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 240 && d[i + 1] > 215 && d[i + 1] < 245 && d[i + 2] > 80 && d[i + 2] < 115) n++; return n; });
      const r = { tr: a.concat(b, c), one1, one2, yel, errs: T.errs.concat(T.cons), derr: (await T.w()).err }; await T.ev('pointerup', 252, 402, 51); await T.close(); return r; };
    const a = await run(12, true); if (!BR) { const b = await run(3, false), inn = a.tr.filter(q => q.ps === 'in'), deepIn = inn.filter(q => q.ph === 'aim'), i0 = a.tr.findIndex(q => q.ph === 'aim'), rdy = a.tr.findIndex(q => q.ps === 'ready'), after = a.tr.slice(i0);
      dev('one', { i0, rdy, deepIn: deepIn.length, seq: seqOf(a.tr), sAtReady: rdy >= 0 ? a.tr[rdy].s : -1, one1: a.one1, one2: a.one2, yel: a.yel, seqB: seqOf(b.tr), yaws: a.tr.slice(i0, rdy).map(q => q.yaw).join(' ') });
      ck(tag + 'бросок в касание (матч 12): палец стоит заранее, шайба ещё идёт: камера уже ныряет, к приёму она внизу', i0 > 0 && rdy > i0 && deepIn.length >= 20 && a.tr[rdy].s >= 0.99 && a.tr[i0 - 1].ps === 'in', { i0, rdy, deepIn: deepIn.length, s: rdy >= 0 ? a.tr[rdy].s : -1 });
      ck(tag + 'бросок в касание: после приёма камера не дёргается наверх, идёт обычное прицеливание', after.every((q, i) => !i || q.s >= after[i - 1].s - 1e-9) && after.every(q => q.ph === 'aim'), seqOf(after));
      ck(tag + 'бросок в касание: взгляд встречает шайбу (партнёр слева) и возвращается к воротам', Math.min.apply(null, a.tr.slice(i0, rdy).map(q => q.yaw)) < a.tr[a.tr.length - 1].yaw - 0.08, [Math.min.apply(null, a.tr.slice(i0, rdy).map(q => q.yaw)), a.tr[a.tr.length - 1].yaw]);
      ck(tag + 'бросок в касание: окно (навык «Приём») видно полоской сразу после приёма и гаснет, когда окно вышло', a.one1 > 0.3 && a.one2 === 0, [a.one1, a.one2, a.yel]);
      ck(tag + 'матч без броска в касание (матч 3): до приёма нырка нет, полоски нет', !b.tr.some(q => q.ps === 'in' && q.ph) && b.one1 === 0, [seqOf(b.tr), b.one1]);
      ck(tag + 'бросок в касание: ошибок нет', !a.errs.length && !a.derr && !b.errs.length, a.errs.slice(0, 3)); } }
  // ===== 7. игроки и вратарь повёрнуты к камере (ленты восьми сторон, которые уже есть в игре)
  if (PART.indexOf('spr') >= 0) { const T = await open2('phone', {}), p = T.p; await T.match(12); await p.evaluate(() => { window.__dive.dbg.rec = true; });
    const O = { heat: 0, px: 250, py: 330, vx: 0, vy: 0, ch: null, defs: [{ x: 60, y: 190, v: 0 }, { x: 235, y: 170, v: 0 }], mate: { x: 30, y: 300 } };
    await T.hold(5, O); T.dx = 0; await T.ev('pointerdown', 240, 380, 61); await T.ev('pointermove', 240, 405, 61); for (let i = 0; i < 16; i++) { await T.trace(4, O); await T.wait(25); } await T.shotB('07-igroki-licom-k-kamere');
    if (!BR) { const rec = await p.evaluate(() => window.__dive.rec()), w = await T.w(), sk = rec.filter(r => r[0] === 'sk'); dev('spr', { rec, cam: w.cam, gkd: w.gkd });
      const D8 = ['e', 'ne', 'n', 'nw', 'w', 'sw', 's', 'se'], okRule = sk.filter(r => r[1]).map(r => { const m = /^(.*)_(e|ne|n|nw|w|sw|s|se)$/.exec(r[1]), m2 = r[2] ? /_(e|ne|n|nw|w|sw|s|se)$/.exec(r[2]) : null; return [m ? m[2] : '?', m2 ? m2[1] : '']; });
      ck(tag + 'игроки в нырке: игрок слева от взгляда повёрнут (другая лента той же длины), игрок прямо по курсу остался как был', sk.length >= 3 && okRule.some(q => q[1] && q[1] !== q[0]) && okRule.some(q => !q[1]), okRule);
      ck(tag + 'игроки в нырке: вратарь смотрит в камеру, пока шайба у героя', w.gkd === 's', w.gkd);
      // сверху всё как было: в виде сверху ленты не подменяются
      await T.ev('pointerup', 240, 405, 61); await p.evaluate(() => { const g = window.__mvp.g(); g.puck = { s: 'in', t: 3, cut: true, go: true, rolled: true }; }); await T.trace(60, O); const rec2 = await p.evaluate(() => window.__dive.rec()), w2 = await T.w();
      ck(tag + 'игроки в виде сверху: ленты те же, что ставит игра (подмены нет)', w2.s === 0 && rec2.filter(r => r[0] === 'sk').every(r => !r[2]), rec2.filter(r => r[2]));
      ck(tag + 'игроки в нырке: ошибок нет', !T.errs.length && !T.cons.length && !w2.err, T.errs.concat(T.cons).slice(0, 3)); }
    await T.close(); }

  // ===== 8. характер вратаря: манера стоять по типу вратаря матча (тип игра знает сама)
  if (PART.indexOf('gk') >= 0 && !BR) { const seen = {}, T = await open2('phone', {}), p = T.p;
    for (const id of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) { try { if (id > 1) { await p.reload(); await p.waitForFunction(() => !!window.__mvp, null, { timeout: 30000 }); } await T.match(id); } catch (e) { continue; }
      await T.ev('pointerdown', 240, 380, 70 + id); await T.ev('pointermove', 240, 405, 70 + id); let mx = [0, 0], gx = []; for (let i = 0; i < 12; i++) { const q = await p.evaluate(() => { const o = []; window.__step(5, () => { const g = window.__mvp.g(); g.clock = 99; g.heat = 0; g.defs = []; g.ch = null; g.press = 0; g.rate = 0; const w = window.__dive.w2b(); if (w.gk) o.push(w.gk); }); return o; }); q.forEach(v => { mx[0] = Math.max(mx[0], Math.abs(v[1])); mx[1] = Math.max(mx[1], Math.abs(v[2])); if (!seen[id]) seen[id] = [v[0], 0, 0]; }); await T.wait(15); }
      if (seen[id]) { seen[id][1] = +mx[0].toFixed(2); seen[id][2] = +mx[1].toFixed(2); if (['hot', 'wall', 'agit', 'rook', 'mirror', 'clock'].indexOf(seen[id][0]) >= 0 && !seen['s' + seen[id][0]]) { seen['s' + seen[id][0]] = 1; await T.shotB('08-vratar-' + seen[id][0]); } }
      await T.ev('pointerup', 240, 405, 70 + id); }
    const kinds = Object.keys(seen).filter(k => !/^s/.test(k)).map(k => seen[k]); dev('gk', seen); note('характер вратаря по матчам 1–12: ' + Object.keys(seen).filter(k => !/^s/.test(k)).map(k => k + ': ' + (seen[k][0] || 'обычный')).join(', '));
    ck(tag + 'характер вратаря: в матчах 1–12 есть не меньше трёх разных типов, у каждого своя манера (карточка наклоняется или подскакивает)', new Set(kinds.map(q => q[0]).filter(Boolean)).size >= 3 && kinds.filter(q => q[0]).every(q => q[1] + q[2] > 0.2), kinds);
    ck(tag + 'характер вратаря: у обычного вратаря карточка стоит ровно; смещение не больше 3 точек', kinds.filter(q => !q[0]).every(q => q[1] === 0 && q[2] === 0) && kinds.every(q => q[1] <= 3 && q[2] <= 3), kinds);
    ck(tag + 'характер вратаря: ошибок нет', !T.errs.length && !T.cons.length, T.errs.concat(T.cons).slice(0, 3)); await T.close(); }

  // ===== 9. Принц подмигивает после сейва его вратаря (матч против «Звезды Столицы»)
  if (PART.indexOf('wink') >= 0) { const run = async (mid, shots) => { const T = await open2('phone', {}), p = T.p; await T.match(mid); const r = { tr: [] };
      for (let k = 0; k < 2; k++) { T.dx = -28; await T.place(null, { heat: 0, breath: 1, px: 160, py: 300, gx: 112 }, 12); await T.shoot(); let tr = []; for (let i = 0; i < 26; i++) { tr = tr.concat(await T.trace(3, { heat: 0, gx: 112 })); if (shots && !k && !r.shot && tr[tr.length - 1].wink > 0.45) { r.shot = 1; await T.shotB('09-princ-podmigivaet'); } } r.tr.push(tr); await T.again({ heat: 0 }); }
      r.w = await T.w(); if (!BR) ck(tag + 'матч ' + mid + ': соперник ' + (mid === 20 ? '«Звезда Столицы»' : 'не «Звезда Столицы» и не «Докеры»'), (r.w.team === 'Звезда Столицы') === (mid === 20) && r.w.team !== 'Докеры', r.w.team); r.sv = await p.evaluate(() => { const g = window.__mvp.g(); return (g.kc && g.kc.save) || 0; }); r.errs = T.errs.concat(T.cons); await T.close(); return r; };
    const a = await run(20, true); if (!BR) { const b = await run(3, false), w1 = a.tr[0].filter(q => q.wink >= 0), w2 = a.tr[1].filter(q => q.wink >= 0); dev('wink', { sv: a.sv, winks: a.w.winks, n1: w1.length, n2: w2.length, seq: seqOf(a.tr[0]), b: [b.sv, b.w.winks] });
      ck(tag + 'Принц: после сейва в матче против «Звезды Столицы» подмигивает один раз, около секунды, камера в это время в голове героя', a.sv >= 1 && w1.length >= 55 && w1.length <= 80 && w1.slice(0, 40).every(q => q.s >= 0.99), { sv: a.sv, n: w1.length });
      ck(tag + 'Принц: второй сейв через несколько секунд: подмигивания нет (не чаще раза в 22 секунды)', a.sv >= 2 && w2.length === 0 && a.w.winks === 1, { sv: a.sv, n2: w2.length, winks: a.w.winks });
      ck(tag + 'Принц: в матче, где его нет на льду (матч 3), подмигивания нет', b.sv >= 1 && b.w.winks === 0, [b.sv, b.w.winks]);
      ck(tag + 'Принц: ошибок нет', !a.errs.length && !b.errs.length && !a.w.err, a.errs.slice(0, 3)); } }

  // ===== 10. крупные надписи событий в нырке не закрывают ворота
  if (PART.indexOf('msg') >= 0) for (const key of KEYS) { const vt = VIEWS[key].name + ', ', T = await open2(key, {}), p = T.p; await T.match(12);
    for (const [nm, py, msg, sub, col] of [['a-tribuny', 330, 'ТРИБУНЫ ГУДЯТ', 'НАЖМИ ДВАЖДЫ ЛЕВЫМ: ТВОЁ СЛОВО', '#e43b44'], ['b-bullit', 330, 'БУЛЛИТ 1', 'ТИШИНА. ТОЛЬКО ТЫ И ВРАТАРЬ', '#fee761'], ['c-daleko', 620, 'ТРИБУНЫ ГУДЯТ', 'НАЖМИ ДВАЖДЫ ЛЕВЫМ: ТВОЁ СЛОВО', '#e43b44']]) {
      const O = { heat: 0, px: 160, py: py, vx: 0, vy: 0, msg: msg, msgC: col, msgT: 1.4, sub: sub, subK: null }; T.dx = 0; await T.place(null, O, 40); await T.shotB('10-nadpis-' + nm);
      if (!BR) { const w = await T.w(), q = await p.evaluate(() => { const h = document.querySelector('.dive-hud'), ex = (h.width - 320) / 2, x = h.getContext('2d'), dy = window.__dive.w2b().msgDy, d = x.getImageData(Math.round(ex + 160 - 60), 146 + dy, 1, 1).data; let top = -1; for (let y = 100; y < 300 && top < 0; y++) { const r = x.getImageData(Math.round(ex + 100), y, 120, 1).data; let n = 0; for (let i = 0; i < r.length; i += 4) if (r[i + 3] > 240 && r[i] > 200 && r[i + 1] < 120) n++; if (n > 6) top = y; } return { a: d[3], top }; });
        dev('msg ' + key + ' ' + nm, { gb: w.gb, dy: w.msgDy, q });
        if (nm !== 'b-bullit') ck(tag + vt + 'надпись события в нырке (' + (py > 500 ? 'далеко от ворот' : 'у ворот') + '): стоит ниже ворот' + (py > 500 ? '' : ' или у нижнего предела') + ', подложка полупрозрачная', (150 + w.msgDy >= w.gb + 8 || w.msgDy === 100) && q.a > 80 && q.a < 215 && q.top >= 148 + w.msgDy - 2, { gb: w.gb, dy: w.msgDy, q }); }
      await T.off(); }
    if (!BR) { const tv = await p.evaluate(() => { const g = window.__mvp.g(); g.msg = 'ТРИБУНЫ ГУДЯТ'; g.msgC = '#e43b44'; g.msgT = 1.2; g.sub = ''; window.__step(3, () => {}); const c = document.getElementById('rink'), x = c.getContext('2d'); let top = -1; for (let y = 100; y < 300 && top < 0; y++) { const r = x.getImageData(c.width / 2 - 60, y, 120, 1).data; let n = 0; for (let i = 0; i < r.length; i += 4) if (r[i] > 200 && r[i + 1] < 90 && r[i + 2] < 100) n++; if (n > 6) top = y; } return top; });
      ck(tag + vt + 'надпись события в виде сверху стоит там же, где раньше (игра её двигает сама)', tv >= 140 && tv < 260, tv); }
    await T.close(); }

  // ===== 11. приёмка картинки 2А: критик, руки Б и кнопки (правая и левая раскладка), Школа и арена Деда, рябь дальних трибун
  if (PART.indexOf('art') >= 0) {
    for (const key of KEYS) for (const lefty of [false, true]) { const T = await open2(key, { dvHands: 1, lefty: lefty }), p = T.p; await T.match(12); T.dx = 0;
      if (lefty) { await T.hold(3, { heat: 0.5 }); await T.ev('pointerdown', 80, 380, 81); await T.ev('pointermove', 80, 405, 81); for (let i = 0; i < 16; i++) { await T.hold(4, { heat: 0.5, px: 160, py: 330 }); await T.wait(25); } } else await T.place(null, { heat: 0.5, px: 160, py: 330 }, 30);
      await T.shotB('11-ruki-b-' + (lefty ? 'levaya' : 'pravaya') + '-raskladka');
      if (!BR) { const q = await p.evaluate(lefty => { const d = window.__dive, c = document.querySelector('.dive-gl'), s = d.stat(); return { s: s.s, ph: s.phase, hands: d.bl().hands }; }, lefty); ck(tag + VIEWS[key].name + ', руки Б, ' + (lefty ? 'левая' : 'правая') + ' раскладка: нырок работает', q.s >= 1 && q.ph === 'aim' && q.hands === 1, q); }
      await T.close(); }
    for (const a of ['shkola', 'ded', 'medved', 'stal', 'zvezda', 'gosti_a', 'gosti_b']) { const T = await open2('phone', {}), p = T.p; await T.match(4); T.dx = 0; await T.place(a, { heat: 0.72, px: 160, py: 300 }, 50); await T.shotB('11-arena-' + a);
      if (!BR) { const pc = await T.pic(), top = await p.evaluate(() => new Promise(res => { window.__step(1, () => {}); const c = document.querySelector('.dive-gl'), q = document.createElement('canvas'); q.width = c.width; q.height = c.height; const x = q.getContext('2d'); x.drawImage(c, 0, 0); const d = x.getImageData(0, 0, c.width, Math.round(c.height * 0.16)).data; let dk = 0, n = d.length / 4; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] < 70) dk++; res(dk / n); }));
        if (a === 'shkola' || a === 'ded') { const fn = (await T.bl()).fans; ck(tag + 'арена ' + a + ': людей у борта втрое больше прежнего (не меньше 35 фигурок)', fn >= 35, fn); }
        dev('arena ' + a, { pc, top }); ck(tag + 'арена ' + a + ': верх кадра не чёрный провал (тёмного меньше 60% верхней полосы), трибуны цветные', top < 0.6 && pc.colors >= 24, { top, pc }); }
      await T.close(); }
    // рябь дальних трибун: камера медленно поворачивается, считаем, сколько точек трибун мигает туда-обратно за три кадра подряд
    for (const a of ['zvezda', 'stal']) { const T = await open2('phone', {}), p = T.p; await T.match(4); T.dx = 0; await T.place(a, { heat: 0, px: 160, py: 420, cw: 0 }, 40);
      const fl = await p.evaluate(() => new Promise(res => { const c = document.querySelector('.dive-gl'), w = c.width, h = Math.round(c.height * 0.42), q = document.createElement('canvas'); q.width = w; q.height = h; const x = q.getContext('2d', { willReadFrequently: true }), fr = []; let k = 0;
        const grab = () => { x.drawImage(c, 0, 0, w, h, 0, 0, w, h); fr.push(x.getImageData(0, 0, w, h).data.slice()); };
        for (let i = 0; i < 6; i++) { window.__step(1, () => { const g = window.__mvp.g(); g.clock = 99; g.heat = 0; g.cw = 0; g.px = 160 + i * 0.5; g.vx = 0; g.vy = 0; }); grab(); }
        let fli = 0, n = w * h; for (let i = 0; i < n; i++) { const o = i * 4, d = (a, b) => Math.abs(fr[a][o] - fr[b][o]) + Math.abs(fr[a][o + 1] - fr[b][o + 1]) + Math.abs(fr[a][o + 2] - fr[b][o + 2]); if (d(2, 3) > 60 && d(3, 4) > 60 && d(2, 4) < 30) fli++; } res(fli / n); }));
      dev('ryab ' + a, fl); if (!BR) ck(tag + 'арена ' + a + ': дальние трибуны в движении не рябят (мигает туда-обратно меньше 1% точек верхней части кадра; до правки было 2–6%)', fl < 0.01, fl); else note('рябь на прежней сборке, ' + a + ': ' + (fl * 100).toFixed(2) + '%');
      await T.close(); }
    for (const key of KEYS) { const T = await open2(key, {}), p = T.p; await T.match(4); T.dx = 0; await T.place('zvezda', { heat: 0.72, px: 160, py: 300 }, 120); await T.shotB('11-kritik-' + key);
      if (!BR) { const c = await p.evaluate(() => { const d = window.__dive, pk = d.peek(), C = d.crit(); return { C, RW: pk.RW, RH: pk.RH }; }); dev('kritik ' + key, c); }
      await T.close(); }
  }
  // ===== 12. финт от первого лица (проба за выключателем, по умолчанию выключена): лакросс, самый частый финт
  if (PART.indexOf('deke') >= 0) { const run = async (state, shots) => { const T = await open2('phone', state), p = T.p, r = { errs: T.errs.concat(T.cons) }; await T.match(12); const O = { heat: 0, breath: 1, wasFull: true }; await T.hold(20, Object.assign({ px: 236, py: 210, vx: 0, vy: 0 }, O));
      r.on0 = await p.evaluate(() => { const g = window.__mvp.g(); return { used: !!g.dekeUsed, play: !!g.play, ps: g.puck.s, py: g.py }; });
      await T.ev('pointerdown', 154, 418, 91); await T.ev('pointerup', 154, 418, 91); let tr = [], dk = [];
      for (let i = 0; i < 100; i++) { const q = await p.evaluate(() => { const o = []; window.__step(3, () => { const g = window.__mvp.g(); g.clock = 99; g.heat = 0; g.press = 0; g.rate = 0; const s = window.__dive.stat(); o.push([s.phase, +s.s.toFixed(2), g.dkI ? +g.dkI.t.toFixed(3) : -1, g.puck.s, g.you, +(g.T || 0).toFixed(3)]); }); return o; }); tr = tr.concat(q); const l = q[q.length - 1]; if (shots && l[2] >= 0 && Math.floor(l[2] / 0.3) > dk.length - 1 && dk.length < 9) { dk.push(l[2]); await T.shotB('12-fint-' + shots + '-' + dk.length); } if (shots && l[2] < 0 && dk.length && !r.fin && i < 99) { r.fin = 1; await T.shotB('12-fint-' + shots + '-9-brosok'); } }
      r.tr = tr; r.n = tr.filter(q => q[2] >= 0).length; r.first = tr.findIndex(q => q[2] >= 0); r.you = tr[tr.length - 1][4]; r.T = tr[tr.length - 1][5]; r.seq = tr.map(q => q[0] || 'верх').filter((v, i, a) => !i || a[i - 1] !== v).join('>'); r.derr = (await T.w()).err; await T.close(); return r; };
    const off = await run({}, 'sverhu'); if (!BR) { const on = await run({ dvDeke: true }, 'ot-pervogo-lica'), nod = await run({ dive: false }, '');
      dev('deke', { off: [off.on0, off.first, off.n, off.you, off.T, off.seq], on: [on.first, on.n, on.you, on.T, on.seq], nod: [nod.first, nod.n, nod.you, nod.T] });
      ck(tag + 'финт: лакросс запускается кнопкой, идёт прямо на площадке', off.first >= 0 && off.n > 90, [off.on0, off.first, off.n]);
      ck(tag + 'финт, проба выключена (по умолчанию): нырка на финте нет, всё как в 2А', !off.tr.some(q => q[2] >= 0 && q[0]), off.seq);
      ck(tag + 'финт, проба включена: камера в голове героя весь финт, потом бросок и возврат наверх', on.tr.filter(q => q[2] >= 0 && q[0] === 'deke').length > on.n - 6 && /deke>fly>hold>out>верх|deke>out>верх/.test(on.seq), on.seq);
      ck(tag + 'финт: с пробой, без неё и без нырка финт длится столько же кадров, счёт и время матча те же', on.n === off.n && on.n === nod.n && on.you === off.you && on.you === nod.you && on.T === off.T && on.T === nod.T && on.first === nod.first, { on: [on.first, on.n, on.you, on.T], off: [off.first, off.n, off.you, off.T], nod: [nod.first, nod.n, nod.you, nod.T] });
      ck(tag + 'финт: ошибок нет', !on.errs.length && !off.errs.length && !on.derr && !off.derr, on.errs.concat(off.errs).slice(0, 3)); } }

  // ===== 13. настройки: три новые строки, русский и английский
  if (PART.indexOf('set') >= 0 && !BR) for (const lang of ['ru', 'en']) { const T = await open(br, { view: VIEWS.phone, state: { lang }, locale: lang === 'en' ? 'en-US' : 'ru-RU' }), p = T.p; await p.evaluate(() => { const e = document.createElement('button'); e.setAttribute('data-act', 'settings'); e.style.display = 'none'; document.getElementById('app').appendChild(e); e.click(); }); await T.wait(300);
    const tx = async k => { const e = await p.$('[data-act="tgl"][data-k="' + k + '"]'); return e ? (await e.textContent()) : null; }, sv = k => p.evaluate(k => JSON.parse(localStorage.getItem('ce-season-mvp-3'))[k], k), res = {};
    for (const [k, f] of [['dvcalm', 'dvCalm'], ['dvintro', 'dvIntro'], ['dvdeke', 'dvDeke']]) { const a = await tx(k); await p.click('[data-act="tgl"][data-k="' + k + '"]'); await T.wait(150); const b = await tx(k), s1 = await sv(f); await p.click('[data-act="tgl"][data-k="' + k + '"]'); await T.wait(150); const c = await tx(k), s2 = await sv(f); res[k] = { a, b, c, s1, s2 }; }
    await (await p.$('[data-act="tgl"][data-k="dvcalm"]')).scrollIntoViewIfNeeded(); await T.shot('volna2b-nastrojki-' + lang);
    const all = Object.keys(res).map(k => res[k]), cyr = /[А-Яа-яЁё]/, word = lang === 'ru' ? ['ВКЛЮЧЕНО', 'ВЫКЛЮЧЕН', 'ВЫКЛЮЧЕН'] : ['ON', 'OFF', 'OFF'];
    ck(tag + 'настройки (' + lang + '): три новые строки на месте, каждая переключается и возвращается, выбор сохраняется', all.every(q => q.a && q.b && q.a !== q.b && q.a === q.c) && res.dvcalm.s1 === false && res.dvcalm.s2 === true && res.dvintro.s1 === true && res.dvintro.s2 === false && res.dvdeke.s1 === true && res.dvdeke.s2 === false, res);
    ck(tag + 'настройки (' + lang + '): «Стоп, дышим в нырке» включено по умолчанию, финт от первого лица выключен по умолчанию' + (lang === 'en' ? ', русских букв нет' : ', длинного тире нет'), res.dvcalm.a.indexOf(word[0]) >= 0 && res.dvdeke.a.indexOf(word[1]) >= 0 && all.every(q => (lang === 'en' ? !cyr.test(q.a + q.b) : true) && (q.a + q.b).indexOf('\u2014') < 0), all.map(q => q.a));
    ck(tag + 'настройки (' + lang + '): ошибок нет', !T.errs.length && !T.cons.length, T.errs.concat(T.cons).slice(0, 3)); await T.close(); }
  // ===== конец волны 2Б
}
// открыть игру для проверок волны 3 и 4А: виртуальные часы, бросок «как у игрока», конец матча
async function w3Open(br, key, state, extra) { const T = await w2Open(br, key, Object.assign({ dvBench: true, dvMem: true }, state || {}), extra), p = T.p; T.ext = [];
    p.on('request', r => { if (!/^(file|data|blob|about):/.test(r.url())) T.ext.push(r.url().slice(0, 80)); });
    T.w3 = () => p.evaluate(() => Object.assign({ err: window.__dive.err(), phase: window.__dive.stat().phase, s: window.__dive.stat().s }, window.__dive.w3()));
    T.shot3 = n => p.screenshot({ path: OUT + '/volna3-' + key + '-' + n + '.png' });
    T.save = () => p.evaluate(() => [localStorage.getItem('ce-season-mvp-3'), window.__rndN]);
    // след по кадрам: вспышка, метка прицела, фаза
    T.tr3 = (n, o) => p.evaluate(([n, o]) => { const out = []; for (let k = 0; k < n; k++) { window.__step(1, () => { const g = window.__mvp.g(); if (!g) return; g.clock = 99; g.defs = []; g.ch = null; g.gx = 112; g.press = 0; g.rate = 0; if (g.t > 4) g.t = 4; for (const q in o) g[q] = o[q]; }); const w = window.__dive.w3(), s = window.__dive.stat(); out.push({ mem: w.mem, id: w.memId, why: w.memWhy, box: w.memBox, mark: w.mark, tot: w.memTot, s: s.s, ph: s.phase }); } return out; }, [n, o || {}]);
    // бросок «как у игрока»: голова ставится один раз, дальше игра сама (фокус, выдох, критик)
    T.nat = async (heat, hold) => { await T.again({ heat: heat }); await p.evaluate(h => { const g = window.__mvp.g(); g.heat = h; g.mg = Object.assign({}, g.mg, { speed: 0, mirror: false }); }, heat); await T.ev('pointerdown', 240, 380, 31); await T.st(4); await T.ev('pointermove', 262, 398, 31);
      await p.evaluate(n => window.__step(n, () => { const g = window.__mvp.g(); if (g) { g.clock = 99; g.defs = []; g.ch = null; g.press = 0; g.gx = 60; if (g.t > 4) g.t = 4; } }), hold); await T.ev('pointerup', 262, 398, 31); await T.st(150); };
    // матч доигран до экрана итога (третий период кончается одной правкой состояния)
    T.fin = async (riv) => { await T.again({ heat: 0 }); const st = await p.evaluate(riv => { const g = window.__mvp.g(), o = { you: g.you, shots: g.shots, goals: g.goals, crit: g.crit ? { n: g.crit.n, off: g.crit.off, w: g.crit.w || {} } : null, dvw: g.dvw ? { ex: g.dvw.ex, sh: g.dvw.sh.length } : null, best: !!g.best }; g.seg = 2; g.t = g.segLen - 0.05; g.riv = riv == null ? 0 : riv; return o; }, riv);
      for (let i = 0; i < 80; i++) { await T.st(30); if (await p.$('.final')) break; const b = await p.$('[data-act="decided"], [data-skip5]'); if (b && !(await p.$('#rink'))) await b.click().catch(() => {}); } await T.st(10); await p.evaluate(() => { if (window.__dive && window.__dive.w3state) window.__dive.w3state.resAt = 0; }); return st; };
    return T; }
// ---------- волна 3 «Вне броска»: скамейка, вспышки памяти, урок выдоха в нырке, экраны после матча, повтор гола и ролик, пути 2 и 3 ----------
async function wave3(br) {
  const tag = 'волна 3: ', KEYS = (process.env.W3VIEWS || 'phone,small,desk').split(','), DEV = process.env.W3DEV === '1', PART = (process.env.W3 || 'bench,mem,les,res,vid,path,set').split(',');
  const dev = (n, o) => { if (DEV) console.log('     [' + n + '] ' + JSON.stringify(o)); };
  // запись всех надписей, которые игра рисует на холстах (после перевода), и запросов наружу
  const SPY = () => { window.__txt = []; const f0 = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (t) { if (window.__txt.length < 6000) window.__txt.push(String(t)); return f0.apply(this, arguments); }; };
  const open3 = (key, state, extra) => w3Open(br, key, state, extra || SPY);
  const WARM = /^(home|yard|ded):/, HOT = /^(list|bus|stern):/;

  // ===== 1. скамейка между периодами от первого лица
  if (PART.indexOf('bench') >= 0) for (const key of KEYS) { const vt = VIEWS[key].name + ', ';
    const run = async (st, mid, plain) => { const T = await open3(key, st), p = T.p; await T.match(mid || 3); if (!plain) { await T.place(null, { heat: 0 }, 6); await T.off(); } else { await T.wait(700); await T.again({ heat: 0 }); }   /* plain: без пробного нырка, чтобы ввод в трёх прогонах был один и тот же */
      await p.evaluate(() => { const g = window.__mvp.g(); g.t = g.segLen - 0.05; g.heat = 0.2; window.__txt = []; });
      const r = await p.evaluate(() => { const o = { fr: [], note: '', seg0: window.__mvp.g().seg, rnd0: window.__rndN }; let started = false, after = 0;
        for (let k = 0; k < 500; k++) { window.__step(1); const g = window.__mvp.g(); if (!g) break; const d = window.__dive, s = d && d.stat ? d.stat() : { phase: '', s: 0 }, w = d && d.w3 ? d.w3() : {}, pz = g.pause > 0 && !!g.pauseText && g.pauseText[0] === 'СКАМЕЙКА'; if (pz) { started = true; if (g.pauseText[1]) o.note = g.pauseText[1]; }
          o.fr.push([pz ? 1 : 0, s.phase, +s.s.toFixed(2), w.bn ? 1 : 0, g.seg]); if (started && !pz) { after++; if (after > 40) break; } }
        o.txt = window.__txt.slice(); o.rnd = window.__rndN - o.rnd0; o.err = window.__dive && window.__dive.err ? window.__dive.err() : ''; o.seg1 = window.__mvp.g() ? window.__mvp.g().seg : -1; return o; });
      r.T = T; return r; };
    const A = await run({}), pz = A.fr.filter(f => f[0]), i0 = A.fr.findIndex(f => f[0]), i1 = i0 + pz.length, aft = A.fr.slice(i1);
    dev('bench', { n: pz.length, note: A.note, seq: pz.map(f => f[1] + f[2]).filter((v, i, a) => i % 20 === 0), aft: aft.slice(0, 30).map(f => f[2]), txt: A.txt.filter((v, i, a) => a.indexOf(v) === i).slice(0, 30) });
    ck(tag + vt + 'скамейка: между периодами игра показывает паузу «СКАМЕЙКА» (1,0 с + 2,4 с), период сменился', pz.length >= 195 && pz.length <= 215 && A.seg1 === A.seg0 + 1 && !!A.note, { n: pz.length, seg: [A.seg0, A.seg1], note: A.note });
    ck(tag + vt + 'скамейка: всю паузу камера на лавке (фаза «скамейка»), к её середине вид полностью от первого лица', pz.slice(3).every(f => f[1] === 'bench') && pz.slice(40, pz.length - 22).every(f => f[2] >= 0.99 && f[3] === 1), pz.filter(f => f[1] !== 'bench').length);
    ck(tag + vt + 'скамейка: к концу паузы камера уже поднимается, через полсекунды после неё вид сверху, фазы нет', pz[pz.length - 1][2] < 0.9 && aft.slice(30).every(f => f[2] === 0 && f[1] === ''), { last: pz[pz.length - 1], aft: aft.slice(0, 40).map(f => f[2]).filter((v, i) => i % 5 === 0) });
    const all = A.txt.join(' '), w1 = A.note.split(' ').slice(0, 2).join(' ');
    ck(tag + vt + 'скамейка: заголовок, имя тренера и та самая строка, которую игра показывает на карточке', A.txt.indexOf('СКАМЕЙКА') >= 0 && A.txt.indexOf('ДЕД') >= 0 && all.indexOf(w1) >= 0, { w1, has: [A.txt.indexOf('СКАМЕЙКА'), A.txt.indexOf('ДЕД')] });
    ck(tag + vt + 'скамейка: ошибок нет, наружу запросов нет', !A.err && !A.T.errs.length && !A.T.cons.length && !A.T.ext.length, [A.err].concat(A.T.errs, A.T.cons, A.T.ext).slice(0, 3)); await A.T.close();
    // картинка: стоп-кадр в середине паузы
    { const T = await open3(key, {}), p = T.p; await T.match(3); await T.place(null, { heat: 0 }, 6); await T.off(); await p.evaluate(() => { const g = window.__mvp.g(); g.t = g.segLen - 0.05; });
      for (let i = 0; i < 300; i++) { await T.st(1); if (await p.evaluate(() => { const g = window.__mvp.g(); return g.pause > 0 && g.pause < 1.5 && !!g.pauseText && !!g.pauseText[1]; })) break; }
      const b = await T.box(), w = await T.w3(), glove = await T.px(b.ex + 82, 432), face = await T.px(-56, 262), ice = await T.px(b.ex + 160, 300), q = await T.pic({}); await T.shot3('01-skamejka');
      ck(tag + vt + 'скамейка: в кадре свои перчатки на коленях и тренер рядом (рисунок игры), лёд не закрыт', w.phase === 'bench' && glove && glove[3] > 240 && face && face[3] > 240 && ice && ice[3] < 60, { glove, face, ice, ph: w.phase });
      ck(tag + vt + 'скамейка: арена нарисована (чёрных дыр нет, лёд светлый, трибуны цветные)', q.black < 0.03 && q.colors >= 12, q);
      // другая пауза (не «СКАМЕЙКА»): вид прежний
      await T.st(200); await T.again({ heat: 0 }); await p.evaluate(() => { const g = window.__mvp.g(); g.pause = 0.8; g.pauseText = ['ОВЕРТАЙМ', 'Проверка']; }); await T.st(20); const o = await T.w3();
      ck(tag + vt + 'скамейка: на другой паузе (не «СКАМЕЙКА») камера на лавку не садится', o.phase !== 'bench' && !o.bn && !o.err, o.phase); ck(tag + vt + 'скамейка, картинка: ошибок нет', !T.errs.length && !T.cons.length, T.errs.concat(T.cons).slice(0, 3)); await T.close(); }
    if (key === 'phone') { const A2 = await run({}, 3, true), B = await run({ dvBench: false }, 3, true), C = await run({ dive: false }, 3, true), na = A2.fr.filter(f => f[0]).length, nb = B.fr.filter(f => f[0]).length, nc = C.fr.filter(f => f[0]).length, onb = A2.fr.filter(f => f[1] === 'bench').length;
      ck(tag + 'скамейка: выключатель в настройках: камера на лавку не садится, пауза обычная', B.fr.every(f => f[1] !== 'bench' && !f[3]) && nb === na, { nb, na });
      ck(tag + 'скамейка: один и тот же ввод: пауза длится столько же кадров с лавкой, без неё и без нырка; случайных чисел игры за это время столько же', onb >= 150 && nb === na && nc === na && A2.rnd === B.rnd && A2.rnd === C.rnd && C.seg1 === A2.seg1 && A2.fr.length === C.fr.length, { n: [na, nb, nc], onb, rnd: [A2.rnd, B.rnd, C.rnd] });
      ck(tag + 'скамейка: без нырка и с выключателем ошибок нет', !B.err && !B.T.errs.length && !C.T.errs.length && !A2.T.errs.length, B.T.errs.concat(C.T.errs).slice(0, 3)); await A2.T.close(); await B.T.close(); await C.T.close();
      const E = await run({ lang: 'en' }); ck(tag + 'скамейка, английская версия: заголовок и имя тренера по-английски, русских строк не осталось', E.txt.indexOf('THE BENCH') >= 0 && E.txt.indexOf('GRAMPS') >= 0 && !E.T.leaks.length, E.T.leaks.slice(0, 4)); await E.T.close();
      // путь 2 и путь 3: на лавке свой тренер
      for (const [mid, role] of [[28, 'D'], [44, 'F']]) { const P2 = await run({ role }, mid), n2 = P2.fr.filter(f => f[0]).length, who = ['ДЕД', 'ШЕФ', 'БАТЯ'].filter(w => P2.txt.indexOf(w) >= 0);
        ck(tag + 'скамейка, матч ' + mid + ' (путь ' + (mid <= 40 ? 2 : 3) + '): камера на лавке, рядом тренер этого пути (' + who.join(', ') + '), ошибок нет', n2 >= 195 && P2.fr.filter(f => f[0]).slice(3).every(f => f[1] === 'bench') && who.length === 1 && !P2.err && !P2.T.errs.length, { n2, who, err: P2.err, errs: P2.T.errs.slice(0, 2) }); await P2.T.close(); } } }

  // ===== 2. вспышки памяти
  if (PART.indexOf('mem') >= 0) for (const key of KEYS) { const vt = VIEWS[key].name + ', ', T = await open3(key, {}), p = T.p; await T.match(3);
    if (key === 'phone') { const pics = await p.evaluate(() => ['home', 'yard', 'ded', 'list', 'bus', 'stern'].map(i => (window.__dive.w3mem(i) || '').length)); ck(tag + 'вспышки: все шесть кадров собраны из рисунков игры (дом Деда, двор, Дед улыбается; лист просмотра, автобус, строгий Дед)', pics.every(n => n > 1500), pics); }
    const ex = (await T.box()).ex, flash = t => t.filter(f => f.mem > 0), clear = f => !f.box || !f.mark || !(f.mark[0] + ex > f.box[0] - f.mark[2] && f.mark[0] + ex < f.box[0] + f.box[2] + f.mark[2] && f.mark[1] > f.box[1] - f.mark[2] && f.mark[1] < f.box[1] + f.box[3] + f.mark[2]);
    await T.place(null, { heat: 0.5 }, 10); const t0 = await T.tr3(20, { heat: 0.5, dedT: 0 }), t1 = await T.tr3(90, { heat: 0.72, dedT: 0 }), f1 = flash(t1); dev('mem1', { n: f1.length, id: f1[0] && f1[0].id, why: f1[0] && f1[0].why, box: f1[0] && f1[0].box, mark: f1[0] && f1[0].mark });
    ck(tag + vt + 'вспышки: голова закипела на прицеле: мелькнул тревожный кадр, дольше 0,3 и короче 0,6 секунды', !flash(t0).length && f1.length >= 18 && f1.length <= 36 && f1[0].why === 'hot' && HOT.test(f1[0].id) && f1.some(f => f.mem >= 0.99), { n: f1.length, f: f1[0] });
    ck(tag + vt + 'вспышки: кадр стоит вверху и не закрывает метку прицела, камера всё время в голове героя', f1.length > 0 && f1.every(f => clear(f) && f.box[1] >= 20 && f.box[1] + f.box[3] <= 120 && f.s >= 0.99), f1[0]);
    await T.off(); await p.evaluate(() => { window.__mvp.g().missRow = 1; }); await T.place(null, { heat: 0.1, missRow: 1 }, 4); const t2 = await T.tr3(70, { heat: 0.1, missRow: 1, dedT: 0 });
    ck(tag + vt + 'вспышки: вторая за несколько секунд не приходит (не чаще раза в 24 секунды)', !flash(t2).length && t2[t2.length - 1].tot === 1, flash(t2).length);
    await T.off(); await T.hold(1500, { heat: 0.1 }); await T.again({ heat: 0.1 }); await p.evaluate(() => { window.__mvp.g().missRow = 1; });
    await T.ev('pointerdown', 240, 380, 44); await T.ev('pointermove', 240, 405, 44); await T.ev('pointermove', 240, 412, 44); const t3 = []; for (let i = 0, sh = 0; i < 80; i++) { const q = await T.tr3(1, { heat: 0.1, missRow: 1, dedT: 0, breath: 0 }); t3.push(q[0]); if (q[0].mem >= 0.99 && !sh) { sh = 1; await T.shot3('02-vspyshka-tyoplaya'); } } const f3 = flash(t3); if (f3.length) { const pk = t3.findIndex(f => f.mem >= 0.99); dev('mem3', { n: f3.length, id: f3[0].id, pk }); }
    ck(tag + vt + 'вспышки: через 25 секунд, прицел после промаха с холодной головой: тёплый кадр', f3.length >= 18 && f3.length <= 36 && f3[0].why === 'miss' && WARM.test(f3[0].id) && f3.every(clear), { n: f3.length, f: f3[0], last: t3[t3.length - 1] });
    await T.ev('pointerup', 240, 412, 44); await T.st(120); await T.again({ heat: 0.5 }); await T.hold(1500, { heat: 0.5, missRow: 0 }); await T.again({ heat: 0.5 });
    // на месте кадра стоит слово тренера: вспышка ждёт, пока оно уйдёт
    await p.evaluate(() => { window.__mvp.g().missRow = 0; }); await T.place(null, { heat: 0.5, missRow: 0 }, 6); const t4 = await T.tr3(50, { heat: 0.72, dedT: 1.5 }), t5 = await T.tr3(70, { heat: 0.72, dedT: 0 }), f5 = flash(t5); dev('mem5', { last: t5[t5.length - 1], g: await p.evaluate(() => { const g = window.__mvp.g(), w = window.__dive.w3(); return { heat: g.heat, calm: !!g.calm, bark: g.bark && g.bark.t, dedT: g.dedT, les: g.lesson, next: w.memNext, why: w.memWhy, ps: g.puck.s, so: !!g.so }; }) });
    ck(tag + vt + 'вспышки: пока на этом месте слово тренера, кадра нет; слово ушло, кадр пришёл', !flash(t4).length && f5.length >= 18 && f5[0].why === 'hot', { n4: flash(t4).length, n5: f5.length });
    // снимок на пике следующей вспышки
    await T.off(); await T.hold(1500, { heat: 0.5, missRow: 0 }); await T.again({ heat: 0.5 }); await T.place(null, { heat: 0.5, missRow: 0 }, 6); let seen = null; for (let i = 0; i < 90 && !seen; i++) { const q = await T.tr3(1, { heat: 0.72, dedT: 0 }); if (q[0].mem >= 0.99) seen = q[0]; }
    if (seen) { await T.shot3('02-vspyshka-' + (HOT.test(seen.id) ? 'trevozhnaya' : 'tyoplaya')); const b = seen.box, inb = await T.px(b[0] + b[2] / 2, b[1] + b[3] / 2), out = await T.px(b[0] + b[2] / 2, b[1] + b[3] + 30); ck(tag + vt + 'вспышки: кадр нарисован на слое надписей, под ним арена видна', inb && inb[3] > 200 && out && out[3] < 200, { inb, out }); } else ck(tag + vt + 'вспышки: четвёртая вспышка пришла', false, null);
    ck(tag + vt + 'вспышки: ошибок нет', !(await T.w3()).err && !T.errs.length && !T.cons.length, T.errs.concat(T.cons).slice(0, 3)); await T.close();
    if (key === 'phone') { const T2 = await open3(key, { dvMem: false }); await T2.match(3); await T2.place(null, { heat: 0.5 }, 10); const u = await T2.tr3(90, { heat: 0.72, dedT: 0 }); ck(tag + 'вспышки: выключатель в настройках: кадров нет', !flash(u).length && u[u.length - 1].tot === 0 && !T2.errs.length, flash(u).length); await T2.close();
      const T3 = await open3(key, { lang: 'en' }); await T3.match(3); const ru = await T3.p.evaluate(() => (window.__dive.w3mem('list') || '').length); await T3.place(null, { heat: 0.5 }, 10); const u3 = await T3.tr3(90, { heat: 0.72, dedT: 0 });
      ck(tag + 'вспышки, английская версия: кадр приходит, печать на листе по-английски, русских строк не осталось', flash(u3).length >= 18 && ru > 1500 && (await T3.p.evaluate(() => window.__txt.indexOf("WON'T MAKE IT") >= 0)) && !T3.leaks.length, T3.leaks.slice(0, 3)); await T3.close(); } }

  // ===== 3. урок выдоха в нырке (первый матч)
  if (PART.indexOf('les') >= 0) for (const key of KEYS) { const vt = VIEWS[key].name + ', ', T = await open3(key, { taught: false }), p = T.p; await T.match(1);
    const box = () => p.evaluate(() => { const c = document.getElementById('coach'), r = c.getBoundingClientRect(), cv = document.getElementById('rink').getBoundingClientRect(), g = window.__mvp.g(), w = window.__dive.w3(), cn = c.querySelector('canvas'); return { k: c.getAttribute('data-k'), txt: (c.querySelector('p') || {}).textContent || '', show: /coach--show/.test(c.className), top: r.top, bot: r.bottom, h: r.height, cvTop: cv.top, markY: w.mark ? cv.top + w.mark[1] / 470 * cv.height : -1, markR: w.mark ? w.mark[2] / 470 * cv.height : 0, demo: !!cn && getComputedStyle(cn).display !== 'none', les: g.lesson, cls: document.getElementById('wrap').classList.contains('dvles'), w3les: w.les }; });
    const l0 = await p.evaluate(() => window.__mvp.g().lesson), top0 = await box(); await T.place(null, {}, 12); const in0 = await box(); await T.shot3('03-urok-shag0');
    ck(tag + vt + 'урок: первый матч начинается с урока, подсказка игры на экране', l0 === 0 && top0.show && !!top0.k && !top0.cls, top0);
    ck(tag + vt + 'урок в нырке: та же подсказка тем же текстом, но сжата и стоит над воротами: метку прицела и ворота не закрывает', in0.cls && in0.w3les && in0.k === top0.k && in0.txt === top0.txt && !in0.demo && in0.h < top0.h * 0.6 && in0.markY > 0 && in0.bot < in0.markY - in0.markR - 30, { in0, top0 });
    await T.shoot(); await T.st(150); await T.again({}); let l1 = await p.evaluate(() => window.__mvp.g().lesson); for (let i = 0; i < 4 && l1 < 1; i++) { await T.place(null, {}, 20); await T.shoot(); await T.st(150); await T.again({}); l1 = await p.evaluate(() => window.__mvp.g().lesson); }
    const top1 = await box(); await T.place(null, {}, 4); const in1 = await box(), w = await T.w3(), ex = (await T.box()).ex, ring = w.mark ? await T.px(w.mark[0] + ex + w.mark[2] * 4.2, w.mark[1]) : null; await T.hold(50, {}); const ring2 = w.mark ? await p.evaluate(ex => { const w = window.__dive.w3(), c = document.querySelector('.dive-hud'), d = c.getContext('2d').getImageData(Math.round(w.mark[0] + ex), Math.round(w.mark[1] - w.mark[2] * 4.2), 1, 1).data; return [d[0], d[1], d[2], d[3]]; }, ex) : null; await T.shot3('03-urok-vydoh');
    dev('les', { l1, top1, in1, ring, ring2 });
    ck(tag + vt + 'урок выдоха («Замри перед броском»): шаг тот же, что без нырка, текст тот же, вокруг метки кольцо выдоха, оно заполняется', l1 === 1 && in1.k === top1.k && in1.txt === top1.txt && in1.cls && !!ring && ring[3] > 200 && !!ring2 && ring2[3] > 200 && ring2[1] > 150, { l1, k: in1.k, ring, ring2 });
    await T.off(); const out = await box(); ck(tag + vt + 'урок: после нырка подсказка снова обычная', !out.cls && !out.w3les, out);
    ck(tag + vt + 'урок: ошибок нет', !w.err && !T.errs.length && !T.cons.length, T.errs.concat(T.cons).slice(0, 3)); await T.close(); }

  // ===== 4. экран итога: «Что было в голове», разбор с критиком, повтор гола, карточка
  const LINES = ['Голова весь матч была холодной. Так и держи.', 'Голова закипала, а ты остужал её выдохом. Это и есть работа.', 'Голова кипела, но выдох ты находил. Находи его раньше.', 'Голова кипела, а выдохов не было. В следующий раз: палец держи и дыши.', 'Голова грелась, но до кипения ты её не довёл.'];
  const CRIT = ['НЕ ОШИБИСЬ!', 'ТРЕНЕР СМОТРИТ!', 'А ВДРУГ МИМО?', 'ВСЕ СМОТРЯТ!', 'СКОРЕЙ, СКОРЕЙ!', 'ТОЛЬКО НЕ В ШТАНГУ!', 'СЕЙЧАС ОТБЕРУТ!', 'ЧТО СКАЖУТ РЕБЯТА?', 'А ЕСЛИ НЕ ЗАБЬЁШЬ?', 'СЧЁТ ВИДЕЛ?'];
  const play = async (T) => { await T.match(3); await T.nat(0.8, 150); await T.nat(0.8, 150); await T.nat(0.2, 80); await T.nat(0.2, 80); return T.fin(0); };
  const headInfo = p => p.evaluate(() => { const o = document.getElementById('dvov'); if (!o) return null; const g = document.getElementById('dvgraph'); let px = 0, cols = {}; if (g) { const d = g.getContext('2d').getImageData(0, 0, g.width, g.height).data; for (let i = 0; i < d.length; i += 4) { const k = d[i] + ',' + d[i + 1] + ',' + d[i + 2]; cols[k] = (cols[k] || 0) + 1; } }
    const r = o.getBoundingClientRect(), says = [].map.call(o.querySelectorAll('.dvsay'), e => ({ c: /dvsay--c/.test(e.className), who: e.querySelector('b').textContent, t: [].filter.call(e.childNodes, n => n.nodeType === 3).map(n => n.textContent).join('').trim(), r: e.getBoundingClientRect().right }));
    return { k: o.getAttribute('data-k'), stats: [].map.call(o.querySelectorAll('.stats b'), e => e.textContent.replace(/\s+/g, '')), line: (document.getElementById('dvline') || {}).textContent || '', says, cols: Object.keys(cols).length, green: cols['99,199,77'] || 0, cyan: cols['44,232,245'] || 0, fits: o.scrollWidth <= o.clientWidth + 1, cover: r.left <= 0 && r.top <= 0 && r.right >= innerWidth - 1 && r.bottom >= innerHeight - 1, w: innerWidth, back: !!o.querySelector('[data-act="dvclose"]'), pics: [].map.call(o.querySelectorAll('canvas[data-dv]'), c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 200) n++; return n; }) }; });
  if (PART.indexOf('res') >= 0) for (const key of KEYS) { const vt = VIEWS[key].name + ', ', T = await open3(key, {}), p = T.p, st = await play(T), res = await p.evaluate(() => ({ dv: !!document.getElementById('dvres'), head: !!document.querySelector('#dvres [data-act="dvhead"]'), rep: !!document.querySelector('#dvres [data-act="dvrep"]'), fin: !!document.querySelector('.final'), w: window.__dive.w3().res, next: !!document.querySelector('[data-act="after"]') }));
    dev('res', { st, res });
    ck(tag + vt + 'итог матча: в матче были голы, выдохи и мысли критика; на экране итога новая панель с двумя кнопками, прежние кнопки на месте', st.you >= 1 && st.dvw && st.dvw.ex >= 1 && st.crit && st.crit.n >= 1 && res.fin && res.dv && res.head && res.rep && res.next, { st, res });
    const S0 = await T.save(), el = await p.$('#dvres'); await el.scrollIntoViewIfNeeded(); await T.st(3); await T.shot3('04-itog-knopki');
    await p.click('[data-act="dvhead"]'); await T.st(5); const h = await headInfo(p); await T.shot3('05-chto-bylo-v-golove'); await p.evaluate(() => { document.getElementById('dvov').scrollTop = 99999; }); await T.st(2); await T.shot3('06-razbor-s-kritikom'); dev('head', h);
    ck(tag + vt + '«Что было в голове»: экран закрывает итог целиком, по ширине всё помещается, кнопка «назад» есть', !!h && h.k === 'head' && h.cover && h.fits && h.back && h.says.every(s => s.r <= h.w), h && { cover: h.cover, fits: h.fits });
    ck(tag + vt + '«Что было в голове»: числа те же, что в матче (выдохи, броски и голы, критик лез и отправлен)', !!h && h.stats.join('|') === [st.dvw.ex, st.shots + '/' + st.you, st.crit.n, st.crit.off].join('|'), h && { stats: h.stats, st });
    ck(tag + vt + '«Что было в голове»: линия головы нарисована, на ней выдохи и голы, вывод одной строкой', !!h && h.cols >= 6 && h.cyan >= 20 && h.green >= 20 && LINES.indexOf(h.line) >= 0, h && { cols: h.cols, cyan: h.cyan, green: h.green, line: h.line });
    const ws = Object.keys(st.crit.w).map(Number).sort((a, b) => st.crit.w[b] - st.crit.w[a] || a - b).slice(0, 3), ans = await p.evaluate(() => window.__dive.w3ans['ДЕД']), cs = h ? h.says.filter(s => s.c) : [], ds = h ? h.says.filter(s => !s.c) : [];
    ck(tag + vt + 'разбор с критиком: в блокноте те мысли, что звучали в этом матче (не больше трёх), на каждую свой ответ Деда', ws.length >= 1 && cs.length === ws.length && ds.length === ws.length && ws.every((i, n) => cs[n].t.indexOf(CRIT[i]) === 0 && ds[n].t === ans[i] && ds[n].who === 'ДЕД') && h.pics.every(n => n > 60), { ws, cs, ds, pics: h && h.pics });
    await p.click('[data-act="dvclose"]'); await T.st(3); const S1 = await T.save();
    ck(tag + vt + '«Что было в голове»: закрылся, экран итога на месте; сохранение и счётчик случайных чисел игры не изменились', !(await p.$('#dvov')) && !!(await p.$('.final')) && S1[0] === S0[0] && S1[1] === S0[1], [S1[1], S0[1]]);
    // повтор лучшего гола
    await p.click('[data-act="dvrep"]'); const seq = []; let mid = null; for (let i = 0; i < 80; i++) { await T.st(10); const r = await p.evaluate(() => { const w = window.__dive.w3(), pk = window.__dive.peek(); return Object.assign({ ph: window.__dive.stat().phase, s: window.__dive.stat().s }, w.repS); }); seq.push(r); if (i === 8) { mid = await T.pic({}).catch(() => null); await T.shot3('07-povtor-pricel'); } if (r.i >= r.n0 + 12 && !seq.shotG) { seq.shotG = 1; await T.shot3('08-povtor-gol'); } if (r.done) break; }
    const last = seq[seq.length - 1], S2 = await T.save(), btn = await p.evaluate(() => [].map.call(document.querySelectorAll('#dvrepbtn [data-act]'), e => e.getAttribute('data-act')));
    dev('rep', { n: seq.length, last, btn, mid });
    ck(tag + vt + 'повтор гола: записанные кадры идут по порядку до конца (3–5 секунд), сначала прицел из головы героя, потом полёт шайбы', seq.length >= 18 && seq.length <= 34 && last.done && last.i === last.n - 1 && last.n >= 200 && last.n0 >= 150 && seq.every((r, i) => !i || r.i >= seq[i - 1].i) && seq[3].s >= 0.99 && !last.err, { n: seq.length, last });
    if (mid) ck(tag + vt + 'повтор гола: арена нарисована (чёрных дыр нет)', mid.black < 0.03 && mid.colors >= 12, mid);
    ck(tag + vt + 'повтор гола: игру он не прогоняет: сохранение и счётчик случайных чисел игры не изменились', S2[0] === S0[0] && S2[1] === S0[1], [S2[1], S0[1]]);
    ck(tag + vt + 'повтор гола: после конца кнопки «ещё раз», «карточка», «назад»' + (st ? '' : ''), btn.indexOf('dvrepagain') >= 0 && btn.indexOf('dvcard') >= 0 && btn.indexOf('dvclose') >= 0, btn);
    await p.evaluate(() => { window.__txt = []; }); await p.click('[data-act="dvcard"]'); await T.st(5); const card = await p.evaluate(() => { const b = document.getElementById('dvcardbox'), i = b && (b.querySelector('img') || b.querySelector('canvas')); return i ? { w: i.naturalWidth || i.width, h: i.naturalHeight || i.height, save: !!b.querySelector('[data-act="saveimg"], button, a'), txt: window.__txt.slice(-14) } : null; }); await p.evaluate(() => { document.getElementById('dvov').scrollTop = 99999; }); await T.st(2); await T.shot3('09-kartochka-gola'); dev('card', card);
    ck(tag + vt + 'карточка гола: картинка 480x600 в стиле карточки игры: кадр гола, период и счёт, время до сирены и голова', !!card && card.w === 480 && card.h === 600 && card.txt.some(t => /ПЕРИОД · СЧЁТ/.test(t)) && card.txt.some(t => /ДО СИРЕНЫ 0:\d\d · (ГОЛ ПОСЛЕ ВЫДОХА|ГОЛОВА)/.test(t)) && card.txt.indexOf('ГОЛ МАТЧА') >= 0, card);
    await p.click('[data-act="dvrepagain"]'); await T.st(30); const ag = await p.evaluate(() => window.__dive.w3().repS); await p.click('[data-act="dvclose"]'); await T.st(5); const S3 = await T.save(), gone = await p.evaluate(() => ({ ov: !!document.getElementById('dvov'), ph: window.__dive.stat().phase, gl: [].filter.call(document.querySelectorAll('.dive-gl, .dive-hud'), e => e.isConnected && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0).length }));
    ck(tag + vt + 'повтор гола: «ещё раз» идёт заново; «назад» закрывает его посреди показа, слоя нырка на экране итога нет, сохранение то же', ag && ag.i > 5 && !ag.done && !gone.ov && !gone.ph && gone.gl === 0 && S3[0] === S0[0], { ag, gone });
    await p.click('[data-act="after"]'); await T.st(20); ck(tag + vt + 'после новых экранов «ДАЛЬШЕ» ведёт дальше, как раньше; ошибок нет, наружу запросов нет', !(await p.$('.final')) && !T.errs.length && !T.cons.length && !T.ext.length && !(await T.w3()).err, T.errs.concat(T.cons, T.ext).slice(0, 3)); await T.close();
    if (key === 'phone') {
      // без голов и без критика: кнопки повтора нет, блокнот пуст
      const T2 = await open3(key, {}); await T2.match(3); const s2 = await T2.fin(1), r2 = await T2.p.evaluate(() => ({ head: !!document.querySelector('#dvres [data-act="dvhead"]'), rep: !!document.querySelector('#dvres [data-act="dvrep"]') })); await T2.p.click('[data-act="dvhead"]'); await T2.st(5); const h2 = await headInfo(T2.p); await T2.shot3('06-bloknot-pust');
      ck(tag + 'матч без голов и без критика: кнопки повтора нет, блокнот пуст, Дед отвечает одной строкой, вывод про холодную голову', s2.you === 0 && r2.head && !r2.rep && !!h2 && h2.says.length === 2 && h2.says[0].t === 'Пусто.' && h2.says[1].t === 'Сегодня ему нечего было писать. Голова работала.' && h2.line === LINES[0] && !T2.errs.length, { s2, r2, h2: h2 && h2.says }); await T2.close();
      // нырок выключен: новой панели нет
      const T4 = await open3(key, { dive: false }); await T4.match(3); await T4.fin(0); ck(tag + 'нырок выключен: на экране итога новой панели нет', !!(await T4.p.$('.final')) && !(await T4.p.$('#dvres')) && !T4.errs.length, T4.errs.slice(0, 2)); await T4.close();
      // английская версия
      const T5 = await open3(key, { lang: 'en' }), p5 = T5.p; await play(T5); await p5.click('[data-act="dvhead"]'); await T5.st(5); const h5 = await headInfo(p5); await T5.shot3('05-what-was-in-your-head-en'); await p5.click('[data-act="dvclose"]'); await T5.st(3); await p5.click('[data-act="dvrep"]'); for (let i = 0; i < 80; i++) { await T5.st(10); if (await p5.evaluate(() => window.__dive.w3().repS.done)) break; } await p5.click('[data-act="dvcard"]'); await T5.st(5); const en = await p5.evaluate(() => document.getElementById('dvov').innerText + ' ' + document.getElementById('dvres').innerText);
      ck(tag + 'английская версия: экраны после матча, разбор и карточка по-английски, русских строк не осталось', !!h5 && h5.says.length >= 2 && h5.says.every(s => !/[А-Яа-яЁё]/.test(s.t + s.who)) && !/[А-Яа-яЁё]/.test(en) && !T5.leaks.length && !T5.errs.length, { leaks: T5.leaks.slice(0, 4), ru: (en.match(/[А-Яа-яЁё][^\n]{0,30}/) || [''])[0] }); await T5.close();
      // путь 2 (Шеф говорит на «вы»)
      const T6 = await open3(key, {}), p6 = T6.p; await T6.match(28); await T6.nat(0.8, 150); await T6.nat(0.8, 150); const s6 = await T6.fin(0), has6 = !!(await p6.$('[data-act="dvhead"]')); let h6 = null; if (has6) { await p6.click('[data-act="dvhead"]'); await T6.st(5); h6 = await headInfo(p6); await p6.evaluate(() => { document.getElementById('dvov').scrollTop = 99999; }); await T6.shot3('06-razbor-put2'); } const a6 = await p6.evaluate(() => window.__dive.w3ans), who6 = h6 && h6.says[1] ? h6.says[1].who : '';
      ck(tag + 'путь 2 (матч 28): на разборе отвечает тренер этого пути своими словами (' + who6 + ')', !!h6 && h6.says.length >= 2 && (who6 === 'ШЕФ' || who6 === 'БАТЯ') && (h6.says[0].t === 'Пусто.' || (a6[who6] || a6['ДЕД']).indexOf(h6.says[1].t) >= 0) && !T6.errs.length, { who6, says: h6 && h6.says, crit: s6.crit }); await T6.close(); } }

  // ===== 5. ролик повтора: запись средствами браузера в настоящем времени, файл только по нажатию
  if (PART.indexOf('vid') >= 0) { const T = await open3('phone', {}), p = T.p, st = await play(T); let dl = null; p.on('download', d => { dl = d; });
    const has = await p.evaluate(() => window.__dive.w3().vid); await p.evaluate(() => window.__realClock()); await p.click('[data-act="dvrep"]'); for (let i = 0; i < 60; i++) { await T.wait(250); if (await p.evaluate(() => window.__dive.w3().repS.done)) break; }
    const b0 = await p.evaluate(() => [].map.call(document.querySelectorAll('#dvrepbtn [data-act]'), e => e.getAttribute('data-act'))); ck(tag + 'ролик: браузер умеет записывать с холста, кнопка «записать ролик» появилась после повтора', !!has && b0.indexOf('dvvid') >= 0 && b0.indexOf('dvvidsave') < 0, { has, b0 });
    const t0 = Date.now(); await p.click('[data-act="dvvid"]'); await T.wait(700); const mid = await p.evaluate(() => ({ r: window.__dive.w3().repS, btn: document.querySelectorAll('#dvrepbtn [data-act]').length, msg: !!document.getElementById('dvrecmsg') })); let r = null; for (let i = 0; i < 80; i++) { await T.wait(250); r = await p.evaluate(() => window.__dive.w3().repS); if (r.done && !r.rec && r.blob > 0) break; } const ms = Date.now() - t0;
    ck(tag + 'ролик: во время записи идёт повтор и стоит одна строка «идёт запись»', mid.r.rec && !mid.r.done && mid.msg && mid.btn === 0, mid);
    ck(tag + 'ролик: запись кончилась вместе с повтором (3–9 секунд), ролик собран: ' + (r ? Math.round(r.blob / 1024) + ' КБ, ' + r.btype : ''), !!r && r.done && !r.rec && r.blob > 60000 && /webm|mp4/.test(r.btype) && ms > 3000 && ms < 12000, { r, ms });
    const before = dl; await p.click('[data-act="dvvidsave"]'); for (let i = 0; i < 40 && !dl; i++) await T.wait(250); let size = 0, name = '', dur = 0, fr = 0;
    if (dl) { name = dl.suggestedFilename(); const f = OUT + '/volna3-' + name; await dl.saveAs(f); size = fs.statSync(f).size; try { const o = require('child_process').execFileSync('ffprobe', ['-v', 'error', '-count_frames', '-show_entries', 'stream=nb_read_frames:format=duration', '-of', 'default=nw=1', f]).toString(); dur = +(/duration=([\d.]+)/.exec(o) || [0, 0])[1]; fr = +(/nb_read_frames=(\d+)/.exec(o) || [0, 0])[1]; } catch (e) { dur = -1; } }
    ck(tag + 'ролик: до нажатия «сохранить» файла нет; по нажатию браузер отдаёт файл ' + name + ' того же размера', !before && !!dl && /^gol-ot-pervogo-lica\.(webm|mp4)$/.test(name) && size === r.blob, { name, size, blob: r && r.blob });
    if (dur >= 0) ck(tag + 'ролик: файл читается, длина ' + dur.toFixed(1) + ' с, кадров ' + fr, dur >= 3 && dur <= 8 && fr >= 60, { dur, fr }); else note('ролик: ffprobe на сервере нет, длину файла не проверяли');
    ck(tag + 'ролик: ошибок нет, наружу запросов нет (файл остаётся на устройстве)', !T.errs.filter(e => !/reading 'k'/.test(e)).length && !T.ext.length && !(await T.w3()).err, T.errs.concat(T.ext).slice(0, 3)); note('ролик: ' + (r ? Math.round(r.blob / 1024) : 0) + ' КБ, ' + (r ? r.btype : '') + ', ' + dur.toFixed(1) + ' с, ' + fr + ' кадров, запись шла ' + ms + ' мс'); await T.close();
    // браузер без записи с холста: кнопки ролика нет, остальное работает
    const T2 = await open3('phone', {}, new Function('(' + SPY.toString() + ')(); try { Object.defineProperty(window, "MediaRecorder", { value: undefined, configurable: true }); } catch (e) {}')), p2 = T2.p; await play(T2); await p2.click('[data-act="dvrep"]'); for (let i = 0; i < 80; i++) { await T2.st(10); if (await p2.evaluate(() => window.__dive.w3().repS.done)) break; }
    const b2 = await p2.evaluate(() => [window.__dive.w3().vid, [].map.call(document.querySelectorAll('#dvrepbtn [data-act]'), e => e.getAttribute('data-act'))]); ck(tag + 'ролик: браузер без записи с холста: кнопки ролика нет, повтор и карточка работают', !b2[0] && b2[1].indexOf('dvvid') < 0 && b2[1].indexOf('dvcard') >= 0 && !T2.errs.length, b2); await T2.close(); }

  // ===== 6. пути 2 и 3, вратари «стена» и «часы», Принц в матче с «Докерами»
  if (PART.indexOf('path') >= 0) { const seen = [];
    /* матчи по списку игры: «стена» в путях 1, 2 и 3; «часы» с маятником только в матче 14 (там игра включает ему остановки у штанг); 37: вратарь назван «Часы», но игра маятник не включает; 35: «Пустой лёд», тренера рядом нет */
    for (const [mid, role, gk] of [[28, 'D', 'wall'], [36, 'F', 'wall'], [44, 'F', 'wall'], [47, 'D', 'wall'], [15, 'F', 'wall'], [14, 'F', 'clock'], [14, 'D', 'clock'], [37, 'F', ''], [35, 'F', '']]) { const T = await open3('phone', { role }), p = T.p; let ok = true; try { await T.match(mid); } catch (e) { ok = false; }
      if (!ok || !(await p.$('#rink'))) { ck(tag + 'матч ' + mid + ': открылся', false, 'нет холста матча'); await T.close(); continue; }
      const info = await p.evaluate(() => window.__dive.w3m());
      await T.place(null, { heat: 0 }, 10); const types = {}; let mx = 0; for (let i = 0; i < 10; i++) { const q = await p.evaluate(() => { const o = []; window.__step(5, () => { const g = window.__mvp.g(); g.clock = 99; g.heat = 0; g.defs = []; g.ch = null; g.press = 0; g.rate = 0; const w = window.__dive.w2b(); if (w.gk) o.push(w.gk); }); return o; }); q.forEach(v => { types[v[0] || ''] = 1; mx = Math.max(mx, Math.abs(v[1]) + Math.abs(v[2])); }); await T.wait(15); }
      const b = await T.bl(), q = await T.pic({}), w = await T.w3(); await T.shot3('10-put' + (mid <= 20 ? 1 : mid <= 40 ? 2 : 3) + '-match' + mid + '-' + gk); seen.push(mid + ': «' + info.team + '», арена ' + (b.model || 'прежняя сцена') + ', тренер ' + (info.coach || 'нет') + ', вратарь «' + info.rival + '»' + (Object.keys(types).join('') ? ' (' + Object.keys(types).join('/') + ')' : '') + (role === 'D' ? ', герой защитник, площадка ' + info.wh : ''));
      ck(tag + 'матч ' + mid + ' (путь ' + (mid <= 20 ? 1 : mid <= 40 ? 2 : 3) + (role === 'D' ? ', герой защитник' : '') + '): нырок работает, арена нарисована, чёрных дыр нет, ошибок нет', b.s >= 0.99 && !b.derr && !b.err && q.black < 0.03 && q.colors >= 12 && !T.errs.length && !T.cons.length, { b: { s: b.s, model: b.model, err: b.err, derr: b.derr }, q, errs: T.errs.concat(T.cons).slice(0, 2) });
      if (gk) ck(tag + 'матч ' + mid + ': вратарь «' + (gk === 'wall' ? 'стена' : 'часы') + '» в нырке со своей манерой', !!types[gk] && mx > 0.2 && (role !== 'D' || info.wh === 1000), { types, mx, info }); else ck(tag + 'матч ' + mid + ' («' + info.team + '», вратарь «' + info.rival + '»): в нырке обычный вратарь, как в самой игре', !Object.keys(types).filter(Boolean).length && mx === 0, { types, mx, info });
      await T.shoot(); await T.st(160); ck(tag + 'матч ' + mid + ': бросок из нырка, возврат камеры, ошибок нет', !(await T.w3()).err && !T.errs.length, T.errs.slice(0, 2)); await T.close(); }
    note('пути 2 и 3: ' + seen.join('; '));
    // Принц в матче с «Докерами» (в списке игры это матч 11)
    const T = await open3('phone', {}), p = T.p; await T.match(11); const team = await p.evaluate(() => window.__dive.w2b().team); let winks = 0, sv = 0, shotW = false;
    for (let k = 0; k < 5 && !winks; k++) { T.dx = -28; await T.place(null, { heat: 0, breath: 1, px: 160, py: 300, gx: 112 }, 12); await T.shoot(); for (let i = 0; i < 26; i++) { const t = await p.evaluate(() => { let m = -1; window.__step(3, () => { const g = window.__mvp.g(); if (g) { g.clock = 99; g.press = 0; g.rate = 0; g.heat = 0; g.gx = 112; } const w = window.__dive.w2b(); if (w.wink > m) m = w.wink; }); return m; }); if (t > 0.45 && !shotW) { shotW = true; await T.shot3('11-princ-dokery'); } } const w = await p.evaluate(() => ({ winks: window.__dive.w2b().winks, sv: (window.__mvp.g().kc && window.__mvp.g().kc.save) || 0 })); winks = w.winks; sv = w.sv; await T.again({ heat: 0 }); }
    ck(tag + 'Принц в матче с «Докерами» (матч 11): после сейва подмигивает из нырка, ошибок нет', team === 'Докеры' && sv >= 1 && winks >= 1 && shotW && !T.errs.length && !(await T.w3()).err, { team, sv, winks, errs: T.errs.slice(0, 2) }); await T.close(); }

  // ===== 7. настройки
  if (PART.indexOf('set') >= 0) for (const lang of ['ru', 'en']) { const T = await open3('phone', { lang, dvBench: undefined, dvMem: undefined }), p = T.p; await T.st(30); await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('ce-season-mvp-3')); delete s.dvBench; delete s.dvMem; localStorage.setItem('ce-season-mvp-3', JSON.stringify(s)); }); await p.reload(); await p.waitForFunction(() => !!window.__mvp, null, { timeout: 30000 }); await T.st(30);
    await p.click('[data-act="settings"]'); await T.st(10); const get = () => p.evaluate(() => ['dvBench', 'dvMem'].map(k => { const b = document.querySelector('[data-act="tgl"][data-k="' + k + '"]'); return b ? b.textContent : ''; }).concat([JSON.stringify([window.__mvp.s().dvBench, window.__mvp.s().dvMem])]));
    const a = await get(); if (a[0]) { await p.click('[data-act="tgl"][data-k="dvBench"]'); await T.st(5); } const b = await get(); if (b[1]) { await p.click('[data-act="tgl"][data-k="dvMem"]'); await T.st(5); } const c = await get(), on = lang === 'ru' ? /ВКЛЮЧЕН[АЫ]\./ : /: ON\./, off = lang === 'ru' ? /ВЫКЛЮЧЕН[АЫ]\./ : /: OFF\./;
    if (lang === 'ru') { const el = await p.$('[data-act="tgl"][data-k="dvBench"]'); if (el) { await el.scrollIntoViewIfNeeded(); await T.st(2); await T.shot3('12-nastrojki'); } }
    ck(tag + 'настройки (' + lang + '): две новые строки, по умолчанию включены, нажатие выключает и запоминается', on.test(a[0]) && on.test(a[1]) && off.test(b[0]) && on.test(b[1]) && off.test(c[0]) && off.test(c[1]) && c[2] === '[false,false]' && !T.leaks.length && !T.errs.length, { a, c, leaks: T.leaks.slice(0, 3) }); await T.close(); }
}

// ---------- волна 4А «Двор»: хвосты волны 3, ночной каток и 3 на 3 во дворе от первого лица ----------
const R3ST = { yard: { r3: { tips: { move: 1, shoot: 1, pass: 1, steal: 1, swap: 1, call: 1, cut: 1, dash: 1, spin: 1 } } } };
const SORTD = v => Array.isArray(v) ? v.map(SORTD) : v && typeof v === 'object' ? Object.keys(v).sort().reduce((o, k) => { o[k] = SORTD(v[k]); return o; }, {}) : v;
// 3 на 3 на виртуальных часах: один и тот же записанный ввод (пульт слева, главная кнопка справа, кнопка «ПАС / СМЕНА»), раз в цикл шайба отдаётся тому, кого ведёшь (одинаково в обоих прогонах)
async function r3Law(br, dive, frames, pre) {
  const T = await open(br, { view: { w: 390, h: 844, dpr: 1, touch: true }, init: VCLOCK, state: Object.assign({ dive: dive }, R3ST) }), p = T.p; if (pre) await p.evaluate(pre);
  await p.evaluate(() => { window.__step(30); window.__yard.go(); window.__step(20); window.__yard.play('r3'); window.__step(20); window.__yard.run().go(false); window.__step(5); });
  const res = await p.evaluate(frames => { const run = () => window.__yard.run(), snap = [], st = { shots: 0, goals: 0, mine: 0, ends: 0, deep: 0 }; let was = false, sc0 = [0, 0];
    const ev = (sel, type, id, x, y) => { const e = document.querySelector(sel); if (!e) return; const r = e.getBoundingClientRect(); e.dispatchEvent(new PointerEvent(type, { pointerId: id, clientX: r.left + r.width / 2 + x, clientY: r.top + r.height / 2 + y, bubbles: true, cancelable: true, pointerType: 'touch' })); };
    const each = k => { const R = run(); if (!R) return; const q = R.state(), c = k % 240, n = Math.floor(k / 240);
      if (!q || R.view() !== 'rink') { if (k % 30 === 0) { const b = document.querySelector('[data-r3="next"], [data-r3="go"]'); if (b) { if (b.getAttribute('data-r3') === 'next') st.ends++; b.click(); } } return; }
      if (c === 2) ev('.r3-pad', 'pointerdown', 11, 0, 0); if (c > 2 && c < 200 && c % 4 === 0) ev('.r3-pad', 'pointermove', 11, 30 * Math.sin(n * 1.3 + c / 40), -26 * Math.cos(n * 0.7 + c / 55) - 8); if (c === 200) ev('.r3-pad', 'pointerup', 11, 0, 0);
      if (c === 24 && q.ph === 'play' && n % 2 === 0) { const m = q.s[q.ctl]; if (n % 4 === 0) { m.x = 150 + (n * 7) % 20; m.y = 176; m.vx = m.vy = 0; } q.puck.own = -1; window.__r3na3.take(q, m.i, 'x'); }   /* каждый второй раз шайба выдаётся прямо перед воротами: в записанном вводе должны быть и голы из нырка */
      if (q.sc[0] + q.sc[1] > sc0[0] + sc0[1]) { st.goals += q.sc[0] + q.sc[1] - sc0[0] - sc0[1]; st.mine += Math.max(0, q.sc[0] - sc0[0]); } sc0 = [q.sc[0], q.sc[1]];
      const off = ((n * 53) % 50) - 25; [[30, 20 + (n * 37) % 80, 1], [140, 8 + (n * 17) % 40, -1]].forEach(h => { if (c === h[0]) ev('.r3-zone', 'pointerdown', 12, 0, 0); if (c > h[0] && c < h[0] + h[1] && c % 3 === 0) ev('.r3-zone', 'pointermove', 12, off * h[2] * Math.min(1, (c - h[0]) / 20), 0); if (c === h[0] + h[1]) ev('.r3-zone', 'pointerup', 12, off * h[2], 0); });
      if (c === 215) { const a = document.querySelector('.r3-act'); if (a) a.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 13, bubbles: true, cancelable: true, pointerType: 'touch' })); }
      const d = !!(window.__dive && window.__dive.w4 && window.__dive.w4().r3.deep); if (d && !was) st.deep++; was = d; st.shots = Math.max(st.shots, q.st.shots); 
      if (k % 20 === 0) snap.push([k, q.ph, q.sc.join(':'), +q.T.toFixed(3), +q.heat.toFixed(4), +(q.breath || 0).toFixed(3), q.ctl, q.puck.own, +q.puck.x.toFixed(2), +q.puck.y.toFixed(2), q.s.map(s => +s.x.toFixed(2) + ',' + +s.y.toFixed(2)).join(' '), JSON.stringify(q.st), window.__rndN]); };
    window.__step(frames, each);
    let save = ''; try { const s = JSON.parse(localStorage.getItem('ce-season-mvp-3')); Object.keys(s).forEach(k => { if (/^dv/.test(k) || k === 'dive') delete s[k]; }); save = JSON.stringify(s); } catch (e) { save = 'нет: ' + e; }
    const w4 = window.__dive && window.__dive.w4 ? window.__dive.w4().r3 : null, L = window.__mvp.log();
    return { snap, st, save, rnd: window.__rndN, w4, w5: window.__dive && window.__dive.w5 ? window.__dive.w5() : null, derr: window.__dive ? window.__dive.err() : '', gl: !!document.querySelector('.r3-rink .dive-gl'), log: L.map(r => r.e + ':' + JSON.stringify(Object.keys(r).filter(k => k !== 'ts' && !/^\d\d:\d\d:\d\d$/.test(String(r[k]))).sort().map(k => r[k]))) };
  }, frames);
  res.errs = T.errs.concat(T.cons); await T.close(); return res;
}
// замер в нырке на живой странице: кадров в секунду, среднее и худшее время слоя, треугольники; wrap: ещё и время моста 3 на 3 целиком (лист карточек + слой)
const w4Speed = (p, ms, wrap) => p.evaluate(([ms, wrap]) => new Promise(res => { window.__dive.reset(); const f0 = window.__r3dive; let bn = 0, bs = 0, bw = 0; if (wrap && f0) window.__r3dive = function () { const a = performance.now(), r = f0.apply(this, arguments), d = performance.now() - a; bn++; bs += d; if (d > bw) bw = d; return r; };
  let n = 0, t0 = performance.now(); const f = () => { n++; const now = performance.now(); if (now - t0 < ms) requestAnimationFrame(f); else { if (wrap && f0) window.__r3dive = f0; const s = window.__dive.stat(); res({ fps: 1000 * n / (now - t0), ms: s.ms, worst: s.worst, tris: s.tris, warm: s.warmMs, frames: s.frames, br: bn ? bs / bn : 0, brW: bw }); } }; requestAnimationFrame(f); }), [ms, !!wrap]);
async function wave4a(br) {
  const tag = 'волна 4А: ', KEYS = (process.env.W4VIEWS || 'phone,small,desk').split(','), PART = (process.env.W4 || 'tail,mem,night,r3,law').split(','), DEV = process.env.W4DEV === '1';
  const dev = (n, o) => { if (DEV) console.log('     [' + n + '] ' + JSON.stringify(o)); };
  const heap = async T => { await T.cdp.send('HeapProfiler.enable').catch(() => {}); for (let i = 0; i < 3; i++) await T.cdp.send('HeapProfiler.collectGarbage'); return T.p.evaluate(() => performance.memory ? performance.memory.usedJSHeapSize : 0); };
  const cmp = (x, y) => { for (let i = 0; i < Math.max(x.snap.length, y.snap.length); i++) if (JSON.stringify(x.snap[i]) !== JSON.stringify(y.snap[i])) return 'состояние расходится с кадра ' + (x.snap[i] || y.snap[i])[0] + ': ' + JSON.stringify(x.snap[i]).slice(0, 300) + ' / ' + JSON.stringify(y.snap[i]).slice(0, 300);
    for (let i = 0; i < Math.max(x.log.length, y.log.length); i++) if (x.log[i] !== y.log[i]) return 'журнал расходится, строка ' + i + ': ' + x.log[i] + ' / ' + y.log[i]; if (x.save !== y.save) { let sa = {}, sb = {}; try { sa = JSON.parse(x.save); sb = JSON.parse(y.save); } catch (e) {} const k = Object.keys(Object.assign({}, sa, sb)).filter(k => JSON.stringify(SORTD(sa[k])) !== JSON.stringify(SORTD(sb[k]))); if (k.length) return 'сохранение расходится: ' + k.slice(0, 5).join(', ') + ' :: ' + JSON.stringify(sa[k[0]]).slice(0, 160) + ' / ' + JSON.stringify(sb[k[0]]).slice(0, 160); }
    return x.rnd !== y.rnd ? 'разное число случайных чисел: ' + x.rnd + ' / ' + y.rnd : ''; };

  // ===== 0. хвосты волны 3
  if (PART.indexOf('tail') >= 0) {
    // палец, оставшийся на экране в момент сирены: первые полсекунды экрана итога кнопки «ЧТО БЫЛО В ГОЛОВЕ» и «ПОВТОР ГОЛА» не слушают нажатий (часы виртуальные: 30 кадров это ровно полсекунды)
    { const T = await w3Open(br, 'phone', {}), p = T.p; await T.match(3); await T.nat(0.8, 150); await T.nat(0.2, 80); await T.fin(0);
      const r = await p.evaluate(() => { const tap = a => { const e = document.querySelector('[data-act="' + a + '"]'); if (e) e.click(); return !!e; }, o = { btn: !!document.querySelector('#dvres [data-act="dvhead"]') }; window.__dive.w3state.resAt = performance.now();
        o.t0 = tap('dvhead'); o.ov0 = !!document.getElementById('dvov'); window.__step(20); tap('dvhead'); o.ov1 = !!document.getElementById('dvov'); tap('dvrep'); o.ov1r = !!document.getElementById('dvov'); o.next = !!document.querySelector('[data-act="after"]'); window.__step(12); tap('dvhead'); window.__step(3); o.ov2 = !!document.getElementById('dvov'); tap('dvclose'); window.__step(3); o.ov3 = !!document.getElementById('dvov'); return o; });
      ck(tag + 'хвост: экран итога первые полсекунды не открывает «Что было в голове» и повтор от случайного нажатия; «ДАЛЬШЕ» остаётся на месте', r.btn && r.t0 && !r.ov0 && !r.ov1 && !r.ov1r && r.next, r);
      ck(tag + 'хвост: через полсекунды кнопка «Что было в голове» работает как раньше, экран закрывается', r.ov2 && !r.ov3 && !T.errs.length, [r, T.errs.slice(0, 2)]); await T.close(); }
    // «промах» на 360x640: отбитый бросок с добиванием и без. Случайное число игры на время полёта шайбы задано, поэтому оба случая идут наверняка
    { const T = await open(br, { view: VIEWS.small }); await T.start(12);
      for (const mode of ['добивание', 'сейв']) { await T.ready(); await T.freeze(); await T.G(() => { const g = window.__mvp.g(); g.gx = 138; g.reb = null; }); await T.aim(0); await T.deep(); const m0 = await T.G(() => window.__mvp.log().filter(q => q.e === 'miss' || q.e === 'rebound').length); await T.wait(300);
        await T.G(v => { window.__r0 = Math.random; Math.random = function () { return v; }; }, mode === 'сейв' ? 0.97 : 0.02); await T.up(2);
        const got = await T.until(a => window.__mvp.log().filter(q => q.e === 'miss' || q.e === 'rebound').length > a, 2500, m0), evs = await T.G(a => { Math.random = window.__r0; return window.__mvp.log().filter(q => q.e === 'miss' || q.e === 'rebound' || q.e === 'goal').slice(a).map(q => q.e); }, m0), back = await T.upView(8000);
        ck(tag + 'хвост: «промах» на 360x640, отбитый бросок (' + mode + '): событие в журнале есть за 2,5 с, камера возвращается', got && back && (mode === 'сейв' ? evs[0] === 'miss' : true), { got, back, evs }); if (mode === 'добивание') dev('reb', evs);
        await T.allUp(); await T.wait(3500); }
      ck(tag + 'хвост: «промах»: ошибок страницы нет', !T.errs.length, T.errs.slice(0, 3)); await T.close(); }
  }
  // ===== 0c. память: 100 нырков подряд и 10 открытий повтора гола. Память читается после принудительной уборки мусора
  if (PART.indexOf('mem') >= 0) { const T = await w3Open(br, 'phone', {}), p = T.p; await T.match(3);
    await p.evaluate(() => { const gl = window.__dive.peek().gl, c = window.__glc = { tex: 0, buf: 0 }; if (!gl) return; [['Texture', 'tex'], ['Buffer', 'buf']].forEach(q => { const cr = gl['create' + q[0]].bind(gl), de = gl['delete' + q[0]].bind(gl); gl['create' + q[0]] = function () { c[q[1]]++; return cr(); }; gl['delete' + q[0]] = function (o) { if (o) c[q[1]]--; return de(o); }; }); });
    const M = [], G = []; for (let i = 0; i < 100; i++) { await T.again({ heat: (i % 4) * 0.25 }); T.dx = (i % 5 - 2) * 12; await T.place(null, { heat: (i % 4) * 0.25 }, 6); if (i % 3 === 0) { await T.shoot(); await T.hold(70, {}); } else await T.off(); if (i === 9 || i === 39 || i === 69 || i === 99) { M.push(await heap(T)); G.push(await p.evaluate(() => Object.assign({ spr: window.__dive.stat().spr, ring: window.__dive.w3().ring, snap: window.__dive.w3().snap ? window.__dive.w3().snap.n : 0, logKb: Math.round(JSON.stringify(window.__mvp.log()).length / 1024), dvwKb: Math.round(JSON.stringify(window.__mvp.g().dvw || {}).length / 1024) }, window.__glc))); } }
    const mb = v => (v / 1048576).toFixed(1); note('100 нырков: память страницы после уборки мусора на 10-м, 40-м, 70-м и 100-м нырке: ' + M.map(mb).join(', ') + ' МБ; текстур и буферов видеокарты сверх начала: ' + G.map(g => g.tex + '/' + g.buf).join(', ') + '; кадров в кольце повтора ' + G.map(g => g.ring).join(', ') + '; журнал игры (текстом) ' + G.map(g => g.logKb).join(', ') + ' КБ, запись головы за матч ' + G.map(g => g.dvwKb).join(', ') + ' КБ');
    ck(tag + 'память: 100 нырков подряд, после уборки мусора память страницы не растёт (с 40-го по 100-й нырок прибавка меньше 1 МБ; до 40-го в неё входит один снимок гола для повтора)', M[3] - M[1] < 1048576 && M[3] - M[0] < 3 * 1048576, M.map(mb));
    ck(tag + 'память: 100 нырков, рисунков и буферов в видеокарте не прибавляется', G[3].tex <= G[1].tex + 1 && G[3].buf <= G[1].buf + 1 && G[2].tex <= G[1].tex + 1 && G[3].spr <= 170, G);
    ck(tag + 'память: запись кадров для повтора ограничена (кольцо не длиннее 230 кадров, снимок гола не длиннее 284)', G.every(g => g.ring <= 230 && g.snap <= 284), G.map(g => [g.ring, g.snap]));
    // повтор гола: 10 открытий и закрытий
    await T.nat(0.2, 80); await T.nat(0.2, 80); await T.fin(0); const hasRep = !!(await p.$('[data-act="dvrep"]')), R = [], RG = [];
    if (hasRep) { for (let i = 0; i < 10; i++) { await p.click('[data-act="dvrep"]'); await T.st(i % 2 ? 60 : 300); await p.click('[data-act="dvclose"]'); await T.st(5); if (i === 1 || i === 9) { R.push(await heap(T)); RG.push(await p.evaluate(() => window.__glc.tex)); } }
      const g2 = await p.evaluate(() => Object.assign({ ov: !!document.getElementById('dvov'), ring: window.__dive.w3().ring, snap: window.__dive.w3().snap ? window.__dive.w3().snap.n : 0 }, window.__glc));
      note('10 открытий повтора гола: память после 2-го и после 10-го ' + R.map(mb).join(' и ') + ' МБ; текстур в видеокарте после 2-го и после 10-го ' + RG.join(' и '));
      ck(tag + 'память: 10 открытий повтора гола, память не растёт (прибавка меньше 1,5 МБ), рисунков в видеокарте не прибавляется, экран закрыт', R[1] - R[0] < 1048576 && RG[1] <= RG[0] && !g2.ov && g2.snap <= 284, [R.map(mb), RG, g2]); }
    else ck(tag + 'память: повтор гола на экране итога есть', false, 'кнопки повтора нет');
    ck(tag + 'память: ошибок нет', !T.errs.length && !T.cons.length && !(await p.evaluate(() => window.__dive.err())), T.errs.concat(T.cons).slice(0, 3)); await T.close(); }

  // сверка (часть memctl, по умолчанию не идёт): те же 100 прицелов и бросков одинаковой длины с нырком и без. Показывает, сколько памяти прибавляет сам матч (журнал, свои записи игры), а сколько нырок
  if (PART.indexOf('memctl') >= 0) for (const dive of [false, true]) { const T = await w3Open(br, 'phone', { dive: dive }), p = T.p; await T.match(3); const M = [];
    for (let i = 0; i < 100; i++) { await T.again({ heat: (i % 4) * 0.25 }); const o = { heat: (i % 4) * 0.25 }; await T.hold(3, o); await T.ev('pointerdown', 240, 380, 40 + i); await T.ev('pointermove', 240, 405, 40 + i); await T.ev('pointermove', 240 + (i % 5 - 2) * 12, 412, 40 + i); await T.hold(50, o);
      if (i % 3 === 0) { await T.ev('pointerup', 240, 412, 40 + i); await T.hold(70, {}); } else { await p.evaluate(() => { const g = window.__mvp.g(); if (g) g.puck = { s: 'in', t: 0.5 }; }); await T.ev('pointerup', 240, 412, 40 + i); await T.hold(40, {}); } if (i === 9 || i === 39 || i === 69 || i === 99) M.push(await heap(T)); }
    note('сверка памяти, ' + (dive ? 'нырок включён' : 'нырок выключен') + ': на 10-м, 40-м, 70-м и 100-м прицеле ' + M.map(v => (v / 1048576).toFixed(1)).join(', ') + ' МБ; нырков было ' + (await p.evaluate(() => window.__dive.stat().dives))); await T.close(); }

  // ===== 1. ночной каток от первого лица: вход со двора, нырок, выход, повторный вход, конец, выключенный нырок, английский
  if (PART.indexOf('night') >= 0) for (const key of KEYS) { const vt = VIEWS[key].name + ', ', T = await open(br, { view: VIEWS[key] }), p = T.p, shot = n => p.screenshot({ path: OUT + '/volna4a-' + key + '-' + n + '.png' });
    await T.G(() => window.__yard.go()); await T.wait(900);
    const row = await T.G(() => { const b = document.getElementById('ydnight'), m = document.getElementById('ydmount'), bar = document.querySelector('.ydbar'); if (!b) return null; const r = b.getBoundingClientRect(), mr = m.getBoundingClientRect(), br = bar.getBoundingClientRect(); return { t: b.innerText.replace(/\s+/g, ' '), r: [r.left, r.top, r.right, r.bottom], mount: [mr.left, mr.top, mr.right, mr.bottom], bar: [br.top, br.bottom], vw: innerWidth, vh: innerHeight, sw: b.scrollWidth, cw: b.clientWidth, sh: b.scrollHeight, ch: b.clientHeight }; });
    await shot('01-dvor');
    ck(tag + vt + 'двор: под кнопками двора кнопка «НОЧНОЙ КАТОК» с пояснением (с волны 4Б в строке три кнопки, пояснение короткое), целиком на экране, текст не обрезан', !!row && /НОЧНОЙ КАТОК/.test(row.t) && /Без счёта/.test(row.t) && row.r[0] >= 0 && row.r[2] <= row.vw + 0.5 && row.r[3] <= row.vh + 0.5 && row.sw <= row.cw + 1 && row.sh <= row.ch + 1, row);
    ck(tag + vt + 'двор: картинка двора и его кнопки не наезжают на новую строку', !!row && row.mount[3] <= row.bar[0] + 0.5 && row.bar[1] <= row.r[1] + 0.5 && row.mount[1] >= -0.5, row);
    const s0 = await T.G(() => JSON.parse(localStorage.getItem('ce-season-mvp-3'))); await p.click('#ydnight'); await T.wait(500);
    for (let i = 0; i < 30 && !(await T.G(() => !!window.__mvp.g() && !!document.getElementById('rink'))); i++) { const b = await p.$('[data-act="go"]'); if (b) await b.click().catch(() => {}); await T.wait(150); }
    await T.ready(); await T.box(); const st0 = await T.G(() => ({ night: !!window.__mvp.g().night, solo: !!(window.__mvp.g().night && window.__mvp.g().night.solo), w4: window.__dive.w4(), yard: !!document.querySelector('.ydov'), log: window.__mvp.log().slice(-4).map(q => q.e + (q.k ? ':' + q.k : '')) }));
    ck(tag + vt + 'ночной каток открыт со двора: идёт каток без счёта (один на льду), экран двора закрыт, в журнале игра двора', st0.night && st0.solo && !st0.yard && st0.log.indexOf('yard_game:night') >= 0 && st0.log.indexOf('night') >= 0, st0);
    await T.wait(300); await shot('02-sverhu'); await T.freeze(); await T.aim(18); const dp = await T.deep(); await T.wait(500); const a1 = await T.aligned(), s1 = await T.G(() => Object.assign({ st: window.__dive.stat(), bl: window.__dive.bl(), crit: window.__dive.crit(), snd: window.__dive.snd(), err: window.__dive.err() })); await shot('03-pricel'); const warmN = s1.st.warmMs, spN = await w4Speed(p, 1500, false);
    note('скорость, ночной каток, ' + VIEWS[key].name + ': в нырке ' + spN.fps.toFixed(0) + ' к/с, слой ' + spN.ms.toFixed(2) + ' мс (худший ' + spN.worst.toFixed(1) + '), треугольников ' + spN.tris + ', подготовка сцены ' + warmN.toFixed(1) + ' мс');
    ck(tag + vt + 'ночной каток: в нырке слой в среднем короче 8 мс, скорость не ниже 50 к/с', spN.ms < 8 && spN.fps >= 50 && spN.frames > 30, spN);
    ck(tag + vt + 'ночной каток: прицел ныряет, вокруг двор из Blender (ночь), слой точно на холсте', dp && s1.st.phase === 'aim' && s1.bl.model === 'yard_night' && !s1.bl.err && s1.st.tris > 1500 && a1.ok && !s1.err, [s1.st, s1.bl, a1]);
    ck(tag + vt + 'ночной каток: зрителей и критика нет (трибуны молчат, мыслей и человечка с блокнотом нет)', s1.bl.fans === 0 && !s1.crit.on && !s1.crit.vis && !(s1.snd.hum > 0), [s1.crit, s1.snd, s1.bl.fans]);
    const hd0 = await T.G(() => window.__dive.head()); await T.G(() => { window.__mvp.g().heat = 0.95; }); await T.wait(450); const hd = await T.G(() => window.__dive.head()); await shot('04-golova-kipit'); await T.G(() => { window.__mvp.g().heat = 0; }); await T.wait(500);
    ck(tag + vt + 'ночной каток: эффекты головы работают (кипящая голова видна в нырке: края кадра краснеют, ворота сжимаются)', hd && hd.hot > hd0.hot + 0.3 && hd.sq > hd0.sq + 0.2, [hd0.hot, hd.hot, hd0.sq, hd.sq]);
    const n0 = await T.G(() => window.__mvp.log().length); await T.up(2); await T.wait(150); await shot('05-brosok'); const fl = await T.until(a => window.__mvp.log().slice(a).some(q => q.e === 'shot'), 2000, n0), bk = await T.upView(8000), ev1 = await T.G(a => window.__mvp.log().slice(a).map(q => [q.e, q.m, q.yard]), n0);
    ck(tag + vt + 'ночной каток: бросок из нырка записан как событие двора (не матча), камера возвращается', fl && bk && ev1.length > 0 && ev1.every(q => q[1] === 0 && q[2] === 1), ev1.slice(0, 6));
    // выход паузой: обратно во двор
    await T.ready(); await T.freeze(); await T.aim(-10); await T.deep(); await p.evaluate(() => document.getElementById('pausebtn').click()); await T.wait(300); await T.allUp(); await shot('06-pauza'); await p.click('[data-act="quityes"]'); await T.wait(900);
    const q1 = await T.G(() => ({ yard: !!document.querySelector('.ydov'), row: !!document.getElementById('ydnight'), rink: !!document.getElementById('rink'), g: !!window.__mvp.g(), gl: (document.querySelector('.dive-gl') || { style: {} }).style.visibility || '' })); await shot('07-snova-dvor');
    ck(tag + vt + 'ночной каток: выход паузой возвращает во двор, слоя нырка на экране нет', q1.yard && q1.row && !q1.rink && !q1.g && q1.gl !== 'visible', q1);
    // повторный вход и конец катка
    await p.click('#ydnight'); await T.wait(400); for (let i = 0; i < 30 && !(await T.G(() => !!window.__mvp.g() && !!document.getElementById('rink'))); i++) { const b = await p.$('[data-act="go"]'); if (b) await b.click().catch(() => {}); await T.wait(150); }
    await T.ready(); await T.box(); await T.freeze(); await T.aim(6); const dp2 = await T.deep(), a2 = await T.aligned(); ck(tag + vt + 'ночной каток: повторный вход, нырок снова работает, слой на месте', dp2 && a2.ok, a2); await T.up(2); await T.upView(8000);
    await T.ready(); await T.G(() => { const g = window.__mvp.g(); g.seg = 2; g.t = g.segLen - 0.05; }); let end = false; for (let i = 0; i < 60 && !end; i++) { end = !!(await p.$('[data-act="dvnyard"]')); if (end) break; const b = await p.$('[data-act="go"], [data-act="after"], [data-skip5]'); if (b) await b.click().catch(() => {}); await T.wait(250); }
    const e1 = await T.G(() => ({ txt: document.body.innerText.replace(/\s+/g, ' ').slice(0, 400), btn: [].map.call(document.querySelectorAll('.btn[data-act]'), b => b.getAttribute('data-act') + ':' + b.textContent), fin: !!document.querySelector('.final'), res: !!document.getElementById('dvres') })); await shot('08-tiho');
    ck(tag + vt + 'ночной каток: в конце прежний экран «ТИХО» без счёта и наград, новых экранов итога нет, кнопка ведёт во двор', end && /ТИХО/.test(e1.txt) && !e1.fin && !e1.res && e1.btn.length === 1 && e1.btn[0] === 'dvnyard:ВО ДВОР', e1);
    if (end) { await p.click('[data-act="dvnyard"]'); await T.wait(900); } const q2 = await T.G(() => ({ yard: !!document.querySelector('.ydov'), row: !!document.getElementById('ydnight'), rink: !!document.getElementById('rink') }));
    ck(tag + vt + 'ночной каток: «ВО ДВОР» возвращает на экран двора', q2.yard && q2.row && !q2.rink, q2);
    const s9 = await T.G(() => JSON.parse(localStorage.getItem('ce-season-mvp-3'))), newKeys = Object.keys(s9).filter(k => !(k in s0) && !/^night/.test(k)), same = ['done', 'stars', 'pts', 'stickers', 'awards', 'xp', 'coins'].filter(k => JSON.stringify(s0[k]) !== JSON.stringify(s9[k]));
    ck(tag + vt + 'ночной каток: в сохранении прибавились только счётчики ночного катка (как у прежнего движка), прогресс, звёзды и наклейки те же', (s9.nightN || 0) >= (s0.nightN || 0) + 1 && !same.length && newKeys.every(k => !/^dv|sticker|award|star/i.test(k)), { nightN: [s0.nightN, s9.nightN], newKeys, same });
    ck(tag + vt + 'ночной каток: ошибок страницы и консоли нет', !T.errs.length && !T.cons.length, T.errs.concat(T.cons).slice(0, 5)); await T.close(); }
  if (PART.indexOf('night') >= 0) {
    { const T = await open(br, { view: VIEWS.phone, state: { dive: false } }); await T.G(() => window.__yard.go()); await T.wait(700); const r = await T.G(() => ({ row: !!document.getElementById('ydnight'), cls: document.querySelector('.ydov').className, bar: !!document.querySelector('.ydbar') })); await T.p.screenshot({ path: OUT + '/volna4a-phone-09-dvor-bez-nyrka.png' });
      ck(tag + 'нырок выключен в настройках: строки «НОЧНОЙ КАТОК» во дворе нет, двор как раньше', !r.row && r.bar && !/ydov--dvn/.test(r.cls) && !T.errs.length, r); await T.close(); }
    { const T = await open(br, { view: VIEWS.phone, state: { short: true } }); await T.G(() => window.__yard.go()); await T.wait(700); const r = await T.G(() => ({ row: !!document.getElementById('ydnight'), bar: !!document.querySelector('.ydbar') }));
      ck(tag + 'настройка «площадка короткая» (нырка на ней нет): строки «НОЧНОЙ КАТОК» во дворе нет', !r.row && r.bar && !T.errs.length, r); await T.close(); }
    { const T = await open(br, { view: VIEWS.phone, state: { lang: 'en' }, locale: 'en-US' }); await T.G(() => window.__yard.go()); await T.wait(900); const t = await T.G(() => { const b = document.getElementById('ydnight'); return b ? b.innerText.replace(/\s+/g, ' ') : ''; }); await T.p.screenshot({ path: OUT + '/volna4a-phone-10-dvor-en.png' });
      ck(tag + 'английский: строка ночного катка переведена, русских букв нет', /NIGHT RINK/.test(t) && /No score/.test(t) && !/[А-Яа-яЁё]/.test(t), t);
      await T.p.click('#ydnight'); await T.wait(400); for (let i = 0; i < 30 && !(await T.G(() => !!window.__mvp.g() && !!document.getElementById('rink'))); i++) { const b = await T.p.$('[data-act="go"]'); if (b) await b.click().catch(() => {}); await T.wait(150); }
      await T.ready(); await T.G(() => { const g = window.__mvp.g(); g.seg = 2; g.t = g.segLen - 0.05; }); let end = false; for (let i = 0; i < 60 && !end; i++) { end = !!(await T.p.$('[data-act="dvnyard"]')); if (end) break; await T.wait(250); }
      const bt = end ? await T.G(() => document.querySelector('[data-act="dvnyard"]').textContent) : ''; ck(tag + 'английский: кнопка «ВО ДВОР» в конце ночного катка переведена', end && bt === 'TO THE BACKYARD' && !T.leaks.length, [bt, T.leaks.slice(0, 3)]); await T.close(); }
  }

  // ===== 2. 3 на 3 во дворе от первого лица
  if (PART.indexOf('r3') >= 0) for (const key of KEYS) { const vt = VIEWS[key].name + ', ', v = VIEWS[key], T = await open(br, { view: v, state: R3ST }), p = T.p, shot = n => p.screenshot({ path: OUT + '/volna4a-' + key + '-' + n + '.png' }), Q = (f, a) => p.evaluate(f, a);
    await T.G(() => window.__yard.go()); await T.wait(700); await T.G(() => window.__yard.play('r3')); await T.wait(500); await Q(() => window.__yard.run().go(false));
    await p.waitForFunction(() => { const q = window.__yard.run().state(); return q && q.ph === 'play'; }, null, { timeout: 15000 });
    await Q(() => { window.__yard.run().state().plan.forEach(e => { e.done = 1; }); });   /* случайные события двора (собака, сугроб, мама) в этом проходе выключены: собака уносила шайбу посреди шага, и шаг «пауза во время нырка» раз из четырёх не проходил. Собака проверяется ниже отдельно, по команде */
    const give = (i, x, y) => Q(([i, x, y]) => { const q = window.__yard.run().state(), R = window.__r3na3; q.s[i].x = x; q.s[i].y = y; q.puck.own = -1; R.take(q, i, 'x'); q.ctl = i; q.s.forEach((s, k) => { if (k < 3) s.man = k === i; }); const P = [[62, 196], [268, 172], [104, 126]]; clearInterval(window.__r3hold); window.__r3hold = setInterval(() => { const R2 = window.__yard.run(), q2 = R2 && R2.state && R2.state(); if (!q2 || !q2.s) return; q2.s.forEach((s, k) => { if (k >= 3) { s.x = P[k - 3][0]; s.y = P[k - 3][1]; s.vx = s.vy = 0; } }); }, 15); }, [i, x, y]);   /* соперники стоят в стороне от линии броска: шайбу не отберут и бросок не перехватят */
    const mb = await (await p.$('.r3-main')).boundingBox(), zx = mb.x + mb.width / 2, zy = mb.y + mb.height / 2, tp = (type, x, y) => T.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 7 }] });
    const down = async () => { if (v.touch) await tp('touchStart', zx, zy); else { await p.mouse.move(zx, zy); await p.mouse.down(); } }, move = async dx => { if (v.touch) await tp('touchMove', zx + dx, zy); else await p.mouse.move(zx + dx, zy); }, up = async () => { if (v.touch) await tp('touchEnd'); else await p.mouse.up(); };
    const info = () => Q(() => { const c = document.querySelector('.r3-rink canvas'), g = document.querySelector('.r3-rink .dive-gl'), h = document.querySelector('.r3-rink .dive-hud'), cr = c.getBoundingClientRect(), gr = g ? g.getBoundingClientRect() : null, q = window.__yard.run().state(); return { r3: window.__dive.w4().r3, st: window.__dive.stat(), bl: window.__dive.bl(), err: window.__dive.err(), c: [cr.left + c.clientLeft, cr.top + c.clientTop, c.clientWidth, c.clientHeight], g: gr ? [gr.left, gr.top, gr.width, gr.height] : null, vis: g ? g.style.visibility : '', op: g ? g.style.opacity : '', hud: h ? [h.width, h.height] : null, shots: q ? q.st.shots : -1, ph: q ? q.ph : '', own: q ? q.puck.own : -9, ctl: q ? q.ctl : -9, paused: window.__yard.run().paused() }; });
    await give(0, 190, 250); await T.wait(120); await shot('11-3na3-sverhu'); const i0 = await info(); const spTop = await w4Speed(p, 1200, false); await down(); await T.wait(900); const i1 = await info(); await shot('12-3na3-pricel');
    const al = i1.g && Math.abs(i1.g[0] - i1.c[0]) <= 1 && Math.abs(i1.g[1] - i1.c[1]) <= 1 && Math.abs(i1.g[2] - i1.c[2]) <= 1 && Math.abs(i1.g[3] - i1.c[3]) <= 1;
    ck(tag + vt + '3 на 3: держишь шайбу и главную кнопку: камера ныряет, вокруг двор из Blender (сумерки)', i1.r3.deep && i1.st.phase === 'aim' && i1.st.s >= 0.99 && i1.bl.model === 'yard' && !i1.bl.err && i1.st.tris > 1200 && !i1.r3.err && !i1.err && i0.st.s === 0, [i1.r3, i1.st, i1.bl]);
    { const warmR = i1.st.warmMs, sp = await w4Speed(p, 1500, true); note('скорость, 3 на 3, ' + v.name + ': вид сверху ' + spTop.fps.toFixed(0) + ' к/с; в нырке ' + sp.fps.toFixed(0) + ' к/с, мост целиком (карточки ребят + слой) ' + sp.br.toFixed(2) + ' мс (худший ' + sp.brW.toFixed(1) + '), из них слой ' + sp.ms.toFixed(2) + ' мс, треугольников ' + sp.tris + ', подготовка сцены ' + warmR.toFixed(1) + ' мс');
      /* до правки мост занимал 4,4–5,0 мс: табло копировалось с холста игры каждый кадр (2 мс) и лист карточек каждый кадр уходил в видеокарту (1,2 мс). Порог 3 мс ловит возврат этого.
         Кадров в секунду на сервере без видеокарты в нырке 3 на 3 выходит 47–59 при 60 сверху: время уходит не в код игры (он занимает до 3 мс из 16), а в сборку трёх холстов без видеокарты; порог 40 */
      ck(tag + vt + '3 на 3: в нырке мост (карточки и слой) в среднем короче 3 мс, скорость не ниже 40 к/с (сервер без видеокарты)', sp.br > 0 && sp.br < 3 && sp.fps >= 40, sp); }
    ck(tag + vt + '3 на 3: слой нырка лежит точно на холсте катка и виден', al && i1.vis === 'visible' && i1.op === '1' && i1.hud && i1.hud[0] === 320 && i1.hud[1] === 500, { c: i1.c, g: i1.g, vis: i1.vis, op: i1.op, hud: i1.hud });
    // карточки ребят и табло: в кадре слоя есть точки не из неба и льда; на слое надписей табло закрашено
    const px = await Q(() => { const h = document.querySelector('.r3-rink .dive-hud'), d = h.getContext('2d').getImageData(0, 0, 320, 40).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 200) n++; const rec = window.__dive.rec ? null : null; return { board: n }; });
    ck(tag + vt + '3 на 3: в нырке табло 3 на 3 (голова, счёт, фонарь) остаётся на экране', px.board > 4000, px);
    await move(16); await T.wait(300); const hd0 = await Q(() => window.__dive.head()); await Q(() => { window.__yard.run().state().heat = 0.95; }); await T.wait(450); const hd = await Q(() => window.__dive.head()); await shot('13-3na3-kipit'); await Q(() => { window.__yard.run().state().heat = 0; }); await T.wait(300);
    ck(tag + vt + '3 на 3: кипящая голова видна в нырке (края кадра краснеют)', hd && hd.hot > hd0.hot + 0.3, [hd0.hot, hd.hot, hd.sq]);
    const iu = await info(); dev('pre-up', [iu.st.phase, iu.st.s, iu.ph, iu.own, iu.ctl, iu.r3]); await up(); await T.wait(130); const i2 = await info(); dev('post-up', [i2.st.phase, i2.st.s, i2.ph, i2.own, i2.shots]); await shot('14-3na3-brosok'); await T.wait(1900); const i3 = await info();
    ck(tag + vt + '3 на 3: отпустил кнопку: бросок сделан (как без нырка), камера провожает шайбу и возвращается наверх', i2.shots === i1.shots + 1 && (i2.st.phase === 'fly' || i2.st.phase === 'hold') && i3.st.s === 0 && i3.vis === 'hidden', [i1.shots, i2.shots, i2.st.phase, i3.st.s, i3.vis]);
    // партнёр с шайбой: тоже нырок, герой виден карточкой
    await p.waitForFunction(() => { const q = window.__yard.run().state(); return q && q.ph === 'play'; }, null, { timeout: 15000 }); await give(1, 210, 260); await Q(() => { const q = window.__yard.run().state(); q.s[0].x = 150; q.s[0].y = 180; }); await down(); await T.wait(800); const i4 = await info(); await shot('15-3na3-partner');
    ck(tag + vt + '3 на 3: шайба у партнёра, которого ведёшь: нырок из его головы', i4.r3.deep && i4.ctl === 1 && i4.st.phase === 'aim', [i4.r3, i4.ctl, i4.st.phase]);
    // событие двора посреди нырка: собака уносит шайбу, камера сама возвращается наверх; собака ушла: нырок снова работает
    await up(); await T.wait(1500); await p.waitForFunction(() => { const q = window.__yard.run().state(); return q && q.ph === 'play'; }, null, { timeout: 15000 }); await give(0, 160, 300); await down(); await T.wait(700); const d0 = await info();
    await Q(() => { const q = window.__yard.run().state(); q.plan.push({ k: 'dog', t: q.T }); window.__dogTook = 0; clearInterval(window.__dogW); window.__dogW = setInterval(() => { const R2 = window.__yard.run(), q2 = R2 && R2.state && R2.state(); if (q2 && q2.puck && q2.puck.dog) window.__dogTook = 1; }, 10); }); await p.waitForFunction(() => window.__dogTook === 1, null, { timeout: 8000 }).catch(() => {}); await T.wait(900); const d1 = await info(), dg = await Q(() => { clearInterval(window.__dogW); const q = window.__yard.run().state(); return { has: window.__dogTook === 1, own: q.puck.own, log: q.log.slice(-3) }; });   /* собака держит шайбу треть секунды, поэтому «унесла» ловит сторож на странице */ await shot('15b-3na3-sobaka'); await up();
    ck(tag + vt + '3 на 3: собака унесла шайбу посреди нырка: камера сама вернулась наверх, слой убран, ошибок нет', d0.r3.deep && dg.has && dg.own === -1 && !d1.r3.deep && d1.st.s === 0 && d1.vis === 'hidden' && !d1.r3.err && !d1.err && !T.errs.length, [d0.r3.deep, dg, d1.st.s, d1.vis, d1.r3.err, T.errs.slice(0, 2)]);
    await p.waitForFunction(() => { const q = window.__yard.run().state(); return q && !q.dog && q.ph === 'play'; }, null, { timeout: 15000 }); await T.wait(300);
    // пауза во время нырка: слой уходит, выход во двор, возврат в сохранённый матч
    await give(0, 120, 240); await down(); await T.wait(700); const i5 = await info(); await Q(() => window.__yard.run().pause()); await T.wait(700); const i6 = await info(), ask = !!(await p.$('[data-r3-ask]')); await shot('16-3na3-pauza'); await up(); await T.wait(150);   /* на телефоне окно паузы встаёт под палец, и отпущенный палец нажимает его кнопку: так у 3 на 3 было и раньше, поэтому окно проверяется до отпускания */
    ck(tag + vt + '3 на 3: пауза во время нырка: матч стоит, слой нырка убран, окно паузы открыто', i5.r3.deep && i6.st.s === 0 && i6.vis === 'hidden' && ask && i6.paused, [i5.st.s, i6.st.s, i6.vis, ask, i6.paused]);
    await Q(() => { if (!document.querySelector('.r3-rink')) return; if (!document.querySelector('[data-r3="leave"]')) window.__yard.run().pause(); document.querySelector('[data-r3="leave"]').click(); }); await T.wait(700); const y1 = await Q(() => ({ yard: !!document.querySelector('.ydov'), rink: !!document.querySelector('.r3-rink'), gl: !!document.querySelector('.dive-gl') && document.querySelector('.dive-gl').isConnected, r3: window.__dive.w4().r3 }));
    ck(tag + vt + '3 на 3: выход во двор: катка и слоя на экране нет', y1.yard && !y1.rink && !y1.gl && !y1.r3.on, y1);
    await T.G(() => window.__yard.play('r3')); await T.wait(500); const rs = !!(await p.$('[data-r3="resume"]')); if (rs) await p.click('[data-r3="resume"]'); else await Q(() => window.__yard.run().go(false)); await p.waitForFunction(() => { const q = window.__yard.run().state(); return q && q.ph === 'play'; }, null, { timeout: 15000 });
    await give(0, 100, 200); await down(); await T.wait(900); const i7 = await info(); await shot('17-3na3-snova'); await up(); await T.wait(300);
    const al7 = i7.g && Math.abs(i7.g[0] - i7.c[0]) <= 1 && Math.abs(i7.g[1] - i7.c[1]) <= 1 && Math.abs(i7.g[2] - i7.c[2]) <= 1;
    ck(tag + vt + '3 на 3: повторный вход (матч продолжен с сохранения): нырок снова работает, слой на месте', rs && i7.r3.deep && i7.r3.runs === 2 && al7 && i7.vis === 'visible', [rs, i7.r3, i7.c, i7.g]);
    ck(tag + vt + '3 на 3: ошибок страницы и консоли нет', !T.errs.length && !T.cons.length && !i7.r3.err, T.errs.concat(T.cons).slice(0, 5)); await T.close(); }
  if (PART.indexOf('r3') >= 0) { const T = await open(br, { view: VIEWS.phone, state: Object.assign({ dive: false }, R3ST) }), p = T.p; await T.G(() => window.__yard.go()); await T.wait(600); await T.G(() => window.__yard.play('r3')); await T.wait(400); await p.evaluate(() => window.__yard.run().go(false));
    await p.waitForFunction(() => { const q = window.__yard.run().state(); return q && q.ph === 'play'; }, null, { timeout: 15000 });
    await p.evaluate(() => { const q = window.__yard.run().state(), R = window.__r3na3; q.puck.own = -1; R.take(q, 0, 'x'); q.ctl = 0; R.down(q, 236, 400, 'A'); }); await T.wait(800); const r = await p.evaluate(() => ({ r3: window.__dive.w4().r3, gl: !!document.querySelector('.r3-rink .dive-gl'), pr: !!window.__yard.run().state().PR })); await p.screenshot({ path: OUT + '/volna4a-phone-18-3na3-bez-nyrka.png' });
    ck(tag + '3 на 3, нырок выключен в настройках: прицел идёт в виде сверху, слоя нет', r.pr && !r.gl && !r.r3.on && r.r3.n === 0 && !T.errs.length, r); await T.close(); }

  // ===== 3. закон «тот же ввод»: ночной каток и 3 на 3
  if (PART.indexOf('law') >= 0) {
    const fn = +process.env.W4NF || 9000, a = await detRun(br, false, fn, 0, { night: true, clicks: true }), b = await detRun(br, false, fn, 0, { night: true, clicks: true }), c = await detRun(br, true, fn, 0, { night: true, clicks: true });
    const cmpN = (x, y) => { for (let i = 0; i < Math.max(x.snap.length, y.snap.length); i++) if (JSON.stringify(x.snap[i]) !== JSON.stringify(y.snap[i])) return 'состояние расходится с кадра ' + (x.snap[i] || y.snap[i])[0] + ': ' + JSON.stringify(x.snap[i]) + ' / ' + JSON.stringify(y.snap[i]); for (let i = 0; i < Math.max(x.log.length, y.log.length); i++) if (x.log[i] !== y.log[i]) return 'журнал расходится, строка ' + i + ': ' + x.log[i] + ' / ' + y.log[i]; if (x.save !== y.save) { let sa = {}, sb = {}; try { sa = JSON.parse(x.save); sb = JSON.parse(y.save); } catch (e) {} const k = Object.keys(Object.assign({}, sa, sb)).filter(k => JSON.stringify(sa[k]) !== JSON.stringify(sb[k])); return 'сохранение расходится: ' + k.slice(0, 5).join(', ') + ' :: ' + JSON.stringify(sa[k[0]]).slice(0, 120) + ' / ' + JSON.stringify(sb[k[0]]).slice(0, 120); } return x.rnd !== y.rnd ? 'разное число случайных чисел' : ''; };
    const shN = a.log.filter(l => /^shot:/.test(l)).length, yardOnly = a.log.every(l => !/^(final|match_end|sticker|award)/.test(l));
    note('тот же ввод, ночной каток: ' + fn + ' кадров, бросков ' + shN + ', событий в журнале ' + a.log.length + ' (' + Object.entries(a.log.reduce((m, l) => { const k = l.split(':')[0]; m[k] = (m[k] || 0) + 1; return m; }, {})).map(q => q[0] + ' ' + q[1]).join(', ') + ')' + ', нырков ' + c.dives + ', случайных чисел ' + a.rnd + ' и ' + c.rnd);
    ck(tag + 'тот же ввод, ночной каток: каток доигран до экрана «ТИХО», были броски, событий матча, наград и наклеек в журнале нет', a.nightEnd && c.nightEnd && shN >= 5 && yardOnly && !a.final, { end: [a.nightEnd, c.nightEnd], shN, log: a.log.slice(-3) });
    ck(tag + 'тот же ввод, ночной каток: проверка честная, два прогона без нырка совпадают', cmpN(a, b) === '', cmpN(a, b));
    ck(tag + 'тот же ввод, ночной каток: с нырком были нырки в модели ночного двора, ошибок нет', c.dives >= 5 && !c.derr && !c.errs.length && c.model === 'yard_night', { dives: c.dives, model: c.model, err: c.derr, errs: c.errs });
    ck(tag + 'тот же ввод, ночной каток: с нырком и без тот же журнал, то же состояние, столько же случайных чисел, то же сохранение', cmpN(a, c) === '', cmpN(a, c));
    const fr = +process.env.W4RF || 9000, x = await r3Law(br, false, fr), y = await r3Law(br, false, fr), z = await r3Law(br, true, fr);
    dev('r3law', { x: x.st, z: z.st, w4: z.w4, rnd: [x.rnd, z.rnd], snap: x.snap.length });
    note('тот же ввод, 3 на 3: ' + fr + ' кадров, бросков ' + x.st.shots + ', голов ' + x.st.goals + ' (наших ' + x.st.mine + '), матчей доиграно ' + x.st.ends + ', нырков ' + z.st.deep + ', случайных чисел ' + x.rnd + ' и ' + z.rnd);
    ck(tag + 'тот же ввод, 3 на 3: матч шёл (броски и наши голы были, матч доигран хотя бы раз), без нырка слоя нет', x.st.shots >= 3 && x.st.mine >= 1 && x.st.ends >= 1 && x.snap.length > 100 && !x.gl && (!x.w4 || x.w4.n === 0), { st: x.st, snap: x.snap.length, w4: x.w4 });
    ck(tag + 'тот же ввод, 3 на 3: проверка честная, два прогона без нырка совпадают', cmp(x, y) === '', cmp(x, y));
    ck(tag + 'тот же ввод, 3 на 3: с нырком были нырки, ошибок нет', z.st.deep >= 5 && z.w4 && !z.w4.err && !z.derr && !z.errs.length, { deep: z.st.deep, w4: z.w4, errs: z.errs });
    ck(tag + 'тот же ввод, 3 на 3: с нырком и без то же состояние (игроки, шайба, счёт, голова), тот же журнал, столько же случайных чисел, то же сохранение (серия, очки, наклейки, сохранённый матч)', cmp(x, z) === '', cmp(x, z));
  }
}
// ---------- волна 4Б: «Буллит дня», «Играй за Штангу», режим мастера ----------
// Части W5=row,day,post,once,pro,law (по умолчанию все); экраны W5VIEWS=phone,small,desk. Дата у режимов задана (window.__dv5Date), чтобы расклад дня был один и тот же в каждом прогоне.
async function wave4b(br) {
  const tag = 'волна 4Б: ', KEYS = (process.env.W5VIEWS || 'phone,small,desk').split(','), PART = (process.env.W5 || 'row,day,post,once,pro,law').split(','), DAY = '2026-12-25T12:00:00', DATE = d => 'window.__dv5Date = "' + d + '";';
  const opn = (key, state, o) => open(br, Object.assign({ view: VIEWS[key], state: state || {}, init: DATE(DAY) }, o || {}));
  const yard = async T => { await T.G(() => window.__yard.go()); await T.wait(900); };
  const st = T => T.G(() => window.__dv5.st()), store = T => T.G(() => JSON.stringify(window.__dv5.store()));
  const seas = T => T.G(() => { const s = JSON.parse(localStorage.getItem('ce-season-mvp-3')); delete s.ts; return JSON.stringify(s); });
  const fit = T => T.G(() => { const r = e => { if (!e) return null; const q = e.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom]; }, c = document.getElementById('dv5card'), bs = [].slice.call(document.querySelectorAll('#dv5card .btn')).map(r), gl = document.querySelector('.dive-gl');
    return { vw: innerWidth, vh: innerHeight, top: r(document.querySelector('.dv5-top')), box: r(document.getElementById('dv5box')), cv: r(document.getElementById('dv5c')), gl: r(gl), glPar: gl && gl.parentNode && gl.parentNode.id, glVis: gl ? getComputedStyle(gl).visibility : '', card: c && !c.hidden ? { sh: c.scrollHeight, ch: c.clientHeight, sw: c.scrollWidth, cw: c.clientWidth, t: c.innerText.replace(/\s+/g, ' ') } : null, bs, title: (document.getElementById('dv5t') || {}).textContent || '', tw: (function (e) { return e ? [e.scrollWidth, e.clientWidth] : null; })(document.getElementById('dv5t')) }; });
  const fitOk = f => !!f && !!f.box && f.box[0] >= -0.5 && f.box[2] <= f.vw + 0.5 && f.box[3] <= f.vh + 0.5 && f.top[1] >= -0.5 && Math.abs((f.box[3] - f.box[1]) / (f.box[2] - f.box[0]) - 500 / 320) < 0.02 && (!f.card || (f.card.sh <= f.card.ch + 1 && f.card.sw <= f.card.cw + 1 && f.bs.every(b => b[0] >= f.box[0] - 0.5 && b[2] <= f.box[2] + 0.5 && b[3] <= f.box[3] + 0.5 && b[3] - b[1] >= 40))) && (!f.tw || f.tw[0] <= f.tw[1] + 1);
  const cvPt = async (T, x, y) => { const b = await T.G(() => { const r = document.getElementById('dv5c').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }); return [b[0] + x / 320 * b[2], b[1] + y / 500 * b[3]]; };
  // палец (или мышь) по холсту режима: координаты в точках холста 320x500
  const mk = T => { let pt = null; const send = (type, q) => T.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: q ? [{ x: q[0], y: q[1], id: 7 }] : [] });
    return { down: async (x, y) => { pt = await cvPt(T, x, y); if (T.v.touch) await send('touchStart', pt); else { await T.p.mouse.move(pt[0], pt[1]); await T.p.mouse.down(); } }, move: async (x, y) => { pt = await cvPt(T, x, y); if (T.v.touch) await send('touchMove', pt); else await T.p.mouse.move(pt[0], pt[1]); }, up: async () => { if (T.v.touch) await T.cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); else await T.p.mouse.up(); } }; };
  const run = T => T.until(() => { const s = window.__dv5.st(); return !!s && !!s.q && s.q.ph === 'run' && s.deep; }, 8000);
  const cardIs = (T, k, ms) => T.until(k => { const s = window.__dv5.st(); return !!s && s.card === k; }, ms || 6000, k);
  const RES = ['goal', 'save', 'miss', 'post', 'late'];
  const cmp = (x, y) => { for (let i = 0; i < Math.max(x.snap.length, y.snap.length); i++) if (JSON.stringify(x.snap[i]) !== JSON.stringify(y.snap[i])) return 'состояние расходится с кадра ' + (x.snap[i] || y.snap[i])[0] + ': ' + JSON.stringify(x.snap[i]).slice(0, 300) + ' / ' + JSON.stringify(y.snap[i]).slice(0, 300);
    for (let i = 0; i < Math.max(x.log.length, y.log.length); i++) if (x.log[i] !== y.log[i]) return 'журнал расходится, строка ' + i + ': ' + x.log[i] + ' / ' + y.log[i]; if (x.save !== y.save) return 'сохранение расходится';
    return x.score !== y.score ? 'счёт расходится' : x.rnd !== y.rnd ? 'разное число случайных чисел: ' + x.rnd + ' / ' + y.rnd : ''; };

  // ===== 1. двор: в строке под двором три кнопки
  if (PART.indexOf('row') >= 0) { for (const key of KEYS) { const vt = VIEWS[key].name + ', ', T = await opn(key); await yard(T);
      const row = await T.G(() => { const m = document.getElementById('ydmount'), bars = document.querySelectorAll('.ydbar'), r = e => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom]; };
        return { vw: innerWidth, vh: innerHeight, mount: r(m), bar0: r(bars[0]), bs: ['ydnight', 'yddaily', 'ydpost'].map(id => { const b = document.getElementById(id); if (!b) return null; const t = b.querySelector('b'), c = b.querySelector('span'); return { t: b.innerText.replace(/\s+/g, ' '), r: r(b), clip: Math.max(t.scrollWidth - t.clientWidth, c.scrollWidth - c.clientWidth, b.scrollWidth - b.clientWidth, b.scrollHeight - b.clientHeight) }; }) }; });
      await T.p.screenshot({ path: OUT + '/volna4b-' + key + '-01-dvor.png' });
      ck(tag + vt + 'двор: в строке под двором три кнопки («Ночной каток», «Буллит дня», «Играй за Штангу»), у каждой название и пояснение', row.bs.every(b => !!b) && /НОЧНОЙ КАТОК/.test(row.bs[0].t) && /БУЛЛИТ ДНЯ/.test(row.bs[1].t) && /Раз в день/.test(row.bs[1].t) && /ИГРАЙ ЗА ШТАНГУ/.test(row.bs[2].t) && /Без голов/.test(row.bs[2].t), row.bs);
      ck(tag + vt + 'двор: кнопки целиком на экране, текст не обрезан, высота кнопки не меньше 44 точек, картинка двора и его кнопки не наезжают на строку', row.bs.every(b => b && b.r[0] >= -0.5 && b.r[2] <= row.vw + 0.5 && b.r[3] <= row.vh + 0.5 && b.clip <= 1 && b.r[3] - b.r[1] >= 43.5) && row.mount[3] <= row.bar0[1] + 0.5 && row.bar0[3] <= row.bs[0].r[1] + 0.5 && row.mount[1] >= -0.5, row);
      note(VIEWS[key].name + ': картинка двора ' + Math.round(row.mount[2] - row.mount[0]) + ' точек в ширину, кнопка строки ' + Math.round(row.bs[0].r[2] - row.bs[0].r[0]) + 'x' + Math.round(row.bs[0].r[3] - row.bs[0].r[1]));
      ck(tag + vt + 'двор: ошибок нет', !T.errs.length && !T.cons.length, T.errs.concat(T.cons).slice(0, 3)); await T.close(); }
    for (const [nm, state] of [['нырок выключен', { dive: false }], ['площадка короткая', { short: true }]]) { const T = await opn('phone', state); await yard(T); const r = await T.G(() => ({ n: !!document.getElementById('ydnight'), d: !!document.getElementById('yddaily'), p: !!document.getElementById('ydpost'), open: window.__dv5 ? window.__dv5.open('day') : null, ov: !!document.getElementById('dv5'), yard: !!document.querySelector('.ydov') }));
      ck(tag + nm + ': новых кнопок под двором нет, режим не открывается, двор на месте', !r.n && !r.d && !r.p && !r.open && !r.ov && r.yard && !T.errs.length, r); await T.close(); }
  }

  // ===== 2. «Буллит дня» на трёх экранах: карточка, попытка настоящим пальцем, результат, тренировка без записи, выход и возврат
  if (PART.indexOf('day') >= 0) for (const key of KEYS) { const vt = VIEWS[key].name + ', буллит дня: ', T = await opn(key), p = T.p, F = mk(T), shot = n => p.screenshot({ path: OUT + '/volna4b-' + key + '-' + n + '.png' });
    await yard(T); const s0 = await seas(T); await p.click('#yddaily'); await T.wait(700); const f1 = await fit(T), a1 = await st(T); await shot('02-den-kartochka');
    ck(tag + vt + 'карточка дня: дата, вратарь дня, голова, «одна попытка»; экран режима целиком на экране, карточка и кнопки не обрезаны', a1 && a1.card === 'dintro' && fitOk(f1) && /25\.12\.2026/.test(f1.card.t) && /Вратарь дня:/.test(f1.card.t) && /Голова:/.test(f1.card.t) && /Одна попытка/.test(f1.card.t) && /БУЛЛИТ ДНЯ 25\.12\.2026/.test(f1.title), [a1 && a1.card, f1]);
    await T.G(() => { window.__rn5 = 0; const r0 = Math.random; window.__r05 = r0; Math.random = function () { window.__rn5++; return r0(); }; });
    await p.click('[data-d="go"]'); const ok1 = await run(T), f2 = await fit(T), b1 = await T.G(() => ({ bl: window.__dive.bl(), err: window.__dive.err(), stat: window.__dive.stat() })), d = f2.gl && f2.cv ? Math.max.apply(null, f2.gl.map((v, i) => Math.abs(v - f2.cv[i]))) : 99;
    ck(tag + vt + 'после «НА ЛЁД» режим идёт от первого лица: слой нырка лежит точно на холсте режима, двор из Blender, ошибок нет', ok1 && d <= 0.6 && f2.glPar === 'dv5box' && f2.glVis === 'visible' && b1.bl.model === 'yard' && !b1.err && !b1.bl.err && b1.stat.s >= 1, { ok1, d, par: f2.glPar, bl: b1.bl.model, err: b1.err, s: b1.stat.s });
    const q0 = (await st(T)).q; await F.down(200, 400); await F.move(215, 402); await F.move(232, 404); await T.wait(450); const q1 = (await st(T)).q, h1 = await T.G(() => ({ help: window.__dive.help(), ph: window.__dive.stat().phase })); await shot('03-den-pricel');
    ck(tag + vt + 'палец ведёт прицел: метка ушла вправо, герой едет к воротам, часы попытки идут, луч прицела нарисован', q1.aim && q1.xc > q0.xc + 12 && q1.y < q0.y - 5 && q1.clock < q0.clock && h1.help && h1.help.beam && h1.ph === 'aim', { xc: [q0.xc, q1.xc], y: [q0.y, q1.y], h1 });
    await F.up(); await T.wait(120); await shot('04-den-brosok'); const got = await cardIs(T, 'dres', 5000), a2 = await st(T), f3 = await fit(T), m2 = JSON.parse(await store(T)); await T.wait(150); await shot('05-den-rezultat');
    ck(tag + vt + 'отпустил палец: бросок, итог (гол, сейв, мимо или штанга), карточка результата с датой; попытка записана, счёт попыток 1', got && a2.card === 'dres' && RES.indexOf(m2.day.r) >= 0 && m2.day.r !== 'late' && m2.day.d === 20261225 && m2.n === 1 && (m2.g || 0) === (m2.day.r === 'goal' ? 1 : 0) && fitOk(f3) && /25\.12\.2026/.test(f3.card.t) && /ТРЕНИРОВКА/.test(f3.card.t), [m2, a2 && a2.card, f3.card]);
    // повторить зачётную попытку нельзя; тренировка ничего не пишет
    const m3 = await store(T); await T.G(() => window.__dv5.act('go')); await T.wait(150); const a3 = await st(T); await p.click('[data-d="train"]'); const ok2 = await run(T), a4 = await st(T); await F.down(160, 400); await F.move(150, 402); await T.wait(200);
    const sp = await T.G(() => new Promise(res => { window.__dv5.perf(true); let n = 0; const t0 = performance.now(), f = () => { n++; const now = performance.now(); if (now - t0 < 1500) requestAnimationFrame(f); else res(Object.assign({ fps: 1000 * n / (now - t0), tris: window.__dive.stat().tris }, window.__dv5.perf())); }; requestAnimationFrame(f); }));
    await F.up(); const got2 = await cardIs(T, 'dres', 6000), a5 = await st(T), m4 = await store(T), f4 = await fit(T); await shot('06-den-posle-trenirovki');
    ck(tag + vt + 'второй зачётной попытки нет: «НА ЛЁД» возвращает карточку результата; тренировка идёт с тем же раскладом и в записи ничего не меняет', a3.card === 'dres' && ok2 && a4.q.train && /ТРЕНИРОВКА/.test(a4.title) && got2 && m4 === m3 && RES.indexOf(a5.lastTrain) >= 0 && /Тренировка:/.test(f4.card.t) && fitOk(f4), { a3: a3.card, ok2, got2, same: m4 === m3, lt: a5.lastTrain });
    note('скорость, ' + VIEWS[key].name + ', буллит дня от первого лица: ' + sp.fps.toFixed(0) + ' к/с, рисование кадра режима ' + sp.ms.toFixed(2) + ' мс (худший ' + sp.worst.toFixed(1) + '), треугольников ' + sp.tris);
    ck(tag + vt + 'скорость: не меньше 40 кадров в секунду, рисование кадра режима в среднем меньше 6 мс', sp.fps >= 40 && sp.ms < 6, sp);
    const rn = await T.G(() => { Math.random = window.__r05; return window.__rn5; });
    ck(tag + vt + 'случайные числа страницы за попытку и тренировку не брались ни разу (у режима свой счётчик)', rn === 0, rn);
    await p.click('[data-d="exit"]'); await T.wait(900); const y1 = await T.G(() => ({ yard: !!document.querySelector('.ydov'), ov: !!document.getElementById('dv5'), cap: (document.querySelector('#yddaily span') || {}).textContent || '', gl: document.querySelectorAll('.dive-gl').length })); await shot('07-dvor-posle');
    ck(tag + vt + '«ВО ДВОР» возвращает во двор, на кнопке итог дня', y1.yard && !y1.ov && /^(Итог: гол|Итог: сейв|Итог: мимо|В штангу)$/.test(y1.cap), y1);
    await p.click('#yddaily'); await T.wait(600); const a6 = await st(T); ck(tag + vt + 'повторный вход в тот же день: сразу карточка результата', a6 && a6.card === 'dres', a6 && a6.card); await p.click('[data-d="exit"]'); await T.wait(700);
    const s1 = await seas(T); ck(tag + vt + 'сохранение сезона не изменилось (прогресс, звёзды, наклейки, настройки)', s0 === s1, (() => { try { const x = JSON.parse(s0), y = JSON.parse(s1); return Object.keys(Object.assign({}, x, y)).filter(k => JSON.stringify(x[k]) !== JSON.stringify(y[k])); } catch (e) { return String(e); } })());
    ck(tag + vt + 'ошибок страницы и слоя нет', !T.errs.length && !T.cons.length && !(await T.G(() => window.__dive.err())), T.errs.concat(T.cons).slice(0, 3)); await T.close(); }

  // ===== 3. «Играй за Штангу» на трёх экранах
  if (PART.indexOf('post') >= 0) for (const key of KEYS) { const vt = VIEWS[key].name + ', за Штангу: ', T = await opn(key), p = T.p, F = mk(T), shot = n => p.screenshot({ path: OUT + '/volna4b-' + key + '-' + n + '.png' });
    await yard(T); const s0 = await seas(T); await p.click('#ydpost'); await T.wait(700); const f1 = await fit(T), a1 = await st(T); await shot('08-shtanga-kartochka');
    ck(tag + vt + 'карточка: Штанга с репликой, правило (10 бросков, гол не считается), рекорд; всё на экране', a1 && a1.card === 'pintro' && fitOk(f1) && /Штанга: «В ворота любой попадёт/.test(f1.card.t) && /10 бросков/.test(f1.card.t) && /Рекорд: 0/.test(f1.card.t) && (await T.G(() => { const i = document.querySelector('#dv5card img.dv5-face'); return !!i && i.naturalWidth > 0; })), [a1 && a1.card, f1]);
    await p.click('[data-d="go"]'); const ok1 = await run(T), f2 = await fit(T), b1 = await T.G(() => ({ bl: window.__dive.bl(), err: window.__dive.err() })), d = f2.gl && f2.cv ? Math.max.apply(null, f2.gl.map((v, i) => Math.abs(v - f2.cv[i]))) : 99;
    ck(tag + vt + 'серия идёт от первого лица во дворе из Blender: слой точно на холсте, ворот без вратаря, ошибок нет; строка наверху считает броски и штанги', ok1 && d <= 0.6 && b1.bl.model === 'yard' && !b1.err && /БРОСОК 1\/10\s+ШТАНГ: 0/.test(f2.title), { ok1, d, bl: b1.bl.model, t: f2.title });
    await F.down(200, 400); await F.move(180, 402); await F.move(157, 404); await T.wait(500); const q1 = (await st(T)).q; await shot('09-shtanga-pricel'); await F.up(); const gotR = await T.until(() => { const s = window.__dv5.st(); return s.q.ph === 'res' && !!s.q.say; }, 4000), q2 = (await st(T)).q; await T.wait(250); await shot('10-shtanga-replika');
    ck(tag + vt + 'бросок настоящим пальцем: прицел ушёл влево, после броска итог и реплика Штанги', q1.aim && q1.xc < 150 && gotR && ['post', 'goal', 'miss'].indexOf(q2.res) >= 0 && q2.say.length > 4, { xc: q1.xc, res: q2.res, say: q2.say });
    // пауза: игра стоит; продолжить; выход через паузу
    await T.until(() => window.__dv5.st().q.ph === 'run', 5000); await p.click('#dv5x'); await T.wait(150); const p1 = await st(T), fp = await fit(T); await T.wait(500); const p2 = await st(T); await shot('11-pauza'); await p.click('[data-d="resume"]'); await T.wait(400); const p3 = await st(T);
    ck(tag + vt + 'пауза: карточка с «ПРОДОЛЖИТЬ» и «ВО ДВОР», время режима стоит, после «ПРОДОЛЖИТЬ» идёт дальше', p1.card === 'pause' && fitOk(fp) && p2.q.T === p1.q.T && p3.card === '' && p3.q.T > p2.q.T, [p1.card, p1.q.T, p2.q.T, p3.q.T]);
    // серия до конца: остальные броски быстрыми отпусканиями
    for (let i = 0; i < 12; i++) { const s = await st(T); if (s.card === 'pend') break; if (!(await T.until(() => { const s = window.__dv5.st(); return s.card === 'pend' || s.q.ph === 'run'; }, 5000))) break; if ((await st(T)).card === 'pend') break; await F.down(200, 400); await F.move(200 + (i % 2 ? 44 : -44), 402); await T.wait(180 + i * 30); await F.up(); await T.until(() => window.__dv5.st().q.ph !== 'run', 2000); }
    const gotE = await cardIs(T, 'pend', 6000), e1 = await st(T), fe = await fit(T), m1 = JSON.parse(await store(T)); await T.wait(150); await shot('12-shtanga-konec');
    ck(tag + vt + 'конец серии: карточка со счётом штанг из 10, рекордом и репликой Штанги; серия и рекорд записаны отдельным ключом', gotE && fitOk(fe) && new RegExp('ШТАНГ: ' + e1.q.hits + ' / 10').test(fe.card.t) && /Штанга: «/.test(fe.card.t) && m1.post && m1.post.n === 1 && m1.post.rec === e1.q.hits && !m1.day, [e1.q.hits, m1, fe.card]);
    await p.click('[data-d="exit"]'); await T.wait(900); const y1 = await T.G(() => ({ yard: !!document.querySelector('.ydov'), ov: !!document.getElementById('dv5'), cap: (document.querySelector('#ydpost span') || {}).textContent || '' })), s1 = await seas(T);
    ck(tag + vt + 'выход во двор; на кнопке рекорд (или «Без голов», если штанг не было); сохранение сезона не изменилось', y1.yard && !y1.ov && (m1.post.rec ? y1.cap === 'Рекорд: ' + m1.post.rec : y1.cap === 'Без голов') && s0 === s1, [y1, s0 === s1]);
    ck(tag + vt + 'ошибок страницы и слоя нет', !T.errs.length && !T.cons.length && !(await T.G(() => window.__dive.err())), T.errs.concat(T.cons).slice(0, 3)); await T.close(); }

  // ===== 4. разовые проверки правил (шаги по команде, без настоящих часов)
  if (PART.indexOf('once') >= 0) {
    { const T = await opn('phone'), p = T.p; await yard(T);
      // расклад дня: только от даты
      const pl = await T.G(() => { window.__rn5 = 0; const r0 = Math.random; Math.random = function () { window.__rn5++; return r0(); }; const P = window.__dv5.plan, out = [], d0 = new Date(2026, 11, 25); for (let i = 0; i < 90; i++) { const d = new Date(d0.getTime() + i * 86400000), k = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(), a = P(k), b = P(k); out.push([k, a.gk, a.head, a.lane, +a.sp.toFixed(4), JSON.stringify(a) === JSON.stringify(b)]); } Math.random = r0; return { out, rn: window.__rn5 }; });
      const uniq = i => Array.from(new Set(pl.out.map(q => q[i]))).length, same = pl.out.filter((q, i) => i && JSON.stringify(q.slice(1, 5)) === JSON.stringify(pl.out[i - 1].slice(1, 5))).length;
      ck(tag + 'расклад дня считается только от даты: одна дата даёт один расклад, случайные числа страницы не берутся; за 90 дней встречаются все 4 вратаря, 3 головы и 3 стороны выезда', pl.out.every(q => q[5]) && pl.rn === 0 && uniq(1) === 4 && uniq(2) === 3 && uniq(3) === 3 && same <= 6, { rn: pl.rn, gk: uniq(1), head: uniq(2), lane: uniq(3), same });
      note('расклад 25.12.2026: ' + JSON.stringify(pl.out[0].slice(1, 5)) + '; за 90 дней подряд одинаковый расклад два дня подряд выпал ' + same + ' раз');
      // листы двора раскодируются доли секунды: один раз режим открыт по настоящим часам, дальше шаги идут по команде
      await T.G(() => { window.__dv5.open('post', { seed: 1 }); }); const warm = await T.until(() => window.__dv5.st().deep, 8000); await T.G(() => { window.__dv5.close(true); localStorage.removeItem(window.__dv5.key); window.__dv5.forget(); }); ck(tag + 'двор из Blender готов к показу не позже чем за 8 с после входа в режим', warm, warm);
      // тот же ввод даёт тот же итог; режим мастера на итог не влияет
      const play = (pro, dx, hold) => T.G(([pro, dx, hold]) => { const D = window.__dv5; window.__mvp.s().dvPro = pro; localStorage.removeItem(D.key); D.forget(); D.open('day', { manual: true }); D.act('go'); D.step(70); D.aim(dx / 2); D.step(6); D.aim(dx); D.step(hold); const help = window.__dive.help(); D.rel(); const tr = []; for (let i = 0; i < 240 && D.st().card !== 'dres'; i++) { const s = D.step(1, i % 10 !== 0); tr.push([s.q.ph, +s.q.gx.toFixed(3), +(s.q.puck.x || 0).toFixed(3), +s.q.heat.toFixed(4)]); } const r = { res: D.store().day.r, tr: JSON.stringify(tr), help, st: D.store() }; D.close(true); window.__mvp.s().dvPro = false; return r; }, [pro, dx, hold]);
      const r1 = await play(false, 30, 50), r2 = await play(false, 30, 50), r3 = await play(true, 30, 50), r4 = await play(false, -38, 20);
      ck(tag + 'буллит дня, тот же ввод дважды: тот же итог и тот же путь шайбы и вратаря по кадрам', r1.res === r2.res && r1.tr === r2.tr && RES.indexOf(r1.res) >= 0, [r1.res, r2.res]);
      ck(tag + 'буллит дня в режиме мастера: тот же ввод даёт тот же итог и тот же путь по кадрам; луча прицела нет (без режима мастера он есть)', r3.res === r1.res && r3.tr === r1.tr && r1.help.beam === true && r3.help.beam === false && r3.help.pro === true, [r1.res, r3.res, r1.help, r3.help]);
      ck(tag + 'буллит дня, другой ввод: путь шайбы другой', r4.tr !== r1.tr, [r1.res, r4.res]);
      // не бросил: «не успел»
      const late = await T.G(() => { const D = window.__dv5; localStorage.removeItem(D.key); D.forget(); D.open('day', { manual: true }); D.act('go'); let n = 0; while (n < 600 && D.st().q.ph !== 'res') { D.step(1, true); n++; } const res = D.st().q.res, y = D.st().q.y; D.step(120); const r = { res, y, n, card: D.st().card, st: D.store(), txt: document.getElementById('dv5card').innerText.replace(/\s+/g, ' ') }; D.close(true); return r; });
      ck(tag + 'буллит дня без броска: через 4,5 с попытка кончается итогом «НЕ УСПЕЛ», герой доехал до ворот, попытка записана', late.res === 'late' && late.st.day.r === 'late' && Math.abs(late.n - (66 + 270)) <= 3 && late.y <= 206 && late.card === 'dres' && /НЕ УСПЕЛ/.test(late.txt), late);
      // вышел посреди зачётной попытки: она сгорает; на следующий день новая
      const quit = await T.G(() => { const D = window.__dv5; localStorage.removeItem(D.key); D.forget(); D.open('day', { manual: true }); D.act('go'); D.step(100); D.act('pause'); const warn = document.getElementById('dv5card').innerText.replace(/\s+/g, ' '); D.act('exit'); const a = D.store(); return { warn, a, yard: !!document.querySelector('.ydov') }; }); await T.wait(700);
      const quit2 = await T.G(() => { const D = window.__dv5, cap = (document.querySelector('#yddaily span') || {}).textContent; D.open('day', { manual: true }); const card = D.st().card, txt = document.getElementById('dv5card').innerText.replace(/\s+/g, ' '); D.act('go'); const card2 = D.st().card, st = D.store(); D.close(true); return { cap, card, txt, card2, st }; });
      ck(tag + 'выход посреди зачётной попытки: пауза предупреждает, попытка дня сгорает («НЕ ДОИГРАЛ»), второй попытки в этот день нет', /Попытка дня одна/.test(quit.warn) && quit.a.day.r === 'none' && quit.yard && quit2.cap === 'Не доиграл' && quit2.card === 'dres' && /НЕ ДОИГРАЛ/.test(quit2.txt) && quit2.card2 === 'dres' && quit2.st.n === 1, [quit, quit2]);
      const next = await T.G(() => { const D = window.__dv5; window.__dv5Date = '2026-12-26T09:00:00'; D.open('day', { manual: true }); const s = D.st(), r = { card: s.card, day: s.day, plan: s.plan, title: s.title }; D.act('go'); D.step(80); D.aim(10); D.step(30); D.rel(); for (let i = 0; i < 300 && D.st().card !== 'dres'; i++) D.step(1, true); r.st = D.store(); D.close(true); window.__dv5Date = '2026-12-25T12:00:00'; return r; });
      ck(tag + 'на следующий день новая карточка дня и новая попытка; счёт попыток растёт', next.card === 'dintro' && next.day.k === 20261226 && /26\.12\.2026/.test(next.title) && next.st.day.d === 20261226 && RES.indexOf(next.st.day.r) >= 0 && next.st.n === 2, next);
      // за Штангу: штанга, гол и мимо считаются верно; рекорд держится
      const post = await T.G(() => { const D = window.__dv5, SAY = { post: ['Дзынь! Вот это моё.', 'Штанга! Я же говорил.', 'Звенит. Красота.', 'Мама, я попал!'], goal: ['Гол. Опять не туда.', 'В ворота любой может.', 'Тьфу, забил.'], miss: ['Мимо всего. Бывает.', 'Сетка за воротами цела?', 'Это был пас собаке.'], late: ['Я уснул. Бросай!'] }; localStorage.removeItem(D.key); D.forget(); window.__vib5 = 0; try { Object.defineProperty(Navigator.prototype, 'vibrate', { configurable: true, value: function () { window.__vib5++; return true; } }); } catch (e) {}
        const seen = {}, bad = [], series = []; let heatOk = true;
        for (let sr = 0; sr < 14; sr++) { D.open('post', { manual: true, seed: 100 + sr }); D.act('go'); let hits = 0;
          for (let i = 0; i < 10; i++) { let n = 0; while (D.st().q.ph !== 'run' && n++ < 300) D.step(1, true); const k = (sr * 10 + i) % 7, dx = k === 6 ? 0 : k === 5 ? 99 : k === 4 ? (i % 2 ? 68 : -68) : (i % 2 ? 1 : -1) * (40 + (sr + i) % 8), h0 = D.st().q.heat;
            if (k === 5) { n = 0; while (D.st().q.ph === 'run' && n++ < 500) D.step(1, true); } else { D.aim(dx); D.step(25 + (sr * 7 + i * 13) % 70, true); D.rel(); n = 0; while (D.st().q.ph !== 'res' && n++ < 200) D.step(1, true); }
            const q = D.st().q; seen[q.res] = (seen[q.res] || 0) + 1; if (q.res === 'post') hits++; if (q.hits !== hits) bad.push(['hits', sr, i, q.hits, hits]); if ((SAY[q.res] || []).indexOf(q.say) < 0) bad.push(['say', q.res, q.say]); if (q.res === 'post' ? q.heat > h0 + 1e-9 : q.heat < h0 - 1e-9) heatOk = false; n = 0; while (D.st().q.ph === 'res' && !D.st().card && n++ < 200) D.step(1, true); }
          const s = D.st(); series.push([hits, s.card, s.q.isRec, D.store().post.rec]); D.close(true); }
        return { seen, bad, series, heatOk, vib: window.__vib5, st: D.store(), sound: window.__mvp.s().sound }; });
      const best = post.series.reduce((m, q) => Math.max(m, q[0]), 0), recOk = post.series.every((q, i) => q[1] === 'pend' && q[3] === post.series.slice(0, i + 1).reduce((m, x) => Math.max(m, x[0]), 0) && q[2] === (q[0] > post.series.slice(0, i).reduce((m, x) => Math.max(m, x[0]), 0)));
      ck(tag + 'за Штангу, 14 серий по 10 бросков по команде: встретились штанга, гол, мимо и «уснул»; штанги считаются верно, реплика всегда из своего набора', post.seen.post >= 3 && post.seen.goal >= 3 && post.seen.miss >= 3 && post.seen.late >= 3 && !post.bad.length, { seen: post.seen, bad: post.bad.slice(0, 4) });
      ck(tag + 'за Штангу: рекорд это лучшая серия, «новый рекорд» только когда серия лучше прежней; серий записано 14; штанга остужает голову, остальное греет', recOk && post.st.post.rec === best && post.st.post.n === 14 && post.heatOk && !post.st.day, { series: post.series, st: post.st, heatOk: post.heatOk });
      note('за Штангу, 140 бросков по команде: ' + JSON.stringify(post.seen) + ', лучшая серия ' + best + ' из 10');
      ck(tag + 'разовые проверки: ошибок страницы и слоя нет', !T.errs.length && !T.cons.length && !(await T.G(() => window.__dive.err())), T.errs.concat(T.cons).slice(0, 3)); await T.close(); }
    // английский: двор, карточки, все надписи режимов
    { const T = await opn('small', { lang: 'en' }, { locale: 'en-US' }), p = T.p; await yard(T); const cyr = /[А-Яа-яЁё]/, shot = n => p.screenshot({ path: OUT + '/volna4b-en-' + n + '.png' });
      const row = await T.G(() => ['ydnight', 'yddaily', 'ydpost'].map(id => { const b = document.getElementById(id), t = b.querySelector('b'), c = b.querySelector('span'); return [b.innerText.replace(/\s+/g, ' '), Math.max(t.scrollWidth - t.clientWidth, c.scrollWidth - c.clientWidth, b.scrollHeight - b.clientHeight)]; })); await shot('01-dvor');
      ck(tag + 'английский, 360x640: три кнопки под двором переведены и не обрезаны', /NIGHT RINK/.test(row[0][0]) && /DAILY SHOOTOUT/.test(row[1][0]) && /PLAY AS POSTY/.test(row[2][0]) && row.every(q => !cyr.test(q[0]) && q[1] <= 1), row);
      const cards = []; await p.click('#yddaily'); await T.wait(600); cards.push(await fit(T)); await shot('02-den-kartochka'); await p.click('[data-d="go"]'); await run(T); await T.wait(300); await shot('03-den-led'); await T.G(() => window.__dv5.act('pause')); await T.wait(100); cards.push(await fit(T)); await T.G(() => window.__dv5.act('resume')); await cardIs(T, 'dres', 9000); await T.wait(100); cards.push(await fit(T)); await shot('04-den-rezultat'); await p.click('[data-d="exit"]'); await T.wait(800);
      await p.click('#ydpost'); await T.wait(600); cards.push(await fit(T)); await shot('05-shtanga-kartochka'); await p.click('[data-d="go"]'); await run(T); const F = mk(T); await F.down(200, 400); await F.move(158, 402); await T.wait(300); await F.up(); await T.until(() => window.__dv5.st().q.ph === 'res', 3000); await T.wait(200); await shot('06-shtanga-replika'); await cardIs(T, 'pend', 90000); await T.wait(100); cards.push(await fit(T)); await shot('07-shtanga-konec');
      const tx = await T.G(() => window.__dv5.texts()), badT = tx.filter(q => cyr.test(q[1]) || !q[1] || /\u2014/.test(q[1]));
      ck(tag + 'английский: пять карточек (день, пауза, результат, Штанга, конец серии) без русских букв, не обрезаны, заголовок переведён', cards.length === 5 && cards.every(f => f.card && !cyr.test(f.card.t) && !cyr.test(f.title) && fitOk(f)) && !T.leaks.length, cards.map(f => [f.title, f.card && f.card.t.slice(0, 70), fitOk(f)]).concat([T.leaks.slice(0, 3)]));
      ck(tag + 'английский: у всех ' + tx.length + ' надписей режимов (карточки, холст, реплики Штанги) есть перевод без русских букв и без длинного тире', tx.length >= 70 && !badT.length, badT.slice(0, 5));
      ck(tag + 'английский: ошибок нет', !T.errs.length && !T.cons.length, T.errs.concat(T.cons).slice(0, 3)); await T.close(); }
    // звук включён: сигналы режимов низкие (без пищалок), ошибок и предупреждений нет
    { const T = await opn('phone', { sound: true }), p = T.p; await yard(T); await T.G(() => { window.__fq = []; const C = window.AudioContext || window.webkitAudioContext, co = C.prototype.createOscillator; C.prototype.createOscillator = function () { const o = co.call(this), f = o.frequency, sv = f.setValueAtTime.bind(f); f.setValueAtTime = function (v, t) { window.__fq.push(v); return sv(v, t); }; return o; }; window.__dv5.open('post', { seed: 1 }); });
      await T.until(() => window.__dv5.st().deep, 8000); const r = await T.G(() => { const D = window.__dv5, seen = {}; D.close(true); for (const [mode, n] of [['day', 1], ['post', 10]]) { D.open(mode, { manual: true, seed: 104 }); D.act('go'); for (let i = 0; i < n; i++) { let k = 0; while (D.st().q.ph !== 'run' && k++ < 300) D.step(1, true); D.aim(i % 2 ? 44 : -44); D.step(30 + i * 9); D.rel(); k = 0; while (D.st().q.ph !== 'res' && k++ < 300) D.step(1, true); seen[D.st().q.res] = 1; k = 0; while (D.st().q.ph === 'res' && !D.st().card && k++ < 200) D.step(1, true); } D.close(true); } return { seen: Object.keys(seen), fq: window.__fq.slice(), snd: window.__mvp.s().sound }; });
      ck(tag + 'звук включён: у бросков и итогов режимов есть сигналы, все не выше 700 Гц; ошибок и предупреждений нет', r.snd === true && r.fq.length >= 12 && Math.max.apply(null, r.fq) <= 700 && r.seen.length >= 2 && !T.errs.length && !T.cons.length && !(await T.G(() => window.__dive.err())), { n: r.fq.length, max: Math.max.apply(null, r.fq), seen: r.seen, errs: T.errs.concat(T.cons).slice(0, 3) }); await T.close(); }
    // память: 30 входов и выходов (оба режима по очереди, в каждом бросок), память читается после уборки мусора
    { const T = await opn('phone'), p = T.p; await yard(T); const heap = async () => { await T.cdp.send('HeapProfiler.enable').catch(() => {}); for (let i = 0; i < 3; i++) await T.cdp.send('HeapProfiler.collectGarbage'); return p.evaluate(() => performance.memory ? performance.memory.usedJSHeapSize : 0); };
      await T.G(() => { window.__dv5.open('post', { seed: 1 }); }); await T.until(() => window.__dv5.st().deep, 8000);
      await T.G(() => { const gl = window.__dive.peek().gl, c = window.__glc = { tex: 0, buf: 0 }; [['Texture', 'tex'], ['Buffer', 'buf']].forEach(q => { const cr = gl['create' + q[0]].bind(gl), de = gl['delete' + q[0]].bind(gl); gl['create' + q[0]] = function () { c[q[1]]++; return cr(); }; gl['delete' + q[0]] = function (o) { if (o) c[q[1]]--; return de(o); }; }); window.__dv5.close(true); });
      const M = [], G = []; for (let i = 0; i < 30; i++) { await T.G(i => { const D = window.__dv5; if (i % 2) { localStorage.removeItem(D.key); D.forget(); } D.open(i % 2 ? 'day' : 'post', { manual: true, seed: i }); D.act('go'); D.step(80); D.aim(i % 3 ? 30 : -40); D.step(40); D.rel(); for (let k = 0; k < 150; k++) D.step(1, k % 4 !== 0); D.close(true); }, i); if (i === 4 || i === 14 || i === 29) { M.push(await heap()); G.push(await T.G(() => Object.assign({ gl: document.querySelectorAll('.dive-gl').length, ov: document.querySelectorAll('#dv5').length }, window.__glc))); } }
      const mb = v => (v / 1048576).toFixed(1); note('30 входов и выходов в режимы: память страницы после уборки мусора на 5-м, 15-м и 30-м входе ' + M.map(mb).join(', ') + ' МБ; текстур и буферов видеокарты сверх начала ' + G.map(g => g.tex + '/' + g.buf).join(', '));
      ck(tag + 'память: 30 входов и выходов, с 5-го по 30-й вход прибавка меньше 1,5 МБ, рисунков и буферов в видеокарте не прибавляется, экран режима снят', M[2] - M[0] < 1.5 * 1048576 && G[2].tex <= G[0].tex + 1 && G[2].buf <= G[0].buf + 1 && G[2].ov === 0 && !T.errs.length, [M.map(mb), G]); await T.close(); }
    // видеокарта сбросила рисунок посреди режима: режим идёт дальше в простом виде сверху, бросок считается
    { const T = await opn('phone'), p = T.p; await yard(T); const r = await T.G(() => new Promise(res => { const D = window.__dv5; D.open('post', { seed: 3 }); D.act('go'); setTimeout(() => { const gl = window.__dive.peek().gl, ext = gl && gl.getExtension('WEBGL_lose_context'); if (ext) ext.loseContext(); setTimeout(() => { const a = D.st(); D.aim(-40); setTimeout(() => { D.rel(); setTimeout(() => { const b = D.st(); res({ ext: !!ext, deep: a.deep, ph: a.q.ph, res: b.q.res, n: b.q.n, err: b.err }); }, 900); }, 400); }, 500); }, 1200); }));
      await p.screenshot({ path: OUT + '/volna4b-phone-13-bez-sloya.png' });
      ck(tag + 'видеокарта сбросила рисунок посреди серии: режим не падает, идёт в простом виде сверху, бросок сделан и посчитан', r.ext && !r.deep && !r.err && ['post', 'goal', 'miss'].indexOf(r.res) >= 0 && !T.errs.length, [r, T.errs.slice(0, 2)]); await T.close(); }
  }

  // ===== 5. режим мастера: настройка и матч
  if (PART.indexOf('pro') >= 0) {
    for (const lang of ['ru', 'en']) { const T = await opn('phone', { lang }, lang === 'en' ? { locale: 'en-US' } : {}), p = T.p; await p.click('[data-act="settings"]'); await T.wait(300);
      const get = () => T.G(() => { const b = document.querySelector('[data-act="tgl"][data-k="dvpro"]'); return [b ? b.textContent : '', window.__mvp.s().dvPro]; }), a = await get(); await p.click('[data-act="tgl"][data-k="dvpro"]'); await T.wait(200); const b = await get();
      if (lang === 'ru') { const el = await p.$('[data-act="tgl"][data-k="dvpro"]'); await el.scrollIntoViewIfNeeded(); await T.wait(100); await p.screenshot({ path: OUT + '/volna4b-phone-14-nastrojki.png' }); }
      await p.click('[data-act="tgl"][data-k="dvpro"]'); await T.wait(200); const c = await get(), saved = await T.G(() => JSON.parse(localStorage.getItem('ce-season-mvp-3')).dvPro);
      ck(tag + 'настройки (' + lang + '): строка «РЕЖИМ МАСТЕРА», по умолчанию выключен, нажатие включает и выключает, выбор запоминается', (lang === 'ru' ? /РЕЖИМ МАСТЕРА: ВЫКЛЮЧЕН\./ : /MASTER MODE: OFF\./).test(a[0]) && !a[1] && (lang === 'ru' ? /РЕЖИМ МАСТЕРА: ВКЛЮЧЁН\./ : /MASTER MODE: ON\./).test(b[0]) && b[1] === true && c[1] === false && saved === false && (lang === 'ru' || !/[А-Яа-яЁё]/.test(a[0] + b[0])) && !T.leaks.length && !T.errs.length, { a, b, c, saved }); await T.close(); }
    for (const key of KEYS) { const vt = VIEWS[key].name + ', режим мастера: ', T = await open(br, { view: VIEWS[key] }), p = T.p; await T.start(12); await T.freeze(); await T.aim(30); await T.deep(); await T.wait(300);
      const h0 = await T.G(() => window.__dive.help()), pr0 = await T.G(() => { const pr = window.__mvp.pr(), g = window.__mvp.g(); return [!!pr, +g.heat.toFixed(3), g.puck.s]; }); await p.screenshot({ path: OUT + '/volna4b-' + key + '-15-match-obychnyj.png' });
      await T.G(() => { window.__mvp.s().dvPro = true; }); await T.wait(300); const h1 = await T.G(() => window.__dive.help()), s1 = await T.stat(), pr1 = await T.G(() => { const pr = window.__mvp.pr(), g = window.__mvp.g(); return [!!pr, +g.heat.toFixed(3), g.puck.s]; }); await p.screenshot({ path: OUT + '/volna4b-' + key + '-16-match-master.png' });
      ck(tag + vt + 'в матче на прицеле луч есть; с режимом мастера луча нет, камера так же в голове, прицел игры тот же', h0 && h0.beam && !h0.pro && h1 && !h1.beam && h1.pro && s1.s >= 1 && s1.phase === 'aim' && pr0[0] && pr1[0] && pr1[2] === 'ready', { h0, h1, pr0, pr1 });
      const g0 = await T.G(() => window.__mvp.log().filter(q => q.e === 'shot').length); await T.up(2); const shotOk = await T.until(a => window.__mvp.log().filter(q => q.e === 'shot').length > a, 2500, g0), back = await T.upView(8000);
      ck(tag + vt + 'бросок в режиме мастера уходит как обычно, камера возвращается наверх, ошибок нет', shotOk && back && !T.errs.length && !(await T.G(() => window.__dive.err())), { shotOk, back, errs: T.errs.slice(0, 2) }); await T.G(() => { window.__mvp.s().dvPro = false; }); await T.close(); }
    // 3 на 3: плашка подсказки моста («со своей половины гол не считается») в режиме мастера не рисуется; бросок тот же
    { const T = await open(br, { view: VIEWS.phone, state: R3ST }), p = T.p, Q = (f, a) => p.evaluate(f, a); await T.G(() => window.__yard.go()); await T.wait(700); await T.G(() => window.__yard.play('r3')); await T.wait(500); await Q(() => window.__yard.run().go(false));
      await p.waitForFunction(() => { const q = window.__yard.run().state(); return q && q.ph === 'play'; }, null, { timeout: 15000 }); await Q(() => { window.__yard.run().state().plan.forEach(e => { e.done = 1; }); });
      await Q(() => { const q = window.__yard.run().state(), R = window.__r3na3; q.s[0].x = 160; q.s[0].y = R.mid + 60; q.puck.own = -1; R.take(q, 0, 'x'); q.ctl = 0; q.s.forEach((s, k) => { if (k < 3) s.man = k === 0; }); const P = [[62, 196], [268, 172], [104, 126]]; window.__r3hold = setInterval(() => { const R2 = window.__yard.run(), q2 = R2 && R2.state && R2.state(); if (!q2 || !q2.s) return; q2.s.forEach((s, k) => { if (k >= 3) { s.x = P[k - 3][0]; s.y = P[k - 3][1]; s.vx = s.vy = 0; } }); q2.s[0].vx = q2.s[0].vy = 0; }, 15); });
      const mb = await (await p.$('.r3-main')).boundingBox(), zx = mb.x + mb.width / 2, zy = mb.y + mb.height / 2, tp = (type, x, y) => T.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 7 }] });
      const plate = () => Q(() => { const h = document.querySelector('.r3-rink .dive-hud'); if (!h) return -1; const d = h.getContext('2d').getImageData(40, 434, 240, 12).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 180 && d[i] < 40 && d[i + 1] < 40 && d[i + 2] < 60) n++; return n; });
      await tp('touchStart', zx, zy); await tp('touchMove', zx + 6, zy); await T.until(() => { const w = window.__dive.w4().r3; return w.deep && window.__dive.stat().s >= 1; }, 4000); await T.wait(300); const a = await plate(), ha = await Q(() => window.__dive.help());
      await Q(() => { window.__mvp.s().dvPro = true; }); await T.wait(300); const b = await plate(), hb = await Q(() => window.__dive.help()), sh0 = await Q(() => window.__yard.run().state().st.shots); await p.screenshot({ path: OUT + '/volna4b-phone-17-3na3-master.png' }); await tp('touchEnd'); await T.wait(500); const sh1 = await Q(() => window.__yard.run().state().st.shots);
      ck(tag + '3 на 3 в нырке: плашка подсказки есть; в режиме мастера её и луча нет, бросок уходит как обычно, ошибок нет', a > 300 && b < 30 && ha && ha.beam && hb && !hb.beam && sh1 === sh0 + 1 && !T.errs.length && !(await Q(() => window.__dive.err())), { a, b, ha, hb, sh: [sh0, sh1], errs: T.errs.slice(0, 2) }); await Q(() => { clearInterval(window.__r3hold); window.__mvp.s().dvPro = false; }); await T.close(); }
  }

  // ===== 6. закон «тот же ввод» для основного матча с режимом мастера
  if (PART.indexOf('law') >= 0) { const f = +process.env.W5F || 14000, a = await detRun(br, false, f, 3, {}), b = await detRun(br, true, f, 3, { state: { dvPro: true } }), c = await detRun(br, true, f, 3, {});
    const shots = a.log.filter(l => /^shot:/.test(l)).length, goals = a.log.filter(l => /^goal:/.test(l)).length;
    ck(tag + 'тот же ввод, матч 3 до итога: в прогоне с режимом мастера были нырки, ошибок нет', a.final && b.final && shots >= 5 && goals >= 1 && b.dives >= 5 && !b.derr && !b.errs.length && !a.errs.length, { fin: [a.final, b.final], shots, goals, dives: b.dives, err: b.derr, errs: b.errs.concat(a.errs).slice(0, 3) });
    ck(tag + 'тот же ввод, без нырка и с нырком в режиме мастера: тот же счёт, журнал, состояние, число случайных чисел и сохранение', cmp(a, b) === '', cmp(a, b));
    ck(tag + 'тот же ввод, нырок с режимом мастера и без него: то же самое', cmp(b, c) === '' && c.dives === b.dives, [cmp(b, c), b.dives, c.dives]);
    const f2 = +process.env.W5F2 || 9000, a2 = await detRun(br, false, f2, 20, { state: { calmN: 0, sound: true }, long: true }), b2 = await detRun(br, true, f2, 20, { state: { calmN: 0, sound: true, dvPro: true }, long: true });
    ck(tag + 'тот же ввод, матч 20 (комбинации с пасом, бросок в касание, «Стоп, дышим», звук включён), без нырка и с нырком в режиме мастера: всё совпало', cmp(a2, b2) === '' && b2.dives >= 5 && !b2.derr && !b2.errs.length, [cmp(a2, b2), b2.dives, b2.derr, b2.errs.slice(0, 2)]);
    note('режим мастера, тот же ввод: матч 3, ' + f + ' кадров, итог «' + a.score.trim().slice(0, 12) + '», бросков ' + shots + ', голов ' + goals + ', нырков ' + b.dives + ', случайных чисел ' + a.rnd + '; матч 20, ' + f2 + ' кадров, нырков ' + b2.dives + ', из них до приёма паса ' + b2.early + ', случайных чисел ' + a2.rnd); }
}
// ---------- волна 5 «Вещи и рисунки»: вещи, вывески, «Холодная голова», пауза 3 на 3, руки Б, верх кадра ----------
async function wave5(br) {
  const tag = 'волна 5: ', KEYS = (process.env.W5VIEWS || 'phone,small,desk').split(','), PART = (process.env.W5P || 'pause,gear,ads,ex,row,hb,law').split(','), has = k => PART.indexOf(k) >= 0;
  const seas = T => T.G(() => { const s = JSON.parse(localStorage.getItem('ce-season-mvp-3')); delete s.ts; return JSON.stringify(s); });
  const CYR = /[А-Яа-яЁё]/, res1 = { 1: 1, 2: 1 };
  // цвет на снимке: сколько точек в прямоугольнике подходит под правило (снимок страницы читается в самой странице)
  const pix = async (T, clip, rule) => { const b = await T.p.screenshot({ clip }); return T.G(([b64, rule]) => new Promise(res => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data, f = new Function('r', 'g', 'b', 'return ' + rule); let n = 0, lum = 0; for (let i = 0; i < d.length; i += 4) { if (f(d[i], d[i + 1], d[i + 2])) n++; lum += d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; } res({ n, all: d.length / 4, lum: lum / (d.length / 4) }); }; im.src = 'data:image/png;base64,' + b64; }), [b.toString('base64'), rule]); };
  const rinkClip = async (T, x0, y0, x1, y1) => { const b = await T.box(); return { x: b.x + (x0 + b.ex) / (320 + 2 * b.ex) * b.w, y: b.y + y0 / 470 * b.h, width: (x1 - x0) / (320 + 2 * b.ex) * b.w, height: (y1 - y0) / 470 * b.h }; };

  // --- пауза 3 на 3 под пальцем (хвост волны 4А)
  if (has('pause')) for (const key of ['small', 'phone']) { const T = await open(br, { view: VIEWS[key], state: R3ST }), p = T.p;
    await T.G(() => window.__yard.go()); await T.wait(500); await T.G(() => window.__yard.play('r3')); await T.wait(400); await T.G(() => window.__yard.run().go(false));
    await p.waitForFunction(() => { const q = window.__yard.run().state(); return q && q.ph === 'play'; }, null, { timeout: 15000 });
    const z = await T.G(() => { const r = document.querySelector('.r3-zone').getBoundingClientRect(); return [(r.left + r.right) / 2, (r.top + r.bottom) / 2]; });
    const tp = (type, x, y) => T.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 5 }] });
    const ask = () => T.G(() => ({ ask: !!document.querySelector('[data-r3-ask]'), game: window.__yard.game(), run: !!window.__yard.run(), btn: [].map.call(document.querySelectorAll('[data-r3-ask] button'), b => { const q = b.getBoundingClientRect(); return [b.getAttribute('data-r3'), q.left, q.top, q.right, q.bottom]; }) }));
    let bad = [], under = 0;
    for (const hold of [80, 400]) for (const dx of [0, 14]) { await tp('touchStart', z[0], z[1]); await T.wait(120); if (dx) await tp('touchMove', z[0] + dx, z[1]); await T.wait(60); await T.G(() => window.__yard.run().pause()); await T.wait(60);
      const a0 = await ask(); if (a0.btn.some(b => z[0] + dx >= b[1] && z[0] + dx <= b[3] && z[1] >= b[2] && z[1] <= b[4])) under++;
      await T.wait(hold); await tp('touchEnd'); await T.wait(450); const a1 = await ask(); if (!a0.ask || !a1.ask || a1.game !== 'r3') bad.push({ hold, dx, a0: a0.ask, a1 });
      if (a1.ask) { const b = a1.btn.filter(b => b[0] === 'stay')[0]; if (b) await p.touchscreen.tap((b[1] + b[3]) / 2, (b[2] + b[4]) / 2); await T.wait(300); const a2 = await ask(); if (a2.ask || a2.game !== 'r3') bad.push({ hold, dx, stay: a2 }); } }
    ck(tag + VIEWS[key].name + ': пауза 3 на 3 встала под палец прицела (' + under + ' раз из 4): отпущенный палец кнопку не жмёт, окно остаётся; новое нажатие по «Остаться» окно закрывает', bad.length === 0 && under >= 1, { bad, under });
    // кнопка окна без пальца (клавиатура, нажатие из кода) и «Выйти» настоящим пальцем работают как раньше
    await T.G(() => window.__yard.run().pause()); await T.wait(80); await T.G(() => { const e = document.querySelector('[data-r3-ask] [data-r3="stay"]'); if (e) e.click(); }); await T.wait(200); const k1 = await ask();
    await T.G(() => window.__yard.run().pause()); await T.wait(80); const k2 = await ask(), lv = k2.btn.filter(b => b[0] === 'leave')[0]; if (lv) await p.touchscreen.tap((lv[1] + lv[3]) / 2, (lv[2] + lv[4]) / 2); await T.wait(600); const k3 = await ask();
    ck(tag + VIEWS[key].name + ': пауза 3 на 3: нажатие без пальца закрывает окно, «Выйти» пальцем выходит из матча, ошибок нет', !k1.ask && k1.game === 'r3' && k2.ask && !!lv && !k3.ask && k3.game !== 'r3' && !T.errs.length, { k1, k2: k2.ask, k3, errs: T.errs }); await T.close(); }

  // --- вещи: таблица, условия, выбор, вид в нырке
  if (has('gear')) {
    { const T = await open(br, { view: VIEWS.phone, state: { done: {}, res: {}, calmN: 0, nightN: 0, night: false } }), it = await T.G(() => window.__dv6.items()), opn = it.s.concat(it.g).filter(q => q.open).map(q => q.id), keys = { played: 1, wins: 1, night: 1, post: 1, daygoal: 1, calm: 1, cold: 1, r3: 1 };
      ck(tag + 'вещи: клюшек не меньше 4, пар краг не меньше 3; у новой игры открыты только первые; у каждой закрытой условие из того, что игра считает сама', it.s.length >= 4 && it.g.length >= 3 && opn.join() === 's0,g0' && it.s.concat(it.g).every(q => !q.need || (keys[q.need[0]] && q.need[1] >= 1)), { s: it.s.length, g: it.g.length, opn });
      const s0 = await seas(T), r = await T.G(() => [window.__dv6.set('s4', 's4'), window.__dv6.set('s', 's4'), window.__dv6.set('g', 'g5'), window.__dv6.pick(), window.__dv6.gear()]);
      ck(tag + 'вещи: закрытую вещь надеть нельзя, выбор остаётся прежним, в нырок идут руки по умолчанию', r[0] === false && r[1] === false && r[2] === false && r[3].join() === 's0,g0' && r[4] === null, r); await T.close(); }
    { const T = await open(br, { view: VIEWS.phone, state: { res: res1, nightN: 2, night: true } }), s0 = await seas(T), it = await T.G(() => window.__dv6.items()), opn = it.s.concat(it.g).filter(q => q.open).map(q => q.id);
      const r = await T.G(() => [window.__dv6.set('s', 's2'), window.__dv6.set('g', 'g3'), window.__dv6.pick(), JSON.parse(localStorage.getItem('ce-season-dv5-1') || '{}').gear, window.__dv6.set('s', 's4')]), s1 = await seas(T);
      ck(tag + 'вещи: сыгранные матчи, победа, ночной каток и холодная голова открывают свои вещи; закрытые (рекорды двора) закрыты', ['s1', 's2', 's3', 's5', 'g1', 'g2', 'g3', 'g5'].every(k => opn.indexOf(k) >= 0) && opn.indexOf('s4') < 0 && opn.indexOf('s6') < 0 && opn.indexOf('g4') < 0, opn);
      ck(tag + 'вещи: выбор запоминается рядом с записями двора; сохранение сезона не меняется', r[0] && r[1] && r[2].join() === 's2,g3' && r[3] && r[3].s === 's2' && r[3].g === 'g3' && r[4] === false && s0 === s1, { r, same: s0 === s1 });
      // в матче: палитра рук А перекрашена, у полосатой клюшки своя сетка, ошибок нет; на снимке краги белые (были тёмно-синие)
      await T.G(() => { window.__dv6.set('s', 's1'); window.__dv6.set('g', 'g0'); }); await T.start(3); await T.freeze(); await T.aim(10, 200); await T.deep(); await T.wait(600);
      const clipH = await rinkClip(T, 60, 380, 260, 470), w0 = await T.G(() => window.__dive.w5()), p0 = await pix(T, clipH, 'r > 190 && g > 190 && b > 200');
      await T.G(() => { window.__dv6.set('s', 's2'); window.__dv6.set('g', 'g3'); }); await T.wait(1500); const w1 = await T.G(() => window.__dive.w5()), p1 = await pix(T, clipH, 'r > 190 && g > 190 && b > 200'); if (SHOTS) await T.shot('volna5-veshi-ruki-a');
      ck(tag + 'вещи в матче (руки А): надетое видно в нырке (палитра и сетка древка сменились, белых точек у рук стало больше), ошибок нет', w0.pal.indexOf('s1g0') > 0 && w0.hst === 0 && w1.pal.indexOf('s2g3') > 0 && w1.hst === 2 && p1.n > p0.n * 1.5 + 200 && !(await T.stat()).err && !T.errs.length, { w0, w1, p0: p0.n, p1: p1.n, errs: T.errs }); await T.allUp(); await T.close(); }
    { const T = await open(br, { view: VIEWS.phone, state: { res: res1, nightN: 2, night: true, dvHands: 1 } }); await T.G(() => { window.__dv6.set('s', 's3'); window.__dv6.set('g', 'g2'); }); await T.start(3); await T.freeze(); await T.aim(10, 200); await T.deep(); await T.wait(900);
      const w = await T.G(() => [window.__dive.w5(), window.__dive.bl()]); if (SHOTS) await T.shot('volna5-veshi-ruki-b');
      ck(tag + 'вещи в матче (руки Б): лист модели перекрашен под надетое, ошибок нет', w[1].hands === 1 && String(w[0].hbk).indexOf('s3g2') === 0 && !w[1].err && !(await T.stat()).err && !T.errs.length, { w, errs: T.errs }); await T.allUp(); await T.close(); }
    // экран «Клюшка и краги»: из настроек, влезает, примерка закрытой вещи не надевает её
    for (const key of KEYS) for (const lang of ['ru', 'en']) { const T = await open(br, { view: VIEWS[key], state: { lang, res: res1, nightN: 1 } }), p = T.p;
      await p.click('[data-act="settings"]').catch(() => {}); await T.wait(300); const btn = await p.$('[data-act="dv6gear"]'), bt = btn ? await btn.innerText() : ''; if (btn) { await btn.scrollIntoViewIfNeeded(); await btn.click(); } await T.wait(900);
      const fit = () => T.G(() => { const r = e => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom]; }, box = document.getElementById('dv6box'), g = document.getElementById('dv6gear'); if (!box || !g) return null; const its = [].slice.call(g.querySelectorAll('.dv6-it')), inf = g.querySelector('.dv6-info');
        return { vw: innerWidth, vh: innerHeight, box: r(box), gear: r(g), its: its.map(e => ({ r: r(e), sw: e.scrollWidth, cw: e.clientWidth, sp: (function (q) { const a = q.getBoundingClientRect(), b = e.getBoundingClientRect(); return a.right <= b.right + 0.5 && a.bottom <= b.bottom + 0.5 && a.top >= b.top - 0.5; })(e.querySelector('span')) })), inf: r(inf), txt: document.getElementById('dv6').innerText, st: window.__dv6.st(), pick: window.__dv6.pick() }; });
      const ok = f => !!f && f.box[0] >= -0.5 && f.box[2] <= f.vw + 0.5 && f.box[3] <= f.vh + 0.5 && f.its.length >= 7 && f.its.every(q => q.sp && q.r[3] - q.r[1] >= 24 && q.r[0] >= f.gear[0] - 0.5 && q.r[2] <= f.gear[2] + 0.5) && f.inf[3] <= f.gear[3] + 0.5;
      const f0 = await fit(); if (btn) { await p.click('[data-g="s4"]'); await T.wait(300); } const f1 = await fit(); if (btn) { await p.click('[data-g="s2"]'); await p.click('[data-g="g1"]'); await T.wait(400); } const f2 = await fit(); if (SHOTS) await p.screenshot({ path: OUT + '/volna5-' + key + '-' + lang + '-veshi.png' });
      ck(tag + VIEWS[key].name + ' ' + lang + ': «Клюшка и краги» открывается из настроек, список и подпись влезают, вид от первого лица идёт', !!btn && ok(f0) && ok(f1) && ok(f2) && f0.st.deep && !f0.st.err, { btn: !!btn, f0: f0 && { box: f0.box, gear: f0.gear, inf: f0.inf, bad: f0.its.filter(q => !q.sp).length }, f1: ok(f1), f2: f2 && { inf: f2.inf, gear: f2.gear } });
      ck(tag + VIEWS[key].name + ' ' + lang + ': закрытую клюшку можно примерить, но не надеть; открытые надеваются и видны в настройках', !!f1 && f1.st.try.indexOf('s4') === 0 && f1.pick[0] !== 's4' && !!f2 && f2.pick.join() === 's2,g1' && f2.st.try === 's2g1', { f1: f1 && [f1.st.try, f1.pick], f2: f2 && [f2.st.try, f2.pick] });
      if (lang === 'en') ck(tag + VIEWS[key].name + ' en: на экране вещей и в строке настроек нет русских букв', !!f2 && !CYR.test(f0.txt + f1.txt + f2.txt + bt), (f0 ? f0.txt + f1.txt + f2.txt + bt : '').split('\n').filter(l => CYR.test(l)).slice(0, 4));
      if (btn) { await p.click('#dv6x'); await T.wait(400); } const aft = await T.G(() => ({ dv6: !!document.getElementById('dv6'), gl: (document.querySelector('.dive-gl') || { style: {} }).style.visibility || '', row: (document.querySelector('[data-act="dv6gear"]') || {}).innerText || '' }));
      ck(tag + VIEWS[key].name + ' ' + lang + ': экран вещей закрывается обратно в настройки, строка показывает надетое, ошибок нет', !aft.dv6 && aft.row.length > 10 && !CYR.test(lang === 'en' ? aft.row : '') && !T.errs.length, { aft, errs: T.errs }); await T.close(); }
    { const T = await open(br, { view: VIEWS.phone, state: { dive: false } }); await T.p.click('[data-act="settings"]').catch(() => {}); await T.wait(300); const b = await T.p.$('[data-act="dv6gear"]'); ck(tag + 'нырок выключен: строки вещей в настройках нет', !b); await T.close(); }
  }

  // --- вывески на бортах
  if (has('ads')) { const BADW = /ставк|букмек|казино|пиво|водк|вино|энергет|bet|casino|beer|vodka|wine|energy|poker/i;
    for (const lang of ['ru', 'en']) { const T = await open(br, { view: VIEWS.phone, state: { lang } }); await T.start(3); await T.freeze(); await T.aim(10, 200); await T.deep(); await T.wait(700);
      const a = await T.G(() => ({ w5: window.__dive.w5(), ads: window.__dv6.ads(), tbl: window.__dv6.adsTable, bl: window.__dive.bl() })), txt = a.tbl.signs.map(q => q.ru + ' ' + q.en).join(' '), side = a.tbl.places.filter(q => q[0] === 'R' || q[0] === 'L').map(q => q[0] + q[1]).sort().join();
      if (SHOTS) await T.shot('volna5-vyveski-' + lang);
      ck(tag + lang + ': вывески стоят на бортах модели арены: на боковых бортах те же места, что у рекламы в виде сверху (справа 190, 440, 690, слева 190), и торец за воротами', a.w5.ads >= a.tbl.signs.length && !!a.ads && side === 'L190,R190,R440,R690' && a.tbl.places.every(q => q[2] < a.tbl.signs.length) && !a.bl.err && !T.errs.length, { w5: a.w5, side, errs: T.errs });
      ck(tag + lang + ': на вывесках нет ставок, алкоголя и энергетиков; английские подписи без русских букв, без длинного тире', !BADW.test(txt) && a.tbl.signs.every(q => !CYR.test(q.en) && q.ru && q.en) && txt.indexOf('\u2014') < 0, txt);
      // содержимое меняется одной таблицей: строка таблицы поменялась, вывески собраны заново
      const k0 = a.w5.adk; await T.G(() => { window.__dv6.adsTable.signs[1].ru = 'ПРОВЕРКА'; window.__dv6.adsTable.signs[1].en = 'CHECK'; window.__dv6.adsReset(); }); await T.wait(600); const k1 = (await T.G(() => window.__dive.w5())).adk;
      ck(tag + lang + ': вывеска меняется одной строкой таблицы (слой собрал вывески заново), ошибок нет', k0 !== k1 && !!k1 && !(await T.stat()).err, { k0, k1 }); await T.allUp(); await T.close(); }
    { const T = await open(br, { view: VIEWS.phone, state: {} }); await T.G(() => window.__dive.night(true)); await T.wait(600); for (let i = 0; i < 30 && !(await T.G(() => !!window.__mvp.g() && !!document.getElementById('rink'))); i++) { const b = await T.p.$('[data-act="go"]'); if (b) await b.click().catch(() => {}); await T.wait(150); }
      await T.box(); await T.wait(500); await T.aim(10, 200); const dp = await T.deep(); await T.wait(500); const w = await T.G(() => window.__dive.w5()); ck(tag + 'ночной каток: вывесок нет (это двор), нырок идёт', dp && w.ads === 0 && w.adk === '', w); await T.allUp(); await T.close(); }
  }

  // --- «Холодная голова»: три упражнения
  if (has('ex')) {
    for (const key of KEYS) for (const lang of ['ru', 'en']) { const T = await open(br, { view: VIEWS[key], state: { lang } }), p = T.p; await T.G(() => window.__yard.go()); await T.wait(800); const s0 = await seas(T);
      await T.G(() => { window.__rn5 = 0; const r = Math.random; Math.random = function () { window.__rn5++; return r(); }; });
      await p.click('#ydhead'); await T.wait(700);
      const fit = () => T.G(() => { const r = e => { if (!e) return null; const q = e.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom]; }, c = document.getElementById('dv6card'), box = document.getElementById('dv6box'), t = document.getElementById('dv6t');
        return { vw: innerWidth, vh: innerHeight, box: r(box), card: c && !c.hidden ? { sh: c.scrollHeight, ch: c.clientHeight, sw: c.scrollWidth, cw: c.clientWidth } : null, bs: [].slice.call(document.querySelectorAll('#dv6card .btn')).map(r), tw: [t.scrollWidth, t.clientWidth], txt: document.getElementById('dv6').innerText, st: window.__dv6.st() }; });
      const fok = f => !!f && f.box[0] >= -0.5 && f.box[2] <= f.vw + 0.5 && f.box[3] <= f.vh + 0.5 && Math.abs((f.box[3] - f.box[1]) / (f.box[2] - f.box[0]) - 500 / 320) < 0.02 && f.tw[0] <= f.tw[1] + 1 && (!f.card || (f.card.sh <= f.card.ch + 1 && f.card.sw <= f.card.cw + 1 && f.bs.every(b => b[0] >= f.box[0] - 0.5 && b[2] <= f.box[2] + 0.5 && b[3] <= f.box[3] + 0.5 && b[3] - b[1] >= 40)));
      const st = () => T.G(() => window.__dv6.st()), step = (n, nd) => T.G(([n, nd]) => window.__dv6.step(n, nd), [n, !!nd]), txts = [];
      const f0 = await fit(); txts.push(f0.txt); if (SHOTS) await p.screenshot({ path: OUT + '/volna5-' + key + '-' + lang + '-golova-menu.png' });
      ck(tag + VIEWS[key].name + ' ' + lang + ': «Холодная голова» открывается со двора, карточка с тремя упражнениями влезает', f0.st && f0.st.card === 'menu' && f0.bs.length === 4 && fok(f0), { st: f0.st && f0.st.card, card: f0.card, bs: f0.bs.length, box: f0.box });
      // дышим: пять длинных выдохов (свои шаги, 60 в секунду)
      await p.click('[data-d="ex:breath"]'); await T.wait(300); await T.G(() => window.__dv6.manual(true)); await step(80); const b0 = await st(); let bn = [];
      for (let i = 0; i < 5; i++) { await T.G(() => window.__dv6.down()); await step(90); if (i === 0) { txts.push((await fit()).txt); if (SHOTS) await p.screenshot({ path: OUT + '/volna5-' + key + '-' + lang + '-dyshim.png' }); } await step(95); await T.G(() => window.__dv6.up()); bn.push((await st()).q.n); await step(185); }
      await step(120); const b1 = await st(), fb = await fit(); txts.push(fb.txt);
      ck(tag + VIEWS[key].name + ' ' + lang + ': «Дышим»: пять выдохов по три секунды, голова остывает с горячей до холодной, итог влезает; идёт от 30 до 60 секунд', b0.q.ex === 'breath' && b0.q.heat > 0.8 && bn.join() === '1,2,3,4,5' && b1.card === 'end' && b1.q.heat <= 0.11 && b1.q.T >= 29.5 && b1.q.T <= 60 && fok(fb) && b1.deep && !b1.err, { b0: b0.q, bn, b1: b1.q, card: b1.card });
      // перезагрузка: промах, движение, выдох, слово
      await T.G(() => window.__dv6.manual(false)); await p.click('[data-d="menu"]'); await T.wait(200); await p.click('[data-d="ex:reset"]'); await T.wait(200); await T.G(() => window.__dv6.manual(true)); let rs = [], word = '';
      for (let i = 0; i < 5; i++) { for (let k = 0; k < 60 && (await st()).q.ph !== 'move'; k++) await step(10); const m = await st(); await step(30); await T.G(() => window.__dv6.down()); await step(1); await T.G(() => window.__dv6.up()); const o = await st(); await T.G(() => window.__dv6.down()); await step(90); const w = await st(); if (i === 0) { txts.push((await fit()).txt); if (SHOTS) await p.screenshot({ path: OUT + '/volna5-' + key + '-' + lang + '-reset.png' }); } await T.G(() => window.__dv6.up()); await step(2); const r = await st(); if (i === 0) { word = r.q.word; txts.push((await fit()).txt); } rs.push([m.q.ph, m.q.heat > 0.7, o.q.ph, w.q.ph, r.q.ph, r.q.heat < 0.2, r.q.n].join(':')); await step(120); }
      await step(30); const r1 = await st(), fr = await fit(); txts.push(fr.txt);
      ck(tag + VIEWS[key].name + ' ' + lang + ': «Перезагрузка»: после промаха голова горячая; стук клюшкой, выдох, своё слово игрока: голова холодная; пять раз, итог влезает; от 30 до 60 секунд', rs.every((q, i) => q === 'move:true:out:word:rest:true:' + (i + 1)) && word === (lang === 'en' ? 'HERE!' : 'ЗДЕСЬ!') && r1.card === 'end' && r1.q.best > 1 && r1.q.T >= 29.5 && r1.q.T <= 60 && fok(fr) && !r1.err, { rs, word, card: r1.card, T: r1.q.T, best: r1.q.best });
      // критик: идёт в настоящем времени (мысли летят по часам слоя); на остальных экранах только первый круг
      await T.G(() => window.__dv6.manual(false)); await p.click('[data-d="menu"]'); await T.wait(200); await p.click('[data-d="ex:critic"]'); const full = key === 'phone' && lang === 'ru', need = full ? 6 : 1; let cn = 0, ok = true;
      for (let i = 0; i < need && ok; i++) { ok = await T.until(() => { const s = window.__dv6.st(); return s.q.ph === 'run' && s.q.critN > s.q.off; }, 12000); if (i === 0) { txts.push((await fit()).txt); if (SHOTS) await p.screenshot({ path: OUT + '/volna5-' + key + '-' + lang + '-kritik.png' }); } await T.G(() => window.__dv6.down()); ok = ok && await T.until(n => { const s = window.__dv6.st(); return s.q.n > n; }, 8000, cn); cn = (await st()).q.n; if (i === 0) txts.push((await fit()).txt); await T.G(() => window.__dv6.up()); await T.wait(300); }
      const rn = await T.G(() => window.__rn5);   /* счётчик читается, пока упражнение на экране: двор после выхода берёт свои числа на снег */
      if (full) { await T.until(() => window.__dv6.st().card === 'end', 6000); } const c1 = await st(), fc = await fit(); txts.push(fc.txt);
      ck(tag + VIEWS[key].name + ' ' + lang + ': «Критик, на трибуну»: мысли прилетают, выдох отправляет их к человеку с блокнотом' + (full ? '; шесть раз, итог влезает, от 30 до 60 секунд' : ''), ok && cn >= need && c1.q.off >= need && (!full || (c1.card === 'end' && c1.q.T >= 29.5 && c1.q.T <= 60 && c1.q.heat < 0.2)) && fok(fc) && c1.deep && !c1.err, { ok, cn, c1 });
      if (lang === 'en') ck(tag + VIEWS[key].name + ' en: в «Холодной голове» нет русских букв', !CYR.test(txts.join('\n')) && (await T.G(() => window.__dv6.texts().filter(q => /[А-Яа-яЁё]/.test(q[1])).map(q => q[0]))).length === 0, txts.join('\n').split('\n').filter(l => CYR.test(l)).slice(0, 5));
      if (!(await st()).card) { await p.click('#dv6x'); await T.wait(200); } await p.click('[data-d="exit"]'); await T.wait(800); const s1 = await seas(T), end = await T.G(() => ({ yard: !!document.querySelector('.ydov'), row: !!document.getElementById('ydhead'), dv6: !!document.getElementById('dv6'), gl: (document.querySelector('.dive-gl') || { style: {} }).style.visibility || '' }));
      ck(tag + VIEWS[key].name + ' ' + lang + ': упражнения ничего не дают и не берут: сохранение сезона то же, случайных чисел страницы не взято, выход ведёт во двор, ошибок нет', s0 === s1 && rn === 0 && end.yard && end.row && !end.dv6 && !T.errs.length, { same: s0 === s1, rn, end, errs: T.errs }); await T.close(); }
  }

  // --- строка двора с четырьмя кнопками
  if (has('row')) for (const key of KEYS) for (const lang of ['ru', 'en']) { const T = await open(br, { view: VIEWS[key], state: { lang } }); await T.G(() => window.__yard.go()); await T.wait(800);
    const r = await T.G(() => { const bar = document.querySelector('.ydbar--dvn'), m = document.getElementById('ydmount').getBoundingClientRect(), bs = [].slice.call(bar.querySelectorAll('button')); return { vw: innerWidth, vh: innerHeight, mount: [m.left, m.top, m.right, m.bottom], bs: bs.map(b => { const q = b.getBoundingClientRect(), k = [].slice.call(b.children).map(c => { const a = c.getBoundingClientRect(); return a.left >= q.left - 0.5 && a.right <= q.right + 0.5 && a.top >= q.top - 0.5 && a.bottom <= q.bottom + 0.5 && c.scrollWidth <= c.clientWidth + 1; }); return { id: b.id, r: [q.left, q.top, q.right, q.bottom], in: k.every(Boolean), t: b.innerText.replace(/\s+/g, ' ') }; }) }; });
    if (SHOTS) await T.p.screenshot({ path: OUT + '/volna5-' + key + '-' + lang + '-dvor.png' });
    ck(tag + VIEWS[key].name + ' ' + lang + ': строка под двором: четыре кнопки в одну строку на экране, подписи не обрезаны, кнопки не ниже 44 точек, двор той же ширины, что был, и не уезжает за верх экрана', r.bs.length === 4 && r.bs.map(b => b.id).join() === 'ydnight,yddaily,ydpost,ydhead' && r.bs.every(b => b.in && b.r[0] >= -0.5 && b.r[2] <= r.vw + 0.5 && b.r[3] <= r.vh + 0.5 && b.r[3] - b.r[1] >= 43.5) && r.mount[2] - r.mount[0] >= (key === 'small' ? 323.5 : key === 'phone' ? 389.5 : 429.5) && r.mount[1] >= -0.5 && (lang !== 'en' || !CYR.test(r.bs.map(b => b.t).join(' '))), r); await T.close(); }

  // --- руки Б и кнопка «Характер»; верх кадра на Школе и катке Деда
  if (has('hb')) { for (const key of ['phone', 'small']) { const T = await open(br, { view: VIEWS[key], state: { dvHands: 1 } }); await T.start(3); await T.freeze(); await T.G(() => { const g = window.__mvp.g(); g.core = 1; g.coreT = 0; }); await T.aim(10, 200); await T.deep(); await T.wait(900);
      const clip = await rinkClip(T, 264, 420, 316, 453), dark = 'r < 75 && g < 80 && b < 110', a = await pix(T, clip, dark); if (SHOTS) await T.shot('volna5-ruki-b-' + key);
      await T.G(() => { window.__dive.opt('hbYaw', 0); window.__dive.opt('hbK', 1); }); await T.wait(700); const b = await pix(T, clip, dark), w = await T.G(() => [window.__dive.w5(), window.__dive.bl()]);
      ck(tag + VIEWS[key].name + ': руки Б не лежат под кнопкой «Характер» (рамка кнопки заметно светлее, чем при прежнем положении рук: краги под ней нет)', w[1].hands === 1 && a.lum - b.lum >= 12, { now: a.lum, was: b.lum, n: [a.n, b.n] }); await T.allUp(); await T.close(); }
    for (const ar of ['shkola', 'ded']) { const T = await open(br, { view: VIEWS.phone, state: {} }); await T.start(1); await T.G(a => { window.__mvp.g().pl2Ar = a; }, ar); await T.freeze(); await T.aim(10, 200); await T.deep(); await T.wait(900);
      const clip = await rinkClip(T, 0, 0, 320, 70), q = await pix(T, clip, 'r + g + b < 150'), bl = await T.G(() => window.__dive.bl()); if (SHOTS) await T.shot('volna5-verh-' + ar);
      ck(tag + 'арена «' + ar + '»: верх кадра в нырке не тёмный (средняя яркость верхней полосы и доля тёмных точек)', bl.model === ar && !bl.err && q.lum >= (ar === 'shkola' ? 92 : 70) && q.n <= q.all * 0.12, { lum: q.lum, dark: q.n / q.all, model: bl.model }); await T.allUp(); await T.close(); } }

  // --- закон нырка с надетыми вещами: матч, ночной каток, 3 на 3
  if (has('law')) { const F = +process.env.W5F || 6000, GEAR = () => { window.__dv6.force('s2', 'g5'); }, stt = {};
    const cmp = (x, y) => { for (let i = 0; i < Math.max(x.snap.length, y.snap.length); i++) if (JSON.stringify(x.snap[i]) !== JSON.stringify(y.snap[i])) return 'состояние расходится с кадра ' + (x.snap[i] || y.snap[i])[0] + ': ' + JSON.stringify(x.snap[i]).slice(0, 300) + ' / ' + JSON.stringify(y.snap[i]).slice(0, 300);
      for (let i = 0; i < Math.max(x.log.length, y.log.length); i++) if (x.log[i] !== y.log[i]) return 'журнал расходится, строка ' + i + ': ' + x.log[i] + ' / ' + y.log[i]; return x.save !== y.save ? 'сохранение расходится' : x.rnd !== y.rnd ? 'разное число случайных чисел' : (x.score || '') !== (y.score || '') ? 'счёт расходится' : ''; };
    { const a = await detRun(br, false, F, 3, { state: stt, pre: GEAR }), c = await detRun(br, true, F, 3, { state: stt, pre: GEAR }), d = await detRun(br, true, F, 3, { state: stt });
      ck(tag + 'тот же ввод, матч 3 с надетыми вещами: с нырком были нырки, вещи надеты (клубная клюшка в полоску, краги с золотом), ошибок нет', c.dives >= 3 && !!c.w5 && c.w5.pal.indexOf('s2g5') > 0 && c.w5.hst === 2 && c.w5.ads > 0 && !c.derr && !c.errs.length && !!d.w5 && d.w5.pal.indexOf('s2g5') < 0, { dives: c.dives, w5: c.w5, d: d.w5, err: c.derr, errs: c.errs });
      ck(tag + 'тот же ввод, матч 3: с нырком и вещами то же, что без нырка (счёт, журнал, состояние, случайные числа, сохранение)', cmp(a, c) === '', cmp(a, c));
      ck(tag + 'тот же ввод, матч 3: с вещами и без вещей то же самое (вещи только внешний вид)', cmp(c, d) === '', cmp(c, d)); }
    { const a = await detRun(br, false, Math.min(F, 4000), 0, { night: true, state: stt, pre: GEAR }), c = await detRun(br, true, Math.min(F, 4000), 0, { night: true, state: stt, pre: GEAR });
      ck(tag + 'тот же ввод, ночной каток с надетыми вещами: с нырком и без то же самое; нырки были, вывесок на катке нет, ошибок нет', cmp(a, c) === '' && c.dives >= 2 && !!c.w5 && c.w5.pal.indexOf('s2g5') > 0 && c.w5.ads === 0 && !c.derr && !c.errs.length, { cmp: cmp(a, c), dives: c.dives, w5: c.w5, err: c.derr, errs: c.errs }); }
    { const a = await r3Law(br, false, Math.min(F, 4000), GEAR), c = await r3Law(br, true, Math.min(F, 4000), GEAR);
      ck(tag + 'тот же ввод, 3 на 3 с надетыми вещами: с нырком и без то же самое; нырки были, вещи надеты, ошибок нет', cmp(a, c) === '' && c.st.deep >= 2 && !!c.w5 && c.w5.pal.indexOf('s2g5') > 0 && !c.derr && !c.errs.length, { cmp: cmp(a, c), st: c.st, w5: c.w5, err: c.derr, errs: c.errs }); }
  }
}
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
    if (ONLY.indexOf('w2b') >= 0) await wave2b(br);
    if (ONLY.indexOf('w3') >= 0) await wave3(br);
    if (ONLY.indexOf('w4a') >= 0) await wave4a(br);
    if (ONLY.indexOf('w4b') >= 0) await wave4b(br);
    if (ONLY.indexOf('w5') >= 0) await wave5(br);
    if (SHOTS) await shots(br);
  } catch (e) { fail++; console.log('FAIL проверка оборвалась :: ' + (e && e.stack || e)); }
  await br.close();
  console.log(fail ? 'НЫРОК: НЕ ПРОШЛО ' + fail + ' из ' + n : 'НЫРОК: ВСЁ В ПОРЯДКЕ (' + n + ' проверок)');
  process.exit(fail ? 1 : 0);
})();
