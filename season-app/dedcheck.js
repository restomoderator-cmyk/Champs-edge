// Проверка бонусного пути «Ты теперь Дед»: node dedcheck.js
// Первая история проверяется подробно, вторая и третья проходятся целиком от начала до блокнота.
const { chromium } = require('playwright'); const D = __dirname; const OUT = process.env.DED_OUT || D;
const SAVE = n => { if (!localStorage.getItem('ce-season-mvp-3')) { const d = {}, st = {}; for (let i = 1; i <= n; i++) { d[i] = true; st[i] = 2; } const o = { v20: 1, la: 1, sound: false, done: d, stars: st, role: 'F', num: '9', values: ['Смелость', 'Упорство', 'Радость игры'], core: true, taught: true, celeAsk: 1, trust: 2, room: 1, rep: 1 }; if (n >= 60) { o.path2 = { ok: 1 }; o.path3 = { cup: true, mal: 1 }; } localStorage.setItem('ce-season-mvp-3', JSON.stringify(o)); } };
(async () => {
  const b = await chromium.launch(); const errs = []; const checks = []; const ck = (n, ok, d) => checks.push([ok, n, d]);
  const open = async (n, scenes) => { const c = await b.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true }); if (scenes) await c.addInitScript(() => { window.__scenes = true; }); await c.addInitScript(SAVE, n); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + D + '/test-next.html'); await p.waitForTimeout(700); return p; };
  const q = await open(20); ck('пока три пути не пройдены, кнопки «Дед» в раздевалке нет', !(await q.$('[data-act="dedhub"]')), ''); await q.close();
  // сцены с фигурками
  const s = await open(60, true); await s.evaluate(() => document.querySelector('[data-act="dedhub"]').click()); await s.waitForTimeout(300); await s.click('[data-act="dedstory"][data-b="0"]'); await s.waitForTimeout(700);
  ck('пролог идёт сценой с фигурками', !!(await s.$('#scn')), ''); await s.screenshot({ path: OUT + '/w-ded-scene.png' });
  for (let i = 0; i < 12 && (await s.$('#scn')); i++) { await s.click('[data-act="scn"]').catch(() => {}); await s.waitForTimeout(450); if (i === 2) await s.screenshot({ path: OUT + '/w-ded-scene2.png' }); }
  ck('после сцены открывается экран правил', (await s.innerText('body')).includes('КАК ЭТО ИГРАЕТСЯ'), ''); await s.close();
  const p = await open(60); const sig = () => p.evaluate(() => { const s = window.__mvp.s(); return JSON.stringify([s.done, s.stars, s.trust, s.room, s.rep, s.num, s.chr || null, s.path3]); });
  const dd = () => p.evaluate(() => JSON.parse(JSON.stringify(window.__ded.d())));
  const play = async (you, riv) => {
    for (let i = 0; i < 500; i++) {
      if (await p.$('[data-act="dednext"].btn')) return true;
      await p.evaluate(([y, r]) => { const g = window.__mvp.g(); if (!g) return; if (g.inner && !(g.inner.out > 0)) g.inner.t = 60; if (g.pause > 0) { g.pauseHold = false; g.pause = Math.min(g.pause, 0.2); } g.fightDone = true; if (g.lesson < 9) g.lesson = 9; if (g.segLen && g.t < g.segLen - 1.2 && g.puck && g.puck.s !== 'fly') g.t = g.segLen - 1.2; g.you = y; g.riv = r; g.narrow = 5; g.shots = 6; }, [you, riv]);
      const bs = await p.$$('button.btn, button.opt'); if (!(await p.$('#rink')) && bs.length) await bs[0].click().catch(() => {});
      await p.waitForTimeout(120);
    }
    return false;
  };
  const snap0 = await sig(); let t;
  ck('после трёх путей в раздевалке есть кнопка «Дед»', !!(await p.$('[data-act="dedhub"]')), '');
  await p.evaluate(() => document.querySelector('[data-act="dedhub"]').click()); await p.waitForTimeout(300); t = await p.innerText('body');
  const dis = await p.$$eval('[data-act="dedstory"]', els => els.map(e => e.disabled));
  ck('три мальчика: первый открыт, второй и третий ждут своей очереди', dis.join() === 'false,true,true' && t.includes('ТИХИЙ') && t.includes('ПОРОХ') && t.includes('ТРИБУНА'), dis.join()); await p.screenshot({ path: OUT + '/w-ded0.png', fullPage: true });
  await p.click('[data-act="dedstory"][data-b="0"]'); await p.waitForTimeout(300); t = await p.innerText('body');
  ck('правило шкалы объявлено до первой игры', t.includes('КАК ЭТО ИГРАЕТСЯ') && t.includes('страх ошибки, от 0 до 6') && t.includes('Проиграть историю нельзя') && t.includes('5 ИЗ 6'), ''); await p.screenshot({ path: OUT + '/w-ded1.png', fullPage: true });
  await p.click('[data-act="dednext"]'); await p.waitForTimeout(300); t = await p.innerText('body');
  ck('первая сцена: вопрос мальчика и три решения тренера', t.includes('А если я ошибусь?') && (await p.$$('[data-act="dedpick"]')).length === 3, ''); await p.screenshot({ path: OUT + '/w-ded2.png', fullPage: true });
  await p.click('[data-act="dedpick"][data-i="0"]'); await p.waitForTimeout(300); t = await p.innerText('body'); let d = await dd();
  ck('«Соберись» тому, кто боится, вредит: страх вырос, и игра говорит об этом', d.lv === 6 && t.includes('Страх ошибки вырос') && t.includes('6 ИЗ 6'), 'страх ' + d.lv);
  await p.click('[data-act="dedgo"]'); await p.waitForTimeout(500); const h0 = await p.evaluate(() => { const g = window.__mvp.g(); return g ? g.heat : -1; });
  ck('с высоким страхом Тихий выходит на лёд с тёплой головой', !!(await p.$('#rink')) && h0 >= 0.29, 'голова ' + h0);
  await p.evaluate(() => { const g = window.__mvp.g(); if (g) g.pause = 0; }); await p.click('[data-act="back"]'); await p.waitForTimeout(350); if (!(await p.$('[data-act="quityes"]'))) await p.click('[data-act="back"]').catch(() => {}); await p.waitForTimeout(350); if (await p.$('[data-act="quityes"]')) { await p.click('[data-act="quityes"]'); await p.waitForTimeout(400); }
  d = await dd(); ck('вышел посреди игры: сюжет цел, история ждёт на том же месте', (await sig()) === snap0 && d.ph === 'told' && d.i === 0, d.ph);
  if (!(await p.$('[data-act="dedhub"]'))) { await p.click('[data-act="home"]').catch(() => {}); await p.waitForTimeout(300); }
  await p.evaluate(() => document.querySelector('[data-act="dedhub"]').click()); await p.waitForTimeout(300); await p.click('[data-act="dedgo"]'); await p.waitForTimeout(500);
  ck('первая игра доиграна (поражение)', await play(1, 3), ''); await p.waitForTimeout(200); t = await p.innerText('body'); d = await dd();
  ck('поражение ведёт дальше, итог игры записан', d.ph === 'after' && d.res[0].you === 1 && d.res[0].riv === 3 && t.includes('ПОРАЖЕНИЕ') && t.includes('Иногда это и есть разговор'), JSON.stringify(d.res[0]));
  ck('шкала после игры изменилась по объявленному правилу', d.lv === Math.max(0, Math.min(6, 6 + (d.res[0].st >= 3 ? -1 : d.res[0].hot >= 10 ? 1 : 0))), JSON.stringify([d.lv, d.res[0]]));
  ck('игра за мальчика не изменила сюжет игрока', (await sig()) === snap0, '');
  // остаток истории: с какого шага, какие варианты выбирать
  const rest = async (from, pickAt) => { let ok = true, kOk = null;
    for (let i = from; i < 6; i++) {
      await p.click('[data-act="dednext"]'); await p.waitForTimeout(250); const pick = pickAt[i] != null ? pickAt[i] : 1; await p.click('[data-act="dedpick"][data-i="' + pick + '"]'); await p.waitForTimeout(250);
      if (pick === 2) { const x = await dd(); kOk = !!x.k && (x.k.breath === 0.92 || x.k.pass === 0.9 || x.k.press === 0.05) && /В этой игре/.test(await p.innerText('body')); }
      await p.click('[data-act="dedgo"]'); await p.waitForTimeout(450); ok = (await play(3, 1)) && ok; await p.waitForTimeout(150);
    } return [ok, kOk]; };
  const book = async () => { await p.click('[data-act="dednext"]'); await p.waitForTimeout(300); const fin = await p.innerText('body'); await p.click('[data-act="dednext"]'); await p.waitForTimeout(300); const n = (await p.$$('[data-act="dednote"]')).length; const noBtn = !(await p.$('[data-act="dednext"]'));
    for (const i of [0, 2, 3, 4]) { await p.click('[data-act="dednote"][data-i="' + i + '"]'); await p.waitForTimeout(150); } const x = await dd(); await p.click('[data-act="dednext"]'); await p.waitForTimeout(300); return { fin, n, noBtn, notes: x.notes.join(), end: await p.innerText('body') }; };
  let r1 = await rest(1, { 3: 2 });
  ck('молчаливое решение даёт объявленную пользу на льду', r1[1] === true, ''); ck('все шесть игр Тихого доиграны', r1[0], ''); d = await dd();
  ck('после шести игр записаны шесть итогов и шесть решений', d.res.length === 6 && d.ch.length === 6 && d.i === 5, JSON.stringify(d.ch));
  let bk = await book(); await p.screenshot({ path: OUT + '/w-ded5.png', fullPage: true });
  ck('финал зависит от шкалы в конце', /ОН БРОСИЛ САМ|ОН УЧИТСЯ|ОН ПРИДЁТ ЗАВТРА/.test(bk.fin), '');
  ck('блокнот: шесть записей, ровно три идут в блокнот, четвёртая не добавляется', bk.n === 6 && bk.noBtn && bk.notes === '0,2,3', bk.notes);
  ck('конец истории: мальчик читает три выбранные строки', bk.end.includes('Слушает лучше всех') && bk.end.includes('Это не страх, это зрение') && bk.end.includes('Я ращу не чемпионов') && !bk.end.includes('выходит на следующую смену.'), '');
  let hist = await p.evaluate(() => window.__mvp.s().dedHist); ck('история сохранена, сюжет игрока прежний', !!hist && hist.length === 1 && hist[0].b === 'Тихий' && (await sig()) === snap0, JSON.stringify(hist));
  await p.click('[data-act="dedlist"]'); await p.waitForTimeout(300); const dis2 = await p.$$eval('[data-act="dedstory"]', els => els.map(e => e.disabled));
  ck('после Тихого на каток пришёл Порох, третий мальчик ещё ждёт', dis2.join() === 'false,false,true' && (await p.innerText('body')).includes('История пройдена'), dis2.join());
  // вторая и третья истории целиком
  const names = ['', 'Порох', 'Трибуна'], finRe = [null, /ОН УЛЫБНУЛСЯ|ОН ДОГОВОРИЛСЯ|ОН ВЕРНУЛСЯ/, /ОН ПОЕХАЛ К СВОИМ|ОН ВЫБИРАЕТ|ОН ЕЩЁ ИЩЕТ/], rule = ['', 'злость, от 0 до 6', 'оглядка на трибуну, от 0 до 6'], bad = ['', 'Злость выросла', 'Оглядка на трибуну выросла'];
  for (const bi of [1, 2]) {
    await p.click('[data-act="dedstory"][data-b="' + bi + '"]'); await p.waitForTimeout(300); t = await p.innerText('body'); const okRule = t.includes(rule[bi]);
    await p.click('[data-act="dednext"]'); await p.waitForTimeout(250); await p.click('[data-act="dedpick"][data-i="0"]'); await p.waitForTimeout(250); t = await p.innerText('body'); const okBad = t.includes(bad[bi]) && t.includes('не помогает');
    await p.click('[data-act="dedgo"]'); await p.waitForTimeout(450); const g1 = await play(2, 1); await p.waitForTimeout(150);
    const rr = await rest(1, { 2: 2, 4: 2 }); const bb = await book(); if (bi === 2) await p.screenshot({ path: OUT + '/w-ded6.png', fullPage: true });
    ck(names[bi] + ': своя шкала объявлена, привычная фраза тренера ему вредит', okRule && okBad, '');
    ck(names[bi] + ': все шесть игр доиграны, молчаливые решения дают пользу на льду', g1 && rr[0] && rr[1] === true, '');
    ck(names[bi] + ': свой финал и свой блокнот', finRe[bi].test(bb.fin) && bb.n === 6 && bb.end.includes('Я ращу не чемпионов'), bb.fin.replace(/\n+/g, ' | ').slice(0, 80));
    await p.click('[data-act="dedlist"]'); await p.waitForTimeout(300);
  }
  hist = await p.evaluate(() => window.__mvp.s().dedHist); ck('все три истории сохранены, сюжет игрока прежний', hist.length === 3 && hist[1].b === 'Порох' && hist[2].b === 'Трибуна' && (await sig()) === snap0, JSON.stringify(hist));
  ck('ошибок в игре нет', errs.length === 0, errs.join(' | '));
  let fail = 0; for (const [ok, n, x] of checks) { if (!ok) fail++; console.log((ok ? 'ok   ' : 'FAIL ') + n + (x ? '  [' + x + ']' : '')); }
  console.log(fail ? 'FAIL: ' + fail : 'PASS: путь «Ты теперь Дед» работает (' + checks.length + ' проверок)'); await b.close(); process.exit(fail ? 1 : 0);
})();
