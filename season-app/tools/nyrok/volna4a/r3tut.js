// Подсказка обучения 3 на 3 посреди прицела: камера возвращается наверх. Запуск: DIR=<папка сборки> node r3tut.js
const H = require('./h.js');
(async () => {
  const br = await H.chromium.launch(); const v = H.VIEWS.phone;
  const T = await H.open(br, { view: v, state: {} }), p = T.p, Q = (f, a) => p.evaluate(f, a);
  await T.G(() => window.__yard.go()); await T.wait(700); await T.G(() => window.__yard.play('r3')); await T.wait(500); await Q(() => window.__yard.run().go(false));
  await p.waitForFunction(() => { const q = window.__yard.run().state(); return q && q.ph === 'play'; }, null, { timeout: 15000 });
  const st = () => Q(() => { const q = window.__yard.run().state(); return { tut: q.tut ? { k: q.tut.k, keys: Object.keys(q.tut).join(',') } : null, own: q.puck.own, ctl: q.ctl, armed: !!(q.aim && q.aim.armed), r3: window.__dive.w4().r3.deep, s: window.__dive.stat().s }; });
  console.log('старт', JSON.stringify(await st()));
  await Q(() => { const q = window.__yard.run().state(), R = window.__r3na3; q.s[0].x = 190; q.s[0].y = 250; q.puck.own = -1; R.take(q, 0, 'x'); q.ctl = 0; const P = [[62, 196], [268, 172], [104, 126]]; window.__r3hold = setInterval(() => { const q2 = window.__yard.run().state(); if (!q2 || !q2.s) return; q2.s.forEach((s, k) => { if (k >= 3) { s.x = P[k - 3][0]; s.y = P[k - 3][1]; s.vx = s.vy = 0; } }); }, 15); });
  const mb = await (await p.$('.r3-main')).boundingBox(), zx = mb.x + mb.width / 2, zy = mb.y + mb.height / 2;
  await T.cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: zx, y: zy, id: 7 }] });
  for (let k = 0; k < 4; k++) { await T.wait(400); console.log('держим', JSON.stringify(await st())); }
  await p.screenshot({ path: H.OUT + '/tut.png' }); await T.cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await T.wait(300); console.log('после', JSON.stringify(await st()), T.errs);
  await br.close();
})().catch(e => { console.error(e); process.exit(1); });
