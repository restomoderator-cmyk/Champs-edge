// Выгрузка нынешних рисунков кодом («было»): жители и гости двора, наклейки, значки подарков, болельщики, значки бонусов, кубок.
const { chromium } = require('playwright'); const fs = require('fs'); const OUT = process.argv[2];
(async () => { const b = await chromium.launch(); const p = await b.newPage(); p.on('pageerror', e => console.log('ОШ', e.message.slice(0, 300)));
  await p.goto('file:///home/user/Champs-edge/season-app/minigames/dvor.html'); await p.waitForTimeout(800);
  const r = await p.evaluate(() => {
    const out = {};
    function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
    // кисть без теней (rgba пропускаем)
    function pen(c) { const q = dvPen(c), o = {}; ['B', 'D', 'R'].forEach(k => { o[k] = function (col) { if (String(col).indexOf('rgba') === 0) return; return q[k].apply(null, arguments); }; }); return o; }
    function ev(id) { return DVEVENTS.filter(e => e.id === id)[0]; }
    // кадр события: состояние s, время t, окно [x0, y0, w, h]
    function shot(name, id, s, t, box, say) {
      const c = cv(480, 480), x = c.getContext('2d'); x.translate(80, 0); const E = { t: () => t, dark: () => false, tod: () => 'day', alpha: a => { x.globalAlpha = a; }, day: () => '2026-12-25' };
      s.say = say ? t + 1 : 0; ev(id).draw(s, pen(x), E);
      const d = cv(box[2], box[3]); d.getContext('2d').drawImage(c, box[0] + 80, box[1], box[2], box[3], 0, 0, box[2], box[3]); out[name] = d.toDataURL();
    }
    // t: bob = sin(t*2.1+ph)>0.55
    shot('janitor_a', 'janitor', { x: 100, dir: 1 }, 2.0, [76, 256, 48, 48]);      // ph .4: sin(4.6)<0
    shot('janitor_b', 'janitor', { x: 100, dir: 1 }, 0.5, [76, 256, 48, 48]);      // sin(1.45)>.55
    shot('janitor_c', 'janitor', { x: 100, dir: 1 }, 2.0, [76, 256, 48, 48], 1);
    shot('truck', 'truck', { x: 100, ph: 1 }, 0, [68, 268, 64, 36]);
    shot('cat_a', 'cat', { x: 100, j: 0 }, 0, [84, 126, 32, 24]);
    shot('cat_b', 'cat', { x: 100, j: 0 }, 0.4, [84, 126, 32, 24]);
    shot('crow_sit', 'crow', { x: 100, y: 200, st: 'sit', m: 0 }, 1, [84, 180, 32, 24]);
    shot('crow_fly_a', 'crow', { x: 100, y: 200, st: 'fly', m: 0 }, 0, [84, 180, 32, 24]);
    shot('crow_fly_b', 'crow', { x: 100, y: 200, st: 'fly', m: 0 }, 0.12, [84, 180, 32, 24]);
    shot('neighbor_bag_a', 'neighbor', { x: 100, y: 300, ph: 1, bag: 1 }, 0.66, [76, 252, 48, 48]);   // tt=2: sin(4.4)<0
    shot('neighbor_bag_b', 'neighbor', { x: 100, y: 300, ph: 1, bag: 1 }, 0.166, [76, 252, 48, 48]);  // tt=.5: sin(1.25)>.55
    shot('neighbor_a', 'neighbor', { x: 100, y: 300, ph: 1, bag: 0 }, 0.66, [76, 252, 48, 48]);
    shot('neighbor_c', 'neighbor', { x: 100, y: 300, ph: 1, bag: 0 }, 0.66, [76, 252, 48, 48], 1);
    const tr = ev('tree'); shot('tree', 'tree', { x: 100, y: 300, mode: 2 }, 0, [76, 246, 48, 56]);
    out.tree_bulbs = JSON.stringify(tr.bulbs);
    shot('snegir_sit', 'snegir', { x: 100, y: 200, ph: 2 }, 1, [88, 184, 24, 20]);
    shot('snegir_fly_a', 'snegir', { x: 100, y: 200, ph: 1 }, 0, [88, 184, 24, 20]);
    shot('snegir_fly_b', 'snegir', { x: 100, y: 200, ph: 1 }, 0.1, [88, 184, 24, 20]);
    shot('ezh_a', 'ezh', { x: 100, ph: 1, curl: 0 }, 0, [84, 348, 32, 20]);
    shot('ezh_b', 'ezh', { x: 100, ph: 1, curl: 0 }, 0.17, [84, 348, 32, 20]);
    shot('ezh_curl', 'ezh', { x: 100, ph: 1, curl: 99 }, 0, [84, 348, 32, 20]);
    shot('horse_a', 'horse', { x: 100, ph: 1, v: 28 }, 0, [58, 266, 68, 36]);
    shot('horse_b', 'horse', { x: 100, ph: 1, v: 28 }, 0.13, [58, 266, 68, 36]);
    shot('moroz_a', 'moroz', { x: 100, ph: 2 }, 3.0, [72, 250, 48, 56]);            // ph .9
    shot('moroz_b', 'moroz', { x: 100, ph: 2 }, 0.2, [72, 250, 48, 56]);
    shot('moroz_c', 'moroz', { x: 100, ph: 2 }, 3.0, [72, 250, 48, 56], 1);
    shot('blini', 'blini', { x: 100, y: 300, cnt: 6 }, 0, [80, 262, 40, 40]);
    // торт: рисуется в точке 221,327
    (function () { const c = cv(480, 480), x = c.getContext('2d'); ev('bday').draw({}, pen(x), { t: () => 0 }); const d = cv(48, 48); d.getContext('2d').drawImage(c, 205, 282, 48, 48, 0, 0, 48, 48); out.cake = d.toDataURL(); })();
    // наклейки двора 30x30 (с рамкой) и 24x24 (рисунок без рамки, на своём фоне)
    DVSTICK.forEach(s => { let c = cv(30, 30); dvSticker(dvPen(c.getContext('2d')), s); out['stk_' + s.id] = c.toDataURL(); });
    out.stick_meta = JSON.stringify(DVSTICK.map(s => [s.id, s.name, s.bg, !!s.rare]));
    return out; });
  for (const k in r) if (r[k].startsWith('data:')) fs.writeFileSync(OUT + '/' + k + '.png', Buffer.from(r[k].split(',')[1], 'base64')); else fs.writeFileSync(OUT + '/' + k + '.json', r[k]);
  // аэрохоккей
  await p.goto('file:///home/user/Champs-edge/season-app/minigames/air2.html'); await p.waitForTimeout(800);
  const r2 = await p.evaluate(() => { const out = {};
    function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
    A2STICK.forEach(s => { const c = cv(30, 30); a2StickTo(c, s.id); out['stk_' + s.id] = c.toDataURL(); });
    out.stick_meta_air = JSON.stringify(A2STICK.map(s => [s.id, s.name, s.bg, !!s.rare]));
    for (let i = 0; i < A2N; i++) [0, 1].forEach(up => { const c = cv(32, 48), x = c.getContext('2d'); a2Kid(function (cl, bx, by, w, h) { x.fillStyle = cl; x.fillRect(Math.round(bx), Math.round(by), w, h); }, A2RIV[i].fig, 16, 47, 1, 0, up); out['fan_' + A2RIV[i].id + (up ? '_up' : '')] = c.toDataURL(); });
    out.riv = JSON.stringify(A2RIV.map(r => [r.id, r.name, r.fig]));
    return out; });
  for (const k in r2) if (r2[k].startsWith('data:')) fs.writeFileSync(OUT + '/' + k + '.png', Buffer.from(r2[k].split(',')[1], 'base64')); else fs.writeFileSync(OUT + '/' + k + '.json', r2[k]);
  await p.goto('file:///home/user/Champs-edge/season-app/minigames/3na3.html'); await p.waitForTimeout(800);
  const r3 = await p.evaluate(() => { const out = {}; ['own', 'next', 'big', 'jan'].forEach(t => { const c = document.createElement('canvas'); c.width = 30; c.height = 30; try { window.__r3na3.stickerTo(c, t); } catch (e) { out.err = e.message; } out['stk_r3_' + t] = c.toDataURL(); }); out.r3meta = JSON.stringify(window.__r3na3.stickers); return out; });
  for (const k in r3) if (r3[k].startsWith('data:')) fs.writeFileSync(OUT + '/' + k + '.png', Buffer.from(r3[k].split(',')[1], 'base64')); else fs.writeFileSync(OUT + '/' + k + '.json', r3[k]);
  await b.close(); })();
