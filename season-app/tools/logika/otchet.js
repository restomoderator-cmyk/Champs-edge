// Делает из вывода razbor.js читаемые документы пакета «Игра: код и логика».
// Запуск: node tools/logika/otchet.js <папка вывода razbor.js> <папка документов>
// Пишет: 03-uslovija-replik.md, 02-prilozhenie-mesta.md, 06-resheniya.md
'use strict';
const fs = require('fs'), path = require('path');
const IN = process.argv[2] || path.join(__dirname, 'vyvod');
const OUT = process.argv[3] || path.join(__dirname, '..', '..', 'docs', 'logika-19dec');
const R = JSON.parse(fs.readFileSync(path.join(IN, 'repliki.json'), 'utf8'));
const D = JSON.parse(fs.readFileSync(path.join(IN, 'resheniya.json'), 'utf8'));
const V = JSON.parse(fs.readFileSync(path.join(IN, 'peremennye.json'), 'utf8'));

// ---------- путь 1: номер сюжета -> номер матча в цепочке из 20 ----------
const CIDM = { 1: 1, 2: 2, 3: 3, 4: 5, 5: 6, 6: 8, 7: 11, 8: 13, 9: 14, 10: 16, 11: 19, 12: 20 };
const ORD = [1, 3, 5, 15, 4, 8, 13, 9, 17, 20, 7, 16, 11, 6, 14, 10, 18, 19, 2, 12];
const NID = o => ORD.indexOf(o) + 1;

// решения, которые в собранной игре перекрыты другими (их код есть, но игрок их не видит)
const DEADQ = [[/^evening$/, /Завтра сильный соперник/, 'перекрыто: story912 (engine) ставит на этот матч решение «Аня ждёт телефон»'], [/^fix$/, /чаще всего ломается/, 'перекрыто: story58 (engine) ставит на этот матч решение «truth»'], [/^mate$/, /^Партнёр отдал шайбу/, 'перекрыто: story912 ставит на этот матч решение «mate» с тремя вариантами']];
function deadOf(d) { const x = DEADQ.find(q => q[0].test(String(d.key)) && q[1].test(d.q || '')); return x ? x[2] : ''; }
// подписи вариантов решений по ключу (для DI('key') === i)
const LAB = {};
for (const d of D) if (!deadOf(d) && typeof d.key === 'string' && d.opts.length && !/^\{/.test(d.opts[0].label)) (LAB[d.key] = LAB[d.key] || []).push(d.opts.map(o => o.label));
function labOf(key, i) { const L = LAB[key]; if (!L) return ''; const s = Array.from(new Set(L.map(x => x[i]).filter(Boolean))); return s.length ? ' «' + s.map(x => x.replace(/^«|»$/g, '')).join('» / «') + '»' : ''; }

// ---------- перевод условия на русский ----------
function human(c) {
  let s = ' ' + c + ' ';
  const rep = (re, f) => { s = s.replace(re, f); };
  rep(/НЕ \((.*)\)/g, (z, x) => 'НЕ (' + x + ')');
  rep(/\(S\.res \|\| \{\}\)\[(\d+)\] === 0|rs\[(\d+)\] === 0|lost\((\d+)\)/g, (z, a, b, c) => 'матч ' + (a || b || c) + ' проигран');
  rep(/\(S\.res \|\| \{\}\)\[(\d+)\] !== 0|rs\[(\d+)\] !== 0/g, (z, a, b) => 'матч ' + (a || b) + ' не проигран');
  rep(/\(S\.res \|\| \{\}\)\[(\d+)\]|S\.res\[(\d+)\]/g, (z, a, b) => 'матч ' + (a || b) + ' выигран');
  rep(/!S\.done\[(\d+)\]/g, 'матч $1 ещё не пройден');
  rep(/S\.done\[(\d+)\]/g, 'матч $1 пройден');
  rep(/skip\((\d+)\)|\(S\.pxs \|\| \{\}\)\[(\d+)\]/g, (z, a, b) => 'матч ' + (a || b) + ' пропущен после трёх неудач');
  rep(/DI\('(\w+)'\) === (\d)/g, (z, k, i) => 'в решении «' + k + '» выбран вариант ' + (+i + 1) + labOf(k, +i));
  rep(/DI\('(\w+)'\) !== (\d)/g, (z, k, i) => 'в решении «' + k + '» НЕ выбран вариант ' + (+i + 1) + labOf(k, +i));
  rep(/\(S\.di \|\| \{\}\)\.(\w+) === (\d)/g, (z, k, i) => 'в решении «' + k + '» выбран вариант ' + (+i + 1) + labOf(k, +i));
  rep(/has\((\w+), '([^']+)'\)/g, (z, v, w) => 'ответ «' + v + '» содержит «' + w + '»');
  rep(/\(?S\.trust \|\| 0\)?/g, 'доверие'); rep(/S\.trust/g, 'доверие');
  rep(/\(?S\.room \|\| 0\)?/g, 'раздевалка'); rep(/S\.room/g, 'раздевалка');
  rep(/\(?S\.rep \|\| 0\)?/g, 'репутация'); rep(/S\.rep/g, 'репутация');
  rep(/\(?(S\.p2|p2\(\)|P2\(\)|p)\.anya \|\| 0\)?|(S\.p2|p2\(\)|P2\(\))\.anya/g, 'счётчик Ани');
  rep(/(S\.p2|p2\(\)|P2\(\))\.g\b|p\.g\b/g, 'слава');
  rep(/(S\.p2|p2\(\)|P2\(\)|p)\.king/g, 'остался у Короля (32)');
  rep(/(S\.p2|p2\(\)|P2\(\)|p)\.kepOut/g, 'Кэп сел на трибуну (28)');
  rep(/(S\.p2|p2\(\)|P2\(\)|p)\.kep === 'tried'/g, 'в 28 начал «Это я…»');
  rep(/(S\.p2|p2\(\)|P2\(\)|p)\.back === 1/g, 'в 40 попросился в защиту'); rep(/(S\.p2|p2\(\)|P2\(\)|p)\.back === 0/g, 'в 40 остался в нападении');
  rep(/(S\.p2|p2\(\)|P2\(\)|p)\.vouch === 2/g, 'в 39 сказал про Штангу правду'); rep(/(S\.p2|p2\(\)|P2\(\)|p)\.vouch === -1/g, 'в 39 назвал Штангу обычным'); rep(/(S\.p2|p2\(\)|P2\(\)|p)\.vouch === 0/g, 'в 39 промолчал про Штангу');
  rep(/(S\.p2|p2\(\)|P2\(\)|p)\.f26 === 1/g, 'в 26 ответил на провокацию'); rep(/(S\.p2|p2\(\)|P2\(\)|p)\.f26 === 0/g, 'в 26 удержался');
  rep(/(S\.p2|p2\(\)|P2\(\)|p)\.met/g, 'в 24 вышел к Ане'); rep(/(S\.p2|p2\(\)|P2\(\)|p)\.left29/g, 'в 29 ушёл к Ане');
  rep(/(S\.p2|p2\(\)|P2\(\)|p)\.kepSaid/g, 'в 36 сказал Кэпу «Спасибо. И прости»');
  rep(/\(S\.p3 \|\| \{\}\)\.fin === 'self'/g, 'в последней атаке 60 бросил сам'); rep(/\(S\.p3 \|\| \{\}\)\.fin === 'pass'/g, 'в последней атаке 60 отдал Штанге');
  rep(/malLv\(\)/g, 'доверие Малого (0..5)');
  rep(/litN\(\)/g, 'горящих черт в зеркале');
  rep(/chrNow\(\) === '(\w)'/g, (z, k) => 'характер ' + ({ c: 'Капитан', m: 'Мастер', b: 'Боец' }[k] || k));
  rep(/pxLow\(nx\)/g, 'следующий матч внизу, в «Малой Медведице» (33–38)');
  rep(/\bnx\b/g, 'след. матч');
  rep(/S\.sc && S\.sc\['(\w+)'\]|\(S\.sc \|\| \{\}\)\['(\w+)'\]/g, (z, a, b) => 'сцена ' + (a || b) + ' уже показана');
  rep(/S\.ag && S\.ag\.fights/g, 'были драки в пути 1');
  rep(/S\.night/g, 'ключ от двора получен'); rep(/S\.coldRow/g, 'матчей подряд с холодной головой');
  rep(/\bwin\b/g, 'прошлый матч выигран');
  rep(/ === /g, ' = '); rep(/ !== /g, ' ≠ '); rep(/ >= /g, ' ≥ '); rep(/ <= /g, ' ≤ ');
  rep(/ && /g, ' и '); rep(/ \|\| /g, ' или ');
  return s.trim();
}

// ---------- порядок сцен ----------
function sceneSort(k) {
  // путь 1 по номеру матча в цепочке, потом пути 2–3, потом функции раздевалки, путь Деда
  let m;
  if ((m = k.match(/^(\d+)([a-z]+\d?)$/))) {
    const n = +m[1], suf = m[2], so = 'apbcdkmfn'.indexOf(suf[0]);
    const isChr = /^[kmfn]$/.test(suf);
    // сцены пути 1 в исходнике по номеру сюжета (1..12), сцены характеров уже по номеру матча
    const match = n <= 20 && !isChr ? (CIDM[n] || n) : n;
    return [match, so < 0 ? 9 : so];
  }
  if ((m = k.match(/^ord(\d+)a$/))) return [NID(+m[1]), 0];
  if (/homeLines/.test(k)) return [20.9, 0];
  if (/pxTalk2/.test(k)) return [60.8, 0];
  if (/pxHub/.test(k)) return [60.9, 0];
  if (/^Дед/.test(k)) return [70, 0];
  return [99, 0];
}
function sceneTitle(k) {
  let m;
  if ((m = k.match(/^(\d+)([a-z]+\d?)$/))) {
    const n = +m[1], suf = m[2], isChr = /^[kmfn]$/.test(suf);
    const WHEN = { a: 'перед матчем', p: 'перед матчем, вторая', b: 'после матча', c: 'после матча, вторая', d: 'после матча, третья' };
    const CH = { k: 'характер Капитан', m: 'характер Мастер', f: 'характер Боец', n: 'характер не сложился' };
    if (n <= 12 && !isChr && !(n === 12 && 0)) return 'Сцена ' + k + ' (путь 1, сюжет ' + n + ', матч ' + CIDM[n] + ' в цепочке; ' + (WHEN[suf[0]] || suf) + ')';
    if (isChr) return 'Сцена ' + k + ' (после матча ' + n + ', ' + CH[suf] + ')';
    return 'Сцена ' + k + ' (матч ' + n + ', ' + (WHEN[suf[0]] || suf) + ')';
  }
  if ((m = k.match(/^ord(\d+)a$/))) return 'Сцена перед обычным матчем ' + NID(+m[1]) + ' пути 1 (в коде ord(' + m[1] + '))';
  if (/homeLines/.test(k)) return 'Раздевалка пути 1: разговоры на главном экране (homeLines)';
  if (/pxTalk2/.test(k)) return 'Раздевалка пути 2: «Послушать», свой разговор перед каждым матчем (pxTalk2)';
  if (/pxHub/.test(k)) return 'Раздевалка путей 2 и 3: общие реплики, если своего разговора нет (pxHub)';
  return k;
}
const groups = new Map();
for (const r of R) { if (/^[a-z_]+$/.test(r.text)) continue; if (r.scene === '?' || /castFix|kitCast|ydArt|функция chain20/.test(r.scene)) continue; if (!groups.has(r.scene)) groups.set(r.scene, []); groups.get(r.scene).push(r); }
const keys = [...groups.keys()].sort((a, b) => { const x = sceneSort(a), y = sceneSort(b); return x[0] - y[0] || x[1] - y[1] || a.localeCompare(b); });

const esc = s => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
let out = [];
out.push('# 3. Условия каждой реплики');
out.push('');
out.push('Собрано скриптом `season-app/tools/logika/razbor.js` из собранного кода (`check-next.js` после всех патчей), затем `otchet.js`. Ничего не запускалось: это чтение кода.');
out.push('');
out.push('**Как читать.** Для каждой сцены по порядку матчей: кто говорит, текст, условие простыми словами, исходное выражение и место в коде. «всегда» значит, что строка звучит при каждом показе сцены. Условия складываются через «и»: строка звучит, когда выполнены все. Если в тексте реплики стоит тернарник, каждый вариант текста дан отдельной строкой со своим условием. Место `файл:строка*` со звёздочкой: строка в собранном коде отличается от исходника (её правит патч), номер указывает на исходную строку до правки. `сборка:N`: строки нет в исходниках, она целиком из патча (номер строки в `check-next.js`).');
out.push('');
out.push('**Когда показывается сама сцена** (общие правила, подробности в `04-prioritety.md`):');
out.push('');
out.push('- Любая сцена показывается один раз: после показа ставится `S.sc[ключ] = 1` (`scnEnd`, `scenes-next.js:804`). Повтор только из шкафчика, раздел «История».');
out.push('- Ключ сцены: номер матча и буква. `a` и `p` идут перед матчем, `b`, `c`, `d` после матча, в таком порядке (`after()`, `engine-next.js`). Сцены пути 1 в исходнике записаны по номеру сюжета (1–12) и при запуске переносятся на номер матча в цепочке из 20 (`chain20`, `CIDM`: 4→5, 5→6, 6→8, 7→11, 8→13, 9→14, 10→16, 11→19, 12→20).');
out.push('- Сцены характера (`k` Капитан, `m` Мастер, `f` Боец, `n` если характер не сложился) видны только при своём характере (`chrOk`, `char-next.js:46`). Обязательно показывается только та, что помечена `pre` (24m: утром перед матчем 25). Остальные лежат кнопкой в раздевалке (`scenesNew`), игрок может их не открыть. В путях 2 и 3 непросмотренная сцена матча N пропадает, когда следующий матч уже N+2 и дальше (`pxStale`, `paths-next.js:303`); она остаётся в «Истории» как «воспоминание».');
out.push('- 21a и 41a ждут ролика «Семь лет» и «Три года» (`pxHeld`); 40a идёт внутри матча 40 перед третьим периодом (`px40Mid`); перед 34a идёт заставка «Год спустя» (`pxYears`); после 39a, пока не задан вопрос «Одно место», идёт решение `vouch` (`px39Vouch`).');
out.push('');
out.push('**Словарь условий:**');
out.push('');
out.push('- `S.done[N]` матч пройден; `S.res[N]` итог первой попытки (1 победа, 0 поражение); переигровка его не меняет.');
out.push('- `skip(N)`, `S.pxs[N]` обязательный матч пропущен после трёх неудач (`pxSkip`).');
out.push('- `DI(\'ключ\')`, `S.di.ключ` номер выбранного варианта последнего решения с таким ключом (с нуля). В тексте ниже он дан с единицы и с подписью варианта. Внимание: ключи `evening`, `mate`, `last` встречаются в двух решениях, хранится последнее (см. 04 и 05).');
out.push('- `dec(\'N:ключ\')`, `d(\'N:ключ\')` подпись выбранного варианта; `has(s, \'СЛОВО\')` подпись содержит слово.');
out.push('- `MR(N)` статистика первой попытки матча N из `S.mr` (`w` итог, `hot` секунд с горячей головой, `cooled` остужал после каждого пропущенного, `tops` идеальных бросков, `trig` раз «своё слово», `flows`, `bz` гул, `ft` драка).');
out.push('- `p2()`, `P2()`, `p` в функциях пути 2 это `S.p2`; `P3()`, `S.p3` путь 3. `litN()` сколько черт зеркала горит (0..3). `malLv()` доверие Малого, `min(5, S.p3.mal + S.p3.m43)`.');
out.push('- `nx` номер следующего матча; `win` прошлый матч выигран (`S.lp.win`); `nk` прозвище трибун (`crowdNick`).');
out.push('');
let n = 0, nAlways = 0;
for (const k of keys) {
  const L = groups.get(k);
  out.push('## ' + sceneTitle(k));
  out.push('');
  const vars = {}; L.forEach(r => Object.assign(vars, r.vars || {}));
  const vk = Object.keys(vars).filter(x => x.length <= 3 || /^(own|win|last|gave|best|said|same|self|sk|ad|cl|mt|po|gr|nk)$/.test(x));
  if (vk.length) { out.push('Локальные переменные условий: ' + vk.map(x => '`' + x + ' = ' + esc(vars[x]).slice(0, 110) + '`').join('; ')); out.push(''); }
  out.push('| # | Кто | Реплика | Когда звучит | Исходное условие | Где |');
  out.push('|---|---|---|---|---|---|');
  L.forEach((r, i) => {
    n++; const al = !r.cond.length; if (al) nAlways++;
    out.push('| ' + (i + 1) + ' | ' + esc(r.who) + ' | ' + esc(r.text.length > 160 ? r.text.slice(0, 158) + '…' : r.text) + ' | ' + (al ? 'всегда' : esc(r.cond.map(human).join(' **и** '))) + ' | ' + (al ? '' : '`' + esc(r.cond.join(' && ')).slice(0, 300) + '`') + ' | ' + r.at + ' |');
  });
  out.push('');
}
out.splice(2, 0, 'Всего строк реплик (с вариантами текста): **' + n + '**, из них без условия: ' + nAlways + ', с условием: ' + (n - nAlways) + '. Сцен и наборов реплик: ' + keys.length + '.', '');
fs.writeFileSync(path.join(OUT, '03-uslovija-replik.md'), out.join('\n') + '\n');

// ---------- решения ----------
let o2 = ['# 6. Все решения игрока и что они меняют', '', 'Собрано `razbor.js` из собранного кода. «Черты» это значения из выбора героя (`S.values`): совпадение заряжает кнопку «Характер» (`S.core`) и даёт очко характеру (`chrAdd`: Капитан, Мастер или Боец по таблице `CHV`, `char-next.js:9`). Решение задаётся один раз: у пройденного матча оно не повторяется (`pxM`, `paths-next.js:409`), в переигровке изменения откатываются (`uiRpSnap`). Номер варианта сохраняется в `S.di[ключ]`, подпись в `S.dec["матч:ключ"]` (`chose`, `engine`).', ''];
o2.push('Номера матчей пути 1 в коде записаны через `NID(o)` (старый номер → номер в цепочке): ' + ORD.map((o, i) => 'NID(' + o + ')=' + (i + 1)).join(', ') + '.', '');
for (const d of D) {
  o2.push('### ' + (d.kind === 'M.dec' ? 'Решение внутри матча' : 'Решение') + ' `' + d.key + '` (матч `' + d.mid + '`), ' + d.at);
  o2.push('');
  if (deadOf(d)) { o2.push('**НЕ ДЕЙСТВУЕТ, ' + deadOf(d) + '.**'); o2.push(''); }
  if (d.q) o2.push('Вопрос: «' + d.q + '»' + (d.cond.length ? ' Условие вызова: `' + esc(d.cond.join(' && ')) + '`.' : ''));
  o2.push('');
  o2.push('| Вариант | Черты | Что меняет |'); o2.push('|---|---|---|');
  d.opts.forEach(o => o2.push('| ' + esc(o.label) + ' | ' + esc(o.vals.join(', ')) + ' | ' + esc(o.eff.join('; ') || 'только черты и голова на старте') + ' |'));
  o2.push('');
}
fs.writeFileSync(path.join(OUT, '06-resheniya.md'), o2.join('\n') + '\n');

// ---------- места переменных ----------
let o3 = ['# 2б. Приложение: все переменные сохранения и где они пишутся и читаются', '', 'Собрано `razbor.js`: каждое обращение к `S.имя` (и `S.p2.*`, `S.p3.*`, `S.ded.*`, `S.tips.*`, `S.ft.*`, `S.lp.*`, `S.last.*`, `S.ag.*`) в собранном коде. Объяснение главных переменных в `02-peremennye.md`. «Запись» это присваивание, `++` или `delete`; изменение элемента вложенного объекта (например `S.done[5] = true`) считается записью в `S.done`.', ''];
o3.push('Всего имён: **' + Object.keys(V).length + '**.', '');
for (const k of Object.keys(V)) {
  const v = V[k], w = v.w, r = v.r;
  const uniq = a => Array.from(new Set(a.map(x => x.at + (x.fn ? ' (' + x.fn + ')' : ''))));
  o3.push('### `' + k + '`');
  o3.push('');
  o3.push('- Пишется (' + w.length + '): ' + (uniq(w).slice(0, 25).join(', ') || 'нигде, только читается') + (uniq(w).length > 25 ? ' …' : ''));
  const ex = Array.from(new Set(w.map(x => x.s).filter(Boolean))).slice(0, 4);
  if (ex.length) o3.push('- Как: ' + ex.map(x => '`' + esc(x) + '`').join('; '));
  o3.push('- Читается (' + r.length + '): ' + (uniq(r).slice(0, 25).join(', ') || 'нигде') + (uniq(r).length > 25 ? ' …' : ''));
  o3.push('');
}
fs.writeFileSync(path.join(OUT, '02-prilozhenie-mesta.md'), o3.join('\n') + '\n');
console.log('03: строк', n, 'сцен', keys.length, '| 06: решений', D.length, '| 02б: переменных', Object.keys(V).length);
