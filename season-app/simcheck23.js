// Проверка баланса путей 2 и 3 (матчи 21-60): node simcheck23.js [матчей на ячейку] [страница].
// Цели владельца: сильный игрок 70-80% побед в рядовых матчах каждого пути, новичок 20-30% в рядовых, не ноль в плей-офф;
// крепкий игрок около половины в сезоне и заметно ниже в плей-офф; порядок отличник >= сильный >= крепкий >= новичок; счёт как в хоккее.
// Быстрый режим (меньше 80 матчей на ячейку): допуски шире (8 пунктов по одному матчу, 3 по средним), годится только для подбора цифр.
const { chromium } = require('playwright'); const D = __dirname; const N = +process.argv[2] || 240; const PAGE = process.argv[3] || 'test-next.html';
// цель побед крепкого игрока в одной игре, %
const TG = { 21: 52, 22: 50, 23: 50, 25: 48, 26: 48, 27: 46, 28: 44, 29: 44, 30: 42, 31: 42, 32: 40, 33: 52, 34: 52, 36: 50, 37: 48, 38: 46, 39: 36,
  41: 52, 42: 50, 43: 50, 44: 48, 45: 48, 46: 46, 47: 46, 48: 44, 49: 44, 50: 42, 51: 42, 52: 42, 53: 40, 54: 40, 55: 38, 56: 35, 57: 32, 58: 32, 60: 32 };
const TRAIN = [35, 59], MUST = [39, 58, 60];
(async () => {
  const b = await chromium.launch(); const errs = []; const bots = ['solid', 'human', 'ace', 'novice', 'easy']; const R = {}; let hung = 0;
  await Promise.all(bots.map(async bot => { const p = await b.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + D + '/' + PAGE); R[bot] = {};
    for (const id of bot === 'easy' ? MUST : Array.from({ length: 40 }, (_, i) => 21 + i)) { const a = await p.evaluate(([b, i, n, c]) => window.__mvp.sim(b, i, n, c), [bot === 'easy' ? 'novice' : bot, id, N, bot === 'easy' ? { mode: 'easy' } : {}]); const n = Math.max(1, a.n); hung += a.hung; R[bot][id] = { win: 100 * a.win / n, you: a.you / n, riv: a.riv / n }; } }));
  const main = ['ace', 'human', 'solid', 'novice'];
  console.log('матч  ' + main.map(x => x.padEnd(18)).join('')); for (let id = 21; id <= 60; id++) console.log(String(id).padEnd(6) + main.map(x => (Math.round(R[x][id].win) + '% ' + R[x][id].you.toFixed(1) + ':' + R[x][id].riv.toFixed(1)).padEnd(18)).join(''));
  const SL = N < 80 ? 8 : 0, SA = N < 80 ? 3 : 0; const checks = []; const ck = (name, ok, detail) => checks.push([ok, name, detail]);
  for (const id in TG) ck(`матч ${id}: побед у крепкого игрока около ${TG[id]}% (допуск 13)`, Math.abs(R.solid[id].win - TG[id]) <= 13 + SL, Math.round(R.solid[id].win) + '%');
  const avg = (bot, ids, f) => ids.reduce((s, i) => s + (f ? f(R[bot][i]) : R[bot][i].win), 0) / ids.length; const pc = x => Math.round(x) + '%';
  // рядовые матчи: всё, кроме плей-офф, обязательных побед, буллитов (24), сюжетного поражения (40) и тренировок
  const reg2 = [21, 22, 23, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 36, 38], reg3 = [41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54], po2 = [37, 39], po3 = [55, 56, 57, 58, 60], all = Object.keys(TG).map(Number);
  ck('путь 2: серия 1:3 (матч 39) труднее сезона для крепкого игрока (от 6 пунктов)', R.solid[39].win <= avg('solid', reg2) - 6 + SL, pc(R.solid[39].win) + ' против ' + pc(avg('solid', reg2)));
  ck('путь 3: плей-офф труднее сезона для крепкого игрока (от 8 пунктов)', avg('solid', po3) <= avg('solid', reg3) - 8 + SL, pc(avg('solid', po3)) + ' против ' + pc(avg('solid', reg3)));
  ck('путь 3: полуфинал и финал (57, 58, 60) не легче первых раундов (55, 56) для крепкого игрока', avg('solid', [57, 58, 60]) <= avg('solid', [55, 56]) + 4 + SL, pc(avg('solid', [57, 58, 60])) + ' против ' + pc(avg('solid', [55, 56])));
  ck('путь 3: вторая половина сезона (48-54) не легче первой (41-47) для крепкого игрока', avg('solid', [48, 49, 50, 51, 52, 53, 54]) <= avg('solid', [41, 42, 43, 44, 45, 46, 47]) + 3 + SL, pc(avg('solid', [48, 49, 50, 51, 52, 53, 54])) + ' против ' + pc(avg('solid', [41, 42, 43, 44, 45, 46, 47])));
  ck('матч 40 проигран по сюжету у всех ботов', main.every(x => R[x][40].win <= 5), main.map(x => Math.round(R[x][40].win)).join('/'));
  ck('тренировочные матчи 35 и 59 выигрываются всегда (кроме новичка)', TRAIN.every(i => ['solid', 'human', 'ace'].every(x => R[x][i].win >= 99)), '');
  // сильный игрок: 70-80% в среднем по рядовым матчам каждого пути, отдельный матч 55-90%
  ck('путь 2: сильный игрок выигрывает 70-80% рядовых матчей в среднем', avg('human', reg2) >= 70 - SA && avg('human', reg2) <= 80 + SA, pc(avg('human', reg2)));
  ck('путь 3: сильный игрок выигрывает 70-80% рядовых матчей в среднем', avg('human', reg3) >= 70 - SA && avg('human', reg3) <= 80 + SA, pc(avg('human', reg3)));
  ck('сильный игрок в каждом матче выигрывает от 50 до 92%', all.every(i => R.human[i].win >= 50 - SL && R.human[i].win <= 92 + SL), all.filter(i => R.human[i].win < 50 - SL || R.human[i].win > 92 + SL).map(i => i + ':' + pc(R.human[i].win)).join(' '));
  ck('обязательные матчи 39, 58, 60: сильный игрок выигрывает 50-75% (нижний край)', MUST.every(i => R.human[i].win >= 50 - SL && R.human[i].win <= 75 + SL), MUST.map(i => pc(R.human[i].win)).join('/'));
  ck('отличник: в среднем 82-95% побед, не 100% везде', avg('ace', all) >= 82 - SA && avg('ace', all) <= 95 + SA, pc(avg('ace', all)));
  // новичок: 20-30% в рядовых матчах, не ноль в плей-офф
  ck('путь 2: новичок выигрывает 20-30% рядовых матчей в среднем', avg('novice', reg2) >= 20 - SA && avg('novice', reg2) <= 30 + SA, pc(avg('novice', reg2)));
  ck('путь 3: новичок выигрывает 20-30% рядовых матчей в среднем', avg('novice', reg3) >= 20 - SA && avg('novice', reg3) <= 30 + SA, pc(avg('novice', reg3)));
  ck('новичок в плей-офф обоих путей выигрывает в среднем от 8%', avg('novice', po2.concat(po3)) >= 8 - SA, pc(avg('novice', po2.concat(po3))));
  ck('новичок в каждом матче плей-офф, кроме финала 60, выигрывает от 5%', po2.concat(po3).filter(i => i !== 60).every(i => R.novice[i].win >= 5 - SL / 2), po2.concat(po3).map(i => i + ':' + pc(R.novice[i].win)).join(' '));
  ck('«смена полегче»: новичок выигрывает обязательные матчи 39 и 58 в 35-55% игр', [39, 58].every(i => R.easy[i].win >= 35 - SL && R.easy[i].win <= 55 + SL), [39, 58].map(i => pc(R.easy[i].win)).join('/'));
  ck('«смена полегче»: новичок выигрывает финал 60 хотя бы в 25% игр (сам он там не забивает: вратаря пробивает только холодная голова)', R.easy[60].win >= 25 - SL, pc(R.easy[60].win));
  // порядок ботов в каждом матче
  ck('сильный игрок нигде не слабее крепкого', all.every(i => R.human[i].win >= R.solid[i].win - 6 - SL), '');
  ck('отличник нигде не слабее сильного игрока', all.every(i => R.ace[i].win >= R.human[i].win - 6 - SL), '');
  ck('крепкий игрок нигде не слабее новичка', all.every(i => R.solid[i].win >= R.novice[i].win - 6 - SL), '');
  // счёт как в хоккее
  const tot = (bot, ids) => avg(bot, ids, r => r.you + r.riv);
  ck('крепкий игрок: в среднем 7-9.5 гола за матч на двоих', tot('solid', all) >= 7 && tot('solid', all) <= 9.5, tot('solid', all).toFixed(1));
  ck('отличник: в среднем не больше 12 голов за матч на двоих, ни в одном матче не больше 13', tot('ace', all) <= 12 && all.every(i => R.ace[i].you + R.ace[i].riv <= 13), tot('ace', all).toFixed(1));
  ck('соперник забивает отличнику хотя бы 0.5 гола в каждом матче, кроме тренировок и буллитов', all.every(i => R.ace[i].riv >= 0.5), '');
  ck('ни один матч не завис, ошибок нет', hung === 0 && errs.length === 0, `зависло ${hung}, ошибок ${errs.length}`);
  console.log('«смена полегче», новичок: ' + MUST.map(i => i + ': ' + pc(R.easy[i].win) + ' (' + R.easy[i].you.toFixed(1) + ':' + R.easy[i].riv.toFixed(1) + ')').join(', '));
  console.log(''); let fail = 0; for (const [ok, name, detail] of checks) { if (!ok) fail++; console.log((ok ? 'ok   ' : 'FAIL ') + name + (detail ? '  [' + detail + ']' : '')); }
  console.log('\n' + (fail ? `FAIL: не выполнено целей: ${fail} из ${checks.length}` : `PASS: все ${checks.length} целей выполнены`) + `  (по ${N} матчей на ячейку)`); await b.close(); process.exit(fail ? 1 : 0);
})();
