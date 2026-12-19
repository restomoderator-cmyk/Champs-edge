// Проверка квиза Деда: node quizcheck.js
// Банк вопросов (все файлы), набор дня, очки, таймер, подсказка, двор без повторов, виды вопросов, Дед-ведущий, зал, суперигра,
// кнопка байки с родительским замком, регион, загрузка банка из нескольких файлов, оба языка, вёрстка на телефоне. Снимки кладёт рядом (или в QUIZ_OUT).
const { chromium } = require('playwright'); const fs = require('fs'); const http = require('http'); const path = require('path'); const D = __dirname; const OUT = process.env.QUIZ_OUT || D;
require(D + '/quiz-next.js'); const Q = globalThis.CEQuiz;
const MG = D + '/minigames', MAIN = 'quiz-questions.json';
const FILES = [MAIN].concat(fs.readdirSync(MG).filter(f => /^quiz-questions-batch\d+\.json$/.test(f)).sort((a, b) => parseInt(a.match(/\d+/)[0], 10) - parseInt(b.match(/\d+/)[0], 10)));
const checks = []; const ck = (n, ok, d) => checks.push([!!ok, n, d == null ? '' : String(d)]);
const PAGE = 'file://' + MG + '/quiz-all.html';
const TOP = ['history', 'rules', 'mind', 'story', 'sports'], KINDS = ['text', 'silhouette', 'truefalse', 'order', 'number'], TF = { ru: ['Правда', 'Байка'], en: ['True', 'Tall tale'] };
const LIM = { q: 90, fact: 100, opt: 22, ord: 40, num: 14 }; // лимиты длины; у события в «что раньше» свой
const okSrc = s => typeof s === 'string' && /^(https:\/\/|season-app\/)/.test(s);
// правила одного вопроса: возвращает список замечаний
function lint(q) {
  const bad = [], e = m => bad.push((q && q.id) + ': ' + m); if (!q || !q.id) return ['вопрос без номера'];
  const t = q.type || 'text', n = t === 'truefalse' || t === 'order' ? 2 : 4;
  if (!TOP.includes(q.topic)) e('тема'); if (![1, 2, 3].includes(q.diff)) e('сложность'); if (!KINDS.includes(t)) e('тип ' + t);
  if (!(Number.isInteger(q.correct) && q.correct >= 0 && q.correct < n)) e('верный');
  if (!okSrc(q.source)) e('источник'); if (q.source2 != null && (!okSrc(q.source2) || q.source2 === q.source)) e('второй источник');
  if (q.region != null && !['all', 'en'].includes(q.region)) e('регион'); if (q.region === 'en' && q.topic !== 'sports') e('регион en только у других видов спорта');
  if (q.story != null && !(q.story in Q.STORY_LINKS)) e('байки ' + q.story + ' нет в STORY_LINKS');
  for (const l of ['ru', 'en']) {
    if (!q.q || !q.q[l]) e('вопрос ' + l); else if (q.q[l].length > LIM.q) e('вопрос длиннее ' + LIM.q + ' ' + l);
    if (!q.fact || !q.fact[l]) e('факт ' + l); else if (q.fact[l].length > LIM.fact) e('факт длиннее ' + LIM.fact + ' ' + l);
    const o = q.options && q.options[l];
    if (!Array.isArray(o) || o.length !== n || new Set(o).size !== n || o.some(x => !x || typeof x !== 'string')) { e('ответы ' + l); continue; }
    if (t === 'truefalse') { if (o[0] !== TF[l][0] || o[1] !== TF[l][1]) e('у «правда или байка» ответы строго ' + TF[l].join(' / ') + ' ' + l); }
    else if (t === 'order') { if (o.some(x => x.length > LIM.ord)) e('событие длиннее ' + LIM.ord + ' ' + l); }
    else if (t === 'number') { const v = o.map(x => parseFloat(x.replace(/[^\d.\-]/g, ''))); if (o.some(x => !/^\d/.test(x) || x.length > LIM.num) || v.some(isNaN) || new Set(v).size !== 4) e('у «угадай число» каждый ответ начинается с числа (можно с единицей), числа разные, до ' + LIM.num + ' знаков ' + l); }
    else if (o.some(x => x.length > LIM.opt)) e('ответ длиннее ' + LIM.opt + ' ' + l);
    if (t === 'silhouette' && !(q.hints && q.hints[l] && q.hints[l].length === 2 && q.hints[l].every(h => h && h.length <= 30))) e('подсказки силуэта ' + l);
  }
  if (t === 'silhouette' && !['skater', 'goalie'].includes(q.sil)) e('фигура силуэта');
  if (q.topic === 'sports' && !q.sport) e('вид спорта');
  if (q.q && q.options && q.fact && /[Ѐ-ӿ]/.test(JSON.stringify([q.q.en, q.options.en, q.fact.en, q.hints ? q.hints.en : '']))) e('кириллица в английском');
  if (/[—–]/.test(JSON.stringify(q))) e('длинное тире');
  return bad;
}
(async () => {
  /* ---------- 1. банк вопросов: все файлы ---------- */
  const PARTS = {}; let QS = []; const dup = [], idSeen = new Set();
  for (const f of FILES) {
    let part = null, err = ''; try { part = JSON.parse(fs.readFileSync(MG + '/' + f, 'utf8')); part = Array.isArray(part) ? part : part.questions; } catch (e) { err = e.message; }
    if (!Array.isArray(part)) { ck('банк: файл ' + f + ' читается', false, err || 'нет списка questions'); continue; }
    const bad = [].concat(...part.map(lint)); part.forEach(q => { if (q && q.id) { if (idSeen.has(q.id)) dup.push(q.id + ' (' + f + ')'); idSeen.add(q.id); } });
    PARTS[f] = part; QS = QS.concat(part);
    ck('банк: ' + f + ', ' + part.length + ' вопросов: тема, сложность, вид, RU и EN, ответы по виду, факт, источник; длины в пределах', bad.length === 0, bad.slice(0, 6).join('; ') + (bad.length > 6 ? ' ... всего ' + bad.length : ''));
  }
  const M = PARTS[MAIN] || [], byId = id => QS.find(q => q.id === id), kindOf = q => q.type || 'text', isCommon = q => !q.region || q.region === 'all';
  const cnt = k => M.filter(q => q.topic === k).length, hockeyM = M.length - cnt('sports'), sil = QS.filter(q => q.type === 'silhouette').length, sports = new Set(M.filter(q => q.sport).map(q => q.sport));
  ck('файлов банка: ' + FILES.length + ', номера во всём банке не повторяются', dup.length === 0 && FILES.length >= 1, FILES.join(', ') + (dup.length ? ' | повторы: ' + dup.slice(0, 6).join(', ') : ''));
  ck('в главном файле не меньше 100 вопросов', M.length >= 100, M.length + ', во всём банке ' + QS.length);
  ck('главный файл: хоккей около 70%', hockeyM / M.length >= 0.65 && hockeyM / M.length <= 0.75, Math.round(hockeyM / M.length * 100) + '% хоккей: ' + TOP.map(t => t + ' ' + cnt(t)).join(', ') + '; во всём банке ' + Math.round(QS.filter(q => q.topic !== 'sports').length / Math.max(1, QS.length) * 100) + '%');
  ck('главный файл: других видов спорта от 5 до 7', sports.size >= 5 && sports.size <= 7, [...sports].join(', '));
  ck('силуэтов хватает на блок: не меньше 10', sil >= 10, sil);
  const nk = {}; KINDS.forEach(k => { nk[k] = M.filter(q => kindOf(q) === k).length; });
  ck('в главном файле есть примеры каждого нового вида: правда или байка, что раньше, угадай число (по 2-3)', ['truefalse', 'order', 'number'].every(k => nk[k] >= 2), KINDS.map(k => k + ' ' + nk[k]).join(', '));
  const tfM = M.filter(q => q.type === 'truefalse');
  ck('в «правда или байка» есть и правда, и байка', tfM.some(q => q.correct === 0) && tfM.some(q => q.correct === 1), tfM.map(q => q.id + ':' + q.correct).join(' '));
  const stQ = QS.filter(q => q.story), links = Object.entries(Q.STORY_LINKS);
  ck('вопросы про наши байки есть (поле story), номера роликов из таблицы STORY_LINKS', stQ.length >= 2 && stQ.every(q => q.story in Q.STORY_LINKS), stQ.map(q => q.id + ':' + q.story).join(' '));
  ck('STORY_LINKS: таблица на RU и EN, каждая ссылка пустая или https', links.length >= 3 && links.every(([, v]) => ['ru', 'en'].every(l => v[l] === '' || /^https:\/\//.test(v[l]))), links.map(([k, v]) => k + (v.ru || v.en ? '' : ' (пусто)')).join(', '));
  const src = fs.readFileSync(D + '/quiz-next.js', 'utf8') + fs.readFileSync(MG + '/quiz.html', 'utf8') + fs.readFileSync(MG + '/build_quiz.py', 'utf8');
  ck('в коде, песочнице и сборке нет длинного тире', !/—/.test(src), '');
  const js = fs.readFileSync(D + '/quiz-next.js', 'utf8'), lsUse = (js.match(/\.(getItem|setItem)\(/g) || []).length, lsLines = js.split('\n').filter(l => /\.(getItem|setItem)\(/.test(l));
  ck('localStorage в движке только внутри try/catch', lsUse > 0 && lsLines.every(l => { const parts = l.split(/\.(?:getItem|setItem)\(/); return parts.slice(0, -1).every(p => /try \{[^}]*$/.test(p)); }), lsUse + ' обращений');
  ck('Дед: только рисунки художника ch_grandfather_*, все четыре позы лежат в assets', ['point', 'cross', 'note', 'paper'].every(p => fs.existsSync(D + '/assets/ch_grandfather_' + p + '.png')) && !/ch_(?!grandfather)[a-z]+_[a-z]+\.png/.test(js), '');
  let bankFile = null; try { bankFile = JSON.parse(fs.readFileSync(MG + '/quiz-bank.json', 'utf8')); } catch (e) {}
  ck('сборка: quiz-bank.json перечисляет все файлы банка (после нового файла запустить build_quiz.py)', bankFile && JSON.stringify(bankFile.files) === JSON.stringify(FILES) && bankFile.total === QS.length, bankFile ? JSON.stringify(bankFile) : 'нет файла');

  /* ---------- 2. движок без браузера: слияние файлов, регион, двор ---------- */
  const mk = (id, extra) => Object.assign({ id, topic: 'history', diff: 1, type: 'text', q: { ru: 'в', en: 'q' }, options: { ru: ['а', 'б', 'в', 'г'], en: ['a', 'b', 'c', 'd'] }, correct: 0, fact: { ru: 'ф', en: 'f' }, source: 'https://example.com' }, extra || {});
  const A = { questions: [mk('x1'), mk('x2')] }, B2 = { questions: [mk('x2', { diff: 3 }), mk('x3'), mk('us1', { topic: 'sports', sport: 'baseball', region: 'en' })] };
  const mg = Q.merge([A, B2]).questions;
  ck('слияние файлов: вопросы складываются, повтор номера не берётся (остаётся первый)', mg.length === 4 && mg.find(q => q.id === 'x2').diff === 1 && Q.merge(A, B2).questions.length === 4, mg.map(q => q.id).join(' '));
  ck('регион: вопрос «только EN» не считается в русской версии', Q.count([A, B2], 'ru') === 3 && Q.count([A, B2], 'en') === 4, Q.count([A, B2], 'ru') + ' / ' + Q.count([A, B2], 'en'));
  const big = []; for (let i = 0; i < 40; i++) big.push(mk('c' + String(i).padStart(2, '0'), { diff: 1 + i % 3 })); for (let i = 0; i < 12; i++) big.push(mk('u' + i, { topic: 'sports', sport: i % 2 ? 'baseball' : 'amfootball', region: 'en' }));
  let dayUs = 0, yardRu = 0, yardEn = 0; for (let d = 0; d < 30; d++) dayUs += Q.pickDay(big, 20270101 + d).filter(q => q.region === 'en').length;
  for (let i = 0; i < 30; i++) { let s = i + 1; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; yardRu += Q.pickYard(big, {}, {}, r, 'ru').list.filter(q => q.region === 'en').length; yardEn += Q.pickYard(big, {}, {}, r, 'en').list.filter(q => q.region === 'en').length; }
  ck('регион: вопросы «только EN» не попадают в Матч дня (день один на всех) и в русский двор, а в английском дворе есть', dayUs === 0 && yardRu === 0 && yardEn > 0, `день ${dayUs}, двор RU ${yardRu}, двор EN ${yardEn}`);
  const varied = Q.pickYard(QS, {}, {}, Math.random, 'ru').list.map(kindOf);
  ck('двор: в блоке из свежего запаса есть все новые виды и силуэт', ['truefalse', 'order', 'number', 'silhouette'].every(k => varied.includes(k)) && varied.length === 10, varied.join(' '));

  const b = await chromium.launch(); const errs = [];
  const open = async (w, h, lang, url) => { const c = await b.newContext({ viewport: { width: w || 390, height: h || 844 }, hasTouch: true, deviceScaleFactor: 2 }); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(url || PAGE); await p.waitForTimeout(300); if (lang === 'en') await p.click('[data-lang="en"]'); return p; };
  const st = p => p.evaluate(() => CEQuiz.state());
  const cyr = t => /[Ѐ-ӿ]/.test(t);
  const fact = async p => { await p.evaluate(() => CEQuiz.skipTalk()); return p.innerText('.cq-bub'); };
  // бот: отвечает на текущий вопрос. how: 'ok' верно, 'bad' неверно, 'wait' ждёт конца времени
  const step = async (p, how) => {
    const s = await st(p); if (how === 'wait') { await p.waitForFunction(() => CEQuiz.state() && CEQuiz.state().phase === 'fact', null, { timeout: 15000 }); }
    else { const k = how === 'ok' ? s.correct : (s.correct + 1) % s.n; await p.click('.cq-opt[data-k="' + k + '"]'); }
    await p.click('[data-cq="next"]'); return s;
  };
  const skipSuper = async p => { if ((await st(p)).phase === 'stake') await p.click('[data-cq="skip"]'); };
  const block = async (p, how) => { for (let i = 0; i < 10; i++) await step(p, typeof how === 'function' ? how(i) : how); await skipSuper(p); await p.waitForSelector('[data-cq="done"]'); await p.click('[data-cq="done"]'); return p.evaluate(() => window.__lastQuiz); };
  // запуск блока из готового списка номеров (проба): память не трогает
  const demo = (p, o) => p.evaluate(o => { document.body.classList.add('play'); window.__dr = null; window.__links = []; const oo = Object.assign({ mode: 'yard', questions: window.__quizQuestions, mount: document.getElementById('game'), sound: false, onLink: (u, s) => window.__links.push([u, s]) }, o); if (o.noOnLink) delete oo.onLink;
    CEQuiz.start(oo).then(r => { window.__dr = r; document.body.classList.remove('play'); }); }, o);

  /* ---------- 3. набор дня ---------- */
  const p = await open();
  const emb = await p.evaluate(() => ({ n: window.__quizQuestions.questions.length, files: window.__quizQuestions.files }));
  ck('сборка: в quiz-all.html вшит весь банк из всех файлов', emb.n === QS.length && JSON.stringify(emb.files) === JSON.stringify(FILES), emb.n + ' из ' + QS.length);
  const days = await p.evaluate(() => { const d = window.__quizQuestions, out = {}, sig = q => q.id + ':' + q.type + ':' + q.diff; for (const k of [20261214, 20261215, 20261216, 20270101]) out[k] = CEQuiz.pickDay(d, k).map(sig); out.again = CEQuiz.pickDay(d, 20261214).map(sig);
    const com = d.questions.filter(q => !q.region || q.region === 'all'), nSil = com.filter(q => q.type === 'silhouette').length, C = Math.max(1, Math.min(Math.floor((com.length - nSil) / 9), nSil)); out.C = C;
    const seen = {}; let rep = 0, reg = 0; const base = Math.floor(Date.UTC(2026, 11, 14) / 864e5), start = base - base % C; for (let i = 0; i < C; i++) { const dt = new Date((start + i) * 864e5), key = dt.getUTCFullYear() * 10000 + (dt.getUTCMonth() + 1) * 100 + dt.getUTCDate(); CEQuiz.pickDay(d, key).forEach(q => { if (seen[q.id]) rep++; seen[q.id] = 1; if (q.region && q.region !== 'all') reg++; }); } out.rep = rep; out.reg = reg; out.uniq = Object.keys(seen).length; return out; });
  const d0 = days[20261214];
  ck('в дне 10 вопросов без повторов', d0.length === 10 && new Set(d0).size === 10, d0.join(' '));
  ck('в дне ровно один силуэт, он пятый', d0.filter(x => x.includes('silhouette')).length === 1 && d0[4].includes('silhouette'), d0[4]);
  ck('один и тот же день даёт один и тот же набор', JSON.stringify(d0) === JSON.stringify(days.again), '');
  ck('разные дни дают разные наборы', JSON.stringify(d0) !== JSON.stringify(days[20261215]) && JSON.stringify(days[20261215]) !== JSON.stringify(days[20261216]), '');
  ck('за круг дней ни один вопрос дня не повторяется, вопросов «только EN» в днях нет', days.rep === 0 && days.uniq === days.C * 10 && days.reg === 0, 'круг ' + days.C + ' дней, повторов ' + days.rep + ', разных ' + days.uniq);

  /* ---------- 4. очки: формула ---------- */
  const f = await p.evaluate(() => { const P = CEQuiz.points, q = d => ({ diff: d }); return { fast1: P(q(1), 1, 10, 1, false), slow1: P(q(1), 10, 10, 1, false), mid1: P(q(1), 6, 10, 1, false), fast3: P(q(3), 1, 10, 1, false), s2: P(q(1), 1, 10, 2, false), s3: P(q(1), 1, 10, 3, false), hint: P(q(1), 1, 10, 1, true), noT: P(q(2), 3, 0, 1, false), cfg: CEQuiz.cfg }; });
  ck('верный ответ даёт очки, быстрый больше медленного', f.slow1 === 100 && f.fast1 === 150 && f.mid1 > f.slow1 && f.mid1 < f.fast1, `быстро ${f.fast1}, средне ${f.mid1}, под конец ${f.slow1}`);
  ck('сложный вопрос стоит дороже', f.fast3 > f.fast1, `сложный ${f.fast3}, лёгкий ${f.fast1}`);
  ck('серия из 3 верных включает множитель', f.s2 === f.fast1 && f.s3 === Math.round(f.fast1 * f.cfg.streakMul), `2 подряд ${f.s2}, 3 подряд ${f.s3}`);
  ck('подсказка делит очки вопроса пополам', f.hint === Math.round(f.fast1 / 2), f.hint);
  ck('без таймера бонуса за скорость нет', f.noT === 150, f.noT);
  ck('в дне и во дворе 10 секунд на ответ, в блоке 10 вопросов', f.cfg.time.day === 10 && f.cfg.time.yard === 10 && f.cfg.perBlock === 10, '');

  /* ---------- 5. блок дня проходится, очки сходятся ---------- */
  await p.click('#day'); await p.waitForSelector('.cq-opt');
  const s0 = await st(p); ck('день: таймер 10 секунд, идёт вниз', s0.limit === 10 && s0.mode === 'day', s0.limit);
  await p.screenshot({ path: OUT + '/quiz-1-vopros-ru.png' });
  await p.waitForTimeout(1300); const s1 = await st(p); ck('время на табло убывает', s1.left < 9.2 && s1.left > 7.5, s1.left.toFixed(2));
  // первый вопрос верно: сначала реплика Деда, потом факт
  await p.click('.cq-opt[data-k="' + s0.correct + '"]'); await p.waitForTimeout(250);
  const bub1 = await p.innerText('.cq-bub'), sA = await st(p), q0 = byId(s0.id);
  ck('после ответа верный подсвечен, на месте времени итог с очками, Дед сначала говорит своё, а не факт', (await p.$$('.cq-opt.ok')).length === 1 && /^ВЕРНО\. \+\d+$/.test(await p.innerText('.cq-verdict.ok')) && sA.said.length > 3 && bub1.includes(sA.said) && !bub1.includes(q0.fact.ru), sA.said);
  await p.screenshot({ path: OUT + '/quiz-2-otvet-replika-ru.png' });
  await p.waitForFunction(() => !!document.querySelector('[data-cq="fact"]'), null, { timeout: 4000 }).catch(() => {});
  ck('через секунду с небольшим Дед говорит факт', (await p.innerText('.cq-bub')).includes(q0.fact.ru), '');
  await p.screenshot({ path: OUT + '/quiz-2-otvet-fakt-ru.png' });
  const left1 = (await st(p)).left; await p.waitForTimeout(600); ck('после ответа время стоит', (await st(p)).left === left1, '');
  await p.click('[data-cq="next"]');
  for (let i = 1; i < 10; i++) { const s = await st(p); if (i === 4) { await p.screenshot({ path: OUT + '/quiz-3-siluet-ru.png' }); } if (i === 6) { await p.click('.cq-opt[data-k="' + ((s.correct + 1) % s.n) + '"]'); await p.waitForTimeout(200); await p.screenshot({ path: OUT + '/quiz-4-oshibka-ru.png' }); await p.click('[data-cq="next"]'); } else await step(p, 'ok'); }
  const sS = await st(p); ck('после десятого вопроса Дед зовёт в суперигру', sS.phase === 'stake' && (await p.$$('[data-cq="stake"]')).length === 3, sS.phase);
  await p.click('[data-cq="skip"]');
  await p.waitForSelector('[data-cq="done"]'); await p.waitForTimeout(200); await p.screenshot({ path: OUT + '/quiz-5-itog-ru.png' });
  const shown = +(await p.innerText('[data-cq="total"]')).split('\n')[0]; await p.click('[data-cq="done"]');
  const r = await p.evaluate(() => window.__lastQuiz);
  ck('блок дня пройден: результат отдан наружу', r && r.mode === 'day' && r.total === 10 && r.answers.length === 10 && !r.aborted, JSON.stringify({ score: r.score, correct: r.correct, best: r.bestStreak }));
  ck('верных 9, лучшая серия 6 (ошибка была седьмой)', r.correct === 9 && r.bestStreak === 6, r.correct + ' / ' + r.bestStreak);
  ck('сумма очков равна сумме за вопросы и стоит на итоге', r.score === r.answers.reduce((a, x) => a + x.points, 0) && shown === r.score && r.score <= r.maxScore && r.blockScore === r.score, r.score + ' из ' + r.maxScore);
  ck('суперигру можно пропустить: очки остались как есть', r.super && r.super.skipped === true && r.super.delta === 0, JSON.stringify(r.super));
  const a = r.answers;
  ck('множитель в игре: третий верный подряд дороже такого же без серии', a[2].points >= Math.round((f.cfg.base[byId(a[2].id).diff]) * 1.5) && a[1].points < Math.round((f.cfg.base[byId(a[1].id).diff] + 50) * 1.5) && a[1].points <= f.cfg.base[byId(a[1].id).diff] + 50, a.map(x => x.points).join(' '));
  ck('после ошибки серия начинается заново', a[6].points === 0 && a[7].streak === 1 && a[8].points <= f.cfg.base[byId(a[8].id).diff] + 50, '');
  ck('первая попытка дня идёт в зачёт, вторая нет', r.counted === true, '');
  await p.click('#day'); await p.waitForSelector('.cq-opt');
  for (let i = 0; i < 10; i++) await step(p, 'bad');
  ck('ноль очков: суперигры нет, сразу итог', (await st(p)).phase === 'result', (await st(p)).phase); await p.click('[data-cq="done"]'); const r2 = await p.evaluate(() => window.__lastQuiz);
  ck('повтор дня: тот же набор, в зачёт не идёт, ноль очков за ошибки', r2.counted === false && r2.score === 0 && r2.correct === 0 && r2.super === null && JSON.stringify(r2.answers.map(x => x.id)) === JSON.stringify(a.map(x => x.id)), '');

  /* ---------- 6. таймер: время вышло ---------- */
  await p.evaluate(() => { document.body.classList.add('play'); window.__t = CEQuiz.start({ mode: 'yard', questions: window.__quizQuestions, mount: document.getElementById('game'), time: 1.5, sound: false }).then(r => { window.__tr = r; document.body.classList.remove('play'); }); });
  await p.waitForFunction(() => CEQuiz.state().phase === 'fact', null, { timeout: 5000 }); await p.waitForTimeout(150);
  const tb = (await p.innerText('.cq-time')) + ' ' + (await p.innerText('.cq-bub')), tS = await st(p);
  ck('время вышло: ответ не засчитан, верный показан, Дед шутит про время, потом факт', (await p.$$('.cq-opt.ok')).length === 1 && (await p.$$('.cq-opt.bad')).length === 0 && tb.toUpperCase().includes('ВРЕМЯ ВЫШЛО') && tb.includes(tS.said) && (await fact(p)).includes(byId(tS.id).fact.ru), tS.said);
  await p.screenshot({ path: OUT + '/quiz-6-vremya-vyshlo.png' });
  await p.click('[data-cq="close"]'); await p.waitForFunction(() => window.__tr); const tr = await p.evaluate(() => window.__tr);
  ck('выход крестиком отдаёт прерванный результат', tr.aborted === true && tr.answers.length === 1 && tr.answers[0].timeout === true && tr.score === 0, '');

  /* ---------- 7. подсказка ---------- */
  const text10 = QS.filter(q => kindOf(q) === 'text' && isCommon(q)).slice(0, 10).map(q => q.id);
  await demo(p, { ids: text10, time: 10 }); await p.waitForSelector('.cq-opt');
  const h0 = await st(p); await p.click('[data-cq="hint"]'); await p.waitForTimeout(100);
  const gone = await p.$$eval('.cq-opt.gone', l => l.map(x => +x.getAttribute('data-k')));
  ck('подсказка убирает два неверных ответа', gone.length === 2 && !gone.includes(h0.correct), gone.join(','));
  await p.screenshot({ path: OUT + '/quiz-7-podskazka-ru.png' });
  await p.click('.cq-opt[data-k="' + gone[0] + '"]', { force: true }).catch(() => {}); ck('убранный ответ нажать нельзя', (await st(p)).phase === 'ask', '');
  await p.click('.cq-opt[data-k="' + h0.correct + '"]'); await p.click('[data-cq="next"]');
  ck('подсказка одна на блок: на втором вопросе её уже нет', !(await p.$('[data-cq="hint"]')) && (await st(p)).hints === 0, '');
  for (let i = 1; i < 10; i++) await step(p, 'ok'); await skipSuper(p); await p.click('[data-cq="done"]'); const hr = await p.evaluate(() => window.__dr);
  const hq = byId(hr.answers[0].id); ck('вопрос с подсказкой принёс половину очков', hr.hintUsed && hr.answers[0].hint && hr.answers[0].points <= Math.round((f.cfg.base[hq.diff] + 50) / 2) && hr.answers[0].points >= Math.round(f.cfg.base[hq.diff] / 2), hr.answers[0].points + ' при базе ' + f.cfg.base[hq.diff]);
  ck('десять верных подряд: серия 10', hr.correct === 10 && hr.bestStreak === 10, '');

  /* ---------- 8. двор без повторов ---------- */
  await p.evaluate(() => CEQuiz.resetSeen()); await p.click('[data-tm="0"]');
  const today = await p.evaluate(() => CEQuiz.pickDay(window.__quizQuestions, new Date()).map(q => q.id)); const seen = new Set(); let rep = 0, resetAt = 0, sil1 = 0, noT = null, sportsMax = 0, newKinds = 0;
  const ruPool = QS.filter(isCommon).length - today.length, fullBlocks = Math.floor(ruPool / 10), silPool = QS.filter(q => q.type === 'silhouette' && !today.includes(q.id)).length, silBlocks = Math.min(fullBlocks, silPool);
  for (let n = 1; n <= fullBlocks + 1; n++) { await p.click('#yard'); await p.waitForSelector('.cq-opt'); if (n === 1) noT = await st(p); const yr = await block(p, 'ok'); if (yr.memoryReset) { resetAt = n; break; }
    yr.answers.forEach(x => { if (seen.has(x.id)) rep++; seen.add(x.id); }); if (n <= silBlocks && yr.answers.filter(x => byId(x.id).type === 'silhouette').length === 1) sil1++; if (n === 1) newKinds = new Set(yr.answers.map(x => kindOf(byId(x.id)))).size; sportsMax = Math.max(sportsMax, yr.answers.filter(x => byId(x.id).topic === 'sports').length); }
  ck('двор: ' + fullBlocks + ' блоков подряд без единого повтора', rep === 0 && seen.size === fullBlocks * 10, 'повторов ' + rep + ', разных вопросов ' + seen.size);
  ck('двор не берёт сегодняшние вопросы Матча дня', today.every(id => !seen.has(id)), '');
  ck('двор: запас кончился на блоке ' + (fullBlocks + 1) + ', память сброшена, пошёл новый круг', resetAt === fullBlocks + 1, 'сброс на блоке ' + resetAt);
  ck('двор: пока силуэты есть в запасе, в блоке ровно один', sil1 === silBlocks, sil1 + ' из ' + silBlocks);
  ck('двор: в первом блоке не меньше четырёх разных видов вопросов', newKinds >= 4, newKinds);
  ck('двор без таймера: времени на табло нет', noT.limit === 0 && noT.mode === 'yard', '');
  const cntSeen = await p.evaluate(() => CEQuiz.seenCount()); ck('после сброса в памяти только вопросы нового круга', cntSeen === 10, cntSeen);
  await p.click('#reset'); ck('кнопка сброса памяти обнуляет виденные', (await p.evaluate(() => CEQuiz.seenCount())) === 0 && (await p.innerText('#seen')).includes('0 из ' + QS.filter(isCommon).length), await p.innerText('#seen'));
  ck('кнопка «← ДВОР» на месте и ведёт во двор', (await p.innerText('#back')) === '← ДВОР' && (await p.getAttribute('#back', 'href')) === 'dvor.html' && await p.isVisible('#back'), '');
  await p.screenshot({ path: OUT + '/quiz-0-menu-ru.png' });
  // память переживает перезагрузку страницы
  await p.click('#yard'); await p.waitForSelector('.cq-opt'); const y1 = await block(p, 'ok'); await p.reload(); await p.waitForTimeout(300); await p.click('#yard'); await p.waitForSelector('.cq-opt'); const y2 = await block(p, 'ok');
  ck('память виденных переживает перезагрузку страницы', y2.answers.every(x => !y1.answers.some(z => z.id === x.id)), '');

  /* ---------- 9. виды вопросов: у каждого свой экран ---------- */
  const one = k => QS.find(q => kindOf(q) === k && isCommon(q)), qT = one('truefalse'), qO = one('order'), qN = one('number'), qX = QS.find(q => kindOf(q) === 'text' && q.diff === 1), qH = QS.find(q => kindOf(q) === 'text' && q.diff === 3);
  const geo = sel => p.$$eval(sel, l => l.map(x => { const r = x.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), t: x.innerText.trim() }; }));
  await demo(p, { ids: [qT.id, qO.id, qN.id, qX.id, qH.id], time: 10, superGame: false, talkMs: 60000 }); await p.waitForSelector('.cq-opt');
  let g = await geo('.cq-opt'), s = await st(p);
  ck('правда или байка: две большие кнопки рядом, слева «ПРАВДА», справа «БАЙКА»', s.kind === 'truefalse' && g.length === 2 && g[0].y === g[1].y && g[0].x < g[1].x && g[0].t.includes('ПРАВДА') && g[1].t.includes('БАЙКА') && g[0].h >= 80 && JSON.stringify(s.order) === '[0,1]', JSON.stringify(g.map(x => [x.t.replace(/\s+/g, ' '), x.w, x.h])));
  ck('правда или байка: на табло заголовок вида и утверждение в кавычках', (await p.innerText('.cq-board')).includes('ПРАВДА ИЛИ БАЙКА?') && (await p.innerText('.cq-q')) === '«' + qT.q.ru + '»', '');
  ck('два ответа: подсказка не тратится и не нажимается', !(await p.$('[data-cq="hint"]')) && await p.isDisabled('[data-cq="nohint"]') && s.hints === 1, await p.innerText('.cq-foot'));
  await p.screenshot({ path: OUT + '/quiz-9-pravda-ili-bajka-ru.png' });
  await p.click('.cq-opt[data-k="' + s.correct + '"]'); ck('правда или байка: верная кнопка подсвечена', (await p.$$('.cq-opt.ok')).length === 1 && (await p.$$('.cq-opt.dim')).length === 1, ''); await p.click('[data-cq="next"]');
  g = await geo('.cq-opt'); s = await st(p);
  ck('что было раньше: две карточки событий одна под другой, между ними «ИЛИ»', s.kind === 'order' && g.length === 2 && g[0].x === g[1].x && g[1].y > g[0].y + g[0].h && (await p.innerText('.cq-or')) === 'ИЛИ' && g.every(x => qO.options.ru.some(o => x.t.includes(o))), JSON.stringify(g.map(x => [x.w, x.h])));
  await p.screenshot({ path: OUT + '/quiz-9-chto-ranshe-ru.png' });
  await p.click('.cq-opt[data-k="' + ((s.correct + 1) % 2) + '"]'); ck('что было раньше: ошибка красная, верное событие зелёное', (await p.$$('.cq-opt.ok')).length === 1 && (await p.$$('.cq-opt.bad')).length === 1, ''); await p.click('[data-cq="next"]');
  g = await geo('.cq-opt'); s = await st(p); const nums = g.map(x => parseFloat(x.t.replace(/[^\d.]/g, '')));
  ck('угадай число: четыре крупных числа сеткой 2×2 по возрастанию', s.kind === 'number' && g.length === 4 && g[0].y === g[1].y && g[2].y === g[3].y && g[0].x === g[2].x && g[2].y > g[0].y && nums.every((v, i) => !i || v > nums[i - 1]), nums.join(' '));
  ck('угадай число: подсказка Деда работает', !!(await p.$('[data-cq="hint"]')), '');
  await p.screenshot({ path: OUT + '/quiz-9-ugadaj-chislo-ru.png' });
  await p.click('[data-cq="hint"]'); ck('угадай число: подсказка убрала два числа', (await p.$$('.cq-opt.gone')).length === 2, ''); await p.click('.cq-opt[data-k="' + s.correct + '"]'); await p.click('[data-cq="next"]');
  g = await geo('.cq-opt'); s = await st(p);
  ck('обычный вопрос: четыре ответа столбиком', s.kind === 'text' && g.length === 4 && g.every((x, i) => !i || (x.x === g[0].x && x.y > g[i - 1].y)), '');

  /* ---------- 10. Дед-ведущий и зал ---------- */
  const poseOf = () => p.getAttribute('[data-cq="dedimg"]', 'data-pose'), imgOk = () => p.$eval('[data-cq="dedimg"]', im => im.complete && im.naturalWidth === 40 && im.naturalHeight === 84);
  const aud = () => p.$eval('[data-cq="aud"]', c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, has = {}; for (let i = 0; i < d.length; i += 4) has['#' + [d[i], d[i + 1], d[i + 2]].map(v => v.toString(16).padStart(2, '0')).join('')] = 1; return { w: c.width, h: c.height, kids: +(c.getAttribute('data-kids') || 0), coats: ['#2ce8f5', '#3e8948', '#f77622', '#b55088', '#0099db'].filter(c2 => has[c2]).length, lit: !!has['#ffffff'] || !!has['#fee761'] }; });
  const lampLit = () => p.$eval('[data-cq="aud"]', c => { const d = c.getContext('2d').getImageData(20, 0, 1, 1).data; return (d[0] > 240 && d[1] > 220); });
  const a0 = await aud(), sE = await st(p);
  ck('Дед за пультом: рисунок художника 40×84, на вопросе читает с листа', await imgOk() && (await poseOf()) === 'paper' && (await p.$('.cq-desk')) !== null, await poseOf());
  ck('в зале пятеро ребят двора: Штанга, Валенок, Пушка, Рикошет, Юла (куртки пяти цветов)', (a0.coats === 5 || a0.kids === 5) && a0.w >= 100 /* 19.12.2026: зрители рисунками PixelLab, цвета курток другие: считаем по числу рисунков */, JSON.stringify(a0));
  ck('лёгкий вопрос: свет не мигает, зал сидит тихо', sE.flash === false && sE.clap === false && !(await p.$('.cq-board.hard')), '');
  await p.click('.cq-opt[data-k="' + sE.correct + '"]'); await p.waitForTimeout(150);
  const sF = await st(p), chT = await p.innerText('.cq-cheer');
  ck('верный ответ: зал хлопает, Дед показывает и хвалит', sF.clap === true && (await poseOf()) === 'point' && /hop|party/.test(await p.getAttribute('[data-cq="dedbox"]', 'class')) && sF.said.length > 3, sF.said);
  ck('кто-то из ребят кричит с места: имя и короткая реплика', await p.isVisible('.cq-cheer.on') && ['ШТАНГА', 'ВАЛЕНОК', 'ПУШКА', 'РИКОШЕТ', 'ЮЛА'].some(n => chT.includes(n)), chT.replace(/\s+/g, ' '));
  await p.waitForTimeout(400); await p.screenshot({ path: OUT + '/quiz-10-zal-hlopaet-ru.png' });
  ck('нажатие на реплику Деда сразу показывает факт', await (async () => { await p.click('[data-cq="say"]'); return (await p.innerText('.cq-bub')).includes(qX.fact.ru); })(), '');
  await p.click('[data-cq="next"]'); await p.waitForTimeout(260);
  const sH = await st(p), lamps = []; for (let i = 0; i < 6; i++) { lamps.push(await lampLit()); await p.waitForTimeout(130); }
  ck('трудный вопрос: свет в зале мигает, табло мигает, Дед предупреждает', sH.flash === true && !!(await p.$('.cq-board.hard')) && lamps.includes(true) && (await poseOf()) === 'point', lamps.map(x => x ? 1 : 0).join(''));
  await p.screenshot({ path: OUT + '/quiz-10-trudnyj-svet-ru.png' });
  await p.waitForTimeout(1500); ck('свет мигает недолго и гаснет', (await st(p)).flash === false && !(await lampLit()), '');
  await p.click('.cq-opt[data-k="' + ((sH.correct + 1) % 4) + '"]'); await p.waitForTimeout(150); const sB = await st(p);
  ck('после ошибки Дед подбадривает и записывает, зал не хлопает, ребята поддерживают', sB.clap === false && (await poseOf()) === 'note' && sB.said.length > 3 && (await p.innerText('.cq-bub')).includes(sB.said) && await p.isVisible('.cq-cheer.on'), sB.said + ' / ' + (await p.innerText('.cq-cheer')).replace(/\s+/g, ' '));
  await p.screenshot({ path: OUT + '/quiz-10-ded-podbadrivaet-ru.png' });
  await p.evaluate(() => CEQuiz.stop());
  // серия: три верных подряд
  await demo(p, { ids: text10, time: 10, superGame: false, talkMs: 60000 }); await p.waitForSelector('.cq-opt'); const said = [];
  for (let i = 0; i < 5; i++) { const x = await st(p); await p.click('.cq-opt[data-k="' + x.correct + '"]'); await p.waitForTimeout(80); const y = await st(p); said.push([y.said, y.clap, await p.getAttribute('[data-cq="dedbox"]', 'class')]); if (i === 2) await p.screenshot({ path: OUT + '/quiz-10-seriya-ru.png' }); await p.click('[data-cq="next"]'); }
  ck('серия из трёх: Дед называет серию и хлопает вместе с залом', said[2][0].includes('3') && said[2][1] === true && said[2][2].includes('party') && !said[1][2].includes('party'), said[2][0]);
  ck('серия из пяти: у Деда отдельные слова', said[4][0].includes('5') && said[4][0] !== said[2][0].replace('3', '5'), said[4][0]);
  ck('реплики Деда не повторяются подряд слово в слово', new Set(said.map(x => x[0])).size >= 4, said.map(x => x[0]).join(' | '));
  const sx = await st(p); await p.click('.cq-opt[data-k="' + ((sx.correct + 1) % 4) + '"]'); await p.waitForTimeout(80); const sLost = (await st(p)).said; await p.click('[data-cq="next"]');
  const sy = await st(p); await p.click('.cq-opt[data-k="' + sy.correct + '"]'); await p.waitForTimeout(80); const sBack = (await st(p)).said;
  ck('серия сорвалась: Дед не ругает; следующий верный: «вернулся в игру»', sLost.length > 3 && sBack.length > 3 && sLost !== sBack, sLost + ' | ' + sBack);
  await p.evaluate(() => CEQuiz.stop());

  /* ---------- 11. суперигра ---------- */
  const superRun = async (pct, how, o) => { await demo(p, Object.assign({ ids: text10, time: 10, talkMs: 0 }, o || {})); await p.waitForSelector('.cq-opt'); for (let i = 0; i < 10; i++) await step(p, 'ok'); const s1 = await st(p), amounts = await p.$$eval('[data-cq="stake"]', l => l.map(x => x.innerText.replace(/\s+/g, ' ').trim()));
    if (pct === 'shot') { await p.waitForTimeout(300); await p.screenshot({ path: OUT + '/quiz-11-superigra-stavka-ru.png' }); pct = 50; }
    await p.click('[data-cq="stake"][data-p="' + pct + '"]'); await p.waitForSelector('.cq-opt[data-k]'); const s2 = await st(p), foot = await p.innerText('.cq-foot'), board = await p.innerText('.cq-board');
    if (how === 'shot') { await p.waitForTimeout(300); await p.screenshot({ path: OUT + '/quiz-11-superigra-vopros-ru.png' }); how = 'ok'; }
    if (how === 'wait') await p.waitForFunction(() => CEQuiz.state().phase === 'fact', null, { timeout: 15000 }); else await p.click('.cq-opt[data-k="' + (how === 'ok' ? s2.correct : (s2.correct + 1) % s2.n) + '"]');
    await p.waitForTimeout(120); const bub = (await p.innerText('.cq-time')) + ' ' + (await p.innerText('.cq-bub')), s3 = await st(p), btn = await p.innerText('[data-cq="next"]'); await p.click('[data-cq="next"]'); await p.waitForSelector('[data-cq="done"]'); await p.waitForTimeout(150);
    const res = await p.innerText('.cq-res'), total = +(await p.innerText('[data-cq="total"]')).split('\n')[0]; if (o && o.shot) await p.screenshot({ path: OUT + '/' + o.shot });
    await p.click('[data-cq="done"]'); return { s1, s2, s3, amounts, foot, board, bub, btn, res, total, r: await p.evaluate(() => window.__dr) }; };
  const w = await superRun('shot', 'shot', { shot: 'quiz-11-superigra-itog-ru.png' }), sq = byId(w.s2.id), half = Math.round(w.s1.score / 2);
  ck('суперигра: три ставки 25%, 50%, 100% с числом очков, есть «Пропустить»', w.s1.phase === 'stake' && w.amounts.length === 3 && [25, 50, 100].every((pc, i) => w.amounts[i].startsWith(pc + '%') && w.amounts[i].includes(String(Math.round(w.s1.score * pc / 100)))), w.amounts.join(' | '));
  ck('суперигра: один сверхтрудный вопрос не из блока (сложность 3, четыре ответа)', w.s2.super === true && sq && sq.diff === 3 && w.s2.n === 4 && !text10.includes(sq.id) && w.s2.id === w.s1.superId, sq && sq.id + ' ' + sq.q.ru);
  ck('суперигра: без подсказок, ставка на табло, таймер 10 с, свет мигает', /БЕЗ ПОДСКАЗОК/.test(w.foot) && w.board.includes('СТАВКА ' + half) && w.s2.limit === 10 && w.s2.flash === true && w.s2.stake === half, w.foot);
  ck('суперигра: угадал, ставка удвоилась (очки плюс ставка), зал стоит', w.r.super.ok === true && w.r.super.delta === half && w.r.score === w.r.blockScore + half && w.total === w.r.score && w.s3.clap === true && w.bub.toUpperCase().includes('СТАВКА СЫГРАЛА +' + half), w.r.blockScore + ' + ' + half + ' = ' + w.r.score);
  ck('суперигра: в счёт верных и серию не идёт, на итоге своя строка', w.r.correct === 10 && w.r.answers.length === 10 && w.r.bestStreak === 10 && w.res.includes('СУПЕРИГРА: +' + half) && w.btn === 'К ИТОГУ', '');
  const l = await superRun(100, 'bad');
  ck('суперигра: поставил всё и ошибся, ставка сгорела до нуля', l.r.super.ok === false && l.r.super.pct === 100 && l.r.score === 0 && l.r.super.delta === -l.r.blockScore && l.res.includes('СУПЕРИГРА: -' + l.r.blockScore) && l.bub.toUpperCase().includes('СТАВКА СГОРЕЛА'), l.r.blockScore + ' -> ' + l.r.score);
  const l25 = await superRun(25, 'wait', { time: 2 });
  ck('суперигра: 25% и время вышло, сгорела четверть', l25.r.super.ok === false && l25.r.super.stake === Math.round(l25.r.blockScore / 4) && l25.r.score === l25.r.blockScore - l25.r.super.stake, l25.r.blockScore + ' -> ' + l25.r.score);
  const sup2 = await p.evaluate(() => { const g = document.getElementById('game'), o = { mode: 'day', date: 20261214, questions: window.__quizQuestions, mount: g, sound: false, storage: { getItem: () => null, setItem: () => {} } }; CEQuiz.start(Object.assign({ lang: 'ru' }, o)); const a = CEQuiz.state(); CEQuiz.start(Object.assign({ lang: 'en' }, o)); const b2 = CEQuiz.state(); CEQuiz.start(Object.assign({}, o, { date: 20261215 })); const c = CEQuiz.state(); CEQuiz.stop(); return [a.superId, b2.superId, c.superId, a.ids.includes(a.superId)]; });
  ck('суперигра дня: вопрос один на всех по дате и не из набора дня', sup2[0] && sup2[0] === sup2[1] && sup2[3] === false, sup2.join(' '));

  /* ---------- 12. вопросы про наши байки и родительский замок ---------- */
  const qS = stQ.find(isCommon), other = text10.filter(id => id !== qS.id).slice(0, 2), LINK = 'https://example.com/bayka';
  await demo(p, { ids: [qS.id].concat(other), time: 10, superGame: false, talkMs: 0 }); await p.waitForSelector('.cq-opt'); let ss = await st(p);
  await p.click('.cq-opt[data-k="' + ss.correct + '"]');
  ck('ссылки пока пустые: кнопки «Хочешь услышать байку целиком?» нет', !(await p.$('[data-cq="story"]')) && ss.story === false, '');
  await p.evaluate(() => CEQuiz.stop());
  await demo(p, { ids: [qS.id].concat(other), time: 10, superGame: false, talkMs: 0, storyLinks: { [qS.story]: { ru: LINK, en: LINK + '-en' } } }); await p.waitForSelector('.cq-opt'); ss = await st(p);
  ck('до ответа кнопки байки нет', !(await p.$('[data-cq="story"]')), '');
  await p.click('.cq-opt[data-k="' + ss.correct + '"]'); await p.waitForTimeout(100);
  ck('ссылка задана: после ответа кнопка «Хочешь услышать байку целиком?» рядом с «Дальше»', (await p.innerText('[data-cq="story"]')) === 'Хочешь услышать байку целиком?' && await p.isVisible('[data-cq="next"]') && await p.isVisible('[data-cq="report"]'), '');
  await p.screenshot({ path: OUT + '/quiz-12-knopka-bajki-ru.png' });
  await p.click('[data-cq="story"]'); await p.waitForSelector('.cq-gate');
  const ex = async () => (await p.innerText('[data-cq="example"]')).match(/(\d+) × (\d+)/).slice(1).map(Number), type = async v => { for (const ch of String(v)) await p.click('.cq-key[data-v="' + ch + '"]'); };
  let [ga, gb] = await ex();
  ck('родительский замок: окно «только для взрослых» с примером на умножение, ссылка ещё не открыта', ga >= 6 && ga <= 9 && gb >= 6 && gb <= 9 && (await p.innerText('.cq-gate')).includes('ТОЛЬКО ДЛЯ ВЗРОСЛЫХ') && (await p.evaluate(() => window.__links.length)) === 0, ga + ' × ' + gb);
  await p.screenshot({ path: OUT + '/quiz-12-zamok-ru.png' });
  await type(ga * gb + 1); await p.click('.cq-key[data-v="OK"]');
  const [ga2, gb2] = await ex();
  ck('замок: неверный ответ не пускает, просит позвать взрослого, пример новый или тот же, поле пустое', !!(await p.$('.cq-gate')) && (await p.innerText('.cq-gate')).includes('Позови взрослого') && (await p.evaluate(() => window.__links.length)) === 0 && (await p.innerText('[data-cq="example"]')).endsWith('?'), ga2 + ' × ' + gb2);
  await p.click('.cq-key[data-v="OK"]'); ck('замок: пустой ответ не пускает', !!(await p.$('.cq-gate')) && (await p.evaluate(() => window.__links.length)) === 0, '');
  await type(12); await p.click('.cq-key[data-v="⌫"]'); ck('замок: кнопка стирания работает', (await p.innerText('[data-cq="example"]')).endsWith('= 1'), await p.innerText('[data-cq="example"]')); await p.click('.cq-key[data-v="⌫"]');
  await p.click('[data-cq="gateclose"]'); ck('замок: «Назад» закрывает окно, игра на месте', !(await p.$('.cq-gate')) && (await st(p)).phase === 'fact' && (await st(p)).gate === false, '');
  await p.click('[data-cq="story"]'); [ga, gb] = await ex(); await type(ga * gb); await p.click('.cq-key[data-v="OK"]');
  const lk = await p.evaluate(() => window.__links);
  ck('замок: верный ответ открывает ссылку на ролик, окно закрыто', lk.length === 1 && lk[0][0] === LINK && lk[0][1] === qS.story && !(await p.$('.cq-gate')), JSON.stringify(lk));
  await p.click('[data-cq="next"]'); const s2n = await st(p); await p.click('.cq-opt[data-k="' + s2n.correct + '"]');
  ck('у вопроса без поля story кнопки байки нет', !(await p.$('[data-cq="story"]')), ''); await p.evaluate(() => CEQuiz.stop());
  // без своей функции ссылка открывается в новой вкладке; не https не открывается вовсе
  await p.evaluate(() => { window.__opened = []; window.open = (u, t, f) => { window.__opened.push([u, t, f]); return null; }; });
  await demo(p, { ids: [qS.id], time: 0, superGame: false, talkMs: 0, lang: 'en', noOnLink: true, storyLinks: { [qS.story]: { ru: LINK, en: LINK + '-en' } } }); await p.waitForSelector('.cq-opt'); ss = await st(p); await p.click('.cq-opt[data-k="' + ss.correct + '"]');
  await p.click('[data-cq="story"]'); ck('EN: кнопка и замок на английском', (await p.innerText('.cq-gate')).includes('GROWN-UPS ONLY') && !cyr(await p.innerText('#game')), ''); await p.screenshot({ path: OUT + '/quiz-12-zamok-en.png' });
  [ga, gb] = await ex(); await type(ga * gb); await p.click('.cq-key[data-v="OK"]'); const op = await p.evaluate(() => window.__opened);
  ck('ссылка открывается в новой вкладке, для EN своя', op.length === 1 && op[0][0] === LINK + '-en' && op[0][1] === '_blank' && /noopener/.test(op[0][2]), JSON.stringify(op)); await p.evaluate(() => CEQuiz.stop());
  await demo(p, { ids: [qS.id], time: 0, superGame: false, talkMs: 0, storyLinks: { [qS.story]: 'javascript:alert(1)' } }); await p.waitForSelector('.cq-opt'); ss = await st(p); await p.click('.cq-opt[data-k="' + ss.correct + '"]');
  ck('ссылка не https: кнопки нет', !(await p.$('[data-cq="story"]')), ''); await p.evaluate(() => CEQuiz.stop());

  /* ---------- 13. песочница: проба новых видов ---------- */
  await p.reload(); await p.waitForTimeout(300); await p.click('[data-tm="10"]'); const seenBefore = await p.evaluate(() => CEQuiz.seenCount());
  await p.click('#demo'); await p.waitForSelector('.cq-opt'); const dS = await st(p), dKinds = dS.ids.map(id => kindOf(byId(id)));
  ck('песочница: кнопка «Проба новых видов» даёт блок со всеми видами', dS.ids.length === 10 && KINDS.every(k => dKinds.includes(k)), dKinds.join(' '));
  let storyBtn = 0; for (let i = 0; i < 10; i++) { const x = await st(p); await p.click('.cq-opt[data-k="' + x.correct + '"]'); if (await p.$('[data-cq="story"]')) storyBtn++; await p.click('[data-cq="next"]'); }
  ck('песочница: в пробе видна кнопка байки (ссылка на канал), после блока суперигра', storyBtn >= 1 && (await st(p)).phase === 'stake', storyBtn);
  await p.click('[data-cq="skip"]'); await p.click('[data-cq="done"]');
  ck('песочница: проба не трогает память виденных, итог с суперигрой в меню', (await p.evaluate(() => CEQuiz.seenCount())) === seenBefore && (await p.innerText('#last')).includes('Суперигра'), await p.innerText('#last'));
  await p.close();

  /* ---------- 14. оба языка и «день одинаковый у всех» ---------- */
  const e = await open(390, 844, 'en'); await e.screenshot({ path: OUT + '/quiz-0-menu-en.png' });
  ck('EN: меню на английском, кнопка «← BACKYARD»', !cyr((await e.innerText('#menu')).replace('Русский', '')) && (await e.innerText('#back')) === '← BACKYARD', '');
  await e.click('#day'); await e.waitForSelector('.cq-opt');
  const es = await st(e); ck('у другого игрока и на другом языке тот же набор дня и тот же порядок ответов', JSON.stringify(es.ids) === JSON.stringify(a.map(x => x.id)) && JSON.stringify(es.order) === JSON.stringify(s0.order), '');
  ck('EN: на экране вопроса нет русских букв', !cyr(await e.innerText('#game')), ''); await e.screenshot({ path: OUT + '/quiz-1-vopros-en.png' });
  await e.click('.cq-opt[data-k="' + es.correct + '"]'); await e.waitForTimeout(250); const eb = await e.innerText('#game');
  ck('EN: реплика Деда и крик из зала на английском, потом факт на английском', !cyr(eb) && eb.includes((await st(e)).said) && (await fact(e)).includes(byId(es.id).fact.en) && !cyr(await e.innerText('#game')), (await st(e)).said); await e.screenshot({ path: OUT + '/quiz-2-otvet-fakt-en.png' });
  await e.click('[data-cq="next"]'); for (let i = 1; i < 10; i++) { if (i === 4) await e.screenshot({ path: OUT + '/quiz-3-siluet-en.png' }); await step(e, i === 8 ? 'bad' : 'ok'); if (cyr(await e.innerText('#game'))) errs.push('русские буквы в EN на вопросе ' + i); }
  ck('EN: экран ставки суперигры на английском', (await st(e)).phase === 'stake' && !cyr(await e.innerText('#game')) && (await e.innerText('#game')).includes('SUPER GAME'), ''); await e.screenshot({ path: OUT + '/quiz-11-superigra-stavka-en.png' });
  await e.click('[data-cq="stake"][data-p="25"]'); await e.waitForSelector('.cq-opt[data-k]'); const eq = await st(e); ck('EN: вопрос суперигры на английском', !cyr(await e.innerText('#game')), ''); await e.click('.cq-opt[data-k="' + eq.correct + '"]'); await e.waitForTimeout(100); ck('EN: итог ставки на английском', !cyr(await e.innerText('#game')) && (await e.innerText('.cq-time')).toUpperCase().includes('THE BET PAID OFF'), ''); await e.click('[data-cq="next"]');
  await e.waitForSelector('[data-cq="done"]'); await e.waitForTimeout(200); ck('EN: итог на английском', !cyr(await e.innerText('#game')), ''); await e.screenshot({ path: OUT + '/quiz-5-itog-en.png' }); await e.click('[data-cq="done"]');
  // новые виды на английском
  await e.evaluate(ids => { document.body.classList.add('play'); CEQuiz.start({ mode: 'yard', lang: 'en', ids, questions: window.__quizQuestions, mount: document.getElementById('game'), sound: false, superGame: false, talkMs: 0 }); }, [qT.id, qO.id, qN.id]);
  const eg = await e.$$eval('.cq-opt', l2 => l2.map(x => x.innerText.trim())); ck('EN: «True or tall tale?» с кнопками TRUE и TALL TALE', eg.length === 2 && eg[0].includes('TRUE') && eg[1].includes('TALL TALE') && (await e.innerText('.cq-board')).includes('TRUE OR TALL TALE?') && !cyr(await e.innerText('#game')), eg.join(' | ').replace(/\s+/g, ' '));
  await e.screenshot({ path: OUT + '/quiz-9-pravda-ili-bajka-en.png' }); await step(e, 'ok'); ck('EN: «Which came first» с OR между карточками', (await e.innerText('.cq-or')) === 'OR' && !cyr(await e.innerText('#game')), ''); await e.screenshot({ path: OUT + '/quiz-9-chto-ranshe-en.png' }); await step(e, 'ok');
  ck('EN: «Guess the number» без русских букв', !cyr(await e.innerText('#game')) && (await e.innerText('.cq-meta')).includes('GUESS THE NUMBER'), ''); await e.screenshot({ path: OUT + '/quiz-9-ugadaj-chislo-en.png' }); await e.evaluate(() => CEQuiz.stop());
  await e.close();

  /* ---------- 15. загрузчик: quiz.html с сервера берёт все файлы банка ---------- */
  const ROOT = path.dirname(D), MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' }, asked = [];
  const srv = http.createServer((rq, rs) => { const u = decodeURIComponent(rq.url.split('?')[0]), fp = path.join(ROOT, u); asked.push(u); if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { rs.writeHead(404); rs.end(); return; } rs.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream' }); rs.end(fs.readFileSync(fp)); });
  await new Promise(res => srv.listen(0, '127.0.0.1', res)); const port = srv.address().port, before = errs.length;
  const hp = await open(390, 844, 'ru', 'http://127.0.0.1:' + port + '/season-app/minigames/quiz.html'); await hp.waitForFunction(() => !!window.__quizQuestions, null, { timeout: 5000 }).catch(() => {});
  const hN = await hp.evaluate(() => window.__quizQuestions ? window.__quizQuestions.questions.length : -1);
  ck('quiz.html с сервера: банк собран из всех файлов по списку, ошибок загрузки нет', hN === QS.length && FILES.every(f2 => asked.some(u => u.endsWith('/' + f2))) && errs.length === before && (await hp.innerText('#err')) === '', hN + ' из ' + QS.length + ', файлы: ' + asked.filter(u => /quiz-(questions|bank)/.test(u)).map(u => path.basename(u)).join(', '));
  await hp.click('#demo'); await hp.waitForSelector('.cq-opt'); ck('quiz.html с сервера: Дед из папки рисунков художника', await hp.$eval('[data-cq="dedimg"]', im => im.complete && im.naturalWidth === 40 && /assets\/ch_grandfather_(point|paper)\.png$/.test(im.src)), ''); await hp.close(); srv.close();

  /* ---------- 16. вёрстка: весь банк, два языка, два размера телефона ---------- */
  // запас по длине: по вопросу каждого вида с текстами на пределе лимитов
  const W = (n, ch) => { let s3 = ''; while (s3.length < n) s3 += (ch || 'Очень длинное слово') + ' '; return s3.slice(0, n - 1) + '.'; }, Wn = n => W(n).replace('.', 'я'), We = n => W(n, 'Quite long words').replace('.', 'y');
  const MAX = [
    { id: 'zz-text', topic: 'sports', sport: 'athletics', diff: 3, type: 'text', q: { ru: W(90), en: W(90, 'Really long word') }, options: { ru: [1, 2, 3, 4].map(i => Wn(21) + i), en: [1, 2, 3, 4].map(i => We(21) + i) }, correct: 0, fact: { ru: W(100), en: W(100, 'Really long word') }, source: 'https://example.com' },
    { id: 'zz-tf', topic: 'history', diff: 1, type: 'truefalse', story: Object.keys(Q.STORY_LINKS)[0], q: { ru: W(90), en: W(90, 'Really long word') }, options: { ru: TF.ru, en: TF.en }, correct: 1, fact: { ru: W(100), en: W(100, 'Really long word') }, source: 'https://example.com' },
    { id: 'zz-ord', topic: 'history', diff: 2, type: 'order', q: { ru: W(90), en: W(90, 'Really long word') }, options: { ru: [1, 2].map(i => Wn(39) + i), en: [1, 2].map(i => We(39) + i) }, correct: 1, fact: { ru: W(100), en: W(100, 'Really long word') }, source: 'https://example.com' },
    { id: 'zz-num', topic: 'history', diff: 3, type: 'number', q: { ru: W(90), en: W(90, 'Really long word') }, options: { ru: ['100 километров', '200 километров', '300 километров', '400 километров'], en: ['100 kilometers', '200 kilometers', '300 kilometers', '400 kilometers'] }, correct: 2, fact: { ru: W(100), en: W(100, 'Really long word') }, source: 'https://example.com' },
    { id: 'zz-sil', topic: 'history', diff: 2, type: 'silhouette', sil: 'goalie', hints: { ru: [Wn(30), Wn(30)], en: [We(30), We(30)] }, q: { ru: 'Угадай легенду по силуэту', en: 'Guess the legend by the silhouette' }, options: { ru: [1, 2, 3, 4].map(i => Wn(21) + i), en: [1, 2, 3, 4].map(i => We(21) + i) }, correct: 3, fact: { ru: W(100), en: W(100, 'Really long word') }, source: 'https://example.com' }
  ];
  ck('запас по длине: пробные вопросы на пределе лимитов сами проходят правила банка', [].concat(...MAX.map(lint)).length === 0, [].concat(...MAX.map(lint)).join('; '));
  const fit = [], fitMax = [];
  for (const [w2, h2] of [[390, 844], [360, 640]]) for (const lang of ['ru', 'en']) {
    const v = await open(w2, h2, lang);
    const res = await v.evaluate(async ([lang, MAX, link]) => {
      const out = [], outMax = [], d = CEQuiz.merge([window.__quizQuestions, { questions: MAX }]), game = document.getElementById('game'); document.body.classList.add('play'); await document.fonts.ready;
      const seen = {}, mem = { getItem: () => null, setItem: () => {} }; let sink = out;
      const over = (el, name, id) => { if (!el) return; if (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) sink.push(id + ' ' + name + ' ' + el.scrollWidth + 'x' + el.scrollHeight + '>' + el.clientWidth + 'x' + el.clientHeight); };
      const chk = (ph, id) => { const cq = game.querySelector('.cq'); over(cq, ph + ':экран', id); over(game.querySelector('.cq-board'), ph + ':табло', id); over(game.querySelector('.cq-cheer'), ph + ':крик из зала', id); over(game.querySelector('.cq-verdict'), ph + ':итог ответа', id);
        const host = game.querySelector('.cq-host'), bub = game.querySelector('.cq-bub'); if (host && bub) { const hb = host.getBoundingClientRect(), bb = bub.getBoundingClientRect(); if (bb.top < hb.top - 1 || bb.bottom > hb.bottom + 1) sink.push(id + ' ' + ph + ':реплика Деда выше студии ' + Math.round(bb.height) + '>' + Math.round(hb.height)); }
        game.querySelectorAll('.cq-opt,.cq-btn,.cq-key').forEach(b => { if (b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1 || b.getBoundingClientRect().height > 130) sink.push(id + ' ' + ph + ':кнопка ' + b.className); });
        game.querySelectorAll('.cq-opt:not(.gone),.cq-btn:not([disabled]),.cq-key,.cq-x').forEach(b => { const r = b.getBoundingClientRect(); if (r.height < 40 || r.width < 40) sink.push(id + ' ' + ph + ':кнопка мельче 40 ' + b.className + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); });
        const f = game.querySelector('.cq-foot'); if (f && f.getBoundingClientRect().bottom > innerHeight + 1) sink.push(id + ' ' + ph + ':низ за экраном'); if (document.documentElement.scrollWidth > innerWidth) sink.push(id + ' ' + ph + ':ширина'); };
      const tap = sel => { const x = game.querySelector(sel); if (!x) { const z = CEQuiz.state() || {}; sink.push((z.id || '?') + ' нет кнопки ' + sel + ', фаза ' + z.phase); return; } x.click(); };
      const all = d.questions.filter(q => !q.region || q.region === 'all' || q.region === lang), links = {}; all.forEach(q => { if (q.story) links[q.story] = link; });
      const base = { mode: 'yard', lang, questions: d, mount: game, sound: false, storage: mem, time: 10, talkMs: 600000, storyLinks: links, onLink: () => {} };
      for (let i = 0; i < all.length; i += 10) {
        const ids = all.slice(i, i + 10).map(q => q.id); CEQuiz.start(Object.assign({ ids, superGame: false }, base));
        for (let n = 0; n < ids.length; n++) {
          const s = CEQuiz.state(); seen[s.id] = 1; sink = /^zz-/.test(s.id) ? outMax : out;
          chk('вопрос', s.id); if (s.n === 4 && n % 3 === 0 && s.hints > 0) { tap('[data-cq="hint"]'); chk('подсказка', s.id); }
          const miss = [...game.querySelectorAll('.cq-opt:not(.gone)')].map(x => +x.getAttribute('data-k')).find(k => k !== s.correct); tap('.cq-opt[data-k="' + (n % 4 === 3 ? miss : s.correct) + '"]'); chk('реплика', s.id); CEQuiz.skipTalk(); chk('факт', s.id);
          const sb = game.querySelector('[data-cq="story"]'); if (sb) { sb.click(); chk('замок', s.id); const gt = game.querySelector('.cq-gate>div').getBoundingClientRect(); if (gt.top < 0 || gt.bottom > innerHeight) sink.push(s.id + ' замок за экраном'); tap('[data-cq="gateclose"]'); }
          if (n === ids.length - 1) { tap('[data-cq="next"]'); sink = out; over(game.querySelector('.cq'), 'итог', ids[0]); over(game.querySelector('.cq-res'), 'итог:середина', ids[0]); } else tap('[data-cq="next"]');
        }
        CEQuiz.stop();
      }
      // суперигра: экран ставки, каждый трудный вопрос в роли суперигры, итог с её строкой
      sink = out; const hard = all.filter(q => q.diff === 3 && (q.type === 'text' || q.type === 'number' || !q.type)), ids10 = all.filter(q => (q.type || 'text') === 'text' && q.diff < 3).slice(0, 10).map(q => q.id);
      for (let i = 0; i < hard.length; i++) {
        CEQuiz.start(Object.assign({ ids: ids10, superId: hard[i].id }, base)); for (let n = 0; n < 10; n++) { tap('.cq-opt[data-k="' + CEQuiz.state().correct + '"]'); tap('[data-cq="next"]'); }
        sink = /^zz-/.test(hard[i].id) ? outMax : out; chk('ставка', hard[i].id); tap('[data-cq="stake"][data-p="100"]'); const s = CEQuiz.state(); chk('супервопрос', s.id); tap('.cq-opt[data-k="' + (i % 2 ? s.correct : (s.correct + 1) % s.n) + '"]'); chk('суперреплика', s.id); CEQuiz.skipTalk(); chk('суперфакт', s.id);
        tap('[data-cq="next"]'); over(game.querySelector('.cq'), 'суперитог', s.id); over(game.querySelector('.cq-res'), 'суперитог:середина', s.id); CEQuiz.stop();
      }
      return { out, outMax, n: Object.keys(seen).length, want: all.length, hard: hard.length };
    }, [lang, MAX, 'https://example.com/b']);
    fit.push(...res.out.map(x => `${w2}x${h2} ${lang} ${x}`)); fitMax.push(...res.outMax.map(x => `${w2}x${h2} ${lang} ${x}`)); if (res.n !== res.want) fit.push(`${w2}x${h2} ${lang} показано не всё: ${res.n} из ${res.want}`);
    if (w2 === 360) { await v.evaluate(() => { document.body.classList.remove('play'); }); await v.click('#day'); await v.waitForSelector('.cq-opt'); await v.screenshot({ path: OUT + '/quiz-8-malyj-ekran-' + lang + '.png' }); const s4 = await st(v); await v.click('.cq-opt[data-k="' + s4.correct + '"]'); await fact(v); await v.waitForTimeout(200); await v.screenshot({ path: OUT + '/quiz-8-malyj-ekran-fakt-' + lang + '.png' }); await v.evaluate(() => CEQuiz.stop());
      await v.evaluate(([ids, lang]) => { document.body.classList.add('play'); CEQuiz.start({ mode: 'yard', lang, ids, questions: window.__quizQuestions, mount: document.getElementById('game'), sound: false, talkMs: 0 }); }, [[qT.id, qO.id, qN.id], lang]);
      for (const nm of ['pravda', 'ranshe', 'chislo']) { await v.waitForTimeout(150); await v.screenshot({ path: OUT + '/quiz-8-malyj-ekran-' + nm + '-' + lang + '.png' }); await step(v, 'ok'); }
      await v.waitForTimeout(200); await v.screenshot({ path: OUT + '/quiz-8-malyj-ekran-stavka-' + lang + '.png' }); await v.evaluate(() => CEQuiz.stop()); }
    await v.close();
  }
  ck('весь банк на RU и EN влезает: табло, кнопки всех видов, реплика и факт Деда, крик из зала, замок, ставка, итог; экраны 390×844 и 360×640', fit.length === 0, fit.length + ' замечаний: ' + fit.slice(0, 8).join(' | '));
  ck('запас по длине: вопросы каждого вида на пределе лимитов (вопрос 90, факт 100, ответ 22, событие 40, число с единицей 14) тоже влезают', fitMax.length === 0, fitMax.length + ' замечаний: ' + fitMax.slice(0, 8).join(' | '));
  ck('ошибок страницы нет (390×844 и 360×640, оба языка)', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close();
  let fail = 0; for (const [ok, n, d] of checks) { if (!ok) fail++; console.log((ok ? 'OK   ' : 'FAIL ') + n + (d ? '  [' + d.replace(/\s+/g, ' ') + ']' : '')); }
  console.log(fail ? 'ПРОВАЛЕНО: ' + fail + ' из ' + checks.length : 'ВСЕ ПРОВЕРКИ ПРОЙДЕНЫ: ' + checks.length); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
