// Проверка круга 12, заход 3: древо навыков по путям, откаты и починка, подарки своего пути. node r12ccheck.js
const { chromium } = require('playwright'); const D = __dirname; const res = []; const ok = (n, g, d) => res.push([!!g, n, d == null ? '' : JSON.stringify(d)]);
const ALL = ['focus', 'reset', 'speed', 'shot', 'bal', 'char', 'recv', 'burst', 'word', 'slap', 'stam', 'cool', 'pass', 'read', 'flow', 'reb', 'pow'];
(async () => { const b = await chromium.launch(); const errs = [];
  const open = async (N, extra) => { const c = await b.newContext({ viewport: { width: 393, height: 780 }, hasTouch: true });
    await c.addInitScript(([N, extra]) => { window.__scenes = 1; if (localStorage.getItem('ce-season-mvp-3')) return; const d = {}, st = {}, rs = {}, pre = {}, sc = {}; for (let i = 1; i <= N; i++) { d[i] = true; st[i] = 3; rs[i] = 1; pre[i] = 1; ['a', 'p', 'b', 'c', 'd'].forEach(k => sc[i + k] = 1); } sc[(N + 1) + 'a'] = 1; sc[(N + 1) + 'p'] = 1;
      localStorage.setItem('ce-season-mvp-3', JSON.stringify(Object.assign({ v20: 1, la: 1, sound: false, done: d, stars: st, res: rs, pre: pre, sk: {}, skV: 2, sc: sc, role: 'F', num: '9', name: 'Лёва', values: ['Верность команде', 'Упорство', 'Радость игры'], core: true, taught: true, fix: true, celeAsk: 1, cele: 'knee', trust: 2, room: 2, rep: 2, firstTop: true, tips: { prolog: 1 }, calmN: 3, life: { 1: 1 }, reset: { g: 'x', w: 'Здесь' }, path1: N >= 20 ? { o: 'ПУТЬ ПРОЙДЕН', sc: 40 } : undefined, p2: N >= 20 ? { g: 2, gift: 2, mir: [1, 1, 1], anya: 0, kep: null, king: 0, sht: 0 } : undefined, path2: N >= 40 ? { cup: false, lit: 3 } : undefined, p3: N >= 40 ? { mal: 3, cap: 1, feed: 6, metN: 0 } : undefined, di: { poster: 0 } }, extra || {}))); }, [N, extra]);
    const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + D + '/test-next.html'); await p.waitForTimeout(600); return p; };
  const act = (p, a, k) => p.evaluate(([a, k]) => { const e = document.querySelector('[data-act="' + a + '"]' + (k ? '[data-k="' + k + '"]' : '')); if (e && !e.disabled) { e.click(); return true; } return false; }, [a, k]);
  const st = p => p.evaluate(() => { const s = window.__mvp.s(), t = document.body.innerText; const m = t.match(/ОЧКИ РАЗВИТИЯ\s+(\d+)/); return { sk: s.sk, d: s.skD || {}, fix: s.skFix || 0, pts: m ? +m[1] : -1, inv: Object.keys(s.inv || {}), t: t.replace(/\s+/g, ' ') }; });
  const sk = (o) => { const r = {}; ALL.forEach(k => r[k] = o[k] == null ? o._ || 0 : o[k]); return r; };
  let p, a, c;
  // путь 1: потолок 3
  p = await open(12, { sk: sk({ speed: 3, shot: 2 }) }); await act(p, 'skills'); a = await st(p); ok('путь 1: у навыка три деления, на третьем уровне «МАКС»', /МАКС/.test(a.t) && (await p.$$eval('.skrow .pips', e => e[0].children.length)) === 3, a.pts);
  ok('путь 1: купить четвёртый уровень нельзя', !(await act(p, 'skup', 'speed')) && (await st(p)).sk.speed === 3); await p.context().close();
  // путь 2: потолок 5, цены 4 и 5
  p = await open(30, { sk: sk({ speed: 3 }) }); await act(p, 'skills'); a = await st(p); ok('путь 2: сообщение, что древо выросло', /Древо выросло/.test(a.t)); ok('путь 2: пять делений', (await p.$$eval('.skrow .pips', e => e[0].children.length)) === 5);
  await act(p, 'skup', 'speed'); c = await st(p); ok('путь 2: четвёртый уровень стоит 4 очка', c.sk.speed === 4 && a.pts - c.pts === 4, [a.pts, c.pts]); await act(p, 'skup', 'speed'); a = await st(p); ok('путь 2: пятый уровень стоит 5 очков', a.sk.speed === 5 && c.pts - a.pts === 5, [c.pts, a.pts]);
  ok('путь 2: шестого уровня нет', !(await act(p, 'skup', 'speed'))); ok('путь 2: откатов нет', await p.evaluate(() => window.__r12c.hurt(['speed'], 1, 'проверка', 'z')) === null);
  ok('путь 2: первый подарок пути от Короля, вещи пути 1 не выдаются заново', a.inv.indexOf('gloves') >= 0 && a.inv.indexOf('skates') < 0, a.inv); await p.context().close();
  // путь 3: потолок 4, пятые уровни садятся с возвратом очков
  p = await open(47, { sk: sk({ _: 2, speed: 5, shot: 5, stam: 4 }), skG2: 1, inv: { skates: { left: 3, on: true }, gloves: { left: 3, on: true } } }); const before = await p.evaluate(() => { const s = window.__mvp.s(); return s.sk.speed; }); await act(p, 'skills'); a = await st(p);
  ok('путь 3: пятые уровни стали четвёртыми', a.sk.speed === 4 && a.sk.shot === 4, [before, a.sk.speed]); ok('путь 3: сказано про ветерана и возврат 10 очков', /Ты ветеран/.test(a.t) && /их 10/.test(a.t)); ok('путь 3: четыре деления', (await p.$$eval('.skrow .pips', e => e[0].children.length)) === 4);
  const h = await p.evaluate(() => window.__r12c.hurt(['stam'], 2, 'проверка отката', 'q1')); await act(p, 'home'); await act(p, 'skills'); c = await st(p);
  ok('откат: уровень упал на 2, очки не вернулись', c.sk.stam === 2 && c.pts === a.pts && h && h.cost === 4, [a.pts, c.pts, h]); ok('откат: на экране причина и кнопка починки', /Откат −2: проверка отката/.test(c.t) && /ЧИНИТЬ\s*ЗА 2/.test(c.t));
  ok('откат: один и тот же случай второй раз не бьёт', await p.evaluate(() => window.__r12c.hurt(['stam'], 2, 'проверка отката', 'q1')) === null);
  await act(p, 'skup', 'stam'); a = await st(p); ok('починка: уровень вернулся за 2 очка (новый стоил бы 3)', a.sk.stam === 3 && c.pts - a.pts === 2 && a.d.stam && a.d.stam.n === 1, [c.pts, a.pts]);
  await act(p, 'skup', 'stam'); c = await st(p); ok('починка: второй уровень за 2 очка, откат снят', c.sk.stam === 4 && a.pts - c.pts === 2 && !c.d.stam, [a.pts, c.pts]);
  await p.evaluate(() => { const r = window.__r12c; r.hurt(['speed'], 2, 'a', 'a1'); r.hurt(['shot'], 2, 'b', 'b1'); }); ok('тупика нет: больше четырёх непочиненных уровней не копится', await p.evaluate(() => window.__r12c.hurt(['focus'], 1, 'c', 'c1')) === null);
  // подарки: действует только вещь своего пути
  await act(p, 'home'); await act(p, 'stars'); a = await st(p); ok('путь 3: в шкафчике подарок Штанги, старые вещи на полке «на память»', a.inv.indexOf('thermos') >= 0 && /ПОЛКА «НА ПАМЯТЬ»/.test(a.t) && /ЗАТОЧКА ОТ ДЕДА/.test(a.t) && /ПЕРЧАТКИ КОРОЛЯ/.test(a.t), a.inv);
  ok('путь 3: у вещей с полки нет кнопки «надеть»', (await p.$$eval('.skrow--old .skbtn', e => e.length)) === 0); ok('значки подарков нарисованы', (await p.$$eval('.itic', e => e.length)) >= 3);
  await p.context().close();
  ok('ошибок в игре нет', !errs.length, errs.slice(0, 3)); let bad = 0; res.forEach(r => { if (!r[0]) bad++; console.log((r[0] ? 'ok   ' : 'FAIL ') + r[1] + (r[2] ? '  [' + r[2] + ']' : '')); });
  console.log(bad ? '\nFAIL: не прошло ' + bad : '\nPASS: все ' + res.length + ' проверок древа и подарков'); await b.close(); process.exit(bad ? 1 : 0); })();
