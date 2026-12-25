// Хвост волны 4А: окно паузы 3 на 3 встаёт под палец, отпущенный палец жмёт его кнопку. Ничего не чинит: показывает, что именно получает нажатие.
// Запуск: DIR=<папка сборки> OUT=<папка> node r3pauza.js     (из папки tools/nyrok/volna4b; общая часть берётся из volna4a/h.js)
const H = require('../volna4a/h.js');
(async () => { const br = await H.chromium.launch();
  for (const key of ['small', 'phone']) for (const hold of [80, 300, 900]) for (const mvd of [0, 14]) { const v = H.VIEWS[key], T = await H.open(br, { view: v, state: { yard: { r3: { tips: { move: 1, shoot: 1, pass: 1, steal: 1, swap: 1, call: 1, cut: 1, dash: 1, spin: 1 } } } } }), p = T.p;
    await T.G(() => window.__yard.go()); await T.wait(500); await T.G(() => window.__yard.play('r3')); await T.wait(400); await T.G(() => window.__yard.run().go(false));
    await p.waitForFunction(() => { const q = window.__yard.run().state(); return q && q.ph === 'play'; }, null, { timeout: 15000 });
    await T.G(() => { window.__ev = []; ['pointerdown', 'pointerup', 'pointercancel', 'touchend', 'mouseup', 'click'].forEach(n => document.addEventListener(n, e => { const t = e.target; window.__ev.push(n + '>' + (t.getAttribute && (t.getAttribute('data-r3') || t.className || t.tagName))); }, true)); });
    const z = await p.evaluate(() => { const e = document.querySelector('.r3-zone') || document.querySelector('.r3-rink canvas'), r = e.getBoundingClientRect(); return { cls: e.className, r: [r.left, r.top, r.right, r.bottom] }; }), X = (z.r[0] + z.r[2]) / 2, Y = (z.r[1] + z.r[3]) / 2;
    const tp = (type, x, y) => T.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 5 }] });
    await tp('touchStart', X, Y); await T.wait(120); if (mvd) await tp('touchMove', X + mvd, Y); await T.wait(60);
    await T.G(() => window.__yard.run().pause()); await T.wait(60);
    const under = await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y), a = document.querySelector('[data-r3-ask]'), r = a && a.getBoundingClientRect(); return { el: e && (e.getAttribute('data-r3') || e.className), ask: r ? [r.left, r.top, r.right, r.bottom] : null, btns: [].map.call(document.querySelectorAll('[data-r3-ask] button'), b => { const q = b.getBoundingClientRect(); return b.getAttribute('data-r3') + ':' + Math.round(q.top) + '-' + Math.round(q.bottom); }) }; }, [X + mvd, Y]);
    await T.wait(hold); await tp('touchEnd'); await T.wait(500);
    const after = await p.evaluate(() => ({ game: window.__yard.game(), ask: !!document.querySelector('[data-r3-ask]'), paused: window.__yard.run() && window.__yard.run().paused ? window.__yard.run().paused() : null, ev: window.__ev.join(' ') }));
    console.log(key, 'держал после паузы', hold, 'мс, сдвиг пальца', mvd, '| палец', Math.round(X + mvd), Math.round(Y), '| под пальцем', JSON.stringify(under), '| после', JSON.stringify(after)); await T.close(); }
  await br.close(); })();
