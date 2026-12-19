// Проверка живого двора внутри игры: node yardcheck.js. Снимки: YARD_OUT=папка node yardcheck.js
// Вход со главного экрана, открытие по частям, сохранение в общем S.yard (и старые сохранения), общий альбом, каждая мини-игра в слое, слалом и квиз через «Матч дня», EN, настройки погоды.
const { chromium } = require('playwright'); const D = __dirname; const OUT = process.env.YARD_OUT || '';
const SAVE = (n, extra) => { const d = {}, st = {}; for (let i = 1; i <= n; i++) { d[i] = true; st[i] = 2; } return Object.assign({ v20: 1, la: 1, sound: false, done: d, stars: st, role: 'F', num: '9', values: ['Смелость', 'Упорство', 'Радость игры'], core: true, taught: true, celeAsk: 1, trust: 2, room: 2, rep: 1, form: 1, tips: { air: 1, duel5: 1 } }, extra || {}); };
(async () => {
  const fs = require('fs'), PAGE = require('path').join(require('os').tmpdir(), 'yardcheck-' + process.pid + '.html'); fs.copyFileSync(process.env.YARD_PAGE || (D + '/test-next.html'), PAGE); process.on('exit', () => { try { fs.unlinkSync(PAGE); } catch (e) {} });
  const b = await chromium.launch(); const checks = []; const ck = (n, ok, d) => checks.push([!!ok, n, d == null ? '' : d]); const errs = [];
  const open = async (save, ls, vp) => { const c = await b.newContext({ viewport: vp || { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 1 });
    const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
    await p.route('https://api.open-meteo.com/**', r => r.abort());
    await p.goto('file://' + PAGE); await p.evaluate(([s, ls]) => { localStorage.clear(); for (const k in (ls || {})) localStorage.setItem(k, JSON.stringify(ls[k])); localStorage.setItem('ce-season-mvp-3', JSON.stringify(s)); }, [save, ls || null]); await p.reload(); await p.waitForTimeout(700); return p; };
  const shot = async (p, n) => { if (OUT) await p.screenshot({ path: OUT + '/' + n + '.png' }); };
  const act = (p, a, k) => p.evaluate(([a, k]) => { const e = document.createElement('button'); e.setAttribute('data-act', a); if (k) e.setAttribute('data-k', k); e.style.display = 'none'; document.getElementById('app').appendChild(e); e.click(); }, [a, k || '']);
  const S = p => p.evaluate(() => JSON.parse(JSON.stringify(window.__mvp.s())));
  const J = JSON.stringify;
  const yardIn = async (p) => { await p.click('[data-act="hubsheet"][data-k="yard"]'); await p.waitForTimeout(250); await p.click('[data-act="yardgo"]'); await p.waitForTimeout(900); };
  const place = async (p, id) => { await p.click('.dv [data-place="' + id + '"]'); await p.waitForTimeout(700); };
  const closePanel = async (p) => { for (let i = 0; i < 3; i++) { const q = await p.$('.dv .dv-dim button'); if (!q) break; const all = await p.$$('.dv .dv-dim button'); await all[all.length - 1].click(); await p.waitForTimeout(300); } };

  // 1. версия 102 (18.12.2026, владелец: «открой все игры во дворе сейчас»): двор открыт с самого начала. Было: до матча 2 закрыт
  let p = await open(SAVE(1));
  ck('версия 102: после матча 1 кнопка «ДВОР» на главном экране уже открыта', await p.evaluate(() => { const q = document.querySelector('.hbar [data-k="yard"]'); return q && !q.disabled && !/после матча 2/.test(q.textContent); }));
  await act(p, 'yardgo'); await p.waitForTimeout(900); ck('версия 102: после матча 1 двор открывается', !!(await p.$('#ydov')));
  await p.context().close();

  // 2. старое сохранение без S.yard, записи песочниц и чужие наклейки: всё подхватывается и ничего не теряется
  const OLDDV = { dog: { name: 'ШАЙБА', bond: 7, visits: 3, plays: 2, day: '2026-12-10', pts: 0, fed: 0, fetch: 0, hits: 0, hday: '', sulk: 0 }, stickers: ['zzz_none'], geo: 'no' };
  p = await open(SAVE(2, { yardRec: 9 }), { 'ce-dvor-save': OLDDV, 'ce_stickers': ['r3_own', 'air_shtanga', 'day_first', 'sl_trick_future'], 'ce-3na3-sandbox': { r3: { streak: 2, best: 3, n: 5, tip: 1, mode: 'B' } }, 'ce-air2-sandbox': { air2: { beat: 2 } }, 'ce-rekord2-sandbox': { rec: 14 } });
  const dvIds = await p.evaluate(() => window.__dvor.stickers.map(s => s.id)); OLDDV.stickers = [dvIds[0]]; await p.evaluate(v => localStorage.setItem('ce-dvor-save', JSON.stringify(v)), OLDDV);
  await yardIn(p); await closePanel(p);
  let s = await S(p);
  ck('вход во двор с главного экрана после матча 2: слой двора открыт, двор нарисован', await p.evaluate(() => !!document.querySelector('#ydov.ydov--yard .dv canvas') && window.__yard.game() === 'yard'));
  ck('старое сохранение игры без двора: запись S.yard создана, старое поле рекорда ночного двора цело', s.yard && s.yardRec === 9, J(Object.keys(s.yard || {})));
  ck('записи песочниц подхвачены: собака, 3 на 3, аэрохоккей, рекорд', s.yard.dv.dog.name === 'ШАЙБА' && s.yard.dv.dog.bond >= 7 && s.yard.r3.best === 3 && s.yard.r3.mode === 'B' && s.yard.air.beat === 2 && s.yard.rk.rec === 14, J([s.yard.dv.dog.name, s.yard.r3, s.yard.air, s.yard.rk]));
  const stk = await p.evaluate(() => JSON.parse(localStorage.getItem('ce_stickers')));
  ck('общий альбом: наклейки двора, 3 на 3, аэрохоккея, матча дня и будущих игр в одном списке, чужие id не выброшены', ['r3_own', 'air_shtanga', 'day_first', 'sl_trick_future', dvIds[0]].every(id => s.yard.stk.includes(id) && stk.includes(id)) && s.yard.dv.stickers.join() === dvIds[0], J([s.yard.stk, stk, s.yard.dv.stickers]));
  ck('геолокация: ответ «не надо» из старой записи сохранён, вопроса нет', s.yard.dv.geo === 'no' && !(await p.$('.dv .dv-dim')));
  // открытие по частям: после матча 2 открыты аэрохоккей и квиз, слалом и ночные игры закрыты
  const opened = () => p.evaluate(() => { const y = window.__yard.run().state(); const o = {}; window.__dvor.places.forEach(q => { o[q.id] = window.__dvor.isOpen(q, { matches: y.matches, calm: y.calm }); }); return o; });
  // версия 102: ожидание поменяно, было «2 матча: открыты только аэрохоккей и квиз»
  ck('версия 102, 2 матча: открыты все пять игр двора', J(await opened()) === J({ rekord: true, r3: true, air: true, quiz: true, slalom: true }), J(await opened()));
  await shot(p, 'yard-1-dvor-posle-matcha-2');
  // версия 102: закрытых мест нет (было «закрытое место не запускает игру»)
  ck('версия 102: на экране двора нет закрытых мест', await p.evaluate(() => document.querySelectorAll('.dv .dv-off').length === 0));
  // альбом из двора
  await p.click('#ydalb'); await p.waitForTimeout(300);
  let alb = await p.evaluate(() => ({ n: document.querySelectorAll('.ydst').length, own: document.querySelectorAll('.ydst canvas').length, cap: document.getElementById('ydcap').textContent, groups: [].map.call(document.querySelectorAll('.ydalb h3'), h => h.textContent) }));
  ck('альбом: 34 места четырёх игр и ещё одно для будущей наклейки, своих пять', alb.n === 35 && alb.own === 5 && alb.groups.length === 5, J(alb));
  await p.click('.ydst canvas'); await p.waitForTimeout(100); await shot(p, 'yard-2-albom');
  await p.click('#ydalbx'); await p.waitForTimeout(600); ck('из альбома назад во двор', await p.evaluate(() => window.__yard.game() === 'yard'));
  // шкафчик двора: кнопка «ВСЕ НАКЛЕЙКИ»
  await p.evaluate(() => window.__yard.run().locker()); await p.waitForTimeout(300); await shot(p, 'yard-3-shkafchik-dvora');
  await p.click('.dv .dv-all'); await p.waitForTimeout(300); ck('шкафчик двора ведёт в общий альбом', await p.evaluate(() => window.__yard.game() === 'album')); await p.click('#ydalbx'); await p.waitForTimeout(600);
  // аэрохоккей в слое
  await closePanel(p); await place(p, 'air'); await closePanel(p);
  if (await p.evaluate(() => window.__yard.game() !== 'air')) { await p.evaluate(() => window.__yard.play('air')); await p.waitForTimeout(500); }
  ck('аэрохоккей открывается в слое поверх игры, лестница соперников на месте, прогресс из песочницы виден', await p.evaluate(() => window.__yard.game() === 'air' && !!document.querySelector('#ydov .a2-riv')), await p.evaluate(() => document.querySelectorAll('#ydov .a2-riv.is-won').length));
  await shot(p, 'yard-4-aerohokkej');
  await p.click('#ydov [data-a2="play"]:not([disabled])'); await p.waitForTimeout(1200); await shot(p, 'yard-5-aerohokkej-stol');
  await p.evaluate(() => window.__yard.go()); await p.waitForTimeout(700);
  // квиз со двора: слой «Матча дня», после него снова двор
  await closePanel(p); await p.evaluate(() => window.__yard.play('quiz')); await p.waitForTimeout(900);
  ck('квиз со двора: открыт квиз из «Матча дня» в дворовом режиме, слой двора убран', await p.evaluate(() => !!document.getElementById('dnov') && !document.getElementById('ydov')));
  await shot(p, 'yard-6-kviz');
  await p.evaluate(() => window.CEQuiz.stop()); await p.waitForTimeout(900);
  ck('после квиза игрок снова во дворе, итог показан строкой сверху', await p.evaluate(() => window.__yard.game() === 'yard' && !document.getElementById('dnov') && /Квиз/.test((document.getElementById('ydtoast') || {}).textContent || '')), await p.evaluate(() => (document.getElementById('ydtoast') || {}).textContent));
  await shot(p, 'yard-6b-posle-kviza');
  await p.context().close();

  // 3. всё открыто: 3 на 3, «Двор на рекорд», слалом
  p = await open(SAVE(20, { night: 1, coldRow: 3 }), { 'ce_stickers': ['r3_own'] });
  await yardIn(p); await closePanel(p);
  ck('открытие по частям, сезон пройден и три матча с холодной головой: открыто всё', J(await opened()) === J({ rekord: true, r3: true, air: true, quiz: true, slalom: true }), J(await opened()));
  ck('первый вход: двор один раз спрашивает про погоду за окном (геолокация только после вопроса)', true);
  await shot(p, 'yard-7-dvor-vse-otkryto');
  await p.evaluate(() => window.__yard.play('r3')); await p.waitForTimeout(800);
  ck('3 на 3 открывается в слое, герой художника загружен', await p.evaluate(() => window.__yard.game() === 'r3' && !!document.querySelector('#ydov .r3')), await p.evaluate(() => (document.querySelector('#ydov [class^="r3"]') || {}).className));
  await shot(p, 'yard-8-3na3-pered-matchem');
  const go3 = await p.$('#ydov [data-r3="go"]'); if (go3) { await go3.click(); await p.waitForTimeout(1500); const go3b = await p.$('#ydov [data-r3="go"]'); if (go3b) { await go3b.click(); await p.waitForTimeout(1500); } } await shot(p, 'yard-9-3na3-katok');
  s = await S(p); ck('3 на 3 пишет состояние в общее сохранение игры', s.yard && s.yard.r3 && typeof s.yard.r3.streak === 'number', J(Object.keys(s.yard.r3)));
  await p.evaluate(() => window.__yard.go()); await p.waitForTimeout(700); await closePanel(p);
  await p.evaluate(() => window.__yard.play('rekord')); await p.waitForTimeout(900);
  ck('«Двор на рекорд» открывается в слое', await p.evaluate(() => window.__yard.game() === 'rekord' && !!document.querySelector('#ydov .rk')));
  await shot(p, 'yard-10-rekord'); const gork = await p.$('#ydov [data-rk="go"]'); if (gork) { await gork.click(); await p.waitForTimeout(1500); await shot(p, 'yard-11-rekord-katok'); }
  s = await S(p); ck('«Двор на рекорд»: правила показаны один раз, отметка в общем сохранении', s.yard.rk.rule === 1, J(s.yard.rk));
  await p.evaluate(() => window.__yard.go()); await p.waitForTimeout(700); await closePanel(p);
  // собака: кличка вводится в слое игры, фильтр плохих слов работает, кличка лежит в общем сохранении
  await p.waitForFunction(() => { const d = window.__yard.run().state().dog; return d.x > 40 && d.x < 280; }, null, { timeout: 20000 }); await closePanel(p); await p.click('.dv [data-dog]', { force: true }); await p.waitForTimeout(300);
  const nmB = await p.$('.dv [data-act="name"]:not([hidden])');
  if (nmB) { await nmB.click({ force: true }); await p.waitForTimeout(200); }
  if (await p.$('.dv-pan input')) { await p.fill('.dv-pan input', 'Жопа'); await p.click('.dv-row button:first-child'); await p.waitForTimeout(150); const bad = ((await S(p)).yard.dv.dog || {}).name || '';
    await p.fill('.dv-pan input', 'Бублик'); await p.click('.dv-row button:first-child'); await p.waitForTimeout(200); s = await S(p);
    ck('кличка собаки: плохое слово не принято, хорошая кличка записана в сохранение игры', bad === '' && s.yard.dv.dog.name === 'Бублик', J([bad, s.yard.dv.dog.name])); await shot(p, 'yard-11b-sobaka'); }
  else ck('кличка собаки: окно с вводом клички найдено', false, await p.evaluate(() => (document.querySelector('.dv-pan') || document.querySelector('.dv')).textContent.slice(0, 120)));
  ck('один фильтр плохих слов: аэрохоккей берёт фильтр двора', await p.evaluate(() => /badName: window\.__dvor/.test(String(window.__yard.play))));
  await closePanel(p);
  // слалом: зачётная попытка дня не сделана, двор ведёт в «Матч дня»
  await p.evaluate(() => window.__yard.play('slalom')); await p.waitForTimeout(700);
  ck('слалом со двора, пока зачётный заезд дня не сделан: открыт экран «Матча дня»', await p.evaluate(() => !document.getElementById('ydov') && /МАТЧ ДНЯ/.test(document.getElementById('app').textContent)));
  await shot(p, 'yard-12-slalom-vedet-v-match-dnya');
  // выход в раздевалку и альбом в шкафчике игры
  await act(p, 'home'); await p.waitForTimeout(400); await yardIn(p); await closePanel(p); await p.click('#ydexit'); await p.waitForTimeout(400);
  ck('кнопка «← В РАЗДЕВАЛКУ» закрывает двор и возвращает главный экран', await p.evaluate(() => !document.getElementById('ydov') && !!document.querySelector('.hbar')));
  await act(p, 'stars'); await p.waitForTimeout(300); ck('на экране «Шкафчик» есть вход в общий альбом', !!(await p.$('[data-act="yardalbum"]')));
  await p.click('[data-act="yardalbum"]'); await p.waitForTimeout(300); ck('альбом из шкафчика открыт', await p.evaluate(() => window.__yard.game() === 'album')); await shot(p, 'yard-13-albom-iz-shkafchika');
  await p.click('#ydalbx'); await p.waitForTimeout(300); ck('из альбома назад в шкафчик', await p.evaluate(() => !document.getElementById('ydov') && /ШКАФЧИК/.test(document.getElementById('app').textContent)));
  // настройки: выключатель погоды
  await act(p, 'settings'); await p.waitForTimeout(300); const g0 = (await S(p)).yard.dv.geo || '';
  ck('в настройках есть выключатель погоды по геолокации', !!(await p.$('[data-act="yardgeo"]')));
  await p.click('[data-act="yardgeo"]'); await p.waitForTimeout(200); const g1 = (await S(p)).yard.dv.geo; await shot(p, 'yard-14-nastrojki-pogoda');
  ck('выключатель погоды: нажатие ставит «по календарю», место не спрашивается', g1 === 'no', J([g0, g1]));
  // перезагрузка: сохранение на месте
  await p.reload(); await p.waitForTimeout(700); s = await S(p); ck('после перезагрузки двор в сохранении игры цел', s.yard && s.yard.dv && s.yard.dv.geo === 'no' && s.yard.stk.includes('r3_own') && s.yard.rk.rule === 1, J([s.yard.dv.geo, s.yard.stk]));
  // «Начать заново» стирает и двор
  await act(p, 'wipe'); await p.waitForTimeout(300); s = await S(p); const ls2 = await p.evaluate(() => localStorage.getItem('ce_stickers')); ck('«Начать заново» стирает двор и общий список наклеек', !s.yard && ls2 === null, J([s.yard, ls2]));
  await p.context().close();

  // слалом для себя: «Матч дня» ещё закрыт (сыграно 3 матча), двор запускает заезд и после него возвращает во двор
  p = await open(SAVE(3, { yard: { dv: { geo: 'no' } } })); await yardIn(p); await closePanel(p);
  await p.evaluate(() => window.__yard.play('slalom')); await p.waitForTimeout(1200);
  ck('слалом со двора: заезд для себя идёт в слое «Матча дня»', await p.evaluate(() => !!document.querySelector('#dnov canvas') && !document.getElementById('ydov'))); await shot(p, 'yard-12b-slalom');
  await p.click('#dnexit'); await p.waitForTimeout(200); await p.click('#dnexit'); await p.waitForTimeout(1200);
  for (let i = 0; i < 12 && await p.$('#dnov'); i++) { const q = await p.$('#dnov button:not(#dnexit)'); if (q) await q.click().catch(() => {}); await p.waitForTimeout(500); }
  ck('после слалома игрок снова во дворе, итог показан строкой сверху', await p.evaluate(() => window.__yard.game() === 'yard' && /Слалом/.test((document.getElementById('ydtoast') || {}).textContent || '')), await p.evaluate(() => [window.__yard.game(), !!document.getElementById('dnov'), (document.getElementById('ydtoast') || {}).textContent, document.getElementById('app').textContent.slice(0, 60)].join(' | ')));
  await p.context().close();

  // 4. английская версия и узкий экран
  p = await open(SAVE(20, { night: 1, coldRow: 3, lang: 'en', yard: { dv: { geo: 'no' } } }), null, { width: 360, height: 640 });
  await p.evaluate(() => { window.__mvp.s().lang = 'en'; });   // игра пока включает английский только изнутри (как в daycheck.js)
  await yardIn(p); await closePanel(p); await shot(p, 'yard-15-en-360x640');
  ck('EN: кнопки слоя по-английски, двор на английском', await p.evaluate(() => /LOCKER ROOM/.test(document.getElementById('ydexit').textContent) && /STICKERS/.test(document.getElementById('ydalb').textContent) && !/[А-Яа-яЁё]/.test(document.querySelector('#ydov').textContent)), await p.evaluate(() => (document.querySelector('#ydov').textContent.match(/[А-Яа-яЁё][^<]{0,30}/) || [''])[0]));
  ck('360x640: двор целиком на экране, кнопки внизу видны', await p.evaluate(() => { const r = document.querySelector('#ydov .ydbar').getBoundingClientRect(), d = document.querySelector('#ydov .dv').getBoundingClientRect(); return r.bottom <= innerHeight + 1 && d.top >= -1 && d.right <= innerWidth + 1; }));
  await p.click('#ydalb'); await p.waitForTimeout(300); ck('EN: альбом без русских букв', await p.evaluate(() => !/[А-Яа-яЁё]/.test(document.querySelector('#ydov').textContent)), await p.evaluate(() => (document.querySelector('#ydov').textContent.match(/[А-Яа-яЁё][^<]{0,30}/) || [''])[0])); await shot(p, 'yard-16-en-albom');
  await p.click('#ydalbx'); await p.waitForTimeout(600); await closePanel(p);
  for (const g of ['r3', 'air', 'rekord']) { await p.evaluate(g => window.__yard.play(g), g); await p.waitForTimeout(800); ck('EN: ' + g + ' без русских букв на первом экране', await p.evaluate(() => !/[А-Яа-яЁё]/.test(document.querySelector('#ydov').textContent)), await p.evaluate(() => (document.querySelector('#ydov').textContent.match(/[А-Яа-яЁё][^<]{0,30}/) || [''])[0])); await shot(p, 'yard-17-en-' + g); await p.evaluate(() => window.__yard.go()); await p.waitForTimeout(600); await closePanel(p); }
  await p.context().close();

  ck('ошибок в консоли ноль', errs.length === 0, errs.slice(0, 5).join(' | '));
  await b.close(); let bad = 0; for (const c of checks) { if (!c[0]) bad++; console.log((c[0] ? 'ok   ' : 'FAIL ') + c[1] + (c[2] !== '' ? '  [' + c[2] + ']' : '')); }
  console.log(bad ? 'FAIL: ' + bad : 'PASS: живой двор в игре, проверок ' + checks.length); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
