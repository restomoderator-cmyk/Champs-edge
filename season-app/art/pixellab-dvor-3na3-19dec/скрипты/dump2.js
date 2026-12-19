// Исходники поз с усиленной пластикой: та же фигурка кода (r3Kid), но числа позы свои (в игре позы слабее читаются). node dump2.js <папка вход>
const { chromium } = require('playwright'); const fs = require('fs'); const OUT = process.argv[2];
(async () => { const b = await chromium.launch(); const p = await b.newPage(); p.on('pageerror', e => console.log('ОШ', e.message.slice(0, 300)));
  await p.goto('file:///home/user/Champs-edge/season-app/minigames/3na3.html'); await p.waitForTimeout(800);
  const r = await p.evaluate(() => { const R = window.__r3na3, out = {}, T = Math.PI / 8, W = 128, H = 128, FX = 64, FY = 110, K = '#181425';
    const D = { lx: [0, 0], ly: [0, 0], tl: 0, hl: 0, dip: 0, hd: 0, arms: 1, sw: 0, mouth: 0, g: [-8, -18], b: [-14, -1] };
    const PO = { stand: {}, skate_a: { lx: [-6, 1], ly: [3, 0], tl: 2, hl: 3, dip: 2, sw: 3, b: [-13, -1] }, glide: { lx: [-2, 2], dip: 1 }, skate_b: { lx: [-1, 6], ly: [0, 3], tl: -2, hl: -3, dip: 2 },
      brake: { lx: [3, 6], tl: -3, hl: -5, dip: 3, b: [-10, -2] }, windup: { g: [-10, -26], b: [-23, -36], dip: 3, lx: [-3, 3], tl: 1, hl: 1 }, shot: { g: [-5, -16], b: [10, -5], tl: 3, hl: 5, lx: [-4, 1], ly: [2, 0], dip: 2 },
      pass: { g: [-10, -15], b: [-23, -2], tl: -2, hl: -3, dip: 1 }, recv: { lx: [-4, 4], dip: 3, g: [-7, -13], b: [-10, 1] }, poke: { g: [-12, -10], b: [-26, 1], tl: -3, hl: -6, dip: 3, lx: [-5, 2] },
      stumble: { tl: 2, hl: 5, lx: [-3, 3], ly: [4, 0], arms: 3, g: [-13, -22], b: [-21, -6], mouth: 1 }, cheer: { arms: 2, g: [-9, -34], b: [-14, -54], mouth: 1 }, sad: { hd: 2, dip: 1, arms: 0, g: [-9, -12], b: [-13, -1] },
      shove: { tl: 4, hl: 6, dip: 2, lx: [-4, -1], ly: [1, 0], arms: 0, g: [-4, -18], b: [-12, -8] }, spin: { arms: 3, dip: 1, g: [-11, -24], b: [-21, -2] }, sit: { dip: 7, hd: 1, arms: 3, lx: [-5, 5], mouth: 1, g: [-12, -3], b: [-26, -1] },
      tow: { tl: 3, hl: 4, dip: 2, lx: [-2, 2], g: [15, -18], mouth: 1, ns: 1 }, fall: { arms: 3, mouth: 1, lx: [-2, 2], rot: 1 }, belly: { arms: 2, mouth: 1, lx: [-2, 2], rot: 1 } };
    function fig(look, pn) { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; const P = R.pen(x), B = P.B, L = Object.assign({}, D, PO[pn]);
      const sc = look.tall ? 1.45 : 1.3; L.gx = L.g[0] / sc; L.gy = L.g[1] / sc;
      function line(col, x1, y1, x2, y2, w) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)))); for (let i = 0; i <= n; i++) B(col, x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n, w, w); }
      function stick(sx, sy, g, b) { const gx = sx + g[0], gy = sy + g[1], bx = sx + b[0], by = sy + b[1]; line(K, gx - 1, gy - 5, bx - 1, by - 1, 3); line('#b86f50', gx, gy - 4, bx, by, 1);
        if (look.broom) { B(K, bx - 5, by - 3, 11, 6); B('#feae34', bx - 4, by - 2, 9, 2); B('#f77622', bx - 4, by, 9, 2); } else { const bl = b[0] - g[0] >= 0 ? 1 : -1; B(K, bx - (bl > 0 ? 1 : 7), by - 2, 9, 4); B('#3a4466', bx - (bl > 0 ? 0 : 6), by - 1, 7, 2); B('#5a6988', bx - (bl > 0 ? 0 : 6), by - 1, 7, 1); } }
      function body() { const o = Object.assign({}, look, { x: 0, y: 0, ph: 0, ps: L }); x.save(); x.scale(sc, sc); R.kidPic(P, o, T, false); x.restore(); }
      if (L.rot) { const h = Math.round((look.big ? 39 : look.small ? 30 : 35) * sc) + 2; // лежит головой вправо, по середине холста
        if (pn === 'fall') stick(FX - 6, FY - 20, [-18, 6], [14, 12]); else stick(FX + 2, FY - 8, [10, 0], [28, 2]);
        x.save(); x.translate(FX - Math.round(h / 2) - (pn === 'belly' ? 6 : 0), FY - 9); x.rotate(Math.PI / 2); body(); x.restore(); }
      else { if (!L.ns) stick(FX, FY, L.g, L.b); x.save(); x.translate(FX, FY); body(); x.restore(); }
      return c.toDataURL(); }
    const chars = {}; R.ids.forEach(id => { chars[id + '_me'] = R.wear(R.kids[id], 0); chars[id + '_riv'] = R.wear(R.kids[id], 1); });
    ['next', 'big', 'jan'].forEach(t => R.look[t].forEach((l, n) => { chars[t + n] = R.wear(l, 1); }));
    for (const cn in chars) for (const pn in PO) out[cn + '_' + pn] = fig(chars[cn], pn);
    return out; });
  fs.mkdirSync(OUT + '/figs2', { recursive: true });
  for (const k in r) fs.writeFileSync(OUT + '/figs2/' + k + '.png', Buffer.from(r[k].split(',')[1], 'base64'));
  await b.close(); })();
