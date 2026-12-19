const { chromium } = require('playwright'); const path = require('path');
const PAGE = '/home/user/Champs-edge/season-app/test-next.html', OUT = process.argv[2];
const SAVE = (n, extra) => { const d = {}, st = {}, pre = {}, rs = {}; for (let i = 1; i <= n; i++) { d[i] = true; st[i] = 2; rs[i] = 1; } for (let i = 1; i <= 61; i++) pre[i] = { heat: 0 };
  return Object.assign({ pre, res: rs, reset: { g: 'x', w: 'Здесь' }, short: false, allm: true, mirTaught: true, oneTaught: true, firstTop: true, life: {}, fix: true, tips: { coreBtn: 1, flow: 1, oneT: 1, mate: 1, mirror: 1, noise: 1, aim: 1, p20: 1, p21: 1, preb: 1, deke5: 1, night5: 1, pd5: 1, rew5: 1, air: 1, duel5: 1, prolog: 1, reel1: 1, reel2: 1 } },
    { v20: 1, la: 1, sound: false, done: d, stars: st, role: 'F', num: '9', values: ['Смелость', 'Упорство', 'Радость игры'], core: true, taught: true, celeAsk: 1, trust: 2, room: 2, rep: 1, form: 1, lang: 'ru', fast1: true, gift: { on: 1, puck: 1, seen: 1, t: 1 }, yard: { dv: { geo: 'no' } } }, extra || {}); };
(async () => { const b = await chromium.launch();
  for (const id of [1, 3, 20, 25, 40, 45, 60]) { try {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }); const p = await c.newPage(); await p.route('https://**', r => r.abort());
    await p.goto('file://' + PAGE); await p.evaluate(s => { localStorage.clear(); localStorage.setItem('ce-season-mvp-3', JSON.stringify(s)); }, SAVE(60, { night: 1, path3: 1 })); await p.reload(); await p.waitForTimeout(1200);
    await p.evaluate(m => { const e = document.createElement('button'); e.setAttribute('data-act', 'go'); e.setAttribute('data-m', m); e.setAttribute('data-k', m); e.style.display = 'none'; document.getElementById('app').appendChild(e); e.click(); }, String(id));
    await p.waitForFunction(() => { const g = window.__mvp.g(); return g && g.puck && g.pause <= 0; }, null, { timeout: 20000 }).catch(() => {});
    await p.waitForTimeout(1500); await p.screenshot({ path: path.join(OUT, 'm' + id + '-niz.png') });
    await p.evaluate(() => { const g = window.__mvp.g(); g.py = 150; g.px = 160; }); await p.waitForTimeout(900); await p.screenshot({ path: path.join(OUT, 'm' + id + '-verh.png') });
    await c.close(); } catch (e) { console.log(id, e.message.slice(0, 150)); } }
  await b.close(); })();
