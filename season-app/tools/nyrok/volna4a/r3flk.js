// Запуск: DIR=<папка сборки> [N=24] node r3flk.js
// повторяет шаг проверки «пауза во время нырка» (после броска партнёра: шайба герою, палец вниз, 700 мс) и пишет, что было, когда нырок не успел
const H = require('./h.js');
(async () => {
  const br = await H.chromium.launch(); const v = H.VIEWS[process.env.VIEW || 'small'];
  let bad = 0; const N = +process.env.N || 20;
  for (let k = 0; k < N; k++) {
  const T = await H.open(br, { view: v, state: { yard: { r3: { tips: { move: 1, shoot: 1, pass: 1, steal: 1, swap: 1, call: 1, cut: 1, dash: 1, spin: 1 } } } } }), p = T.p, Q = (f, a) => p.evaluate(f, a);
  await T.G(() => window.__yard.go()); await T.wait(700); await T.G(() => window.__yard.play('r3')); await T.wait(500); await Q(() => window.__yard.run().go(false));
  const play = () => p.waitForFunction(() => { const q = window.__yard.run().state(); return q && q.ph === 'play'; }, null, { timeout: 15000 }); await play();
  const give = (i, x, y) => Q(([i, x, y]) => { const q = window.__yard.run().state(), R = window.__r3na3; q.s[i].x = x; q.s[i].y = y; q.puck.own = -1; R.take(q, i, 'x'); q.ctl = i; q.s.forEach((s, k) => { if (k < 3) s.man = k === i; }); const P = [[62, 196], [268, 172], [104, 126]]; clearInterval(window.__r3hold); window.__r3hold = setInterval(() => { const R2 = window.__yard.run(), q2 = R2 && R2.state && R2.state(); if (!q2 || !q2.s) return; q2.s.forEach((s, k) => { if (k >= 3) { s.x = P[k - 3][0]; s.y = P[k - 3][1]; s.vx = s.vy = 0; } }); }, 15); }, [i, x, y]);
  const mb = await (await p.$('.r3-main')).boundingBox(), zx = mb.x + mb.width / 2, zy = mb.y + mb.height / 2, tp = (type, x, y) => T.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 7 }] });
  const down = () => tp('touchStart', zx, zy), up = () => tp('touchEnd');
  const samp = () => Q(() => { const q = window.__yard.run().state(), w = window.__dive.w4().r3, st = window.__dive.stat(); return [Math.round(performance.now() % 100000), q.ph, q.puck.own, q.ctl, q.aim ? (q.aim.armed ? 'A' : 'a') + (q.aim.t != null ? (+q.aim.t).toFixed(2) : '') : '-', q.pile ? 'pile' : '', q.tut ? 'tut' : '', w.deep ? 'D' : 'd', +st.s.toFixed(2), st.phase, q.msg ? String(q.msg.t || q.msg).slice(0, 14) : '', Object.keys(q).filter(k => /hold|main|btn|touch|pad/i.test(k)).map(k => k + '=' + JSON.stringify(q[k])).join(',').slice(0, 80)].join(' '); });
    await play(); await give(1, 210, 260); await Q(() => { const q = window.__yard.run().state(); q.s[0].x = 150; q.s[0].y = 180; }); await down(); await T.wait(800); await up(); await T.wait(1500); await play(); await give(0, 120, 240); await down();
    const L = []; for (let j = 0; j < 9; j++) { await T.wait(75); L.push(await samp()); } const deep = await Q(() => window.__dive.w4().r3.deep);
    if (!deep) { bad++; console.log('ПОЗДНО ' + k + '\n  ' + L.join('\n  ')); } else if (k < 1) console.log('норма ' + k + '\n  ' + L.join('\n  '));
    await up(); await T.close();
  }
  console.log('поздних нырков: ' + bad + ' из ' + N); await br.close();
})().catch(e => { console.error(e); process.exit(1); });
