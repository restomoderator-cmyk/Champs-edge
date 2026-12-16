// Замер ботами «3 на 3»: node 3na3bots.js [матчей на ступень]. Доля побед по четырём ступеням в режимах А и Б,
// потом тому же боту по очереди запрещают одно действие (пас, бросок с лёта, тычок): если побед столько же, действие ничего не решает.
const R = require('./3na3-next.js'); const N = +process.argv[2] || 150;
const row = (style, mode, no) => { const w = [], x = { sh: 0, g: 0, mate: 0, pass: 0, st: 0, lost: 0, one: 0, oneG: 0, mOne: 0, lamp: 0, sec: 0 }; for (let lv = 0; lv < 4; lv++) { const r = R.sim(N, style, lv, { rnd: R.rng(1000 + lv * 77 + (mode === 'B' ? 5 : 0)), mode, no }); w.push(Math.round(r.wins / N * 100)); x.sh += r.shots; x.g += r.goals; x.mate += r.mate; x.pass += r.passes; x.st += r.steals; x.lost += r.lost; x.one += r.onet; x.oneG += r.oneGoals; x.mOne += r.mateOne; x.lamp += r.lamp + r.gold; x.sec += r.sec; }
  const k = 4 * N, f = v => (v / k).toFixed(1); return w.join(' / ') + '   | на матч: бросков ' + f(x.sh) + ', голов игрока ' + f(x.g) + ', голов партнёров ' + f(x.mate) + ', пасов ' + f(x.pass) + ', отборов ' + f(x.st) + ', потерь ' + f(x.lost) + ', с лёта сам ' + f(x.one) + ', с лёта партнёр ' + f(x.mOne) + ', голов с лёта ' + f(x.oneG) + ', по фонарю ' + Math.round(x.lamp / k * 100) + '%, длина ' + Math.round(x.sec / k) + ' с'; };
console.log('Матчей на ступень: ' + N + '. Победы, %: свой двор / соседи / старшие / дворники');
for (const style of ['good', 'mid']) for (const mode of ['A', 'B']) {
  console.log('\n' + (style === 'good' ? 'ХОРОШИЙ' : 'СРЕДНИЙ') + ' бот, режим ' + (mode === 'A' ? 'А (вся тройка)' : 'Б (только герой)'));
  console.log('  всё умеет:        ' + row(style, mode));
  console.log('  не пасует:        ' + row(style, mode, { pass: 1 }));
  if (style === 'good') { console.log('  не бьёт с лёта:   ' + row(style, mode, { one: 1 })); console.log('  не тычет клюшкой: ' + row(style, mode, { poke: 1 })); }
}
console.log('\nстоит на месте (idle), режим А: ' + row('idle', 'A') + '\nстоит на месте (idle), режим Б: ' + row('idle', 'B'));
