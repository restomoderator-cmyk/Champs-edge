// 3 на 3 в нырке: старое управление, режим Б, английский (LEFTY=1: левша). Запуск: DIR=<папка сборки> node r3old.js
const H = require('./h.js');
(async () => {
  const br = await H.chromium.launch();
  const v = H.VIEWS.phone, T = await H.open(br, { view: v, locale: 'en-US', state: { lang: 'en', lefty: process.env.LEFTY === '1', yard: { r3: { ui: 'old', mode: 'B', tips: { move: 1, shoot: 1, pass: 1, steal: 1, swap: 1, call: 1, cut: 1, dash: 1, spin: 1 } } } } }), p = T.p, Q = (f, a) => p.evaluate(f, a);
  await T.G(() => window.__yard.go()); await T.wait(500); await T.G(() => window.__yard.play('r3')); await T.wait(400); await p.screenshot({ path: H.OUT + '/old-0pre.png' });
  console.log('ui', await Q(() => [].map.call(document.querySelectorAll('[data-r3]'), e => e.getAttribute('data-r3') + ':' + e.className).join(' | ').slice(0, 300)));
  await Q(() => { const b = document.querySelector('[data-r3="uiOld"]'); if (b) b.click(); }); await T.wait(200); await T.G(() => window.__yard.run().go(false));
  await p.waitForFunction(() => { const q = window.__yard.run().state(); return q && q.ph === 'play'; }, null, { timeout: 15000 });
  console.log('q', JSON.stringify(await Q(() => { const q = window.__yard.run().state(); return { ui: q.ui, mode: q.mode, zone: !!document.querySelector('.r3-zone') }; })));
  await Q(() => { const q = window.__yard.run().state(), R = window.__r3na3; q.s[0].x = 180; q.s[0].y = 330; q.puck.own = -1; R.take(q, 0, 'x'); q.ctl = 0; clearInterval(window.__h); window.__h = setInterval(() => { const q2 = window.__yard.run().state(); if (q2 && q2.s) q2.s.forEach((s, k) => { if (k >= 3) { s.x = [62, 268, 104][k - 3]; s.y = [196, 172, 126][k - 3]; s.vx = s.vy = 0; } }); }, 15); });
  const c = await (await p.$('.r3-rink canvas')).boundingBox(), lf = process.env.LEFTY === '1', X = c.x + c.width * (lf ? 0.25 : 0.75), Y = c.y + c.height * 0.8;
  const tp = (type, x, y) => T.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 7 }] });
  await tp('touchStart', X, Y); await T.wait(900); await tp('touchMove', X + 14, Y); await T.wait(300);
  console.log('deep', JSON.stringify(await Q(() => ({ r3: window.__dive.w4().r3, st: window.__dive.stat().phase }))).slice(0, 300)); await p.screenshot({ path: H.OUT + '/old-1aim.png' });
  await tp('touchEnd'); await T.wait(150); await p.screenshot({ path: H.OUT + '/old-2fly.png' }); await T.wait(1500);
  console.log('after', JSON.stringify(await Q(() => ({ sh: window.__yard.run().state().st.shots, s: window.__dive.stat().s }))), T.errs, T.cons.slice(0, 3), T.leaks.slice(0, 5));
  await br.close();
})().catch(e => { console.error(e); process.exit(1); });
