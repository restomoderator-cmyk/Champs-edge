// Замер ботами «3 на 3»: node 3na3bots.js [матчей на ступень]. Доля побед по четырём ступеням в режимах А и Б,
// потом тому же боту по очереди запрещают одно действие (пас, бросок с лёта, тычок): если побед столько же, действие ничего не решает.
// Круг 5: строка «без рывков» (бот не делает ни одного рывка) и бот-хулиган (thug: играет как хороший, но толкает любого рядом, как только рывок готов, и клюшкой не тычет).
// Хулиган не должен выигрывать чаще хорошего: двор отдаёт шайбу сопернику («Э, без грубостей!»).
const R = require(process.env.R3_ENGINE || './3na3-next.js'); const N = +process.argv[2] || 150;
const RK = ['dash', 'shove', 'bank', 'spin', 'slide', 'trip', 'tow', 'hat', 'snowf', 'shield', 'pile', 'boots', 'rivRough', 'warn0', 'foul0', 'warn1', 'foul1'], RN = ['рывков', 'толчков', 'в сугроб', 'вертушек', 'подкатов', 'подножек', 'прицепов', 'шапок на глаза', 'снега в лицо', 'сбитых щитов', 'куч', 'замеченных валенок', 'рывков соперника', '«полегче» нам', 'шайбу отняли у нас', '«полегче» им', 'шайбу отдали нам'];
const rough = {};
const row = (style, mode, no) => { const w = [], x = { sh: 0, g: 0, mate: 0, pass: 0, st: 0, lost: 0, one: 0, oneG: 0, mOne: 0, lamp: 0, sec: 0 }, rg = {}; for (let lv = 0; lv < 4; lv++) { const r = R.sim(N, style, lv, { rnd: R.rng(1000 + lv * 77 + (mode === 'B' ? 5 : 0)), mode, no }); w.push(Math.round(r.wins / N * 100)); x.sh += r.shots; x.g += r.goals; x.mate += r.mate; x.pass += r.passes; x.st += r.steals; x.lost += r.lost; x.one += r.onet; x.oneG += r.oneGoals; x.mOne += r.mateOne; x.lamp += r.lamp + r.gold; x.sec += r.sec; x.pOk = (x.pOk || 0) + r.passOk; x.pCut = (x.pCut || 0) + r.passCut; x.pO = (x.pO || 0) + r.pOpen; x.pOO = (x.pOO || 0) + r.pOpenOk; RK.forEach(k => rg[k] = (rg[k] || 0) + r[k]); }
  rough[style + mode + (no ? Object.keys(no).join('') : '')] = RK.map((k, i) => RN[i] + ' ' + (rg[k] / 4 / N).toFixed(1)).join(', ');
  const k = 4 * N, f = v => (v / k).toFixed(1); return w.join(' / ') + '   | на матч: бросков ' + f(x.sh) + ', голов игрока ' + f(x.g) + ', голов партнёров ' + f(x.mate) + ', пасов ' + f(x.pass) + ' (дошло ' + Math.round(x.pOk / Math.max(1, x.pass) * 100) + '%, перехвачено ' + Math.round(x.pCut / Math.max(1, x.pass) * 100) + '%, открытому дошло ' + Math.round(x.pOO / Math.max(1, x.pO) * 100) + '%)' + ', отборов ' + f(x.st) + ', потерь ' + f(x.lost) + ', с лёта сам ' + f(x.one) + ', с лёта партнёр ' + f(x.mOne) + ', голов с лёта ' + f(x.oneG) + ', по фонарю ' + Math.round(x.lamp / k * 100) + '%, длина ' + Math.round(x.sec / k) + ' с'; };
console.log('Матчей на ступень: ' + N + '. Победы, %: свой двор / соседи / старшие / дворники');
for (const style of ['good', 'mid']) for (const mode of ['A', 'B']) {
  console.log('\n' + (style === 'good' ? 'ХОРОШИЙ' : 'СРЕДНИЙ') + ' бот, режим ' + (mode === 'A' ? 'А (вся тройка)' : 'Б (только герой)'));
  console.log('  всё умеет:        ' + row(style, mode));
  console.log('  не пасует:        ' + row(style, mode, { pass: 1 }));
  console.log('  без рывков:       ' + row(style, mode, { dash: 1 }));
  if (style === 'good') { console.log('  не бьёт с лёта:   ' + row(style, mode, { one: 1 })); console.log('  не тычет клюшкой: ' + row(style, mode, { poke: 1 })); }
}
console.log('\nХУЛИГАН (thug), режим А: ' + row('thug', 'A') + '\nХУЛИГАН (thug), режим Б: ' + row('thug', 'B'));
console.log('\nстоит на месте (idle), режим А: ' + row('idle', 'A') + '\nстоит на месте (idle), режим Б: ' + row('idle', 'B'));

console.log('\nРубилово на матч (среднее по четырём ступеням):'); for (const k of ['goodA', 'midA', 'thugA', 'goodB', 'midB', 'idleA']) console.log('  ' + k + ': ' + rough[k]);
