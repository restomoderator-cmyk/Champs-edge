// Снимки-референсы для ответов художнице (13 декабря): лёд, вратарь в трёх состояниях, драка, навыки, пролог.
// Запуск: node shots-hudozhnik.js <папка> [фильтр]. Игру не меняет, только читает и снимает.
const { chromium } = require('playwright'); const D = __dirname; const SH = process.argv[2] || '/tmp/hud13'; const F = process.argv[3] || ''; const fs = require('fs'); fs.mkdirSync(SH, { recursive: true });
const want = n => !F || F.split(',').some(f => n.indexOf(f) >= 0); const errs = [];
(async () => {
  const b = await chromium.launch();
  const open = async (N, extra) => { const c = await b.newContext({ viewport: { width: 402, height: 820 }, deviceScaleFactor: 2, hasTouch: true });
    await c.addInitScript(([N, extra]) => { window.__scenes = 1; if (localStorage.getItem('ce-season-mvp-3')) return; const d = {}, st = {}, rs = {}, pre = {}, sk = {}, sc = {}; for (let i = 1; i <= N; i++) { d[i] = true; st[i] = 2; rs[i] = 1; pre[i] = 1; ['a', 'p', 'b', 'c', 'd'].forEach(k => sc[i + k] = 1); } sc[(N + 1) + 'a'] = 1; sc[(N + 1) + 'p'] = 1;
      ['focus', 'reset', 'speed', 'shot', 'bal', 'char', 'recv'].forEach(k => sk[k] = 1);
      localStorage.setItem('ce-season-mvp-3', JSON.stringify(Object.assign({ v20: 1, la: 1, sound: false, done: d, stars: st, res: rs, pre: pre, sk: sk, sc: sc, role: 'F', num: '9', name: 'Лёва', values: ['Верность команде', 'Упорство', 'Радость игры'], core: true, taught: true, fix: true, celeAsk: 1, cele: 'knee', trust: 2, room: 1, rep: 1, firstTop: true, tips: { noise: 1, aim: 1, flow: 1, oneT: 1, mate: 1, mirror: 1, coreBtn: 1, met3: 1, p20: 1, p21: 1, preb: 1, know3: 1, know2: 1, know1: 1, pxfame: 1, metCard: 1 }, calmN: 3, life: { 1: 1 }, reset: { g: 'Стукнуть клюшкой по льду', w: 'Здесь' }, di: { poster: 0 } }, extra || {}))); }, [N, extra]);
    const p = await c.newPage(); p.on('pageerror', e => { errs.push(e.message); console.log('ОШИБКА', e.message); }); await p.goto('file://' + D + '/' + (process.env.PAGE || 'test-next.html')); await p.waitForTimeout(700); return p; };
  const shot = async (p, n, clip) => { await p.screenshot(Object.assign({ path: SH + '/' + n + '.png' }, clip ? { clip } : {})); console.log('снимок', n); };
  const toIce = async (p, id) => { await p.click('[data-act="settings"]'); await p.waitForTimeout(200); await p.click('[data-act="any6"]'); await p.waitForTimeout(200); await p.click('[data-act="any6go"][data-m="' + id + '"]'); if (await p.$('#num6')) { await p.fill('#num6', '19'); await p.click('[data-act="num6ok"]'); await p.waitForTimeout(300); } await p.waitForTimeout(500);
    for (let i = 0; i < 60; i++) { if (await p.evaluate(() => !!window.__mvp.g() && !!document.getElementById('rink'))) return true; const btn = (await p.$('[data-skip5]')) || (await p.$('.btn:not(.btn--ghost)')) || (await p.$('.opt')) || (await p.$('.btn')); if (btn) await btn.click().catch(() => {}); await p.waitForTimeout(350); } return false; };
  const calm = p => p.evaluate(() => { const g = window.__mvp.g(); if (!g) return; if (g.pause > 0 && !g.done) { g.pauseHold = false; g.pause = 0.01; } g.tip = null; g.tipQ = []; g.fightDone = true; if (g.inner && !(g.inner.out > 0)) g.inner.t = 60; });
  const settle = async (p, n) => { for (let i = 0; i < (n || 15); i++) { await calm(p); await p.waitForTimeout(100); } };
  const rinkBox = async p => (await p.$('#rink')).boundingBox();
  const tapAt = async (p, x, y) => { const r = await rinkBox(p), cw = await p.evaluate(() => document.getElementById('rink').width); await p.touchscreen.tap(r.x + (x + (cw - 320) / 2) * (r.width / cw), r.y + y * (r.height / 470)); };
  let p;
  // лёд: начало атаки (у своей синей линии) и у ворот
  if (want('led')) { p = await open(+(process.env.MID || 9) - 1); console.log('лёд, матч', process.env.MID || 9, await toIce(p, +(process.env.MID || 9))); await settle(p, 25);
    await p.evaluate(() => { const g = window.__mvp.g(); g.py = 620; g.px = 160; }); await settle(p, 8); await shot(p, 'raw-led-nachalo');
    await p.evaluate(() => { const g = window.__mvp.g(); g.py = 272; g.px = 150; g.gheat = 0; }); await settle(p, 10); await shot(p, 'raw-led-u-vorot');
    // вратарь в трёх состояниях головы: держим нагрев каждый кадр, снимаем верх льда
    const r = await rinkBox(p), top = { x: r.x, y: r.y, width: r.width, height: Math.round(r.height * 0.3) };
    for (const [nm, h] of [['cool', 0], ['warm', 0.5], ['hot', 0.9]]) { await p.evaluate(h => { window.__gh = h; if (!window.__ghLoop) { window.__ghLoop = 1; (function f() { const g = window.__mvp.g(); if (g && window.__gh >= 0) { g.gheat = window.__gh; g.py = 272; g.msgT = 0; g.bark = null; g.press = 0; } requestAnimationFrame(f); })(); } }, h); await settle(p, 6); await shot(p, 'raw-vratar-' + nm); }
    // трибуны в трёх настроениях: смотрят (cw 0), радуются (cw 1), гудят (шум трибун, noise)
    for (const [nm, cw, nz] of [['calm', 0, 0], ['boo', 0, 5], ['cheer', 1, 0]]) { await p.evaluate(([cw, nz]) => { window.__gh = 0; window.__cw = cw; window.__nz = nz; if (!window.__cwLoop) { window.__cwLoop = 1; (function f() { const g = window.__mvp.g(); if (g && window.__cw != null) { g.cw = window.__cw; g.cwS = window.__cw; g.noise = window.__nz; g.nzT = (g.nzT || 0) + 0.016; g.wave = 0; } requestAnimationFrame(f); })(); } }, [cw, nz]); await settle(p, 8); for (let i = 0; i < 40 && !(await p.evaluate(() => { const g = window.__mvp.g(); return g.puck.s === 'ready' && !g.play && Math.abs((g.cam || 0) + 94) < 3; })); i++) { await calm(p); await p.waitForTimeout(100); } await shot(p, 'raw-tribuny-' + nm); }
    await p.evaluate(() => { window.__cw = null; const g = window.__mvp.g(); g.noise = 0; g.cw = 0; });
    // скамейка: партнёры выглядывают из-за левого борта (так игра показывает их после гола)
    await p.evaluate(() => { window.__gh = -1; window.__bench = 1; (function f() { const g = window.__mvp.g(); if (g && window.__bench) { g.benchK = 1; g.py = 640; g.px = 200; g.press = 0; g.defs.forEach(d => { d.y = 330; }); if (g.ch) g.ch = null; g.msgT = 0; g.bark = null; } requestAnimationFrame(f); })(); }); await settle(p, 12); await shot(p, 'raw-led-skameyka');
    await p.context().close(); }
  // драка: провокация, потасовка, итог
  if (want('draka')) { p = await open(8); console.log('драка, матч 9:', await toIce(p, 9)); await settle(p, 20);
    await p.evaluate(() => window.__fight && window.__fight()); await p.waitForTimeout(700); await shot(p, 'raw-draka-1-provokaciya');
    for (let i = 0; i < 12; i++) { await tapAt(p, 160, 345); await p.waitForTimeout(200); if (await p.evaluate(() => { const f = window.__mvp.g().fight; return f && f.ph === 'brawl'; })) break; }
    await p.waitForTimeout(1500); await shot(p, 'raw-draka-2-potasovka');
    await p.evaluate(() => { const f = window.__mvp.g().fight; f.hits = 12; f.miss = 0; f.t = 0.05; }); await p.waitForTimeout(1600); console.log('  итог драки:', await p.evaluate(() => { const f = window.__mvp.g().fight; return f ? f.ph + ' ' + f.res + ' ' + f.fin : 'нет'; })); await shot(p, 'raw-draka-3-itog');
    await p.context().close(); }
  // экран навыков
  if (want('navyki')) { p = await open(9); await p.evaluate(() => { const e = document.querySelector('[data-act="skills"]'); if (e) e.click(); }); await p.waitForTimeout(600);
    console.log('  навыки открыты:', await p.evaluate(() => /МЕНТАЛЬНОСТЬ/.test(document.body.innerText)));
    await shot(p, 'raw-navyki-1'); await p.evaluate(() => { const s = document.getElementById('stage'); if (s) s.scrollTop = 700; window.scrollTo(0, 700); }); await p.waitForTimeout(300); await shot(p, 'raw-navyki-2');
    await p.evaluate(() => { const s = document.getElementById('stage'); if (s) s.scrollTop = 1400; window.scrollTo(0, 1400); }); await p.waitForTimeout(300); await shot(p, 'raw-navyki-3'); await p.context().close(); }
  // пролог: просмотр в Академию (стол комиссии) и вечер в автобусе
  if (want('prolog')) { p = await open(0); for (const [nm, si, t] of [['raw-prolog-akademiya', 0, 4], ['raw-prolog-avtobus', 2, 4]]) { const u = await p.evaluate(([si, t]) => window.__scr.paint('pro', 0, si, 0, t), [si, t]); fs.writeFileSync(SH + '/' + nm + '.png', Buffer.from(u.split(',')[1], 'base64')); console.log('снимок', nm); } await p.context().close(); }
  console.log('ошибок', errs.length, errs.slice(0, 5)); await b.close();
})();
