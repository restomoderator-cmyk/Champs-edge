// Проверка «Моей недели» и двора на рекорд: node weekcheck.js
const { chromium } = require('playwright'); const D = __dirname; const OUT = process.env.WEEK_OUT || D;
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true });
  await c.addInitScript(() => { if (!localStorage.getItem('ce-season-mvp-3')) { const d = {}, st = {}; for (let i = 1; i <= 6; i++) { d[i] = true; st[i] = 2; } localStorage.setItem('ce-season-mvp-3', JSON.stringify({ v20: 1, la: 1, sound: false, done: d, stars: st, role: 'F', num: '9', values: ['Смелость', 'Упорство', 'Радость игры'], core: true, taught: true, celeAsk: 1, night: 1, note: [{ id: 2, h: 'ОДНА СМЕНА', t: 'На тренировке думай только про текущее упражнение.' }] })); } });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); const checks = []; const ck = (n, ok, d) => checks.push([ok, n, d]);
  await p.goto('file://' + D + '/test-next.html'); await p.waitForTimeout(700);
  ck('в раздевалке есть кнопка «Неделя»', !!(await p.$('[data-act="week"]')), '');
  await p.evaluate(() => document.querySelector('[data-act="week"]').click()); await p.waitForTimeout(300); let t = await p.innerText('#stage');
  ck('экран недели: счёт матчей и дело из блокнота', t.includes('0 из 3') && t.includes('ОДНА СМЕНА'), '');
  await p.click('[data-act="weekdone"]'); await p.waitForTimeout(200); t = await p.innerText('#stage'); ck('дело отмечается кнопкой «Сделал»', t.includes('Сделано'), '');
  // прошла неделя: три матча, голова горела меньше
  const key = await p.evaluate(() => { const s = window.__mvp.s(); const d = new Date(Date.now() - 7 * 864e5); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); const k = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); s.wk = { k: k, m: 3, hot: 6, life: { h: 'x', t: 'y', done: 1 } }; s.wkPrev = { k: 1, m: 2, hot: 30, near: 1 }; return k; });
  await p.click('[data-act="home"]'); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('[data-act="week"]').click()); await p.waitForTimeout(300); t = await p.innerText('#stage');
  ck('новая неделя: счёт с нуля, строка о прошлой неделе', t.includes('0 из 3') && t.includes('3 матча за неделю') && t.includes('меньше'), t.replace(/\n+/g, ' | ').slice(0, 260));
  ck('в тексте нет давления «не потеряй серию»', !/не потеряй|потеряешь|успей/i.test(t), '');
  await p.screenshot({ path: OUT + '/w-week.png' });
  const log = await p.evaluate(() => JSON.stringify(window.__mvp.log())); ck('отметка о деле не уходит в журнал', !/weekdone|ОДНА СМЕНА/.test(log), '');
  // двор на рекорд: кнопки в выдвижной панели «ДВОР» больше нет (решение владельца 16 декабря: всё через двор). Старый режим в коде остался, его проверяем прямым вызовом
  await p.click('[data-act="home"]'); await p.waitForTimeout(300); await p.click('[data-act="hubsheet"][data-k="yard"]'); await p.waitForTimeout(300);
  ck('в панели «ДВОР» нет старых кнопок «ДВОР НА РЕКОРД» и «АЭРОХОККЕЙ», вход во двор есть', await p.evaluate(() => { const e = document.getElementById('hsheet-yard'); return !!e && !e.querySelector('[data-act="night3"]') && !e.querySelector('[data-act="air"]') && !!e.querySelector('[data-act="yardgo"]'); }), '');
  await p.evaluate(() => { const b = document.createElement('button'); b.setAttribute('data-act', 'night3'); b.style.cssText = 'position:fixed;left:0;top:0;opacity:0'; document.getElementById('stage').appendChild(b); b.click(); }); await p.waitForTimeout(800);
  const r = await p.evaluate(() => { const g = window.__mvp.g(); if (!g || !g.night || !g.night.rec) return null; const q = g.night.rec; g.heat = 0; yard(true); yard(true); yard(true); const a = q.n; g.heat = 0.9; yard(true); const bb = q.n; g.heat = 0; yard(false); return [a, bb, q.best, q.why]; function yard(i) { window.__week.shot(g, i); } });
  ck('серия растёт от идеальных бросков и рвётся от горячей головы', r && r[0] === 3 && r[1] === 0 && r[2] === 3, JSON.stringify(r));
  await p.waitForTimeout(3200); await p.screenshot({ path: OUT + '/w-yardrec.png' });
  ck('ошибок в игре нет', errs.length === 0, errs.join(' | '));
  let fail = 0; for (const [ok, n, d] of checks) { if (!ok) fail++; console.log((ok ? 'ok   ' : 'FAIL ') + n + (d ? '  [' + d + ']' : '')); }
  console.log(fail ? 'FAIL: ' + fail : 'PASS: неделя и двор на рекорд работают (' + checks.length + ' проверок)'); await b.close(); process.exit(fail ? 1 : 0);
})();
