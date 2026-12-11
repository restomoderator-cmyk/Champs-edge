const { chromium } = require('playwright'); const D = '/home/user/Champs-edge/season-app'; const fs = require('fs');
const seen = {}; const add = (where, arr) => { for (const t of arr) { const s = String(t).trim(); if (!s || !/[А-Яа-яЁё]/.test(s)) continue; (seen[s] = seen[s] || new Set()).add(where); } };
const HOOK = () => { window.__cv = []; const f = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (t) { try { if (window.__cv.length < 20000) window.__cv.push(String(t)); } catch (e) {} return f.apply(this, arguments); }; };
const grab = async (p, where) => { const r = await p.evaluate(() => { const out = (document.body.innerText || '').split('\n'); document.querySelectorAll('[aria-label],[placeholder],[title]').forEach(e => { ['aria-label', 'placeholder', 'title'].forEach(a => { const v = e.getAttribute(a); if (v) out.push(v); }); }); const cv = window.__cv || []; window.__cv = []; return { dom: out, cv }; }).catch(() => ({ dom: [], cv: [] })); add(where, r.dom); add(where + ' (холст)', r.cv); };
(async () => {
  const b = await chromium.launch(); const errs = [];
  const open = async (N, extra) => {
    const c = await b.newContext({ viewport: { width: 393, height: 739 }, hasTouch: true });
    await c.addInitScript(HOOK);
    if (N !== null) await c.addInitScript(([N, extra]) => { if (!localStorage.getItem('ce-season-mvp-3')) { const d = {}, st = {}, rs = {}, pre = {}; for (let i = 1; i <= N; i++) { d[i] = true; st[i] = 2; rs[i] = 1; pre[i] = 1; }
      localStorage.setItem('ce-season-mvp-3', JSON.stringify(Object.assign({ v20: 1, la: 1, sound: false, done: d, stars: st, res: rs, pre: pre, role: 'F', num: '9', values: ['Ответственность', 'Упорство', 'Радость игры'], core: true, taught: true, celeAsk: 1, trust: 2, room: 1, rep: 1, firstTop: true, scAll: 1, tips: { noise: 1, aim: 1, flow: 1, oneT: 1, mate: 1, mirror: 1, pxfame: 1 }, sc: {}, calmN: 3, life: {}, path1: { o: 'ПУТЬ ПРОЙДЕН', sc: 40 }, p2: { g: 0, gift: 5, mir: [1, 1, 1], anya: 0, kep: null, king: 0, sht: 0 }, reset: { g: 'Стукнуть клюшкой по льду', w: 'Здесь' } }, extra || {}))); } }, [N, extra]);
    const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + D + '/test-next.html'); await p.waitForTimeout(900); return p; };
  const clickAll = async (p, sel, n, where, wait) => { for (let i = 0; i < n; i++) { const x = await p.$(sel); if (!x) break; await x.click({ timeout: 1500 }).catch(() => {}); await p.waitForTimeout(wait || 450); await grab(p, where); } };
  const ice = async (p, id, where) => { await p.evaluate((id) => window.__scr.brief(id), id); await p.waitForTimeout(400); await grab(p, where + ': перед матчем');
    for (let i = 0; i < 60; i++) { if (await p.evaluate(() => !!document.getElementById('rink') && !!window.__mvp.g())) break; const sc = await p.$('[data-act="scn"]'); const go = await p.$('[data-act="go"]'); if (sc) await sc.click({ timeout: 800 }).catch(() => {}); else if (go) await go.click({ timeout: 800 }).catch(() => {}); else { let bs = await p.$$('button.opt'); if (!bs.length) bs = await p.$$('.foot button.btn'); if (!bs.length) bs = await p.$$('button.btn'); if (bs.length) await bs[0].click({ timeout: 800 }).catch(() => {}); } await p.waitForTimeout(350); await grab(p, where + ': перед матчем'); }
    const box = await p.evaluate(() => { const r = document.getElementById('rink'); if (!r) return null; const b = r.getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; });
    for (let k = 0; k < 24; k++) { if (box) { await p.touchscreen.tap(box[0] + box[2] * (k % 2 ? 0.8 : 0.25), box[1] + box[3] * 0.8).catch(() => {}); } await p.waitForTimeout(500); await grab(p, where + ': на льду'); }
  };
  let p = await open(null); await grab(p, 'Первый запуск'); await clickAll(p, '[data-act="scn"], [data-act="go"], .foot .btn, button.opt', 40, 'Первый запуск: пролог и начало', 400); await p.context().close();
  p = await open(20); await grab(p, 'Раздевалка');
  const hs = await p.$$eval('button.hs', bs => bs.map(b => b.getAttribute('data-act') + '|' + (b.getAttribute('data-k') || '') + '|' + (b.getAttribute('data-id') || '')));
  for (const h of hs) { const [a, k, id] = h.split('|'); const sel = 'button.hs[data-act="' + a + '"]' + (k ? '[data-k="' + k + '"]' : '') + (id ? '[data-id="' + id + '"]' : ''); const x = await p.$(sel); if (!x) continue; await x.click({ timeout: 1500 }).catch(() => {}); await p.waitForTimeout(500); await grab(p, 'Раздевалка, кнопка ' + a);
    const subs = await p.$$('button.opt'); if (subs.length && a !== 'go' && a !== 'play') { await subs[0].click({ timeout: 1000 }).catch(() => {}); await p.waitForTimeout(400); await grab(p, 'Раздевалка, кнопка ' + a + ', дальше'); }
    await p.goto('file://' + D + '/test-next.html'); await p.waitForTimeout(700); }
  for (const a of ['settings', 'stars', 'parent', 'savecode', 'test5', 'any6', 'logs', 'skills', 'list']) { await p.goto('file://' + D + '/test-next.html'); await p.waitForTimeout(600); if (a !== 'settings' && a !== 'stars') { const s = await p.$('[data-act="settings"]'); if (s) { await s.click().catch(() => {}); await p.waitForTimeout(400); } } const x = await p.$('[data-act="' + a + '"]'); if (x) { await x.click({ timeout: 1500 }).catch(() => {}); await p.waitForTimeout(500); await grab(p, 'Экран ' + a); } }
  await p.context().close();
  p = await open(2); await ice(p, 3, 'Путь 1, матч 3'); await p.context().close();
  p = await open(21); await ice(p, 22, 'Путь 2, матч 22'); await p.context().close();
  p = await open(43, { p3: { mal: 1, cap: 0 } }); await ice(p, 44, 'Путь 3, матч 44'); await p.context().close();
  p = await open(60); await grab(p, 'Раздевалка после пути 3'); try { await p.evaluate(() => window.__ded.open()); await p.waitForTimeout(600); await grab(p, 'Путь Деда'); await clickAll(p, '[data-act="scn"], button.opt, .foot .btn', 30, 'Путь Деда', 400); } catch (e) { errs.push('ded ' + e.message); }
  if (await p.evaluate(() => !!document.getElementById('rink'))) { for (let k = 0; k < 16; k++) { await p.waitForTimeout(500); await grab(p, 'Путь Деда: на льду'); } }
  await p.context().close();
  for (const [k, n] of [['1b', 'Путь 1'], ['3a', 'Путь 1'], ['22a', 'Путь 2'], ['30b', 'Путь 2'], ['44a', 'Путь 3'], ['50a', 'Путь 3']]) { p = await open(Math.max(1, parseInt(k) - 1)); try { await p.evaluate((k) => window.__px.play(k), k); await p.waitForTimeout(500); await grab(p, n + ', сцена ' + k); await clickAll(p, '[data-act="scn"]', 25, n + ', сцена ' + k, 350); } catch (e) { errs.push(k + ' ' + e.message); } await p.context().close(); }
  p = await open(20); const cap = await p.evaluate(() => { const st = document.querySelector('.stage__in') || document.body; const R = {}; const T = { up: 'ЗАЩИТНИК ВЫШЕЛ НА ЛЁД И ЖДЁТ ПАС ОТ ПАРТНЁРА ', lo: 'Защитник вышел на лёд и ждёт пас от партнёра, а вратарь смотрит ' };
    const probe = (name, html, sel, txt) => { const w = document.createElement('div'); w.innerHTML = html; st.appendChild(w); const el = w.querySelector(sel); let n = 1; el.textContent = txt.slice(0, 1); const h1 = el.getBoundingClientRect().height; for (n = 2; n < 200; n++) { el.textContent = txt.repeat(5).slice(0, n); if (el.getBoundingClientRect().height > h1 * 1.4) break; } R[name] = n - 1; st.removeChild(w); };
    probe('btn', '<button class="btn" type="button"><span>x</span></button>', 'span', T.up); probe('btn-lo', '<button class="btn" type="button"><span>x</span></button>', 'span', T.lo);
    probe('opt b', '<button class="opt" type="button"><b>x</b></button>', 'b', T.up); probe('opt', '<button class="opt" type="button"><span>x</span></button>', 'span', T.lo);
    probe('h1', '<h1 class="h1">x</h1>', 'h1', T.up); probe('h2', '<h2 class="h2">x</h2>', 'h2', T.up); probe('tag', '<span class="tag">x</span>', 'span', T.up);
    probe('lead', '<p class="lead">x</p>', 'p', T.lo); probe('note', '<p class="note">x</p>', 'p', T.lo); probe('chip', '<span class="chips"><button class="chip">x</button></span>', 'button', T.up); probe('card', '<div class="cards"><button class="card">x</button></div>', 'button', T.lo);
    return R; });
  fs.writeFileSync('cap.json', JSON.stringify(cap)); await p.context().close();
  await b.close();
  const o = {}; for (const k in seen) o[k] = [...seen[k]]; fs.writeFileSync('seen.json', JSON.stringify(o, null, 0)); console.log(Object.keys(o).length, 'errs', errs.slice(0, 5), cap);
})();
