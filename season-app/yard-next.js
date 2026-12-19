  /* ---------- Живой двор в игре (16 декабря): встройка модулей minigames/dvor, 3na3, air2, rekord ----------
     Сами модули лежат в minigames/*-next.js и встают в сборку отдельным блоком (patch-dvor.py). Этот файл только клей:
       слой поверх игры (как у «Матча дня»), сохранение в общем S.yard, общий альбом наклеек, вход и выход.
     СОХРАНЕНИЕ: S.yard = { dv: запись двора, r3: 3 на 3, air: аэрохоккей, rk: двор на рекорд, stk: все наклейки, chal: итог вызова дня, boss: титул аэрохоккея }.
       Старые сохранения игры без S.yard работают: запись создаётся при первом входе. Записи песочниц (ce-dvor-save, ce-3na3-sandbox,
       ce-air2-sandbox, ce-rekord2-sandbox) подхватываются один раз на устройстве и не стираются.
     НАКЛЕЙКИ: один список на все игры. Источники: S.yard.stk, localStorage ce_stickers (туда пишут 3 на 3, аэрохоккей и «Матч дня»), запись двора.
       ydSync объединяет все три и ничего не выбрасывает, чужие и будущие id (трюки слалома, квиз) остаются в списке.
     ОТКРЫТИЕ (версия 102, 18 декабря, команда владельца «открой все игры во дворе сейчас»): двор и все пять игр открыты с самого начала,
       с нуля матчей. Кнопка «ДВОР» на главном экране без замка, внутри открыты 3 на 3, слалом, квиз, аэрохоккей и «Двор на рекорд»
       (ydGo передаёт модулю двора matches не меньше 3 и calm = 3; настоящие числа идут только в журнал yard_open).
       Было до версии 101 включительно: вход после матча 2, аэрохоккей и квиз сразу, слалом после матча 3, «Двор на рекорд» и 3 на 3
       после трёх матчей подряд с холодной головой (S.night). Чтобы вернуть открытие по частям: YD_ALL = false.
     СЛАЛОМ И КВИЗ встроены в «Матч дня» (daily-next.js). Двор ведёт туда: квиз в дворовом режиме (dnQzGo(false)); слалом: пока зачётная попытка дня
       не сделана, двор открывает экран «Матча дня», после неё заезд для себя (dnSlGo(false)). После заезда и квиза игрок возвращается во двор.
     ПОГОДА ПО ГЕОЛОКАЦИИ: YD_GEO = true оставляет её включённой: двор спрашивает игрока один раз, координаты округляются до 0,1 градуса и уходят
       только в службу погоды, не сохраняются. В настройках есть выключатель. ДЛЯ ЮРИСТА: если геолокацию на сайте нельзя, поставить YD_GEO = false. */
  var YD_GEO = true;
  var YD_ALL = true;   // версия 102: всё во дворе открыто сразу
  var YD = null, YDIMG = {}, YDT = '';
  function ydL(ru, en) { return S.lang === 'en' ? en : ru; }
  function ydLs(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function ydLsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function ydS() {
    var y = S.yard, o, fresh = false;
    if (!y || typeof y !== 'object') { y = S.yard = {}; fresh = true; }
    if (fresh && !SIM && !ydLs('ce-yard-moved')) {   // записи песочниц: один раз на устройстве
      o = ydLs('ce-dvor-save'); if (o && typeof o === 'object') y.dv = o;
      o = ydLs('ce-3na3-sandbox'); if (o && o.r3 && typeof o.r3 === 'object') y.r3 = o.r3;
      o = ydLs('ce-air2-sandbox'); if (o && o.air2 && typeof o.air2 === 'object') y.air = o.air2;
      o = ydLs('ce-rekord2-sandbox'); if (o && o.rec > 0) y.rk = { rec: +o.rec || 0, rule: 1, n: 0 };
      ydLsSet('ce-yard-moved', 1);
    }
    if (!y.dv || typeof y.dv !== 'object') y.dv = {};
    if (!y.r3 || typeof y.r3 !== 'object') y.r3 = { streak: 0, best: 0, n: 0, tip: 0, mode: 'A' };
    if (!y.air || typeof y.air !== 'object') y.air = {};
    if (!y.rk || typeof y.rk !== 'object') y.rk = { rec: 0, rule: 0, n: 0 };
    if (!Array.isArray(y.stk)) y.stk = [];
    return y;
  }
  // один альбом: объединяет наклейки из сохранения игры, общего ключа мини-игр и записи двора. Ничего не выбрасывает
  function ydSync() {
    var y = ydS(), a = ydLs('ce_stickers'), all = [], ch = false, DV = window.__dvor, i;
    function add(id) { if (typeof id === 'string' && id && all.indexOf(id) < 0) all.push(id); }
    y.stk.forEach(add); if (Array.isArray(a)) a.forEach(add); (y.dv.stickers || []).forEach(add);
    if (all.length !== y.stk.length) { y.stk = all.slice(); ch = true; }
    if (!Array.isArray(a) || a.length !== all.length) ydLsSet('ce_stickers', all);
    if (DV) { y.dv.stickers = y.dv.stickers || []; for (i = 0; i < DV.stickers.length; i++) if (all.indexOf(DV.stickers[i].id) >= 0 && y.dv.stickers.indexOf(DV.stickers[i].id) < 0) { y.dv.stickers.push(DV.stickers[i].id); ch = true; } }
    if (y.boss && !ydLs('ce-air2-boss')) ydLsSet('ce-air2-boss', y.boss); else if (!y.boss && ydLs('ce-air2-boss')) { y.boss = ydLs('ce-air2-boss'); ch = true; }
    if (ch && !SIM) save();
    return all;
  }
  function ydMatches() { var n = 0, k; for (k in S.done) if (S.done[k]) n++; return n; }
  function ydCalm() { return S.night ? 3 : Math.min(2, S.coldRow || 0); }
  function ydOpenOk() { return YD_ALL || !!S.done[2]; }
  function ydSound() { return !!S.sound; }
  function ydImg(n) { var a = window.__assets || {}; if (!a[n]) return null; if (!YDIMG[n]) { YDIMG[n] = new Image(); YDIMG[n].src = a[n]; } return YDIMG[n]; }
  function ydMute() { return !!(YD && YD.game); }   // в мини-играх свой звук: музыка раздевалки молчит. Во дворе она играет дальше
  function ydDay() { var DV = window.__dvor; return DV ? DV.dayStr(new Date()) : ''; }
  // итог вызова дня: ребята спорят на слалом, аэрохоккей или «Двор на рекорд». Победа за день не пропадает от следующей неудачи
  function ydChal(game, win) { var y = ydS(), d = ydDay(), c = y.chal; if (!c || c.day !== d) c = y.chal = { day: d, r: {} }; if (win) c.r[game] = 'win'; else if (c.r[game] !== 'win') c.r[game] = 'lose'; }
  function ydStop() { if (!YD) return; try { if (YD.run && YD.run.stop) YD.run.stop(); } catch (e) {} YD.run = null; }
  function ydClose() { if (!YD) return; ydStop(); var q = YD; YD = null; if (q.el && q.el.parentNode) q.el.parentNode.removeChild(q.el); }
  function ydExit() { ydClose(); ydSync(); if (!SIM) save(); home(); }
  function ydFrame(kind) {
    if (!YD) { var o = document.createElement('div'); o.id = 'ydov'; document.body.appendChild(o); YD = { el: o, run: null, game: '' }; }
    ydStop(); YD.game = kind === 'yard' || kind === 'album' ? '' : kind; YD.el.className = 'ydov ydov--' + kind;
    YD.el.innerHTML = '<div id="ydmount"></div>' + (kind === 'yard' ? '<div class="ydbar"><button type="button" id="ydexit">' + ydL('← В РАЗДЕВАЛКУ', '← LOCKER ROOM') + '</button><button type="button" id="ydalb">' + ydL('НАКЛЕЙКИ ', 'STICKERS ') + ydSync().length + '</button></div>' + (YDT ? '<p class="ydtoast" id="ydtoast">' + esc(YDT) + '</p>' : '') : '');
    if (kind === 'yard') { document.getElementById('ydexit').onclick = ydExit; document.getElementById('ydalb').onclick = function () { ydAlbum('yard'); }; YDT = ''; var t = document.getElementById('ydtoast'); if (t) setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 4500); }
    if (YD.game && typeof musicStop === 'function') try { musicStop(); } catch (e) {}
    return document.getElementById('ydmount');
  }
  // рисунки двора (PixelLab, 19 декабря): задний план одной картинкой, ребята по 4 кадра (a стоит, b переминается, c и d машет и говорит), собака. Нет файлов: двор рисует кодом
  function ydArt() {
    var a = window.__assets || {}, o = {}, back = ydImg('yard_back.png'), kids = {}, n = 0;
    function ok(i) { return i && i.complete && i.naturalWidth ? i : null; }
    if (back) { o.back = back; o.sky = true; }
    ['sht', 'val', 'push', 'rik', 'yula'].forEach(function (id) { if (!a['yk_' + id + '_a.png']) return; var f = ['a', 'b', 'c', 'd'].map(function (q) { return ydImg('yk_' + id + '_' + q + '.png'); }); n++;
      kids[id] = function (k, t, say) { var i = say ? 2 + Math.floor(t * 6) % 2 : (Math.sin(t * 2.1 + (k.ph || 0)) > 0.55 ? 1 : 0); return ok(f[i]) || ok(f[0]); }; });
    if (n) o.kids = kids;
    if (a['yk_dog_sit.png']) { var d = { sit: ydImg('yk_dog_sit.png'), wag: ydImg('yk_dog_wag_a.png'), r0: ydImg('yk_dog_run_a.png'), r1: ydImg('yk_dog_run_b.png'), back: ydImg('yk_dog_back.png') };
      o.dog = function (dog, t) { if (dog.back) return ok(d.back) || ok(d.sit); if (dog.run || dog.jump > 0) return ok(Math.floor(t * 9) % 2 ? d.r1 : d.r0) || ok(d.sit); return ok(Math.floor(t * 6) % 2 ? d.wag : d.sit) || ok(d.sit); }; }
    return o;
  }
  function ydGo() {
    var DV = window.__dvor; if (!DV || !ydOpenOk()) return home();
    var y = ydS(); ydSync(); log(0, 'yard_open', { n: ydMatches(), calm: ydCalm() }); view = 'yard';
    var mount = ydFrame('yard');
    if (!YD_GEO) y.dv.geo = 'no';
    YD.run = DV.run({ mount: mount, matches: YD_ALL ? Math.max(3, ydMatches()) : ydMatches(), calm: YD_ALL ? 3 : ydCalm(), lang: S.lang === 'en' ? 'en' : 'ru', hero: (window.__assets || {})['ch_hero_stand.png'] || '', noGeo: !YD_GEO, art: ydArt(), events: (typeof window !== 'undefined' && window.__ydEvents) || undefined, tod: (typeof window !== 'undefined' && window.__ydTod) || undefined, date: (typeof window !== 'undefined' && window.__ydDate) || undefined, /* для обхода экранов tools/pl_tour2.js: жители двора по списку */
      store: { get: function () { return y.dv; }, set: function (v) { y.dv = v; if (!SIM) save(); } },
      getResult: function (ch) { var c = y.chal; return c && ch && c.day === ch.day && c.r ? c.r[ch.game] || '' : ''; },
      onSticker: function () { ydSync(); var b = document.getElementById('ydalb'); if (b) b.textContent = ydL('НАКЛЕЙКИ ', 'STICKERS ') + y.stk.length; },
      onAlbum: function () { ydAlbum('yard'); },
      onPlace: function (p, open) { if (open) ydGame(p.id); } });
  }
  function ydBackToYard() { ydSync(); if (!SIM) save(); ydGo(); }
  function ydGame(id) {
    var y = ydS(), lang = S.lang === 'en' ? 'en' : 'ru', mount;
    log(0, 'yard_game', { k: id });
    if (id === 'quiz') { if (typeof dnQzGo !== 'function') return; ydClose(); YDRET = 'qz'; dnQzGo(false); return; }
    if (id === 'slalom') {
      if (typeof dnSlGo !== 'function') return;
      // зачётная попытка дня одна и трасса дня одна на всех: пока она не сделана, двор ведёт на экран «Матча дня», а не на пробный заезд
      var open = typeof dayMatch === 'function' && typeof dayKey === 'function' && dayMatch(dayKey()), d = open && typeof dnDay === 'function' ? dnDay() : null;
      ydClose(); if (open && d && !(d.sl && d.sl.done) && typeof dailyScreen === 'function') return dailyScreen();
      YDRET = 'sl'; dnSlGo(false); return;
    }
    if (id === 'r3' && window.run3na3) {
      mount = ydFrame('r3');
      YD.run = window.run3na3({ mount: mount, state: y.r3, save: function () { if (!SIM) save(); }, hero: ydImg('ch_hero_stand.png'), heroUp: ydImg('ch_hero_up.png'), lang: lang, lefty: !!S.lefty, sound: ydSound, shake: function () { return true; }, art8: typeof pl2R3Art === 'function' ? pl2R3Art(ydImg) : null,
        onSticker: function () { ydSync(); }, onDone: function (r) { ydSync(); log(0, 'yard_r3', { win: r.win ? 1 : 0, sc: r.sc, lv: y.r3.streak }); if (!SIM) save(); }, onExit: ydBackToYard });
    } else if (id === 'air' && window.__air2) {
      mount = ydFrame('air');
      YD.run = window.__air2.run({ mount: mount, state: y.air, save: function () { if (!SIM) save(); }, mode: 'ladder', bonus: true, lang: lang, sound: ydSound, badName: window.__dvor ? window.__dvor.badName : undefined,
        onSticker: function () { ydSync(); }, onDone: function (r) { if (r.mode !== 'pvp' && r.win != null) ydChal('air', !!r.win); ydSync(); log(0, 'yard_air', { win: r.win ? 1 : 0, riv: r.rival }); if (!SIM) save(); }, onExit: ydBackToYard });
    } else if (id === 'rekord' && window.__rekord) {
      mount = ydFrame('rekord');
      YD.run = window.__rekord.run({ mount: mount, rec: y.rk.rec || 0, rule: !y.rk.rule, limit: 60, untilCut: true, lang: lang, hero: ydImg('ch_hero_stand.png'), sound: ydSound, art: typeof pl2RkArt === 'function' ? pl2RkArt(ydImg) : null, art8: typeof pl2R3Art === 'function' ? pl2R3Art(ydImg) : null,
        onDone: function (r) { if (r.isRec) y.rk.rec = r.rec; y.rk.n = (y.rk.n || 0) + 1; ydChal('rekord', !!(r.beatSht || r.isRec)); log(0, 'yard_rekord', { best: r.best, rec: r.rec }); if (!SIM) save(); }, onExit: ydBackToYard });
      y.rk.rule = 1;
    } else ydGo();
  }
  // слалом и квиз идут в слое «Матча дня». Сюда приходит их итог, если игрок вошёл в них со двора: возвращаем его во двор
  var YDRET = '';
  function ydBack(kind, o) {
    if (YDRET !== kind) { YDRET = ''; return false; } YDRET = '';
    if (!o || o.miss) return false;
    if (kind === 'sl') { ydChal('slalom', !!(o.rec || o.cold)); YDT = ydL('Слалом: ', 'Slalom: ') + (o.dist || 0) + ydL(' м', ' m') + (o.rec ? ydL('. Новый рекорд!', '. New record!') : '.'); }
    else YDT = ydL('Квиз: верных ', 'Quiz: correct ') + (o.ok || 0) + ydL(' из ', ' of ') + (o.n || 10) + '.';
    if (!SIM) save(); ydGo();
    return true;
  }

  /* ===== общий альбом наклеек ===== */
  var YDDAY = { day_first: ['#3e8948', '1'], day_row3: ['#0099db', '3'], day_row7: ['#68386c', '7'], day_row14: ['#b55088', '14'], day_row30: ['#f77622', '30'], day_legend: ['#124e89', 'L'], day_star: ['#feae34', '*'] };
  function ydAlbumList() {
    var DV = window.__dvor, R3 = window.__r3na3, A2 = window.__air2, g = [], known = {}, own = ydSync(), en = S.lang === 'en', k, rest = [];
    function nm(t, dict) { return en && dict && dict[t] != null ? dict[t] : t; }
    function grp(title, items) { items.forEach(function (q) { known[q.id] = 1; }); g.push({ title: title, items: items }); }
    if (DV) grp(ydL('ДВОР', 'BACKYARD'), DV.stickers.map(function (s) { return { id: s.id, name: nm(s.name, DV.en), rare: !!s.rare, how: s.rare ? ydL('Редкий гость двора заходит раз в неделю. Успей нажать.', 'A rare backyard guest drops by once a week. Tap in time.') : ydL('Выиграй вызов дня у ребят во дворе.', 'Win the challenge of the day from the backyard kids.'), draw: function (c) { var x = c.getContext('2d'); x.setTransform(c.width / 30, 0, 0, c.width / 30, 0, 0); x.imageSmoothingEnabled = false; DV.sticker(DV.pen(x), s); } }; }));
    if (R3) grp(ydL('3 НА 3', '3 ON 3'), ['own', 'next', 'big', 'jan'].map(function (t) { var s = R3.stickers[t]; return { id: s.id, name: nm(s.name, R3.en), how: ydL('Обыграй новую ступень соперников в 3 на 3.', 'Beat a new tier of rivals in 3 on 3.'), draw: function (c) { R3.stickerTo(c, t); } }; }));
    if (A2) grp(ydL('АЭРОХОККЕЙ', 'AIR HOCKEY'), A2.stickers.map(function (s) { return { id: s.id, name: nm(s.name, A2.en), rare: !!s.rare, how: s.id === 'air_super' ? ydL('Сделай первый суперудар.', 'Land your first super shot.') : s.rare ? ydL('Обыграй секретного соперника.', 'Beat the secret rival.') : ydL('Обыграй этого соперника в подъезде.', 'Beat this rival in the stairwell.'), draw: function (c) { A2.sticker(c, s.id); } }; }));
    // подписи наклеек «Матча дня» отдаёт сам «Матч дня» (window.__dayStickers = { id: [ru, en] }); новые id оттуда попадают в альбом сами
    var dn = window.__dayStickers || (typeof DNSTK !== 'undefined' ? DNSTK : null) || {}, di = [], ids = {}; for (k in YDDAY) ids[k] = 1; for (k in dn) ids[k] = 1;
    for (k in ids) di.push({ id: k, name: dn[k] ? dn[k][en ? 1 : 0] || dn[k][0] : k, how: ydL('Наклейка «Матча дня».', 'A Daily Game sticker.'), draw: ydDayDraw(k) });
    grp(ydL('МАТЧ ДНЯ', 'DAILY GAME'), di);
    own.forEach(function (id) { if (!known[id]) rest.push({ id: id, name: ydL('Наклейка', 'Sticker'), how: '', draw: ydDayDraw('') }); });
    if (rest.length) g.push({ title: ydL('ЕЩЁ', 'MORE'), items: rest });
    return { groups: g, own: own };
  }
  function ydDayDraw(k) {
    return function (c) {
      var x = c.getContext('2d'), q = YDDAY[k] || ['#5a6988', '+'], u = c.width / 30; x.setTransform(u, 0, 0, u, 0, 0); x.imageSmoothingEnabled = false;
      x.fillStyle = '#181425'; x.fillRect(0, 0, 30, 30); x.fillStyle = '#fffbe0'; x.fillRect(1, 1, 28, 28); x.fillStyle = q[0]; x.fillRect(3, 3, 24, 24); x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(3, 3, 24, 3);
      var si = window.__pl2 && window.__pl2.im ? window.__pl2.im('stk_' + k + '.png') : null; if (si) { x.drawImage(si, 3, 3); return; } /* наклейка рисунком PixelLab (19.12.2026) */
      x.fillStyle = '#ffffff'; x.fillRect(6, 8, 18, 3); x.fillStyle = '#181425'; x.fillRect(9, 6, 2, 4); x.fillRect(19, 6, 2, 4);
      x.fillStyle = '#ffffff'; x.font = (q[1].length > 1 ? 8 : 10) + 'px "Press Start 2P", monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(q[1], 15.5, 19.5);
    };
  }
  function ydAlbum(from) {
    var L = ydAlbumList(), own = L.own, tot = 0, got = 0, h, mount, list = {};
    L.groups.forEach(function (g) { g.items.forEach(function (q) { tot++; if (own.indexOf(q.id) >= 0) got++; list[q.id] = q; }); });
    view = 'yardalbum'; mount = ydFrame('album');
    h = '<div class="ydalb"><header><b>' + ydL('АЛЬБОМ НАКЛЕЕК', 'STICKER ALBUM') + '</b><button type="button" id="ydalbx">' + (from === 'yard' ? ydL('← ДВОР', '← BACKYARD') : ydL('← НАЗАД', '← BACK')) + '</button></header>' +
      '<p class="ydcap" id="ydcap">' + ydL('Собрано: ', 'Collected: ') + got + ydL(' из ', ' of ') + tot + ydL('. Нажми на наклейку.', '. Tap a sticker.') + '</p>';
    L.groups.forEach(function (g) {
      var n = g.items.filter(function (q) { return own.indexOf(q.id) >= 0; }).length;
      h += '<h3>' + g.title + '<i>' + n + ' / ' + g.items.length + '</i></h3><div class="ydgrid">' + g.items.map(function (q) { var has = own.indexOf(q.id) >= 0; return '<button type="button" class="ydst' + (has ? '' : ' ydst--no') + (q.rare ? ' ydst--rare' : '') + '" data-yst="' + esc(q.id) + '" aria-label="' + esc(has ? q.name : ydL('Пустое место', 'Empty spot')) + '">' + (has ? '<canvas width="60" height="60"></canvas>' : '?') + '</button>'; }).join('') + '</div>';
    });
    mount.innerHTML = h + '</div>';
    Array.prototype.forEach.call(mount.querySelectorAll('.ydst canvas'), function (c) { try { list[c.parentNode.getAttribute('data-yst')].draw(c); } catch (e) {} });
    mount.onclick = function (e) {
      var b = e.target.closest ? e.target.closest('[data-yst]') : null, q, has; if (!b) return; q = list[b.getAttribute('data-yst')]; has = own.indexOf(q.id) >= 0;
      document.getElementById('ydcap').textContent = has ? q.name + (q.rare ? ydL('. Редкая наклейка.', '. Rare sticker.') : '.') : ydL('Пусто. ', 'Empty. ') + q.how;
      Array.prototype.forEach.call(mount.querySelectorAll('.ydst'), function (z) { z.classList.toggle('on', z === b); });
    };
    document.getElementById('ydalbx').onclick = function () { if (from === 'yard') ydGo(); else { ydClose(); if (from === 'locker' && typeof starsScreen === 'function') starsScreen(); else home(); } };
  }
  // кнопки для главного экрана, шкафчика и настроек
  function ydHubBtn(big) { return big('yard', ydL('ВЫЙТИ ВО ДВОР', 'GO OUT TO THE BACKYARD'), ydL('ребята, собака, игры и наклейки', 'the kids, the dog, games and stickers'), 'data-act="yardgo" data-hub="yardgo"', { wide: 1, hl: !(S.ft && S.ft.yard) }); }
  function ydAlbumBtn() { return ydOpenOk() ? '<button class="opt" type="button" data-act="yardalbum"><b>' + ydL('АЛЬБОМ НАКЛЕЕК ▶', 'STICKER ALBUM ▶') + '</b><span>' + ydL('Двор, 3 на 3, аэрохоккей, матч дня. Собрано: ', 'Backyard, 3 on 3, air hockey, daily game. Collected: ') + ydSync().length + '</span></button>' : ''; }
  function ydGeoBtn() {
    if (!YD_GEO || !ydOpenOk()) return ''; var g = ydS().dv.geo;
    return '<button class="opt" type="button" data-act="yardgeo"><b>' + (g === 'yes' ? ydL('ПОГОДА ВО ДВОРЕ: КАК ЗА ОКНОМ', 'BACKBACKYARD WEATHER: LIKE OUTSIDE') : g === 'no' ? ydL('ПОГОДА ВО ДВОРЕ: ПО КАЛЕНДАРЮ', 'BACKBACKYARD WEATHER: BY THE CALENDAR') : ydL('ПОГОДА ВО ДВОРЕ: ДВОР СПРОСИТ', 'BACKBACKYARD WEATHER: THE BACKYARD WILL ASK')) + '</b><span>' +
      (g === 'yes' ? ydL('Телефон сообщает примерное место, только чтобы узнать погоду. Место не сохраняется. Нажми, чтобы выключить.', 'Your phone shares a rough location, only to check the weather. It is never stored. Tap to turn off.') : g === 'no' ? ydL('Место не спрашивается. Нажми, чтобы двор спросил снова.', 'Location is never asked. Tap to let the backyard ask again.') : ydL('При входе во двор будет один вопрос про погоду за окном. Нажми, чтобы не спрашивал.', 'The backyard will ask once about the weather outside. Tap to skip the question.')) + '</span></button>';
  }
  if (typeof window !== 'undefined') window.__yard = { run: function () { return YD && YD.run; }, game: function () { return YD ? YD.game || (YD.el.className.indexOf('album') >= 0 ? 'album' : 'yard') : ''; }, sync: ydSync, go: ydGo, play: ydGame, close: ydClose };   // для автопроверки yardcheck.js
  // честная строка для раздела «Для родителей»: единственное обращение игры наружу
  function ydGeoNote() { return YD_GEO ? '<p class="note">' + ydL('Погода во дворе: если ребёнок сам разрешит, телефон сообщает примерное место (с точностью около 10 км) службе погоды. Место не сохраняется. Выключить можно в настройках.', 'Backyard weather: if the child allows it, the phone shares a rough location (within about 10 km) with a weather service. The location is never stored. You can turn it off in the settings.') + '</p>' : ''; }
  function ydWipe() { try { localStorage.removeItem('ce_stickers'); localStorage.removeItem('ce-air2-boss'); } catch (e) {} }   // «Начать заново» стирает и двор: общий список наклеек и титул аэрохоккея
  function yardAct(a, el) {
    if (a === 'yardgo') { S.ft = S.ft || {}; S.ft.yard = 1; if (S.night) S.ft.night = 1; /* метка «новое» у двора после трёх матчей с холодной головой гаснет, когда зашёл во двор */ ydGo(); return true; }
    if (a === 'yardalbum') { ydAlbum(view === 'stars' ? 'locker' : 'home'); return true; }
    if (a === 'yardgeo') { var d = ydS().dv; d.geo = d.geo === 'yes' ? 'no' : d.geo === 'no' ? '' : 'no'; save(); if (typeof settings === 'function') settings(); return true; }
    return false;
  }

