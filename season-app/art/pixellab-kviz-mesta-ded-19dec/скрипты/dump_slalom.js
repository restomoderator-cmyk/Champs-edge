// нынешний герой слалома из кода: стойка, шаги, прыжок, трюки. node dump_slalom.js <папка>
const { chromium } = require('playwright'); const fs = require('fs'); const OUT = process.argv[2];
(async () => { const b = await chromium.launch(); const p = await b.newPage(); p.on('pageerror', e => console.log('ОШ', e.message.slice(0, 200)));
  await p.goto('file:///home/user/Champs-edge/season-app/minigames/slalom.html'); await p.waitForTimeout(800);
  const B64 = fs.readFileSync('/home/user/Champs-edge/season-app/assets/ch_hero_stand.png').toString('base64'); const r = await p.evaluate(async (B64) => { const out = { has: typeof slHero, as: Object.keys(window.__assets || {}).filter(k => /hero/.test(k)).join(',') };
    const im = new Image(); const src = 'data:image/png;base64,' + B64; if (src) { im.src = src; await new Promise(r => { im.onload = r; im.onerror = r; }); }
    const mk = (name, a, T) => { const c = document.createElement('canvas'); c.width = 128; c.height = 160; const g = c.getContext('2d'); slHero(g, Object.assign({ jt: -1, fall: 0, inv: 0, vx: 0, v: 200, hits: 0, fly: 0, spin: 0 }, a), T, src ? im : null, null, 64, 150); out[name] = c.toDataURL(); };
    mk('stand', {}, 0); mk('step_a', {}, 0.25); mk('step_b', {}, 0.75); mk('lean_l', { vx: -2 }, 0); mk('lean_r', { vx: 2 }, 0);
    mk('hat', { spin: 0.5, spinD: 1, trId: 'hat' }, 0); mk('wave', { spin: 0.5, spinD: 1, trId: 'wave' }, 0); mk('jump', { jt: 0.3 }, 0); return out; }, B64);
  for (const k in r) if (String(r[k]).startsWith('data:')) fs.writeFileSync(OUT + '/slalom_kod_' + k + '.png', Buffer.from(r[k].split(',')[1], 'base64')); else console.log(k, r[k]);
  await b.close(); })();
