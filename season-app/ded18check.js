// Проверка вставки «Теперь ты Дед» в матче 18 (путь 1): node ded18check.js [папка со сборкой]
// Три слова со скамейки должны доходить до новенького, а вставка должна заканчиваться и возвращать в матч.
const { chromium } = require('playwright'); const D = process.argv[2] || __dirname;
(async () => {
  const b = await chromium.launch(); const errs = []; const c = await b.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true });
  await c.addInitScript(() => { if (!localStorage.getItem('ce-season-mvp-3')) { const d = {}, st = {}; for (let i = 1; i <= 17; i++) { d[i] = true; st[i] = 2; } localStorage.setItem('ce-season-mvp-3', JSON.stringify({ v20: 1, la: 1, sound: false, done: d, stars: st, role: 'F', num: '9', values: ['Смелость', 'Упорство', 'Радость игры'], core: true, taught: true, celeAsk: 1, trust: 2, room: 1, rep: 1 })); } });
  const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + D + '/test-next.html'); await p.waitForTimeout(700);
  let on = false, picks = 0, ended = false, back = false;
  for (let i = 0; i < 900 && !back; i++) {
    const st = await p.evaluate(() => { const g = window.__mvp.g(); if (!g) return { g: 0 }; if (g.inner && !(g.inner.out > 0)) g.inner.t = 60; if (g.pause > 0) { g.pauseHold = false; g.pause = Math.min(g.pause, 0.2); } g.fightDone = true; if (g.lesson < 9) g.lesson = 9; if (!g.dedSc && !g.dedDone && g.seg === 0 && g.segLen && g.t < g.segLen - 1.2 && g.puck && g.puck.s !== 'fly') g.t = g.segLen - 1.2; return { g: 1, sc: g.dedSc ? g.dedSc.r : -1, done: !!g.dedDone }; });
    if (st.g && st.sc >= 0) {
      on = true; const opt = await p.$('#fx3ov [data-act="ded"][data-i="1"]'); const end = await p.$('#fx3ov [data-act="dedend"]');
      if (opt) { await opt.click(); picks++; await p.waitForTimeout(250); const s2 = await p.evaluate(() => { const g = window.__mvp.g(); return g && g.dedSc ? g.dedSc.r : -9; }); if (s2 !== picks) { console.log('FAIL слово со скамейки не дошло: после нажатия ' + picks + ' счётчик ' + s2 + ', экран: ' + (await p.innerText('body')).slice(0, 80).replace(/\n+/g, ' | ')); await b.close(); process.exit(1); } continue; }
      if (end) { await end.click(); ended = true; await p.waitForTimeout(300); continue; }
    } else if (st.g && st.done) { back = !!(await p.$('#rink')); break; }
    else if (!st.g || !(await p.$('#rink'))) { const hd = await p.$('.hdoor'); if (hd) await hd.click().catch(() => {}); else { let bs = await p.$$('button[data-act="match"]'); if (!bs.length) bs = await p.$$('button.btn'); if (!bs.length) bs = await p.$$('button.opt'); if (bs.length) await bs[0].click().catch(() => {}); } }
    await p.waitForTimeout(150);
  }
  if (process.env.DBG) console.log(JSON.stringify(await p.evaluate(() => { const g = window.__mvp.g(); return g ? { seg: g.seg, t: g.t, ps: g.puck && g.puck.s, les: g.lesson, pause: g.pause, dd: g.dedDone, id: (window.__mvp.s().done||{})[18] } : null; })), (await p.innerText('body')).slice(0, 300).replace(/\n+/g, ' | '));
  const res = await p.evaluate(() => { const g = window.__mvp.g(); return g ? g.dedRes : null; });
  const ok = on && picks === 3 && ended && back && res && errs.length === 0;
  console.log((ok ? 'PASS' : 'FAIL') + ': вставка «Теперь ты Дед» в матче 18: началась ' + on + ', слов сказано ' + picks + ' из 3, закончилась ' + ended + ', матч продолжается ' + back + ', итог ' + JSON.stringify(res) + ', ошибки ' + JSON.stringify(errs));
  await b.close(); process.exit(ok ? 0 : 1);
})();
