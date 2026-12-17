// Петля «игра в движении» для страницы ожидания: живой матч «3 на 3 во дворе» (season-app/minigames/3na3.html),
// играет встроенный бот игры (?go=2&bot=good), ничего не подрисовано. Время страницы идёт по шагам (page.clock),
// каждый шаг снимается кадром, поэтому картинка ровная и чёткая.
// node tools/snimi-petlyu.js ru|en <папка для кадров> [сколько секунд матча снять]
// SEED=число: случай в игре идёт от этого числа, матч повторяется кадр в кадр (нужно, чтобы RU и EN были одним и тем же голом). NOSHOT=1: без кадров, только найти голы.
// Потом tools/soberi-petlyu.sh режет кусок с голом и собирает mp4 + webm + постер.
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const LANG = process.argv[2] === 'en' ? 'en' : 'ru', OUT = process.argv[3], SEC = +process.argv[4] || 150, STEP = 40;
const PAGE = 'file://' + path.join(__dirname, '../../season-app/minigames/3na3.html');
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, locale: LANG === 'en' ? 'en-US' : 'ru-RU' });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  if (process.env.SEED) await p.addInitScript(s => { let a = s >>> 0; Math.random = function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }, +process.env.SEED);
  await p.clock.install({ time: new Date('2027-01-10T19:00:00') });
  await p.goto(PAGE + '?lang=' + LANG); await p.evaluate(() => { localStorage.clear(); });
  await p.evaluate(l => { localStorage.setItem('ce-3na3-sandbox', JSON.stringify({ sound: false, lefty: false, lang: l, r3: { streak: 0, best: 0, n: 3, tip: 9, mode: 'A', tips: { move: 1, shot: 1, pass: 1, steal: 1, swap: 1, dash: 1, one: 1 } } })); }, LANG);
  await p.goto(PAGE + '?lang=' + LANG + '&go=2&bot=good&mode=A&events=0&tut=0');
  for (let i = 0; i < 60; i++) { await p.clock.runFor(50); if (await p.evaluate(() => !!(window.__run && window.__run.state && window.__run.state()))) break; await p.waitForTimeout(30); }
  // часы страницы стоят и идут только нашими шагами: иначе время утекает, пока снимается кадр, и игра в ролике выходит быстрее настоящей
  await p.clock.pauseAt(new Date('2027-01-10T19:00:10'));
  const log = []; const N = Math.round(SEC * 1000 / STEP);
  for (let i = 0; i < N; i++) {
    await p.clock.runFor(STEP);
    const st = await p.evaluate(() => { const r = window.__run; if (!r) return null; const q = r.state(); if (!q) return { view: r.view && r.view() }; return { ph: q.ph, T: q.T, pn: performance.now(), sc: q.sc.slice(), by: q.puck && q.puck.by, view: r.view && r.view() }; });
    if (!process.env.NOSHOT) await p.screenshot({ path: path.join(OUT, 'f' + String(i).padStart(5, '0') + '.png') });
    log.push(st); if (st && st.view === 'end') break;
  }
  fs.writeFileSync(path.join(OUT, 'log.json'), JSON.stringify(log));
  let prev = null; log.forEach((s, i) => { if (s && s.ph !== prev) { console.log(i, (i * STEP / 1000).toFixed(1) + 'с', s.ph, s.sc ? s.sc.join(':') : '', 'by', s.by); prev = s.ph; } });
  console.log('кадров', log.length, 'ошибки', JSON.stringify(errs.slice(0, 3)));
  await b.close();
})();
