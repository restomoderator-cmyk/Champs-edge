// снимки сцен с холста игры: node snimki.js <страница.html> <папка> <ключи сцен...>; ключ:N = реплика N
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const PAGE = process.argv[2], OUT = process.argv[3];
const SAVE = (n, extra) => { const d = {}, st = {}, pre = {}, rs = {}; for (let i = 1; i <= n; i++) { d[i] = true; st[i] = 2; rs[i] = 1; } for (let i = 1; i <= 61; i++) pre[i] = { heat: 0 };
  return Object.assign({ pre, res: rs, reset: { g: 'x', w: 'Здесь' }, short: true, allm: true, mirTaught: true, oneTaught: true, firstTop: true, life: {}, fix: true, tips: {} },
    { v20: 1, la: 1, sound: false, done: d, stars: st, role: 'F', num: '9', name: 'Лёва', values: ['Смелость', 'Упорство', 'Радость игры'], core: true, taught: true, celeAsk: 1, trust: 2, room: 2, rep: 1, form: 1, lang: 'ru', fast1: true, night: 1, path3: 1, yard: { dv: { geo: 'no' } } }, extra || {}); };
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }); await c.addInitScript(() => { window.__scenes = 1; }); const p = await c.newPage(); await p.route('https://**', r => r.abort());
  p.on('pageerror', e => console.log('ОШИБКА СТРАНИЦЫ', e.message.slice(0, 200)));
  await p.goto('file://' + PAGE); await p.evaluate(s => { localStorage.clear(); localStorage.setItem('ce-season-mvp-3', JSON.stringify(s)); }, SAVE(60)); await p.reload(); await p.waitForTimeout(1200);
  for (const kk of process.argv.slice(4)) { const [k, n] = kk.split(':'); try { await p.evaluate(k => window.__scr.scene(k, 1), k); await p.waitForTimeout(900);
      for (let i = 0; i < (+n || 0); i++) { await p.touchscreen.tap(195, 300); await p.waitForTimeout(700); }
      const u = await p.evaluate(() => { const cs = Array.from(document.querySelectorAll('canvas')).filter(q => q.offsetParent).sort((a, b) => b.width * b.height - a.width * a.height); return cs.length ? [cs[0].width, cs[0].height, cs[0].toDataURL()] : null; });
      if (u) { fs.writeFileSync(path.join(OUT, 'sc-' + k + (n ? '-' + n : '') + '.png'), Buffer.from(u[2].split(',')[1], 'base64')); console.log(k, u[0], u[1]); }
      await p.screenshot({ path: path.join(OUT, 'ekran-' + k + (n ? '-' + n : '') + '.png') }); } catch (e) { console.log(k, e.message.slice(0, 100)); } }
  await b.close(); })();
