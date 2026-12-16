// Проверка своей механики третьего пути: node p3check.js
const { chromium } = require('playwright'); const D = __dirname; const OUT = process.env.P3_OUT || D;
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true }); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); const checks = []; const ck = (n, ok, d) => checks.push([ok, n, d]);
  const d = {}, st = {}, pre = {}; for (let i = 1; i <= 60; i++) { d[i] = true; st[i] = 2; pre[i] = 1; }
  const base = { v20: 1, la: 1, sound: false, done: d, stars: st, pre: pre, allm: 1, role: 'F', num: '9', values: ['Смелость', 'Упорство', 'Радость игры'], core: true, taught: true, celeAsk: 1, trust: 2, room: 1, rep: 1, path2: { ok: 1 }, path3: { cup: true, mal: 2 }, p3: { mal: 2, cap: 0, feed: 4 }, tips: { met3: 1 }, firstTop: true };
  const start = async id => {
    await p.goto('file://' + D + '/test-next.html'); await p.evaluate(s => { localStorage.removeItem('ce-season-mvp-log-3'); localStorage.setItem('ce-season-mvp-3', s); }, JSON.stringify(base)); await p.reload(); await p.waitForTimeout(500);
    if (await p.$('.hs[data-act="matches"]')) await p.click('.hs[data-act="matches"]'); await p.waitForTimeout(200); await p.click('.node[data-act="match"][data-m="' + id + '"]');
    for (let i = 0; i < 60; i++) { if (await p.$('#rink')) break; const bs = await p.$$('button.btn'); if (bs.length) await bs[0].click().catch(() => {}); await p.waitForTimeout(200); }
    await p.waitForFunction(() => { const g = window.__mvp.g(); if (g && g.pause > 0) { g.pauseHold = false; g.pause = Math.min(g.pause, 0.1); } return g && g.puck && g.puck.s === 'ready' && g.pause <= 0; }, null, { timeout: 25000 });
  };
  const G = f => p.evaluate(f);
  // 1. обычный матч третьего пути: кнопка есть, правило объявлено
  await start(45); let about = await G(() => window.__p3.about()); await start(50);
  ck('в матче третьего пути на льду есть кнопка «Метеор»', !!(await p.$('#metbtn')), '');
  // 17 декабря: цену «Метеора» объясняет отдельная карточка «ЦЕНА МЕТЕОРА» перед матчем (r13-next.js), карточка матча только ведёт к ней
  const metCard = await G(() => window.__r13.lines({}).map(l => l[1]).join(' '));
  ck('цена кнопки объявлена перед матчем', about.includes('кнопка «МЕТЕОР»') && about.includes('покажет следующая карточка') && metCard.includes('Головы закипят') && metCard.includes('партнёры играют без тебя'), about.slice(0, 120) + ' | ' + metCard.slice(0, 160));
  ck('рост Малого считается из голевых пасов', (await G(() => window.__p3.grow())) === 2, '');
  await p.screenshot({ path: OUT + '/w-p3-met.png' });
  await p.click('#metbtn'); await p.waitForTimeout(200);
  let s1 = await G(() => { const g = window.__mvp.g(), q = window.__p3.st(); return { met: q.metN, feed: q.feed, win: g.metT > g.T, no: g.metNo > g.T, cd: g.metCd > g.T, cap: document.getElementById('metcap').textContent }; });
  ck('нажал «Метеор»: шесть секунд на бросок, партнёры не открываются, рост Малого откатился на шаг', s1.met === 1 && s1.feed === 2 && s1.win && s1.no && s1.cd, JSON.stringify(s1));
  await p.click('#metbtn'); await p.waitForTimeout(200); ck('второй раз подряд нажать нельзя: кнопка отдыхает', (await G(() => window.__p3.st().metN)) === 1, '');
  const hit = await G(() => { const g = window.__mvp.g(); let n = 0; for (let i = 0; i < 400; i++) { g.metT = g.T + 6; if (window.__p3.shot(g)) n++; } g.metShot = 0; return n / 400; });
  ck('бросок под «Метеором» верный примерно в 85% случаев, а не всегда', hit > 0.78 && hit < 0.92, String(hit));
  ck('без нажатия кнопки бросок обычный', (await G(() => { const g = window.__mvp.g(); g.metT = 0; return window.__p3.shot(g); })) === false, '');
  // 2. голевой пас растит Малого
  const fd = await G(() => { const g = window.__mvp.g(), q = window.__p3.st(); q.feed = 2; window.__p3.goal(g, { assist: true }); window.__p3.goal(g, { assist: true }); return { feed: q.feed, grow: window.__p3.grow() }; });
  ck('два голевых паса: Малой вырос на ступень', fd.feed === 4 && fd.grow === 2, JSON.stringify(fd));
  // 3. плей-офф: шанс Малого объявлен и равен объявленному
  await start(56); about = await G(() => window.__p3.about());
  ck('в плей-офф объявлен шанс Малого забить самому', about.includes('Малой вырос на 2 из 5') && about.includes('20%'), about.slice(-140));
  const mg = await G(() => { let n = 0; for (let i = 0; i < 2000; i++) if (window.__p3.mal()) n++; window.__mvp.g().malSelf = 0; return n / 2000; });
  ck('шанс Малого на льду совпадает с объявленным (20%)', mg > 0.16 && mg < 0.24, String(mg));
  // 4. финал: кнопки нет, вратаря пробивает только холодная голова
  await start(60); about = await G(() => window.__p3.about());
  ck('в финале кнопки «Метеор» нет', !(await p.$('#metbtn')), '');
  ck('правило финала объявлено перед матчем', about.includes('только холодная голова') && about.includes('Кнопки «Метеор» сегодня нет'), about);
  const cold = await G(() => { const g = window.__mvp.g(); const h = g.heat; g.heat = 0.5; const a = window.__p3.cold(g); g.heat = 0.2; const b2 = window.__p3.cold(g); g.heat = h; return [a, b2]; });
  ck('с тёплой головой бросок ловится, с холодной нет', cold[0] === true && cold[1] === false, JSON.stringify(cold));
  // 5. первый путь не тронут
  await start(20); ck('в первом пути кнопки «Метеор» нет и правил третьего пути нет', !(await p.$('#metbtn')) && (await G(() => window.__p3.about())) === '', '');
  const sum = await G(() => window.__p3.sum()); ck('в итоге пути есть раздел «Метеор и Малой»', sum.includes('МЕТЕОР И МАЛОЙ') && sum.includes('из 5'), '');
  ck('ошибок в игре нет', errs.length === 0, errs.join(' | '));
  let fail = 0; for (const [ok, n, x] of checks) { if (!ok) fail++; console.log((ok ? 'ok   ' : 'FAIL ') + n + (x ? '  [' + x + ']' : '')); }
  console.log(fail ? 'FAIL: ' + fail : 'PASS: механика третьего пути работает (' + checks.length + ' проверок)'); await b.close(); process.exit(fail ? 1 : 0);
})();
