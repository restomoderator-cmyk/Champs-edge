// «Быстрые пальцы»: node fingercheck.js [матч]. Играет настоящими нажатиями в реальном времени, спокойно, но быстро:
// пока шайба не пришла, нетерпеливо перехватывает палец (так играл сильный тестировщик на видео 5 декабря).
// Для сравнения второй бот жмёт только когда шайба у него, третий действительно колотит по экрану. Считает, сколько раз игра решила, что он «колотит по стеклу».
const { chromium } = require('playwright'); const URL = 'file://' + __dirname + '/test-next.html'; const ID = +process.argv[2] || 8;
(async () => { const b = await chromium.launch(); const errs = [];
  const run = async (fast) => { const c = await b.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true }); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.goto(URL); await p.waitForTimeout(700); await p.click('[data-act="settings"]'); await p.waitForTimeout(200); await p.click('[data-act="any6"]'); await p.waitForTimeout(200); await p.click('[data-act="any6go"][data-m="' + ID + '"]'); if (await p.$('#num6')) { await p.fill('#num6', '19'); await p.click('[data-act="num6ok"]'); await p.waitForTimeout(300); } /* круг 11: вход для теста один раз спрашивает номер */ await p.waitForTimeout(500);
    for (let i = 0; i < 40; i++) { if (await p.evaluate(() => !!window.__mvp.g() && !!document.getElementById('rink'))) break; const btn = (await p.$('.btn:not(.btn--ghost)')) || (await p.$('.opt')) || (await p.$('.btn')); if (btn) await btn.click().catch(() => {}); await p.waitForTimeout(350); }
    let down = false, t0 = 0, lastTap = 0, last = null; const T0 = Date.now();
    while (Date.now() - T0 < 240000) { const st = await p.evaluate(() => { const g = window.__mvp.g(); if (!g || !document.getElementById('rink')) return null; if (g.pause > 0 && g.pauseHold && g.pauseAge > 1) { g.pauseHold = false; g.pause = 0.1; } g.tip = null; g.tipQ = []; g.fightDone = true; if (g.inner && !(g.inner.out > 0)) g.inner.t = 60; return { ps: g.puck.s, full: !!g.wasFull, pause: g.pause > 0, rage: g.rage || 0, you: g.you, riv: g.riv, miss: g.kc ? Object.keys(g.kc).reduce((a, k) => a + g.kc[k], 0) : 0, play: !!g.play, done: !!g.done }; });
      if (!st) { if (await p.$('#rink')) { await p.waitForTimeout(100); continue; } const o = (await p.$('.opt')); if (o && !/ИТОГ/.test(await p.evaluate(() => (document.querySelector('.hud') || document.body).innerText))) { await o.click().catch(() => {}); await p.waitForTimeout(300); continue; } break; }
      last = st; const el = await p.$('#rink'); const bb = el && await el.boundingBox(); if (!bb) { await p.waitForTimeout(100); continue; } const X = bb.x + bb.width * 0.72, Y = bb.y + bb.height * 0.3, now = Date.now();
      if (st.ps === 'ready' && !st.pause) { if (!down) { await p.mouse.move(X, Y); await p.mouse.down(); down = true; t0 = now; } else if (st.full || now - t0 > 1500) { await p.mouse.up(); down = false; } }
      else { if (down) { await p.mouse.up(); down = false; } if (fast && !st.pause && now - lastTap > (fast === 2 ? 60 : 280)) { lastTap = now; await p.mouse.move(X, Y); await p.mouse.down(); await p.waitForTimeout(fast === 2 ? 20 : 60); await p.mouse.up(); } }
      await p.waitForTimeout(60); }
    await c.close(); return last; };
  const [f, s, a] = await Promise.all([run(1), run(0), run(2)]);
  const line = (n, r) => n.padEnd(34) + (r ? 'счёт ' + r.you + ':' + r.riv + ', неудач ' + r.miss + ', «колотишь по стеклу» ' + r.rage + ' раз' : 'матч не открылся');
  console.log(line('быстрые пальцы (перехватывает):', f)); console.log(line('спокойные пальцы (для сравнения):', s)); console.log(line('злые пальцы (колотит по экрану):', a)); console.log('ошибок в игре: ' + errs.length);
  const bad = !f || !s || !a || errs.length || f.rage > 2 || s.rage > 0 || a.rage < 2;
  console.log('\n' + (bad ? 'FAIL: быстрая спокойная игра считается злостью, либо настоящая злость не замечена, либо матч не дошёл до конца' : 'PASS: быстрая игра не считается злостью, а настоящая замечена')); await b.close(); process.exit(bad ? 1 : 0); })();
