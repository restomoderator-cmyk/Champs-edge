// Снимки страницы ожидания v6: RU и EN, телефон 390x844 (целиком и первый экран) и компьютер 1280x800.
// node tools/shots-v6.js   Заодно проверяет: нет горизонтальной прокрутки, петля играет, форма на месте.
const { chromium } = require('playwright'); const path = require('path');
const ROOT = path.join(__dirname, '..'), OUT = path.join(__dirname, 'shots-v6');
(async () => {
  const b = await chromium.launch();
  for (const l of ['ru', 'en']) for (const [w, h, dpr, name] of [[390, 844, 2, 'telefon'], [1280, 800, 1, 'komp'], [360, 640, 2, 'telefon-360']]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: w < 500, locale: l === 'en' ? 'en-US' : 'ru-RU' });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('requestfailed', r => errs.push('нет файла ' + r.url().split('/').pop()));
    await p.goto('file://' + ROOT + '/index.html?lang=' + l); await p.waitForTimeout(1800);
    const r = await p.evaluate(() => { const v = document.getElementById('loop'), f = document.getElementById('signup').getBoundingClientRect(), g = document.querySelector('.gift').getBoundingClientRect(), d = document.documentElement;
      return { scrollX: d.scrollWidth > d.clientWidth, t: +v.currentTime.toFixed(2), paused: v.paused, on: v.classList.contains('on'), src: v.currentSrc.split('/').pop(), formTop: Math.round(f.top + scrollY), giftTop: Math.round(g.top + scrollY), dash: document.body.innerText.indexOf('\u2014') >= 0 }; });
    await p.waitForTimeout(700); const t2 = await p.evaluate(() => document.getElementById('loop').currentTime);
    console.log(l, name, JSON.stringify(r), 'петля идёт:', t2 !== r.t, errs.length ? 'ОШИБКИ ' + errs.join('; ') : '');
    await p.screenshot({ path: path.join(OUT, l + '-' + name + '-pervyj-ekran.png') });
    await p.screenshot({ path: path.join(OUT, l + '-' + name + '-celikom.png'), fullPage: true });
    await c.close();
  }
  // меньше движения: ролик не грузится, остаётся кадр
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, reducedMotion: 'reduce' }); const p = await c.newPage();
  await p.goto('file://' + ROOT + '/index.html?lang=ru'); await p.waitForTimeout(900);
  console.log('меньше движения: ролик', await p.evaluate(() => document.getElementById('loop').currentSrc || 'не загружен'));
  await p.screenshot({ path: path.join(OUT, 'ru-telefon-menshe-dvizheniya.png') }); await c.close();
  await b.close();
})();
