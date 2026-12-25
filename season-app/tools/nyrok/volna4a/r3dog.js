// Собака уносит шайбу посреди нырка 3 на 3: что происходит по шагам. Запуск: DIR=<папка сборки> node r3dog.js
const H = require('./h.js');
(async () => {
  const br = await H.chromium.launch(); const v = H.VIEWS.small;
  const T = await H.open(br, { view: v, state: { yard: { r3: { tips: { move: 1, shoot: 1, pass: 1, steal: 1, swap: 1, call: 1, cut: 1, dash: 1, spin: 1 } } } } }), p = T.p, Q = (f, a) => p.evaluate(f, a);
  await T.G(() => window.__yard.go()); await T.wait(700); await T.G(() => window.__yard.play('r3')); await T.wait(500); await Q(() => window.__yard.run().go(false));
  await p.waitForFunction(() => { const q = window.__yard.run().state(); return q && q.ph === 'play'; }, null, { timeout: 15000 });
  await Q(() => { window.__yard.run().state().plan.forEach(e => { e.done = 1; }); });
  await Q(() => { const q = window.__yard.run().state(), R = window.__r3na3; q.s[0].x = 160; q.s[0].y = 300; q.puck.own = -1; R.take(q, 0, 'x'); q.ctl = 0; const P = [[62, 196], [268, 172], [104, 126]]; window.__r3hold = setInterval(() => { const q2 = window.__yard.run().state(); if (!q2 || !q2.s) return; q2.s.forEach((s, k) => { if (k >= 3) { s.x = P[k - 3][0]; s.y = P[k - 3][1]; s.vx = s.vy = 0; } }); }, 15); });
  const mb = await (await p.$('.r3-main')).boundingBox(), zx = mb.x + mb.width / 2, zy = mb.y + mb.height / 2, tp = (type, x, y) => T.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 7 }] });
  await tp('touchStart', zx, zy); await T.wait(700); await Q(() => { const q = window.__yard.run().state(); q.plan.push({ k: 'dog', t: q.T }); });
  for (let j = 0; j < 30; j++) { await T.wait(150); console.log(await Q(() => { const q = window.__yard.run().state(), g = q.dog, w = window.__dive.w4().r3, pk = q.puck; return [q.T.toFixed(2), q.ph, 'own', pk.own, 'dogflag', !!pk.dog, 'shot', !!pk.shot, 'puck', Math.round(pk.x), Math.round(pk.y), g ? 'dog ' + g.st + ' ' + Math.round(g.x) + ',' + Math.round(g.y) + ' t' + g.t.toFixed(1) : 'нет собаки', w.deep ? 'D' : 'd', window.__dive.stat().s.toFixed(2), 'breath', (q.breath || 0).toFixed(2), 'over', (q.over || 0).toFixed(2), q.msg ? JSON.stringify(q.msg).slice(0, 60) : ''].join(' '); })); }
  await br.close();
})().catch(e => { console.error(e); process.exit(1); });
