// Проверка «Аэрохоккея 2.0»: node air2check.js [партий на соперника]. Компьютер играет сам с собой без рисования, потом живая песочница air2.html.
// Снимки 390x844 кладутся в папку из AIR2_OUT (по умолчанию minigames/shots, её можно стереть).
const { chromium } = require('playwright'); const fs = require('fs'); const D = __dirname; const N = +process.argv[2] || 60; const OUT = process.env.AIR2_OUT || D + '/shots';
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const checks = []; const ck = (n, ok, d) => checks.push([!!ok, n, d]);
  const src = fs.readFileSync(D + '/air2-next.js', 'utf8') + fs.readFileSync(D + '/air2.html', 'utf8'); ck('в текстах нет длинного тире', !src.includes(String.fromCharCode(8212)), '');
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2 });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + D + '/air2.html'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  const shot = n => p.screenshot({ path: OUT + '/' + n + '.png' });
  // 1. партии без рисования: каждый соперник против обычного игрока
  const riv = await p.evaluate(() => window.__air2.rivals.map(r => ({ name: r.name, txt: [r.hi, r.g1, r.g0, r.win, r.lose, r.style] })));
  ck('соперников пять, первый Штанга', riv.length === 5 && riv[0].name === 'ШТАНГА', riv.map(r => r.name).join(', '));
  ck('реплики на столе короткие (до 44 знаков вместе с именем)', riv.every(r => r.txt.slice(0, 3).every(t => (r.name + ': ' + t).length <= 44)), '');
  const tot = { spawn: 0, took: [0, 0], kinds: { two: 0, big: 0, gate: 0 }, twoMax: 1, big: 0, nar: 0 };
  for (let i = 0; i < riv.length; i++) {
    const r = await p.evaluate(a => window.__air2.sim(a[0], a[1]), [N, i]);
    ck(riv[i].name + ': ни одна партия не зависла', r.hung === 0, 'зависло ' + r.hung);
    ck(riv[i].name + ': обе стороны выигрывают (ни одна не чаще 85%)', r.top / r.n <= 0.85 && r.bottom / r.n <= 0.85 && r.top > 0 && r.bottom > 0, 'соперник ' + r.top + ', игрок ' + r.bottom);
    ck(riv[i].name + ': партия длится от 40 секунд до 4 минут', r.sec / r.n >= 40 && r.sec / r.n <= 240, Math.round(r.sec / r.n) + ' с в среднем');
    tot.spawn += r.spawn; tot.took[0] += r.took[0]; tot.took[1] += r.took[1]; for (const k in r.kinds) tot.kinds[k] += r.kinds[k]; tot.twoMax = Math.max(tot.twoMax, r.twoMax); tot.big += r.bigSeen; tot.nar += r.narSeen;
  }
  // 2. бонусы
  const games = N * riv.length;
  ck('бонусы появляются иногда (от 1 до 8 за партию)', tot.spawn / games >= 1 && tot.spawn / games <= 8, (tot.spawn / games).toFixed(1) + ' за партию');
  ck('бонусы берут обе стороны, никто не берёт больше 65%', tot.took[0] > 0 && tot.took[1] > 0 && Math.max(tot.took[0], tot.took[1]) / (tot.took[0] + tot.took[1]) <= 0.65, 'игрок ' + tot.took[0] + ', соперник ' + tot.took[1]);
  ck('сработали все три бонуса', tot.kinds.two > 0 && tot.kinds.big > 0 && tot.kinds.gate > 0 && tot.twoMax === 2 && tot.big > 0 && tot.nar > 0, JSON.stringify(tot.kinds));
  const off = await p.evaluate(n => window.__air2.sim(n, 0, { bonus: false }), 20); ck('с выключенными бонусами они не появляются', off.spawn === 0 && off.took[0] + off.took[1] === 0 && off.hung === 0, '');
  const unit = await p.evaluate(() => {
    const A = window.__air2, o = {}; let a, i;
    // бита больше: на 8 секунд, потом как была
    a = A.make('ai', 0, { sim: 1, bonus: false }); a.ph = 'play'; a.ps[0].y = 220; a.bon = { k: 'big', x: 100, y: 220, t: 7 }; A.take(a, 0, a.ps[0]); o.big = [A.R(a, 0), A.R(a, 1)]; a.ps[0].x = 300; for (i = 0; i < 60 * 9 && a.ph === 'play'; i++) { a.ps[0].x = 300; a.ps[0].y = 220; a.ps[0].vx = a.ps[0].vy = 0; A.step(a, 1 / 60); } o.bigAfter = A.R(a, 0);
    // ворота уже: шайба в край ворот отскакивает, без бонуса там гол
    const edge = nar => { const g = A.make('pvp', 0, { sim: 0, bonus: false }); g.ph = 'play'; if (nar) { g.bon = { k: 'gate', x: 100, y: 220, t: 7 }; A.take(g, 0, g.ps[0]); } g.m[0].x = g.m[0].tx = 40; g.m[0].y = g.m[0].ty = 300; g.ps[0] = { x: 160 - 45, y: 400, vx: 0, vy: 500, hs: 1 }; for (let k = 0; k < 30 && g.ph === 'play'; k++) A.step(g, 1 / 60); return [g.sc[1], A.gh(g, 0), A.gh(g, 1)]; };
    o.gateOff = edge(false); o.gateOn = edge(true);
    // две шайбы: вторая появляется, после гола снова одна
    a = A.make('pvp', 0, { sim: 0, bonus: false }); a.ph = 'play'; a.bon = { k: 'two', x: 100, y: 220, t: 7 }; A.take(a, 1, a.ps[0]); o.two = a.ps.length; a.m[1].x = a.m[1].tx = 40; a.ps[1].x = 160; a.ps[1].y = 30; a.ps[1].vy = -600; a.ps[1].vx = 0; for (i = 0; i < 20 && a.ph === 'play'; i++) A.step(a, 1 / 60); o.twoGoal = a.sc[0]; for (i = 0; i < 200 && a.ph !== 'play'; i++) A.step(a, 1 / 60); o.twoAfter = a.ps.length;
    // правило головы: пропустил, бита меньше; секунда на месте возвращает
    a = A.make('pvp', 0, { sim: 0, bonus: false }); a.ph = 'play'; a.m[0].x = a.m[0].tx = 40; a.ps[0] = { x: 160, y: 420, vx: 0, vy: 500, hs: -1 }; const r0 = A.R(a, 0); for (i = 0; i < 30 && a.ph === 'play'; i++) A.step(a, 1 / 60); o.heat = a.heat[0]; o.r = [r0, A.R(a, 0)]; a.m[0].id = 1; for (i = 0; i < 60 * 3; i++) A.step(a, 1 / 60); o.cool = a.heat[0]; o.r.push(A.R(a, 0));
    return o;
  });
  ck('«бита больше»: бита того, кто взял, растёт на 8 секунд и возвращается', unit.big[0] === 24 && unit.big[1] === 18 && unit.bigAfter === 18, JSON.stringify([unit.big, unit.bigAfter]));
  ck('«ворота уже»: свои ворота сужаются, шайба в край отскакивает', unit.gateOff[0] === 1 && unit.gateOn[0] === 0 && unit.gateOn[1] < unit.gateOff[1] && unit.gateOn[2] === unit.gateOff[2], JSON.stringify([unit.gateOff, unit.gateOn]));
  ck('«две шайбы»: на столе две, после гола снова одна', unit.two === 2 && unit.twoGoal === 1 && unit.twoAfter === 1, JSON.stringify([unit.two, unit.twoGoal, unit.twoAfter]));
  ck('правило головы: пропустил, бита меньше; секунда на месте возвращает', unit.heat > 0.3 && unit.r[1] < unit.r[0] && unit.cool === 0 && unit.r[2] === unit.r[0], JSON.stringify(unit.r));
  // 3. живая песочница
  const fits = async n => { const r = await p.evaluate(() => { const bad = []; const W = innerWidth, H = innerHeight; document.querySelectorAll('#menu > *, .a2 button, .a2 h1, .a2 section, .a2-final, .a2 canvas, .a2-champ').forEach(e => { const q = e.getBoundingClientRect(); if (!q.width) return; if (q.left < -0.5 || q.right > W + 0.5) bad.push(e.className + ' вылез вбок'); if (e.scrollWidth > e.clientWidth + 1 && e.tagName !== 'CANVAS') bad.push((e.className || e.tagName) + ' текст не влез'); });
      const f = document.querySelector('.a2-foot'), bd = document.querySelector('.a2-body'); if (f && f.getBoundingClientRect().bottom > H + 0.5) bad.push('низ экрана обрезан'); if (bd && bd.scrollHeight > bd.clientHeight + 1) bad.push('экран не влез без прокрутки'); return bad; }); ck('экран «' + n + '» аккуратный: ничего не вылезает', r.length === 0, r.join('; ')); };
  await shot('air2-0-menu'); await fits('песочница');
  await p.click('#go'); await p.waitForTimeout(250); await shot('air2-1-ladder'); await fits('лестница');
  ck('лестница: открыт только первый соперник', await p.evaluate(() => document.querySelectorAll('.a2-riv[data-a2]').length === 1 && document.querySelectorAll('.a2-riv[disabled]').length === 4), '');
  await p.click('.a2-btn'); await p.waitForTimeout(250); ck('перед первой игрой показаны правило головы и бонусы', (await p.innerText('.a2')).includes('ГОЛОВА') && (await p.innerText('.a2')).includes('БОНУСЫ'), ''); await shot('air2-2-rule'); await fits('правило');
  await p.click('.a2-btn'); await p.waitForTimeout(700); await shot('air2-3-table-start');
  const st = () => p.evaluate(() => { const a = window.__run.state(); return a && { ph: a.ph, sc: a.sc, heat: a.heat, riv: a.riv, mode: a.mode }; });
  ck('стол открыт, соперник Штанга', (await st()).riv === 0 && (await p.evaluate(() => window.__run.view())) === 'table', '');
  await p.waitForTimeout(1300);
  // стол с бонусом, двумя шайбами и горячей головой: для снимка
  await p.evaluate(() => { const a = window.__run.state(); a.bonT = 99; a.bon = { k: 'gate', x: 236, y: 220, t: 6 }; a.big[0] = 7; a.nar[1] = 9; a.heat[1] = 0.7; a.two = 9; a.ps.push({ x: 90, y: 300, vx: 30, vy: -20, hs: -1 }); a.say = { x: window.__air2.rivals[0].g1, t: 1.5 }; a.note = { k: 'big', s: 0, t: 1.5 }; });
  await p.waitForTimeout(150); await shot('air2-4-table-bonus');
  const canvasOk = await p.evaluate(() => { const c = document.querySelector('.a2 canvas').getBoundingClientRect(), e = document.querySelector('.a2-exit').getBoundingClientRect(); return c.bottom <= e.top + 0.5 && c.top >= 0 && c.width <= innerWidth && e.bottom <= innerHeight + 0.5 && Math.abs(c.width / c.height - 320 / 440) < 0.01; }); ck('стол целиком на экране, кнопка «выйти» под ним', canvasOk, '');
  await p.evaluate(() => { const a = window.__run.state(); a.ps.length = 1; a.two = 0; a.bon = null; a.big[0] = 0; a.nar[1] = 0; a.heat[1] = 0; a.ph = 'play'; a.ps[0] = { x: 160, y: 420, vx: 0, vy: 500, hs: -1 }; a.m[0].tx = 40; a.m[0].x = 40; });
  await p.waitForTimeout(700); const h1 = await st(); ck('пропустил: счёт соперника +1, голова нагрелась', h1.sc[1] === 1 && h1.heat[0] > 0.3, JSON.stringify(h1));
  const box = await (await p.$('.a2 canvas')).boundingBox(); const cdp = await c.newCDPSession(p); const pt = (x, y, id) => ({ x: box.x + box.width * x, y: box.y + box.height * y, id });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt(0.3, 0.8, 1)] }); await p.waitForTimeout(2800);
  const h2 = await st(); ck('палец на месте дольше секунды: голова остыла', h2.heat[0] < h1.heat[0] - 0.2, h1.heat[0].toFixed(2) + ' -> ' + h2.heat[0].toFixed(2)); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  // победа и поражение
  const finish = async win => { await p.evaluate(w => { const a = window.__run.state(); a.sc = w ? [4, 0] : [0, 4]; a.ph = 'play'; a.bon = null; a.ps = [{ x: 160, y: w ? 20 : 420, vx: 0, vy: w ? -600 : 600, hs: -1 }]; a.m[w ? 1 : 0].x = a.m[w ? 1 : 0].tx = 40; a.cfg = [a.cfg[0], { v: 0, gy: 60, gk: 0, err: 0, tick: 1, back: 0, push: 0, side: 0, zone: 0 }]; }, win); await p.waitForFunction(() => { const a = window.__run.state(); return a && a.ph === 'end' && a.t <= 0; }, null, { timeout: 6000 }); };
  await finish(false); await shot('air2-5-table-end'); await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2); await p.waitForTimeout(250);
  let S = await p.evaluate(() => window.__sandbox.S.air2); ck('проиграл Штанге: лестница на месте, серия побед ноль', S.beat === 0 && S.streak === 0 && S.n === 1, JSON.stringify(S)); await shot('air2-6-end-lose'); await fits('итог, поражение');
  const names = riv.map(r => r.name);
  for (let i = 0; i < 5; i++) {
    await p.click('.a2-btn'); await p.waitForTimeout(1800); const s0 = await st(); ck('на столе ' + names[i], s0 && s0.riv === i, JSON.stringify(s0));
    if (i === 3) { await p.evaluate(() => { const a = window.__run.state(); a.say = { x: window.__air2.rivals[3].hi, t: 1.5 }; }); await p.waitForTimeout(120); await shot('air2-7-table-rikoshet'); }
    await finish(true); await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2); await p.waitForTimeout(250);
    if (i === 0) { await shot('air2-8-end-win'); await fits('итог, победа'); }
  }
  S = await p.evaluate(() => window.__sandbox.S.air2); ck('победил всех пятерых: чемпион подъезда, рекорд побед подряд 5', S.beat === 5 && S.champ === 1 && S.best === 5 && S.streak === 5, JSON.stringify(S));
  ck('на экране итога есть отметка чемпиона', (await p.innerText('.a2')).includes('ЧЕМПИОН ПОДЪЕЗДА'), ''); await shot('air2-9-champion'); await fits('чемпион');
  const last = await p.evaluate(() => window.__last); ck('результат партии отдан наружу', last && last.champ === true && last.win === true && last.rival === 'yula' && last.sc[0] === 5, JSON.stringify(last));
  await p.click('[data-a2="ladder"]'); await p.waitForTimeout(250); await shot('air2-10-ladder-champ'); await fits('лестница чемпиона');
  ck('у чемпиона открыты все соперники и есть звезда', await p.evaluate(() => document.querySelectorAll('.a2-riv[data-a2]').length === 5 && !!document.querySelector('.a2-champ')), '');
  await p.reload(); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(250);
  ck('после перезагрузки отметка и рекорд на месте', (await p.innerText('#champ')).includes('ДА') && (await p.innerText('#best')).trim() === '5' && (await p.innerText('#beat')).includes('5'), '');
  // игра с другом на одном телефоне
  await p.click('#pvp'); await p.waitForTimeout(1900); const s1 = await st(); ck('игра с другом открывается сразу на столе', s1 && s1.mode === 'pvp', JSON.stringify(s1));
  const box2 = await (await p.$('.a2 canvas')).boundingBox(); const pt2 = (x, y, id) => ({ x: box2.x + box2.width * x, y: box2.y + box2.height * y, id });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt2(0.3, 0.8, 1), pt2(0.7, 0.2, 2)] }); await p.waitForTimeout(300);
  const two = await p.evaluate(() => { const a = window.__run.state(); return [a.m[0].id != null, a.m[1].id != null, Math.round(a.m[0].x), Math.round(a.m[1].x)]; });
  ck('два пальца ведут две биты одновременно', two[0] && two[1] && two[2] < 130 && two[3] > 190, JSON.stringify(two));
  await p.evaluate(() => { const a = window.__run.state(); a.bon = { k: 'two', x: 90, y: 220, t: 6 }; a.note = { k: 'gate', s: 1, t: 1.5 }; a.nar[1] = 8; a.big[1] = 5; a.heat[0] = 0.5; }); await p.waitForTimeout(150); await shot('air2-11-pvp');
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await p.click('.a2-exit'); await p.waitForTimeout(200); ck('выход возвращает в песочницу', !(await p.evaluate(() => document.body.classList.contains('play'))), '');
  ck('ошибок в игре нет', errs.length === 0, errs.join(' | '));
  let fail = 0; for (const [ok, n, d] of checks) { if (!ok) fail++; console.log((ok ? 'ok   ' : 'FAIL ') + n + (d ? '  [' + d + ']' : '')); }
  console.log(fail ? 'FAIL: ' + fail : 'PASS: аэрохоккей 2.0 работает (' + checks.length + ' проверок, ' + N + ' партий на соперника)'); await b.close(); process.exit(fail ? 1 : 0);
})();
