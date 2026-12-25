// Замер «Буллита дня»: 120 дней подряд, на каждый день сетка простых бросков (куда повёл палец и сколько держал). Показывает, у какой доли бросков гол, по вратарям и по голове.
// Это не бот-игрок: сетка слепая. Нужна, чтобы увидеть, что ни один расклад не выходит «всегда гол» или «гол невозможен». Запуск: DIR=<папка сборки> node balans.js
const { chromium } = require('/opt/node-tools/node_modules/playwright');
(async () => { const br = await chromium.launch(), ctx = await br.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(); await p.goto('file://' + process.env.DIR + '/season-next.html');
  await p.evaluate(() => { const done = {}; for (let i = 1; i <= 60; i++) done[i] = true; localStorage.setItem('ce-season-mvp-3', JSON.stringify({ allm: true, lang: 'ru', done, taught: true, sound: false })); }); await p.reload(); await p.waitForFunction(() => !!window.__mvp);
  await p.evaluate(() => window.__yard.go()); await p.waitForTimeout(800);
  const r = await p.evaluate(() => { const D = window.__dv5, by = {}, days = [], d0 = new Date(2026, 11, 25).getTime();
    for (let i = 0; i < 120; i++) { const d = new Date(d0 + i * 86400000); window.__dv5Date = d.toISOString(); localStorage.removeItem(D.key); D.forget(); let g = 0, n = 0, first = true; const res = {}; D.open('day', { manual: true }); const pl = D.st().plan;
      /* один вход на день: первая попытка зачётная, остальные тренировки с тем же раскладом */
      for (const dx of [-44, -36, -28, -18, 0, 18, 28, 36, 44]) for (const run of [30, 110, 190, 250]) for (const hold of [8, 60]) { D.act(first ? 'go' : 'train'); first = false; D.step(66 + run, true); D.aim(dx); D.step(hold, true); D.rel(); let k = 0; while (D.st().card !== 'dres' && k++ < 600) D.step(1, true); const rr = D.st().lastTrain || D.store().day.r; res[rr] = (res[rr] || 0) + 1; n++; if (rr === 'goal') g++; }
      D.close(true);
      const key = pl.gk + '/' + pl.head; by[key] = by[key] || { days: 0, goal: 0, n: 0, min: 1, max: 0 }; by[key].days++; by[key].goal += g; by[key].n += n; by[key].min = Math.min(by[key].min, g / n); by[key].max = Math.max(by[key].max, g / n); days.push(g / n); }
    return { by, worst: Math.min.apply(null, days), best: Math.max.apply(null, days) }; });
  Object.keys(r.by).sort().forEach(k => { const q = r.by[k]; console.log(k, 'дней', q.days, 'гол у', (100 * q.goal / q.n).toFixed(0) + '% бросков сетки', 'худший день', (100 * q.min).toFixed(0) + '%', 'лучший', (100 * q.max).toFixed(0) + '%'); });
  console.log('по всем дням: худший', (100 * r.worst).toFixed(0) + '%', 'лучший', (100 * r.best).toFixed(0) + '%'); await br.close(); })();
