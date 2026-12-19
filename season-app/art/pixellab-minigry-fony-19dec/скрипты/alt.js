const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const p = await b.newPage(); await p.goto('file://' + __dirname + '/test-alt.html'); await p.waitForTimeout(1500);
  for (const k of ['bus', 'office', 'home', 'flat', 'rink', 'stone']) { const u = await p.evaluate(k => { const cv = document.createElement('canvas'); cv.width = 320; cv.height = 480; const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; window.__ALT[k](c, { t: 1 }); if (window.__ALT[k + 'Front'] && k !== 'stone') window.__ALT[k + 'Front'](c, { t: 1 }); return cv.toDataURL(); }, k); fs.writeFileSync(__dirname + '/R/вход/zaglushka_' + k + '.png', Buffer.from(u.split(',')[1], 'base64')); }
  await b.close(); })();
