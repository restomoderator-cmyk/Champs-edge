// Проверка подарка первому составу (17 декабря): node giftcheck.js [папка для снимков]   (сборка test-next.html рядом, DIR=папка для другой сборки)
// Что проверяет: ввод кода в настройках (пустой, неверный, тестовый), запоминание после перезагрузки и после «Начать заново», плашку на экранах,
// переключатель шайбы, письмо Деда RU и EN (один раз само, потом из шкафчика), экраны 390x844 и 360x640 без обрезки,
// золотую шайбу в матче (рисуется только с подарком) и что матч бота на одном зерне с золотой и обычной шайбой даёт один и тот же итог,
// то же в 3 на 3, аэрохоккее и дворе на рекорд; что тестового кода нет в тексте сборки, а сборка для выпуска (SEASON_GIFT_TEST=0) его не принимает.
// GIFT_FAST=1: без сборки для выпуска. Код выхода 1, если что-то не прошло.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const cp = require('child_process');
const D = process.env.DIR || __dirname; const SRC = __dirname; const OUT = process.argv[2] || SRC + '/shots-gift'; const CODE = 'FIRSTLINE-TEST-2026';
fs.mkdirSync(OUT, { recursive: true });
const checks = []; const ck = (n, ok, d) => { checks.push([!!ok, n, d == null ? '' : d]); if (!ok) console.log('  FAIL сразу: ' + n + ' :: ' + (d == null ? '' : d)); };
const CYR = /[А-Яа-яЁё]/;
const SAVE = (n, extra) => { n = Math.max(n, 8); const d = {}, st = {}, pre = {}; for (let i = 1; i <= n; i++) { d[i] = true; st[i] = 2; } for (let i = 1; i <= 30; i++) pre[i] = { heat: 0 }; return Object.assign({ pre, reset: { g: 'x', w: 'Здесь' }, short: true, allm: true, mirTaught: true, oneTaught: true, firstTop: true, life: {}, tips: { coreBtn: 1, flow: 1, oneT: 1, mate: 1, mirror: 1, noise: 1, aim: 1, p20: 1, p21: 1, preb: 1, deke5: 1, night5: 1, pd5: 1, rew5: 1, air: 1, duel5: 1 } }, { v20: 1, la: 1, sound: false, done: d, stars: st, role: 'F', num: '9', values: ['Смелость', 'Упорство', 'Радость игры'], core: true, taught: true, celeAsk: 1, trust: 2, room: 2, rep: 1, form: 1, lang: 'ru', fast1: true }, extra || {}); };
// что вылезло за край экрана или обрезано по ширине
const clip = () => { const W = window.innerWidth, bad = []; [].forEach.call(document.querySelectorAll('#app *'), e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); if (!r.width || !r.height || cs.display === 'none' || cs.visibility === 'hidden') return; const nm = e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.split(' ')[0] : '') + (e.id ? '#' + e.id : '');
  if (r.right > W + 1 || r.left < -1) bad.push(nm + ' за краем ' + Math.round(r.left) + '..' + Math.round(r.right)); else if (e.tagName !== 'INPUT' && e.scrollWidth > e.clientWidth + 1 && cs.overflowX !== 'visible') bad.push(nm + ' обрезан ' + e.scrollWidth + '>' + e.clientWidth); });
  if (document.documentElement.scrollWidth > W + 1) bad.push('страница шире экрана'); return bad; };
(async () => {
  const b = await chromium.launch(); const errs = [];
  const PAGE = path.join(require('os').tmpdir(), 'giftcheck-' + process.pid + '.html'); fs.copyFileSync(D + '/test-next.html', PAGE); process.on('exit', () => { try { fs.unlinkSync(PAGE); } catch (e) {} });
  const open = async (save, vp, file) => { const c = await b.newContext({ viewport: vp || { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 1 }); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
    await p.route('https://**', r => r.abort()); await p.goto('file://' + (file || PAGE)); await p.evaluate(s => { localStorage.clear(); localStorage.setItem('ce-season-mvp-3', JSON.stringify(s)); }, save); await p.reload(); await p.waitForTimeout(800); return p; };
  const act = (p, a, m) => p.evaluate(([a, m]) => { const e = document.createElement('button'); e.setAttribute('data-act', a); if (m) e.setAttribute('data-m', m); e.style.display = 'none'; document.getElementById('app').appendChild(e); e.click(); }, [a, m || '']);
  const S = p => p.evaluate(() => JSON.parse(JSON.stringify(window.__mvp.s())));
  const txt = p => p.evaluate(() => document.getElementById('app').innerText);
  const shot = (p, n) => p.screenshot({ path: OUT + '/' + n + '.png' });
  const onIce = p => p.waitForFunction(() => { const g = window.__mvp.g(); return g && g.puck && g.pause <= 0; }, null, { timeout: 20000 }).catch(() => {});
  const type = async (p, v) => { await p.fill('#gfcode', v); };

  // ---------- 1. ввод кода: RU, 390x844 ----------
  let p = await open(SAVE(5));
  ck('без подарка плашки на главном экране нет', await p.evaluate(() => !document.querySelector('.gfb')));
  await act(p, 'settings'); await p.waitForTimeout(200);
  ck('в настройках есть строка «КОД ПОДАРКА»', await p.evaluate(() => { const e = document.querySelector('[data-act="gift"]'); return !!e && /КОД ПОДАРКА/.test(e.innerText); }));
  await p.evaluate(() => document.querySelector('[data-act="gift"]').scrollIntoView({ block: 'center' })); await shot(p, 'gift-0-nastrojki-ru');
  await p.click('[data-act="gift"]'); await p.waitForTimeout(200); await shot(p, 'gift-1-vvod-ru');
  ck('экран ввода кода: поле и кнопка «ОТКРЫТЬ ПОДАРОК»', await p.evaluate(() => !!document.getElementById('gfcode') && !!document.querySelector('[data-act="giftcode"]')));
  ck('экран ввода 390x844: ничего не обрезано', (await p.evaluate(clip)).length === 0, (await p.evaluate(clip)).join('; '));
  await p.click('[data-act="giftcode"]'); await p.waitForTimeout(150);
  ck('пустое поле: просит ввести код, подарок не открыт', /Сначала введи код/.test(await txt(p)) && !(await S(p)).gift);
  for (const bad of ['HELLO-123456', 'firstline', 'FIRSTLINE-TEST-2025', 'ПРИВЕТ', '<b>x</b>']) { await type(p, bad); await p.click('[data-act="giftcode"]'); await p.waitForTimeout(250); }
  const t1 = await txt(p); ck('неверный код пять раз подряд: дружелюбный ответ, поле на месте, блокировок нет', /не подошёл/.test(t1) && /Попыток сколько угодно/.test(t1) && !(await S(p)).gift && await p.evaluate(() => !document.getElementById('gfcode').disabled && !document.querySelector('[data-act="giftcode"]').disabled));
  await shot(p, 'gift-2-nevernyj-ru');
  await type(p, ' firstline test-2026 '); await p.click('[data-act="giftcode"]'); await p.waitForTimeout(400);
  let s = await S(p); ck('тестовый код (маленькими буквами, с пробелами): подарок открыт и записан в сохранение', s.gift && s.gift.on === 1 && s.gift.puck === 1, JSON.stringify(s.gift));
  ck('сразу после кода показано письмо Деда', await p.evaluate(() => !!document.getElementById('gflet')) && s.gift.seen === 1);
  const letRu = await p.evaluate(() => document.getElementById('gflet').innerText); const wRu = letRu.split(/\s+/).filter(w => /[А-Яа-яЁё]/.test(w)).length;
  ck('письмо RU: от 60 до 90 слов, подпись «Дед», без длинного тире', wRu >= 60 && wRu <= 90 && /Дед\s*$/.test(letRu.trim()) && !letRu.includes(String.fromCharCode(8212)), wRu + ' слов');
  ck('письмо RU не привязано к дню выхода', !/сегодня|день выхода|вышла/i.test(letRu));
  ck('письмо RU 390x844: ничего не обрезано', (await p.evaluate(clip)).length === 0, (await p.evaluate(clip)).join('; ')); await shot(p, 'gift-3-pismo-ru');
  await p.click('[data-act="giftback"]'); await p.waitForTimeout(200); await shot(p, 'gift-4-otkryt-ru');
  ck('после письма: экран подарка со званием, шайбой и письмом', await p.evaluate(() => !!document.querySelector('.gfres .gfb') && !!document.querySelector('[data-act="giftpuck"]') && !!document.querySelector('[data-act="giftletter"]')));
  ck('экран подарка 390x844: ничего не обрезано', (await p.evaluate(clip)).length === 0, (await p.evaluate(clip)).join('; '));
  await p.click('[data-act="giftpuck"]'); await p.waitForTimeout(150); s = await S(p); ck('переключатель: шайба обычная', s.gift.puck === 0 && /ШАЙБА: ОБЫЧНАЯ/.test(await txt(p))); await shot(p, 'gift-5-shajba-obychnaya-ru');
  await p.click('[data-act="giftpuck"]'); await p.waitForTimeout(150); s = await S(p); ck('переключатель: шайба снова золотая', s.gift.puck === 1 && /ШАЙБА: ЗОЛОТАЯ/.test(await txt(p)));
  // ---------- 2. запоминание ----------
  await p.reload(); await p.waitForTimeout(900); s = await S(p);
  ck('после перезагрузки подарок на месте, письмо само второй раз не выскакивает', s.gift && s.gift.on === 1 && s.gift.seen === 1 && await p.evaluate(() => !document.getElementById('gflet')));
  ck('плашка «ПЕРВЫЙ СОСТАВ» на главном экране рядом с прозвищем', await p.evaluate(() => { const e = document.querySelector('.hnick .gfb'); return !!e && e.innerText.trim() === 'ПЕРВЫЙ СОСТАВ'; }));
  const hub = () => p.evaluate(() => { const e = document.querySelector('.hnick .gfb'); if (!e) return 'нет плашки'; const r = e.getBoundingClientRect(), bad = []; if (r.right > innerWidth || r.left < 0) bad.push('за краем'); [].forEach.call(document.querySelectorAll('.hib'), q => { const z = q.getBoundingClientRect(); if (r.right > z.left && r.left < z.right && r.bottom > z.top && r.top < z.bottom) bad.push('налезла на кнопку'); }); return bad.join(','); });
  ck('плашка на главном экране 390: не вылезает и не налезает на кнопки', (await hub()) === '', await hub()); await shot(p, 'gift-6-glavnyj-ru');
  await act(p, 'settings'); await p.waitForTimeout(150); ck('в настройках строка сменилась на «ПЕРВЫЙ СОСТАВ: ПОДАРОК ОТКРЫТ»', /ПЕРВЫЙ СОСТАВ: ПОДАРОК ОТКРЫТ/.test(await txt(p)));
  await act(p, 'table'); await p.waitForTimeout(150); ck('таблица бомбардиров: плашка в строке игрока, и только в ней', await p.evaluate(() => document.querySelectorAll('.stats .gfb').length === 1)); ck('таблица 390: ничего не обрезано', (await p.evaluate(clip)).length === 0, (await p.evaluate(clip)).join('; '));
  await p.evaluate(() => { const e = document.querySelector('.stats .gfb'); if (e) e.scrollIntoView({ block: 'center' }); }); await shot(p, 'gift-7-tablica-ru');
  await act(p, 'stars'); await p.waitForTimeout(200); ck('в шкафчике есть «ПИСЬМО ДЕДА»', await p.evaluate(() => !!document.querySelector('[data-act="giftletter"][data-from="stars"]')));
  await p.evaluate(() => document.querySelector('[data-act="giftletter"]').scrollIntoView({ block: 'center' })); await shot(p, 'gift-8-shkafchik-ru');
  await p.click('[data-act="giftletter"]'); await p.waitForTimeout(150); ck('письмо перечитывается из шкафчика', await p.evaluate(() => !!document.getElementById('gflet')));
  await p.click('[data-act="giftback"]'); await p.waitForTimeout(150); ck('из письма назад в шкафчик', /ШКАФЧИК/.test(await txt(p)) && await p.evaluate(() => !document.getElementById('gflet')));
  // ---------- 3. матч: золотая шайба и итог ----------
  const spy = () => { window.__gfN = 0; const f = CanvasRenderingContext2D.prototype.fillRect; if (!window.__gfSpy) { window.__gfSpy = 1; CanvasRenderingContext2D.prototype.fillRect = function (x, y, w, h) { if (this.fillStyle === '#feae34' && ((w === 8 && h === 3) || (w === 7 && h === 4))) window.__gfN++; return f.apply(this, arguments); }; /* золотая шайба матча рисунком (PixelLab, 19 декабря): лента puck_gold_shine 90 на 6 */ const di = CanvasRenderingContext2D.prototype.drawImage; CanvasRenderingContext2D.prototype.drawImage = function (im) { if (im && im.naturalWidth === 90 && im.naturalHeight === 6) window.__gfN++; return di.apply(this, arguments); }; } };
  await p.evaluate(spy); await act(p, 'go', '3'); await onIce(p); await p.waitForTimeout(2500);
  ck('матч идёт', await p.evaluate(() => !!window.__mvp.g()), (await txt(p)).slice(0, 80));
  const n1 = await p.evaluate(() => window.__gfN); ck('в матче рисуется золотая шайба', n1 > 0, n1 + ' раз за 3,5 с'); await shot(p, 'gift-9-match-zolotaya-ru');
  await p.evaluate(() => { window.__mvp.s().gift.puck = 0; }); await p.waitForTimeout(200); await p.evaluate(() => { window.__gfN = 0; }); await p.waitForTimeout(1200);
  ck('шайба «обычная»: золотая в матче не рисуется', (await p.evaluate(() => window.__gfN)) === 0); await shot(p, 'gift-10-match-obychnaya-ru');
  // ---------- 4. боты: один и тот же матч с золотой и обычной шайбой ----------
  // отдельная страница на льду: рисованию нужен экран матча, а после прогонов ботов живой матч на этой странице уже не годится
  const p4 = await open(SAVE(8, { gift: { on: 1, puck: 1, seen: 1 } })); await act(p4, 'go', '3'); await onIce(p4);
  const sims = await p4.evaluate(() => { const o = []; [[1, 'solid'], [3, 'ace'], [5, 'solid'], [8, 'novice'], [12, 'ace'], [16, 'human']].forEach(q => { for (let seed = 1; seed <= 3; seed++) { const a = window.__giftSim(q[0], q[1], true, seed * 7919 + q[0]), c = window.__giftSim(q[0], q[1], false, seed * 7919 + q[0]); o.push({ id: q[0], bot: q[1], seed, a, c }); } }); return o; });
  const key = r => [r.you, r.riv, r.shots, r.narrow, r.tops, r.hot, r.stars, r.goals, r.hung, r.rnd, r.draws].join('/');
  const diff = sims.filter(q => key(q.a) !== key(q.c)); const drawErr = sims.filter(q => q.a.err || q.c.err);
  ck('18 матчей ботов (6 матчей на 3 зёрнах): итог с золотой шайбой и с обычной совпадает полностью (счёт, броски, звёзды, расход случайных чисел)', diff.length === 0 && sims.length === 18, diff.length ? diff.map(q => q.id + ' ' + q.bot + ': ' + key(q.a) + ' против ' + key(q.c)).join('; ') : sims.slice(0, 4).map(q => 'матч ' + q.id + ' ' + q.a.you + ':' + q.a.riv).join(', '));
  ck('в этих матчах каждый шаг рисовался: с подарком золотая шайба рисовалась, без подарка ни разу', drawErr.length === 0 && sims.every(q => q.a.draws > 200 && q.a.goldDraws > 0 && q.c.goldDraws === 0), drawErr.length ? drawErr[0].a.err || drawErr[0].c.err : 'шагов ' + sims[0].a.draws + ', золотых ' + sims[0].a.goldDraws);
  await p4.context().close();
  await p.evaluate(() => { window.__mvp.s().gift.puck = 1; }); for (let i = 0; i < 8 && !(await p.evaluate(() => !!document.querySelector('.gfres'))); i++) { await p.evaluate(() => { const g = window.__mvp.g(); if (g) { g.stop = 0; g.done = true; g.pause = 0.05; } }); await p.waitForTimeout(700); }
  ck('итог матча: строка с номером, прозвищем и плашкой', await p.evaluate(() => { const e = document.querySelector('.gfres'); return !!e && /№ 9/.test(e.innerText) && !!e.querySelector('.gfb'); }), (await txt(p)).slice(0, 100));
  ck('итог матча 390: ничего не обрезано', (await p.evaluate(clip)).length === 0, (await p.evaluate(clip)).join('; ')); await shot(p, 'gift-11-itog-ru');
  // ---------- 5. двор: 3 на 3 в игре, остальные в песочницах ----------
  await act(p, 'home'); await p.waitForTimeout(300); await p.evaluate(spy);
  await p.evaluate(() => window.__yard.play('r3')); await p.waitForTimeout(600);
  const go3 = await p.evaluate(() => { const bs = [].slice.call(document.querySelectorAll('#ydov button')); const g = bs.filter(e => /ИГРАТЬ|НА ЛЁД|ВЫХОДИМ|НАЧАТЬ/.test(e.innerText))[0]; if (g) g.click(); return g ? g.innerText : bs.map(e => e.innerText).join('|'); });
  await p.waitForTimeout(5000); for (let i = 0; i < 3; i++) { const more = await p.evaluate(() => { const g = [].slice.call(document.querySelectorAll('#ydov button')).filter(e => /ИГРАТЬ|НА ЛЁД|ВЫХОДИМ|НАЧАТЬ|ПОНЯТНО|ДАЛЬШЕ/.test(e.innerText) && e.offsetParent)[0]; if (g) g.click(); return !!g; }); if (!more) break; await p.waitForTimeout(2500); }
  const n3 = await p.evaluate(() => window.__gfN); ck('3 на 3 в игре: рисуется золотая шайба', n3 > 0, n3 + ' раз; кнопка: ' + go3); await shot(p, 'gift-12-3na3-zolotaya-ru');
  await p.evaluate(() => { window.__mvp.s().gift.puck = 0; }); await p.waitForTimeout(200); await p.evaluate(() => { window.__gfN = 0; }); await p.waitForTimeout(1000);
  ck('3 на 3 в игре: с обычной шайбой золотая не рисуется', (await p.evaluate(() => window.__gfN)) === 0); await shot(p, 'gift-13-3na3-obychnaya-ru');
  const mini = await p.evaluate(() => { const R = window.__r3na3, A = window.__air2, K = window.__rekord, s = window.__mvp.s(), o = {}; const J = v => JSON.stringify(v, (k, x) => typeof x === 'function' ? undefined : x);
    const mr = Math.random; const seeded = f => { let z = 12345; Math.random = () => { z = (Math.imul(z, 1664525) + 1013904223) >>> 0; return z / 4294967296; }; try { return J(f()); } finally { Math.random = mr; } };
    const both = f => { s.gift = { on: 1, puck: 1, seen: 1 }; const a = seeded(f); s.gift.puck = 0; const c = seeded(f); s.gift.puck = 1; return [a === c, a.length]; };
    o.r3 = both(() => [0, 1, 2, 3].map(lv => R.sim(12, 'good', lv, { rnd: R.rng(500 + lv), mode: 'A' }))); o.air = both(() => A.sim(20, 1, { rnd: R.rng(77) })); o.rk = both(() => K.sim(20, 'calm', { rnd: R.rng(99) })); return o; });
  ck('боты 3 на 3 (48 матчей на одном зерне): итог с золотой и обычной шайбой совпадает', mini.r3[0] && mini.r3[1] > 50, 'знаков итога ' + mini.r3[1]);
  ck('боты аэрохоккея и двора на рекорд на одном зерне: итог совпадает', mini.air[0] && mini.rk[0], 'аэрохоккей ' + mini.air[1] + ', рекорд ' + mini.rk[1]);
  await p.context().close();
  const sand = async (file, name, wait, pre) => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }); const q = await c.newPage(); q.on('pageerror', e => errs.push(file + ': ' + e.message)); await q.addInitScript(() => { window.__ceGold = () => true; }); await q.goto('file://' + SRC + '/minigames/' + file); await q.waitForTimeout(wait); if (pre) await pre(q); await shot(q, name); await c.close(); };
  await sand('3na3.html?go=2&events=0', 'gift-14-3na3-pesochnica', 4500);
  await sand('air2.html', 'gift-15-aerohokkej', 800, async q => { for (let i = 0; i < 4; i++) { const ok = await q.evaluate(() => { const g = [].slice.call(document.querySelectorAll('button')).filter(e => e.offsetParent && /В ПОДЪЕЗД|ИГРАТЬ|НАЧАТЬ|ПОНЯТНО|К СТОЛУ|ДАЛЬШЕ|▶/.test(e.innerText))[0]; if (g) g.click(); return g ? g.innerText : ''; }); if (!ok) break; await q.waitForTimeout(900); } await q.waitForTimeout(1500); });
  await sand('rekord.html?lang=ru', 'gift-16-dvor-na-rekord', 800, async q => { for (let i = 0; i < 3; i++) { await q.evaluate(() => { const g = [].slice.call(document.querySelectorAll('button')).filter(e => e.offsetParent && /БРОСАТЬ|ВО ДВОР/.test(e.innerText))[0]; if (g) g.click(); }); await q.waitForTimeout(900); } await q.waitForTimeout(1500); });
  // ---------- 6. английский ----------
  p = await open(SAVE(5, { lang: 'en' }));
  await act(p, 'settings'); await p.waitForTimeout(250); ck('EN: в настройках GIFT CODE', /GIFT CODE/.test(await txt(p)));
  await p.click('[data-act="gift"]'); await p.waitForTimeout(250); let te = await txt(p); ck('EN: экран ввода без русских букв', !CYR.test(te), (te.match(/[^\n]*[А-Яа-яЁё][^\n]*/) || [''])[0]); await shot(p, 'gift-1-vvod-en');
  await type(p, 'nope-nope-1'); await p.click('[data-act="giftcode"]'); await p.waitForTimeout(250); te = await txt(p); ck('EN: неверный код, дружелюбно и по-английски', /didn't work/.test(te) && !CYR.test(te)); await shot(p, 'gift-2-nevernyj-en');
  await type(p, CODE); await p.click('[data-act="giftcode"]'); await p.waitForTimeout(400);
  const letEn = await p.evaluate(() => { const e = document.getElementById('gflet'); return e ? e.innerText : ''; }); const wEn = letEn.split(/\s+/).filter(w => /[A-Za-z]/.test(w)).length;
  ck('письмо EN: от 60 до 90 слов, подпись Gramps, без русских букв и длинного тире', wEn >= 60 && wEn <= 90 && /Gramps\s*$/.test(letEn.trim()) && !CYR.test(await txt(p)) && !letEn.includes(String.fromCharCode(8212)), wEn + ' слов');
  ck('письмо EN 390x844: ничего не обрезано', (await p.evaluate(clip)).length === 0, (await p.evaluate(clip)).join('; ')); await shot(p, 'gift-3-pismo-en');
  await p.click('[data-act="giftback"]'); await p.waitForTimeout(250); te = await txt(p); ck('EN: экран подарка без русских букв, ничего не обрезано', !CYR.test(te) && /FIRST LINE/.test(te) && (await p.evaluate(clip)).length === 0, (te.match(/[^\n]*[А-Яа-яЁё][^\n]*/) || [''])[0] + (await p.evaluate(clip)).join('; ')); await shot(p, 'gift-4-otkryt-en');
  await act(p, 'home'); await p.waitForTimeout(500); ck('EN: плашка FIRST LINE на главном экране, не вылезает', await p.evaluate(() => { const e = document.querySelector('.hnick .gfb'); return !!e && e.innerText.trim() === 'FIRST LINE'; }) && (await hub.call(null).catch(() => 'x')) !== 'x');
  const hubEn = await p.evaluate(() => { const e = document.querySelector('.hnick .gfb'); const r = e.getBoundingClientRect(); let bad = r.right > innerWidth ? 'за краем' : ''; [].forEach.call(document.querySelectorAll('.hib'), q => { const z = q.getBoundingClientRect(); if (r.right > z.left && r.left < z.right && r.bottom > z.top && r.top < z.bottom) bad += ' налезла'; }); return bad; }); ck('EN: плашка на главном экране на месте', hubEn === '', hubEn); await shot(p, 'gift-6-glavnyj-en');
  await act(p, 'table'); await p.waitForTimeout(250); te = await txt(p); ck('EN: таблица с плашкой без русских букв', !CYR.test(te) && await p.evaluate(() => document.querySelectorAll('.stats .gfb').length === 1), (te.match(/[^\n]*[А-Яа-яЁё][^\n]*/) || [''])[0]);
  await act(p, 'stars'); await p.waitForTimeout(250); ck('EN: в шкафчике A LETTER FROM GRAMPS', await p.evaluate(() => { const e = document.querySelector('[data-act="giftletter"]'); return !!e && /A LETTER FROM GRAMPS/.test(e.innerText) && !/[А-Яа-яЁё]/.test(e.innerText); }));
  await act(p, 'go', '3'); await onIce(p); await p.evaluate(() => { const g = window.__mvp.g(); if (g) { g.done = true; g.pause = 0.05; } }); await p.waitForTimeout(900);
  ck('EN: итог матча с плашкой', await p.evaluate(() => { const e = document.querySelector('.gfres'); return !!e && /FIRST LINE/.test(e.innerText) && !/[А-Яа-яЁё]/.test(e.innerText); })); await shot(p, 'gift-11-itog-en');
  // «Начать заново» подарок не забирает
  await act(p, 'wipe'); await p.waitForTimeout(700); s = await S(p); ck('«Начать заново»: прогресс стёрт, подарок остался', s.gift && s.gift.on === 1 && !s.done[1], JSON.stringify(s.gift));
  await p.context().close();
  // ---------- 7. маленький экран 360x640, оба языка ----------
  for (const lang of ['ru', 'en']) {
    p = await open(SAVE(5, { lang }), { width: 360, height: 640 }); const bad = [];
    const see = async (n, name) => { const c = await p.evaluate(clip); if (c.length) bad.push(n + ': ' + c.join(', ')); if (lang === 'en' && CYR.test(await txt(p))) bad.push(n + ': русские буквы'); await shot(p, name + '-360-' + lang); };
    await act(p, 'gift'); await p.waitForTimeout(250); await see('ввод', 'gift-1-vvod');
    await type(p, 'wrong-code-1'); await p.click('[data-act="giftcode"]'); await p.waitForTimeout(250); await see('неверный', 'gift-2-nevernyj');
    await type(p, CODE); await p.click('[data-act="giftcode"]'); await p.waitForTimeout(400); await see('письмо', 'gift-3-pismo');
    const whole = await p.evaluate(() => { const st = document.getElementById('stage'), l = document.getElementById('gflet'); if (!st || !l) return 'нет письма'; st.scrollTop = 1e6; const r = l.getBoundingClientRect(), f = document.querySelector('.foot'), top = f ? f.getBoundingClientRect().top : innerHeight; return r.bottom <= top + 1 ? '' : 'низ письма не докручивается: ' + Math.round(r.bottom) + ' > ' + Math.round(top); });
    if (whole) bad.push(whole); await shot(p, 'gift-3-pismo-niz-360-' + lang);
    await p.click('[data-act="giftback"]'); await p.waitForTimeout(250); await see('подарок', 'gift-4-otkryt');
    await act(p, 'home'); await p.waitForTimeout(500); const h = await p.evaluate(() => { const e = document.querySelector('.hnick .gfb'); if (!e) return 'нет плашки'; const r = e.getBoundingClientRect(); let bad = r.right > innerWidth ? 'за краем' : ''; [].forEach.call(document.querySelectorAll('.hib'), q => { const z = q.getBoundingClientRect(); if (r.right > z.left && r.left < z.right && r.bottom > z.top && r.top < z.bottom) bad += ' налезла на кнопку'; }); return bad; }); if (h) bad.push('главный: ' + h); await shot(p, 'gift-6-glavnyj-360-' + lang);
    await act(p, 'table'); await p.waitForTimeout(200); await see('таблица', 'gift-7-tablica');
    await act(p, 'go', '3'); await onIce(p); await p.evaluate(() => { const g = window.__mvp.g(); if (g) { g.done = true; g.pause = 0.05; } }); await p.waitForTimeout(900); if (!(await p.evaluate(() => !!document.querySelector('.gfres .gfb')))) bad.push('итог: нет плашки'); await see('итог', 'gift-11-itog');
    ck('360x640 ' + lang.toUpperCase() + ': ввод, неверный код, письмо (докручивается до подписи), подарок, главный экран, таблица, итог: без обрезки', bad.length === 0, bad.join(' | '));
    await p.context().close();
  }
  // ---------- 8. код не читается из сборки; сборка для выпуска тестовый код не принимает ----------
  const html = fs.readFileSync(D + '/season-next.html', 'utf8'); const flat = html.toUpperCase().replace(/[^0-9A-Z]/g, '');
  ck('тестового кода нет в тексте сборки (ни как есть, ни без чёрточек)', html.toUpperCase().indexOf(CODE) < 0 && flat.indexOf('FIRSTLINETEST2026') < 0);
  ck('в сборке лежит только отпечаток: 64 знака', /GIFT_H = \['[0-9a-f]{64}'/.test(html));
  const py = cp.execFileSync('python3', [SRC + '/tools/gift_hash.py', CODE]).toString().trim(); p = await open(SAVE(2)); const js = await p.evaluate(c => window.__giftHash(c), CODE);
  ck('отпечаток из tools/gift_hash.py совпадает с тем, что считает игра', py === js && py.length === 64, py.slice(0, 12) + '...'); await p.context().close();
  if (!process.env.GIFT_FAST && D === SRC) {
    const T = fs.mkdtempSync(path.join(require('os').tmpdir(), 'giftrel-')); cp.execFileSync('python3', [SRC + '/build_next.py'], { env: Object.assign({}, process.env, { SEASON_OUT: T, SEASON_GIFT_TEST: '0' }) });
    const rel = fs.readFileSync(T + '/season-next.html', 'utf8'); ck('сборка для выпуска (SEASON_GIFT_TEST=0): тестового отпечатка в ней нет', rel.indexOf(py) < 0 && /GIFT_H = \[\]/.test(rel));
    p = await open(SAVE(5), null, T + '/test-next.html'); await act(p, 'gift'); await p.waitForTimeout(200); await type(p, CODE); await p.click('[data-act="giftcode"]'); await p.waitForTimeout(300);
    ck('сборка для выпуска: тестовый код не подходит', !(await S(p)).gift && /не подошёл/.test(await txt(p))); await p.context().close(); fs.rmSync(T, { recursive: true, force: true });
  }
  ck('ошибок в странице нет', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close();
  let fail = 0; checks.forEach(c => { if (!c[0]) fail++; console.log((c[0] ? 'ok   ' : 'FAIL ') + c[1] + (c[2] ? '  [' + c[2] + ']' : '')); });
  console.log(fail ? 'ПОДАРОК: НЕ ПРОШЛО ' + fail + ' из ' + checks.length : 'ПОДАРОК: ВСЁ В ПОРЯДКЕ (' + checks.length + ' проверок)'); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
