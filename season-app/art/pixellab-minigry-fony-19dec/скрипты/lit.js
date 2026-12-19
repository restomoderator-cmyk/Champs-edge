const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file:///home/user/Champs-edge/season-app/minigames/slalom.html'); await p.waitForTimeout(600);
  const r = await p.evaluate(() => { const out = {}; for (let d = 0; d < 7; d++) { const s = slScene(d, 'night', 230); out['n' + (d + 1) + '_far'] = s.far.toDataURL(); out['n' + (d + 1) + '_near'] = s.near.toDataURL(); } return out; });
  for (const k in r) fs.writeFileSync('R/вход/slalom/' + k + '.png', Buffer.from(r[k].split(',')[1], 'base64'));
  await b.close(); })();
