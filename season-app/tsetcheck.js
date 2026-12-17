// Проверка наборов пути 2 для тестеров (версия 94): четыре набора по пять матчей и весь путь целиком.
// Запуск по отдельной сборке только с путём 2 (17 декабря: сборка пишется в свою папку, рабочую не трогает):
//   mkdir -p /tmp/p2 && ONLY_P2=1 SEASON_EN=0 SEASON_OUT=/tmp/p2 python3 build_next.py && DIR=/tmp/p2 node tsetcheck.js [папка для снимков]
// Матчи проходятся быстро: на льду счёт ставится в пользу героя и матч заканчивается (как toEnd в r10check), экраны между матчами нажимаются по порядку.
const { chromium } = require('playwright'); const D = process.env.DIR || __dirname; const SH = process.argv[2] || '';
const KEY = 'ce-season-mvp-3';
const SETS = [['p2a', 21, 25, 'ПУТЬ 2 · 1: МАТЧИ 21–25'], ['p2b', 26, 30, 'ПУТЬ 2 · 2: МАТЧИ 26–30'], ['p2c', 31, 35, 'ПУТЬ 2 · 3: МАТЧИ 31–35'], ['p2d', 36, 40, 'ПУТЬ 2 · 4: МАТЧИ 36–40']];
const SAVE = 'Прогресс сохраняется на этом телефоне: можно закрыть игру и продолжить с того же матча.';
(async () => {
  const b = await chromium.launch(); const checks = []; const errs = []; const ck = (n, ok, d) => { checks.push([ok, n, d]); console.log((ok ? 'ок   ' : 'НЕТ  ') + n + (d ? '  [' + String(d).slice(0, 300) + ']' : '')); };
  const open = async (state) => { const c = await b.newContext({ viewport: { width: 393, height: 739 }, hasTouch: true });
    await c.addInitScript(([K, st]) => { if (st && !sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem(K, st); } }, [KEY, state ? JSON.stringify(state) : '']);
    const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + D + '/test-next.html'); await p.waitForTimeout(800); return p; };
  const S = p => p.evaluate(() => JSON.parse(JSON.stringify(window.__mvp.s())));
  const text = p => p.evaluate(() => (document.getElementById('stage') || document.body).innerText.replace(/\s+/g, ' '));
  const foot = p => p.evaluate(() => [].map.call(document.querySelectorAll('.foot button'), e => e.innerText.replace(/\s+/g, ' ').trim()));
  const has = async (p, s) => (await p.locator(s).count()) > 0;
  // нажатие из страницы: карточки-подсказки поверх раздевалки (например, «Твой характер») не мешают проверке
  const click = async (p, s) => { try { const ok = await p.locator(s).first().evaluate(e => { if (e.disabled) return false; e.click(); return true; }, null, { timeout: 2500 }); await p.waitForTimeout(160); return ok; } catch (e) { return false; } };
  const shot = async (p, name) => { if (SH) { await p.evaluate(() => window.scrollTo(0, 0)); await p.screenshot({ path: SH + '/' + name + '.png' }); } };
  const enter = async (p, k) => { if (!(await has(p, '[data-act="any6"]'))) { if (await has(p, '[data-act="settings"]')) await click(p, '[data-act="settings"]'); }
    await click(p, '[data-act="any6"]'); await click(p, '[data-act="tset6"][data-s="' + k + '"]'); await p.waitForTimeout(200); if (await p.$('#num6')) { await p.fill('#num6', '19'); await p.click('[data-act="num6ok"]'); await p.waitForTimeout(300); } /* круг 11: вход для теста один раз спрашивает номер */ };
  // быстрый проход: до вопроса набора (или до stop(S) == true). Возвращает, чем кончилось
  const drive = async (p, stop, maxMs) => { const t0 = Date.now(); let last = '', same = 0;
    for (;;) { if (Date.now() - t0 > (maxMs || 240000)) return 'время'; if (await has(p, '#tset6t')) return 'вопрос';
      const st = await S(p).catch(() => null); if (st && stop && stop(st) && await has(p, '[data-act="match"], .hdoor')) return 'стоп';
      const ice = await p.evaluate(() => { const g = window.__mvp.g(); if (!g || !document.getElementById('rink')) return 0; g.tipQ = []; g.tip = null; if (g.done) { if (g.pauseHold) g.pauseHold = false; if (g.pause > 0.05) g.pause = 0.05; return 1; } if (g.calm || g.inner || g.cn || g.dk) return 1; g.you = Math.max(g.you, g.riv + 1); g.done = true; g.pauseHold = false; g.pause = 0.05; return 1; }).catch(() => 0);
      if (ice) { await p.waitForTimeout(120); continue; }
      const key = await text(p).catch(() => ''); if (key === last) same++; else { same = 0; last = key; } if (same > 60) return 'застрял: ' + key.slice(0, 160);
      let did = false;
      for (const s of ['[data-act="choose"]', '[data-act="decided"]', '[data-act="offer"][data-v="no"]', '[data-act="offer"]', '[data-act="lsl"]', '[data-act="lslgo"]', '[data-act="scnskip"]', '[data-act="scn"]', '#scn', '[data-act="pro6s"]', '[data-skip5]', '[data-act="after"]', '[data-act="go"]', '[data-act="any6go"]', '[data-act="match"]', '.hdoor', '[data-act="lifeyes"]', '[data-act="lifeansgo"]', '[data-act="lifeans"]', '[data-act="film"]', '.foot .btn:not([disabled]):not(.btn--ghost)', 'button.opt:not([disabled])', '.foot .btn:not([disabled])']) {
        if (await has(p, s)) { if (await click(p, s)) { did = true; break; } } }
      if (!did) await p.waitForTimeout(200); } };
  const doneList = s => Object.keys(s.done || {}).filter(k => s.done[k]).map(Number).sort((a, x) => a - x);
  const range = (a, z) => { const r = []; for (let i = a; i <= z; i++) r.push(i); return r; };

  // 0. сборка с наборами пути 2
  let p = await open(null); await enter(p, 'p2a');
  if (!(await text(p)).includes('ПУТЬ 2 · 1')) { ck('В сборке есть наборы пути 2 (собери ONLY_P2=1)', false); await b.close(); process.exit(1); }
  await p.context().close();
  // экран «Для теста»
  p = await open(null); await click(p, '[data-act="settings"]'); await click(p, '[data-act="any6"]');
  const any = await p.evaluate(() => [].map.call(document.querySelectorAll('[data-act="tset6"]'), e => e.getAttribute('data-s') + ':' + e.innerText.replace(/\s+/g, ' ')));
  ck('«Для теста»: наборы пути 1 на месте, четыре набора пути 2 по порядку и путь 2 целиком пятым', any.map(x => x.split(':')[0]).join(',') === 'new,mid,fin,p2a,p2b,p2c,p2d,p2' && any[7].includes(SAVE), any.map(x => x.slice(0, 40)).join(' | '));
  await shot(p, 'dlya-testa'); await p.context().close();

  // 1. каждый набор с чистой установки: экран «Перед началом», проход до вопроса, ответ, «Дальше» в следующий набор с тем же прогрессом
  for (let si = 0; si < SETS.length; si++) { const [k, a, z, nm] = SETS[si];
    p = await open(null); await enter(p, k); let s = await S(p), t = await text(p), f = await foot(p);
    ck(k + ', чистая установка: «Перед началом», строка о сохранении, кнопка «На матч ' + a + '», матчи до ' + a + ' отмечены, дальше нет', t.includes(nm) && t.includes('ПЕРЕД НАЧАЛОМ') && t.includes(SAVE) && f[0] === 'НА МАТЧ ' + a + ' ▶' && doneList(s).join(',') === range(1, a - 1).join(',') && s.tset && s.tset.k === k, f.join(' / ') + ' | done ' + doneList(s).length);
    await shot(p, 'pered-nachalom-' + k);
    await click(p, '[data-act="any6go"]'); const r = await drive(p, null, 300000); s = await S(p);
    ck(k + ': после матча ' + z + ' вопрос набора', r === 'вопрос' && !!s.done[z] && range(a, z).every(i => s.done[i]), r + ' | done ' + doneList(s).filter(i => i >= a).join(','));
    if (r !== 'вопрос') { await shot(p, 'oshibka-' + k); await p.context().close(); continue; }
    t = await text(p); ck(k + ': на экране вопроса «Набор пройден» и итог галочек', t.includes('НАБОР ПРОЙДЕН') && t.includes('УСПЕЛ ПОПРОБОВАТЬ'), t.slice(0, 160)); await shot(p, 'vopros-' + k);
    const ck0 = Object.keys(s.tset.ck || {}).sort().join(',');
    await click(p, '[data-act="tset6a"][data-a="ok"]'); t = await text(p); f = await foot(p); s = await S(p);
    const L = await p.evaluate(() => window.__mvp.log().filter(r => r.e === 'tset_answer').map(r => r.k + ':' + r.a + ':' + r.tried));
    ck(k + ': ответ записан в журнал (с галочками), набор закрыт', t.includes('ОТВЕТ ЗАПИСАН') && L.some(x => x.startsWith(k + ':ok:' + ck0)) && !s.tset, L.join(' ; '));
    const nx = SETS[si + 1];
    if (nx) { ck(k + ': после ответа кнопки «Дальше: матчи ' + nx[1] + '–' + nx[2] + '» и «В раздевалку»', f[0] === 'ДАЛЬШЕ: МАТЧИ ' + nx[1] + '–' + nx[2] + ' ▶' && f[1] === 'В РАЗДЕВАЛКУ', f.join(' / ')); await shot(p, 'posle-otveta-' + k);
      const d0 = doneList(s).join(','), st0 = JSON.stringify(s.stars), p20 = JSON.stringify(s.p2 || null);
      await click(p, '.foot .btn:not(.btn--ghost)'); const s2 = await S(p); t = await text(p); f = await foot(p);
      ck(k + ' → ' + nx[0] + ': «Дальше» открывает «Перед началом» следующего набора, прогресс, звёзды и слава те же', t.includes(nx[3]) && t.includes('ПЕРЕД НАЧАЛОМ') && f[0] === 'НА МАТЧ ' + nx[1] + ' ▶' && s2.tset && s2.tset.k === nx[0] && doneList(s2).join(',') === d0 && JSON.stringify(s2.stars) === st0 && JSON.stringify(s2.p2 || null) === p20, f.join(' / ') + ' | ' + (s2.tset && s2.tset.k)); }
    else { ck(k + ': после ответа последнего набора только «В раздевалку»', f.length === 1 && f[0] === 'В РАЗДЕВАЛКУ', f.join(' / ')); await shot(p, 'posle-otveta-' + k); }
    await p.context().close(); }

  // 2. обычный путь без наборов до матча 30, потом вход в каждый набор: ничего не стёрто и не откачено
  const played = (n) => { const st = { v20: 1, la: 1, sound: false, done: {}, stars: {}, res: {}, role: 'F', num: '9', values: ['Упорство', 'Ответственность', 'Радость игры'], core: true, taught: true, celeAsk: 1, trust: 2, room: 1, rep: 1, firstTop: true, path1: { o: 'ПУТЬ ПРОЙДЕН', sc: 40 }, sc: {}, p2: { g: 3, gift: 2, mir: [1, 0, 1], anya: 1, kep: null, king: 1, sht: 0 }, dec: { '23:shoot': 'СЪЁМКА И ВЕЧЕР ЖУРНАЛА' } }; for (let i = 1; i <= n; i++) { st.done[i] = true; st.stars[i] = 1 + (i % 3); st.res[i] = i % 4 ? 1 : 0; } return st; };
  for (const [n, exp] of [[29, { p2a: 21, p2b: 30, p2c: 31, p2d: 36 }], [30, { p2b: 26 }]]) {
    for (const [k, a, z] of SETS) { if (!exp[k]) continue; const st = played(n); p = await open(st); const before = await S(p); await enter(p, k); const s = await S(p), f = await foot(p), t = await text(p);
      const same = doneList(s).filter(i => i <= n).length === n && range(1, n).every(i => s.stars[i] === st.stars[i] && s.res[i] === st.res[i]) && JSON.stringify(s.p2) === JSON.stringify(before.p2) && JSON.stringify(s.dec) === JSON.stringify(before.dec);
      const ahead = doneList(s).filter(i => i > n); const note = z <= n;
      ck('Обычный путь до матча ' + n + ', вход в ' + k + ': прогресс, звёзды, слава и решения не тронуты, кнопка «На матч ' + exp[k] + '»' + (note ? ', пометка «уже пройдены»' : ''), same && f[0] === 'НА МАТЧ ' + exp[k] + ' ▶' && (note ? t.includes('уже пройдены') : !t.includes('уже пройдены')) && ahead.every(i => i < a), f.join(' / ') + ' | впереди отмечено ' + ahead.join(','));
      if (n === 29 && k === 'p2b' || n === 30 && k === 'p2b') { await click(p, '[data-act="any6go"]'); const r = await drive(p, null, 120000); const s3 = await S(p); ck('Обычный путь до ' + n + ', набор p2b: после матча 30 вопрос набора, матчи 1–29 по-прежнему пройдены', r === 'вопрос' && range(1, 29).every(i => s3.done[i]), r); }
      await p.context().close(); } }

  // 3. перезагрузка посреди набора: после матча 21 и посреди матча 22. Набор, галочки и следующий матч те же
  p = await open(null); await enter(p, 'p2a'); await click(p, '[data-act="any6go"]');
  let r = await drive(p, s => !!s.done[21], 120000); let s = await S(p); const ckA = JSON.stringify(s.tset && s.tset.ck);
  await p.reload(); await p.waitForTimeout(900); let s2 = await S(p), t = await text(p);
  const nextBtn = async () => p.evaluate(() => { const e = document.querySelector('[data-act="match"]'); return e ? e.getAttribute('data-m') : ''; });
  ck('Перезагрузка после матча 21 набора p2a: тот же набор, те же галочки, панель «Попробуй» в раздевалке, следующий матч 22', r === 'стоп' && s2.tset && s2.tset.k === 'p2a' && JSON.stringify(s2.tset.ck) === ckA && ckA !== '{}' && t.includes('ПОПРОБУЙ') && (await nextBtn()) === '22', r + ' | ck ' + ckA + ' → ' + JSON.stringify(s2.tset && s2.tset.ck) + ' | next ' + (await nextBtn()));
  await shot(p, 'perezagruzka-razdevalka');
  await click(p, '[data-act="match"]'); for (let i = 0; i < 60 && !(await p.evaluate(() => !!document.getElementById('rink'))); i++) { for (const sel of ['[data-act="match"]', '[data-act="choose"]', '[data-act="decided"]', '[data-act="offer"][data-v="no"]', '[data-act="lslgo"]', '[data-act="scnskip"]', '[data-act="scn"]', '[data-act="go"]', '.foot .btn:not([disabled]):not(.btn--ghost)']) if (await has(p, sel)) { await click(p, sel); break; } await p.waitForTimeout(120); }
  const onIce = await p.evaluate(() => !!document.getElementById('rink')); const stuckT = onIce ? '' : (await text(p)).slice(0, 200) + ' / ' + (await foot(p)).join(','); await p.reload(); await p.waitForTimeout(900); s2 = await S(p);
  ck('Перезагрузка посреди матча 22: набор p2a на месте, матч 22 не засчитан и снова следующий', onIce && s2.tset && s2.tset.k === 'p2a' && !s2.done[22] && (await nextBtn()) === '22', 'на льду ' + onIce + ' ' + (onIce ? '' : stuckT) + ' | next ' + (await nextBtn()));
  r = await drive(p, null, 240000); s2 = await S(p); ck('После перезагрузок набор p2a доходит до вопроса после матча 25', r === 'вопрос' && !!s2.done[25], r);
  await p.context().close();

  // 4. повторный вход в тот же набор посреди него не сбрасывает галочки
  p = await open(null); await enter(p, 'p2a'); await click(p, '[data-act="any6go"]'); r = await drive(p, s => !!s.done[21], 120000); s = await S(p); const c1 = JSON.stringify(s.tset.ck);
  await enter(p, 'p2a'); s2 = await S(p); let f4 = await foot(p);
  ck('Повторный вход в тот же набор посреди него: галочки целы, кнопка ведёт на следующий матч 22', JSON.stringify(s2.tset.ck) === c1 && f4[0] === 'НА МАТЧ 22 ▶' && !!s2.done[21], c1 + ' | ' + f4[0]);
  await p.context().close();

  // 5. наборы пути 1 те же
  p = await open(null); await enter(p, 'mid'); t = await text(p); f4 = await foot(p);
  ck('Набор пути 1 «Середина»: прежний экран, без строки о сохранении', t.includes('СЕРЕДИНА: МАТЧИ 7–9') && !t.includes(SAVE) && f4[0] === 'НА МАТЧ 7 ▶', f4.join(' / ')); await p.context().close();

  const bad = checks.filter(c => !c[0]);
  console.log('\nошибки страницы: ' + errs.length + (errs.length ? ' ' + errs.slice(0, 3).join(' ; ') : ''));
  console.log('ИТОГ: проверок ' + checks.length + ', не прошло ' + (bad.length + (errs.length ? 1 : 0)));
  await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
