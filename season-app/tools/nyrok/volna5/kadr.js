// Волна 5: кадр нырка в матче. DIR=<сборка> OUT=<папка> M=3,7 [VIEWS=phone,small,desk] [HANDS=0|1] [LANG=ru] [GEAR=s1,g2] [CORE=1 кнопка «Характер» на экране] [HEAT=0.7] [ARENA=ded] [TAG=имя] node kadr.js
const H = require('../volna4a/h.js');
(async () => { const br = await H.chromium.launch();
  for (const key of (process.env.VIEWS || 'phone').split(',')) for (const m of (process.env.M || '3').split(',').map(Number)) { const gear = process.env.GEAR ? process.env.GEAR.split(',') : null;
    const T = await H.open(br, { view: H.VIEWS[key], state: { lang: process.env.LANG || 'ru', dvHands: +(process.env.HANDS || 0) } });
    if (process.env.HBYAW) await T.G(v => window.__dive.opt('hbYaw', v), +process.env.HBYAW);
    if (gear) await T.G(g => window.__dv6 && window.__dv6.force(g[0], g[1]), gear);
    await T.start(m); if (process.env.ARENA) await T.G(a => { window.__mvp.g().pl2Ar = a; }, process.env.ARENA); if (process.env.HBYAW) await T.G(v => window.__dive.opt('hbYaw', v), +process.env.HBYAW); await T.freeze(); if (process.env.HEAT) await T.G(h => { window.__mvp.g().heat = h; }, +process.env.HEAT);
    if (process.env.CORE === '1') await T.G(() => { const g = window.__mvp.g(); g.core = 1; g.coreT = 0; });
    await T.aim(+(process.env.DX || 10), 200); await T.deep(); await T.wait(+(process.env.HOLD || 700));
    const info = await T.G(() => ({ bl: window.__dive.bl(), err: window.__dive.err(), w5: window.__dive.w5 ? window.__dive.w5() : null }));
    const n = (process.env.TAG || 'kadr') + '-' + key + '-m' + m; await T.shot(n); console.log(n, JSON.stringify(info).slice(0, 500), T.errs.slice(0, 2)); await T.allUp(); await T.close(); }
  await br.close(); })();
