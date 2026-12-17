// Снимки страницы ожидания v8: RU и EN, телефон 390x844 и 360x640, компьютер 1280x800, 1440x900, 1920x1080 и узкие 900, 1024.
// node tools/shots-v8.js [папка]   По умолчанию снимки идут в tools/shots-v8. Заодно проверяет: нет горизонтальной прокрутки, нет длинного тире,
// колонки на компьютере не налезают друг на друга, предпоказ игры скрыт.
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const ROOT = path.join(__dirname, '..'), OUT = path.resolve(process.argv[2] || path.join(__dirname, 'shots-v8'));
const VIDY = [[390, 844, 2, 'telefon'], [360, 640, 2, 'telefon-360'], [1280, 800, 1, 'komp-1280'], [1440, 900, 1, 'komp-1440'], [1920, 1080, 1, 'komp-1920'], [900, 700, 1, 'komp-900'], [1024, 768, 1, 'komp-1024']];
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  for (const l of ['ru', 'en']) for (const [w, h, dpr, name] of VIDY) {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: w < 500, locale: l === 'en' ? 'en-US' : 'ru-RU' });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('requestfailed', r => errs.push('нет файла ' + r.url().split('/').pop()));
    await p.goto('file://' + ROOT + '/index.html?lang=' + l); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
    const r = await p.evaluate(() => { const d = document.documentElement, q = s => { const e = document.querySelector(s), b = e.getBoundingClientRect(); return { l: Math.round(b.left), t: Math.round(b.top + scrollY), r: Math.round(b.right), b: Math.round(b.bottom + scrollY) }; };
      const o = { vys: d.scrollHeight, prokrutkaVbok: d.scrollWidth > d.clientWidth, tire: document.body.innerText.indexOf('\u2014') >= 0, igraSkryta: getComputedStyle(document.querySelector('.play')).display === 'none',
        head: q('.hero__head'), duo: q('.duo'), form: q('#signup'), chan: q('#channels'), knopka: q('.signup__go'), foot: q('.foot') };
      const t = document.querySelector('.hero__title'); o.zagolovokVlez = t.scrollWidth <= t.clientWidth + 1;
      let ww = 0; document.querySelectorAll('.hero__w').forEach(e => { if (e.offsetParent) ww = Math.max(ww, e.scrollWidth - e.clientWidth); }); o.slovoVylezlo = ww;
      return o; });
    const dvaStolbca = r.form.l >= r.head.r;
    const nalozh = dvaStolbca ? (r.duo.r > r.form.l || r.chan.r > r.form.l || r.duo.t < r.head.b || r.chan.t < r.duo.b) : (r.duo.t < r.head.b || r.form.t < r.duo.b || r.chan.t < r.form.b);
    console.log(l, name, JSON.stringify(r), dvaStolbca ? 'два столбца' : 'один столбец', 'наложения:', nalozh, errs.length ? 'ОШИБКИ ' + errs.join('; ') : '');
    await p.screenshot({ path: path.join(OUT, 'v8-' + l + '-' + name + '-pervyj-ekran.png') });
    await p.screenshot({ path: path.join(OUT, 'v8-' + l + '-' + name + '-celikom.png'), fullPage: true });
    await c.close();
  }
  await b.close();
})();
