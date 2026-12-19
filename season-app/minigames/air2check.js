// Проверка «Аэрохоккея 2.0»: node air2check.js [партий на соперника]. Компьютер играет сам с собой без рисования, потом живая песочница air2.html.
// Круг 2: бита над пальцем (эмуляция касаний), секретный босс, коронные удары, суперудар, лицо и болельщики, матч с другом до трёх побед, английский, экран 360x640.
// Снимки кладутся в папку из AIR2_OUT (по умолчанию minigames/air2-shots).
const { chromium } = require('playwright'); const fs = require('fs'); const D = __dirname; const N = +process.argv[2] || 200; const OUT = process.env.AIR2_OUT || D + '/air2-shots';
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const checks = []; const ck = (n, ok, d) => checks.push([!!ok, n, d]);
  const src = fs.readFileSync(D + '/air2-next.js', 'utf8') + fs.readFileSync(D + '/air2.html', 'utf8'); ck('в текстах нет длинного тире', !src.includes(String.fromCharCode(8212)), '');
  ck('localStorage только в try/catch', (src.match(/localStorage\./g) || []).length === (src.match(/try \{[^}]*localStorage\./g) || []).length, (src.match(/localStorage\./g) || []).length + ' обращений');
  /* 19 декабря: стол, лица соперников и вратари рисунками PixelLab (air_table, air_face_*, air_keeper_*) по решению владельца, днём добавлены болельщики air_fan_* и значки бонусов air_bon_*; других картинок по-прежнему нет */ ck('героя в подъезде нет, чужие спрайты не используются', !/ch_hero|\.png/.test(fs.readFileSync(D + '/air2-next.js', 'utf8').replace(/air_(table|keeper_red|keeper_blue|face_|fan_|bon_)[^'"]*\.png|'\.png'|_norm\.png/g, '')), '');
  const b = await chromium.launch(); const errs = [];
  const open = async (w, h, q) => { const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, deviceScaleFactor: 2 }); const p = await c.newPage(); p.on('pageerror', e => errs.push(w + 'x' + h + ': ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(w + 'x' + h + ' консоль: ' + m.text()); });
    await p.goto('file://' + D + '/air2.html' + (q || '')); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300); return [c, p]; };
  const [c, p] = await open(390, 844);
  const shot = (n, pg) => (pg || p).screenshot({ path: OUT + '/' + n + '.png' });
  // ---------- 1. соперники, реплики, словарь ----------
  const riv = await p.evaluate(() => { const A = window.__air2; return A.rivals.map(r => ({ name: r.name, boss: !!r.boss, sig: r.sig, txt: [r.hi, r.g1, r.g0, r.sg, r.sv, r.ps], all: [r.name, r.style, r.hi, r.g1, r.g0, r.win, r.lose, r.sg, r.sv, r.ps, r.sig.name] })); });
  ck('соперников пять и секретный босс, первый Штанга, босс последний', riv.length === 6 && riv[0].name === 'ШТАНГА' && riv[5].boss && riv.slice(0, 5).every(r => !r.boss), riv.map(r => r.name).join(', '));
  ck('у каждого свой коронный удар', new Set(riv.map(r => r.sig.k)).size === 6 && riv.map(r => r.sig.k).join() === 'cannon,wall,babah,bank3,dash,gate', riv.map(r => r.sig.name).join(', '));
  const dict = await p.evaluate(() => { const A = window.__air2, bad = [], long = []; const all = []; A.rivals.forEach(r => all.push(r.name, r.style, r.hi, r.g1, r.g0, r.win, r.lose, r.sg, r.sv, r.ps, r.sig.name)); const F = A.fanWords; all.push(...F.g, ...F.o, ...F.save, F.hush, ...F.sos, ...Object.values(A.bonuses), ...A.stickers.map(s => s.name));
    all.forEach(t => { if (A.en[t] == null) bad.push(t); else if (/[А-Яа-яЁё]/.test(A.en[t])) bad.push(A.en[t]); });
    A.rivals.forEach(r => [r.hi, r.g1, r.g0, r.sg, r.sv, r.ps].forEach(t => [t, A.en[t] || ''].forEach(v => { const w = A.wrap(v, 22); if (w.length > 3 || w.some(l => l.length > 22)) long.push(v); })));
    F.sos.forEach(t => [t, A.en[t] || ''].forEach(v => { const w = A.wrap(v, 14); if (w.length > 2 || w.some(l => l.length > 14)) long.push(v); }));
    return { bad, long, dash: Object.keys(A.en).concat(Object.values(A.en)).filter(t => t.includes(String.fromCharCode(8212))) }; });
  ck('у всех реплик и имён есть английский текст', dict.bad.length === 0 && dict.dash.length === 0, dict.bad.join(' | '));
  ck('реплики влезают в пузырь (до трёх строк по 22 знака), соседка в две строки', dict.long.length === 0, dict.long.join(' | '));
  // ---------- 2. партии без рисования: каждый соперник против обычного игрока ----------
  const tot = { spawn: 0, took: [0, 0], kinds: { two: 0, big: 0, gate: 0 }, twoMax: 1, big: 0, nar: 0, sig: 0, sigGoal: 0, sup: 0, supGoal: 0, sos: 0 }; const rate = [];
  for (let i = 0; i < riv.length; i++) {
    const r = await p.evaluate(a => window.__air2.sim(a[0], a[1]), [N, i]); const pw = r.bottom / r.n; rate.push(pw);
    ck(riv[i].name + ': ни одна партия не зависла', r.hung === 0, 'зависло ' + r.hung);
    if (!riv[i].boss) ck(riv[i].name + ': обе стороны выигрывают (ни одна не чаще 85%)', r.top / r.n <= 0.85 && pw <= 0.85 && r.top > 0 && r.bottom > 0, 'соперник ' + r.top + ', игрок ' + r.bottom);
    else ck(riv[i].name + ': босс трудный, но проходимый (игрок берёт от 2 до 30% партий)', pw >= 0.02 && pw <= 0.3, 'босс ' + r.top + ', игрок ' + r.bottom);
    ck(riv[i].name + ': партия длится от 40 секунд до 4 минут', r.sec / r.n >= 40 && r.sec / r.n <= 240, Math.round(r.sec / r.n) + ' с в среднем');
    const per = r.sig / r.n, max = riv[i].sig.n || 1; ck(riv[i].name + ': коронный «' + riv[i].sig.name + '» бывает в большинстве партий, не чаще ' + max + ' за партию', per >= 0.6 && per <= max, per.toFixed(2) + ' за партию');
    if (riv[i].sig.k === 'wall') ck(riv[i].name + ': стена срабатывает', r.wallSeen === 1, ''); else ck(riv[i].name + ': коронный можно отбить (гол не чаще 60% ударов)', r.sigGoal / Math.max(1, r.sig) <= 0.6, r.sigGoal + ' голов из ' + r.sig);
    if (riv[i].sig.k === 'gate') ck(riv[i].name + ': шлагбаум закрывает ворота', r.gateSeen === 1, '');
    tot.spawn += r.spawn; tot.took[0] += r.took[0]; tot.took[1] += r.took[1]; for (const k in r.kinds) tot.kinds[k] += r.kinds[k]; tot.twoMax = Math.max(tot.twoMax, r.twoMax); tot.big += r.bigSeen; tot.nar += r.narSeen;
    tot.sig += r.sig; tot.sigGoal += r.sigGoal; tot.sup += r.sup; tot.supGoal += r.supGoal; tot.sos += r.sos;
  }
  const games = N * riv.length, pc = rate.map(x => Math.round(x * 100) + '%').join(', ');
  ck('средний бот проходит первых соперников (у Штанги и Валенка берёт от половины партий)', rate[0] >= 0.5 && rate[1] >= 0.5, pc);
  ck('лестница идёт в гору: последние трое труднее первых двоих, босс труднее Юлы', Math.max(rate[2], rate[3], rate[4]) < Math.min(rate[0], rate[1]) + 0.1 && rate[5] < rate[4], pc);
  ck('коронные удары иногда забивают', tot.sigGoal > 0, tot.sigGoal + ' голов из ' + tot.sig);
  ck('суперудар игрока: от 1 до 8 за партию, забивает не всегда', tot.sup / games >= 1 && tot.sup / games <= 8 && tot.supGoal > 0 && tot.supGoal / tot.sup <= 0.7, (tot.sup / games).toFixed(1) + ' за партию, голов ' + Math.round(tot.supGoal / tot.sup * 100) + '%');
  ck('соседка выглядывает иногда (от 0.3 до 2.5 раза за партию)', tot.sos / games >= 0.3 && tot.sos / games <= 2.5, (tot.sos / games).toFixed(1) + ' за партию');
  // ---------- 3. бонусы ----------
  ck('бонусы появляются иногда (от 1 до 8 за партию)', tot.spawn / games >= 1 && tot.spawn / games <= 8, (tot.spawn / games).toFixed(1) + ' за партию');
  ck('бонусы берут обе стороны, никто не берёт больше 65%', tot.took[0] > 0 && tot.took[1] > 0 && Math.max(tot.took[0], tot.took[1]) / (tot.took[0] + tot.took[1]) <= 0.65, 'игрок ' + tot.took[0] + ', соперник ' + tot.took[1]);
  ck('сработали все три бонуса', tot.kinds.two > 0 && tot.kinds.big > 0 && tot.kinds.gate > 0 && tot.twoMax === 2 && tot.big > 0 && tot.nar > 0, JSON.stringify(tot.kinds));
  const off = await p.evaluate(n => window.__air2.sim(n, 0, { bonus: false }), 20); ck('с выключенными бонусами они не появляются', off.spawn === 0 && off.took[0] + off.took[1] === 0 && off.hung === 0, '');
  const unit = await p.evaluate(() => {
    const A = window.__air2, o = {}; let a, i;
    // бита больше: на 8 секунд, потом как была
    a = A.make('ai', 0, { sim: 1, bonus: false, sig: false }); a.ph = 'play'; a.ps[0].y = 220; a.bon = { k: 'big', x: 100, y: 220, t: 7 }; A.take(a, 0, a.ps[0]); o.big = [A.R(a, 0), A.R(a, 1)]; a.ps[0].x = 300; for (i = 0; i < 60 * 9 && a.ph === 'play'; i++) { a.ps[0].x = 300; a.ps[0].y = 220; a.ps[0].vx = a.ps[0].vy = 0; A.step(a, 1 / 60); } o.bigAfter = A.R(a, 0);
    // ворота уже: шайба в край ворот отскакивает, без бонуса там гол
    const edge = nar => { const g = A.make('pvp', 0, { sim: 0, bonus: false }); g.ph = 'play'; if (nar) { g.bon = { k: 'gate', x: 100, y: 220, t: 7 }; A.take(g, 0, g.ps[0]); } g.m[0].x = g.m[0].tx = 40; g.m[0].y = g.m[0].ty = 300; g.ps[0] = { x: 160 - 45, y: 400, vx: 0, vy: 500, hs: 1 }; for (let k = 0; k < 30 && g.ph === 'play'; k++) A.step(g, 1 / 60); return [g.sc[1], A.gh(g, 0), A.gh(g, 1)]; };
    o.gateOff = edge(false); o.gateOn = edge(true);
    // две шайбы: вторая появляется, после гола снова одна
    a = A.make('pvp', 0, { sim: 0, bonus: false }); a.ph = 'play'; a.bon = { k: 'two', x: 100, y: 220, t: 7 }; A.take(a, 1, a.ps[0]); o.two = a.ps.length; a.m[1].x = a.m[1].tx = 40; a.ps[1].x = 160; a.ps[1].y = 30; a.ps[1].vy = -600; a.ps[1].vx = 0; for (i = 0; i < 20 && a.ph === 'play'; i++) A.step(a, 1 / 60); o.twoGoal = a.sc[0]; for (i = 0; i < 200 && a.ph !== 'play'; i++) A.step(a, 1 / 60); o.twoAfter = a.ps.length;
    // правило головы: пропустил, бита меньше; секунда на месте возвращает
    a = A.make('pvp', 0, { sim: 0, bonus: false }); a.ph = 'play'; a.m[0].x = a.m[0].tx = 40; a.ps[0] = { x: 160, y: 420, vx: 0, vy: 500, hs: -1 }; const r0 = A.R(a, 0); for (i = 0; i < 30 && a.ph === 'play'; i++) A.step(a, 1 / 60); o.heat = a.heat[0]; o.r = [r0, A.R(a, 0)]; a.m[0].id = 1; for (i = 0; i < 60 * 3; i++) A.step(a, 1 / 60); o.cool = a.heat[0]; o.r.push(A.R(a, 0));
    // бонусы для обоих в игре с другом: каждый берёт своё
    a = A.make('pvp', 0, { sim: 0 }); a.ph = 'play'; a.bon = { k: 'big', x: 100, y: 220, t: 7 }; A.take(a, 1, a.ps[0]); a.bon = { k: 'gate', x: 100, y: 220, t: 7 }; A.take(a, 0, a.ps[0]); o.both = [A.R(a, 1), A.R(a, 0), A.gh(a, 0), A.gh(a, 1), a.got.join(), a.bonOn];
    return o;
  });
  ck('«бита больше»: бита того, кто взял, растёт на 8 секунд и возвращается', unit.big[0] === 24 && unit.big[1] === 18 && unit.bigAfter === 18, JSON.stringify([unit.big, unit.bigAfter]));
  ck('«ворота уже»: свои ворота сужаются, шайба в край отскакивает', unit.gateOff[0] === 1 && unit.gateOn[0] === 0 && unit.gateOn[1] < unit.gateOff[1] && unit.gateOn[2] === unit.gateOff[2], JSON.stringify([unit.gateOff, unit.gateOn]));
  ck('«две шайбы»: на столе две, после гола снова одна', unit.two === 2 && unit.twoGoal === 1 && unit.twoAfter === 1, JSON.stringify([unit.two, unit.twoGoal, unit.twoAfter]));
  ck('правило головы: пропустил, бита меньше; секунда на месте возвращает', unit.heat > 0.3 && unit.r[1] < unit.r[0] && unit.cool === 0 && unit.r[2] === unit.r[0], JSON.stringify(unit.r));
  ck('игра с другом: бонусы включены и достаются обоим', unit.both[0] === 24 && unit.both[1] === 18 && unit.both[2] < unit.both[3] && unit.both[4] === '1,1' && unit.both[5] === true, JSON.stringify(unit.both));
  // ---------- 4. коронные удары по одному ----------
  const sg = await p.evaluate(() => {
    const A = window.__air2, out = [];
    for (let i = 0; i < A.rivals.length; i++) {
      const R = A.rivals[i], k = R.sig.k, a = A.make('ai', i, { sim: 0, bonus: false }), o = { k, warn: -1, fire: -1, left0: a.sig.left }; a.ph = 'play'; a.playT = 5; a.sig.next = 0;
      a.cfg = [a.cfg[0], { v: 0, gy: 30, gk: 0, err: 0, tick: 1, back: 0, push: 0, side: 0, zone: 0 }];
      const far = k === 'dash', px = 200, py = k === 'wall' ? 300 : 110; a.m[1].x = a.m[1].tx = far ? 60 : px; a.m[1].y = a.m[1].ty = far ? 40 : py - 30; a.m[0].x = a.m[0].tx = 28; a.m[0].y = a.m[0].ty = 412; a.ps[0] = { x: px, y: py, vx: 0, vy: 0, hs: -1 }; const p = a.ps[0];
      a.ev = e => { if (e === 'sigwarn') { o.warn = a.T; o.emo = a.emo.k; o.say = a.say && a.say.x === R.sg; o.show = a.sig.show > 0; } if (e === 'sig') { o.fire = a.T; o.fireStep = 1; } };
      for (let n = 0; n < 60 * 12; n++) {
        if (k === 'wall' && o.fire < 0) { p.x = px; p.y = py; p.vx = p.vy = 0; }
        A.step(a, 1 / 60);
        if (o.fireStep) { o.fireStep = 0; o.sp = Math.round(Math.hypot(p.vx, p.vy)); o.vx = Math.round(p.vx); o.vy = Math.round(p.vy); o.hot = p.hot; o.R = A.R(a, 1); o.gate = a.gate[1]; o.mal = Math.round(Math.hypot(a.m[1].x - p.x, a.m[1].y - p.y)); o.left1 = a.sig.left; if (k === 'gate') a.sig.next = 0; else a.sig.next = 0; }
        if (a.ph !== 'play') { o.goal = a.sc[1]; o.wb = a.lastWb; o.goalT = a.T; break; }
        if (k === 'wall' && o.fire > 0 && a.T - o.fire > 6.5) { o.Rafter = A.R(a, 1); break; }
      }
      o.n = a.sig.n; out.push(o);
    }
    // второй раз за матч у обычного соперника не бывает, у босса бывает ровно два
    const again = i => { const a = A.make('ai', i, { sim: 1, bonus: false }); for (let n = 0; n < 60 * 600 && a.ph !== 'end'; n++) { a.sig.next = 0; A.step(a, 1 / 60); } return a.sig.n; };
    const max = [0, 0]; for (let g = 0; g < 12; g++) { max[0] = Math.max(max[0], again(2)); max[1] = Math.max(max[1], again(5)); }
    // закрытый шлагбаум: шайба в ворота отскакивает
    const a = A.make('ai', 5, { sim: 0, bonus: false, sig: false }); a.ph = 'play'; a.gate[1] = 5; a.cfg = [a.cfg[0], { v: 0, gy: 30, gk: 0, err: 0, tick: 1, back: 0, push: 0, side: 0, zone: 0 }]; a.m[1].x = a.m[1].tx = 40; a.ps[0] = { x: 160, y: 60, vx: 0, vy: -500, hs: 0 }; for (let n = 0; n < 40 && a.ph === 'play'; n++) A.step(a, 1 / 60);
    return { out, max, shut: [a.sc[0], a.ps[0] ? a.ps[0].vy > 0 : false] };
  });
  const S = sg.out, nm = i => riv[i].name + ', «' + riv[i].sig.name + '»: ';
  for (let i = 0; i < S.length; i++) ck(nm(i) + 'перед ударом предупреждение на долю секунды (лицо, окрик, надпись)', S[i].warn >= 0 && S[i].fire - S[i].warn >= 0.4 && S[i].fire - S[i].warn <= 0.7 && S[i].emo === 'sig' && S[i].say && S[i].show, JSON.stringify([+(S[i].fire - S[i].warn).toFixed(2), S[i].emo]));
  ck(nm(0) + 'прямой и быстрый, в створ ворот', S[0].sp >= 800 && Math.abs(S[0].vx) < 5 && S[0].vy > 0 && S[0].goal === 1, JSON.stringify(S[0]));
  ck(nm(1) + 'бита шире на шесть секунд, потом как была', S[1].R === 27 && S[1].Rafter === 18, JSON.stringify([S[1].R, S[1].Rafter]));
  ck(nm(2) + 'самый быстрый удар на столе (быстрее обычного предела 720)', S[2].sp >= 900 && S[2].hot === 1 && S[2].goal === 1 && S[2].sp > Math.max(S[0].sp, S[3].sp, S[4].sp, S[5].sp), JSON.stringify(S[2]));
  ck(nm(3) + 'три отскока от бортов и в ворота', S[3].goal === 1 && S[3].wb === 3, 'отскоков ' + S[3].wb + ', гол ' + S[3].goal);
  ck(nm(4) + 'бита срывается к шайбе через полстола и бьёт', S[4].mal <= 45 && S[4].sp >= 800 && S[4].goal === 1, JSON.stringify(S[4]));
  ck(nm(5) + 'ворота босса закрыты на пять секунд, удар в угол', S[5].gate > 4 && S[5].sp >= 800 && S[5].goal === 1 && sg.shut[0] === 0 && sg.shut[1], JSON.stringify([S[5].gate, S[5].sp, sg.shut]));
  ck('коронный удар раз за матч, у босса два', S.slice(0, 5).every(o => o.left0 === 1 && o.left1 === 0) && S[5].left0 === 2 && S[5].left1 === 1 && sg.max[0] === 1 && sg.max[1] === 2, JSON.stringify(sg.max));
  // ---------- 5. суперудар, эмоции, болельщики, фильтр имён ----------
  const u2 = await p.evaluate(() => {
    const A = window.__air2, o = {}; let a, i, evs;
    const save = (a, s, v) => { a.ps[0] = { x: 160, y: s ? 110 : 330, vx: 0, vy: s ? -v : v, hs: 1 - s }; for (let n = 0; n < 30; n++) { A.step(a, 1 / 60); if (a.ps[0] && a.ps[0].hs === s) break; } for (let n = 0; n < 24; n++) { if (a.ps[0]) { a.ps[0].x = 160; a.ps[0].y = 220; a.ps[0].vx = a.ps[0].vy = 0; } A.step(a, 1 / 60); } };
    const mk = mode => { const g = A.make(mode, 0, { sim: 0, bonus: false, sig: false }); g.ph = 'play'; g.cfg = [g.cfg[0], { v: 0, gy: 70, gk: 0, err: 0, tick: 1, back: 0, push: 0, side: 0, zone: 0 }]; g.m[0].x = g.m[0].tx = 160; g.m[0].y = g.m[0].ty = 370; g.m[1].x = g.m[1].tx = 160; g.m[1].y = g.m[1].ty = 70; return g; };
    // заряд: пять отбитых подряд, слабый тычок не считается, пропущенная шайба сбрасывает
    a = mk('pvp'); evs = []; a.ev = k => evs.push(k); o.arm0 = A.arm(a, 0); save(a, 0, 120); o.weak = a.sup[0]; for (i = 0; i < 4; i++) save(a, 0, 420); o.four = a.sup[0]; o.ready4 = evs.includes('ready'); save(a, 0, 420); o.five = a.sup[0]; o.ready5 = evs.includes('ready'); save(a, 0, 420); o.cap = a.sup[0];
    for (i = 0; i < 5; i++) save(a, 1, 420); o.top = a.sup[1];
    // включил: следующий удар летит в угол быстрее обычного предела, заряд сгорает
    o.arm1 = A.arm(a, 0); o.armed = a.arm[0] > 0; a.m[1].x = a.m[1].tx = 40; a.ps[0] = { x: 160, y: 330, vx: 0, vy: 420, hs: 1 }; let hit = null; for (i = 0; i < 40; i++) { A.step(a, 1 / 60); if (!hit && a.ps[0] && a.ps[0].hs === 0) hit = { sp: Math.round(Math.hypot(a.ps[0].vx, a.ps[0].vy)), vy: a.ps[0].vy, hot: a.ps[0].hot }; if (a.ph !== 'play') break; }
    o.hit = hit; o.after = [a.sup[0], a.arm[0], a.supN[0], a.sc[0], evs.includes('super')];
    // не ударил за четыре секунды: заряд остаётся
    a = mk('pvp'); a.sup[0] = 5; A.arm(a, 0); a.ps[0] = { x: 160, y: 100, vx: 0, vy: 0, hs: -1 }; for (i = 0; i < 60 * 5; i++) { a.ps[0].x = 160; a.ps[0].y = 100; a.ps[0].vx = a.ps[0].vy = 0; A.step(a, 1 / 60); } o.keep = [a.sup[0], a.arm[0] <= 0];
    // пропустил: серия отбитых сброшена
    a = mk('pvp'); a.sup[0] = 4; a.m[0].x = a.m[0].tx = 40; a.ps[0] = { x: 160, y: 420, vx: 0, vy: 500, hs: 1 }; for (i = 0; i < 30 && a.ph === 'play'; i++) A.step(a, 1 / 60); o.reset = [a.sc[1], a.sup[0]];
    // соперник под управлением игры суперудар не копит
    a = mk('ai'); for (i = 0; i < 6; i++) save(a, 1, 420); o.bot = a.sup[1];
    // эмоции: гол соперника, гол игрока, сейв соперника, суперудар игрока, конец партии
    const R = A.rivals[0]; a = mk('ai'); a.m[0].x = a.m[0].tx = 40; a.ps[0] = { x: 160, y: 420, vx: 0, vy: 500, hs: 1 }; for (i = 0; i < 30 && a.ph === 'play'; i++) A.step(a, 1 / 60); o.joy = [a.emo.k, a.say && a.say.x === R.g1, !!a.cheer, a.cheer && a.cheer.w.length];
    a = mk('ai'); a.m[1].x = a.m[1].tx = 40; a.ps[0] = { x: 160, y: 20, vx: 0, vy: -500, hs: 0 }; for (i = 0; i < 30 && a.ph === 'play'; i++) A.step(a, 1 / 60); o.mad = [a.emo.k, a.say && a.say.x === R.g0, !!a.cheer];
    a = mk('ai'); a.m[1].y = a.m[1].ty = 40; a.ps[0] = { x: 160, y: 110, vx: 0, vy: -500, hs: 0 }; for (i = 0; i < 20; i++) { A.step(a, 1 / 60); if (a.emo.k === 'tease') break; } o.tease = [a.emo.k, a.say && a.say.x === R.sv];
    a = mk('ai'); a.sup[0] = 5; A.arm(a, 0); a.ps[0] = { x: 160, y: 330, vx: 0, vy: 420, hs: 1 }; for (i = 0; i < 20; i++) { A.step(a, 1 / 60); if (a.emo.k === 'wow') break; } o.wow = [a.emo.k, a.say && a.say.x === R.ps];
    a = mk('ai'); a.sc = [4, 0]; a.m[1].x = a.m[1].tx = 40; a.ps[0] = { x: 160, y: 20, vx: 0, vy: -500, hs: 0 }; for (i = 0; i < 200 && a.ph !== 'end'; i++) A.step(a, 1 / 60); o.sad = a.emo.k; a = mk('ai'); a.sc = [0, 4]; a.m[0].x = a.m[0].tx = 40; a.ps[0] = { x: 160, y: 420, vx: 0, vy: 500, hs: 1 }; for (i = 0; i < 200 && a.ph !== 'end'; i++) A.step(a, 1 / 60); o.glad = a.emo.k;
    // лица: восемь выражений у каждого разные, лица ребят разные
    const cv = document.createElement('canvas'); cv.width = 60; cv.height = 60; const E = ['norm', 'hot', 'joy', 'mad', 'tease', 'sig', 'wow', 'sad'], seen = new Set(); o.faces = []; A.rivals.forEach((r, n) => { const set = new Set(); E.forEach(e => { A.face(cv, n, e, 0.5); const d = cv.toDataURL(); set.add(d); seen.add(d); }); o.faces.push(set.size); }); o.faceAll = seen.size;
    // болельщики: остальные ребята, с боссом и с другом все пятеро. Нашумели: соседка, ребята притихли
    o.fans = [A.fans(A.make('ai', 2)).join(), A.fans(A.make('ai', 5)).join(), A.fans(A.make('pvp', null)).join()];
    a = mk('ai'); evs = []; a.ev = k => evs.push(k); a.noise = 5; a.m[0].x = a.m[0].tx = 40; a.ps[0] = { x: 160, y: 420, vx: 0, vy: 500, hs: 1 }; for (i = 0; i < 30 && a.ph === 'play'; i++) A.step(a, 1 / 60); o.sos = [!!a.sos, !!a.cheer, evs.includes('sos')]; for (i = 0; i < 60 * 2.3; i++) A.step(a, 1 / 60); o.sos.push(a.sos && a.sos.d <= 0, a.cheer === null, evs.includes('sos')); for (i = 0; i < 60 * 3; i++) A.step(a, 1 / 60); o.sos.push(a.sos === null);
    // фильтр имён
    o.badN = ['жопа', 'Ж0ПА', 'sh1t', 'дебил'].map(A.badName); o.goodN = ['МАША', 'Петя-2', 'ДЕД', 'YULA'].map(A.badName);
    return o;
  });
  ck('суперудар заряжается пятью отбитыми подряд, слабый тычок не в счёт', u2.arm0 === false && u2.weak === 0 && u2.four === 4 && !u2.ready4 && u2.five === 5 && u2.ready5 && u2.cap === 5, JSON.stringify([u2.weak, u2.four, u2.five, u2.cap]));
  ck('суперудар есть у обоих игроков в игре с другом', u2.top === 5, 'верхний: ' + u2.top);
  ck('включённый суперудар: следующий удар летит быстрее предела, заряд сгорает', u2.arm1 === true && u2.armed && u2.hit && u2.hit.sp >= 850 && u2.hit.vy < 0 && u2.hit.hot === 1 && u2.after[0] === 0 && u2.after[1] === 0 && u2.after[2] === 1 && u2.after[4], JSON.stringify([u2.hit, u2.after]));
  ck('суперудар не пропадает, если не успел ударить; пропущенный гол сбрасывает серию', u2.keep[0] === 5 && u2.keep[1] && u2.reset[0] === 1 && u2.reset[1] === 0, JSON.stringify([u2.keep, u2.reset]));
  ck('соперник под управлением игры суперудар не копит', u2.bot === 0, '');
  ck('лицо соперника: радуется голу, злится на пропущенный, дразнится после сейва, удивляется суперудару', u2.joy[0] === 'joy' && u2.joy[1] && u2.mad[0] === 'mad' && u2.mad[1] && u2.tease[0] === 'tease' && u2.tease[1] && u2.wow[0] === 'wow' && u2.wow[1], JSON.stringify([u2.joy, u2.mad, u2.tease, u2.wow]));
  ck('лицо в конце партии: грустит после поражения, радуется после победы', u2.sad === 'sad' && u2.glad === 'joy', u2.sad + ', ' + u2.glad);
  ck('лица нарисованы кодом: у каждого восемь разных выражений, все лица разные', u2.faces.every(n => n === 8) && u2.faceAll === 48, JSON.stringify(u2.faces) + ', всего ' + u2.faceAll);
  ck('болельщики: остальные четверо, с боссом и в игре с другом все пятеро', u2.fans[0] === '0,1,3,4' && u2.fans[1] === '0,1,2,3,4' && u2.fans[2] === '0,1,2,3,4', JSON.stringify(u2.fans));
  ck('болельщики кричат на гол двумя голосами', u2.joy[2] && u2.joy[3] === 2 && u2.mad[2], '');
  ck('нашумели: выглядывает соседка, ребята притихают, потом она уходит', u2.sos[0] && u2.sos[1] && !u2.sos[2] && u2.sos[3] && u2.sos[4] && u2.sos[5] && u2.sos[6], JSON.stringify(u2.sos));
  ck('фильтр имён ловит плохие слова и пропускает обычные', u2.badN.every(x => x === true) && u2.goodN.every(x => x === false), JSON.stringify([u2.badN, u2.goodN]));
  const stU = await p.evaluate(() => { const A = window.__air2, K = A.stickerKey, o = {}; const keep = localStorage.getItem(K);
    o.ids = A.stickers.map(s => s.id).join(); o.rare = A.stickers.filter(s => s.rare).map(s => s.id).join(); o.fmt = A.stickers.every(s => /^air_/.test(s.id) && s.name && s.bg && typeof s.d === 'function');
    const cv = document.createElement('canvas'); cv.width = 30; cv.height = 30; const set = new Set(); A.stickers.forEach(s => { A.sticker(cv, s.id); set.add(cv.toDataURL()); }); o.pics = set.size;
    localStorage.setItem(K, JSON.stringify(['valenok', 'r3_own'])); o.g1 = A.giveSticker('air_yula'); o.g2 = A.giveSticker('air_yula'); o.arr = localStorage.getItem(K);
    localStorage.setItem(K, '{"x":1}'); o.g3 = A.giveSticker('air_yula'); o.obj = localStorage.getItem(K); localStorage.setItem(K, 'не json'); o.g4 = A.giveSticker('air_yula'); o.junk = localStorage.getItem(K);
    localStorage.removeItem(K); o.g5 = A.giveSticker('air_super'); o.fresh = localStorage.getItem(K); if (keep == null) localStorage.removeItem(K); else localStorage.setItem(K, keep); return o; });
  ck('наклеек семь, id с префиксом air_, босс редкая, рисунки кодом все разные', stU.ids === 'air_shtanga,air_valenok,air_pushka,air_rikoshet,air_yula,air_boss,air_super' && stU.rare === 'air_boss' && stU.fmt && stU.pics === 7, stU.ids);
  ck('наклейка дописывается в общий ce_stickers, чужие id целы, повтор не пишется', stU.g1 === true && stU.g2 === false && stU.arr === '["valenok","r3_own","air_yula"]' && stU.g5 === true && stU.fresh === '["air_super"]', stU.arr);
  ck('чужой или битый ce_stickers модуль не затирает', stU.g3 === false && stU.obj === '{"x":1}' && stU.g4 === false && stU.junk === 'не json', '');
  // ---------- 6. живая песочница ----------
  await p.evaluate(() => { try { localStorage.setItem('ce_stickers', JSON.stringify(['valenok'])); } catch (e) {} });
  const stick = () => p.evaluate(() => { try { return JSON.parse(localStorage.getItem('ce_stickers')).join(); } catch (e) { return 'err'; } });
  const fitsOn = async (pg, n) => { const r = await pg.evaluate(() => { const bad = []; const W = innerWidth, H = innerHeight; document.querySelectorAll('#menu > *, .a2 button, .a2 h1, .a2 section, .a2-final, .a2 canvas, .a2-champ, .a2 input').forEach(e => { const q = e.getBoundingClientRect(); if (!q.width) return; if (q.left < -0.5 || q.right > W + 0.5) bad.push(e.className + ' вылез вбок'); if (e.scrollWidth > e.clientWidth + 1 && e.tagName !== 'CANVAS' && e.tagName !== 'INPUT') bad.push((e.className || e.tagName) + ' текст не влез'); });
      const m = document.getElementById('menu'); if (m && m.offsetParent && m.getBoundingClientRect().bottom > H + 0.5) bad.push('меню не влезло');
      const f = document.querySelector('.a2-foot'), bd = document.querySelector('.a2-body'); if (f && f.getBoundingClientRect().bottom > H + 0.5) bad.push('низ экрана обрезан'); if (bd && bd.scrollHeight > bd.clientHeight + 1) bad.push('экран не влез без прокрутки'); return bad; }); ck('экран «' + n + '» аккуратный: ничего не вылезает', r.length === 0, r.join('; ')); };
  const fits = n => fitsOn(p, n);
  const backOk = async (pg, n) => { const r = await pg.evaluate(() => { const a = document.getElementById('back'), s = getComputedStyle(a), q = a.getBoundingClientRect(); return [a.getAttribute('href'), s.position, s.right, s.top, Math.round(q.width), Math.round(q.height), a.textContent, s.display]; }); ck('кнопка-ссылка «← ДВОР» на dvor.html справа сверху (' + n + ')', r[0] === 'dvor.html' && r[1] === 'fixed' && r[2] === '8px' && r[3] === '8px' && r[4] >= 44 && r[5] >= 30 && r[6].includes('ДВОР') && r[7] !== 'none', JSON.stringify(r)); };
  await shot('air2-0-menu'); await fits('песочница'); await backOk(p, 'меню');
  await p.click('#go'); await p.waitForTimeout(250); await shot('air2-1-ladder'); await fits('лестница');
  ck('лестница: открыт только первый соперник, босс спрятан', await p.evaluate(() => document.querySelectorAll('.a2-riv[data-a2]').length === 1 && document.querySelectorAll('.a2-riv[disabled]').length === 5 && !!document.querySelector('.a2-riv[data-boss]') && !document.querySelector('.a2').innerText.includes('ШЛАГБАУМ')), '');
  await p.click('.a2-btn'); await p.waitForTimeout(250); const rt = await p.innerText('.a2'); ck('перед первой игрой показаны правило головы, бонусы, суперудар и бита над пальцем', rt.includes('ГОЛОВА') && rt.includes('БОНУСЫ') && rt.includes('СУПЕРУДАР') && rt.includes('выше пальца') && rt.includes('коронный'), ''); await shot('air2-2-rule'); await fits('правило');
  await p.click('.a2-btn'); await p.waitForTimeout(700); await shot('air2-3-table-start');
  const stOn = pg => pg.evaluate(() => { const a = window.__run.state(); return a && { ph: a.ph, sc: a.sc, heat: a.heat, riv: a.riv, mode: a.mode, sup: a.sup, arm: a.arm, wins: a.wins, names: a.names }; }); const st = () => stOn(p);
  ck('стол открыт, соперник Штанга', (await st()).riv === 0 && (await p.evaluate(() => window.__run.view())) === 'table', '');
  // геометрия стола: подъезд сверху, пол для пальца снизу, кнопки не лежат на льду
  const geoOn = pg => pg.evaluate(() => { const a = window.__run.state(), c = document.querySelector('.a2 canvas').getBoundingClientRect(), e = document.querySelector('.a2-exit').getBoundingClientRect(), bk = document.getElementById('back').getBoundingClientRect(), k = c.width / 320;
    return { k, vt: a.vt, vb: a.vb, off: a.offPx, top: c.top + a.vt * k, bot: c.top + (a.vt + 440) * k, cTop: c.top, cBot: c.bottom, cL: c.left, cW: c.width, exit: [e.left, e.top, e.right, e.bottom], back: [bk.left, bk.top, bk.right, bk.bottom], W: innerWidth, H: innerHeight }; });
  const geoCk = (g, n) => { ck('стол целиком на экране, над ним подъезд, под ним пол для пальца (' + n + ')', g.cTop >= -0.5 && g.cBot <= g.H + 0.5 && g.cL >= -0.5 && g.cL + g.cW <= g.W + 0.5 && g.vt >= 72 && g.H - g.bot >= g.off - 28 * g.k - 0.5, JSON.stringify({ k: +g.k.toFixed(3), vt: g.vt, vb: g.vb, pod: Math.round(g.H - g.bot) }));
    ck('кнопки «выйти» (слева сверху) и «← ДВОР» (справа сверху) не лежат на льду (' + n + ')', g.exit[3] <= g.top + 0.5 && g.back[3] <= g.top + 0.5 && g.exit[2] < g.back[0] && g.exit[0] < 20 && g.back[2] > g.W - 20, JSON.stringify([g.exit.map(Math.round), g.back.map(Math.round), Math.round(g.top)])); };
  const g1 = await geoOn(p); geoCk(g1, '390x844'); await backOk(p, 'стол');
  await p.waitForTimeout(1300);
  // ---------- 7. бита не под пальцем: эмуляция касаний ----------
  const cdp = await c.newCDPSession(p); const touch = (cd, type, pts) => cd.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(q => ({ x: q[0], y: q[1], id: q[2] || 1 })) });
  const malOn = (pg, s) => pg.evaluate(s => { const A = window.__air2, a = window.__run.state(), c = document.querySelector('.a2 canvas').getBoundingClientRect(), k = c.width / 320, m = a.m[s]; return { x: c.left + m.x * k, y: c.top + (a.vt + m.y) * k, r: A.R(a, s) * k, ly: m.y, lx: m.x, id: m.id }; }, s);
  const fingerMark = (pg, pts) => pg.evaluate(pts => { document.querySelectorAll('.t-finger').forEach(e => e.remove()); pts.forEach(q => { const d = document.createElement('div'); d.className = 't-finger'; d.style.cssText = 'position:fixed;z-index:99;left:' + (q[0] - 24) + 'px;top:' + (q[1] - 24) + 'px;width:48px;height:60px;border-radius:24px;background:rgba(232,183,150,.8);box-shadow:0 0 0 2px #181425;pointer-events:none'; document.body.appendChild(d); }); }, pts);
  const offTest = async (pg, cd, g, n, shotName) => {
    await pg.evaluate(() => { const a = window.__run.state(); a.cfg = [a.cfg[0], { v: 0, gy: 60, gk: 0, err: 0, tick: 1, back: 0, push: 0, side: 0, zone: 0 }]; a.ps = [{ x: 60, y: 60, vx: 0, vy: 0, hs: -1 }]; a.ph = 'play'; a.sig.left = 0; a.bonT = 99; a.bon = null; });
    const fx = g.cL + g.cW * 0.5, fy = g.top + 340 * g.k; await touch(cd, 'touchStart', [[fx, fy]]); await pg.waitForTimeout(350); const m = await malOn(pg, 0), gap = fy - m.y;
    ck('бита стоит над пальцем со смещением 50-70 px к центру стола (' + n + ')', Math.abs(m.x - fx) < 2 && gap >= 50 && gap <= 70 && Math.abs(gap - g.off) < 2, 'смещение ' + gap.toFixed(1) + ' px, бита ' + (2 * m.r).toFixed(0) + ' px');
    ck('бита видна над пальцем целиком: её низ выше точки касания (' + n + ')', m.y + m.r < fy - 20, 'низ биты на ' + (fy - m.y - m.r).toFixed(1) + ' px выше пальца');
    const pix = await pg.evaluate(q => { const c = document.querySelector('.a2 canvas'), r = c.getBoundingClientRect(), x = c.getContext('2d'), f = c.width / r.width, at = (px, py) => Array.from(x.getImageData(Math.round((px - r.left) * f), Math.round((py - r.top) * f), 1, 1).data.slice(0, 3)).join(); const set = new Set(); for (let dx = -8; dx <= 8; dx += 2) for (let dy = -8; dy <= 8; dy += 2) set.add(at(q[0] + dx, q[1] + dy)); return [set.size, set.has('228,59,68')]; }, [m.x, m.y]);
    ck('на этом месте нарисована красная бита игрока (' + n + ')', pix[0] >= 3 && pix[1], JSON.stringify(pix));
    if (shotName) { await fingerMark(pg, [[fx, fy]]); await pg.waitForTimeout(80); await shot(shotName, pg); await fingerMark(pg, []); }
    // отклик: палец уехал на 100 px, бита догнала за пятую долю секунды и держит то же смещение
    await touch(cd, 'touchMove', [[fx + 100, fy - 40]]); await pg.waitForTimeout(200); const m2 = await malOn(pg, 0);
    ck('отклик быстрый и точный: бита догоняет палец за 0.2 с, смещение то же (' + n + ')', Math.abs(m2.x - (fx + 100)) < 2 && Math.abs((fy - 40 - m2.y) - gap) < 2, JSON.stringify([Math.round(m2.x - fx - 100), +(fy - 40 - m2.y).toFixed(1)]));
    // палец под столом: бита доходит до своих ворот
    await touch(cd, 'touchMove', [[fx, Math.min(g.H - 2, g.bot + g.off)]]); await pg.waitForTimeout(350); const m3 = await malOn(pg, 0);
    ck('палец уходит на пол под столом: бита доходит до своих ворот (' + n + ')', Math.abs(m3.ly - (440 - 10 - 18)) < 0.6, 'бита на ' + m3.ly.toFixed(1) + ' из 412');
    // палец далеко на чужой половине: бита не выходит за свою
    await touch(cd, 'touchMove', [[fx, g.top + 80 * g.k]]); await pg.waitForTimeout(450); const m4 = await malOn(pg, 0);
    ck('бита не выходит за свою половину (' + n + ')', Math.abs(m4.ly - (220 + 18)) < 0.6, 'бита на ' + m4.ly.toFixed(1) + ', граница 238');
    await touch(cd, 'touchEnd', []); await pg.waitForTimeout(60);
  };
  await offTest(p, cdp, g1, '390x844', 'air2-4-bita-nad-palcem');
  // суперудар одним жестом: два быстрых тапа, или тап вторым пальцем
  const tapXY = [g1.cL + g1.cW * 0.5, g1.top + 360 * g1.k];
  await p.evaluate(() => { const a = window.__run.state(); a.sup[0] = 5; a.arm[0] = 0; }); await touch(cdp, 'touchStart', [tapXY]); await p.waitForTimeout(500); const one = (await st()).arm[0];
  await touch(cdp, 'touchEnd', []); await p.waitForTimeout(60); await touch(cdp, 'touchStart', [tapXY]); await p.waitForTimeout(60); await touch(cdp, 'touchEnd', []); await p.waitForTimeout(60); await touch(cdp, 'touchStart', [tapXY]); await p.waitForTimeout(80); const dbl = (await st()).arm[0]; await touch(cdp, 'touchEnd', []);
  ck('суперудар включается двумя быстрыми тапами, а одно касание его не включает', one <= 0 && dbl > 0, JSON.stringify([one, dbl]));
  await p.waitForTimeout(450); await p.evaluate(() => { const a = window.__run.state(); a.sup[0] = 5; a.arm[0] = 0; }); await touch(cdp, 'touchStart', [tapXY]); await p.waitForTimeout(450); await touch(cdp, 'touchStart', [tapXY, [tapXY[0] + 90, tapXY[1] + 20, 2]]); await p.waitForTimeout(80); const sec = (await st()).arm[0]; await touch(cdp, 'touchEnd', []);
  ck('суперудар включается и тапом второго пальца', sec > 0, String(sec));
  await p.evaluate(() => { const a = window.__run.state(); a.sup[0] = 0; a.arm[0] = 0; });
  // стол с бонусом, коронным, болельщиками, репликой: для снимка
  await p.evaluate(() => { const a = window.__run.state(), R = window.__air2.rivals[0]; a.bon = { k: 'gate', x: 236, y: 220, t: 6 }; a.big[0] = 7; a.nar[1] = 9; a.heat[1] = 0.7; a.two = 9; a.ps = [{ x: 150, y: 120, vx: 0, vy: 0, hs: -1 }, { x: 90, y: 300, vx: 30, vy: -20, hs: -1 }]; a.say = { x: R.sg, t: 1.5 }; a.emo = { k: 'sig', t: 1.5 }; a.sig.left = 1; a.sig.t = 0.5; a.sig.p = a.ps[0]; a.sig.show = 1.4; a.sup[0] = 5; a.cheer = { t: 1.5, who: 0, w: [[0, 'ГОЛ!'], [2, 'КРАСАВА!']] }; a.note = null; });
  await p.waitForTimeout(150); await shot('air2-5-table-koronny');
  await p.evaluate(() => { const a = window.__run.state(); a.sig.t = 0; a.sig.show = 0; a.sig.left = 0; a.sos = { d: 0, t: 2, n: 1 }; a.cheer = null; a.emo = { k: 'tease', t: 2 }; a.say = { x: window.__air2.rivals[0].sv, t: 2 }; a.arm[0] = 3; }); await p.waitForTimeout(150); await shot('air2-6-table-sosedka');
  await p.evaluate(() => { const a = window.__run.state(); a.ps.length = 1; a.two = 0; a.bon = null; a.big[0] = 0; a.nar[1] = 0; a.heat[1] = 0; a.sos = null; a.sup[0] = 0; a.arm[0] = 0; a.ph = 'play'; a.ps[0] = { x: 160, y: 420, vx: 0, vy: 500, hs: -1 }; a.m[0].tx = 40; a.m[0].x = 40; });
  await p.waitForTimeout(700); const h1 = await st(); ck('пропустил: счёт соперника +1, голова нагрелась', h1.sc[1] === 1 && h1.heat[0] > 0.3, JSON.stringify(h1));
  const box = { x: g1.cL, y: g1.top, width: g1.cW, height: 440 * g1.k };
  await touch(cdp, 'touchStart', [[box.x + box.width * 0.3, box.y + box.height * 0.8]]); await p.waitForTimeout(2800);
  const h2 = await st(); ck('палец на месте дольше секунды: голова остыла', h2.heat[0] < h1.heat[0] - 0.2, h1.heat[0].toFixed(2) + ' -> ' + h2.heat[0].toFixed(2)); await touch(cdp, 'touchEnd', []);
  // победа и поражение
  const finishOn = async (pg, win) => { await pg.evaluate(w => { const a = window.__run.state(); a.sc = w ? [4, 0] : [0, 4]; a.ph = 'play'; a.bon = null; a.sig.left = 0; a.sig.t = 0; a.gate = [0, 0]; a.ps = [{ x: 160, y: w ? 20 : 420, vx: 0, vy: w ? -600 : 600, hs: -1 }]; a.m[w ? 1 : 0].x = a.m[w ? 1 : 0].tx = 40; a.m[w ? 1 : 0].id = null; a.cfg = [a.cfg[0], { v: 0, gy: 60, gk: 0, err: 0, tick: 1, back: 0, push: 0, side: 0, zone: 0 }]; }, win); await pg.waitForFunction(() => { const a = window.__run.state(); return a && a.ph === 'end' && a.t <= 0; }, null, { timeout: 6000 }); };
  const finish = w => finishOn(p, w); const tapMid = async (pg, bx) => { await pg.touchscreen.tap(bx.x + bx.width / 2, bx.y + bx.height / 2); await pg.waitForTimeout(250); };
  await finish(false); await shot('air2-7-table-end'); await tapMid(p, box);
  let SV = await p.evaluate(() => window.__sandbox.S.air2); ck('проиграл Штанге: лестница на месте, серия побед ноль', SV.beat === 0 && SV.streak === 0 && SV.n === 1, JSON.stringify(SV)); await shot('air2-8-end-lose'); await fits('итог, поражение');
  const names = riv.map(r => r.name);
  for (let i = 0; i < 5; i++) {
    await p.click('.a2-btn'); await p.waitForTimeout(1800); const s0 = await st(); ck('на столе ' + names[i], s0 && s0.riv === i, JSON.stringify(s0));
    if (i === 3) { await p.evaluate(() => { const a = window.__run.state(); a.say = { x: window.__air2.rivals[3].hi, t: 1.5 }; }); await p.waitForTimeout(120); await shot('air2-9-table-rikoshet'); }
    await finish(true); await tapMid(p, box);
    if (i === 0) { await shot('air2-10-end-win'); await fits('итог, победа'); ck('первая победа над Штангой: наклейка в альбоме и на экране итога', (await stick()) === 'valenok,air_shtanga' && (await p.innerText('.a2-st')).includes('СУМКА ШТАНГИ') && (await p.evaluate(() => window.__last.stickers.join())) === 'air_shtanga' && await p.evaluate(() => { const c = document.querySelector('.a2-st canvas'); return c.getContext('2d').getImageData(15, 15, 1, 1).data[3] === 255; }), await stick()); }
  }
  ck('наклейки за всех пятерых, по одной', (await stick()) === 'valenok,air_shtanga,air_valenok,air_pushka,air_rikoshet,air_yula', await stick());
  SV = await p.evaluate(() => window.__sandbox.S.air2); ck('победил всех пятерых: чемпион подъезда, рекорд побед подряд 5', SV.beat === 5 && SV.champ === 1 && SV.best === 5 && SV.streak === 5 && !SV.boss, JSON.stringify(SV));
  ck('на экране итога есть отметка чемпиона и вызов босса', (await p.innerText('.a2')).includes('ЧЕМПИОН ПОДЪЕЗДА') && (await p.innerText('.a2-btn')).includes('ШЛАГБАУМ'), ''); await shot('air2-11-champion'); await fits('чемпион');
  let last = await p.evaluate(() => window.__last); ck('результат партии отдан наружу', last && last.champ === true && last.win === true && last.rival === 'yula' && last.sc[0] === 5 && last.boss === false && last.title === 'ЧЕМПИОН ПОДЪЕЗДА', JSON.stringify(last));
  await p.click('[data-a2="ladder"]'); await p.waitForTimeout(250); await shot('air2-12-ladder-champ'); await fits('лестница чемпиона');
  ck('у чемпиона открыты все соперники, есть звезда и появился секретный босс', await p.evaluate(() => document.querySelectorAll('.a2-riv[data-a2]').length === 6 && !!document.querySelector('.a2-champ') && !!document.querySelector('.a2-riv.is-boss') && document.querySelector('.a2-riv.is-boss').innerText.includes('ШЛАГБАУМ')), '');
  // ---------- 8. секретный босс ----------
  await p.click('.a2-riv.is-boss'); await p.waitForTimeout(1900); const sb = await st(); ck('на столе босс Шлагбаум, болеют все пятеро', sb && sb.riv === 5 && await p.evaluate(() => window.__air2.fans(window.__run.state()).length === 5 && window.__run.state().sig.left === 2), JSON.stringify(sb));
  await p.evaluate(() => { const a = window.__run.state(); a.gate[1] = 4; a.emo = { k: 'joy', t: 2 }; a.say = { x: window.__air2.rivals[5].g1, t: 2 }; a.ph = 'play'; }); await p.waitForTimeout(150); await shot('air2-13-boss');
  await finish(false); await tapMid(p, box); SV = await p.evaluate(() => window.__sandbox.S.air2); const ls0 = await p.evaluate(k => { try { return localStorage.getItem(k); } catch (e) { return 'err'; } }, 'ce-air2-boss');
  ck('проиграл боссу: титула нет, чемпион остаётся, можно взять реванш', !SV.boss && SV.champ === 1 && SV.beat === 5 && ls0 === null && (await p.innerText('.a2-btn')).includes('РЕВАНШ'), JSON.stringify(SV)); await fits('итог, поражение от босса');
  await p.click('.a2-btn'); await p.waitForTimeout(1800); await finish(true); await tapMid(p, box); SV = await p.evaluate(() => window.__sandbox.S.air2); last = await p.evaluate(() => window.__last);
  const ls1 = await p.evaluate(k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, 'ce-air2-boss');
  ck('победил босса: титул «хозяин подъезда» и запись в localStorage', SV.boss === 1 && ls1 && ls1.n === 1 && ls1.title === 'ХОЗЯИН ПОДЪЕЗДА' && ls1.at > 0 && last.boss === true && last.title === 'ХОЗЯИН ПОДЪЕЗДА' && last.rival === 'shlagbaum', JSON.stringify([SV.boss, ls1]));
  ck('за босса редкая наклейка', (await stick()).endsWith(',air_boss') && (await p.innerText('.a2-st')).includes('РЕДКАЯ НАКЛЕЙКА') && last.stickers.join() === 'air_boss', await stick());
  ck('на экране итога особый титул', (await p.innerText('.a2')).includes('ТЫ ХОЗЯИН ПОДЪЕЗДА') && !!(await p.$('.a2-champ--boss')), ''); await shot('air2-14-boss-win'); await fits('итог, победа над боссом');
  await p.click('[data-a2="ladder"]'); await p.waitForTimeout(250); ck('на лестнице титул хозяина, босс отмечен побеждённым', await p.evaluate(() => document.querySelector('.a2-champ--boss').innerText.includes('ХОЗЯИН ПОДЪЕЗДА') && document.querySelector('.a2-riv.is-boss em').innerText.includes('ПОБЕЖДЁН')), ''); await shot('air2-15-ladder-boss'); await fits('лестница хозяина');
  await p.click('.a2-riv[data-r="0"]'); await p.waitForTimeout(1900); await p.evaluate(() => { const a = window.__run.state(); a.cfg = [a.cfg[0], { v: 0, gy: 60, gk: 0, err: 0, tick: 1, back: 0, push: 0, side: 0, zone: 0 }]; a.sig.left = 0; a.ph = 'play'; a.sup[0] = 5; window.__air2.arm(a, 0); a.m[0].x = a.m[0].tx = 160; a.m[0].y = a.m[0].ty = 370; a.ps = [{ x: 160, y: 330, vx: 0, vy: 420, hs: 1 }]; });
  await p.waitForTimeout(400); const afterSup = await stick(); await finish(true); await tapMid(p, box); last = await p.evaluate(() => window.__last);
  ck('первый суперудар: наклейка сразу; повторная победа над Штангой новой наклейки не даёт', afterSup.endsWith(',air_boss,air_super') && (await stick()) === afterSup && last.stickers.join() === 'air_super' && last.sup[0] === 1 && (await p.innerText('.a2-st')).includes('СУПЕРУДАР'), await stick()); await shot('air2-15b-sticker'); await fits('итог с наклейкой');
  await p.reload(); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(250);
  ck('после перезагрузки титул и рекорд на месте', (await p.innerText('#champ')).includes('ХОЗЯИН ПОДЪЕЗДА') && (await p.innerText('#best')).trim() === '5' && (await p.innerText('#beat')).includes('5 ИЗ 5'), await p.innerText('#champ'));
  // ---------- 9. игра с другом: имена, матч до трёх побед ----------
  await p.click('#pvp'); await p.waitForTimeout(250); ck('игра с другом начинается с имён', (await p.evaluate(() => window.__run.view())) === 'names' && (await p.$$('.a2-in input')).length === 2, ''); await fits('имена');
  await p.fill('.a2-in input[data-n="0"]', 'жопа'); await p.fill('.a2-in input[data-n="1"]', 'Петя'); await p.click('.a2-btn'); await p.waitForTimeout(150);
  ck('плохое имя не проходит: поле очищено, подсказка красная', (await p.evaluate(() => window.__run.view())) === 'names' && (await p.inputValue('.a2-in input[data-n="0"]')) === '' && !!(await p.$('.a2-bad')) && (await p.innerText('.a2-bad')).includes('не подойдёт'), ''); await shot('air2-16-names-bad');
  await p.fill('.a2-in input[data-n="0"]', 'Петя'); await p.click('.a2-btn'); await p.waitForTimeout(150); ck('одинаковые имена не проходят', (await p.evaluate(() => window.__run.view())) === 'names' && (await p.innerText('.a2-bad')).includes('разные'), '');
  await p.fill('.a2-in input[data-n="0"]', 'Маша!!<b>'); await p.waitForTimeout(80); ck('в имени остаются только буквы, цифры, пробел и дефис', (await p.inputValue('.a2-in input[data-n="0"]')) === 'Машаb', await p.inputValue('.a2-in input[data-n="0"]'));
  await p.fill('.a2-in input[data-n="0"]', 'Маша'); await shot('air2-17-names'); await p.click('.a2-btn'); await p.waitForTimeout(1900);
  const s1 = await st(); ck('стол с другом: имена игроков и счёт матча 0:0', s1 && s1.mode === 'pvp' && s1.names.join() === 'МАША,ПЕТЯ' && s1.wins.join() === '0,0', JSON.stringify(s1));
  const g2 = await geoOn(p), fx0 = g2.cL + g2.cW * 0.3, fy0 = g2.top + 350 * g2.k, fx1 = g2.cL + g2.cW * 0.7, fy1 = g2.top + 90 * g2.k;
  await p.evaluate(() => { const a = window.__run.state(); a.ps = [{ x: 160, y: 220, vx: 0, vy: 0, hs: -1 }]; a.bonT = 99; });
  await touch(cdp, 'touchStart', [[fx0, fy0, 1], [fx1, fy1, 2]]); await p.waitForTimeout(350); const mb = await malOn(p, 0), mt = await malOn(p, 1);
  ck('два пальца ведут две биты одновременно', mb.id != null && mt.id != null && Math.abs(mb.x - fx0) < 2 && Math.abs(mt.x - fx1) < 2, JSON.stringify([Math.round(mb.lx), Math.round(mt.lx)]));
  ck('у нижнего игрока бита выше пальца, у верхнего ниже пальца: обе к центру стола на 50-70 px', fy0 - mb.y >= 50 && fy0 - mb.y <= 70 && mt.y - fy1 >= 50 && mt.y - fy1 <= 70 && mt.y - mt.r > fy1 + 20, 'нижний ' + (fy0 - mb.y).toFixed(1) + ', верхний ' + (mt.y - fy1).toFixed(1));
  await p.evaluate(() => { const a = window.__run.state(); a.bon = { k: 'two', x: 90, y: 220, t: 6 }; a.note = { k: 'gate', s: 1, t: 1.5 }; a.nar[1] = 8; a.big[1] = 5; a.big[0] = 6; a.heat[0] = 0.5; a.sup[1] = 5; a.sup[0] = 3; a.cheer = { t: 1.5, who: 1, w: [[0, 'ГОЛ!'], [3, 'УРА!']] }; });
  await fingerMark(p, [[fx0, fy0], [fx1, fy1 - 12]]); await p.waitForTimeout(150); await shot('air2-18-pvp'); await fingerMark(p, []);
  // верхний палец уходит в подъезд над столом: бита доходит до своих ворот
  await touch(cdp, 'touchMove', [[fx0, fy0, 1], [fx1, Math.max(2, g2.top - g2.off), 2]]); await p.waitForTimeout(350); const mt2 = await malOn(p, 1); ck('верхний палец уходит за стол: бита доходит до своих ворот и не выходит за свою половину', Math.abs(mt2.ly - 28 - 6) < 0.6 || Math.abs(mt2.ly - 28) < 0.6, 'бита на ' + mt2.ly.toFixed(1));
  await touch(cdp, 'touchEnd', []); await p.waitForTimeout(80);
  // суперудар верхнего: два тапа на его половине
  await p.evaluate(() => { const a = window.__run.state(); a.big[1] = 0; a.big[0] = 0; a.sup[1] = 5; a.arm = [0, 0]; }); await p.waitForTimeout(400); await touch(cdp, 'touchStart', [[fx1, fy1, 2]]); await p.waitForTimeout(60); await touch(cdp, 'touchEnd', []); await p.waitForTimeout(60); await touch(cdp, 'touchStart', [[fx1, fy1, 2]]); await p.waitForTimeout(80); const ap = (await st()).arm; await touch(cdp, 'touchEnd', []);
  ck('верхний игрок включает свой суперудар двумя тапами на своей половине', ap[1] > 0 && ap[0] <= 0, JSON.stringify(ap));
  const box2 = { x: g2.cL, y: g2.top, width: g2.cW, height: 440 * g2.k };
  await finish(true); await tapMid(p, box2); let tx1 = await p.innerText('.a2'); last = await p.evaluate(() => window.__last);
  ck('партия за Машей: счёт матча 1:0, дальше следующая партия', tx1.includes('МАША берёт партию') && (await p.innerText('[data-ser]')).trim() === '1 : 0' && (await p.innerText('.a2-btn')).includes('СЛЕДУЮЩАЯ ПАРТИЯ') && last.series.join() === '1,0' && last.over === false && last.names.join() === 'МАША,ПЕТЯ', JSON.stringify(last)); await shot('air2-19-pvp-game'); await fits('итог партии с другом');
  await p.click('.a2-btn'); await p.waitForTimeout(1800); ck('вторая партия: счёт матча виден на столе', (await st()).wins.join() === '1,0', ''); await finish(false); await tapMid(p, box2);
  await p.click('.a2-btn'); await p.waitForTimeout(1800); await finish(true); await tapMid(p, box2); ck('после трёх партий матч ещё идёт (2:1)', (await p.innerText('[data-ser]')).trim() === '2 : 1' && (await p.innerText('.a2-btn')).includes('СЛЕДУЮЩАЯ ПАРТИЯ'), '');
  await p.click('.a2-btn'); await p.waitForTimeout(1800); await finish(true); await tapMid(p, box2); tx1 = await p.innerText('.a2'); last = await p.evaluate(() => window.__last);
  ck('три победы: Маша выигрывает матч 3:1', tx1.includes('МАША выигрывает матч') && (await p.innerText('[data-ser]')).trim() === '3 : 1' && last.series.join() === '3,1' && last.over === true && (await p.innerText('.a2-btn')).includes('НОВЫЙ МАТЧ'), JSON.stringify(last.series)); await shot('air2-20-pvp-match'); await fits('итог матча с другом');
  await p.click('.a2-btn'); await p.waitForTimeout(1800); ck('новый матч начинается со счёта 0:0, имена те же', (await st()).wins.join() === '0,0' && (await st()).names.join() === 'МАША,ПЕТЯ', '');
  // выход со стола: два нажатия
  await p.click('.a2-exit'); await p.waitForTimeout(150); const ask = await p.evaluate(() => [window.__run.view(), document.querySelector('.a2-exit').textContent, document.body.classList.contains('play')]);
  await p.click('.a2-exit'); await p.waitForTimeout(200); ck('выход со стола двумя нажатиями: первое спрашивает, второе возвращает в песочницу', ask[0] === 'table' && ask[1] === 'ТОЧНО?' && ask[2] && !(await p.evaluate(() => document.body.classList.contains('play'))), JSON.stringify(ask));
  await c.close();
  // ---------- 10. английский ----------
  const [ce, pe] = await open(390, 844, '?lang=en'); const cyr = async n => { const t = await pe.evaluate(() => document.body.innerText); const m = t.match(/[А-Яа-яЁё]+/g); ck('английский, экран «' + n + '»: русских слов нет', !m, m ? m.slice(0, 6).join(' ') : ''); };
  await cyr('песочница'); await fitsOn(pe, 'песочница, английский'); await pe.evaluate(() => { const S = window.__sandbox.S; S.air2.beat = 5; S.air2.champ = 1; }); await pe.click('#go'); await pe.waitForTimeout(250); await cyr('лестница'); await fitsOn(pe, 'лестница, английский'); await shot('air2-21-en-ladder', pe);
  await pe.click('[data-a2="rule"]'); await pe.waitForTimeout(200); await cyr('правила'); await fitsOn(pe, 'правила, английский'); await pe.click('.a2-btn'); await pe.waitForTimeout(200);
  for (const i of [0, 1, 2, 3, 4, 5]) { await pe.evaluate(i => window.__run.open('ai', i), i); await pe.waitForTimeout(500); await pe.evaluate(i => { const a = window.__run.state(), R = window.__air2.rivals[i]; a.ph = 'play'; a.say = { x: [R.sg, R.sv, R.ps, R.g1, R.g0, R.hi][i], t: 1 }; a.sig.show = 1; a.cheer = { t: 1, who: i % 2, w: [[0, window.__air2.fanWords.g[i % 4]], [1, window.__air2.fanWords.o[i % 4]]] }; a.sos = { d: 0, t: 1, n: i % 3 }; a.big[0] = 3; a.nar[1] = 3; a.wall[1] = i === 1 ? 3 : 0; a.sup[0] = 5; a.arm[0] = i % 2; a.note = { k: ['two', 'big', 'gate', 'sup', 'big', 'gate'][i], s: i % 2, t: 1 }; }, i); await pe.waitForTimeout(250); if (i === 5) await shot('air2-22-en-boss', pe); }
  const ge = await geoOn(pe); await finishOn(pe, true); await tapMid(pe, { x: ge.cL, y: ge.top, width: ge.cW, height: 440 * ge.k }); await cyr('итог, босс'); await fitsOn(pe, 'итог, английский');
  await pe.click('[data-a2="ladder"]'); await pe.waitForTimeout(200); await pe.click('[data-a2="pvp"]'); await pe.waitForTimeout(200); await cyr('имена'); await pe.click('.a2-btn'); await pe.waitForTimeout(700); const se = await stOn(pe); await finishOn(pe, false); await pe.waitForTimeout(100); await tapMid(pe, { x: ge.cL, y: ge.top, width: ge.cW, height: 440 * ge.k }); await cyr('итог партии с другом');
  const miss = await pe.evaluate(() => window.__air2.miss); ck('английский: у каждой надписи модуля есть перевод', miss.length === 0 && se.names.join() === 'КРАСНЫЙ,СИНИЙ', miss.join(' | '));
  await ce.close();
  // ---------- 11. экран 360x640 ----------
  const [c2, p2] = await open(360, 640); const cdp2 = await c2.newCDPSession(p2);
  await shot('air2-23-360-menu', p2); await fitsOn(p2, 'песочница 360x640'); await backOk(p2, '360x640');
  await p2.evaluate(() => { const S = window.__sandbox.S; S.air2.beat = 5; S.air2.champ = 1; }); await p2.click('#go'); await p2.waitForTimeout(250); await fitsOn(p2, 'лестница чемпиона 360x640'); await shot('air2-24-360-ladder', p2);
  await p2.click('.a2-btn'); await p2.waitForTimeout(250); await fitsOn(p2, 'правило 360x640'); await shot('air2-25-360-rule', p2); await p2.click('.a2-btn'); await p2.waitForTimeout(2000);
  const g3 = await geoOn(p2); geoCk(g3, '360x640'); ck('360x640: на столе босс', (await stOn(p2)).riv === 5, '');
  await offTest(p2, cdp2, g3, '360x640', 'air2-26-360-bita-nad-palcem');
  await p2.evaluate(() => { const a = window.__run.state(), R = window.__air2.rivals[5]; a.sig.left = 0; a.ps = [{ x: 170, y: 120, vx: 0, vy: 0, hs: -1 }]; a.say = { x: R.sg, t: 1.5 }; a.emo = { k: 'sig', t: 1.5 }; a.sig.t = 0.5; a.sig.p = a.ps[0]; a.sig.show = 1.4; a.cheer = { t: 1.5, who: 1, w: [[0, 'ОГО!'], [3, 'ДЕРЖИСЬ!']] }; a.sup[0] = 5; }); await p2.waitForTimeout(150); await shot('air2-27-360-boss', p2);
  await p2.waitForTimeout(900); const fired = await p2.evaluate(() => { const a = window.__run.state(); return [a.gate[1] > 0, a.sig.left]; }); ck('360x640: коронный босса сработал на живом столе (шлагбаум закрыт)', fired[0] && fired[1] === 0, JSON.stringify(fired));
  const b3 = { x: g3.cL, y: g3.top, width: g3.cW, height: 440 * g3.k }; await finishOn(p2, true); await tapMid(p2, b3); await fitsOn(p2, 'итог, победа над боссом 360x640'); await shot('air2-28-360-boss-win', p2);
  await p2.click('[data-a2="ladder"]'); await p2.waitForTimeout(200); await fitsOn(p2, 'лестница хозяина 360x640'); await p2.click('[data-a2="pvp"]'); await p2.waitForTimeout(200); await fitsOn(p2, 'имена 360x640');
  await p2.click('.a2-btn'); await p2.waitForTimeout(1900); const g4 = await geoOn(p2); await touch(cdp2, 'touchStart', [[g4.cL + g4.cW * 0.3, g4.top + 350 * g4.k, 1], [g4.cL + g4.cW * 0.7, g4.top + 90 * g4.k, 2]]); await p2.waitForTimeout(350); const q0 = await malOn(p2, 0), q1 = await malOn(p2, 1);
  ck('360x640, игра с другом: обе биты смещены к центру на 50-70 px', g4.top + 350 * g4.k - q0.y >= 50 && g4.top + 350 * g4.k - q0.y <= 70 && q1.y - (g4.top + 90 * g4.k) >= 50 && q1.y - (g4.top + 90 * g4.k) <= 70, ''); await shot('air2-29-360-pvp', p2); await touch(cdp2, 'touchEnd', []);
  await finishOn(p2, true); await tapMid(p2, { x: g4.cL, y: g4.top, width: g4.cW, height: 440 * g4.k }); await fitsOn(p2, 'итог партии с другом 360x640');
  await c2.close();
  ck('ошибок в консоли нет (390x844 и 360x640)', errs.length === 0, errs.join(' | '));
  let fail = 0; for (const [ok, n, d] of checks) { if (!ok) fail++; console.log((ok ? 'ok   ' : 'FAIL ') + n + (d ? '  [' + d + ']' : '')); }
  console.log(fail ? 'FAIL: ' + fail + ' из ' + checks.length : 'PASS: аэрохоккей 2.0 работает (' + checks.length + ' проверок, ' + N + ' партий на соперника)'); await b.close(); process.exit(fail ? 1 : 0);
})();
