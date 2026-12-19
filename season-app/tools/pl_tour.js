// Обход всех экранов игры со снимками (проверка графики PixelLab, 19.12.2026).
// Запуск: NODE_PATH=/opt/node-tools/node_modules node tools/pl_tour.js <test-next.html или http://адрес (сборка SEASON_FILES=1)> <папка> [ширина] [высота] [ru|en] [разделы через запятую]
// Разделы: menu, scenes, match, day, yard. Печатает список снимков, горизонтальную прокрутку, обрезанный текст кнопок и ошибки страницы.
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const PAGE = /^https?:/.test(process.argv[2]) ? process.argv[2] : 'file://' + path.resolve(process.argv[2]), OUT = path.resolve(process.argv[3]), VW = +(process.argv[4] || 390), VH = +(process.argv[5] || 844), LANG = process.argv[6] || 'ru', ONLY = (process.argv[7] || 'menu,scenes,match,day,yard').split(',');
fs.mkdirSync(OUT, { recursive: true });
const SAVE = (n, extra) => { n = Math.max(n, 8); const d = {}, st = {}, pre = {}, rs = {}; for (let i = 1; i <= n; i++) { d[i] = true; st[i] = 2; rs[i] = 1; } for (let i = 1; i <= 61; i++) pre[i] = { heat: 0 };
  return Object.assign({ pre, res: rs, reset: { g: 'x', w: 'Здесь' }, short: true, allm: true, mirTaught: true, oneTaught: true, firstTop: true, life: {}, fix: true, tips: { coreBtn: 1, flow: 1, oneT: 1, mate: 1, mirror: 1, noise: 1, aim: 1, p20: 1, p21: 1, preb: 1, deke5: 1, night5: 1, pd5: 1, rew5: 1, air: 1, duel5: 1, prolog: 1, reel1: 1, reel2: 1 } },
    { v20: 1, la: 1, sound: false, done: d, stars: st, role: 'F', num: '9', values: ['Смелость', 'Упорство', 'Радость игры'], core: true, taught: true, celeAsk: 1, trust: 2, room: 2, rep: 1, form: 1, lang: LANG, fast1: true, gift: { on: 1, puck: 1, seen: 1, t: 1 }, yard: { dv: { geo: 'no' } } }, extra || {}); };
const NEWBG = ['27a', '37a', '54k', '34a', '16c', '41a', '45a', '35a', '41c', '31b', '7m', '24m', '20p', '60b', '60d'];
(async () => {
  const b = await chromium.launch(); const errs = [], notes = [], names = []; let sec = '';
  const open = async (save, o) => { o = o || {}; const c = await b.newContext({ viewport: { width: VW, height: VH }, hasTouch: true, deviceScaleFactor: o.dsf || 1, locale: LANG === 'en' ? 'en-US' : 'ru-RU' }); const p = await c.newPage();
    if (o.scenes) await c.addInitScript(() => { window.__scenes = 1; });
    p.on('pageerror', e => errs.push(sec + ': ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/net::|Failed to load resource/.test(m.text())) errs.push(sec + ' console: ' + m.text()); });
    await p.route('https://**', r => r.abort());
    await p.goto(PAGE); await p.evaluate(s => { localStorage.clear(); if (s) localStorage.setItem('ce-season-mvp-3', JSON.stringify(s)); }, save); await p.reload(); await p.waitForFunction(() => !!window.__mvp, null, { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(1200); return p; };
  const act = (p, a, m, extra) => p.evaluate(([a, m, extra]) => { const e = document.createElement('button'); e.setAttribute('data-act', a); if (m) { e.setAttribute('data-m', m); e.setAttribute('data-k', m); } if (extra) for (const k in extra) e.setAttribute(k, extra[k]); e.style.display = 'none'; document.getElementById('app').appendChild(e); e.click(); }, [a, m || '', extra || null]);
  // что не влезло: горизонтальная прокрутка; кнопки и плашки, у которых текст шире или выше самой кнопки; кнопки за краем экрана
  const probe = p => p.evaluate(() => { const W = innerWidth, bad = []; if (document.documentElement.scrollWidth > W + 1) bad.push('горизонтальная прокрутка ' + document.documentElement.scrollWidth);
    [].forEach.call(document.querySelectorAll('button:not(.hib), .btn, .tag, .chip, .opt, .dch, .gfb'), e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); if (!r.width || !r.height || cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return; const nm = (e.className && typeof e.className === 'string' ? e.className.split(' ')[0] : e.tagName) + ' «' + (e.innerText || '').replace(/\s+/g, ' ').slice(0, 24) + '»';
      if (r.right > W + 1 || r.left < -1) bad.push('за краем: ' + nm); if (e.scrollWidth > e.clientWidth + 2) bad.push('текст шире: ' + nm + ' ' + e.scrollWidth + '>' + e.clientWidth); if (e.scrollHeight > e.clientHeight + 3 && e.clientHeight > 0) bad.push('текст выше: ' + nm + ' ' + e.scrollHeight + '>' + e.clientHeight); });
    return bad.slice(0, 6); }).catch(() => []);
  let N = 0; const shot = async (p, n, wait) => { await p.waitForTimeout(wait == null ? 350 : wait); const f = String(++N).padStart(3, '0') + '-' + n; await p.screenshot({ path: path.join(OUT, f + '.png') }); names.push(f); const bad = await probe(p); if (bad.length) notes.push(f + ': ' + bad.join('; ')); };
  const safe = async (name, f) => { sec = name; try { await f(); } catch (e) { notes.push('РАЗДЕЛ ' + name + ' НЕ ПРОЙДЕН: ' + String(e.message).slice(0, 200)); } };
  const scrollDown = p => p.evaluate(() => { const s = document.querySelector('.stage') || document.scrollingElement; s.scrollTop = s.scrollHeight; window.scrollTo(0, document.body.scrollHeight); });
  const onIce = p => p.waitForFunction(() => { const g = window.__mvp.g(); return g && g.puck && g.pause <= 0; }, null, { timeout: 20000 }).catch(() => {});
  const full = SAVE(20, { night: 1, coldRow: 3 }), all = SAVE(60, { night: 1, path3: 1 });

  if (ONLY.includes('menu')) {
    await safe('первый запуск', async () => { const p = await open(null); await shot(p, 'pervyj-zapusk'); await p.context().close(); });
    await safe('меню', async () => { const p = await open(full);
      await shot(p, 'glavnyj'); await act(p, 'settings'); await shot(p, 'nastrojki'); await scrollDown(p); await shot(p, 'nastrojki-niz');
      await act(p, 'stars'); await shot(p, 'shkafchik'); await scrollDown(p); await shot(p, 'shkafchik-niz');
      await act(p, 'gift'); await shot(p, 'podarok'); await scrollDown(p); await shot(p, 'podarok-niz'); await act(p, 'giftletter'); await shot(p, 'pismo'); await scrollDown(p); await shot(p, 'pismo-niz');
      await act(p, 'home'); await act(p, 'table'); await shot(p, 'tablica'); await act(p, 'home'); await act(p, 'skills'); await shot(p, 'navyki'); await scrollDown(p); await shot(p, 'navyki-niz');
      await act(p, 'home'); await act(p, 'matches'); await shot(p, 'matchi'); await act(p, 'home'); await act(p, 'season'); await shot(p, 'sezon'); await act(p, 'home'); await act(p, 'week'); await shot(p, 'nedelya');
      await act(p, 'home'); await act(p, 'lab'); await shot(p, 'planshet-fintov'); await act(p, 'home'); await act(p, 'chr'); await shot(p, 'harakter');
      for (const k of ['yard', 'online', 'more', 'locker', 'skills']) { await act(p, 'home'); await p.waitForTimeout(150); const h = await p.$('[data-act="hubsheet"][data-k="' + k + '"]'); if (h) { await h.click(); await shot(p, 'shtorka-' + k); } }
      await act(p, 'home'); await act(p, 'nethub'); await shot(p, 's-drugom'); await act(p, 'home'); await act(p, 'duel'); await shot(p, 'duel'); await act(p, 'home'); await act(p, 'dedhub'); await shot(p, 'ded-put');
      await p.context().close(); });
    await safe('меню путь 3', async () => { const p = await open(all); await shot(p, 'glavnyj-put3'); await act(p, 'matches'); await shot(p, 'matchi-put3'); await act(p, 'home'); await act(p, 'dedhub'); await shot(p, 'ded-put-otkryt'); await act(p, 'home'); await act(p, 'go', '25'); await shot(p, 'pered-matchem-25', 900); await p.context().close(); });
  }
  if (ONLY.includes('scenes')) {
    await safe('сцены', async () => { const p = await open(Object.assign({}, all, { name: 'Лёва' }), { scenes: 1 });
      for (const k of NEWBG) for (const i of [0, 2]) { sec = 'сцена ' + k; try { await p.evaluate(([k, i]) => window.__scr.scene(k, i), [k, i]); await shot(p, 'scena-' + k + '-' + i, 1300); } catch (e) { notes.push('сцена ' + k + ' нет: ' + String(e.message).slice(0, 80)); } }
      // остальные сцены: по одной реплике из каждой пятой сцены всех путей
      const keys = await p.evaluate(() => window.__scr.keys()); let j = 0;
      for (const k of keys) { if (NEWBG.includes(k) || (j++ % 5)) continue; sec = 'сцена ' + k; try { await p.evaluate(k => window.__scr.scene(k, 1), k); await shot(p, 'scena-' + k + '-1', 900); } catch (e) { notes.push('сцена ' + k + ' нет: ' + String(e.message).slice(0, 80)); } }
      await p.context().close(); });
  }
  if (ONLY.includes('match')) {
    for (const cfg of [{ id: 3, role: 'F' }, { id: 9, role: 'D' }, { id: 25, role: 'F' }, { id: 45, role: 'F' }]) await safe('матч ' + cfg.id, async () => { const p = await open(Object.assign({}, all, { role: cfg.role })); const t = 'm' + cfg.id + cfg.role;
      await act(p, 'go', String(cfg.id)); await onIce(p); await shot(p, t + '-nachalo', 1500); const ev = (f, a) => p.evaluate(f, a);
      await ev(() => { const g = window.__mvp.g(); g.ax = -1; g.ay = 0; }); await shot(p, t + '-vlevo', 700);
      await ev(() => { const g = window.__mvp.g(); g.ax = 1; g.ay = -0.3; }); await shot(p, t + '-vpravo', 600);
      await ev(() => { const g = window.__mvp.g(); g.swing = 0.2; g.stop = 3; }); await shot(p, t + '-brosok', 80);
      await ev(() => { const g = window.__mvp.g(); g.stop = 0; g.swing = 0; g.jump = 1.2; g.net = 0.5; window.__pl && window.__pl.fx('fx_goal', 160, 76, { z: 1.5 }); }); await shot(p, t + '-gol', 250);
      await ev(() => { const g = window.__mvp.g(); g.glg = { t: 5, d: 1, ok: true }; g.jump = 0; g.net = 0; g.stop = 3; }); await shot(p, t + '-sejv-lovushka', 150);
      await ev(() => { const g = window.__mvp.g(); g.glg = { t: 5, d: -1, ok: true }; }); await shot(p, t + '-sejv-shchitok', 150);
      await ev(() => { const g = window.__mvp.g(); g.glg = null; g.gkDn = 1; g.gkHold = 5; }); await shot(p, t + '-babochka', 150);
      await ev(() => { const g = window.__mvp.g(); g.gkDn = 0; g.gkHold = 0; g.net = 5; g.gheat = 0.8; }); await shot(p, t + '-propustil', 150);
      if (cfg.id === 9 || cfg.id === 25) for (const k of ['knee', 'ear', 'point', 'jump']) { await ev(k => { const g = window.__mvp.g(); g.stop = 0; g.net = 0; g.px = 160; g.py = Math.max(300, g.py); g.cele = { n: 0 }; g.celK = k; g.celD = 1.9; g.celA = 1.9; g.celDir = 0; g.bump = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; g.puck.s = 'in'; g.puck.t = 9; }, k); await shot(p, t + '-prazdnik-' + k, 800); }
      await ev(() => { const g = window.__mvp.g(); if (g) { g.cele = null; g.celA = 0; g.stop = 0; g.done = true; g.pause = 0.05; } }); await shot(p, t + '-itog', 2500); await scrollDown(p); await shot(p, t + '-itog-niz');
      await p.context().close(); });
  }
  if (ONLY.includes('day')) {
    await safe('матч дня', async () => { const p = await open(full); await act(p, 'daily'); await shot(p, 'match-dnya', 600); await scrollDown(p); await shot(p, 'match-dnya-niz');
      await p.evaluate(() => { window.__dayBot = 'avg'; }); await act(p, 'dailygo'); await p.waitForSelector('#dnov canvas'); await shot(p, 'match-dnya-slalom-pravila', 1200);
      await p.mouse.click(VW / 2, VH / 2); await shot(p, 'match-dnya-slalom-1', 2500); await shot(p, 'match-dnya-slalom-2', 4000); await p.context().close(); });
  }
  if (ONLY.includes('yard')) {
    await safe('двор', async () => { let p = await open(full);
      const closePanel = async () => { for (let i = 0; i < 3; i++) { const l = await p.$$('.dv .dv-dim button'); if (!l.length) break; await l[l.length - 1].click(); await p.waitForTimeout(300); } };
      const press = rx => p.evaluate(rx => { let bs = [].slice.call(document.querySelectorAll('#ydov button, #dnov button')).filter(e => e.offsetParent); if (!bs.length) bs = [].slice.call(document.querySelectorAll('#app button')).filter(e => e.offsetParent); const g = bs.filter(e => new RegExp(rx).test(e.innerText))[0]; if (g) g.click(); return !!g; }, rx);
      await p.evaluate(() => window.__yard.go()); await shot(p, 'dvor-panel', 1500); await closePanel(); await shot(p, 'dvor'); await shot(p, 'dvor-2', 2500);
      const alb = await p.$('#ydalb'); if (alb) { await alb.click(); await shot(p, 'albom', 600); await scrollDown(p); await shot(p, 'albom-niz'); }
      sec = 'аэрохоккей'; await p.evaluate(() => window.__yard.go()); await p.waitForTimeout(600); await p.evaluate(() => window.__yard.play('air')); await shot(p, 'air-menu', 900);
      await press('ИГРАТЬ|PLAY'); await shot(p, 'air-pravila', 900); await press('ПОНЯТНО|GOT IT|PLAY'); await shot(p, 'air-igra', 1800); await shot(p, 'air-igra-2', 3500);
      sec = '3 на 3'; await p.context().close(); p = await open(full); await p.evaluate(() => window.__yard.go()); await p.waitForTimeout(700); await p.evaluate(() => window.__yard.play('r3')); await shot(p, 'r3-pered', 900);
      for (let i = 0; i < 2; i++) { const g = await p.$('#ydov [data-r3="go"]'); if (g) { await g.click(); await p.waitForTimeout(1500); } } await shot(p, 'r3-katok'); await shot(p, 'r3-katok-2', 3000);
      sec = 'двор на рекорд'; await p.context().close(); p = await open(full); await p.evaluate(() => window.__yard.go()); await p.waitForTimeout(700); await p.evaluate(() => window.__yard.play('rekord')); await shot(p, 'rekord-1', 1200);
      await press('ИГРАТЬ|НАЧАТЬ|PLAY|START|ПОНЯТНО'); await shot(p, 'rekord-2', 1800); await press('ИГРАТЬ|НАЧАТЬ|PLAY|START|ПОНЯТНО'); await shot(p, 'rekord-3', 2500);
      sec = 'слалом'; await p.context().close(); p = await open(SAVE(20, { night: 1, dn: {} })); await p.evaluate(() => window.__yard.go()); await p.waitForTimeout(700); await p.evaluate(() => window.__yard.play('slalom')); await shot(p, 'slalom-1', 1500); await p.mouse.click(VW / 2, VH / 2); await shot(p, 'slalom-2', 2500); await shot(p, 'slalom-3', 3000);
      sec = 'квиз'; await p.context().close(); p = await open(full); await p.evaluate(() => window.__yard.go()); await p.waitForTimeout(700); await p.evaluate(() => window.__yard.play('quiz')); await shot(p, 'kviz-1', 1500); await press('ИГРАТЬ|НАЧАТЬ|PLAY|START|ПОЕХАЛИ'); await shot(p, 'kviz-2', 1800);
      await p.evaluate(() => { const bs = [].slice.call(document.querySelectorAll('button')).filter(e => e.offsetParent && /qz|ans|opt/i.test(e.className + e.id)); if (bs[0]) bs[0].click(); }); await shot(p, 'kviz-3', 1500);
      await p.context().close(); });
  }
  console.log('снимков', names.length); console.log('ЗАМЕЧАНИЯ'); console.log(notes.join('\n')); console.log('ОШИБКИ СТРАНИЦЫ', errs.length); console.log([...new Set(errs)].slice(0, 30).join('\n'));
  fs.writeFileSync(path.join(OUT, 'otchet.txt'), 'снимков ' + names.length + '\nЗАМЕЧАНИЯ\n' + notes.join('\n') + '\nОШИБКИ СТРАНИЦЫ ' + errs.length + '\n' + [...new Set(errs)].join('\n') + '\n');
  await b.close();
})();
