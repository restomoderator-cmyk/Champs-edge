// Снимки круга 8 (находки с видео: лёд, реплики, плашки решений, серии и шероховатости): node shots-r8.js <папка> [часть]
// Экран телефона 393x739. Игру не меняет. Автопроверки тех же мест: p2check.js (блок «круг 8»), lscheck.js, calmcheck.js, charcheck.js
const { chromium } = require('playwright'); const D = __dirname; const OUT = (process.argv[2] || '/tmp/shots-r8') + '/'; const PART = process.argv[3] || ''; require('fs').mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const open = async (N, extra, w, h) => { const c = await b.newContext({ viewport: { width: w || 393, height: h || 739 }, deviceScaleFactor: 1, hasTouch: true });
    await c.addInitScript(([N, extra]) => { if (!localStorage.getItem('ce-season-mvp-3')) { const d = {}, st = {}, rs = {}, pre = {}; for (let i = 1; i <= N; i++) { d[i] = true; st[i] = 2; rs[i] = 1; pre[i] = 1; }
      localStorage.setItem('ce-season-mvp-3', JSON.stringify(Object.assign({ v20: 1, la: 1, sound: false, done: d, stars: st, res: rs, pre: pre, role: 'F', num: '9', values: ['Верность команде', 'Упорство', 'Радость игры'], core: true, taught: true, celeAsk: 1, trust: 2, room: 1, rep: 1, firstTop: true, scAll: 1, tips: { noise: 1, aim: 1, flow: 1, oneT: 1, mate: 1, mirror: 1, pxfame: 1 }, sc: {}, calmN: 3, life: {}, reset: { g: 'Стукнуть клюшкой по льду', w: 'Здесь' } }, N >= 20 ? { path1: { o: 'ПУТЬ ПРОЙДЕН', sc: 40 }, p2: { g: 2, gift: 5, mir: [1, 1, 1], anya: 0, kep: null, king: 0, sht: 0 } } : {}, extra || {}))); } }, [N, extra]);
    const p = await c.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto('file://' + D + '/test-next.html'); await p.waitForTimeout(700); return p; };
  const shot = (p, n) => p.screenshot({ path: OUT + n + '.png' });
  const clear = p => p.evaluate(() => { const g = window.__mvp.g(); if (g) { g.pause = 0; g.pauseHold = false; g.pauseText = null; g.tipQ = []; g.tip = null; g.rate = 0; } });
  const toIce = async (p, id, keepCard, pick) => { await p.evaluate((id) => window.__scr.brief(id), id); await p.waitForTimeout(300);
    for (let i = 0; i < 90; i++) { if (await p.evaluate(() => !!document.getElementById('rink') && !!window.__mvp.g())) break; const go = await p.$('[data-act="go"]'); if (go) await go.click({ timeout: 800 }).catch(() => {}); else { let bs = await p.$$('button.opt'); if (!bs.length) bs = await p.$$('button.btn'); if (bs.length) await bs[Math.min(pick || 0, bs.length - 1)].click({ timeout: 800 }).catch(() => {}); } await p.waitForTimeout(160); }
    if (!keepCard) { await clear(p); await p.waitForTimeout(250); } };
  // перейти к периоду ns: карточка перед периодом остаётся на экране, если keep
  const toSeg = async (p, ns, keep) => { await p.evaluate((ns) => { const g = window.__mvp.g(); g.pause = 0; g.pauseText = null; g.t = g.segLen + 1; }, ns); for (let i = 0; i < 60; i++) { const s = await p.evaluate(() => { const g = window.__mvp.g(); return [g.seg, g.pause > 0 && g.pauseText ? g.pauseText[0] : '']; }); if (s[0] >= ns) break; if (keep && /СКАМЕЙКА|УДАЛЕНИЕ/.test(s[1]) && s[0] === ns - 1) { await p.waitForTimeout(500); return; } await p.evaluate(() => { const g = window.__mvp.g(); if (g.seg < 3 && !(g.pause > 0)) g.t = g.segLen + 1; }); await p.waitForTimeout(200); } };
  const run = async (name, fn) => { if (PART && name.indexOf(PART) < 0) return; try { await fn(); } catch (e) { console.log('!! ' + name + ': ' + e.message.split('\n')[0]); } };
  let p;
  // V81, V82: матч 28. Меньшинство в шапке весь третий период; третий гол это рекорд
  await run('led-28', async () => { p = await open(27); await toIce(p, 28); await p.evaluate(() => { const g = window.__mvp.g(); g.you = 2; g.goals = 2; }); await toSeg(p, 2, true); await shot(p, 'v119-28-kartochka-pered-3-periodom'); await p.waitForTimeout(4500); await clear(p); await p.waitForTimeout(3200); await shot(p, 'v81-28-menshinstvo-v-shapke');
    await p.evaluate(() => { const g = window.__mvp.g(); g.goals = 3; g.you = 3; g.msgT = 0; window.__mvp.log; g.recPend = 1; }); await p.waitForTimeout(600); await shot(p, 'v82-28-rekord'); await p.context().close(); });
  // V84: матч 29, пустые ворота в третьем периоде
  await run('led-29', async () => { p = await open(28); await toIce(p, 29); await p.evaluate(() => { const g = window.__mvp.g(); g.you = 3; g.riv = 1; }); await toSeg(p, 2, true); await shot(p, 'v119-29-kartochka-pustye'); await p.waitForTimeout(4500); await clear(p); await p.waitForTimeout(700); await shot(p, 'v84-29-pustye-vorota-nachalo'); await p.waitForTimeout(3600); await shot(p, 'v84-29-pustye-vorota-v-shapke'); await p.context().close(); });
  // V95: матч 38, большинство в первом периоде
  await run('led-38', async () => { p = await open(37); await p.evaluate(() => window.__scr.brief(38)); await p.waitForTimeout(300); await toIce(p, 38, true); await p.waitForTimeout(600); await shot(p, 'v102-38-kartochka-abzacy'); await clear(p); await p.waitForTimeout(3200); await shot(p, 'v95-38-bolshinstvo-v-shapke'); await p.context().close(); });
  // V19: серия матча 37, вторая игра
  await run('led-37', async () => { p = await open(36, { ser: { 37: { w: 1, l: 0, g: 1 } } }); await toIce(p, 37); await p.waitForTimeout(800); await shot(p, 'v19-37-igra-2-shapka'); await p.context().close();
    p = await open(38, { ser: { 39: { w: 2, l: 3, g: 1 } }, di: { vouch: 0 } }); await shot(p, 'v17-39-dver-final-igra-6'); await toIce(p, 39); await p.waitForTimeout(800); await shot(p, 'v19-39-igra-6-shapka'); await p.context().close(); });
  // V83: туннель не закрывает кнопку «Характер», реплику и полосу задания
  await run('led-tunnel', async () => { p = await open(27); await toIce(p, 28); await p.evaluate(() => { const g = window.__mvp.g(); g.core = true; window.__r8t = setInterval(() => { const q = window.__mvp.g(); if (!q) return; q.press = 0.9; q.heat = 0.7; q.rate = 0; if (q.ls) q.ls.clear = 0; if (!q.bark || q.bark.t < 1) q.bark = { who: 'ШЕФ', text: 'Отдайте шайбу. Она общая.', t: 2 }; }, 100); }); await p.waitForTimeout(2600); await shot(p, 'v83-28-tunnel-knopki-vidny'); await p.context().close(); });
  //PART2
  await b.close(); console.log('снимки в ' + OUT);
})();
