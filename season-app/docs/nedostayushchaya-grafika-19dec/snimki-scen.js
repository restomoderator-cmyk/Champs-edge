const { chromium } = require('playwright'); const path = require('path');
const PAGE = '/home/user/Champs-edge/season-app/test-next.html', OUT = process.argv[2];
const SAVE = (n, extra) => { const d = {}, st = {}, pre = {}, rs = {}; for (let i = 1; i <= n; i++) { d[i] = true; st[i] = 2; rs[i] = 1; } for (let i = 1; i <= 61; i++) pre[i] = { heat: 0 };
  return Object.assign({ pre, res: rs, reset: { g: 'x', w: 'Здесь' }, short: true, allm: true, mirTaught: true, oneTaught: true, firstTop: true, life: {}, fix: true, tips: {} },
    { v20: 1, la: 1, sound: false, done: d, stars: st, role: 'F', num: '9', name: 'Лёва', values: ['Смелость', 'Упорство', 'Радость игры'], core: true, taught: true, celeAsk: 1, trust: 2, room: 2, rep: 1, form: 1, lang: 'ru', fast1: true, night: 1, path3: 1, yard: { dv: { geo: 'no' } } }, extra || {}); };
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }); await c.addInitScript(() => { window.__scenes = 1; }); const p = await c.newPage(); await p.route('https://**', r => r.abort());
  await p.goto('file://' + PAGE); await p.evaluate(s => { localStorage.clear(); localStorage.setItem('ce-season-mvp-3', JSON.stringify(s)); }, SAVE(60)); await p.reload(); await p.waitForTimeout(1200);
  const keys = await p.evaluate(() => window.__scr.keys()); console.log(keys.length, keys.join(' '));
  console.log(await p.evaluate(() => Object.keys(window.__scr).join(',')));
  for (const k of process.argv.slice(3)) { try { await p.evaluate(k => window.__scr.scene(k, 1), k); await p.waitForTimeout(1000); await p.screenshot({ path: path.join(OUT, 'sc-' + k + '.png') }); } catch (e) { console.log(k, e.message.slice(0, 100)); } }
  await b.close(); })();
