// Проверка «3 на 3 во дворе», второй и третий круг: node 3na3check.js [матчей на бота и ступень]. Боты играют серии матчей без рисования в обоих режимах управления (А и Б),
// потом правила и новые механики по шагам, потом живая песочница 3na3.html. Снимки 390x844 и 360x640 кладутся в папку из R3_OUT (по умолчанию minigames/3na3-shots).
// R3_FAST=1: без живых матчей бота в настоящем времени.
const { chromium } = require('playwright'); const fs = require('fs'); const D = __dirname; const N = +process.argv[2] || 60; const OUT = process.env.R3_OUT || D + '/3na3-shots'; const FAST = !!process.env.R3_FAST;
// доли побед первого круга (режим был один, как нынешний Б): по ним сверяются оба режима второго круга
const R1 = { ace: [100, 100, 88, 87, 63, 48], good: [100, 100, 85, 62, 43, 30], mid: [98, 90, 68, 28, 25, 5] };

// правила и механики по шагам: выполняется в странице
const unit = () => {
  const R = window.__r3na3, o = {}; let q, i;
  const run = (q, n) => { for (let k = 0; k < n; k++) R.step(q, 1 / 60); };
  const mk = (x) => { const q = R.make(Object.assign({ sim: 1, rnd: () => 0.5, events: false, mode: 'B' }, x || {})); run(q, 80); return q; };            // после паузы перед началом
  const away = (q, t) => q.s.forEach(s => { if (s.t === t) { s.x = 276 + s.i * 4; s.y = 280; s.vx = s.vy = 0; s.stun = 9; } });          // убрать команду с дороги
  const far = (q) => q.s.forEach(s => { if (s.t === 1) { s.x = 30 + s.i * 4; s.y = 120; s.stun = 9; } s.vx = s.vy = 0; });
  const puck = (q, x, y, vx, vy, fromY, who) => { Object.assign(q.puck, { own: -1, x, y, vx, vy, fromY, who: who == null ? 0 : who, by: who >= 3 ? 1 : 0, shot: true, pass: -1, top: false, wall: 0, one: false, boot: false, pow: 1 }); };
  const give = (q, k) => { Object.assign(q.puck, { own: k, shot: false, pass: -1, by: q.s[k].t }); q.s[k].prot = 0; };
  const tap = (q) => { R.down(q, 300, 497); return R.up(q); };
  const flick = (q, dir) => { R.down(q, 300, 497); R.move(q, 300 + dir * 30, 497); return R.up(q); };   // круг 5: быстрый мазок это рывок
  // ---- правила первого круга (режим Б: ведёшь героя) ----
  q = R.make({ sim: 1, mode: 'B' }); o.start = [q.s.length, q.s.filter(s => s.t === 0).length, q.puck.own, q.ph, q.sc.join(':'), q.to];
  q = mk(); away(q, 1); puck(q, 160, 130, 0, -500, 200); run(q, 10); o.goal = [q.sc.join(':'), q.ph, q.st.heroG];
  q = mk(); away(q, 1); puck(q, 160, 130, 0, -500, 400); run(q, 10); o.far = [q.sc.join(':'), q.ph, q.st.noGoal];
  q = mk(); away(q, 1); puck(q, 160 + R.gh + 1, 130, 0, -500, 200); run(q, 10); o.post = [q.sc.join(':'), q.st.posts];
  q = mk(); away(q, 1); puck(q, 60, 130, 0, -500, 200); run(q, 10); o.wide = [q.sc.join(':'), q.ph, q.puck.vy > 0];
  q = mk(); away(q, 1); away(q, 0); puck(q, 30, 180, -400, 0, 200); q.puck.shot = false; run(q, 10); o.side = [q.ph, q.puck.vx > 0];
  q = mk(); q.s.forEach(s => { if (s.t === 1) { s.x = 160; s.y = 134; s.role = 'keep'; s.noPick = 0; } }); puck(q, 160, 200, 0, -600, 200); run(q, 12); o.block = [q.sc.join(':'), q.puck.shot];
  q = mk(); away(q, 0); puck(q, 160, 440, 0, 500, 300, 3); const h0 = q.heat; run(q, 10); o.rival = [q.sc.join(':'), +(q.heat - h0).toFixed(2), q.ph, q.fire]; run(q, 60 * 6); o.after = [q.ph, q.puck.own, Math.round(q.s[0].y)];
  q = mk(); away(q, 1); puck(q, 160, 130, 0, -500, 200); run(q, 60 * 6); o.after1 = [q.ph, q.puck.own >= 3];
  q = mk(); q.sc = [4, 2]; away(q, 1); puck(q, 160, 130, 0, -500, 200); run(q, 60 * 8); o.five = [q.sc.join(':'), q.win, q.how, q.ph];
  q = mk(); q.sc = [1, 4]; away(q, 0); puck(q, 160, 440, 0, 500, 300, 3); run(q, 60 * 8); o.five0 = [q.sc.join(':'), q.win, q.how, q.ph];
  q = mk(); q.sc = [2, 1]; q.left = 0.05; run(q, 60 * 4); o.lamp1 = [q.win, q.how, q.ph];
  q = mk(); q.sc = [1, 3]; q.left = 0.05; run(q, 60 * 4); o.lamp0 = [q.win, q.how, q.ph];
  q = mk(); q.sc = [2, 2]; q.left = 0.05; run(q, 5); o.gold = [q.gold, q.gh >= R.ghw, q.ph, q.win]; away(q, 1); puck(q, 160 + R.gh + 10, 130, 0, -500, 200); run(q, 60 * 8); o.gold1 = [q.sc.join(':'), q.win, q.how, q.ph];
  q = mk(); away(q, 1); const x0 = q.s[0].x; R.stick(q, 1, 0); run(q, 30); o.move = Math.round(q.s[0].x - x0); run(q, 6); o.speed = Math.round(q.s[0].vx); R.stick(q, 0, 0); run(q, 40); o.stop = Math.round(Math.abs(q.s[0].vx));
  q = mk(); away(q, 1); q.heat = 0.9; R.down(q, 240, 400); run(q, 70); o.breath = [q.wasFull, +q.heat.toFixed(2), q.breath];
  q = mk(); away(q, 1); R.down(q, 240, 400); for (i = 0; i < 70; i++) { R.move(q, 240 + (i % 2 ? 9 : -9), 400); R.step(q, 1 / 60); } o.shaky = +q.breath.toFixed(2);
  q = mk(); q.s[0].y = 200; q.heat = 0.9; q.breath = 0; const wide = R.spread(q); q.heat = 0; q.breath = 1; o.spread = [+wide.toFixed(3), +R.spread(q).toFixed(3)];
  q = mk(); away(q, 1); q.s[0].y = 220; q.s[0].x = 160; R.down(q, 240, 400); run(q, 70); o.shot = [R.up(q), q.puck.own, q.puck.shot, q.puck.top, q.st.shots, q.st.top]; run(q, 30); o.shotGoal = [q.sc.join(':'), q.st.goals, q.msg && q.msg.b];
  q = mk(); away(q, 1); q.s[0].y = 220; q.s[0].x = 160; R.down(q, 240, 400); run(q, 5); R.move(q, 258, 400); run(q, 66); o.aim = [Math.round(q.aim.x), q.aim.armed]; R.up(q); o.aimV = q.puck.vx > 0;
  q = mk(); away(q, 1); R.down(q, 300, 497); run(q, 3); o.pass = [R.up(q), q.puck.pass, q.st.passes, q.st.shots]; run(q, 45); o.passGot = q.puck.own;
  // наезд: без шайбы въехал в соперника, шайба твоя. Соперник вплотную отбирает у героя
  q = R.make({ sim: 1, rnd: () => 0, events: false, mode: 'B' }); run(q, 80); q.puck.own = 3; q.s[3].prot = 0; q.s[3].x = 160; q.s[3].y = 300; q.s[0].x = 160; q.s[0].y = 312; run(q, 3); o.steal = [q.puck.own, q.st.steals];
  q = R.make({ sim: 1, rnd: () => 0, events: false, mode: 'B' }); run(q, 80); q.s[0].prot = 0; q.s[3].x = q.s[0].x; q.s[3].y = q.s[0].y - 10; const h1 = q.heat; run(q, 2); o.lost = [q.puck.own, q.st.lost, +(q.heat - h1).toFixed(2)];
  o.tiers = R.tiers.map(t => t.id); o.cfg = [0, 1, 2, 3, 4, 5, 6].map(l => { const c = R.cfg(l); return [c.v, c.kv, +c.steal.toFixed(2), +c.err.toFixed(3), +c.read.toFixed(2), c.reach]; });
  o.names = [0, 1, 2, 3, 4, 9].map(l => R.tierOf(l).id + R.shift(l)); o.kids = Object.keys(R.kids).join(); o.girl = R.kids.yula.braids; o.rules = R.rules.map(r => r.length);

  // ---- 1. цвета команд ----
  const Y = R.colors.me[0], RD = R.colors.riv[0], OR = R.colors.jan[0], rgb = c => [1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16)), dist = (a, b) => Math.round(Math.hypot(...rgb(a).map((v, k) => v - rgb(b)[k])));
  o.colDist = [dist(Y, RD), dist(Y, OR), dist(Y, '#4b5270'), dist(RD, '#4b5270'), dist(OR, '#4b5270')];
  o.wear = [0, 1, 2, 3].map(lv => { const q = R.make({ sim: 1, level: lv, pair: ['sht', 'yula'], mode: 'A' }); const mates = q.s.slice(1, 3).map(s => s.look), riv = q.s.slice(3).map(s => s.look);
    return [mates.every(l => l.hatc === Y && l.scarf === Y && l.hat !== 'none' && l.team === 0), lv === 3 ? riv.every(l => l.vest && l.coat === OR && ![l.hatc, l.scarf, l.mit, l.hat2].includes(Y)) : riv.every(l => l.hatc === RD && l.scarf === RD && l.hat !== 'none' && l.team === 1),
      mates.concat(riv).every(l => ![l.coat, l.coat2].includes(l.teamc === Y ? RD : Y))]; });
  // домашняя одежда остаётся: у ребят в команде свои куртки, штаны, обувь
  o.home = (() => { const q = R.make({ sim: 1, pair: ['push', 'rik'] }); return q.s.slice(1, 3).every(s => s.look.coat === R.kids[s.id].coat && s.look.pants === R.kids[s.id].pants && s.look.boots === R.kids[s.id].boots) && q.s.slice(3).every(s => s.look.coat === R.kids[s.id].coat) && new Set(q.s.slice(1).map(s => s.look.coat)).size === 5; })();
  o.fans = R.fans.every(f => ![f.hatc, f.hat2, f.scarf, f.coat, f.mit].some(c => c === Y || c === RD || c === OR));

  // ---- 2. режимы управления ----
  // А: шайба у партнёра: ведёшь его; пас: ведёшь принимающего; в защите: ближайшего к шайбе, но не сторожа
  q = mk({ mode: 'A' }); away(q, 1); o.ctlStart = [q.ctl, q.s[0].man]; give(q, 1); run(q, 1); o.ctlOwn = [q.ctl, q.s[1].man, q.s[0].man];
  const x1 = q.s[1].x, hx = q.s[0].x; R.stick(q, 1, 0); run(q, 30); o.ctlMove = [Math.round(q.s[1].x - x1) > 50, Math.abs(q.s[0].tvx) < 190]; R.stick(q, 0, 0);
  q = mk({ mode: 'A' }); away(q, 1); q.s[1].x = 100; q.s[1].y = 340; q.s[2].x = 220; q.s[2].y = 320; q.s[0].x = 160; q.s[0].y = 400; R.stick(q, 0.9, -0.4); const pr = tap(q); R.stick(q, 0, 0); const to = q.puck.pass; run(q, 2); o.ctlPass = [pr, to, q.ctl]; run(q, 50); o.ctlRecv = [q.puck.own, q.ctl];
  q = mk({ mode: 'A', pair: ['sht', 'val'] }); give(q, 3); q.s[3].x = 200; q.s[3].y = 380; q.s[3].prot = 9; q.s[0].x = 60; q.s[0].y = 200; q.s[1].x = 215; q.s[1].y = 360; q.s[2].x = 160; q.s[2].y = 430; q.ctlT = -9; q.roleT = 0; run(q, 2); const c1 = q.ctl, r2 = q.s[2].role; q.s[1].x = 40; q.s[1].y = 125; q.ctlT = -9; run(q, 3); o.ctlDef = [c1, r2, q.ctl, q.s[2].role];
  // Б: всегда герой; шайба у партнёра, тап: он отдаёт сразу, тем же шагом
  q = mk({ mode: 'B' }); away(q, 1); q.s[1].x = 100; q.s[1].y = 260; q.s[0].x = 200; q.s[0].y = 220; give(q, 1); q.s[1].prot = 2; run(q, 2); o.ctlB = [q.ctl, q.s[0].man, q.s[1].man]; o.call = [tap(q), q.puck.own, q.puck.pass]; run(q, 60); o.callGot = q.puck.own;
  // тап прямо по партнёру: пас именно ему (оба режима)
  q = mk({ mode: 'B' }); away(q, 1); q.s[1].x = 80; q.s[1].y = 300; q.s[2].x = 240; q.s[2].y = 200; o.tapAt = [R.tapAt(q, 80, 284), q.puck.pass]; q = mk({ mode: 'A' }); away(q, 1); q.s[1].x = 80; q.s[1].y = 300; q.s[2].x = 240; q.s[2].y = 200; o.tapAt.push(R.tapAt(q, 240, 184), q.puck.pass);
  // очки двора: гол героя вдвое дороже гола партнёра
  q = mk({ mode: 'A' }); away(q, 1); puck(q, 160, 130, 0, -500, 200, 0); run(q, 10); const pHero = q.pts; q = mk({ mode: 'A' }); away(q, 1); puck(q, 160, 130, 0, -500, 200, 1); run(q, 10); o.pts = [pHero, q.pts, q.st.heroG, q.st.kidG];

  // ---- 3. партнёры и характеры ----
  o.pairs = []; for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) { const pr = [R.ids[a], R.ids[b]], q0 = R.make({ sim: 1, level: 0, pair: pr }), q1 = R.make({ sim: 1, level: 1, pair: pr }), q3 = R.make({ sim: 1, level: 3, pair: pr });
    o.pairs.push([q0.s[0].id, q0.s.slice(1, 3).map(s => s.id).join('+') === pr.join('+'), q0.s.slice(3).map(s => s.id).sort().join() === R.ids.filter(id => !pr.includes(id)).sort().join(), q1.s.slice(3).every(s => !R.kids[s.id]), q3.s.slice(3).every(s => s.look.broom), q1.rest.length]); }
  o.badPair = [R.pairOf(['sht', 'sht']).join(), R.pairOf(['zzz', 'val']).join(), R.pairOf(null).join(), R.pairOf(['yula', 'rik']).join()];
  const mateCfg = id => R.make({ sim: 1, pair: [id, id === 'sht' ? 'val' : 'sht'] }).s[1].cfg, base = R.mate;
  o.mateBase = R.ids.map(id => { const c = mateCfg(id); return ['v', 'steal', 'err', 'pow', 'range', 'reach'].every(k => k === 'err' ? c[k] <= base[k] + 1e-9 : c[k] >= base[k] - 1e-9 || (id === 'val' && k === 'v')); });
  // Юла самая быстрая, Валенок самый медленный (когда ведёт игрок)
  o.mv = R.ids.map(id => { const q = mk({ mode: 'A', pair: [id, id === 'sht' ? 'val' : 'sht'] }); away(q, 1); give(q, 1); q.s[1].x = 40; q.s[1].y = 300; run(q, 1); R.stick(q, 1, 0); run(q, 50); return Math.round(q.s[1].vx); });
  // Валенок стоит у валенок: в защите сторож он; Пушка бьёт сам: из зоны броска бьёт чаще Юлы, а Юла чаще отдаёт
  q = mk({ mode: 'B', pair: ['val', 'yula'] }); give(q, 3); q.s[3].prot = 9; q.roleT = 0; run(q, 30); o.keeper = [q.s[1].role, Math.round(Math.hypot(q.s[1].x - 160, q.s[1].y - R.yb)) < 60];
  const act = (id) => { let shots = 0, passes = 0; const rnd = R.rng(7); for (let n = 0; n < 60; n++) { const q = R.make({ sim: 1, rnd, events: false, mode: 'B', pair: [id, id === 'val' ? 'sht' : 'val'] }); run(q, 80); q.s.forEach(s => { if (s.t === 1) { s.x = 250 + s.i * 6; s.y = 150; s.stun = 9; } }); q.s[3].x = 150; q.s[3].y = 196; q.s[3].stun = 0; q.s[3].cfg = Object.assign({}, q.s[3].cfg, { steal: 0 });
      q.s[1].x = 160; q.s[1].y = 222; q.s[0].x = 80; q.s[0].y = 330; give(q, 1); for (let k = 0; k < 90 && q.puck.own === 1; k++) R.step(q, 1 / 60); if (q.puck.shot) shots++; else if (q.puck.pass >= 0) passes++; } return [shots, passes]; };
  o.act = { push: act('push'), yula: act('yula') };
  // Штанга надёжный: у него шайбу отбирают реже, чем у Пушки
  const robbed = (id) => { let n = 0; const rnd = R.rng(3); for (let k = 0; k < 200; k++) { const q = R.make({ sim: 1, rnd, events: false, mode: 'A', level: 2, pair: [id, id === 'val' ? 'sht' : 'val'] }); run(q, 80); give(q, 1); run(q, 1); q.s[1].x = 160; q.s[1].y = 300; q.s[3].x = 160; q.s[3].y = 290; q.s[1].prot = 0; q.s[4].x = q.s[5].x = 30; q.s[4].y = q.s[5].y = 120; for (let j = 0; j < 30 && q.puck.own === 1; j++) { q.s[3].x = 160; q.s[3].y = 290; q.s[1].x = 160; q.s[1].y = 300; R.step(q, 1 / 60); } if (q.puck.own !== 1) n++; } return n; };
  o.robbed = [robbed('sht'), robbed('push')];
  // Рикошет хитрый: его бросок от валенка идёт в ворота, у остальных отскакивает
  const bootShot = (id) => { const q = mk({ mode: 'A', pair: [id, id === 'val' ? 'sht' : 'val'] }); away(q, 1); q.s[1].x = 160 + R.gh + 1; q.s[1].y = 200; give(q, 1); run(q, 1); puck(q, 160 + R.gh + 1, 130, 0, -500, 200, 1); q.puck.boot = !!q.s[1].cfg.boot; run(q, 10); return [q.sc.join(':'), q.msg && q.msg.b]; };
  o.boot = [bootShot('rik'), bootShot('sht')];

  // ---- 4. комбинации ----
  // бросок с лёта: принял пас и бросил за 0.6 с
  const oneT = (wait) => { const q = mk({ mode: 'A' }); away(q, 1); q.s[0].x = 100; q.s[0].y = 330; q.s[1].x = 190; q.s[1].y = 283; q.s[2].x = 60; q.s[2].y = 420; R.tapAt(q, 190, 267); let n = 0; while (q.puck.own !== 1 && n++ < 90) R.step(q, 1 / 60); const win = q.onet; R.down(q, 300, 497); run(q, wait); const r = R.up(q); return [r, q.puck.one, Math.round(Math.hypot(q.puck.vx, q.puck.vy)), q.st.onet, +win.toFixed(2), q.ctl]; };
  o.one = oneT(16); o.oneLate = oneT(60);
  // разброс с лёта уже обычного, голова та же
  o.oneSpread = (() => { const sp = (one) => { let s = 0; const rnd = R.rng(5); for (let n = 0; n < 300; n++) { const q = R.make({ sim: 1, rnd, events: false, mode: 'A' }); run(q, 80); away(q, 1); q.s[0].x = 160; q.s[0].y = 230; q.heat = 0.5; q.onet = one ? 0.5 : 0; R.down(q, 300, 497); run(q, 15); R.up(q); s += Math.abs(Math.atan2(q.puck.vx, -q.puck.vy)); } return s / 300; }; return [+sp(true).toFixed(3), +sp(false).toFixed(3)]; })();
  // отпустил палец, пока пас ещё летит: бросок случится сам в момент приёма
  q = mk({ mode: 'A' }); away(q, 1); q.s[0].x = 80; q.s[0].y = 340; q.s[1].x = 190; q.s[1].y = 283; q.s[2].x = 60; q.s[2].y = 420; R.tapAt(q, 190, 267); run(q, 2); R.down(q, 300, 497); run(q, 15); const rq = R.up(q); let nn = 0; while (!q.puck.shot && nn++ < 90) R.step(q, 1 / 60); o.oneBuf = [rq, q.puck.shot, q.puck.one, q.st.onet]; run(q, 40); o.oneGoal = [q.sc.join(':'), q.msg && q.msg.a, q.msg && q.msg.b, q.lastPts, q.st.oneGoals];
  // партнёр в режиме Б сам бьёт с лёта после паса героя (Пушка почти всегда)
  o.mateOne = (() => { let n = 0; const rnd = R.rng(9); for (let k = 0; k < 40; k++) { const q = R.make({ sim: 1, rnd, events: false, mode: 'B', pair: ['push', 'val'] }); run(q, 80); away(q, 1); q.s[0].x = 100; q.s[0].y = 260; q.s[1].x = 200; q.s[1].y = 200; q.s[2].x = 60; q.s[2].y = 420; R.tapAt(q, 200, 184); run(q, 70); if (q.st.mateOne) n++; } return n; })();
  // ---- круг 4 ----
  const N4 = {};
  // открытый у ворот партнёр: пас ему, он бьёт с лёта сам, управление остаётся на пасующем (оба режима)
  const autoP = (md) => { const q = mk({ mode: md }); away(q, 1); q.s[0].x = 160; q.s[0].y = 300; q.s[1].x = 220; q.s[1].y = 200; q.s[2].x = 60; q.s[2].y = 430; const rd = [R.ready(q, q.s[1]), R.ready(q, q.s[2])]; const r = R.tapAt(q, 220, 184), au = q.puck.auto; let ctl = 0; for (let k = 0; k < 120 && q.ph === 'play'; k++) { R.step(q, 1 / 60); if (q.ctl !== 0) ctl = q.ctl; } return [rd.join(), r, au, ctl, q.st.mateOne, q.sc.join(':'), q.msg && q.msg.b, q.lastPts, q.st.autoPass]; };
  N4.autoA = autoP('A'); N4.autoB = autoP('B');
  // партнёр закрыт (соперник на линии броска): он не «открыт», после паса в режиме А ведёшь принявшего
  q = mk({ mode: 'A' }); away(q, 1); q.s[0].x = 160; q.s[0].y = 300; q.s[1].x = 220; q.s[1].y = 200; q.s[2].x = 60; q.s[2].y = 430; q.s[3].x = 190; q.s[3].y = 150; q.s[3].stun = 0; N4.closed = [R.ready(q, q.s[1])]; q.s[3].stun = 9; q.s[3].x = 300; q.s[3].y = 300; q.s[1].y = 285; N4.closed.push(R.ready(q, q.s[1]));
  // после нашего паса сторож соперника полсекунды стоит, где стоял; потом снова едет
  q = mk({ mode: 'A', level: 3 }); q.s[0].x = 100; q.s[0].y = 330; q.s[1].x = 230; q.s[1].y = 320; q.s[2].x = 60; q.s[2].y = 440; q.s[0].prot = 9; q.roleT = 0; run(q, 30); { const k = q.s.find(s => s.role === 'keep' && s.t === 1); if (k) { tap(q); N4.lateJan = +k.late.toFixed(2); } }
  q = mk({ mode: 'A', level: 2 }); q.s[0].x = 100; q.s[0].y = 330; q.s[1].x = 230; q.s[1].y = 320; q.s[2].x = 60; q.s[2].y = 440; q.s[0].prot = 9; q.roleT = 0; run(q, 30); { const k = q.s.find(s => s.role === 'keep' && s.t === 1); if (k) { tap(q); N4.lateBig = +k.late.toFixed(2); } }
  q = mk({ mode: 'A', level: 1 }); q.s[0].x = 100; q.s[0].y = 330; q.s[1].x = 230; q.s[1].y = 320; q.s[2].x = 60; q.s[2].y = 440; q.s[0].prot = 9; q.roleT = 0; run(q, 30); { const k = q.s.find(s => s.role === 'keep' && s.t === 1); N4.late = [!!k]; if (k) { tap(q); const x0 = k.x, y0 = k.y; N4.late.push(+k.late.toFixed(1)); let mv = 0; for (let j = 0; j < 27; j++) { R.step(q, 1 / 60); if (k.role === 'keep') mv = Math.max(mv, Math.hypot(k.x - x0, k.y - y0)); } N4.late.push(mv < 3); run(q, 40); N4.late.push(k.late <= 0, Math.hypot(k.x - x0, k.y - y0) > 3 || k.role !== 'keep'); } }
  // везёшь шайбу один: две секунды спокойно, потом давление растёт (q.lone от 0 до 2); отдал пас: счёт заново
  q = mk({ mode: 'A' }); away(q, 1); q.s[0].x = 160; q.s[0].y = 400; q.s[1].x = 100; q.s[1].y = 350; q.s[2].x = 220; q.s[2].y = 350; give(q, 0); q.s[0].carry = 0; run(q, 100); N4.lone = [q.lone]; run(q, 60); N4.lone.push(q.lone > 0 && q.lone < 2); run(q, 120); N4.lone.push(q.lone); tap(q); run(q, 40); N4.lone.push(q.puck.own, q.lone);
  // клюшка соперника достаёт дальше, когда везёшь долго: с 24 точек шайбу не отнять сразу, а после четырёх секунд отнимают
  const press = (carry) => { const q = R.make({ sim: 1, rnd: () => 0, events: false, mode: 'A' }); run(q, 80); q.s.forEach(s => { s.vx = s.vy = 0; if (s.t === 1 && s.i !== 3) { s.x = 290; s.y = 120; s.stun = 9; } }); q.s[0].x = 160; q.s[0].y = 300; q.s[3].x = 160; q.s[3].y = 276; q.s[3].stun = 0; give(q, 0); q.s[0].carry = carry; R.step(q, 1 / 60); return q.puck.own; };
  N4.press = [press(0), press(4.5)];
  // тычок без случайности: достал до неприкрытой шайбы: она твоя при любом жребии
  const pk4 = (rv, setup) => { const q = R.make({ sim: 1, rnd: () => rv, events: false, mode: 'A' }); run(q, 80); give(q, 3); q.s[3].x = 160; q.s[3].y = 300; q.s[3].fx = 0; q.s[3].fy = 1; q.s[0].x = 160; q.s[0].y = 328; q.s[1].x = q.s[2].x = 30; q.ctlT = -9; q.lock = q.T + 9; if (setup) setup(q); const r = tap(q); return [r, q.puck.own, q.s[0].frz > 0.9, tap(q)]; };
  N4.poke = [pk4(0), pk4(0.99), pk4(0.5, q => { q.s[3].prot = 0.6; }), pk4(0.5, q => { q.s[3].fy = -1; }), pk4(0.5, q => { q.s[3].shield = 0.5; }), pk4(0.5, q => { q.s[0].y = 345; }), pk4(0.5, q => { q.s[0].y = 420; })];
  // после тычка мимо секунду стоишь: палец ведёт, а игрок не едет
  q = R.make({ sim: 1, rnd: () => 0.5, events: false, mode: 'A' }); run(q, 80); give(q, 3); q.s[3].x = 160; q.s[3].y = 300; q.s[3].prot = 9; q.s[0].x = 160; q.s[0].y = 328; q.s[1].x = q.s[2].x = 30; q.lock = q.T + 9; tap(q); { const y0 = q.s[0].y; R.stick(q, 0, 1); run(q, 50); N4.frz = [Math.abs(q.s[0].y - y0) < 4]; run(q, 40); N4.frz.push(q.s[0].y - y0 > 10); }
  // соперник с шайбой, когда ты рядом, прикрывает её по кругу: то закрыта (щит), то открыта
  q = R.make({ sim: 1, rnd: R.rng(4), events: false, mode: 'A', level: 3 }); run(q, 80); { let cov = 0, open = 0; for (let k = 0; k < 60 * 5; k++) { give(q, 3); q.s[3].x = 160; q.s[3].y = 250; q.s[0].x = 160; q.s[0].y = 285; q.s[4].x = q.s[5].x = 290; q.s[4].y = q.s[5].y = 110; q.lock = q.T + 9; q.s[3].think = Math.min(q.s[3].think, 0.05); const sh = q.s[3].shield, cd = q.s[3].shCd; R.step(q, 1 / 60); q.s[3].fx = 0; q.s[3].fy = 1; if (q.puck.own !== 3) { give(q, 3); q.s[3].shield = sh; q.s[3].shCd = cd; } if (R.covered(q, q.s[3], q.s[0])) cov++; else open++; } N4.shield = [cov > 30, open > 30, cov, open]; }
  // перехват: встал на линию паса соперников: шайба твоя
  q = mk({ mode: 'A' }); q.s.forEach(s => { s.vx = s.vy = 0; }); q.s[3].x = 80; q.s[3].y = 250; q.s[4].x = 250; q.s[4].y = 250; q.s[5].x = 290; q.s[5].y = 110; q.s[0].x = 170; q.s[0].y = 252; q.s[1].x = q.s[2].x = 40; q.s[1].y = 440; q.s[2].y = 460; q.lock = q.T + 9; Object.assign(q.puck, { own: -1, x: 95, y: 250, vx: 400, vy: 0, pass: 4, by: 1, who: 3, shot: false }); run(q, 20); N4.icept = [q.puck.own, q.st.icept, q.st.steals, q.msg && q.msg.a];
  o.N4 = N4;

  // ---- 5. праздник гола ----  // ---- 5. праздник гола ----
  q = mk({ mode: 'A' }); away(q, 1); q.s[1].vx = 100; q.s[1].stun = 0; puck(q, 160, 130, 0, -500, 200); run(q, 4); const sx0 = q.s[1].x; o.party = [q.ph, q.slow > 0, q.flash > 0, !!q.bootJ && q.bootJ.top === 1, q.s.filter(s => s.t === 0 && s.up > 0).length, q.parts.length > 10, q.puck.gone]; run(q, 30); o.slowMove = +(q.s[1].x - sx0).toFixed(1); const phs = new Set(); for (i = 0; i < 60 * 6; i++) { R.step(q, 1 / 60); phs.add(q.ph); } o.partyPh = [...phs].join(); o.partyLen = +(3.6).toFixed(1);

  // ---- 6. финал ----
  q = mk({ mode: 'A' }); const evs = []; q.ev = k => evs.push(k); o.tempo0 = R.tempo(q); q.sc = [1, 0]; q.left = 30.2; run(q, 20); o.fin = [q.final, R.tempo(q), evs.includes('final'), q.msg && q.msg.a]; q.left = 0.05; run(q, 60 * 4); o.finEnd = [q.win, q.how];
  q = mk({ mode: 'A' }); const ev2 = []; q.ev = k => ev2.push(k); q.sc = [3, 4]; away(q, 1); puck(q, 160, 130, 0, -500, 200); run(q, 10); o.dec = [q.sc.join(':'), q.decider, q.win]; run(q, 60 * 4); o.dec2 = [q.ph, ev2.includes('decider'), R.tempo(q), q.msg && q.msg.a]; away(q, 0); q.ph = 'play'; puck(q, 160, 440, 0, 500, 300, 3); run(q, 60 * 8); o.dec3 = [q.sc.join(':'), q.win, q.how, q.ph];

  // ---- 7 и 8. приёмы соперников и двор ----
  const E = {};
  // соседи: ложный пас (наш ближний на миг теряется) и подножка (шайба выбита, нарушения нет)
  q = mk({ mode: 'A', level: 1 }); give(q, 3); q.s[3].x = 160; q.s[3].y = 250; q.s[0].x = 170; q.s[0].y = 280; E.fake = [R.doEv(q, { k: 'fake' }), q.s[0].stun > 0.5, q.puck.own, q.st.tricks, q.msg && q.msg.a];
  q = mk({ mode: 'A', level: 1 }); q.s[0].prot = 0; q.s[3].x = q.s[0].x + 14; q.s[3].y = q.s[0].y; E.trip = [R.doEv(q, { k: 'trip' }), q.puck.own, q.s[0].stun > 0.5, q.st.lost, q.msg && q.msg.a, q.ph];
  q = mk({ mode: 'A', level: 1 }); q.s[0].prot = 0; E.tripFar = R.doEv(q, { k: 'trip' });
  // старшие: толчок (игрока отбросило) и задирают (голова греется)
  q = mk({ mode: 'A', level: 2 }); q.s[0].prot = 0; q.s[3].x = q.s[0].x + 14; q.s[3].y = q.s[0].y; const hx0 = q.s[0].x; E.shove = [R.doEv(q, { k: 'shove' }), q.puck.own, q.s[0].vx < -200]; run(q, 10); E.shove.push(q.s[0].x < hx0 - 15);
  q = mk({ mode: 'A', level: 2 }); q.s[3].x = q.s[0].x + 40; q.s[3].y = q.s[0].y; const ht = q.heat; E.taunt = [R.doEv(q, { k: 'taunt' }), +(q.heat - ht).toFixed(2), q.puck.own];
  // дворники: метла выметает шайбу к нашим воротам, в ворота она не идёт
  q = mk({ mode: 'A', level: 3 }); q.s[0].prot = 0; q.s[0].x = 160; q.s[0].y = 250; q.s[3].x = 172; q.s[3].y = 244; q.puck.x = 160; q.puck.y = 250; q.s[1].x = q.s[2].x = 30; E.sweep = [R.doEv(q, { k: 'sweep' }), q.puck.own, q.puck.vy > 300, q.st.tricks]; run(q, 60); E.sweep.push(q.puck.y > 330 || q.puck.own >= 0, q.sc.join(':'));
  // собака: выбегает, хватает шайбу из-под клюшки, уносит и бросает у середины катка
  q = mk({ mode: 'A' }); q.s[0].prot = 0; const dg = [R.doEv(q, { k: 'dog' }), !!q.dog]; let took = 0, drop = null, gone = 0, wasOwn = 0; R.stick(q, 0, -1); for (i = 0; i < 60 * 9; i++) { R.step(q, 1 / 60); if (q.puck.dog && !took) { took = 1; wasOwn = q.puck.own; } if (took && !q.puck.dog && !drop) drop = [Math.round(q.puck.x), Math.round(q.puck.y)]; if (took && !q.dog) { gone = 1; break; } } E.dog = dg.concat([took, wasOwn, drop && Math.abs(drop[1] - R.mid) <= 60 && drop[0] > 40 && drop[0] < 280, gone, q.st.yard, q.sc.join(':')]);
  // сугроб на льду: шайба в нём вязнет; через полминуты его нет
  q = mk({ mode: 'A' }); away(q, 1); away(q, 0); R.doEv(q, { k: 'drift' }); q.drift.x = 160; q.drift.y = 250; puck(q, 160, 300, 0, -400, 300); q.puck.shot = false; run(q, 40); const stuck = Math.round(q.puck.y); const q9 = mk({ mode: 'A' }); away(q9, 1); away(q9, 0); puck(q9, 160, 300, 0, -400, 300); q9.puck.shot = false; run(q9, 40); E.drift = [stuck > 225, Math.round(q9.puck.y) < stuck - 40, q.st.yard]; run(q, 60 * 29); E.drift.push(q.drift === null);
  // скользко: тот же толчок пальцем, а разгон и остановка вдвое дольше
  const accel = (slip) => { const q = mk({ mode: 'A' }); away(q, 1); if (slip) R.doEv(q, { k: 'slip' }); R.stick(q, 1, 0); run(q, 12); return Math.round(q.s[0].vx); }; E.slip = [accel(false), accel(true)];
  // мама зовёт домой в начале последних 30 секунд: по одному игроку с каждой стороны оглядывается
  q = mk({ mode: 'A', plan: [{ k: 'mom', t: 0 }] }); q.sc = [1, 0]; q.left = 30.2; run(q, 20); E.mom = [q.final, q.mom > 0, q.log.join(), q.s.filter(s => s.t === 0 && s.stun > 1).length, q.s.filter(s => s.t === 1 && s.stun > 1).length, q.msg && q.msg.a, q.s[q.ctl].stun > 0];
  // план событий: одно или два за матч; у своего двора приёмов нет; погода дня решает, что будет со льдом
  const plans = (lv, wx) => { const rnd = R.rng(40 + lv), ks = {}, len = {}; for (let n = 0; n < 300; n++) { const q = R.make({ sim: 1, level: lv, rnd, weather: wx, mode: 'A' }); len[q.plan.length] = 1; q.plan.forEach(e => { ks[e.k] = (ks[e.k] || 0) + 1; }); if (q.plan.length === 2 && q.plan[0].t >= q.plan[1].t) len.bad = 1; } return [Object.keys(len).sort().join(), Object.keys(ks).sort().join()]; };
  E.plans = [0, 1, 2, 3].map(lv => plans(lv, '')); E.wx = ['blizzard', 'snow', 'thaw', 'frost', 'clear'].map(w => plans(0, w)[1]);
  // событие по плану случается само в свою минуту; приём, которому не выпало случая, заменяет собака
  q = R.make({ sim: 1, rnd: R.rng(2), mode: 'A', level: 1, plan: [{ k: 'slip', t: 2 }] }); run(q, 60 * 4); E.auto = [q.log.join(), q.slip > 0];
  q = R.make({ sim: 1, rnd: R.rng(2), mode: 'A', level: 1, plan: [{ k: 'trip', t: 2 }] }); for (i = 0; i < 60 * 24; i++) { q.s.forEach(s => { if (s.t === 1) { s.x = 280; s.y = 120; } }); if (q.ph === 'play' && q.puck.own !== 0 && !q.puck.dog && !q.dog) give(q, 0); R.step(q, 1 / 60); } E.fallback = q.log.join();
  o.E = E;

  // ---- 9. голова ----
  const H = {};
  q = mk({ mode: 'A' }); away(q, 0); puck(q, 160, 440, 0, 500, 300, 3); run(q, 10); H.fire = [q.fire, +q.heat.toFixed(2), q.st.fires, q.msg && q.msg.b]; run(q, 60 * 6); H.still = [q.ph, q.fire, q.heat >= 0.8];
  // обычный выдох (секунда) голову не тушит
  away(q, 1); R.down(q, 300, 497); run(q, 66); H.short = [q.fire, q.wasFull, +q.heat.toFixed(2), +q.calm.toFixed(1)]; R.up(q, true); H.reset = q.calm;
  // держишь палец 2 секунды: потушил
  R.down(q, 300, 497); run(q, 115); H.almost = q.fire; run(q, 10); H.calm = [q.fire, +q.heat.toFixed(2), q.st.calm, q.msg && q.msg.a]; R.up(q, true);
  // дёрганый палец не тушит
  q = mk({ mode: 'A' }); q.fire = true; q.heat = 0.9; away(q, 1); R.down(q, 300, 497); for (i = 0; i < 150; i++) { R.move(q, 300 + (i % 2 ? 9 : -9), 497); R.step(q, 1 / 60); } H.shaky = q.fire;
  // тушить можно и пока команды встают после гола
  q = mk({ mode: 'A' }); away(q, 0); puck(q, 160, 440, 0, 500, 300, 3); run(q, 10); R.down(q, 300, 497); run(q, 130); H.inPause = [q.ph !== 'play', q.fire];
  // кипит: пасы улетают в сторону, броски кривые
  const passErr = (fire) => { let s = 0; const rnd = R.rng(4); for (let n = 0; n < 100; n++) { const q = R.make({ sim: 1, rnd, events: false, mode: 'A' }); run(q, 80); away(q, 1); q.s[1].x = 160; q.s[1].y = 200; q.s[0].x = 160; q.s[0].y = 330; q.fire = fire; R.tapAt(q, 160, 184); s += Math.abs(Math.atan2(q.puck.vx, -q.puck.vy)); } return +(s / 100).toFixed(2); }; H.passErr = [passErr(false), passErr(true)];
  q = mk({ mode: 'A' }); q.s[0].y = 200; q.fire = true; q.heat = 0.8; const fs = R.spread(q); q.fire = false; q.heat = 0; H.spread = [+fs.toFixed(2), +R.spread(q).toFixed(3)];
  // берег подкалывает; ложная подсказка появляется, только пока голова кипит, одна за матч
  q = R.make({ sim: 0, rnd: R.rng(8), events: false, mode: 'A' }); run(q, 80); away(q, 0); puck(q, 160, 440, 0, 500, 300, 3); run(q, 10); H.jeer = [q.st.jeers, q.bub.some(b => String(b.who).startsWith('fan') && ['Мазила!', 'Дырка!', 'Горячая голова!', 'Клюшку переверни!'].includes(b.x))];
  let lieSeen = null; for (i = 0; i < 60 * 40; i++) { if (q.ph === 'play') { q.s.forEach(s => { if (s.t === 1) { s.x = 280; s.y = 120; } }); if (q.puck.own !== 0) give(q, 0); } R.step(q, 1 / 60); if (q.hint && !lieSeen) lieSeen = q.hint.x; } H.lie = [q.st.lies, !!lieSeen, q.fire];
  q = R.make({ sim: 0, rnd: R.rng(8), events: false, mode: 'A' }); for (i = 0; i < 60 * 30; i++) { q.s.forEach(s => { if (s.t === 1) { s.x = 280; s.y = 120; s.stun = 9; } }); R.step(q, 1 / 60); } H.noLie = q.st.lies;
  o.H = H;

  // ---- 10. отбор: тычок клюшкой ----
  const K = {};
  q = R.make({ sim: 1, rnd: () => 0, events: false, mode: 'A' }); run(q, 80); give(q, 3); q.s[3].x = 160; q.s[3].y = 300; q.s[0].x = 160; q.s[0].y = 328; q.s[3].fx = 0; q.s[3].fy = 1; q.s[1].x = q.s[2].x = 30; q.ctlT = -9; K.ok = [tap(q), q.puck.own, q.st.steals, q.st.pokeOk, q.s[3].stun > 0];
  q = R.make({ sim: 1, rnd: () => 0.99, events: false, mode: 'A' }); run(q, 80); give(q, 3); q.s[3].x = 160; q.s[3].y = 300; q.s[0].x = 160; q.s[0].y = 328; q.s[3].prot = 0.6; q.s[1].x = q.s[2].x = 30; K.miss = [tap(q), q.puck.own, q.pokeT > 0, tap(q)];
  q = R.make({ sim: 1, rnd: () => 0, events: false, mode: 'A' }); run(q, 80); give(q, 3); q.s[3].x = 160; q.s[3].y = 200; q.s[0].x = 160; q.s[0].y = 328; q.s[1].x = q.s[2].x = 30; K.far = [tap(q), q.puck.own, q.st.poke];
  // тап прямо по сопернику с шайбой: тоже тычок
  q = R.make({ sim: 1, rnd: () => 0, events: false, mode: 'B' }); run(q, 80); give(q, 3); q.s[3].x = 160; q.s[3].y = 300; q.s[0].x = 160; q.s[0].y = 328; q.s[3].fx = 0; q.s[3].fy = 1; K.at = [R.tapAt(q, 162, 286), q.puck.own];
  // шанс тычка: у дворников шайбу забрать труднее, чем у своего двора
  const pk = (lv) => { let n = 0; const rnd = R.rng(6); for (let k = 0; k < 400; k++) { const q = R.make({ sim: 1, rnd, events: false, mode: 'B', level: lv }); q.ph = 'play'; give(q, 3); q.s[3].x = 160; q.s[3].y = 300; q.s[0].x = 160; q.s[0].y = 326; q.s[3].fx = 0; q.s[3].fy = 1; if (tap(q) === 'poke') n++; } return n / 4; }; K.chance = [pk(0), pk(3)];
  o.K = K;

  // ---- 11. пауза: матч в сохранение и обратно ----
  const Sv = {};
  q = R.make({ sim: 1, rnd: R.rng(21), level: 2, pair: ['push', 'yula'], mode: 'A' }); const bb = {}; for (i = 0; i < 60 * 50; i++) { R.bot(q, 'good', bb); R.step(q, 1 / 60); } const snap = R.snap(q), json = JSON.stringify(snap), w = R.wake(JSON.parse(json), { rnd: R.rng(22), sim: 1 });
  Sv.same = [w.sc.join(':') === q.sc.join(':'), Math.abs(w.left - q.left) < 1e-9, w.level === 2, w.mode === 'A', w.pair.join() === 'push,yula', w.heat === q.heat, w.fire === q.fire, w.pts === q.pts, w.s.every((s, k) => s.x === q.s[k].x && s.y === q.s[k].y && s.id === q.s[k].id), JSON.stringify(w.plan) === JSON.stringify(q.plan), w.puck.own === q.puck.own];
  Sv.size = json.length; Sv.ph = [q.ph, w.ph, w.PR === null]; const b2 = {}; let g = 0; while (w.ph !== 'done' && g++ < 60 * 400) { R.bot(w, 'good', b2); R.step(w, 1 / 60); } Sv.done = [w.ph, w.win !== null, w.sc[0] >= q.sc[0] && w.sc[1] >= q.sc[1]];
  Sv.bad = [R.wake(null), R.wake({}), R.wake({ v: 1, s: [], puck: {} }), R.wake(Object.assign({}, snap, { ph: 'end' }))].map(x => x === null);
  o.Sv = Sv;
  return o;
};

// ---- круг 3: смена игрока, обучение, позы и отклик по шагам: выполняется в странице ----
// круг 5, дворовое хулиганство: приёмы по шагам. Выполняется в странице
const unit5 = () => {
  const R = window.__r3na3, o = {}; let q, r, r2, w;
  const run = (q, n) => { for (let k = 0; k < n; k++) R.step(q, 1 / 60); };
  // матч идёт, приёмы включены. Герой в центре, соперник 3 прямо перед ним лицом к нему, остальные стоят по углам
  const mk = (x) => { const q = R.make(Object.assign({ sim: 1, rnd: () => 0.5, events: false, mode: 'A', pair: ['push', 'yula'], level: 3 }, x || {})); run(q, 150);
    q.s.forEach(s => { s.vx = s.vy = s.tvx = s.tvy = 0; s.spd = 0; s.stun = 0; s.prot = 0; s.safe = 0; s.dashCd = 0; s.noPick = 0; if (s.i === 1 || s.i === 2) { s.x = 30 + s.i * 12; s.y = 440; s.stun = 99; } if (s.i > 3) { s.x = 250 + s.i * 6; s.y = 130; s.stun = 99; } });
    q.s[0].x = 160; q.s[0].y = 300; q.s[0].fx = 0; q.s[0].fy = -1; q.s[3].x = 160; q.s[3].y = 276; q.s[3].shield = 0; q.s[3].shCd = 99; q.s[3].think = 99; q.s[3].fx = 0; q.s[3].fy = 1; q.s[3].rg = Object.assign({}, q.s[3].rg, { firm: 0 }); q.ctl = 0; q.s.forEach(s => { s.man = s.i === 0; }); q.lock = q.T + 99; q.noTrick = 0; q.pileCd = 99; q.ph = 'play'; q.sc = [0, 0]; q.msg = null; return q; };
  const give = (q, k) => { Object.assign(q.puck, { own: k, shot: false, pass: -1, by: q.s[k].t, lump: 0, x: q.s[k].x, y: q.s[k].y, vx: 0, vy: 0 }); q.s[k].prot = 0; };
  const sw = (q, dx, dy) => { R.down(q, 300, 497); R.move(q, 300 + dx, 497 + dy); return R.up(q); };   // быстрый мазок правым пальцем
  const st = (q) => q.st;
  // жест и толчок плечом
  q = mk(); give(q, 3); r = sw(q, 0, -30); o.shove = [r, q.puck.own, q.s[3].stm > 0, st(q).shove, st(q).dash, q.s[0].dashCd > 2.9, st(q).rough0, q.s[3].fall > 0]; r2 = sw(q, 0, -30); o.shove.push(r2, st(q).dash);
  q = mk(); give(q, 3); R.down(q, 300, 497); R.move(q, 310, 497); o.small = [R.up(q), st(q).dash];                       // короткое движение пальца: это тап, не рывок
  q = mk(); give(q, 3); R.down(q, 300, 497); run(q, 30); R.move(q, 330, 497); r = R.up(q); o.slow = [st(q).dash, r];     // медленное движение: это прицел, не рывок
  q = mk(); give(q, 3); q.noTrick = 0.5; o.off = [sw(q, 0, -30), st(q).dash, q.puck.own];
  q = R.make({ sim: 1, rnd: () => 0.5, events: false, mode: 'A' }); run(q, 73); o.off.push(q.ph, q.noTrick > 0.9);
  // в сугроб: у края, шапка на льду, раз в 8 секунд на команду
  const edge = (q) => { q.s[3].x = R.xl + 40; q.s[3].y = 276; q.s[3].fx = 1; q.s[3].fy = 0; q.s[0].x = R.xl + 64; q.s[0].y = 276; q.s[3].stun = 0; q.s[3].safe = 0; q.s[3].bank = 0; q.s[3].fly = 0; q.s[0].dashCd = 0; q.s[0].dash = 0; q.s[0].stun = 0; give(q, 3); };
  q = mk(); edge(q); r = sw(q, -30, 0); o.bank = [r, q.puck.own, q.hats.length, q.s[3].noHat > 0, q.bankCd[0] > 7, st(q).bank, st(q).rough0]; run(q, 20); o.bank.push(q.s[3].bank > 0, Math.round(q.s[3].x) <= R.xl + 8, R.pose(q, q.s[3]).n);
  edge(q); o.bank.push(sw(q, -30, 0)); o.bank.push(q.bankCd[0] > 7); q.bankCd[0] = 0.05; run(q, 5); edge(q); o.bank.push(q.bankCd[0] <= 0, sw(q, -30, 0));
  q = mk(); edge(q); q.s[3].shield = 5; o.bankSh = sw(q, -30, 0);                                                         // прикрыл шайбу у края: всё равно в сугроб
  q = mk({ pair: ['push', 'yula'], level: 0 }); edge(q); o.stout = [q.s[3].id, q.s[3].rg.stout ? sw(q, -30, 0) : 'нет'];   // Штанга стоит как стена
  // щит: рывок сбивает, потом тычок
  q = mk(); give(q, 3); q.s[3].shield = 5; r = sw(q, 0, -30); o.shield = [r, q.s[3].shield, R.covered(q, q.s[3], q.s[0]), st(q).rough0]; q.s[3].think = 99; run(q, 15); o.shield.push(q.puck.own, q.ph); q.s[0].x = q.s[3].x; q.s[0].y = q.s[3].y + 24; o.shield.push(R.poke(q), q.puck.own);
  q = mk(); q.s[3].rg = Object.assign({}, q.s[3].rg, { firm: 1 }); give(q, 3); q.s[3].shield = 5; q.rnd = () => 0.2; r = sw(q, 0, -30); o.firm = [r, q.s[3].shield, 0, 0, q.msg && q.msg.a]; q.s[0].dashCd = 0; q.s[0].dash = 0; q.s[0].stm = 0; q.rnd = () => 0.8; o.firm[2] = sw(q, 0, -30); o.firm[3] = q.s[3].shield;
  // прицеп: вдогонку за едущим. Стоячего в спину не толкают
  q = mk({ level: 2 }); give(q, 3); q.s[3].fy = -1; q.s[3].vy = -100; q.s[3].spd = 100; r = sw(q, 0, -30); o.tow = [r, q.s[3].tow > 0, q.s[0].towing, st(q).rough0, R.pose(q, q.s[0]).n]; run(q, 96); o.tow.push(q.s[3].tow > 0, q.s[0].towing, q.s[0].fall > 0, q.s[0].fallK, q.hats.length);
  q = mk(); give(q, 3); q.s[3].fy = -1; r = sw(q, 0, -30); o.back = [r, q.puck.own, st(q).rough0, st(q).shove, q.s[3].stun > 0];
  // шапка на глаза: соперник без шайбы
  q = mk(); give(q, 4); r = sw(q, 0, -30); o.hat = [r, q.s[3].blind > 0, q.s[3].blindK, st(q).rough0, st(q).hat];
  // подкат на пузе: издалека. Достал: шайба выбита, соперник на ногах. Мимо: лежишь секунду
  q = mk(); q.s[3].y = 240; give(q, 3); r = sw(q, 0, -30); o.belly = [r, q.s[0].belly > 0, R.pose(q, q.s[0]).n, st(q).slide]; run(q, 14); o.belly.push(q.puck.own, q.s[3].fall > 0, q.msg && q.msg.a, q.s[0].stun > 0); run(q, 50); o.belly.push(q.s[0].stun > 0);
  q = mk(); q.s[3].y = 240; give(q, 3); q.s[3].prot = 9; sw(q, 0, -30); run(q, 30); o.bellyMiss = [q.puck.own, q.s[0].stun > 0]; run(q, 25); o.bellyMiss.push(q.s[0].stun > 0); run(q, 20); o.bellyMiss.push(q.s[0].stun > 0);
  q = mk(); q.s[3].y = 240; give(q, 4); o.air = [sw(q, 0, -30), q.s[0].dash > 0, q.s[0].dashCd > 2.9];                // издалека в соперника без шайбы: рывок в пустоту
  // подножка: сбоку, одна за матч. Лежачего не трогают
  q = mk(); give(q, 3); q.s[3].fx = 1; q.s[3].fy = 0; r = sw(q, 0, -30); o.trip = [r, q.s[3].fall > 0, q.s[3].safe > 1.4, q.hats.length, q.trip[0], q.puck.own, st(q).trip];
  q.s[0].dashCd = 0; q.s[0].dash = 0; give(q, 3); o.trip.push(sw(q, 0, -30), q.puck.own); q.s[0].dashCd = 0; q.s[0].dash = 0; q.s[3].safe = 0; q.s[3].fall = 0; q.s[3].stun = 0; q.s[3].fx = 1; q.s[3].fy = 0; give(q, 3); o.trip.push(sw(q, 0, -30));
  // сторожа у валенок не толкают
  q = mk(); q.s[3].x = 160; q.s[3].y = R.yt + 20; q.s[3].role = 'keep'; q.s[0].x = 160; q.s[0].y = R.yt + 44; give(q, 4); o.keep = [sw(q, 0, -30), q.s[3].blind > 0, st(q).rough0];
  // вертушка: рывок с шайбой, когда на тебя летят
  q = mk(); give(q, 0); q.s[3].wind = 0.3; q.s[3].windTo = 0; r = sw(q, 30, 0); o.spin = [r, q.puck.own, q.s[3].fall > 0, q.s[3].fallK, st(q).spin, q.s[0].prot > 0.5, R.pose(q, q.s[0]).n, st(q).rough1, st(q).passes];
  q = mk(); give(q, 0); r = sw(q, 30, 0); o.spin0 = [r, q.puck.own, st(q).passes, st(q).shots, q.s[0].dashCd > 2.9];
  // соперники умеют то же: сначала замах («!»), потом рывок
  q = mk({ level: 2 }); give(q, 0); q.s[3].role = 'chase'; q.rnd = () => 0; R.roughAI(q, q.s[3], 1 / 60); q.rnd = () => 0.5; o.riv = [q.s[3].wind > 0.3, q.s[3].windTo, q.puck.own]; run(q, 24); o.riv.push(q.puck.own !== 0, st(q).rivRough, st(q).rough1, st(q).lost, q.msg && q.msg.a);
  q = mk({ level: 2 }); give(q, 0); q.s[3].role = 'keep'; q.rnd = () => 0; R.roughAI(q, q.s[3], 1 / 60); o.riv.push(q.s[3].wind > 0);        // сторож в рубилово не лезет
  q = mk({ level: 2 }); give(q, 0); q.s[0].safe = 1; q.s[3].role = 'chase'; q.rnd = () => 0; R.roughAI(q, q.s[3], 1 / 60); o.riv.push(q.s[3].wind > 0);   // лежачего не трогают
  o.wind = [R.rough.own.wind, R.rough.next.wind, R.rough.big.wind, R.rough.jan.wind];
  // дворовая справедливость
  q = mk(); give(q, 0); o.just = [R.rude(q, 0, 1), R.rude(q, 0, 1), R.rude(q, 0, 1), q.msg && q.msg.a, q.puck.own, st(q).warn0]; r = R.rude(q, 0, 1); o.just.push(r, q.msg && q.msg.a, q.puck.own >= 3, q.s[q.puck.own].y < R.mid, st(q).foul0, q.rough[0].a.length, R.rude(q, 0, 1));
  q = mk(); give(q, 3); o.just1 = [R.rude(q, 1, 1), R.rude(q, 1, 1), R.rude(q, 1, 1), R.rude(q, 1, 1), q.puck.own, q.ctl, st(q).foul1, q.msg && q.msg.b];
  q = mk(); give(q, 0); R.rude(q, 0, 1); R.rude(q, 0, 1); R.rude(q, 0, 1); q.T += 11; o.justOld = [R.rude(q, 0, 1), q.puck.own]; q = mk(); give(q, 0); R.rude(q, 0, 1); q.T += 21; o.justOld.push(R.rude(q, 0, 1), R.rude(q, 0, 1));
  // куча-мала
  const heap = (q) => { [[0, 150, 290], [3, 170, 290], [4, 160, 302]].forEach(a => { const s = q.s[a[0]]; s.x = a[1]; s.y = a[2]; s.stun = 0; s.vx = s.vy = 0; }); Object.assign(q.puck, { own: -1, x: 160, y: 290, vx: 0, vy: 0, shot: false, pass: -1 }); };
  q = mk(); q.pileCd = 0; heap(q); run(q, 1); o.pile = [!!q.pile, q.puck.pile, R.pose(q, q.s[0]).n, R.tapAt(q, 10, 10), R.tapAt(q, 10, 10), R.tapAt(q, 10, 10), R.tapAt(q, 10, 10), q.pile && q.pile.n]; run(q, 61);
  o.pile.push(!q.pile, Math.round(Math.hypot(q.puck.vx, q.puck.vy)) > 100 || q.puck.own >= 0, q.s[0].stun < q.s[3].stun, q.pileCd > 25, st(q).pile); heap(q); run(q, 1); o.pile.push(!!q.pile);
  q = mk(); q.pileCd = 0; heap(q); q.s.forEach(s => { s.y -= 290 - (R.yt + 40); }); q.puck.y = R.yt + 40; run(q, 1); o.pileGoal = !!q.pile;
  q = mk(); q.pileCd = 0; heap(q); q.s[4].x = 260; run(q, 1); o.pileTwo = !!q.pile;
  // сдвинутый валенок
  const fire = (q, x) => { q.s[3].x = 30; q.s[3].y = 300; q.s[3].stun = 99; Object.assign(q.puck, { own: -1, x: x, y: 130, vx: 0, vy: -500, fromY: 200, who: 0, by: 0, shot: true, pass: -1, top: false, one: false, boot: false, pow: 1 }); run(q, 10); return q.sc.join(':'); };
  q = mk({ level: 1 }); r = R.doEv(q, { k: 'boots' }); w = R.mouth(q, true); const bs = q.boots.side, bx = 160 + bs * (R.gh - 5);
  o.boots = [r, q.boots.top, w[1] - w[0], R.gh * 2, q.msg && q.msg.a, fire(q, bx)]; q.ph = 'play'; r = R.tapAt(q, bs < 0 ? w[0] : w[1], R.yt - 2); o.boots.push(r, q.boots, q.pts, st(q).boots, fire(q, bx));
  q = mk({ level: 0, pair: ['val', 'yula'] }); q.sc = [1, 0]; r = R.doEv(q, { k: 'boots' }); w = R.mouth(q, false); o.bootsOur = [r, q.boots && q.boots.top, w[1] - w[0]]; q.boots.t = 0.1; run(q, 10); o.bootsOur.push(q.boots);
  q = mk({ level: 3, pair: ['push', 'yula'] }); o.bootsNo = [R.doEv(q, { k: 'boots' }), q.boots];                         // дворники валенки не двигают, Валенка с нами нет: события нет
  // снежок с сугроба
  q = mk({ level: 1 }); give(q, 3); q.s[3].shield = 5; r = R.tapAt(q, 44, 84); o.ball = [r, q.balls.length, q.ball[0]]; run(q, 32); o.ball.push(q.s[3].shield, q.s[3].noHat > 0, q.hats.length, q.balls.length, st(q).ball); R.tapAt(q, 44, 84); o.ball.push(q.balls.length);
  q = mk({ level: 1 }); give(q, 0); q.sc = [2, 0]; q.rnd = () => 0; R.step(q, 1 / 60); o.ballRiv = [q.ball[1], q.balls.length];
  // снег в лицо: резко встал перед соперником
  q = mk(); give(q, 4); q.s[0].y = 330; q.s[3].y = 311; q.s[3].stun = 5; q.s[3].role = 'chase'; q.s[0].vy = -185; R.stick(q, 0, -1); run(q, 2); const b0 = q.s[3].blind > 0; R.stick(q, 0, 0); run(q, 1); o.snow = [b0, q.s[3].blind > 0, st(q).snowf, q.snowCd > 7];
  q = mk(); give(q, 4); q.s[0].y = 330; q.s[3].y = 311; q.s[3].stun = 0; q.s[3].role = 'chase'; q.s[0].vy = -185; R.stick(q, 0, -1); run(q, 2); R.stick(q, 0, 0); run(q, 1); o.snow.push(q.s[3].blind > 0, q.s[3].blindK, st(q).snowf);
  // снежный ком
  q = mk(); q.s[3].x = 250; Object.assign(q.puck, { own: -1, x: R.xl + 10, y: 200, vx: -300, vy: 0, shot: false, pass: -1 }); r = R.doEv(q, { k: 'lump' }); run(q, 3); o.lump = [r, R.doEv(q, { k: 'lump' }), q.puck.lump]; q.puck.vx = 500; run(q, 2); o.lump.push(Math.round(Math.hypot(q.puck.vx, q.puck.vy)) <= 200);
  // «Тебя мама зовёт!» и «Смотри, собака!»
  q = mk({ level: 1 }); give(q, 0); r = R.doEv(q, { k: 'look' }); o.look = [r, q.s[0].frz > 0.5, q.puck.own, q.msg && q.msg.a];
  q = mk({ level: 1, pair: ['rik', 'yula'] }); give(q, 3); q.s[1].stun = 0; q.s[1].x = 160; q.s[1].y = 320; q.T = 10; q.s[3].shield = 5; run(q, 1); o.cry = [q.cry, q.s[3].stun > 0.3, q.s[3].shield, st(q).cry]; q.s[3].stun = 0; run(q, 30); o.cry.push(st(q).cry);
  // старое сохранение без полей рубилова
  q = mk(); const snap = R.snap(q); ['rough', 'bankCd', 'pileCd', 'trip', 'ball', 'hats', 'balls', 'boots', 'pile', 'noTrick'].forEach(k => delete snap[k]); snap.s.forEach(s => { delete s.rg; delete s.towing; delete s.towBy; }); ['dash', 'shove', 'foul0', 'rivRough'].forEach(k => delete snap.st[k]);
  w = R.wake(snap, { sim: 1, rnd: R.rng(3) }); let thrown = ''; try { const bb = {}; for (let k = 0; k < 60 * 40 && w.ph !== 'done'; k++) { R.bot(w, 'good', bb); R.step(w, 1 / 60); } } catch (e) { thrown = String(e); }
  o.wake = [!!w.rough, w.s.every(s => s.rg && typeof s.rg.r === 'number'), w.st.dash >= 0, thrown];
  // тексты
  o.txt = [R.moves.length, R.moves.every(m => R.en[m] && !/[А-Яа-яЁё]/.test(R.en[m])), R.tips.dash.length, R.tips.spin.length];
  // один шаг не падает ни в каком состоянии: бот-хулиган играет два матча на каждой ступени
  let bad = ''; try { for (let lv = 0; lv < 4; lv++) for (const md of ['A', 'B']) { const m = R.match('thug', lv, { rnd: R.rng(900 + lv), mode: md }); if (m.hung) bad += 'завис ' + lv + md + ' '; } } catch (e) { bad += String(e); } o.thug = bad;
  return o;
};

// круг 6: приём паса, автопас, кнопки под пальцами. Выполняется в странице
const unit6 = () => {
  const R = window.__r3na3, o = {}; let q, r, i;
  const run = (q, n, each) => { for (let k = 0; k < n; k++) { if (each) each(k); R.step(q, 1 / 60); } };
  // матч идёт. Герой (0) с шайбой внизу, партнёр 1 впереди справа, партнёр 2 в стороне, соперники стоят в углу и спят
  const mk = (x) => { const q = R.make(Object.assign({ sim: 1, rnd: () => 0.5, events: false, mode: 'A', pair: ['push', 'yula'], level: 1 }, x || {})); run(q, 150);
    q.s.forEach(s => { s.vx = s.vy = s.tvx = s.tvy = 0; s.spd = 0; s.stun = 0; s.prot = 0; s.safe = 0; s.noPick = 0; if (s.t) { s.x = 30 + (s.i - 3) * 14; s.y = 130; s.stun = 99; } });
    q.s[0].x = 160; q.s[0].y = 400; q.s[1].x = 230; q.s[1].y = 300; q.s[2].x = 60; q.s[2].y = 440; q.ctl = 0; q.s.forEach(s => { s.man = s.i === 0; }); q.lock = q.T + 99; q.noTrick = 9; q.pileCd = 99; q.ph = 'play'; q.sc = [0, 0]; q.msg = null; q.fire = false; q.heat = 0;
    Object.assign(q.puck, { own: 0, shot: false, pass: -1, by: 0, lump: 0, x: 160, y: 400, vx: 0, vy: 0 }); q.ix = q.iy = 0; return q; };
  const fly = (q, n) => { let k = 0; while (q.puck.own < 0 && k < (n || 120)) { R.step(q, 1 / 60); k++; } return k; };
  // 1. пас мимо на 20 точек: раньше пролетал (ловили с 15), теперь пойман (радиус клюшки 24)
  const stray = (off, hold) => { const q = mk(); const m = q.s[1]; m.stun = hold ? 0 : 0; Object.assign(q.puck, { own: -1, x: 160, y: 400, pass: 1, by: 0, who: 0, shot: false, hp: 2 }); const dx = m.x + off - 160, dy = m.y - 400, d = Math.hypot(dx, dy); q.puck.vx = dx / d * 400; q.puck.vy = dy / d * 400; q.ctl = 1; q.s.forEach(s => { s.man = s.i === 1; }); if (hold) { q.ix = hold[0]; q.iy = hold[1]; } const k = fly(q, 90); return [q.puck.own, k, q.st.passOk]; };
  o.catch20 = stray(20); o.catch34 = stray(34); o.catch60 = stray(60); o.catchR = R.catchR;
  // 2. игрок держит палец вбок, от шайбы: принимающий всё равно не уезжает с пути паса
  o.hold = [stray(0, [1, 0]), stray(0, [-1, 0]), stray(18, [1, 0]), stray(-18, [-1, 0])];
  // вдоль пути шайбы палец слушается: принимающий едет вперёд и принимает на ходу
  q = mk(); q.ix = 0; q.iy = -1; r = R.heroPass(q); const y0 = q.s[1].y; fly(q, 90); o.along = [r, q.puck.own, q.s[1].y < y0 - 3, q.ctl];
  // 3. упреждение: партнёр под бросок с лёта едет влево: пас летит впереди него, а не туда, где он был
  q = mk(); q.s[1].x = 240; q.s[1].y = 200; q.s[1].vx = -120; q.s[1].tvx = -120; q.s[1].role = 'wing'; const L = R.lead(q, q.s[0], q.s[1], true); o.lead = [Math.round(L[0]), Math.round(L[1]), L[0] < 232];
  q = mk(); q.ix = 0; q.iy = -1; const L2 = R.lead(q, q.s[0], q.s[1], false); o.lead.push(L2[1] < 296, Math.round(L2[0]));
  // 4. соперник на линии паса перехватывает, как раньше; соперник рядом с линией, но не на ней, не мешает
  const lane = (off) => { const q = mk(); const c = q.s[3]; c.stun = 0; c.x = 195 + off; c.y = 350; c.think = 99; R.heroPass(q, q.s[1]); let k = 0; while (q.puck.own < 0 && k < 90) { c.x = 195 + off; c.y = 350; c.vx = c.vy = 0; R.step(q, 1 / 60); k++; } return [q.puck.own, q.st.passCut, q.st.passOk]; };
  o.lane = [lane(0), lane(30)];
  // 5. автопас: кольцо показывает, кому уйдёт пас; пас идёт именно ему
  q = mk(); run(q, 2); o.pick = [q.passTo]; q.ix = -1; q.iy = 0.3; run(q, 2, () => { q.s[0].x = 160; q.s[0].y = 400; }); o.pick.push(q.passTo);            // палец влево-вниз: партнёр 2
  q.ix = 0; q.iy = 0; q.s[3].stun = 0; q.s[3].x = 195; q.s[3].y = 350; q.s[3].think = 99; run(q, 2, () => { q.s[3].x = 195; q.s[3].y = 350; q.s[0].x = 160; q.s[0].y = 400; }); o.pick.push(q.passTo);   // линия к партнёру 1 закрыта: кольцо на открытом партнёре 2
  const to = q.passTo; r = R.heroPass(q); o.pick.push(r, q.puck.pass === to); q = mk(); Object.assign(q.puck, { own: 3 }); q.s[3].stun = 0; run(q, 2); o.pick.push(q.passTo);
  // 6. открытый партнёр у ворот: пас, он бьёт с лёта сам, управление остаётся (как в круге 4)
  q = mk(); q.s[1].x = 200; q.s[1].y = 170; run(q, 2, () => { q.s[1].x = 200; q.s[1].y = 170; }); o.one = [q.passTo, R.heroPass(q)]; run(q, 70); o.one.push(q.st.mateOne, q.st.autoPass);
  // 7. режим Б: партнёр с шайбой под давлением сам отдаёт пас открытому герою у ворот
  q = mk({ mode: 'B' }); q.s[0].x = 190; q.s[0].y = 180; q.s[1].x = 90; q.s[1].y = 330; Object.assign(q.puck, { own: 1 }); q.s[1].carry = 1; q.s[1].think = 0; q.rnd = () => 0.3; run(q, 3, () => { q.s[0].x = 190; q.s[0].y = 180; }); o.mate = [q.puck.own, q.puck.pass, q.st.matePass];
  // 8. главная кнопка: с шайбой «БРОСОК» (и по быстрому касанию тоже бросок), без шайбы «ОТБОР», шайба у партнёра «ДАЙ ПАС», в куче «ТАПАЙ!»
  q = mk({ ui: 'deck' }); q.noTrick = 0; o.main = [q.ui, R.main(q), R.mainOn(q)]; R.down(q, 300, 560, 'A'); r = R.up(q); o.main.push(r, q.st.shots, q.st.passes);
  q = mk({ ui: 'deck' }); R.down(q, 300, 560, 'A'); run(q, 50); const br = q.breath; r = R.up(q); o.main.push(br > 0.4, r, q.st.shots);
  q = mk({ ui: 'deck' }); q.s[3].stun = 0; q.s[3].x = 160; q.s[3].y = 376; q.s[3].fx = 0; q.s[3].fy = 1; q.s[3].think = 99; q.s[3].shield = 0; q.s[3].shCd = 99; Object.assign(q.puck, { own: 3, by: 1 }); o.main.push(R.main(q), R.mainOn(q)); R.down(q, 300, 560, 'A'); r = R.up(q); o.main.push(r, q.puck.own);
  q = mk({ ui: 'deck' }); q.s[3].stun = 0; q.s[3].x = 160; q.s[3].y = 200; Object.assign(q.puck, { own: 3, by: 1 }); o.main.push(R.mainOn(q));
  q = mk({ ui: 'deck', mode: 'B' }); Object.assign(q.puck, { own: 1 }); o.main.push(R.main(q)); R.down(q, 300, 560, 'A'); r = R.up(q); o.main.push(r, q.puck.pass);
  // быстрый мазок от кнопки: рывок, как раньше
  q = mk({ ui: 'deck' }); q.noTrick = 0; q.s[3].stun = 0; q.s[3].x = 160; q.s[3].y = 376; q.s[3].fx = 0; q.s[3].fy = 1; q.s[3].think = 99; q.s[3].rg = Object.assign({}, q.s[3].rg, { stout: 0, spin: 0, firm: 0 }); Object.assign(q.puck, { own: 3, by: 1 }); R.down(q, 300, 560, 'A'); R.move(q, 300, 530); r = R.up(q); o.flick = [r, q.st.dash];
  // 9. подсказки для кнопок: четыре основных и две по случаю; «переключайся», «проси пас», «перехват» не приходят
  o.tips = [R.tipKeysD.join(), R.tipKeysD.every(k => R.tipsD[k] && R.tipsD[k].every(t => R.en[t] && !/[А-Яа-яЁё]/.test(R.en[t])))];
  q = mk({ ui: 'deck' }); const tips = { move: 1, shoot: 1, pass: 1, steal: 1 }; q.s[3].stun = 0; q.s[3].x = 160; q.s[3].y = 200; q.s[3].think = 99; Object.assign(q.puck, { own: 3, by: 1 }); const seen = []; for (i = 0; i < 240; i++) { q.s[0].x = 160; q.s[0].y = 420; q.s[1].x = 150; q.s[1].y = 290; q.s[3].x = 160; q.s[3].y = 200; if (q.puck.own !== 3) Object.assign(q.puck, { own: 3, by: 1 }); R.step(q, 1 / 60); const e = R.tut(q, tips, 1 / 60); if (e === 'show') seen.push(q.tut.k); } o.tips.push(seen.join());
  q = mk({ ui: 'old' }); const tips2 = { move: 1, shoot: 1, pass: 1, steal: 1 }; q.s[3].stun = 0; Object.assign(q.puck, { own: 3, by: 1 }); const seen2 = []; q.lock = 0; for (i = 0; i < 240; i++) { q.s[0].x = 160; q.s[0].y = 420; q.s[1].x = 150; q.s[1].y = 290; q.s[3].x = 160; q.s[3].y = 200; if (q.puck.own !== 3) Object.assign(q.puck, { own: 3, by: 1 }); q.ctl = 0; q.s.forEach(s => { s.man = s.i === 0; }); q.lock = q.T + 9; R.step(q, 1 / 60); const e = R.tut(q, tips2, 1 / 60); if (e === 'show') seen2.push(q.tut.k); } o.tips.push(seen2.join());
  // 10. наши пасы доходят: хороший бот, 12 матчей со старшими
  const sm = R.sim(12, 'good', 2, { rnd: R.rng(606), mode: 'A' }); o.share = [sm.passes, Math.round(sm.passOk / sm.passes * 100), Math.round(sm.pOpenOk / Math.max(1, sm.pOpen) * 100), Math.round(sm.passCut / sm.passes * 100)];
  return o;
};

const unit3 = () => {
  const R = window.__r3na3, o = {}; let q, i, r;
  const run = (q, n) => { for (let k = 0; k < n; k++) R.step(q, 1 / 60); };
  const mk = (x) => { const q = R.make(Object.assign({ sim: 1, rnd: () => 0.5, events: false, mode: 'A' }, x || {})); run(q, 80); return q; };
  const give = (q, k) => { Object.assign(q.puck, { own: k, shot: false, pass: -1, by: q.s[k].t }); q.s[k].prot = 9; };
  const tap = (q, x, y) => { R.down(q, x == null ? 300 : x, y == null ? 497 : y); return R.up(q); };
  // защита: шайба у соперника в центре, герой далеко внизу, партнёр 1 слева, партнёр 2 справа
  const def = (md) => { const q = mk({ mode: md, pair: ['sht', 'yula'] }); const P = [[160, 420], [70, 300], [250, 330], [160, 250], [60, 130], [260, 130]]; q.s.forEach(s => { s.x = P[s.i][0]; s.y = P[s.i][1]; s.vx = s.vy = 0; s.stun = s.t ? 9 : 0; s.man = s.i === 0; }); give(q, 3); q.ctl = 0; q.ctlT = q.T + 0.1; run(q, 1); return q; };
  // --- смена игрока ---
  q = def('A'); r = R.tapAt(q, 70, 284); o.swTap = [r, q.ctl, q.s[1].man, q.s[0].man, q.st.swaps, q.ctlFrom, q.ctlHand];
  q.s[0].x = 160; q.s[0].y = 264; run(q, 60); const l1 = q.ctl; run(q, 150); o.swLock = [l1, q.ctl];
  q = def('A'); run(q, 40); o.swAuto = [q.ctl, q.ctlHand || 0];
  q = def('A'); q.s[0].x = 160; q.s[0].y = 280; q.s[1].x = 180; q.s[1].y = 256; r = R.tapAt(q, 160, 234); o.swPoke = [r, q.ctl, q.st.poke]; q = def('A'); q.s[0].x = 160; q.s[0].y = 280; q.s[1].x = 180; q.s[1].y = 256; o.swNear = [R.tapAt(q, 180, 240), q.ctl];
  q = mk({ mode: 'A' }); q.s.forEach(s => { if (s.t) { s.x = 30 + s.i * 4; s.y = 120; s.stun = 9; } }); q.s[1].x = 80; q.s[1].y = 300; o.swOwn = [R.canSwap(q), R.swap(q), R.swap(q, 1), q.ctl, R.btn(q)]; r = R.tapAt(q, 80, 284); o.swOwn.push(r, R.canSwap(q), R.swap(q, 2), q.ctl); run(q, 2); o.swOwn.push(q.ctl);
  q = def('A'); o.btnA = [R.btn(q), R.btnDo(q), q.ctl, q.st.swaps]; q = mk({ mode: 'A' }); q.s.forEach(s => { if (s.t) { s.x = 30 + s.i * 4; s.y = 120; s.stun = 9; } }); o.btnA.push(R.btn(q), R.btnDo(q), q.st.passes);
  q = def('B'); o.btnB = [R.btn(q), R.tapAt(q, 70, 284), R.swap(q, 1), q.ctl]; give(q, 1); o.btnB.push(R.btn(q), R.btnDo(q), q.puck.pass); q = mk({ mode: 'B' }); o.btnB.push(R.btn(q));
  // жесты не спорят: долгое касание по партнёру это выдох, а не смена; быстрый тап: смена; тап в углу далеко от всех: тычок («далеко»); мазок вбок с шайбой рядом с партнёром: стенка
  q = def('A'); R.down(q, 70, 284); run(q, 20); r = R.up(q); o.gest = [r, q.ctl]; q.ctlT = q.T; o.gest.push(tap(q, q.s[1].x, q.s[1].y - 16), q.ctl); q = def('A'); o.gest.push(tap(q), q.ctl, q.st.swaps || 0);
  q = mk({ mode: 'A' }); q.s.forEach(s => { if (s.t) { s.x = 30 + s.i * 4; s.y = 120; s.stun = 9; } }); q.s[1].x = 250; q.s[1].y = 300; q.noTrick = 0; R.down(q, 250, 284); R.move(q, 280, 284); o.gest.push(R.up(q), q.st.swaps || 0, q.st.passes, q.st.dash);
  // --- обучение ---
  const T = {}; const go = (q, tips, n, each) => { const ev = []; for (let k = 0; k < n; k++) { if (each) each(k); R.step(q, 1 / 60); const e = R.tut(q, tips, 1 / 60); if (e) ev.push(e + ':' + (e === 'show' ? q.tut.k : '')); } return ev; };
  const fresh = (md) => { const q = R.make({ sim: 1, rnd: () => 0.5, events: false, mode: md || 'A', pair: ['sht', 'yula'] }); q.s.forEach(s => { if (s.t) { s.x = 30 + s.i * 4; s.y = 120; s.stun = 99; } }); return q; };
  const hold = (q) => q.s.forEach(s => { if (s.t) { s.stun = 99; s.vx = s.vy = 0; } });
  let tips = {}; q = fresh(); T.ready = go(q, tips, 60).length; T.move = go(q, tips, 150).join(); T.moveK = q.tut.k; R.stick(q, 0.2, -1); T.moveDone = go(q, tips, 60).join(); R.stick(q, 0, 0); T.tipsMove = tips.move;
  q.s[0].x = 150; q.s[0].y = 230; q.s[0].vx = q.s[0].vy = 0; give(q, 0); T.shoot = go(q, tips, 90).join(); R.down(q, 300, 497); go(q, tips, 30); R.up(q); T.shootDone = go(q, tips, 3).join();
  q.sc = [0, 0]; q.ph = 'play'; q.s[0].x = 150; q.s[0].y = 380; give(q, 0); hold(q); T.pass = go(q, tips, 90, () => { if (q.ph !== 'play') { q.ph = 'play'; q.sc = [0, 0]; } if (q.puck.own !== 0 && !tips.pass) give(q, 0); }).join(); r = tap(q); T.passDone = [r, go(q, tips, 3).join()];
  q.s.forEach(s => { s.vx = s.vy = 0; }); q.s[3].x = 160; q.s[3].y = 250; give(q, 3); q.s[0].x = 160; q.s[0].y = 290; q.s[1].x = 60; q.s[1].y = 420; q.s[2].x = 260; q.s[2].y = 420; R.take(q, 3, 'get'); q.s[3].prot = 9; q.ctl = 0; q.s.forEach(s => { s.man = s.i === 0; }); q.lock = q.T + 9;
  T.steal = go(q, tips, 90, () => { q.s[0].x = 160; q.s[0].y = 280; }).join(); R.poke(q); T.stealDone = go(q, tips, 3).join();
  give(q, 3); q.s[3].prot = 9; q.lock = q.T + 9; T.swap = go(q, tips, 120, () => { q.s[0].x = 160; q.s[0].y = 420; q.s[1].x = 150; q.s[1].y = 290; q.s[3].x = 160; q.s[3].y = 250; }).join(); q.lock = 0; r = R.swap(q); T.swapDone = [r, go(q, tips, 3).join()];
  // круг 4: «ПЕРЕХВАТ»: шайба у соперника далеко, отбор и смена уже пройдены
  give(q, 3); q.s[3].prot = 9; q.lock = q.T + 9; T.cut = go(q, tips, 120, () => { q.s[0].x = 160; q.s[0].y = 420; q.s[1].x = 60; q.s[1].y = 440; q.s[2].x = 260; q.s[2].y = 440; q.s[3].x = 160; q.s[3].y = 250; if (q.puck.own !== 3 && !tips.cut) give(q, 3); }).join(); q.st.icept = (q.st.icept || 0) + 1; T.cutDone = go(q, tips, 3).join();
  // круг 5: «РЫВОК» (соперник с шайбой рядом, отбор уже пройден) и «ВЕРТУШКА» (на тебя замахнулись, шайба у тебя)
  q.noTrick = 0; q.pileCd = 99; give(q, 3); q.s[3].prot = 9; q.ctl = 0; q.s.forEach(s => { s.man = s.i === 0; }); q.lock = q.T + 9; T.dash = go(q, tips, 120, () => { q.s[0].x = 160; q.s[0].y = 280; q.s[0].dashCd = 0; q.s[1].x = 60; q.s[1].y = 440; q.s[2].x = 260; q.s[2].y = 440; q.s[3].x = 160; q.s[3].y = 250; q.s[3].safe = 0; if (q.puck.own !== 3 && !tips.dash) give(q, 3); }).join(); R.down(q, 300, 497); R.move(q, 300, 467); r = R.up(q); T.dashDone = [r, go(q, tips, 3).join()];
  q.s[0].dash = 0; q.s[0].stun = 0; give(q, 0); T.spin = go(q, tips, 120, () => { q.s[0].dashCd = 0; q.s[0].x = 160; q.s[0].y = 300; q.s[3].x = 160; q.s[3].y = 250; q.s[3].wind = 0.3; q.s[3].windTo = 0; q.s[3].stun = 99; if (q.puck.own !== 0 && !tips.spin) give(q, 0); }).join(); q.s[3].wind = 0.3; R.down(q, 300, 497); R.move(q, 330, 497); r = R.up(q); T.spinDone = [r, go(q, tips, 3).join()];
  T.all = Object.keys(tips).sort().join();
  // всё показано: в новом матче с теми же tips подсказок нет (бот играет 25 секунд)
  q = R.make({ sim: 1, rnd: R.rng(5), mode: 'A' }); const bs = {}; let shows = 0; for (i = 0; i < 60 * 25; i++) { R.bot(q, 'mid', bs); R.step(q, 1 / 60); if (R.tut(q, tips, 1 / 60) === 'show') shows++; } T.again = [shows, q.tut.n];
  // режим Б: «проси пас» вместо «переключайся»
  tips = {}; q = R.make({ sim: 1, rnd: R.rng(6), mode: 'B' }); const bs2 = {}, seenB = {}; for (i = 0; i < 60 * 60 && q.ph !== 'done'; i++) { R.bot(q, 'mid', bs2); R.step(q, 1 / 60); if (R.tut(q, tips, 1 / 60) === 'show') seenB[q.tut.k] = (seenB[q.tut.k] || 0) + 1; } T.modeB = [Object.keys(seenB).sort().join(), !!seenB.call, !seenB.swap];
  tips = { move: 1, shoot: 1, pass: 1, steal: 1 }; q = fresh('B'); go(q, tips, 80); q.s[1].x = 100; q.s[1].y = 300; give(q, 1); T.call = go(q, tips, 100, () => { if (q.puck.own !== 1 && !tips.call) give(q, 1); q.s[1].think = 9; }).join(); give(q, 1); r = R.btnDo(q); T.callDone = [r, go(q, tips, 3).join(), tips.call];
  // время вышло: игрок 6 секунд смотрит и ничего не делает: подсказка помечена и больше не приходит
  tips = {}; q = fresh(); const tv = go(q, tips, 60 * 12, () => { hold(q); }); T.timeout = [tv.join(), tips.move, tv.filter(e => e === 'show:move').length];
  // минута прошла раньше, чем игрок успел: подсказка прячется, не помечена, потом возвращается
  tips = { move: 1 }; q = fresh(); go(q, tips, 80); q.s[0].x = 150; q.s[0].y = 230; give(q, 0); const h1 = go(q, tips, 70, () => hold(q)).join(); go(q, tips, 60, () => hold(q)); q.s[0].y = 400; const h2 = [go(q, tips, 30, () => hold(q)).join(), q.tut.k, tips.shoot]; q.s[0].y = 230; const h3 = go(q, tips, 80, () => hold(q)).join(); T.back = [h1, h2, h3];
  // пропустить: крестик убирает все подсказки
  tips = {}; q = fresh(); go(q, tips, 160); const kBefore = q.tut.k; R.tutSkip(q, tips); T.skip = [kBefore, q.tut.k, R.tipKeys.every(k => tips[k] === 1), go(q, tips, 600, () => hold(q)).length, R.hit(Object.assign({}, q, { tut: { k: 'move' } }), 282, 60), R.hit(q, 282, 60), R.hit(Object.assign({}, q, { tut: { k: 'move' } }), 100, 300)];
  T.none = (() => { const q = fresh(); run(q, 100); return R.tut(q, null, 1 / 60); })();
  // тексты подсказок помещаются в рамку (238 точек) на русском и английском
  const cx = document.createElement('canvas').getContext('2d'), wd = (t, sz) => { cx.font = sz + 'px "Press Start 2P", monospace'; return cx.measureText(t).width; };
  T.fit = R.tipKeys.map(k => R.tips[k]).every(tp => [tp[0], R.en[tp[0]]].every(t => wd(t, 9) <= 238) && tp.slice(1).every(t => [t, R.en[t]].every(x => x && (wd(x, 6) <= 238 || wd(x, 5) <= 238))));
  T.keys = R.tipKeys.join(); o.T = T;
  // --- позы ---
  const A = {}, pn = (q, s) => R.pose(q, s).n;
  q = R.make({ sim: 1, mode: 'A' }); A.stand = pn(q, q.s[1]); q = mk(); q.s.forEach(s => { if (s.t) { s.x = 30 + s.i * 4; s.y = 120; s.stun = 9; } }); q.s[0].x = 60; q.s[0].y = 400;
  const names = {}; R.stick(q, 1, 0); for (i = 0; i < 70; i++) { R.step(q, 1 / 60); names[pn(q, q.s[0])] = 1; } A.skate = ['skate_a', 'glide', 'skate_b'].map(n => !!names[n]); A.lean = R.pose(q, q.s[0]).lean > 0.5;
  R.stick(q, -1, 0); const br = {}; for (i = 0; i < 12; i++) { R.step(q, 1 / 60); br[pn(q, q.s[0])] = 1; } A.brake = !!br.brake; R.stick(q, 0, 0); run(q, 60); A.stop = pn(q, q.s[0]);
  q.s[0].x = 150; q.s[0].y = 230; give(q, 0); q.s[0].prot = 0; R.down(q, 300, 497); run(q, 12); const w1 = R.pose(q, q.s[0]); run(q, 45); const w2 = R.pose(q, q.s[0]); A.windup = [w1.n, w2.n, w2.k > w1.k, w2.k]; R.up(q); run(q, 1); A.shot = pn(q, q.s[0]); run(q, 5); A.goalShot = [q.ph, pn(q, q.s[0])]; run(q, 60); A.cheer = [q.ph, pn(q, q.s[0]), pn(q, q.s[1]), pn(q, q.s[3])];
  q = mk(); q.s.forEach(s => { if (s.t) { s.x = 30 + s.i * 4; s.y = 120; s.stun = 9; } }); q.s[1].x = 80; q.s[1].y = 300; R.tapAt(q, 80, 284); run(q, 1); A.pass = pn(q, q.s[0]); for (i = 0; i < 60 && q.puck.own !== 1; i++) run(q, 1); A.recv = [q.puck.own, pn(q, q.s[1])];
  q = R.make({ sim: 1, rnd: () => 0, events: false, mode: 'A' }); run(q, 80); q.s[3].x = 160; q.s[3].y = 300; q.s[0].x = 160; q.s[0].y = 326; Object.assign(q.puck, { own: 3, by: 1 }); q.s[3].prot = 0; q.ctl = 0; r = R.poke(q); A.poke = [r, pn(q, q.s[0]), pn(q, q.s[3])];
  q = mk(); q.s[0].prot = 0; q.s[3].x = q.s[0].x + 14; q.s[3].y = q.s[0].y; q.s[3].stun = 0; r = R.doEv(q, { k: 'trip' }); A.fall = [r, pn(q, q.s[0]), q.s[0].fall > 0]; run(q, 70); A.fallEnd = pn(q, q.s[0]) !== 'fall';
  // каждая поза рисуется и отличается от стойки: у героя (спрайт художника), у ребёнка и у дворника с метлой
  const prep = (q, s, n) => { s.fall = 0; s.stm = 0; s.bmp = 0; s.actT = 0; s.act = ''; s.spd = 0; s.vx = 0; s.vy = 0; s.tvx = 0; s.tvy = 0; s.one = 0; s.st = 0; s.up = 0; s.fx = 0.7; s.fy = -0.7; q.ph = 'play'; q.puck.own = -1; q.PR = null; q.scorer = -1; s.bank = 0; s.belly = 0; s.spinT = 0; s.towing = -1; s.pile = 0; s.fallK = ''; s.blind = 0; s.noHat = 0;
    if (n === 'fall') { s.fall = 0.4; s.fallD = 0.8; } else if (n === 'stumble') s.stm = 0.3; else if (n === 'shot' || n === 'pass' || n === 'recv' || n === 'poke') { s.act = n; s.actD = 0.3; s.actT = 0.12; }
    else if (n === 'windup') { s.one = 1; q.puck.own = s.i; } else if (n === 'brake') { s.spd = 150; s.vx = 150; s.tvx = -100; } else if (n === 'skate_a' || n === 'glide' || n === 'skate_b') { s.spd = 150; s.vx = 150; s.tvx = 150; s.st = n === 'skate_a' ? 1 : n === 'glide' ? 4.5 : 7; }
    else if (n === 'shove') { s.act = 'shove'; s.actD = 0.3; s.actT = 0.15; } else if (n === 'spin') s.spinT = 0.25; else if (n === 'belly') { s.belly = 0.3; s.bellyD = 0.5; } else if (n === 'sit') { s.fall = 0.4; s.fallD = 0.8; s.fallK = 'sit'; } else if (n === 'tow') s.towing = 3; else if (n === 'bank') { s.bank = 1.2; s.bankD = 1.5; s.bankE = -1; }
    else if (n === 'cheer') { q.ph = 'goal'; q.lastT = s.t; } else if (n === 'sad') { q.ph = 'goal'; q.lastT = 1 - s.t; } };
  const cvp = document.createElement('canvas'); cvp.width = 240; cvp.height = 240; const xp = cvp.getContext('2d'), Pp = R.pen(xp), Vp = { hero: null, heroUp: null };   // спрайт героя со страницы file:// холст читать не даёт, поэтому у героя сравниваются числа позы (сдвиги полос спрайта и клюшка), у ребят и дворника сам рисунок
  q = R.make({ sim: 1, level: 3, pair: ['sht', 'yula'], mode: 'A' }); A.draw = [0, 2, 4].map(k => { const s = q.s[k], pics = {}, got = {}; s.x = 40; s.y = 70; R.poses.forEach(n => { prep(q, s, n); xp.setTransform(1, 0, 0, 1, 0, 0); xp.clearRect(0, 0, 240, 240); xp.setTransform(3, 0, 0, 3, 0, 0); const f = R.fig(xp, Pp, Vp, q, s, 1.3, false); got[n] = f.n === n; pics[n] = s.hero ? n.replace(/^(?!fall|cheer|belly|sit|bank|spin).*$/, '') + JSON.stringify(R.limbs(R.pose(q, s), s, 1, 1.15, 1.3)) : cvp.toDataURL(); });
    return [R.poses.every(n => got[n]), new Set(Object.values(pics)).size, R.poses.length]; });
  // место под кадры художницы: есть картинка позы в V.art, рисуется она, а не код
  const fr = document.createElement('canvas'); fr.width = 24; fr.height = 48; fr.getContext('2d').fillStyle = '#ff00ff'; fr.getContext('2d').fillRect(0, 0, 24, 48); const sk = q.s[1]; prep(q, sk, 'stand'); sk.x = 40; sk.y = 70;
  xp.setTransform(1, 0, 0, 1, 0, 0); xp.clearRect(0, 0, 240, 240); xp.setTransform(3, 0, 0, 3, 0, 0); R.fig(xp, Pp, Object.assign({ art: { sht: { stand: fr } } }, Vp), q, sk, 1, false); const dpx = xp.getImageData(120, 150, 1, 1).data; A.art = [dpx[0], dpx[1], dpx[2]].join();
  A.names = R.poses.join(); o.A = A;
  // --- отклик ---
  const X = {}; let F = R.fxNew(); q = mk(); q.s.forEach(s => { if (s.t) { s.x = 30 + s.i * 4; s.y = 120; s.stun = 9; } }); q.s[0].x = 60; q.s[0].y = 400; R.stick(q, 1, 0); for (i = 0; i < 50; i++) { R.step(q, 1 / 60); R.fx(q, F, 1 / 60); } X.trail = F.trail.length > 3; const sn0 = F.parts.length; R.stick(q, -1, 0); let mx = 0; for (i = 0; i < 20; i++) { R.step(q, 1 / 60); R.fx(q, F, 1 / 60); mx = Math.max(mx, F.parts.length); } X.snow = [sn0 < 6, mx > 4]; R.stick(q, 0, 0);
  for (i = 0; i < 400; i++) { q.s[0].carry = 0; R.step(q, 1 / 60); R.fx(q, F, 1 / 60); } X.fade = [F.parts.length, F.trail.length];
  R.fxEv(F, q, 'post', { x: 187, y: 104, boot: 1 }); X.post = [F.parts.length >= 10, F.rings.length, F.shake > 0]; F = R.fxNew(); R.fxEv(F, q, 'goal'); X.goal = [F.shake > 0 && F.shake <= 0.5, F.amp <= 3, F.stop > 0 && F.stop <= 0.12]; F = R.fxNew(); R.fxEv(F, q, 'shot', { pow: 1 }); const weak = [F.stop, F.shake]; R.fxEv(F, q, 'shot', { pow: 1.25, top: true }); X.strong = [weak.join(), F.stop > 0, F.shake > 0 && F.amp <= 2];
  F = R.fxNew(); F.on = false; R.fxEv(F, q, 'goal'); R.fxEv(F, q, 'post', { x: 1, y: 1 }); R.fxEv(F, q, 'one', {}); X.off = F.shake;
  // тряска выключена: кадр стоит на месте, даже если игра просит тряску
  const cvs = document.createElement('canvas'); cvs.width = 640; cvs.height = 1000; const Vs = { tr: t => t, back: R.back(), light: R.light(), hero: null, heroUp: null, PL: null, lefty: false, fx: R.fxNew() }; q.bub = []; q.parts = []; q.shake = 0; q.msg = null;
  const pic = () => { R.paint(q, cvs, Vs); return Array.prototype.join.call(cvs.getContext('2d').getImageData(60, 240, 520, 640).data.filter((v, n) => n % 16 === 0), '');  /* только лёд: дома и гаражи не берём */ }; const calm = pic(); Vs.fx.on = false; Vs.fx.shake = 0.4; Vs.fx.amp = 3; Vs.fx.sT = 0.4; q.shake = 0.25; const offPic = [pic(), pic(), pic()].every(d => d === calm); Vs.fx.on = true; const onPic = [pic(), pic(), pic(), pic(), pic(), pic()].some(d => d !== calm); X.shakeOff = [offPic, onPic]; q.shake = 0;
  // анимация, отклик и обучение игру не меняют: матч с ними и без них идёт шаг в шаг
  const full = (fx) => { const q = R.make({ sim: 1, level: 2, pair: ['push', 'yula'], rnd: R.rng(31), mode: 'A' }), b = {}, F = R.fxNew(), tp = {}; if (fx) q.ev = (k, x) => R.fxEv(F, q, k, x); let n = 0; while (q.ph !== 'done' && n++ < 60 * 400) { R.bot(q, 'good', b); R.step(q, 1 / 60); if (fx) { R.fx(q, F, 1 / 60); R.tut(q, tp, 1 / 60); q.s.forEach(s => R.pose(q, s)); } } return [q.sc.join(':'), q.T.toFixed(3), JSON.stringify(q.st).length, q.s.map(s => s.x.toFixed(2)).join()].join('|'); };
  X.same = full(false) === full(true); o.X = X;
  return o;
};

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const checks = []; const ck = (n, ok, d) => checks.push([!!ok, n, d == null ? '' : d]);
  const mod = fs.readFileSync(D + '/3na3-next.js', 'utf8'), html = fs.readFileSync(D + '/3na3.html', 'utf8'), src = mod + html;
  ck('в текстах нет длинного тире', !src.includes(String.fromCharCode(8212)));
  ck('герой только из спрайтов художника: модуль берёт ch_hero_stand и ch_hero_up, кода фигурки героя и перекраски нет', /ch_hero_stand\.png/.test(mod) && /ch_hero_up\.png/.test(mod) && !/HockeyPlayer|getImageData|globalCompositeOperation|filter\s*=/.test(mod));
  ck('localStorage в модуле и в песочнице только в try/catch', (src.match(/localStorage\./g) || []).length > 0 && src.split('\n').filter(l => /localStorage\./.test(l)).every(l => /try\s*\{[^\n]*localStorage\./.test(l)), src.split('\n').filter(l => /localStorage\./.test(l) && !/try\s*\{[^\n]*localStorage\./.test(l)).map(l => l.trim().slice(0, 60)).join(' | '));
  const b = await chromium.launch(); const errs = [];
  const open = async (w, h) => { const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, deviceScaleFactor: 2 }); const p = await c.newPage();
    p.on('pageerror', e => errs.push(w + ': ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(w + ' консоль: ' + m.text()); }); p.on('requestfailed', r => errs.push(w + ' не загрузилось: ' + r.url())); return [c, p]; };
  const [c, p] = await open(390, 844);
  const load = async (pg, q) => { await pg.goto('file://' + D + '/3na3.html' + (q || '')); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(250); };
  // круг 3: старые проверки пальцев и жестов идут с уже показанными подсказками обучения (новая подсказка на миг замедляет игру, а эти проверки считают настоящее время). Само обучение проверяется отдельно, ниже
  const TIPS0 = JSON.stringify({ r3: { streak: 0, best: 0, n: 0, tip: 0, mode: 'A', tips: { move: 1, shoot: 1, pass: 1, steal: 1, swap: 1, call: 1, dash: 1, spin: 1 } } });
  await load(p); await p.evaluate(t => { localStorage.clear(); localStorage.setItem('ce-3na3-sandbox', t); }, TIPS0); await load(p);
  const shot = (pg, n) => pg.screenshot({ path: OUT + '/' + n + '.png' });

  // 0. у каждой русской надписи модуля есть английская
  const noEn = await p.evaluate(code => { const en = window.__r3na3.en, bad = []; code = code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/; \/\/.*$/gm, ';'); const re = /'((?:[^'\\\n]|\\.)*)'/g; let m;
    while ((m = re.exec(code))) { const t = m[1].replace(/\\'/g, "'"); if (!/[А-Яа-яЁё]/.test(t)) continue; if (en[t] != null) continue; bad.push(t); } return bad; }, mod);
  ck('у каждой русской надписи есть английская (RU и EN через tr)', noEn.length === 0, noEn.slice(0, 5).join(' | '));
  ck('в английском словаре нет русских букв', await p.evaluate(() => Object.values(window.__r3na3.en).every(v => !/[А-Яа-яЁё]/.test(v))));

  // 1. боты играют матчи на каждой ступени серии в обоих режимах управления (случай с затравкой: от запуска к запуску числа те же).
  // Ступени: 0 свой двор, 1 соседний двор, 2 старшие ребята, 3 дворники, 4 и дальше новые смены дворников
  const LV = [0, 1, 2, 3, 4, 5], BOTS = ['ace', 'good', 'mid', 'idle', 'rush'], MODES = ['A', 'B'], SIM = {};
  for (const md of MODES) { SIM[md] = {}; for (const s of BOTS) { SIM[md][s] = []; for (const lv of LV) SIM[md][s].push(await p.evaluate(a => window.__r3na3.sim(a[0], a[1], a[2], { rnd: window.__r3na3.rng(a[3]), mode: a[4] }), [N, s, lv, 1000 + BOTS.indexOf(s) * 100 + lv, md])); } }
  const pc = r => Math.round(r.wins / r.n * 100), avs = r => Math.round(r.sec / r.n);
  const ser = {};
  for (const md of MODES) {
    const sim = SIM[md], row = s => sim[s].map(pc).join(' / ') + ' %', all = Object.values(sim).flat(), M = 'режим ' + md + ': ';
    ck(M + 'ни один матч не завис', all.every(r => r.hung === 0));
    console.log('--- режим ' + md + ': шансы ботов по ступеням (свой двор / соседи / старшие / дворники / смена 2 / смена 3), ' + N + ' матчей на клетку');
    for (const s of BOTS) console.log('    ' + s.padEnd(5) + ' победы ' + row(s) + '   длина матча, с: ' + sim[s].map(avs).join(' / ') + '   счёт: ' + sim[s].map(r => (r.gf / r.n).toFixed(1) + ':' + (r.ga / r.n).toFixed(1)).join('  '));
    const g = sim.good.map(pc), m = sim.mid.map(pc), a = sim.ace.map(pc), id = sim.idle.map(pc);
    // длина матча: фонарь держит потолок 3 минуты; средний игрок играет 2–2,5 минуты; хороший обыгрывает слабых быстрее, но не быстрее 1 минуты 15 секунд
    const secM = sim.mid.slice(0, 4).flatMap(r => r.secs), secG = sim.good.slice(0, 4).flatMap(r => r.secs), inR = x => x.filter(v => v >= 90 && v <= 180).length / x.length;
    ck(M + 'длина матча: у среднего бота на всех четырёх ступенях в среднем от 1,5 до 3 минут', sim.mid.slice(0, 4).every(r => avs(r) >= 90 && avs(r) <= 180), 'mid ' + sim.mid.slice(0, 4).map(avs).join('/') + ' с');
    ck(M + 'длина матча: у хорошего бота в среднем от минуты до 3 минут (круг 4: с пасами свой двор обыгрывают быстрее), против старших и дворников от 1,5 минут', sim.good.slice(0, 4).every(r => avs(r) >= 60 && avs(r) <= 180) && avs(sim.good[2]) >= 90 && avs(sim.good[3]) >= 90, 'good ' + sim.good.slice(0, 4).map(avs).join('/') + ' с');
    ck(M + 'длина матча: не меньше 80% матчей среднего бота и треть матчей хорошего укладываются в 1,5–3 минуты (круг 6: пасы доходят, хороший бот обыгрывает свой двор и соседей за минуту; было 40%); длиннее 3 минут 10 секунд нет ни одного', inR(secM) >= 0.8 && inR(secG) >= 0.33 && Math.max(...all.map(r => r.maxSec)) <= 190, 'mid ' + Math.round(inR(secM) * 100) + '%, good ' + Math.round(inR(secG) * 100) + '%, самый короткий ' + Math.min(...secG, ...secM) + ' с, самый длинный ' + Math.round(Math.max(...all.map(r => r.maxSec))) + ' с');
    ck(M + 'первые соперники проигрываются легко: свой двор хороший бот берёт от 95%, средний от 85%', g[0] >= 95 && m[0] >= 85, 'good ' + g[0] + '%, mid ' + m[0] + '%');
    ck(M + 'соседний двор тоже по силам: хороший бот от 88%, средний от 70%', g[1] >= 88 && m[1] >= 70, 'good ' + g[1] + '%, mid ' + m[1] + '%');
    const down = x => x.every((v, i) => i === 0 || v <= x[i - 1] + 10);
    ck(M + 'сложность растёт по ступеням: шансы хорошего и среднего бота падают от ступени к ступени', down(g) && down(m) && down(a), 'good ' + g.join('/') + ', mid ' + m.join('/') + ', ace ' + a.join('/'));
    ck(M + 'старшие ребята заметно труднее своего двора, дворники труднее старших', m[2] <= m[0] - 15 && m[3] <= m[2] - 15 && g[3] <= g[0] - 10, 'mid ' + m.slice(0, 4).join('/') + ', good ' + g.slice(0, 4).join('/'));
    ck(M + 'дворники с мётлами: среднему трудно (не больше 50%), хороший бот выигрывает не всегда, но и не безнадёжно (45–92%)', m[3] <= 50 && g[3] >= 45 && g[3] <= 92, 'mid ' + m[3] + '%, good ' + g[3] + '%');
    ck(M + 'новые смены дворников крепчают дальше', g[5] <= g[3] - 10 && a[5] <= a[3] - 15, 'good ' + g.slice(3).join('/') + ', ace ' + a.slice(3).join('/'));
    ck(M + 'чем лучше игра, тем выше шансы: стоящий бот хуже среднего, средний хуже хорошего', [0, 1, 2, 3].every(i => id[i] <= m[i] + 12 && m[i] <= g[i] + 5) && id[1] + id[2] + id[3] < m[1] + m[2] + m[3] - 20 && id[2] < g[2] - 25, 'idle ' + id.join('/'));
    // как в первом круге: хороший бот на первых четырёх ступенях в пределах 20 пунктов от чисел первого круга
    ck(M + 'шансы хорошего бота примерно как в первом круге (в пределах 20 пунктов на каждой из четырёх ступеней)', [0, 1, 2, 3].every(i => Math.abs(g[i] - R1.good[i]) <= 20), 'было ' + R1.good.slice(0, 4).join('/') + ', стало ' + g.slice(0, 4).join('/'));
    const sum = (s, k) => sim[s].reduce((x, r) => x + r[k], 0);
    ck(M + 'выдох работает: у бота с выдохом бросков с горячей головы мало, у бота без выдоха их много', sum('good', 'hot') < sum('good', 'shots') * 0.12 && sum('rush', 'hot') > sum('rush', 'shots') * 0.2, 'good ' + sum('good', 'hot') + ' из ' + sum('good', 'shots') + ', rush ' + sum('rush', 'hot') + ' из ' + sum('rush', 'shots'));
    ck(M + 'правило половины работает: броски со своей половины не засчитаны', sum('rush', 'noGoal') > 0, 'незасчитанных у бота, который бьёт откуда угодно: ' + sum('rush', 'noGoal'));
    ck(M + 'в матчах есть всё старое: голы, пасы, отборы, валенки, идеальные броски', sum('good', 'goals') > 0 && sum('good', 'passes') > 0 && sum('good', 'steals') > 0 && sum('good', 'posts') > 0 && sum('ace', 'top') + sum('good', 'top') > 0, 'голов ' + sum('good', 'goals') + ', пасов ' + sum('good', 'passes') + ', отборов ' + sum('good', 'steals') + ', валенков ' + sum('good', 'posts') + ', идеальных ' + (sum('ace', 'top') + sum('good', 'top')));
    ck(M + 'в матчах есть всё новое: броски с лёта (свои и партнёров) и голы с лёта, тычки клюшкой', sum('good', 'onet') > 0 && sum('good', 'mateOne') > 0 && sum('good', 'oneGoals') > 0 && sum('good', 'pokeOk') > 0 && sum('mid', 'pokeOk') > 0, 'с лёта ' + sum('good', 'onet') + ' (голов ' + sum('good', 'oneGoals') + '), с лёта партнёры ' + sum('good', 'mateOne') + ', тычков ' + sum('good', 'poke') + ' (удачных ' + sum('good', 'pokeOk') + ')');
    ck(M + 'голова: после пропущенной кипит, хороший бот тушит её всегда, средний через раз, стоящий никогда', sum('good', 'fires') > 0 && sum('good', 'calm') >= sum('good', 'fires') * 0.8 && sum('mid', 'calm') > 0 && sum('mid', 'calm') < sum('mid', 'fires') * 0.8 && sum('idle', 'calm') === 0, 'good ' + sum('good', 'calm') + ' из ' + sum('good', 'fires') + ', mid ' + sum('mid', 'calm') + ' из ' + sum('mid', 'fires'));
    ck(M + 'берег подкалывает, ложные подсказки бывают, но редко (не чаще, чем в семи матчах из десяти; до круга 6 было «в двух из трёх», стало 0,68: матчи среднего бота со старшими длиннее)', sum('mid', 'jeers') > 0 && sum('mid', 'lies') > 0 && sum('mid', 'lies') <= sim.mid.reduce((x, r) => x + r.n, 0) * 0.7, 'подколок ' + sum('mid', 'jeers') + ', ложных подсказок ' + sum('mid', 'lies') + ' на ' + sim.mid.reduce((x, r) => x + r.n, 0) + ' матчей');
    // события: приёмы соперников и двор, вместе одно или два за матч
    const evM = sim.mid.slice(0, 4), evAvg = evM.reduce((x, r) => x + r.evs, 0) / evM.reduce((x, r) => x + r.n, 0), ev3 = all.reduce((x, r) => x + r.ev3, 0), ev0 = evM.reduce((x, r) => x + r.ev0, 0), kinds = lv => Object.keys(sim.mid[lv].kinds).concat(Object.keys(sim.good[lv].kinds));
    ck(M + 'события матча: в среднем от 1 до 2 за матч, больше двух не бывает, матчей совсем без событий у среднего бота меньше 5%', evAvg >= 1 && evAvg <= 2 && ev3 === 0 && ev0 <= evM.reduce((x, r) => x + r.n, 0) * 0.05, 'в среднем ' + evAvg.toFixed(2) + ', без событий ' + ev0 + ' из ' + evM.reduce((x, r) => x + r.n, 0));
    const TR = ['fake', 'trip', 'shove', 'taunt', 'sweep'];
    ck(M + 'приёмы у каждой команды свои: у своего двора их нет, соседи хитрят, старшие толкаются и задирают, дворники метут', !kinds(0).some(k => TR.includes(k)) && kinds(1).includes('fake') && kinds(1).includes('trip') && !kinds(1).includes('sweep') && kinds(2).includes('shove') && kinds(2).includes('taunt') && kinds(3).includes('sweep') && !kinds(3).includes('fake'), [0, 1, 2, 3].map(lv => [...new Set(kinds(lv))].join('+')).join(' | '));
    ck(M + 'двор вмешивается: собака, сугроб, скользко, мама зовёт домой', ['dog', 'drift', 'slip', 'mom'].every(k => all.some(r => r.kinds[k] > 0)), ['dog', 'drift', 'slip', 'mom'].map(k => k + ' ' + all.reduce((x, r) => x + (r.kinds[k] || 0), 0)).join(', '));
    ck(M + 'матчи кончаются по-разному: до пяти, по фонарю, до гола при ничьей', all.reduce((x, r) => x + r.five, 0) > 0 && all.reduce((x, r) => x + r.lamp, 0) > 0 && all.reduce((x, r) => x + r.gold, 0) > 0, 'до пяти ' + all.reduce((x, r) => x + r.five, 0) + ', фонарь ' + all.reduce((x, r) => x + r.lamp, 0) + ', до гола ' + all.reduce((x, r) => x + r.gold, 0));
    // серии: играем, пока не проиграем
    ser[md] = {}; for (const s of ['ace', 'good', 'mid', 'idle']) ser[md][s] = await p.evaluate(a => window.__r3na3.series(a[0], a[1], 12, window.__r3na3.rng(a[2]), a[3]), [Math.max(20, Math.round(N / 2)), s, 77 + s.length, md]);
    const sa = s => ser[md][s].sum / ser[md][s].n;
    console.log('    серии побед подряд (в среднем / лучшая): ' + Object.keys(ser[md]).map(s => s + ' ' + sa(s).toFixed(1) + ' / ' + ser[md][s].max).join(', '));
    ck(M + 'серия побед: хороший бот в среднем проходит 3–7 соперников, средний 1,5–4, стоящий меньше среднего', sa('good') >= 3 && sa('good') <= 7 && sa('mid') >= 1.5 && sa('mid') <= 4 && sa('idle') < sa('mid') && sa('mid') < sa('good'), Object.keys(ser[md]).map(s => s + ' ' + sa(s).toFixed(1)).join(', '));
    ck(M + 'серия не бесконечна: идеальный бот в среднем проходит меньше восьми соперников (одна редкая серия до двенадцати допустима)', sa('ace') < 8, 'в среднем ' + sa('ace').toFixed(1) + ', лучшая ' + ser[md].ace.max);
  }
  {
    const gA = SIM.A.good.map(pc), gB = SIM.B.good.map(pc), mA = SIM.A.mid.map(pc), mB = SIM.B.mid.map(pc), idA = SIM.A.idle.map(pc), idB = SIM.B.idle.map(pc), sumB = k => SIM.B.mid.reduce((x, r) => x + r[k], 0) + SIM.B.good.reduce((x, r) => x + r[k], 0), sumA = k => SIM.A.mid.reduce((x, r) => x + r[k], 0);
    ck('режимы А и Б близки по трудности для хорошего бота (не дальше 20 пунктов на первых четырёх ступенях)', [0, 1, 2, 3].every(i => Math.abs(gA[i] - gB[i]) <= 20), 'А ' + gA.slice(0, 4).join('/') + ', Б ' + gB.slice(0, 4).join('/'));
    ck('средний бот в обоих режимах: легко на первых двух ступенях (от 85% и от 70%), трудно на дворниках (до 50%)', [mA, mB].every(m => m[0] >= 85 && m[1] >= 70 && m[3] <= 50), 'А ' + mA.slice(0, 4).join('/') + ', Б ' + mB.slice(0, 4).join('/') + ' (первый круг ' + R1.mid.slice(0, 4).join('/') + ')');
    ck('режим Б, средний бот: шансы как в первом круге (в пределах 25 пунктов на каждой из четырёх ступеней)', [0, 1, 2, 3].every(i => Math.abs(mB[i] - R1.mid[i]) <= 25), 'было ' + R1.mid.slice(0, 4).join('/') + ', стало ' + mB.slice(0, 4).join('/'));
    ck('режим Б: партнёры не ослаблены: если игрок стоит, ребята сами берут свой двор не реже, чем в половине матчей', idB[0] >= 50, 'idle Б ' + idB.join('/') + ' (первый круг 70/48/27/10)');
    ck('круг 4: ребята бьют с лёта после паса и забивают в обоих режимах (в режиме А от 10% голов)', sumB('mate') > 0 && sumB('mateOne') > 0 && sumA('mateOne') > 0 && sumA('mate') >= sumA('goals') * 0.1, 'Б: голов ребят ' + sumB('mate') + ', с лёта ' + sumB('mateOne') + '; А: ' + sumA('mate') + ' из ' + sumA('goals'));
    ck('режим А: стоять нельзя, без игрока команда не выигрывает', idA[0] <= 20, 'idle А ' + idA.join('/'));
  }

  // 2. правила и механики по шагам
  const u = await p.evaluate(unit), E = u.E, H = u.H, K = u.K, Sv = u.Sv;
  ck('начало: трое на трое, шайба у героя, играем до пяти', u.start.join() === '6,3,0,ready,0:0,5', u.start.join());
  ck('гол между валенками с чужой половины засчитан', u.goal.join() === '1:0,goal,1', u.goal.join());
  ck('гол со своей половины не считается', u.far.join() === '0:0,play,1', u.far.join());
  ck('в валенок: шайба отскочила, гола нет', u.post.join() === '0:0,1', u.post.join());
  ck('от сугроба шайба отскакивает, игра не стоит', u.wide.join() === '0:0,play,true' && u.side.join() === 'play,true', u.wide.join() + ' | ' + u.side.join());
  ck('сторож у валенок закрывает бросок в него', u.block[0] === '0:0' && u.block[1] === false, u.block.join());
  ck('пропустили: счёт соперника +1, голова греется, после паузы шайба снова у героя', u.rival[0] === '0:1' && u.rival[1] >= 0.2 && u.after[1] === 0, u.rival.join() + ' | ' + u.after.join());
  ck('забили: после паузы шайба у соперника', u.after1[1] === true, u.after1.join());
  ck('пятый гол кончает матч', u.five.join() === '5:2,true,five,done' && u.five0.join() === '1:5,false,five,done', u.five.join() + ' | ' + u.five0.join());
  ck('фонарь мигнул: победил тот, кто впереди', u.lamp1.join() === 'true,lamp,done' && u.lamp0.join() === 'false,lamp,done', u.lamp1.join() + ' | ' + u.lamp0.join());
  ck('фонарь при ничьей: валенки шире, игра до гола', u.gold.join() === 'true,true,play,' && u.gold1.join() === '3:2,true,gold,done', u.gold.join() + ' | ' + u.gold1.join());
  ck('левый палец ведёт героя, скорость как в обычном матче (190)', u.move >= 60 && u.move <= 96 && u.speed >= 185 && u.speed <= 190 && u.stop < 12, 'за полсекунды ' + u.move + ' точек, скорость ' + u.speed);
  ck('правый палец на месте: полный выдох, голова остывает (как в обычном матче)', u.breath[0] === true && u.breath[1] < 0.55, u.breath.join());
  ck('дёрганый палец выдоха не даёт', u.shaky < 0.3, u.shaky);
  ck('линия броска: с горячей головой широкая, с выдохом узкая', u.spread[0] > u.spread[1] * 8, u.spread.join(' / '));
  ck('держал до полного выдоха, отпустил: идеальный бросок, гол', u.shot.join() === 'shot,-1,true,true,1,1' && u.shotGoal[0] === '1:0' && u.shotGoal[1] === 1, u.shot.join() + ' | ' + u.shotGoal.join());
  ck('прицел едет за пальцем: палец вправо, шайба в правую часть ворот', u.aim[0] > 168 && u.aim[1] && u.aimV, u.aim.join());
  ck('быстрый тап: пас партнёру, он принимает', u.pass[0] === 'pass' && u.pass[1] > 0 && u.pass[2] === 1 && u.pass[3] === 0 && (u.passGot === 1 || u.passGot === 2), u.pass.join() + ' -> ' + u.passGot);
  ck('наезд работает: без шайбы въехал в соперника, шайба твоя', u.steal.join() === '0,1', u.steal.join());
  ck('соперник вплотную отбирает шайбу, голова греется', u.lost[0] === 3 && u.lost[1] === 1 && u.lost[2] > 0, u.lost.join());
  ck('ступени серии: свой двор, соседний двор, старшие ребята, дворники', u.tiers.join() === 'own,next,big,jan' && u.names.join() === 'own1,next1,big1,jan1,jan2,jan7', u.names.join());
  const col = k => u.cfg.map(r => r[k]), inc = x => x.every((v, i) => i === 0 || v >= x[i - 1]), dec = x => x.every((v, i) => i === 0 || v <= x[i - 1]);
  ck('соперники крепчают: быстрее, цепче в отборе, точнее в броске, лучше читают прицел', inc(col(0)) && inc(col(1)) && inc(col(2)) && dec(col(3)) && inc(col(4)) && col(0)[6] > col(0)[0] && col(2)[3] > col(2)[0] * 2, 'скорость ' + col(0).join('/') + ', отбор ' + col(2).join('/'));
  ck('ребята двора: Штанга, Валенок, Пушка, Рикошет, Юла (девочка)', u.kids === 'sht,val,push,rik,yula' && u.girl === 1, u.kids);
  ck('дворовых правил семь, каждое в одну-две строки', u.rules.length === 7 && u.rules.every(x => x < 86), u.rules.join());
  // цвета
  ck('цвета команд различимы: жёлтый своих далеко от красного соперников, от оранжевого дворников и ото льда (расстояние в цвете от 100)', u.colDist.every(d => d >= 100), 'жёлтый-красный ' + u.colDist[0] + ', жёлтый-оранжевый ' + u.colDist[1] + ', до льда: ' + u.colDist.slice(2).join('/'));
  ck('шапки и шарфы цвета команды на всех ступенях: свои жёлтые, соперники красные, у дворников оранжевые жилеты и ничего жёлтого', u.wear.every(r => r[0] && r[1]), JSON.stringify(u.wear));
  ck('остальная одежда домашняя: куртки, штаны и обувь у ребят свои, все пять курток разные; курток цвета чужой команды нет', u.home && u.wear.every(r => r[2]), u.home);
  ck('зрители на берегу одеты не в цвета команд', u.fans);
  // режимы
  ck('режим А: в начале ведёшь героя; шайба у партнёра: ведёшь партнёра, палец двигает его', u.ctlStart.join() === '0,true' && u.ctlOwn.join() === '1,true,false' && u.ctlMove[0], u.ctlStart.join() + ' | ' + u.ctlOwn.join() + ' | ' + u.ctlMove.join());
  ck('режим А: отдал пас, и сразу ведёшь принимающего', u.ctlPass[0] === 'pass' && u.ctlPass[1] > 0 && u.ctlPass[2] === u.ctlPass[1] && u.ctlRecv[0] === u.ctlPass[1] && u.ctlRecv[1] === u.ctlPass[1], u.ctlPass.join() + ' -> ' + u.ctlRecv.join());
  ck('режим А: в защите ведёшь ближайшего к сопернику с шайбой, сторожа у валенок игра оставляет на месте', u.ctlDef[0] === 1 && u.ctlDef[1] === 'keep' && u.ctlDef[2] === 0 && u.ctlDef[3] === 'keep', u.ctlDef.join());
  ck('режим Б: ведёшь только героя, даже когда шайба у партнёра', u.ctlB.join() === '0,true,false', u.ctlB.join());
  ck('режим Б: шайба у партнёра, тап «дай пас»: партнёр отдаёт сразу, тем же шагом', u.call[0] === 'call' && u.call[1] === -1 && u.call[2] === 0 && u.callGot === 0, u.call.join() + ' -> ' + u.callGot);
  ck('тап прямо по партнёру: пас именно ему (оба режима)', u.tapAt.join() === 'pass,1,pass,2', u.tapAt.join());
  ck('голы героя дороже: гол героя 200 очков двора, гол партнёра 100', u.pts.join() === '200,100,0,1', u.pts.join());
  // партнёры
  ck('выбор партнёров: любые двое из пяти (10 пар); трое невыбранных выходят за «свой двор», дальше чужие, у дворников мётлы', u.pairs.length === 10 && u.pairs.every(r => r[0] === 'hero' && r[1] && r[2] && r[3] && r[4] && r[5] === 3), u.pairs.length);
  ck('плохая пара в сохранении заменяется на Штангу и Валенка, хорошая остаётся', u.badPair.join('|') === 'sht,val|sht,val|sht,val|yula,rik', u.badPair.join('|'));
  ck('сила партнёров не ослаблена: у каждого числа не хуже общих (кроме скорости Валенка, он сторож)', u.mateBase.every(Boolean), u.mateBase.join());
  ck('характеры: Юла самая быстрая, Валенок самый медленный', u.mv[4] === Math.max(...u.mv) && u.mv[1] === Math.min(...u.mv) && u.mv[4] >= u.mv[1] + 25, 'Штанга/Валенок/Пушка/Рикошет/Юла: ' + u.mv.join('/'));
  ck('характеры: Валенок стоит у валенок (в защите сторож он)', u.keeper.join() === 'keep,true', u.keeper.join());
  ck('характеры: Пушка бьёт сам (из зоны броска бьёт чаще, чем пасует), Юла чаще отдаёт', u.act.push[0] > u.act.push[1] * 3 && u.act.yula[1] > u.act.push[1] && u.act.push[0] > u.act.yula[0], 'Пушка бросков/пасов ' + u.act.push.join('/') + ', Юла ' + u.act.yula.join('/'));
  ck('характеры: Штанга надёжный (шайбу у него отбирают заметно реже, чем у Пушки)', u.robbed[0] < u.robbed[1] * 0.75, 'из 200 раз: Штанга ' + u.robbed[0] + ', Пушка ' + u.robbed[1]);
  ck('характеры: Рикошет хитрый: бросок от валенка идёт в ворота, у других отскакивает; ', u.boot[0][0] === '1:0' && u.boot[0][1] === 'ОТ ВАЛЕНКА И В ВОРОТА' && u.boot[1][0] === '0:0', u.boot.join(' | '));
  // комбинации
  ck('бросок с лёта: принял пас и сразу бросил: шайба быстрее обычной (620), бросок отмечен', u.one[0] === 'one' && u.one[1] === true && u.one[2] > 680 && u.one[3] === 1 && u.one[4] > 0.5, u.one.join());
  ck('бросок с лёта: опоздал (секунда после приёма): обычный бросок', u.oneLate[0] === 'shot' && u.oneLate[1] === false && u.oneLate[2] <= 625 && u.oneLate[3] === 0, u.oneLate.join());
  ck('бросок с лёта точнее: разброс заметно уже обычного при той же голове', u.oneSpread[0] < u.oneSpread[1] * 0.75, u.oneSpread.join(' против '));
  ck('отпустил палец, пока пас летит: бросок с лёта случается сам в момент приёма, гол дороже', u.oneBuf.join() === 'wait,true,true,1' && u.oneGoal[0] === '1:0' && u.oneGoal[2] === 'С ЛЁТА!' && u.oneGoal[3] === 200 && u.oneGoal[4] === 1, u.oneBuf.join() + ' | ' + u.oneGoal.join());
  ck('режим Б: партнёр сам бьёт с лёта после паса героя (Пушка почти всегда)', u.mateOne >= 25, u.mateOne + ' из 40');
  // круг 4
  const N4 = u.N4;
  ck('круг 4: пас открытому у ворот партнёру (режим А): он бьёт с лёта сам, управление остаётся на пасующем, гол с лёта 200 очков', N4.autoA.join() === 'true,false,pass,1,0,1,1:0,С ЛЁТА!,200,1', N4.autoA.join());
  ck('круг 4: то же в режиме Б', N4.autoB.join() === 'true,false,pass,1,0,1,1:0,С ЛЁТА!,200,1', N4.autoB.join());
  ck('круг 4: партнёр не «открыт», если линия броска закрыта соперником или он на своей половине', N4.closed.join() === 'false,false', N4.closed.join());
  ck('круг 4: после нашего паса сторож соперника полсекунды стоит, где стоял, потом снова едет (круг 6: пасы теперь доходят почти всегда, поэтому у старших 0,35 с, у дворников 0,25 с; у своего двора и соседей по-прежнему полсекунды)', N4.late.join() === 'true,0.5,true,true,true' && N4.lateBig === 0.35 && N4.lateJan === 0.25, N4.late.join() + ' | старшие ' + N4.lateBig + ' | дворники ' + N4.lateJan);
  ck('круг 4: везёшь шайбу один: две секунды спокойно, потом давление растёт до предела; отдал пас: счёт заново', N4.lone[0] === 0 && N4.lone[1] === true && N4.lone[2] === 2 && N4.lone[3] !== 0 && N4.lone[4] === 0, N4.lone.join());
  ck('круг 4: клюшка соперника достаёт дальше, когда везёшь долго (с 24 точек: сразу не отнять, после 4,5 с отнимают)', N4.press[0] === 0 && N4.press[1] === 3, N4.press.join());
  ck('круг 4: тычок по неприкрытой шайбе удаётся при любом жребии', N4.poke[0].slice(0, 2).join() === 'poke,0' && N4.poke[1].slice(0, 2).join() === 'poke,0', JSON.stringify(N4.poke.slice(0, 2)));
  ck('круг 4: шайба прикрыта (полсекунды после приёма, спиной, корпусом): тычок мимо, шайба у соперника, стоишь, повторить сразу нельзя', [2, 3, 4].every(i => N4.poke[i].join() === 'miss,3,true,'), JSON.stringify(N4.poke.slice(2, 5)));
  ck('круг 4: не достал клюшкой: мимо и стоишь; совсем далеко: тычка нет', N4.poke[5].join() === 'miss,3,true,' && N4.poke[6][0] === 'far' && N4.poke[6][2] === false, JSON.stringify(N4.poke.slice(5)));
  ck('круг 4: после тычка мимо секунду стоишь, потом снова едешь', N4.frz.join() === 'true,true', N4.frz.join());
  ck('круг 4: соперник прикрывает шайбу по кругу: то закрыта, то открыта', N4.shield[0] && N4.shield[1], 'кадров закрыта ' + N4.shield[2] + ', открыта ' + N4.shield[3]);
  ck('круг 4: перехват на линии паса: шайба твоя, надпись «ПЕРЕХВАТ!»', N4.icept.join() === '0,1,1,ПЕРЕХВАТ!', N4.icept.join());
  // праздник
  ck('праздник гола: замедление, вспышка, валенки подпрыгивают, вся тройка с руками вверх, искры; шайба ещё летит в сугроб', u.party.join() === 'goal,true,true,true,3,true,false', u.party.join());
  ck('праздник гола: в замедлении игроки едут вчетверо медленнее', u.slowMove > 4 && u.slowMove < 22, 'за полсекунды ' + u.slowMove + ' точек вместо 50');
  ck('праздник гола без повтора: после гола сразу расстановка и игра', u.partyPh === 'goal,ready,play', u.partyPh);
  // финал
  ck('последние 30 секунд: финал начался, темп в 1,6 раза быстрее, сигнал', u.tempo0 === 1 && u.fin[0] === true && u.fin[1] === 1.6 && u.fin[2] && u.fin[3] === '30 СЕКУНД' && u.finEnd.join() === 'true,lamp', u.fin.join() + ' | ' + u.finEnd.join());
  ck('4:4: «гол решает»: надпись, быстрый темп, следующий гол кончает матч', u.dec.join() === '4:4,true,' && u.dec2[1] && u.dec2[2] === 1.6 && u.dec2[3] === 'ГОЛ РЕШАЕТ' && u.dec3.join() === '4:5,false,five,done', u.dec.join() + ' | ' + u.dec2.join() + ' | ' + u.dec3.join());
  // приёмы и двор
  ck('соседи хитрят: ложный пас (наш ближний на миг теряется, шайба у соседа)', E.fake.join() === 'true,true,3,1,ЛОЖНЫЙ ПАС', E.fake.join());
  ck('соседи хитрят: подножка без нарушения (шайба выбита, игра идёт); соперника рядом нет: приёма нет', E.trip.join() === 'true,-1,true,1,ПОДНОЖКА,play' && E.tripFar === false, E.trip.join() + ' | ' + E.tripFar);
  ck('старшие толкаются: игрока отбросило, шайба потеряна', E.shove.join() === 'true,-1,true,true', E.shove.join());
  ck('старшие задирают: голова греется, шайба остаётся', E.taunt[0] === true && E.taunt[1] >= 0.2 && E.taunt[2] === 0, E.taunt.join());
  ck('дворники метут: шайба из-под клюшки улетает к нашим воротам, но не в них', E.sweep[0] === true && E.sweep[1] === -1 && E.sweep[2] && E.sweep[3] === 1 && E.sweep[4] && E.sweep[5] === '0:0', E.sweep.join());
  ck('собака: выбегает, уносит шайбу из-под клюшки, бросает у середины катка и убегает; счёт не меняется', E.dog.join() === 'true,true,1,-1,true,1,1,0:0', E.dog.join());
  ck('сугроб на льду: шайба в нём вязнет, через полминуты сугроба нет', E.drift.join() === 'true,true,1,true', E.drift.join());
  ck('скользко: разгон заметно медленнее', E.slip[1] < E.slip[0] * 0.6, 'скорость через 0.2 с: ' + E.slip.join(' и '));
  ck('мама зовёт домой в начале последних 30 секунд: по одному игроку с каждой стороны оглядывается, твой игрок нет', E.mom.join() === 'true,true,mom,1,1,МАМА ЗОВЁТ ДОМОЙ,false', E.mom.join());
  ck('план событий: одно или два за матч на каждой ступени; у своего двора только двор, у остальных свои приёмы', E.plans.every(r => r[0] === '1,2') && E.plans[0][1] === 'boots,dog,drift,lump,mom,slip' && E.plans[1][1] === 'boots,dog,drift,fake,look,lump,mom,slip,trip' && E.plans[2][1] === 'boots,dog,drift,lump,mom,shove,slip,taunt' && E.plans[3][1] === 'boots,dog,drift,lump,mom,slip,sweep', E.plans.map(r => r.join(': ')).join(' | '));
  ck('погода дня: метель и снег: сугроб на льду; оттепель и мороз: скользко; ясно: без погоды (сдвинутый валенок и снежный ком бывают в любую погоду)', E.wx.join('|') === 'boots,dog,drift,lump,mom|boots,dog,drift,lump,mom|boots,dog,lump,mom,slip|boots,dog,lump,mom,slip|boots,dog,lump,mom', E.wx.join('|'));
  ck('событие случается само в свою минуту; приём, которому не выпало случая, заменяет собака', E.auto.join() === 'slip,true' && E.fallback === 'dog', E.auto.join() + ' | ' + E.fallback);
  // голова
  ck('голова: пропустил, и голова кипит (0.8 и выше), кипит и после расстановки', H.fire[0] === true && H.fire[1] >= 0.8 && H.fire[2] === 1 && /ДОЛГИЙ ВЫДОХ/.test(H.fire[3]) && H.still.join() === 'play,true,true', H.fire.join() + ' | ' + H.still.join());
  ck('голова: обычный выдох (секунда) её не тушит; отпустил палец: счёт долгого выдоха с нуля', H.short[0] === true && H.short[1] === true && H.short[2] >= 0.8 && H.reset === 0, H.short.join());
  ck('голова: держишь палец 2 секунды: потушил', H.almost === true && H.calm[0] === false && H.calm[1] <= 0.2 && H.calm[2] === 1 && H.calm[3] === 'ГОЛОВА ОСТЫЛА', H.almost + ' | ' + H.calm.join());
  ck('голова: дёрганый палец не тушит; тушить можно и в паузе после гола', H.shaky === true && H.inPause.join() === 'true,false', H.shaky + ' | ' + H.inPause.join());
  ck('голова кипит: пасы улетают в сторону, броски кривые', H.passErr[1] > H.passErr[0] + 0.2 && H.spread[0] > H.spread[1] * 8, 'ошибка паса ' + H.passErr.join(' и ') + ' рад, разброс ' + H.spread.join(' и '));
  ck('берег подкалывает («мазила!»); ложная подсказка приходит, только пока голова кипит, одна за матч', H.jeer[0] >= 1 && H.jeer[1] && H.lie[0] === 1 && H.lie[1] && H.noLie === 0, H.jeer.join() + ' | ' + H.lie.join() + ' | ' + H.noLie);
  // отбор
  ck('тычок клюшкой: тап рядом с соперником с шайбой: шайба твоя', K.ok.join() === 'poke,0,1,1,true', K.ok.join());
  ck('тычок мимо: шайба у соперника, секунду повторить нельзя; далеко от соперника тычка нет', K.miss.join() === 'miss,3,true,' && K.far.join() === 'far,3,0', K.miss.join() + ' | ' + K.far.join());
  ck('тап прямо по сопернику с шайбой: тоже тычок', K.at.join() === 'poke,0', K.at.join());
  ck('круг 4: тычок без случайности: по неприкрытой шайбе выходит всегда, и у своего двора, и у дворников', K.chance[0] === 100 && K.chance[1] === 100, K.chance.join('% и ') + '%');
  // пауза
  ck('пауза: матч целиком уходит в сохранение и возвращается тем же (счёт, фонарь, ступень, режим, партнёры, голова, очки, места, план событий)', Sv.same.every(Boolean) && Sv.size < 20000 && (Sv.ph[0] === 'play' ? Sv.ph[1] === 'ready' : Sv.ph[1] === Sv.ph[0]) && Sv.ph[2], Sv.same.join() + ', ' + Sv.size + ' знаков');
  ck('пауза: возвращённый матч доигрывается до конца; битое сохранение не принимается', Sv.done[0] === 'done' && Sv.done[1] && Sv.done[2] && Sv.bad.every(Boolean), Sv.done.join() + ' | ' + Sv.bad.join());

  // 3. живая песочница
  const fits = async (pg, n) => { const r = await pg.evaluate(() => { const d = document.documentElement, v = document.querySelector('.r3'), f = v && v.querySelector('.r3-foot'), b = f ? f.getBoundingClientRect() : null; return [d.scrollWidth <= innerWidth, !b || b.bottom <= innerHeight + 0.5, innerWidth, d.scrollWidth]; }); ck(n + ': страница не шире экрана, кнопки внизу видны', r[0] && r[1], r.join()); };
  const backOk = async (pg, n) => { const r = await pg.evaluate(() => { const a = document.getElementById('back'), s = getComputedStyle(a), b = a.getBoundingClientRect(); return [s.position, s.right, s.top, a.getAttribute('href'), a.textContent, Math.round(innerWidth - b.right), Math.round(b.top), s.display !== 'none' && b.width > 30]; }); ck(n + ': кнопка «← ДВОР» справа сверху (fixed, right 8, top 8) ведёт на dvor.html', r.join() === 'fixed,8px,8px,dvor.html,← ДВОР,8,8,true', r.join()); };
  const st = pg => pg.evaluate(() => { const q = window.__run && window.__run.state(); return q ? { ph: q.ph, sc: q.sc, own: q.puck.own, ctl: q.ctl, mode: q.mode, x: Math.round(q.s[q.ctl].x), y: Math.round(q.s[q.ctl].y), breath: +q.breath.toFixed(2), full: q.wasFull, shots: q.st.shots, passes: q.st.passes, level: q.level, tier: q.tier, PR: !!q.PR, T: q.T, left: q.left, pair: q.pair.join(), wx: q.wx } : null; });
  const rinkOk = async (pg, n) => { const r = await pg.evaluate(() => { const cv = document.querySelector('.r3 canvas').getBoundingClientRect(), e = document.querySelector('.r3-exit').getBoundingClientRect(), a = document.getElementById('back').getBoundingClientRect(), k = cv.width / 320;
      const hud = { l: cv.left, r: cv.left + 248 * k, t: cv.top, b: cv.top + 36 * k }, hit = !(a.left >= hud.r || a.right <= hud.l || a.top >= hud.b || a.bottom <= hud.t);
      return [cv.top >= 0 && cv.left >= 0 && cv.right <= innerWidth + 0.5 && cv.bottom <= e.top + 0.5, e.bottom <= innerHeight + 0.5, Math.abs(cv.width / cv.height - 320 / 500) < 0.01, !hit, Math.round(cv.width), Math.round(cv.height)]; });
    ck(n + ': каток целиком на экране, кнопка «пауза» под ним, кнопка «двор» не закрывает табло', r[0] && r[1] && r[2] && r[3], r.join()); };
  const endMatch = async (pg, win) => { await pg.evaluate(w => { const q = window.__run.state(); q.sc = w ? [4, 1] : [1, 4]; q.ph = 'play'; q.dog = null; q.puck.dog = false; q.s.forEach(s => { s.x = 40 + s.i * 7; s.y = 280; s.noPick = 9; }); Object.assign(q.puck, { own: -1, x: 160, y: w ? 130 : 430, vx: 0, vy: w ? -500 : 500, fromY: w ? 200 : 300, who: w ? 0 : 3, by: w ? 0 : 1, shot: true, pass: -1 }); }, win); await pg.waitForFunction(() => window.__run.view() === 'end', null, { timeout: 15000 }); await pg.waitForTimeout(150); };
  /* круг 3: фигурки теперь двигаются (присед на шаге до 2 точек), поэтому у жилета дворника берутся точки в двух строках, а не в одной.
     различимость на экране: каток рисуется тем же кодом на чистом холсте (без спрайта героя, чтобы холст читался), и у каждого игрока берётся точка шапки (у дворников жилета) и диска под ногами.
     Шапка должна быть ровно цвета команды, диск ближе к цвету своей команды, чем к чужой */
  const seen = (pg) => pg.evaluate(() => { const R = window.__r3na3, q = window.__run.state(), cv = document.createElement('canvas'); cv.width = 640; cv.height = 1000; const V = { tr: t => t, back: R.back(), light: R.light(), hero: null, heroUp: null, PL: null, lefty: false };
    const keep = { bub: q.bub, msg: q.msg, parts: q.parts, shake: q.shake, flash: q.flash }; q.bub = []; q.msg = null; q.parts = []; q.shake = 0; q.flash = 0; R.paint(q, cv, V); Object.assign(q, keep);
    const x = cv.getContext('2d'), px = (lx, ly) => { const d = x.getImageData(Math.round(lx * 2), Math.round(ly * 2), 1, 1).data; return [d[0], d[1], d[2]]; }, rgb = c => [1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16)), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const near = (c, pts) => Math.min(...pts.map(a => dist(px(a[0], a[1]), c))), me = rgb(R.colors.me[0]), riv = rgb(q.tier === 'jan' ? R.colors.jan[0] : R.colors.riv[0]);
    return q.s.map(s => { const mine = s.t === 0, own = mine ? me : riv, oth = mine ? riv : me, sx = Math.round(s.x), sy = Math.round(s.y), ring = [[sx - 11, sy], [sx + 11, sy], [sx, sy + 4.5], [sx - 8, sy + 3], [sx + 8, sy + 3]]; let hat = null;
      if (!s.hero) { const L = s.look, sc = L.tall ? 1.45 : 1.3, big = L.big ? 1 : 0, sm = L.small ? 1 : 0, legs = 5 + big - sm * 2, coatH = 12 + big * 2 - sm * 2, hh = 9 + big - sm, coatTop = -4 - legs - coatH, headTop = coatTop - hh + 1; hat = L.vest ? near(own, [[s.x + 2.5 * sc, s.y + (coatTop + 7) * sc], [s.x - 3 * sc, s.y + (coatTop + 7) * sc], [s.x + 2.5 * sc, s.y + (coatTop + 9) * sc], [s.x - 3 * sc, s.y + (coatTop + 9) * sc]]) : near(own, [[s.x - 3 * sc, s.y + (headTop - 2) * sc], [s.x, s.y + (headTop - 1) * sc], [s.x + 2 * sc, s.y + (headTop - 2) * sc], [s.x, s.y + (headTop - 3) * sc]]); }
      return { i: s.i, t: s.t, hero: s.hero, hat: hat == null ? -1 : Math.round(hat), disc: [Math.round(near(own, ring)), Math.round(near(oth, ring))] }; }); });
  // кольцо под ногами может закрыть стоящий впереди игрок: допускается одно закрытое из шести
  const seenOk = (r) => r.every(e => e.hero || e.hat <= 12) && r.filter(e => e.disc[0] <= 40 && e.disc[0] < e.disc[1] - 60).length >= 5;

  ck('подпись «песочница» на странице', (await p.innerText('#t-tag')).includes('ПЕСОЧНИЦА') && /песочница/.test(await p.title()), await p.innerText('#t-tag'));
  await backOk(p, 'меню 390x844');
  // переключатель режимов в песочнице
  ck('режим по умолчанию А; переключатель режимов есть в песочнице', await p.evaluate(() => document.getElementById('mode').getAttribute('data-mode') === 'A' && window.__sandbox.S.r3.mode === 'A' && /УПРАВЛЕНИЕ А/.test(document.getElementById('mode').textContent)), await p.innerText('#mode'));
  await shot(p, '3na3-0-menu');
  await p.click('#mode'); ck('переключатель: режим Б', await p.evaluate(() => document.getElementById('mode').getAttribute('data-mode') === 'B' && /Б/.test(document.getElementById('mode').textContent)), await p.innerText('#mode'));
  await load(p); ck('выбор режима запомнен в localStorage: после перезагрузки снова Б', await p.evaluate(() => document.getElementById('mode').getAttribute('data-mode') === 'B' && JSON.parse(localStorage.getItem('ce-3na3-sandbox')).r3.mode === 'B'), await p.innerText('#mode'));
  await p.click('#mode'); await load(p); ck('и обратно: после перезагрузки А', await p.evaluate(() => document.getElementById('mode').getAttribute('data-mode') === 'A'), '');
  ck('герой: спрайты художника загружены как есть (40x84)', await p.evaluate(() => ['hero', 'heroup'].every(i => { const e = document.getElementById(i); return e.complete && e.naturalWidth === 40 && e.naturalHeight === 84; })));
  await p.click('#go'); await p.waitForTimeout(250);
  ck('первый заход: экран перед матчем с правилами двора', await p.evaluate(() => window.__run.view() === 'pre' && !!document.querySelector('[data-r3-rules]') && document.querySelectorAll('[data-r3-rules] li').length === 7 && document.querySelector('.r3-riv.on').textContent.includes('СВОЙ ДВОР')));
  // выбор партнёров
  ck('перед матчем: пять ребят на выбор, двое выбраны (Штанга и Валенок), у каждого характер одной строкой', await p.evaluate(() => { const k = [...document.querySelectorAll('.r3-kid')]; return k.length === 5 && k.filter(e => e.classList.contains('on')).map(e => e.getAttribute('data-r3-kid')).join() === 'sht,val' && k.every(e => e.querySelector('b').textContent.length > 2 && e.querySelector('span').textContent.length > 10 && e.querySelector('canvas')); }), '');
  await fits(p, 'перед матчем 390x844'); await shot(p, '3na3-1-pered-matchem');
  await p.click('[data-r3-kid=push]'); await p.waitForTimeout(80); await p.click('[data-r3-kid=yula]'); await p.waitForTimeout(80);
  ck('тап по двум другим: в тройке Пушка и Юла, выбор сохранён', await p.evaluate(() => [...document.querySelectorAll('.r3-kid.on')].map(e => e.getAttribute('data-r3-kid')).join() === 'push,yula' && JSON.parse(localStorage.getItem('ce-3na3-sandbox')).r3.pair.join() === 'push,yula'), '');
  await p.evaluate(() => document.querySelector('.r3-body').scrollTo(0, 560)); await p.waitForTimeout(80); await shot(p, '3na3-2-vybor-i-rezhim');
  ck('перед матчем: переключатель управления А и Б, выбран А', await p.evaluate(() => document.querySelector('[data-r3=modeA]').classList.contains('on') && !document.querySelector('[data-r3=modeB]').classList.contains('on') && document.querySelector('[data-r3-how]').getAttribute('data-r3-how') === 'A'), '');
  await p.click('[data-r3=modeB]'); await p.waitForTimeout(80); ck('перед матчем: тап по Б: режим Б, подсказка «как играть» про героя', await p.evaluate(() => document.querySelector('[data-r3=modeB]').classList.contains('on') && window.__sandbox.S.r3.mode === 'B' && document.querySelector('[data-r3-how]').getAttribute('data-r3-how') === 'B'), '');
  await p.click('[data-r3=modeA]'); await p.waitForTimeout(80);
  await p.evaluate(() => document.querySelector('.r3-body').scrollTo(0, 9999)); await p.waitForTimeout(80); await shot(p, '3na3-3-pravila');
  await p.click('[data-r3=go]'); await p.waitForTimeout(1700);
  let s0 = await st(p); ck('матч начался: режим А, свой двор, шайба у героя, с тобой Пушка и Юла, против трое остальных', s0 && s0.ph === 'play' && s0.own === 0 && s0.tier === 'own' && s0.level === 0 && s0.mode === 'A' && s0.pair === 'push,yula' && await p.evaluate(() => window.__run.state().s.slice(3).map(s => s.id).sort().join() === 'rik,sht,val'), JSON.stringify(s0));
  await rinkOk(p, 'каток 390x844'); await backOk(p, 'каток 390x844'); await shot(p, '3na3-4-katok-nachalo');
  let sn = await seen(p); ck('различимость на экране, свой двор: у своих жёлтые шапки, у соперников красные, диски под ногами цвета команды', seenOk(sn), JSON.stringify(sn.map(e => [e.i, e.hat, e.disc.join('<')])));
  // пальцы: левый ведёт, правый держит выдох и бросает
  const box = await (await p.$('.r3 canvas')).boundingBox(); const cdp = await c.newCDPSession(p); const pt = (x, y, id) => ({ x: box.x + box.width * x, y: box.y + box.height * y, id });
  await p.evaluate(() => { const q = window.__run.state(); q.plan = []; q.s.forEach(s => { if (s.t === 1) { s.x = 30; s.y = 120; } }); q.s[0].prot = 5; });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt(0.25, 0.8, 1)] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [pt(0.25, 0.7, 1)] }); await p.waitForTimeout(500);
  let s1 = await st(p); ck('левый палец вверх: герой едет к чужим воротам', s1.y < s0.y - 60, s0.y + ' -> ' + s1.y);
  await p.evaluate(() => { const q = window.__run.state(); q.s.forEach(s => { if (s.t === 1) { s.x = 30; s.y = 440; s.stun = 3; } }); q.s[0].prot = 5; });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [pt(0.25, 0.79, 1)] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt(0.25, 0.79, 1), pt(0.75, 0.8, 2)] }); await p.waitForTimeout(450); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [pt(0.25, 0.79, 1), pt(0.79, 0.8, 2)] }); await p.waitForTimeout(250);
  await shot(p, '3na3-5-vydoh-i-pricel'); await p.waitForTimeout(600);
  let s2 = await st(p); ck('два пальца сразу: левый держит героя, правый держит выдох до полного', s2.PR && s2.full && s2.own === 0, JSON.stringify(s2));
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(300);
  let s3 = await st(p); ck('отпустил правый палец: бросок', s3.shots === 1 && !s3.PR, JSON.stringify(s3)); await p.waitForTimeout(1200);
  // живые жесты: быстрый тап (пас, дальше ведёшь принявшего), мазок вбок (стенка)
  const freeze = () => p.evaluate(() => { const q = window.__run.state(); q.ph = 'play'; q.msg = null; q.plan = []; q.dog = null; q.puck.dog = false; q.s.forEach(s => { s.stun = 0; s.vx = s.vy = 0; if (s.t === 1) { s.x = 30 + s.i * 3; s.y = 120; s.stun = 9; } }); q.s[0].x = 160; q.s[0].y = 360; q.s[1].x = 240; q.s[1].y = 230; q.s[2].x = 70; q.s[2].y = 300; q.s.forEach(s => { s.vx = s.vy = s.tvx = s.tvy = 0; }); Object.assign(q.puck, { own: 0, shot: false, pass: -1, by: 0 }); q.s.forEach(s => { s.man = s.i === 0; }); q.ctl = 0; q.st.passes = 0; q.st.wall = 0; q.st.dash = 0; q.noTrick = 0; q.s[0].dashCd = 0; q.s[0].dash = 0; q.s[0].spinT = 0; });
  await freeze(); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt(0.8, 0.95, 5)] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(60);
  let s4 = await st(p); ck('живой быстрый тап правым пальцем: пас открытому партнёру, управление остаётся на пасующем (круг 4)', s4.passes === 1 && s4.ctl === 0, JSON.stringify(s4)); await p.waitForTimeout(700); ck('живой пас открытому: партнёр ударил с лёта сам', await p.evaluate(() => window.__run.state().st.mateOne === 1), '');
  await freeze(); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt(0.7, 0.95, 6)] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [pt(0.82, 0.95, 6)] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(40);
  ck('живой быстрый мазок пальцем вправо с шайбой: это рывок-вертушка, паса нет (круг 5)', await p.evaluate(() => { const q = window.__run.state(); return q.st.passes === 0 && q.st.dash === 1 && q.puck.own === 0; }), ''); await p.waitForTimeout(500);
  await freeze(); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt(0.8, 0.95, 7)] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(250); await shot(p, '3na3-6-pas-otkrytomu'); await p.waitForTimeout(900);
  // тап левым пальцем прямо по партнёру: пас ему
  await freeze(); await p.evaluate(() => { const q = window.__run.state(); q.s[2].x = 70; q.s[2].y = 300; }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt(70 / 320, 284 / 500, 7)] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(60);
  ck('живой тап прямо по партнёру (левая половина льда): пас именно ему', await p.evaluate(() => { const q = window.__run.state(); return q.puck.pass === 2 || q.puck.own === 2; }), '');
  // пауза: матч стоит, выйти можно, матч сохраняется
  await p.evaluate(() => { const q = window.__run.state(); q.sc = [2, 1]; q.ph = 'play'; q.left = 77; }); await p.click('.r3-exit'); await p.waitForTimeout(150);
  ck('«пауза» посреди игры: окно паузы, про поражение ни слова', await p.evaluate(() => { const a = document.querySelector('[data-r3-ask]'); return !!a && /сохранится/.test(a.textContent) && !/проигран|оборвётся/.test(a.textContent); }), ''); await shot(p, '3na3-7-pauza');
  const tA = (await st(p)).T; await p.waitForTimeout(300); const tB = (await st(p)).T; ck('пока пауза на экране, матч стоит', tA === tB, tA + ' / ' + tB);
  await p.click('[data-r3=stay]'); await p.waitForTimeout(200); ck('«играть дальше»: матч продолжается', await p.evaluate(() => !document.querySelector('[data-r3-ask]') && window.__run.view() === 'rink') && (await st(p)).T > tB);
  await p.evaluate(() => { const q = window.__run.state(); q.sc = [2, 1]; q.left = 77; q.heat = 0.4; }); await p.click('.r3-exit'); await p.waitForTimeout(120); await p.click('[data-r3=leave]'); await p.waitForTimeout(200);
  let S = await p.evaluate(() => window.__sandbox.S.r3);
  ck('«выйти» с паузы: вернулись в песочницу, матч сохранён, серия цела, поражения нет', !(await p.evaluate(() => document.body.classList.contains('play'))) && S.saved && S.saved.sc.join(':') === '2:1' && S.n === 0 && S.streak === 0 && /2:1/.test(await p.innerText('#last')), await p.innerText('#last'));
  await load(p); await p.click('#go'); await p.waitForTimeout(250);
  ck('после перезагрузки страницы: матч на паузе на месте, кнопка «доиграть матч»', await p.evaluate(() => !!document.querySelector('[data-r3-saved]') && /2:1/.test(document.querySelector('[data-r3-saved]').textContent) && !!document.querySelector('[data-r3=resume]') && !document.querySelector('[data-r3=go]')), ''); await fits(p, 'матч на паузе 390x844'); await shot(p, '3na3-8-match-na-pauze');
  await p.click('[data-r3=resume]'); await p.waitForTimeout(400); let s5 = await st(p);
  ck('«доиграть матч»: тот же счёт, тот же фонарь, те же партнёры и режим, голова та же', s5 && s5.sc.join(':') === '2:1' && s5.left <= 77 && s5.left > 74 && s5.pair === 'push,yula' && s5.mode === 'A' && s5.level === 0 && await p.evaluate(() => Math.abs(window.__run.state().heat - 0.4) < 0.05), JSON.stringify(s5));
  // уход по кнопке «← ДВОР» посреди матча тоже сохраняет матч
  await p.waitForTimeout(1800); await p.evaluate(() => { const q = window.__run.state(); q.sc = [3, 1]; }); await p.click('#back'); await p.waitForTimeout(700);
  ck('кнопка «← ДВОР» работает и с катка: открылся живой двор', /dvor\.html$/.test(p.url()) && await p.evaluate(() => !!window.__dvor), p.url());
  ck('во дворе место «3 на 3» ведёт сюда', await p.evaluate(() => window.__dvor.places.some(q => q.id === 'r3' && q.href === '3na3.html')), '');
  await load(p); S = await p.evaluate(() => window.__sandbox.S.r3); ck('ушёл во двор посреди матча: матч сохранён и ждёт', S.saved && S.saved.sc.join(':') === '3:1' && S.n === 0, S.saved ? S.saved.sc.join(':') : 'нет');
  // доиграть и победить: серия растёт, наклейка за новую ступень
  await p.evaluate(() => { localStorage.setItem('ce_stickers', JSON.stringify(['valenok', 'dog'])); });
  await p.click('#go'); await p.waitForTimeout(200); await p.click('[data-r3=resume]'); await p.waitForTimeout(1900);
  await endMatch(p, true); S = await p.evaluate(() => window.__sandbox.S.r3); let last = await p.evaluate(() => window.__last);
  ck('победа: серия 1, рекорд 1, сохранения больше нет, результат отдан наружу', S.streak === 1 && S.best === 1 && S.n === 1 && !S.saved && last.win === true && last.sc.join(':') === '5:1' && last.how === 'five' && last.rival === 'own' && last.isRec === true && last.mode === 'A' && last.pts >= 200, JSON.stringify(last));
  ck('наклейка за новую ступень: в ce_stickers дописан r3_own, чужие наклейки целы', (await p.evaluate(() => localStorage.getItem('ce_stickers'))) === '["valenok","dog","r3_own"]' && last.sticker === 'r3_own', await p.evaluate(() => localStorage.getItem('ce_stickers')));
  ck('на экране итога: победа, наклейка, очки двора и следующий соперник', await p.evaluate(() => document.querySelector('[data-r3-win]').getAttribute('data-r3-win') === '1' && !!document.querySelector('[data-r3-sticker=r3_own] canvas') && +document.querySelector('[data-r3-pts]').textContent >= 200 && document.querySelector('[data-r3=next]').textContent.includes('СОСЕДНИЙ ДВОР')), await p.innerText('[data-r3=next]'));
  await fits(p, 'итог, победа 390x844'); await shot(p, '3na3-9-itog-pobeda-naklejka');
  const tiers = ['next', 'big', 'jan', 'jan'], tn = ['sosedi', 'starshie', 'dvorniki', 'dvorniki-smena-2'];
  for (let i = 0; i < 4; i++) {
    await p.click('[data-r3=next]'); await p.waitForTimeout(200);
    if (i === 0) ck('между матчами снова экран выбора: партнёры те же, трое остальных теперь болеют на сугробе', await p.evaluate(() => window.__run.view() === 'pre' && [...document.querySelectorAll('.r3-kid.on')].map(e => e.getAttribute('data-r3-kid')).join() === 'push,yula' && /болеют/.test(document.querySelector('[data-r3-restnote]').textContent)), '');
    await p.click('[data-r3=go]'); await p.waitForTimeout(1700); const s = await st(p); ck('ступень ' + (i + 2) + ': на льду ' + ['соседний двор', 'старшие ребята', 'дворники с мётлами', 'дворники, смена 2'][i], s && s.tier === tiers[i] && s.level === i + 1, JSON.stringify(s));
    sn = await seen(p); ck('различимость на экране, ' + ['соседи', 'старшие', 'дворники', 'дворники, смена 2'][i] + ': ' + (i < 2 ? 'жёлтые шапки против красных' : 'жёлтые шапки против оранжевых жилетов'), seenOk(sn), JSON.stringify(sn.map(e => [e.i, e.hat, e.disc.join('<')])));
    await p.waitForTimeout(500); await shot(p, '3na3-10-' + (i + 2) + '-' + tn[i]);
    if (i < 3) { await endMatch(p, true); if (i === 0) ck('вторая наклейка за вторую ступень', (await p.evaluate(() => localStorage.getItem('ce_stickers'))) === '["valenok","dog","r3_own","r3_next"]', await p.evaluate(() => localStorage.getItem('ce_stickers'))); }
  }
  S = await p.evaluate(() => window.__sandbox.S.r3); ck('четыре победы подряд: серия 4, рекорд 4, четыре наклейки', S.streak === 4 && S.best === 4 && (await p.evaluate(() => localStorage.getItem('ce_stickers'))) === '["valenok","dog","r3_own","r3_next","r3_big","r3_jan"]', await p.evaluate(() => localStorage.getItem('ce_stickers')));
  // события на живом катке: по одному, со снимком
  const live = async (k, ms, name, setup) => { await p.evaluate(a => { const q = window.__run.state(), R = window.__r3na3; q.ph = 'play'; q.msg = null; q.dog = null; q.puck.dog = false; q.drift = null; q.slip = 0; q.plan = []; if (a[1]) (new Function('q', a[1]))(q); window.__evr = a[0] ? R.doEv(q, { k: a[0] }) : true; }, [k, setup || '']); await p.waitForTimeout(ms); await shot(p, name); return p.evaluate(() => window.__evr); };
  ck('живой каток: дворник метёт шайбу метлой', await live('sweep', 350, '3na3-11-metla', "q.s.forEach(function(s){s.stun=0;});q.s[0].x=160;q.s[0].y=260;q.s[0].prot=0;q.s[3].x=174;q.s[3].y=252;Object.assign(q.puck,{x:160,y:260,own:0,shot:false,pass:-1,by:0});q.ctl=0;q.s.forEach(function(s){s.man=s.i===0;});"), '');
  ck('живой каток: собака выбежала за шайбой', await live('dog', 1500, '3na3-12-sobaka'), '');
  ck('живой каток: сугроб на льду', await live('drift', 500, '3na3-13-sugrob'), '');
  ck('живой каток: скользко', await live('slip', 500, '3na3-14-skolzko'), '');
  ck('живой каток: мама зовёт домой, финал', await live('mom', 700, '3na3-15-mama-i-final', 'q.sc=[2,1];q.left=29;q.final=true;q.fire=false;q.heat=0.2;q.s.forEach(function(s){s.stun=0;s.man=s.i===0;if(s.t===1){s.x=120+s.i*20;s.y=170;}});q.ctl=0;q.s[0].x=160;q.s[0].y=330;q.s[0].prot=5;Object.assign(q.puck,{x:160,y:330,own:0,shot:false,pass:-1,by:0});'), '');
  // голова кипит: снимок, потом долгий выдох живым пальцем
  await p.evaluate(() => { const q = window.__run.state(); q.ph = 'play'; q.msg = null; q.dog = null; q.puck.dog = false; q.left = 80; q.final = false; q.fire = true; q.heat = 0.85; q.hint = { x: 'Не дыши, бей сразу!', t: 9, who: 1 }; q.bub = [{ who: 'fan0', x: 'Мазила!', t: 9 }]; q.s.forEach(s => { if (s.t === 1) { s.x = 285; s.y = 120 + s.i * 12; s.stun = 9; } }); Object.assign(q.puck, { own: 0, shot: false, pass: -1, by: 0 }); q.ctl = 0; q.s.forEach(s => { s.man = s.i === 0; }); });
  await p.waitForTimeout(300); await shot(p, '3na3-16-golova-gorit');
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt(0.8, 0.95, 8)] }); await p.waitForTimeout(1000); const f1 = await p.evaluate(() => window.__run.state().fire); await shot(p, '3na3-17-dolgij-vydoh'); await p.waitForTimeout(1400); const f2 = await p.evaluate(() => window.__run.state().fire);
  await p.evaluate(() => { const q = window.__run.state(); if (q.PR) window.__r3na3.up(q, true); }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  ck('живой долгий выдох: секунду держишь: ещё кипит, две с лишним: потушил', f1 === true && f2 === false, f1 + ' -> ' + f2);
  // праздник гола и «гол решает»
  await p.evaluate(() => { const q = window.__run.state(); q.ph = 'play'; q.sc = [3, 4]; q.left = 60; q.fire = false; q.heat = 0; q.hint = null; q.s.forEach(s => { s.stun = s.t ? 2 : 0; if (s.t) { s.x = 285; s.y = 300 + s.i * 12; } }); q.boots = null; q.pile = null; q.pileCd = 99; q.noTrick = 0; Object.assign(q.puck, { own: -1, x: 150, y: 150, vx: 60, vy: -520, fromY: 200, who: 0, by: 0, shot: true, pass: -1, one: true, lump: 0 }); q.pend = { one: true, wall: false, top: false, breath: true }; window.__dbg0 = JSON.stringify([q.s.map(s => [Math.round(s.x), Math.round(s.y)]), q.T]); });
  await p.waitForTimeout(260); await shot(p, '3na3-18-prazdnik-gola'); ck('живой праздник гола: идёт замедление, счёт 4:4', await p.evaluate(() => { const q = window.__run.state(); return q.ph === 'goal' && q.sc.join(':') === '4:4' && q.decider === true; }), await p.evaluate(() => { const q = window.__run.state(); return window.__dbg0 + ' ' + JSON.stringify([q.ph, q.sc, Math.round(q.puck.x), Math.round(q.puck.y), q.puck.own, q.puck.shot, q.T]); }));
  await p.waitForFunction(() => window.__run.state() && window.__run.state().ph === 'ready', null, { timeout: 8000 }).catch(() => ck('живой праздник гола: после праздника команды встают на вбрасывание', false, 'не дождались')); await p.waitForTimeout(500); await shot(p, '3na3-19-gol-reshaet');
  ck('живой «гол решает» на табло и на льду', await p.evaluate(() => { const q = window.__run.state(); return q.decider && q.msg && q.msg.a === 'ГОЛ РЕШАЕТ'; }), '');
  // ничья по фонарю: валенки шире
  await p.evaluate(() => { const q = window.__run.state(); q.ph = 'play'; q.sc = [2, 2]; q.decider = false; q.left = 0.05; }); await p.waitForTimeout(500); ck('фонарь при ничьей в живой игре: игра до гола', await p.evaluate(() => window.__run.state().gold === true), ''); await shot(p, '3na3-20-do-gola');
  // поражение: серия обнуляется, рекорд остаётся
  await endMatch(p, false); S = await p.evaluate(() => window.__sandbox.S.r3); last = await p.evaluate(() => window.__last);
  ck('поражение: серия 0, рекорд остался 4, наклейки не дублируются', S.streak === 0 && S.best === 4 && last.win === false && last.streak === 0 && last.best === 4 && last.isRec === false && last.sticker === '', JSON.stringify(S.won));
  ck('на экране итога «серия оборвалась» и кнопка «ещё раз»', (await p.innerText('.r3')).includes('СЕРИЯ ОБОРВАЛАСЬ') && (await p.innerText('[data-r3=next]')).includes('ЕЩЁ РАЗ'), ''); await fits(p, 'итог, поражение 390x844'); await shot(p, '3na3-21-itog-porazhenie');
  await p.click('[data-r3=next]'); await p.waitForTimeout(200); await p.click('[data-r3=go]'); await p.waitForTimeout(1700); s0 = await st(p); ck('после поражения снова свой двор', s0.tier === 'own' && s0.level === 0, JSON.stringify(s0));
  await endMatch(p, true); ck('свой двор пройден второй раз: наклейка не выдаётся повторно', (await p.evaluate(() => window.__last.sticker)) === '' && (await p.evaluate(() => JSON.parse(localStorage.getItem('ce_stickers')).filter(x => x === 'r3_own').length)) === 1 && !(await p.$('[data-r3-sticker]')), '');
  // сдаться в сохранённом матче: это поражение
  await p.click('[data-r3=next]'); await p.waitForTimeout(200); await p.click('[data-r3=go]'); await p.waitForTimeout(1700); await p.click('.r3-exit'); await p.waitForTimeout(100); await p.click('[data-r3=leave]'); await p.waitForTimeout(150); await p.click('#go'); await p.waitForTimeout(200); await p.click('[data-r3=giveup]'); await p.waitForTimeout(200);
  last = await p.evaluate(() => window.__last); S = await p.evaluate(() => window.__sandbox.S.r3); ck('«сдаться» в матче на паузе: это поражение, серия оборвалась, сохранения нет', last.how === 'quit' && last.win === false && S.streak === 0 && !S.saved && (await p.evaluate(() => window.__run.view())) === 'end', JSON.stringify(last));
  await p.click('[data-r3=exit]'); await p.waitForTimeout(200); ck('«выйти» возвращает в песочницу', !(await p.evaluate(() => document.body.classList.contains('play'))), '');
  await load(p); ck('после перезагрузки рекорд серии на месте', (await p.innerText('#rec')).trim() === '4' && (await p.innerText('#str')).trim() === '0', await p.innerText('#rec'));
  await p.click('#go'); await p.waitForTimeout(200); ck('второй заход: правила свёрнуты, есть кнопка «правила двора»', await p.evaluate(() => !document.querySelector('[data-r3-rules]') && !!document.querySelector('[data-r3=rules]')), ''); await fits(p, 'перед матчем коротко 390x844'); await shot(p, '3na3-22-pered-matchem-korotko');
  await p.click('[data-r3=rules]'); await p.waitForTimeout(150); ck('кнопка «правила двора» показывает правила и комбинации', await p.evaluate(() => !!document.querySelector('[data-r3-rules]') && /С лёта/.test(document.querySelector('.r3-body').textContent) && /Перехват/.test(document.querySelector('.r3-body').textContent)), '');
  await p.click('[data-r3=exit]'); await p.waitForTimeout(150);
  // ce_stickers не массив: модуль его не трогает
  await p.evaluate(() => { localStorage.setItem('ce_stickers', '{"a":1}'); const s = JSON.parse(localStorage.getItem('ce-3na3-sandbox')); s.r3.won = {}; localStorage.setItem('ce-3na3-sandbox', JSON.stringify(s)); }); await load(p, '?go=2&events=0'); await p.waitForTimeout(1500); await endMatch(p, true);
  ck('под ключом ce_stickers лежит не массив: модуль его не затирает, наклейку помнит у себя', (await p.evaluate(() => localStorage.getItem('ce_stickers'))) === '{"a":1}' && (await p.evaluate(() => window.__last.sticker)) === 'r3_own' && (await p.evaluate(() => window.__sandbox.S.r3.won.own)) === 1, await p.evaluate(() => localStorage.getItem('ce_stickers')));
  // погода дня из общего ключа двора
  const today = await p.evaluate(() => { const d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); });
  const wxOf = async (val) => { await p.evaluate(v => { if (v == null) localStorage.removeItem('ce_weather_today'); else localStorage.setItem('ce_weather_today', v); const s = JSON.parse(localStorage.getItem('ce-3na3-sandbox')); delete s.r3.saved; localStorage.setItem('ce-3na3-sandbox', JSON.stringify(s)); }, val); await load(p, '?go=2'); await p.waitForTimeout(300); const r = await p.evaluate(() => { const q = window.__run.state(); return [q.wx, q.plan.map(e => e.k).join()]; }); await p.evaluate(() => window.__sandbox.back()); await p.evaluate(() => { const s = window.__sandbox.S; delete s.r3.saved; window.__sandbox.save(); }); return r; };
  const wxB = await wxOf(JSON.stringify({ date: today, kind: 'blizzard' })); await load(p, '?go=2&plan=drift:0'); await p.waitForTimeout(2600); await shot(p, '3na3-23-metel'); await p.evaluate(() => window.__sandbox.back()); await p.evaluate(() => { delete window.__sandbox.S.r3.saved; window.__sandbox.save(); });
  const wxOld = await wxOf(JSON.stringify({ date: '2020-01-01', kind: 'blizzard' })), wxBad = [await wxOf('мусор'), await wxOf(JSON.stringify({ date: today, kind: 'tornado' })), await wxOf(null)], wxT = await wxOf(JSON.stringify({ date: today, kind: 'thaw' }));
  ck('погода дня из localStorage ce_weather_today: сегодняшняя метель в матче (скользко не бывает), оттепель (сугроба не бывает)', wxB[0] === 'blizzard' && !/slip/.test(wxB[1]) && wxT[0] === 'thaw' && !/drift/.test(wxT[1]), wxB.join(' ') + ' | ' + wxT.join(' '));
  ck('погоды нет, она вчерашняя или ключ битый: матч идёт как без погоды, ошибок нет', wxOld[0] === '' && wxBad.every(r => r[0] === ''), wxOld[0] + '|' + wxBad.map(r => r[0]).join('|'));
  await p.evaluate(() => localStorage.removeItem('ce_weather_today'));
  // режим Б на живом катке
  await load(p, '?go=2&mode=B&events=0'); await p.waitForTimeout(1700);
  ck('режим Б на живом катке: ведёшь героя', await p.evaluate(() => { const q = window.__run.state(); return q.mode === 'B' && q.ctl === 0 && document.querySelector('.r3').getAttribute('data-mode') === 'B'; }), '');
  await p.evaluate(() => { const q = window.__run.state(); q.s.forEach(s => { if (s.t === 1) { s.x = 285; s.y = 120 + s.i * 12; s.stun = 9; } }); q.s[1].x = 110; q.s[1].y = 250; q.s[0].x = 210; q.s[0].y = 215; Object.assign(q.puck, { own: 1, shot: false, pass: -1, by: 0 }); q.s[1].prot = 3; });
  await p.waitForTimeout(120); await shot(p, '3na3-24-rezhim-b-daj-pas'); const box3 = await (await p.$('.r3 canvas')).boundingBox(); const cdp3 = cdp;
  await cdp3.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box3.x + box3.width * 0.8, y: box3.y + box3.height * 0.95, id: 9 }] }); await cdp3.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(40);
  ck('режим Б, живой тап: партнёр сразу отдаёт пас герою', await p.evaluate(() => { const q = window.__run.state(); return q.puck.pass === 0 || q.puck.own === 0; }), '');
  await p.evaluate(() => window.__sandbox.back()); await p.evaluate(() => { delete window.__sandbox.S.r3.saved; window.__sandbox.S.r3.mode = 'A'; window.__sandbox.save(); });
  // английский
  await load(p, '?lang=en'); await p.click('#go'); await p.waitForTimeout(200); await p.click('[data-r3=rules]'); await p.waitForTimeout(150);
  const enTxt = await p.innerText('body'); ck('английский: на странице и в модуле нет русских букв', !/[А-Яа-яЁё]/.test(enTxt), (enTxt.match(/[А-Яа-яЁё][^\n]*/) || [''])[0]); await shot(p, '3na3-25-en-pre');
  await p.click('[data-r3=go]'); await p.waitForTimeout(1900); await shot(p, '3na3-26-en-rink'); await p.click('.r3-exit'); await p.waitForTimeout(150);
  ck('английский: окно паузы без русских букв', !/[А-Яа-яЁё]/.test(await p.innerText('[data-r3-ask]')), ''); await p.click('[data-r3=leave]'); await p.waitForTimeout(150); await p.click('#go'); await p.waitForTimeout(200);
  ck('английский: экран «матч на паузе» без русских букв', !/[А-Яа-яЁё]/.test(await p.innerText('.r3')), ''); await p.click('[data-r3=giveup]'); await p.waitForTimeout(200); ck('английский: итог без русских букв', !/[А-Яа-яЁё]/.test(await p.innerText('.r3')), (await p.innerText('.r3')).match(/[А-Яа-яЁё][^\n]*/));
  // кнопка назад с меню
  await load(p); await p.click('#back'); await p.waitForTimeout(600); ck('кнопка «← ДВОР» работает с меню', /dvor\.html$/.test(p.url()), p.url());


  // ---- круг 3: анимация, стрелка, ручная смена, обучение, отклик ----
  {
    const [c3, p3] = await open(390, 844); await load(p3); await p3.evaluate(() => { localStorage.clear(); }); await load(p3);
    const u = await p3.evaluate(unit3), T = u.T, A = u.A, X = u.X, J = JSON.stringify;
    ck('круг 3, режим А: тап по своему партнёру, пока шайба у соперника: управление переходит на него', J(u.swTap) === J(['swap', 1, true, false, 1, 0, 1]), J(u.swTap));
    ck('круг 3: после ручной смены игра 3 секунды не переключает сама, потом снова может', u.swLock[0] === 1 && u.swLock[1] === 0, J(u.swLock));
    ck('круг 3: без ручной смены автоматика работает, как раньше: в защите ведёшь ближнего к шайбе', u.swAuto[0] === 1 && u.swAuto[1] === 0, J(u.swAuto));
    ck('круг 3: тап по сопернику с шайбой остаётся тычком, даже если партнёр рядом; тап по самому партнёру: смена', (u.swPoke[0] === 'poke' || u.swPoke[0] === 'miss') && u.swPoke[1] === 0 && u.swPoke[2] === 1 && u.swNear[0] === 'swap' && u.swNear[1] === 1, J([u.swPoke, u.swNear]));
    ck('круг 3: с шайбой смены нет: тап по партнёру это пас, а пока пас летит своему, сменить нельзя', J(u.swOwn) === J([false, '', '', 0, 'ПАС', 'pass', false, '', 0, 1]), J(u.swOwn));
    ck('круг 3: кнопка под катком в режиме А: без шайбы «СМЕНА» (берёт ближнего к шайбе), с шайбой «ПАС»', J(u.btnA) === J(['СМЕНА', 'swap', 1, 1, 'ПАС', 'pass', 1]), J(u.btnA));
    ck('круг 3: режим Б не тронут: тап по партнёру управление не забирает, шайба у партнёра: кнопка «ДАЙ ПАС» и он отдаёт, шайба у героя: «ПАС»', J(u.btnB) === J(['', '', '', 0, 'ДАЙ ПАС', 'call', 0, 'ПАС']), J(u.btnB));
    ck('круг 3: жесты не спорят: долгое касание по партнёру не меняет игрока (это выдох), быстрый тап меняет, тап в стороне от всех остаётся тычком, быстрый мазок с шайбой это рывок-вертушка, а не пас (круг 5)', u.gest[0] !== 'swap' && u.gest[1] === 0 && u.gest[2] === 'swap' && u.gest[3] === 1 && u.gest[4] === 'far' && u.gest[5] === 0 && u.gest[6] === 0 && u.gest[7] === 'spin0' && u.gest[8] === 0 && u.gest[9] === 0 && u.gest[10] === 1, J(u.gest));
    ck('обучение: до начала игры подсказок нет, первая «ВЕДИ»; поехал: подсказка ушла и запомнена', T.ready === 0 && T.move === 'show:move' && T.moveK === 'move' && T.moveDone === 'done:' && T.tipsMove === 1, J([T.ready, T.move, T.moveDone]));
    ck('обучение: на чужой половине «БРОСАЙ», после броска ушла', T.shoot === 'show:shoot' && T.shootDone === 'done:', J([T.shoot, T.shootDone]));
    ck('обучение: «ПАСУЙ», после паса ушла', T.pass === 'show:pass' && T.passDone[0] === 'pass' && T.passDone[1] === 'done:', J([T.pass, T.passDone]));
    ck('обучение: соперник с шайбой рядом: «ОТБИРАЙ», после тычка ушла', T.steal === 'show:steal' && T.stealDone === 'done:', J([T.steal, T.stealDone]));
    ck('обучение, режим А: соперник с шайбой далеко, партнёр ближе: «ПЕРЕКЛЮЧАЙСЯ», после смены ушла', T.swap === 'show:swap' && T.swapDone[0] === 'swap' && T.swapDone[1] === 'done:', J([T.swap, T.swapDone]));
    ck('обучение, круг 4: шайба у соперника далеко: «ПЕРЕХВАТ: встань на линию паса», после перехвата ушла', T.cut === 'show:cut' && T.cutDone === 'done:', J([T.cut, T.cutDone]));
    ck('обучение: каждая подсказка показывается один раз: в следующем матче с тем же сохранением их нет', T.all === 'cut,dash,move,pass,shoot,spin,steal,swap' && T.again[0] === 0 && T.again[1] === 0, J([T.all, T.again]));
    ck('обучение, режим Б: вместо «переключайся» идёт «ПРОСИ ПАС»; попросил: ушла', T.modeB[1] && T.modeB[2] && T.call === 'show:call' && T.callDone[0] === 'call' && T.callDone[1] === 'done:' && T.callDone[2] === 1, J([T.modeB, T.call, T.callDone]));
    ck('обучение: игрок ничего не делает: подсказка висит 6 секунд, уходит и больше не приходит', T.timeout[0].indexOf('show:move,seen:') === 0 && T.timeout[1] === 1 && T.timeout[2] === 1, J(T.timeout));
    ck('обучение: минута прошла раньше, чем игрок успел: подсказка прячется незапомненной и возвращается в следующий раз', T.back[0] === 'show:shoot' && T.back[1][1] === '' && T.back[1][2] === undefined && T.back[2] === 'show:shoot', J(T.back));
    ck('обучение: крестик убирает все подсказки сразу и насовсем; без объекта подсказок обучение молчит', T.skip[0] === 'move' && T.skip[1] === '' && T.skip[2] && T.skip[3] === 0 && T.skip[4] === 'skip' && T.skip[5] === '' && T.skip[6] === '' && T.none === '', J([T.skip, T.none]));
    ck('обучение: девять коротких подсказок (веди, бросай, пасуй, отбирай, переключайся, проси пас, перехват, рывок, вертушка), тексты на русском и английском помещаются в рамку', T.keys === 'move,shoot,pass,steal,swap,call,cut,dash,spin' && T.fit, T.keys);
    ck('круг 5, обучение: «РЫВОК» приходит, когда соперник с шайбой рядом, и уходит после мазка; «ВЕРТУШКА» приходит, когда на тебя замахнулись, и уходит после мазка с шайбой', /show:dash/.test(T.dash) && T.dashDone[0] && /done/.test(T.dashDone[1]) && /show:spin/.test(T.spin) && /^spin/.test(T.spinDone[0]) && /done/.test(T.spinDone[1]), J([T.dash, T.dashDone, T.spin, T.spinDone]));
    ck('позы по именам: ' + A.names, A.names === 'stand,skate_a,glide,skate_b,brake,windup,shot,pass,recv,poke,stumble,fall,cheer,sad,shove,spin,belly,sit,tow,bank', A.names);
    ck('анимация: стоит: stand; едет: толчок левой, прокат, толчок правой, корпус наклонён по ходу; резко назад: торможение; встал: снова стойка', A.stand === 'stand' && A.skate.every(Boolean) && A.lean && A.brake && A.stop === 'stand', J([A.stand, A.skate, A.lean, A.brake, A.stop]));
    ck('анимация: держишь палец с шайбой: замах растёт вместе с выдохом; отпустил: бросок; гол: забившие празднуют, пропустившие опустили головы', A.windup[0] === 'windup' && A.windup[1] === 'windup' && A.windup[2] && A.shot === 'shot' && A.cheer[0] === 'goal' && A.cheer[1] === 'cheer' && A.cheer[2] === 'cheer' && A.cheer[3] === 'sad', J([A.windup, A.shot, A.goalShot, A.cheer]));
    ck('анимация: пас и приём, тычок клюшкой и качнувшийся соперник, падение от подножки (и подъём)', A.pass === 'pass' && A.recv[0] === 1 && A.recv[1] === 'recv' && A.poke[0] === 'poke' && A.poke[1] === 'poke' && A.poke[2] === 'stumble' && A.fall[0] === true && A.fall[1] === 'fall' && A.fallEnd, J([A.pass, A.recv, A.poke, A.fall, A.fallEnd]));
    ck('анимация: все 20 поз (14 прежних и 6 дворовых: толчок, вертушка, на пузе, сел, прицеп, в сугробе) рисуются одной функцией у героя (спрайт художника), ребёнка и дворника, и каждая выглядит по-своему', A.draw.every(d => d[0] && d[1] === d[2]), J(A.draw));
    ck('анимация: место под кадры художницы: есть картинка позы, рисуется она вместо кода', A.art === '255,0,255', A.art);
    ck('отклик: след коньков на ходу, снег из-под коньков на торможении, всё тает само', X.trail && X.snow[0] && X.snow[1] && X.fade[0] === 0 && X.fade[1] === 0, J([X.trail, X.snow, X.fade]));
    ck('отклик: валенок: искры и кольцо; гол: тряска не сильнее 3 точек и не дольше полсекунды, остановка кадра до 0,12 с; обычный бросок без остановки, сильный с ней', X.post[0] && X.post[1] === 1 && X.post[2] && X.goal.every(Boolean) && X.strong[0] === '0,0' && X.strong[1] && X.strong[2], J([X.post, X.goal, X.strong]));
    ck('отклик: тряска выключается: с выключенной кадр стоит на месте, с включённой дрожит', X.off === 0 && X.shakeOff[0] && X.shakeOff[1], J([X.off, X.shakeOff]));
    ck('анимация, отклик и обучение игру не меняют: матч бота с ними и без них совпадает шаг в шаг', X.same);
    ck('круг 3: герой по-прежнему только из спрайтов художника: полосы спрайта сдвигаются, перекраски и своего рисунка героя нет', /function r3HeroPic/.test(mod) && !/getImageData|globalCompositeOperation/.test(mod));

    // живая песочница: новый игрок, подсказки ещё не показаны
    const tipsLS = pg => pg.evaluate(() => { const s = JSON.parse(localStorage.getItem('ce-3na3-sandbox') || '{}'); return (s.r3 && s.r3.tips) || {}; });
    const tutK = pg => pg.evaluate(() => { const q = window.__run.state(); return q && q.tut ? q.tut.k : ''; });
    ck('песочница: в настройках есть «ТРЯСКА» и «ПОДСКАЗКИ»', await p3.evaluate(() => /ТРЯСКА: ДА/.test(document.getElementById('shk').textContent) && /ПОДСКАЗКИ/.test(document.getElementById('tips').textContent)), await p3.innerText('#shk'));
    await p3.click('#go'); await p3.waitForTimeout(250); ck('перед матчем, режим А: в «как играть» сказано про смену игрока', await p3.evaluate(() => /СМЕНА/.test(document.querySelector('[data-r3-how]').textContent)), '');
    await p3.click('[data-r3=go]'); await p3.waitForFunction(() => { const q = window.__run.state(); return q && q.tut && q.tut.k === 'move'; }, null, { timeout: 8000 }); await p3.waitForTimeout(300);
    ck('живое обучение: первый матч, первая подсказка «ВЕДИ»', await tutK(p3) === 'move', ''); await shot(p3, '3na3-k3-1-podskazka-vedi');
    const bar = await p3.evaluate(() => { const a = document.querySelector('.r3-act').getBoundingClientRect(), e = document.querySelector('.r3-exit').getBoundingClientRect(), cv = document.querySelector('.r3 canvas').getBoundingClientRect(); return { t: document.querySelector('.r3-act').textContent, aw: a.width, ah: a.height, ok: a.top >= cv.bottom - 0.5 && a.bottom <= innerHeight + 0.5 && a.right <= innerWidth + 0.5 && e.left >= 0 && a.left > e.right, right: a.left > innerWidth / 3 }; });
    ck('кнопка «ПАС / СМЕНА» под катком, рядом с паузой, под правым пальцем, не меньше 44 точек в высоту; с шайбой на ней «ПАС»', bar.t === 'ПАС' && bar.ok && bar.right && bar.ah >= 44 && bar.aw >= 66, J(bar));
    const box3 = await (await p3.$('.r3 canvas')).boundingBox(), cdp3 = await c3.newCDPSession(p3), pt3 = (lx, ly, id) => ({ x: box3.x + box3.width * lx / 320, y: box3.y + box3.height * ly / 500, id });
    const tapXY = async (cdp, pt) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
    await p3.evaluate(() => { const q = window.__run.state(); q.plan = []; q.s.forEach(s => { if (s.t === 1) { s.x = 30; s.y = 120 + s.i * 3; s.stun = 30; } }); });
    await cdp3.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt3(80, 400, 1)] }); await cdp3.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [pt3(80, 360, 1)] }); await p3.waitForTimeout(900); await cdp3.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p3.waitForTimeout(100);
    ck('живое обучение: повёл пальцем: «ВЕДИ» ушла и запомнена в сохранении', (await tipsLS(p3)).move === 1 && await tutK(p3) !== 'move', J(await tipsLS(p3)));
    // защита в режиме А: шайба у соперника, герой далеко. Тап пальцем прямо по партнёру
    const stage = (pg) => pg.evaluate(() => { const q = window.__run.state(), P = [[160, 420], [70, 300], [250, 330], [160, 250], [60, 130], [260, 130]]; q.ph = 'play'; q.msg = null; q.plan = []; q.dog = null; q.puck.dog = false; q.PR = null; q.s.forEach(s => { s.x = P[s.i][0]; s.y = P[s.i][1]; s.vx = s.vy = s.tvx = s.tvy = 0; s.stun = s.t ? 30 : 0; s.fall = 0; s.stm = 0; s.man = s.i === 0; s.prot = 0; }); Object.assign(q.puck, { own: 3, shot: false, pass: -1, by: 1 }); q.s[3].prot = 30; q.ctl = 0; q.ctlT = q.T; q.lock = q.T + 1.2; });
    await stage(p3); await p3.waitForTimeout(120); await shot(p3, '3na3-k3-2-strelka-i-knopka-smena');
    ck('живая защита: на кнопке «СМЕНА», стрелка на герое', await p3.evaluate(() => document.querySelector('.r3-act').textContent === 'СМЕНА' && !document.querySelector('.r3-act').classList.contains('off') && window.__run.state().ctl === 0), await p3.innerText('.r3-act'));
    await stage(p3); await tapXY(cdp3, pt3(250, 314, 3)); await p3.waitForTimeout(70);
    const sw1 = await p3.evaluate(() => { const q = window.__run.state(); return [q.ctl, q.s[2].man, q.st.swaps, q.ctlHand]; }); await shot(p3, '3na3-k3-3-smena-tapom-vspyshka');
    ck('живая смена тапом (режим А): палец по партнёру справа: теперь ведёшь его', sw1[0] === 2 && sw1[1] === true && sw1[2] >= 1 && sw1[3] === 1, J(sw1));
    await stage(p3); await tapXY(cdp3, pt3(70, 284, 4)); await p3.waitForTimeout(70); ck('живая смена тапом левым пальцем по партнёру слева', await p3.evaluate(() => window.__run.state().ctl) === 1, '');
    await stage(p3); const ab = await p3.evaluate(() => { const a = document.querySelector('.r3-act').getBoundingClientRect(); return { x: a.left + a.width / 2, y: a.top + a.height / 2 }; }); await tapXY(cdp3, { x: ab.x, y: ab.y, id: 7 }); await p3.waitForTimeout(70);
    const sw2 = await p3.evaluate(() => { const q = window.__run.state(); return [q.ctl, q.PR === null, q.ctlHand]; }); ck('живая кнопка «СМЕНА»: берёт ближнего к шайбе партнёра и не начинает выдох', sw2[0] === 1 && sw2[1] && sw2[2] === 1, J(sw2));
    await stage(p3); await p3.waitForFunction(() => window.__run.state().ctl !== 0, null, { timeout: 6000 }).catch(() => {}); ck('без ручной смены автоматика переключает сама, и это видно: ведёшь ближнего, вспышка идёт от прежнего игрока', await p3.evaluate(() => { const q = window.__run.state(); return q.ctl !== 0 && q.ctlFrom === 0 && q.ctlHand === 0; }), '');
    // замах, бросок, гол
    await p3.evaluate(() => { const q = window.__run.state(); q.fire = false; q.heat = 0; q.s.forEach(s => { s.vx = s.vy = s.tvx = s.tvy = 0; s.stun = 0; if (s.t === 1) { s.x = 30 + s.i * 3; s.y = 440; s.stun = 30; } }); q.s[0].x = 150; q.s[0].y = 230; q.s[1].x = 80; q.s[1].y = 260; q.s[2].x = 240; q.s[2].y = 250; Object.assign(q.puck, { own: 0, shot: false, pass: -1, by: 0 }); q.s[0].prot = 9; q.ctl = 0; q.s.forEach(s => { s.man = s.i === 0; }); });
    await cdp3.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt3(240, 400, 9)] }); await p3.waitForTimeout(750);
    ck('живой замах: держишь палец с шайбой: поза «замах»', await p3.evaluate(() => { const q = window.__run.state(); return window.__r3na3.pose(q, q.s[0]).n; }) === 'windup', ''); await shot(p3, '3na3-k3-4-zamah');
    await cdp3.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p3.waitForTimeout(60); const shotPose = await p3.evaluate(() => { const q = window.__run.state(); return [window.__r3na3.pose(q, q.s[0]).n, q.st.shots]; }); await shot(p3, '3na3-k3-5-brosok');
    ck('живой бросок: отпустил палец: поза «бросок»', shotPose[0] === 'shot' && shotPose[1] >= 1, J(shotPose));
    await p3.waitForFunction(() => window.__run.state() && window.__run.state().ph === 'goal', null, { timeout: 4000 }).catch(() => {}); await p3.waitForTimeout(1300);
    ck('живой гол: свои празднуют, соперники опустили головы', await p3.evaluate(() => { const q = window.__run.state(), R = window.__r3na3; return q.ph === 'goal' && q.sc[0] === 1 && R.pose(q, q.s[0]).n === 'cheer' && R.pose(q, q.s[1]).n === 'cheer' && R.pose(q, q.s[4]).n === 'sad'; }), ''); await shot(p3, '3na3-k3-6-gol-prazdnik');
    // падение и искры от валенка
    await p3.waitForFunction(() => window.__run.state() && window.__run.state().ph === 'play', null, { timeout: 9000 }); await stage(p3);
    await p3.evaluate(() => { const q = window.__run.state(), R = window.__r3na3; q.s[1].x = 150; q.s[1].y = 300; q.s[1].fall = 0.9; q.s[1].fallD = 0.9; q.s[1].stun = 0.9; q.s[2].stm = 0.6; R.fxEv(window.__run.fx(), q, 'post', { x: 187, y: 104, boot: 1 }); }); await p3.waitForTimeout(260); await shot(p3, '3na3-k3-7-padenie-i-iskry');
    ck('живой отклик: после попадания в валенок летят искры', await p3.evaluate(() => window.__run.fx().parts.length > 0), '');
    // крестик: убрать подсказки
    await p3.evaluate(() => { const q = window.__run.state(); q.s[0].x = 160; q.s[0].y = 282; q.lock = q.T + 9; }); await p3.waitForFunction(() => { const q = window.__run.state(); return q.tut && q.tut.k; }, null, { timeout: 6000 });
    const kx = await tutK(p3); await p3.waitForTimeout(200); await shot(p3, '3na3-k3-8-podskazka-' + (kx === 'steal' ? 'otbiraj' : 'po-shagam')); await tapXY(cdp3, pt3(282, 60, 11)); await p3.waitForTimeout(150);
    const afterX = await tipsLS(p3); ck('живой крестик на подсказке: все подсказки убраны и это сохранено; палец по крестику игрока не ведёт', kx !== '' && ['move', 'shoot', 'pass', 'steal', 'swap', 'call'].every(k => afterX[k] === 1) && await tutK(p3) === '' && await p3.evaluate(() => window.__run.state().PR === null), kx + ' ' + J(afterX));
    await p3.goto('file://' + D + '/3na3.html?go=2&events=0'); await p3.evaluate(() => document.fonts.ready); await p3.waitForTimeout(4200);
    ck('подсказки показываются один раз: после перезагрузки в новом матче их нет', await p3.evaluate(() => { const q = window.__run.state(); return q && q.T > 3 && (!q.tut || q.tut.n === 0); }), '');
    // тряска выключается в настройках песочницы
    const noSave = () => p3.evaluate(() => { delete window.__sandbox.S.r3.saved; window.__sandbox.save(); window.__sandbox.menu(); });
    await load(p3); await noSave(); await p3.click('#shk'); const shk = await p3.evaluate(() => [document.getElementById('shk').textContent, JSON.parse(localStorage.getItem('ce-3na3-sandbox')).shake]); await p3.click('#go'); await p3.waitForTimeout(200); await p3.click('[data-r3=go]'); await p3.waitForTimeout(600);
    ck('песочница: «ТРЯСКА: НЕТ» запоминается и доходит до игры', shk[0] === 'ТРЯСКА: НЕТ' && shk[1] === false && await p3.evaluate(() => window.__run.fx().on === false), J(shk));
    await p3.evaluate(() => window.__sandbox.back()); await noSave(); await p3.click('#shk'); await p3.click('#tips'); ck('песочница: «ПОДСКАЗКИ» показывает обучение заново', J(await tipsLS(p3)) === '{}', J(await tipsLS(p3)));
    // английский и левша
    await p3.goto('file://' + D + '/3na3.html?go=2&events=0&lang=en'); await p3.evaluate(() => document.fonts.ready); await p3.waitForFunction(() => { const q = window.__run.state(); return q && q.tut && q.tut.k === 'move'; }, null, { timeout: 8000 }); await p3.waitForTimeout(250); await shot(p3, '3na3-k3-9-en-podskazka');
    ck('английский: подсказка и кнопка переведены', await p3.evaluate(() => document.querySelector('.r3-act').textContent === 'PASS' && window.__r3na3.en['ВЕДИ'] === 'SKATE'), await p3.innerText('.r3-act'));
    await load(p3); await noSave(); await p3.click('#hand'); await p3.click('#go'); await p3.waitForTimeout(200); await p3.click('[data-r3=go]'); await p3.waitForTimeout(500);
    ck('левша: кнопка «ПАС / СМЕНА» слева, пауза справа', await p3.evaluate(() => { const a = document.querySelector('.r3-act').getBoundingClientRect(), e = document.querySelector('.r3-exit').getBoundingClientRect(); return a.right <= e.left + 0.5; }), ''); await c3.close();
    // 360x640
    const [c4, p4] = await open(360, 640); await load(p4); await p4.evaluate(() => { localStorage.clear(); }); await p4.goto('file://' + D + '/3na3.html?go=2&events=0'); await p4.evaluate(() => document.fonts.ready);
    await p4.waitForFunction(() => { const q = window.__run.state(); return q && q.tut && q.tut.k === 'move'; }, null, { timeout: 8000 }); await p4.waitForTimeout(250); await rinkOk(p4, 'круг 3, каток 360x640 с кнопкой'); await shot(p4, '3na3-k3-10-podskazka-360x640');
    ck('360x640: кнопка «ПАС / СМЕНА» целиком на экране, не меньше 44 точек в высоту', await p4.evaluate(() => { const a = document.querySelector('.r3-act').getBoundingClientRect(); return a.bottom <= innerHeight + 0.5 && a.right <= innerWidth + 0.5 && a.height >= 44 && a.width >= 66; }), '');
    const box4 = await (await p4.$('.r3 canvas')).boundingBox(), cdp4 = await c4.newCDPSession(p4); await p4.evaluate(() => window.__r3na3.tutSkip(window.__run.state(), window.__sandbox.S.r3.tips)); await stage(p4);
    await tapXY(cdp4, { x: box4.x + box4.width * 250 / 320, y: box4.y + box4.height * 314 / 500, id: 2 }); await p4.waitForTimeout(70); ck('360x640: смена тапом по партнёру работает', await p4.evaluate(() => window.__run.state().ctl) === 2, ''); await shot(p4, '3na3-k3-11-smena-360x640');
    await c4.close();
  }
  // маленький экран 360x640
  const [c2, p2] = await open(360, 640); await load(p2); await p2.evaluate(t => { localStorage.clear(); localStorage.setItem('ce-3na3-sandbox', t); }, TIPS0); await load(p2);
  await backOk(p2, 'меню 360x640'); ck('меню 360x640: страница не шире экрана, кнопка «во двор» видна без прокрутки', await p2.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.getElementById('go').getBoundingClientRect().bottom <= innerHeight), ''); await shot(p2, '3na3-30-menu-360x640');
  await p2.click('#go'); await p2.waitForTimeout(250); await fits(p2, 'перед матчем 360x640'); await shot(p2, '3na3-31-pered-matchem-360x640');
  ck('360x640: карточки ребят не шире экрана, текст не вылезает', await p2.evaluate(() => [...document.querySelectorAll('.r3-kid')].every(e => { const b = e.getBoundingClientRect(); return b.right <= innerWidth && e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1; })), '');
  await p2.evaluate(() => document.querySelector('.r3-body').scrollTo(0, 430)); await p2.waitForTimeout(80); await shot(p2, '3na3-32-vybor-360x640');
  await p2.click('[data-r3=go]'); await p2.waitForTimeout(1700); await rinkOk(p2, 'каток 360x640'); await backOk(p2, 'каток 360x640'); await shot(p2, '3na3-33-katok-360x640');
  const box2 = await (await p2.$('.r3 canvas')).boundingBox(); const cdp2 = await c2.newCDPSession(p2); const y0 = (await st(p2)).y;
  await cdp2.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box2.x + box2.width * 0.25, y: box2.y + box2.height * 0.8, id: 1 }] }); await cdp2.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: box2.x + box2.width * 0.25, y: box2.y + box2.height * 0.7, id: 1 }] }); await p2.waitForTimeout(500);
  ck('360x640: пальцы работают', (await st(p2)).y < y0 - 40, ''); await cdp2.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await p2.click('.r3-exit'); await p2.waitForTimeout(150); ck('360x640: окно паузы целиком на экране', await p2.evaluate(() => { const b = document.querySelector('[data-r3-ask]').getBoundingClientRect(); return b.bottom <= innerHeight + 0.5 && b.top >= 0; }), ''); await shot(p2, '3na3-34-pauza-360x640'); await p2.click('[data-r3=stay]'); await p2.waitForTimeout(150);
  await endMatch(p2, true); await fits(p2, 'итог 360x640'); await shot(p2, '3na3-35-itog-360x640');
  await p2.click('#back'); await p2.waitForTimeout(500); ck('360x640: кнопка «← ДВОР» работает', /dvor\.html$/.test(p2.url()), p2.url());
  // ---- круг 5: дворовое хулиганство ----
  {
    const [c5, p5] = await open(390, 844); await load(p5); await p5.evaluate(() => { localStorage.clear(); localStorage.setItem('ce-3na3-sandbox', JSON.stringify({ r3: { streak: 0, best: 0, n: 0, tip: 0, mode: 'A', tips: { move: 1, shoot: 1, pass: 1, steal: 1, swap: 1, call: 1, cut: 1, dash: 1, spin: 1 } } })); }); await load(p5);
    const v = await p5.evaluate(unit5), J = JSON.stringify, K = 'круг 5: ';
    ck(K + 'рывок: быстрый мазок в сторону соперника с шайбой рядом: толчок плечом, шайба выбита, соперник пошатнулся, но на ногах; сразу второй рывок нельзя (3 с на игрока)', v.shove[0] === 'shove' && v.shove[1] === -1 && v.shove[2] && v.shove[3] === 1 && v.shove[4] === 1 && v.shove[5] && v.shove[6] === 1 && !v.shove[7] && v.shove[8] === 'wait' && v.shove[9] === 1, J(v.shove));
    ck(K + 'короткое движение пальца остаётся тапом (тычок), медленное движение остаётся прицелом: рывка нет', v.small[0] === 'poke' && v.small[1] === 0 && v.slow[0] === 0, J([v.small, v.slow]));
    ck(K + 'секунду после вбрасывания и гола приёмы выключены', v.off[0] === 'wait' && v.off[1] === 0 && v.off[2] === 3 && v.off[3] === 'play' && v.off[4], J(v.off));
    ck(K + '«В сугроб!»: соперник у края улетает в сугроб, шапка остаётся на льду; раз в 8 секунд на команду, раньше это обычный толчок', v.bank[0] === 'bank' && v.bank[1] === -1 && v.bank[2] === 1 && v.bank[3] && v.bank[4] && v.bank[5] === 1 && v.bank[7] && v.bank[8] && v.bank[9] === 'bank' && v.bank[10] === 'shove' && v.bank[11] && v.bank[12] && v.bank[13] === 'bank' && v.bankSh === 'bank', J([v.bank, v.bankSh]));
    ck(K + 'Штангу не свалить: рывок в него как в стену', v.stout[0] === 'sht' && v.stout[1] === 'wall', J(v.stout));
    ck(K + 'соперник прикрыл шайбу корпусом: рывок сбивает щит, шайба пока у него, следом тычок её забирает', v.shield[0] === 'shield' && v.shield[1] === 0 && v.shield[2] === false && v.shield[4] === 3 && v.shield[6] === 'poke' && v.shield[7] === 0, J(v.shield));
    ck(K + 'дворник держит шайбу крепко: щит сбивается через раз (чтобы рывки не ломали баланс последней ступени)', v.firm[0] === 'firm' && v.firm[1] === 5 && v.firm[2] === 'shield' && v.firm[3] === 0 && v.firm[4] === 'ДЕРЖИТ КРЕПКО', J(v.firm));
    ck(K + 'прицеп: рывок вдогонку за старшим: едешь за курткой, он тормозит, потом стряхивает (сел на лёд)', v.tow[0] === 'tow' && v.tow[1] && v.tow[2] === 3 && v.tow[4] === 'tow' && !v.tow[5] && v.tow[6] === -1 && v.tow[7] && v.tow[8] === 'sit', J(v.tow));
    ck(K + 'в спину стоячего не толкают: приём не проходит и считается грубостью вдвойне', v.back[0] === 'back' && v.back[1] === 3 && v.back[2] === 2 && v.back[3] === 0 && !v.back[4], J(v.back));
    ck(K + 'шапка на глаза: рывок в соперника без шайбы: он секунду ничего не видит', v.hat[0] === 'hat' && v.hat[1] && v.hat[2] === 'hat' && v.hat[4] === 1, J(v.hat));
    ck(K + 'подкат на пузе: рывок издалека: достал, шайба выбита, соперник на ногах; не достал, лежишь около секунды', v.belly[0] === 'belly' && v.belly[1] && v.belly[2] === 'belly' && v.belly[3] === 1 && v.belly[4] === -1 && !v.belly[5] && v.belly[6] === 'ПОДКАТ!' && !v.belly[8] && v.bellyMiss[0] === 3 && v.bellyMiss[1] && !v.bellyMiss[3] && v.air[0] === 'air' && v.air[2], J([v.belly, v.bellyMiss, v.air]));
    ck(K + 'подножка: рывок сбоку: соперник падает, шапка слетает, полторы секунды его не трогают; одна на команду за матч, дальше это толчок', v.trip[0] === 'trip' && v.trip[1] && v.trip[2] && v.trip[3] === 1 && v.trip[4] === 1 && v.trip[5] === -1 && v.trip[6] === 1 && v.trip[7] === 'safe' && v.trip[8] === 3 && v.trip[9] === 'shove', J(v.trip));
    ck(K + 'сторожа у валенок не толкают', v.keep[0] === 'keep' && !v.keep[1] && v.keep[2] === 0, J(v.keep));
    ck(K + 'вертушка: мазок с шайбой, когда на тебя замахнулись: соперник пролетает мимо и садится на лёд, шайба у тебя; без замаха это пустой рывок, не пас и не бросок', v.spin[0] === 'spin' && v.spin[1] === 0 && v.spin[2] && v.spin[3] === 'sit' && v.spin[4] === 1 && v.spin[5] && v.spin[6] === 'spin' && v.spin[8] === 0 && v.spin0[0] === 'spin0' && v.spin0[1] === 0 && v.spin0[2] === 0 && v.spin0[3] === 0 && v.spin0[4], J([v.spin, v.spin0]));
    ck(K + 'соперники умеют то же: сначала замах (знак «!»), потом рывок, шайба выбита; сторож не лезет, лежачего не трогают; замах у слабых команд дольше (0,45 с), у сильных 0,33 с', v.riv[0] && v.riv[1] === 0 && v.riv[2] === 0 && v.riv[3] && v.riv[4] === 1 && v.riv[5] === 1 && v.riv[6] === 1 && v.riv[7] === 'ТОЛКНУЛИ' && !v.riv[8] && !v.riv[9] && J(v.wind) === '[0.45,0.45,0.33,0.33]', J([v.riv, v.wind]));
    ck(K + 'дворовая справедливость: три грубости за 20 секунд: «Эй, полегче!»; ещё одна за 10 секунд: «Э, без грубостей!», шайба у соперника на его половине, счёт грубостей с нуля', v.just[0] === 0 && v.just[1] === 0 && v.just[2] === 1 && v.just[3] === 'ЭЙ, ПОЛЕГЧЕ!' && v.just[4] === 0 && v.just[5] === 1 && v.just[6] === 2 && v.just[7] === 'Э, БЕЗ ГРУБОСТЕЙ!' && v.just[8] && v.just[9] && v.just[10] === 1 && v.just[11] === 0 && v.just[12] === 0, J(v.just));
    ck(K + 'справедливость в обе стороны: соперники нагрубили, шайба наша; грубости забываются (20 секунд), предупреждение тоже (10 секунд)', v.just1[2] === 1 && v.just1[3] === 2 && v.just1[4] === 0 && v.just1[6] === 1 && v.just1[7] === 'ДВОР ОТДАЛ ШАЙБУ НАМ' && J(v.justOld) === '[0,0,0,0]', J([v.just1, v.justOld]));
    ck(K + 'куча-мала: трое у ничьей шайбы: свалка, тапы поднимают первым, через секунду шайба вылетает; не чаще раза в 30 секунд, не у ворот и не вдвоём', v.pile[0] && v.pile[1] && v.pile[2] === 'pile' && v.pile[3] === 'pile' && v.pile[7] === 4 && v.pile[8] && v.pile[9] && v.pile[10] && v.pile[11] && v.pile[12] === 1 && !v.pile[13] && !v.pileGoal && !v.pileTwo, J([v.pile, v.pileGoal, v.pileTwo]));
    ck(K + 'сдвинутый валенок: ворота соперника стали уже, бросок в край не засчитан; тап по валенку: «ЗАМЕТИЛ!», 50 очков, ворота как были', v.boots[0] && v.boots[1] === 1 && v.boots[2] < v.boots[3] && v.boots[4] === 'ВАЛЕНОК СДВИНУЛИ' && v.boots[5] === '0:0' && v.boots[6] === 'boots' && v.boots[7] === null && v.boots[8] === 50 && v.boots[9] === 1 && v.boots[10] === '1:0', J(v.boots));
    ck(K + 'Валенок с нами и мы ведём: он двигает наш валенок, потом возвращает; у дворников без Валенка события нет', v.bootsOur[0] && v.bootsOur[1] === 0 && v.bootsOur[2] < v.boots[3] && v.bootsOur[3] === null && v.bootsNo[1] === null, J([v.bootsOur, v.bootsNo]));
    ck(K + 'снежок с сугроба: тап по берегу, пока шайба у соперника: снежок сбивает щит и шапку; один на команду за матч; соперники кидают тоже', v.ball[0] === 'ball' && v.ball[1] === 1 && v.ball[3] === 0 && v.ball[4] && v.ball[5] === 1 && v.ball[6] === 0 && v.ball[7] === 1 && v.ball[8] === 0 && v.ballRiv[1] === 1, J([v.ball, v.ballRiv]));
    ck(K + 'снег в лицо: резко затормозил перед соперником: он на миг слепнет; лежачему снег не летит', !v.snow[1] && v.snow[2] === 0 && v.snow[4] && v.snow[5] === 'snow' && v.snow[6] === 1, J(v.snow));
    ck(K + 'снежный ком: только после отскока от сугроба; три секунды шайба большая и медленная', v.lump[0] === false && v.lump[1] === true && v.lump[2] > 2.5 && v.lump[3], J(v.lump));
    ck(K + '«Смотри, собака!»: соседи обманули, герой на миг замер; Рикошет с нами хитрит сам, раз за матч', v.look[0] && v.look[1] && v.look[3] === 'ОБМАНУЛИ' && v.cry[0] === 1 && v.cry[1] && v.cry[2] === 0 && v.cry[3] === 1 && v.cry[4] === 1, J([v.look, v.cry]));
    ck(K + 'старое сохранение матча без полей рубилова поднимается и доигрывается без ошибок', v.wake[0] && v.wake[1] && v.wake[2] && v.wake[3] === '', J(v.wake));
    ck(K + 'приёмы объяснены: 16 строк в правилах, каждая с английским текстом; подсказки «РЫВОК» и «ВЕРТУШКА» по две строки', v.txt[0] === 16 && v.txt[1] && v.txt[2] === 2 && v.txt[3] === 2, J(v.txt));
    ck(K + 'бот-хулиган (толкается при любой возможности) доигрывает матчи на всех ступенях в обоих режимах без ошибок и зависаний', v.thug === '', v.thug);
    await p5.click('#go'); await p5.waitForTimeout(250);
    ck(K + 'перед матчем в правилах есть панель «ДВОРОВЫЕ ПРИЁМЫ», 16 строк, не шире экрана', await p5.evaluate(() => { const e = document.querySelector('[data-r3-moves]'); return !!e && e.querySelectorAll('li').length === 16 && e.getBoundingClientRect().right <= innerWidth && document.documentElement.scrollWidth <= innerWidth; }), '');
    await p5.evaluate(() => { const e = document.querySelector('[data-r3-moves]'); if (e) e.scrollIntoView({ block: 'center' }); }); await p5.waitForTimeout(120); await shot(p5, '3na3-k5-0-pravila-priyomy');
    await load(p5, '?go=2&mode=A&events=0'); await p5.waitForTimeout(1900);
    // один кадр на приём: расставили, сделали приём живым движком, сняли
    const C0 = "var R=window.__r3na3;q.ph='play';q.msg=null;q.plan=[];q.dog=null;q.puck.dog=false;q.noTrick=0;q.pile=null;q.pileCd=99;q.hats=[];q.balls=[];q.boots=null;q.left=120;q.sc=[1,1];q.rough=[{a:[],warn:-99},{a:[],warn:-99}];R.fix(q);q.s.forEach(function(s){s.stun=0;s.safe=0;s.dashCd=0;s.dash=0;s.fall=0;s.bank=0;s.fly=0;s.belly=0;s.blind=0;s.noHat=0;s.spinT=0;s.tow=0;s.towing=-1;s.pile=0;s.vx=s.vy=s.tvx=s.tvy=0;s.spd=0;s.man=s.i===0;s.wind=0;s.think=9;s.shield=0;s.prot=0;if(s.i>3){s.x=236+(s.i-4)*26;s.y=150;s.stun=9;}if(s.i===1||s.i===2){s.x=s.i===1?70:250;s.y=400;s.stun=9;}});q.ctl=0;q.s[0].x=160;q.s[0].y=300;q.s[0].fx=0;q.s[0].fy=-1;q.s[3].x=160;q.s[3].y=276;q.s[3].fx=0;q.s[3].fy=1;q.s[3].rg=Object.assign({},q.s[3].rg,{stout:0,spin:0,firm:0});q.bub=[];q.hint=null;Object.assign(q.puck,{own:3,x:160,y:276,shot:false,pass:-1,by:1,vx:0,vy:0,lump:0,pile:0});";
    const k5 = async (name, ms, code) => { await p5.evaluate(a => { const q = window.__run.state(); window.__k5 = (new Function('q', a))(q); }, C0 + code); await p5.waitForTimeout(ms); await shot(p5, name); return p5.evaluate(() => { const q = window.__run.state(), R = window.__r3na3; return [window.__k5, R.pose(q, q.s[0]).n, R.pose(q, q.s[3]).n, q.hats.length, q.msg && q.msg.a]; }); };
    let g;
    g = await k5('3na3-k5-1-tolchok-plechom', 110, "return R.dash(q,0,0,-1);"); ck(K + 'живой каток: толчок плечом', g[0] === 'shove', J(g));
    g = await k5('3na3-k5-2-v-sugrob-shapka-na-ldu', 650, "q.s[3].x=R.xl+40;q.s[3].fx=1;q.s[3].fy=0;q.s[0].x=R.xl+64;q.s[0].y=276;q.puck.x=q.s[3].x;return R.dash(q,0,-1,0);"); ck(K + 'живой каток: соперник в сугробе, шапка лежит на льду', g[0] === 'bank' && g[2] === 'bank' && g[3] === 1, J(g));
    g = await k5('3na3-k5-3-vertushka', 160, "q.puck.own=0;q.puck.by=0;q.s[3].wind=0.3;q.s[3].windTo=0;return R.dash(q,0,1,0);"); ck(K + 'живой каток: вертушка, соперник сел на лёд', g[0] === 'spin' && g[2] === 'sit', J(g));
    g = await k5('3na3-k5-4-zamah-sopernika', 120, "q.puck.own=0;q.puck.by=0;q.s[3].wind=0.3;q.s[3].windTo=0;q.s[3].stun=0;return 'wind';"); ck(K + 'живой каток: соперник замахнулся: над ним знак «!»', g[0] === 'wind', J(g));
    g = await k5('3na3-k5-5-kucha-mala', 350, "q.pileCd=0;q.s[0].x=150;q.s[0].y=290;q.s[3].x=170;q.s[3].y=290;q.s[4].x=160;q.s[4].y=302;q.s[4].stun=0;Object.assign(q.puck,{own:-1,x:160,y:290});return 'pile';"); ck(K + 'живой каток: куча-мала', g[1] === 'pile' && g[2] === 'pile', J(g));
    g = await k5('3na3-k5-6-valenok-sdvinuli', 300, "q.boots={top:1,side:1,sh:10,t:15};q.puck.own=0;q.puck.by=0;q.s[0].y=210;q.s[3].x=110;q.s[3].y=170;q.msg={a:'ВАЛЕНОК СДВИНУЛИ',b:'ТАПНИ ПО НЕМУ',c:'#fee761',t:1.5,d:1.5};return 'boots';"); ck(K + 'живой каток: валенок соперника сдвинут', g[0] === 'boots', J(g));
    g = await k5('3na3-k5-7-podkat-na-puze', 130, "q.s[3].y=236;q.puck.y=236;return R.dash(q,0,0,-1);"); ck(K + 'живой каток: подкат на пузе', g[0] === 'belly' && g[1] === 'belly', J(g));
    g = await k5('3na3-k5-8-pricep', 260, "q.s[3].fy=-1;q.s[3].vy=-90;q.s[3].tvy=-90;q.s[3].spd=90;q.s[3].rg=Object.assign({},q.s[3].rg,{tow:1});return R.dash(q,0,0,-1);"); ck(K + 'живой каток: прицеп', g[0] === 'tow' && g[1] === 'tow', J(g));
    g = await k5('3na3-k5-9-shapka-na-glaza', 300, "q.puck.own=4;q.puck.x=q.s[4].x;q.puck.y=q.s[4].y;return R.dash(q,0,0,-1);"); ck(K + 'живой каток: шапка на глаза', g[0] === 'hat', J(g));
    g = await k5('3na3-k5-10-podnozhka', 260, "q.trip=[0,0];q.s[3].fx=1;q.s[3].fy=0;return R.dash(q,0,0,-1);"); ck(K + 'живой каток: подножка, шапка слетела', g[0] === 'trip' && g[3] === 1, J(g));
    g = await k5('3na3-k5-11-ej-polegche', 300, "q.puck.own=0;q.puck.by=0;R.rude(q,0,1);R.rude(q,0,1);return R.rude(q,0,1);"); ck(K + 'живой каток: «Эй, полегче!»', g[0] === 1 && g[4] === 'ЭЙ, ПОЛЕГЧЕ!', J(g));
    g = await k5('3na3-k5-12-bez-grubostej', 300, "q.puck.own=0;q.puck.by=0;R.rude(q,0,1);R.rude(q,0,1);R.rude(q,0,1);return R.rude(q,0,1);"); ck(K + 'живой каток: «Э, без грубостей!», шайба у соперника', g[0] === 2 && g[4] === 'Э, БЕЗ ГРУБОСТЕЙ!', J(g));
    g = await k5('3na3-k5-13-snezhok', 250, "q.ball=[1,1];q.s[3].shield=5;return R.tapAt(q,44,84);"); ck(K + 'живой каток: снежок с сугроба', g[0] === 'ball', J(g));
    g = await k5('3na3-k5-14-snezhnyj-kom', 200, "Object.assign(q.puck,{own:-1,x:120,y:300,vx:20,vy:0,lump:3});return 'lump';"); ck(K + 'живой каток: снежный ком', g[0] === 'lump', J(g));
    await c5.close();
  }
  // ---- круг 6: приём паса, автопас, кнопки под большими пальцами ----
  {
    const J = JSON.stringify, K = 'круг 6: ', ALL = { r3: { streak: 0, best: 0, n: 0, tip: 0, mode: 'A', tips: { move: 1, shoot: 1, pass: 1, steal: 1, swap: 1, call: 1, cut: 1, dash: 1, spin: 1 } } };
    const [c6, p6] = await open(390, 844); await load(p6); await p6.evaluate(t => { localStorage.clear(); localStorage.setItem('ce-3na3-sandbox', JSON.stringify(t)); }, ALL); await load(p6);
    const w = await p6.evaluate(unit6);
    ck(K + 'наш пас мимо партнёра на 20 и на 34 точки всё равно пойман: радиус клюшки 24 точки (было 15), шайба у крюка доворачивает, принимающий сам встаёт на путь шайбы', w.catchR === 24 && w.catch20[0] === 1 && w.catch34[0] === 1 && w.catch60[0] === 1 && w.catch20[2] === 1, J([w.catch20, w.catch34, w.catch60, w.catchR]));
    ck(K + 'игрок держит палец вбок, от шайбы: принимающий с пути паса не уезжает, пас пойман (четыре случая)', w.hold.every(h => h[0] === 1 && h[2] === 1), J(w.hold));
    ck(K + 'вдоль пути шайбы палец слушается: принимающий едет вперёд и ловит пас на ходу, дальше игрок ведёт его', w.along[0] === true && w.along[1] === 1 && w.along[2] && w.along[3] === 1, J(w.along));
    ck(K + 'пас с упреждением: летит туда, где партнёр окажется, а не туда, где он был', w.lead[2] && w.lead[3], J(w.lead));
    ck(K + 'перехват работает как раньше: соперник на линии паса забирает шайбу; соперник в стороне от линии не мешает', w.lane[0][0] === 3 && w.lane[0][1] === 1 && w.lane[1][0] === 1 && w.lane[1][2] === 1, J(w.lane));
    ck(K + 'автопас: игра сама выбирает, кому пас (вперёд открытому; куда смотрит палец; закрытого соперником пропускает), и пас уходит именно ему; без шайбы выбора нет', w.pick[0] === 1 && w.pick[1] === 2 && w.pick[2] === 2 && w.pick[3] === true && w.pick[4] === true && w.pick[5] === -1, J(w.pick));
    ck(K + 'открытый партнёр у ворот по-прежнему бьёт с лёта сам', w.one[0] === 1 && w.one[1] === true && w.one[2] === 1 && w.one[3] === 1, J(w.one));
    ck(K + 'режим Б: партнёр с шайбой сам отдаёт пас открытому герою у ворот', w.mate[0] === -1 && w.mate[1] === 0 && w.mate[2] === 1, J(w.mate));
    ck(K + 'главная кнопка: с шайбой «БРОСОК» (быстрое касание: бросок сразу; подержал: бросок с выдохом), рядом с соперником «ОТБОР» (тычок, шайба твоя), далеко от него кнопка серая, шайба у партнёра «ДАЙ ПАС»', J(w.main) === J(['deck', 'БРОСОК', true, 'shot', 1, 0, true, 'shot', 1, 'ОТБОР', true, 'poke', 0, false, 'ДАЙ ПАС', 'call', 0]), J(w.main));
    ck(K + 'быстрый мазок от главной кнопки: рывок, как раньше', w.flick[0] === 'shove' && w.flick[1] === 1, J(w.flick));
    ck(K + 'подсказки нового управления: четыре основные и две по случаю, все с английским текстом; «переключайся» не приходит (в прежнем управлении приходит)', w.tips[0] === 'move,shoot,pass,steal,dash,spin' && w.tips[1] === true && w.tips[2] === '' && w.tips[3] === 'swap', J(w.tips));
    ck(K + 'пасы доходят: хороший бот со старшими: дошло не меньше 75% всех пасов и не меньше 88% пасов открытому партнёру', w.share[1] >= 75 && w.share[2] >= 88, J(w.share));
    // выбор управления перед матчем
    await p6.click('#go'); await p6.waitForTimeout(250);
    ck(K + 'перед матчем можно выбрать управление: новое («КНОПКИ ПОД ПАЛЬЦАМИ») включено, прежнее («ЖЕСТЫ ПО ЛЬДУ») рядом', await p6.evaluate(() => { const e = document.querySelector('[data-r3-ui]'); return !!e && e.getAttribute('data-r3-ui') === 'deck' && !!e.querySelector('[data-r3=uiDeck].on') && !!e.querySelector('[data-r3=uiOld]') && e.getBoundingClientRect().right <= innerWidth; }), '');
    await p6.evaluate(() => document.querySelector('[data-r3-ui]').scrollIntoView({ block: 'center' })); await p6.waitForTimeout(100); await shot(p6, '3na3-k6-0-vybor-upravleniya');
    await p6.click('[data-r3=uiOld]'); await p6.waitForTimeout(150); await p6.click('[data-r3=go]'); await p6.waitForTimeout(1500);
    ck(K + 'прежнее управление осталось: под катком «ПАУЗА» и «ПАС», пульта нет', await p6.evaluate(() => !document.querySelector('.r3-deck') && !document.querySelector('.r3-main') && !!document.querySelector('.r3-bar .r3-act') && window.__run.state().ui === 'old'), '');
    for (const [W, H, pg, cx] of [[390, 844, p6, c6], [360, 640, null, null]]) {
      let p7 = pg, c7 = cx; if (!p7) { [c7, p7] = await open(W, H); await load(p7); }
      await p7.evaluate(t => { localStorage.clear(); localStorage.setItem('ce-3na3-sandbox', JSON.stringify(t)); }, ALL); await load(p7, '?go=2&mode=A&events=0&ui=deck'); await p7.waitForTimeout(1900);
      const N6 = K + W + 'x' + H + ': ', cdp = await c7.newCDPSession(p7), tch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
      const G = await p7.evaluate(() => { const r = e => { const x = document.querySelector(e); if (!x) return null; const b = x.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height, cx: b.left + b.width / 2, cy: b.top + b.height / 2 }; }; return { cv: r('.r3 canvas'), deck: r('.r3-deck'), pad: r('.r3-pad'), main: r('.r3-main'), act: r('.r3-act'), exit: r('.r3-exit'), ring: r('.r3-pad i'), W: innerWidth, H: innerHeight, sw: document.documentElement.scrollWidth, ui: window.__run.state().ui }; });
      const hit = (a, b) => a.l < b.r - 1 && b.l < a.r - 1 && a.t < b.b - 1 && b.t < a.b - 1;
      ck(N6 + 'новое управление включено само; пульт под катком, лёд не закрывает; каток не уже 340 точек', G.ui === 'deck' && !!G.deck && G.deck.t >= G.cv.b - 1 && G.cv.w >= 340 && G.sw <= G.W, J([G.cv, G.deck]));
      ck(N6 + 'кнопки под большими пальцами: «БРОСОК» не меньше 84 точек, «ПАС» не меньше 66, обе целиком на экране в нижнем правом углу, зона пальца слева не уже 130 точек', G.main.w >= 84 && G.act.w >= 66 && G.main.r <= G.W && G.main.b <= G.H && G.act.b <= G.H && G.main.l > G.W / 2 && G.act.l > G.W / 2 && G.pad.w >= 130 && G.pad.r <= G.W / 2, J([G.main, G.act, G.pad]));
      ck(N6 + 'кнопки не налезают друг на друга и на паузу', Math.hypot(G.main.cx - G.act.cx, G.main.cy - G.act.cy) >= (G.main.w + G.act.w) / 2 && !hit(G.main, G.exit) && !hit(G.act, G.exit) && !hit(G.pad, G.exit) && !hit(G.pad, G.act), J([G.main, G.act, G.exit]));
      const fz = (code) => p7.evaluate(a => { const q = window.__run.state(); q.ph = 'play'; q.msg = null; q.plan = []; q.dog = null; q.puck.dog = false; q.noTrick = 0; q.pile = null; q.pileCd = 99; q.fire = false; q.heat = 0; q.left = 120; q.sc = [1, 1]; q.bub = []; q.hint = null; q.pokeT = 0; q.breath = 0;
        q.s.forEach(s => { s.stun = 0; s.safe = 0; s.dashCd = 0; s.dash = 0; s.fall = 0; s.vx = s.vy = s.tvx = s.tvy = 0; s.spd = 0; s.prot = 0; s.noPick = 0; s.wind = 0; s.think = 9; s.shield = 0; s.shCd = 99; if (s.t) { s.x = 40 + (s.i - 3) * 16; s.y = 130; s.stun = 9; } });
        q.s[0].x = 160; q.s[0].y = 400; q.s[1].x = 230; q.s[1].y = 300; q.s[2].x = 60; q.s[2].y = 440; q.ctl = 0; q.s.forEach(s => { s.man = s.i === 0; }); q.lock = q.T + 9; Object.assign(q.puck, { own: 0, shot: false, pass: -1, by: 0, x: 160, y: 400, vx: 0, vy: 0, lump: 0 });
        ['passes', 'shots', 'poke', 'dash', 'swaps', 'passOk', 'steals'].forEach(k => { q.st[k] = 0; }); if (a) (new Function('q', a))(q); }, code || '');
      const S6 = () => p7.evaluate(() => { const q = window.__run.state(), m = document.querySelector('.r3-main'), a = document.querySelector('.r3-act'), pd = document.querySelector('.r3-pad'); return { own: q.puck.own, pass: q.puck.pass, ctl: q.ctl, x: Math.round(q.s[q.ctl].x), y: Math.round(q.s[q.ctl].y), y0: Math.round(q.s[0].y), to: q.passTo, st: { passes: q.st.passes, shots: q.st.shots, poke: q.st.poke, dash: q.st.dash, swaps: q.st.swaps || 0, passOk: q.st.passOk }, pr: q.PR ? q.PR.k : null, breath: +q.breath.toFixed(2), aim: Math.round(q.aim.x), main: m.getAttribute('data-r3-main'), mainC: m.className, act: a.getAttribute('data-r3-act'), pad: pd.className, knob: pd.querySelector('b').style.transform, ui: window.__run.ui() }; });
      const P = (g, id, dx, dy) => ({ x: g.cx + (dx || 0), y: g.cy + (dy || 0), id });
      await shot(p7, '3na3-k6-1-pult-' + W + 'x' + H);
      // левый палец на пульте ведёт: кольцо встаёт под палец, игрок едет вверх
      await fz(); await tch('touchStart', [P(G.pad, 1, -20, 10)]); await tch('touchMove', [P(G.pad, 1, -20, -34)]); await p7.waitForTimeout(450); let s6 = await S6(); await shot(p7, '3na3-k6-2-palec-vedyot-' + W + 'x' + H);
      ck(N6 + 'живой палец на пульте слева ведёт игрока: игрок едет вверх, кольцо встало под палец (не закрывая лёд)', s6.y0 < 385 && /on/.test(s6.pad) && /translate/.test(s6.knob) && !!s6.ui.pad, J([s6.y0, s6.pad, s6.knob]));
      await tch('touchEnd', []); await p7.waitForTimeout(80); s6 = await S6(); ck(N6 + 'палец убран: кольцо вернулось на место, игрок останавливается', !/on/.test(s6.pad) && s6.knob === '', J([s6.pad, s6.knob]));
      // держу «БРОСОК»: выдох и прицел, отпустил: бросок
      await fz(); await tch('touchStart', [P(G.main, 2)]); await p7.waitForTimeout(700); s6 = await S6(); await tch('touchMove', [P(G.main, 2, -24, 0)]); await p7.waitForTimeout(350); const s6b = await S6(); await shot(p7, '3na3-k6-3-derzhu-brosok-' + W + 'x' + H);
      ck(N6 + 'живой палец держит «БРОСОК»: идёт выдох, кнопка светится; повёл палец влево: прицел ушёл влево', s6.main === 'БРОСОК' && s6.pr === 'A' && s6.breath > 0.3 && /hot/.test(s6.mainC) && s6b.aim < 158 && s6b.st.shots === 0, J([s6.main, s6.pr, s6.breath, s6.mainC, s6b.aim]));
      await tch('touchEnd', []); await p7.waitForTimeout(60); s6 = await S6(); ck(N6 + 'отпустил «БРОСОК»: бросок', s6.st.shots === 1 && s6.own !== 0 && s6.pr === null, J(s6.st));
      // «ПАС»: кольцо заранее показывает кому, пас приходит ему, дальше игрок ведёт его
      await fz(); await p7.waitForTimeout(120); s6 = await S6(); const to6 = s6.to; await shot(p7, '3na3-k6-4-kolco-komu-pas-' + W + 'x' + H);
      await tch('touchStart', [P(G.act, 3)]); await tch('touchEnd', []); await p7.waitForTimeout(50); const s6c = await S6(); await p7.waitForTimeout(750); const s6d = await S6();
      ck(N6 + 'живое касание «ПАС»: под партнёром кольцо, пас уходит ему, он принял, игрок ведёт его', s6.act === 'ПАС' && to6 === 1 && s6c.st.passes === 1 && s6c.pass === to6 && s6d.own === to6 && s6d.ctl === to6 && s6d.st.passOk === 1, J([to6, s6c.st, s6c.pass, s6d.own, s6d.ctl]));
      // левый палец тянет в сторону, а пас всё равно принят
      await fz(); await p7.waitForTimeout(100); await tch('touchStart', [P(G.pad, 1)]); await tch('touchMove', [P(G.pad, 1, 34, 0)]); await p7.waitForTimeout(80); await tch('touchStart', [P(G.pad, 1, 34, 0), P(G.act, 3)]); await tch('touchEnd', [P(G.pad, 1, 34, 0)]); await p7.waitForTimeout(800); s6 = await S6(); await tch('touchEnd', []);
      ck(N6 + 'два живых пальца: левый тянет игрока вбок, правый жмёт «ПАС»: принимающий не уехал от шайбы, пас принят', s6.st.passes === 1 && s6.st.passOk === 1 && s6.own >= 1 && s6.own <= 2, J([s6.st, s6.own]));
      // без шайбы кнопки другие: «ОТБОР» и «СМЕНА»
      const RIV = "q.s[3].stun=5;q.s[3].x=160;q.s[3].y=376;q.s[3].fx=0;q.s[3].fy=1;q.s[3].rg=Object.assign({},q.s[3].rg,{stout:0,spin:0,firm:0});Object.assign(q.puck,{own:3,by:1,x:160,y:380});";
      await fz(RIV); await p7.waitForTimeout(120); s6 = await S6(); await shot(p7, '3na3-k6-5-bez-shajby-otbor-smena-' + W + 'x' + H); await tch('touchStart', [P(G.main, 2)]); await tch('touchEnd', []); await p7.waitForTimeout(60); const s6e = await S6();
      ck(N6 + 'шайба у соперника рядом: кнопки стали «ОТБОР» и «СМЕНА»; живое касание «ОТБОР»: тычок, шайба наша', s6.main === 'ОТБОР' && !/off/.test(s6.mainC) && s6.act === 'СМЕНА' && s6e.st.poke === 1 && s6e.own === 0, J([s6.main, s6.mainC, s6.act, s6e.st, s6e.own]));
      await fz(RIV); await p7.waitForTimeout(80); await tch('touchStart', [P(G.main, 2)]); await tch('touchMove', [P(G.main, 2, 0, -40)]); await tch('touchEnd', []); await p7.waitForTimeout(120); s6 = await S6(); await shot(p7, '3na3-k6-6-mazok-ot-knopki-ryvok-' + W + 'x' + H);
      ck(N6 + 'живой быстрый мазок от кнопки вверх, в соперника: рывок', s6.st.dash === 1 && s6.st.poke === 0, J(s6.st));
      await fz(RIV + "q.s[3].y=200;q.puck.y=204;q.s[1].x=160;q.s[1].y=250;"); await p7.waitForTimeout(60); await tch('touchStart', [P(G.act, 3)]); await tch('touchEnd', []); await p7.waitForTimeout(60); s6 = await S6();
      ck(N6 + 'живое касание «СМЕНА»: игрок ведёт партнёра, который ближе к шайбе', s6.st.swaps === 1 && s6.ctl === 1, J([s6.st, s6.ctl]));
      // плашка с названием приёма не ложится на игроков
      await fz("q.s[0].x=160;q.s[0].y=262;q.s[1].x=120;q.s[1].y=270;q.s[2].x=200;q.s[2].y=268;window.__r3na3.rude(q,0,1);window.__r3na3.rude(q,0,1);window.__r3na3.rude(q,0,1);"); await p7.waitForTimeout(200); s6 = await S6(); await shot(p7, '3na3-k6-7-plashka-ne-na-igrokah-' + W + 'x' + H);
      ck(N6 + 'плашка «ЭЙ, ПОЛЕГЧЕ!» ушла с середины, где стоят игроки, на свободную полосу льда', typeof s6.ui.msgY === 'number' && s6.ui.msgY !== 249, J(s6.ui));
      // левша: пульт зеркальный
      if (W === 390) { await p7.evaluate(() => { window.__run.stop(); }); await load(p7); await p7.evaluate(t => { const s = JSON.parse(localStorage.getItem('ce-3na3-sandbox')); s.lefty = true; localStorage.setItem('ce-3na3-sandbox', JSON.stringify(s)); }); await load(p7, '?go=2&mode=A&events=0'); await p7.waitForTimeout(1700);
        ck(N6 + 'левша: зона пальца справа, кнопки слева', await p7.evaluate(() => { const r = e => document.querySelector(e).getBoundingClientRect(); return r('.r3-pad').left > innerWidth / 2 && r('.r3-main').right < innerWidth / 2 && r('.r3-act').right < innerWidth / 2 && r('.r3-main').left >= 0; }), ''); await shot(p7, '3na3-k6-8-levsha'); }
      // первая подсказка нового управления
      await p7.evaluate(() => { window.__run.stop(); }); await load(p7); await p7.evaluate(() => { localStorage.clear(); }); await load(p7, '?go=2&mode=A&events=0'); await p7.waitForFunction(() => { const q = window.__run && window.__run.state(); return q && q.tut && q.tut.k === 'move'; }, null, { timeout: 9000 }); await p7.waitForTimeout(250); await shot(p7, '3na3-k6-9-podskazka-vedi-' + W + 'x' + H);
      ck(N6 + 'новый игрок: первая подсказка «ВЕДИ» про палец на пульте, зона пальца мигает', await p7.evaluate(() => window.__run.state().ui === 'deck' && window.__r3na3.tipsD.move[1].indexOf('ВНИЗУ') > 0), '');
      await c7.close();
    }
  }
  // живые матчи бота в настоящем времени: режим А на 390x844 и режим Б на 360x640, идут сами от начала до итога
  if (!FAST) {
    await load(p); await p.evaluate(() => { localStorage.clear(); }); await load(p2); await p2.evaluate(() => { localStorage.clear(); });
    const t0 = Date.now(); await Promise.all([load(p, '?go=2&bot=mid&mode=A'), load(p2, '?go=2&bot=mid&mode=B')]);
    await p.waitForTimeout(20000); await shot(p, '3na3-40-zhivoj-match-rezhim-a'); await shot(p2, '3na3-41-zhivoj-match-rezhim-b-360x640');
    const done = async (pg, n) => { await pg.waitForFunction(() => window.__run && window.__run.view() === 'end', null, { timeout: 230000 }); const sec = (Date.now() - t0) / 1000, lr = await pg.evaluate(() => window.__last);
      ck('живой матч бота на свой двор в настоящем времени, ' + n + ': дошёл до итога, длина от 1 до 3 минут с небольшим, событий 1–2', sec >= 60 && sec <= 200 && lr && lr.sec > 0 && lr.events.length <= 2, Math.round(sec) + ' с, счёт ' + lr.sc.join(':') + ', ' + (lr.win ? 'победа' : 'поражение') + ', события: ' + (lr.events.join(', ') || 'нет') + ', очки ' + lr.pts); };
    await Promise.all([done(p, 'режим А, 390x844'), done(p2, 'режим Б, 360x640')]); await shot(p, '3na3-42-zhivoj-itog-rezhim-a'); await shot(p2, '3na3-43-zhivoj-itog-rezhim-b-360x640');
  }
  ck('ошибок в консоли ноль (390x844 и 360x640)', errs.length === 0, errs.slice(0, 4).join(' | '));
  let fail = 0; for (const [ok, n, d] of checks) { if (!ok) fail++; console.log((ok ? 'ok   ' : 'FAIL ') + n + (d !== '' ? '  [' + d + ']' : '')); }
  console.log(fail ? 'FAIL: ' + fail : 'PASS: 3 на 3 во дворе, второй и третий круг (' + checks.length + ' проверок, ' + N + ' матчей на бота, ступень и режим)'); await b.close(); process.exit(fail ? 1 : 0);
})();
