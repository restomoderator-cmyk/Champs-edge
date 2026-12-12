// Проверка игры по сети: node netcheck.js
// Два «телефона» в одном браузере. Комната площадки подменена простой пересылкой сообщений через эту программу.
const { chromium } = require('playwright'); const D = __dirname; const OUT = process.env.NET_OUT || D;
const MOCK = () => {
  const me = 'p' + Math.random().toString(36).slice(2, 10); const rooms = {};
  const send = m => { try { window.__relay(Object.assign({ from: me }, m)); } catch (e) {} };
  function mk(name) {
    const R = { name, mine: {}, peers: {}, hs: [], dead: false };
    const list = () => [{ peer: me, by: null, isMe: true, sameTab: true, kind: 'viewer', guest: false, presence: R.mine, updatedAt: Date.now() }].concat(Object.keys(R.peers).map(id => ({ peer: id, by: null, isMe: false, sameTab: false, kind: 'viewer', guest: false, presence: R.peers[id], updatedAt: Date.now() })));
    R.fire = () => { const ps = list(); R.hs.forEach(h => setTimeout(() => { if (!R.dead) h({ peers: ps, joined: [], left: [], updated: [] }); }, 0)); };
    R.api = {
      name, emit: () => Promise.resolve(), on: () => () => {}, connected: () => true, onConnection: () => () => {},
      presence: patch => { if (R.dead) return Promise.reject({ code: 'invalid_argument' }); const o = Object.assign({}, R.mine); for (const k in patch) { if (patch[k] === null) delete o[k]; else o[k] = patch[k]; } R.mine = o; send({ room: name, type: 'p', presence: o }); return Promise.resolve(); },
      peers: () => list(), onPeers: h => { R.hs.push(h); R.fire(); return () => {}; },
      leave: () => { R.dead = true; send({ room: name, type: 'bye' }); delete rooms[name]; return Promise.resolve(); },
    };
    rooms[name] = R; send({ room: name, type: 'hello' }); return R;
  }
  const lobby = mk('');
  lobby.api.join = n => Promise.resolve((rooms['n:' + n] || mk('n:' + n)).api);
  window.__recv = m => { const R = rooms[m.room]; if (!R || m.from === me) return; if (m.type === 'hello') { send({ room: m.room, type: 'p', presence: R.mine }); if (!R.peers[m.from]) R.peers[m.from] = {}; } else if (m.type === 'bye') delete R.peers[m.from]; else R.peers[m.from] = m.presence; R.fire(); };
  window.__lobby = lobby.api;
  window.claude = { use: n => Promise.resolve(n === 'room' ? lobby.api : null) };
};
const SAVE = num => { if (!localStorage.getItem('ce-season-mvp-3')) { const d = {}, st = {}; for (let i = 1; i <= 11; i++) { d[i] = true; st[i] = 2; } localStorage.setItem('ce-season-mvp-3', JSON.stringify({ v20: 1, la: 1, sound: false, done: d, stars: st, role: 'F', num: num, values: ['Смелость', 'Упорство', 'Радость игры'], core: true, taught: true, celeAsk: 1, trust: 2, room: 1, rep: 1, tips: { air: 1, duel5: 1 } })); } };
(async () => {
  const b = await chromium.launch(); const pages = []; const errs = []; const checks = []; const ck = (n, ok, d) => checks.push([ok, n, d]);
  const open = async (num, net) => {
    const c = await b.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true }); const p = await c.newPage();
    if (net) { await c.exposeBinding('__relay', (src, m) => { for (const q of pages) if (q !== src.page && !q.isClosed()) q.evaluate(x => window.__recv && window.__recv(x), m).catch(() => {}); }); await c.addInitScript(MOCK); pages.push(p); }
    await c.addInitScript(SAVE, num); p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + D + '/test-next.html'); await p.waitForTimeout(700); await p.evaluate(() => window.__mvp.seg(4)); return p;
  };
  const A = await open('9', true), B = await open('17', true), air = p => p.evaluate(() => { const a = window.__air.a(); return a ? { ph: a.ph, sc: a.sc, heat: a.heat, p: [Math.round(a.p.x), Math.round(a.p.y)], m0: [Math.round(a.m[0].x), Math.round(a.m[0].y)], m1: [Math.round(a.m[1].x), Math.round(a.m[1].y)], gin: a.gIn ? a.gIn.k : -1, left: !!a.left } : null; });
  const hub = async p => { await p.evaluate(() => document.querySelector('[data-act="friend"]').click()); await p.waitForTimeout(250); await p.click('[data-act="nethub"]'); await p.waitForTimeout(350); };
  const pair = async () => { await A.click('[data-act="netmake"]'); await A.waitForTimeout(400); const code = await A.evaluate(() => window.__net.st().code); await B.fill('#ncode', code); await B.click('[data-act="netjoin"]'); await A.waitForTimeout(900); return code; };
  // 1. вход
  await hub(A); await hub(B); let t = await A.innerText('body');
  ck('экран сети открыт, в игре видно двоих', t.includes('АЭРОХОККЕЙ НА ДВУХ ТЕЛЕФОНАХ') && (await A.innerText('#netn')) === '2', await A.innerText('#netn'));
  const code = await pair(); t = await A.innerText('body');
  const st = [await A.evaluate(() => window.__net.st()), await B.evaluate(() => window.__net.st())];
  ck('код из четырёх цифр соединил два телефона: один хозяин, второй гость', /^\d{4}$/.test(code) && st[0].role === 'h' && st[1].role === 'g' && !!(await A.$('#air')) && !!(await B.$('#air')), code + ' ' + st[0].role + st[1].role);
  ck('под полем пять готовых жестов и выход, свободного чата нет', (await B.$$('[data-act="gest"]')).length === 5 && !(await B.$('#stage input, #stage textarea')), '');
  // 2. вратарь гостя виден хозяину в перевёрнутом виде
  const box = await (await B.$('#air')).boundingBox(); const fx = 0.3, fy = 0.8;
  await B.mouse.move(box.x + box.width * fx, box.y + box.height * fy); await B.mouse.down(); await B.waitForTimeout(700);
  let a = await air(A), g = await air(B);
  ck('гость водит своего вратаря, хозяин видит его наверху зеркально', Math.abs(g.m0[0] - 96) < 6 && Math.abs(g.m0[1] - 352) < 6 && Math.abs(a.m1[0] - (320 - g.m0[0])) < 8 && Math.abs(a.m1[1] - (440 - g.m0[1])) < 8, JSON.stringify([g.m0, a.m1]));
  await B.mouse.up();
  // 3. шайба у гостя там же, где у хозяина, только с его стороны
  await A.evaluate(() => { const q = window.__air.a(); q.ph = 'play'; q.t = 0; q.p.x = 100; q.p.y = 300; q.p.vx = 0; q.p.vy = 0; }); await A.waitForTimeout(400); a = await air(A); g = await air(B);
  ck('шайба у гостя там же, где у хозяина (зеркально)', Math.abs(g.p[0] - (320 - a.p[0])) < 6 && Math.abs(g.p[1] - (440 - a.p[1])) < 6 && g.ph === 'play', JSON.stringify([a.p, g.p]));
  await A.screenshot({ path: OUT + '/w-net-host.png' }); await B.screenshot({ path: OUT + '/w-net-guest.png' });
  // 4. гол хозяина: счёт и голова одинаковые на обоих телефонах
  await A.evaluate(() => { const q = window.__air.a(); q.p.x = 160; q.p.y = 14; q.p.vx = 0; q.p.vy = -500; }); await A.waitForTimeout(500); a = await air(A); g = await air(B);
  ck('гол хозяина: у него 1 : 0, у гостя 0 : 1, голова гостя нагрелась на обоих телефонах', a.sc.join() === '1,0' && g.sc.join() === '0,1' && Math.abs(g.heat[0] - 0.34) < 0.02 && Math.abs(a.heat[1] - 0.34) < 0.02, JSON.stringify([a.sc, g.sc, g.heat]));
  // 5. жест
  await B.click('[data-act="gest"][data-k="1"]'); await A.waitForTimeout(400); a = await air(A);
  ck('жест гостя дошёл до хозяина', a.gin === 1, 'жест ' + a.gin); await A.screenshot({ path: OUT + '/w-net-gest.png' });
  // 6. чужие данные не ломают игру: мусор вместо состояния
  await A.evaluate(() => window.__lobby.join(window.__net.st().code ? 'air-' + window.__net.st().code : 'x').then(r => r.presence({ g: ['<b>', 'zz'], w: 5 })));
  await B.waitForTimeout(300); g = await air(B); ck('мусор в сообщении не ломает игру гостя', !!g && g.gin >= 0 && g.gin <= 4, JSON.stringify(g && g.gin));
  // 7. конец партии
  await A.waitForTimeout(1600); await A.evaluate(() => { const q = window.__air.a(); q.sc[0] = 4; q.ph = 'play'; q.t = 0; q.p.x = 160; q.p.y = 14; q.p.vx = 0; q.p.vy = -500; }); await A.waitForTimeout(2600);
  a = await air(A); g = await air(B); ck('партия до пяти закончилась на обоих телефонах', a.ph === 'end' && g.ph === 'end' && g.sc.join() === '0,5', JSON.stringify([a, g]));
  await (await A.$('#air')).click(); await (await B.$('#air')).click(); await A.waitForTimeout(400);
  ck('итог: у хозяина «Ты победил», у гостя «Победил друг»', (await A.innerText('body')).includes('Ты победил') && (await B.innerText('body')).includes('Победил друг'), '');
  // 8. друг вышел посреди игры
  await A.click('[data-act="nethub"]'); await B.click('[data-act="nethub"]'); await A.waitForTimeout(300); await pair();
  await B.click('[data-act="nethub"]'); await A.waitForTimeout(4200); a = await air(A);
  ck('друг вышел: игра у хозяина честно заканчивается', !!a && a.left && a.ph === 'end', JSON.stringify(a));
  await (await A.$('#air')).click(); await A.waitForTimeout(300); ck('итог после выхода друга: партия не доиграна', (await A.innerText('body')).includes('Друг вышел из игры'), '');
  // 9. неверный код
  await B.fill('#ncode', '0000'); await B.click('[data-act="netjoin"]'); await B.waitForTimeout(7600); ck('неверный код: «Игры с таким кодом нет»', (await B.innerText('body')).includes('Игры с таким кодом нет'), '');
  await B.fill('#ncode', '12'); await B.click('[data-act="netjoin"]'); await B.waitForTimeout(300); ck('короткий код отклоняется сразу', (await B.innerText('body')).includes('В коде четыре цифры'), '');
  // 10. общая таблица матча дня
  await A.evaluate(() => document.querySelector('[data-act="friend"]').click()); await A.click('[data-act="home"]'); await B.evaluate(() => document.querySelector('[data-act="friend"]').click()); await B.click('[data-act="home"]'); await A.waitForTimeout(300);
  await A.evaluate(() => { const s = window.__mvp.s(), k = window.__daily.key(); s.daily = {}; s.daily[k] = { id: window.__daily.match(k), you: 4, riv: 2, st: 2 }; });
  await A.evaluate(() => document.querySelector('[data-act="daily"]').click()); await A.waitForTimeout(300); await B.evaluate(() => document.querySelector('[data-act="daily"]').click()); await B.waitForTimeout(500); t = await B.innerText('body'); const ta = await A.innerText('body');
  ck('таблица дня: игрок видит свою строку', ta.includes('ТАБЛИЦА ДНЯ') && ta.includes('Нападающий №9 (ты)'), '');
  ck('таблица дня: второй телефон видит результат первого без имён', t.includes('ТАБЛИЦА ДНЯ') && t.includes('Нападающий №9') && t.includes('4 : 2'), t.replace(/\n+/g, ' | ').slice(-300));
  await A.evaluate(() => window.__lobby.presence({ n: '<b id="hack">x</b>', v: 'zz1', d: [window.__daily.key(), window.__daily.match(window.__daily.key()), 99, -5, 7] })); await B.waitForTimeout(400);
  const hk = await B.evaluate(() => ({ el: !!document.getElementById('hack'), row: window.__net.st().tab.zz1 }));
  ck('чужая строка с разметкой и дикими числами обезврежена', !hk.el && !!hk.row && hk.row.you === 30 && hk.row.riv === 0 && hk.row.st === 3, JSON.stringify(hk));
  await B.screenshot({ path: OUT + '/w-net-table.png', fullPage: true });
  // 11. без сети
  const C = await open('5', false); await C.evaluate(() => document.querySelector('[data-act="friend"]').click()); await C.waitForTimeout(250); await C.click('[data-act="nethub"]'); await C.waitForTimeout(300);
  ck('без сети игра честно говорит, что сети нет', (await C.innerText('body')).includes('СЕТИ СЕЙЧАС НЕТ'), '');
  await C.evaluate(() => document.querySelector('[data-act="friend"]').click()); await C.click('[data-act="home"]'); await C.waitForTimeout(200); await C.evaluate(() => document.querySelector('[data-act="daily"]').click()); await C.waitForTimeout(300);
  ck('без сети матч дня работает, таблицы просто нет', (await C.innerText('body')).includes('МАТЧ ДНЯ') && !(await C.innerText('body')).includes('ТАБЛИЦА ДНЯ'), '');
  ck('ошибок в игре нет', errs.length === 0, errs.join(' | '));
  let fail = 0; for (const [ok, n, d] of checks) { if (!ok) fail++; console.log((ok ? 'ok   ' : 'FAIL ') + n + (d ? '  [' + d + ']' : '')); }
  console.log(fail ? 'FAIL: ' + fail : 'PASS: сеть работает (' + checks.length + ' проверок)'); await b.close(); process.exit(fail ? 1 : 0);
})();
