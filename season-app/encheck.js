// Проверка английской версии (17 декабря): обходит экраны игры по-английски и ищет 1) русские буквы на экране и на льду,
// 2) надписи, которые не влезли (кнопки и плашки шире своего места, страница шире экрана).
// node encheck.js [папка для снимков]   VW=390 VH=844 (или 360 и 640)   DIR=папка со сборкой (по умолчанию эта)   QUICK=1 только главные экраны
// Итог: <папка>/leaks.json (что осталось по-русски и где), <папка>/overflow.json, снимки экранов. Код выхода 1, если русские буквы остались.
const { chromium } = require('playwright'); const fs = require('fs');
const D = process.env.DIR || __dirname; const OUT = process.argv[2] || '/tmp/season-encheck'; const VW = +process.env.VW || 390, VH = +process.env.VH || 844; const QUICK = process.env.QUICK === '1';
fs.mkdirSync(OUT, { recursive: true });
const leaks = {}, over = {}, errs = []; let shots = 0;
const CYR = /[А-Яа-яЁё]/;
const mk = (N, extra) => { const d = {}, st = {}, rs = {}, pre = {}; for (let i = 1; i <= N; i++) { d[i] = true; st[i] = 2; rs[i] = 1; pre[i] = 1; }
  return Object.assign({ lang: 'en', v20: 1, la: 1, sound: false, done: d, stars: st, res: rs, pre: pre, role: 'F', num: '9', values: ['Ответственность', 'Упорство', 'Радость игры'], core: true, taught: true, celeAsk: 1, trust: 2, room: 1, rep: 1, firstTop: true, scAll: 1, tips: { noise: 1, aim: 1, flow: 1, oneT: 1, mate: 1, mirror: 1, pxfame: 1 }, sc: {}, calmN: 3, life: {}, reset: { g: 'Стукнуть клюшкой по льду', w: 'Здесь' } },
    N >= 20 ? { path1: { o: 'ПУТЬ ПРОЙДЕН', sc: 40 }, p2: { g: 0, gift: 5, mir: [1, 1, 1], anya: 0, kep: null, king: 0, sht: 0 } } : {}, N >= 40 ? { path2: { cup: false, lit: 3 }, p3: { mal: 1, cap: 0 } } : {}, N >= 60 ? { path3: { cup: true, mal: 3 } } : {}, extra || {}); };
const SKIP1 = /wipe|tgl\|lang|offsave|^go\||^play\||fbsend|share/; const SKIP2 = /wipe|tgl\|lang|offsave|^go\||^play\||rules|share|fbsend|loadcode|getcode/;
const sel = h => { const [a, k, id, i, m] = h.split('|'); return '[data-act="' + a + '"]' + (k ? '[data-k="' + k + '"]' : '') + (id ? '[data-id="' + id + '"]' : '') + (i ? '[data-i="' + i + '"]' : '') + (m ? '[data-m="' + m + '"]' : ''); };
(async () => {
  const b = await chromium.launch();
  const open = async (N, extra, where) => { const c = await b.newContext({ viewport: { width: VW, height: VH }, hasTouch: true, locale: 'en-US' });
    await c.addInitScript(([s]) => { window.__scenes = true; if (!localStorage.getItem('ce-season-mvp-3')) localStorage.setItem('ce-season-mvp-3', s); }, [JSON.stringify(mk(N, extra))]);
    const p = await c.newPage(); p.__where = where; p.on('pageerror', e => errs.push(where + ': ' + e.message));
    p.on('console', m => { let t; try { t = m.text(); } catch (e) { return; } if (t.indexOf('ENLEAK\t') !== 0) return; const q = t.split('\t'); (leaks[q[1]] = leaks[q[1]] || { r: q[2], w: [] }).w.push(p.__where); });
    await p.goto('file://' + D + '/test-next.html'); await p.waitForTimeout(700); return p; };
  const look = async (p, name) => {
    const r = await p.evaluate(() => { const bad = [], W = window.innerWidth; if (document.documentElement.scrollWidth > W + 1) bad.push('страница шире экрана: ' + document.documentElement.scrollWidth);
      document.querySelectorAll('button, .tag, .chip, .h1, .pill, .hs, .node b').forEach(e => { if (!e.offsetParent) return; const r = e.getBoundingClientRect(), cs = getComputedStyle(e); if (!r.width) return;
        if (e.scrollWidth > e.clientWidth + 2 && cs.overflowX !== 'visible' && cs.overflowX !== 'auto' && cs.overflowX !== 'scroll') bad.push('обрезано: ' + (e.textContent || '').trim().slice(0, 50));
        else if (e.scrollWidth > e.clientWidth + 2 && cs.whiteSpace === 'nowrap' && cs.overflowX === 'visible') bad.push('вылезает: ' + (e.textContent || '').trim().slice(0, 50));
        if ((r.right > W + 1 || r.left < -1) && (e.textContent || '').trim()) bad.push('за краем экрана: ' + (e.textContent || '').trim().slice(0, 50)); });
      const dom = []; const tw = document.createTreeWalker(document.body, 4, null); let n; while ((n = tw.nextNode())) { const v = n.nodeValue; if (v && /[А-Яа-яЁё]/.test(v.replace('РУССКИЙ', '')) && n.parentNode && n.parentNode.offsetParent && !/SCRIPT|STYLE/.test(n.parentNode.nodeName) && !(n.parentNode.closest && n.parentNode.closest('[data-noen]'))) dom.push(v.trim().slice(0, 120)); }
      return { bad, dom }; }).catch(() => ({ bad: [], dom: [] }));
    r.dom.forEach(t => { (leaks[t] = leaks[t] || { r: t, w: [] }).w.push(p.__where + ' (на экране)'); });
    if (r.bad.length) over[p.__where] = [...new Set(r.bad)];
    await p.screenshot({ path: OUT + '/' + name.replace(/[^\w-]+/g, '_').slice(0, 70) + '.png' }).catch(() => {}); shots++; };
  const acts = p => p.$$eval('button[data-act], [data-hub], button.opt, button.btn, button.hs', bs => bs.filter(x => x.offsetParent && x.getAttribute('data-act')).map(x => [x.getAttribute('data-act') || '', x.getAttribute('data-k') || '', x.getAttribute('data-id') || '', x.getAttribute('data-i') || '', x.getAttribute('data-m') || ''].join('|')));
  const tap = async (p, h, wait) => { const x = await p.$(sel(h)); if (!x) return false; await x.click({ timeout: 1200 }).catch(() => {}); await p.waitForTimeout(wait || 380); return true; };
  const home = async p => { await p.goto('file://' + D + '/test-next.html'); await p.waitForTimeout(420); };
  const walk = async (N, extra, tag) => {
    const p = await open(N, extra, tag + ' главный экран'); await look(p, tag + '-home');
    const first = [...new Set(await acts(p))]; const seen = new Set(first);
    for (const h of first) { if (SKIP1.test(h)) continue; p.__where = tag + ' ' + h; if (!(await tap(p, h))) continue; await look(p, tag + '-' + h);
      if (!QUICK) { const second = [...new Set(await acts(p))].filter(z => !seen.has(z)).slice(0, 16);
        for (const h2 of second) { seen.add(h2); if (SKIP2.test(h2)) continue; p.__where = tag + ' ' + h + ' > ' + h2; if (!(await tap(p, h2, 320))) continue; await look(p, tag + '-' + h + '-' + h2);
          // сцена или разговор: пролистать до конца
          for (let k = 0; k < 14 && await p.$('#scn'); k++) { await p.click('#scn', { timeout: 600 }).catch(() => {}); await p.waitForTimeout(260); }
          await home(p); await tap(p, h, 300); } }
      await home(p); }
    await p.context().close(); };
  // на льду: первые секунды матча, подсказки, пауза
  const ice = async (N, id, extra, tag) => { const p = await open(N, extra, tag + ' перед матчем ' + id);
    await p.evaluate(i => { const e = document.querySelector('.hdoor'); if (e) e.click(); else if (window.__scr && window.__scr.brief) window.__scr.brief(i); }, id); await p.waitForTimeout(400);
    for (let i = 0; i < 60; i++) { if (await p.evaluate(() => !!document.getElementById('rink') && !!window.__mvp.g())) break; await look(p, tag + '-pre' + id + '-' + i);
      const sc = await p.$('#scn'); let bs = await p.$$('button.opt:not([disabled])'); if (!bs.length) bs = await p.$$('.foot button.btn:not([disabled]), button.btn:not(.btn--ghost):not([disabled])');
      if (bs.length) await bs[0].click({ timeout: 800 }).catch(() => {}); else if (sc) await sc.click({ timeout: 800 }).catch(() => {}); else { const hd = await p.$('.hdoor'); if (hd) await hd.click({ timeout: 800 }).catch(() => {}); } await p.waitForTimeout(300); }
    p.__where = tag + ' на льду, матч ' + id; const box = await p.evaluate(() => { const r = document.getElementById('rink'); if (!r) return null; const q = r.getBoundingClientRect(); return [q.x, q.y, q.width, q.height]; });
    for (let k = 0; k < 16 && box; k++) { await p.touchscreen.tap(box[0] + box[2] * (k % 2 ? 0.8 : 0.25), box[1] + box[3] * 0.8).catch(() => {}); await p.waitForTimeout(450); if (k % 4 === 0) await look(p, tag + '-ice' + id + '-' + k); }
    if (await p.$('#pausebtn')) { await p.click('#pausebtn', { timeout: 800 }).catch(() => {}); await p.waitForTimeout(400); p.__where = tag + ' пауза, матч ' + id; await look(p, tag + '-pause' + id); }
    await p.context().close(); };
  const jobs = [];
  for (const N of (QUICK ? [0, 8, 30, 60] : [0, 3, 8, 20, 30, 43, 60])) jobs.push(() => walk(N, null, 'N' + N));
  for (const [N, id] of (QUICK ? [[2, 3], [21, 22]] : [[0, 1], [2, 3], [6, 7], [21, 22], [44, 45]])) jobs.push(() => ice(N, id, null, 'L' + N));
  // по четыре вкладки сразу
  let at = 0; await Promise.all([0, 1, 2, 3].map(async () => { while (at < jobs.length) { const j = jobs[at++]; try { await j(); } catch (e) { errs.push('обход: ' + e.message.slice(0, 160)); } } }));
  await b.close();
  // куски переносов строк (начало более длинной находки) убираем
  const keys = Object.keys(leaks).map(k => k.trim()); const out = [];
  for (const k of Object.keys(leaks)) { const t = k.trim(); if (!CYR.test(leaks[k].r) && !CYR.test(t)) continue; if (keys.some(o => o !== t && o.indexOf(t) === 0)) continue; out.push({ ru: k, got: leaks[k].r, where: [...new Set(leaks[k].w)].slice(0, 3) }); }
  fs.writeFileSync(OUT + '/leaks.json', JSON.stringify(out, null, 1)); fs.writeFileSync(OUT + '/overflow.json', JSON.stringify(over, null, 1));
  const nOver = Object.keys(over).length;
  console.log('экран ' + VW + 'x' + VH + ': снимков ' + shots + ', осталось по-русски: ' + out.length + ', экранов с невлезшими надписями: ' + nOver + ', ошибок страницы: ' + errs.length + (errs.length ? ' ' + errs.slice(0, 3).join(' | ') : ''));
  console.log(out.length || errs.length ? 'FAIL: английская версия не чистая (см. ' + OUT + '/leaks.json)' : 'PASS: английская версия, русских букв нет');
  process.exit(out.length || errs.length ? 1 : 0);
})();
