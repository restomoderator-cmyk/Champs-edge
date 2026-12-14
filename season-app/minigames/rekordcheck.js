// Проверка «Двора на рекорд с мишенями»: node rekordcheck.js [заходов на бота]. Боты бросают без рисования, потом живая песочница rekord.html.
// Снимки 390x844 кладутся в папку из REKORD_OUT (по умолчанию minigames/shots, её можно стереть).
const { chromium } = require('playwright'); const fs = require('fs'); const D = __dirname; const N = +process.argv[2] || 60; const OUT = process.env.REKORD_OUT || D + '/shots';
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const checks = []; const ck = (n, ok, d) => checks.push([!!ok, n, d]);
  const src = fs.readFileSync(D + '/rekord-next.js', 'utf8') + fs.readFileSync(D + '/rekord.html', 'utf8'); ck('в текстах нет длинного тире', !src.includes(String.fromCharCode(8212)), '');
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2 });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + D + '/rekord.html'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  const shot = n => p.screenshot({ path: OUT + '/' + n + '.png' });
  // 1. боты без рисования
  const sim = {}; for (const s of ['calm', 'mid', 'rush', 'wild']) sim[s] = await p.evaluate(a => window.__rekord.sim(a[0], a[1]), [N, s]);
  ck('ни один заход не завис', Object.values(sim).every(r => r.hung === 0), '');
  ck('заход длится около минуты (фонарь)', Object.values(sim).every(r => r.sec / r.n >= 59 && r.sec / r.n <= 64), Object.values(sim).map(r => Math.round(r.sec / r.n)).join(', '));
  ck('спокойный бот (узкая линия и выдох): серия растёт и не рвётся', sim.calm.sumBest / N >= 15 && sim.calm.hotCuts + sim.calm.missCuts === 0 && sim.calm.ideal === sim.calm.shots, 'в среднем ' + (sim.calm.sumBest / N).toFixed(1));
  ck('средний бот: серия и растёт, и рвётся промахом', sim.mid.sumBest / N >= 3 && sim.mid.sumBest / N < sim.calm.sumBest / N && sim.mid.missCuts > 0 && sim.mid.hits > 0, 'в среднем ' + (sim.mid.sumBest / N).toFixed(1) + ', промахов ' + sim.mid.missCuts);
  ck('бот без выдоха: серию рвёт горячая голова', sim.rush.hotCuts > sim.rush.shots * 0.5 && sim.rush.sumBest / N < 3, 'бросков с горячей головы ' + sim.rush.hotCuts + ' из ' + sim.rush.shots);
  ck('бот мимо мишеней: серии нет', sim.wild.sumBest / N < 1.5 && sim.wild.missCuts > 0, 'в среднем ' + (sim.wild.sumBest / N).toFixed(1));
  ck('сбиваются и банки, и снежки', sim.calm.cans > 0 && sim.calm.snows > 0 && sim.calm.cans + sim.calm.snows === sim.calm.hits, 'банок ' + sim.calm.cans + ', снежков ' + sim.calm.snows);
  // 2. правила по шагам
  const unit = await p.evaluate(() => {
    const R = window.__rekord, o = {}; let q, i, b;
    const run = (q, n) => { for (let k = 0; k < n; k++) R.step(q, 1 / 60); };
    const throwAt = (q, x, hold) => { R.down(q, 160 + (x - 160) / 0.8); run(q, Math.round(hold * 60)); R.up(q); run(q, 60); };
    // мишени меняются ровно каждые 5 бросков
    q = R.make({ sim: 1, limit: 300 }); b = {}; o.lay = []; let last = -1; for (i = 0; i < 60 * 120 && q.shots < 26; i++) { R.bot(q, 'calm', b); R.step(q, 1 / 60); if (q.puck.s === 'ready' && q.shots !== last) { last = q.shots; o.lay.push(q.shots + ':' + q.tg.map(t => t.id).join('+')); } }
    // попал с выдохом: серия +1, мишень сбита, бросок идеальный
    q = R.make({ sim: 1 }); throwAt(q, q.tg[0].x, 1.2); o.hit = [q.n, q.hits, q.ideal, q.tg[0].up, +q.heat.toFixed(2)];
    // мимо мишени: серия с нуля, голова греется
    throwAt(q, 160, 1.2); o.miss = [q.n, q.missCuts, +q.heat.toFixed(2)];
    // без выдоха: голова греется ещё
    const h0 = q.heat; R.down(q, 160); run(q, 2); R.up(q); run(q, 60); o.rush = +(q.heat - h0).toFixed(2);
    // горячая голова: даже попадание не идёт в серию
    q = R.make({ sim: 1, rnd: () => 0.5 }); throwAt(q, q.tg[0].x, 1.2); q.heat = 0.9; R.down(q, 160 + (q.tg[1].x - 160) / 0.8); run(q, 12); R.up(q); run(q, 60); o.hot = [q.n, q.hotCuts, q.hits, q.best];
    // выдох остужает: полный выдох снимает жар
    q = R.make({ sim: 1 }); q.heat = 0.9; R.down(q, 160); run(q, 70); o.cool = +q.heat.toFixed(2); o.full = q.wasFull;
    // палец дёргается: выдоха нет
    q = R.make({ sim: 1 }); R.down(q, 160); for (i = 0; i < 70; i++) { R.move(q, 160 + (i % 2 ? 8 : -8)); R.step(q, 1 / 60); } o.shaky = +q.breath.toFixed(2);
    return o;
  });
  const keys = unit.lay.map(s => s.split(':')); let chOk = true, chN = 0; for (let i = 1; i < keys.length; i++) { const sh = +keys[i][0], ch = keys[i][1] !== keys[i - 1][1]; if (sh % 5 === 0) { if (!ch) chOk = false; else chN++; } else if (ch) chOk = false; }
  ck('мишени меняются ровно каждые 5 бросков', chOk && chN >= 5, unit.lay.filter((s, i) => i % 5 === 0).join(' | '));
  ck('попал с выдохом: серия +1, мишень сбита, бросок идеальный', unit.hit[0] === 1 && unit.hit[1] === 1 && unit.hit[2] === 1 && unit.hit[3] === false, JSON.stringify(unit.hit));
  ck('промах: серия с нуля, голова греется', unit.miss[0] === 0 && unit.miss[1] === 1 && unit.miss[2] >= 0.3, JSON.stringify(unit.miss));
  ck('бросок без выдоха греет голову', unit.rush >= 0.14, String(unit.rush));
  ck('горячая голова: попадание не идёт в серию, серия рвётся', unit.hot[0] === 0 && unit.hot[1] === 1 && unit.hot[3] === 1, JSON.stringify(unit.hot));
  ck('полный выдох остужает голову ниже «горит»', unit.full && unit.cool < 0.66, String(unit.cool));
  ck('палец дёргается: выдох не идёт', unit.shaky < 0.3, String(unit.shaky));
  // 3. живая песочница
  const fits = async n => { const r = await p.evaluate(() => { const bad = []; const W = innerWidth, H = innerHeight; document.querySelectorAll('#menu > *, .rk button, .rk h1, .rk section, .rk-final, .rk canvas, .rk-grid div').forEach(e => { const q = e.getBoundingClientRect(); if (!q.width) return; if (q.left < -0.5 || q.right > W + 0.5) bad.push(e.className + ' вылез вбок'); if (e.scrollWidth > e.clientWidth + 1 && e.tagName !== 'CANVAS') bad.push((e.className || e.tagName) + ' текст не влез'); });
      const f = document.querySelector('.rk-foot'), bd = document.querySelector('.rk-body'); if (f && f.getBoundingClientRect().bottom > H + 0.5) bad.push('низ экрана обрезан'); if (bd && bd.scrollHeight > bd.clientHeight + 1) bad.push('экран не влез без прокрутки'); return bad; }); ck('экран «' + n + '» аккуратный: ничего не вылезает', r.length === 0, r.join('; ')); };
  await shot('rekord-0-menu'); await fits('песочница');
  await p.click('#go'); await p.waitForTimeout(250); ck('перед первым заходом показано правило', (await p.innerText('.rk')).includes('СЕРИЯ И ГОЛОВА'), ''); await shot('rekord-1-rule'); await fits('правило');
  await p.click('.rk-btn'); await p.waitForTimeout(500); await shot('rekord-2-yard');
  const canvasOk = await p.evaluate(() => { const c = document.querySelector('.rk canvas').getBoundingClientRect(), e = document.querySelector('.rk-exit').getBoundingClientRect(); return c.bottom <= e.top + 0.5 && c.top >= 0 && c.width <= innerWidth && e.bottom <= innerHeight + 0.5 && Math.abs(c.width / c.height - 320 / 500) < 0.01; }); ck('двор целиком на экране, кнопка под ним', canvasOk, '');
  const box = await (await p.$('.rk canvas')).boundingBox(); const cdp = await c.newCDPSession(p);
  const st = () => p.evaluate(() => { const q = window.__run.state(); return q && { n: q.n, best: q.best, shots: q.shots, hits: q.hits, heat: q.heat, breath: q.breath, up: q.tg.map(t => t.up), ids: q.tg.map(t => t.id), left: q.left }; });
  const fx = x => box.x + (160 + (x - 160) / 0.8) / 320 * box.width, fy = box.y + box.height * 0.7;
  const tgx = await p.evaluate(() => window.__run.state().tg.map(t => t.x));
  // палец: поставил, держит, отпустил
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: fx(tgx[0]), y: fy, id: 1 }] }); await p.waitForTimeout(450); await shot('rekord-3-aim'); await p.waitForTimeout(900);
  const s1 = await st(); ck('палец держится ровно: выдох полный', s1.breath >= 0.99, String(s1.breath)); await shot('rekord-4-full');
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(560); await shot('rekord-5-hit'); await p.waitForTimeout(500);
  const s2 = await st(); ck('отпустил палец: бросок, мишень сбита, серия 1', s2.shots === 1 && s2.hits === 1 && s2.n === 1 && s2.up[0] === false, JSON.stringify(s2));
  // бросок без выдоха в середину ворот: серия рвётся
  await p.touchscreen.tap(fx(160), fy); await p.waitForTimeout(700); await shot('rekord-6-cut');
  const s3 = await st(); ck('бросок мимо мишени: серия оборвалась, голова нагрелась', s3.n === 0 && s3.best === 1 && s3.heat > 0.4, JSON.stringify(s3));
  // свои звуки: попадание в банку и в снежок звучит
  const snd = await p.evaluate(() => new Promise(res => { window.__sandbox.back(); const m = document.createElement('div'); m.style.cssText = 'position:fixed;inset:0'; document.body.appendChild(m); const got = { can: 0, snow: 0, shot: 0, full: 0, cut: 0, end: 0 }, sfx = {}; Object.keys(got).forEach(k => sfx[k] = () => got[k]++);
    const r = window.__rekord.run({ mount: m, rec: 0, limit: 14, bot: 'calm', sfx: sfx, buzz: () => {}, onDone: x => { r.stop(); m.remove(); res({ got: got, res: x }); } }); }));
  ck('попадание сбивает мишень со звуком (банка и снежок)', snd.got.can > 0 && snd.got.snow > 0 && snd.got.can + snd.got.snow === snd.res.hits && snd.got.shot === snd.res.shots && snd.got.end === 1, JSON.stringify(snd.got));
  ck('результат захода отдан наружу', snd.res.best > 3 && snd.res.isRec === true && snd.res.rec === snd.res.best && snd.res.ideal === snd.res.hits, JSON.stringify(snd.res));
  // заход спокойного бота на экране: четыре мишени, фонарь, новый рекорд
  await p.goto('file://' + D + '/rekord.html?go=1&bot=calm&limit=46'); await p.evaluate(() => document.fonts.ready);
  await p.waitForFunction(() => { const q = window.__run && window.__run.state(); return q && q.tg.length === 4 && q.puck.s === 'fly' && q.puck.t > q.puck.T * 0.5; }, null, { timeout: 70000, polling: 16 }); await shot('rekord-7-four');
  await p.waitForFunction(() => { const q = window.__run && window.__run.state(); return q && q.left < 3 && q.left > 0; }, null, { timeout: 70000 }); await shot('rekord-8-lamp');
  await p.waitForFunction(() => window.__run.view() === 'end', null, { timeout: 70000 }); await p.waitForTimeout(200); await shot('rekord-9-record'); await fits('итог, рекорд');
  const rec = await p.evaluate(() => [window.__last, window.__sandbox.S.rec, JSON.parse(localStorage.getItem('ce-rekord-sandbox')).rec]);
  ck('рекорд серии записан', rec[0].isRec && rec[0].best >= 5 && rec[1] === rec[0].best && rec[2] === rec[0].best && (await p.innerText('.rk')).includes('НОВЫЙ РЕКОРД'), JSON.stringify(rec));
  // заход мимо мишеней: рекорд не падает
  await p.goto('file://' + D + '/rekord.html?go=1&bot=wild&limit=6'); await p.evaluate(() => document.fonts.ready);
  await p.waitForFunction(() => { const q = window.__run && window.__run.state(); return q && q.heat >= 0.66 && q.puck.s === 'ready' && q.shots > 2; }, null, { timeout: 70000, polling: 16 }); await shot('rekord-10-hot');
  await p.waitForFunction(() => window.__run.view() === 'end', null, { timeout: 70000 }); await p.waitForTimeout(200); await shot('rekord-11-end'); await fits('итог без рекорда');
  const rec2 = await p.evaluate(() => [window.__last, window.__sandbox.S.rec]); ck('слабый заход рекорд не трогает', rec2[0].isRec === false && rec2[1] === rec[1] && rec2[0].rec === rec[1] && (await p.innerText('.rk')).includes('ФОНАРЬ МИГНУЛ'), JSON.stringify(rec2));
  await p.click('[data-rk="exit"]'); await p.waitForTimeout(200); ck('выход возвращает в песочницу, рекорд виден в меню', !(await p.evaluate(() => document.body.classList.contains('play'))) && (await p.innerText('#rec')).trim() === String(rec[1]), '');
  ck('ошибок в игре нет', errs.length === 0, errs.join(' | '));
  let fail = 0; for (const [ok, n, d] of checks) { if (!ok) fail++; console.log((ok ? 'ok   ' : 'FAIL ') + n + (d ? '  [' + d + ']' : '')); }
  console.log(fail ? 'FAIL: ' + fail : 'PASS: двор на рекорд с мишенями работает (' + checks.length + ' проверок, ' + N + ' заходов на бота)'); await b.close(); process.exit(fail ? 1 : 0);
})();
