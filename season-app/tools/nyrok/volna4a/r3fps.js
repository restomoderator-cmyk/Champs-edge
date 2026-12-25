// Запуск: DIR=<папка сборки> [VIEW=phone|small|desk] node r3fps.js
// кадров в секунду в 3 на 3, пока палец держит прицел: с нырком и без, по времени удержания
const H = require('./h.js');
(async () => {
  const br = await H.chromium.launch(); const v = H.VIEWS[process.env.VIEW || 'phone'];
  for (const dive of [false, true, false, true]) {
    const T = await H.open(br, { view: v, state: { dive, yard: { r3: { tips: { move: 1, shoot: 1, pass: 1, steal: 1, swap: 1, call: 1, cut: 1, dash: 1, spin: 1 } } } } }), p = T.p, Q = (f, a) => p.evaluate(f, a);
    await T.G(() => window.__yard.go()); await T.wait(700); await T.G(() => window.__yard.play('r3')); await T.wait(500); await Q(() => window.__yard.run().go(false));
    await p.waitForFunction(() => { const q = window.__yard.run().state(); return q && q.ph === 'play'; }, null, { timeout: 15000 });
    await Q(() => { const q = window.__yard.run().state(), R = window.__r3na3; q.plan.forEach(e => { e.done = 1; }); q.s[0].x = 190; q.s[0].y = 250; q.puck.own = -1; R.take(q, 0, 'x'); q.ctl = 0; const P = [[62, 196], [268, 172], [104, 126]]; window.__r3hold = setInterval(() => { const q2 = window.__yard.run().state(); if (!q2 || !q2.s) return; q2.s.forEach((s, k) => { if (k >= 3) { s.x = P[k - 3][0]; s.y = P[k - 3][1]; s.vx = s.vy = 0; } }); }, 15); });
    const fps = ms => Q(ms => new Promise(res => { let n = 0; const t0 = performance.now(), f = () => { n++; const now = performance.now(); if (now - t0 < ms) requestAnimationFrame(f); else { const q = window.__yard.run().state(); res((1000 * n / (now - t0)).toFixed(0) + ' (голова ' + q.heat.toFixed(2) + ', s ' + window.__dive.stat().s.toFixed(1) + ')'); } }; requestAnimationFrame(f); }), ms);
    const top = await fps(1000); const mb = await (await p.$('.r3-main')).boundingBox(), zx = mb.x + mb.width / 2, zy = mb.y + mb.height / 2;
    if (v.touch) await T.cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: zx, y: zy, id: 7 }] }); else { await p.mouse.move(zx, zy); await p.mouse.down(); }
    await T.wait(700); const L = []; for (let k = 0; k < 8; k++) L.push(await fps(1000));
    console.log((dive ? 'нырок включён ' : 'нырок выключен') + ': до прицела ' + top + '; держим прицел, по секундам: ' + L.join(', ')); await T.close();
  }
  await br.close();
})().catch(e => { console.error(e); process.exit(1); });
