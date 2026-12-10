// Снимки изменённых экранов круга 6 для просмотра глазами: node shots-r6.js <папка>
// Экран телефона 393x739. Игру не меняет. Автопроверки тех же мест: p2check.js, lscheck.js, charcheck.js
const { chromium } = require('playwright'); const D = __dirname; const OUT = (process.argv[2] || '/tmp/shots-r6') + '/'; require('fs').mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const open = async (N, extra) => { const c = await b.newContext({ viewport: { width: 393, height: 739 }, hasTouch: true });
    await c.addInitScript(([N, extra]) => { if (!localStorage.getItem('ce-season-mvp-3')) { const d = {}, st = {}, rs = {}, pre = {}; for (let i = 1; i <= N; i++) { d[i] = true; st[i] = 2; rs[i] = 1; pre[i] = 1; }
      localStorage.setItem('ce-season-mvp-3', JSON.stringify(Object.assign({ v20: 1, la: 1, sound: false, done: d, stars: st, res: rs, pre: pre, role: 'F', num: '9', values: ['Верность команде', 'Упорство', 'Радость игры'], core: true, taught: true, celeAsk: 1, trust: 2, room: 1, rep: 1, firstTop: true, scAll: 1, tips: { noise: 1, aim: 1, flow: 1, oneT: 1, mate: 1, mirror: 1, pxfame: 1 }, sc: {}, calmN: 3, life: {}, path1: { o: 'ПУТЬ ПРОЙДЕН', sc: 40 }, p2: { g: 0, gift: 5, mir: [1, 1, 1], anya: 0, kep: null, king: 0, sht: 0 }, reset: { g: 'Стукнуть клюшкой по льду', w: 'Здесь' } }, extra || {}))); } }, [N, extra]);
    const p = await c.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto('file://' + D + '/test-next.html'); await p.waitForTimeout(700); return p; };
  const shot = (p, n) => p.screenshot({ path: OUT + n + '.png' });
  const toIce = async (p, id, keepCard) => { await p.evaluate((id) => window.__scr.brief(id), id); await p.waitForTimeout(300);
    for (let i = 0; i < 90; i++) { if (await p.evaluate(() => !!document.getElementById('rink') && !!window.__mvp.g())) break; const go = await p.$('[data-act="go"]'); if (go) await go.click({ timeout: 800 }).catch(() => {}); else { let bs = await p.$$('button.opt'); if (!bs.length) bs = await p.$$('button.btn'); if (bs.length) await bs[0].click({ timeout: 800 }).catch(() => {}); } await p.waitForTimeout(160); }
    if (!keepCard) { await p.evaluate(() => { const g = window.__mvp.g(); g.pause = 0; g.pauseHold = false; g.pauseText = null; g.tipQ = []; g.tip = null; g.rate = 0; }); await p.waitForTimeout(250); } };
  // V62: карточка матча 25 перед игрой и на льду, окно урока на крике трибун и на реплике тренера, сцена 25a
  let p = await open(24); await p.evaluate(() => window.__scr.brief(25)); await p.waitForTimeout(500); await shot(p, 'v62-1-kartochka'); await p.evaluate(() => { const s = document.getElementById('stage'); if (s) s.scrollTop = 9999; }); await p.waitForTimeout(200); await shot(p, 'v62-2-kartochka-niz');
  await toIce(p, 25, true); await p.waitForTimeout(700); await shot(p, 'v62-3-kartochka-na-ldu');
  await p.evaluate(() => { const g = window.__mvp.g(); g.pause = 0; g.pauseHold = false; g.pauseText = null; g.tipQ = []; g.tip = null; g.rate = 0; (g.ls || (g.ls = {})).next = g.T; }); for (let i = 0; i < 30; i++) { if (await p.evaluate(() => { const g = window.__mvp.g(); if (g.pause > 0) { g.pause = 0; g.pauseText = null; } g.tip = null; return !!(g.ls && g.ls.hw); })) break; await p.evaluate(() => { const g = window.__mvp.g(); if (g.ls) g.ls.next = g.T; }); await p.waitForTimeout(150); }
  await p.evaluate(() => { const L = window.__mvp.g().ls; L.hw.list = [{ t: 'МАЗИЛА!' }, { c: 1, t: 'Жди угол' }]; L.hw.i = 0; L.hw.t = 0; window.__mvp.g().noise = 1; }); await p.waitForTimeout(350); await shot(p, 'v62-4-krik-tribun');
  { const bx = await (await p.$('#rink')).boundingBox(), x = bx.x + bx.width * 0.25, y = bx.y + bx.height * 0.55; await p.evaluate(() => { const L = window.__mvp.g().ls; L.hw.t = 0; }); await p.mouse.click(x, y); await p.waitForTimeout(70); await p.mouse.click(x, y); await p.waitForTimeout(350); await shot(p, 'v62-5-dvojnoe-nazhatie'); }
  await p.evaluate(() => { const g = window.__mvp.g(), L = g.ls; g.msgT = 0; L.hw = { list: [{ t: 'МАЗИЛА!' }, { c: 1, t: 'Жди угол' }], i: 1, t: 0 }; }); await p.waitForTimeout(350); await shot(p, 'v62-6-govorit-trener');
  await p.context().close();
  p = await open(24); await p.evaluate(() => window.__scr.scene('25a', 5)); await p.waitForTimeout(600); await p.mouse.click(196, 300); await p.waitForTimeout(600); await shot(p, 'v62-7-scena-25a'); await p.context().close();
  // V69: карточка матча 22
  p = await open(21); await p.evaluate(() => window.__scr.brief(22)); await p.waitForTimeout(500); await shot(p, 'v69-1-kartochka-22'); await toIce(p, 22, true); await p.waitForTimeout(700); await shot(p, 'v69-2-na-ldu'); await p.context().close();
  // V55: экран «между матчами» у нового профиля; V96: похвала после поражения; V56
  p = await open(21, { trust: 0, room: 0, rep: 0 }); await p.evaluate(() => { const S = window.__mvp.s(), m = window.__ms()[21]; window.__px.wa(m, { you: 10, riv: 12, hot: 0 }, 3, {}); S.last.seen = false; S.done[22] = true; window.__px.after(22); }); await p.waitForTimeout(400); await shot(p, 'v55-v96-mezhdu-matchami'); await p.context().close();
  p = await open(21, { trust: 0, room: 0, rep: 0 }); await p.evaluate(() => window.__scr.brief(22)); await p.waitForTimeout(400); await p.evaluate(() => { const s = document.getElementById('stage'); if (s) s.scrollTop = 9999; }); await p.waitForTimeout(200); await shot(p, 'v55-s-chem-vyhodish'); await p.context().close();
  // V34: зеркало с тусклыми чертами; на льду длинная черта
  p = await open(27, { pxm: {} }); await p.evaluate(() => { const S = window.__mvp.s(); S.p2.mir = [0, 0, 1]; S.p2.mw = 'вечера с командой вместо Ани'; let id = 28; while (!window.__ms()[id - 1].st) id--; S.pxm = {}; S.last = { id: id, d: [], seen: true }; window.__px.after(id); }); await p.waitForTimeout(400); await shot(p, 'v34-zerkalo'); await p.context().close();
  p = await open(24); await toIce(p, 25);
  await p.evaluate(() => { const S = window.__mvp.s(), g = window.__mvp.g(), DD = window.__px.deeds(); S.p2.mir = [0, 0, 0]; g.core = false; g.coreUsed = false; g.deedC = 0; g.msgT = 0; let k = null; for (const x in DD) if (DD[x].indexOf('Верность команде') >= 0) { k = x; break; } for (let i = 0; i < 6 && !g.core; i++) window.__px.deed(k); }); await p.waitForTimeout(250); await shot(p, 'v34-led-dlinnaya-cherta'); await p.context().close();
  // V39: зеркало после матча 39 объясняет, почему черта снова горит
  p = await open(39, { pxm: {}, ser: { 39: { w: 3, l: 3, g: 2, over: true } } }); await p.evaluate(() => { const S = window.__mvp.s(); S.p2.gl = 'Перед пятой игрой ты сказал раздевалке правду и вышел с ней на лёд. Потускневшая черта снова горит.'; S.last = { id: 39, d: [], seen: true }; S.pxw = { 39: 1 }; window.__px.after(39); }); await p.waitForTimeout(400); await shot(p, 'v39-zerkalo-posle-39'); await p.context().close();
  // V5: сцена 40b, реплика про гол
  for (const g40 of [2, 0]) { p = await open(40, { p2: { g: 0, gift: 5, mir: [1, 1, 1], anya: 0, kep: null, king: 0, sht: 0, back: 0, g40: g40 } }); await p.evaluate(() => window.__scr.scene('40b', 2)); await p.waitForTimeout(600); await p.mouse.click(196, 300); await p.waitForTimeout(600); await shot(p, 'v5-scena-40b-golov-' + g40); await p.context().close(); }
  await b.close(); console.log('снимки в ' + OUT);
})();
