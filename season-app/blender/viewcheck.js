// Проверка просмотрщика моделей в настоящем Chromium (Playwright): 390x844, каждая сцена, время кадра, ошибки страницы.
// Запуск: node viewcheck.js [папка для снимков]
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2] || path.join(__dirname, '_work', 'viewer-shots');
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errs = [];
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await page.goto('file://' + path.join(__dirname, 'viewer.html') + '?sync=1');
  await page.waitForFunction(() => window.__stats && window.__stats.frames > 20, null, { timeout: 30000 });
  const scenes = await page.evaluate(() => window.BL3D_INDEX.filter(r => r.kind === 'arena' || r.kind === 'yard').map(r => r.key));
  const rows = [];
  let bad = 0;
  for (const sc of scenes) {
    await page.evaluate(k => { const b = [...document.querySelectorAll('#scenes button')]; const i = window.BL3D_INDEX.filter(r => r.kind === 'arena').concat(window.BL3D_INDEX.filter(r => r.kind === 'yard')).findIndex(r => r.key === k); b[i].click(); }, sc);
    for (const mood of [0, 1]) {
      await page.evaluate(m => { document.querySelectorAll('#moods button')[m].click(); }, mood);
      await page.waitForTimeout(2600);
      const st = await page.evaluate(() => window.__stats);
      // картинка не пустая: на холсте много разных цветов
      const colors = await page.evaluate(() => { const c = document.getElementById('cv'), t = document.createElement('canvas'); t.width = 320; t.height = 470; const x = t.getContext('2d'); x.drawImage(c, 0, 0); const d = x.getImageData(0, 0, 320, 470).data, s = new Set(); for (let i = 0; i < d.length; i += 4 * 7) s.add(d[i] << 16 | d[i + 1] << 8 | d[i + 2]); return s.size; });
      const file = path.join(out, sc + (mood ? '-gol' : '') + '.png');
      await page.locator('#cv').screenshot({ path: file });
      if (mood === 0) await page.screenshot({ path: path.join(out, sc + '-stranica.png') });
      const ok = st.scene === sc && colors > 12 && st.avg < 16;
      if (!ok) bad++;
      rows.push({ scene: sc, mood, avg: +st.avg.toFixed(2), worst: +st.worst.toFixed(1), fps: Math.round(st.fps), tris: st.tris, draws: st.draws, colors, ok });
    }
  }
  // поворот взгляда и позы рук
  await page.evaluate(() => { document.querySelectorAll('#scenes button')[0].click(); });
  const poses = await page.evaluate(() => [...document.querySelectorAll('#poses button')].map(b => b.textContent));
  for (let i = 0; i < poses.length; i++) {
    await page.evaluate(k => { document.querySelectorAll('#poses button')[k].click(); }, i);
    await page.waitForTimeout(500);
    await page.locator('#cv').screenshot({ path: path.join(out, 'ruki-' + i + '.png') });
  }
  await page.mouse.move(195, 300); await page.mouse.down(); await page.mouse.move(60, 280, { steps: 6 }); await page.mouse.up();
  await page.waitForTimeout(400);
  const yaw = await page.evaluate(() => window.__view.yaw);
  await page.locator('#cv').screenshot({ path: path.join(out, 'povorot.png') });
  if (!(Math.abs(yaw) > 0.3)) { bad++; errs.push('поворот пальцем не сработал: yaw ' + yaw); }
  await browser.close();
  console.table(rows);
  fs.writeFileSync(path.join(out, 'zamer.json'), JSON.stringify({ rows, errs, poses, yaw }, null, 1));
  if (errs.length) { console.log('ОШИБКИ СТРАНИЦЫ:\n' + errs.join('\n')); bad += errs.length; }
  console.log(bad ? 'ПРОСМОТРЩИК: НЕ ПРОШЛО ' + bad : 'ПРОСМОТРЩИК: ВСЁ В ПОРЯДКЕ');
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
