// Снимки тестерской сборки: NODE_PATH=/opt/node-tools/node_modules node tools/vykladka/shots_tester.js <страница> <папка> (390x844 и 360x640: главный, двор, 3 на 3, Матч дня, английский)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const PAGE = path.resolve(process.argv[2]), OUT = path.resolve(process.argv[3]); fs.mkdirSync(OUT, { recursive: true });
const SAVE = (n, extra) => { const d = {}, st = {}; for (let i = 1; i <= n; i++) { d[i] = true; st[i] = 2; } return Object.assign({ v20: 1, la: 1, sound: false, done: d, stars: st, role: 'F', num: '9', values: ['Смелость', 'Упорство', 'Радость игры'], core: true, taught: true, celeAsk: 1, trust: 2, room: 2, rep: 1, form: 1, tips: { air: 1, duel5: 1 } }, extra || {}); };
(async () => {
  const b = await chromium.launch(); const errs = []; const report = [];
  const open = async (vp, save, locale) => { const c = await b.newContext({ viewport: vp, hasTouch: true, deviceScaleFactor: 1, locale: locale || 'ru-RU' });
    const p = await c.newPage(); if (locale) await p.addInitScript(() => { window.__langAuto = 1; }); p.on('pageerror', e => errs.push(vp.width + ': ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(vp.width + ' console: ' + m.text()); });
    await p.route('https://api.open-meteo.com/**', r => r.abort());
    await p.goto('file://' + PAGE); await p.evaluate(s => { localStorage.clear(); if (s) localStorage.setItem('ce-season-mvp-3', JSON.stringify(s)); }, save); await p.reload(); await p.waitForTimeout(1200); return p; };
  const act = (p, a, k) => p.evaluate(([a, k]) => { const e = document.createElement('button'); e.setAttribute('data-act', a); if (k) e.setAttribute('data-k', k); e.style.display = 'none'; document.getElementById('app').appendChild(e); e.click(); }, [a, k || '']);
  const closePanel = async (p) => { for (let i = 0; i < 3; i++) { const all = await p.$$('.dv .dv-dim button'); if (!all.length) break; await all[all.length - 1].click(); await p.waitForTimeout(300); } };
  const over = p => p.evaluate(() => { const W = innerWidth; return document.documentElement.scrollWidth > W + 1; });
  const shot = async (p, n) => { await p.screenshot({ path: OUT + '/' + n + '.png' }); report.push(n + (await over(p) ? ' ГОРИЗОНТАЛЬНАЯ ПРОКРУТКА' : '')); };
  for (const vp of [{ width: 390, height: 844 }, { width: 360, height: 640 }]) {
    const w = vp.width + 'x' + vp.height; const full = SAVE(20, { night: 1, coldRow: 3, yard: { dv: { geo: 'no' } } });
    // новый игрок
    let p = await open(vp, null); await shot(p, w + '-0-pervyj-zapusk'); await p.context().close();
    // главный экран
    p = await open(vp, full); await shot(p, w + '-1-glavnyj');
    // двор
    await p.click('[data-act="hubsheet"][data-k="yard"]'); await p.waitForTimeout(300); await shot(p, w + '-2-shtorka-dvor');
    await p.click('[data-act="yardgo"]'); await p.waitForTimeout(1200); await closePanel(p); await shot(p, w + '-3-dvor');
    // 3 на 3
    await p.evaluate(() => window.__yard.play('r3')); await p.waitForTimeout(900); await shot(p, w + '-4-3na3-pered');
    for (let i = 0; i < 2; i++) { const g = await p.$('#ydov [data-r3="go"]'); if (g) { await g.click(); await p.waitForTimeout(1500); } }
    await shot(p, w + '-5-3na3-katok'); await p.context().close();
    // Матч дня
    p = await open(vp, full); await act(p, 'daily'); await p.waitForTimeout(500); await shot(p, w + '-6-match-dnya-plan');
    await p.evaluate(() => { window.__dayBot = 'avg'; }); await act(p, 'dailygo'); await p.waitForSelector('#dnov canvas'); await p.waitForTimeout(900); await shot(p, w + '-7-match-dnya-slalom'); await p.context().close();
    // английский по настройке телефона (сохранение без lang, локаль en-US)
    p = await open(vp, Object.assign({}, full), 'en-US'); await shot(p, w + '-8-en-glavnyj');
    await p.click('[data-act="hubsheet"][data-k="yard"]'); await p.waitForTimeout(300); await p.click('[data-act="yardgo"]'); await p.waitForTimeout(1200); await closePanel(p); await shot(p, w + '-9-en-dvor');
    const ru = await p.evaluate(() => (document.body.innerText.match(/[А-Яа-яЁё]+/g) || []).slice(0, 10)); report.push(w + ' en: русские слова на экране двора: ' + JSON.stringify(ru));
    await p.context().close();
    p = await open(vp, null, 'en-US'); await shot(p, w + '-10-en-pervyj-zapusk');
    const ru2 = await p.evaluate(() => (document.body.innerText.match(/[А-Яа-яЁё]+/g) || []).slice(0, 10)); report.push(w + ' en первый запуск: русские слова: ' + JSON.stringify(ru2)); await p.context().close();
  }
  console.log(report.join('\n')); console.log('errors', JSON.stringify(errs)); await b.close();
})();
