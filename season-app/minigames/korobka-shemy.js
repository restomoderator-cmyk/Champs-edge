// Проверка трёх схем управления пальцами: node korobka-shemy.js. Схемы: a кнопки, b жесты, c как в матче. Окна 390x844, 390x700, 360x640. Снимки схем: korobka-shots/shema-*.png
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'); const OUT = path.join(__dirname, 'korobka-shots'); const log = [], bad = [];
const say = s => { console.log(s); log.push(s); }, ok = (c, s) => { say((c ? 'да   ' : 'НЕТ  ') + s); if (!c) bad.push(s); };
(async () => { const b = await chromium.launch(), errs = [];
  for (const [w, h] of [[390, 844], [390, 700], [360, 640]]) { const W = w + 'x' + h + ': ';
    const pg = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true }); pg.on('pageerror', e => errs.push('' + e)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await pg.goto('file://' + path.join(__dirname, 'korobka-all.html') + '?go=1&tier=0&calm=1&seed=3&tut=0&w=clear&ctl=b&memo=1&slow=0'); await pg.waitForTimeout(1000); const cdp = await pg.context().newCDPSession(pg);
    const set = k => pg.evaluate(k => { const m = window.__run.m, K = window.KOR, h = m.hero, pk = m.puck, G = K.geo(), Y = G.CY; m.ph = 'play'; Promise.resolve().then(() => { m.hadP = m.puck.own === m.hero; }); m.tut = 1; for (const p of m.pl) { p.stun = p.fall = p.commit = p.out = p.pile = 0; p.tele = null; p.vx = p.vy = 0; p.dashCd = p.dekeCd = p.pokeCd = 0; } m.pile = null; m.hold = 0; m.stDown = null; m.auto = false; m.callT = -9; m.one = false; h.shv = null; m.pl[3].cfg.guard = 0; m.heat = 0.1; m.inp.jx = m.inp.jy = 0;
      h.x = 160; h.y = Y - 60; m.pl[3].x = 160; m.pl[3].y = Y - 84; m.pl[1].x = 70; m.pl[1].y = Y - 150; m.pl[4].x = 250; m.pl[4].y = Y - 200; m.pl[5].x = 90; m.pl[5].y = Y - 220; m.pl[2].x = 230; m.pl[2].y = Y + 60;
      if (k === 'puck') K.take(m, h, 'x'); else if (k === 'opp') K.take(m, m.pl[3], 'x'); else if (k === 'mate') K.take(m, m.pl[1], 'x'); else if (k === 'far') { h.x = 60; h.y = Y + 90; K.take(m, m.pl[3], 'x'); } }, k);
    const st = () => pg.evaluate(() => { const m = window.__run.m, v = window.__run.view(); return { pass: m.st.pass[0], shots: m.st.shots[0], deke: m.st.deke, poke: m.st.poke, shove: m.st.shove, call: m.callT > m.T, dash: m.hero.dashCd > 0, hold: m.hold, auto: !!m.auto, stDown: m.stDown != null, jx: m.inp.jx, jy: m.inp.jy, g: v.lastG, ctl: v.ctl, a: v.btn.a, bb: v.btn.b, memo: v.memo, side: m.lastAim }; });
    const Z = [w * 0.74, h * 0.6], J = [w * 0.22, h - 80];
    const T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((p, i) => ({ x: p[0], y: p[1], id: p[2] || i + 1 })) });
    const tap = async (ms = 60) => { await T('touchStart', [Z]); await pg.waitForTimeout(ms); await T('touchEnd', []); await pg.waitForTimeout(60); };
    const swipe = async (dx, dy) => { await T('touchStart', [Z]); await T('touchMove', [[Z[0] + dx / 2, Z[1] + dy / 2]]); await T('touchMove', [[Z[0] + dx, Z[1] + dy]]); await pg.waitForTimeout(40); const mid = await st(); await T('touchEnd', []); await pg.waitForTimeout(60); return mid; };
    const hold = async ms => { await T('touchStart', [Z]); await pg.waitForTimeout(ms); const mid = await st(); await T('touchEnd', []); await pg.waitForTimeout(60); return mid; };
    let s0, s1, r = [];
    // ---- схема Б: жесты
    await pg.screenshot({ path: path.join(OUT, 'shema-b-' + w + 'x' + h + '.png') }); s0 = await st(); r.push(['кнопок А и Б нет, памятка видна', s0.a.hid && s0.bb.hid && s0.memo && s0.ctl === 'b']);
    await set('puck'); s0 = await st(); await tap(); s1 = await st(); r.push(['касание с шайбой: пас', s1.pass === s0.pass + 1 && s1.shots === s0.shots && s1.g === 'pass']);
    await set('puck'); s0 = await st(); s1 = await swipe(0, -40); r.push(['мазок вверх: бросок сразу, до отпускания', s1.shots === s0.shots + 1 && s1.pass === s0.pass]);
    await set('puck'); await swipe(-30, -32); const vl = (await st()).side; await set('puck'); await swipe(30, -32); const vr = (await st()).side; r.push(['мазок влево-вверх и вправо-вверх: в разные углы', vl < vr]);
    await set('puck'); s0 = await st(); s1 = await swipe(40, 4); r.push(['мазок вбок с шайбой: финт', s1.deke === s0.deke + 1 && s1.shots === s0.shots && s1.pass === s0.pass]);
    await set('puck'); s0 = await st(); await T('touchStart', [Z]); await T('touchMove', [[Z[0] + 8, Z[1] - 9]]); await pg.waitForTimeout(60); await T('touchEnd', []); await pg.waitForTimeout(60); s1 = await st(); r.push(['касание с дрожью пальца 12 точек остаётся пасом, не мазком', s1.pass === s0.pass + 1 && s1.shots === s0.shots && s1.deke === s0.deke]);
    await set('puck'); s0 = await st(); s1 = await hold(450); const s1b = await st(); r.push(['удержание с шайбой не даёт ни паса, ни броска', s1b.pass === s0.pass && s1b.shots === s0.shots]);
    await set('opp'); s0 = await st(); await tap(); s1 = await st(); r.push(['касание вплотную без шайбы: тычок', s1.poke === s0.poke + 1]);
    await set('far'); s0 = await st(); s1 = await hold(420); const s1c = await st(); r.push(['удержание без шайбы: автоотбор, пока держишь; отпустил: кончился', s1.stDown && s1.auto && !s1c.stDown && !s1c.auto && s1c.pass === s0.pass]);
    await set('mate'); await tap(); s1 = await st(); r.push(['шайба у партнёра, касание: «ДАЙ!»', s1.call]);
    await set('opp'); await pg.evaluate(() => { window.__run.m.hero.y += 80; }); s0 = await st(); s1 = await swipe(-40, 6); r.push(['мазок вбок без шайбы: рывок', s1.dash && s1.poke === s0.poke]);
    await set('puck'); s0 = await st(); await T('touchStart', [J]); await T('touchMove', [[J[0] - 30, J[1] - 10]]); await T('touchStart', [[J[0] - 30, J[1] - 10, 1], [Z[0], Z[1], 2]]); await pg.waitForTimeout(50); s1 = await st(); await T('touchEnd', []); await pg.waitForTimeout(60); const s2 = await st(); r.push(['два пальца: джойстик держится, касание справа даёт пас', s1.jx < -0.4 && s2.pass === s0.pass + 1 && s2.jx === 0]);
    ok(r.every(q => q[1]), W + 'схема «Жесты»: ' + r.map(q => q[0] + (q[1] ? ' да' : ' НЕТ')).join('; '));
    // ---- схема В: как в матче
    r = []; await pg.evaluate(() => window.__run.setCtl('c')); await set('puck'); await pg.waitForTimeout(500); await pg.screenshot({ path: path.join(OUT, 'shema-c-' + w + 'x' + h + '.png') }); s0 = await st(); r.push(['внизу одна кнопка ФИНТ, памятка видна', /^ФИНТ/.test(s0.a.t) && s0.bb.hid && s0.memo]);
    s0 = await st(); await tap(70); s1 = await st(); r.push(['короткое касание с шайбой: пас', s1.pass === s0.pass + 1 && s1.shots === s0.shots]);
    await set('puck'); s0 = await st(); s1 = await hold(600); const s1d = await st(); r.push(['удержание: фокус идёт, отпустил: бросок (не пас)', s1.hold > 0 && s1.shots === s0.shots && s1d.shots === s0.shots + 1 && s1d.pass === s0.pass]);
    await set('puck'); s0 = await st(); { const c = s0.a.r; await pg.touchscreen.tap((c[0] + c[2]) / 2, (c[1] + c[3]) / 2); await pg.waitForTimeout(60); } s1 = await st(); r.push(['кнопка ФИНТ', s1.deke === s0.deke + 1]);
    await set('opp'); await pg.waitForTimeout(450); s0 = await st(); r.push(['без шайбы на месте ФИНТа кнопка РЫВОК', /^РЫВОК/.test(s0.a.t)]); await tap(); s1 = await st(); r.push(['короткое касание вплотную без шайбы: тычок', s1.poke === s0.poke + 1]);
    await set('far'); s0 = await st(); s1 = await hold(420); const s1e = await st(); r.push(['удержание без шайбы: автоотбор', s1.auto && !s1e.stDown]);
    await set('mate'); await tap(); s1 = await st(); r.push(['шайба у партнёра, касание: «ДАЙ!»', s1.call]);
    ok(r.every(q => q[1]), W + 'схема «Как в матче»: ' + r.map(q => q[0] + (q[1] ? ' да' : ' НЕТ')).join('; '));
    // ---- переключение посреди игры и схема А
    r = []; await set('puck'); await T('touchStart', [Z]); await pg.waitForTimeout(250); await pg.evaluate(() => window.__run.setCtl('a')); await T('touchEnd', []); await pg.waitForTimeout(500); s1 = await st(); await pg.screenshot({ path: path.join(OUT, 'shema-a-' + w + 'x' + h + '.png') });
    r.push(['смена схемы с пальцем на экране: фокус сброшен, кнопки ПАС и БРОСОК на месте', s1.hold === 0 && /^ПАС/.test(s1.a.t) && /^БРОСОК/.test(s1.bb.t) && !s1.memo]);
    s0 = await st(); await T('touchStart', [[w * 0.7, h * 0.45]]); await pg.waitForTimeout(60); await T('touchEnd', []); await pg.waitForTimeout(60); s1 = await st(); r.push(['в схеме «Кнопки» касание льда справа ничего не делает', s1.pass === s0.pass && s1.shots === s0.shots]);
    { const c = s1.bb.r; s0 = await st(); await pg.touchscreen.tap((c[0] + c[2]) / 2, (c[1] + c[3]) / 2); await pg.waitForTimeout(60); s1 = await st(); r.push(['кнопка БРОСОК', s1.shots === s0.shots + 1]); }
    { const cb = await pg.$('.kor-ctl'); await cb.tap(); await pg.waitForTimeout(80); s1 = await st(); r.push(['кнопка «УПР» на экране матча переключает схему', s1.ctl === 'b']); const sv = await pg.evaluate(() => { try { return JSON.parse(localStorage.getItem('kor_menu')).ctl; } catch (e) { return 'нет доступа'; } }); r.push(['выбор запомнен', sv === 'b' || sv === 'нет доступа']); }
    ok(r.every(q => q[1]), W + 'переключение и «Кнопки»: ' + r.map(q => q[0] + (q[1] ? ' да' : ' НЕТ')).join('; ')); await pg.close();
    // обучение в схемах Б и В проходится жестами
    for (const c of ['b', 'c']) { const p2 = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true }); p2.on('pageerror', e => errs.push('' + e)); await p2.goto('file://' + path.join(__dirname, 'korobka-all.html') + '?go=1&tier=0&calm=1&seed=3&tut=1&w=clear&slow=0&ctl=' + c); await p2.waitForTimeout(900); const c2 = await p2.context().newCDPSession(p2);
      const T2 = (type, pts) => c2.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((p, i) => ({ x: p[0], y: p[1], id: i + 1 })) }), tu = () => p2.evaluate(() => { const v = window.__run.view(); return v.tut ? v.tut.i : 9; }), wait = async i => { for (let k = 0; k < 50; k++) { if (await tu() >= i) return true; await p2.waitForTimeout(100); } return false; }; const sq = [];
      await T2('touchStart', [J]); await T2('touchMove', [[J[0] + 30, J[1] - 12]]); await p2.waitForTimeout(1500); await T2('touchEnd', []); sq.push(await wait(1));
      await p2.waitForTimeout(300); await T2('touchStart', [Z]); await p2.waitForTimeout(60); await T2('touchEnd', []); sq.push(await wait(2)); if (c === 'b' && w === 390 && h === 844) await p2.screenshot({ path: path.join(OUT, 'shema-b-obuchenie.png') });
      for (let k = 0; k < 40; k++) { if (await p2.evaluate(() => { const m = window.__run.m; return m.ph === 'play' && m.puck.own === m.hero; })) break; await p2.waitForTimeout(100); }
      if (c === 'b') { await T2('touchStart', [Z]); await T2('touchMove', [[Z[0], Z[1] - 20]]); await T2('touchMove', [[Z[0], Z[1] - 40]]); await T2('touchEnd', []); } else { await T2('touchStart', [Z]); await p2.waitForTimeout(700); await T2('touchEnd', []); } sq.push(await wait(3));
      for (let k = 0; k < 6 && await tu() < 4; k++) { await p2.evaluate(() => { const m = window.__run.m, o = m.pl[3]; m.hero.commit = 0; m.hero.pokeCd = 0; m.hero.vx = m.hero.vy = 0; m.hero.x = o.x; m.hero.y = o.y + 22; }); await p2.waitForTimeout(80); await T2('touchStart', [Z]); await p2.waitForTimeout(60); await T2('touchEnd', []); await p2.waitForTimeout(600); } sq.push(await wait(4));
      await p2.waitForTimeout(400); for (let k = 0; k < 6 && await tu() < 9; k++) { await T2('touchStart', [Z]); await p2.waitForTimeout(2300); await T2('touchEnd', []); await p2.waitForTimeout(900); } sq.push(await tu() >= 9);
      ok(sq.every(Boolean), W + 'обучение в схеме «' + (c === 'b' ? 'Жесты' : 'Как в матче') + '» проходится пальцами (' + sq.map(q => q ? 'да' : 'НЕТ').join(' ') + ')'); await p2.close(); }
  }
  ok(errs.length === 0, 'ошибок страницы нет' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  say(bad.length ? 'НЕ ПРОШЛО: ' + bad.length : 'ВСЁ ПРОШЛО'); fs.writeFileSync(path.join(OUT, 'shemy-log.txt'), log.join('\n') + '\n'); await b.close(); })();
