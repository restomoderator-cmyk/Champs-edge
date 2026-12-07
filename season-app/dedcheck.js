// Проверка бонусного пути «Ты теперь Дед»: node dedcheck.js
const { chromium } = require('playwright'); const D = __dirname; const OUT = process.env.DED_OUT || D;
const SAVE = n => { if (!localStorage.getItem('ce-season-mvp-3')) { const d = {}, st = {}; for (let i = 1; i <= n; i++) { d[i] = true; st[i] = 2; } const o = { v20: 1, la: 1, sound: false, done: d, stars: st, role: 'F', num: '9', values: ['Смелость', 'Упорство', 'Радость игры'], core: true, taught: true, celeAsk: 1, trust: 2, room: 1, rep: 1 }; if (n >= 60) { o.path2 = { ok: 1 }; o.path3 = { cup: true, mal: 1 }; } localStorage.setItem('ce-season-mvp-3', JSON.stringify(o)); } };
(async () => {
  const b = await chromium.launch(); const errs = []; const checks = []; const ck = (n, ok, d) => checks.push([ok, n, d]);
  const open = async n => { const c = await b.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true }); await c.addInitScript(SAVE, n); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + D + '/test-next.html'); await p.waitForTimeout(700); return p; };
  const q = await open(20); ck('пока три пути не пройдены, кнопки «Дед» в раздевалке нет', !(await q.$('[data-act="ded"]')), ''); await q.close();
  const p = await open(60); const sig = () => p.evaluate(() => { const s = window.__mvp.s(); return JSON.stringify([s.done, s.stars, s.trust, s.room, s.rep, s.num, s.chr || null, s.path3]); });
  const dd = () => p.evaluate(() => JSON.parse(JSON.stringify(window.__ded.d())));
  const play = async (you, riv) => {
    for (let i = 0; i < 500; i++) {
      if (await p.$('[data-act="dednext"].btn')) return true;
      await p.evaluate(([y, r]) => { const g = window.__mvp.g(); if (!g) return; if (g.inner && !(g.inner.out > 0)) g.inner.t = 60; if (g.pause > 0) g.pause = Math.min(g.pause, 0.2); g.fightDone = true; if (g.lesson < 9) g.lesson = 9; if (g.segLen && g.t < g.segLen - 1.2 && g.puck && g.puck.s !== 'fly') g.t = g.segLen - 1.2; g.you = y; g.riv = r; g.narrow = 5; g.shots = 6; }, [you, riv]);
      const bs = await p.$$('button.btn, button.opt'); if (!(await p.$('#rink')) && bs.length) await bs[0].click().catch(() => {});
      await p.waitForTimeout(120);
    }
    return false;
  };
  const snap0 = await sig(); let t;
  ck('после трёх путей в раздевалке есть кнопка «Дед»', !!(await p.$('[data-act="ded"]')), '');
  await p.click('[data-act="ded"]'); await p.waitForTimeout(300); t = await p.innerText('body'); ck('пролог: каток, тебе пятьдесят', t.includes('Тебе пятьдесят') && t.includes('1 ИЗ 3'), '');
  await p.click('[data-act="dednext"]'); await p.waitForTimeout(200); await p.click('[data-act="dednext"]'); await p.waitForTimeout(200); t = await p.innerText('body');
  ck('в прологе объявлено правило страха ошибки', t.includes('КАК ЭТО ИГРАЕТСЯ') && t.includes('Проиграть историю нельзя'), ''); await p.screenshot({ path: OUT + '/w-ded1.png', fullPage: true });
  await p.click('[data-act="dednext"]'); await p.waitForTimeout(300); t = await p.innerText('body');
  ck('первая сцена: вопрос мальчика и три решения тренера', t.includes('А если я ошибусь?') && (await p.$$('[data-act="dedpick"]')).length === 3 && t.includes('5 ИЗ 6'), ''); await p.screenshot({ path: OUT + '/w-ded2.png', fullPage: true });
  await p.click('[data-act="dedpick"][data-i="0"]'); await p.waitForTimeout(300); t = await p.innerText('body'); let d = await dd();
  ck('«Соберись» тому, кто боится, вредит: страх вырос, и игра говорит об этом', d.fear === 6 && t.includes('Страх ошибки вырос') && t.includes('6 ИЗ 6'), 'страх ' + d.fear);
  await p.click('[data-act="dedgo"]'); await p.waitForTimeout(500); const h0 = await p.evaluate(() => { const g = window.__mvp.g(); return g ? g.heat : -1; });
  ck('с высоким страхом Тихий выходит на лёд с тёплой головой', !!(await p.$('#rink')) && h0 >= 0.29, 'голова ' + h0);
  // выход посреди игры ничего не ломает
  await p.evaluate(() => { const g = window.__mvp.g(); if (g) g.pause = 0; }); await p.click('[data-act="back"]'); await p.waitForTimeout(350); if (!(await p.$('[data-act="quityes"]'))) await p.click('[data-act="back"]').catch(() => {}); await p.waitForTimeout(350); if (await p.$('[data-act="quityes"]')) { await p.click('[data-act="quityes"]'); await p.waitForTimeout(400); }
  d = await dd(); ck('вышел посреди игры: сюжет цел, история ждёт на том же месте', (await sig()) === snap0 && d.ph === 'told' && d.i === 0, d.ph);
  if (process.env.DBG) console.log('после выхода:', (await p.innerText('body')).replace(/\n+/g, ' | ').slice(0, 400), await p.evaluate(() => [...document.querySelectorAll('[data-act]')].map(e => e.getAttribute('data-act')).join(',')));
  if (!(await p.$('[data-act="ded"]'))) { await p.click('[data-act="home"]').catch(() => {}); await p.waitForTimeout(300); }
  await p.click('[data-act="ded"]'); await p.waitForTimeout(300); await p.click('[data-act="dedgo"]'); await p.waitForTimeout(500);
  ck('первая игра доиграна (поражение)', await play(1, 3), ''); await p.waitForTimeout(200); t = await p.innerText('body'); d = await dd();
  ck('поражение ведёт дальше, итог игры записан', d.ph === 'after' && d.res[0].you === 1 && d.res[0].riv === 3 && t.includes('ПОРАЖЕНИЕ') && t.includes('Иногда это и есть разговор'), JSON.stringify(d.res[0]));
  ck('страх после игры изменился по объявленному правилу', d.fear === Math.max(0, Math.min(6, 6 + (d.res[0].st >= 3 ? -1 : d.res[0].hot >= 10 ? 1 : 0))), JSON.stringify([d.fear, d.res[0]]));
  ck('игра за Тихого не изменила сюжет игрока', (await sig()) === snap0, '');
  // остальные пять игр: бережные слова и одно молчаливое решение с пользой на льду
  let kOk = false, okAll = true;
  for (let i = 1; i < 6; i++) {
    await p.click('[data-act="dednext"]'); await p.waitForTimeout(250); const pick = i === 3 ? 2 : 1; await p.click('[data-act="dedpick"][data-i="' + pick + '"]'); await p.waitForTimeout(250);
    if (i === 3) { d = await dd(); t = await p.innerText('body'); kOk = !!d.k && d.k.breath === 0.92 && t.includes('фокус у Тихого набирается быстрее'); }
    await p.click('[data-act="dedgo"]'); await p.waitForTimeout(450); okAll = (await play(3, 1)) && okAll; await p.waitForTimeout(150);
  }
  ck('молчаливое решение даёт объявленную пользу на льду', kOk, ''); ck('все шесть игр доиграны', okAll, ''); d = await dd();
  ck('после шести игр записаны шесть итогов и шесть решений', d.res.length === 6 && d.ch.length === 6 && d.i === 5, JSON.stringify(d.ch));
  await p.click('[data-act="dednext"]'); await p.waitForTimeout(300); t = await p.innerText('body'); ck('финал зависит от страха в конце', /ОН БРОСИЛ САМ|ОН УЧИТСЯ|ОН ПРИДЁТ ЗАВТРА/.test(t), 'страх ' + d.fear); await p.screenshot({ path: OUT + '/w-ded3.png', fullPage: true });
  await p.click('[data-act="dednext"]'); await p.waitForTimeout(300); ck('блокнот: шесть записей на выбор, кнопки «Записать» пока нет', (await p.$$('[data-act="dednote"]')).length === 6 && !(await p.$('[data-act="dednext"]')), '');
  for (const i of [0, 2, 3, 4]) { await p.click('[data-act="dednote"][data-i="' + i + '"]'); await p.waitForTimeout(150); } d = await dd();
  ck('в блокнот идут ровно три записи, четвёртая не добавляется', d.notes.join() === '0,2,3', d.notes.join()); await p.screenshot({ path: OUT + '/w-ded4.png', fullPage: true });
  await p.click('[data-act="dednext"]'); await p.waitForTimeout(300); t = await p.innerText('body'); await p.screenshot({ path: OUT + '/w-ded5.png', fullPage: true });
  ck('конец истории: мальчик читает три выбранные строки', t.includes('Слушает лучше всех') && t.includes('Это не страх, это зрение') && t.includes('Я ращу не чемпионов') && !t.includes('выходит на следующую смену.'), '');
  const hist = await p.evaluate(() => window.__mvp.s().dedHist); ck('история сохранена, сюжет игрока прежний', !!hist && hist.length === 1 && (await sig()) === snap0, JSON.stringify(hist));
  await p.click('[data-act="dednew"]'); await p.waitForTimeout(300); d = await dd(); ck('историю можно пройти заново', d.ph === 'pro' && d.fear === 5, '');
  const dash = await p.evaluate(() => document.documentElement.innerHTML.indexOf('Тихий') >= 0); ck('ошибок в игре нет', errs.length === 0 && dash, errs.join(' | '));
  let fail = 0; for (const [ok, n, x] of checks) { if (!ok) fail++; console.log((ok ? 'ok   ' : 'FAIL ') + n + (x ? '  [' + x + ']' : '')); }
  console.log(fail ? 'FAIL: ' + fail : 'PASS: путь «Ты теперь Дед» работает (' + checks.length + ' проверок)'); await b.close(); process.exit(fail ? 1 : 0);
})();
