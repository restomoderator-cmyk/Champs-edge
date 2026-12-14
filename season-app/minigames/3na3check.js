// Проверка «3 на 3 во дворе»: node 3na3check.js [матчей на бота и ступень]. Боты играют серии матчей без рисования, потом правила по шагам, потом живая песочница 3na3.html.
// Снимки 390x844 и 360x640 кладутся в папку из R3_OUT (по умолчанию minigames/3na3-shots). R3_FAST=1: без живого матча бота в настоящем времени.
const { chromium } = require('playwright'); const fs = require('fs'); const D = __dirname; const N = +process.argv[2] || 60; const OUT = process.env.R3_OUT || D + '/3na3-shots'; const FAST = !!process.env.R3_FAST;
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const checks = []; const ck = (n, ok, d) => checks.push([!!ok, n, d == null ? '' : d]);
  const mod = fs.readFileSync(D + '/3na3-next.js', 'utf8'), html = fs.readFileSync(D + '/3na3.html', 'utf8'), src = mod + html;
  ck('в текстах нет длинного тире', !src.includes(String.fromCharCode(8212)));
  ck('герой только из спрайтов художника: модуль берёт ch_hero_stand и ch_hero_up, кода фигурки героя и перекраски нет', /ch_hero_stand\.png/.test(mod) && /ch_hero_up\.png/.test(mod) && !/HockeyPlayer|getImageData|globalCompositeOperation|filter\s*=/.test(mod));
  const b = await chromium.launch(); const errs = [];
  const open = async (w, h) => { const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, deviceScaleFactor: 2 }); const p = await c.newPage();
    p.on('pageerror', e => errs.push(w + ': ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(w + ' консоль: ' + m.text()); }); p.on('requestfailed', r => errs.push(w + ' не загрузилось: ' + r.url())); return [c, p]; };
  const [c, p] = await open(390, 844);
  const load = async (pg, q) => { await pg.goto('file://' + D + '/3na3.html' + (q || '')); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(250); };
  await load(p); await p.evaluate(() => { localStorage.clear(); }); await load(p);
  const shot = (pg, n) => pg.screenshot({ path: OUT + '/' + n + '.png' });

  // 0. у каждой русской надписи модуля есть английская
  const noEn = await p.evaluate(code => { const en = window.__r3na3.en, bad = []; code = code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/; \/\/.*$/gm, ';'); const re = /'((?:[^'\\\n]|\\.)*)'/g; let m;
    while ((m = re.exec(code))) { const t = m[1].replace(/\\'/g, "'"); if (!/[А-Яа-яЁё]/.test(t)) continue; if (en[t] != null) continue; bad.push(t); } return bad; }, mod);
  ck('у каждой русской надписи есть английская (RU и EN через tr)', noEn.length === 0, noEn.slice(0, 5).join(' | '));

  // 1. боты играют матчи на каждой ступени серии (случай с затравкой: от запуска к запуску числа те же). Ступени: 0 свой двор, 1 соседний двор, 2 старшие ребята, 3 дворники, 4 и дальше новые смены дворников
  const LV = [0, 1, 2, 3, 4, 5], BOTS = ['ace', 'good', 'mid', 'idle', 'rush'], sim = {};
  for (const s of BOTS) { sim[s] = []; for (const lv of LV) sim[s].push(await p.evaluate(a => window.__r3na3.sim(a[0], a[1], a[2], { rnd: window.__r3na3.rng(a[3]) }), [N, s, lv, 1000 + BOTS.indexOf(s) * 100 + lv])); }
  const pc = r => Math.round(r.wins / r.n * 100), avs = r => Math.round(r.sec / r.n), row = s => sim[s].map(pc).join(' / ') + ' %';
  const all = Object.values(sim).flat();
  ck('ни один матч не завис', all.every(r => r.hung === 0));
  console.log('--- шансы ботов по ступеням (свой двор / соседи / старшие / дворники / смена 2 / смена 3), ' + N + ' матчей на клетку');
  for (const s of BOTS) console.log('    ' + s.padEnd(5) + ' победы ' + row(s) + '   длина матча, с: ' + sim[s].map(avs).join(' / ') + '   счёт: ' + sim[s].map(r => (r.gf / r.n).toFixed(1) + ':' + (r.ga / r.n).toFixed(1)).join('  '));
  const human = ['good', 'mid'].flatMap(s => sim[s].slice(0, 4)), secs = human.flatMap(r => r.secs), inR = secs.filter(x => x >= 90 && x <= 180).length / secs.length;
  ck('длина матча: у хорошего и среднего бота на всех четырёх ступенях в среднем от 1,5 до 3 минут', human.every(r => avs(r) >= 90 && avs(r) <= 180), ['good', 'mid'].map(s => s + ' ' + sim[s].slice(0, 4).map(avs).join('/')).join(', ') + ' с');
  ck('длина матча: не меньше 80% матчей этих ботов укладываются в 1,5–3 минуты, длиннее 3 минут 10 секунд нет ни одного', inR >= 0.8 && Math.max(...secs) <= 190, Math.round(inR * 100) + '% в 90–180 с, самый короткий ' + Math.min(...secs) + ' с, самый длинный ' + Math.max(...secs) + ' с');
  ck('длина матча у всех ботов на всех ступенях в среднем не длиннее 3 минут', all.every(r => avs(r) <= 180), 'самый длинный матч ' + Math.round(Math.max(...all.map(r => r.maxSec))) + ' с');
  const g = sim.good.map(pc), m = sim.mid.map(pc), a = sim.ace.map(pc), id = sim.idle.map(pc);
  ck('первые соперники проигрываются легко: свой двор хороший бот берёт от 95%, средний от 88%', g[0] >= 95 && m[0] >= 88, 'good ' + g[0] + '%, mid ' + m[0] + '%');
  ck('соседний двор тоже по силам: хороший бот от 88%, средний от 70%', g[1] >= 88 && m[1] >= 70, 'good ' + g[1] + '%, mid ' + m[1] + '%');
  const down = x => x.every((v, i) => i === 0 || v <= x[i - 1] + 8);
  ck('сложность растёт по ступеням: шансы хорошего и среднего бота падают от ступени к ступени', down(g) && down(m) && down(a), 'good ' + g.join('/') + ', mid ' + m.join('/') + ', ace ' + a.join('/'));
  ck('старшие ребята заметно труднее своего двора, дворники труднее старших', m[2] <= m[0] - 15 && m[3] <= m[2] - 15 && g[3] <= g[0] - 10, 'mid ' + m.slice(0, 4).join('/') + ', good ' + g.slice(0, 4).join('/'));
  ck('дворники с мётлами: хороший бот выигрывает не всегда, но и не безнадёжно (45–92%)', g[3] >= 45 && g[3] <= 92, g[3] + '%');
  ck('новые смены дворников крепчают дальше', g[5] <= g[3] - 20 && a[5] <= a[3] - 15, 'good ' + g.slice(3).join('/') + ', ace ' + a.slice(3).join('/'));
  ck('чем лучше игра, тем выше шансы: на ступенях 2–4 стоящий бот хуже среднего, средний хуже хорошего', [1, 2, 3].every(i => id[i] <= m[i] + 12 && m[i] <= g[i] + 5) && id[1] + id[2] + id[3] < m[1] + m[2] + m[3] - 20 && id[2] < g[2] - 25, 'idle ' + id.join('/'));
  const sum = (s, k) => sim[s].reduce((x, r) => x + r[k], 0);
  ck('выдох работает: у бота с выдохом бросков с горячей головы почти нет, у бота без выдоха их много', sum('good', 'hot') < sum('good', 'shots') * 0.05 && sum('rush', 'hot') > sum('rush', 'shots') * 0.2, 'good ' + sum('good', 'hot') + ' из ' + sum('good', 'shots') + ', rush ' + sum('rush', 'hot') + ' из ' + sum('rush', 'shots'));
  ck('правило половины работает: броски со своей половины не засчитаны', sum('rush', 'noGoal') > 0, 'незасчитанных у бота, который бьёт откуда угодно: ' + sum('rush', 'noGoal'));
  ck('в матчах есть всё: голы героя и ребят, пасы, отборы, валенки, идеальные броски', sum('good', 'goals') > 0 && sum('mid', 'mate') > 0 && sum('good', 'passes') > 0 && sum('good', 'steals') > 0 && sum('good', 'posts') > 0 && sum('good', 'top') > 0, 'голов героя ' + sum('good', 'goals') + ', ребят ' + sum('mid', 'mate') + ', пасов ' + sum('good', 'passes') + ', отборов ' + sum('good', 'steals') + ', валенков ' + sum('good', 'posts') + ', идеальных ' + sum('good', 'top'));
  ck('матчи кончаются по-разному: до пяти, по фонарю, до гола при ничьей', all.reduce((x, r) => x + r.five, 0) > 0 && all.reduce((x, r) => x + r.lamp, 0) > 0 && all.reduce((x, r) => x + r.gold, 0) > 0, 'до пяти ' + all.reduce((x, r) => x + r.five, 0) + ', фонарь ' + all.reduce((x, r) => x + r.lamp, 0) + ', до гола ' + all.reduce((x, r) => x + r.gold, 0));
  // серии: играем, пока не проиграем
  const ser = {}; for (const s of ['ace', 'good', 'mid', 'idle']) ser[s] = await p.evaluate(a => window.__r3na3.series(a[0], a[1], 12, window.__r3na3.rng(a[2])), [Math.max(20, Math.round(N / 2)), s, 77 + s.length]);
  const sa = s => ser[s].sum / ser[s].n;
  console.log('--- серии побед подряд (в среднем / лучшая): ' + Object.keys(ser).map(s => s + ' ' + sa(s).toFixed(1) + ' / ' + ser[s].max).join(', '));
  ck('серия побед: хороший бот в среднем проходит 3–7 соперников, средний 1,5–4, стоящий меньше среднего', sa('good') >= 3 && sa('good') <= 7 && sa('mid') >= 1.5 && sa('mid') <= 4 && sa('idle') < sa('mid') && sa('mid') < sa('good'), Object.keys(ser).map(s => s + ' ' + sa(s).toFixed(1)).join(', '));
  ck('серия не бесконечна: до двенадцати побед подряд не дошёл даже идеальный бот', ser.ace.max < 12, 'лучшая ' + ser.ace.max);

  // 2. правила по шагам
  const u = await p.evaluate(() => {
    const R = window.__r3na3, o = {}; let q, i;
    const run = (q, n) => { for (let k = 0; k < n; k++) R.step(q, 1 / 60); };
    const mk = (x) => { const q = R.make(Object.assign({ sim: 1, rnd: () => 0.5 }, x || {})); run(q, 80); return q; };            // после паузы перед началом
    const away = (q, t) => q.s.forEach(s => { if (s.t === t) { s.x = 276 + s.i * 4; s.y = 280; s.vx = s.vy = 0; s.stun = 9; } });          // убрать команду с дороги
    const puck = (q, x, y, vx, vy, fromY, who) => { Object.assign(q.puck, { own: -1, x, y, vx, vy, fromY, who: who == null ? 0 : who, by: who >= 3 ? 1 : 0, shot: true, pass: -1, top: false }); };
    // начало: шайба у героя, счёт 0:0, трое на трое
    q = R.make({ sim: 1 }); o.start = [q.s.length, q.s.filter(s => s.t === 0).length, q.puck.own, q.ph, q.sc.join(':'), q.to];
    // гол между валенками с чужой половины
    q = mk(); away(q, 1); puck(q, 160, 130, 0, -500, 200); run(q, 10); o.goal = [q.sc.join(':'), q.ph, q.st.goals];
    // то же со своей половины: не считается
    q = mk(); away(q, 1); puck(q, 160, 130, 0, -500, 400); run(q, 10); o.far = [q.sc.join(':'), q.ph, q.st.noGoal];
    // в валенок
    q = mk(); away(q, 1); puck(q, 160 + R.gh + 1, 130, 0, -500, 200); run(q, 10); o.post = [q.sc.join(':'), q.st.posts];
    // мимо ворот: отскок от сугроба, игра идёт
    q = mk(); away(q, 1); puck(q, 60, 130, 0, -500, 200); run(q, 10); o.wide = [q.sc.join(':'), q.ph, q.puck.vy > 0];
    q = mk(); away(q, 1); away(q, 0); puck(q, 30, 180, -400, 0, 200); q.puck.shot = false; run(q, 10); o.side = [q.ph, q.puck.vx > 0];
    // сторож у валенок ловит или отбивает бросок в него
    q = mk(); q.s.forEach(s => { if (s.t === 1) { s.x = 160; s.y = 134; s.role = 'keep'; s.noPick = 0; } }); puck(q, 160, 200, 0, -600, 200); run(q, 12); o.block = [q.sc.join(':'), q.puck.shot];
    // пропустили: голова греется, после паузы шайба у героя
    q = mk(); away(q, 0); puck(q, 160, 440, 0, 500, 300, 3); const h0 = q.heat; run(q, 10); o.rival = [q.sc.join(':'), +(q.heat - h0).toFixed(2), q.ph]; run(q, 60 * 5); o.after = [q.ph, q.puck.own, Math.round(q.s[0].y)];
    // забили мы: шайба у соперника
    q = mk(); away(q, 1); puck(q, 160, 130, 0, -500, 200); run(q, 60 * 5); o.after1 = [q.ph, q.puck.own >= 3];
    // до пяти
    q = mk(); q.sc = [4, 2]; away(q, 1); puck(q, 160, 130, 0, -500, 200); run(q, 60 * 7); o.five = [q.sc.join(':'), q.win, q.how, q.ph];
    q = mk(); q.sc = [1, 4]; away(q, 0); puck(q, 160, 440, 0, 500, 300, 3); run(q, 60 * 7); o.five0 = [q.sc.join(':'), q.win, q.how, q.ph];
    // фонарь: впереди ты, впереди они, ничья
    q = mk(); q.sc = [2, 1]; q.left = 0.05; run(q, 60 * 4); o.lamp1 = [q.win, q.how, q.ph];
    q = mk(); q.sc = [1, 3]; q.left = 0.05; run(q, 60 * 4); o.lamp0 = [q.win, q.how, q.ph];
    q = mk(); q.sc = [2, 2]; q.left = 0.05; run(q, 5); o.gold = [q.gold, q.gh >= R.ghw, q.ph, q.win]; away(q, 1); puck(q, 160 + R.gh + 10, 130, 0, -500, 200); run(q, 60 * 7); o.gold1 = [q.sc.join(':'), q.win, q.how, q.ph];
    // левый палец ведёт героя со скоростью обычного матча
    q = mk(); away(q, 1); const x0 = q.s[0].x; R.stick(q, 1, 0); run(q, 30); o.move = Math.round(q.s[0].x - x0); run(q, 6); o.speed = Math.round(q.s[0].vx); R.stick(q, 0, 0); run(q, 40); o.stop = Math.round(Math.abs(q.s[0].vx));
    // правый палец держится: выдох полный, голова остывает
    q = mk(); away(q, 1); q.heat = 0.9; R.down(q, 240, 400); run(q, 70); o.breath = [q.wasFull, +q.heat.toFixed(2), q.breath];
    // дёрганый палец выдоха не даёт
    q = mk(); away(q, 1); R.down(q, 240, 400); for (i = 0; i < 70; i++) { R.move(q, 240 + (i % 2 ? 9 : -9), 400); R.step(q, 1 / 60); } o.shaky = +q.breath.toFixed(2);
    // линия броска: горячая голова без выдоха шире холодной с выдохом
    q = mk(); q.s[0].y = 200; q.heat = 0.9; q.breath = 0; const wide = R.spread(q); q.heat = 0; q.breath = 1; o.spread = [+wide.toFixed(3), +R.spread(q).toFixed(3)];
    // бросок: держал до полного выдоха на чужой половине, отпустил: идеальный бросок в ворота
    q = mk(); away(q, 1); q.s[0].y = 220; q.s[0].x = 160; R.down(q, 240, 400); run(q, 70); o.shot = [R.up(q), q.puck.own, q.puck.shot, q.puck.top, q.st.shots, q.st.top]; run(q, 30); o.shotGoal = [q.sc.join(':'), q.st.goals, q.msg && q.msg.b];
    // прицел: палец ушёл вправо, шайба летит в правую часть ворот
    q = mk(); away(q, 1); q.s[0].y = 220; q.s[0].x = 160; R.down(q, 240, 400); run(q, 5); R.move(q, 258, 400); run(q, 66); o.aim = [Math.round(q.aim.x), q.aim.armed]; R.up(q); o.aimV = q.puck.vx > 0;
    // быстрый тап: пас партнёру
    q = mk(); away(q, 1); R.down(q, 240, 400); run(q, 3); o.pass = [R.up(q), q.puck.pass, q.st.passes, q.st.shots]; run(q, 45); o.passGot = q.puck.own;
    // шайба у партнёра, тап: он отдаёт герою
    q = mk(); away(q, 1); q.s[1].x = 100; q.s[1].y = 260; q.s[0].x = 200; q.s[0].y = 220; Object.assign(q.puck, { own: 1 }); q.s[1].prot = 0; R.down(q, 240, 400); o.call = R.up(q); run(q, 90); o.callGot = q.puck.own;
    // без шайбы въехал в соперника: шайба твоя
    q = R.make({ sim: 1, rnd: () => 0 }); run(q, 80); q.puck.own = 3; q.s[3].prot = 0; q.s[3].x = 160; q.s[3].y = 300; q.s[0].x = 160; q.s[0].y = 312; run(q, 3); o.steal = [q.puck.own, q.st.steals];
    // соперник вплотную отбирает шайбу у героя, голова греется
    q = R.make({ sim: 1, rnd: () => 0 }); run(q, 80); q.s[0].prot = 0; q.s[3].x = q.s[0].x; q.s[3].y = q.s[0].y - 10; const h1 = q.heat; run(q, 2); o.lost = [q.puck.own, q.st.lost, +(q.heat - h1).toFixed(2)];
    // ступени
    o.tiers = R.tiers.map(t => t.id); o.cfg = [0, 1, 2, 3, 4, 5, 6].map(l => { const c = R.cfg(l); return [c.v, c.kv, +c.steal.toFixed(2), +c.err.toFixed(3), +c.read.toFixed(2), c.reach]; });
    o.names = [0, 1, 2, 3, 4, 9].map(l => R.tierOf(l).id + R.shift(l));
    // команды: герой и двое ребят, соперники «своего двора» трое остальных, дальше чужие
    o.pairs = R.pairs.map(pr => { const q0 = R.make({ sim: 1, level: 0, pair: pr }), q1 = R.make({ sim: 1, level: 1, pair: pr }), q3 = R.make({ sim: 1, level: 3, pair: pr });
      return [q0.s[0].id, q0.s.slice(1, 3).map(s => s.id).join('+'), q0.s.slice(3).map(s => s.id).sort().join('+'), q1.s.slice(3).every(s => !R.kids[s.id]), q3.s.slice(3).every(s => s.look.broom), q1.rest.length]; });
    o.kids = Object.keys(R.kids).join(); o.girl = R.kids.yula.braids; o.rules = R.rules.map(r => r.length);
    return o;
  });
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
  ck('правый палец на месте: полный выдох, голова остывает', u.breath[0] === true && u.breath[1] < 0.55, u.breath.join());
  ck('дёрганый палец выдоха не даёт', u.shaky < 0.3, u.shaky);
  ck('линия броска: с горячей головой широкая, с выдохом узкая', u.spread[0] > u.spread[1] * 8, u.spread.join(' / '));
  ck('держал до полного выдоха, отпустил: идеальный бросок, гол', u.shot.join() === 'shot,-1,true,true,1,1' && u.shotGoal[0] === '1:0' && u.shotGoal[1] === 1, u.shot.join() + ' | ' + u.shotGoal.join());
  ck('прицел едет за пальцем: палец вправо, шайба в правую часть ворот', u.aim[0] > 168 && u.aim[1] && u.aimV, u.aim.join());
  ck('быстрый тап: пас партнёру, он принимает', u.pass[0] === 'pass' && u.pass[1] > 0 && u.pass[2] === 1 && u.pass[3] === 0 && (u.passGot === 1 || u.passGot === 2), u.pass.join() + ' -> ' + u.passGot);
  ck('шайба у партнёра, тап: он отдаёт герою', u.call === 'call' && u.callGot === 0, u.call + ' -> ' + u.callGot);
  ck('без шайбы въехал в соперника: шайба твоя', u.steal.join() === '0,1', u.steal.join());
  ck('соперник вплотную отбирает шайбу, голова греется', u.lost[0] === 3 && u.lost[1] === 1 && u.lost[2] > 0, u.lost.join());
  ck('ступени серии: свой двор, соседний двор, старшие ребята, дворники', u.tiers.join() === 'own,next,big,jan' && u.names.join() === 'own1,next1,big1,jan1,jan2,jan7', u.names.join());
  const col = k => u.cfg.map(r => r[k]), inc = x => x.every((v, i) => i === 0 || v >= x[i - 1]), dec = x => x.every((v, i) => i === 0 || v <= x[i - 1]);
  ck('соперники крепчают: быстрее, цепче в отборе, точнее в броске, лучше читают прицел', inc(col(0)) && inc(col(1)) && inc(col(2)) && dec(col(3)) && inc(col(4)) && col(0)[6] > col(0)[0] && col(2)[3] > col(2)[0] * 2, 'скорость ' + col(0).join('/') + ', отбор ' + col(2).join('/'));
  ck('команда: герой и двое ребят двора, «свой двор» это трое остальных, дальше чужие, у дворников мётлы', u.pairs.every(r => r[0] === 'hero' && r[1].split('+').length === 2 && r[2].split('+').length === 3 && r[3] && r[4] && r[5] === 3) && new Set(u.pairs.flatMap(r => (r[1] + '+' + r[2]).split('+'))).size === 5, u.pairs.map(r => r[1]).join(', '));
  ck('ребята двора: Штанга, Валенок, Пушка, Рикошет, Юла (девочка)', u.kids === 'sht,val,push,rik,yula' && u.girl === 1, u.kids);
  ck('дворовых правил семь, каждое в одну-две строки', u.rules.length === 7 && u.rules.every(x => x < 86), u.rules.join());

  // 3. живая песочница
  const fits = async (pg, n) => { const r = await pg.evaluate(() => { const d = document.documentElement, v = document.querySelector('.r3'), f = v && v.querySelector('.r3-foot'), b = f ? f.getBoundingClientRect() : null; return [d.scrollWidth <= innerWidth, !b || b.bottom <= innerHeight + 0.5, innerWidth, d.scrollWidth]; }); ck(n + ': страница не шире экрана, кнопки внизу видны', r[0] && r[1], r.join()); };
  const backOk = async (pg, n) => { const r = await pg.evaluate(() => { const a = document.getElementById('back'), s = getComputedStyle(a), b = a.getBoundingClientRect(); return [s.position, s.right, s.top, a.getAttribute('href'), a.textContent, Math.round(innerWidth - b.right), Math.round(b.top), s.display !== 'none' && b.width > 30]; }); ck(n + ': кнопка «← ДВОР» справа сверху (fixed, right 8, top 8) ведёт на dvor.html', r.join() === 'fixed,8px,8px,dvor.html,← ДВОР,8,8,true', r.join()); };
  const st = pg => pg.evaluate(() => { const q = window.__run && window.__run.state(); return q ? { ph: q.ph, sc: q.sc, own: q.puck.own, x: Math.round(q.s[0].x), y: Math.round(q.s[0].y), breath: +q.breath.toFixed(2), full: q.wasFull, shots: q.st.shots, level: q.level, tier: q.tier, PR: !!q.PR, T: q.T } : null; });
  const rinkOk = async (pg, n) => { const r = await pg.evaluate(() => { const cv = document.querySelector('.r3 canvas').getBoundingClientRect(), e = document.querySelector('.r3-exit').getBoundingClientRect(), a = document.getElementById('back').getBoundingClientRect(), k = cv.width / 320;
      const hud = { l: cv.left, r: cv.left + 248 * k, t: cv.top, b: cv.top + 36 * k }, hit = !(a.left >= hud.r || a.right <= hud.l || a.top >= hud.b || a.bottom <= hud.t);
      return [cv.top >= 0 && cv.left >= 0 && cv.right <= innerWidth + 0.5 && cv.bottom <= e.top + 0.5, e.bottom <= innerHeight + 0.5, Math.abs(cv.width / cv.height - 320 / 500) < 0.01, !hit, Math.round(cv.width), Math.round(cv.height)]; });
    ck(n + ': каток целиком на экране, кнопка «закончить» под ним, кнопка «двор» не закрывает табло', r[0] && r[1] && r[2] && r[3], r.join()); };
  const endMatch = async (pg, win) => { await pg.evaluate(w => { const q = window.__run.state(); q.sc = w ? [4, 1] : [1, 4]; q.ph = 'play'; q.s.forEach(s => { s.x = 40 + s.i * 7; s.y = 280; s.noPick = 9; }); Object.assign(q.puck, { own: -1, x: 160, y: w ? 130 : 430, vx: 0, vy: w ? -500 : 500, fromY: w ? 200 : 300, who: w ? 0 : 3, by: w ? 0 : 1, shot: true, pass: -1 }); }, win); await pg.waitForFunction(() => window.__run.view() === 'end', null, { timeout: 12000 }); await pg.waitForTimeout(150); };

  ck('подпись «песочница» на странице', (await p.innerText('#t-tag')).includes('ПЕСОЧНИЦА') && /песочница/.test(await p.title()), await p.innerText('#t-tag'));
  await backOk(p, 'меню 390x844'); await shot(p, '3na3-0-menu');
  ck('герой: спрайты художника загружены как есть (40x84)', await p.evaluate(() => ['hero', 'heroup'].every(i => { const e = document.getElementById(i); return e.complete && e.naturalWidth === 40 && e.naturalHeight === 84; })));
  await p.click('#go'); await p.waitForTimeout(250);
  ck('первый заход: экран перед матчем с правилами двора', await p.evaluate(() => window.__run.view() === 'pre' && !!document.querySelector('[data-r3-rules]') && document.querySelectorAll('[data-r3-rules] li').length === 7 && document.querySelector('.r3-riv.on').textContent.includes('СВОЙ ДВОР')));
  await fits(p, 'перед матчем 390x844'); await shot(p, '3na3-1-pered-matchem'); await p.evaluate(() => document.querySelector('.r3-body').scrollTo(0, 9999)); await p.waitForTimeout(80); await shot(p, '3na3-2-pravila');
  await p.click('[data-r3=go]'); await p.waitForTimeout(1700);
  let s0 = await st(p); ck('матч начался: свой двор, шайба у героя', s0 && s0.ph === 'play' && s0.own === 0 && s0.tier === 'own' && s0.level === 0, JSON.stringify(s0));
  await rinkOk(p, 'каток 390x844'); await backOk(p, 'каток 390x844'); await shot(p, '3na3-3-katok-nachalo');
  // пальцы: левый ведёт, правый держит выдох и бросает
  const box = await (await p.$('.r3 canvas')).boundingBox(); const cdp = await c.newCDPSession(p); const pt = (x, y, id) => ({ x: box.x + box.width * x, y: box.y + box.height * y, id });
  await p.evaluate(() => { const q = window.__run.state(); q.s.forEach(s => { if (s.t === 1) { s.x = 30; s.y = 120; } }); q.s[0].prot = 5; });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt(0.25, 0.8, 1)] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [pt(0.25, 0.7, 1)] }); await p.waitForTimeout(500);
  let s1 = await st(p); ck('левый палец вверх: герой едет к чужим воротам', s1.y < s0.y - 60, s0.y + ' -> ' + s1.y);
  await p.evaluate(() => { const q = window.__run.state(); q.s.forEach(s => { if (s.t === 1) { s.x = 30; s.y = 440; s.stun = 3; } }); q.s[0].prot = 5; });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [pt(0.25, 0.79, 1)] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt(0.25, 0.79, 1), pt(0.75, 0.8, 2)] }); await p.waitForTimeout(450); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [pt(0.25, 0.79, 1), pt(0.79, 0.8, 2)] }); await p.waitForTimeout(250);
  await shot(p, '3na3-4-vydoh-i-pricel'); await p.waitForTimeout(600);
  let s2 = await st(p); ck('два пальца сразу: левый держит героя, правый держит выдох до полного', s2.PR && s2.full && s2.own === 0, JSON.stringify(s2));
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(300);
  let s3 = await st(p); ck('отпустил правый палец: бросок', s3.shots === 1 && !s3.PR, JSON.stringify(s3)); await p.waitForTimeout(900); await shot(p, '3na3-5-posle-broska');
  // выход посреди матча спрашивает
  await p.evaluate(() => { const q = window.__run.state(); q.sc = [1, 1]; if (q.ph !== 'play') q.ph = 'play'; }); await p.click('.r3-exit'); await p.waitForTimeout(150);
  ck('«закончить матч» посреди игры: предупреждение, что серия оборвётся', await p.evaluate(() => !!document.querySelector('[data-r3-ask]')), ''); await shot(p, '3na3-6-vyhod-vopros');
  const tA = (await st(p)).T; await p.waitForTimeout(300); const tB = (await st(p)).T; ck('пока вопрос на экране, матч стоит', tA === tB, tA + ' / ' + tB);
  await p.click('[data-r3=stay]'); await p.waitForTimeout(200); ck('«играть дальше»: матч продолжается', await p.evaluate(() => !document.querySelector('[data-r3-ask]') && window.__run.view() === 'rink') && (await st(p)).T > tB);
  // победа: серия растёт, выходит соседний двор
  await endMatch(p, true); let S = await p.evaluate(() => window.__sandbox.S.r3), last = await p.evaluate(() => window.__last);
  ck('победа: серия 1, рекорд 1, результат отдан наружу', S.streak === 1 && S.best === 1 && S.n === 1 && last.win === true && last.sc.join(':') === '5:1' && last.how === 'five' && last.rival === 'own' && last.isRec === true, JSON.stringify(S) + ' ' + JSON.stringify(last));
  ck('на экране итога победа и следующий соперник', await p.evaluate(() => document.querySelector('[data-r3-win]').getAttribute('data-r3-win') === '1' && document.querySelector('[data-r3=next]').textContent.includes('СОСЕДНИЙ ДВОР')), await p.innerText('[data-r3=next]'));
  await fits(p, 'итог, победа 390x844'); await shot(p, '3na3-7-itog-pobeda');
  const tiers = ['next', 'big', 'jan', 'jan'];
  for (let i = 0; i < 4; i++) {
    await p.click('[data-r3=next]'); await p.waitForTimeout(1700); const s = await st(p); ck('ступень ' + (i + 2) + ': на льду ' + ['соседний двор', 'старшие ребята', 'дворники с мётлами', 'дворники, смена 2'][i], s && s.tier === tiers[i] && s.level === i + 1, JSON.stringify(s));
    await p.evaluate(() => { const q = window.__run.state(); q.bub.push({ who: 3, x: 'Чисто сработано!', t: 3 }); }); await p.waitForTimeout(700); await shot(p, '3na3-8-' + (i + 2) + '-' + ['sosedi', 'starshie', 'dvorniki', 'dvorniki-smena-2'][i]);
    if (i < 3) await endMatch(p, true);
  }
  S = await p.evaluate(() => window.__sandbox.S.r3); ck('четыре победы подряд: серия 4, рекорд 4', S.streak === 4 && S.best === 4, JSON.stringify(S));
  // ничья по фонарю: валенки шире
  await p.evaluate(() => { const q = window.__run.state(); q.ph = 'play'; q.sc = [2, 2]; q.left = 0.05; }); await p.waitForTimeout(500); ck('фонарь при ничьей в живой игре: игра до гола', await p.evaluate(() => window.__run.state().gold === true), ''); await shot(p, '3na3-9-do-gola');
  // поражение: серия обнуляется, рекорд остаётся
  await endMatch(p, false); S = await p.evaluate(() => window.__sandbox.S.r3); last = await p.evaluate(() => window.__last);
  ck('поражение: серия 0, рекорд остался 4', S.streak === 0 && S.best === 4 && last.win === false && last.streak === 0 && last.best === 4 && last.isRec === false, JSON.stringify(S));
  ck('на экране итога «серия оборвалась» и кнопка «ещё раз»', (await p.innerText('.r3')).includes('СЕРИЯ ОБОРВАЛАСЬ') && (await p.innerText('[data-r3=next]')).includes('ЕЩЁ РАЗ'), ''); await fits(p, 'итог, поражение 390x844'); await shot(p, '3na3-10-itog-porazhenie');
  await p.click('[data-r3=next]'); await p.waitForTimeout(1600); s0 = await st(p); ck('после поражения снова свой двор', s0.tier === 'own' && s0.level === 0, JSON.stringify(s0));
  // ушёл с катка посреди матча: поражение
  await p.evaluate(() => { const q = window.__run.state(); q.sc = [2, 0]; }); await p.click('.r3-exit'); await p.waitForTimeout(120); await p.click('[data-r3=leave]'); await p.waitForTimeout(200);
  last = await p.evaluate(() => window.__last); ck('ушёл с катка посреди матча: это поражение', last.how === 'quit' && last.win === false && (await p.evaluate(() => window.__run.view())) === 'end', JSON.stringify(last));
  await p.click('[data-r3=exit]'); await p.waitForTimeout(200); ck('«выйти» возвращает в песочницу', !(await p.evaluate(() => document.body.classList.contains('play'))), '');
  await load(p); ck('после перезагрузки рекорд серии на месте', (await p.innerText('#rec')).trim() === '4' && (await p.innerText('#str')).trim() === '0', await p.innerText('#rec'));
  await p.click('#go'); await p.waitForTimeout(200); ck('второй заход: правила свёрнуты, есть кнопка «правила двора»', await p.evaluate(() => !document.querySelector('[data-r3-rules]') && !!document.querySelector('[data-r3=rules]')), ''); await shot(p, '3na3-11-pered-matchem-korotko');
  await p.click('[data-r3=rules]'); await p.waitForTimeout(150); ck('кнопка «правила двора» показывает правила', await p.evaluate(() => !!document.querySelector('[data-r3-rules]')), '');
  await p.click('[data-r3=exit]'); await p.waitForTimeout(150);
  // английский
  await load(p, '?lang=en'); await p.click('#go'); await p.waitForTimeout(200); await p.click('[data-r3=rules]'); await p.waitForTimeout(150);
  const enTxt = await p.innerText('body'); ck('английский: на странице и в модуле нет русских букв', !/[А-Яа-яЁё]/.test(enTxt), (enTxt.match(/[А-Яа-яЁё][^\n]*/) || [''])[0]); await shot(p, '3na3-12-en-rules');
  await p.click('[data-r3=go]'); await p.waitForTimeout(1900); await shot(p, '3na3-13-en-rink'); await p.click('.r3-exit'); await p.waitForTimeout(150);
  ck('английский: выход до первого гола без вопроса', !(await p.evaluate(() => document.body.classList.contains('play'))), '');
  // кнопка назад
  await load(p); await p.click('#back'); await p.waitForTimeout(600);
  ck('кнопка «← ДВОР» работает: открылся живой двор', /dvor\.html$/.test(p.url()) && await p.evaluate(() => !!window.__dvor), p.url());
  ck('во дворе место «3 на 3» ведёт сюда', await p.evaluate(() => window.__dvor.places.some(q => q.id === 'r3' && q.href === '3na3.html')), '');
  await load(p, '?go=2'); await p.waitForTimeout(600); await p.click('#back'); await p.waitForTimeout(600); ck('кнопка «← ДВОР» работает и с катка', /dvor\.html$/.test(p.url()), p.url());

  // маленький экран 360x640
  const [c2, p2] = await open(360, 640); await load(p2); await p2.evaluate(() => { localStorage.clear(); }); await load(p2);
  await backOk(p2, 'меню 360x640'); ck('меню 360x640: страница не шире экрана, кнопка «во двор» видна без прокрутки', await p2.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.getElementById('go').getBoundingClientRect().bottom <= innerHeight), ''); await shot(p2, '3na3-20-menu-360x640');
  await p2.click('#go'); await p2.waitForTimeout(250); await fits(p2, 'перед матчем 360x640'); await shot(p2, '3na3-21-pered-matchem-360x640');
  await p2.click('[data-r3=go]'); await p2.waitForTimeout(1700); await rinkOk(p2, 'каток 360x640'); await backOk(p2, 'каток 360x640'); await shot(p2, '3na3-22-katok-360x640');
  const box2 = await (await p2.$('.r3 canvas')).boundingBox(); const cdp2 = await c2.newCDPSession(p2); const y0 = (await st(p2)).y;
  await cdp2.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box2.x + box2.width * 0.25, y: box2.y + box2.height * 0.8, id: 1 }] }); await cdp2.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: box2.x + box2.width * 0.25, y: box2.y + box2.height * 0.7, id: 1 }] }); await p2.waitForTimeout(500);
  ck('360x640: пальцы работают', (await st(p2)).y < y0 - 40, ''); await cdp2.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await endMatch(p2, true); await fits(p2, 'итог 360x640'); await shot(p2, '3na3-23-itog-360x640');
  await p2.click('#back'); await p2.waitForTimeout(500); ck('360x640: кнопка «← ДВОР» работает', /dvor\.html$/.test(p2.url()), p2.url());
  // живой матч бота в настоящем времени: идёт сам от начала до итога
  if (!FAST) {
    await load(p2); await p2.evaluate(() => { localStorage.clear(); }); await load(p2, '?go=2&bot=mid'); const t0 = Date.now(); await p2.waitForTimeout(20000); await shot(p2, '3na3-24-zhivoj-match-360x640');
    await p2.waitForFunction(() => window.__run.view() === 'end', null, { timeout: 200000 }); const sec = (Date.now() - t0) / 1000, lr = await p2.evaluate(() => window.__last);
    ck('живой матч бота на свой двор в настоящем времени: дошёл до итога, длина от 1 до 3 минут с небольшим', sec >= 60 && sec <= 190 && lr && lr.sec > 0, Math.round(sec) + ' с, счёт ' + lr.sc.join(':') + ', ' + (lr.win ? 'победа' : 'поражение')); await shot(p2, '3na3-25-zhivoj-itog-360x640');
  }
  ck('ошибок в консоли ноль (390x844 и 360x640)', errs.length === 0, errs.slice(0, 4).join(' | '));
  let fail = 0; for (const [ok, n, d] of checks) { if (!ok) fail++; console.log((ok ? 'ok   ' : 'FAIL ') + n + (d !== '' ? '  [' + d + ']' : '')); }
  console.log(fail ? 'FAIL: ' + fail : 'PASS: 3 на 3 во дворе работает (' + checks.length + ' проверок, ' + N + ' матчей на бота и ступень)'); await b.close(); process.exit(fail ? 1 : 0);
})();
