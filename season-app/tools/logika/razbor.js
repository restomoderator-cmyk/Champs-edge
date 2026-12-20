// Разбор сюжетной логики «Сезона» по собранному коду, без запуска игры.
// Запуск:  cd season-app && SEASON_OUT=/tmp/sb python3 build_next.py && node tools/logika/razbor.js /tmp/sb/check-next.js tools/logika/vyvod
// Что делает: читает собранный код (после всех патчей), находит
//   1) все реплики сцен и раздевалки и условия, при которых они звучат;
//   2) все решения игрока (decide, d3, решения внутри матча) и что каждое меняет;
//   3) все переменные сохранения S.* (и S.p2.*, S.p3.*, S.ded.*): где пишутся и где читаются.
// Номера строк даются по исходным файлам season-app (*-next.js, base.html, патчи). Если строка собрана патчем, стоит «сборка:N».
'use strict';
const fs = require('fs'), path = require('path');
const ACORN = ['/opt/node-tools/node_modules/acorn', 'acorn'].map(p => { try { return require(p); } catch (e) { return null; } }).find(Boolean);
if (!ACORN) { console.error('Нужен пакет acorn (npm i acorn)'); process.exit(1); }
const APP = path.resolve(__dirname, '..', '..');
const SRC = process.argv[2] || path.join(APP, 'check-next.js');
const OUT = process.argv[3] || path.join(__dirname, 'vyvod');
fs.mkdirSync(OUT, { recursive: true });
const code = fs.readFileSync(SRC, 'utf8');
const lines = code.split('\n');
const ast = ACORN.parse(code, { ecmaVersion: 2022, locations: true, ranges: true, allowReturnOutsideFunction: true });

// ---------- карта строк сборки на исходные файлы ----------
function srcFiles() {
  const out = [];
  for (const f of fs.readdirSync(APP)) if (/-next\.js$/.test(f) && f !== 'check-next.js' || f === 'base.html' || /^patch.*\.py$/.test(f)) out.push(f);
  const mg = path.join(APP, 'minigames');
  if (fs.existsSync(mg)) for (const f of fs.readdirSync(mg)) if (/-next\.js$/.test(f)) out.push('minigames/' + f);
  return out;
}
const IDX = new Map();
for (const f of srcFiles()) {
  fs.readFileSync(path.join(APP, f), 'utf8').split('\n').forEach((l, i) => { const t = l.trim(); if (t.length < 12) return; if (!IDX.has(t)) IDX.set(t, []); IDX.get(t).push([f, i + 1]); });
}
const PRE = new Map(); for (const [t, v] of IDX) { const k = t.slice(0, 48); if (!PRE.has(k)) PRE.set(k, v); }
const MAP = new Array(lines.length + 1);
{ let prevFile = null;
  for (let i = 0; i < lines.length; i++) {
    const t = lines[i].trim(); let c = IDX.get(t), fuzzy = false;
    if (!c && t.length >= 48) { c = PRE.get(t.slice(0, 48)); fuzzy = !!c; }
    if (!c) { MAP[i + 1] = null; continue; }
    let pick = c.find(x => x[0] === prevFile) || c.find(x => /-next\.js$/.test(x[0])) || c[0];
    MAP[i + 1] = fuzzy ? [pick[0], pick[1] + '*'] : pick; prevFile = pick[0];
  }
}
function where(line) { const m = MAP[line]; return m ? m[0] + ':' + m[1] : 'сборка:' + line; }

// ---------- обход дерева с предками ----------
function walk(node, anc, visit) {
  if (!node || typeof node.type !== 'string') return;
  visit(node, anc);
  anc.push(node);
  for (const k in node) {
    if (k === 'loc' || k === 'range' || k === 'start' || k === 'end') continue;
    const v = node[k];
    if (Array.isArray(v)) { for (const x of v) if (x && typeof x.type === 'string') walk(x, anc, visit); }
    else if (v && typeof v.type === 'string') walk(v, anc, visit);
  }
  anc.pop();
}
const src = n => code.slice(n.start, n.end);
const short = (s, n) => { s = s.replace(/\s+/g, ' '); return s.length > n ? s.slice(0, n - 1) + '…' : s; };

// текст реплики: строка, склейка строк, тернарник. Возвращает варианты [{t, c:[условия]}]
function textVariants(n) {
  if (!n) return [{ t: '', c: [] }];
  if (n.type === 'Literal' && typeof n.value === 'string') return [{ t: n.value, c: [] }];
  if (n.type === 'TemplateLiteral') return [{ t: n.quasis.map(q => q.value.cooked).join('{…}'), c: [] }];
  if (n.type === 'ConditionalExpression') {
    const a = textVariants(n.consequent).map(v => ({ t: v.t, c: [src(n.test)].concat(v.c) }));
    const b = textVariants(n.alternate).map(v => ({ t: v.t, c: ['НЕ (' + src(n.test) + ')'].concat(v.c) }));
    return a.concat(b);
  }
  if (n.type === 'LogicalExpression' && n.operator === '||') return textVariants(n.left);
  if (n.type === 'BinaryExpression' && n.operator === '+') {
    const L = textVariants(n.left), R = textVariants(n.right), out = [];
    if (L.length * R.length > 12) return [{ t: L[0].t + R[0].t, c: L[0].c.concat(R[0].c) }];
    for (const a of L) for (const b of R) out.push({ t: a.t + b.t, c: a.c.concat(b.c) });
    return out;
  }
  if (n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && /^(replace|toUpperCase|toLowerCase)$/.test(n.callee.property.name || '')) return textVariants(n.callee.object);
  return [{ t: '{' + short(src(n), 40) + '}', c: [] }];
}

// условия, под которыми выполняется узел: if/else, тернарник, && и ||, case
const NOISE = /^(!?SIM|typeof [\w.]+ (===|!==) '(function|undefined|number|object)'|!?\(?navigator\.webdriver.*|L|!L|[a-z]\d?|!M|M)$/;
function guards(anc, node) {
  const out = [];
  const chain = anc.concat([node]);
  for (let i = 0; i < chain.length - 1; i++) {
    const p = chain[i], c = chain[i + 1]; let g = null;
    if (p.type === 'IfStatement') { if (c === p.consequent) g = src(p.test); else if (c === p.alternate) g = 'НЕ (' + src(p.test) + ')'; }
    else if (p.type === 'ConditionalExpression') { if (c === p.consequent) g = src(p.test); else if (c === p.alternate) g = 'НЕ (' + src(p.test) + ')'; }
    else if (p.type === 'LogicalExpression' && c === p.right) g = p.operator === '&&' ? src(p.left) : p.operator === '||' ? 'НЕ (' + src(p.left) + ')' : null;
    else if (p.type === 'SwitchCase' && p.test && p.consequent.indexOf(c) >= 0) g = 'case ' + src(p.test);
    if (g && !NOISE.test(g.replace(/\s+/g, ' ').trim())) out.push(g.replace(/\s+/g, ' '));
  }
  return out;
}

// ---------- 1. реплики ----------
const CAST = new Set(['you', 'sht', 'bat', 'ded', 'anya', 'pr', 'kor', 'kep', 'shef', 'mal', 'prez', 'dt', 'otc', 'd0', 'd1', 'd2', 'boy']);
const NAMES = { you: 'Ты', sht: 'Штанга', bat: 'Батя', ded: 'Дед', anya: 'Аня', pr: 'Принц', kor: 'Король', kep: 'Кэп', shef: 'Шеф', mal: 'Малой', prez: 'Президент', dt: 'Ты (тренер)', otc: 'Отец', d0: 'Тихий', d1: 'Порох', d2: 'Трибуна', boy: 'Мальчик' };
function sceneCtx(anc) {
  for (let i = anc.length - 1; i >= 0; i--) {
    const a = anc[i];
    if (a.type === 'CallExpression' && a.callee.type === 'Identifier') {
      const nm = a.callee.name;
      if ((nm === 'sc' || nm === 'cs') && a.arguments[0] && a.arguments[0].type === 'Literal') return { key: String(a.arguments[0].value), kind: nm === 'cs' ? 'сцена характера' : 'сцена' };
      if (nm === 'reg') return { key: 'ded:' + short(src(a.arguments[1] || a), 30), kind: 'путь Деда' };
      if (nm === 'ord' && a.arguments[0] && a.arguments[0].type === 'Literal') return { key: 'ord' + a.arguments[0].value + 'a', kind: 'сцена обычного матча' };
    }
    if (a.type === 'AssignmentExpression' && a.left.type === 'MemberExpression') {
      const s = src(a.left); const m = s.match(/SCENE\.data\[['"]([^'"]+)['"]\]/); if (m) return { key: m[1], kind: 'сцена' };
    }
    if (a.type === 'Property' && !a.computed) {
      const k = a.key.type === 'Literal' ? String(a.key.value) : a.key.name;
      if (/^\d+[a-z]{0,2}\d?$/.test(k)) return { key: k, kind: 'сцена' };
    }
    if (a.type === 'FunctionDeclaration' && a.id) {
      // путь Деда: реплики лежат в DSTORY, ключ ищем ниже по предкам
      return { key: 'функция ' + a.id.name, kind: 'функция' };
    }
    if (a.type === 'VariableDeclarator' && a.id.name === 'DSTORY') return { key: 'DSTORY', kind: 'путь Деда' };
  }
  return { key: '?', kind: '?' };
}
function dstoryCtx(anc) {
  // путь Деда: [история b].pro или .steps[i].sc
  let story = null, step = null;
  for (let i = 0; i < anc.length; i++) {
    const a = anc[i];
    if (a.type === 'ObjectExpression') {
      const nick = a.properties.find(p => p.key && (p.key.name === 'nick'));
      if (nick && nick.value.type === 'Literal') story = nick.value.value;
      const t = a.properties.find(p => p.key && p.key.name === 't');
      if (t && t.value.type === 'Literal' && story) step = t.value.value;
    }
  }
  return (story || '?') + (step ? ' / ' + step : ' / пролог истории');
}
const LOCC = new Map();
function localDefs(fn) {
  if (LOCC.has(fn)) return LOCC.get(fn);
  const d = {};
  walk(fn.body, [], (n) => {
    if (n.type === 'VariableDeclarator' && n.id.type === 'Identifier' && n.init) { const t = src(n.init).replace(/\s+/g, ' '); if (t.length <= 90) (d[n.id.name] = d[n.id.name] || []).push({ t, pos: n.start }); }
    if (n.type === 'AssignmentExpression' && n.operator === '=' && n.left.type === 'Identifier') { const t = src(n.right).replace(/\s+/g, ' '); if (t.length <= 90 && !/^\[/.test(t)) (d[n.left.name] = d[n.left.name] || []).push({ t, pos: n.start }); }
  });
  LOCC.set(fn, d); return d;
}
// ближайшее присваивание переменной перед строкой (в pxTalk2 переменная s переписывается для каждого матча)
function defAt(list, pos) { let best = null; for (const x of list) if (x.pos < pos && (!best || x.pos > best.pos)) best = x; return (best || list[0]).t; }
const REPL = [];
walk(ast, [], (n, anc) => {
  if (n.type !== 'ArrayExpression' || n.elements.length < 2) return;
  const e0 = n.elements[0], e1 = n.elements[1];
  if (!e0 || e0.type !== 'Literal' || !CAST.has(e0.value)) return;
  if (!e1 || !/^(Literal|TemplateLiteral|ConditionalExpression|BinaryExpression|LogicalExpression|CallExpression)$/.test(e1.type)) return;
  if (e1.type === 'Literal' && typeof e1.value !== 'string') return;
  let ctx = sceneCtx(anc);
  if (ctx.key === 'DSTORY') ctx = { key: 'Дед: ' + dstoryCtx(anc), kind: 'путь Деда' };
  const g = guards(anc, n);
  const style = n.elements[3] && n.elements[3].type === 'Literal' ? n.elements[3].value : '';
  // локальные переменные, на которые ссылаются условия (s = d('23:shoot'), a = p2().anya и т. п.)
  const fn = anc.slice().reverse().find(a => /Function/.test(a.type));
  const loc = fn ? localDefs(fn) : {};
  for (const v of textVariants(e1)) {
    const cond = g.concat(v.c), used = {};
    for (const c of cond) for (const id of (c.match(/\b[a-zA-Z_]\w*\b/g) || [])) if (loc[id] && !used[id]) used[id] = defAt(loc[id], n.start);
    REPL.push({ scene: ctx.key, kind: ctx.kind, who: NAMES[e0.value] || e0.value, text: v.t, cond, vars: used, style, at: where(n.loc.start.line), line: n.loc.start.line });
  }
});

// ---------- 2. решения ----------
const DEC = [];
function effectsOf(fn) {
  const eff = [], txt = [];
  if (!fn) return { eff, txt };
  walk(fn, [], (n, anc) => {
    if (n.type === 'AssignmentExpression' || n.type === 'UpdateExpression') {
      const t = src(n.type === 'AssignmentExpression' ? n.left : n.argument);
      if (/^(S\.|P2\(\)|P3\(\)|p\.|q\.|S\[)/.test(t) && !/^S\.(pre|dec|di)\b/.test(t)) eff.push(short(src(n), 90));
    }
    if (n.type === 'CallExpression' && n.callee.type === 'Identifier' && /^(gloryAdd|dimL|litL|mirDim|mirLit|preSet|m43L|p3Trust|p3Mal|malAdd|dedAdd|dedUp|noteAdd|chrAdd|vouch|pxVouch)$/.test(n.callee.name)) {
      if (n.callee.name === 'dimL' || n.callee.name === 'litL') eff.push(n.callee.name === 'dimL' ? 'зеркало: черта тускнеет (dimL)' : 'зеркало: черта загорается (litL)');
      else eff.push(short(src(n), 70));
    }
    if (n.type === 'Literal' && typeof n.value === 'string' && n.value.length > 8 && anc.some(a => a.type === 'ReturnStatement')) txt.push(n.value);
  });
  return { eff: Array.from(new Set(eff)), txt };
}
function optFromArray(o) {
  const el = o.elements;
  return { label: el[0] ? textVariants(el[0])[0].t : '', vals: el[2] && el[2].type === 'ArrayExpression' ? el[2].elements.map(x => x && x.value).filter(Boolean) : [], ...effectsOf(el[3]) };
}
function optFromObject(o) {
  const g = k => (o.properties.find(p => p.key && (p.key.name === k || p.key.value === k)) || {}).value;
  const lab = g('label'), vals = g('vals'), ap = g('apply');
  return { label: lab ? textVariants(lab)[0].t : '', vals: vals && vals.type === 'ArrayExpression' ? vals.elements.map(x => x && x.value).filter(Boolean) : [], ...effectsOf(ap) };
}
function optsOf(n) {
  if (!n) return [];
  if (n.type === 'ArrayExpression') return n.elements.filter(Boolean).map(o => o.type === 'ArrayExpression' ? optFromArray(o) : o.type === 'ObjectExpression' ? optFromObject(o) : { label: '{' + short(src(o), 40) + '}', vals: [], eff: [], txt: [] });
  if (n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && n.callee.property.name === 'map') return optsOf(n.callee.object);
  if (n.type === 'FunctionExpression') { let r = []; walk(n.body, [], (x) => { if (!r.length && x.type === 'ReturnStatement' && x.argument) r = optsOf(x.argument); }); return r; }
  return [{ label: '{динамически: ' + short(src(n), 60) + '}', vals: [], eff: [], txt: [] }];
}
walk(ast, [], (n, anc) => {
  if (n.type === 'CallExpression' && n.callee.type === 'Identifier' && (n.callee.name === 'd3' || n.callee.name === 'decide') && n.arguments.length >= 4) {
    const fn = anc.slice().reverse().find(a => a.type === 'FunctionDeclaration');
    if (fn && fn.id && (fn.id.name === 'd3' || fn.id.name === 'decide')) return;
    const a = n.arguments;
    DEC.push({ mid: short(src(a[0]), 30), key: a[1].type === 'Literal' ? a[1].value : '{' + short(src(a[1]), 30) + '}', q: textVariants(a[2])[0].t, opts: optsOf(a[3]), cond: guards(anc, n), at: where(n.loc.start.line), line: n.loc.start.line, kind: n.callee.name });
  }
  // решения внутри матча: { key: 'x', q: '...', opts: function () { return [...] } }
  if (n.type === 'ObjectExpression') {
    const g = k => n.properties.find(p => p.key && (p.key.name === k || p.key.value === k));
    const k = g('key'), q = g('q'), o = g('opts');
    if (k && q && o && k.value.type === 'Literal') DEC.push({ mid: 'в матче', key: k.value.value, q: textVariants(q.value)[0].t, opts: optsOf(o.value), cond: guards(anc, n), at: where(n.loc.start.line), line: n.loc.start.line, kind: 'M.dec' });
  }
});

// ---------- 3. переменные ----------
const VARS = new Map();
function vrec(name) { if (!VARS.has(name)) VARS.set(name, { w: [], r: [] }); return VARS.get(name); }
function memberName(n) {
  // S.x, S.x.y, (S.x || {}).y, S.x[k], P2().y -> S.p2.y, P3().y -> S.p3.y
  let s = src(n).replace(/\s+/g, '');
  s = s.replace(/^\(S\.(\w+)\|\|\{\}\)/, 'S.$1').replace(/^[Pp]2\(\)/, 'S.p2').replace(/^[Pp]3\(\)/, 'S.p3').replace(/^\(S\.(\w+)\|\|\{\}\)/, 'S.$1');
  const m = s.match(/^S\.(\w+)(?:\.(\w+))?/);
  if (!m) return null;
  if ((m[1] === 'p2' || m[1] === 'p3' || m[1] === 'ded' || m[1] === 'ag' || m[1] === 'tips' || m[1] === 'ft' || m[1] === 'lp' || m[1] === 'last') && m[2]) return 'S.' + m[1] + '.' + m[2];
  return 'S.' + m[1];
}
walk(ast, [], (n, anc) => {
  if (n.type !== 'MemberExpression') return;
  const par = anc[anc.length - 1];
  if (par && par.type === 'MemberExpression' && par.object === n) return; // берём самый длинный
  const nm = memberName(n); if (!nm) return;
  const isW = par && ((par.type === 'AssignmentExpression' && par.left === n) || (par.type === 'UpdateExpression') || (par.type === 'UnaryExpression' && par.operator === 'delete'));
  const r = vrec(nm), at = where(n.loc.start.line);
  const fn = anc.slice().reverse().find(a => (a.type === 'FunctionDeclaration' && a.id) || (a.type === 'VariableDeclarator' && a.init && /Function/.test(a.init.type)));
  const fname = fn ? (fn.id && fn.id.name) : '';
  (isW ? r.w : r.r).push({ at, fn: fname, s: isW ? short(src(par), 110) : '' });
});
// p.x внутри функций, где p = P2() / P3(): pxTalk2 и др. Отметим чтение
walk(ast, [], (n, anc) => {
  if (n.type !== 'VariableDeclarator' || !n.init) return;
  const s = src(n.init).replace(/\s+/g, '');
  const tgt = /^([Pp]2\(\)|S\.p2(\|\|\{\})?)$/.test(s) ? 'S.p2' : /^([Pp]3\(\)|S\.p3(\|\|\{\})?)$/.test(s) ? 'S.p3' : null;
  if (!tgt || n.id.type !== 'Identifier') return;
  const fn = anc.slice().reverse().find(a => /Function/.test(a.type)); if (!fn) return;
  const id = n.id.name;
  walk(fn, [], (m, a2) => {
    if (m.type === 'MemberExpression' && m.object.type === 'Identifier' && m.object.name === id && !m.computed) {
      const par = a2[a2.length - 1]; const isW = par && ((par.type === 'AssignmentExpression' && par.left === m) || par.type === 'UpdateExpression');
      const r = vrec(tgt + '.' + m.property.name); (isW ? r.w : r.r).push({ at: where(m.loc.start.line), fn: (fn.id && fn.id.name) || '', s: isW ? short(src(par), 110) : '' });
    }
  });
});

// ---------- вывод ----------
fs.writeFileSync(path.join(OUT, 'repliki.json'), JSON.stringify(REPL, null, 1));
fs.writeFileSync(path.join(OUT, 'resheniya.json'), JSON.stringify(DEC, null, 1));
const VO = {}; for (const [k, v] of [...VARS.entries()].sort()) VO[k] = v; fs.writeFileSync(path.join(OUT, 'peremennye.json'), JSON.stringify(VO, null, 1));
console.log('реплик:', REPL.length, 'решений:', DEC.length, 'переменных:', VARS.size);
const unk = REPL.filter(r => r.scene === '?').length; if (unk) console.log('реплик без сцены:', unk);
const nomap = REPL.filter(r => /^сборка/.test(r.at)).length; console.log('реплик, собранных патчем (нет строки в исходнике):', nomap);
