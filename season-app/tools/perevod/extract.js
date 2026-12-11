const fs = require('fs');
const acorn = require('/opt/node-tools/node_modules/acorn');
const SRC = process.argv[2];
const code = fs.readFileSync(SRC, 'utf8');
const ast = acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true, allowHashBang: true });
const CYR = /[А-Яа-яЁё]/;
const CAST = { you: 'Герой (ТЫ)', sht: 'Штанга', bat: 'Батя', ded: 'Дед', anya: 'Аня', pr: 'Принц', kor: 'Король', kep: 'Кэп', shef: 'Шеф', mal: 'Малой (мальчик пути 3)', prez: 'Президент', dt: 'Герой, теперь тренер (ТЫ)', otc: 'Отец', d0: 'Тихий', d1: 'Порох', d2: 'Трибуна' };
const out = [];
const src = n => code.slice(n.start, n.end);
function isStr(n) { return n && n.type === 'Literal' && typeof n.value === 'string'; }
function isPlus(n) { return n && n.type === 'BinaryExpression' && n.operator === '+'; }
function leaves(n) { // string leaves of conditional/logical tree, or null
  if (isStr(n)) return [n.value];
  if (n.type === 'ConditionalExpression') { const a = leaves(n.consequent), b = leaves(n.alternate); return a && b ? a.concat(b) : null; }
  if (n.type === 'LogicalExpression' && n.operator === '||') { const b = leaves(n.right); return b ? ['(значение)'].concat(b) : null; }
  if (isPlus(n)) { const parts = flat(n); if (parts.every(p => p.lit !== undefined)) return [parts.map(p => p.lit).join('')]; return null; }
  return null;
}
function flat(n) {
  if (isPlus(n)) return flat(n.left).concat(flat(n.right));
  if (isStr(n)) return [{ lit: n.value, node: n }];
  if (n.type === 'TemplateLiteral') { const r = []; n.quasis.forEach((q, i) => { r.push({ lit: q.value.cooked, node: q }); if (i < n.expressions.length) r.push({ expr: n.expressions[i] }); }); return r; }
  if (n.type === 'ParenthesizedExpression') return flat(n.expression);
  return [{ expr: n }];
}
function anyCyr(n) { let f = false; (function w(x) { if (f || !x || typeof x !== 'object') return; if (isStr(x) && CYR.test(x.value)) { f = true; return; } if (x.type === 'TemplateElement' && CYR.test(x.value.cooked)) { f = true; return; } for (const k in x) { if (k === 'start' || k === 'end') continue; const v = x[k]; if (Array.isArray(v)) v.forEach(w); else if (v && typeof v.type === 'string') w(v); } })(n); return f; }
function walk(n, anc) {
  if (!n || typeof n.type !== 'string') return;
  const p = anc[anc.length - 1];
  const root = (isStr(n) || n.type === 'TemplateLiteral' || isPlus(n)) && !(isPlus(p) ) && !(p && p.type === 'ParenthesizedExpression' && isPlus(anc[anc.length - 2]));
  if (root) {
    const parts = flat(n);
    if (parts.some(q => q.lit !== undefined && CYR.test(q.lit))) emit(n, parts, anc);
  }
  anc.push(n);
  for (const k in n) { if (k === 'start' || k === 'end' || k === 'loc') continue; const v = n[k]; if (Array.isArray(v)) v.forEach(x => walk(x, anc)); else if (v && typeof v.type === 'string') walk(v, anc); }
  anc.pop();
}
function emit(n, parts, anc) {
  // context
  const p = anc[anc.length - 1];
  let skip = '';
  if (p && p.type === 'Property' && p.key === n) skip = 'key';
  if (p && p.type === 'BinaryExpression' && /^[!=]==?$/.test(p.operator)) skip = 'compare';
  if (p && p.type === 'SwitchCase' && p.test === n) skip = 'compare';
  const funcs = []; let objs = [], fnSeen = false, fnScreen = '', callee = '', propPath = [], ids = [], sceneKey = null, speaker = '', arrIdx = null, condIds = [], dstory = false;
  for (let i = anc.length - 1; i >= 0; i--) {
    const a = anc[i], c = anc[i + 1] || n;
    if (a.type === 'FunctionDeclaration' && a.id) funcs.push(a.id.name);
    if ((a.type === 'FunctionExpression' || a.type === 'ArrowFunctionExpression')) { const pp = anc[i - 1]; if (pp && pp.type === 'VariableDeclarator') funcs.push(pp.id.name); else if (pp && pp.type === 'Property') funcs.push('.' + (pp.key.name || pp.key.value)); else if (pp && pp.type === 'AssignmentExpression') funcs.push(src(pp.left)); }
    if (a.type === 'CallExpression' && !callee && a.arguments.includes(c)) { callee = src(a.callee).slice(0, 40); if (/^console\./.test(callee)) skip = 'console'; if (/^(log|logE)$/.test(callee)) skip = 'log'; if (/\.(indexOf|includes|startsWith|endsWith|test|match|search|split|lastIndexOf)$/.test(callee)) skip = 'search'; if (/\.replace$/.test(callee) && a.arguments[0] === c) skip = 'search'; }
    if (a.type === 'Property') { const k = a.key.name !== undefined ? a.key.name : String(a.key.value); propPath.unshift(k); if (/^\d+[a-z]\w*$/.test(k) && sceneKey === null) sceneKey = k; }
    if (a.type === 'VariableDeclarator') propPath.unshift('var ' + a.id.name);
    if (a.type === 'AssignmentExpression' && a.left.type === 'MemberExpression') propPath.unshift(src(a.left).slice(0, 30) + '=');
    if (a.type === 'ObjectExpression') { for (const pr of a.properties) { if (pr.type === 'Property' && pr.key && (pr.key.name === 'id') && pr.value.type === 'Literal' && typeof pr.value.value === 'number') ids.push(pr.value.value); } }
    if ((a.type === 'IfStatement' || a.type === 'ConditionalExpression' || a.type === 'LogicalExpression') && a.test !== c && a.left !== c) { const t = a.test ? src(a.test) : src(a.left); let m; const re = /\b(?:[\w.]*id|nx|mid)\)?\s*===?\s*'?(\d+)\b/g; while ((m = re.exec(t))) condIds.push(+m[1]); const m2 = /\[([\d, ]+)\]\.indexOf\((?:M\.id|id|m\.id|nx|mid)\)/.exec(t); if (m2) m2[1].split(',').forEach(x => condIds.push(+x)); }
    if (a.type === 'ArrayExpression' && arrIdx === null) { arrIdx = a.elements.indexOf(c); const e0 = a.elements[0]; if (isStr(e0) && CAST[e0.value] && arrIdx >= 1) speaker = e0.value; }
    if (a.type === 'VariableDeclarator' && a.id.name === 'DSTORY') dstory = true;
    if (a.type === 'CallExpression' && sceneKey === null && isStr(a.arguments[0]) && /^\d+[a-z]\w*$/.test(a.arguments[0].value)) { sceneKey = a.arguments[0].value; const tl = a.arguments.slice(1, 3).find(x => isStr(x) && CYR.test(x.value)); if (tl) objs.push({ title: tl.value }); }
    if (a.type === 'AssignmentExpression' && sceneKey === null) { const mm = /\['(\d+[a-z]\w*)'\]/.exec(src(a.left)); if (mm) sceneKey = mm[1]; }
    if (a.type === 'ObjectExpression') { const o = {}; for (const pr of a.properties) { if (pr.type !== 'Property' || !pr.key) continue; const k = pr.key.name !== undefined ? pr.key.name : String(pr.key.value); if (['id','name','title','nick','t','key','rv'].includes(k) && pr.value.type === 'Literal' && String(pr.value.value).length < 60) o[k] = pr.value.value; } if (Object.keys(o).length) objs.push(o); }
    if (!fnScreen && !fnSeen && /Function/.test(a.type) && (a.id || (anc[i - 1] && /VariableDeclarator|Property|AssignmentExpression/.test(anc[i - 1].type)))) { fnSeen = true; if (a.end - a.start > 9000) continue; const m = /screen\((?:tr\()?'([^']{2,40})'/.exec(src(a)); if (m) fnScreen = m[1]; }
  }
  // placeholders
  const ph = []; let txt = '';
  const used = {};
  parts.forEach(q => {
    if (q.lit !== undefined) { txt += q.lit; return; }
    const e = q.expr, s = src(e);
    let nm = 'x', lv = leaves(e), plural = false;
    if (lv) { const short = lv.every(v => v.replace(/<[^>]*>/g, '').length <= 4); plural = short && /%|<|>|=== 1|n\b/.test(e.test ? src(e.test) : '') && lv.length >= 2; nm = plural ? 'end' : 'var'; }
    else if (e.type === 'CallExpression' && /(Pl|plur)/i.test(src(e.callee))) { nm = 'word'; plural = true; lv = e.arguments.filter(isStr).map(a => a.value); }
    else { let s2 = s; for (let z = 0; z < 6; z++) { const b = s2; s2 = s2.replace(/\.(toLowerCase|toUpperCase|trim|join|slice|substr|toFixed|replace|split|map|filter|toString|toLocaleString)\([^()]*(\([^()]*\))?[^()]*\)$/, ''); const u = /^(?:esc|String|hands|tr|Math\.\w+|Number|hx)\(([\s\S]*)\)$/.exec(s2); if (u) s2 = u[1]; s2 = s2.replace(/^\(([\s\S]*)\)$/, '$1'); if (s2 === b) break; } const m = /([A-Za-z_$][\w$]*)\W*$/.exec(s2.replace(/\(.*\)$/, '').replace(/\[[^\]]*\]$/, '')); nm = m ? m[1] : 'x'; if (/^[A-Z]$|^[a-z]$/.test(nm)) nm = { n: 'n', k: 'k' }[nm] || 'x'; }
    nm = nm.length > 14 ? nm.slice(0, 14) : nm;
    used[nm] = (used[nm] || 0) + 1; const name = used[nm] > 1 ? nm + used[nm] : nm;
    ph.push({ name, src: s.slice(0, 160), leaves: lv, plural });
    txt += '\u0001' + (ph.length - 1) + '\u0002';
  });
  out.push({ start: n.start, end: n.end, line: code.slice(0, n.start).split('\n').length, raw: parts.filter(q => q.lit !== undefined && CYR.test(q.lit)).map(q => code.slice(q.node.start, q.node.end)), txt, ph, funcs, callee, propPath: propPath.slice(-6), ids, condIds: [...new Set(condIds)].slice(0, 6), sceneKey, speaker, arrIdx, dstory, skip, objs, fnScreen, ptype: p ? p.type : '' });
}
walk(ast, []);
fs.writeFileSync(process.argv[3], JSON.stringify(out));
console.log(out.length);
