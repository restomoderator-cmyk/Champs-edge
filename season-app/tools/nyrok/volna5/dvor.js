// Волна 5: снимок двора со строкой кнопок (для листа «было и стало»). DIR=<сборка> OUT=<папка> [VIEWS=phone,small] [LANG=ru] [TAG=dvor] node dvor.js
const H = require('../volna4a/h.js');
(async () => { const br = await H.chromium.launch();
  for (const key of (process.env.VIEWS || 'phone,small').split(',')) { const T = await H.open(br, { view: H.VIEWS[key], state: { lang: process.env.LANG || 'ru' } });
    await T.G(() => window.__yard.go()); await T.wait(900); await T.shot((process.env.TAG || 'dvor') + '-' + key); await T.close(); }
  await br.close(); })();
