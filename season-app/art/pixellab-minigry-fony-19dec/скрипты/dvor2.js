const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const p = await b.newPage(); p.on('pageerror', e => console.log('ОШ', e.message.slice(0, 200)));
  await p.goto('file:///home/user/Champs-edge/season-app/minigames/dvor.html'); await p.waitForTimeout(800);
  const r = await p.evaluate(() => { const out = {}; let c = dvCanvas(); dvWorld(c.getContext('2d')); out.world = c.toDataURL(); c = dvCanvas(); dvFront(c.getContext('2d')); out.front = c.toDataURL(); c = dvCanvas(); try { dvLights(c.getContext('2d'), 'night'); out.lights = c.toDataURL(); } catch (e) { out.err = e.message; } c = dvCanvas(); try { dvSky(c.getContext('2d'), 'day'); out.sky = c.toDataURL(); } catch (e) { out.err2 = e.message; } out.wins = JSON.stringify(DVWINS); out.lamps = JSON.stringify(DVLAMPS); return out; });
  for (const k in r) if (r[k].startsWith('data:')) fs.writeFileSync('R/вход/dvor_' + k + '.png', Buffer.from(r[k].split(',')[1], 'base64')); else console.log(k, r[k]);
  await b.close(); })();
