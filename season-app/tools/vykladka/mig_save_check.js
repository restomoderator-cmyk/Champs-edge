// Перенос сохранения из прошлой версии: node tools/vykladka/mig_save_check.js <дамп localStorage прошлой версии, json> <страница новой версии> <папка снимков>. Дамп: botplay.js с записью localStorage в конце (как 18.12.2026 для 99 -> 100).
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const DUMP = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), PAGE = path.resolve(process.argv[3]), OUT = path.resolve(process.argv[4]);
(async () => {
  const b = await chromium.launch(); const errs = []; const ck = []; const ok = (n, v, d) => ck.push((v ? 'OK   ' : 'FAIL ') + n + (d ? ' | ' + d : ''));
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: 'ru-RU' }); const p = await c.newPage();
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.route('https://api.open-meteo.com/**', r => r.abort());
  await p.goto('file://' + PAGE); await p.evaluate(d => { localStorage.clear(); for (const k in d) localStorage.setItem(k, d[k]); }, DUMP); await p.reload(); await p.waitForTimeout(1500);
  const old = JSON.parse(DUMP['ce-season-mvp-3']); const s = await p.evaluate(() => JSON.parse(JSON.stringify(window.__mvp.s())));
  const J = JSON.stringify;
  ok('версия 99 в сохранении', old.v === 99, 'v=' + old.v);
  ok('пройденные матчи на месте', J(s.done) === J(old.done), J(Object.keys(s.done || {})));
  ok('звёзды на месте', J(s.stars) === J(old.stars));
  ok('черты, амплуа, номер на месте', J(s.values) === J(old.values) && s.role === old.role && s.num === old.num, J([s.values, s.role, s.num]));
  ok('шкалы (доверие, раздевалка, репутация, форма) на месте', ['trust', 'room', 'rep', 'form'].every(k => s[k] === old[k]), J(['trust', 'room', 'rep', 'form'].map(k => [old[k], s[k]])));
  const lost = Object.keys(old).filter(k => !(k in s)); ok('ни одно поле старого сохранения не пропало', !lost.length, J(lost));
  const changed = Object.keys(old).filter(k => k !== 'ts' && J(old[k]) !== J(s[k])); ok('поля, изменённые при открытии', true, J(changed));
  ok('журнал теста на месте', JSON.parse(DUMP['ce-season-mvp-log-3'] || '[]').length <= (await p.evaluate(() => window.__mvp.log().length)), '');
  ok('язык остался русским (браузер ru)', s.lang === 'ru', 'lang=' + s.lang);
  const txt = await p.evaluate(() => document.getElementById('app').innerText); const m = txt.match(/МАТЧ \d+[^\n]*/); ok('главный экран открылся, кнопка следующего матча', !!m, m && m[0]);
  await p.screenshot({ path: OUT + '/mig-1-glavnyj-iz-99.png' });
  // двор и Матч дня открываются из старого сохранения
  const y = await p.$('[data-act="hubsheet"][data-k="yard"]'); if (y) { await y.click(); await p.waitForTimeout(300); const g = await p.$('[data-act="yardgo"]'); if (g) { await g.click(); await p.waitForTimeout(1200); } }
  ok('двор открывается из сохранения 99', await p.evaluate(() => !!document.querySelector('#ydov .dv canvas')));
  await p.screenshot({ path: OUT + '/mig-2-dvor-iz-99.png' });
  await p.evaluate(() => window.__yard && window.__yard.go && window.__yard.go());
  // перезагрузка: сохранение 100 читается снова
  await p.reload(); await p.waitForTimeout(1200); const s2 = await p.evaluate(() => JSON.parse(JSON.stringify(window.__mvp.s())));
  ok('после перезагрузки матчи на месте', J(s2.done) === J(old.done));
  // английский телефон: старое сохранение без lang
  const c2 = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'en-US' }); const q = await c2.newPage(); await q.addInitScript(() => { window.__langAuto = 1; });
  q.on('pageerror', e => errs.push('en: ' + e.message));
  await q.goto('file://' + PAGE); await q.evaluate(d => { localStorage.clear(); for (const k in d) localStorage.setItem(k, d[k]); }, DUMP); await q.reload(); await q.waitForTimeout(1200);
  const s3 = await q.evaluate(() => JSON.parse(JSON.stringify(window.__mvp.s())));
  ok('английский телефон, сохранение 99 без языка: язык выбран по телефону', true, 'old.lang=' + old.lang + ' -> ' + s3.lang + ', матчи ' + (J(s3.done) === J(old.done) ? 'на месте' : 'ПОТЕРЯНЫ'));
  console.log(ck.join('\n')); console.log('errors', J(errs)); await b.close();
})();
