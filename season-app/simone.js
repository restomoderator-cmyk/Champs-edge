// Замер одного бота: PAGE=путь node simone.js бот матчи(через запятую) N [sx]
const { chromium } = require('playwright'); const [bot, ids, N, sx] = [process.argv[2] || 'solid', (process.argv[3] || '41').split(',').map(Number), +process.argv[4] || 100, process.argv[5] || ''];
(async () => { const b = await chromium.launch(); const pg = process.env.PAGE || (__dirname + '/test-next.html'); const out = {};
  await Promise.all([0, 1, 2, 3].map(async w => { const p = await (await b.newContext()).newPage(); await p.goto('file://' + pg); for (let i = w; i < ids.length; i += 4) { const a = await p.evaluate(([b, i, n, sx]) => window.__mvp.sim(b, i, n, sx ? { sx: sx } : {}), [bot, ids[i], N, sx]); const n = Math.max(1, a.n); out[ids[i]] = `${ids[i]} ${(a.you / n).toFixed(1)}:${(a.riv / n).toFixed(1)} ${Math.round(100 * a.win / n)}%`; } }));
  console.log(bot, sx, ids.map(i => out[i]).join(' | ')); await b.close(); })();
