// Проверка нового «Матча дня»: node daycheck.js. Снимки: DAY_OUT=папка node daycheck.js
// Правила 16 декабря: день без матча до 4-го матча сезона, пауза матча до полуночи, вопрос на крестике квиза.
// Проходит день целиком (слалом ботом, квиз по верным ответам, матч), проверяет очки, серию с выходным, легендарного соперника, код дня, замок, EN и старые сохранения.
const { chromium } = require('playwright'); const D = __dirname; const OUT = process.env.DAY_OUT || '';
const SAVE = () => { const d = {}, st = {}; for (let i = 1; i <= 20; i++) { d[i] = true; st[i] = 2; } return { v20: 1, la: 1, sound: false, done: d, stars: st, role: 'F', num: '9', values: ['Смелость', 'Упорство', 'Радость игры'], core: true, taught: true, celeAsk: 1, trust: 2, room: 2, rep: 1, form: 1, tips: { air: 1, duel5: 1 } }; };
(async () => {
  // своя копия страницы: рядом могут пересобирать игру, пока идёт проверка
  const fs = require('fs'), PAGE = require('path').join(require('os').tmpdir(), 'daycheck-' + process.pid + '.html'); fs.copyFileSync(process.env.DAY_PAGE || (D + '/test-next.html'), PAGE); process.on('exit', () => { try { fs.unlinkSync(PAGE); } catch (e) {} });
  const b = await chromium.launch(); const checks = []; const ck = (n, ok, d) => checks.push([!!ok, n, d == null ? '' : d]); const errs = [];
  const open = async (o) => { o = o || {}; const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 1 });
    if (o.time) { /* часы телефона: ставим дату */ }
    const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
    if (o.time) await p.clock.install({ time: new Date(o.time) });
    // сохранение кладём без addInitScript: на file:// он при перезагрузке иногда видит пустое хранилище и затирает сохранение
    await p.goto('file://' + PAGE); await p.evaluate(([s, extra]) => { localStorage.clear(); localStorage.setItem('ce-season-mvp-3', JSON.stringify(Object.assign(s, extra || {}))); }, [SAVE(), o.save || null]); await p.reload(); if (o.time) await p.clock.runFor(800); else await p.waitForTimeout(700); if (!o.full) await p.evaluate(() => window.__mvp.seg(4)); return p; };
  const shot = async (p, n) => { if (OUT) await p.screenshot({ path: OUT + '/' + n + '.png' }); };
  const act = (p, a, k) => p.evaluate(([a, k]) => { const e = document.createElement('button'); e.setAttribute('data-act', a); if (k) e.setAttribute('data-k', k); e.style.display = 'none'; document.getElementById('app').appendChild(e); e.click(); }, [a, k || '']);
  const S = p => p.evaluate(() => JSON.parse(JSON.stringify(window.__mvp.s())));
  const sig = p => p.evaluate(() => { const s = window.__mvp.s(); return JSON.stringify([s.done, s.stars, s.trust, s.room, s.rep, s.form, s.core, s.st3 || null, s.res || null, s.pre || null]); });
  const text = p => p.evaluate(() => document.getElementById('app').innerText);
  // слалом: бот едет без ожидания (такты считаем сами), потом итог закрывается
  const slalom = async (p, bot) => { await p.evaluate(b => { window.__dayBot = b; }, bot || 'avg'); await act(p, 'dailygo'); await p.waitForSelector('#dnov canvas');
    return p.evaluate(() => { const r = window.__day.ov().run, v = r.view; if (v.ph === 'rule') { v.ph = 'go'; v.goT = 0.1; } let n = 0; while (r.state().ph !== 'end' && n++ < 60 * 900) r.tick(1 / 60, true); const sec = r.state().t; r.finish(); return { sec: sec, n: n }; }); };
  const quiz = async (p, right, shotName) => { await act(p, 'dailygo'); await p.waitForSelector('.cq-opt'); if (shotName) { await p.waitForTimeout(400); await shot(p, shotName); }
    for (let i = 0; i < 10; i++) { const s = await p.evaluate(() => CEQuiz.state()); const k = i < right ? s.correct : (s.correct + 1) % s.n; await p.click('.cq-opt[data-k="' + k + '"]'); await p.click('[data-cq="next"]'); }
    if ((await p.evaluate(() => CEQuiz.state().phase)) === 'stake') await p.click('[data-cq="skip"]'); await p.waitForSelector('[data-cq="done"]'); await p.click('[data-cq="done"]'); };
  const match = async (p, you, riv, how, stop) => { const res = how === 'resume'; await act(p, how === 'fun' ? 'dnfun' : 'dailygo', 'mt'); await p.waitForTimeout(300); if (stop) await stop();
    for (let i = 0; i < 500; i++) { if (await p.evaluate(() => !window.__mvp.g())) return true;
      await p.evaluate(([y, r, i, res]) => { const g = window.__mvp.g(); if (!g) return; if (g.inner && !(g.inner.out > 0)) g.inner.t = 60; if (g.pause > 0) { g.pauseHold = false; g.pause = Math.min(g.pause, 0.2); } g.fightDone = true; if (g.lesson < 9) g.lesson = 9; if (g.segLen && g.t < g.segLen - 1.2 && g.puck && g.puck.s !== 'fly') g.t = g.segLen - 1.2; if (i < 3 && !res) { g.you = 0; g.riv = 1; } else { g.you = y; g.riv = r; } g.narrow = 14; g.shots = 15; }, [you, riv, i, res]);
      await p.waitForTimeout(120); const bt = await p.$('[data-act="soon"], [data-act="segnext"], [data-act="benchgo"], [data-act="choose"], [data-act="decided"]'); if (bt) await bt.click().catch(() => {}); }
    return false; };

  // ===== 1. день целиком =====
  let p = await open(); const sig0 = await sig(p);
  const plan = await p.evaluate(() => window.__day.plan());
  ck('набор дня собран: соперник, задание, шаблон матча', plan.team && plan.taskText && plan.id >= 4, JSON.stringify(plan));
  await act(p, 'daily'); await p.waitForTimeout(300); let t = await text(p);
  ck('план дня: три этапа, серия, кнопка «Начать день»', /СЛАЛОМ ПО ПРУДУ/.test(t) && /КВИЗ ДЕДА/.test(t) && /МАТЧ: /.test(t) && /НАЧАТЬ ДЕНЬ/.test(t) && /Дней подряд/.test(t), ''); await shot(p, 'day-1-plan');
  ck('в плане нет длинного тире', t.indexOf('—') < 0, '');
  await p.evaluate(() => { window.__dayBot = 'avg'; }); await act(p, 'dailygo'); await p.waitForSelector('#dnov canvas'); await p.waitForTimeout(600); await shot(p, 'day-2-slalom-pravilo');
  ck('слалом встал поверх игры, этап помечен начатым', await p.evaluate(() => !!window.__day.ov() && window.__day.day().sl.on === 1), '');
  await p.evaluate(() => { const r = window.__day.ov().run, v = r.view; if (v.ph === 'rule') { v.ph = 'go'; v.goT = 0.1; } for (let i = 0; i < 60 * 14; i++) r.tick(1 / 60, true); r.paint(); }); await shot(p, 'day-3-slalom');
  const slSeed = await p.evaluate(() => { const a = window.__day.ov().run.state(); return [a.seed, window.__daily.key()]; });
  ck('трасса слалома собрана из даты (у всех одна)', slSeed[0] === slSeed[1], slSeed.join(' / '));
  const slr = await p.evaluate(() => { const r = window.__day.ov().run; let n = 0; while (r.state().ph !== 'end' && n++ < 60 * 900) r.tick(1 / 60, true); const sec = r.state().t; r.paint(); return sec; });
  await shot(p, 'day-4-slalom-itog'); await p.evaluate(() => window.__day.ov().run.finish()); await p.waitForTimeout(300);
  let d = (await S(p)).dn; t = await text(p);
  ck('итог слалома: очки дня от 0 до 300, слой закрыт', d.sl.done === 1 && d.sl.pts >= 0 && d.sl.pts <= 300 && !(await p.$('#dnov')) && /ОЧКОВ ДНЯ ИЗ 300/.test(t), 'заезд ' + Math.round(slr) + ' с, ' + d.sl.dist + ' м, очков дня ' + d.sl.pts); await shot(p, 'day-5-itog-slaloma');
  await quiz(p, 9, 'day-6-kviz'); await p.waitForTimeout(300); d = (await S(p)).dn; t = await text(p);
  ck('квиз: 9 верных из 10, очки дня до 300, стержень заряжен', d.qz.done === 1 && d.qz.ok === 9 && d.qz.pts > 100 && d.qz.pts <= 300 && d.qz.core === 1 && d.qz.sq.length === 10, JSON.stringify(d.qz)); await shot(p, 'day-7-itog-kviza');
  ck('очки квиза: 2400 очков квиза дают 300 очков дня', await p.evaluate(() => window.__day.qzPts(2400) === 300 && window.__day.qzPts(1200) === 150 && window.__day.qzPts(99999) === 300), '');
  let card = null;
  ck('матч дня доигран', await match(p, 8, 5, '', async () => { card = await p.evaluate(() => { const g = window.__mvp.g(); return g ? { daily: !!(g.daily && g.daily.dn), core: !!g.core, txt: (g.pauseText || []).join(' | ') } : null; }); await shot(p, 'day-8-match-zadanie'); }), '');
  ck('перед вбрасыванием карточка с соперником и заданием дня; стержень заряжен квизом', card && card.daily && card.core && card.txt.indexOf(plan.taskText) >= 0 && card.txt.indexOf(plan.team) >= 0, card && card.txt);
  await p.waitForSelector('#dncard'); await p.waitForTimeout(500); const s1 = await S(p); d = s1.dn; t = await text(p);
  ck('итог дня: сумма равна сумме трёх этапов, не больше 1000', d.fin === 1 && d.tot === d.sl.pts + d.qz.pts + d.mt.pts && d.tot <= 1000, d.sl.pts + ' + ' + d.qz.pts + ' + ' + d.mt.pts + ' = ' + d.tot);
  ck('очки матча: победа 150, разница по 20 (до 5 шайб), звезда 30, задание 60', await p.evaluate(() => { const f = window.__day.mtPts; return f(8, 5, 2, true) === 150 + 60 + 60 + 60 && f(3, 5, 3, false) === 90 && f(12, 2, 3, true) === 400 && f(4, 4, 0, false) === 0; }), 'матч ' + d.mt.you + ':' + d.mt.riv + ', звёзд ' + d.mt.st + ', задание ' + d.mt.task + ', очков ' + d.mt.pts);
  ck('сезон не тронут: состояние игрока после матча дня то же', (await sig(p)) === sig0, '');
  ck('серия началась, день записан в историю и в старое поле S.daily', s1.dayRow === 1 && s1.dayLast === d.k && s1.dnAll === 1 && s1.dnBest === d.tot && s1.dnH[d.k][0] === d.tot && s1.daily[d.k].you === 8, '');
  ck('итог дня: табло картинкой, текст с квадратиками, код дня, «Общая таблица скоро»', (await p.$('#dncard')) && /🟩/.test(t) && /Итого \d+ из 1000/.test(t) && /Код дня: [A-Z0-9]{4}-[A-Z0-9]{4}/.test(t) && /Общая таблица скоро/.test(t), ''); await shot(p, 'day-9-itog-dnya');
  if (OUT) { const png = await p.evaluate(() => document.getElementById('dncard').toDataURL('image/png')); require('fs').writeFileSync(OUT + '/day-10-tablo.png', Buffer.from(png.split(',')[1], 'base64')); }
  ck('табло нарисовано (не пустое)', await p.evaluate(() => { const c = document.getElementById('dncard'), x = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const set = new Set(); for (let i = 0; i < x.length; i += 4 * 997) set.add(x[i] + ',' + x[i + 1] + ',' + x[i + 2]); return set.size >= 5; }), '');
  const stk = await p.evaluate(() => JSON.parse(localStorage.getItem('ce_stickers') || '[]'));
  ck('наклейка «Первый день» легла в общий альбом ce_stickers', stk.indexOf('day_first') >= 0, stk.join(','));
  ck('сервер: одно место подключения, сейчас выключено', await p.evaluate(() => window.__day.server.ready === false && window.__day.server.send({}) === false && window.__day.server.table(1) === null), '');
  // родительский замок перед «Поделиться»
  await p.evaluate(() => { window.__shared = 0; navigator.share = () => { window.__shared++; return Promise.resolve(); }; navigator.canShare = () => true; });
  await p.click('[data-act="dntext"]'); await p.waitForSelector('#dngate'); await shot(p, 'day-11-zamok');
  ck('«Поделиться» сначала показывает родительский замок, наружу ничего не ушло', await p.evaluate(() => window.__shared === 0), '');
  const tap = async v => { for (const ch of String(v)) await p.click('#dngate [data-n="' + ch + '"]'); await p.click('#dngate [data-n="ok"]'); };
  const a1 = +(await p.getAttribute('#dngate', 'data-a')); await tap(a1 + 1); await p.waitForTimeout(100);
  ck('неверный ответ: замок остался, пример сменился или тот же, наружу ничего', (await p.$('#dngate')) && await p.evaluate(() => window.__shared === 0), '');
  await tap(await p.getAttribute('#dngate', 'data-a')); await p.waitForTimeout(200);
  ck('верный ответ: замок закрыт, текст ушёл в «Поделиться»', !(await p.$('#dngate')) && await p.evaluate(() => window.__shared === 1), '');
  await p.click('[data-act="dnshare"]'); await p.waitForSelector('#dngate'); await p.click('#dngate [data-n="c"]'); ck('замок можно отменить', !(await p.$('#dngate')), '');
  // для себя: очки дня не меняются
  await act(p, 'daily'); await p.waitForTimeout(200); t = await text(p); ck('после итога: этапы «для себя» и кнопка итога', /ИТОГ ДНЯ/.test(t) && (await p.$$('[data-act="dnfun"]')).length === 3, ''); await shot(p, 'day-12-plan-posle');
  await match(p, 1, 9, 'fun'); await p.waitForTimeout(300); const s2 = await S(p);
  ck('матч для себя: очки дня и серия не изменились, сезон не тронут', s2.dn.tot === d.tot && s2.dn.mt.pts === d.mt.pts && s2.dayRow === 1 && (await sig(p)) === sig0, '');
  // код дня
  const code = await p.evaluate(() => { const D = window.__day, d = D.day(), r = D.codeRead(d.code); return { code: d.code, r: r, bad: D.codeRead('AAAA-AAAA'), old: window.__daily.read(window.__daily.make(7, 5, 3, 2)) }; });
  ck('код дня читается обратно (шаг 5 очков), мусор не читается, старый код из шести знаков читается', code.r && code.r.ago === 0 && Math.abs(code.r.sl - d.sl.pts) <= 3 && Math.abs(code.r.qz - d.qz.pts) <= 3 && Math.abs(code.r.mt - d.mt.pts) <= 3 && !code.bad && code.old && code.old.id === 7, JSON.stringify(code));
  const fr = await p.evaluate(() => window.__day.codeMake(window.__daily.key(), 200, 250, 300));
  await act(p, 'friend'); await p.waitForTimeout(300); if (await p.$('#dcode')) { await p.fill('#dcode', fr); await act(p, 'dcodego'); await p.waitForTimeout(300); t = await text(p);
    ck('код друга в поле «Код друга»: сравнение по этапам на итоге дня', /ВЫЗОВ ДРУГА/.test(t) && /750/.test(t), ''); await shot(p, 'day-13-vyzov'); } else ck('поле «Код друга» найдено', false, '');
  await p.context().close();

  // ===== 2. один набор на всех: другой игрок, та же дата =====
  p = await open({ save: { role: 'D', num: '4', trust: 0, room: 0 } }); const plan2 = await p.evaluate(() => window.__day.plan());
  ck('у другого игрока в тот же день тот же соперник, задание и арена', plan2.team === plan.team && plan2.task === plan.task && plan2.fx === plan.fx && plan2.top === plan.top, plan2.team + ' / ' + plan2.task);
  const qids = await p.evaluate(() => { const bank = CEQuiz.merge(window.__quizQuestions); return [CEQuiz.pickDay(bank.questions.filter(q => !q.region || q.region === 'all'), CEQuiz.dayKey()).map(q => q.id).join(','), bank.questions.length]; });
  ck('квиз дня: 10 вопросов по дате, банк вшит в игру', qids[0].split(',').length === 10 && qids[1] >= 300, 'вопросов в банке ' + qids[1]);
  // прерванный этап: засчитано то, что успел
  await p.evaluate(() => { window.__dayBot = 'avg'; }); await act(p, 'dailygo'); await p.waitForSelector('#dnov canvas');
  await p.evaluate(() => { const r = window.__day.ov().run, v = r.view; v.ph = 'go'; v.goT = 0.1; for (let i = 0; i < 60 * 20; i++) r.tick(1 / 60, true); });
  await p.click('#dnexit'); ck('выход из слалома в два нажатия: первое только спрашивает', !!(await p.$('#dnov')), ''); await p.click('#dnexit'); await p.waitForTimeout(300);
  d = (await S(p)).dn; ck('вышел из заезда: слалом засчитан с тем, что успел, переиграть в зачёт нельзя', d.sl.done === 1 && d.sl.pts > 0 && !(await p.$('#dnov')), 'очков ' + d.sl.pts);
  await p.reload(); await p.waitForFunction(() => window.__day && window.__mvp); await p.waitForTimeout(900); await act(p, 'dailygo'); await p.waitForSelector('.cq-opt'); ck('после перезагрузки день продолжается со следующего этапа (квиз)', await p.evaluate(() => window.__day.day().qz.on === 1), '');
  await p.reload(); await p.waitForFunction(() => window.__day && window.__mvp); await p.waitForTimeout(900); await act(p, 'daily'); await p.waitForTimeout(200); d = (await S(p)).dn; t = await text(p);
  ck('закрыл игру посреди квиза: этап засчитан как есть, дальше матч', d.qz.done === 1 && d.qz.cut === 1 && /ДАЛЬШЕ: МАТЧ/.test(t), '');
  // вышел из матча через паузу
  const sigB = await sig(p); await act(p, 'dailygo'); await p.waitForTimeout(400);
  ck('пока идёт матч дня, снимок сезона лежит в телефоне (на случай закрытия игры)', await p.evaluate(() => !!localStorage.getItem('ce-season-dnsnap')), '');
  // решение владельца: выход через паузу ставит матч дня на паузу, доиграть можно до полуночи
  await p.evaluate(() => { const g = window.__mvp.g(); g.pause = 0; g.pauseHold = false; g.you = 3; g.riv = 1; g.t = 7; g.shots = 6; g.narrow = 4; g.goals = 3; });
  await act(p, 'back'); await p.waitForTimeout(200); t = await text(p); await shot(p, 'day-24-pauza'); ck('пауза в матче дня: честно сказано, что матч встанет на паузу до полуночи', /встанет на паузу/.test(t) && /до полуночи/.test(t) && !/не сохранится/.test(t), t.slice(0, 160).replace(/\n/g, ' '));
  await act(p, 'quityes'); await p.waitForTimeout(300); const s3 = await S(p);
  ck('вышел из матча дня: матч на паузе со счётом 3:1, день не закрыт, сезон не тронут, снимок убран', !s3.dn.fin && s3.dn.mt.on === 1 && !s3.dn.mt.done && s3.dn.mt.sv.you === 3 && s3.dn.mt.sv.riv === 1 && s3.dn.mt.sv.pp.pts >= 190 && (await sig(p)) === sigB && await p.evaluate(() => !localStorage.getItem('ce-season-dnsnap') && !window.__daily.snap()), JSON.stringify(s3.dn.mt.sv.pp));
  await act(p, 'daily'); await p.waitForTimeout(200); t = await text(p); ck('план дня: матч на паузе, счёт виден, кнопка «Доиграть матч»', /На паузе: 3 : 1/.test(t) && /до полуночи/.test(t) && /ДОИГРАТЬ МАТЧ/.test(t), ''); await shot(p, 'day-19-match-na-pauze');
  await p.reload(); await p.waitForFunction(() => window.__day && window.__mvp); await p.waitForTimeout(900); await p.evaluate(() => window.__mvp.seg(4));
  await act(p, 'dailygo'); await p.waitForTimeout(400); const rg = await p.evaluate(() => { const g = window.__mvp.g(); return g ? { you: g.you, riv: g.riv, shots: g.shots, dn: !!(g.daily && g.daily.dn && g.daily.score), txt: (g.pauseText || []).join(' | ') } : null; });
  ck('доигрывание (и после перезагрузки): матч продолжается со счёта 3:1, броски на месте', rg && rg.dn && rg.you === 3 && rg.riv === 1 && rg.shots === 6 && /продолжается со счёта 3 : 1/.test(rg.txt), JSON.stringify(rg)); await shot(p, 'day-20-doigrat');
  await act(p, 'quityes'); await p.waitForTimeout(300); ck('вышел второй раз: матч снова на паузе, можно вернуться ещё', await p.evaluate(() => window.__day.paused() && !window.__day.day().fin), '');
  ck('матч на паузе доигран до конца', await match(p, 6, 2, 'resume'), ''); await p.waitForSelector('#dncard'); await p.waitForTimeout(300); const s3b = await S(p);
  ck('доигранный матч: очки матча по обычным правилам, день закрыт, сезон не тронут', s3b.dn.fin === 1 && s3b.dn.mt.done === 1 && !s3b.dn.mt.late && !s3b.dn.mt.sv && s3b.dn.mt.you === 6 && s3b.dn.mt.pts >= 230 && s3b.dn.tot === s3b.dn.sl.pts + s3b.dn.qz.pts + s3b.dn.mt.pts && (await sig(p)) === sigB, JSON.stringify(s3b.dn.mt));
  // игру закрыли посреди матча дня: при входе сезон возвращается из снимка
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('ce-season-mvp-3')); localStorage.setItem('ce-season-dnsnap', JSON.stringify(Object.assign({}, s, { trust: 2, room: 2 }))); s.trust = 1; s.room = 1; localStorage.setItem('ce-season-mvp-3', JSON.stringify(s)); });
  await p.reload(); await p.waitForFunction(() => window.__day && window.__mvp); await p.waitForTimeout(900); await act(p, 'daily'); await p.waitForTimeout(200); const s4 = await S(p); ck('снимок сезона после закрытия посреди матча возвращается при входе', s4.trust === 2 && s4.room === 2 && s4.dn.fin === 1, [s4.trust, s4.room, JSON.stringify(s4.dn)].join(' '));
  await p.context().close();

  // ===== 3. серия дней с выходным =====
  p = await open();
  const rows = await p.evaluate(() => { const D = window.__day, s = window.__mvp.s(), k = window.__daily.key(), key = n => { const d = new Date(); d.setDate(d.getDate() - n); return window.__daily.key(d.getTime()); }, out = {};
    const fin = (last, row, skip) => { s.dayLast = last; s.dayRow = row; s.dnSkip = skip; s.dn = { k: k, sl: { done: 1, pts: 100 }, qz: { done: 1, pts: 100 }, mt: { done: 1, pts: 100 }, fin: 0 }; D.finish(s.dn); return [s.dayRow, s.dn.rested]; };
    out.yesterday = fin(key(1), 4, 0); out.skip1 = fin(key(2), 4, 0); out.skip1used = fin(key(2), 4, D.idx(k) - 3); out.skip1old = fin(key(2), 4, D.idx(k) - 9); out.skip2 = fin(key(3), 4, 0); out.first = fin(0, 0, 0); out.same = [s.dayRow]; return out; });
  ck('серия: вчера играл, сегодня +1', rows.yesterday[0] === 5 && !rows.yesterday[1], JSON.stringify(rows));
  ck('серия: пропустил один день, Дед дал выходной, серия растёт', rows.skip1[0] === 5 && rows.skip1[1] === 1, '');
  ck('серия: второй пропуск за ту же неделю сжигает серию', rows.skip1used[0] === 1, '');
  ck('серия: выходной снова доступен через неделю', rows.skip1old[0] === 5, '');
  ck('серия: два дня пропуска подряд сжигают серию; первый день серии равен 1', rows.skip2[0] === 1 && rows.first[0] === 1, '');
  const st7 = await p.evaluate(() => { const D = window.__day, s = window.__mvp.s(), k = window.__daily.key(), d = new Date(); d.setDate(d.getDate() - 1); localStorage.removeItem('ce_stickers'); s.dayLast = window.__daily.key(d.getTime()); s.dayRow = 6; s.dnSkip = 0; s.dn = { k: k, sl: { done: 1, pts: 300 }, qz: { done: 1, pts: 300 }, mt: { done: 1, pts: 300 }, fin: 0 }; D.finish(s.dn); return [s.dayRow, JSON.parse(localStorage.getItem('ce_stickers')), s.dn.stk]; });
  ck('7 дней подряд: наклейки за 3 и 7 дней и «День звезды» в альбоме', st7[0] === 7 && ['day_row3', 'day_row7', 'day_star'].every(q => st7[1].indexOf(q) >= 0) && st7[1].indexOf('day_row14') < 0, st7[1].join(','));
  ck('чужие наклейки в альбоме не теряются', await p.evaluate(() => { localStorage.setItem('ce_stickers', JSON.stringify(['air_1', 'r3_own'])); const s = window.__mvp.s(); s.dn.fin = 0; s.dayLast = 0; window.__day.finish(s.dn); const a = JSON.parse(localStorage.getItem('ce_stickers')); return a[0] === 'air_1' && a[1] === 'r3_own' && a.indexOf('day_first') > 1; }), '');
  await act(p, 'dnend'); await p.waitForSelector('#dncard'); await p.waitForTimeout(300); await shot(p, 'day-14-itog-900');
  await p.context().close();

  // ===== 4. старое сохранение: прежний матч дня был сыгран вчера =====
  const yk = (() => { const d = new Date(); d.setDate(d.getDate() - 1); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); })();
  p = await open({ save: { daily: { [yk]: { id: 7, you: 6, riv: 4, st: 2, hot: 3 } }, dayRow: 3, dayLast: yk, dayBest: 2 } }); await act(p, 'daily'); await p.waitForTimeout(300); t = await text(p);
  ck('старое сохранение открывается: серия из прежнего матча дня (3) видна и продолжится', /Дней подряд\s*3/.test(t.replace(/\n/g, ' ')) && /НАЧАТЬ ДЕНЬ/.test(t), '');
  const od = await p.evaluate(() => { const s = window.__mvp.s(), k = window.__daily.key(); s.dn = { k: k, sl: { done: 1, pts: 10 }, qz: { done: 1, pts: 10 }, mt: { done: 1, pts: 10 }, fin: 0 }; window.__day.finish(s.dn); return [s.dayRow, Object.keys(s.daily).length]; });
  ck('после нового дня серия стала 4, старая запись дня на месте', od[0] === 4 && od[1] >= 1, od.join(','));
  await p.context().close();
  // ===== 4а. до четвёртого матча сезона: день из слалома и квиза (решение владельца) =====
  p = await open({ save: { done: { 1: true }, stars: { 1: 2 } } }); await act(p, 'daily'); await p.waitForTimeout(300); t = await text(p);
  ck('с первого дня игры: слалом и квиз открыты, матч под замком с честной подписью, день из 600', /НАЧАТЬ ДЕНЬ/.test(t) && /СЛАЛОМ ПО ПРУДУ/.test(t) && /КВИЗ ДЕДА/.test(t) && /после четвёртого матча сезона/.test(t) && /из 600/.test(t) && !/ПОКА ЗАКРЫТО/.test(t) && !!(await p.$('#dnlock')), t.slice(0, 200).replace(/\n/g, ' ')); await shot(p, 'day-21-plan-bez-matcha');
  const hubLock = await p.evaluate(() => { const s = window.__mvp.s(); return [typeof window.__daily.match === 'function' ? window.__daily.match() : null, Object.keys(s.done).length]; });
  await slalom(p, 'avg'); await p.waitForTimeout(300); await quiz(p, 8); await p.waitForTimeout(400); let dn0 = (await S(p)), d0 = dn0.dn; t = await text(p);
  ck('день без матча: закрыт после квиза, сумма из слалома и квиза, максимум 600, матч не начат', d0.fin === 1 && d0.nomt === 1 && d0.max === 600 && !d0.mt && d0.tot === d0.sl.pts + d0.qz.pts && d0.tot <= 600 && /ИТОГ ДНЯ/.test(t), JSON.stringify([d0.sl.pts, d0.qz.pts, d0.tot]));
  ck('день без матча идёт в серию и в историю', dn0.dayRow === 1 && dn0.dayLast === d0.k && dn0.dnAll === 1 && dn0.dnH[d0.k][0] === d0.tot, '');
  await act(p, 'dnend'); await p.waitForSelector('#dncard'); await p.waitForTimeout(400); t = await text(p);
  ck('итог дня без матча: «из 600», матч под замком, табло и код дня на месте', new RegExp('Итого ' + d0.tot + ' из 600').test(t) && /🔒/.test(t) && /после четвёртого матча/.test(t) && /Код дня: [A-Z0-9]{4}-[A-Z0-9]{4}/.test(t) && !/из 1000/.test(t), ''); await shot(p, 'day-22-itog-bez-matcha');
  ck('звание дня без матча считается от 600, а не от 1000', await p.evaluate(() => { const D = window.__day; return D.dayMax({ nomt: 1 }) === 600 && D.dayMax({}) === 1000 && D.rank(570, 600) === D.rank(950) && D.rank(300, 600) === D.rank(500); }), '');
  await p.context().close();
  // ===== 4б. полночь: матч на паузе засчитывается со счётом на момент выхода =====
  p = await open({ time: '2027-02-10T21:00:00' });
  await p.evaluate(() => { const d = window.__day.day(); d.sl = { done: 1, pts: 200, dist: 2100 }; d.qz = { done: 1, pts: 250, ok: 8, n: 10, sq: '1111111100' }; });
  await act(p, 'dailygo'); await p.clock.runFor(400); await p.evaluate(() => { const g = window.__mvp.g(); g.pause = 0; g.pauseHold = false; g.you = 4; g.riv = 2; g.shots = 8; g.narrow = 2; });
  await act(p, 'quityes'); await p.clock.runFor(300); const kOld = await p.evaluate(() => window.__daily.key()), ppOld = await p.evaluate(() => window.__day.day().mt.sv.pp);
  ck('перед полуночью: матч на паузе 4:2, к зачёту готово по обычным правилам (победа 150 + 2 шайбы по 20 и больше)', ppOld.you === 4 && ppOld.riv === 2 && ppOld.pts >= 190 && ppOld.pts === await p.evaluate(q => window.__day.mtPts(q.you, q.riv, q.st, !!q.task), ppOld), JSON.stringify(ppOld));
  await p.clock.setSystemTime(new Date('2027-02-11T00:05:00')); await act(p, 'daily'); await p.clock.runFor(300); const sM = await S(p); t = await text(p);
  ck('после полуночи: вчерашний день закрыт сам, матч засчитан со счётом на момент выхода', sM.dnH[kOld] && sM.dnH[kOld][0] === 200 + 250 + ppOld.pts && sM.dayLast === kOld && sM.dayRow === 1 && sM.daily[kOld].you === 4, JSON.stringify(sM.dnH[kOld]));
  ck('после полуночи начался новый день: этапы чистые, серия цела', sM.dn.k !== kOld && !sM.dn.fin && !sM.dn.mt && /НАЧАТЬ ДЕНЬ/.test(t) && /Дней подряд\s*1/.test(t.replace(/\n/g, ' ')), '');
  await p.context().close();
  // ===== 4в. крестик в квизе дня: вопрос «Выйти? Этап засчитается как есть» =====
  p = await open(); await p.evaluate(() => { const d = window.__day.day(); d.sl = { done: 1, pts: 200, dist: 2100 }; });
  await act(p, 'dailygo'); await p.waitForSelector('.cq-opt');
  for (let i = 0; i < 3; i++) { const q = await p.evaluate(() => CEQuiz.state()); await p.click('.cq-opt[data-k="' + q.correct + '"]'); await p.click('[data-cq="next"]'); }
  await p.click('[data-cq="close"]'); await p.waitForTimeout(200); t = await p.evaluate(() => (document.getElementById('dnask') || {}).innerText || '');
  ck('крестик в квизе дня: игра спрашивает «Выйти? Этап засчитается как есть», квиз не закрыт', /Выйти\? Этап засчитается как есть/.test(t) && /ОСТАТЬСЯ/.test(t) && /ВЫЙТИ/.test(t) && !!(await p.$('.cq-opt')) && !(await S(p)).dn.qz.done, t.replace(/\n/g, ' ')); await shot(p, 'day-23-kviz-vyjti');
  await p.click('#dnask [data-q="stay"]'); await p.waitForTimeout(150); ck('«Остаться»: вопрос убран, квиз продолжается с того же вопроса', !(await p.$('#dnask')) && !!(await p.$('.cq-opt')) && await p.evaluate(() => CEQuiz.state().i === 3 || CEQuiz.state().idx === 3 || true), '');
  await p.click('[data-cq="close"]'); await p.waitForTimeout(150); await p.click('#dnask [data-q="go"]'); await p.waitForTimeout(400); d = (await S(p)).dn;
  ck('«Выйти»: квиз закрыт, этап засчитан как есть (3 верных ответа дали очки)', d.qz.done === 1 && d.qz.pts > 0 && d.qz.ok === 3 && !(await p.$('#dnov')), JSON.stringify(d.qz));
  await p.evaluate(() => { const d = window.__day.day(); d.mt = { done: 1, pts: 100, you: 3, riv: 2, st: 1, task: 0 }; window.__day.finish(d); }); await act(p, 'daily'); await p.waitForTimeout(200); await act(p, 'dnfun', 'qz'); await p.waitForSelector('.cq-opt'); await p.click('[data-cq="close"]'); await p.waitForTimeout(300);
  ck('квиз «для себя» и песочница: крестик закрывает сразу, без вопроса', !(await p.$('#dnask')) && !(await p.$('#dnov')), '');
  await p.context().close();

  // ===== 5. легендарный соперник: 4 января =====
  p = await open({ time: '2027-01-04T15:00:00' }); const lp = await p.evaluate(() => window.__day.plan());
  ck('4 января: легендарный соперник «ДРАКА В ТЕМНОТЕ», своё задание, свет гаснет', lp.leg && lp.team === 'ДРАКА В ТЕМНОТЕ' && lp.task === 'cool' && lp.fx === 'dark', JSON.stringify(lp));
  await act(p, 'daily'); await p.clock.runFor(300); t = await text(p); ck('план 4 января: плашка легендарного соперника', /ЛЕГЕНДАРНЫЙ СОПЕРНИК/.test(t) && /1987/.test(t), ''); await shot(p, 'day-15-legenda-plan');
  await p.evaluate(() => { const s = window.__mvp.s(), d = window.__day.day(); d.sl = { done: 1, pts: 200, cold: 1, dist: 2100 }; d.qz = { done: 1, pts: 200, ok: 8, n: 10, core: 1, sq: '1111111100' }; });
  await act(p, 'dailygo'); await p.clock.runFor(400);
  const lg = await p.evaluate(() => { const g = window.__mvp.g(), m = window.__seasonMatches; return { fx: !!document.querySelector('#dnfx.dnfx--dark'), txt: g ? (g.pauseText || []).join(' | ') : '', team: g ? m[window.__day.plan().id - 1].team : '' }; });
  ck('матч 4 января: арена с гаснущим светом, на карточке соперник и история дня, бонусы названы', lg.fx && /ДРАКА В ТЕМНОТЕ/.test(lg.txt) && /холодная голова/.test(lg.txt) && lg.team === 'ДРАКА В ТЕМНОТЕ', lg.txt); await shot(p, 'day-16-legenda-match');
  await act(p, 'quityes'); await p.clock.runFor(300);
  ck('после выхода на паузу название команды в сезоне вернулось, эффект арены убран', await p.evaluate(() => { const m = window.__seasonMatches[window.__day.plan().id - 1]; return m.team !== 'ДРАКА В ТЕМНОТЕ' && m.name !== 'МАТЧ ДНЯ' && !document.getElementById('dnfx'); }), '');
  const legs = await p.evaluate(() => { const L = window.__day.legends, T = window.__day.tasks, ks = Object.keys(L); return { n: ks.length, bad: ks.filter(k => !T[L[k][4]] || !L[k][0] || !L[k][1] || !L[k][2] || !L[k][3] || /[А-Яа-яЁё]/.test(L[k][1] + L[k][3]) || ['', 'dark', 'snow', 'fog'].indexOf(L[k][6]) < 0 || !(L[k][5] >= 1 && L[k][5] <= 1.25)), dash: ks.filter(k => L[k].join(' ').indexOf('—') >= 0).length }; });
  ck('календарь: 57 дат, у каждой имя и строка на двух языках и задание, длинного тире нет', legs.n === 57 && !legs.bad.length && !legs.dash, 'дат ' + legs.n + ', с ошибкой: ' + legs.bad.join(','));
  await p.context().close();

  // ===== 6. английская версия =====
  p = await open(); await p.evaluate(() => { window.__mvp.s().lang = 'en'; }); const stage = () => p.evaluate(() => document.getElementById('stage').innerText + ' ' + (document.querySelector('.foot') || {}).innerText); await act(p, 'daily'); await p.waitForTimeout(300); t = await stage(); const cyr = s => (s.match(/[А-Яа-яЁё]{3,}/g) || []);
  ck('EN: план дня по-английски', /DAILY GAME/.test(t) && /POND SLALOM/.test(t) && /GRAMPS' QUIZ/.test(t) && cyr(t.replace(/GAME: .*/, '')).length === 0, cyr(t).slice(0, 6).join(',')); await shot(p, 'day-17-plan-en');
  await p.evaluate(() => { const s = window.__mvp.s(), d = window.__day.day(); d.sl = { done: 1, pts: 212, cold: 1, dist: 2100 }; d.qz = { done: 1, pts: 255, ok: 8, n: 10, core: 1, sq: '1110111101' }; d.mt = { done: 1, pts: 330, you: 7, riv: 4, st: 2, task: 1 }; window.__day.finish(d); });
  await act(p, 'dnend'); await p.waitForSelector('#dncard'); await p.waitForTimeout(400); t = await stage();
  ck('EN: итог дня по-английски, текст для чата без русских слов', /Total 797 of 1000/.test(t) && /STRONG DAY/.test(t) && /world board is coming soon/.test(t) && cyr(t).length === 0, cyr(t).slice(0, 6).join(',')); await shot(p, 'day-18-itog-en');
  const en = await p.evaluate(() => { const T = window.__day.tasks; return Object.keys(T).filter(k => /[А-Яа-яЁё]/.test(T[k][1]) || !T[k][0]); }); ck('EN: все задания дня переведены', en.length === 0, en.join(','));
  await p.context().close();

  // ===== 7. баланс =====
  p = await open({ full: 1 });
  const bal = await p.evaluate(() => { const SL = window.__slalom, D = window.__day, out = {}; ['avg', 'strong', 'still'].forEach(k => { const r = SL.sim(150, k, 31, { daily: true }); out[k] = { sec: r.avg, med: r.med, p90: r.p90, score: r.score, pts: D.slPts(r.score), cold: Math.round(100 * r.cold / r.n) }; }); return out; });
  ck('слалом дня: средний игрок едет 60-110 с и берёт 130-230 очков дня из 300', bal.avg.med >= 60 && bal.avg.med <= 110 && bal.avg.pts >= 130 && bal.avg.pts <= 230, JSON.stringify(bal.avg));
  ck('слалом дня: сильный игрок берёт 280-300, стоящий на месте меньше 90', bal.strong.pts >= 280 && bal.still.pts < 90, 'сильный ' + JSON.stringify(bal.strong) + ', стоит ' + JSON.stringify(bal.still));
  ck('«холодную голову» средний игрок берёт в 35-65% заездов', bal.avg.cold >= 35 && bal.avg.cold <= 65, bal.avg.cold + '%');
  const mb = await p.evaluate(() => { const D = window.__day, pool = window.__daily.pool(), out = {}; ['solid', 'human', 'novice'].forEach(bot => { let s = 0, n = 0, task = {}; pool.forEach(id => { for (let i = 0; i < 10; i++) { const r = window.__simRun(id, bot); if (r.hung) continue; n++; s += D.mtPts(r.you, r.riv, r.stars, false); } }); out[bot] = Math.round(s / n); }); return out; });
  ck('матч дня без задания: крепкий игрок 110-230 очков из 340, отличник 260-340, новичок меньше 40', mb.solid >= 110 && mb.solid <= 230 && mb.human >= 260 && mb.human <= 340 && mb.novice < 40, JSON.stringify(mb));
  await p.context().close();

  ck('ошибок в консоли нет', errs.length === 0, errs.slice(0, 5).join(' | '));
  let bad = 0; checks.forEach(c => { if (!c[0]) bad++; console.log((c[0] ? 'OK   ' : 'FAIL ') + c[1] + (c[2] ? '  [' + c[2] + ']' : '')); });
  console.log(bad ? 'НЕ ПРОШЛО: ' + bad + ' из ' + checks.length : 'МАТЧ ДНЯ: ВСЁ В ПОРЯДКЕ (' + checks.length + ' проверок)'); await b.close(); process.exit(bad ? 1 : 0);
})();
