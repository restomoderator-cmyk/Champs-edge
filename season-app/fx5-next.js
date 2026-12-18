  // ===== волна 5: подсказки к фишкам, «сообщить о проблеме», ход теста, книга находок, свои звуки =====
  var VER5 = 100, F5 = { inner: false, ded: false }, OWNK = 'ce-season-own';
  function ft(k) { if (SIM) return; S.ft = S.ft || {}; if (!S.ft[k]) { S.ft[k] = 1; save(); } }
  function tip5(k, a, b) { if (!G || SIM || M.noHints) return; S.tips = S.tips || {}; if (S.tips[k]) return; S.tips[k] = 1; save(); G.tipQ.push({ a: a, b: b, t: Math.max(6, b.split(' ').length * 0.45), hold: 1 }); }
  function scr5() { return Math.round(window.innerWidth) + 'x' + Math.round(window.innerHeight); }

  // --- звуки: синтез, до работы звукорежиссёра ---
  function whoosh(dur, freq, vol) { var n = noise(dur, freq, vol); if (n) { try { n.g.gain.exponentialRampToValueAtTime(0.0001, n.a.currentTime + dur); n.s.start(); } catch (e) {} } }
  var SX = {
    inner: function () { beep([[98, 0.5, 'sine', 62], [74, 0.9, 'sine', 49]], 0.16); whoosh(1.6, 180, 0.03); },
    innerOut: function () { beep([[392, 0.12, 'sine'], [587, 0.12, 'sine'], [880, 0.5, 'sine']], 0.1); },
    lac: function () { beep([[700, 0.06, 'triangle', 1400], [1400, 0.16, 'triangle', 1900]], 0.08); },
    spin: function () { whoosh(0.45, 1400, 0.06); beep([[500, 0.1, 'sine', 900], [900, 0.1, 'sine', 500]], 0.07); },
    fake: function () { beep([[330, 0.05, 'square'], [220, 0.05, 'square']], 0.06); whoosh(0.25, 700, 0.05); },
    ded: function () { beep([[196, 0.16, 'triangle'], [165, 0.34, 'triangle']], 0.09); },
    dedOk: function () { beep([[262, 0.1, 'triangle'], [330, 0.1, 'triangle'], [392, 0.26, 'triangle']], 0.08); },
    night: function () { whoosh(2.4, 420, 0.035); beep([[659, 0.22, 'sine'], [494, 0.5, 'sine']], 0.06); },
    dShot: function () { beep([[520, 0.07, 'square', 140]], 0.06); whoosh(0.12, 2200, 0.04); },
    dSave: function () { beep([[180, 0.06, 'triangle'], [240, 0.14, 'triangle']], 0.09); },
    dGoal: function () { beep([[659, 0.06], [880, 0.06], [1319, 0.22]], 0.07); roar(0.35); },
    dEnd: function () { beep([[392, 0.1, 'triangle'], [523, 0.1, 'triangle'], [659, 0.1, 'triangle'], [784, 0.32, 'triangle']], 0.08); }
  };

  // --- во время матча: подсказки один раз, звуки сцен, учёт для хода теста ---
  function fx5Pre(dt) {
    var g = G; if (!g || SIM) return;
    S.pt = (S.pt || 0) + Math.min(dt || 0, 0.1);
    if (!g.f5 && (g.T || 0) > 0.3) { g.f5 = 1;
      if (g.night) { SX.night(); ft('night'); /* вводная карточка двора одна: её ставит nightGo */ }
      else if (g.rew) { ft('rew'); tip5('rew5', 'ПЕРЕМОТКА', 'Тот же момент матча, но голова холодная. Посмотри, что изменится. В таблицу это не идёт.'); }
      else { S.tt = S.tt || {}; var t = S.tt[M.id] = S.tt[M.id] || [0, 0, 0, 0, 0]; t[0]++; S.cur = M.id; S.lm = M.id; S.v = VER5; S.scr = scr5(); save(); } }
    if (!!g.inner !== F5.inner) { F5.inner = !!g.inner; if (g.inner) { SX.inner(); ft('inner'); } else SX.innerOut(); }
    if (!!g.dedSc !== F5.ded) { F5.ded = !!g.dedSc; if (g.dedSc) { SX.ded(); ft('ded'); } else SX.dedOk(); }
    if (g.dekeN && !g.dekeSnd) { g.dekeSnd = 1; ft('deke'); }
    if (g.pdN && !g.pdF) { g.pdF = 1; ft('pd'); tip5('pd5', 'ПАРТНЁР ИДЁТ ПО ТВОЕМУ РИСУНКУ', 'Он едет по линии с планшета, пока шайба у тебя. Отдай пас, когда он откроется.'); }
    if (!(S.tips && S.tips.deke5) && g.pause <= 0 && !g.tip && !g.tipQ.length && g.heat < 0.4 && dekeOn(g)) tip5('deke5', 'КОРОННЫЙ ФИНТ ГОТОВ', 'Внизу по центру кнопка ФИНТ. Нажми, когда голова холодная и фокус полный: так вратарю труднее всего. Один раз за период.');
  }
  function fx5Fin(g, r, m) {
    if (SIM || g.night || g.rew) return; S.tt = S.tt || {}; var t = S.tt[m.id] = S.tt[m.id] || [1, 0, 0, 0, 0];
    if (r.you > r.riv) { t[1]++; t[3] = 0; } else { t[2]++; t[3]++; t[4] = Math.max(t[4], t[3]); } S.cur = 0;
  }
  function fx5Result(g, r, m) {
    if (SIM) return ''; var h = '';
    if (REW && !(S.tips && S.tips.rewBtn)) { S.tips = S.tips || {}; S.tips.rewBtn = 1; h += '<p class="note">НОВОЕ: перемотка. Кнопка выше вернёт тебя в тот же момент матча, но с холодной головой. На счёт и таблицу это не влияет.</p>'; }
    return h + fbBox();
  }
  function fx5Home() { return ''; }

  function cloudNote() { return CL ? '<p class="note">Это тестовая копия. Ход игры без имени (матчи, счёт, события на льду, сообщения о проблемах) сохраняется в облаке этой страницы, чтобы ведущий видел ход теста. Своё слово, имя в игре, сильные качества и ответ про страх туда не уходят.</p>' + (CLST.slice(0, 2) === 'e:' ? '<p class="note">Облако сейчас не принимает записи (' + esc(CLST.slice(2)) + '). Ход теста пока хранится на этом телефоне.</p>' : '') : '<p class="note">Сейчас игра ничего никуда не отправляет.</p>'; }
  // --- «сообщить о проблеме»: только готовые варианты, без текста и контактов ---
  var FB5 = [['stuck', 'ЗАВИСЛО ИЛИ СЛОМАЛОСЬ'], ['lost', 'НЕПОНЯТНО, ЧТО ДЕЛАТЬ'], ['hard', 'СЛИШКОМ ТРУДНО'], ['easy', 'СЛИШКОМ ЛЕГКО'], ['bore', 'СКУЧНО'], ['other', 'ДРУГОЕ']];
  function fbName(k) { for (var i = 0; i < FB5.length; i++) if (FB5[i][0] === k) return FB5[i][1]; return 'ДРУГОЕ'; }
  function fbBox() { return '<div id="fb5" style="display:flex;flex-direction:column;gap:8px"><button class="btn btn--ghost" type="button" data-act="fbopen">СООБЩИТЬ О ПРОБЛЕМЕ</button></div>'; }
  function fbOpen() { var b = document.getElementById('fb5'); if (!b) return; b.innerHTML = hx('<p class="note">Что не так? Выбери один вариант. Запишутся только вариант, номер матча, версия игры и размер экрана.</p>' + FB5.map(function (f, i) { return '<button class="opt" type="button" data-act="fbpick" data-i="' + i + '" style="min-height:44px"><b>' + f[1] + '</b></button>'; }).join('')); }
  function fbPick(i) {
    var f = FB5[i] || FB5[5], m = S.cur || S.lm || 0; S.fb = S.fb || []; S.fb.push({ r: f[0], m: m, v: VER5, w: scr5(), t: Date.now() }); if (S.fb.length > 30) S.fb.shift();
    S.v = VER5; S.scr = scr5(); log(m, 'feedback', { r: f[0], v: VER5, w: scr5() }); save();
    var b = document.getElementById('fb5'); if (b) b.innerHTML = hx('<p class="note" style="color:#63c74d">Записано: «' + f[1] + '», матч ' + (m || 'не начат') + '. Спасибо, это помогает чинить игру.</p>');
  }

  // --- ход теста: сводка без имён, только номер устройства ---
  function sumOf(s, dev) {
    var dn = []; for (var k in (s.done || {})) if (s.done[k]) dn.push(+k);
    return { d: String(dev).replace(/^s3-/, ''), v: s.v || 0, sc: typeof s.scr === 'string' ? s.scr : '', ts: s.ts || 0, dn: dn, tt: s.tt || {}, pt: Math.round(s.pt || 0), cur: s.cur || 0, lm: s.lm || 0, ft: Object.keys(s.ft || {}), fb: (s.fb || []).slice(-12), nt: s.night ? 1 : 0, mc: s.mic === true ? 1 : 0 };
  }
  function repCode() { try { var o = sumOf(S, DEV); o.cl = CLST; return 'CE' + btoa(unescape(encodeURIComponent(JSON.stringify(o)))); } catch (e) { return ''; } }
  function repRead(c) { try { c = String(c).replace(/\s+/g, ''); if (c.slice(0, 2) !== 'CE') return null; var o = cleanState(JSON.parse(decodeURIComponent(escape(atob(c.slice(2))))), 0); return o && o.d && Array.isArray(o.dn) ? o : null; } catch (e) { return null; } }
  // --- версия 96: короткий код переноса прогресса (6 знаков) через облако страницы; длинный код остаётся ---
  var SHC = null, SHBUSY = 0, SHMSG = '', SHTX = {
    net: 'Нет связи. Попробуй позже или перенеси длинный код файлом или почтой.',
    none: 'Такого кода нет. Проверь буквы.',
    log: 'Это код журнала теста, он для разработчиков. Код прогресса на этом экране сверху.',
    cut: 'Код не подошёл: похоже, он скопирован не целиком. Telegram режет длинные сообщения, пересылай файлом или почтой, или возьми короткий код.',
    empty: 'Вставь код в поле.' };
  window.__shc = { code: function () { return codeOf(); }, rep: function () { return repCode(); }, cl: function () { return CLST; }, sh: function () { return SHC; } };
  function shValid() { return !!(SHC && SHC.ts === (S.ts || 0)); }
  function shGen() { var a = [], s = '', i; try { var u = new Uint32Array(6); crypto.getRandomValues(u); for (i = 0; i < 6; i++) a.push(u[i]); } catch (e) { for (i = 0; i < 6; i++) a.push(Math.floor(Math.random() * 1e9)); } for (i = 0; i < 6; i++) s += DABC[a[i] % 32]; return s; }
  function shWait(p) { return new Promise(function (ok, no) { var t = setTimeout(function () { no({ code: 'timeout' }); }, 10000); Promise.resolve(p).then(function (v) { clearTimeout(t); ok(v); }, function (e) { clearTimeout(t); no(e); }); }); }
  function shMake() {
    if (!CL || SHBUSY) return; SHBUSY = 1; SHMSG = ''; var c = codeOf(), ts = S.ts || 0, n = 0; saveCode();
    function fail(e) { SHBUSY = 0; cloudErr(e); SHMSG = SHTX.net; if (view === 'savecode') saveCode(); }
    (function next() { var k = shGen(); n++; shWait(CL.doc('season/x-' + k).get()).then(function (sn) {
      if (sn && sn.exists) { if (n < 6) return next(); return fail({ code: 'busy' }); }
      return shWait(CL.doc('season/x-' + k).set({ s: c, ts: Date.now(), v: VER5 })).then(function () { SHC = { c: k, ts: ts }; SHBUSY = 0; SHMSG = ''; log(0, 'short_code', { n: n }); if (view === 'savecode') saveCode(); }, fail);
    }, fail); })();
  }
  function shCopy() { var m = document.getElementById('shmsg'); if (!SHC) return; try { navigator.clipboard.writeText(SHC.c).then(function () { if (m) m.textContent = 'Скопировано: ' + SHC.c + '. Введи эти 6 знаков на другом телефоне.'; }, function () { if (m) m.textContent = 'Запиши код: ' + SHC.c; }); } catch (e) { if (m) m.textContent = 'Запиши код: ' + SHC.c; } }
  function codeTry(raw) {
    var c = String(raw || '').replace(/\s+/g, ''), k = c.toUpperCase(); SHMSG = '';
    if (!c) return saveCode(SHTX.empty);
    if (c.length === 6) {
      if (!/^[A-HJ-NP-Z2-9]{6}$/.test(k)) return saveCode(SHTX.none);
      if (!CL) return saveCode(SHTX.net);
      saveCode('Ищу код ' + k + '...');
      shWait(CL.doc('season/x-' + k).get()).then(function (sn) { var d = sn && sn.exists ? sn.data() : null; if (view !== 'savecode') return; if (!d || typeof d.s !== 'string') return saveCode(SHTX.none); if (codeLoad(d.s)) { log(0, 'short_restore', {}); return home(); } return saveCode(SHTX.none); }, function (e) { cloudErr(e); if (view === 'savecode') saveCode(SHTX.net); });
      return;
    }
    if (k.slice(0, 2) === 'CE') return saveCode(SHTX.log);
    if (codeLoad(c)) return home();
    return saveCode(SHTX.cut);
  }
  function ownGet() { try { return JSON.parse(localStorage.getItem(OWNK) || '{}') || {}; } catch (e) { return {}; } }
  var FTN = { deke: 'финт', pd: 'планшет', friend: 'экран «с другом»', duel: 'дуэль', code: 'вызов по коду', lab: 'экран финтов', night: 'двор', inner: 'внутренний лёд', ded: 'сцена Деда', rew: 'перемотка', book: 'книга' };
  function ownRow(o, i, mine) {
    var w = 0, l = 0, st = [], id, far = 0, t, dn = (o.dn || []).filter(function (x) { return x >= 1 && x <= 20; });
    for (id in (o.tt || {})) { t = o.tt[id] || []; w += +t[1] || 0; l += +t[2] || 0; if ((+t[4] || 0) >= 2) st.push('М' + id + ' ×' + t[4]); }
    dn.forEach(function (x) { if (x > far) far = x; });
    var idle = o.ts ? (Date.now() - o.ts) / 3600000 : 0, quit = o.cur ? 'вышел из матча ' + o.cur + ', не доиграв' : dn.length >= 20 ? 'прошёл до конца' : idle > 24 ? 'стоит перед матчем ' + (far + 1) + ' больше суток' : 'идёт дальше';
    var fb = (o.fb || []).map(function (f) { return 'М' + (f.m || 0) + ': ' + fbName(f.r).toLowerCase(); }).join('; ');
    var fts = (o.ft || []).map(function (k) { return FTN[k] || ''; }).filter(Boolean); if (o.nt && fts.indexOf('двор') < 0) fts.push('двор открыт'); if (o.mc) fts.push('микрофон');
    function row(a, b) { return '<tr><td style="color:#8b9bb4;padding:2px 8px 2px 0;vertical-align:top;white-space:nowrap">' + a + '</td><td style="padding:2px 0">' + esc(String(b)) + '</td></tr>'; }
    return '<section class="panel" style="gap:4px"><b style="color:#fee761">УСТРОЙСТВО ' + (i + 1) + ' · ' + esc(String(o.d).slice(-4).toUpperCase()) + (mine ? ' · ЭТОТ ТЕЛЕФОН' : '') + '</b><table style="font-size:18px;border-collapse:collapse;width:100%">' +
      row('Дошёл', 'до матча ' + far + ' из 20, сыграно матчей: ' + dn.length) + row('Победы и поражения', w + ' : ' + l) + row('Проигрывал подряд', st.length ? st.join(', ') : 'нет') + row('Сейчас', quit) +
      row('На льду', Math.round((o.pt || 0) / 60) + ' мин') + row('Увидел фишки', fts.length ? fts.join(', ') : 'пока ничего') + row('Сообщения', fb || 'нет') +
      row('Версия и экран', (o.v ? 'v' + o.v : 'старая') + ', ' + (o.sc || 'нет данных')) + row('Был в игре', o.ts ? new Date(o.ts).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'нет данных') + '</table></section>';
  }
  // таблицу всех устройств видит только владелец страницы
  var OWN5 = false; try { if (window.claude && window.claude.use) window.claude.use('user').then(function (u) { return u ? u.isOwner() : false; }).then(function (v) { OWN5 = !!v; if (view === 'test5') testScreen(); }).catch(function () {}); } catch (e) {}
  function testScreen(msg) {
    view = 'test5'; S.v = VER5; S.scr = scr5();
    screen('ХОД ТЕСТА', '<span class="tag">ХОД ТЕСТА</span><p class="note">Без имён: только номер устройства. Ответы игрока на личные вопросы сюда не попадают.</p>' +
      '<h2 class="h2">КОД ЭТОГО ТЕЛЕФОНА</h2><p class="note">Тестировщик копирует код и пересылает ведущему теста. В коде: пройденные матчи, победы и поражения, время на льду, увиденные фишки, сообщения о проблемах.</p><textarea class="log" id="rep5" readonly style="height:84px">' + esc(repCode()) + '</textarea><p class="note" id="rep5m">' + (msg || '') + '</p><button class="btn btn--ghost" type="button" data-act="copy5">СКОПИРОВАТЬ КОД</button>' +
      (OWN5 ? '<h2 class="h2">ДЛЯ ВЕДУЩЕГО: ДОБАВИТЬ КОД ТЕСТИРОВЩИКА</h2><textarea class="log" id="rep5in" style="height:84px" placeholder="Вставь код, который прислал тестировщик" aria-label="Код тестировщика"></textarea><button class="btn btn--ghost" type="button" data-act="add5">ДОБАВИТЬ В ТАБЛИЦУ</button>' +
      '<h2 class="h2">ВСЕ УСТРОЙСТВА</h2><div id="own5" style="display:flex;flex-direction:column;gap:8px"><p class="note">Загружаю...</p></div>' : '<p class="note">Таблицу всех устройств видит только ведущий теста.</p>'),
      '<button class="btn" type="button" data-act="settings">НАЗАД</button>');
    if (OWN5) ownLoad();
  }
  function ownPaint(map, note) {
    var b = document.getElementById('own5'); if (!b || view !== 'test5') return; var arr = []; for (var k in map) arr.push(map[k]); arr.sort(function (a, b2) { return (b2.ts || 0) - (a.ts || 0); });
    b.innerHTML = hx('<p class="note">' + note + ' Устройств: ' + arr.length + '.</p>' + arr.map(function (o, i) { return ownRow(o, i, o.d === DEV); }).join(''));
  }
  function ownLoad() {
    var map = ownGet(), k; map[DEV] = sumOf(S, DEV); for (k in map) if (!map[k] || !map[k].d) delete map[k];
    if (!CL) return ownPaint(map, 'Облако недоступно: здесь этот телефон и добавленные коды.');
    var tm = setTimeout(function () { tm = 0; ownPaint(map, 'Облако не ответило: здесь этот телефон и добавленные коды.'); }, 10000);
    function put(o) { if (o && o.d && (!map[o.d] || (o.ts || 0) >= (map[o.d].ts || 0))) map[o.d] = o; }
    CL.collection('season').get().then(function (sn) { (sn.docs || []).forEach(function (d) { try { var v = d.data(); if (v && v.json) put(sumOf(JSON.parse(v.json), d.id)); } catch (e) {} });
      return CL.collection('codes').get().then(function (s2) { (s2.docs || []).forEach(function (d) { try { var v = d.data(); if (v && v.json) put(cleanState(JSON.parse(v.json), 0)); } catch (e) {} }); }, function () {});
    }).then(function () { if (tm) { clearTimeout(tm); map[DEV] = sumOf(S, DEV); ownPaint(map, 'Данные из облака и добавленные коды.'); } }, function () { if (tm) { clearTimeout(tm); ownPaint(map, 'Облако не открылось: здесь этот телефон и добавленные коды.'); } });
  }
  function ownAdd() {
    if (!OWN5) return;
    var inp = document.getElementById('rep5in'), o = repRead(inp ? inp.value : ''); if (!o) return testScreen('Код не подошёл. Он начинается с букв CE, вставь его целиком.');
    var map = ownGet(); map[o.d] = o; try { localStorage.setItem(OWNK, JSON.stringify(map)); } catch (e) {}
    if (CL) { try { CL.doc('codes/' + String(o.d).replace(/[^0-9A-Za-z]/g, '').slice(0, 24)).set({ ts: o.ts || 0, json: JSON.stringify(o) }).catch(function () {}); } catch (e) {} }
    testScreen('Код добавлен в таблицу ниже.');
  }

  // --- книга находок: что уже открыто и что ещё спрятано. Без валюты и наград ---
  function bookBtn() { return '<button class="opt" type="button" data-act="book5"><b>КНИГА НАХОДОК ▶</b></button>'; }
  function bookScreen() {
    view = 'book5'; ft('book'); var f = S.ft || {}, inv = S.inv || {}, win = 0, k, open = 0, all = 0; for (k in (S.res || {})) if (S.res[k]) win++;
    function it(on, name, text, hint) { all++; if (on) open++; return '<div class="opt" style="min-height:0;' + (on ? 'border-color:#fee761' : 'opacity:.6') + '"><b>' + (on ? '★ ' + name : '? ? ?') + '</b><span>' + (on ? text : 'Подсказка: ' + hint) + '</span></div>'; }
    var h = '<h2 class="h2">ФИНТЫ</h2>' + DEKES.map(function (d) { return it(dekeOpen(d), d[1], d[3], 'сыграй матч ' + d[2] + '.'); }).join('') +
      '<h2 class="h2">МЕСТА И СЦЕНЫ</h2>' + it(!!S.night, 'ДВОР ЗА ГАРАЖАМИ', 'Ночной каток без счёта. Вход из раздевалки.', 'три матча подряд не дай голове закипеть.') +
      it(!!f.inner, 'ВНУТРЕННИЙ ЛЁД', 'Тёмный лёд, где громче всего собственные мысли. Ты оттуда вышел.', 'бывает в самых важных матчах, когда голова горит.') +
      it(!!(f.ded || S.dedSc), 'ТЕПЕРЬ ТЫ ДЕД', 'Ты сам остудил новичка на скамейке.', 'ближе к концу сезона на скамейке появится новичок.') +
      it(!!f.rew, 'ПЕРЕМОТКА', 'Дед ставит запись на паузу, и ты переигрываешь момент с холодной головой.', 'появляется после поражения, где голова закипела.') +
      it(!!S.paper, 'УТРЕННЯЯ ГАЗЕТА', 'О твоём матче написали в газете. Она лежит в шкафчике.', 'сыграй матч, о котором захочется написать.') +
      it(!!S.done[20], 'ФИЛЬМ СЕЗОНА', 'Лучшие моменты твоего сезона. Лежит в шкафчике.', 'дойди до последнего матча.') +
      '<h2 class="h2">НАХОДКИ</h2>' + Object.keys(ITEMS).filter(function (q) { return itPath(q) <= skPathNow(); }).map(function (q) { var I = ITEMS[q]; return it(!!inv[q], I[0], I[1] + ': ' + I[2], 'подарок от команды. Растут доверие, раздевалка и репутация.'); }).join('') +
      '<h2 class="h2">ВЫМПЕЛЫ</h2>' + it(win >= 1, 'ПЕРВАЯ ПОБЕДА', 'Первый выигранный матч сезона.', 'выиграй любой матч.') + it(!!(S.res || {})[11], 'ДЕРБИ ЗА НАМИ', 'Победа в самом громком матче сезона.', 'выиграй дерби с первой попытки.') +
      it(!!S.trec, 'РЕКОРД ТРЕНИРОВКИ', 'Твой рекорд идеальных бросков: ' + (S.trec || 0) + '.', 'сыграй тренировку на рекорд.') + it(!!S.pd, 'СВОЯ КОМБИНАЦИЯ', 'Партнёр играет по твоему рисунку «' + esc(S.pdName || 'Комбинация') + '».', 'нарисуй маршрут на планшете тренера.') +
      it(!!f.duel, 'ДУЭЛЬ', 'Ты сыграл серию буллитов с другом.', 'загляни в «Играть с другом».') + it(!!S.myCode, 'ВЫЗОВ БРОШЕН', 'Ты создал вызов по коду.', 'создай вызов по коду для друга.') + it(win >= 10, 'ДЕСЯТЬ ПОБЕД', 'Десять выигранных матчей.', 'побеждай дальше.');
    screen('КНИГА', '<span class="tag">КНИГА НАХОДОК</span><p class="lead">Открыто ' + open + ' из ' + all + '. Здесь ничего не продаётся: всё открывается только игрой.</p>' + h, '<button class="btn" type="button" data-act="stars">В ШКАФЧИК</button>');
  }

  // --- фишки на пути к матчу: один раз перед выходом на лёд герои сами зовут к новой фишке ---
  // Штанга в команде героя: путь 1, «Малая Медведица» (33..38), путь 3 после его приезда (с матча 42). В остальных раздевалках его реплики говорит тренер
  function shtOn() { var nx = (typeof next === 'function' && next()) || 60; return typeof pxPath !== 'function' || pxPath(nx) === 1 || (pxPath(nx) === 2 ? typeof pxLow === 'function' && pxLow(nx) : nx > 41); }
  function shtNm() { return shtOn() ? 'Штанга' : 'Тренер'; }
  function introNext() {
    var t = S.tips = S.tips || {}, f = S.ft || {}, r = null, nx = (typeof next === 'function' && next()) || 60, p1 = typeof pxPath !== 'function' || pxPath(nx) === 1, sht = shtOn();
    /* V138: карточки говорят голосом того, кто сейчас в раздевалке. Безымянного «тренера» нет: планшет даёт тот, кто тренирует сейчас (ключ от двора в путях 2 и 3 правит ded-next.js) */
    var cn = typeof coachNm === 'function' ? coachNm(nx) : 'Дед', shef = cn === 'Шеф';
    if (S.night && !f.night && !t.iNight) r = { k: 'iNight', who: 'ДЕД', h: 'КЛЮЧ ОТ ДВОРА', p: '«Три матча с холодной головой. Держи». Дед кладёт на скамейку ржавый ключ. «Двор за гаражами. Мы там начинали, когда борта были из снега. Счёта там нет. Трибун тоже. Сходи, побросай для себя».', act: 'night', b: 'ВО ДВОР ▶', s: 'Ночной каток без счёта и давления.' };
    else if (S.done[2] && !f.friend && !t.iFriend && sht) r = { k: 'iFriend', who: 'ШТАНГА', h: 'БУЛЛИТЫ НА СПОР', p: (p1 ? '«Малой, есть минутка? Пять буллитов. Кто проиграл, тот тащит сумку с шайбами».' : '«Есть минутка? Пять буллитов. Кто проиграл, тот собирает шайбы».') + ' Штанга уже стучит клюшкой по льду. «Можно и с другом: телефон кладёте между собой, один бросает, другой в воротах».', act: 'friend', b: 'ИГРАТЬ С ДРУГОМ ▶', s: 'Дуэль вдвоём на одном телефоне или вызов по коду.' };
    else if (S.done[4] && !f.lab && !t.iLab) r = { k: 'iLab', who: cn.toUpperCase(), h: 'ПЛАНШЕТ', p: (shef ? 'Шеф кладёт перед тобой планшет и фломастер. «Рисуйте, куда ехать партнёру. Я посмотрю».' : cn + ' суёт тебе планшет и фломастер без колпачка. «Рисуй, куда ехать партнёру. Только не как в прошлый раз, когда вы оба уехали в буфет».') + ' Нарисуешь линию: партнёр поедет по ней, пока шайба у тебя.', act: 'lab', b: 'ОТКРЫТЬ ПЛАНШЕТ ▶', s: 'Нарисуй маршрут партнёру пальцем.' };
    /* T5, V125, V129: карточек знакомства с финтом и пробной тренировки нет. О новом финте говорит итог матча, в котором он открылся; посмотреть и выбрать финт можно в планшете */
    return r;
  }
  function introShow(r, m) {
    S.tips[r.k] = 1; save(); view = 'intro5'; log(m || 0, 'intro', { k: r.k, h: r.h });
    screen('РАЗДЕВАЛКА', '<span class="tag">' + r.who + '</span><h1 class="h1">' + r.h + '</h1><p class="lead">' + r.p + '</p><p class="note">' + r.s + '</p>',
      '<button class="btn" type="button" data-act="' + r.act + '"' + (r.dk ? ' data-k="' + r.dk + '" data-m="' + m + '"' : '') + '>' + r.b + '</button><button class="btn btn--ghost" type="button" data-act="match" data-m="' + m + '" data-skip5="1">ПОТОМ. НА ЛЁД ▶</button>');
  }
  // кнопки фишек стоят прямо в раздевалке, а не под ней
  function fx5Hub(hs) {
    var f = S.ft || {}, h = '', col = '';
    // слева под чемоданчиком: «Сезоны», «Матч дня», «С другом» столбиком; кого нет на этом этапе, того просто нет, без дырки
    function cb(cls, attrs, label, aria) { return '<button class="hs hs--col ' + cls + '" type="button" ' + attrs + ' aria-label="' + aria + '"><i></i><span>' + label + '</span></button>'; }
    if (szOpen()) col += cb(f.sz ? '' : 'hs--new', 'data-act="season"', 'СЕЗОНЫ', 'Сезон за сезоном: таблица лиги и плей-офф');
    if (S.done[4]) col += cb((S.daily || {})[dayKey()] || f.dailyDay === dayKey() ? '' : 'hs--new', 'data-act="daily"', 'МАТЧ ДНЯ', 'Матч дня: один матч в сутки, одна попытка в зачёт');
    if (S.done[2]) col += cb(f.friend ? '' : 'hs--new', 'data-act="friend"', 'С ДРУГОМ', 'Играть с другом: аэрохоккей во дворе и вызов по коду');
    if (col) h += '<div class="hcol">' + col + '</div>';
    if (S.done[4]) h += hs(244, 286, 72, 30, f.lab ? '' : 'hs--new', 'data-act="lab"', 'ПЛАНШЕТ', 'Планшет тренера и финты');
    if (S.night) h += hs(124, 250, 72, 30, f.night ? '' : 'hs--new', 'data-act="night"', 'ДВОР', 'Двор за гаражами: ночной каток');
    if (typeof dedOpen === 'function' && dedOpen()) h += hs(124, 286, 72, 30, f.dedhub ? '' : 'hs--new', 'data-act="dedhub"', 'ДЕД', 'Ты теперь Дед: истории мальчиков, которых ты растишь');
    if (S.done[1]) h += hs(244, 250, 72, 30, weekNew() || !f.week ? 'hs--new' : '', 'data-act="week"', 'НЕДЕЛЯ', 'Моя неделя: три матча и одно дело');
    return h;
  }

  function duelIntro(m, code) {
    S.tips = S.tips || {}; S.tips.duel5 = 1; save(); view = 'duel5';
    screen('ДУЭЛЬ', '<span class="tag">КАК ИГРАТЬ</span><h1 class="h1">ДУЭЛЬ БУЛЛИТОВ</h1>' + '<div class="shows">' + showTag('duelS', m === 'pvp' ? 'Бросающий снизу: веди палец и отпусти.' : 'Твои пять бросков: веди палец и отпусти.', 1) + showTag('duelG', m === 'pvp' ? 'Вратарь сверху: веди палец влево и вправо.' : m === 'make' ? 'Друг встанет в ворота против твоих бросков.' : 'Ты вратарь: веди палец влево и вправо.', 1) + '</div><p class="lead">' + (m === 'pvp' ? 'Телефон лежит между вами. У вратаря есть кнопка ШУМ.' : m === 'make' ? 'Игра выдаст код из шести знаков. Скажи его другу.' : 'Сначала пять бросков друга, потом пять твоих.') + '</p><p class="note">Сети, чата и имён здесь нет.</p>' + (code ? '<input id="dcode" type="hidden" value="' + esc(code) + '">' : ''),
      '<button class="btn" type="button" data-act="' + (code ? 'dcodego' : 'duel') + '" data-m="' + esc(m) + '">ПОНЯТНО, ИГРАТЬ</button><button class="btn btn--ghost" type="button" data-act="friend">НАЗАД</button>');
  }
  function fx5Door(el) { if (SIM || !el.classList || !el.classList.contains('hdoor') || el.getAttribute('data-replay')) return false; var dm = +el.getAttribute('data-m'); if ((dm === 21 || dm === 41) && !S.done[dm]) return false; /* V138: первое нажатие «Играть» в новом пути ведёт к вступлению, а не к карточкам режимов. Карточки приходят со второго матча пути */ var ir = introNext(); if (!ir) return false; introShow(ir, el.getAttribute('data-m')); return true; }
  function fx5Act(a, el) {
    if (a === 'shget') { shMake(); return true; }
    if (a === 'shcopy') { shCopy(); return true; }
    if (a === 'fbopen') { fbOpen(); return true; }
    if (a === 'fbpick') { fbPick(+el.getAttribute('data-i')); return true; }
    if (a === 'test5') { testScreen(); return true; }
    if (a === 'add5') { ownAdd(); return true; }
    if (a === 'copy5') { var box = document.getElementById('rep5'), msg = document.getElementById('rep5m'); try { navigator.clipboard.writeText(box.value).then(function () { msg.textContent = 'Скопировано. Отправь код ведущему теста.'; }, function () { box.select(); msg.textContent = 'Выдели текст и скопируй вручную.'; }); } catch (x) { box.select(); msg.textContent = 'Выдели текст и скопируй вручную.'; } return true; }
    if (a === 'book5') { bookScreen(); return true; }
    if (a === 'friend') ft('friend');
    if (a === 'lab') ft('lab');
    if (a === 'duel') { if (!(S.tips && S.tips.duel5)) { duelIntro(el.getAttribute('data-m')); return true; } ft('duel'); if (el.getAttribute('data-m') === 'make') ft('code'); }
    if (a === 'dcodego') { var inp = document.getElementById('dcode'), cv5 = inp ? inp.value : ''; if (codeRead(cv5)) { if (!(S.tips && S.tips.duel5)) { duelIntro('play', cv5); return true; } ft('duel'); ft('code'); } }
    return false;
  }
