// Проверка «ворот для новичка»: node nvcheck.js
// В матчах 1-3 после трёх бросков подряд без гола вратарь устаёт, следующий бросок заходит. Дальше правила нет.
const { chromium } = require('playwright'); const D = __dirname;
(async () => {
  const b = await chromium.launch(); const errs = []; const checks = []; const ck = (n, ok, d) => checks.push([ok, n, d]);
  const open = async (n) => {
    const c = await b.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true });
    await c.addInitScript((n) => { if (!localStorage.getItem('ce-season-mvp-3')) { const d = {}, st = {}; for (let i = 1; i <= n; i++) { d[i] = true; st[i] = 2; } localStorage.setItem('ce-season-mvp-3', JSON.stringify({ v20: 1, la: 1, sound: false, done: d, stars: st, role: 'F', num: '9', values: ['Смелость', 'Упорство', 'Радость игры'], core: true, taught: true, celeAsk: 1 })); } }, n);
    const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + D + '/test-next.html'); await p.waitForTimeout(700);
    for (let i = 0; i < 120; i++) {
      const g = await p.evaluate(() => { const g = window.__mvp.g(); if (g) { if (g.pause > 0) g.pause = Math.min(g.pause, 0.2); if (g.lesson < 9) g.lesson = 9; } return !!g; });
      if (g && (await p.$('#rink'))) break;
      const hd = await p.$('.hdoor'); if (hd) await hd.click().catch(() => {}); else { let bs = await p.$$('button.btn'); if (!bs.length) bs = await p.$$('button.opt'); if (bs.length) await bs[0].click().catch(() => {}); }
      await p.waitForTimeout(150);
    }
    return p;
  };
  let p = await open(1);
  let r = await p.evaluate(() => { const g = window.__mvp.g(), n = window.__nv; const o = { on: n.on(g), about: n.about() }; o.steal = n.missed(g, 'steal'); o.a = n.missed(g, 'save'); o.b = n.missed(g, 'wide'); o.early = n.shot(g); o.c = n.missed(g, 'post'); o.open = g.nvOpen; o.s1 = n.shot(g); o.s2 = n.shot(g); o.d = n.missed(g, 'block'); o.reopen = g.nvOpen; return o; });
  ck('матч 2: правило действует и объявлено перед матчем', r.on && r.about.includes('вратарь устаёт'), JSON.stringify(r));
  ck('потеря шайбы броском не считается, два промаха ворота не открывают', r.steal === '' && r.a === '' && r.b === '' && r.early === false, '');
  ck('третий бросок без гола: игра вслух говорит, что вратарь устал', /ВРАТАРЬ УСТАЛ/.test(r.c) && r.open === 1, r.c);
  ck('верный бросок один: второй подряд уже обычный', r.s1 === true && r.s2 === false, '');
  ck('если и верный бросок не зашёл (блок), ворота открываются снова', /ВРАТАРЬ УСТАЛ/.test(r.d) && r.reopen === 1, '');
  await p.close(); p = await open(3);
  r = await p.evaluate(() => { const g = window.__mvp.g(), n = window.__nv; const o = { on: n.on(g), about: n.about() }; n.missed(g, 'save'); n.missed(g, 'save'); o.c = n.missed(g, 'save'); o.s = n.shot(g); return o; });
  ck('матч 4: правила уже нет, и перед матчем о нём не говорят', r.on === false && r.about === '' && r.c === '' && r.s === false, JSON.stringify(r));
  ck('ошибок в игре нет', errs.length === 0, errs.join(' | '));
  let fail = 0; for (const [ok, n, x] of checks) { if (!ok) { fail++; console.log('FAIL ' + n + (x ? '  [' + x + ']' : '')); } else console.log('ok   ' + n); }
  console.log(fail ? 'FAIL: ' + fail : 'PASS: ворота для новичка работают (' + checks.length + ' проверок)'); await b.close(); process.exit(fail ? 1 : 0);
})();
