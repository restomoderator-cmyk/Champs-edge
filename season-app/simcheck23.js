// Проверка баланса путей 2 и 3 (матчи 21-60): node simcheck23.js [матчей на ячейку] [страница].
// Цели: обычные матчи около половины побед у крепкого игрока, плей-офф труднее сезона, сильный не слабее крепкого.
// Быстрый режим (меньше 80 матчей на ячейку): допуски шире на 8 пунктов, годится только для подбора цифр.
const { chromium } = require('playwright'); const D = __dirname; const N = +process.argv[2] || 240; const PAGE = process.argv[3] || 'test-next.html';
// цель побед крепкого игрока в одной игре, %
const TG = { 21: 55, 22: 52, 23: 52, 25: 50, 26: 50, 27: 48, 28: 46, 29: 46, 30: 44, 31: 44, 32: 42, 33: 55, 34: 55, 36: 52, 37: 50, 38: 48, 39: 36,
  // круг 12: на пути 3 соперник растёт вместе с навыками героя (r12-next.js, R12A), поэтому цели матчей 41-60 ниже прежних на 8-20 пунктов;
  // в матчах 49, 53, 56 есть удаление по сценарию
  41: 40, 42: 40, 43: 38, 44: 34, 45: 26, 46: 36, 47: 32, 48: 28, 49: 24, 50: 26, 51: 24, 52: 32, 53: 28, 54: 27, 55: 28, 56: 22, 57: 18, 58: 20, 60: 18 };
const TRAIN = [35, 59];
(async () => {
  const b = await chromium.launch(); const errs = []; const bots = ['solid', 'human', 'ace']; const R = {}; let hung = 0;
  await Promise.all(bots.map(async bot => { const p = await b.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + D + '/' + PAGE); R[bot] = {};
    for (let id = 21; id <= 60; id++) { const a = await p.evaluate(([b, i, n]) => window.__mvp.sim(b, i, n, {}), [bot, id, N]); const n = Math.max(1, a.n); hung += a.hung; R[bot][id] = { win: 100 * a.win / n, you: a.you / n, riv: a.riv / n }; } }));
  console.log('матч  ' + bots.map(x => x.padEnd(18)).join('')); for (let id = 21; id <= 60; id++) console.log(String(id).padEnd(6) + bots.map(x => (Math.round(R[x][id].win) + '% ' + R[x][id].you.toFixed(1) + ':' + R[x][id].riv.toFixed(1)).padEnd(18)).join(''));
  const SL = N < 80 ? 8 : 0; const checks = []; const ck = (name, ok, detail) => checks.push([ok, name, detail]);
  for (const id in TG) ck(`матч ${id}: побед у крепкого игрока около ${TG[id]}% (допуск 13)`, Math.abs(R.solid[id].win - TG[id]) <= 13 + SL, Math.round(R.solid[id].win) + '%');
  const avg = (bot, ids) => ids.reduce((s, i) => s + R[bot][i].win, 0) / ids.length;
  const reg2 = [21, 22, 23, 25, 26, 27, 28, 29, 30, 31, 32], reg3 = [41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54], po3 = [55, 56, 57, 58, 60];
  ck('путь 2: серия 1:3 (матч 39) труднее сезона для крепкого игрока (от 6 пунктов)', R.solid[39].win <= avg('solid', reg2) - 6 + SL, Math.round(R.solid[39].win) + '% против ' + Math.round(avg('solid', reg2)) + '%');
  ck('путь 3: плей-офф труднее сезона для крепкого игрока (от 8 пунктов)', avg('solid', po3) <= avg('solid', reg3) - 8 + SL, Math.round(avg('solid', po3)) + '% против ' + Math.round(avg('solid', reg3)) + '%');
  ck('путь 3: полуфинал и финал (57, 58, 60) не легче первых раундов (55, 56) для крепкого игрока', avg('solid', [57, 58, 60]) <= avg('solid', [55, 56]) + 4 + SL, Math.round(avg('solid', [57, 58, 60])) + '% против ' + Math.round(avg('solid', [55, 56])) + '%');
  ck('путь 3: вторая половина сезона (48-54) не легче первой (41-47) для крепкого игрока', avg('solid', [48, 49, 50, 51, 52, 53, 54]) <= avg('solid', [41, 42, 43, 44, 45, 46, 47]) + 3 + SL, Math.round(avg('solid', [48, 49, 50, 51, 52, 53, 54])) + '% против ' + Math.round(avg('solid', [41, 42, 43, 44, 45, 46, 47])) + '%');
  ck('матч 40 проигран по сюжету у всех ботов', bots.every(x => R[x][40].win <= 5), bots.map(x => Math.round(R[x][40].win)).join('/'));
  ck('тренировочные матчи 35 и 59 выигрываются всегда', TRAIN.every(i => bots.every(x => R[x][i].win >= 99)), '');
  ck('сильный игрок нигде не слабее крепкого', Object.keys(TG).every(i => R.human[i].win >= R.solid[i].win - 6), '');
  ck('отличник нигде не слабее сильного игрока', Object.keys(TG).every(i => R.ace[i].win >= R.human[i].win - 6), '');
  ck('финал третьего пути (матч 60) выигрывается сильным игроком хотя бы в 60% игр', R.human[60].win >= 60 - SL, Math.round(R.human[60].win) + '%');
  ck('соперник забивает отличнику хотя бы 0.5 гола в каждом матче, кроме тренировок и буллитов', Object.keys(TG).every(i => R.ace[i].riv >= 0.5), '');
  ck('ни один матч не завис, ошибок нет', hung === 0 && errs.length === 0, `зависло ${hung}, ошибок ${errs.length}`);
  console.log(''); let fail = 0; for (const [ok, name, detail] of checks) { if (!ok) fail++; console.log((ok ? 'ok   ' : 'FAIL ') + name + (detail ? '  [' + detail + ']' : '')); }
  console.log('\n' + (fail ? `FAIL: не выполнено целей: ${fail} из ${checks.length}` : `PASS: все ${checks.length} целей выполнены`) + `  (по ${N} матчей на ячейку)`); await b.close(); process.exit(fail ? 1 : 0);
})();
