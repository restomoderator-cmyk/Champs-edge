// прогон строк через переводчик игры вне браузера: node trtest.js <строки.json> -> [{ru, en, how}]
const fs = require('fs'); const A = '/home/user/Champs-edge/season-app/';
global.window = { __enData: JSON.parse(fs.readFileSync(A + 'en-data.json', 'utf8')) }; global.location = { search: '', hash: '' }; global.navigator = {}; global.document = { documentElement: {} };
const code = fs.readFileSync(A + 'check-next.js', 'utf8'); const i = code.indexOf('  var EN = ['); const j = code.indexOf('].sort(function (a, b) { return b[0].length - a[0].length; })', i);
var S = { lang: 'en' }, EN = eval(code.slice(i + 11, j + 1)).sort((a, b) => b[0].length - a[0].length), save = () => {};
eval(fs.readFileSync(A + 'en-next.js', 'utf8') + '; global.enTr = enTr; global.ENX = ENX;');
const list = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')); const out = [];
for (const k of list) { const t = k.replace(/\{\}/g, '7'); const r = enTr(t); const exact = ENX.x[k] != null; out.push({ ru: k, en: r, how: /[А-Яа-яЁё]/.test(r) ? 'leak' : exact ? 'exact' : 'other' }); }
fs.writeFileSync(process.argv[3], JSON.stringify(out));
const c = {}; out.forEach(o => c[o.how] = (c[o.how] || 0) + 1); console.log(c);
