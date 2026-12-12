// Проверка режима «Сезон за сезоном»: node seasoncheck.js
const { chromium } = require('playwright'); const D = __dirname; const OUT = process.env.SZ_OUT || D;
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true });
  await c.addInitScript(() => { if (!localStorage.getItem('ce-season-mvp-3')) { const d = {}, st = {}; for (let i = 1; i <= 20; i++) { d[i] = true; st[i] = 2; } localStorage.setItem('ce-season-mvp-3', JSON.stringify({ v20: 1, la: 1, sound: false, done: d, stars: st, role: 'F', num: '9', values: ['Смелость', 'Упорство', 'Радость игры'], core: true, taught: true, celeAsk: 1, trust: 2, room: 1, rep: 1 })); } });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); const checks = []; const ck = (n, ok, d) => checks.push([ok, n, d]);
  await p.goto('file://' + D + '/test-next.html'); await p.waitForTimeout(700); await p.evaluate(() => window.__mvp.seg(4));
  const sig = () => p.evaluate(() => { const s = window.__mvp.s(); return JSON.stringify([s.done, s.stars, s.trust, s.room, s.rep, s.st3 || null, s.res || null]); });
  const sel = 'button.btn, button.opt';
  // доиграть матч сезона до экрана итога с нужным счётом
  const play = async (you, riv) => {
    for (let i = 0; i < 500; i++) {
      if (await p.$('[data-act="season"].btn')) return true;
      await p.evaluate(([y, r]) => { const g = window.__mvp.g(); if (!g) return; if (g.inner && !(g.inner.out > 0)) g.inner.t = 60; if (g.pause > 0) { g.pauseHold = false; g.pause = Math.min(g.pause, 0.2); } g.fightDone = true; if (g.lesson < 9) g.lesson = 9; if (g.segLen && g.t < g.segLen - 1.2 && g.puck && g.puck.s !== 'fly') g.t = g.segLen - 1.2; g.you = y; g.riv = r; g.narrow = 5; g.shots = 6; }, [you, riv]);
      const bs = await p.$$(sel); if (!(await p.$('#rink')) && bs.length) await bs[0].click().catch(() => {});
      await p.waitForTimeout(120);
    }
    return false;
  };
  const go = async (you, riv) => { await p.click('[data-act="szgo"]'); await p.waitForTimeout(500); const ok = await play(you, riv); await p.waitForTimeout(200); return ok; };
  const snap0 = await sig();
  const soft0 = await p.evaluate(() => JSON.stringify(window.__T.soft));
  ck('после первого пути в раздевалке есть кнопка «Сезоны»', !!(await p.$('[data-act="season"]')), '');
  await p.evaluate(() => document.querySelector('[data-act="season"]').click()); await p.waitForTimeout(300); let t = await p.innerText('body');
  ck('экран сезона: лига, матч 1 из 14, таблица из восьми команд', t.includes('ГОРОДСКАЯ ЛИГА') && t.includes('МАТЧ 1 ИЗ 14') && (await p.evaluate(() => window.__sz.z().teams.length)) === 7, '');
  await p.screenshot({ path: OUT + '/w-season.png' });
  ck('матч сезона доигран', await go(4, 1), ''); t = await p.innerText('body');
  const z1 = await p.evaluate(() => { const z = window.__sz.z(); return { i: z.i, p: z.me.p, sum: z.teams.reduce((s, q) => s + q.p, 0), games: z.teams.reduce((s, q) => s + q.g, 0) }; });
  ck('победа: два очка тебе, остальные команды сыграли свой тур', z1.i === 1 && z1.p === 2 && z1.sum === 6 && z1.games === 7, JSON.stringify(z1));
  ck('матч сезона не изменил сюжет (звёзды, доверие, раздевалка)', (await sig()) === snap0, '');
  // перематываем к событию сезона и к концу сезона
  await p.evaluate(() => document.querySelector('[data-act="season"]').click()); await p.waitForTimeout(300); await p.evaluate(() => { const z = window.__sz.z(); z.i = 5; });
  await p.click('[data-act="szgo"]'); await p.waitForTimeout(400); t = await p.innerText('body'); ck('перед шестым матчем событие сезона с решением', t.includes('РЕШЕНИЕ') && /НОВИЧОК|ПАРТНЁР|ПРЕДЛОЖЕНИЕ/.test(t), '');
  await (await p.$$('[data-act="choose"]'))[0].click(); await p.waitForTimeout(300); t = await p.innerText('body'); ck('решение сезона объявляет пользу на три матча', t.includes('Три матча'), '');
  ck('матч после решения доигран', await play(3, 2), ''); const mod = await p.evaluate(() => window.__sz.z().mod); ck('решение действует, осталось два матча', !!mod && mod.left === 2, JSON.stringify(mod));
  await p.evaluate(() => document.querySelector('[data-act="season"]').click()); await p.waitForTimeout(300); await p.evaluate(() => { const z = window.__sz.z(); z.i = 13; z.me.p = 22; z.me.g = 13; z.teams.forEach((q, k) => { q.g = 13; q.p = 20 - k * 2; }); });
  ck('последний матч сезона доигран', await go(2, 1), ''); t = await p.innerText('body'); ck('первое место: выход в плей-офф', t.includes('Ты в плей-офф'), '');
  await p.evaluate(() => document.querySelector('[data-act="season"]').click()); await p.waitForTimeout(300); t = await p.innerText('body'); ck('экран плей-офф: полуфинал', t.includes('ПОЛУФИНАЛ'), '');
  ck('полуфинал выигран', await go(3, 1), ''); await p.evaluate(() => document.querySelector('[data-act="season"]').click()); await p.waitForTimeout(300); t = await p.innerText('body'); ck('экран плей-офф: финал', t.includes('ФИНАЛ') && !t.includes('ПОЛУФИНАЛ'), '');
  ck('финал выигран', await go(2, 0), ''); t = await p.innerText('body'); ck('чемпион: команда переходит в лигу выше', t.includes('ОБЛАСТНАЯ ЛИГА'), '');
  await p.evaluate(() => document.querySelector('[data-act="season"]').click()); await p.waitForTimeout(300); t = await p.innerText('body'); await p.screenshot({ path: OUT + '/w-season2.png' });
  ck('зал славы хранит сезон', t.includes('ЧЕМПИОН') && t.includes('ЗАЛ СЛАВЫ') && t.includes('чемпион'), '');
  await p.click('[data-act="sznew"]'); await p.waitForTimeout(300); t = await p.innerText('body'); ck('новый сезон: лига выше и объявлено, что давят сильнее', t.includes('СЕЗОН 2 · ОБЛАСТНАЯ ЛИГА') && t.includes('давит сильнее на 10%'), '');
  // поражение в полуфинале: лига остаётся
  await p.evaluate(() => { const z = window.__sz.z(); z.i = 13; z.me.p = 22; z.me.g = 13; z.teams.forEach((q, k) => { q.g = 13; q.p = 20 - k * 2; }); });
  await go(2, 1); await p.evaluate(() => document.querySelector('[data-act="season"]').click()); await p.waitForTimeout(300); await go(1, 3); await p.evaluate(() => document.querySelector('[data-act="season"]').click()); await p.waitForTimeout(300); t = await p.innerText('body');
  const lg = await p.evaluate(() => window.__mvp.s().szLg); ck('проиграл в плей-офф: лига остаётся, карьера не проиграна', lg === 1 && t.includes('СЕЗОН ОКОНЧЕН') && t.includes('Лига остаётся твоей'), 'лига ' + lg);
  const soft = await p.evaluate(() => JSON.stringify(window.__T.soft)); ck('после матчей сезона давление сюжетных матчей не изменилось', soft === soft0, '');
  ck('сюжет не изменился за весь сезон', (await sig()) === snap0, '');
  ck('ошибок в игре нет', errs.length === 0, errs.join(' | '));
  let fail = 0; for (const [ok, n, d] of checks) { if (!ok) fail++; console.log((ok ? 'ok   ' : 'FAIL ') + n + (d ? '  [' + d + ']' : '')); }
  console.log(fail ? 'FAIL: ' + fail : 'PASS: сезоны работают (' + checks.length + ' проверок)'); await b.close(); process.exit(fail ? 1 : 0);
})();
