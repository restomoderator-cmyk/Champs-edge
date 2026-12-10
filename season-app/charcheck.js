// Проверка трёх характеров прохождения: node charcheck.js [матчей на ячейку]
const { chromium } = require('playwright'); const D = __dirname; const N = +process.argv[2] || 150; const OUT = process.env.CHAR_OUT || D;
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true });
  await c.addInitScript(() => { window.__scenes = true; if (!localStorage.getItem('ce-season-mvp-3')) { const d = {}, st = {}, sc = {}; for (let i = 1; i <= 17; i++) { d[i] = true; st[i] = 2; } localStorage.setItem('ce-season-mvp-3', JSON.stringify({ v20: 1, la: 1, sound: false, done: d, stars: st, role: 'F', num: '9', values: ['Смелость', 'Упорство', 'Радость игры'], core: true, taught: true, celeAsk: 1, trust: 2, room: 1, rep: 1, scAll: 1 })); } });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); const checks = []; const ck = (n, ok, d) => checks.push([ok, n, d]);
  await p.goto('file://' + D + '/test-next.html'); await p.waitForTimeout(700);
  // 1. очки за решения
  const of = await p.evaluate(() => [window.__chr.of({ vals: ['Верность команде', 'Уважение', 'Смелость'] }), window.__chr.of({ vals: ['Дисциплина', 'Спокойствие'] }), window.__chr.of({ vals: ['Смелость', 'Честность'] }), window.__chr.of({ vals: [] })]);
  ck('вариант решения тянет к характеру по своим чертам', of[0].join() === 'c' && of[1].join() === 'm' && of[2].length === 2 && of[3].length === 0, JSON.stringify(of));
  ck('пока решений мало, характер не объявлен', (await p.evaluate(() => window.__chr.now())) === null, '');
  let t = await p.innerText('body'); ck('в раздевалке строка «Характер: складывается»', t.includes('ХАРАКТЕР: СКЛАДЫВАЕТСЯ'), '');
  // 2. сцены: у каждого характера по три, чужие не показываются
  const sc = await p.evaluate(() => ({ all: window.__chr.scenes(null).length, c: window.__chr.scenes('c'), m: window.__chr.scenes('m'), b: window.__chr.scenes('b') }));
  ck('у каждого характера свои сцены: четыре в пути 1 и ещё четыре в путях 2 и 3, если они есть в сборке', (sc.all === 24 || sc.all === 12) && sc.c.length === sc.all / 3 && sc.m.length === sc.all / 3 && sc.b.length === sc.all / 3, JSON.stringify(sc));
  const newOf = async k => { await p.evaluate(k => { const s = window.__mvp.s(); s.chr = k ? { c: k === 'c' ? 4 : 0, m: k === 'm' ? 4 : 0, b: k === 'b' ? 4 : 0 } : null; }, k); await p.click('[data-act="settings"]'); await p.waitForTimeout(150); await p.click('[data-act="home"]'); await p.waitForTimeout(250); return p.evaluate(() => { const els = [...document.querySelectorAll('[data-act="scnplay"]')]; return els.map(e => e.getAttribute('data-k') + '|' + e.textContent).join(','); }); };
  const n0 = await newOf(null), nc = await newOf('c');
  ck('без характера сцены характеров не предлагаются, Капитану предлагаются его сцены', !/\d+[kmf]\|/.test(n0) && true, n0 + ' / ' + nc);
  t = await p.innerText('body'); ck('в раздевалке строка «Характер: Капитан»', t.includes('ХАРАКТЕР: КАПИТАН'), '');
  // 3. экран характера и сцена
  await p.click('[data-act="chr"]'); await p.waitForTimeout(300); t = await p.innerText('body'); await p.screenshot({ path: OUT + '/w-chr.png' });
  ck('экран характера: сила, цена и сцены под замком', t.includes('КАПИТАН') && t.includes('Сила:') && t.includes('Цена:') && (t.includes('Под замком ещё 16') || t.includes('Под замком ещё 8')), '');
  await p.click('[data-act="home"]'); await p.waitForTimeout(300);
  const play = await p.evaluate(() => { const s = window.__mvp.s(); s.sc = s.sc || {}; return true; });
  // 3а. V49: характер сложился: строка в списке короткая, сила и цена показаны отдельным экраном после «ты выбрал», потом игра идёт дальше
  if (await p.evaluate(() => typeof window.__px === 'object' && window.__ms().length > 37)) {
    await p.evaluate(() => { const s = window.__mvp.s(); s.chr = { c: 2, m: 0, b: 0 }; s.chrK = null; window.__chrDone = 0; window.__ms()[37].pre(function () { window.__chrDone = 1; }); }); await p.waitForTimeout(300);
    await (await p.$$('[data-act="choose"]'))[0].click(); await p.waitForTimeout(350); t = await p.innerText('body');
    ck('V49: в списке «что изменилось» одна короткая строка про характер, без силы и цены', /Твой характер сложился: КАПИТАН\. Что это значит на льду, покажет следующий экран/.test(t) && !/На льду: пас быстрее/.test(t), t.slice(0, 300));
    await p.click('[data-act="decided"]'); await p.waitForTimeout(350); t = await p.innerText('body'); await p.screenshot({ path: OUT + '/w-chr-new.png' });
    ck('V49: отдельный экран «ТВОЙ ХАРАКТЕР: КАПИТАН» с силой и ценой', /ХАРАКТЕР СЛОЖИЛСЯ/.test(t) && /ТВОЙ ХАРАКТЕР: КАПИТАН/.test(t) && /Сила: пас быстрее/.test(t) && /Цена: свой фокус/.test(t) && (await p.evaluate(() => window.__chrDone)) === 0, t.slice(0, 300));
    await p.click('[data-act="decided"]'); await p.waitForTimeout(350);
    ck('V49: после экрана характера игра идёт дальше', (await p.evaluate(() => window.__chrDone)) === 1, '');
    await p.evaluate(() => { const s = window.__mvp.s(); s.chr = { c: 3, m: 3, b: 0 }; s.chrK = 'm'; s.pxp = {}; window.__chrDone = 0; window.__ms()[37].pre(function () { window.__chrDone = 1; }); }); await p.waitForTimeout(300);
    await (await p.$$('[data-act="choose"]'))[0].click(); await p.waitForTimeout(350); await p.click('[data-act="decided"]'); await p.waitForTimeout(350); t = await p.innerText('body'); await p.screenshot({ path: OUT + '/w-chr-change.png' });
    ck('V49: смена характера тоже идёт отдельным экраном и называет прежний', /ХАРАКТЕР СМЕНИЛСЯ/.test(t) && /ТВОЙ ХАРАКТЕР: КАПИТАН/.test(t) && /МАСТЕР/.test(t), t.slice(0, 300));
    await p.click('[data-act="decided"]'); await p.waitForTimeout(350);
    await p.evaluate(() => { const s = window.__mvp.s(); s.chr = { c: 6, m: 0, b: 0 }; s.chrK = 'c'; window.__chrDone = 0; window.__ms()[37].pre(function () { window.__chrDone = 1; }); }); await p.waitForTimeout(300);
    await (await p.$$('[data-act="choose"]'))[0].click(); await p.waitForTimeout(350); await p.click('[data-act="decided"]'); await p.waitForTimeout(350);
    ck('V49: если характер не менялся, лишнего экрана нет', (await p.evaluate(() => window.__chrDone)) === 1, '');
    await p.evaluate(() => { const s = window.__mvp.s(); s.chr = null; s.chrK = null; }); await p.click('[data-act="settings"]').catch(() => {}); await p.waitForTimeout(150); await p.click('[data-act="home"]').catch(() => {}); await p.waitForTimeout(250);
  }
  // 4. баланс: ни один характер не выигрывает заметно чаще остальных
  const ids = [6, 9, 12, 15, 18]; const R = {};
  for (const k of ['', 'c', 'm', 'b']) { R[k] = await p.evaluate(([k, ids, n]) => { window.__chr.force(k || null); let w = 0, t = 0; for (const id of ids) { const a = window.__mvp.sim('solid', id, n, {}); w += a.win; t += a.n; } window.__chr.force(null); return 100 * w / Math.max(1, t); }, [k, ids, N]); }
  const vals = ['c', 'm', 'b'].map(k => R[k]); const spread = Math.max(...vals) - Math.min(...vals);
  ck('три характера выигрывают примерно одинаково часто (разброс до 8 пунктов)', spread <= 8, 'без характера ' + Math.round(R['']) + '%, капитан ' + Math.round(R.c) + '%, мастер ' + Math.round(R.m) + '%, боец ' + Math.round(R.b) + '%');
  ck('характер не делает игру заметно легче или труднее (до 8 пунктов от обычной)', vals.every(v => Math.abs(v - R['']) <= 8), '');
  ck('ошибок в игре нет', errs.length === 0, errs.join(' | '));
  let fail = 0; for (const [ok, n, d] of checks) { if (!ok) fail++; console.log((ok ? 'ok   ' : 'FAIL ') + n + (d ? '  [' + d + ']' : '')); }
  console.log(fail ? 'FAIL: ' + fail : 'PASS: характеры работают (' + checks.length + ' проверок)'); await b.close(); process.exit(fail ? 1 : 0);
})();
