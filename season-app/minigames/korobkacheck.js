// Проверка пробы «Двор с коробкой»: node korobkacheck.js [матчей на бота и команду, по умолчанию 100]. Нужен Playwright (Chromium). Сначала собрать страницу: python3 build_korobka.py
// 1) боты за Малого («стоит», «разумный», «бросается на всё») против каждой из четырёх команд: таблица в журнал; шайба не застревает, матчи доигрываются;
// 2) страница korobka-all.html на 390x844 и 360x640: ошибок нет, коробка, подсказка и кнопки влезают, кнопки не меньше 56 точек;
// 3) пальцы: джойстик ведёт Малого, каждая кнопка делает своё (ПАС, БРОСОК, ФИНТ, ДАЙ!, РЫВОК, ШАПКА, ТЫЧОК, ПЕРЕКРЫТЬ, ТОЛЧОК, СНЕЖОК, ТАПАЙ!), два пальца сразу;
// 4) матч на странице доигрывается до итога, «ещё раз» и «дальше» работают, кадры без тормозов.
// Снимки и журнал: korobka-shots/.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'); const K = require('./korobka-next.js');
const N = +process.argv[2] || 100, URL = 'file://' + path.join(__dirname, 'korobka-all.html'), OUT = path.join(__dirname, 'korobka-shots'); fs.mkdirSync(OUT, { recursive: true });
const log = [], bad = []; const say = s => { console.log(s); log.push(s); }; const ok = (c, s) => { say((c ? 'да   ' : 'НЕТ  ') + s); if (!c) bad.push(s); };
const f = (x, d = 1) => x.toFixed(d).replace('.', ',');
(async () => {
  say('Проба «Двор с коробкой», проверка ' + new Date().toISOString().slice(0, 16).replace('T', ' ') + ', матчей на бота и команду: ' + N);
  // 1. боты
  say(''); say('| Бот | Команда | Побед из ' + N + ' | Голы мы:они | Броски мы:они | Пропущено по своей ошибке | Касаний Малого | Тычков (удачных) | Толчков | Голы Малого + передачи | Голы партнёров | Матч, сек | Кончился по фонарю |'); say('|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  let stuck = 0, deadN = 0, tot = { bank: 0, over: 0, outs: 0, pile: 0, n: 0 }; const wins = {};
  for (const [st, nm] of [['stand', 'стоит'], ['smart', 'разумный'], ['lunge', 'бросается на всё']]) for (let t = 0; t < 4; t++) { const a = K.sim(N, st, t), n = a.n; stuck += a.stuck; deadN += a.dead; wins[st + t] = a.w / n; tot.bank += a.bank; tot.over += a.over0 + a.over1; tot.outs += a.outs; tot.pile += a.pile; tot.n += n;
    say('| ' + nm + ' | ' + K.TIERS[t].short + ' | ' + a.w + ' | ' + f(a.gf / n) + ' : ' + f(a.ga / n) + ' | ' + f(a.sh0 / n) + ' : ' + f(a.sh1 / n) + ' | ' + (a.conc ? Math.round(a.mine / a.conc * 100) + '%' : 'нет') + ' | ' + f(a.touch / n) + ' | ' + f(a.poke / n) + ' (' + f(a.pokeOk / n) + ') | ' + f(a.shove / n) + ' | ' + f(a.hg / n, 2) + ' + ' + f(a.ha / n, 2) + ' | ' + f(a.mg / n, 2) + ' | ' + Math.round(a.sec / n) + ' | ' + a.lamp + ' |'); }
  say(''); say('За матч в среднем: пасов и обводок от борта ' + f(tot.bank / tot.n) + ', перелётов через борт ' + f(tot.over / tot.n, 2) + ', шайба за бортом ' + f(tot.outs / tot.n, 2) + ', куч-мал ' + f(tot.pile / tot.n, 2) + '.');
  ok(stuck === 0, 'шайба не застревает ни в бортах, ни за воротами (остановок: ' + stuck + ' на ' + tot.n + ' матчей)'); ok(deadN === 0, 'все матчи доиграны до конца (недоигранных: ' + deadN + ')');
  ok(wins.smart0 > wins.smart1 && wins.smart1 > wins.smart2 && wins.smart2 > wins.smart3, 'сложность растёт от своих к дворникам (разумный: ' + [0, 1, 2, 3].map(t => Math.round(wins['smart' + t] * 100) + '%').join(', ') + ')');
  ok([0, 1, 2, 3].every(t => wins['lunge' + t] < wins['smart' + t] - 0.2), '«бросается на всё» играет заметно хуже разумного (' + [0, 1, 2, 3].map(t => Math.round(wins['lunge' + t] * 100) + '%').join(', ') + ')');
  ok([0, 1, 2, 3].every(t => wins['stand' + t] < 0.1), '«стоит» проигрывает (' + [0, 1, 2, 3].map(t => Math.round(wins['stand' + t] * 100) + '%').join(', ') + ')');
  // 2-4. страница
  const b = await chromium.launch(), errs = [];
  const open = async (w, h, q) => { const pg = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true }); pg.on('pageerror', e => errs.push('' + e)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); await pg.goto(URL + (q || '')); await pg.waitForTimeout(400); return pg; };
  const view = pg => pg.evaluate(() => window.__run.view());
  const set = (pg, k) => pg.evaluate(k => { const m = window.__run.m, K = window.KOR, h = m.hero, pk = m.puck; m.ph = 'play'; for (const p of m.pl) { p.stun = p.fall = p.commit = p.out = p.pile = 0; p.tele = null; p.pokeCd = 0; p.dashCd = 0; p.dekeCd = 0; } m.pile = null; m.hold = 0; m.cover = false; h.x = 160; h.y = 380; m.pl[3].x = 160; m.pl[3].y = 340; m.pl[1].x = 80; m.pl[1].y = 300; m.pl[4].x = 240; m.pl[4].y = 200; m.pl[5].x = 100; m.pl[5].y = 180; m.pl[2].x = 200; m.pl[2].y = 440;
    if (k === 'puck') K.take(m, h, 'x'); else if (k === 'mate') K.take(m, m.pl[1], 'x'); else if (k === 'opp') K.take(m, m.pl[3], 'x'); else if (k === 'far') { m.pl[3].y = 200; m.pl[4].y = 180; m.pl[4].x = 250; K.take(m, m.pl[3], 'x'); } else if (k === 'pile') { for (const i of [0, 3, 4]) m.pl[i].pile = 1.6; pk.own = null; pk.mode = 'pile'; pk.x = 160; pk.y = 360; m.pile = { x: 160, y: 360, taps: 0, who: [] }; } }, k);
  const st = pg => pg.evaluate(() => { const m = window.__run.m; return { pass: m.st.pass[0], shots: m.st.shots[0], deke: m.st.deke, call: m.callT > m.T, dash: m.hero.dashCd > 0, hats: m.hats, poke: m.st.poke, cover: m.cover, shove: m.st.shove, snow: m.snow, pile: m.hero.pile, jx: m.inp.jx, jy: m.inp.jy, hold: m.hold, hx: m.hero.x, hy: m.hero.y }; });
  const center = r => [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2];
  for (const [w, h] of [[390, 844], [360, 640]]) {
    let pg = await open(w, h); const mn = await pg.evaluate(() => ({ sw: document.documentElement.scrollWidth, go: document.getElementById('go').getBoundingClientRect().bottom })); ok(mn.sw <= w && mn.go < h, w + 'x' + h + ': меню не шире экрана, «НА ЛЁД» видно без прокрутки'); await pg.screenshot({ path: path.join(OUT, 'menu-' + w + '.png'), fullPage: true });
    await pg.close(); pg = await open(w, h, '?go=1&tier=0&speed=0.02&calm=1&seed=3'); await pg.waitForTimeout(900); let v = await view(pg);
    ok(v.art && v.cv[0] >= 0 && v.cv[2] <= w + 0.5 && v.cv[1] >= 0 && v.pad[3] <= h + 0.5 && v.cv[3] <= v.pad[1] + 0.5, w + 'x' + h + ': коробка целиком на экране без камеры (' + Math.round(v.cv[2] - v.cv[0]) + 'x' + Math.round(v.cv[3] - v.cv[1]) + '), под ней подсказка и полоса кнопок, графика загружена');
    await set(pg, 'puck'); await pg.waitForTimeout(120); v = await view(pg); const bs = v.btn, mins = Math.min(...bs.map(q => Math.min(q.r[2] - q.r[0], q.r[3] - q.r[1])));
    ok(bs.length === 3 && bs.map(q => q.t.replace('держи', '')).join(' ') === 'ПАС БРОСОК ФИНТ' && mins >= 56 && bs.every(q => q.r[1] >= v.cv[3] - 0.5 && q.r[3] <= h && q.r[2] <= w) && v.joy[0] >= 0 && v.joy[3] <= h && v.joy[1] >= v.cv[3] - 0.5, w + 'x' + h + ': три кнопки и джойстик под коробкой, лёд не закрывают, меньшая сторона кнопки ' + Math.round(mins) + ' точек');
    await pg.screenshot({ path: path.join(OUT, 'knopki-shaiba-' + w + '.png') });
    // джойстик пальцем (мышь даёт те же события указателя)
    const jc = center(v.joy); await pg.mouse.move(jc[0], jc[1]); await pg.mouse.down(); await pg.mouse.move(jc[0] + 30, jc[1] - 10, { steps: 3 }); let s1 = await st(pg); await pg.mouse.up(); let s2 = await st(pg); ok(s1.jx > 0.5 && s1.jy < -0.1 && s2.jx === 0, w + 'x' + h + ': джойстик ведёт Малого и отпускает');
    const tap = async i => { const r = (await view(pg)).btn[i].r; await pg.touchscreen.tap((r[0] + r[2]) / 2, (r[1] + r[3]) / 2); await pg.waitForTimeout(60); };
    const res = [];
    let s0 = await st(pg); await tap(0); s1 = await st(pg); res.push(['ПАС', s1.pass === s0.pass + 1]);
    await set(pg, 'puck'); await pg.waitForTimeout(80); s0 = await st(pg); { const r = (await view(pg)).btn[1].r, c = center(r); await pg.mouse.move(c[0], c[1]); await pg.mouse.down(); await pg.waitForTimeout(250); const sh = await st(pg); await pg.mouse.up(); await pg.waitForTimeout(60); s1 = await st(pg); res.push(['БРОСОК (держать и отпустить)', sh.hold > 0 && s1.shots === s0.shots + 1]); }
    await set(pg, 'puck'); await pg.waitForTimeout(80); s0 = await st(pg); await tap(2); s1 = await st(pg); res.push(['ФИНТ', s1.deke === s0.deke + 1]);
    await set(pg, 'mate'); await pg.waitForTimeout(120); v = await view(pg); const lm = v.btn.filter(q => !q.hid).map(q => q.t).join(' '); await pg.screenshot({ path: path.join(OUT, 'knopki-partner-' + w + '.png') }); await tap(0); s1 = await st(pg); res.push(['ДАЙ!', s1.call]); await tap(1); s1 = await st(pg); res.push(['РЫВОК', s1.dash]);
    await set(pg, 'mate'); await pg.waitForTimeout(120); s0 = await st(pg); await tap(2); s1 = await st(pg); res.push(['ШАПКА (' + lm + ')', /ШАПКА/.test(lm) && s1.hats === s0.hats - 1]);
    await set(pg, 'opp'); await pg.waitForTimeout(120); v = await view(pg); const lo = v.btn.map(q => q.t.replace('держи', '')).join(' '); await pg.screenshot({ path: path.join(OUT, 'knopki-sopernik-' + w + '.png') }); s0 = await st(pg); await tap(0); s1 = await st(pg); res.push(['ТЫЧОК (' + lo + ')', s1.poke === s0.poke + 1]);
    await set(pg, 'opp'); await pg.waitForTimeout(120); { const r = (await view(pg)).btn[1].r, c = center(r); await pg.mouse.move(c[0], c[1]); await pg.mouse.down(); await pg.waitForTimeout(150); const hd = await st(pg); await pg.mouse.up(); await pg.waitForTimeout(60); s1 = await st(pg); res.push(['ПЕРЕКРЫТЬ (держать)', hd.cover && !s1.cover]); }
    await set(pg, 'opp'); await pg.waitForTimeout(120); s0 = await st(pg); await tap(2); s1 = await st(pg); res.push(['ТОЛЧОК', s1.shove === s0.shove + 1]);
    await set(pg, 'far'); await pg.waitForTimeout(120); v = await view(pg); s0 = await st(pg); const lf = v.btn[2].t; await tap(2); s1 = await st(pg); res.push(['СНЕЖОК (' + lf + ')', lf === 'СНЕЖОК' && s1.snow === s0.snow - 1]);
    await set(pg, 'pile'); await pg.waitForTimeout(120); v = await view(pg); const pb = v.btn.findIndex(q => !q.hid); s0 = await st(pg); await tap(pb); await tap(pb); s1 = await st(pg); res.push(['ТАПАЙ! (' + v.btn[pb].t + ')', v.btn[pb].t === 'ТАПАЙ!' && s1.pile < s0.pile - 0.2]); await pg.screenshot({ path: path.join(OUT, 'kucha-' + w + '.png') });
    ok(res.every(r => r[1]), w + 'x' + h + ': кнопки пальцем: ' + res.map(r => r[0] + (r[1] ? ' да' : ' НЕТ')).join('; '));
    // два пальца сразу: левый на джойстике, правый жмёт кнопку
    await set(pg, 'puck'); await pg.waitForTimeout(100); v = await view(pg); const cdp = await pg.context().newCDPSession(pg), j2 = center(v.joy), b2 = center(v.btn[0].r); s0 = await st(pg);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: j2[0], y: j2[1], id: 1 }] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: j2[0] - 28, y: j2[1] - 20, id: 1 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: j2[0] - 28, y: j2[1] - 20, id: 1 }, { x: b2[0], y: b2[1], id: 2 }] }); await pg.waitForTimeout(60); s1 = await st(pg);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await pg.waitForTimeout(60); s2 = await st(pg); ok(s1.jx < -0.4 && s1.pass === s0.pass + 1 && s2.jx === 0, w + 'x' + h + ': два пальца сразу: джойстик держится, кнопка срабатывает');
    await pg.close();
    // игра идёт сама (разумный бот), снимок посреди матча, потом до итога
    pg = await open(w, h, '?go=1&tier=' + (w === 390 ? 2 : 3) + '&bot=smart&seed=11'); await pg.waitForTimeout(6000); await pg.screenshot({ path: path.join(OUT, 'igra-' + w + '.png') }); const fp = await pg.evaluate(() => window.__run.stat()); ok(fp.fps > 40 && fp.ms < 8, w + 'x' + h + ': кадры идут ровно (' + Math.round(fp.fps) + ' в секунду, кадр ' + f(fp.ms) + ' мс, худший ' + f(fp.worst) + ' мс)'); await pg.close();
    pg = await open(w, h, '?go=1&tier=0&bot=smart&seed=21&speed=14'); let over = false; for (let i = 0; i < 80 && !over; i++) { await pg.waitForTimeout(250); over = (await view(pg)).over; } ok(over, w + 'x' + h + ': матч доигран до итога'); await pg.screenshot({ path: path.join(OUT, 'itog-' + w + '.png') });
    const nx = await pg.$('.kor-end button[data-k="next"]'); if (nx) { await nx.tap(); await pg.waitForTimeout(300); v = await view(pg); ok(!v.over && v.tier === 1, w + 'x' + h + ': «ДАЛЬШЕ» выводит следующую команду'); } else { await (await pg.$('.kor-end button[data-k="again"]')).tap(); await pg.waitForTimeout(300); v = await view(pg); ok(!v.over, w + 'x' + h + ': «ЕЩЁ РАЗ» запускает новый матч'); }
    await pg.close();
  }
  ok(errs.length === 0, 'ошибок страницы нет' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  say(''); say(bad.length ? 'НЕ ПРОШЛО: ' + bad.length : 'ВСЁ ПРОШЛО'); fs.writeFileSync(path.join(OUT, 'check-log.txt'), log.join('\n') + '\n'); await b.close(); process.exit(bad.length ? 1 : 0);
})();
