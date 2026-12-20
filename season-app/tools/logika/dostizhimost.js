// Достижимость веток «Сезона» по коду, без прогонов: перебор всех сочетаний решений (с учётом событий, которые код
// делает сам), пределы переменных к нужной точке и проверка условий концовок и вариантов сцен.
// Запуск: node tools/logika/dostizhimost.js <папка вывода razbor.js> [check-next.js]
// Берёт решения и их последствия из resheniya.json (razbor.js), таблицу черт характера из char-next.js,
// шкалы пути Деда из DSTORY (ded-next.js). События вне решений (зеркало после 35 и 36, сброс славы после 36,
// черта за правду в 39, возврат черт в защите в 40, правило «каждый второй молчаливый поступок» у Деда) записаны ниже с местом в коде.
'use strict';
const fs = require('fs'), path = require('path');
const APP = path.resolve(__dirname, '..', '..');
const IN = process.argv[2] || path.join(__dirname, 'vyvod');
const D = JSON.parse(fs.readFileSync(path.join(IN, 'resheniya.json'), 'utf8'));
const out = []; const say = (...a) => out.push(a.join(' '));

// ---------- решения по порядку игры ----------
// [матч, ключ, кусок вопроса для однозначности]. Перекрытые решения (evening «Завтра сильный соперник», fix, mate из двух вариантов, tempo) не входят: игрок их не видит.
const ORDER = [
  [2, 'after_goal'], [3, 'phone'], [5, 'coach'], [6, 'ritual'], [8, 'ask'], [11, 'partner'], [13, 'truth'], [14, 'evening', /Аня ждёт/], [16, 'mate', /^Штанга отдал/], [20, 'last', /Последняя атака/],
  [21, 'routine'], [23, 'shoot'], [24, 'look'], [24, 'anya'], [25, 'bus'], [26, 'anger'], [27, 'nick'], [28, 'who'], [29, 'gala'], [30, 'slump'], [32, 'press'], [32, 'king'], [33, 'down'],
  [35, 'call'], [36, 'kep'], [38, 'come'], [38, 'promise'], [39, 'vouch'], [39, 'truth2'], [40, 'back'],
  [41, 'tell'], [43, 'body'], [44, 'teach'], [45, 'poster'], [46, 'pace'], [48, 'letter'], [50, 'stand'], [52, 'bench'], [53, 'cover'], [55, 'hands'], [56, 'minute'], [57, 'last', /Малой/], [58, 'six']];
// варианты решений, которые razbor.js не раскрыл (собираются функцией): берём из кода вручную
const MANUAL = {
  ritual: [{ label: 'ОДНА И ТА ЖЕ РАЗМИНКА', vals: ['Дисциплина', 'Трудолюбие'], eff: [] }, { label: 'НАУШНИКИ И ТИШИНА', vals: ['Спокойствие', 'Радость игры'], eff: [] }, { label: 'ТРИ МЕДЛЕННЫХ ВЫДОХА У БОРТА', vals: ['Смирение', 'Упорство'], eff: [] }],
  // TRUTH39 (paths-next.js:630): вариант 1 зажигает черту сразу или с выходом на лёд (lit39, pxStart)
  truth2: [{ label: '«В ТОМ МАТЧЕ ВИНОВАТ БЫЛ Я. КЭП ВСТАЛ ЗА МЕНЯ»', vals: ['Честность', 'Ответственность', 'Смелость', 'Смирение'], eff: ['S.room +1', 'зеркало: черта загорается (litL)'] }, { label: '«ОДНА СМЕНА. ПОТОМ СЛЕДУЮЩАЯ»', vals: ['Спокойствие', 'Дисциплина', 'Верность команде'], eff: [] }, { label: 'МОЛЧУ: Я ТУТ НИКТО', vals: [], eff: ['S.room -1'] }]
};
const SEQ = ORDER.map(([mid, key, re]) => {
  const c = D.filter(d => d.key === key && (!re || re.test(d.q)) && (String(d.mid) === String(mid) || /NID|m9|m\.id|id|в матче/.test(String(d.mid))));
  let d = c.find(x => String(x.mid) === String(mid)) || c[0];
  const opts = MANUAL[key] || (d && d.opts);
  if (!opts || !opts.length || /^\{/.test(opts[0].label)) throw new Error('нет решения ' + mid + ':' + key);
  return { mid, key, at: d ? d.at : '?', opts: opts.map(o => ({ label: o.label, vals: o.vals, fx: parseEff(o.eff || []) })) };
});
function parseEff(eff) {
  const fx = {};
  for (const e of eff) {
    let m;
    if ((m = e.match(/gloryAdd\((\d)/))) fx.glory = (fx.glory || 0) + +m[1];
    if (/черта тускнеет/.test(e)) fx.mir = (fx.mir || 0) - 1;
    if (/черта загорается/.test(e)) fx.mir = (fx.mir || 0) + 1;
    for (const v of ['trust', 'room', 'form']) { if (new RegExp('S\\.' + v + ' = Math\\.min\\(3|S\\.' + v + ' \\+1').test(e)) fx[v] = 1; if (new RegExp('S\\.' + v + ' = Math\\.max\\(0|S\\.' + v + ' -1').test(e)) fx[v] = -1; }
    if (/P2\(\)\.anya = 1/.test(e)) fx.anyaSet = 1;
    if (/P2\(\)\.anya\+\+/.test(e)) fx.anya = 1;
    if (/P3\(\)\.mal\+\+/.test(e)) fx.mal = (fx.mal || 0) + 1;
    if (/P3\(\)\.mal = Math\.max/.test(e)) fx.mal = (fx.mal || 0) - 1;
    if (/^m43L/.test(e)) fx.m43L = 1;
    if ((m = e.match(/^P[23]\(\)\.(\w+) = (.+)$/)) && !/^(mal|anya)$/.test(m[1])) { fx.set = fx.set || {}; fx.set[m[1]] = m[2].replace(/'/g, ''); }
  }
  return fx;
}

// ---------- характер: таблица черт из char-next.js ----------
const CHV = {}; { const s = fs.readFileSync(path.join(APP, 'char-next.js'), 'utf8'); const m = s.match(/var CHV = \{([^}]+)\}/); m[1].replace(/'([^']+)': '(\w)'/g, (z, v, k) => { CHV[v] = k; }); }
function chrOf(vals) { const n = { c: 0, m: 0, b: 0 }; vals.forEach(v => { if (CHV[v]) n[CHV[v]]++; }); const best = Math.max(n.c, n.m, n.b); if (!best) return []; return ['c', 'm', 'b'].filter(k => n[k] === best); }
function chrNow(st) { const t = st.c + st.m + st.b; if (t < 18) return null; const a = [['c', st.c], ['m', st.m], ['b', st.b]].sort((x, y) => y[1] - x[1]); return a[0][1] >= a[1][1] + 6 ? a[0][0] : st.K; }
const CHN = { c: 'Капитан', m: 'Мастер', b: 'Боец', null: 'не сложился' };
// чекпоинты сцен характера: после каких решений смотрится сцена (сцена после матча идёт после решения после матча)
const CHK = { 7: 'после матча 7 (7k/7m/7f)', 12: 'после матча 12', 17: 'после матча 17', 20: 'после матча 20 (20k/20m/20f/20n)', 24: 'после матча 24 (24k/24m/24f)', 36: 'после матча 36', 46: 'после матча 46', 54: 'после матча 54' };
{
  let S = new Map([['0,0,0,', { c: 0, m: 0, b: 0, K: null }]]); const seen = {}; let i = 0;
  const lastBefore = cp => SEQ.filter(d => d.mid <= cp).length;
  const cps = Object.keys(CHK).map(Number);
  for (const cp of cps) {
    for (; i < lastBefore(cp); i++) {
      const d = SEQ[i], N = new Map();
      for (const st of S.values()) for (const o of d.opts) {
        const ks = chrOf(o.vals); const q = { c: st.c, m: st.m, b: st.b, K: st.K };
        if (ks.length) { ks.forEach(k => { q[k] += 6 / ks.length; }); const now = chrNow(q); if (now) q.K = now; }
        const key = [q.c, q.m, q.b, q.K].join(','); if (!N.has(key)) N.set(key, q);
      }
      S = N;
    }
    const can = new Set(); for (const st of S.values()) can.add(String(chrNow(st)));
    seen[cp] = can;
  }
  say('== ХАРАКТЕР (S.chr, chrNow): какой характер может стоять к сцене характера ==');
  say('Очко за решение делится между характерами, к которым тянут черты варианта (CHV, char-next.js:9). Характер есть, когда очков ≥ 3 и лидер впереди на 1; сложившийся держится, пока другой не выйдет вперёд (S.chrK).');
  for (const cp of cps) say('  ' + CHK[cp] + ': ' + ['c', 'm', 'b', 'null'].map(k => CHN[k] + (seen[cp].has(k) ? ' да' : ' НЕТ')).join(', '));
  say('  Вывод: сцены всех трёх характеров достижимы в каждой точке, если стоит «да». 20n («характер не сложился») достижима, только если в строке матча 20 у «не сложился» стоит «да».');
  say('');
}

// ---------- путь 2: слава, зеркало, Аня ----------
{
  // состояние: g слава 0..5, lit горящих черт 0..3, a счётчик Ани, k остался у Короля, back, vouch, kep
  const P2SEQ = SEQ.filter(d => d.mid >= 21 && d.mid <= 40);
  let S = new Map([['0,3,0', { g: 0, lit: 3, a: 0, gmax: 0, flags: {} }]]);
  const trace = [];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function ev(st, mid) {
    // события по коду: paths-next.js fin2 матча 35 (mirLit), 36 (слава 0 и mirLit); pxStart 39 (lit39, учтено в truth2)
    if (mid === 35) st.lit = Math.min(3, st.lit + 1);
    if (mid === 36) { st.g = 0; st.lit = Math.min(3, st.lit + 1); }
  }
  let last = 20; const fired = {};
  const snap = (label) => { const g = new Set(), l = new Set(), a = new Set(); for (const s of S.values()) { g.add(s.g); l.add(s.lit); a.add(s.a); } trace.push(label + ': слава ' + range(g) + ', горит черт ' + range(l) + ', счётчик Ани ' + range(a)); };
  for (const d of P2SEQ) {
    // события матча X (fin2 в pxAfter) идут после всех решений матча X, до решений следующих матчей
    if (d.mid !== last) { for (let m = last; m < d.mid; m++) { if ((m === 35 || m === 36) && !fired[m]) { fired[m] = 1; const N = new Map(); for (const s of S.values()) { const q = JSON.parse(JSON.stringify(s)); ev(q, m); N.set(JSON.stringify(q), q); } S = N; } } last = d.mid; }
    const N = new Map();
    for (const st of S.values()) d.opts.forEach((o, oi) => {
      const q = JSON.parse(JSON.stringify(st)), f = o.fx;
      if (f.glory) q.g = clamp(q.g + f.glory, 0, 5);
      if (f.mir < 0 && q.lit > 0) q.lit--; if (f.mir > 0 && q.lit < 3) q.lit++;
      if (f.anyaSet) q.a = 1; if (f.anya) q.a++;
      if (f.set) for (const k in f.set) q.flags[k] = f.set[k];
      q.gmax = Math.max(q.gmax, q.g);
      if (d.mid === 40 && f.set && f.set.back === '1') { for (let r = 0; r <= 3 - q.lit; r++) { const z = JSON.parse(JSON.stringify(q)); z.lit += r; N.set(JSON.stringify(z), z); } return; }
      N.set(JSON.stringify(q), q);
    });
    S = N;
    if (d.mid === 32 && d.key === 'king') { const why = {}; for (const q of S.values()) { const w = q.flags.mic === '2' ? 'mic (слова про партнёров)' : q.g >= 3 ? 'glory (слава ≥ 3)' : 'sys (вам с Королём тесно)'; why[w] = 1; } trace.push('причина ссылки вниз в 33 (pxDownWhy, paths-next.js:781), возможны: ' + Object.keys(why).join(', ') + (why['sys (вам с Королём тесно)'] ? '' : '; вариант sys НЕДОСТИЖИМ')); }
    if (d.mid === 24 && d.key === 'anya' || d.mid === 28 || d.mid === 32 && d.key === 'king' || d.mid === 36 || d.mid === 39 && d.key === 'truth2' || d.mid === 40) snap('после решения ' + d.mid + ':' + d.key);
  }
  say('== ПУТЬ 2: пределы переменных по ходу пути ==');
  trace.forEach(t => say('  ' + t));
  const ends = {};
  for (const s of S.values()) {
    const a = s.a, n = s.lit;
    const k40 = a >= 3 ? (n ? '40c: Аня у входа, «будто что-то нашёл»' : '40c: Аня у входа, «будто что-то ищешь»') : a >= 1 ? (n ? '40c: сообщение «Сегодня я тебя узнала»' : '40c: сообщение «До конца»') : '40c: у входа никого, «Я это заслужил»';
    ends[k40] = (ends[k40] || 0) + 1;
    const kE = 'итог пути 2: ' + (n === 3 ? '«ушёл тем, кем вышел» (горят 3)' : n ? '«часть себя вернул» (горят 1–2)' : '«себя пока не нашёл» (горит 0)');
    ends[kE] = (ends[kE] || 0) + 1;
    const k60 = '60c (путь 3): ' + (a >= 3 ? 'Аня у входа, статья «Он растил разных»' : 'Ани нет, статья утром и приглашение в Ледогорск');
    ends[k60] = (ends[k60] || 0) + 1;
  }
  say('');
  say('== ПУТЬ 2: концовки, которые можно набрать решениями (число различимых состояний, ведущих к ним) ==');
  Object.keys(ends).sort().forEach(k => say('  ' + k + ': ' + ends[k]));
  let gmax = 0; for (const s of S.values()) gmax = Math.max(gmax, s.gmax);
  say('  Наибольшая слава за путь: ' + gmax + ' из 5 (подарков славы до 5: по одному после матча 21–32, кроме нижних).');
  say('  Слава после матча 36 всегда 0, и решений со славой после 36 нет: в блокноте Деда (матч 59) условие p.g >= 4 всегда ложно, запись «Обложка, автобусы, эфир» приходит только через ответ «ЭФИР» в 23.');
  say('');
}

// ---------- путь 3: доверие Малого ----------
{
  const P3SEQ = SEQ.filter(d => d.mid >= 41);
  let S = new Map([['0,0', { mal: 0, m43: 0, flags: {} }]]); const trace = [];
  for (const d of P3SEQ) {
    const N = new Map();
    for (const st of S.values()) for (const o of d.opts) {
      const q = JSON.parse(JSON.stringify(st)), f = o.fx;
      if (f.set) for (const k in f.set) q.flags[k] = f.set[k];
      if (f.set && f.set.m43 === '1') q.m43 = 1;
      if (f.m43L && q.m43) { q.m43 = 0; q.mal++; }
      if (f.mal) q.mal = Math.max(0, q.mal + (f.m43L ? f.mal - 0 : f.mal));
      N.set(JSON.stringify(q), q);
    }
    S = N;
    const lv = new Set(); for (const s of S.values()) lv.add(Math.min(5, s.mal + s.m43));
    trace.push('после решения ' + d.mid + ':' + d.key + ': доверие Малого (malLv) ' + range(lv));
  }
  say('== ПУТЬ 3: доверие Малого malLv = min(5, mal + m43) ==');
  trace.forEach(t => say('  ' + t));
  const fin = {}; for (const s of S.values()) { const ml = Math.min(5, s.mal + s.m43); const k = 'итог пути 3, Малой: ' + (ml >= 5 ? '«Дальше я сам. Но вы смотрите» (≥5)' : ml >= 2 ? '«Я понял не всё… запомнил всё» (2–4)' : '«искал глазами трибуны» (0–1)'); fin[k] = (fin[k] || 0) + 1;
    const kc = s.flags.cap === '1' ? (s.flags.stood === '1' ? 'слово капитана сдержано (cap и stood)' : 'слово капитана за тобой (cap без stood)') : 'строки про слово капитана нет (cap не дан)'; fin[kc] = (fin[kc] || 0) + 1; }
  Object.keys(fin).sort().forEach(k => say('  ' + k + ': ' + fin[k]));
  say('');
}

// ---------- путь Деда: шкала мальчика ----------
{
  const code = fs.readFileSync(process.argv[3] || path.join(APP, 'check-next.js'), 'utf8');
  const A = ['/opt/node-tools/node_modules/acorn', 'acorn'].map(p => { try { return require(p); } catch (e) { return null; } }).find(Boolean);
  const ast = A.parse(code, { ecmaVersion: 2022, allowReturnOutsideFunction: true });
  let ds = null;
  (function w(n) { if (!n || ds) return; if (n.type === 'VariableDeclarator' && n.id.name === 'DSTORY') { ds = n.init; return; } for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach(x => x && typeof x.type === 'string' && w(x)); else if (v && typeof v.type === 'string') w(v); } })(ast);
  const prop = (o, k) => (o.properties.find(p => p.key && (p.key.name === k)) || {}).value;
  say('== ПУТЬ ДЕДА: шкала мальчика (0..6, старт 5), концовка st.fin[lv <= 1 ? 0 : lv < 5 ? 1 : 2] (ded-next.js:278) ==');
  say('  Решение: o[1] (+1, −1 или 0); молчаливый поступок (o[2]) каждый второй раз даёт −1 (dedsPick). После игры: 3 звезды −1, голова кипела ≥ 10 с +1, иначе 0 (dedsEnd).');
  for (const st of ds.elements) {
    const nick = prop(st, 'nick').value, steps = prop(st, 'steps').elements.map(s => prop(s, 'o').elements.map(o => ({ dl: o.elements[1].type === 'UnaryExpression' ? -o.elements[1].argument.value : o.elements[1].value, sil: !(o.elements[2].type === 'Literal' && o.elements[2].value === null) })));
    let S = new Set(['5|0']); // lv|сколько молчаливых
    for (const opts of steps) { const N = new Set(); for (const s of S) { const [lv, ns] = s.split('|').map(Number); opts.forEach((o, i) => { let dl = o.dl, n2 = ns; if (!dl && o.sil) { if (ns % 2 === 1) dl = -1; } if (i === 2) n2 = ns + 1; const l1 = Math.max(0, Math.min(6, lv + dl)); for (const m of [-1, 0, 1]) N.add(Math.max(0, Math.min(6, l1 + m)) + '|' + n2); }); } S = N; }
    const lv = new Set([...S].map(s => +s.split('|')[0]));
    const f = new Set([...lv].map(l => l <= 1 ? 0 : l < 5 ? 1 : 2));
    say('  ' + nick + ': шкала в конце ' + range(lv) + '; концовки fin[0] ' + (f.has(0) ? 'да' : 'НЕТ') + ', fin[1] ' + (f.has(1) ? 'да' : 'НЕТ') + ', fin[2] ' + (f.has(2) ? 'да' : 'НЕТ'));
  }
  say('');
}
function range(set) { const a = [...set].sort((x, y) => x - y); return a.length ? (a[0] === a[a.length - 1] ? String(a[0]) : a[0] + '..' + a[a.length - 1]) + (a.length > 1 && a.length < a[a.length - 1] - a[0] + 1 ? ' (бывает: ' + a.join(', ') + ')' : '') : '—'; }

// ---------- сводка по решениям ----------
say('== РЕШЕНИЯ В ПЕРЕБОРЕ ==');
SEQ.forEach(d => say('  ' + d.mid + ':' + d.key + ' (' + d.at + '): ' + d.opts.map(o => o.label + (Object.keys(o.fx).length ? ' [' + JSON.stringify(o.fx).replace(/"/g, '') + ']' : '')).join(' | ')));

// ---------- проверка условий реплик, которые ссылаются на выбор в решении ----------
{
  const R = JSON.parse(fs.readFileSync(path.join(IN, 'repliki.json'), 'utf8'));
  const byKey = {}; for (const d of SEQ) { (byKey[d.key] = byKey[d.key] || []).push(d); }
  const byMK = {}; for (const d of SEQ) byMK[d.mid + ':' + d.key] = d;
  const bad = [], ok = new Set();
  for (const r of R) {
    const conds = r.cond.join(' && '), vars = r.vars || {};
    let m; const reHas = /(?:has\((\w+), |(\w+)\.indexOf\()'([^']+)'\)/g;
    while ((m = reHas.exec(conds))) {
      const v = m[1] || m[2], w = m[3], def = vars[v] || '';
      const mk = (def.match(/(?:dec|d)\('(\d+:\w+)'\)/) || [])[1]; if (!mk) continue;
      const d = byMK[mk]; const tag = mk + ' «' + w + '»';
      if (!d) { bad.push(tag + ': решения ' + mk + ' нет в игре (' + r.at + ')'); continue; }
      if (!d.opts.some(o => o.label.indexOf(w) >= 0)) bad.push(tag + ': ни один вариант не содержит это слово (' + r.at + ')'); else ok.add(tag);
    }
    const reDI = /(?:DI\('(\w+)'\)|\(S\.di \|\| \{\}\)\.(\w+)) (===|!==) (\d)/g;
    while ((m = reDI.exec(conds))) {
      const k = m[1] || m[2], i = +m[4], L = byKey[k]; const tag = 'S.di.' + k + ' = ' + i;
      if (!L) { bad.push(tag + ': решения с ключом ' + k + ' нет в игре (' + r.at + ')'); continue; }
      if (L.length > 1) bad.push(tag + ': ключ ' + k + ' есть в ' + L.length + ' решениях (' + L.map(x => x.mid).join(' и ') + '), хранится последнее (' + r.at + ')');
      if (!L.some(x => x.opts.length > i)) bad.push(tag + ': у решения нет варианта ' + (i + 1) + ' (' + r.at + ')'); else ok.add(tag);
    }
  }
  // флаги путей 2 и 3: сравнение с значением, которое код никогда не ставит
  const V = JSON.parse(fs.readFileSync(path.join(IN, 'peremennye.json'), 'utf8'));
  const setv = {};
  for (const k in V) { const m0 = k.match(/^S\.(p2|p3)\.(\w+)$/); if (!m0) continue; for (const w of V[k].w) { const m1 = w.s.match(/=\s*(-?\d+|'[^']*')\s*$/); if (m1) (setv[m0[1] + '.' + m0[2]] = setv[m0[1] + '.' + m0[2]] || new Set()).add(m1[1].replace(/'/g, '')); else if (/\+\+|Math\.|\?/.test(w.s)) (setv[m0[1] + '.' + m0[2]] = setv[m0[1] + '.' + m0[2]] || new Set()).add('*'); } }
  for (const r of R) {
    const conds = r.cond.join(' && '), vars = r.vars || {}; let m;
    const re = /(\(S\.p[23] \|\| \{\}\)|S\.p[23]|[Pp][23]\(\)|\b[a-z]\w{0,2}\b)\.(\w+) (===|!==) (-?\d+|'[^']*')/g;
    while ((m = re.exec(conds))) {
      let base = m[1]; if (/^[a-z]\w{0,2}$/.test(base)) { const d = vars[base] || ''; base = /[Pp]2\(\)|S\.p2/.test(d) ? 'p2' : /[Pp]3\(\)|S\.p3/.test(d) ? 'p3' : ''; } else base = /2/.test(base) ? 'p2' : 'p3';
      if (!base) continue; const key = base + '.' + m[2], val = m[4].replace(/'/g, ''), sv = setv[key];
      const tag = 'S.' + key + ' ' + m[3] + ' ' + val;
      if (!sv) { bad.push(tag + ': код нигде не пишет S.' + key + ' (' + r.at + ')'); continue; }
      if (!sv.has(val) && !sv.has('*')) bad.push(tag + ': такое значение код не ставит, ставит ' + [...sv].join(', ') + ' (' + r.at + ')'); else ok.add(tag);
    }
  }
  say('');
  say('== ПРОВЕРКА УСЛОВИЙ РЕПЛИК НА ВЫБОР В РЕШЕНИИ ==');
  say('  Проверено ссылок на вариант решения: ' + ok.size + ' различных.');
  Array.from(new Set(bad)).forEach(b => say('  ВНИМАНИЕ: ' + b));
}
process.stdout.write(Array.from(new Set(out)).join('\n') + '\n');
