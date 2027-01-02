// Проверка Малого v5.4: node tools/pesochnica/proverka-maloy54.js [страница.html]
// Выбор кадра пакета повторён здесь отдельно (Package.get из playback.py) и сверяется с песочницей на каждом такте двух кругов: лист, место кадра на листе, шайба и её слой.
// Ещё сверка с lead.csv (запись из самого пакета). Со страницей то же самое проверяется по карточкам, которые песочница отдаёт на рисование в браузере.
const fs = require('fs'), path = require('path'), A = path.join(__dirname, '..', '..') + '/', R = A + 'art/maloy-katanie-v54/', MAL = require(A + 'tools/pesochnica/maloy.js');
const order = JSON.parse(fs.readFileSync(R + 'bridges/order.json')), C = JSON.parse(fs.readFileSync(R + 'contacts/blade_contacts_v1.json')), feet = {};
C.frames.forEach(f => { (feet[f.dir] = feet[f.dir] || [])[f.phase - 1] = ['L', 'R'].map(k => f[k].on_ice && !f[k].lift_off ? [...f[k].contact_xy, f[k].preliminary ? 1 : 0] : null); });
const mk = () => MAL({ order, feet, cell: [88, 84, 44, 68], pre: 'm4', oldAx: {} });
// --- логика пакета
const D = ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE'], seq = []; order.phase_ticks.forEach((n, i) => { while (n--) seq.push(i); });
const fl = Math.floor, mod = (a, b) => ((a % b) + b) % b;
function get(sign, t) { const i = seq[t % 32], v = s => D[mod(-sign * fl((s + 12) / 24), 8)], mid = fl(t / 24) * 24 + 12, a = v(mid - 1), b = v(mid);
  for (const pair in order.turns) { const q = pair.split('-'); if (!(q.includes(a) && q.includes(b)) || a === b) continue; const n = order.turns[pair].length + 2, h = fl((n - 1) / 2) + (t - mid) * (q[0] === a ? 1 : -1); if (h > 0 && h < n - 1) { const r = order.turns[pair][h - 1]; return { sheet: 'm4t_' + pair, sx: i * 88, sy: (h - 1) * 84, puck: r.puck_topleft[i], body: r.body, phase: i + 1, pair, h }; } }
  const d = v(t); return { sheet: 'm4b_' + d.toLowerCase(), sx: i * 88, sy: 0, puck: order.base[d][i], body: d, phase: i + 1, pair: '-', h: 0 }; }
const key = e => [e.sheet, e.sx, e.sy, e.puck[0] - 44, e.puck[1] - 68].join();
const LEAD = {}; fs.readFileSync(R + 'lead.csv', 'utf8').trim().split(/\r?\n/).slice(1).forEach(l => { const q = l.split(','); LEAD[q[0] + '|' + q[1]] = q.slice(2, 5).join(); });
let bad = 0;
for (const [m, sign] of [['cw', -1], ['ccw', 1]]) { const X = mk(); X.setMode(m); let b = 0, bl = 0, bb = 0; for (let t = 0; t < 960; t++) { if (t) X.step1(); const d = X.draw(), s = X.state(), e = get(sign, t % 192), go = [d.sheet, d.c[0], d.c[1], d.puck[0], d.puck[1]].join();
    if (go !== key(e) || !d.under || d.c.slice(2).join() !== '88,84,44,68') { if (b++ < 5) console.log(m, t, 'жду', key(e), 'есть', go); } if (s.body !== e.body) bb++;
    if (t < 192 && LEAD[sign + '|' + t] !== [s.phase, s.pair === '-' ? s.body : s.pair, s.step].join()) { if (bl++ < 5) console.log('lead.csv', m, t, LEAD[sign + '|' + t], s.phase, s.pair, s.step); } }
  console.log(m, '5 кругов, тактов 960: расхождений кадра и шайбы', b, ', стороны ног', bb, '; с lead.csv (192 такта)', bl); bad += b + bl + bb; }
// живое управление: за такт не больше 6 строк кольца, соседний поворот по одной
{ const X = mk(); X.setMode('free'); let sd = 1, mx = 0, pu = X.M.u, lag = [], at = -1; const rn = () => (sd = sd * 16807 % 2147483647) / 2147483647; for (let n = 0; n < 200000; n++) { if (rn() < 0.06) X.M.inp = rn() < 0.15 ? null : [(rn() * 2 - 1) * Math.PI, rn()]; const t0 = X.M.tgt; X.step1(); if (X.M.tgt !== t0) at = n; const d = Math.abs(X.M.u - pu); mx = Math.max(mx, Math.min(d, X.RING.length - d)); pu = X.M.u; if (X.M.u === X.NODE[X.M.tgt] && at >= 0) { lag.push(n - at + 1); at = -1; } } console.log('живой ввод, 200000 тактов: шаг не больше', mx, 'строк, поворот завершён максимум за', Math.max(...lag), 'тактов'); }
if (!process.argv[2]) { console.log(bad ? 'ЕСТЬ РАСХОЖДЕНИЯ: ' + bad : 'РАСХОЖДЕНИЙ 0'); process.exit(bad ? 1 : 0); }
(async () => { let pw; try { pw = require('playwright'); } catch (e) { pw = require('/opt/node-tools/node_modules/playwright'); }
  const b = await pw.chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 390, height: 844 } }); let err = 0; p.on('console', m => { if (m.type() === 'error') { err++; console.log(m.text()); } }); p.on('pageerror', e => { err++; console.log(e.message); });
  await p.goto('file://' + path.resolve(process.argv[2])); await p.waitForFunction(() => window.__sb && __sb.Q.fr > 3);
  for (const [m, sign] of [['cw', -1], ['ccw', 1]]) { const L = await p.evaluate(m => { const s = __sb, nm = new Map(Object.keys(s.IM).map(k => [s.IM[k], k])); s.Q.manual = true; s.Q.hero = 'v54'; s.Q.side = ''; s.heroSel(); s.routeSel(m); const out = []; for (let t = 0; t < 192; t++) { if (t) s.step(1 / 32); const c = s.view().cards, P = c[0], B = c[1]; out.push([c.length, P.puck, nm.get(B.im), B.sx, B.sy, P.dx, P.dy, B.sw, B.sh, B.ax, B.ay, P.x === B.x && P.y === B.y, s.ML.M.tick].join()); } return out; }, m);
    let n = 0; L.forEach((g, t) => { const w = ['2', '1', key(get(sign, t)), '88,84,44,68', 'true', t].join(); if (g !== w) { if (n++ < 5) console.log('страница', m, t, 'жду', w, 'есть', g); } }); console.log('страница,', m, 'тактов 192: расхождений', n); bad += n; }
  console.log('ошибок консоли', err); bad += err; await b.close(); console.log(bad ? 'ЕСТЬ РАСХОЖДЕНИЯ: ' + bad : 'РАСХОЖДЕНИЙ 0'); process.exit(bad ? 1 : 0); })();
