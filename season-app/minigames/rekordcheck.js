// Проверка «Двора на рекорд»: node rekordcheck.js [заходов на бота]. Боты бросают без рисования, потом правила по шагам, потом живая песочница rekord.html.
// Снимки 390x844 кладутся в папку из REKORD_OUT (по умолчанию minigames/shots, её можно стереть). REKORD_FAST=1: без долгих живых заходов.
const { chromium } = require('playwright'); const fs = require('fs'); const D = __dirname; const N = +process.argv[2] || 60; const OUT = process.env.REKORD_OUT || D + '/shots'; const FAST = !!process.env.REKORD_FAST;
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const checks = []; const ck = (n, ok, d) => checks.push([!!ok, n, d]);
  const mod = fs.readFileSync(D + '/rekord-next.js', 'utf8'), src = mod + fs.readFileSync(D + '/rekord.html', 'utf8'); ck('в текстах нет длинного тире', !src.includes(String.fromCharCode(8212)), '');
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2 });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + D + '/rekord.html'); await p.evaluate(() => { localStorage.clear(); }); await p.reload(); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  const shot = n => p.screenshot({ path: OUT + '/' + n + '.png' });
  // 0. у каждой русской надписи модуля есть английская
  const noEn = await p.evaluate(code => { const en = window.__rekord.en, bad = []; code = code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/; \/\/.*$/gm, ';'); const re = /'((?:[^'\\\n]|\\.)*)'/g; let m;
    while ((m = re.exec(code))) { const t = m[1].replace(/\\'/g, "'"); if (!/[А-Яа-яЁё]/.test(t)) continue; if (en[t] != null) continue; if (t.split('. ').every(x => en[x] != null)) continue; bad.push(t); } return bad; }, mod);
  ck('у каждой русской надписи есть английская (RU и EN через tr)', noEn.length === 0, noEn.slice(0, 5).join(' | '));
  // 1. боты без рисования. Заход это 2 попытки
  const sim = {}; for (const s of ['calm', 'mid', 'rush', 'wild', 'window']) sim[s] = await p.evaluate(a => window.__rekord.sim(a[0], a[1]), [N, s]);
  const av = r => r.sumBest / r.n;
  ck('ни один заход не завис', Object.values(sim).every(r => r.hung === 0), '');
  ck('в каждом заходе ровно 2 попытки', Object.values(sim).every(r => r.tries === 2 * N), Object.values(sim).map(r => r.tries).join(', '));
  ck('попытка не дольше фонаря (60 с и пауза)', Object.values(sim).every(r => r.sec / r.n <= 135), Object.values(sim).map(r => Math.round(r.sec / r.n)).join(', '));
  ck('спокойный бот (выдох и момент): серия растёт, двор доходит до 5-й ступени сложности', av(sim.calm) >= 15 && sim.calm.sumLv / N >= 3 && sim.calm.maxLv >= 4, 'в среднем ' + av(sim.calm).toFixed(1) + ', ступень ' + (sim.calm.sumLv / N + 1).toFixed(1));
  ck('средний бот (момент не выбирает): серия короче и рвётся', av(sim.mid) >= 2 && av(sim.mid) < av(sim.calm) * 0.5 && sim.mid.missCuts > 0, 'в среднем ' + av(sim.mid).toFixed(1) + ', обрывов ' + sim.mid.missCuts);
  ck('бот без выдоха: серию рвёт горячая голова', sim.rush.hotCuts > N * 0.5 && av(sim.rush) < 3, 'бросков с горячей головы ' + sim.rush.hotCuts + ' из ' + sim.rush.shots);
  ck('бот мимо мишеней: серии нет, попытка сгорает после пристрелки', av(sim.wild) === 0 && sim.wild.shots === N * 2 * 3, 'бросков ' + sim.wild.shots);
  ck('бот в окно соседа: каждая попытка сгорает с первого броска', sim.window.windows === 2 * N && sim.window.shots === 2 * N && av(sim.window) === 0, 'окон ' + sim.window.windows);
  ck('сбиваются банки, снежки и особые мишени (золотая, баба, сосулька)', sim.calm.cans > 0 && sim.calm.snows > 0 && sim.calm.gold > 0 && sim.calm.baba > 0 && sim.calm.ice > 0, 'банок ' + sim.calm.cans + ', снежков ' + sim.calm.snows + ', золотых ' + sim.calm.gold + ', баб ' + sim.calm.baba + ', сосулек ' + sim.calm.ice);
  ck('собака пробегает, ребята кричат на сериях, рекорд Штанги бьётся', sim.calm.dogRuns > N && sim.calm.cheers >= N * 2 && sim.calm.beats > 0 && sim.mid.beats < sim.calm.beats, 'пробежек ' + sim.calm.dogRuns + ', криков ' + sim.calm.cheers + ', побед над Штангой ' + sim.calm.beats + ' (средний бот ' + sim.mid.beats + ')');
  // 2. правила по шагам
  const unit = await p.evaluate(() => {
    const R = window.__rekord, o = {}; let q, i, b, t;
    const run = (q, n) => { for (let k = 0; k < n; k++) R.step(q, 1 / 60); };
    const throwAt = (q, x, hold) => { R.down(q, x); run(q, Math.round((hold == null ? 1.2 : hold) * 60)); R.up(q); run(q, 50); };
    const only = (q, list) => { q.tg = list; q.gk = null; q.dogOn = false; q.dog.on = false; };
    const T = (q, k, mv, x, extra) => R.target(q, k, mv, x, extra);
    // сложность растёт каждые 5 бросков
    q = R.make({ sim: 1, rnd: () => 0.5 }); o.lv = [];
    for (i = 0; i <= 6; i++) { q.lv = i; q.goldN = 1; R.layout(q); o.lv.push({ n: q.tg.length, sway: q.tg.filter(t => t.mv === 'sway').length, ride: q.tg.filter(t => t.mv === 'ride').length, hw: Math.min(...q.tg.map(t => t.hw)), v: Math.max(0, ...q.tg.map(t => t.mv === 'ride' ? t.v : t.mv === 'sway' ? t.amp * 6.2832 / t.per : 0)), gk: q.gk ? q.gk.id : '', gv: q.gk ? q.gk.v : 0, dog: q.dogOn }); }
    q = R.make({ sim: 1, limit: 300 }); b = {}; o.steps = []; let last = -1; for (i = 0; i < 60 * 200 && q.shots < 26 && q.ph === 'play'; i++) { R.bot(q, 'calm', b); R.step(q, 1 / 60); if (q.puck.s === 'ready' && q.shots !== last) { last = q.shots; o.steps.push([q.shots, q.lv]); } }
    // попал с выдохом: серия +1, мишень сбита, бросок идеальный
    q = R.make({ sim: 1 }); throwAt(q, q.tg[0].x0); o.hit = [q.n, q.hits, q.ideal, q.tg[0].up, +q.heat.toFixed(2), q.ph];
    // после попадания промах: серия оборвалась, попытка кончилась, идёт вторая, потом итог по лучшей
    throwAt(q, 160); o.cut = [q.ph, q.tries.slice(), q.missCuts, +q.heat.toFixed(2)]; run(q, 160); o.next = q.ph; R.down(q, 160); R.cancel(q); o.try2 = [q.ph, q.tryN, q.n, q.lv, +q.heat.toFixed(2)];
    throwAt(q, q.tg[0].x0); throwAt(q, q.tg[1].x0); throwAt(q, 262); o.three = [q.n, q.babaN, q.baba.up]; throwAt(q, 160); run(q, 300); o.done = [q.ph, q.tries.slice(), q.best];
    // пристрелка: два промаха с нуля попытку не жгут, третий жжёт
    q = R.make({ sim: 1 }); throwAt(q, 160); o.free1 = [q.ph, q.free, q.tries.length]; throwAt(q, 160); o.free2 = [q.ph, q.free]; throwAt(q, 160); o.free3 = [q.ph, q.tries.slice()];
    // режим «до фонаря»: промах только обнуляет серию
    q = R.make({ sim: 1, untilCut: false }); throwAt(q, q.tg[0].x0); throwAt(q, 160); o.timed = [q.ph, q.n, q.best, q.tries.length];
    // без выдоха: голова греется
    q = R.make({ sim: 1 }); R.down(q, q.tg[0].x0); run(q, 2); R.up(q); run(q, 50); o.rush = +q.heat.toFixed(2);
    // горячая голова: даже попадание не идёт в серию
    q = R.make({ sim: 1, rnd: () => 0.5 }); throwAt(q, q.tg[0].x0); q.heat = 0.9; R.down(q, q.tg[1].x0); run(q, 12); R.up(q); run(q, 50); o.hot = [q.n, q.hotCuts, q.hits, q.best, q.ph];
    // выдох остужает; дёрганый палец выдоха не даёт
    q = R.make({ sim: 1 }); q.heat = 0.9; R.down(q, 160); run(q, 70); o.cool = +q.heat.toFixed(2); o.full = q.wasFull;
    q = R.make({ sim: 1 }); R.down(q, 160); for (i = 0; i < 70; i++) { R.move(q, 160 + (i % 2 ? 8 : -8)); R.step(q, 1 / 60); } o.shaky = +q.breath.toFixed(2);
    // мишень качается: бросок не в тот момент мимо, в тот момент в цель
    const timing = good => { const q = R.make({ sim: 1, rnd: () => 0.5 }); t = T(q, 'can', 'sway', 160, { amp: 26, per: 2.6 }); only(q, [t]); q.left = 999; R.down(q, 160); run(q, 62); const fl = (R.sy - R.gy) / R.fly; for (let k = 0; k < 400; k++) { const d = Math.abs(R.tx(t, q.T + fl) - 160); if (good ? d < 3 : d > 22) break; R.step(q, 1 / 60); if (q.over > 0.7) { R.cancel(q); R.step(q, 1 / 60); R.down(q, 160); run(q, 62); } } R.up(q); run(q, 50); return [q.n, q.hits, q.ph]; };
    o.timeBad = timing(false); o.timeGood = timing(true);
    // вратарь двора: низ закрыт, снежок на перекладине нет
    q = R.make({ sim: 1, rnd: () => 0.5 }); t = T(q, 'can', 'still', 120); only(q, [t]); q.aHits = 1; q.n = 3; q.abest = 3; q.gk = { id: 'val', lo: 119, hi: 121, v: 0, ph: 1, t0: 0, say: 0 }; throwAt(q, 120); o.save = [q.saves, q.n, q.ph, t.up, q.why];
    q = R.make({ sim: 1, rnd: () => 0.5 }); t = T(q, 'snow', 'top', 120); only(q, [t]); q.gk = { id: 'val', lo: 119, hi: 121, v: 0, ph: 1, t0: 0, say: 0 }; throwAt(q, 120); o.over = [q.saves, q.n, q.ph, q.hits];
    // собака: села перед банкой, шайбу унесла
    q = R.make({ sim: 1, rnd: () => 0.5 }); t = T(q, 'can', 'still', 120); only(q, [t]); q.aHits = 1; q.n = 2; q.dog.on = true; q.dog.x = 120; q.dog.sit = 9; throwAt(q, 120); o.dog = [q.dogs, q.dog.has, q.n, q.ph, t.up, q.why];
    // золотая банка: серия +2
    q = R.make({ sim: 1, rnd: () => 0.5 }); t = T(q, 'can', 'still', 120); t.gold = true; only(q, [t]); throwAt(q, 120); o.gold = [q.n, q.gold];
    // снежная баба и сосулька
    q = R.make({ sim: 1, rnd: () => 0.5 }); throwAt(q, R.baba.x); o.baba = [q.n, q.babaN, q.baba.up]; q.lv = 1; R.layout(q); o.baba.push(q.baba.up);
    q = R.make({ sim: 1, rnd: () => 0.5 }); q.ice.up = true; q.heat = 0.5; R.down(q, R.icicle.x); run(q, 40); R.up(q); run(q, 50); o.ice = [q.n, q.iceN, q.ice.up, q.heat];
    // окно соседа: попытка сгорела сразу, даже с нуля
    q = R.make({ sim: 1, rnd: () => 0.5 }); throwAt(q, R.win.x); o.win0 = [q.ph, q.windows, q.win.broken, q.tries.slice(), q.bub.map(x => x.who).join(',')];
    q = R.make({ sim: 1, rnd: () => 0.5 }); throwAt(q, q.tg[0].x0); throwAt(q, q.tg[1].x0); throwAt(q, R.win.x); o.win2 = [q.ph, q.tries.slice(), q.why];
    // ребята кричат на 5, 10, 15; рекорд Штанги
    const evs = []; q = R.make({ sim: 1, rnd: () => 0.5, ev: (k, x) => { if (k === 'cheer' || k === 'beat') evs.push(k + (x || '')); } }); o.say = [];
    for (i = 0; i < 16; i++) { t = T(q, 'can', 'still', 120); only(q, [t]); q.heat = 0; q.bub = []; throwAt(q, 120); o.say.push(q.bub.map(x => x.who).join('+')); } o.evs = evs; o.beat = [q.n, q.beat, q.sht];
    q = R.make({ sim: 1, rec: 20 }); o.wasBeat = q.wasBeat;
    return o;
  });
  const L = unit.lv, mono = (f, up) => L.every((x, i) => i === 0 || (up ? f(x) >= f(L[i - 1]) : f(x) <= f(L[i - 1])));
  ck('ступень 1: мишени стоят, вратаря и собаки нет', L[0].sway + L[0].ride === 0 && !L[0].gk && !L[0].dog, JSON.stringify(L[0]));
  ck('ступень 2: мишени качаются', L[1].sway >= 2, JSON.stringify(L[1]));
  ck('ступень 3: мишень едет по перекладине, в воротах встаёт кто-то из ребят', L[2].ride >= 1 && L[2].gk === 'val', JSON.stringify(L[2]));
  ck('ступень 4: мишени меньше, бегает собака', L[3].hw < L[0].hw && L[3].dog && L[2].dog === false, JSON.stringify(L[3]));
  ck('ступень 5 и дальше: две по перекладине, вратари меняются (Валенок, Рикошет, Юла)', L[4].ride >= 2 && L[4].gk === 'rik' && L[5].gk === 'yula', L.map(x => x.gk).join(','));
  ck('с каждой ступенью мишени не больше, а скорость мишеней и вратаря не меньше', mono(x => x.hw, false) && mono(x => x.v, true) && mono(x => x.gv, true) && L[6].hw < L[3].hw && L[6].v > L[4].v, L.map(x => x.hw + '/' + Math.round(x.v) + '/' + Math.round(x.gv)).join(' '));
  ck('двор усложняется ровно каждые 5 бросков', unit.steps.length >= 15 && unit.steps.every(s => s[1] === Math.floor(s[0] / 5)), unit.steps.map(s => s.join(':')).join(' '));
  ck('попал с выдохом: серия +1, мишень сбита, бросок идеальный', unit.hit[0] === 1 && unit.hit[1] === 1 && unit.hit[2] === 1 && unit.hit[3] === false && unit.hit[5] === 'play', JSON.stringify(unit.hit));
  ck('промах после попадания: серия оборвалась, попытка кончилась, голова греется', unit.cut[0] === 'cut' && unit.cut[1].join() === '1' && unit.cut[2] === 1 && unit.cut[3] >= 0.3, JSON.stringify(unit.cut));
  ck('вторая попытка: серия и сложность с начала, голова остаётся тёплой', unit.next === 'next' && unit.try2[0] === 'play' && unit.try2[1] === 2 && unit.try2[2] === 0 && unit.try2[3] === 0 && unit.try2[4] >= 0.3, JSON.stringify([unit.next, unit.try2]));
  ck('две попытки, в зачёт лучшая', unit.three[0] === 3 && unit.done[0] === 'done' && unit.done[1].join() === '1,3' && unit.done[2] === 3, JSON.stringify(unit.done));
  ck('пристрелка: два промаха с нуля попытку не жгут, третий жжёт', unit.free1[0] === 'play' && unit.free1[2] === 0 && unit.free2[0] === 'play' && unit.free2[1] === 2 && unit.free3[0] === 'cut' && unit.free3[1].join() === '0', JSON.stringify([unit.free1, unit.free2, unit.free3]));
  ck('режим «до фонаря»: промах обнуляет серию, попытка идёт', unit.timed[0] === 'play' && unit.timed[1] === 0 && unit.timed[2] === 1 && unit.timed[3] === 0, JSON.stringify(unit.timed));
  ck('бросок без выдоха греет голову', unit.rush >= 0.14, String(unit.rush));
  ck('горячая голова (от 0.66): попадание не идёт в серию, серия рвётся', unit.hot[0] === 1 && unit.hot[1] === 1 && unit.hot[2] === 2 && unit.hot[3] === 1 && unit.hot[4] === 'cut', JSON.stringify(unit.hot));
  ck('полный выдох остужает голову ниже «горит»', unit.full && unit.cool < 0.66, String(unit.cool));
  ck('палец дёргается: выдох не идёт', unit.shaky < 0.3, String(unit.shaky));
  ck('мишень качается: надо выбирать момент', unit.timeBad[1] === 0 && unit.timeGood[0] === 1 && unit.timeGood[1] === 1, JSON.stringify([unit.timeBad, unit.timeGood]));
  ck('вратарь двора ловит низовой бросок: серия оборвалась', unit.save[0] === 1 && unit.save[2] === 'cut' && unit.save[3] === true && unit.save[4] === 'ВРАТАРЬ ПОЙМАЛ', JSON.stringify(unit.save));
  ck('снежок на перекладине вратарю не достать', unit.over[0] === 0 && unit.over[1] === 1 && unit.over[3] === 1, JSON.stringify(unit.over));
  ck('собака перед мишенью уносит шайбу: серия оборвалась', unit.dog[0] === 1 && unit.dog[1] === true && unit.dog[3] === 'cut' && unit.dog[4] === true, JSON.stringify(unit.dog));
  ck('золотая банка: серия +2', unit.gold[0] === 2 && unit.gold[1] === 1, JSON.stringify(unit.gold));
  ck('снежная баба: +1, голова слетела, к новой ступени её слепили заново', unit.baba[0] === 1 && unit.baba[1] === 1 && unit.baba[2] === false && unit.baba[3] === true, JSON.stringify(unit.baba));
  ck('сосулька с гаража: +1 и голова остыла', unit.ice[0] === 1 && unit.ice[1] === 1 && unit.ice[2] === false && unit.ice[3] === 0, JSON.stringify(unit.ice));
  ck('окно соседа: попытка сгорела сразу, сосед и ребята кричат', unit.win0[0] === 'cut' && unit.win0[1] === 1 && unit.win0[2] === 1 && unit.win0[3].join() === '0' && unit.win0[4].includes('nb') && unit.win0[4].includes('sht'), JSON.stringify(unit.win0));
  ck('окно соседа обрывает серию', unit.win2[0] === 'cut' && unit.win2[1].join() === '2' && unit.win2[2] === 'ОКНО СОСЕДА', JSON.stringify(unit.win2));
  ck('ребята кричат на сериях 5, 10 и 15', unit.evs.join() === 'cheer5,cheer10,beat,cheer15' && unit.say[4].split('+').length >= 2 && unit.say[9].split('+').length >= 2 && unit.say[14].split('+').length >= 2 && unit.say[2] === '', JSON.stringify([unit.evs, unit.say[4], unit.say[9], unit.say[14]]));
  ck('рекорд Штанги на дощечке: сравнял на 12, побил на 13', unit.say[11] === 'sht' && unit.say[12].includes('sht') && unit.beat[1] === true && unit.beat[2] === 12 && unit.wasBeat === true, JSON.stringify([unit.say[11], unit.say[12], unit.beat]));
  // 3. живая песочница
  const fits = async n => { const r = await p.evaluate(() => { const bad = []; const W = innerWidth, H = innerHeight, bk = document.getElementById('back').getBoundingClientRect(); document.querySelectorAll('#menu > *, #menu button, .rk button, .rk h1, .rk section, .rk-final, .rk canvas, .rk-grid div, .rk-tries div, .rk-tag').forEach(e => { const q = e.getBoundingClientRect(); if (!q.width) return; if (q.left < -0.5 || q.right > W + 0.5) bad.push(e.className + ' вылез вбок'); if (e.scrollWidth > e.clientWidth + 1 && e.tagName !== 'CANVAS') bad.push((e.className || e.tagName) + ' текст не влез');
        if (e.tagName !== 'CANVAS' && e.id !== 'menu' && q.left < bk.right && q.right > bk.left && q.top < bk.bottom && q.bottom > bk.top) { const rg = document.createRange(); rg.selectNodeContents(e); const tq = rg.getBoundingClientRect(); if (tq.width && tq.left < bk.right && tq.right > bk.left && tq.top < bk.bottom && tq.bottom > bk.top) bad.push('кнопка «двор» налезла на ' + (e.className || e.id || e.tagName)); } });
      const f = document.querySelector('.rk-foot'), bd = document.querySelector('.rk-body'); if (f && f.getBoundingClientRect().bottom > H + 0.5) bad.push('низ экрана обрезан'); if (bd && bd.scrollHeight > bd.clientHeight + 1) bad.push('экран не влез без прокрутки'); return bad; }); ck('экран «' + n + '» аккуратный: ничего не вылезает и не налезает', r.length === 0, r.join('; ')); };
  const link = await p.evaluate(() => { const a = document.getElementById('back'), s = getComputedStyle(a), r = a.getBoundingClientRect(); return [a.getAttribute('href'), s.position, s.right, s.top, r.width, r.height, a.textContent]; });
  ck('кнопка-ссылка «← ДВОР» на dvor.html в правом верхнем углу', link[0] === 'dvor.html' && link[1] === 'fixed' && link[2] === '8px' && link[3] === '8px' && link[4] >= 44 && link[5] >= 30 && link[6].includes('ДВОР'), JSON.stringify(link));
  await shot('rekord-00-menu'); await fits('песочница');
  await p.click('#go'); await p.waitForTimeout(250); ck('перед первым заходом показано правило', (await p.innerText('.rk')).includes('ОСОБЫЕ МИШЕНИ') && (await p.innerText('.rk')).includes('12'), ''); await shot('rekord-01-rule'); await fits('правило');
  await p.click('.rk-btn'); await p.waitForTimeout(500); await shot('rekord-02-yard');
  const canvasOk = await p.evaluate(() => { const c = document.querySelector('.rk canvas').getBoundingClientRect(), e = document.querySelector('.rk-exit').getBoundingClientRect(); return c.bottom <= e.top + 0.5 && c.top >= 0 && c.width <= innerWidth && e.bottom <= innerHeight + 0.5 && Math.abs(c.width / c.height - 320 / 500) < 0.01; }); ck('двор целиком на экране, кнопка под ним', canvasOk, '');
  const hudFree = () => p.evaluate(() => { const c = document.querySelector('.rk canvas').getBoundingClientRect(), a = document.getElementById('back').getBoundingClientRect(), q = window.__run.state(), k = c.width / 320; return [Math.round(c.left + q.hudR * k), Math.round(a.left), Math.round(c.top + q.hudB * k), Math.round(a.bottom)]; });
  const hf = await hudFree(); ck('кнопка «двор» не налезает на счёт (390x844)', hf[0] < hf[1] - 4 || hf[3] < hf[2] - 40, JSON.stringify(hf));
  const box = await (await p.$('.rk canvas')).boundingBox(); const cdp = await c.newCDPSession(p);
  const st = () => p.evaluate(() => { const q = window.__run.state(); return q && { n: q.n, best: q.best, shots: q.shots, hits: q.hits, heat: q.heat, breath: q.breath, up: q.tg.map(t => t.up), ph: q.ph, tries: q.tries, free: q.free }; });
  const fx = x => box.x + x / 320 * box.width, fy = box.y + box.height * 0.7;
  const tgx = await p.evaluate(() => window.__run.state().tg.map(t => t.x0));
  // палец: поставил, держит, отпустил
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: fx(tgx[0]), y: fy, id: 1 }] }); await p.waitForTimeout(450); await shot('rekord-03-aim'); await p.waitForTimeout(900);
  const s1 = await st(); ck('палец держится ровно: выдох полный', s1.breath >= 0.99, String(s1.breath)); await shot('rekord-04-full');
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(470); await shot('rekord-05-hit'); await p.waitForTimeout(500);
  const s2 = await st(); ck('отпустил палец: бросок, мишень сбита, серия 1', s2.shots === 1 && s2.hits === 1 && s2.n === 1 && s2.up[0] === false, JSON.stringify(s2));
  // бросок без выдоха в середину ворот: серия рвётся, попытка кончается, идёт вторая
  await p.touchscreen.tap(fx(160), fy); await p.waitForTimeout(800); await shot('rekord-06-cut');
  const s3 = await st(); ck('бросок мимо мишени: серия оборвалась, попытка 1 кончилась', s3.ph === 'cut' && s3.tries.join() === '1' && s3.heat > 0.4, JSON.stringify(s3));
  await p.waitForFunction(() => window.__run.state().ph === 'next', null, { timeout: 5000 }); await p.waitForTimeout(900); await shot('rekord-07-next');
  await p.touchscreen.tap(fx(160), fy); await p.waitForTimeout(300); const s4 = await st(); ck('касание запускает вторую попытку', s4.ph === 'play' && s4.n === 0 && s4.shots === 2 && s4.tries.join() === '1', JSON.stringify(s4));
  // расставленные сцены: посмотреть глазами
  const stage = async (name, fn, wait) => { await p.evaluate(fn); await p.waitForTimeout(wait || 250); await shot(name); const h = await p.evaluate(() => { const q = window.__run.state(); return q ? q.hudR : 0; }); return h; };
  const prep = 'const R = window.__rekord, q = window.__run.state(); q.left = 60; q.tries = []; q.tryN = 1; q.ph = "play"; q.msg = null; q.bub = []; q.puck = { s: "ready", t: 0 }; q.held = false;';
  await stage('rekord-10-sway', new Function(prep + 'q.lv = 1; q.goldN = 0; q.rnd = () => 0.3; R.layout(q); q.lvN = 2; q.n = 6; q.best = 6; q.rnd = Math.random;'), 500);
  await stage('rekord-11-cheer5', new Function(prep + 'q.n = 4; const t = q.tg.filter(t => t.up)[0]; q.px = 160; q.puck = { s: "fly", t: 0, T: 0.01, x0: 160, y0: 424, x1: R.tx(t, q.T + 0.01), y1: t.y, hot: false, ideal: true, breath: true };'), 700);
  await stage('rekord-12-keeper', new Function(prep + 'q.lv = 2; R.layout(q); q.lvN = 1; q.n = 10; q.best = 10; q.bub.push({ who: "gk", text: "Я в ворота!", l: 3 }); q.gk.say = 2;'), 400);
  await stage('rekord-13-save', new Function(prep + 'q.n = 10; q.aHits = 5; const X = R.gx(q, q.T + 0.02); q.puck = { s: "fly", t: 0, T: 0.02, x0: q.px, y0: 424, x1: X, y1: 80, hot: false, ideal: true, breath: true };'), 600);
  await stage('rekord-14-dog', new Function(prep + 'q.lv = 3; R.layout(q); q.lvN = 3; q.n = 15; q.best = 15; q.started = true; q.dog.on = true; q.dog.n = 2; q.dog.x = 150; q.dog.dir = 1; q.dog.sit = 3; q.dog.has = false;'), 400);
  await stage('rekord-15-dogtook', new Function(prep + 'q.aHits = 5; q.n = 15; q.dog.x = 150; q.dog.sit = 3; q.puck = { s: "fly", t: 0, T: 0.02, x0: q.px, y0: 424, x1: 150, y1: 112, hot: false, ideal: true, breath: true }; q.tg.forEach(t => { if (t.mv === "sway") { t.amp = 0; t.x0 = 150; } });'), 700);
  await stage('rekord-16-level5-gold', new Function(prep + 'q.lv = 4; q.goldN = 0; q.rnd = () => 0.2; R.layout(q); q.rnd = Math.random; q.ice.up = true; q.n = 11; q.best = 11; q.lvN = 4; q.heat = 0.45; q.held = true; q.started = true; q.ax = 68; q.fx = 68; q.breath = 0.6;'), 500);
  await stage('rekord-17-icicle', new Function(prep + 'q.heat = 0.5; q.n = 11; q.aHits = 6; q.puck = { s: "fly", t: 0, T: 0.02, x0: q.px, y0: 424, x1: R.icicle.x, y1: R.icicle.y, hot: false, ideal: true, breath: true };'), 500);
  await stage('rekord-18-beat-shtanga', new Function(prep + 'q.heat = 0; q.n = 12; q.aHits = 8; q.tied = true; q.puck = { s: "fly", t: 0, T: 0.02, x0: q.px, y0: 424, x1: R.baba.x, y1: R.baba.y, hot: false, ideal: true, breath: true };'), 600);
  const beat = await p.evaluate(() => { const q = window.__run.state(); return [q.beat, q.n, q.babaN]; }); ck('на экране: рекорд Штанги побит, дощечка стала твоей', beat[0] === true && beat[1] === 13, JSON.stringify(beat));
  await stage('rekord-19-window', new Function(prep + 'q.n = 13; q.puck = { s: "fly", t: 0, T: 0.02, x0: q.px, y0: 424, x1: R.win.x, y1: R.win.y, hot: false, ideal: false, breath: true };'), 700);
  await stage('rekord-20-lamp', new Function('const q = window.__run.state(); q.tries = []; q.ph = "play"; q.msg = null; q.bub = []; q.puck = { s: "ready", t: 0 }; q.left = 2.4; q.started = true; q.n = 9;'), 300);
  // маленький телефон: двор упирается в верх экрана, кнопка «двор» ложится на небо, а не на счёт
  await p.setViewportSize({ width: 360, height: 640 }); await p.waitForTimeout(300); await p.evaluate(() => { const q = window.__run.state(); q.left = 60; q.n = 28; q.rec = 28; q.best = 28; }); await p.waitForTimeout(150);
  const hs = await hudFree(); ck('кнопка «двор» не налезает на счёт (360x640, серия и рекорд двузначные)', hs[0] < hs[1] - 2, JSON.stringify(hs)); await shot('rekord-21-small'); await p.setViewportSize({ width: 390, height: 844 });
  await p.evaluate(() => window.__sandbox.back());
  // свои звуки и результат наружу
  const snd = await p.evaluate(() => new Promise(res => { const m = document.createElement('div'); m.style.cssText = 'position:fixed;inset:0'; document.body.appendChild(m); const got = { can: 0, snow: 0, shot: 0, full: 0, cut: 0, end: 0, gold: 0, baba: 0, ice: 0 }, sfx = {}; Object.keys(got).forEach(k => sfx[k] = () => got[k]++);
    const r = window.__rekord.run({ mount: m, rec: 0, limit: 9, bot: 'calm', sfx: sfx, buzz: () => {}, onDone: x => { r.stop(); m.remove(); res({ got: got, res: x }); } }); }));
  ck('каждое попадание со своим звуком', snd.got.can + snd.got.snow + snd.got.gold + snd.got.baba + snd.got.ice === snd.res.hits && snd.got.shot === snd.res.shots && snd.got.end === 1 && snd.res.hits > 3, JSON.stringify(snd.got));
  ck('результат захода отдан наружу: лучшая из двух попыток', snd.res.tries.length === 2 && snd.res.best === Math.max(...snd.res.tries) && snd.res.best > 2 && snd.res.isRec === true && snd.res.rec === snd.res.best && snd.res.shtRec === 12 && snd.res.beatSht === (snd.res.best > 12), JSON.stringify(snd.res));
  if (!FAST) {
    // заход спокойного бота на экране, по-английски
    await p.goto('file://' + D + '/rekord.html?go=1&bot=calm&limit=40&lang=en'); await p.evaluate(() => document.fonts.ready);
    const waitS = (f, n) => p.waitForFunction(f, null, { timeout: 120000, polling: 16 }).then(() => shot(n)).catch(() => ck('снимок ' + n, false, 'не дождался'));
    await waitS(() => { const q = window.__run && window.__run.state(); return q && q.lv === 1 && q.puck.s === 'fly' && q.puck.t > q.puck.T * 0.6; }, 'rekord-30-live-sway-en');
    await waitS(() => { const q = window.__run && window.__run.state(); return q && q.cheer > 1.2; }, 'rekord-31-live-cheer-en');
    await waitS(() => { const q = window.__run && window.__run.state(); return q && q.lv >= 2 && q.gk && q.puck.s === 'ready' && q.held; }, 'rekord-32-live-keeper-en');
    await waitS(() => { const q = window.__run && window.__run.state(); return q && q.dog.on && q.dog.x > 100 && q.dog.x < 220; }, 'rekord-33-live-dog-en');
    await p.waitForFunction(() => window.__run.view() === 'end', null, { timeout: 200000 }); await p.waitForTimeout(200); await shot('rekord-34-record-en'); await fits('итог, рекорд (английский)');
    const rec = await p.evaluate(() => [window.__last, window.__sandbox.S.rec, JSON.parse(localStorage.getItem('ce-rekord2-sandbox')).rec]);
    const endTxt = await p.innerText('.rk');
    ck('рекорд серии записан (отдельный ключ, не старый рекорд двора)', rec[0].isRec && rec[0].best >= 5 && rec[1] === rec[0].best && rec[2] === rec[0].best && endTxt.includes('NEW RECORD'), JSON.stringify(rec));
    ck('английский итог без русских букв', !/[А-Яа-яЁё]/.test(endTxt), endTxt.replace(/\s+/g, ' ').slice(0, 120));
    // заход мимо мишеней по-русски: рекорд не падает
    await p.goto('file://' + D + '/rekord.html?go=1&bot=rush&lang=ru'); await p.evaluate(() => document.fonts.ready);
    await p.waitForFunction(() => { const q = window.__run && window.__run.state(); return q && q.heat >= 0.66 && q.puck.s === 'ready' && q.ph === 'play'; }, null, { timeout: 70000, polling: 16 }); await shot('rekord-35-hot');
    await p.waitForFunction(() => window.__run.view() === 'end', null, { timeout: 70000 }); await p.waitForTimeout(200); await shot('rekord-36-end'); await fits('итог без рекорда');
    const rec2 = await p.evaluate(() => [window.__last, window.__sandbox.S.rec]); ck('слабый заход рекорд не трогает', rec2[0].isRec === false && rec2[1] === rec[1] && rec2[0].rec === rec[1] && (await p.innerText('.rk')).includes('ФОНАРЬ МИГНУЛ'), JSON.stringify(rec2));
    await p.click('[data-rk="exit"]'); await p.waitForTimeout(200); ck('выход возвращает в песочницу, рекорд виден в меню', !(await p.evaluate(() => document.body.classList.contains('play'))) && (await p.innerText('#rec')).trim() === String(rec[1]), '');
    // английское правило и меню
    await p.goto('file://' + D + '/rekord.html?lang=en'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200); await shot('rekord-37-menu-en'); await fits('песочница (английский)');
    await p.click('#rule'); await p.waitForTimeout(250); await shot('rekord-38-rule-en'); await fits('правило (английский)'); ck('английское правило без русских букв', !/[А-Яа-яЁё]/.test(await p.innerText('.rk')), '');
  }
  ck('ошибок в игре нет', errs.length === 0, errs.join(' | '));
  let fail = 0; for (const [ok, n, d] of checks) { if (!ok) fail++; console.log((ok ? 'ok   ' : 'FAIL ') + n + (d ? '  [' + d + ']' : '')); }
  console.log(fail ? 'FAIL: ' + fail : 'PASS: двор на рекорд работает (' + checks.length + ' проверок, ' + N + ' заходов на бота)'); await b.close(); process.exit(fail ? 1 : 0);
})();
