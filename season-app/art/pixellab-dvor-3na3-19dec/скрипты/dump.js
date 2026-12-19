// Выгрузка нынешних рисунков кода: фигурки 3 на 3 по позам, каток, свет, двор на рекорд. Запуск: node dump.js <папка вход>
const { chromium } = require('playwright'); const fs = require('fs'); const OUT = process.argv[2];
(async () => { const b = await chromium.launch(); const p = await b.newPage(); p.on('pageerror', e => console.log('ОШ', e.message.slice(0, 300)));
  await p.goto('file:///home/user/Champs-edge/season-app/minigames/3na3.html'); await p.waitForTimeout(800);
  const r = await p.evaluate(() => { const R = window.__r3na3, out = {}, T = Math.PI / 8, W = 128, H = 112, FX = 64, FY = 96;
    const POSES = { stand: {}, skate_a: { spd: 100, vy: -100, tvy: -100, st: 1 }, glide: { spd: 100, vy: -100 }, skate_b: { spd: 100, vy: -100, tvy: -100, st: 7.5 }, brake: { spd: 150, vx: 150 },
      windup: { one: 1, has: 1, fx: -0.3, fy: -0.5 }, shot: { act: 'shot', actT: 0.45, actD: 1, fx: -0.6, fy: -0.6 }, pass: { act: 'pass', actT: 0.5, actD: 1, fx: -0.8, fy: -0.3 }, recv: { act: 'recv', actT: 0.7, actD: 1, fx: -0.5, fy: 0.3 },
      poke: { act: 'poke', actT: 0.5, actD: 1, fx: -0.7, fy: 0.5 }, stumble: { stm: 0.5 }, fall: { fall: 0.5, fallD: 1, vx: 1 }, cheer: { goal: 0 }, sad: { goal: 1 }, shove: { act: 'shove', actT: 0.5, actD: 1, fx: 1 },
      spin: { spinT: 0.45 }, belly: { belly: 0.5, bellyD: 1, dvx: 1 }, sit: { fall: 0.5, fallD: 1, fallK: 'sit' }, tow: { towing: 1, fx: 1 } };
    function fig(look, pn) { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; const P = R.pen(x), d = POSES[pn];
      const s = { i: 0, x: FX, y: FY, vx: 0, vy: 0, tvx: 0, tvy: 0, spd: 0, fx: 0, fy: 0, st: 0, look: look, towing: -1, t: 0 }; for (const k in d) if (k !== 'has' && k !== 'goal') s[k] = d[k];
      const q = { puck: { own: d.has ? 0 : -1 }, PR: null, ph: 'play', T: T, aim: { a: 0 }, breath: 0, scorer: 0 };
      if (d.goal != null) { q.ph = 'goal'; q.lastT = 0; s.t = d.goal; }
      const o = R.fig(x, P, { art: null }, q, s, T, false); return { png: c.toDataURL(), o: o, L: R.limbs(R.pose(q, s), s, -1, look.tall ? 1.45 : 1.3, T) }; }
    const chars = {}; R.ids.forEach(id => { chars[id + '_me'] = R.wear(R.kids[id], 0); chars[id + '_riv'] = R.wear(R.kids[id], 1); });
    ['next', 'big', 'jan'].forEach(t => R.look[t].forEach((l, n) => { chars[t + n] = R.wear(l, 1); }));
    out.figs = {}; out.meta = {};
    for (const cn in chars) for (const pn in POSES) { const f = fig(chars[cn], pn); out.figs[cn + '_' + pn] = f.png; out.meta[cn + '_' + pn] = { top: f.o.top, bx: f.o.bx - FX, by: f.o.by - FY, px: f.o.px - FX, py: f.o.py - FY, lift: f.o.lift, g: f.L.g, b: f.L.b }; }
    // малышня на сугробе и ребята на берегу (масштаб 1)
    R.fans.forEach((f, n) => { [0, 1].forEach(up => { const c = document.createElement('canvas'); c.width = 48; c.height = 48; const x = c.getContext('2d'); const o = Object.assign({}, f, { x: 24, y: 46, ph: n * 1.7, up: up }); R.kidPic(R.pen(x), o, T, false); out.figs['fan' + n + (up ? '_up' : '_stand')] = c.toDataURL(); }); });
    let c = R.back(), c2 = document.createElement('canvas'); c2.width = 320; c2.height = 500; c2.getContext('2d').imageSmoothingEnabled = false; c2.getContext('2d').drawImage(c, 0, 0, 320, 500); out.back = c2.toDataURL(); out.light = R.light().toDataURL();
    out.consts = JSON.stringify({ W: R.W, H: R.H, yt: R.yt, yb: R.yb, mid: R.mid, xl: R.xl, xr: R.xr, gh: R.gh, ghw: R.ghw }); return out; });
  fs.mkdirSync(OUT + '/figs', { recursive: true });
  for (const k in r.figs) fs.writeFileSync(OUT + '/figs/' + k + '.png', Buffer.from(r.figs[k].split(',')[1], 'base64'));
  fs.writeFileSync(OUT + '/figs_meta.json', JSON.stringify(r.meta, null, 1)); fs.writeFileSync(OUT + '/r3_back_kod.png', Buffer.from(r.back.split(',')[1], 'base64')); fs.writeFileSync(OUT + '/r3_light_kod.png', Buffer.from(r.light.split(',')[1], 'base64')); console.log(r.consts);
  await p.goto('file:///home/user/Champs-edge/season-app/minigames/rekord.html'); await p.waitForTimeout(800);
  const k = await p.evaluate(() => { const o = {}; o.t = [typeof rkBack, typeof rkLampLight, typeof rkHero, typeof rkKid]; if (typeof rkBack === 'function') { const c = rkBack(), c2 = document.createElement('canvas'); c2.width = 320; c2.height = 500; c2.getContext('2d').imageSmoothingEnabled = false; c2.getContext('2d').drawImage(c, 0, 0, 320, 500); o.back = c2.toDataURL(); o.light = rkLampLight().toDataURL(); o.h0 = rkHero(false).toDataURL(); o.h1 = rkHero(true).toDataURL(); } return o; });
  console.log(k.t); for (const n of ['back', 'light', 'h0', 'h1']) if (k[n]) fs.writeFileSync(OUT + '/rk_' + n + '_kod.png', Buffer.from(k[n].split(',')[1], 'base64'));
  await b.close(); })();
