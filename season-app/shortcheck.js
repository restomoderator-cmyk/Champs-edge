// Версия 96: короткий код переноса прогресса через облако страницы и запись облачного сохранения.
// node shortcheck.js [страница]   (по умолчанию test-next.html; снимки в SHORT_OUT)
const { chromium } = require('playwright'); const fs = require('fs'); const D = __dirname;
const PAGE = 'file://' + D + '/' + (process.argv[2] || 'test-next.html'); const OUT = process.env.SHORT_OUT || D;
const SAVE = process.env.SHORT_SAVE || (D + '/tools/saves/put3-polnyj-17dec.json'); // большое сохранение: путь 3 пройден ботом pathbot (17 декабря). Прежний файл лежал во временной папке и пропал
(async () => {
  const b = await chromium.launch(); const store = {}; const checks = []; const ck = (n, ok, d) => checks.push([!!ok, n, d || '']);
  const phone = async (mode) => {
    const c = await b.newContext({ viewport: { width: 393, height: 739 }, hasTouch: true });
    await c.exposeFunction('__dbGet', path => store[path] === undefined ? null : JSON.stringify(store[path]));
    await c.exposeFunction('__dbSet', (path, json) => { store[path] = JSON.parse(json); return true; });
    await c.addInitScript(mode => {
      window.__fdbFail = false; window.__fdbWrites = [];
      const db = { doc: path => ({
        get: () => window.__fdbFail ? Promise.reject({ code: 'unavailable' }) : window.__dbGet(path).then(j => ({ exists: j !== null, data: () => JSON.parse(j) })),
        set: v => { if (window.__fdbFail) return Promise.reject({ code: 'unavailable' }); window.__fdbWrites.push(path); return window.__dbSet(path, JSON.stringify(v)); } }),
        collection: () => ({ get: () => Promise.resolve({ docs: [] }), where: function () { return this; }, limit: function () { return this; } }) };
      window.claude = { use: name => Promise.resolve(mode === 'db' && name === 'db' ? db : null) };
    }, mode);
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.errs = errs; return p;
  };
  const toCode = async p => { await p.evaluate(() => document.querySelector('[data-act="settings"]').click()); await p.waitForTimeout(250); await p.click('[data-act="savecode"]'); await p.waitForTimeout(250); };
  const doneN = p => p.evaluate(() => { const s = window.__mvp.s(); return Object.keys(s.done || {}).filter(k => s.done[k]).length; });
  const msg = p => p.evaluate(() => (document.getElementById('rmsg') || {}).textContent || '');
  const fits = p => p.evaluate(() => { const bad = []; document.querySelectorAll('button').forEach(x => { const r = x.getBoundingClientRect(); if (r.width && (r.right > 393.5 || x.scrollWidth > x.clientWidth + 1)) bad.push(x.textContent); }); if (document.documentElement.scrollWidth > 393) bad.push('page ' + document.documentElement.scrollWidth); return bad; });
  const restore = async (p, code) => { await p.fill('[data-inp="code"]', code); await p.click('[data-act="loadcode"]'); await p.waitForTimeout(400); };
  const big = fs.readFileSync(SAVE, 'utf8');

  // телефон 1: большое состояние, облако есть
  const p1 = await phone('db'); await p1.goto(PAGE);
  await p1.evaluate(s => { localStorage.clear(); localStorage.setItem('ce-season-mvp-3', s); }, big); await p1.reload(); await p1.waitForTimeout(3500);
  const n1 = await doneN(p1); const dev = await p1.evaluate(() => localStorage.getItem('ce-season-dev'));
  ck('облако: при запуске сохранение season/s3-<DEV> записано', store['season/s3-' + dev] && store['season/s3-' + dev].ts === (await p1.evaluate(() => window.__mvp.s().ts)), dev);
  const ts0 = store['season/s3-' + dev].ts; await p1.click('[data-act="sound"]').catch(() => {}); await p1.waitForTimeout(3200);
  ck('облако: после save() (кнопка звука) документ season/s3-<DEV> обновился', store['season/s3-' + dev].ts > ts0 && JSON.parse(store['season/s3-' + dev].json).ts === store['season/s3-' + dev].ts, ts0 + ' -> ' + store['season/s3-' + dev].ts);
  const cl1 = await p1.evaluate(() => JSON.parse(decodeURIComponent(escape(atob(window.__shc.rep().slice(2))))).cl);
  ck('код журнала CE… несёт состояние облака cl=ok', cl1 === 'ok', String(cl1));
  await toCode(p1); await p1.screenshot({ path: OUT + '/r96-1-before.png' });
  ck('экран прогресса: есть кнопка «ПОЛУЧИТЬ КОРОТКИЙ КОД» и длинный код ниже', await p1.$('[data-act="shget"]') && await p1.$('#logbox') && (await p1.textContent('#stage')).includes('ДЛИННЫЙ КОД (БЕЗ ИНТЕРНЕТА)'), '');
  ck('кнопки помещаются в 393 px (до кода)', (await fits(p1)).length === 0, JSON.stringify(await fits(p1)));
  store['season/x-AAAAAA'] = { s: 'чужой', ts: 1, v: 95 };
  await p1.evaluate(() => { const g = crypto.getRandomValues.bind(crypto); let first = true; crypto.getRandomValues = a => { if (first) { first = false; a.fill(0); return a; } return g(a); }; });
  await p1.click('[data-act="shget"]'); await p1.waitForSelector('#shcode', { timeout: 5000 }).catch(() => {});
  const code = (await p1.textContent('#shcode').catch(() => '')).trim(); await p1.screenshot({ path: OUT + '/r96-2-code.png' }); await p1.evaluate(() => { const st = document.getElementById('stage'); st.scrollTop = st.scrollHeight; }); await p1.waitForTimeout(150); await p1.screenshot({ path: OUT + '/r96-2b-long.png' });
  ck('короткий код: 6 знаков без 0/O/1/I/L', /^[A-HJ-NP-Z2-9]{6}$/.test(code), code);
  ck('код AAAAAA уже занят: игра взяла другой, чужой документ не тронут', code !== 'AAAAAA' && store['season/x-AAAAAA'].s === 'чужой', code);
  const VNOW = +((require('fs').readFileSync(D + '/fx5-next.js', 'utf8').match(/var VER5 = (\d+)/) || [])[1]); ck('в облаке документ season/x-<код> с длинным кодом и v=' + VNOW + ' (номер версии сборки)', store['season/x-' + code] && store['season/x-' + code].v === VNOW && store['season/x-' + code].s === await p1.evaluate(() => window.__shc.code()), '');
  ck('подпись: работает с интернетом, имени нет', (await p1.textContent('#shmsg')).includes('любом телефоне с интернетом') && (await p1.textContent('#shmsg')).includes('имени нет'), '');
  ck('кнопки помещаются в 393 px (с кодом)', (await fits(p1)).length === 0, JSON.stringify(await fits(p1)));
  await p1.click('[data-act="shcopy"]').catch(() => {}); await p1.waitForTimeout(200);
  const longCode = await p1.evaluate(() => window.__shc.code());
  ck('длинный код большого состояния длиннее 4 096 знаков (обрезка Telegram)', longCode.length > 4096, String(longCode.length));
  ck('телефон 1 без ошибок', p1.errs.length === 0, p1.errs.join(' | '));

  // телефон 2: пустой прогресс, облако есть
  const p2 = await phone('db'); await p2.goto(PAGE); await p2.evaluate(() => localStorage.clear()); await p2.reload(); await p2.waitForTimeout(1500);
  ck('телефон 2 начинает с пустого прогресса', (await doneN(p2)) === 0, String(await doneN(p2)));
  await p2.evaluate(() => { window.__mvp.s().done = {}; }); await toCode(p2);
  await restore(p2, 'ZZZZ22'); ck('несуществующий код: «Такого кода нет»', (await msg(p2)).includes('Такого кода нет'), await msg(p2)); await p2.screenshot({ path: OUT + '/r96-3-none.png' });
  await restore(p2, 'O0I1L2'); ck('код с 0/O/1/I/L: «Такого кода нет»', (await msg(p2)).includes('Такого кода нет'), await msg(p2));
  const ce = await p1.evaluate(() => window.__shc.rep()); await restore(p2, ce.slice(0, 300) + '\n' + ce.slice(300));
  ck('код журнала CE…: понятное сообщение', (await msg(p2)).includes('код журнала теста'), await msg(p2)); await p2.screenshot({ path: OUT + '/r96-4-ce.png' });
  await restore(p2, longCode.slice(0, 4096)); ck('обрезанный длинный код (4 096 знаков): «скопирован не целиком… Telegram»', (await msg(p2)).includes('не целиком') && (await msg(p2)).includes('Telegram'), await msg(p2)); await p2.screenshot({ path: OUT + '/r96-5-cut.png' });
  ck('после ошибок прогресс телефона 2 не тронут', (await doneN(p2)) === 0, '');
  await p2.evaluate(() => { window.__fdbFail = true; }); await restore(p2, code); ck('нет связи: «Нет связи. Попробуй позже…»', (await msg(p2)).includes('Нет связи'), await msg(p2)); await p2.screenshot({ path: OUT + '/r96-6-net.png' });
  await p2.evaluate(() => { window.__fdbFail = false; });
  ck('поле ввода сохраняет введённый код после ошибки', (await p2.inputValue('[data-inp="code"]')) === code, '');
  ck('телефон 2: кнопки помещаются в 393 px', (await fits(p2)).length === 0, JSON.stringify(await fits(p2)));
  const low = code.toLowerCase().split('').join(' ').replace(/^(\S \S \S) /, '$1   '); await restore(p2, '  ' + low + ' ');
  ck('ввод строчными и с пробелами: прогресс восстановлен, матчей столько же', (await doneN(p2)) === n1 && await p2.evaluate(() => window.__mvp.s().done && document.querySelector('[data-act="settings"]') !== null), n1 + ' / ' + (await doneN(p2)) + ' ввод "' + low + '"');
  ck('звёзды совпадают', await p2.evaluate(() => JSON.stringify(window.__mvp.s().stars)) === await p1.evaluate(() => JSON.stringify(window.__mvp.s().stars)), '');
  await p2.screenshot({ path: OUT + '/r96-7-restored.png' });
  // целый длинный код на чистом телефоне
  await p2.evaluate(() => localStorage.clear()); await p2.reload(); await p2.waitForTimeout(1200); await toCode(p2);
  await restore(p2, longCode); ck('целый длинный код восстанавливает прогресс', (await doneN(p2)) === n1, String(await doneN(p2)));
  ck('телефон 2 без ошибок', p2.errs.length === 0, p2.errs.join(' | '));

  // телефон 3: облака нет (сборка владельца)
  const p3 = await phone('none'); await p3.goto(PAGE); await p3.evaluate(() => localStorage.clear()); await p3.reload(); await p3.waitForTimeout(1500); await toCode(p3);
  await p3.screenshot({ path: OUT + '/r96-8-nodb.png' });
  ck('без облака: короткого кода нет, длинный есть', !(await p3.$('[data-act="shget"]')) && !!(await p3.$('#logbox')) && !(await p3.textContent('#stage')).includes('КОРОТКИЙ'), '');
  await restore(p3, code); ck('без облака: 6 знаков → «Нет связи»', (await msg(p3)).includes('Нет связи'), await msg(p3));
  await restore(p3, ce); ck('без облака: код журнала → понятное сообщение', (await msg(p3)).includes('код журнала'), await msg(p3));
  await restore(p3, longCode.slice(0, 4096)); ck('без облака: обрезанный длинный код → сообщение про Telegram', (await msg(p3)).includes('Telegram'), await msg(p3));
  ck('без облака: кнопки помещаются в 393 px', (await fits(p3)).length === 0, JSON.stringify(await fits(p3)));
  await restore(p3, longCode); ck('без облака: длинный код работает', (await doneN(p3)) === n1, String(await doneN(p3)));
  ck('без облака: в облако ничего не писалось', (await p3.evaluate(() => window.__fdbWrites.length)) === 0, '');
  ck('телефон 3 без ошибок', p3.errs.length === 0, p3.errs.join(' | '));
  await b.close();
  let bad = 0; checks.forEach(([ok, n, d]) => { if (!ok) bad++; console.log((ok ? 'OK   ' : 'FAIL ') + n + (d && !ok ? '  [' + d + ']' : '')); });
  console.log(bad ? 'НЕ ПРОШЛО: ' + bad + ' из ' + checks.length : 'ВСЁ В ПОРЯДКЕ (' + checks.length + ' проверок)'); process.exit(bad ? 1 : 0);
})();
