// Обход экранов с графикой PixelLab, встроенной 19.12.2026 днём: раздевалки клубов в двух светах, арены на длинном льду, матч в 8 сторон,
// путь Деда, двор и все его игры, альбом, шкафчик, квиз, «Матч дня», буллиты, места сцен. Работает и на сборке до встройки (для листов «было / стало»).
// Запуск: node tools/pl_tour2.js <test-next.html или http://адрес (сборка SEASON_FILES=1)> <папка> [ширина] [высота] [ru|en] [разделы через запятую]
// Разделы: rooms, scenes, arena, m8, ded, day, yard, games, small. Печатает замечания (что не влезло) и ошибки страницы; пишет otchet.txt.
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const PAGE = /^https?:/.test(process.argv[2]) ? process.argv[2] : 'file://' + path.resolve(process.argv[2]), OUT = path.resolve(process.argv[3]), VW = +(process.argv[4] || 390), VH = +(process.argv[5] || 844), LANG = process.argv[6] || 'ru', ONLY = (process.argv[7] || 'rooms,scenes,arena,m8,ded,day,yard,games,small').split(',');
fs.mkdirSync(OUT, { recursive: true });
const SAVE = (n, extra) => { const d = {}, st = {}, pre = {}, rs = {}; for (let i = 1; i <= n; i++) { d[i] = true; st[i] = 2; rs[i] = 1; } for (let i = 1; i <= 61; i++) pre[i] = { heat: 0 };
  return Object.assign({ pre, res: rs, reset: { g: 'x', w: 'Здесь' }, short: true, allm: true, mirTaught: true, oneTaught: true, firstTop: true, life: {}, fix: true, tips: { coreBtn: 1, flow: 1, oneT: 1, mate: 1, mirror: 1, noise: 1, aim: 1, p20: 1, p21: 1, preb: 1, deke5: 1, night5: 1, pd5: 1, rew5: 1, air: 1, duel5: 1, prolog: 1, reel1: 1, reel2: 1 } },
    { v20: 1, la: 1, sound: false, done: d, stars: st, role: 'F', num: '9', values: ['Смелость', 'Упорство', 'Радость игры'], core: true, taught: true, celeAsk: 1, trust: 2, room: 2, rep: 1, form: 1, lang: LANG, fast1: true, gift: { on: 1, puck: 1, seen: 1, t: 1 }, yard: { dv: { geo: 'no' } } }, extra || {}); };
const STK = ['can', 'dog', 'ezh', 'horse', 'lamp', 'mitten', 'moroz', 'puck', 'skates', 'sled', 'snegir', 'snowman', 'stick', 'thermos', 'valenok', 'whistle', 'air_shtanga', 'air_valenok', 'air_pushka', 'air_rikoshet', 'air_yula', 'air_boss', 'air_super', 'r3_own', 'r3_next', 'r3_big', 'r3_jan', 'day_first', 'day_row3', 'day_row7', 'day_row14', 'day_row30', 'day_legend', 'day_star'];
(async () => {
  const b = await chromium.launch(); const errs = [], notes = [], names = [], load = []; let sec = '';
  const open = async (save, o) => { o = o || {}; const c = await b.newContext({ viewport: { width: VW, height: VH }, hasTouch: true, deviceScaleFactor: 1, locale: LANG === 'en' ? 'en-US' : 'ru-RU' }); const p = await c.newPage();
    if (o.scenes) await c.addInitScript(() => { window.__scenes = 1; }); if (o.init) await c.addInitScript(o.init, o.initArg);
    p.on('pageerror', e => errs.push(sec + ': ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/net::|Failed to load resource/.test(m.text())) errs.push(sec + ' console: ' + m.text()); });
    await p.route('https://**', r => r.abort());
    await p.goto(PAGE); await p.evaluate(([s, ls]) => { localStorage.clear(); if (s) localStorage.setItem('ce-season-mvp-3', JSON.stringify(s)); if (ls) for (const k in ls) localStorage.setItem(k, ls[k]); }, [save, o.ls || null]);
    const t0 = Date.now(); await p.reload({ waitUntil: 'load' }); await p.waitForFunction(() => !!window.__mvp, null, { timeout: 30000 }).catch(() => {}); load.push(Date.now() - t0); await p.waitForTimeout(1200); return p; };
  const act = (p, a, m, extra) => p.evaluate(([a, m, extra]) => { const e = document.createElement('button'); e.setAttribute('data-act', a); if (m) { e.setAttribute('data-m', m); e.setAttribute('data-k', m); } if (extra) for (const k in extra) e.setAttribute(k, extra[k]); e.style.display = 'none'; document.getElementById('app').appendChild(e); e.click(); }, [a, m || '', extra || null]);
  const probe = p => p.evaluate(() => { const W = innerWidth, bad = []; if (document.documentElement.scrollWidth > W + 1) bad.push('горизонтальная прокрутка ' + document.documentElement.scrollWidth);
    [].forEach.call(document.querySelectorAll('button:not(.hib), .btn, .tag, .chip, .opt, .dch, .gfb, .cq-board, .cq-bub'), e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); if (!r.width || !r.height || cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return; const nm = (e.className && typeof e.className === 'string' ? e.className.split(' ')[0] : e.tagName) + ' «' + (e.innerText || '').replace(/\s+/g, ' ').slice(0, 24) + '»';
      if (r.right > W + 1 || r.left < -1) bad.push('за краем: ' + nm); if (e.scrollWidth > e.clientWidth + 2) bad.push('текст шире: ' + nm + ' ' + e.scrollWidth + '>' + e.clientWidth); if (e.scrollHeight > e.clientHeight + 3 && e.clientHeight > 0) bad.push('текст выше: ' + nm + ' ' + e.scrollHeight + '>' + e.clientHeight); });
    return bad.slice(0, 6); }).catch(() => []);
  const shot = async (p, n, wait) => { await p.waitForTimeout(wait == null ? 350 : wait); await p.screenshot({ path: path.join(OUT, n + '.png') }); names.push(n); const bad = await probe(p); if (bad.length) notes.push(n + ': ' + bad.join('; ')); };
  const safe = async (name, f) => { sec = name; try { await f(); } catch (e) { notes.push('РАЗДЕЛ ' + name + ' НЕ ПРОЙДЕН: ' + String(e.message).slice(0, 200)); } };
  const scrollDown = p => p.evaluate(() => { const s = document.querySelector('.stage') || document.scrollingElement; s.scrollTop = s.scrollHeight; window.scrollTo(0, document.body.scrollHeight); [].forEach.call(document.querySelectorAll('#ydov *'), e => { if (e.scrollHeight > e.clientHeight + 40 && getComputedStyle(e).overflowY !== 'visible') e.scrollTop = e.scrollHeight; }); });
  const onIce = p => p.waitForFunction(() => { const g = window.__mvp.g(); return g && g.puck && g.pause <= 0; }, null, { timeout: 20000 }).catch(() => {});
  const ev = (p, f, a) => p.evaluate(f, a);
  const press = (p, rx) => p.evaluate(rx => { let bs = [].slice.call(document.querySelectorAll('#ydov button, #dnov button')).filter(e => e.offsetParent); if (!bs.length) bs = [].slice.call(document.querySelectorAll('#app button')).filter(e => e.offsetParent); const g = bs.filter(e => new RegExp(rx).test(e.innerText))[0]; if (g) g.click(); return !!g; }, rx);
  const all = SAVE(60, { night: 1, path3: 1 }), full = SAVE(20, { night: 1, coldRow: 3 });
  const hold = (p, js) => ev(p, js => { const g = window.__mvp.g(); if (!g) return; if (g.pause > 0) { g.pauseHold = false; g.pause = 0.01; } g.tip = null; g.tipQ = []; g.heat = 0; eval(js); }, js);

  if (ONLY.includes('rooms')) {
    // главный экран каждого клуба: с подарками в шкафчике и без
    for (const [n, nm] of [[8, 'veter'], [25, 'zvezda'], [35, 'medved'], [45, 'stal']]) await safe('главный ' + nm, async () => { let p = await open(SAVE(n, { night: 1, path3: 1 })); await shot(p, 'room-glavnyj-' + nm, 700); await p.context().close();
      p = await open(SAVE(n, { night: 1, path3: 1, inv: { skates: 1, tape: 1 } })); await shot(p, 'room-glavnyj-' + nm + '-podarki', 700); await p.context().close(); });
    // сцены в раздевалке каждого клуба в тёплом и холодном свете, путь Деда, «Прощание», чужая раздевалка
    await safe('раздевалки сцен', async () => { const p = await open(Object.assign({}, all, { name: 'Лёва' }), { scenes: 1 });
      const keys = await ev(p, () => window.__scr.keys());
      const club = k => { const n = parseInt(k, 10); if (k.charAt(0) === '0') return 'ded'; if (!n) return ''; if ((n >= 21 && n <= 32) || n === 39 || n === 40 || k === '33a') return 'zvezda'; if (n >= 33 && n <= 38) return 'medved'; return n >= 41 ? 'stal' : 'veter'; };
      // какие сцены идут в раздевалке клуба и в каком свете: сборка с новой графикой сама говорит, какую комнату показала (window.__pl2.lastRoom).
      // Список пишется в room-keys.json; для сборки «до» он подаётся через ROOMKEYS, чтобы снимки «было» и «стало» были одних и тех же сцен
      let pick = null; if (process.env.ROOMKEYS && fs.existsSync(process.env.ROOMKEYS)) pick = JSON.parse(fs.readFileSync(process.env.ROOMKEYS, 'utf8'));
      const can = await ev(p, () => !!(window.__pl2 && window.__pl2.scn && window.__pl2.warm));
      if (!pick) { pick = { veter: ['1a', '4a'], zvezda: [], medved: [], stal: [], ded: [] };
        if (can) for (const k of keys) { const c = club(k); if (!c || c === 'veter' || pick[c].length >= 2) continue;
          try { const r = await ev(p, k => { window.__pl2.lastRoom = ''; window.__scr.scene(k, 0); return new Promise(res => setTimeout(() => res(window.__pl2.lastRoom), 260)); }, k); if (r) pick[c].push(k); } catch (e) {} }
        fs.writeFileSync(path.join(OUT, 'room-keys.json'), JSON.stringify(pick)); }
      // каждая сцена в тёплом и в холодном свете (свет сцены выставляется прямо; на сборке «до» рычага нет, снимается как есть)
      for (const c of Object.keys(pick)) for (const [j, k] of pick[c].entries()) for (const w of ['teplo', 'holod']) { if (!keys.includes(k)) continue; sec = 'сцена ' + k; try { await ev(p, ([k, i, w, can]) => { if (can) window.__pl2.warm(k, w); window.__scr.scene(k, i); }, [k, j ? 1 : 0, w === 'teplo', can]); await shot(p, 'room-scena-' + c + '-' + (j + 1) + '-' + w, 1100); } catch (e) { notes.push('сцена ' + k + ' нет: ' + String(e.message).slice(0, 80)); } }
      for (const k of ['59a', '3a', '17a', '25a', '45c', '52a']) { if (!keys.includes(k)) continue; sec = 'сцена ' + k; try { await ev(p, k => window.__scr.scene(k, 0), k); await shot(p, 'room-scena-' + k, 1100); } catch (e) { notes.push('сцена ' + k + ' нет'); } }
      await p.context().close(); });
  }
  if (ONLY.includes('scenes')) {
    await safe('места сцен', async () => { const p = await open(Object.assign({}, all, { name: 'Лёва' }), { scenes: 1 }); const keys = await ev(p, () => window.__scr.keys());
      for (const k of ['30b', '40c', '60c', '7a', '11a', '0d2s2', '0d0s3', '0d1s3', '0d2s3', '0d2p', '0d0s0', '0d1s2', '0d2s5', '7m', '60b']) for (const i of [0, 1]) { if (!keys.includes(k)) continue; sec = 'сцена ' + k; try { await ev(p, ([k, i]) => window.__scr.scene(k, i), [k, i]); await shot(p, 'mesto-' + k + '-' + i, 1100); } catch (e) { notes.push('сцена ' + k + ' нет: ' + String(e.message).slice(0, 80)); } }
      // лица после правки: Принц, герой 3 строгий, герой 4 удивлён, мальчик, Трибуна
      for (const k of ['11b', '20a', '41a', '55a', '31a']) { if (!keys.includes(k)) continue; try { await ev(p, k => window.__scr.scene(k, 1), k); await shot(p, 'lico-' + k, 1000); } catch (e) {} }
      await p.context().close(); });
  }
  if (ONLY.includes('arena')) {
    // длинный лёд: свои арены клубов, чужие арены, плей-офф, скамейка; три настроения трибун
    for (const id of [1, 3, 4, 9, 17, 20, 25, 28, 34, 38, 39, 40, 45, 55, 60]) await safe('арена ' + id, async () => { const p = await open(Object.assign({}, all, { short: false })); const t = 'arena-m' + String(id).padStart(2, '0');
      await act(p, 'go', String(id)); await onIce(p); await p.waitForTimeout(900);
      await hold(p, 'g.py=150;g.px=200;g.cam=null;g.stop=9;g.cw=0'); await shot(p, t + '-verh', 500);
      if ([1, 25, 38, 45, 60, 3].includes(id)) { await hold(p, 'g.py=150;g.px=200;g.stop=9;g.cw=1;g.cwS=1;g.jump=0.4'); await shot(p, t + '-raduyutsya', 250); await hold(p, 'g.py=150;g.px=200;g.stop=9;g.cw=-1;g.cwS=-1;g.noise=3;g.nzT=1'); await shot(p, t + '-nedovolny', 250); }
      await hold(p, 'g.noise=0;g.cw=0;g.py=560;g.px=70;g.cam=null;g.stop=9;g.benchK=1'); await shot(p, t + '-skamejka', 500);
      await p.context().close(); });
    await safe('короткий лёд', async () => { const p = await open(Object.assign({}, all, { short: true })); await act(p, 'go', '45'); await onIce(p); await shot(p, 'arena-korotkij-m45', 1200); await p.context().close(); });
  }
  if (ONLY.includes('m8')) {
    // все на льду в 8 сторон: герой с шайбой едет в каждую сторону, прицел, бросок, торможение, радость, соперники и партнёр
    for (const cfg of [{ id: 3, role: 'F' }, { id: 45, role: 'D' }]) await safe('8 сторон ' + cfg.id, async () => { const p = await open(Object.assign({}, all, { short: false, role: cfg.role })); const t = 'm8-m' + cfg.id;
      await act(p, 'go', String(cfg.id)); await onIce(p); await p.waitForTimeout(600);
      const dirs = [['n', 0, -1], ['ne', 1, -1], ['e', 1, 0], ['se', 1, 1], ['s', 0, 1], ['sw', -1, 1], ['w', -1, 0], ['nw', -1, -1]];
      for (const [nm, ax, ay] of dirs) { await ev(p, ([ax, ay]) => { const g = window.__mvp.g(); g.tip = null; g.tipQ = []; g.heat = 0; g.px = 160; g.py = 420; g.stop = 0; g.puck.s = 'ready'; g.clock = 9; window.__m8 = setInterval(() => { const q = window.__mvp.g(); if (!q) return; q.px = Math.max(40, Math.min(280, q.px + ax * 1.6)); q.py = Math.max(200, Math.min(700, q.py + ay * 1.6)); q.clock = 9; q.heat = 0; if (q.puck.s !== 'fly') q.puck.s = 'ready'; }, 16); }, [ax, ay]); await shot(p, t + '-edet-' + nm, 650); await ev(p, () => clearInterval(window.__m8)); }
      await hold(p, 'g.px=200;g.py=330;g.stop=9;g.puck.s="ready";g.clock=9'); await p.mouse.move(VW / 2, VH * 0.6); await p.mouse.down(); await p.mouse.move(VW / 2 - 30, VH * 0.6 + 40, { steps: 4 }); await shot(p, t + '-pricel', 450);
      await p.mouse.up(); await shot(p, t + '-brosok', 90); await shot(p, t + '-polet', 120);
      await hold(p, 'g.stop=0;g.swing=0;g.jump=1.2;g.net=0.5;g.puck.s="in";g.puck.t=9'); await shot(p, t + '-radost', 250);
      await hold(p, 'g.jump=0;g.net=0;g.stop=9;g.px=90;g.py=300;g.cam=null;g.puck.s="in";g.puck.t=9'); await shot(p, t + '-vratar-sleva', 500); await hold(p, 'g.px=250;g.py=300;g.stop=9'); await shot(p, t + '-vratar-sprava', 500);
      await hold(p, 'g.gmv=0.25;g.px=160;g.py=240;g.stop=9;g.puck.s="ready";g.clock=9'); await shot(p, t + '-vratar-vyhod', 300);
      await p.context().close(); });
    await safe('финты', async () => { const p = await open(Object.assign({}, all)); await act(p, 'lab'); await shot(p, 'm8-planshet-fintov', 700); for (const k of ['lac', 'spin', 'fake']) { await act(p, 'dekeprev', k); await p.waitForTimeout(250); await ev(p, () => { const e = document.getElementById('labdk'); if (e) e.scrollIntoView({ block: 'center' }); }); await shot(p, 'm8-planshet-' + k + '-1', 950); await shot(p, 'm8-planshet-' + k + '-2', 700); await shot(p, 'm8-planshet-' + k + '-3', 700); } await p.context().close(); });
    await safe('буллиты', async () => { const p = await open(full); await act(p, 'duel'); await shot(p, 'm8-bullity-menu', 500); await press(p, 'ТРЕНИР|ОДИН|SOLO|PRACT|ИГРАТЬ|PLAY'); await shot(p, 'm8-bullity-1', 1900); await p.mouse.move(VW / 2, VH / 2); await p.mouse.down(); await shot(p, 'm8-bullity-pricel', 1400); await p.mouse.up(); await shot(p, 'm8-bullity-brosok', 150); await shot(p, 'm8-bullity-itog', 500); await p.context().close(); });
  }
  if (ONLY.includes('ded')) {
    await safe('путь Деда', async () => { const p = await open(Object.assign({}, all, { short: false })); await act(p, 'dedhub'); await shot(p, 'ded-spisok', 500);
      const bt = await p.$('[data-act="dedstory"]'); if (bt) await bt.click(); await shot(p, 'ded-istoriya', 600);
      for (let i = 0; i < 14; i++) { if (await ev(p, () => { const g = window.__mvp.g(); return !!(g && g.daily && g.daily.ded); })) break; const q = (await p.$('[data-act="dedgo"]')) || (await p.$('[data-act="dedpick"]')) || (await p.$('[data-act="dednext"]')) || (await p.$('.btn')); if (q) await q.click().catch(() => {}); await p.waitForTimeout(500); if (i === 2) await shot(p, 'ded-reshenie', 300); }
      await onIce(p); await shot(p, 'ded-match-nachalo', 1200);
      await hold(p, 'g.py=160;g.px=200;g.cam=null;g.stop=9'); await shot(p, 'ded-match-katok-verh', 500);
      for (const [nm, ax, ay] of [['n', 0, -1], ['e', 1, 0], ['s', 0, 1], ['w', -1, 0], ['nw', -1, -1]]) { await ev(p, ([ax, ay]) => { const g = window.__mvp.g(); g.tip = null; g.tipQ = []; g.px = 160; g.py = 420; g.stop = 0; g.puck.s = 'ready'; g.clock = 9; window.__m8 = setInterval(() => { const q = window.__mvp.g(); if (!q) return; q.px = Math.max(40, Math.min(280, q.px + ax * 1.5)); q.py = Math.max(200, Math.min(700, q.py + ay * 1.5)); q.clock = 9; if (q.puck.s !== 'fly') q.puck.s = 'ready'; }, 16); }, [ax, ay]); await shot(p, 'ded-match-malchik-' + nm, 650); await ev(p, () => clearInterval(window.__m8)); }
      await hold(p, 'g.swing=0.2;g.stop=3'); await shot(p, 'ded-match-brosok', 60);
      await p.context().close(); });
  }
  if (ONLY.includes('day')) {
    await safe('матч дня', async () => { const p = await open(Object.assign({}, full, { short: false })); await act(p, 'daily'); await shot(p, 'day-ekran', 600);
      await ev(p, () => { window.__dayBot = 'avg'; }); await act(p, 'dailygo'); await p.waitForSelector('#dnov canvas', { timeout: 8000 }); await shot(p, 'day-slalom-pravila', 1200);
      await p.mouse.click(VW / 2, VH / 2); await shot(p, 'day-slalom-1', 2500); await shot(p, 'day-slalom-2', 2500); await shot(p, 'day-slalom-3', 3000); await shot(p, 'day-slalom-4', 3000); await p.context().close(); });
    // праздничный каток: матч дня «для себя» (вызов), длинный лёд
    await safe('матч дня лёд', async () => { const d = new Date(), k = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
      const p = await open(Object.assign({}, full, { short: false, dn: { k: k, sl: { done: 1, pts: 200 }, qz: { done: 1, pts: 200 }, mt: null, fin: 0 } })); await act(p, 'daily'); await shot(p, 'day-ekran-match', 500); await act(p, 'dailygo'); await p.waitForTimeout(1200);
      for (let i = 0; i < 10; i++) { if (await ev(p, () => { const g = window.__mvp.g(); return !!(g && g.puck && document.getElementById('rink')); })) break; const q = (await p.$('[data-act="dailygo"]')) || (await p.$('#app .btn')) || (await p.$('#app .opt')) || (await p.$('#app .dch')); if (q) await q.click().catch(() => {}); await p.waitForTimeout(700); }
      await p.waitForTimeout(1500); await hold(p, 'g.stop=0'); await shot(p, 'day-match-led', 900); await hold(p, 'g.py=150;g.px=200;g.cam=null;g.stop=9'); await shot(p, 'day-match-verh', 600);
      await hold(p, 'g.py=150;g.px=200;g.stop=9;g.jump=1.2;g.net=0.5;g.cw=1;g.cwS=1'); await shot(p, 'day-match-gol', 300); await hold(p, 'g.jump=0;g.net=0;g.py=600;g.px=160;g.cam=null;g.stop=9'); await shot(p, 'day-match-centr', 600);
      await p.context().close(); });
  }
  if (ONLY.includes('yard')) {
    const closePanel = async p => { for (let i = 0; i < 3; i++) { const l = await p.$$('.dv .dv-dim button'); if (!l.length) break; await l[l.length - 1].click(); await p.waitForTimeout(300); } };
    const yardWith = async (nm, evs, tod, date, waits) => safe('двор ' + nm, async () => { const p = await open(full, { init: ([e, t, d]) => { window.__ydEvents = e; window.__ydTod = t; window.__ydDate = d; }, initArg: [evs, tod, date] });
      await ev(p, () => window.__yard.go()); await p.waitForTimeout(1300); await closePanel(p); for (const [i, w] of waits.entries()) await shot(p, 'yard-' + nm + '-' + (i + 1), w); await p.context().close(); });
    await yardWith('den', ['janitor', 'truck', 'cat', 'crow'], 'day', '2026-12-10', [600, 2500, 5000, 6000]);
    await yardWith('prazdnik', ['tree', 'moroz', 'horse', 'snegir'], 'day', '2026-12-31', [1800, 2500, 3500, 4000]);
    await yardWith('noch', ['tree', 'salut', 'neighbor', 'cat'], 'night', '2026-12-31', [2200, 2500, 3000, 4000]);
    await yardWith('gosti', ['ezh', 'blini', 'bday', 'crow'], 'day', '2026-03-01', [1500, 2500, 4000]);
    await safe('альбом', async () => { const p = await open(Object.assign({}, full, { yard: { dv: { geo: 'no', stickers: STK.slice(0, 16) }, stk: STK } }), { ls: { ce_stickers: JSON.stringify(STK) } });
      await ev(p, () => window.__yard.go()); await p.waitForTimeout(1200); await closePanel(p); const alb = await p.$('#ydalb'); if (alb) { await alb.click(); await shot(p, 'yard-albom-1', 700); await scrollDown(p); await shot(p, 'yard-albom-2'); } await p.context().close(); });
  }
  if (ONLY.includes('games')) {
    const goYard = async p => { await ev(p, () => window.__yard.go()); await p.waitForTimeout(700); };
    await safe('аэрохоккей', async () => { const p = await open(full); await goYard(p); await ev(p, () => window.__yard.play('air')); await shot(p, 'games-air-menu', 900); await press(p, 'ИГРАТЬ|PLAY'); await shot(p, 'games-air-pravila', 900); await press(p, 'ПОНЯТНО|GOT IT|PLAY'); await shot(p, 'games-air-igra-1', 1800); await shot(p, 'games-air-igra-2', 3500); await shot(p, 'games-air-igra-3', 4000); await p.context().close(); });
    for (const [tier, wins] of [['own', 0], ['next', 1], ['big', 2], ['jan', 3]]) await safe('3 на 3 ' + tier, async () => { const p = await open(Object.assign({}, full, { yard: { dv: { geo: 'no' }, r3: { wins: wins, streak: wins, best: wins, tier: wins, lv: wins, open: wins, beat: ['own', 'next', 'big', 'jan'].slice(0, wins) } } })); await goYard(p); await ev(p, () => window.__yard.play('r3')); if (tier === 'own') await shot(p, 'games-r3-pered', 900);
      const rows = await p.$$('#ydov [data-r3="tier"], #ydov [data-tier]'); if (rows[wins]) await rows[wins].click().catch(() => {}); await p.waitForTimeout(300);
      for (let i = 0; i < 2; i++) { const g = await p.$('#ydov [data-r3="go"]'); if (g) { await g.click(); await p.waitForTimeout(1500); } } await shot(p, 'games-r3-' + tier + '-1'); await shot(p, 'games-r3-' + tier + '-2', 2600); await shot(p, 'games-r3-' + tier + '-3', 3000); if (tier === 'own') await shot(p, 'games-r3-own-4', 4000); await p.context().close(); });
    await safe('двор на рекорд', async () => { const p = await open(full); await goYard(p); await ev(p, () => window.__yard.play('rekord')); await shot(p, 'games-rekord-pravila', 1200); await press(p, 'ИГРАТЬ|НАЧАТЬ|PLAY|START|ПОНЯТНО|GOT'); await shot(p, 'games-rekord-1', 1800);
      for (let i = 0; i < 4; i++) { await p.mouse.move(VW * (0.3 + 0.13 * i), VH * 0.45); await p.mouse.down(); await p.waitForTimeout(900); await p.mouse.up(); await shot(p, 'games-rekord-' + (i + 2), 1300); } await p.context().close(); });
    await safe('квиз', async () => { const p = await open(full); await goYard(p); await ev(p, () => window.__yard.play('quiz')); await shot(p, 'games-kviz-1', 1500); await press(p, 'ИГРАТЬ|НАЧАТЬ|PLAY|START|ПОЕХАЛИ'); await shot(p, 'games-kviz-2', 1800);
      for (let i = 0; i < 3; i++) { await ev(p, i => { const bs = [].slice.call(document.querySelectorAll('.cq-opt')).filter(e => e.offsetParent && !e.disabled); if (bs[i % Math.max(1, bs.length)]) bs[i % bs.length].click(); }, i); await shot(p, 'games-kviz-otvet-' + (i + 1), 700); await ev(p, () => { const n = [].slice.call(document.querySelectorAll('.cq-btn')).filter(e => e.offsetParent && !/ghost|story/.test(e.className))[0]; if (n) n.click(); }); await shot(p, 'games-kviz-vopros-' + (i + 2), 900); }
      const h = await p.$('.cq-btn--ghost'); if (h) { await h.click().catch(() => {}); await shot(p, 'games-kviz-podskazka', 600); } await p.context().close(); });
  }
  if (ONLY.includes('small')) {
    await safe('мелочи', async () => { const p = await open(SAVE(20, { night: 1, inv: { skates: 1, tape: 1, stick: 1, helmet: 1, gloves: 1, laces: 1, wax: 1, board: 1, thermos: 1, whistle: 1, wrist: 1, mittens: 1 }, wk: { m: 2 } }));
      await act(p, 'stars'); await shot(p, 'small-shkafchik-1', 600); await scrollDown(p); await shot(p, 'small-shkafchik-2'); await ev(p, () => { const s = document.querySelector('.stage') || document.scrollingElement; s.scrollTop = Math.round(s.scrollHeight / 2); }); await shot(p, 'small-shkafchik-3');
      await act(p, 'home'); await act(p, 'week'); await shot(p, 'small-nedelya'); await act(p, 'home'); await act(p, 'season'); await shot(p, 'small-sezony');
      await act(p, 'home'); if (await ev(p, () => !!(window.__pl2 && window.__pl2.party))) { await ev(p, () => { window.__partyT = 7; window.__pl2.party(1); }); await shot(p, 'small-prazdnik-kubok', 700); await ev(p, () => { window.__partyT = 8.2; }); await shot(p, 'small-prazdnik-kubok-2', 300); }
      await p.context().close(); });
  }
  const avg = load.length ? Math.round(load.reduce((a, c) => a + c, 0) / load.length) : 0;
  const rep = 'снимков ' + names.length + '\nзагрузка страницы, мс: в среднем ' + avg + ', самая долгая ' + Math.max.apply(null, load.concat([0])) + ' (открытий ' + load.length + ')\nЗАМЕЧАНИЯ\n' + notes.join('\n') + '\nОШИБКИ СТРАНИЦЫ ' + errs.length + '\n' + [...new Set(errs)].slice(0, 40).join('\n') + '\n';
  console.log(rep); fs.writeFileSync(path.join(OUT, 'otchet.txt'), rep);
  await b.close();
})();
