const { chromium } = require('/opt/node-tools/node_modules/playwright');
const PAGE = process.argv[2], OUT = process.argv[3];
const SAVE = (n, extra) => { const d = {}, st = {}; for (let i = 1; i <= n; i++) { d[i] = true; st[i] = 2; } return Object.assign({ v20: 1, la: 1, sound: false, done: d, stars: st, role: 'F', num: '9', values: ['Смелость', 'Упорство', 'Радость игры'], core: true, taught: true, celeAsk: 1, trust: 2, room: 2, rep: 1, form: 1, tips: { air: 1, duel5: 1 } }, extra || {}); };
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 320, height: 692 }, hasTouch: true, deviceScaleFactor: 1 });
  const p = await c.newPage(); await p.route('https://api.open-meteo.com/**', r => r.abort());
  await p.goto('file://' + PAGE); await p.evaluate(s => { localStorage.clear(); localStorage.setItem('ce-season-mvp-3', JSON.stringify(s)); }, SAVE(0)); await p.reload(); await p.waitForTimeout(900);
  await p.screenshot({ path: OUT + '/n-hub.png' });
  const closePanel = async (p) => { for (let i = 0; i < 4; i++) { const all = await p.$$('.dv .dv-dim button'); if (!all.length) break; await all[all.length - 1].click(); await p.waitForTimeout(300); } };
  await p.click('[data-act="hubsheet"][data-k="yard"]'); await p.waitForTimeout(400); await p.click('[data-act="yardgo"]'); await p.waitForTimeout(1200); await closePanel(p);
  await p.screenshot({ path: OUT + '/n-dvor.png' });
  for (const id of ['r3', 'rekord']) {
    await p.click('.dv [data-place="' + id + '"]'); await p.waitForTimeout(800); await closePanel(p);
    let g = await p.evaluate(() => window.__yard && window.__yard.game ? window.__yard.game() : '');
    if (g === 'yard') { await p.evaluate(i => window.__yard.play(i), id); await p.waitForTimeout(800); }
    for (const sel of ['#ydov [data-r3="go"]', '#ydov [data-rk="go"]']) { const q = await p.$(sel); if (q) { try { await q.click({ timeout: 1000 }); } catch (e) {} await p.waitForTimeout(400); break; } }
    await p.waitForTimeout(5000); await p.screenshot({ path: OUT + '/n-' + id + '.png' });
    await p.evaluate(() => window.__yard.go()); await p.waitForTimeout(900); await closePanel(p);
  }
  await b.close();
})();
