// Новые уроки путей 2 и 3, фокус остужает партнёра, режим одной руки, картинки к матчам
const { chromium } = require('playwright'); const D = __dirname; let fails = 0, n = 0;
const ck = (t, ok, x) => { n++; if (!ok) fails++; console.log((ok ? 'ok   ' : 'FAIL ') + t + (ok ? '' : ' :: ' + (x || ''))); };
(async () => {
  const b = await chromium.launch(); const errs = [];
  const open = async (extra) => { const c = await b.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true });
    await c.addInitScript((extra) => { if (!localStorage.getItem('ce-season-mvp-3')) { const d = {}, st = {}; for (let i = 1; i <= 60; i++) { d[i] = true; st[i] = 2; } localStorage.setItem('ce-season-mvp-3', JSON.stringify(Object.assign({ v20: 1, la: 1, allm: 1, done: d, stars: st, values: ['Смелость', 'Упорство', 'Спокойствие'], taught: true, role: 'F', num: '17', name: 'Т', tips: { noise: 1, aim: 1, flow: 1, oneT: 1, mate: 1, mirror: 1 }, sc: {}, calmN: 3, trust: 2, room: 1, life: {}, pre: {}, reset: { g: 'Стукнуть клюшкой по льду', w: 'Дальше' } }, extra || {}))); } }, extra);
    const p = await c.newPage(); p.on('pageerror', e => { errs.push(e.message); console.log('ERR', e.message); }); await p.goto('file://' + D + '/test-next.html'); await p.waitForTimeout(700); return p; };
  const ice = async (p, id) => { await p.evaluate((id) => window.__scr.brief(id), id); await p.waitForTimeout(300); const sh = await p.evaluate(() => { const c = document.querySelector('canvas[data-show]'); return c ? c.getAttribute('data-show') : null; });
    for (let i = 0; i < 60; i++) { if (await p.evaluate(() => !!document.getElementById('rink') && !!window.__mvp.g())) break; const go = await p.$('[data-act="go"]'); if (go) await go.click({ timeout: 800 }).catch(() => {}); else { let bs = await p.$$('button.opt'); if (!bs.length) bs = await p.$$('button.btn'); if (bs.length) await bs[0].click({ timeout: 800 }).catch(() => {}); } await p.waitForTimeout(160); }
    const pk = await p.evaluate(() => { const g = window.__mvp.g(); const k = g && g.pauseText ? g.pauseText[2] : null; if (g) { g.pause = 0; g.pauseHold = false; g.pauseText = null; g.tipQ = []; g.tip = null; } return k; }); await p.waitForTimeout(250); return [sh, pk]; };
  const G = (p, f, a) => p.evaluate(new Function('a', 'const g = window.__mvp.g(), L = g.ls || (g.ls = {}); ' + f), a);
  // картинка и правило у каждого урока
  let p = await open();
  const want = { 25: 'lsHear', 26: 'lsProvok', 28: 'lsTunnel', 30: 'lsTask', 32: 'lsGhost', 47: 'lsDirty', 48: 'lsGesture', 36: 'mcool', 44: 'mcool', 50: 'mcool' };
  const rules = await p.evaluate(() => window.__ms().slice(20, 60).map(m => { const r = window.__ls.rule(m); return [m.id, r ? r[0] : null]; }));
  ck('у каждого урока своя картинка', Object.keys(want).every(id => rules.find(r => r[0] === +id)[1] === want[id]), JSON.stringify(rules.filter(r => want[r[0]])));
  ck('у остальных матчей путей 2 и 3 картинка по их условию', rules.filter(r => r[1]).length >= 30, rules.filter(r => !r[1]).map(r => r[0]).join(','));
  const keys = await p.evaluate(() => { window.__showAll = 1; const bad = []; window.__ms().forEach(m => { const r = window.__ls.rule(m); if (r) { const c = document.createElement('canvas'); c.width = 320; c.height = 220; c.setAttribute('data-show', r[0]); document.body.appendChild(c); } }); return 1; }); await p.waitForTimeout(400);
  ck('картинки рисуются без ошибок', errs.length === 0, errs.join(' | '));
  // туннель
  let r = await ice(p, 28); ck('туннель: картинка перед матчем', r[0] === 'lsTunnel', r.join(','));
  await G(p, 'g.press = 0.8; g.rate = 0;'); await p.waitForTimeout(1600); let v = await G(p, 'return L.tk;'); ck('туннель: под давлением края темнеют', v > 0.5, v);
  await G(p, 'g.wasFull = true;'); await p.waitForTimeout(700); v = await G(p, 'return [L.tk, L.clear];'); ck('туннель: полный фокус возвращает обзор', v[0] < 0.2 && v[1] > 5, JSON.stringify(v));
  // задание вместо счёта
  r = await ice(p, 30); await p.waitForTimeout(300); v = await p.evaluate(() => document.getElementById('sYou').style.visibility); ck('задание: табло закрыто', v === 'hidden' && r[0] === 'lsTask', v + ' ' + r[0]);
  await G(p, 'g.breathShots = 6;'); await p.waitForTimeout(400); v = await G(p, 'return [L.done, g.cheer > 5];'); ck('задание: шесть бросков в фокусе засчитаны', v[0] && v[1], JSON.stringify(v));
  // что слышать
  r = await ice(p, 25); await G(p, 'g.rate = 0; L.next = g.T; '); await p.waitForTimeout(400); await G(p, 'L.hw.list = [{ t: "МАЗИЛА!" }, { c: 1, t: "Жди угол" }, { t: "ДОМОЙ!" }]; L.hw.i = 0; L.hw.t = 0;'); await p.waitForTimeout(150);
  // V62: двойное нажатие левым в окне урока остаётся «своим словом» и попыткой урока не считается; урок принимает только кнопку
  v = await p.evaluate(() => { const g = window.__mvp.g(), h0 = g.heat; const took = window.__ls.word(); return [took, g.heat > h0, !!g.ls.hw.bad, !!g.ls.hw.end]; }); ck('что слышать (V62): двойное нажатие на крик трибун урок не забирает и голову не греет', !v[0] && !v[1] && !v[2] && !v[3], JSON.stringify(v));
  await G(p, 'g.noise = 1; g.shield = 0; g.pause = 0; g.heat = 0.2;'); { const bx = await (await p.$('#rink')).boundingBox(), lx = bx.x + bx.width * 0.25, ly = bx.y + bx.height * 0.55; const t0 = await G(p, 'return [g.trig, g.heat];'); await p.mouse.click(lx, ly); await p.waitForTimeout(70); await p.mouse.click(lx, ly); await p.waitForTimeout(200);
    v = await G(p, 'return [g.trig, g.noise, !!(L.hw && L.hw.bad), g.heat];'); ck('что слышать (V62): в окне урока два быстрых нажатия левым убирают шум своим словом, «НЕ ВЫШЛО» нет', v[0] === t0[0] + 1 && v[1] === 0 && !v[2] && v[3] <= t0[1] + 0.01, JSON.stringify([t0, v])); }
  await G(p, 'if (!L.hw) L.hw = { list: [], i: 0, t: 0 }; L.hw.list = [{ t: "МАЗИЛА!" }, { c: 1, t: "Жди угол" }, { t: "ДОМОЙ!" }]; L.hw.i = 0; L.hw.t = 0; L.hw.end = 0; L.hw.bad = false; g.pause = 0;');
  v = await p.evaluate(() => { const g = window.__mvp.g(), h0 = g.heat, lb = window.__ls.lb; const took = window.__ls.tap([lb.x() + 20, lb.y + 10]); return [took, g.heat > h0, !!g.ls.hw.bad]; }); ck('что слышать: кнопка на крик трибун греет голову', v[0] && v[1] && v[2], JSON.stringify(v));
  await G(p, 'L.hw.end = 0; L.hw.bad = false; L.hw.i = 1; L.hw.t = 0;'); v = await p.evaluate(() => { const g = window.__mvp.g(), lb = window.__ls.lb; const took = window.__ls.tap([lb.x() + 20, lb.y + 10]); return [took, g.cheer > 5, g.ls.got]; }); ck('что слышать: кнопка на голос тренера ускоряет фокус', v[0] && v[1] && v[2] === 1 && r[0] === 'lsHear', JSON.stringify(v));
  { const m25 = await p.evaluate(() => { const m = window.__ms()[24], r = window.__ls.rule(m); return [r[1], m.star3, m.rule]; }); const st = await p.evaluate(() => window.__px.scene('25a').map(l => l[1]).join(' '));
    ck('что слышать (V62): карточка, звезда и сцена 25a говорят одно: урок кнопкой, слово против шума двумя нажатиями', /кнопку «УСЛЫШАТЬ ТРЕНЕРА»/.test(m25[0]) && /два быстрых нажатия левым пальцем/.test(m25[0]) && /два быстрых нажатия/.test(m25[1]) && !/перед каждым вбрасыванием/i.test(st) && /когда трибуны гудят/i.test(st), JSON.stringify(m25) + ' | ' + st.slice(0, 200)); }
  // призрак ошибки
  r = await ice(p, 32); await G(p, 'g.rate = 0; g.heat = 0.2; g.press = 1; g.rate = 0;'); await p.waitForTimeout(900); v = await G(p, 'return [L.gh, g.riv]; '); ck('призрак: появляется после пропущенной', v[0] === true && r[0] === 'lsGhost', JSON.stringify(v));
  await G(p, 'g.pause = 0; g.wasFull = true;'); await p.waitForTimeout(500); v = await G(p, 'return L.gh;'); ck('призрак: полный фокус его отпускает', v === false, v);
  // провокатор
  r = await ice(p, 26); await G(p, 'g.rate = 0; g.seg = 1; g.t = 6; g.segLen = 35; g.puck.s = g.puck.s === "fly" ? "ready" : g.puck.s;'); await p.waitForTimeout(500); v = await G(p, 'return g.fight ? g.fight.ph : null;'); ck('провокатор: он цепляет тебя во втором периоде', v === 'prov' && r[0] === 'lsProvok', v);
  await G(p, 'g.fight.calm = 9; g.fight.t = 3;'); await p.waitForTimeout(300); for (let i = 0; i < 40; i++) { if (await G(p, 'return !g.fight;')) break; await G(p, 'if (g.fight) g.fight.t = 0;'); await p.waitForTimeout(150); }
  await p.waitForTimeout(300); v = await G(p, 'return [L.pp > 0, g.pauseText && g.pauseText[0], g.lsK];'); ck('провокатор: замер в фокусе, удалили только его', v[0] && /ЕГО УДАЛИЛИ/.test(v[1] || ''), JSON.stringify(v));
  await G(p, 'g.pause = 0; g.pauseText = null;'); await p.waitForTimeout(300); v = await G(p, 'return g.lsK;'); ck('провокатор: в большинстве соперник давит слабее', v < 0.5, v);
  // лидер без слов
  r = await ice(p, 48); await G(p, 'g.rate = 0; g.mheat = 0.7; g.press = 1;'); await p.waitForTimeout(700); await G(p, 'g.pause = 0;'); v = await G(p, 'return [L.gw > 0, g.mheat];'); ck('лидер без слов: после пропущенной партнёр сник', v[0] && r[0] === 'lsGesture', JSON.stringify(v));
  v = await p.evaluate(() => { const g = window.__mvp.g(), m0 = g.mheat; const took = window.__ls.word(); return [took, m0 - g.mheat, g.ls.up > 0]; }); ck('лидер без слов: стук клюшкой остужает партнёра', v[0] && v[1] > 0.3 && v[2], JSON.stringify(v));
  // чёрная работа
  r = await ice(p, 47); await G(p, 'g.rate = 0; g.press = 0.8;'); await p.waitForTimeout(300);
  v = await p.evaluate(() => { const g = window.__mvp.g(), lb = window.__ls.lb, pr = g.press; const took = window.__ls.tap([lb.x() + 20, lb.y + 10]); return [took, pr - g.press, g.ls.cd, window.__ls.tap([lb.x() + 20, lb.y + 10])]; }); ck('чёрная работа: лёг под бросок, давление упало, повтор не сразу', v[0] && v[1] > 0.3 && v[2] > 5 && !v[3] && r[0] === 'lsDirty', JSON.stringify(v));
  // фокус остужает партнёра
  r = await ice(p, 44); await G(p, 'g.rate = 0; g.mheat = 0.8; g.breathing = true;'); v = await p.evaluate(async () => { const g = window.__mvp.g(); let lo = 1; for (let i = 0; i < 12; i++) { g.breathing = true; await new Promise(r => setTimeout(r, 40)); lo = Math.min(lo, g.mheat); } return lo; }); ck('твой фокус остужает и партнёра', v < 0.75 && r[0] === 'mcool', v);
  // перерыв в раздевалке
  r = await ice(p, 54); await G(p, 'g.rate = 0; g.riv = 3; g.you = 0; g.t = g.segLen + 1; if (g.puck.s === "fly") g.puck.s = "ready";');
  for (let i = 0; i < 40; i++) { if (await p.$('[data-act="lsl"]')) break; await p.waitForTimeout(150); }
  let txt = await p.evaluate(() => document.body.textContent); ck('перерыв: тихая раздевалка при 0:3', /В РАЗДЕВАЛКЕ ТИХО/.test(txt) && /0:3/.test(txt), txt.slice(0, 120));
  const o = await p.$('[data-act="lsl"]'); if (o) await o.click(); await p.waitForTimeout(300); txt = await p.evaluate(() => document.body.textContent); ck('перерыв: итог поступка показан', /Пять стуков/.test(txt) && !!(await p.$('canvas[data-show="lsLk0"]')), txt.slice(0, 120));
  const go = await p.$('[data-act="lslgo"]'); if (go) await go.click(); for (let i = 0; i < 30; i++) { if (await p.evaluate(() => !!document.getElementById('rink'))) break; const bs = await p.$$('button.opt, button.btn'); if (bs.length) await bs[0].click({ timeout: 800 }).catch(() => {}); await p.waitForTimeout(150); }
  await p.waitForTimeout(3400); if (process.env.DBG) console.log(await p.evaluate(() => document.body.innerText.slice(0, 200))); v = await G(p, 'return [g.seg, g.lsK];'); ck('перерыв: матч продолжился, соперник давит слабее', v[0] === 1 && v[1] === 0.85, JSON.stringify(v));
  // одной рукой
  p = await open({ one: true }); r = await ice(p, 3); await G(p, 'g.rate = 0;');
  const box = await (await p.$('#rink')).boundingBox(); const X = box.x + box.width * 0.3, Y = box.y + box.height * 0.8;
  await p.mouse.move(X, Y); await p.mouse.down(); await p.mouse.move(X + 30, Y - 30, { steps: 3 }); await p.waitForTimeout(60); v = await p.evaluate(() => [!!window.__ls.pl(), !!window.__mvp.pr()]); await p.mouse.up();
  ck('одной рукой: повёл вверх, палец ведёт игрока', v[0] && !v[1], JSON.stringify(v));
  await p.mouse.move(X, Y); await p.mouse.down(); await p.waitForTimeout(260); await p.mouse.move(X, Y + 30, { steps: 3 }); v = await p.evaluate(() => [!!window.__ls.pl(), !!window.__mvp.pr()]); await p.mouse.up();
  ck('одной рукой: замер слева, это бросок', !v[0] && v[1], JSON.stringify(v));
  // V64 (круг 8): итог урока «голос тренера» называет, сколько раз тренер звал; V83: туннель отдельным слоем под кнопками
  { const SRC = require('fs').readFileSync(__dirname + '/check-next.js', 'utf8'); ck('V64: разбор урока считает зовы тренера', /hwN/.test(SRC) && /сквозь шум/.test(SRC), ''); ck('V83: туннель вынесен в отдельный слой', /function lsTunnel\(g\)/.test(SRC), ''); }
  ck('ошибок на странице нет', errs.length === 0, errs.join(' | '));
  console.log(fails ? 'FAIL: ' + fails : 'PASS: новые уроки работают (' + n + ' проверок)'); await b.close(); process.exit(fails ? 1 : 0);
})();
