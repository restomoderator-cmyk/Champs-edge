// Проход бота по игре: node walkcheck.js [win|lose] [с матча] [по матч]. Без номеров идёт с нуля все 20 матчей (перед публикацией).
// С номерами прыгает через «Тест: любой матч» и проходит только указанные матчи (для мелких правок). Сцены включены, матчи укорочены.
const { chromium } = require('playwright'); const fs = require('fs');
const D = (process.env.WALK_OUT || require('os').tmpdir() + '/walkcheck') + '/'; const FROM = +process.argv[3] || 1, TO = +process.argv[4] || 20;
const WIN = (process.argv[2] || 'win') === 'win';
(async () => {
  fs.mkdirSync(D, { recursive: true });
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true });
  if (FROM > 1) await c.addInitScript(() => { window.__scenes = true; }); else await c.addInitScript(() => { Object.defineProperty(navigator, 'webdriver', { get: () => false }); });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 200)); });
  await p.goto('file://' + __dirname + '/test-next.html'); await p.waitForTimeout(800);
  if (FROM > 1) { await p.click('[data-act="settings"]'); await p.waitForTimeout(200); await p.click('[data-act="any6"]'); await p.waitForTimeout(200); await p.click('[data-act="any6go"][data-m="' + FROM + '"]'); if (await p.$('#num6')) { await p.fill('#num6', '19'); await p.click('[data-act="num6ok"]'); await p.waitForTimeout(300); } /* круг 11: вход для теста один раз спрашивает номер */ await p.waitForTimeout(500); }
  await p.evaluate(() => window.__mvp.seg(4));
  let n = 0, shot = 0, lastKey = '', same = 0, iceT = 0; const seen = {};
  const info = () => p.evaluate(() => { const h = document.querySelector('.hud'); const st = document.getElementById('stage'); const g = window.__mvp.g(); const S = window.__mvp.s();
    return { title: h ? h.innerText.replace(/\n/g, ' ').replace('ЗВУК', '').replace('◀', '').trim() : '', text: st ? st.innerText.replace(/\s+/g, ' ').slice(0, 150) : '', ice: !!document.getElementById('rink') && !!g, scn: !!document.getElementById('scn'), scnTxt: document.getElementById('scn') ? document.getElementById('scn').getAttribute('aria-label') : '', done: Object.keys(S.done || {}).length, hub: !!document.querySelector('.hdoor'), door: document.querySelector('.hdoor') ? document.querySelector('.hdoor').innerText.replace(/\n/g, ' ') : '', newScn: !!document.querySelector('[data-act="scnplay"]'), m: g ? { you: g.you, riv: g.riv, seg: g.seg, pause: g.pause, fight: !!g.fight } : null }; });
  const snap = async (key) => { if (seen[key]) return; seen[key] = 1; shot++; await p.screenshot({ path: D + String(shot).padStart(2, '0') + '.png' }); };
  const out = [];
  while (n++ < 1500) {
    const i = await info(); const key = i.title + '|' + (i.scn ? i.scnTxt : i.text.slice(0, 60));
    if (key === lastKey) same++; else { same = 0; lastKey = key; }
    if (same > 60 && !i.ice) { out.push('ЗАСТРЯЛ: ' + key); await p.screenshot({ path: D + 'stuck.png' }); break; }
    if (i.ice) { if (!iceT) { iceT = Date.now(); out.push('  [лёд] ' + i.title); }
      await p.evaluate((win) => { const g = window.__mvp.g(); if (!g) return; if (g.inner && !(g.inner.out > 0)) g.inner.t = 60; if (g.pause > 0) { g.pauseHold = false; g.pause = Math.min(g.pause, 0.2); } g.fightDone = true; if (g.lesson < 9) g.lesson = 9; if (g.segLen && g.t < g.segLen - 1.2 && g.puck && g.puck.s !== 'fly') g.t = g.segLen - 1.2; if (win) { g.you = Math.max(g.you, 5); g.tops = Math.max(g.tops || 0, 3); g.narrow = 5; g.shots = 6; } else { g.riv = Math.max(g.riv, 6); } }, WIN);
      const ob = await p.$('#fx3ov button'); if (ob) { if (!seen.ded) { await p.waitForTimeout(300); await snap('ded'); out.push('  [теперь ты Дед]'); } await ob.click().catch(() => {}); }
      const box = await p.locator('#rink').boundingBox(); if (box && Date.now() - iceT > 1500) await p.touchscreen.tap(box.x + box.width * 0.5, box.y + box.height * 0.45);
      await p.waitForTimeout(350); if (Date.now() - iceT > 120000) { out.push('ЗАСТРЯЛ НА ЛЬДУ: ' + JSON.stringify(i.m)); await p.screenshot({ path: D + 'stuckice.png' }); break; } continue; }
    iceT = 0;
    if (i.scn) { if (same === 0) out.push('  сцена «' + i.title + '»: ' + i.scnTxt); await snap('scn' + i.title); await p.click('#scn'); await p.waitForTimeout(140); continue; }
    if (same === 0) out.push('[' + i.title + '] ' + i.text.slice(0, 110) + (i.hub ? ' || дверь: ' + i.door + (i.newScn ? ' || есть новая сцена' : '') : ''));
    await snap(i.title + '|' + i.text.slice(0, 30));
    if (i.hub) { if (i.done >= TO || /ПЕРЕИГРАТЬ/.test(i.door)) { out.push('КОНЕЦ: пройдено матчей ' + i.done); break; } if (i.newScn) { await p.click('[data-act="scnplay"]'); await p.waitForTimeout(300); continue; } await p.click('.hdoor'); await p.waitForTimeout(400); continue; }
    // анкеты
    if (await p.$('[data-act="val"]')) { const cs = await p.$$('[data-act="val"][aria-pressed="false"]'); const picked = (await p.$$('[data-act="val"][aria-pressed="true"]')).length; if (picked < 3) { await cs[0].click(); await p.waitForTimeout(80); continue; } }
    if (await p.$('[data-k="role"]')) { if (!(await p.$('[data-k="role"][aria-pressed="true"]'))) { await p.click('[data-k="role"]'); await p.waitForTimeout(80); continue; } if (!(await p.$('[data-k="num"][aria-pressed="true"]'))) { await p.click('[data-k="num"]'); await p.waitForTimeout(80); continue; } }
    if (same > 3) { const gh = await p.$('.foot .btn--ghost:not([disabled])') || await p.$('.btn--ghost:not([disabled])'); if (gh) { out.push('    (обход: ' + (await gh.innerText()).replace(/\n/g, ' ') + ')'); await gh.click().catch(() => {}); await p.waitForTimeout(250); continue; } }
    const btn = await p.$('.foot .btn:not([disabled]):not(.btn--ghost)') || await p.$('.stage .btn:not([disabled]):not(.btn--ghost)') || await p.$('.opt:not([disabled])') || await p.$('.card[aria-pressed="false"]') || await p.$('.btn:not([disabled])');
    if (btn) { await btn.click().catch(() => {}); await p.waitForTimeout(250); continue; }
    await p.waitForTimeout(200);
  }
  fs.writeFileSync(D + 'log.txt', out.join('\n') + '\nОШИБКИ: ' + JSON.stringify(errs) + '\n'); console.log(out.join('\n')); console.log('ОШИБКИ', JSON.stringify(errs)); console.log('снимков', shot);
  const S = await p.evaluate(() => { const s = window.__mvp.s(); return { done: s.done, stars: s.stars, trust: s.trust, room: s.room, rep: s.rep, sk: s.sk, skDec: s.skDec, inv: s.inv, mem1: s.mem1, sc: s.sc, values: s.values, rec: s.rec }; }); console.log(JSON.stringify(S));
  await b.close();
})();
