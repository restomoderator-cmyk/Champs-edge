// Проверка квиза Деда: node quizcheck.js
// Данные вопросов, набор дня, очки, таймер, подсказка, двор без повторов, оба языка, вёрстка на телефоне. Снимки кладёт рядом (или в QUIZ_OUT).
const { chromium } = require('playwright'); const fs = require('fs'); const D = __dirname; const OUT = process.env.QUIZ_OUT || D;
const DATA = JSON.parse(fs.readFileSync(D + '/minigames/quiz-questions.json', 'utf8')); const QS = DATA.questions;
const checks = []; const ck = (n, ok, d) => checks.push([!!ok, n, d == null ? '' : String(d)]);
const PAGE = 'file://' + D + '/minigames/quiz-all.html';
(async () => {
  /* ---------- 1. файл вопросов ---------- */
  const ids = new Set(QS.map(q => q.id)), TOP = ['history', 'rules', 'mind', 'story', 'sports'], bad = [];
  for (const q of QS) {
    const e = m => bad.push(q.id + ': ' + m);
    if (!TOP.includes(q.topic)) e('тема'); if (![1, 2, 3].includes(q.diff)) e('сложность'); if (!['text', 'silhouette'].includes(q.type)) e('тип');
    if (!(q.correct >= 0 && q.correct <= 3)) e('верный');
    if (!q.source || !/^(https:\/\/|season-app\/)/.test(q.source)) e('источник');
    for (const l of ['ru', 'en']) {
      if (!q.q || !q.q[l]) e('вопрос ' + l); else if (q.q[l].length > 90) e('вопрос длиннее 90 ' + l);
      if (!q.fact || !q.fact[l]) e('факт ' + l); else if (q.fact[l].length > 80) e('факт длиннее 80 ' + l);
      const o = q.options && q.options[l]; if (!o || o.length !== 4 || new Set(o).size !== 4) e('ответы ' + l); else if (o.some(x => !x || x.length > 22)) e('ответ длиннее 22 ' + l);
      if (q.type === 'silhouette' && !(q.hints && q.hints[l] && q.hints[l].length === 2 && q.hints[l].every(h => h && h.length <= 30))) e('подсказки силуэта ' + l);
    }
    if (q.type === 'silhouette' && !['skater', 'goalie'].includes(q.sil)) e('фигура силуэта');
    if (q.topic === 'sports' && !q.sport) e('вид спорта');
    if (/[Ѐ-ӿ]/.test(JSON.stringify([q.q.en, q.options.en, q.fact.en, q.hints ? q.hints.en : '']))) e('кириллица в английском');
    if (/[—–]/.test(JSON.stringify(q))) e('длинное тире');
  }
  const cnt = k => QS.filter(q => q.topic === k).length, hockey = QS.length - cnt('sports'), sil = QS.filter(q => q.type === 'silhouette').length, sports = new Set(QS.filter(q => q.sport).map(q => q.sport));
  ck('вопросов 100, номера не повторяются', QS.length === 100 && ids.size === 100, QS.length);
  ck('у каждого вопроса тема, сложность, RU и EN, 4 ответа, факт, источник; длины в пределах', bad.length === 0, bad.slice(0, 6).join('; '));
  ck('хоккей около 70%', hockey >= 65 && hockey <= 75, hockey + '% хоккей: ' + TOP.map(t => t + ' ' + cnt(t)).join(', '));
  ck('других видов спорта от 5 до 7', sports.size >= 5 && sports.size <= 7, [...sports].join(', '));
  ck('силуэтов хватает на блок: не меньше 10', sil >= 10, sil);
  const src = fs.readFileSync(D + '/quiz-next.js', 'utf8') + fs.readFileSync(D + '/minigames/quiz.html', 'utf8');
  ck('в коде и песочнице нет длинного тире', !/—/.test(src), '');

  const b = await chromium.launch(); const errs = [];
  const open = async (w, h, lang) => { const c = await b.newContext({ viewport: { width: w || 390, height: h || 844 }, hasTouch: true, deviceScaleFactor: 2 }); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(PAGE); await p.waitForTimeout(300); if (lang === 'en') await p.click('[data-lang="en"]'); return p; };
  const st = p => p.evaluate(() => CEQuiz.state());
  // бот: отвечает на текущий вопрос. how: 'ok' верно, 'bad' неверно, 'wait' ждёт конца времени
  const step = async (p, how) => {
    const s = await st(p); if (how === 'wait') { await p.waitForFunction(() => CEQuiz.state() && CEQuiz.state().phase === 'fact', null, { timeout: 15000 }); }
    else { const k = how === 'ok' ? s.correct : (s.correct + 1) % 4; await p.click('.cq-opt[data-k="' + k + '"]'); }
    await p.click('[data-cq="next"]'); return s;
  };
  const block = async (p, how) => { for (let i = 0; i < 10; i++) await step(p, typeof how === 'function' ? how(i) : how); await p.waitForSelector('[data-cq="done"]'); await p.click('[data-cq="done"]'); return p.evaluate(() => window.__lastQuiz); };

  /* ---------- 2. набор дня ---------- */
  const p = await open();
  const days = await p.evaluate(() => { const d = window.__quizQuestions, out = {}; for (const k of [20261214, 20261215, 20261216, 20270101]) out[k] = CEQuiz.pickDay(d, k).map(q => q.id + ':' + q.type + ':' + q.diff); out.again = CEQuiz.pickDay(d, 20261214).map(q => q.id + ':' + q.type + ':' + q.diff);
    const seen = {}; let rep = 0; const base = Math.floor(Date.UTC(2026, 11, 14) / 864e5), start = base - base % 10; for (let i = 0; i < 10; i++) { const dt = new Date((start + i) * 864e5), key = dt.getUTCFullYear() * 10000 + (dt.getUTCMonth() + 1) * 100 + dt.getUTCDate(); CEQuiz.pickDay(d, key).forEach(q => { if (seen[q.id]) rep++; seen[q.id] = 1; }); } out.rep = rep; out.uniq = Object.keys(seen).length; return out; });
  const d0 = days[20261214];
  ck('в дне 10 вопросов без повторов', d0.length === 10 && new Set(d0).size === 10, d0.join(' '));
  ck('в дне ровно один силуэт, он пятый', d0.filter(x => x.includes('silhouette')).length === 1 && d0[4].includes('silhouette'), d0[4]);
  ck('один и тот же день даёт один и тот же набор', JSON.stringify(d0) === JSON.stringify(days.again), '');
  ck('разные дни дают разные наборы', JSON.stringify(d0) !== JSON.stringify(days[20261215]) && JSON.stringify(days[20261215]) !== JSON.stringify(days[20261216]), '');
  ck('за круг из 10 дней ни один вопрос дня не повторяется', days.rep === 0 && days.uniq === 100, 'повторов ' + days.rep + ', разных ' + days.uniq);

  /* ---------- 3. очки: формула ---------- */
  const f = await p.evaluate(() => { const P = CEQuiz.points, q = d => ({ diff: d }); return { fast1: P(q(1), 1, 10, 1, false), slow1: P(q(1), 10, 10, 1, false), mid1: P(q(1), 6, 10, 1, false), fast3: P(q(3), 1, 10, 1, false), s2: P(q(1), 1, 10, 2, false), s3: P(q(1), 1, 10, 3, false), hint: P(q(1), 1, 10, 1, true), noT: P(q(2), 3, 0, 1, false), cfg: CEQuiz.cfg }; });
  ck('верный ответ даёт очки, быстрый больше медленного', f.slow1 === 100 && f.fast1 === 150 && f.mid1 > f.slow1 && f.mid1 < f.fast1, `быстро ${f.fast1}, средне ${f.mid1}, под конец ${f.slow1}`);
  ck('сложный вопрос стоит дороже', f.fast3 > f.fast1, `сложный ${f.fast3}, лёгкий ${f.fast1}`);
  ck('серия из 3 верных включает множитель', f.s2 === f.fast1 && f.s3 === Math.round(f.fast1 * f.cfg.streakMul), `2 подряд ${f.s2}, 3 подряд ${f.s3}`);
  ck('подсказка делит очки вопроса пополам', f.hint === Math.round(f.fast1 / 2), f.hint);
  ck('без таймера бонуса за скорость нет', f.noT === 150, f.noT);
  ck('в дне 10 секунд на ответ', f.cfg.time.day === 10 && f.cfg.perBlock === 10, '');

  /* ---------- 4. блок дня проходится, очки сходятся ---------- */
  await p.click('#day'); await p.waitForSelector('.cq-opt');
  const s0 = await st(p); ck('день: таймер 10 секунд, идёт вниз', s0.limit === 10 && s0.mode === 'day', s0.limit);
  await p.screenshot({ path: OUT + '/quiz-1-vopros-ru.png' });
  await p.waitForTimeout(1300); const s1 = await st(p); ck('время на табло убывает', s1.left < 9.2 && s1.left > 7.5, s1.left.toFixed(2));
  // первый вопрос верно: снимок ответа с фактом
  await p.click('.cq-opt[data-k="' + s0.correct + '"]'); await p.waitForTimeout(250);
  ck('после ответа верный подсвечен и Дед говорит факт', (await p.$$('.cq-opt.ok')).length === 1 && (await p.innerText('.cq-bub')).includes(QS.find(q => q.id === s0.id).fact.ru), '');
  await p.screenshot({ path: OUT + '/quiz-2-otvet-fakt-ru.png' });
  const left1 = (await st(p)).left; await p.waitForTimeout(600); ck('после ответа время стоит', (await st(p)).left === left1, '');
  await p.click('[data-cq="next"]');
  for (let i = 1; i < 10; i++) { const s = await st(p); if (i === 4) { await p.screenshot({ path: OUT + '/quiz-3-siluet-ru.png' }); } if (i === 6) { await p.click('.cq-opt[data-k="' + ((s.correct + 1) % 4) + '"]'); await p.waitForTimeout(200); await p.screenshot({ path: OUT + '/quiz-4-oshibka-ru.png' }); await p.click('[data-cq="next"]'); } else await step(p, 'ok'); }
  await p.waitForSelector('[data-cq="done"]'); await p.waitForTimeout(200); await p.screenshot({ path: OUT + '/quiz-5-itog-ru.png' });
  const shown = +(await p.innerText('[data-cq="total"]')).split('\n')[0]; await p.click('[data-cq="done"]');
  const r = await p.evaluate(() => window.__lastQuiz);
  ck('блок дня пройден: результат отдан наружу', r && r.mode === 'day' && r.total === 10 && r.answers.length === 10 && !r.aborted, JSON.stringify({ score: r.score, correct: r.correct, best: r.bestStreak }));
  ck('верных 9, лучшая серия 6 (ошибка была седьмой)', r.correct === 9 && r.bestStreak === 6, r.correct + ' / ' + r.bestStreak);
  ck('сумма очков равна сумме за вопросы и стоит на итоге', r.score === r.answers.reduce((a, x) => a + x.points, 0) && shown === r.score && r.score <= r.maxScore, r.score + ' из ' + r.maxScore);
  const a = r.answers, byId = id => QS.find(q => q.id === id);
  ck('множитель в игре: третий верный подряд дороже такого же без серии', a[2].points >= Math.round((f.cfg.base[byId(a[2].id).diff]) * 1.5) && a[1].points < Math.round((f.cfg.base[byId(a[1].id).diff] + 50) * 1.5) && a[1].points <= f.cfg.base[byId(a[1].id).diff] + 50, a.map(x => x.points).join(' '));
  ck('после ошибки серия начинается заново', a[6].points === 0 && a[7].streak === 1 && a[8].points <= f.cfg.base[byId(a[8].id).diff] + 50, '');
  ck('первая попытка дня идёт в зачёт, вторая нет', r.counted === true, '');
  await p.click('#day'); const r2 = await block(p, 'bad'); ck('повтор дня: тот же набор, в зачёт не идёт, ноль очков за ошибки', r2.counted === false && r2.score === 0 && r2.correct === 0 && JSON.stringify(r2.answers.map(x => x.id)) === JSON.stringify(a.map(x => x.id)), '');

  /* ---------- 5. таймер: время вышло ---------- */
  await p.evaluate(() => { document.body.classList.add('play'); window.__t = CEQuiz.start({ mode: 'yard', questions: window.__quizQuestions, mount: document.getElementById('game'), time: 1.5, sound: false }).then(r => { window.__tr = r; document.body.classList.remove('play'); }); });
  await p.waitForFunction(() => CEQuiz.state().phase === 'fact', null, { timeout: 5000 }); await p.waitForTimeout(150);
  ck('время вышло: ответ не засчитан, верный показан, Дед говорит факт', (await p.$$('.cq-opt.ok')).length === 1 && (await p.$$('.cq-opt.bad')).length === 0 && (await p.innerText('.cq-bub')).toUpperCase().includes('ВРЕМЯ ВЫШЛО'), '');
  await p.screenshot({ path: OUT + '/quiz-6-vremya-vyshlo.png' });
  await p.click('[data-cq="close"]'); await p.waitForFunction(() => window.__tr); const tr = await p.evaluate(() => window.__tr);
  ck('выход крестиком отдаёт прерванный результат', tr.aborted === true && tr.answers.length === 1 && tr.answers[0].timeout === true && tr.score === 0, '');

  /* ---------- 6. подсказка ---------- */
  await p.evaluate(() => CEQuiz.resetSeen()); await p.click('#yard'); await p.waitForSelector('.cq-opt');
  const h0 = await st(p); await p.click('[data-cq="hint"]'); await p.waitForTimeout(100);
  const gone = await p.$$eval('.cq-opt.gone', l => l.map(x => +x.getAttribute('data-k')));
  ck('подсказка убирает два неверных ответа', gone.length === 2 && !gone.includes(h0.correct), gone.join(','));
  await p.screenshot({ path: OUT + '/quiz-7-podskazka-ru.png' });
  await p.click('.cq-opt[data-k="' + gone[0] + '"]', { force: true }).catch(() => {}); ck('убранный ответ нажать нельзя', (await st(p)).phase === 'ask', '');
  await p.click('.cq-opt[data-k="' + h0.correct + '"]'); await p.click('[data-cq="next"]');
  ck('подсказка одна на блок: на втором вопросе её уже нет', !(await p.$('[data-cq="hint"]')) && (await st(p)).hints === 0, '');
  for (let i = 1; i < 10; i++) await step(p, 'ok'); await p.click('[data-cq="done"]'); const hr = await p.evaluate(() => window.__lastQuiz);
  const hq = byId(hr.answers[0].id); ck('вопрос с подсказкой принёс половину очков', hr.hintUsed && hr.answers[0].hint && hr.answers[0].points <= Math.round((f.cfg.base[hq.diff] + 50) / 2) && hr.answers[0].points >= Math.round(f.cfg.base[hq.diff] / 2), hr.answers[0].points + ' при базе ' + f.cfg.base[hq.diff]);
  ck('десять верных подряд: серия 10', hr.correct === 10 && hr.bestStreak === 10, '');

  /* ---------- 7. двор без повторов ---------- */
  await p.evaluate(() => CEQuiz.resetSeen()); await p.click('[data-tm="0"]');
  const today = await p.evaluate(() => CEQuiz.pickDay(window.__quizQuestions, new Date()).map(q => q.id)); const seen = new Set(); let rep = 0, resetAt = 0, sil1 = 0, noT = null, sportsMax = 0;
  for (let n = 1; n <= 10; n++) { await p.click('#yard'); await p.waitForSelector('.cq-opt'); if (n === 1) noT = await st(p); const yr = await block(p, 'ok'); if (yr.memoryReset) { resetAt = n; break; }
    yr.answers.forEach(x => { if (seen.has(x.id)) rep++; seen.add(x.id); }); if (yr.answers.filter(x => byId(x.id).type === 'silhouette').length === 1) sil1++; sportsMax = Math.max(sportsMax, yr.answers.filter(x => byId(x.id).topic === 'sports').length); }
  ck('двор: 9 блоков подряд без единого повтора', rep === 0 && seen.size === 90, 'повторов ' + rep + ', разных вопросов ' + seen.size);
  ck('двор не берёт сегодняшние вопросы Матча дня', today.every(id => !seen.has(id)), '');
  ck('двор: запас кончился на 10-м блоке, память сброшена, пошёл новый круг', resetAt === 10, 'сброс на блоке ' + resetAt);
  ck('двор: в каждом блоке один силуэт', sil1 === 9, sil1);
  ck('двор без таймера: времени на табло нет', noT.limit === 0 && noT.mode === 'yard', '');
  const cntSeen = await p.evaluate(() => CEQuiz.seenCount()); ck('после сброса в памяти только вопросы нового круга', cntSeen === 10, cntSeen);
  await p.click('#reset'); ck('кнопка сброса памяти обнуляет виденные', (await p.evaluate(() => CEQuiz.seenCount())) === 0 && (await p.innerText('#seen')).includes('0 из 100'), await p.innerText('#seen'));
  await p.screenshot({ path: OUT + '/quiz-0-menu-ru.png' });
  // память переживает перезагрузку страницы
  await p.click('#yard'); await p.waitForSelector('.cq-opt'); const y1 = await block(p, 'ok'); await p.reload(); await p.waitForTimeout(300); await p.click('#yard'); await p.waitForSelector('.cq-opt'); const y2 = await block(p, 'ok');
  ck('память виденных переживает перезагрузку страницы', y2.answers.every(x => !y1.answers.some(z => z.id === x.id)), '');
  await p.close();

  /* ---------- 8. оба языка и «день одинаковый у всех» ---------- */
  const e = await open(390, 844, 'en'); await e.screenshot({ path: OUT + '/quiz-0-menu-en.png' }); await e.click('#day'); await e.waitForSelector('.cq-opt');
  const es = await st(e); ck('у другого игрока и на другом языке тот же набор дня и тот же порядок ответов', JSON.stringify(es.ids) === JSON.stringify(a.map(x => x.id)) && JSON.stringify(es.order) === JSON.stringify(s0.order), '');
  const cyr = t => /[Ѐ-ӿ]/.test(t);
  ck('EN: на экране вопроса нет русских букв', !cyr(await e.innerText('#game')), ''); await e.screenshot({ path: OUT + '/quiz-1-vopros-en.png' });
  await e.click('.cq-opt[data-k="' + es.correct + '"]'); await e.waitForTimeout(250); ck('EN: факт на английском', (await e.innerText('.cq-bub')).includes(byId(es.id).fact.en) && !cyr(await e.innerText('#game')), ''); await e.screenshot({ path: OUT + '/quiz-2-otvet-fakt-en.png' });
  await e.click('[data-cq="next"]'); for (let i = 1; i < 10; i++) { if (i === 4) await e.screenshot({ path: OUT + '/quiz-3-siluet-en.png' }); await step(e, i === 8 ? 'bad' : 'ok'); }
  await e.waitForSelector('[data-cq="done"]'); await e.waitForTimeout(200); ck('EN: итог на английском', !cyr(await e.innerText('#game')), ''); await e.screenshot({ path: OUT + '/quiz-5-itog-en.png' }); await e.click('[data-cq="done"]'); await e.close();

  /* ---------- 9. вёрстка: все 100 вопросов, два языка, два размера телефона ---------- */
  const fit = [];
  for (const [w, h] of [[390, 844], [360, 640]]) for (const lang of ['ru', 'en']) {
    const v = await open(w, h, lang);
    const res = await v.evaluate(async ([lang]) => {
      const out = [], d = window.__quizQuestions, game = document.getElementById('game'); document.body.classList.add('play'); await document.fonts.ready;
      const base = Math.floor(Date.UTC(2026, 11, 14) / 864e5), start = base - base % 10, seen = {};
      const over = (el, name, id) => { if (!el) return; if (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) out.push(id + ' ' + name + ' ' + el.scrollHeight + '>' + el.clientHeight); };
      for (let i = 0; i < 10; i++) {
        const dt = new Date((start + i) * 864e5), key = dt.getUTCFullYear() * 10000 + (dt.getUTCMonth() + 1) * 100 + dt.getUTCDate();
        CEQuiz.start({ mode: 'day', date: key, lang, questions: d, mount: game, sound: false, storage: { getItem: () => null, setItem: () => {} } });
        for (let n = 0; n < 10; n++) {
          const s = CEQuiz.state(), cq = game.querySelector('.cq'); seen[s.id] = 1;
          const chk = ph => { over(cq, ph + ':экран', s.id); over(game.querySelector('.cq-board'), ph + ':табло', s.id); const hb = game.querySelector('.cq-host').getBoundingClientRect(), bb = game.querySelector('.cq-bub').getBoundingClientRect(); if (bb.top < hb.top - 1 || bb.bottom > hb.bottom + 1) out.push(s.id + ' ' + ph + ':реплика Деда выше студии ' + Math.round(bb.height) + '>' + Math.round(hb.height));
            game.querySelectorAll('.cq-opt').forEach(b => { if (b.scrollWidth > b.clientWidth + 1 || b.getBoundingClientRect().height > 80) out.push(s.id + ' ' + ph + ':кнопка'); }); const f = game.querySelector('.cq-foot').getBoundingClientRect(); if (f.bottom > innerHeight + 1) out.push(s.id + ' ' + ph + ':низ за экраном'); if (document.documentElement.scrollWidth > innerWidth) out.push(s.id + ' ' + ph + ':ширина'); };
          chk('вопрос'); game.querySelector('.cq-opt[data-k="' + s.correct + '"]').click(); chk('факт'); game.querySelector('[data-cq="next"]').click();
        }
        over(game.querySelector('.cq'), 'итог', key); CEQuiz.stop();
      }
      return { out, n: Object.keys(seen).length };
    }, [lang]);
    fit.push(...res.out.map(x => `${w}x${h} ${lang} ${x}`)); if (res.n !== 100) fit.push('показано не 100 вопросов: ' + res.n);
    if (w === 360) { await v.evaluate(() => { document.body.classList.remove('play'); }); await v.click('#day'); await v.waitForSelector('.cq-opt'); await v.screenshot({ path: OUT + '/quiz-8-malyj-ekran-' + lang + '.png' }); const s = await st(v); await v.click('.cq-opt[data-k="' + s.correct + '"]'); await v.waitForTimeout(200); await v.screenshot({ path: OUT + '/quiz-8-malyj-ekran-fakt-' + lang + '.png' }); }
    await v.close();
  }
  ck('все 100 вопросов на RU и EN влезают: табло, кнопки, реплика Деда, экраны 390×844 и 360×640', fit.length === 0, fit.length + ' замечаний: ' + fit.slice(0, 8).join(' | '));
  ck('ошибок страницы нет', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close();
  let fail = 0; for (const [ok, n, d] of checks) { if (!ok) fail++; console.log((ok ? 'OK   ' : 'FAIL ') + n + (d ? '  [' + d + ']' : '')); }
  console.log(fail ? 'ПРОВАЛЕНО: ' + fail + ' из ' + checks.length : 'ВСЕ ПРОВЕРКИ ПРОЙДЕНЫ: ' + checks.length); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
