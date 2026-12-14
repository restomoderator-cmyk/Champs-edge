// Проверка и снимки живого двора (песочница minigames/dvor.html). Запуск из season-app: node minigames/dvorcheck.js <папка для снимков> [ширина] [высота]
// Снимает утро, день, вечер, ночь, «всё закрыто», «всё открыто», английский. Проверяет: нет ошибок, места и ребята не меньше 44 px,
// подписи не вылезают за картинку и не налезают друг на друга, места открываются по правилам, закрытое не уводит со страницы.
const { chromium } = require('playwright'); const path = require('path');
const SH = process.argv[2] || '/tmp/dvor-shots', VW = +process.argv[3] || 390, VH = +process.argv[4] || 844; require('fs').mkdirSync(SH, { recursive: true });
const URL = 'file://' + path.join(__dirname, 'dvor.html'); const bad = []; const fail = m => { bad.push(m); console.log('  ПЛОХО', m); };
const WANT = [[], ['air', 'quiz'], ['air', 'quiz', 'slalom'], ['rekord', 'r3', 'air', 'quiz', 'slalom']];
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 2, hasTouch: true });
  const p = await c.newPage(); p.on('pageerror', e => fail('ошибка страницы: ' + e.message)); p.on('console', m => { if (m.type() === 'error' && /dvor\.html/.test(p.url())) fail('консоль: ' + m.text()); });
  const open = async q => { await p.goto(URL + '?stay=1&' + q); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500); };
  const geom = n => p.evaluate(() => { const q = e => { const g = e.getBoundingClientRect(); return [g.left, g.top, g.right, g.bottom].map(v => Math.round(v * 10) / 10); }; const de = document.documentElement;
    return { sw: de.scrollWidth, sh: de.scrollHeight, iw: innerWidth, ih: innerHeight, root: q(document.querySelector('.dv')),
      hit: [...document.querySelectorAll('.dv button')].map(e => [e.getAttribute('data-place') || e.getAttribute('data-kid') || 'dog', q(e)]),
      lb: [...document.querySelectorAll('.dv-lb')].map(e => [e.parentNode.getAttribute('data-place'), q(e)]), ctl: [...document.querySelectorAll('.grid button, #lang')].map(e => [e.textContent.slice(0, 12), q(e)]) }; });
  const check = async n => { const g = await geom(); const R = g.root;
    if (g.sw > g.iw) fail(n + ': горизонтальная прокрутка'); if (g.sh > g.ih && g.ih >= 800) fail(n + ': страница выше экрана ' + g.sh + '>' + g.ih);
    g.hit.concat(g.ctl).forEach(h => { const w = h[1][2] - h[1][0], hh = h[1][3] - h[1][1]; if (w < 43.9 || hh < 43.9) fail(n + ': мало для пальца ' + h[0] + ' ' + w.toFixed(0) + 'x' + hh.toFixed(0)); });
    g.lb.forEach(l => { if (l[1][0] < R[0] - 0.5 || l[1][2] > R[2] + 0.5 || l[1][1] < R[1] || l[1][3] > R[3]) fail(n + ': подпись за краем ' + l[0] + ' ' + l[1]); });
    for (let i = 0; i < g.lb.length; i++) for (let j = i + 1; j < g.lb.length; j++) { const a = g.lb[i][1], q = g.lb[j][1]; if (a[0] < q[2] && q[0] < a[2] && a[1] < q[3] && q[1] < a[3]) fail(n + ': подписи налезли ' + g.lb[i][0] + ' и ' + g.lb[j][0]); }
    return g; };
  const shot = async n => { await check(n); await p.screenshot({ path: SH + '/' + n + '-' + VW + 'x' + VH + '.png' }); console.log('снимок', n); };
  for (const t of ['morning', 'day', 'evening', 'night']) { await open('tod=' + t + '&prog=2'); await shot('1-' + t); }
  await open('tod=day&prog=0'); await shot('2-vse-zakryto'); await open('tod=day&prog=3'); await shot('3-vse-otkryto');
  await open('tod=night&prog=0'); await shot('4-noch-zakryto'); await open('tod=evening&prog=3&lang=en'); await shot('5-en-vecher-otkryto'); await open('tod=day&prog=0&lang=en'); await shot('6-en-zakryto');
  // правила открытия
  for (let i = 0; i < 4; i++) { await open('tod=day&prog=' + i); const o = await p.evaluate(() => window.__sandbox.run.state().open.sort().join()); if (o !== WANT[i].slice().sort().join()) fail('состояние ' + i + ': открыто ' + o); else console.log('открытие', i, 'верно:', o || 'ничего'); }
  // нажатия: закрытое место говорит фразу и не уводит; открытое зовёт свою ссылку; ребёнок и собака говорят
  await open('tod=day&prog=1');
  await p.click('[data-place="slalom"]', { position: { x: 150, y: 20 } }); let L = await p.evaluate(() => [window.__last, document.querySelector('.dv-say').hidden, document.querySelector('.dv-say').textContent]);
  if (L[0].open || L[1] || !/Пруд/.test(L[2])) fail('закрытый слалом: ' + JSON.stringify(L)); else console.log('закрытый слалом:', L[2]);
  await shot('7-fraza-zamok');
  await p.click('[data-place="air"]', { position: { x: 60, y: 60 } }); L = await p.evaluate(() => window.__last); if (!L.open || L.href !== 'air2.html') fail('аэрохоккей: ' + JSON.stringify(L)); else console.log('открытое место ведёт на', L.href);
  for (const k of ['sht', 'val', 'bel', 'knp']) { await p.click('[data-kid="' + k + '"]'); await p.waitForTimeout(250); const s = await p.evaluate(() => { const e = document.querySelector('.dv-say'), g = e.getBoundingClientRect(), r = document.querySelector('.dv').getBoundingClientRect(); return [e.hidden, e.textContent, g.left >= r.left && g.right <= r.right && g.top >= r.top]; });
    if (s[0] || !s[2]) fail('фраза ' + k + ': ' + JSON.stringify(s)); else console.log('фраза', k + ':', s[1]); if (k === 'sht' || k === 'knp') await shot('8-fraza-' + k); }
  const hrefs = await p.evaluate(() => window.__dvor.places.map(q => q.id + ' -> ' + q.href)); console.log('ссылки:', hrefs.join(', '));
  // без параметра stay открытое место действительно уходит по ссылке
  await p.goto(URL + '?tod=day&prog=3'); await p.waitForTimeout(300); await p.click('[data-place="quiz"]', { position: { x: 40, y: 20 } }).catch(() => {}); await p.waitForTimeout(400); if (!/quiz\.html$/.test(p.url())) fail('переход по ссылке: ' + p.url()); else console.log('переход:', p.url().split('/').pop());
  // собака: дождаться, пока выбежит, и нажать
  await open('tod=evening&prog=3'); await p.waitForFunction(() => { const d = window.__sandbox.run.state().dog; return d.x > 60 && d.x < 260; }, null, { timeout: 15000 }); await p.click('[data-dog]', { force: true }); await p.waitForTimeout(200);
  const ds = await p.evaluate(() => document.querySelector('.dv-say').textContent); if (!/Гав|гав/.test(ds)) fail('собака молчит: ' + ds); else console.log('собака:', ds); await shot('9-sobaka');
  await b.close(); console.log(bad.length ? 'ИТОГ: ПЛОХО ' + bad.length : 'ИТОГ: ВСЁ ХОРОШО'); process.exit(bad.length ? 1 : 0);
})();
