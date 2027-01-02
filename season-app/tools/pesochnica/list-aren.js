// Снимки семи арен для листа: node tools/pesochnica/list-aren.js <страница.html> <папка>. По кадру «Как в игре» на каждую арену и вид, плюс вид В в момент гола. Склейка: list-aren.py
const { chromium } = require('playwright');
(async () => {
  const [, , html, out] = process.argv; require('fs').mkdirSync(out, { recursive: true });
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 900, height: 844 } }); let err = 0;
  p.on('console', m => { if (m.type() === 'error') { err++; console.log(m.text()); } }); p.on('pageerror', e => { err++; console.log(e.message); });
  await p.goto('file://' + require('path').resolve(html)); await p.waitForFunction(() => window.__sb && __sb.Q.fr > 3); await p.addStyleTag({ content: '#ms,#mst,.tag{display:none!important}' });
  for (const a of ['shkola', 'ded', 'medved', 'stal', 'zvezda', 'gosti_a', 'gosti_b']) for (const l of ['v', 'pix', 'now', 'gol']) {
    const r = await p.evaluate(async ([a, l]) => { const s = __sb, Q = s.Q, W = n => new Promise(r => setTimeout(r, n)); Q.manual = true; Q.pal = a === 'gosti_b' ? 2 : 0; Q.look = l === 'gol' ? 'v' : l; Q.you = 2; Q.riv = 1; Q.cwT = 0; Q.cw = 0; Q.old = false; if (s.heroSel) { Q.side = ''; s.heroSel(); } s.arSel(a); s.setCam('game');
      for (let i = 0; i < 300 && (DV3.bl().model !== s.mkey() || i < 20 || DV3.lv().goalT > 0); i++) { Q.t = 5; s.step(0.03); await W(8); }
      s.ML.setMode('cw'); Q.T = 3; Q.t = 5; for (let i = 0; i < 40; i++) { if (l === 'gol' && i === 14) s.goal(); s.step(0.03); await W(4); } const v = DV3.lv(); return [DV3.bl().model, v.ok, v.why, Math.round(DV3.stat().tris)]; }, [a, l]);
    await (await p.$('#stage')).screenshot({ path: out + '/' + a + '_' + l + '.png' }); console.log(a, l, r.join(' ')); }
  console.log('ошибок в консоли', err); await b.close();
})();
