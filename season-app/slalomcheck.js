// Проверка слалома: node slalomcheck.js [заездов]. Боты едут без рисования, потом точные случаи по одной механике, потом живой экран песочницы minigames/slalom.html: палец, касание (прыжок сразу), тап-тап (трюк), включатель призрака, рекорд.
// Снимки: SLALOM_OUT=папка node slalomcheck.js (участки трассы, погода, погоня, трамплин и трюк, падения, призрак, итог, правило, все семь видов)
const { chromium } = require('playwright'); const D = __dirname; const N = +process.argv[2] || 300; const OUT = process.env.SLALOM_OUT || '';
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2 });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const url = 'file://' + D + '/minigames/slalom.html'; await p.goto(url); await p.waitForTimeout(500);
  const checks = []; const ck = (n, ok, d) => checks.push([ok, n, d]); const shot = async n => { if (OUT) await p.screenshot({ path: OUT + '/' + n + '.png' }); };
  await p.evaluate(() => { localStorage.clear(); const S = __sandbox.S; S.rec = 0; S.rule = 0; S.ghost = ''; S.ghostOn = 1; S.friend = ''; S.badges = []; S.daily = 0; S.lang = 'ru'; S.day = -1; S.tod = ''; __sandbox.save(); __sandbox.menu(); });

  // 1. боты без рисования
  const sim = await p.evaluate(n => ({ avg: __slalom.sim(n, 'avg', 21), strong: __slalom.sim(n, 'strong', 22), perfect: __slalom.sim(40, 'perfect', 23), nojump: __slalom.sim(40, 'nojump', 24), still: __slalom.sim(60, 'still', 25) }), N);
  const f = r => 'среднее ' + r.avg + ' с, медиана ' + r.med + ', от ' + r.min + ' до ' + r.max + ', 90% короче ' + r.p90 + ' с';
  const hung = sim.avg.hung + sim.strong.hung + sim.perfect.hung + sim.still.hung + sim.nojump.hung;
  ck('ни один заезд не завис', hung === 0, 'зависло ' + hung);
  ck('средний игрок: заезд в среднем 100-140 секунд (сложность смягчена: чиловый заезд)', sim.avg.avg >= 100 && sim.avg.avg <= 140, f(sim.avg));
  ck('очень сильный игрок: в среднем не дольше 4 минут, 90% заездов до 4:30 (к концу всё равно трудно)', sim.strong.avg <= 240 && sim.strong.p90 <= 270, f(sim.strong));
  ck('сильный едет заметно дольше среднего', sim.strong.avg > sim.avg.avg * 1.5, sim.avg.avg + ' -> ' + sim.strong.avg);
  ck('бот без зевков и с мгновенной реакцией тоже не едет бесконечно (до 7 минут)', sim.perfect.max <= 420, f(sim.perfect));
  ck('стоять на месте нельзя: заезд короче 45 секунд', sim.still.avg < 45, f(sim.still));
  ck('прыжок работает: низкие помехи берутся прыжком', sim.avg.jumped > N && sim.strong.jumped > N, 'перепрыгнуто ' + sim.avg.jumped + ' и ' + sim.strong.jumped);
  ck('объезд работает: помехи объезжаются', sim.avg.dodged > N * 20, 'объехано ' + sim.avg.dodged);
  ck('прыжок нужен: бот без прыжка бьётся о трещины, и о трещины во всю ширину тоже', sim.nojump.jumped === 0 && sim.nojump.by.crack > 0 && sim.nojump.by.crackfull > 0, 'удары: ' + JSON.stringify(sim.nojump.by));
  ck('бьются обо все виды помех (все появляются)', ['branch', 'crack', 'crackfull', 'drift', 'hole', 'fisher', 'sled', 'dog'].every(k => sim.avg.by[k] > 0), JSON.stringify(sim.avg.by));
  ck('шайбы собираются, комбо набирается', sim.avg.coins > 10 && sim.avg.combo >= 8, 'в среднем ' + sim.avg.coins + ' за заезд, лучшее комбо в среднем ' + sim.avg.combo);
  ck('трамплины: боты заезжают, летят над помехами и делают трюки', sim.avg.ramps > N && sim.avg.flown > 0 && sim.avg.tricks > N / 2 && sim.strong.tricks > sim.avg.tricks, 'средний: трамплинов ' + sim.avg.ramps + ', трюков ' + sim.avg.tricks + '; сильный: трюков ' + sim.strong.tricks);
  ck('маленький трюк на обычном прыжке: боты его делают', sim.avg.minis > 0 && sim.strong.minis > sim.avg.minis, 'средний ' + sim.avg.minis + ', сильный ' + sim.strong.minis);
  ck('после каждого приземления с трамплина включается чистый лёд', sim.avg.calm > 0 && sim.avg.calm <= sim.avg.ramps && sim.avg.calm > sim.avg.ramps * 0.9, 'трамплинов ' + sim.avg.ramps + ', чистых отрезков ' + sim.avg.calm);
  ck('усиления: все четыре попадаются и берутся', ['thermos', 'boost', 'magnet', 'shield'].every(k => sim.avg.pw[k] > 0), JSON.stringify(sim.avg.pw));
  ck('щит спасает от удара, ускорение сносит помехи', sim.avg.shielded > 0 && sim.avg.smashed > 0, 'щит спас ' + sim.avg.shielded + ', снесено ' + sim.avg.smashed);
  ck('погоня: случается, от неё уходят, и догоняют тоже', sim.avg.chases > N && sim.avg.escapes > 0 && sim.avg.caught > 0 && sim.avg.escapes + sim.avg.caught <= sim.avg.chases, 'погонь ' + sim.avg.chases + ', ушёл ' + sim.avg.escapes + ', догнали ' + sim.avg.caught);
  ck('снежки с берега прилетают', sim.avg.splats > 0 && sim.still.splats + sim.avg.splats > 0, 'попаданий ' + sim.avg.splats);
  ck('участки: протоки и развилки проезжаются, на развилке берут оба рукава', sim.avg.narrow > N && sim.avg.rich > 0 && sim.avg.safe > 0 && sim.strong.rich > sim.strong.safe, 'проток ' + sim.avg.narrow + ', рукав с шайбами ' + sim.avg.rich + ', тихий ' + sim.avg.safe);
  const tk = await p.evaluate(() => __slalom.tasks.map(t => t.id)); const tdone = tk.map(id => id + ' ' + (sim.strong.tasksDone[id] || 0) + '/' + (sim.strong.tasks[id] || 0));
  ck('задания: каждое выпадает, сильный бот выполняет все (санок теперь три: бот на них не целится, но берёт)', tk.every(id => sim.avg.tasks[id] > 0) && tk.filter(id => id !== 'sled3' || N >= 200).every(id => sim.strong.tasksDone[id] > 0), 'сильный: ' + tdone.join(', ') + '; средний: ' + JSON.stringify(sim.avg.tasksDone));
  const cold = sim.avg.cold / N; ck('холодная голова: порог 1350 м (решение владельца); после смягчения сложности его берёт большинство, но не все', cold > 0.5 && cold < 0.95 && (await p.evaluate(() => __slalom.avg)) === 1350, Math.round(cold * 100) + '% заездов среднего бота, медиана дальности ' + sim.avg.distMed + ' м, порог ' + await p.evaluate(() => __slalom.avg) + ' м');

  // 2. точные случаи на одном шаге: каждая механика отдельно
  const unit = await p.evaluate(() => { const S = __slalom, out = {}; const mk = o => { const a = S.make(Object.assign({ seed: 1, task: false }, o || {})); a.next = 1e9; a.chaseAt = 1e9; return a; }; const run = (a, sec, each) => { for (let i = 0; i < sec * 60; i++) { if (each) each(a, i); S.step(a, 1 / 60); } };
    const ob = (k, x, z, hw, low, more) => Object.assign({ k: k, x: x, z: z, hw: hw, low: low, vx: 0 }, more || {});
    let a = mk(); a.objs.push(ob('branch', 0, 8, 0.22, 1)); run(a, 1.5); out.branchHit = a.hits;
    a = mk(); a.objs.push(ob('branch', 0, 8, 0.22, 1)); run(a, 1.5, a => { if (a.objs[0] && a.objs[0].z < 4) S.jump(a); }); out.branchJump = a.hits; out.jumped = a.st.jumped;
    a = mk(); a.objs.push(ob('drift', 0, 8, 0.19, 0)); run(a, 1.5, a => { if (a.objs[0] && a.objs[0].z < 4) S.jump(a); }); out.driftJump = a.hits; out.driftLives = a.lives;
    a = mk(); a.objs.push(ob('drift', 0, 14, 0.19, 0)); a.tx = 0.6; run(a, 2); out.driftDodge = a.hits; out.x = a.x;
    a = mk(); a.objs.push({ k: 'coin', x: 0, z: 6, hw: 0.1 }); a.objs.push({ k: 'coin', x: 0.8, z: 6, hw: 0.1 }); run(a, 1); out.coins = a.coins;
    a = mk(); for (let i = 0; i < 4; i++) a.objs.push(ob('hole', 0, 10 + i * 60, 0.18, 0)); run(a, 30); out.lives = a.lives; out.ph = a.ph; out.hits = a.hits; out.res = S.result(a, 0);
    a = mk(); run(a, 20); out.clean = S.result(a, 1e9);
    // трещина во всю ширину: объехать нельзя, только прыжок
    a = mk(); a.x = a.tx = 0.9; a.objs.push(ob('crack', 0, 8, 1.2, 1, { full: 1 })); run(a, 1.5); out.fullHit = a.hits; out.fullKey = a.st.by.crackfull;
    a = mk(); a.x = a.tx = -0.9; a.objs.push(ob('crack', 0, 8, 1.2, 1, { full: 1 })); run(a, 1.5, a => { if (a.objs[0] && a.objs[0].z < 4) S.jump(a); }); out.fullJump = a.hits;
    // трамплин: длинный прыжок, под ним пролетают и сугроб, и ветка
    a = mk(); a.objs.push({ k: 'ramp', x: 0, z: 5, hw: 0.2 }); a.objs.push(ob('drift', 0, 12, 0.19, 0)); a.objs.push(ob('branch', 0, 16, 0.22, 1)); let air = 0, fly = 0; run(a, 3, a => { if (a.jt >= 0) air++; if (a.fly) fly = 1; }); out.ramp = { air: air / 60, fly: fly, hits: a.hits, flown: a.st.flown, ramps: a.st.ramps, jumps: a.st.jumps };
    a = mk(); let air0 = 0; S.jump(a); run(a, 2, a => { if (a.jt >= 0) air0++; }); out.jumpAir = air0 / 60;
    // трюк: только двойное нажатие в полёте с трамплина. Одиночный тап всегда обычный прыжок
    const flight = taps => { const a = mk(); a.objs.push({ k: 'ramp', x: 0, z: 3, hw: 0.2 }); run(a, 2.5, (a, i) => { if (taps.indexOf(i) >= 0) S.jump(a); }); return { tricks: a.st.tricks, pts: a.trickPts, jumps: a.st.jumps, hits: a.hits }; };
    out.tr0 = flight([]); out.tr1 = flight([30]); out.tr2 = flight([30, 38]); out.trSlow = flight([25, 60]); out.tr4 = flight([20, 26, 55, 61]); out.trLate = flight([84, 88]);
    a = mk(); S.jump(a); run(a, 0.1); S.jump(a); const spin = a.spin > 0; run(a, 0.1); S.jump(a); run(a, 1.5); const rr = S.result(a, 0); out.groundDouble = { jumps: a.st.jumps, tricks: a.st.tricks, minis: a.st.minis, pts: a.trickPts, spin: spin, res: [rr.tricks, rr.rampTricks, rr.miniTricks, rr.trickPts] };
    a = mk({ task: 'trick3' }); for (let n = 0; n < 4; n++) { S.jump(a); run(a, 0.1); S.jump(a); run(a, 1); } out.miniTask = { minis: a.st.minis, val: S.taskVal(a), done: a.taskDone };
    // отклик: прыжок начинается в том же шаге, что и нажатие, и уже через два шага герой над помехой
    a = mk(); const ok0 = S.jump(a); const jt0 = a.jt; run(a, 2 / 60); a.objs.push(ob('branch', 0, 0.5, 0.22, 1)); run(a, 0.3); out.instant = { ok: ok0, jt: jt0, hits: a.hits, jumped: a.st.jumped };
    // нажал чуть раньше приземления: прыжок запоминается и начинается сразу на льду
    a = mk(); S.jump(a); run(a, 0.1); S.jump(a); run(a, 0.5); S.jump(a); const before = a.st.jumps; run(a, 0.2); out.buffer = { before: before, after: a.st.jumps, air: a.jt >= 0 };
    a = mk(); S.jump(a); run(a, 0.1); S.jump(a); run(a, 1.2); out.noBuffer = a.st.jumps;
    // чистый лёд после трамплина: плотные ряды помех, но после приземления SLCALM секунд ни одна помеха не доезжает до героя
    out.calm = []; for (let sd = 1; sd <= 6; sd++) { a = S.make({ seed: sd * 13, task: false }); a.chaseAt = 1e9; a.t = 90 + sd * 12; a.next = 0; for (let i = 0; i < 60 * 6; i++) { a.lives = 3; a.inv = 1; S.step(a, 1 / 60); } a.inv = 0; a.fall = 0; a.jt = -1; a.fly = 0; a.objs = a.objs.filter(o => o.z > 9 || o.k === 'coin'); a.objs.push({ k: 'ramp', x: a.x, z: 4, hw: 0.2 });
      let land = -1, first = -1, coins = 0, haz = 0, hits = 0; for (let i = 0; i < 60 * 9; i++) { a.lives = 3; S.step(a, 1 / 60); if (land >= 0 && i - land === 120) hits = a.hits; if (land < 0 && a.ev.indexOf('rampland') >= 0) land = i; a.ev.length = 0; if (land >= 0) for (const o of a.objs) { const hz = o.k !== 'coin' && o.k !== 'pw' && o.k !== 'ramp' && !o.gone; if (hz && o.z < 1 && o.z > -1) { if (first < 0) first = (i - land) / 60; } } if (land >= 0 && i - land === 30) { for (const o of a.objs) { if (o.z < a.v * 1.5 && !o.gone) { if (o.k === 'coin') coins++; else if (o.k !== 'pw' && o.k !== 'ramp') haz++; } } } }
      out.calm.push({ land: land >= 0, first: first, haz: haz, hits: hits }); }
    out.low = Object.keys(S.kinds).filter(k => S.kinds[k].low).sort().join();
    a = mk(); a.objs.push({ k: 'ramp', x: 0, z: 14, hw: 0.2 }); run(a, 0.95); S.jump(a); run(a, 0.25); out.jumpIntoRamp = { fly: a.fly, tricks: a.st.tricks, jumps: a.st.jumps }; S.jump(a); run(a, 0.1); out.jumpIntoRamp.after1 = a.st.tricks; S.jump(a); run(a, 0.1); out.jumpIntoRamp.after2 = a.st.tricks;
    // усиления
    a = mk(); a.lives = 2; a.objs.push({ k: 'pw', p: 'thermos', x: 0, z: 5, hw: 0.13 }); run(a, 1); out.thermos = a.lives; a.objs.push({ k: 'pw', p: 'thermos', x: 0, z: 5, hw: 0.13 }); run(a, 1); out.thermosFull = [a.lives, a.extra];
    a = mk(); a.objs.push({ k: 'pw', p: 'shield', x: 0, z: 4, hw: 0.13 }); a.objs.push(ob('drift', 0, 12, 0.19, 0)); a.objs.push(ob('drift', 0, 60, 0.19, 0)); run(a, 1.5); out.shield1 = [a.lives, a.hits, a.shield, a.st.shielded]; run(a, 4); out.shield2 = [a.lives, a.hits];
    a = mk(); a.objs.push({ k: 'pw', p: 'boost', x: 0, z: 4, hw: 0.13 }); a.objs.push(ob('drift', 0, 20, 0.19, 0)); run(a, 0.5); out.boostV = a.v / S.speed(a.t); run(a, 1.5); out.boost = [a.lives, a.st.smashed, a.objs.filter(o => o.k === 'drift').length]; run(a, 3); out.boostEnd = a.v / S.speed(a.t);
    a = mk(); a.objs.push({ k: 'pw', p: 'magnet', x: 0, z: 3, hw: 0.13 }); for (let i = 0; i < 4; i++) a.objs.push({ k: 'coin', x: 0.5, z: 24 + i * 5, hw: 0.1 }); run(a, 4); out.magnet = a.coins;
    a = mk(); for (let i = 0; i < 4; i++) a.objs.push({ k: 'coin', x: 0.5, z: 24 + i * 5, hw: 0.1 }); run(a, 4); out.noMagnet = a.coins;
    // погоня
    a = mk(); a.chaseAt = 0; run(a, 0.5); out.chase = { on: !!a.chase, k: a.chase && a.chase.k, v: a.v / S.speed(a.t) }; run(a, 7); out.chase.esc = a.st.escapes; out.chase.extra = a.extra; run(a, 1.5); out.chase.gone = !a.chase; out.chase.v2 = a.v / S.speed(a.t); a.chaseAt = 1e9;
    a = mk(); a.chaseAt = 0; a.coins = 9; a.coinPts = 45; a.objs.push(ob('drift', 0, 30, 0.19, 0)); run(a, 3); out.caught = { coins: a.coins, pts: a.coinPts, lives: a.lives, caught: a.st.caught, esc: a.st.escapes };
    // снежок: не удар, но залепляет экран и рвёт комбо
    a = mk(); a.combo = 6; a.comboT = 9; a.objs.push({ k: 'snow', x: 1.25, x0: 1.25, z: 14, hw: 0.09, dir: -1, go: 2, sp: 1.16 }); run(a, 1.4); out.snow = { splat: a.splat > 0, lives: a.lives, hits: a.hits, combo: a.combo, n: a.st.splats };
    // комбо: множитель растёт с 8 шайб подряд, пауза его сбрасывает
    a = mk(); for (let i = 0; i < 9; i++) a.objs.push({ k: 'coin', x: 0, z: 6 + i * 6, hw: 0.1 }); run(a, 4.4); out.combo = { coins: a.coins, pts: a.coinPts, combo: a.combo, mult: S.mult(a.combo), max: a.st.comboMax }; run(a, 3); out.combo.after = a.combo; out.mults = [0, 7, 8, 19, 20, 40].map(S.mult);
    // задания
    a = mk({ task: 'coins30' }); for (let i = 0; i < 30; i++) a.objs.push({ k: 'coin', x: 0, z: 6 + i * 5, hw: 0.1 }); run(a, 6); out.task0 = a.taskDone; run(a, 6); out.task1 = { val: S.taskVal(a), done: a.taskDone, extra: a.extra }; run(a, 3); out.task = { done: a.taskDone, extra: a.extra, res: S.result(a, 0).task };
    out.tasks = S.tasks.map(t => [t.id, t.txt, t.badge, t.n, t.stat]); const picked = {}; for (let s = 1; s < 200; s++) { const q = S.make({ seed: s }); picked[q.task.id] = 1; } out.picked = Object.keys(picked).length; out.pickNew = S.make({ seed: 5, badges: S.tasks.slice(1).map(t => t.id) }).task.id; out.noTask = S.make({ seed: 5, task: false }).task;
    // трасса: изгибы, протока, развилка
    a = mk(); let hmax = 0, ws = [], isl = 0, rich = 0, safe = 0, obR = 0, obS = 0; for (let d = 0; d < 3000; d += 5) { hmax = Math.max(hmax, Math.abs(S.head(a, d))); const g = S.geo(a, d); ws.push(g.w); isl = Math.max(isl, g.isl); } out.geo = { hmax: hmax, wmin: Math.min.apply(0, ws), wmax: Math.max.apply(0, ws), isl: isl, kinds: a.trk.segs.map(s => s.k[0]).join('') };
    a = S.make({ seed: 3, task: false }); a.chaseAt = 1e9; let nar = null, frk = null; for (let i = 0; i < 60 * 150; i++) { a.lives = 3; a.inv = 1; a.tx = 1.1; S.step(a, 1 / 60); const g = S.geo(a, a.dist); if (g.k === 'narrow' && Math.abs(a.dist - g.seg.mid) < 1) nar = { w: g.w, x: a.x }; for (const o of a.objs) if (!o.cnt && o.z > 80) { o.cnt = 1; const go = S.geo(a, a.dist + o.z); if (go.k === 'fork' && go.isl > 0.3) { const r = (o.x > 0 ? 1 : -1) === go.seg.rich; if (o.k === 'coin') r ? rich++ : safe++; else r ? obR++ : obS++; } } }
    out.narrow = nar; out.arms = { rich: rich, safe: safe, obR: obR, obS: obS };
    a = S.make({ seed: 3, task: false }); a.chaseAt = 1e9; a.next = 1e9; let minx = 9, inFork = 0; for (let i = 0; i < 60 * 150 && !frk; i++) { a.lives = 3; a.inv = 1; const g = S.geo(a, a.dist); if (g.k === 'fork') { if (g.isl > 0 && !inFork) { a.x = a.tx = 0.2; inFork = 1; } a.tx = -1; if (g.isl > 0.3) minx = Math.min(minx, a.x - g.isl); } else if (inFork) frk = { minx: minx }; S.step(a, 1 / 60); } out.forkArm = frk;
    // холодная голова: только дальность, удары не важны
    a = mk({ avg: 500 }); a.dist = 501; a.hits = 3; a.lives = 0; out.cold = [S.result(a, 0).coldHead, (a.dist = 499, S.result(a, 0).coldHead), S.make({ seed: 1 }).avg === S.avg];
    // призрак: запись, код, чтение
    a = mk(); run(a, 12, (a, i) => { a.tx = Math.sin(i / 40) * 0.7; }); const code = S.result(a, 0).ghost, g = S.ghostUnpack(code), at = S.ghostAt(g, 6), end = S.ghostAt(g, 13); out.ghost = { code: code.slice(0, 2), len: code.length, n: g && g.s.length, dErr: at && Math.abs(at.dist - a.gh[12][0]), xErr: at && Math.abs(at.x - a.gh[12][1]), end: end, bad: S.ghostUnpack('привет') === null && S.ghostUnpack('G1@@') === null && S.ghostUnpack('') === null };
    out.tods = [0, 1, 2, 3, 4, 5, 6].map(d => [S.todFor(d, 3), S.todFor(d, 13)].join('/')); out.en = S.tasks.every(t => S.en(t.txt) !== t.txt && S.en(t.badge) !== t.badge);
    return out; });
  ck('ветка без прыжка: удар', unit.branchHit === 1, 'ударов ' + unit.branchHit);
  ck('ветка с прыжком: чисто', unit.branchJump === 0 && unit.jumped === 1, 'ударов ' + unit.branchJump);
  ck('сугроб прыжком не берётся: удар, минус жизнь', unit.driftJump === 1 && unit.driftLives === 2, 'ударов ' + unit.driftJump + ', жизней ' + unit.driftLives);
  ck('сугроб объезжается', unit.driftDodge === 0 && unit.x > 0.5, 'ударов ' + unit.driftDodge);
  ck('шайба на пути собрана, в стороне нет', unit.coins === 1, 'шайб ' + unit.coins);
  ck('три удара: жизни кончились, заезд окончен', unit.lives === 0 && unit.ph === 'end' && unit.hits === 3, JSON.stringify([unit.lives, unit.ph, unit.hits]));
  ck('очки = дальность + шайбы с комбо + чистые отрезки + трюки + прочее', unit.res.score === unit.res.dist + unit.res.coinPts + unit.res.bonus + unit.res.trickPts + unit.res.extra && unit.clean.bonus === unit.clean.cleanParts * 10 && unit.clean.cleanParts >= 2 && unit.clean.clean === true && unit.clean.rec === false, JSON.stringify([unit.clean.score, unit.clean.dist, unit.clean.bonus]));
  ck('трещина во всю ширину: у берега тоже удар, спасает только прыжок', unit.fullHit === 1 && unit.fullKey === 1 && unit.fullJump === 0, 'без прыжка ' + unit.fullHit + ', с прыжком ' + unit.fullJump);
  ck('трамплин: длинный прыжок (дольше обычного вдвое), в полёте помехи внизу не задевают', unit.ramp.fly === 1 && unit.ramp.air > unit.jumpAir * 1.8 && unit.ramp.hits === 0 && unit.ramp.flown === 2 && unit.ramp.ramps === 1 && unit.ramp.jumps === 0, 'полёт ' + unit.ramp.air.toFixed(2) + ' с, обычный прыжок ' + unit.jumpAir.toFixed(2) + ' с');
  ck('в полёте без нажатий и с одним нажатием трюка нет', unit.tr0.tricks === 0 && unit.tr1.tricks === 0 && unit.tr1.jumps === 0, JSON.stringify([unit.tr0, unit.tr1]));
  ck('двойное нажатие в полёте: трюк и очки', unit.tr2.tricks === 1 && unit.tr2.pts === 30 && unit.tr2.hits === 0, JSON.stringify(unit.tr2));
  ck('два нажатия с паузой больше 0,5 с двойным не считаются', unit.trSlow.tricks === 0, JSON.stringify(unit.trSlow));
  ck('за полёт можно успеть два трюка, второй дороже; у самой земли трюк не начинается', unit.tr4.tricks === 2 && unit.tr4.pts === 80 && unit.trLate.tricks === 0, JSON.stringify([unit.tr4, unit.trLate]));
  ck('тап-тап на льду: один прыжок и один маленький трюк, 10 очков (с трамплина 30); третий тап ничего не добавляет', unit.groundDouble.jumps === 1 && unit.groundDouble.tricks === 0 && unit.groundDouble.minis === 1 && unit.groundDouble.pts === 10 && unit.groundDouble.spin && unit.groundDouble.res.join() === '1,0,1,10' && unit.tr2.pts > unit.groundDouble.pts, JSON.stringify(unit.groundDouble));
  ck('задание на трюки считает только большие трюки с трамплина: маленькие в счёт не идут', unit.miniTask.minis === 4 && unit.miniTask.val === 0 && !unit.miniTask.done, JSON.stringify(unit.miniTask));
  ck('отклик: прыжок начинается в момент нажатия, через два шага герой уже над веткой', unit.instant.ok === true && unit.instant.jt === 0 && unit.instant.hits === 0 && unit.instant.jumped === 1, JSON.stringify(unit.instant));
  ck('нажал за миг до приземления: прыжок запомнен и начался сразу на льду; без нажатия второго прыжка нет', unit.buffer.before === 1 && unit.buffer.after === 2 && unit.buffer.air && unit.noBuffer === 1, JSON.stringify(unit.buffer) + ' ' + unit.noBuffer);
  ck('после приземления с трамплина не меньше двух секунд чистого льда (шесть трасс с плотными рядами)', unit.calm.every(q => q.land && q.haz === 0 && q.hits === 0 && (q.first < 0 || q.first >= 2)), JSON.stringify(unit.calm));
  ck('прыжком берётся только низкое: ветка, трещина, санки', unit.low === 'branch,crack,sled', unit.low);
  ck('прыгнул тапом и попал на трамплин: тап прыжка в счёт трюка не идёт, нужны два новых', unit.jumpIntoRamp.fly === 1 && unit.jumpIntoRamp.jumps === 1 && unit.jumpIntoRamp.tricks === 0 && unit.jumpIntoRamp.after1 === 0 && unit.jumpIntoRamp.after2 === 1, JSON.stringify(unit.jumpIntoRamp));
  ck('термос: плюс жизнь, при полных жизнях очки', unit.thermos === 3 && unit.thermosFull[0] === 3 && unit.thermosFull[1] === 25, JSON.stringify([unit.thermos, unit.thermosFull]));
  ck('щит: один удар без потери жизни, второй уже удар', unit.shield1[0] === 3 && unit.shield1[1] === 0 && unit.shield1[2] === 0 && unit.shield1[3] === 1 && unit.shield2[0] === 2 && unit.shield2[1] === 1, JSON.stringify([unit.shield1, unit.shield2]));
  ck('ускорение: скорость выше, помеха снесена без удара, потом скорость обычная', unit.boostV > 1.4 && unit.boost[0] === 3 && unit.boost[1] === 1 && unit.boost[2] === 0 && Math.abs(unit.boostEnd - 1) < 0.01, JSON.stringify([unit.boostV.toFixed(2), unit.boost, unit.boostEnd.toFixed(2)]));
  ck('магнит: шайбы в стороне сами летят к герою', unit.magnet === 4 && unit.noMagnet === 0, 'с магнитом ' + unit.magnet + ', без него ' + unit.noMagnet);
  ck('погоня: скорость выше; продержался 7 с без ошибки: ушёл, плюс 40', unit.chase.on && (unit.chase.k === 'dog' || unit.chase.k === 'broom') && unit.chase.v > 1.19 && unit.chase.esc === 1 && unit.chase.extra === 40 && unit.chase.gone && Math.abs(unit.chase.v2 - 1) < 0.01, JSON.stringify(unit.chase));
  ck('ошибся во время погони: догнали, минус жизнь и минус 5 шайб', unit.caught.coins === 4 && unit.caught.pts === 20 && unit.caught.lives === 2 && unit.caught.caught === 1 && unit.caught.esc === 0, JSON.stringify(unit.caught));
  ck('снежок с берега: жизнь цела, экран залеплен, комбо сброшено', unit.snow.splat && unit.snow.lives === 3 && unit.snow.hits === 0 && unit.snow.combo === 0 && unit.snow.n === 1, JSON.stringify(unit.snow));
  ck('комбо: с восьмой шайбы подряд множитель x2, пауза сбрасывает', unit.combo.coins === 9 && unit.combo.pts === 7 * 5 + 2 * 10 && unit.combo.mult === 2 && unit.combo.after === 0 && unit.combo.max === 9 && unit.mults.join() === '1,1,2,2,3,4', JSON.stringify(unit.combo) + ' ' + unit.mults);
  ck('задание: выполнено ровно на нужном числе, плюс 50, значок в итоге', unit.task0 === 0 && unit.task1.val >= 30 && unit.task.done === 1 && unit.task.extra === 50 && unit.task.res.done === true && unit.task.res.id === 'coins30' && !!unit.task.res.badge, JSON.stringify([unit.task1, unit.task]));
  ck('задания лежат одной таблицей: у каждого своё id, текст, значок; выпадают все; взятые не повторяются', unit.tasks.length >= 8 && new Set(unit.tasks.map(t => t[0])).size === unit.tasks.length && unit.tasks.every(t => t[1] && t[2] && t[3] > 0 && t[4]) && unit.picked === unit.tasks.length && unit.pickNew === unit.tasks[0][0] && unit.noTask === null, unit.tasks.map(t => t[1]).join('; '));
  ck('трасса: речка изгибается, есть широкий пруд, узкая протока и остров развилки', unit.geo.hmax > 0.04 && unit.geo.wmin < 0.65 && unit.geo.wmax >= 1 && unit.geo.isl > 0.3 && /n/.test(unit.geo.kinds) && /f/.test(unit.geo.kinds), JSON.stringify(unit.geo));
  ck('протока: берег не пускает героя шире льда', unit.narrow && unit.narrow.w < 0.65 && unit.narrow.x <= unit.narrow.w, JSON.stringify(unit.narrow));
  ck('развилка: в одном рукаве шайб и помех заметно больше, второй тихий', unit.arms.rich > unit.arms.safe * 3 && unit.arms.obR > unit.arms.obS * 1.5 && unit.arms.safe > 0, JSON.stringify(unit.arms));
  ck('развилка: остров не даёт перескочить из рукава в рукав', unit.forkArm && unit.forkArm.minx > 0.05, JSON.stringify(unit.forkArm));
  ck('холодная голова: дальше среднего есть, ближе нет, удары не важны', unit.cold[0] === true && unit.cold[1] === false && unit.cold[2] === true, JSON.stringify(unit.cold));
  ck('призрак: заезд пишется в код и читается обратно, чужой мусор не принимается', unit.ghost.code === 'G1' && unit.ghost.n >= 24 && unit.ghost.dErr < 1 && unit.ghost.xErr < 0.03 && unit.ghost.end === null && unit.ghost.bad, JSON.stringify(unit.ghost));
  ck('закат (вс) всегда вечер, рассвет (пн) утро, сияние (чт) ночь; остальные дни по часам', unit.tods.join(' ') === 'evening/evening morning/morning night/day night/day night/night night/day night/day', unit.tods.join(' '));
  ck('названия заданий и значков переведены на английский', unit.en, '');

  // 3. живой экран: кнопка во двор, правило перед первым заездом, палец ведёт, тап прыгает
  const yard = await p.evaluate(() => { const e = document.getElementById('yard'), cs = getComputedStyle(e), r = e.getBoundingClientRect(); return { href: e.getAttribute('href'), txt: e.textContent, pos: cs.position, right: cs.right, top: cs.top, x: r.left, y: r.top, w: r.width, h: r.height }; });
  ck('в меню кнопка-ссылка во двор: справа сверху, fixed, 8 и 8', yard.href === 'dvor.html' && yard.txt === '← ДВОР' && yard.pos === 'fixed' && yard.right === '8px' && yard.top === '8px', JSON.stringify(yard));
  await shot('sl_menu');
  await p.tap('#go'); await p.waitForTimeout(400); const st0 = await p.evaluate(() => ({ ph: __run.view.ph, play: __run.state().ph })); ck('перед первым заездом показано правило', st0.ph === 'rule' && st0.play === 'wait', JSON.stringify(st0)); await shot('sl_rule');
  const box = await (await p.$('#slalom')).boundingBox(); ck('холст целиком на экране 390x844', box.x >= 0 && box.y >= 0 && box.x + box.width <= 390.5 && box.y + box.height <= 844.5 && box.width >= 300, JSON.stringify(box));
  await p.touchscreen.tap(195, 500); await p.waitForTimeout(1500); const st1 = await p.evaluate(() => { const a = __run.state(); a.next = 1e9; a.chaseAt = 1e9; a.objs.length = 0; return a.ph; }); ck('после правила заезд пошёл', st1 === 'play', st1);
  const cdp = await c.newCDPSession(p); const T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((q, i) => ({ x: q[0], y: q[1], id: i + 1 })) });
  await T('touchStart', [[195, 600]]); for (let i = 1; i <= 8; i++) { await T('touchMove', [[195 + i * 12, 600]]); await p.waitForTimeout(16); } await p.waitForTimeout(120); const tiltR = await p.evaluate(() => __run.view.tilt); await p.waitForTimeout(230);
  const right = await p.evaluate(() => ({ x: __run.state().x, tilt: __run.view.tilt, trail: __run.view.trail.length })); ck('палец вправо: герой едет вправо', right.x > 0.4, right.x.toFixed(2));
  let tiltMid = 0; for (let i = 1; i <= 16; i++) { await T('touchMove', [[291 - i * 12, 600]]); await p.waitForTimeout(16); if (i === 12) tiltMid = await p.evaluate(() => __run.view.tilt); } await p.waitForTimeout(120);
  const mid = await p.evaluate(tiltMid => { const V = __run.view, t = V.trail; return { tiltL: tiltMid[0], tiltR: tiltMid[1], n: t.length, dx: Math.abs(t[t.length - 1][1] - t[0][1]), on: t.every(q => q[2] === 1) }; }, [tiltMid, tiltR]); await p.waitForTimeout(280);
  const left = await p.evaluate(() => ({ x: __run.state().x, j: __run.state().st.jumps })); ck('палец влево: герой едет влево; касание дало один прыжок, само ведение новых прыжков не даёт', left.x < -0.3 && left.j === 1, JSON.stringify(left));
  ck('камера наклоняется в повороте (вправо и влево в разные стороны), след коньков тянется за героем и изгибается', mid.tiltL - mid.tiltR > 0.008 && mid.n > 8 && mid.dx > 0.1 && mid.on, JSON.stringify(mid));
  await T('touchStart', [[99, 600], [300, 400]]); await p.waitForTimeout(60); const j2 = await p.evaluate(() => ({ j: __run.state().st.jumps, tr: __run.view.trail.slice(-1)[0][2] })); ck('второй палец: прыжок, пока первый ведёт; след в прыжке прерывается', j2.j === 2 && j2.tr === 0, JSON.stringify(j2));
  await T('touchEnd', []); await p.waitForTimeout(900); const sh = await p.evaluate(() => __run.view.shake0 > 0 && __run.view.shakeA > 0); ck('после приземления камера вздрагивает', sh, '');
  await T('touchStart', [[200, 500]]); const j3 = await p.evaluate(() => ({ j: __run.state().st.jumps, jt: __run.state().jt, x: __run.state().x, tricks: __run.state().st.tricks })); await p.waitForTimeout(400); const held = await p.evaluate(() => __run.state().st.jumps); await T('touchEnd', []); await p.waitForTimeout(60); const rel = await p.evaluate(() => ({ j: __run.state().st.jumps, minis: __run.state().st.minis }));
  ck('отклик: прыжок начинается в момент касания, палец ещё на экране; отпускание ничего не добавляет', j3.j === 3 && j3.jt >= 0 && j3.jt < 0.1 && Math.abs(j3.x - left.x) < 0.15 && held === 3 && rel.j === 3 && rel.minis === 0, JSON.stringify([j3, held, rel]));
  await p.waitForTimeout(800); await p.touchscreen.tap(200, 500); await p.waitForTimeout(70); await p.touchscreen.tap(200, 500); await p.waitForTimeout(800);
  const j4 = await p.evaluate(() => ({ j: __run.state().st.jumps, tricks: __run.state().st.tricks, minis: __run.state().st.minis, pts: __run.state().trickPts })); ck('тап-тап пальцем на льду: один прыжок и маленький трюк на 10 очков', j4.j === 4 && j4.tricks === 0 && j4.minis === 1 && j4.pts === 10, JSON.stringify(j4));
  await p.evaluate(() => { const a = __run.state(); a.objs.push({ k: 'ramp', x: a.x, z: 5, hw: 0.2 }); }); await p.waitForFunction(() => __run.state().fly === 1, null, { timeout: 3000 }); await p.waitForTimeout(150);
  await p.touchscreen.tap(200, 500); await p.waitForTimeout(90); const t1 = await p.evaluate(() => __run.state().st.tricks); await p.touchscreen.tap(200, 500); await p.waitForTimeout(120);
  const t2 = await p.evaluate(() => ({ tricks: __run.state().st.tricks, spin: __run.state().spin > 0, fly: __run.state().fly, j: __run.state().st.jumps, kids: __run.view.side.filter(o => o.k === 'kids').length })); await shot('sl_trick_live');
  ck('тап-тап пальцем в полёте с трамплина: после первого тапа трюка нет, после второго есть, ребята на берегу кричат', t1 === 0 && t2.tricks === 1 && t2.spin && t2.j === 4 && t2.kids >= 1, 'после первого ' + t1 + ', потом ' + JSON.stringify(t2));
  await p.waitForTimeout(1300);
  // 4. до конца: бот доезжает, рекорд, призрак и значок пишутся и остаются после перезагрузки
  await p.evaluate(() => { __sandbox.back(); __sandbox.S.rec = 0; __sandbox.save(); __sandbox.start({ bot: 'avg', seed: 77, task: 'coins30' }); for (let i = 0; i < 60 * 600 && __run.state().ph !== 'end'; i++) __run.tick(1 / 60, i % 20 !== 0); for (let i = 0; i < 70; i++) __run.tick(1 / 60); });
  const end = await p.evaluate(() => ({ ph: __run.state().ph, dist: Math.floor(__run.state().dist), lives: __run.state().lives, task: __run.state().taskDone })); ck('заезд бота на экране дошёл до конца', end.ph === 'end' && end.lives === 0 && end.dist > 100, JSON.stringify(end)); await shot('sl_end');
  await p.touchscreen.tap(195, 500); await p.waitForTimeout(300); const res = await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('ce-slalom-sandbox')); return { last: window.__last, rec: s.rec, ghost: s.ghost, badges: s.badges, menu: !document.body.classList.contains('play'), txt: document.getElementById('rec').textContent, btxt: document.getElementById('badges').textContent, gtxt: document.getElementById('gmine').textContent }; });
  ck('вход отдаёт итог: очки, дальность, шайбы, удары, трюки, задание, холодная голова, призрак', !!res.last && res.last.dist === end.dist && res.last.hits >= 3 && res.last.clean === false && res.last.score >= res.last.dist && res.last.rec === true && typeof res.last.coldHead === 'boolean' && res.last.task.id === 'coins30' && res.last.ghost.slice(0, 2) === 'G1' && res.last.tricks >= 0, JSON.stringify(Object.assign({}, res.last, { ghost: res.last.ghost.length + ' знаков' })));
  ck('рекорд дальности записан и показан', res.rec === end.dist && res.menu && res.txt === end.dist + ' М', JSON.stringify([res.rec, res.txt]));
  ck('призрак лучшего заезда сохранён, значок за задание тоже', res.ghost === res.last.ghost && res.gtxt === 'ПРИЗРАК: ЕСТЬ' && (!end.task || (res.badges.join() === 'coins30' && res.btxt.indexOf('★') >= 0)), 'значки: ' + res.badges.join() + ', задание выполнено: ' + end.task);
  await p.reload(); await p.waitForTimeout(400); ck('рекорд на месте после перезагрузки', (await p.innerText('#rec')) === end.dist + ' М', await p.innerText('#rec'));
  // второй заезд: едет призрак первого, короткий заезд рекорд и призрак не затирает
  const gh = await p.evaluate(() => { __sandbox.start({ bot: 'perfect', seed: 77 }); let seen = 0, near = 0; for (let i = 0; i < 60 * 12; i++) { __run.tick(1 / 60, i % 10 !== 0); if (__run.view.gz != null) { seen++; if (Math.abs(__run.view.gz) < 60) near++; } } return { has: !!__run.view.ghost, n: __run.view.ghost && __run.view.ghost.s.length, seen: seen, near: near }; }); await shot('sl_ghost_live');
  ck('во втором заезде едет призрак лучшего заезда', gh.has && gh.n > 20 && gh.seen > 300 && gh.near > 300, JSON.stringify(gh));
  // включатель призрака: кнопка в песочнице и опция ghost / ghostOn в модуле. По умолчанию включён
  await p.evaluate(() => __sandbox.back()); await p.tap('#gmine'); const g0 = await p.evaluate(() => { const r = { txt: document.getElementById('gmine').textContent, on: __sandbox.S.ghostOn, saved: JSON.parse(localStorage.getItem('ce-slalom-sandbox')).ghostOn }; __sandbox.start({ bot: 'perfect', seed: 77 }); for (let i = 0; i < 300; i++) __run.tick(1 / 60, true); r.ghost = __run.view.ghost; r.gz = __run.view.gz; __sandbox.back(); return r; });
  await p.tap('#gmine'); const g1 = await p.evaluate(() => { const r = { txt: document.getElementById('gmine').textContent, on: __sandbox.S.ghostOn }; __sandbox.start({ bot: 'perfect', seed: 77 }); r.ghost = !!__run.view.ghost; __sandbox.back(); __sandbox.start({ bot: 'perfect', seed: 77, ghost: false }); r.optFalse = __run.view.ghost; __sandbox.back(); __sandbox.start({ bot: 'perfect', seed: 77, ghostOn: false }); r.optOff = __run.view.ghost; __sandbox.back(); const m = document.createElement('div'); document.body.appendChild(m); const q = __slalom.run({ mount: m, ghost: __sandbox.S.ghost, music: false, sound: false }); r.def = !!q.view.ghost; q.stop(); m.remove(); return r; });
  ck('включатель призрака: кнопка выключает (призрака на трассе нет, выбор сохранён) и включает обратно', g0.txt === 'ПРИЗРАК: НЕТ' && !g0.on && !g0.saved && g0.ghost === null && g0.gz == null && g1.txt === 'ПРИЗРАК: ЕСТЬ' && !!g1.on && g1.ghost, JSON.stringify([g0.txt, g0.ghost, g1.txt, g1.ghost]));
  ck('в модуле опция ghost: false и ghostOn: false убирают призрака, по умолчанию он включён', g1.optFalse === null && g1.optOff === null && g1.def === true, JSON.stringify(g1));
  await p.evaluate(() => { __sandbox.back(); __sandbox.start({ bot: 'still', seed: 3 }); for (let i = 0; i < 60 * 200 && __run.state().ph !== 'end'; i++) __run.tick(1 / 60, true); for (let i = 0; i < 70; i++) __run.tick(1 / 60); __run.finish(); });
  const res2 = await p.evaluate(() => ({ last: window.__last, rec: JSON.parse(localStorage.getItem('ce-slalom-sandbox')).rec, ghost: JSON.parse(localStorage.getItem('ce-slalom-sandbox')).ghost })); ck('короткий заезд рекорд и призрака не затирает, правило второй раз не показано', res2.rec === end.dist && res2.last.rec === false && res2.ghost === res.ghost, JSON.stringify([res2.rec, res2.last.rec]));
  // код друга: принимается в поле, едет с подписью
  const fr = await p.evaluate(() => { const a = __slalom.make({ seed: 9 }); const R = () => 0.5; for (let i = 0; i < 60 * 15; i++) { __slalom.bot(a, __slalom.bots.perfect, R); __slalom.step(a, 1 / 60); } const code = __slalom.result(a, 0).ghost, e = document.getElementById('code'); e.value = code; e.dispatchEvent(new Event('change')); const ok = __sandbox.S.friend === code; __sandbox.start({ bot: 'perfect', seed: 9 }); for (let i = 0; i < 200; i++) __run.tick(1 / 60, true); const r = { ok: ok, name: __run.view.ghostName, n: __run.view.ghost.s.length, len: code.length }; __sandbox.back(); e.value = 'ерунда'; e.dispatchEvent(new Event('change')); r.bad = __sandbox.S.friend === ''; return r; });
  ck('призрак друга по коду: код вставляется в поле, без сервера, плохой код не принимается', fr.ok && fr.name === 'ДРУГ' && fr.n >= 29 && fr.bad, JSON.stringify(fr));

  // кнопка во двор не должна закрывать счёт и жизни: под ней на холсте только фон шапки
  const hud = await p.evaluate(() => { __sandbox.start({ hero: null, bot: 'still', seed: 2 }); for (let i = 0; i < 120; i++) __run.tick(1 / 60, true); const e = document.getElementById('yard'), r = e.getBoundingClientRect(), c = document.getElementById('slalom'), cr = c.getBoundingClientRect(), k = c.width / cr.width, a = __run.state(); a.coins = 888; a.dist = 88888; a.boost = 3; a.mag = 8; a.shield = 1; __run.paint();
    const x0 = Math.floor((r.left - cr.left - 3) * k), y0 = 0, w = Math.ceil((r.width + 3) * k), h = Math.ceil(27 * 2), d = c.getContext('2d').getImageData(x0, y0, w, h).data; let lit = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] > 520) lit++; __sandbox.back(); return { lit: lit, vis: getComputedStyle(e).display !== 'none', x0: x0 / 2 }; });
  ck('в заезде кнопка во двор видна и не налезает на жизни, шайбы и дальность (даже с 888 шайбами и всеми усилениями)', hud.vis && hud.lit === 0, 'светлых точек шапки под кнопкой ' + hud.lit + ', кнопка с ' + hud.x0 + ' из 320');
  // 5. сцены и камера на живом экране: рекорд, погода, туман, музыка, виды
  const live = await p.evaluate(() => { const S = __sandbox.S; S.rec = 150; S.ghost = ''; S.friend = ''; __sandbox.start({ bot: 'perfect', seed: 12, day: 3, tod: 'day' }); const V = __run.view, a = __run.state(), wx = {}, out = { kids: [], fog0: null, rl: [] }; let steps0 = 0;
    for (let i = 0; i < 60 * 85; i++) { a.lives = 3; __run.tick(1 / 60, i % 12 !== 0); if (i % 12 === 0) { wx[V.wx] = 1; if (out.fog0 == null) out.fog0 = V.fog; out.rl.push(Math.round(V.RL[V.HZ + 30])); } for (const o of V.side) if (o.k === 'kids' && out.kids.indexOf(o.txt) < 0) out.kids.push(o.txt); if (i === 600) steps0 = __run.music.steps; }
    out.wx = Object.keys(wx).sort().join(); out.dist = Math.floor(a.dist); a.dist = 2600; __run.paint(); out.fog1 = V.fog; out.steps10 = steps0; out.steps = __run.music.steps; out.rlSpread = Math.max.apply(0, out.rl) - Math.min.apply(0, out.rl); delete out.rl;
    const t0 = performance.now(); for (let i = 0; i < 60; i++) __run.paint(); out.ms = (performance.now() - t0) / 60; __sandbox.back(); return out; });
  ck('ребята кричат с берега: на рекорде и на каждых 500 м', live.kids.indexOf('РЕКОРД!') >= 0 && live.kids.some(t => /^500/.test(t)) && live.kids.some(t => /^1000/.test(t)), live.kids.join(' | '));
  ck('погода меняется по ходу заезда: ясно, снегопад, позёмка, солнце', live.wx === 'clear,snow,sun,wind', live.wx + ' за ' + live.dist + ' м');
  ck('на дальней дистанции видимость хуже', live.fog0 < 0.05 && live.fog1 > live.fog0 + 0.3, 'туман на старте ' + live.fog0.toFixed(2) + ', на 2600 м ' + live.fog1.toFixed(2));
  ck('берега поворачивают: край льда на экране ходит влево и вправо', live.rlSpread > 12, 'размах ' + live.rlSpread + ' точек');
  ck('музыка играет и ускоряется вместе со скоростью', live.steps10 > 30 && (live.steps - live.steps10) / 75 > live.steps10 / 10 * 1.12, 'первые 10 с: ' + (live.steps10 / 10).toFixed(1) + ' шага в секунду, дальше ' + ((live.steps - live.steps10) / 75).toFixed(1));
  ck('кадр рисуется быстро', live.ms < 16, live.ms.toFixed(1) + ' мс на кадр');
  const all = await p.evaluate(() => { let n = 0, bad = []; for (let d = 0; d < 7; d++) for (const t of __slalom.tods) { __sandbox.back(); __sandbox.start({ day: d, tod: t, bot: 'perfect', seed: d + 1 }); for (let i = 0; i < 240; i++) __run.tick(1 / 60, i % 8 !== 0); const got = __run.view.scene.tod, want = __slalom.fixed[d] || t; if (got !== want) bad.push(d + ':' + t + '=' + got); n++; } __sandbox.back(); return { n: n, bad: bad }; });
  ck('7 пейзажей x 4 времени суток рисуются; закат, рассвет и сияние не меняют своё время суток', all.n === 28 && all.bad.length === 0 && errs.length === 0, all.n + ' видов' + (all.bad.length ? ', не то время: ' + all.bad.join(' ') : ''));
  // английский: всё, что рисуется за заезд со всеми событиями, проходит через tr и переведено
  const en = await p.evaluate(() => { const miss = {}, seen = {}; const tr = t => { const e = __slalom.en(t); seen[t] = 1; if (/[А-Яа-яЁё]/.test(e)) miss[t] = 1; return e; }; __sandbox.back();
    for (const task of __slalom.tasks.map(t => t.id)) { __sandbox.start({ bot: 'perfect', seed: 31, tr: tr, rule: true, daily: true, task: task, rec: 60 }); const V = __run.view, a = __run.state(); __run.paint(); V.ph = 'go'; for (let i = 0; i < 60 * 30; i++) { if (i === 300) a.chaseAt = 0; if (i === 400) for (const pw of ['thermos', 'boost', 'magnet', 'shield']) { __slalom.power(a, pw); __run.tick(1 / 60); } if (i === 900) { a.objs.push({ k: 'ramp', x: a.x, z: 1, hw: 0.2 }); a.objs.push({ k: 'fisher', x: 0.5, z: 18, hw: 0.2, low: 0, vx: 0 }); } if (i === 1200) a.objs.push({ k: 'hole', x: a.x, z: 1, hw: 0.18, low: 0, vx: 0 }); __run.tick(1 / 60, i % 6 !== 0); }
      a.lives = 1; a.inv = 0; a.fall = 0; a.shield = 0; a.boost = 0; a.objs.push({ k: 'drift', x: a.x, z: 1, hw: 0.19, low: 0, vx: 0 }); for (let i = 0; i < 200; i++) __run.tick(1 / 60, i % 6 !== 0); __run.paint(); __sandbox.back(); }
    return { miss: Object.keys(miss), seen: Object.keys(seen).length }; });
  ck('английские надписи: всё нарисованное переведено', en.miss.length === 0 && en.seen > 60, 'строк через tr: ' + en.seen + (en.miss.length ? ', без перевода: ' + en.miss.join(' | ') : ''));
  // понятность: помехи с тёмным контуром и цветом, низкое против высокого, пятна на льду бледные
  const look = await p.evaluate(() => { const SP = __slalom.sprites(), out = {}; const stat = c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let dark = 0, red = 0, n = 0; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 200) continue; n++; if (d[i] + d[i + 1] + d[i + 2] < 150) dark++; if (d[i] > 200 && d[i + 1] < 90 && d[i + 2] < 90) red++; } return { h: c.height, w: c.width, dark: Math.round(dark / n * 100), red: red }; };
    for (const k of ['branch', 'drift', 'hole', 'fisher', 'pile']) out[k] = stat(SP[k]); out.sled = stat(SP.sled[0]); out.dog = stat(SP.dog[0]);
    // пятно на льду: насколько оно отличается от льда вокруг (помеха отличается намного сильнее)
    __sandbox.back(); __sandbox.start({ hero: null, bot: 'still', seed: 2, day: 3, tod: 'day', ghost: false }); const a = __run.state(), V = __run.view; for (let i = 0; i < 90; i++) __run.tick(1 / 60, true); a.objs.length = 0; a.next = 1e9; a.t = 1; const c = V.c, g = c.getContext('2d'); const grab = () => g.getImageData(320 - 80, Math.round(V.HZ * 2 + (V.H - V.HZ) * 0.6), 130, Math.round((V.H - V.HZ) * 0.6)).data; V.T = 0; a.wx0 = 0;
    const lum = d => { let mn = 765, mx = 0; for (let i = 0; i < d.length; i += 4) { const q = d[i] + d[i + 1] + d[i + 2]; if (q < mn) mn = q; if (q > mx) mx = q; } return mn; };
    V.trail.length = 0; a.x = a.tx = 0.9; __run.paint(); out.iceMin = lum(grab()); a.objs.push({ k: 'drift', x: -0.3, z: 6, hw: 0.19, low: 0, vx: 0 }); __run.paint(); out.driftMin = lum(grab()); __sandbox.back(); return out; });
  ck('низкое и тонкое берётся прыжком, высокое и объёмное объезжается: ветка и санки вдвое ниже сугроба, полыньи с вешками и рыбака', look.branch.h <= 22 && look.sled.h <= 22 && look.drift.h >= 50 && look.hole.h >= 44 && look.fisher.h >= 60, JSON.stringify({ branch: look.branch.h, sled: look.sled.h, drift: look.drift.h, hole: look.hole.h, fisher: look.fisher.h }));
  ck('у помех тёмный контур, у сугроба и полыньи красные вешки; снежная куча на берегу без контура', look.branch.dark >= 15 && look.sled.dark >= 15 && look.drift.dark >= 8 && look.hole.dark >= 15 && look.drift.red > 40 && look.hole.red > 80 && look.pile.dark === 0 && look.pile.red === 0, JSON.stringify(look));
  ck('пятна и разметка на льду бледные (без тёмных точек), а помеха на том же льду тёмная', look.iceMin > 330 && look.driftMin < 150, 'самая тёмная точка льда ' + look.iceMin + ' из 765, с сугробом ' + look.driftMin);
  const fs = require('fs'); const src = fs.readFileSync(D + '/slalom-next.js', 'utf8') + fs.readFileSync(D + '/minigames/slalom.html', 'utf8') + fs.readFileSync(D + '/minigames/slalom-all.html', 'utf8') + fs.readFileSync(__filename, 'utf8'); ck('в текстах нет длинного тире', !src.includes(String.fromCharCode(8212)), '');
  const one = fs.readFileSync(D + '/minigames/slalom-all.html', 'utf8'); ck('однофайловая сборка свежая: в ней тот же код слалома', one.includes(fs.readFileSync(D + '/slalom-next.js', 'utf8')) && one.includes('id="yard"'), 'python3 minigames/build_slalom.py');

  // снимки: участки трассы, погода, погоня, трамплин и трюк, падения, призрак, итог, все виды
  if (OUT) {
    const jobs = [
      { name: 'sl_clarity_all', day: 3, tod: 'day', seed: 7, sec: 3, after: "a.objs.length=0;a.next=1e9;const ob=(k,x,z,hw,low,m)=>a.objs.push(Object.assign({k,x,z,hw,low,vx:0},m||{}));ob('branch',-0.6,5,0.22,1);ob('sled',0.1,7,0.15,1,{vx:0.01});ob('crack',0.65,6,0.3,1);ob('drift',-0.55,14,0.19,0);ob('hole',0.05,15,0.18,0);ob('dog',0.6,13,0.12,0,{dir:1});ob('fisher',-0.2,24,0.2,0);a.objs.push({k:'ramp',x:0.55,z:24,hw:0.2});a.objs.push({k:'coin',x:-0.1,z:4,hw:0.1});a.objs.push({k:'coin',x:-0.1,z:9,hw:0.1});", more: 1 },
      { name: 'sl_clarity_run60', day: 2, tod: 'day', seed: 9, sec: 62 },
      { name: 'sl_clarity_run100_morning', day: 1, tod: 'morning', seed: 5, sec: 100 },
      { name: 'sl_minitrick', day: 3, tod: 'day', seed: 7, sec: 5, bot: 'still', after: "a.objs.length=0;a.next=1e9;__slalom.jump(a);for(let i=0;i<10;i++)__run.tick(1/60);__slalom.jump(a);", more: 8 },
      { name: 'sl_ramp_calm', day: 2, tod: 'day', seed: 6, sec: 70, until: "a.ev.indexOf('rampland')>=0 || (a.jt<0 && a.calmD>a.dist+a.v*1.9)", more: 6 },
      { name: 'sl_pond_village_day', day: 3, tod: 'day', seed: 7, sec: 9 },
      { name: 'sl_narrow_bridge', day: 2, tod: 'day', seed: 7, sec: 80, until: "__slalom.geo(a,a.dist+14).k==='narrow' && Math.abs(a.dist+14-__slalom.geo(a,a.dist+14).seg.mid)<2" },
      { name: 'sl_fork_enter_night', day: 5, tod: 'night', seed: 1, sec: 80, until: "__slalom.geo(a,a.dist).k==='fork' && a.dist-__slalom.geo(a,a.dist).seg.d0>4 && a.dist-__slalom.geo(a,a.dist).seg.d0<8" },
      { name: 'sl_fork_arms', day: 2, tod: 'day', seed: 1, sec: 80, until: "__slalom.geo(a,a.dist).k==='fork' && a.dist-__slalom.geo(a,a.dist).seg.d0>60" },
      { name: 'sl_fullcrack', day: 1, seed: 12, sec: 60, until: "a.objs.some(o=>o.full&&o.z<22&&o.z>16)" },
      { name: 'sl_chase_dog_sunset', day: 0, seed: 3, sec: 16, after: "a.chase={k:'dog',t:6,T:0,out:0};", more: 90 },
      { name: 'sl_chase_broom', day: 2, tod: 'day', seed: 4, sec: 12, after: "a.chase={k:'broom',t:6,T:0,out:0};", more: 150 },
      { name: 'sl_ramp', day: 1, seed: 5, sec: 3, after: "a.objs.length=0;a.next=1e9;a.objs.push({k:'ramp',x:a.x,z:14,hw:0.2});", more: 40 },
      { name: 'sl_ramp_fly', day: 1, seed: 5, sec: 3, bot: 'still', after: "a.objs.length=0;a.next=1e9;a.objs.push({k:'ramp',x:a.x,z:6,hw:0.2});", more: 46 },
      { name: 'sl_trick', day: 6, tod: 'day', seed: 5, sec: 3, bot: 'still', after: "a.objs.length=0;a.next=1e9;a.objs.push({k:'ramp',x:a.x,z:6,hw:0.2});for(let i=0;i<40;i++)__run.tick(1/60);__slalom.jump(a);for(let i=0;i<6;i++)__run.tick(1/60);__slalom.jump(a);", more: 14 },
      { name: 'sl_powerups_combo', day: 3, tod: 'day', seed: 3, sec: 6, after: "a.combo=22;a.comboT=2.5;a.mag=6;a.shield=1;a.objs.push({k:'pw',p:'thermos',x:-0.5,z:10,hw:0.13},{k:'pw',p:'boost',x:0,z:14,hw:0.13},{k:'pw',p:'magnet',x:0.5,z:18,hw:0.13},{k:'pw',p:'shield',x:-0.2,z:24,hw:0.13});", more: 5 },
      { name: 'sl_boost_lines', day: 2, tod: 'day', seed: 6, sec: 8, after: "a.boost=3;", more: 20 },
      { name: 'sl_wx_snow', day: 3, tod: 'day', seed: 12, sec: 30, until: "V.wx==='snow' && a.t%16>8" },
      { name: 'sl_wx_wind', day: 2, tod: 'evening', seed: 12, sec: 60, until: "V.wx==='wind' && a.t%16>8 && a.t>20" },
      { name: 'sl_wx_sun', day: 1, seed: 12, sec: 60, until: "V.wx==='sun' && a.t%16>8" },
      { name: 'sl_far_fog', day: 3, tod: 'day', seed: 12, sec: 170, until: 'a.dist>2300' },
      { name: 'sl_fall_drift', day: 2, tod: 'day', seed: 9, sec: 4, bot: 'still', after: "a.objs.length=0;a.next=1e9;a.objs.push({k:'drift',x:a.x,z:3,hw:0.19,low:0,vx:0});", more: 36 },
      { name: 'sl_fall_hole', day: 2, tod: 'day', seed: 9, sec: 4, bot: 'still', after: "a.objs.length=0;a.next=1e9;a.objs.push({k:'hole',x:a.x,z:3,hw:0.18,low:0,vx:0});", more: 36 },
      { name: 'sl_snowball', day: 3, tod: 'day', seed: 9, sec: 4, bot: 'still', after: "a.objs.length=0;a.next=1e9;a.objs.push({k:'snow',x:1.25,x0:1.25,z:16,hw:0.09,dir:-1,go:2,sp:1.2});", more: 40 },
      { name: 'sl_splat', day: 3, tod: 'day', seed: 9, sec: 4, bot: 'still', after: 'a.splat=1.6;', more: 3 },
      { name: 'sl_fisher', day: 3, tod: 'morning', seed: 9, sec: 4, bot: 'still', after: "a.objs.length=0;a.next=1e9;a.objs.push({k:'fisher',x:0.5,z:9,hw:0.2,low:0,vx:0,fish:1},{k:'fisher',x:-0.55,z:13,hw:0.2,low:0,vx:0,flip:1});", more: 12 },
      { name: 'sl_ghost', day: 2, tod: 'day', seed: 21, sec: 14, ghost: 1, after: 'V.ghost.s.forEach(q=>q[0]+=14);', more: 2 },
      { name: 'sl_record_kids', day: 5, tod: 'evening', seed: 8, sec: 20, rec: 150, until: "V.side.some(o=>o.k==='kids'&&o.z<9)" },
      { name: 'sl_end_daily', day: 4, bot: 'avg', seed: 11, sec: 280, daily: 1, until: 'false' },
      { name: 'sl_end_task_en', day: 2, tod: 'day', bot: 'strong', seed: 14, sec: 380, daily: 1, lang: 'en', until: 'false', opts: { task: 'coins30' } },
      { name: 'sl_rule_en', rule: 1, sec: 0.2, lang: 'en' }
    ];
    for (const [d, t, sec] of [[1, 'morning', 52], [3, 'night', 40], [5, 'night', 47], [4, 'night', 30], [6, 'day', 55], [0, 'evening', 20], [2, 'day', 33]]) jobs.push({ name: 'sl_day' + d + '_' + t, day: d, tod: t, seed: 7 + d, sec: sec });
    for (const j of jobs) { await p.evaluate(j => { __sandbox.back(); const S = __sandbox.S; S.rec = j.rec == null ? 640 : j.rec; S.rule = j.rule ? 0 : 1; S.daily = j.daily ? 1 : 0; S.lang = j.lang || 'ru'; S.ghost = ''; S.ghostOn = 1; S.friend = ''; S.badges = [];
        if (j.ghost) { const g = __slalom.make({ seed: 5 }), R = () => 0.5; for (let i = 0; i < 60 * 40; i++) { __slalom.bot(g, __slalom.bots.strong, R); __slalom.step(g, 1 / 60); } S.ghost = __slalom.result(g, 0).ghost; }
        __sandbox.start(Object.assign({ day: j.day, tod: j.tod || 'day', bot: j.bot || 'perfect', seed: j.seed || 7 }, j.opts || {})); const a = __run.state(), cond = j.until ? new Function('a', 'V', 'return ' + j.until) : null;
        for (let i = 0; i < (j.sec || 20) * 60 + 70; i++) { __run.tick(1 / 60, i % 30 !== 0); if (cond && a.ph === 'play' && cond(a, __run.view)) break; }
        __run.paint(); if (j.after) new Function('a', 'V', j.after)(a, __run.view); for (let i = 0; i < (j.more || 0); i++) __run.tick(1 / 60); __run.paint(); }, j); await shot(j.name); }
    await p.evaluate(() => { __sandbox.back(); const S = __sandbox.S; S.rec = 0; S.ghost = ''; S.badges = []; S.daily = 0; S.lang = 'ru'; __sandbox.save(); });
  }
  ck('ошибок в игре нет', errs.length === 0, errs.join(' | '));
  let fail = 0; for (const [ok, n, d] of checks) { if (!ok) fail++; console.log((ok ? 'ok   ' : 'FAIL ') + n + (d ? '  [' + d + ']' : '')); }
  console.log(fail ? 'FAIL: ' + fail : 'PASS: слалом работает (' + checks.length + ' проверок, по ' + N + ' заездов ботов)'); await b.close(); process.exit(fail ? 1 : 0);
})();
