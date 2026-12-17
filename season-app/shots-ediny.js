// Снимки ключевых экранов единой сборки (17 декабря): главный экран, шторки, двор, альбом, все мини-игры, «Матч дня», лёд, настройки.
// node shots-ediny.js [папка]   LANG2=en для английской версии, VW и VH для другого размера экрана, DIR=папка со сборкой
const { chromium } = require('playwright'); const fs = require('fs');
const D = process.env.DIR || __dirname; const LANG = process.env.LANG2 === 'en' ? 'en' : 'ru'; const VW = +process.env.VW || 390, VH = +process.env.VH || 844;
const OUT = process.argv[2] || (__dirname + '/shots-ediny'); fs.mkdirSync(OUT, { recursive: true }); const PRE = LANG + '-' + VW + '-';
const mk = N => { const d = {}, st = {}, rs = {}, pre = {}; for (let i = 1; i <= N; i++) { d[i] = true; st[i] = 2; rs[i] = 1; pre[i] = 1; }
  return { lang: LANG, v20: 1, la: 1, sound: false, done: d, stars: st, res: rs, pre: pre, role: 'F', num: '9', values: ['Ответственность', 'Упорство', 'Радость игры'], core: true, taught: true, celeAsk: 1, trust: 2, room: 1, rep: 1, firstTop: true, scAll: 1, night: 1,
    tips: { noise: 1, aim: 1, flow: 1, oneT: 1, mate: 1, mirror: 1, pxfame: 1 }, sc: {}, calmN: 3, life: {}, reset: { g: 'Стукнуть клюшкой по льду', w: 'Здесь' }, path1: { o: 'ПУТЬ ПРОЙДЕН', sc: 40 }, p2: { g: 0, gift: 5, mir: [1, 1, 1], anya: 0, kep: null, king: 0, sht: 0 },
    yard: { dv: { geo: 'no' }, stk: ['r3_own', 'air_sht', 'day_1'] } }; };
(async () => {
  const b = await chromium.launch(); const errs = []; let n = 0; const made = [];
  const open = async N => { const c = await b.newContext({ viewport: { width: VW, height: VH }, hasTouch: true, deviceScaleFactor: 1, locale: LANG === 'en' ? 'en-US' : 'ru-RU' });
    const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.route('https://api.open-meteo.com/**', r => r.abort());
    await p.goto('file://' + D + '/test-next.html'); await p.evaluate(s => { localStorage.clear(); localStorage.setItem('ce-season-mvp-3', s); }, JSON.stringify(mk(N))); await p.reload(); await p.waitForTimeout(900); return p; };
  const shot = async (p, name) => { const f = PRE + String(++n).padStart(2, '0') + '-' + name + '.png'; await p.screenshot({ path: OUT + '/' + f }); made.push(f); };
  const tap = async (p, s, w) => { const x = await p.$(s); if (x) await x.click({ timeout: 1500 }).catch(() => {}); await p.waitForTimeout(w || 500); return !!x; };
  const step = async (p, name, f) => { try { await f(); await shot(p, name); } catch (e) { errs.push(name + ': ' + e.message.slice(0, 120)); } };
  let p = await open(24);
  await step(p, 'glavnyj', async () => {});
  await step(p, 'shtorka-dvor', async () => { await tap(p, '[data-act="hubsheet"][data-k="yard"]'); });
  await step(p, 'dvor', async () => { await tap(p, '[data-act="yardgo"]', 1200); });
  await step(p, 'albom', async () => { await p.evaluate(() => { const e = document.querySelector('[data-yd="album"], .ydbar button'); }); await p.evaluate(() => { const bs = [...document.querySelectorAll('.ydbar button')]; const a = bs.find(x => /НАКЛЕЙКИ|STICKERS/i.test(x.textContent)); if (a) a.click(); }); await p.waitForTimeout(600); });
  for (const [k, name] of [['air', 'aerohokkej'], ['r3', '3na3'], ['rekord', 'dvor-na-rekord'], ['quiz', 'kviz'], ['slalom', 'slalom']]) {
    await step(p, name, async () => { await p.evaluate(() => { try { window.__yard.close(); } catch (e) {} }); await p.goto('file://' + D + '/test-next.html'); await p.waitForTimeout(700); await p.evaluate(() => window.__yard.go()); await p.waitForTimeout(900); await p.evaluate(k => window.__yard.play(k), k); await p.waitForTimeout(1600); });
    await step(p, name + '-2', async () => { const box = p.viewportSize(); await p.touchscreen.tap(box.width / 2, box.height * 0.62).catch(() => {}); await p.waitForTimeout(900); const bs = await p.$$('#ydmount button, #dnmount button'); for (const x of bs.slice(0, 1)) await x.click({ timeout: 800 }).catch(() => {}); await p.waitForTimeout(1200); }); }
  await p.context().close();
  p = await open(24);
  await step(p, 'shtorka-s-drugom', async () => { await tap(p, '[data-act="hubsheet"][data-k="friend"]'); });
  await step(p, 'match-dnya', async () => { await p.evaluate(() => { const e = document.createElement('button'); e.setAttribute('data-act', 'daily'); e.style.display = 'none'; document.getElementById('app').appendChild(e); e.click(); }); await p.waitForTimeout(800); });
  await p.goto('file://' + D + '/test-next.html'); await p.waitForTimeout(700);
  await step(p, 'shtorka-eshche', async () => { await tap(p, '[data-act="hubsheet"][data-k="more"]'); });
  await p.goto('file://' + D + '/test-next.html'); await p.waitForTimeout(700);
  await step(p, 'nastrojki', async () => { await tap(p, '[data-act="settings"]'); });
  await p.goto('file://' + D + '/test-next.html'); await p.waitForTimeout(700);
  await step(p, 'shkafchik', async () => { await tap(p, '[data-act="stars"]'); });
  await p.goto('file://' + D + '/test-next.html'); await p.waitForTimeout(700);
  await step(p, 'navyki', async () => { await tap(p, '[data-act="skills"]'); });
  await p.goto('file://' + D + '/test-next.html'); await p.waitForTimeout(700);
  await step(p, 'pered-matchem', async () => { await tap(p, '.hdoor', 700); });
  await step(p, 'led', async () => { for (let i = 0; i < 40; i++) { if (await p.evaluate(() => !!document.getElementById('rink') && !!window.__mvp.g())) break; const sc = await p.$('#scn'); let bs = await p.$$('button.opt:not([disabled])'); if (!bs.length) bs = await p.$$('button.btn:not(.btn--ghost):not([disabled])'); if (bs.length) await bs[0].click({ timeout: 800 }).catch(() => {}); else if (sc) await sc.click({ timeout: 800 }).catch(() => {}); await p.waitForTimeout(350); } await p.waitForTimeout(1500); });
  await step(p, 'pauza', async () => { await tap(p, '#pausebtn', 600); });
  await p.context().close(); await b.close();
  console.log('снимков: ' + made.length + ' в ' + OUT + (errs.length ? '; замечания: ' + errs.slice(0, 5).join(' | ') : ''));
})();
