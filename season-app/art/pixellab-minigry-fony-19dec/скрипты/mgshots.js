const { chromium } = require('playwright'); const D = '/home/user/Champs-edge/season-app/minigames/';
(async () => { const b = await chromium.launch();
  for (const f of ['slalom', 'dvor', 'quiz', 'air2', '3na3', 'rekord']) { const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true }); const p = await c.newPage(); p.on('pageerror', e => console.log(f, 'ОШ', e.message.slice(0, 100)));
    await p.goto('file://' + D + f + '.html'); await p.waitForTimeout(1500); await p.screenshot({ path: 'mg-' + f + '-0.png' });
    await p.touchscreen.tap(195, 600); await p.waitForTimeout(1200); await p.screenshot({ path: 'mg-' + f + '-1.png' });
    await p.touchscreen.tap(195, 700); await p.waitForTimeout(2500); await p.screenshot({ path: 'mg-' + f + '-2.png' }); await c.close(); }
  await b.close(); })();
