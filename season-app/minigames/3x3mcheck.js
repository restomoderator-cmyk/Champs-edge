// Проверка второй пробы «Матч 3 на 3 с вратарями»: node 3x3mcheck.js [матчей на стиль, по умолчанию 30]. Нужен Playwright (Chromium).
// Открывает собранную страницу 3x3m-all.html и смотрит: 1) ошибок страницы нет; 2) на 390x844 и 360x640 всё влезает; 3) пальцы работают; 4) кадры идут без тормозов;
// 5) бот за Малого в трёх стилях (стоит, разумный, бросается на всё), ускоренный расчёт в самой странице; 6) матч доигрывается до итога, «ещё раз» запускает новый; 7) с офсайдом и пробросом игра не встаёт.
// Снимки кладёт в 3x3m-shots/, журнал в 3x3m-shots/check-log.txt. Сначала собрать страницу: python3 build_3x3m.py
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const N = +process.argv[2] || 40, URL = 'file://' + path.join(__dirname, '3x3m-all.html'), OUT = path.join(__dirname, '3x3m-shots'); fs.mkdirSync(OUT, { recursive: true });
const log = [], bad = []; const say = s => { console.log(s); log.push(s); }; const ok = (c, s) => { say((c ? 'да   ' : 'НЕТ  ') + s); if (!c) bad.push(s); };
(async () => {
  const b = await chromium.launch(), errs = [];
  const open = async (w, h, q) => { const pg = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true }); pg.on('pageerror', e => errs.push('' + e)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); await pg.goto(URL + (q || '')); await pg.waitForTimeout(500); return pg; };
  say('Вторая проба «Матч 3 на 3», проверка ' + new Date().toISOString().slice(0, 16).replace('T', ' ') + ', матчей на стиль: ' + N);
  // 1-2. экраны
  for (const [w, h] of [[390, 844], [360, 640]]) { const pg = await open(w, h); const mn = await pg.evaluate(() => ({ sw: document.documentElement.scrollWidth, go: document.getElementById('go').getBoundingClientRect().bottom })); ok(mn.sw <= w && mn.go < h, w + 'x' + h + ': меню не шире экрана, кнопка «НА ЛЁД» видна без прокрутки'); await pg.screenshot({ path: path.join(OUT, 'menu-' + w + '.png') });
    await pg.click('#go'); await pg.waitForTimeout(1500); const g = await pg.evaluate(() => { const c = document.querySelector('#mount canvas').getBoundingClientRect(), v = window.__run.view(); return { l: c.left, r: c.right, t: c.top, b: c.bottom, VH: v.VH, art: v.art, rink: v.rink }; });
    ok(g.l >= 0 && g.r <= w + 0.5 && g.t >= 0 && g.b <= h + 0.5 && g.art && g.rink, w + 'x' + h + ': лёд ровно в экран (' + Math.round(g.r - g.l) + 'x' + Math.round(g.b - g.t) + '), графика загружена'); await pg.screenshot({ path: path.join(OUT, 'start-' + w + '.png') }); await pg.close(); }
  // 3. пальцы: левый ведёт, правый тап, удержание, мазок
  { const pg = await open(390, 844); await pg.click('#go'); await pg.waitForFunction(() => window.__run.m.ph === 'play' && !window.__run.m.fo, null, { timeout: 15000 });
    const x0 = await pg.evaluate(() => window.__run.m.hero.x); await pg.mouse.move(90, 600); await pg.mouse.down(); await pg.mouse.move(140, 600, { steps: 4 }); await pg.waitForTimeout(500); const j = await pg.evaluate(() => ({ jx: window.__run.m.inp.jx, x: window.__run.m.hero.x })); await pg.mouse.up();
    ok(j.jx > 0.9 && j.x > x0 + 20, 'левый палец ведёт Малого (сдвиг ' + Math.round(j.x - x0) + ' точек за полсекунды)');
    await pg.mouse.move(300, 600); await pg.mouse.down(); await pg.waitForTimeout(350); const hd = await pg.evaluate(() => window.__run.m.hold); await pg.mouse.up(); const hd2 = await pg.evaluate(() => window.__run.m.hold); ok(hd > 0.17 && hd2 === 0, 'удержание правого пальца начинается и кончается');
    const r = await pg.evaluate(() => { const m = window.__run.m, h = m.hero; h.dashCd = 0; h.dekeCd = 0; return M3.ctx(m); }); await pg.mouse.move(300, 600); await pg.mouse.down(); await pg.mouse.move(350, 560, { steps: 2 }); await pg.mouse.up(); const sw = await pg.evaluate(() => { const h = window.__run.m.hero; return h.dashCd > 0 || h.dekeCd > 0; }); ok(sw, 'мазок правым пальцем даёт рывок или финт (шайба: ' + r + ')');
    await pg.close(); }
  // 4. кадры: 6 секунд обычной игры с ботом
  { const pg = await open(390, 844, '?go=1&bot=smart&seed=11'); await pg.waitForTimeout(6000); const s = await pg.evaluate(() => window.__run.stat()); ok(s.fps > 50 && s.ms < 8, 'кадры: ' + s.fps.toFixed(0) + ' в секунду, расчёт и рисование кадра ' + s.ms.toFixed(1) + ' мс (худший ' + s.worst.toFixed(0) + ' мс), 8 фигур'); await pg.screenshot({ path: path.join(OUT, 'igra-390.png') }); await pg.close(); }
  // 5. боты, ускоренный расчёт в странице
  { const pg = await open(390, 844); const R = {}; say('\nБоты за Малого, ' + N + ' матчей на стиль (офсайд и проброс выключены, соперник ждёт):'); say('стиль | победы | ничьи | поражения | забили | пропустили | бросков мы:они | голы+передачи Малого | отборы | мимо | застреваний | касаний Малого | пропущено по вине Малого');
    for (const st of ['idle', 'smart', 'rush']) { const a = R[st] = await pg.evaluate(([n, st]) => M3.sim(n, st, { seed: 4242 }), [N, st]);
      say((st === 'idle' ? 'стоит на месте' : st === 'smart' ? 'разумный' : 'бросается на всё') + ' | ' + a.w + ' | ' + a.d + ' | ' + a.l + ' | ' + (a.gf / N).toFixed(2) + ' | ' + (a.ga / N).toFixed(2) + ' | ' + (a.sh[0] / N).toFixed(1) + ':' + (a.sh[1] / N).toFixed(1) + ' | ' + (a.hg / N).toFixed(2) + '+' + (a.ha / N).toFixed(2) + ' | ' + (a.steal / N).toFixed(1) + ' | ' + (a.miss / N).toFixed(1) + ' | ' + a.stuck + ' | ' + (a.touch / N).toFixed(1) + ' | ' + Math.round(a.mine / Math.max(1, a.ga) * 100) + '%'); say('   счета: ' + a.list.join(' ')); say('   пропущенные по причинам: ' + JSON.stringify(a.why)); }
    const I = R.idle, S = R.smart, U = R.rush;
    ok(I.w < S.w && I.l > N * 0.7, '«стоит на месте» проигрывает (' + I.l + ' из ' + N + ')');
    ok(S.w >= N * 0.3 && S.w <= N * 0.8, '«разумный» играет примерно на равных (побед ' + S.w + ' из ' + N + ')');
    ok(U.ga > S.ga, '«бросается на всё» пропускает больше разумного (' + (U.ga / N).toFixed(2) + ' против ' + (S.ga / N).toFixed(2) + ' за матч)');
    ok(S.gf > 0 && S.ga > 0 && S.zero <= N * 0.1, 'голы с обеих сторон, 0:0 редкость (' + S.zero + ' из ' + N + ')');
    const tot = (S.gf + S.ga) / N; ok(S.touch / N > 18, 'Малой с шайбой чаще, чем в пробе 5 на 5 (там 15 касаний за матч): ' + (S.touch / N).toFixed(1));
    ok((U.mine / Math.max(1, U.ga)) > 0.5, 'у бота «бросается» большинство пропущенных голов по его вине: ' + Math.round(U.mine / Math.max(1, U.ga) * 100) + '%');
    ok(tot > 2 && tot < 9 && S.max <= 14, 'счёт в разумных пределах: в среднем ' + tot.toFixed(1) + ' гола за матч, самый крупный матч ' + S.max + ' голов');
    ok(S.stuck === 0 && U.stuck === 0, 'шайба не застревает (разумный и «бросается»: 0 остановок по застреванию)');
    const O = await pg.evaluate(([n]) => M3.sim(n, 'smart', { seed: 99, off: true, ice: true }), [N]); say('\nС офсайдом и пробросом, разумный бот: победы ' + O.w + ', ничьи ' + O.d + ', поражения ' + O.l + ', голы ' + (O.gf / N).toFixed(2) + ':' + (O.ga / N).toFixed(2) + ', офсайдов за матч ' + (O.off / N).toFixed(1) + ', пробросов ' + (O.ice / N).toFixed(1));
    ok(O.stuck === 0 && O.off / N < 8 && O.ice / N < 8, 'с включёнными правилами игра не встаёт и свистков немного');
    const Pm = await pg.evaluate(([n]) => M3.sim(n, 'smart', { seed: 77, manner: 'press' }), [N]); say('Соперник прессингует, разумный бот: победы ' + Pm.w + ', ничьи ' + Pm.d + ', поражения ' + Pm.l + ', голы ' + (Pm.gf / N).toFixed(2) + ':' + (Pm.ga / N).toFixed(2)); ok(Pm.stuck === 0, 'прессинг: игра не встаёт');
    const one = await pg.evaluate(() => { const r = M3.match('smart', { seed: 5 }); return { sec: r.sec, steps: r.steps }; }); ok(one.steps < 30000, 'матч кончается сам: ' + Math.round(one.sec) + ' секунд игрового времени вместе со сменами и паузами'); await pg.close(); }
  // 6. целый матч на экране (ускоренно), смены, итог, «ещё раз»
  { const pg = await open(360, 640, '?go=1&bot=smart&speed=6&seed=21'); let bench = false, goalA = false;
    for (let i = 0; i < 400; i++) { const s = await pg.evaluate(() => { const m = window.__run.m; return { b: m.bench > 0, ph: m.ph, gt: m.goalT, over: window.__run.view().over, per: m.per }; }); if (s.b && !bench) { bench = true; await pg.screenshot({ path: path.join(OUT, 'skameyka-360.png') }); } if (s.ph === 'goal' && s.gt === 1 && !goalA) { goalA = true; await pg.waitForTimeout(60); await pg.screenshot({ path: path.join(OUT, 'propustili-360.png') }); } if (s.over) break; await pg.waitForTimeout(150); }
    const fin = await pg.evaluate(() => ({ over: window.__run.view().over, txt: (document.getElementById('m5-res') || {}).textContent || '', per: window.__run.m.per, sh: document.querySelector('#mount').scrollWidth })); ok(fin.over && fin.txt.length > 20, 'матч на экране доигран до итога (периодов: ' + Math.min(fin.per, 3) + (fin.per > 3 ? ' и овертайм' : '') + '), смена была: ' + (bench ? 'да' : 'нет')); await pg.screenshot({ path: path.join(OUT, 'itog-360.png') });
    await pg.click('#m5-again'); await pg.waitForTimeout(700); const ag = await pg.evaluate(() => ({ over: window.__run.view().over, T: window.__run.m.T, sc: window.__run.m.sc.join(':') })); ok(!ag.over && ag.sc === '0:0', '«ЕЩЁ РАЗ» запускает новый матч'); await pg.close(); }
  ok(errs.length === 0, 'ошибок страницы: ' + errs.length + (errs.length ? ' ' + errs.slice(0, 3).join(' | ') : ''));
  say('\nИтог: ' + (bad.length ? 'НЕ ПРОШЛО ' + bad.length + ': ' + bad.join('; ') : 'всё прошло')); fs.writeFileSync(path.join(OUT, 'check-log.txt'), log.join('\n') + '\n'); await b.close(); process.exit(bad.length ? 1 : 0);
})();
