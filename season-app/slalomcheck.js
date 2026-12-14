// Проверка слалома: node slalomcheck.js [заездов]. Боты едут без рисования, потом живой экран песочницы minigames/slalom.html: палец, тап, рекорд.
// Снимки: SLALOM_OUT=папка node slalomcheck.js (утро и ночь, два пейзажа, правило, итог)
const { chromium } = require('playwright'); const D = __dirname; const N = +process.argv[2] || 300; const OUT = process.env.SLALOM_OUT || '';
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2 });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const url = 'file://' + D + '/minigames/slalom.html'; await p.goto(url); await p.waitForTimeout(500);
  const checks = []; const ck = (n, ok, d) => checks.push([ok, n, d]); const shot = async n => { if (OUT) await p.screenshot({ path: OUT + '/' + n + '.png' }); };
  // 1. боты без рисования
  const sim = await p.evaluate(n => ({ avg: __slalom.sim(n, 'avg', 21), strong: __slalom.sim(n, 'strong', 22), perfect: __slalom.sim(40, 'perfect', 23), nojump: __slalom.sim(40, 'nojump', 24), still: __slalom.sim(60, 'still', 25) }), N);
  const f = r => 'среднее ' + r.avg + ' с, медиана ' + r.med + ', от ' + r.min + ' до ' + r.max + ', 90% короче ' + r.p90 + ' с';
  ck('ни один заезд не завис', sim.avg.hung + sim.strong.hung + sim.perfect.hung + sim.still.hung === 0, 'зависло ' + (sim.avg.hung + sim.strong.hung + sim.perfect.hung + sim.still.hung));
  ck('средний игрок: заезд в среднем 60-90 секунд', sim.avg.avg >= 60 && sim.avg.avg <= 90, f(sim.avg));
  ck('очень сильный игрок: в среднем не дольше 3 минут, 90% заездов до 3:15', sim.strong.avg <= 180 && sim.strong.p90 <= 195, f(sim.strong));
  ck('сильный едет заметно дольше среднего', sim.strong.avg > sim.avg.avg * 1.5, sim.avg.avg + ' -> ' + sim.strong.avg);
  ck('бот без зевков и с мгновенной реакцией тоже не едет бесконечно (до 7 минут)', sim.perfect.max <= 420, f(sim.perfect));
  ck('стоять на месте нельзя: заезд короче 45 секунд', sim.still.avg < 45, f(sim.still));
  ck('прыжок работает: низкие помехи берутся прыжком', sim.avg.jumped > N && sim.strong.jumped > N, 'перепрыгнуто ' + sim.avg.jumped + ' и ' + sim.strong.jumped);
  ck('объезд работает: помехи объезжаются', sim.avg.dodged > N * 20, 'объехано ' + sim.avg.dodged);
  ck('прыжок нужен: бот без прыжка бьётся о трещины', sim.nojump.jumped === 0 && sim.nojump.by.crack > 0, 'удары: ' + JSON.stringify(sim.nojump.by));
  ck('бьются обо все виды помех (все появляются)', ['branch', 'crack', 'drift', 'hole', 'fisher', 'sled', 'dog'].every(k => sim.avg.by[k] > 0), JSON.stringify(sim.avg.by));
  ck('шайбы собираются', sim.avg.coins > 10, 'в среднем ' + sim.avg.coins + ' за заезд');
  // 2. точные случаи на одном шаге: прыжок, объезд, жизни, очки
  const unit = await p.evaluate(() => { const S = __slalom, out = {}; const mk = () => { const a = S.make({ seed: 1 }); a.next = 1e9; return a; }; const run = (a, sec, each) => { for (let i = 0; i < sec * 60; i++) { if (each) each(a, i); S.step(a, 1 / 60); } };
    let a = mk(); a.objs.push({ k: 'branch', x: 0, z: 8, hw: 0.22, low: 1, vx: 0 }); run(a, 1.5); out.branchHit = a.hits;
    a = mk(); a.objs.push({ k: 'branch', x: 0, z: 8, hw: 0.22, low: 1, vx: 0 }); run(a, 1.5, (a, i) => { if (a.objs[0] && a.objs[0].z < 4) S.jump(a); }); out.branchJump = a.hits; out.jumped = a.st.jumped;
    a = mk(); a.objs.push({ k: 'drift', x: 0, z: 8, hw: 0.19, low: 0, vx: 0 }); run(a, 1.5, (a, i) => { if (a.objs[0] && a.objs[0].z < 4) S.jump(a); }); out.driftJump = a.hits;
    a = mk(); a.objs.push({ k: 'drift', x: 0, z: 14, hw: 0.19, low: 0, vx: 0 }); a.tx = 0.6; run(a, 2); out.driftDodge = a.hits; out.x = a.x;
    a = mk(); a.objs.push({ k: 'coin', x: 0, z: 6, hw: 0.1 }); a.objs.push({ k: 'coin', x: 0.8, z: 6, hw: 0.1 }); run(a, 1); out.coins = a.coins;
    a = mk(); for (let i = 0; i < 4; i++) a.objs.push({ k: 'hole', x: 0, z: 10 + i * 60, hw: 0.18, low: 0, vx: 0 }); run(a, 30); out.lives = a.lives; out.ph = a.ph; out.hits = a.hits; const r = S.result(a, 0); out.res = r;
    a = mk(); run(a, 20); out.clean = S.result(a, 1e9); return out; });
  ck('ветка без прыжка: удар', unit.branchHit === 1, 'ударов ' + unit.branchHit);
  ck('ветка с прыжком: чисто', unit.branchJump === 0 && unit.jumped === 1, 'ударов ' + unit.branchJump);
  ck('сугроб прыжком не берётся', unit.driftJump === 1, 'ударов ' + unit.driftJump);
  ck('сугроб объезжается', unit.driftDodge === 0 && unit.x > 0.5, 'ударов ' + unit.driftDodge);
  ck('шайба на пути собрана, в стороне нет', unit.coins === 1, 'шайб ' + unit.coins);
  ck('три удара: жизни кончились, заезд окончен', unit.lives === 0 && unit.ph === 'end' && unit.hits === 3, JSON.stringify([unit.lives, unit.ph, unit.hits]));
  ck('очки = дальность + шайбы x 5 + бонус за чистые отрезки', unit.res.score === unit.res.dist + unit.res.coins * 5 + unit.res.bonus && unit.clean.bonus === unit.clean.cleanParts * 10 && unit.clean.cleanParts >= 2 && unit.clean.clean === true && unit.clean.rec === false, JSON.stringify(unit.clean));
  // 3. живой экран: правило перед первым заездом, палец ведёт, тап прыгает
  await shot('sl_menu');
  await p.tap('#go'); await p.waitForTimeout(400); const st0 = await p.evaluate(() => ({ ph: __run.view.ph, play: __run.state().ph })); ck('перед первым заездом показано правило', st0.ph === 'rule' && st0.play === 'wait', JSON.stringify(st0)); await shot('sl_rule');
  const box = await (await p.$('#slalom')).boundingBox(); ck('холст целиком на экране 390x844', box.x >= 0 && box.y >= 0 && box.x + box.width <= 390.5 && box.y + box.height <= 844.5 && box.width >= 300, JSON.stringify(box));
  await p.touchscreen.tap(195, 500); await p.waitForTimeout(1500); const st1 = await p.evaluate(() => { const a = __run.state(); a.next = 1e9; a.objs.length = 0; return a.ph; }); ck('после правила заезд пошёл', st1 === 'play', st1);
  const cdp = await c.newCDPSession(p); const T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((q, i) => ({ x: q[0], y: q[1], id: i + 1 })) });
  await T('touchStart', [[195, 600]]); for (let i = 1; i <= 8; i++) { await T('touchMove', [[195 + i * 12, 600]]); await p.waitForTimeout(16); } await p.waitForTimeout(350);
  const right = await p.evaluate(() => __run.state().x); ck('палец вправо: герой едет вправо', right > 0.4, right.toFixed(2));
  for (let i = 1; i <= 16; i++) { await T('touchMove', [[291 - i * 12, 600]]); await p.waitForTimeout(16); } await p.waitForTimeout(400);
  const left = await p.evaluate(() => ({ x: __run.state().x, j: __run.state().st.jumps })); ck('палец влево: герой едет влево, прыжка от ведения нет', left.x < -0.3 && left.j === 0, JSON.stringify(left));
  await T('touchStart', [[99, 600], [300, 400]]); await p.waitForTimeout(60); const j2 = await p.evaluate(() => __run.state().st.jumps); ck('второй палец: прыжок, пока первый ведёт', j2 === 1, 'прыжков ' + j2);
  await T('touchEnd', []); await p.waitForTimeout(900);
  await p.touchscreen.tap(200, 500); await p.waitForTimeout(120); const j3 = await p.evaluate(() => ({ j: __run.state().st.jumps, jt: __run.state().jt, x: __run.state().x })); ck('короткий тап: прыжок, герой при этом не уезжает', j3.j === 2 && j3.jt >= 0 && Math.abs(j3.x - left.x) < 0.15, JSON.stringify(j3));
  // 4. до конца: бот доезжает, рекорд пишется и остаётся после перезагрузки
  await p.evaluate(() => { __sandbox.back(); __sandbox.S.rec = 0; __sandbox.save(); __sandbox.start({ bot: 'avg', seed: 77 }); for (let i = 0; i < 60 * 600 && __run.state().ph !== 'end'; i++) __run.tick(1 / 60); for (let i = 0; i < 70; i++) __run.tick(1 / 60); });
  const end = await p.evaluate(() => ({ ph: __run.state().ph, dist: Math.floor(__run.state().dist), lives: __run.state().lives })); ck('заезд бота на экране дошёл до конца', end.ph === 'end' && end.lives === 0 && end.dist > 100, JSON.stringify(end)); await shot('sl_end');
  await p.touchscreen.tap(195, 500); await p.waitForTimeout(300); const res = await p.evaluate(() => ({ last: window.__last, rec: JSON.parse(localStorage.getItem('ce-slalom-sandbox')).rec, menu: !document.body.classList.contains('play'), txt: document.getElementById('rec').textContent }));
  ck('вход отдаёт итог: очки, дальность, шайбы, удары', !!res.last && res.last.dist === end.dist && res.last.hits === 3 && res.last.clean === false && res.last.score >= res.last.dist && res.last.rec === true, JSON.stringify(res.last));
  ck('рекорд дальности записан и показан', res.rec === end.dist && res.menu && res.txt === end.dist + ' М', JSON.stringify([res.rec, res.txt]));
  await p.reload(); await p.waitForTimeout(400); ck('рекорд на месте после перезагрузки', (await p.innerText('#rec')) === end.dist + ' М', await p.innerText('#rec'));
  await p.evaluate(() => { __sandbox.start({ bot: 'still', seed: 3 }); for (let i = 0; i < 60 * 200 && __run.state().ph !== 'end'; i++) __run.tick(1 / 60); for (let i = 0; i < 70; i++) __run.tick(1 / 60); __run.finish(); });
  const res2 = await p.evaluate(() => ({ last: window.__last, rec: JSON.parse(localStorage.getItem('ce-slalom-sandbox')).rec })); ck('короткий заезд рекорд не затирает, правило второй раз не показано', res2.rec === end.dist && res2.last.rec === false, JSON.stringify(res2));
  // 5. все пейзажи и времена суток рисуются без ошибок, текст без длинного тире
  const all = await p.evaluate(() => { let n = 0; for (let d = 0; d < 7; d++) for (const t of __slalom.tods) { __sandbox.back(); __sandbox.start({ day: d, tod: t, bot: 'perfect', seed: d + 1 }); for (let i = 0; i < 240; i++) __run.tick(1 / 60); n++; } __sandbox.back(); return n; });
  ck('7 пейзажей x 4 времени суток рисуются', all === 28 && errs.length === 0, all + ' видов');
  const fs = require('fs'); const src = fs.readFileSync(D + '/slalom-next.js', 'utf8') + fs.readFileSync(D + '/minigames/slalom.html', 'utf8'); ck('в текстах нет длинного тире', !src.includes(String.fromCharCode(8212)), '');
  if (OUT) for (const [d, t, sec] of [[1, 'morning', 52], [1, 'night', 52], [3, 'morning', 40], [3, 'night', 40], [5, 'night', 47], [4, 'night', 30], [6, 'day', 55], [0, 'evening', 20], [2, 'day', 33]]) {
    await p.evaluate(([d, t, sec]) => { __sandbox.back(); __sandbox.S.rec = 640; __sandbox.start({ day: d, tod: t, bot: 'perfect', seed: 7 + d }); for (let i = 0; i < sec * 60 + 80; i++) __run.tick(1 / 60); }, [d, t, sec]); await shot('sl_' + d + '_' + t); }
  ck('ошибок в игре нет', errs.length === 0, errs.join(' | '));
  let fail = 0; for (const [ok, n, d] of checks) { if (!ok) fail++; console.log((ok ? 'ok   ' : 'FAIL ') + n + (d ? '  [' + d + ']' : '')); }
  console.log(fail ? 'FAIL: ' + fail : 'PASS: слалом работает (' + checks.length + ' проверок, по ' + N + ' заездов ботов)'); await b.close(); process.exit(fail ? 1 : 0);
})();
