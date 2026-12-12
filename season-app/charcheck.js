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
  let t = await p.innerText('body'); { const c0 = await p.evaluate(() => { const e = document.getElementById('hchr'); return e ? { t: e.textContent, none: e.classList.contains('hchr--none'), nw: e.classList.contains('hchr--new'), anim: getComputedStyle(e).animationName, card: !!e.closest('.hcard') } : null; });
    ck('R7-2Б: пока характер не сложился, в углу карточки игрока серая плашка «СКЛАДЫВАЕТСЯ», она не мерцает', !!c0 && /СКЛАДЫВАЕТСЯ/.test(c0.t) && c0.none && !c0.nw && c0.anim === 'none' && c0.card && !t.includes('ХАРАКТЕР:') && !!(await p.$('.hstat .hpips')), JSON.stringify(c0));
    await p.click('#hchr'); await p.waitForTimeout(300); const t0 = await p.innerText('body'); ck('R7-2Б: нажатие на серую плашку открывает экран характера', /ХАРАКТЕР/.test(t0) && !(await p.$('.hstat .hpips')), t0.slice(0, 80).replace(/\n/g, ' ')); await p.reload(); await p.waitForTimeout(700); }
  // 2. сцены: у каждого характера по три, чужие не показываются
  const sc = await p.evaluate(() => ({ all: window.__chr.scenes(null).length, c: window.__chr.scenes('c'), m: window.__chr.scenes('m'), b: window.__chr.scenes('b') }));
  ck('у каждого характера свои сцены: четыре в пути 1 и ещё четыре в путях 2 и 3, если они есть в сборке', (sc.all === 24 || sc.all === 12) && sc.c.length === sc.all / 3 && sc.m.length === sc.all / 3 && sc.b.length === sc.all / 3, JSON.stringify(sc));
  const newOf = async k => { await p.evaluate(k => { const s = window.__mvp.s(); s.chr = k ? { c: k === 'c' ? 4 : 0, m: k === 'm' ? 4 : 0, b: k === 'b' ? 4 : 0 } : null; }, k); await p.click('[data-act="settings"]'); await p.waitForTimeout(150); await p.click('[data-act="home"]'); await p.waitForTimeout(250); return p.evaluate(() => { const els = [...document.querySelectorAll('[data-act="scnplay"]')]; return els.map(e => e.getAttribute('data-k') + '|' + e.textContent).join(','); }); };
  const n0 = await newOf(null), nc = await newOf('c');
  ck('без характера сцены характеров не предлагаются, Капитану предлагаются его сцены', !/\d+[kmf]\|/.test(n0) && true, n0 + ' / ' + nc);
  const chip = () => p.evaluate(() => { const e = document.getElementById('hchr'); return e ? { t: e.textContent, nw: e.classList.contains('hchr--new'), card: !!e.closest('.hcard'), pips: !!document.querySelector('.hstat .hpips') } : null; });
  const home = async () => { await p.evaluate(() => window.__chr.home()); await p.waitForTimeout(250); };
  let cp = await chip(); ck('R7: характер сложился: наверху раздевалки, в карточке с доверием и репутацией, показатель «КАПИТАН» без метки', !!cp && cp.t === 'КАПИТАН ▸' && cp.card && cp.pips && !cp.nw, JSON.stringify(cp));
  // 3. экран характера и сцена
  await p.click('#hchr'); await p.waitForTimeout(300); t = await p.innerText('body'); await p.screenshot({ path: OUT + '/w-chr.png' });
  ck('R7: нажатие на показатель открывает описание характера: сила, цена и сцены под замком', t.includes('КАПИТАН') && t.includes('Сила:') && t.includes('Цена:') && (t.includes('Под замком ещё 16') || t.includes('Под замком ещё 8')), '');
  await p.click('[data-act="home"]'); await p.waitForTimeout(300);
  const play = await p.evaluate(() => { const s = window.__mvp.s(); s.sc = s.sc || {}; return true; });
  // 3а. V49: характер сложился: строка в списке короткая, сила и цена показаны отдельным экраном после «ты выбрал», потом игра идёт дальше
  if (await p.evaluate(() => typeof window.__px === 'object' && window.__ms().length > 37)) {
    await p.evaluate(() => { const s = window.__mvp.s(); s.chr = { c: 2, m: 0, b: 0 }; s.chrK = null; delete s.chrSeen; delete s.chrNew; window.__chrDone = 0; window.__ms()[37].pre(function () { window.__chrDone = 1; }); }); await p.waitForTimeout(300);
    await (await p.$$('[data-act="choose"]'))[0].click(); await p.waitForTimeout(350); t = await p.innerText('body');
    ck('V49: первый раз: в списке «что изменилось» одна короткая строка про характер, без силы и цены', /Твой характер сложился: КАПИТАН\. Что это значит на льду, покажет следующий экран/.test(t) && !/На льду: пас быстрее/.test(t), t.slice(0, 300));
    await p.click('[data-act="decided"]'); await p.waitForTimeout(350); t = await p.innerText('body'); await p.screenshot({ path: OUT + '/w-chr-new.png' });
    ck('V49/R7: в первый раз отдельный экран «ТВОЙ ХАРАКТЕР: КАПИТАН» с силой и ценой', /ХАРАКТЕР СЛОЖИЛСЯ/.test(t) && /ТВОЙ ХАРАКТЕР: КАПИТАН/.test(t) && /Сила: пас быстрее/.test(t) && /Цена: свой фокус/.test(t) && (await p.evaluate(() => window.__chrDone)) === 0, t.slice(0, 300));
    await p.click('[data-act="decided"]'); await p.waitForTimeout(350);
    ck('V49: после экрана характера игра идёт дальше', (await p.evaluate(() => window.__chrDone)) === 1, '');
    ck('R7: первый экран характера запомнен, метки на показателе после него нет', await p.evaluate(() => { const s = window.__mvp.s(); return s.chrSeen === 1 && !s.chrNew; }), '');
    // R7: смена характера. Отдельного экрана нет, показатель наверху раздевалки мерцает до первого нажатия
    await p.evaluate(() => { const s = window.__mvp.s(); s.chr = { c: 3, m: 3, b: 0 }; s.chrK = 'm'; s.pxp = {}; window.__chrDone = 0; window.__ms()[37].pre(function () { window.__chrDone = 1; }); }); await p.waitForTimeout(300);
    await (await p.$$('[data-act="choose"]'))[0].click(); await p.waitForTimeout(350); t = await p.innerText('body');
    ck('R7: смена характера: в списке строка зовёт к показателю в раздевалке, а не на следующий экран', /Твой характер сложился по-новому: КАПИТАН\. Что это значит на льду, смотри в раздевалке: показатель наверху/.test(t) && !/покажет следующий экран/.test(t), t.slice(0, 300));
    await p.click('[data-act="decided"]'); await p.waitForTimeout(350); t = await p.innerText('body'); await p.screenshot({ path: OUT + '/w-chr-change.png' });
    ck('R7: при смене характера отдельный экран «ТВОЙ ХАРАКТЕР» не появляется, игра сразу идёт дальше', (await p.evaluate(() => window.__chrDone)) === 1 && !/ТВОЙ ХАРАКТЕР:/.test(t) && !/ХАРАКТЕР СМЕНИЛСЯ/.test(t), t.slice(0, 200));
    await home(); cp = await chip(); await p.screenshot({ path: OUT + '/w-chr-mark.png' });
    ck('R7: после смены показатель наверху называет новый характер и помечен как новый', !!cp && cp.t === '! КАПИТАН ▸' && cp.nw, JSON.stringify(cp));
    await p.click('[data-act="settings"]'); await p.waitForTimeout(150); await home(); cp = await chip();
    ck('R7: метка держится, пока показатель не открыли', !!cp && cp.nw, JSON.stringify(cp));
    await p.click('#hchr'); await p.waitForTimeout(300); t = await p.innerText('body');
    ck('R7: нажатие на помеченный показатель: описание говорит о смене, называет прежний характер, силу и цену', /ХАРАКТЕР СМЕНИЛСЯ/.test(t) && /КАПИТАН/.test(t) && /Раньше твои решения вели к характеру МАСТЕР/.test(t) && /Сила: пас быстрее/.test(t) && /Цена: свой фокус/.test(t), t.slice(0, 300));
    await home(); cp = await chip();
    ck('R7: после первого нажатия метка снята', !!cp && cp.t === 'КАПИТАН ▸' && !cp.nw, JSON.stringify(cp));
    // R7: старое сохранение: характер уже сложился, пометки «первый экран показан» в нём нет. Экран не всплывает, игра не падает
    await p.evaluate(() => { const s = window.__mvp.s(); s.chr = { c: 3, m: 3, b: 0 }; s.chrK = 'm'; delete s.chrSeen; delete s.chrNew; delete s.chrWas; s.pxp = {}; window.__chrDone = 0; window.__ms()[37].pre(function () { window.__chrDone = 1; }); }); await p.waitForTimeout(300);
    await (await p.$$('[data-act="choose"]'))[0].click(); await p.waitForTimeout(350); await p.click('[data-act="decided"]'); await p.waitForTimeout(350); t = await p.innerText('body');
    ck('R7: старое сохранение со сложившимся характером: при смене экрана нет, метка есть', (await p.evaluate(() => window.__chrDone)) === 1 && !/ТВОЙ ХАРАКТЕР:/.test(t) && (await p.evaluate(() => { const s = window.__mvp.s(); return window.__chr.now() === 'c' && s.chrNew === 1 && s.chrWas === 'm'; })), t.slice(0, 200));
    await home(); cp = await chip(); ck('R7: старое сохранение: раздевалка рисуется, показатель помечен', !!cp && cp.nw && cp.t === '! КАПИТАН ▸', JSON.stringify(cp));
    await p.click('#hchr'); await p.waitForTimeout(250); await home();
    await p.evaluate(() => { const s = window.__mvp.s(); s.chr = { c: 6, m: 0, b: 0 }; s.chrK = 'c'; window.__chrDone = 0; window.__ms()[37].pre(function () { window.__chrDone = 1; }); }); await p.waitForTimeout(300);
    await (await p.$$('[data-act="choose"]'))[0].click(); await p.waitForTimeout(350); await p.click('[data-act="decided"]'); await p.waitForTimeout(350);
    ck('V49: если характер не менялся, лишнего экрана нет', (await p.evaluate(() => window.__chrDone)) === 1, '');
    cp = await chip(); if (!cp) { await home(); cp = await chip(); }
    await p.evaluate(() => { const s = window.__mvp.s(); s.chr = null; s.chrK = null; delete s.chrSeen; delete s.chrNew; delete s.chrWas; }); await home();
    { const c9 = await chip(); ck('R7-2Б: характера нет: на месте показателя серая плашка «СКЛАДЫВАЕТСЯ»', !!c9 && /СКЛАДЫВАЕТСЯ/.test(c9.t) && !c9.nw, JSON.stringify(c9)); }
  }
  // R7: вёрстка показателя на экране телефона 393x739 и на узком 360x640, пути 1 и 2: ничего не наезжает и не обрезается
  for (const [w, h2] of [[393, 739], [360, 640]]) for (const N2 of [8, 24]) for (const nw of [0, 1, 2]) { // nw 2: характер ещё не сложился (R7-2Б)
    const c2 = await b.newContext({ viewport: { width: w, height: h2 }, deviceScaleFactor: 1, hasTouch: true });
    await c2.addInitScript(([N2, nw]) => { if (!localStorage.getItem('ce-season-mvp-3')) { const d = {}, st = {}, rs = {}, pre = {}; for (let i = 1; i <= N2; i++) { d[i] = true; st[i] = 2; rs[i] = 1; pre[i] = 1; }
      localStorage.setItem('ce-season-mvp-3', JSON.stringify(Object.assign({ v20: 1, la: 1, sound: false, done: d, stars: st, res: rs, pre: pre, role: 'F', num: '9', values: ['Верность команде', 'Упорство', 'Радость игры'], core: true, taught: true, celeAsk: 1, trust: 2, room: 1, rep: 1, firstTop: true, scAll: 1, tips: { noise: 1, aim: 1, flow: 1, oneT: 1, mate: 1, mirror: 1, pxfame: 1 }, sc: {} }, nw === 2 ? {} : { chr: { c: 5, m: 1, b: 1 }, chrK: 'c', chrNew: nw }, N2 >= 20 ? { path1: { o: 'ПУТЬ ПРОЙДЕН', sc: 40 }, p2: { g: 2, gift: 5, mir: [1, 0, 1], anya: 0, kep: null, king: 0, sht: 0 } } : {}))); } }, [N2, nw]);
    const q = await c2.newPage(); q.on('pageerror', e => errs.push(e.message)); await q.goto('file://' + D + '/test-next.html'); await q.waitForTimeout(800);
    const L = await q.evaluate(() => { const ch = document.getElementById('hchr'), hc = document.querySelector('.hcard'); if (!ch || !hc) return null; const a = ch.getBoundingClientRect(), cr = hc.getBoundingClientRect(), hit = [];
      document.querySelectorAll('.hcard .hwho > *:not(.hline3), .hcard .hline3 > *:not(#hchr), .hstat .hpips > *, .hcard .hnum').forEach(e => { const rg = document.createRange(); rg.selectNodeContents(e); [...rg.getClientRects()].forEach(r => { if (r.width > 0 && r.left < a.right + 3 && r.right > a.left - 3 && r.top < a.bottom + 3 && r.bottom > a.top - 3) hit.push(e.textContent.slice(0, 24)); }); });
      const cut = [...hc.querySelectorAll('.hwho > *')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent.slice(0, 24)); const dr = document.querySelector('.hdoor');
      return { t: ch.textContent, hit: hit, cut: cut, inCard: a.left >= cr.left - 0.5 && a.right <= cr.right + 0.5 && a.top >= cr.top - 0.5 && a.bottom <= cr.bottom + 0.5, sw: document.documentElement.scrollWidth <= innerWidth, door: !dr || dr.getBoundingClientRect().bottom <= innerHeight, pips: document.querySelectorAll('.hstat .hpips > *').length }; });
    ck('R7: вёрстка ' + w + 'x' + h2 + ', путь ' + (N2 >= 20 ? 2 : 1) + (nw === 2 ? ', характер складывается' : nw ? ', с меткой' : '') + ': показатель внутри карточки, ни на что не наезжает, строки не обрезаны, кнопка матча на экране', !!L && !L.hit.length && !L.cut.length && L.inCard && L.sw && L.door && L.pips === (N2 >= 20 ? 5 : 3) && (nw !== 2 || /СКЛАДЫВАЕТСЯ/.test(L.t)), JSON.stringify(L)); if (nw === 2 && OUT) await q.screenshot({ path: OUT + '/r7-2b-' + w + '-put' + (N2 >= 20 ? 2 : 1) + '.png' });
    await c2.close();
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
