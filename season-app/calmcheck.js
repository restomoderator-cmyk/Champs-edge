// Проверка правок 7 декабря по двум тестерам: node calmcheck.js [папка для снимков]
// «Стоп, дышим» с Дедом, пауза при уходе с экрана, пустые ворота, финт, голова соперника, партнёр в 2 в 1, настройки, вход в середину.
const { chromium } = require('playwright'); const D = __dirname; const SH = process.argv[2] || '';
(async () => {
  const b = await chromium.launch(); const errs = []; const checks = []; const ck = (n, ok, d) => checks.push([ok, n, d]);
  const open = async (n, extra) => {
    const c = await b.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true });
    await c.addInitScript(([n, extra]) => { if (!localStorage.getItem('ce-season-mvp-3')) { const d = {}, st = {}; for (let i = 1; i <= n; i++) { d[i] = true; st[i] = 2; } localStorage.setItem('ce-season-mvp-3', JSON.stringify(Object.assign({ v20: 1, la: 1, sound: false, done: d, stars: st, role: 'F', num: '9', values: ['Смелость', 'Упорство', 'Радость игры'], core: true, taught: true, celeAsk: 1 }, extra || {}))); } }, [n, extra]);
    const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + D + '/test-next.html'); await p.waitForTimeout(700);
    return p;
  };
  const toIce = async (p) => {
    for (let i = 0; i < 160; i++) {
      const g = await p.evaluate(() => { const g = window.__mvp.g(); if (g) { if (g.pause > 0) { g.pauseHold = false; g.pause = Math.min(g.pause, 0.2); } if (g.lesson < 9) g.lesson = 9; } return !!g; });
      if (g && (await p.$('#rink'))) break;
      const hd = await p.$('.hdoor'), sk = await p.$('button[data-skip5]'); if (sk) await sk.click().catch(() => {}); else if (hd) await hd.click().catch(() => {}); else { let bs = await p.$$('button.btn'); if (!bs.length) bs = await p.$$('button.opt'); if (bs.length) await bs[0].click().catch(() => {}); }
      await p.waitForTimeout(150);
    }
  };
  const ready = async (p) => { for (let i = 0; i < 120; i++) { const ok = await p.evaluate(() => { const g = window.__mvp.g(); if (!g) return false; if (g.pause > 0) { g.pauseHold = false; g.pause = Math.min(g.pause, 0.1); } /* карточки, которые ждут нажатия, проверка закрывает сама */ g.tip = null; g.playNext = null; return g.puck.s === 'ready' && g.pause <= 0 && !g.play && !g.reb && !g.calm && !g.inner; }); if (ok) return true; await p.waitForTimeout(150); } return false; };
  const shot = async (p, name) => { if (SH) await p.screenshot({ path: SH + '/' + name + '.png' }); };
  const hold = async (p, ms) => { const bx = await (await p.$('#rink')).boundingBox(); await p.mouse.move(bx.x + bx.width * 0.7, bx.y + bx.height * 0.7); await p.mouse.down(); await p.waitForTimeout(ms); await p.mouse.up(); };

  // 1. красная голова: Дед останавливает, один выдох, голова остывает; после трёх раз больше не останавливает
  let p = await open(4); await toIce(p); await ready(p);
  await p.evaluate(() => { window.__mvp.g().heat = 0.8; }); await p.waitForTimeout(500);
  let r = await p.evaluate(() => { const g = window.__mvp.g(); return { calm: g.calm && g.calm.mode, t: g.t }; });
  ck('голова стала красной: Дед остановил матч', r.calm === 'red', JSON.stringify(r));
  await p.waitForTimeout(1300); await shot(p, 'calm-red');
  const t0 = r.t; await hold(p, 3500); await p.waitForTimeout(400); await shot(p, 'calm-red-done');
  r = await p.evaluate(() => { const g = window.__mvp.g(); return { out: g.calm && g.calm.out > 0, n: g.calm && g.calm.n, t: g.t }; });
  ck('один длинный выдох с пальцем на экране засчитан, время матча стояло', r.out && r.n === 1 && Math.abs(r.t - t0) < 0.05, JSON.stringify(r));
  await p.waitForTimeout(2800);
  r = await p.evaluate(() => { const g = window.__mvp.g(), S = window.__mvp.s(); return { calm: !!g.calm, heat: g.heat, n: S.calmN }; });
  ck('после выдоха матч продолжается, голова вышла из красной зоны, раз засчитан', !r.calm && r.heat <= 0.4 && r.n === 1, JSON.stringify(r));
  await p.evaluate(() => { const g = window.__mvp.g(), S = window.__mvp.s(); S.calmN = 3; g.heat = 0.2; }); await p.waitForTimeout(300); await ready(p);
  await p.evaluate(() => { window.__mvp.g().heat = 0.8; }); await p.waitForTimeout(500);
  r = await p.evaluate(() => { const g = window.__mvp.g(); return { calm: !!g.calm }; });
  ck('после трёх остановок Дед больше не вмешивается: дальше сам', !r.calm, '');

  // 2. уход с экрана: матч стоит, по возвращении отсчёт 3, 2, 1
  await p.evaluate(() => { const g = window.__mvp.g(); g.heat = 0; }); await ready(p);
  const t1 = await p.evaluate(() => window.__mvp.g().t);
  await p.evaluate(() => window.__away(true)); await p.waitForTimeout(1200); await shot(p, 'away');
  r = await p.evaluate(() => { const g = window.__mvp.g(); return { m: g.calm && g.calm.mode, t: g.t }; });
  ck('игра ушла с экрана: матч на паузе, время стоит', r.m === 'back' && Math.abs(r.t - t1) < 0.1, JSON.stringify(r));
  await p.evaluate(() => window.__away(false)); await p.waitForTimeout(1200); await shot(p, 'away-321');
  r = await p.evaluate(() => { const g = window.__mvp.g(); return { m: g.calm && g.calm.mode, cd: g.calm && g.calm.cd, t: g.t }; });
  ck('вернулся: идёт отсчёт, матч ещё стоит', r.m === 'back' && r.cd > 0.5 && r.cd < 2.5 && Math.abs(r.t - t1) < 0.1, JSON.stringify(r));
  await p.waitForTimeout(2600);
  r = await p.evaluate(() => { const g = window.__mvp.g(); return { calm: !!g.calm }; });
  ck('после отсчёта матч пошёл дальше', !r.calm, '');

  // 3. пустые ворота: вратаря нет, шайбу у ворот никто не выбивает; с вратарём выбивает как раньше
  const poke = async (empty) => { await ready(p); return await p.evaluate(async (empty) => { const g = window.__mvp.g(); g.empty = empty; g.defs = []; g.ch = null; g.rebShot = false; g.heat = 0; g.grace = 0; const n0 = (g.kc && g.kc.poke) || 0; for (let i = 0; i < 12; i++) { const q = window.__mvp.g(); if (q.puck.s === 'ready') { q.pause = 0; q.tip = null; q.vx = 0; q.vy = 0; q.px = 140; q.py = 114; } await new Promise(r => setTimeout(r, 60)); } const g2 = window.__mvp.g(); const n1 = (g2.kc && g2.kc.poke) || 0; g2.empty = false; return n1 - n0; }, empty); };
  const pk0 = await poke(true), pk1 = await poke(false);
  ck('пустые ворота: у ворот шайбу никто не выбивает', pk0 === 0, 'poke=' + pk0);
  ck('с вратарём в воротах он выбивает, как раньше', pk1 >= 1, 'poke=' + pk1);
  await p.close();

  // 4. два горячих поражения подряд: Дед останавливает перед матчем, три выдоха
  p = await open(5, { hotL: 2, lrow: 2 }); await toIce(p); await ready(p); await p.waitForTimeout(400);
  r = await p.evaluate(() => { const g = window.__mvp.g(); return { m: g.calm && g.calm.mode, need: g.calm && g.calm.need }; });
  ck('два поражения подряд с горячей головой: Дед останавливает перед игрой, три выдоха', r.m === 'stop' && r.need === 3, JSON.stringify(r));
  await p.waitForTimeout(1300); await shot(p, 'calm-stop');
  await hold(p, 9800); await p.waitForTimeout(3000);
  r = await p.evaluate(() => { const g = window.__mvp.g(), S = window.__mvp.s(); return { calm: !!g.calm, hotL: S.hotL }; });
  ck('три выдоха сделаны: матч начался, счётчик горячих поражений сброшен', !r.calm && r.hotL === 0, JSON.stringify(r));
  await p.close();

  // 5. финт (лакросс): с холодной головой гол, с тёплой вратарь успевает к штанге и игра говорит почему
  p = await open(8); await toIce(p); await ready(p);
  const deke = async (rnd) => { await ready(p); return await p.evaluate(async (rnd) => { const g = window.__mvp.g(); window.__dkRnd = () => rnd; g.heat = 0; g.breath = 1; g.dekeUsed = false; g.px = 252; g.py = 60; const y0 = g.you, n0 = (g.kc && g.kc.save) || 0; const cv = document.getElementById('rink'), bx = cv.getBoundingClientRect(); return { y0, n0 }; }, rnd); };
  await deke(0.99);
  // кнопку финта жмём через саму игру: координаты кнопки зависят от стороны руки
  const pressDeke = async (heat) => { const bx = await (await p.$('#rink')).boundingBox(); const k = bx.width / 320; for (let tr = 0; tr < 10; tr++) for (const x of [154, 170, 186, 64]) { await ready(p); await p.evaluate((heat) => { const g = window.__mvp.g(); if (g.pause > 0) g.pause = 0.01; g.tip = null; g.heat = heat || 0; g.breath = 1; g.px = 252; g.py = 60; /* круг 11: лакросс делают только из-за ворот */ g.vx = 0; g.vy = 0;
      /* круг 9: между этой установкой и нажатием игра успевает прожить кадр-другой, а фокус без пальца падает на 3 в секунду. Тогда тёплый лакросс уходил в ветку «горячая голова» и проверка падала через раз. Фокус и голова выставляются ещё раз в самый момент нажатия, раньше обработчика игры */
      window.__dkPin = heat || 0; if (!window.__dkPinOn) { window.__dkPinOn = 1; ['pointerdown', 'mousedown', 'touchstart'].forEach(ev => window.addEventListener(ev, () => { const q = window.__mvp.g(); if (q && window.__dkPin != null) { q.breath = 1; q.heat = window.__dkPin; } }, true)); } }, heat); await p.mouse.click(bx.x + x * k, bx.y + 418 * k); await p.waitForTimeout(120); if (await p.evaluate(() => !!(window.__mvp.g().dk || window.__mvp.g().dkI))) { await p.evaluate(() => { window.__dkPin = null; }); return true; } } await p.evaluate(() => { window.__dkPin = null; }); return false; };
  let pd = await pressDeke(); await p.waitForTimeout(4200);
  r = await p.evaluate(() => { const g = window.__mvp.g(); return { n: g.dekeN, gl: g.dekeG || 0 }; });
  ck('первый финт за матч: верный гол', pd && r.n === 1 && r.gl === 1, JSON.stringify(r) + ' pd=' + pd);
  await p.waitForTimeout(2500); await deke(0.1); pd = await pressDeke(0.3); /* T3: холодный лакросс всегда гол; вратарь успевает только при тёплой голове */ await p.waitForTimeout(3300); await shot(p, 'deke-save'); await p.waitForTimeout(900);
  r = await p.evaluate(() => { const g = window.__mvp.g(); const L = window.__mvp.log(); const last = L.filter(e => e.e === 'miss').slice(-1)[0] || {}; return { n: g.dekeN, gl: g.dekeG || 0, sub: g.sub, why: last.why || last.w || '', kind: last.k || last.kind || '' }; });
  ck('второй финт за матч при тёплой голове вратарь взял и игра сказала почему', pd && r.n === 2 && r.gl === 1 && /ГОЛОВА ТЁПЛАЯ/.test(String(r.sub) + String(r.why)), JSON.stringify(r) + ' pd=' + pd);
  await p.close();

  // 6. настройки не прыгают в начало; вход в середину не тянет очередь чужих сцен
  p = await open(18); await p.waitForTimeout(300);
  await p.evaluate(() => { const b = document.querySelector('[data-act="settings"]'); if (b) b.click(); }); await p.waitForTimeout(300);
  r = await p.evaluate(async () => { const st = document.getElementById('stage'); st.scrollTop = 260; const y0 = st.scrollTop; const b = document.querySelector('[data-act="tgl"][data-k="nofight"]'); b.click(); await new Promise(r => setTimeout(r, 200)); const y1 = document.getElementById('stage').scrollTop; return { y0, y1, has: !!document.querySelector('[data-act="mictgl"]') }; });
  ck('настройки: после нажатия список остаётся на месте', r.y0 > 100 && Math.abs(r.y1 - r.y0) < 3, JSON.stringify(r));
  await shot(p, 'settings');
  await p.evaluate(() => { const S = window.__mvp.s(); S.sc = {}; const b = document.querySelector('[data-act="any6"]'); if (b) b.click(); }); await p.waitForTimeout(300);
  await p.evaluate(() => { const b = document.querySelector('[data-act="tset6"][data-s="fin"]'); if (b) b.click(); }); await p.waitForTimeout(600);
  r = await p.evaluate(() => { const S = window.__mvp.s(), sc = S.sc || {}; const ks = Object.keys(sc); return { old: ks.filter(k => parseInt(k, 10) < 19).length, cur: ks.filter(k => parseInt(k, 10) >= 19 && k !== '19a' && k !== '19p').length, tset: S.tset && S.tset.k }; });
  ck('набор «Финал»: сцены матчей до 19-го считаются просмотренными, сцены самого финала не тронуты', r.tset === 'fin' && r.old > 10 && r.cur === 0, JSON.stringify(r));
  await p.close();
  // V139 (круг 8): со второго раза карточка «Дед: стоп» короткая
  { const q = await open(4); await toIce(q); await ready(q); await q.evaluate(() => { window.__mvp.s().calmN = 1; window.__mvp.g().heat = 0.8; }); await q.waitForTimeout(500); const a = await q.evaluate(() => { const g = window.__mvp.g(); return g.calm ? g.calm.again : null; }); ck('V139: вторая остановка Деда идёт коротким вариантом', a === true, String(a)); await q.context().close(); }
  ck('ошибок в игре нет', errs.length === 0, errs.join(' | '));
  let fail = 0; for (const [ok, n, x] of checks) { if (!ok) { fail++; console.log('FAIL ' + n + (x ? '  [' + x + ']' : '')); } else console.log('ok   ' + n); }
  console.log(fail ? 'FAIL: ' + fail : 'PASS: правки 7 декабря работают (' + checks.length + ' проверок)'); await b.close(); process.exit(fail ? 1 : 0);
})();
