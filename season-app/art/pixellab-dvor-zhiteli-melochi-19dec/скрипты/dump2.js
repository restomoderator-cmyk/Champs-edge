// Наклейки без рамки и фона (только рисунок 24x24), значки подарков 16x16
const { chromium } = require('playwright'); const fs = require('fs'); const OUT = process.argv[2];
function save(r) { for (const k in r) if (r[k].startsWith('data:')) fs.writeFileSync(OUT + '/' + k + '.png', Buffer.from(r[k].split(',')[1], 'base64')); else console.log(k, r[k].slice(0, 300)); }
(async () => { const b = await chromium.launch(); const p = await b.newPage(); p.on('pageerror', e => console.log('ОШ', e.message.slice(0, 300)));
  await p.goto('file:///home/user/Champs-edge/season-app/minigames/dvor.html'); await p.waitForTimeout(600);
  save(await p.evaluate(() => { const out = {}; DVSTICK.forEach(s => { const c = document.createElement('canvas'); c.width = c.height = 24; const q = dvPen(c.getContext('2d')); s.d(q.B, q.D); out['obj_' + s.id] = c.toDataURL(); }); return out; }));
  await p.goto('file:///home/user/Champs-edge/season-app/minigames/air2.html'); await p.waitForTimeout(600);
  save(await p.evaluate(() => { const out = {}; A2STICK.forEach(s => { const c = document.createElement('canvas'); c.width = c.height = 24; const x = c.getContext('2d');
    function P(cl, bx, by, w, h) { x.fillStyle = cl; x.fillRect(Math.round(bx), Math.round(by), Math.round(w), Math.round(h)); }
    function Dd(cl, cx, cy, rx, ry) { x.fillStyle = cl; for (var dy = -ry; dy <= ry; dy++) { var w = Math.round(rx * Math.sqrt(1 - (dy * dy) / ((ry + 0.5) * (ry + 0.5)))); if (w > 0) x.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2, 1); } }
    s.d(P, Dd); out['obj_' + s.id] = c.toDataURL(); }); return out; }));
  await p.goto('file:///home/user/Champs-edge/season-app/test-next.html'); await p.waitForTimeout(1500);
  save(await p.evaluate(() => { const out = {}; try { window.__r12c.keys().forEach(k => { const h = window.__r12c.icon(k); out['gift_' + k] = (h.match(/src="([^"]+)"/) || [0, 'нет ' + h])[1]; }); } catch (e) { out.err = e.message; } return out; }));
  await b.close(); })();
