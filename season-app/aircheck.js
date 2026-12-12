// Проверка аэрохоккея: node aircheck.js [партий]. Компьютер играет сам с собой без рисования; потом живой экран: биты водятся двумя пальцами.
const { chromium } = require('playwright'); const D = __dirname; const N = +process.argv[2] || 60;
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true });
  await c.addInitScript(() => { if (!localStorage.getItem('ce-season-mvp-3')) { const d = {}, st = {}; for (let i = 1; i <= 5; i++) { d[i] = true; st[i] = 2; } localStorage.setItem('ce-season-mvp-3', JSON.stringify({ v20: 1, la: 1, sound: false, done: d, stars: st, role: 'F', num: '9', values: ['Смелость', 'Упорство', 'Радость игры'], core: true, taught: true, celeAsk: 1 })); } });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + D + '/test-next.html'); await p.waitForTimeout(700);
  const r = await p.evaluate(n => window.__air.sim(n), N); const checks = []; const ck = (n, ok, d) => checks.push([ok, n, d]);
  ck('ни одна партия не зависла', r.hung === 0, 'зависло ' + r.hung);
  ck('партия длится от 40 секунд до 4 минут', r.sec / r.n >= 40 && r.sec / r.n <= 240, Math.round(r.sec / r.n) + ' с в среднем');
  ck('обе стороны выигрывают (ни одна не чаще 80%)', r.top / r.n <= 0.8 && r.bottom / r.n <= 0.8, 'верх ' + r.top + ', низ ' + r.bottom);
  await p.evaluate(() => document.querySelector('[data-act="friend"]').click()); await p.waitForTimeout(300); const hasBtn = await p.$('[data-act="air"][data-m="pvp"]'); ck('на экране «С другом» есть аэрохоккей, дуэли буллитов на одном телефоне нет', !!hasBtn && !(await p.$('[data-act="duel"][data-m="pvp"]')), '');
  await p.click('[data-act="air"][data-m="pvp"]'); await p.waitForTimeout(300); ck('перед первой игрой показано правило головы', (await p.innerText('#stage')).includes('ГОЛОВА'), '');
  await p.click('[data-act="air"]'); await p.waitForTimeout(1600); await p.screenshot({ path: process.env.AIR_OUT ? process.env.AIR_OUT + '/air1.png' : D + '/w-air.png' });
  // пропущенная шайба греет голову и уменьшает биту; секунда на месте остужает
  const heat = await p.evaluate(() => { const a = window.__air.a(); a.p.x = 160; a.p.y = 420; a.p.vx = 0; a.p.vy = 500; a.m[0].tx = 40; a.m[0].x = 40; return new Promise(res => setTimeout(() => res({ h: a.heat[0], sc: a.sc[1] }), 700)); });
  ck('пропустил: счёт соперника +1, голова нагрелась', heat.sc === 1 && heat.h > 0.3, JSON.stringify(heat));
  const box = await (await p.$('#air')).boundingBox(); await p.touchscreen.tap(box.x + box.width * 0.3, box.y + box.height * 0.8);
  const cdp = await c.newCDPSession(p); const pt = (x, y, id) => ({ x: box.x + box.width * x, y: box.y + box.height * y, id });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt(0.3, 0.8, 1), pt(0.7, 0.2, 2)] }); await p.waitForTimeout(300);
  const two = await p.evaluate(() => { const a = window.__air.a(); return [a.m[0].id != null, a.m[1].id != null, Math.round(a.m[0].x), Math.round(a.m[1].x)]; });
  ck('два пальца ведут две биты одновременно', two[0] && two[1] && two[2] < 130 && two[3] > 190, JSON.stringify(two));
  await p.waitForTimeout(2600); const cool = await p.evaluate(() => window.__air.a().heat[0]); ck('палец на месте дольше секунды: голова остыла', cool < heat.h - 0.2, heat.h.toFixed(2) + ' -> ' + cool.toFixed(2));
  await p.screenshot({ path: process.env.AIR_OUT ? process.env.AIR_OUT + '/air2.png' : D + '/w-air2.png' });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  ck('ошибок в игре нет', errs.length === 0, errs.join(' | '));
  let fail = 0; for (const [ok, n, d] of checks) { if (!ok) fail++; console.log((ok ? 'ok   ' : 'FAIL ') + n + (d ? '  [' + d + ']' : '')); }
  console.log(fail ? 'FAIL: ' + fail : 'PASS: аэрохоккей работает (' + checks.length + ' проверок, ' + N + ' партий)'); await b.close(); process.exit(fail ? 1 : 0);
})();
