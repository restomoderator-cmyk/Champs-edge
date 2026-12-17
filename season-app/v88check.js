// Проверка версии 88: node v88check.js
// Сцены «перед матчем» идут после предыдущего матча, «Играть» ведёт на лёд; замер чтения сцен; доли бросков в журнале; третий уровень «лучшая пятёрка»; живые картинки вместо текста.
const { chromium } = require('playwright'); const D = __dirname;
(async () => {
  const b = await chromium.launch(); const errs = []; const checks = []; const ck = (n, ok, d) => checks.push([ok, n, d]);
  const open = async (n, extra, scenes) => {
    const c = await b.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true });
    await c.addInitScript(([n, extra, scenes]) => {
      if (scenes) window.__scenes = true;
      // 17 декабря: сохранение подкладываем один раз на вкладку. Раньше после перезагрузки браузер иногда ещё не успевал отдать сохранение, и проверка затирала его начальным: каждый третий прогон падал
      const first = !sessionStorage.getItem('v88seed'); sessionStorage.setItem('v88seed', '1');
      if (first && !localStorage.getItem('ce-season-mvp-3')) {
        const d = {}, st = {}; for (let i = 1; i <= n; i++) { d[i] = true; st[i] = 2; }
        localStorage.setItem('ce-season-mvp-3', JSON.stringify(Object.assign({ v20: 1, la: 1, done: d, stars: st, values: ['Смелость', 'Упорство', 'Честность'], taught: true, role: 'F', name: 'Т', tips: { prolog: 1 }, sc: {}, calmN: 3, life: { 1: 'later' }, fix: true, reset: { g: 'Движение', w: 'Здесь' } }, extra || {})));
      }
    }, [n, extra, scenes]);
    const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + D + '/test-next.html'); await p.waitForTimeout(700); return p;
  };
  const logText = (p) => p.evaluate(() => JSON.stringify(window.__mvp.log()));
  const step = async (p) => {
    const hd = await p.$('.hdoor'); if (hd) return hd.click({ timeout: 800 }).catch(() => {});
    // 17 декабря: карточка-приглашение к фишке («БУЛЛИТЫ НА СПОР», «ПЛАНШЕТ»): идём «ПОТОМ. НА ЛЁД», иначе проверка уходила в гости к фишке и результат зависел от случая
    const sk5 = await p.$('button[data-skip5]'); if (sk5) return sk5.click({ timeout: 800 }).catch(() => {});
    // 17 декабря: решение перед матчем и экран «ТЫ ВЫБРАЛ» теперь идут с картинкой сцены (#scn) и кнопками под ней.
    // На таком экране сначала вариант или «ДАЛЬШЕ»; в настоящей сцене нажатие на картинку листает реплики (кнопка там только «пропустить», её не трогаем)
    const sc = await p.$('#scn');
    if (sc) { const op = await p.$$('button.opt:not([disabled]), button[data-act="decided"]'); if (op.length) return op[0].click({ timeout: 800 }).catch(() => {}); return sc.click({ timeout: 800 }).catch(() => {}); }
    let bs = await p.$$('button.btn:not([disabled]):not(.btn--ghost)'); if (!bs.length) bs = await p.$$('button.opt:not([disabled])');
    if (bs.length) return bs[0].click({ timeout: 800 }).catch(() => {});
  };
  const onIce = (p) => p.evaluate(() => { const r = document.getElementById('rink'); return !!window.__mvp.g() && !!r && r.offsetParent !== null; });
  const toIce = async (p) => { let scn = false; for (let i = 0; i < 70; i++) { if (await onIce(p)) break; if (await p.$('#scn') && !(await p.$('button.opt')) && !(await p.$('button[data-act="decided"]'))) scn = true; /* сцена без вариантов и без «ДАЛЬШЕ»: это сцена, а не решение */ await step(p); await p.waitForTimeout(160); } return scn; };
  const win = async (p, you, riv) => {
    await p.evaluate(([you, riv]) => { const g = window.__mvp.g(); g.pause = 0; g.pauseText = null; g.calm = null; g.tipQ = []; g.you = you; g.riv = riv; g.seg = 2; g.t = g.segLen - 0.05; g.shots = 4; g.breathShots = 3; g.hotShots = 1; g.puck = { s: 'wait' }; }, [you, riv]);
    for (let i = 0; i < 60; i++) { if (!(await onIce(p))) break; await p.evaluate(() => { const g = window.__mvp.g(); if (g && g.pause > 0) g.pause = Math.min(g.pause, 0.1); }); await p.waitForTimeout(150); }
  };

  // 1. «Играть» ведёт на лёд, сцена следующего матча идёт после этого матча
  let p = await open(3, {}, true);
  let scn = await toIce(p);
  ck('матч 4: «Играть» привело на лёд без сцены', (await onIce(p)) && !scn, 'сцена=' + scn);
  let lg = await logText(p);
  ck('непоказанная сцена перед матчем ушла в «Историю» и записана в журнал', /scene_late/.test(lg), '');
  await win(p, 3, 1);
  for (let i = 0; i < 160; i++) { if (await p.$('.hdoor')) break; await step(p); await p.waitForTimeout(140); }
  lg = await logText(p);
  if (process.env.DBG) console.log((lg.match(/\{[^{}]*scene[^{}]*(\{[^{}]*\})?[^{}]*\}/g) || []).join('\n'));
  ck('после матча 4 показана сцена матча 5', /"e":"scene","k":"5a"/.test(lg), (lg.match(/"k":"\d+[abcdp]"/g) || []).join(' '));
  ck('замер чтения: в журнале секунды по репликам и число знаков', /scene_read/.test(lg) && /"ms":\[/.test(lg) && /"ch":\[/.test(lg), '');
  ck('в конце матча записаны доли бросков: в фокусе и с горячей головой', /"fShare":0\.75/.test(lg) && /"hShare":0\.25/.test(lg), (lg.match(/"fShare":[0-9.]+,"hShare":[0-9.]+/) || [''])[0]);
  scn = await toIce(p);
  ck('матч 5: сцена уже показана, «Играть» сразу ведёт на лёд', (await onIce(p)) && !scn, 'сцена=' + scn);

  // 2. третий уровень: первое звено обыграно с разницей 4, Дед зовёт против лучшей пятёрки
  p = await open(5, { mode: { id: 6, k: 'hard', lv: 2 } }, false);
  await toIce(p);
  let cap = await p.evaluate(() => document.body.innerText); ck('на льду объявлено: первое звено', /1-Е ЗВЕНО/.test(cap), '');
  await win(p, 5, 0); let s = await p.evaluate(() => { const s = window.__mvp.s(); return { offer: s.offer, s4: s.s4, rep: s.rep }; });
  ck('победа над первым звеном в 4 шайбы: предложение третьего уровня', !!s.offer && s.offer.lv === 3 && s.offer.k === 'hard', JSON.stringify(s.offer));
  const saved = await p.waitForFunction(() => /"offer":\{/.test(localStorage.getItem('ce-season-mvp-3') || ''), null, { timeout: 5000 }).then(() => true, () => false); /* 17 декабря: ждём, пока предложение попадёт в сохранение, и даём браузеру полсекунды записать его на диск: при загруженной машине перезагрузка иногда поднимала старое сохранение */ await p.waitForTimeout(600);
  await p.addInitScript(() => { window.__scenes = true; }); await p.reload(); await p.waitForTimeout(700);
  if (process.env.DBG) console.log(await p.evaluate(() => { const s = window.__mvp.s(); return JSON.stringify({ done: Object.keys(s.done), offer: s.offer, mode: s.mode, lp: s.lp, keep: s.keep, was: s.modeWas }); }));
  let txt = '';
  const trace = []; for (let i = 0; i < 80; i++) { txt = await p.evaluate(() => document.body.innerText); trace.push(txt.replace(/\s+/g, ' ').slice(0, 46) + (await p.$('#scn') ? ' [сцена]' : '')); if (await p.$('[data-act="offer"]')) break; if (await onIce(p)) break; await step(p); await p.waitForTimeout(160); }
  ck('Дед вслух зовёт против лучшей пятёрки', /лучшей пятёрки/.test(txt) && /Никто не подкручивает/.test(txt), 'в сохранении: ' + saved + ' | шаги: ' + trace.filter((t, i) => t !== trace[i - 1]).join(' > '));
  const yes = await p.$('[data-act="offer"][data-v="yes"]'); if (yes) await yes.click();
  await toIce(p);
  cap = await p.evaluate(() => document.body.innerText); s = await p.evaluate(() => window.__mvp.s().mode);
  ck('на льду объявлено: лучшая пятёрка, уровень 3', /ЛУЧШАЯ ПЯТЁРКА/.test(cap) && !!s && s.lv === 3, JSON.stringify(s));
  await win(p, 1, 3); txt = '';
  for (let i = 0; i < 20; i++) { txt = await p.evaluate(() => document.body.textContent); if (/пятёрка оказалась сильнее/.test(txt)) break; await p.waitForTimeout(150); }
  ck('проигрыш лучшей пятёрке: игра честно говорит, четвёртая звезда ждёт', /Их лучшая пятёрка оказалась сильнее/.test(txt), txt.slice(0, 100).replace(/\n/g, ' '));

  // 3. победа над первым звеном с малой разницей: по-прежнему уговор на каждый матч
  p = await open(5, { mode: { id: 6, k: 'hard', lv: 2 } }, false);
  await toIce(p); await win(p, 2, 1); s = await p.evaluate(() => window.__mvp.s().offer);
  ck('победа над первым звеном в одну шайбу: уговор на каждый матч, как раньше', !!s && s.lv === 2 && s.keep === 1, JSON.stringify(s));

  // 4. живые картинки
  p = await open(5, {}, false);
  await toIce(p);
  await p.evaluate(() => { const g = window.__mvp.g(); g.pause = 0; g.pauseText = null; g.tipQ = []; g.tip = { a: 'ГОЛОВА ПАРТНЁРА', b: 'x', t: 9 }; }); await p.waitForTimeout(700);
  // 17 декабря: в обычном матче (уроки пройдены) подсказка на льду стала узкой плашкой: заголовок и одна короткая строка, без картинки (.coach--low canvas скрыт).
  // Сама живая картинка осталась (уроки, экраны-подсказки): здесь она проверяется с временно снятым скрытием.
  const pic = () => p.evaluate(() => { const c = document.querySelector('.coach canvas[data-show]'); if (!c) return null; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 200 && d[i + 1] > 220) n++; return { k: c.getAttribute('data-show'), ice: n, seen: getComputedStyle(c).display !== 'none', text: document.querySelector('.coach p').textContent }; });
  let r = await pic();
  ck('подсказка на льду в матче: плашка с одной короткой строкой, без картинки', !!r && r.k === 'mate' && !r.seen && r.text.length < 70, JSON.stringify(r));
  await p.addStyleTag({ content: '.coach--low canvas { display: block !important; }' }); await p.evaluate(() => { const g = window.__mvp.g(); g.pause = 0; g.tip = { a: 'ГОЛОВА ПАРТНЁРА', b: 'x', t: 9 }; }); await p.waitForTimeout(700); r = await pic();
  ck('живая картинка подсказки рисуется (скрытие снято для проверки)', !!r && r.k === 'mate' && r.seen && r.ice > 500 && r.text.length < 70, JSON.stringify(r));
  const grab = () => p.evaluate(() => { const c = document.querySelector('.coach canvas[data-show]'); return c ? c.toDataURL() : ''; });
  const a1 = await grab(); await p.waitForTimeout(900); const a2 = await grab();
  ck('картинка движется', !!a1 && a1 !== a2, '');
  ck('ошибок в игре нет', errs.length === 0, errs.join(' | '));
  let bad = 0; checks.forEach(c => { console.log((c[0] ? 'ok   ' : 'FAIL ') + c[1] + (c[0] ? '' : ' :: ' + c[2])); if (!c[0]) bad++; });
  console.log(bad ? 'FAIL: ' + bad : 'PASS: версия 88 (' + checks.length + ' проверок)'); await b.close(); process.exit(bad ? 1 : 0);
})();
