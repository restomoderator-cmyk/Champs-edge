// Проверка матча дня и вызова по коду: node dailycheck.js
const { chromium } = require('playwright'); const D = __dirname; const OUT = process.env.DAILY_OUT || D;
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true });
  await c.addInitScript(() => { if (!localStorage.getItem('ce-season-mvp-3')) { const d = {}, st = {}; for (let i = 1; i <= 11; i++) { d[i] = true; st[i] = 2; } localStorage.setItem('ce-season-mvp-3', JSON.stringify({ v20: 1, la: 1, sound: false, done: d, stars: st, role: 'F', num: '9', values: ['Смелость', 'Упорство', 'Радость игры'], core: true, taught: true, celeAsk: 1, trust: 2, room: 1, rep: 1, tips: { air: 1, duel5: 1 } })); } });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); const checks = []; const ck = (n, ok, d) => checks.push([ok, n, d]);
  await p.goto('file://' + D + '/test-next.html'); await p.waitForTimeout(700); await p.evaluate(() => window.__mvp.seg(4));
  const sig = () => p.evaluate(() => { const s = window.__mvp.s(); return JSON.stringify([s.done, s.stars, s.trust, s.room, s.rep, s.st3 || null, s.res || null]); });
  const play = async (you, riv) => {
    for (let i = 0; i < 400; i++) {
      if (await p.$('#dcard')) return true;
      await p.evaluate(([y, r]) => { const g = window.__mvp.g(); if (!g) return; if (g.inner && !(g.inner.out > 0)) g.inner.t = 60; if (g.pause > 0) g.pause = Math.min(g.pause, 0.2); g.fightDone = true; if (g.lesson < 9) g.lesson = 9; if (g.segLen && g.t < g.segLen - 1.2 && g.puck && g.puck.s !== 'fly') g.t = g.segLen - 1.2; g.you = y; g.riv = r; g.narrow = 5; g.shots = 6; }, [you, riv]);
      const bs = await p.$$('button.btn, button.opt'); if (!(await p.$('#rink')) && bs.length) await bs[0].click().catch(() => {});
      await p.waitForTimeout(120);
    }
    return false;
  };
  const snap0 = await sig();
  ck('в раздевалке есть кнопка «Матч дня»', !!(await p.$('[data-act="daily"]')), '');
  await p.evaluate(() => document.querySelector('[data-act="daily"]').click()); await p.waitForTimeout(300); let t = await p.innerText('#stage');
  ck('экран матча дня: дата и одна попытка в зачёт', /МАТЧ ДНЯ ·/.test(t) && t.includes('Одна попытка в зачёт'), '');
  await p.click('[data-act="dailygo"]'); await p.waitForTimeout(500); ck('матч дня запускается на льду', !!(await p.$('#rink')), '');
  ck('матч доигран до карточки результата', await play(4, 2), ''); await p.waitForTimeout(400); t = await p.innerText('#stage');
  const code = (t.match(/Код вызова: ([A-Z0-9]{6})/) || [])[1]; const rd = await p.evaluate(c => window.__daily.read(c), code || '');
  ck('в коде вызова зашит матч и результат', !!rd && rd.you === 4 && rd.riv === 2, code + ' ' + JSON.stringify(rd));
  await p.screenshot({ path: OUT + '/w-daily.png' });
  const st1 = await p.evaluate(() => { const s = window.__mvp.s(); return { d: s.daily, row: s.dayRow, wk: s.wk && s.wk.m, snap: window.__daily.snap() }; });
  ck('матч дня не изменил сезон (звёзды, доверие, раздевалка, репутация)', (await sig()) === snap0 && !st1.snap, '');
  if (process.env.DBG) console.log((await p.innerText('body')).replace(/\n+/g, ' | ').slice(0, 500));
  ck('результат записан в зачёт дня, матч посчитан в неделе', !!st1.d && Object.values(st1.d)[0].you === 4 && st1.row === 1 && st1.wk === 1, JSON.stringify(st1.d));
  await p.click('[data-act="home"]'); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('[data-act="daily"]').click()); await p.waitForTimeout(300); t = await p.innerText('#stage');
  ck('вторая попытка только «для себя»', (await p.innerText('body')).includes('СЫГРАТЬ ДЛЯ СЕБЯ') && t.includes('4 : 2'), t.replace(/\n+/g, ' | ').slice(0, 200));
  // друг принимает вызов по коду
  await p.click('[data-act="home"]'); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('[data-act="friend"]').click()); await p.waitForTimeout(300); await p.fill('#dcode', code || ''); await p.click('[data-act="dcodego"]'); await p.waitForTimeout(300); t = await p.innerText('#stage');
  ck('код вызова открывает экран вызова с результатом друга', t.includes('ВЫЗОВ ДРУГА') && t.includes('4 : 2'), t.slice(0, 80).replace(/\n+/g, ' | '));
  await p.click('[data-act="chalgo"]'); await p.waitForTimeout(500); ck('вызов доигран', await play(5, 2), ''); await p.waitForTimeout(300); t = await p.innerText('#stage');
  ck('итог вызова: сравнение с другом', t.includes('ТЫ СЫГРАЛ ЛУЧШЕ') && t.includes('Друг: 4 : 2'), '');
  const st2 = await p.evaluate(() => { const s = window.__mvp.s(); return { d: Object.values(s.daily)[0].you, chal: s.chal }; });
  ck('вызов не изменил сезон и зачёт дня', (await sig()) === snap0 && st2.d === 4 && !!st2.chal && st2.chal.w === 1, JSON.stringify(st2.chal));
  await p.click('[data-act="home"]'); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('[data-act="friend"]').click()); await p.waitForTimeout(300); await p.fill('#dcode', 'AAAAAA'); await p.click('[data-act="dcodego"]'); await p.waitForTimeout(300);
  ck('неверный код отклоняется', (await p.innerText('#stage')).includes('Такого кода нет'), '');
  ck('ошибок в игре нет', errs.length === 0, errs.join(' | '));
  let fail = 0; for (const [ok, n, d] of checks) { if (!ok) fail++; console.log((ok ? 'ok   ' : 'FAIL ') + n + (d ? '  [' + d + ']' : '')); }
  console.log(fail ? 'FAIL: ' + fail : 'PASS: матч дня и вызов работают (' + checks.length + ' проверок)'); await b.close(); process.exit(fail ? 1 : 0);
})();
