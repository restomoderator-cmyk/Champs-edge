  /* ---------- сцены между матчами: фигурки в раздевалке и в машине, реплики в пузырях ---------- */
  var SCENE = (function () {
    var SKIN = '#e8b796', INK = '#181425';
    function sh(hex, f) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; function k(v) { v = f < 0 ? v * (1 + f) : v + (255 - v) * f; return Math.max(0, Math.min(255, Math.round(v))); } return 'rgb(' + k(r) + ',' + k(g) + ',' + k(b) + ')'; }
    function R(c, col, x, y, w, h) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); }
    function A(c, col, a, x, y, w, h) { c.globalAlpha = a; R(c, col, x, y, w, h); c.globalAlpha = 1; }
    var CAST = {
      you: { art: 'hero', name: 'ТЫ', shirt: '#2ce8f5', hair: '#b86f50' },
      sht: { art: 'barbell', name: 'ШТАНГА', shirt: '#2ce8f5', hair: '#feae34' },
      bat: { art: 'dad', name: 'БАТЯ', shirt: '#2ce8f5', hair: '#3e2731', stubble: true },
      ded: { art: 'grandfather', name: 'ДЕД', shirt: '#3a4466', hair: '#c0cbdc', beard: true },
      anya: { art: 'anna', name: 'АНЯ', shirt: '#feae34', hair: '#9e2835', long: true },
      pr: { art: 'prince', name: 'ПРИНЦ', shirt: '#3b55b8', hair: '#262b44' }
    };
    function head(c, x, y, s, o) {
      function P(col, px, py, w, h) { R(c, col, x + px * s, y + py * s, w * s, h * s); }
      if (o.long) { P(o.hair, -1, 2, 14, 11); P(sh(o.hair, -0.3), 11, 4, 2, 9); }
      P(SKIN, 0, 1, 12, 11); P(sh(SKIN, -0.18), 10, 1, 2, 11); P(sh(SKIN, -0.18), 1, 11, 10, 1); P(sh(SKIN, 0.25), 1, 3, 1, 4);
      P(o.hair, 0, 0, 12, 3); P(o.hair, 0, 3, 1, 4); P(o.hair, 11, 3, 1, 4); P(sh(o.hair, 0.3), 2, 0, 5, 1); P(sh(o.hair, -0.3), 9, 1, 3, 2);
      var e = o.emo, ey = 5, B = sh(o.hair, -0.4); if (o.calm && e === 'joy') e = 'smirk';
      if (e === 'joy') { P(INK, 2, ey + 1, 3, 1); P(INK, 2, ey, 1, 1); P(INK, 4, ey, 1, 1); P(INK, 7, ey + 1, 3, 1); P(INK, 7, ey, 1, 1); P(INK, 9, ey, 1, 1); P(B, 2, 3, 3, 1); P(B, 7, 3, 3, 1); P(INK, 3, 8, 6, 3); P('#ffffff', 3, 8, 6, 1); P('#e43b44', 4, 10, 4, 1); P('#f2a0a0', 1, 7, 2, 1); P('#f2a0a0', 9, 7, 2, 1); }
      else if (e === 'sad') { P('#ffffff', 2, ey, 3, 2); P('#ffffff', 7, ey, 3, 2); P(INK, 3, ey + 1, 2, 1); P(INK, 8, ey + 1, 2, 1); P(B, 2, 4, 1, 1); P(B, 3, 3, 2, 1); P(B, 7, 3, 2, 1); P(B, 9, 4, 1, 1); P(INK, 4, 9, 4, 1); P(INK, 3, 10, 1, 1); P(INK, 8, 10, 1, 1); }
      else if (e === 'stern') { P(INK, 2, 4, 4, 1); P(INK, 6, 4, 4, 1); P(INK, 1, 3, 2, 1); P(INK, 9, 3, 2, 1); P('#ffffff', 2, ey, 3, 1); P('#ffffff', 7, ey, 3, 1); P(INK, 3, ey, 2, 1); P(INK, 7, ey, 2, 1); P(sh(SKIN, -0.3), 5, 6, 2, 2); P(INK, 4, 9, 5, 1); }
      else if (e === 'wow') { P('#ffffff', 2, ey - 1, 3, 3); P('#ffffff', 7, ey - 1, 3, 3); P(INK, 3, ey - 1, 2, 2); P(INK, 8, ey - 1, 2, 2); P(B, 2, 2, 3, 1); P(B, 7, 2, 3, 1); P(INK, 5, 9, 2, 2); }
      else if (e === 'smirk') { P('#ffffff', 2, ey, 3, 2); P('#ffffff', 7, ey, 3, 2); P(INK, 3, ey, 2, 2); P(INK, 8, ey, 2, 2); P(B, 2, 3, 3, 1); P(B, 7, 2, 3, 1); P(INK, 4, 9, 4, 1); P(INK, 8, 8, 1, 1); }
      else { P('#ffffff', 2, ey, 3, 2); P('#ffffff', 7, ey, 3, 2); P(INK, 3, ey, 2, 2); P(INK, 8, ey, 2, 2); P(B, 2, 3, 3, 1); P(B, 7, 3, 3, 1); P(INK, 4, 9, 4, 1); }
      if (o.blink && e !== 'joy' && e !== 'wow') { P(SKIN, 2, ey, 3, 2); P(SKIN, 7, ey, 3, 2); P(INK, 2, ey + 1, 3, 1); P(INK, 7, ey + 1, 3, 1); }
      if (o.beard) { P('#c0cbdc', 0, 8, 2, 4); P('#c0cbdc', 10, 8, 2, 4); P('#c0cbdc', 2, 10, 8, 2); P('#8b9bb4', 9, 10, 3, 2); if (e === 'stern') P(INK, 4, 9, 5, 1); }
      if (o.stubble) { A(c, '#3e2731', 0.35, x, y + 9 * s, 12 * s, 3 * s); }
      if (o.talk && e !== 'joy' && e !== 'wow') { if (e === 'sad' || e === 'stern') P(INK, 5, 9, 2, 2); else P(INK, 4, 9, 4, 2); }
      if (o.glasses) { P(INK, 1, 4, 5, 1); P(INK, 6, 4, 5, 1); P(INK, 1, 7, 5, 1); P(INK, 6, 7, 5, 1); P(INK, 1, 4, 1, 4); P(INK, 5, 4, 2, 4); P(INK, 10, 4, 1, 4); }
    }
    function emote(c, kind, x, y) {
      if (kind === 'sweat') { R(c, '#2ce8f5', x + 1, y, 2, 2); R(c, '#2ce8f5', x, y + 2, 4, 3); R(c, '#ffffff', x + 1, y + 2, 1, 1); }
      if (kind === 'laugh') { R(c, '#fee761', x, y + 3, 1, 3); R(c, '#fee761', x + 3, y, 1, 4); R(c, '#fee761', x + 6, y + 3, 1, 3); }
      if (kind === 'bang') { R(c, '#fee761', x, y, 3, 6); R(c, '#fee761', x, y + 8, 3, 3); }
      if (kind === 'dots') { R(c, '#ffffff', x - 2, y + 2, 14, 7); R(c, INK, x, y + 4, 2, 2); R(c, INK, x + 4, y + 4, 2, 2); R(c, INK, x + 8, y + 4, 2, 2); }
      if (kind === 'anger') { R(c, '#e43b44', x, y + 2, 7, 2); R(c, '#e43b44', x + 2, y, 2, 7); }
    }
    // фигуры художника: поза 40 на 84 точки и отдельная голова с эмоцией (assets/ch_*.png и fc_*.png). Нет файла: рисуем кодом, как раньше
    (function () { if (typeof AS === 'undefined' || typeof img !== 'function') return; var k, n = 0; for (k in AS) if (/^(ch|fc)_/.test(k) && !img(k) && IMG[k]) { n++; IMG[k].onload = function () { if (--n === 0 && typeof homeRoom === 'function') try { homeRoom(); } catch (e) {} }; } })();
    function artPose(o) {
      var a = o.art, p = o.pose, up = o.arm === 'up', sit = p === 'sit' || p === 'slump', pr = o.prop;
      if (a === 'hero') return p === 'slump' ? 'slump' : p === 'sit' ? (up ? 'up' : 'sit') : 'stand';
      if (a === 'barbell') return up ? 'up' : pr === 'note' ? (sit ? 'sit_note' : 'stand_note') : sit ? 'sit' : 'stand';
      if (a === 'dad') return pr === 'note' ? (sit ? 'sit_note' : 'stand_note') : sit ? 'sit' : 'stand';
      if (a === 'grandfather') return pr === 'note' || pr === 'paper' ? (sit ? 'sit_' : '') + pr : sit ? 'sit' : up || p === 'point' ? 'point' : 'cross';
      if (a === 'anna') return sit ? 'sit' : p === 'cross' || o.emo === 'stern' || o.emo === 'smirk' ? 'pockets' : 'stand';
      if (a === 'prince') return sit ? 'sit' : 'stand';
      // вторая сдача художника (11 декабря): у взрослого героя «рука вверх» и «поник» сидя, у тренера «показывает рукой» стоя
      if (a === 'hero2' || a === 'hero3') return p === 'slump' ? 'sit_sad' : sit ? (up ? 'sit_hand' : 'sit') : 'stand';
      if (a === 'hero4') return sit ? 'sit' : up || p === 'point' ? 'stand_hand' : 'stand';
      if (a === 'kid') return p === 'slump' ? 'sit_sad' : sit ? 'sit' : 'stand';
      if (a === 'cap' && o.suit2) return 'stand_suit';
      return sit ? 'sit' : 'stand';
    }
    // кто из персонажей путей 2, 3 и пути Деда нарисован художником (11 декабря): облик -> имя в файлах. Нет файла: старый облик из SKINS
    var SKIN2 = { kor: 'king', kep: 'cap', shef: 'chief', mal: 'kid', prez: 'president', otc: 'father', dt: 'hero4', d0: 'quiet', d1: 'spark', d2: 'stand' };
    // где у позы голова: смещение лица от верха рамки 40 на 84 (opisanie-posadki-lic.txt; у сидячих детей фигура опущена на лавку на 6 и 9 рядов)
    function artOff(b, p) {
      if (b === 'hero') return p === 'stand' ? 15 : p.indexOf('stand_kit') === 0 ? 10 : 9;
      var sit = p.indexOf('sit') === 0;
      if (b === 'kid') return sit ? 18 : 12;
      if (b === 'quiet') return sit ? 24 : 21;
      if (b === 'spark') return sit ? 23 : 20;
      if (b === 'stand') return sit ? 23 : 22;
      return b === 'anna' ? 6 : b === 'hero2' ? 4 : b === 'father' ? 2 : 0;
    }
    // лиц пока нет, художник дорисует: берём ближайшее. Пришёл файл: строку убрать
    var FACE_WAIT = {}; /* три недостающих лица пришли 14 декабря (fc_spark_stern_c/o, fc_hero2_stern_o) */
    // форма бирюзовая: перекрашивается в цвет команды
    var UNI = { hero: 1, dad: 1, barbell: 1, kid: 1, hero2: 1, hero3: 1, quiet: 1, spark: 1, stand: 1 };
    // облики: кто из персонажей без своей фигуры художника на чьей фигуре нарисован. Волосы и форма перекрашиваются
    var SKINS = { kor: 'dad', kep: 'barbell', shef: 'prince', mal: 'hero', prez: 'dad', dt: 'grandfather', otc: 'dad', d0: 'hero', d1: 'hero', d2: 'hero' };
    var HAIR0 = { hero: '#b86f50', dad: '#3e2731', barbell: '#feae34', grandfather: '#c0cbdc', prince: '#262b44', anna: '#9e2835' }, SK = {};
    function hex3(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
    // перекраска фигуры: base чья фигура, hair новый цвет волос (или ''), shirt новый цвет формы (или ''), opt: s без щетины, k без красных полос
    function skinned(name, base, hair, shirt, opt) {
      var id = name + '|' + hair + '|' + shirt + '|' + opt; if (SK[id]) return SK[id]; var im = img(name); if (!im || !im.complete || !im.naturalWidth) return null;
      try { var cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight; var g = cv.getContext('2d'); g.drawImage(im, 0, 0); var d = g.getImageData(0, 0, cv.width, cv.height), q = d.data, i, r, gg, bl, v, n, H = hair ? hex3(hair) : null, T = shirt ? (typeof shirt === 'string' ? hsl.apply(null, hex3(shirt)) : shirt) : null, hx;
        function put(c3, k) { q[i] = Math.max(0, Math.min(255, Math.round(c3[0] * k))); q[i + 1] = Math.max(0, Math.min(255, Math.round(c3[1] * k))); q[i + 2] = Math.max(0, Math.min(255, Math.round(c3[2] * k))); }
        for (i = 0; i < q.length; i += 4) { if (!q[i + 3]) continue; r = q[i]; gg = q[i + 1]; bl = q[i + 2]; hx = (r << 16) | (gg << 8) | bl; v = hsl(r, gg, bl);
          if (H) { n = 0;
            if (base === 'hero') n = hx === 0x3c1c0f ? 1 : hx === 0x4c3426 ? 1.25 : 0;
            else if (base === 'dad') n = hx === 0x3c1c0f ? 1 : hx === 0x4d2a1c ? 1.25 : 0;
            else if (base === 'barbell') n = v[0] >= 40 && v[0] <= 64 && v[1] > 0.5 ? (v[2] > 0.8 ? 1.3 : 1) : 0;
            else if (base === 'prince') n = hx === 0x353535 ? 1 : hx === 0x4c4b4b ? 1.2 : hx === 0x555252 ? 1.3 : hx === 0x707070 ? 1.5 : 0;
            else if (base === 'grandfather') n = hx === 0xc0cbdc || hx === 0xc0cbdb ? 1 : hx === 0x747f90 ? 0.65 : hx === 0xf6f7f8 ? 1.25 : 0;
            if (n) { put(H, n); continue; } }
          if (opt.indexOf('s') >= 0 && (hx === 0xc0997f || hx === 0x614d3f)) { q[i] = 0xe8; q[i + 1] = 0xb7; q[i + 2] = 0x96; continue; }
          if (opt.indexOf('k') >= 0 && hx === 0xe43b44) { q[i] = 0x26; q[i + 1] = 0x2b; q[i + 2] = 0x44; continue; }
          if (T && T.em && hx === 0x1d979f) { q[i] = T.em[0]; q[i + 1] = T.em[1]; q[i + 2] = T.em[2]; continue; }
          if (T && v[0] >= 160 && v[0] <= 202 && v[1] > 0.25) { n = T.length === 3 && typeof shirt !== 'string' ? rgb(T[0], Math.min(1, v[1] * T[1]), Math.min(1, v[2] * T[2])) : rgb(T[0], Math.min(1, v[1] * T[1] / 0.91), Math.min(1, v[2] * T[2] / 0.57)); q[i] = n[0]; q[i + 1] = n[1]; q[i + 2] = n[2]; } }
        g.putImageData(d, 0, 0); cv.complete = true; cv.naturalWidth = cv.width; cv.naturalHeight = cv.height; SK[id] = cv; return cv; } catch (e) { return im; }
    }
    function manArt(c, x, y, o) {
      if (typeof img !== 'function' || o.long && !o.art) return false;
      // чья фигура: своя (o.art; у героя по возрасту o.age: 2 юноша, 3 взрослый), своя по облику (SKIN2), чужая по облику (SKINS) или по приметам (борода: Дед, щетина: Батя, иначе герой)
      var b2 = SKIN2[o.skin] && AS['ch_' + SKIN2[o.skin] + '_stand.png'] ? SKIN2[o.skin] : '', base = o.art === 'hero' && o.age > 1 && AS['ch_hero' + o.age + '_stand.png'] ? 'hero' + o.age : o.art || b2 || SKINS[o.skin] || (o.beard ? 'grandfather' : o.stubble ? 'dad' : o.glasses ? 'prince' : 'hero'), own = !!o.art || !!b2, real = !!b2 || o.art === 'hero' && base !== 'hero', sit = o.pose === 'sit' || o.pose === 'slump';
      var hair = !own && o.hair && o.hair !== HAIR0[base] ? o.hair : '', shirt = o.tint ? TINT[o.tint] : UNI[base] && o.shirt && o.shirt !== '#2ce8f5' ? o.shirt : '';
      var opt = real ? '' : (o.skin === 'prez' ? 's' : '') + (o.suit && base === 'prince' ? 'k' : '') + (o.tint === 'coach' ? 'c' : '');
      // у героя «строгое» лицо художника читается как улыбка: на злых и обиженных репликах берём хмурое
      var pa = { art: base, pose: o.pose, arm: o.arm, emo: o.emo, prop: o.prop, suit2: o.suit2 }, p = artPose(pa), emo = o.emo || 'norm'; if (base === 'hero' && emo === 'stern') emo = 'sad'; if (o.calm && emo === 'joy') emo = 'smirk';
      // нет нужной позы с предметом или сидячей: обычная поза, предмет дорисуем кодом, сидячую соберём из стоячей
      if (!AS['ch_' + base + '_' + p + '.png'] && /_(note|paper)$/.test(p)) p = artPose({ art: base, pose: o.pose, arm: o.arm, emo: o.emo, suit2: o.suit2 });
      var cut = sit && !AS['ch_' + base + '_' + p + '.png'] && /sit/.test(p); if (cut) p = base === 'grandfather' ? 'cross' : base === 'cap' && o.suit2 ? 'stand_suit' : 'stand';
      // герой стоя в форме: своя фигура художника (с листом в руке или без). Нет файла: собираем из сидячей с длинными ногами. Фигура в куртке остаётся для улицы (o.coat)
      var kit = base === 'hero' && p === 'stand' && (!o.coat || o.prop === 'paper') && o.arm !== 'up' ? (o.prop === 'paper' && AS['ch_hero_stand_kit_note.png'] ? 'stand_kit_note' : !o.coat && AS['ch_hero_stand_kit.png'] ? 'stand_kit' : '') : '';
      var uni = !kit && base === 'hero' && p === 'stand' && !o.coat; if (kit) p = kit; if (uni) p = o.arm === 'up' ? 'up' : 'sit';
      o._prop = /_(note|paper)$/.test(p);
      var bn = 'ch_' + base + '_' + p + '.png', fn = 'fc_' + base + '_' + emo + '_' + (o.talk ? 'o' : 'c') + '.png'; if (!AS[fn] && FACE_WAIT[fn]) fn = FACE_WAIT[fn]; if (!img(fn)) fn = 'fc_' + base + '_norm_c.png';
      if ((base === 'king' || base === 'cap') && o.tint && o.tint !== 'coat' && o.tint !== 'coach' && AS['ch_' + base + '_' + p + '_2.png']) bn = 'ch_' + base + '_' + p + '_2.png';
      function get(nm) { if (o.tint === 'coach') return recolor(nm, 'coach'); return hair || shirt || opt ? skinned(nm, base, hair, shirt, opt) : img(nm); }
      var b = get(bn), f = /_sad$/.test(p) ? null : get(fn);
      if (!b || !b.complete || !b.naturalWidth) return false;
      // сцена опускает «поник» на 4 точки под старую фигуру героя; у новых фигур «поник» сидит на лавке, как все
      if (p === 'sit_sad' && o.pose === 'slump') y -= 4;
      var off = artOff(base, p), t, g = real ? 1 : (o.grow || 1) * (o.sc || 1), fy = y - 1 + off / 2, sy = cut ? 37 : uni ? 41 : 39;
      if (g !== 1) { c.save(); c.translate(x + 8, y + 41); c.scale(g, g); c.translate(-(x + 8), -(y + 41)); }
      if (!o.ghost) A(c, '#000000', 0.3, x - 2, y + sy, 20, 3);
      if (o.ghost) c.globalAlpha = 0.5;
      // сидячей фигуры нет (Президент, Отец, Кэп в костюме): берём стоячую без четырёх рядов ног, ступни там же, где у сидящих
      if (cut) { c.drawImage(b, 0, 0, 40, 66, x - 2, y - 1, 20, 33); c.drawImage(b, 0, 70, 40, 14, x - 2, y + 32, 20, 7); }
      else if (uni) { c.drawImage(b, 0, 0, 40, 66, x - 2, y - 1, 20, 33); c.drawImage(b, 0, 66, 40, 4, x - 2, y + 32, 20, 6.5); c.drawImage(b, 0, 70, 40, 5, x - 2, y + 38.5, 20, 2.5); }
      else c.drawImage(b, x - 2, y - 1, 20, 42);
      if (f && f.complete && f.naturalWidth) c.drawImage(f, x - 2, fy, 20, f.naturalHeight / 2);
      if (p === 'slump' && (t = get('ch_hero_slump_top.png')) && t.complete) c.drawImage(t, x - 2, y - 1, 20, 42);
      // поднятая рука взрослого героя поверх края волос
      if (p === 'sit_hand' && AS['ch_' + base + '_sit_hand_top.png'] && (t = get('ch_' + base + '_sit_hand_top.png')) && t.complete) c.drawImage(t, x - 2, y - 1, 20, 42);
      // приметы поверх фигуры: очки, рубашка с галстуком, щетина
      // у своих фигур художника (real) очки, костюм и щетина уже нарисованы
      if (o.glasses && !real) { var gy = fy + (base === 'prince' ? 6 : 5.5); R(c, INK, x + 2, gy, 5, 0.5); R(c, INK, x + 8, gy, 5, 0.5); R(c, INK, x + 2, gy + 2, 5, 0.5); R(c, INK, x + 8, gy + 2, 5, 0.5); R(c, INK, x + 2, gy, 0.5, 2.5); R(c, INK, x + 6.5, gy, 2, 0.5); R(c, INK, x + 6.5, gy, 0.5, 2.5); R(c, INK, x + 8, gy, 0.5, 2.5); R(c, INK, x + 12.5, gy, 0.5, 2.5); }
      if (o.suit && !real) { var pz = base === 'prince', ty = y + (pz ? 16.5 : 15.5), th = pz ? 5 : 9.5; R(c, '#f4f4f4', x + 5.5, ty, 5.5, th); R(c, '#e43b44', x + 7.5, ty + 0.5, 1.5, th + (pz ? 2 : -1)); R(c, '#9e2835', x + 7, ty + 0.5, 2.5, 1.5); }
      if (o.stubble && base !== 'dad' && !real) A(c, '#3e2731', 0.28, x + 3, fy + (base === 'barbell' ? 11 : 9.5), 10, 3);
      c.globalAlpha = 1;
      if (o.emote && !o.ghost) emote(c, o.emote, x + 15, y - 9 + off / 2);
      if (g !== 1) c.restore();
      return true;
    }
    // предмет в руке: лист или блокнот (PROPS: в какой сцене, у кого и на каких репликах)
    var PROPS = { '13a': [['you', 'paper', 2, 99]], '14a': [['you', 'paper', 0, 0]], '16c': [['you', 'paper', 0, 2]], '35a': [['ded', 'paper', 1, 2]], '41c': [['ded', 'note', 0, 99]], '59a': [['bat', 'note', 2, 2], ['you', 'note', 3, 99]], '17k': [['ded', 'note', 6, 6]], '12m': [['sht', 'note', 0, 1]],
      '0d0p': [['dt', 'note', 5, 5]], '0d0s4': [['dt', 'note', 0, 0]], '0d1p': [['dt', 'note', 5, 5]], '0d2p': [['dt', 'note', 5, 5]] };
    function prop(c, x, y, o) { var px = x + 12, py = y + (o.pose === 'cross' || o.pose === 'point' ? 17 : 21);
      R(c, INK, px - 0.5, py - 0.5, 7, 8);
      if (o.prop === 'paper') { R(c, '#f4f4f4', px, py, 6, 7); R(c, '#8b9bb4', px + 1, py + 1.5, 4, 0.5); R(c, '#8b9bb4', px + 1, py + 3, 4, 0.5); R(c, '#e43b44', px + 1, py + 4.5, 3, 1); }
      else { R(c, '#733e39', px, py, 6, 7); R(c, '#b86f50', px, py, 1, 7); R(c, '#fee761', px + 2, py + 1.5, 3, 1); R(c, '#f4f4f4', px + 5.5, py + 0.5, 0.5, 6); } }
    function man(c, x, y, o) { o._prop = false; man0(c, x, y, o); if (o.prop && !o._prop) prop(c, x, y, o); }
    function man0(c, x, y, o) {
      if (manArt(c, x, y, o)) return;
      if (o.sc && !o._s) { c.save(); c.translate(x + 8, y + 40); c.scale(o.sc, o.sc); c.translate(-(x + 8), -(y + 40)); o._s = 1; man0(c, x, y, o); o._s = 0; c.restore(); return; }
      var S0 = o.shirt, D = sh(S0, -0.3), L = sh(S0, 0.25), P = '#262b44', sit = o.pose === 'sit' || o.pose === 'slump', by = y + 12, hx = x + 2, hy = y;
      A(c, '#000000', 0.3, x - 2, y + (sit ? 33 : 39), 20, 3);
      if (sit) { R(c, P, x + 1, by + 13, 14, 5); R(c, sh(P, 0.2), x + 1, by + 13, 14, 1); R(c, P, x + 2, by + 18, 5, 6); R(c, P, x + 9, by + 18, 5, 6); R(c, INK, x + 1, by + 23, 6, 3); R(c, INK, x + 9, by + 23, 6, 3); }
      else { R(c, P, x + 2, by + 14, 5, 12); R(c, P, x + 9, by + 14, 5, 12); R(c, sh(P, 0.2), x + 2, by + 14, 1, 12); R(c, INK, x + 1, by + 25, 7, 3); R(c, INK, x + 8, by + 25, 7, 3); }
      if (o.pose === 'slump') { by += 3; hy += 5; hx += 1; }
      R(c, S0, x, by, 16, 14); R(c, D, x + 12, by, 4, 14); R(c, L, x, by, 12, 1); R(c, D, x, by + 12, 16, 2); if (o.suit) { R(c, '#f4f4f4', x + 5, by, 6, 6); R(c, '#e43b44', x + 7, by + 1, 2, 9); R(c, L, x + 3, by, 2, 8); R(c, L, x + 11, by, 2, 8); } else { R(c, '#ffffff', x + 5, by + 4, 5, 5); R(c, D, x + 6, by + 5, 3, 3); }
      if (o.pose === 'cross') { R(c, D, x - 1, by + 5, 18, 5); R(c, L, x - 1, by + 5, 18, 1); R(c, SKIN, x - 1, by + 6, 3, 3); R(c, SKIN, x + 14, by + 7, 3, 3); }
      else if (o.pose === 'slump') { R(c, S0, x - 3, by + 2, 4, 9); R(c, D, x + 15, by + 2, 4, 9); R(c, SKIN, x + 2, by + 11, 4, 3); R(c, sh(SKIN, -0.18), x + 10, by + 11, 4, 3); }
      else { R(c, S0, x - 3, by + 1, 4, 11); R(c, L, x - 3, by + 1, 4, 1); R(c, SKIN, x - 3, by + 12, 4, 3); if (o.arm === 'up') { R(c, S0, x + 15, by - 6, 4, 8); R(c, SKIN, x + 15, by - 9, 4, 3); } else { R(c, D, x + 15, by + 1, 4, 11); R(c, sh(SKIN, -0.18), x + 15, by + 12, 4, 3); } }
      R(c, sh(SKIN, -0.18), hx + 4, hy + 11, 4, 2);
      head(c, hx, hy, 1, o);
      if (o.emote) emote(c, o.emote, hx + 13, hy - 9);
    }
    function big(c, x, y, o) { c.setTransform(3, 0, 0, 3, x * 2, y * 2); man(c, 0, 0, o); c.setTransform(2, 0, 0, 2, 0, 0); }
    function locker(c, x, col, tone) {
      R(c, sh(tone, -0.45), x, 62, 40, 78); R(c, sh(tone, -0.2), x + 2, 64, 36, 3); R(c, sh(tone, -0.6), x + 2, 67, 36, 71); R(c, '#5a6988', x + 4, 70, 32, 2);
      R(c, col, x + 10, 74, 20, 26); R(c, sh(col, -0.3), x + 25, 74, 5, 26); R(c, sh(col, 0.25), x + 10, 74, 15, 2); R(c, col, x + 6, 76, 4, 12); R(c, sh(col, -0.3), x + 30, 76, 4, 12); R(c, '#ffffff', x + 16, 82, 8, 9);
      R(c, '#feae34', x + 8, 112, 10, 14); R(c, sh('#feae34', -0.35), x + 15, 112, 3, 14); R(c, '#181425', x + 22, 118, 12, 10);
    }
    function room(c, warm) {
      var tone = warm ? '#4a3f5c' : '#2f3d5e';
      var g = c.createLinearGradient(0, 0, 0, 220); g.addColorStop(0, sh(tone, -0.35)); g.addColorStop(0.65, tone); g.addColorStop(1, sh(tone, -0.2)); c.fillStyle = g; c.fillRect(0, 0, 320, 220);
      for (var k = 0; k < 8; k++) locker(c, k * 40, '#2ce8f5', tone);
      R(c, '#b86f50', 0, 140, 320, 7); R(c, sh('#b86f50', 0.25), 0, 140, 320, 1); R(c, sh('#b86f50', -0.4), 0, 147, 320, 3);
      for (var b = 0; b < 4; b++) R(c, sh(tone, -0.55), 20 + b * 90, 150, 5, 22);
      var f = c.createLinearGradient(0, 172, 0, 220); f.addColorStop(0, sh(tone, 0.12)); f.addColorStop(1, sh(tone, -0.3)); c.fillStyle = f; c.fillRect(0, 172, 320, 48);
      for (var t = 0; t < 320; t += 32) A(c, '#000000', 0.12, t, 172, 1, 48); A(c, '#000000', 0.12, 0, 196, 320, 1);
      [70, 230].forEach(function (lx) { var lg = c.createRadialGradient(lx, 20, 4, lx, 110, 150); lg.addColorStop(0, warm ? 'rgba(254,231,97,0.34)' : 'rgba(192,230,255,0.3)'); lg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = lg; c.fillRect(0, 0, 320, 220); R(c, '#ffffff', lx - 10, 6, 20, 3); R(c, '#3a4466', lx - 12, 3, 24, 3); });
      R(c, '#181425', 150, 198, 12, 7); R(c, '#c0cbdc', 151, 203, 10, 2);
    }
    // Вечер, дорога до арены пешком
    function street(c) {
      var g = c.createLinearGradient(0, 0, 0, 220); g.addColorStop(0, '#181425'); g.addColorStop(0.7, '#3a2f55'); g.addColorStop(1, '#262b44'); c.fillStyle = g; c.fillRect(0, 0, 320, 220);
      for (var i = 0; i < 26; i++) R(c, '#ffffff', (i * 53) % 320, (i * 29) % 60, 1, 1);
      for (var b = 0; b < 7; b++) { var bx = b * 50 - 10, bh = 40 + (b * 37) % 40; R(c, '#262b44', bx, 150 - bh, 42, bh); for (var w = 0; w < 6; w++) if ((b + w) % 3) R(c, '#feae34', bx + 6 + (w % 3) * 12, 150 - bh + 8 + Math.floor(w / 3) * 14, 5, 6); }
      R(c, '#5a6988', 0, 150, 320, 30); R(c, '#8b9bb4', 0, 150, 320, 2); for (var t = 0; t < 320; t += 26) R(c, '#3a4466', t, 152, 1, 28);
      R(c, '#3a4466', 0, 180, 320, 40); R(c, '#262b44', 0, 180, 320, 3); for (var d = 0; d < 320; d += 40) R(c, '#fee761', d + 6, 200, 20, 2);
      [40, 280].forEach(function (lx) { R(c, '#5a6988', lx, 60, 3, 100); R(c, '#fee761', lx - 6, 56, 15, 5); var lg = c.createRadialGradient(lx, 62, 2, lx, 120, 90); lg.addColorStop(0, 'rgba(254,231,97,0.35)'); lg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = lg; c.fillRect(0, 40, 320, 180); });
    }
    // Пузырь: крупный текст, табличка с именем говорящего, хвост тянется к его голове
    function bubbleN(c, text, fs) { var n = 0, line = ''; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.font = '600 ' + fs + 'px Handjet, "Arial Narrow", sans-serif'; text.split(' ').forEach(function (w) { var t = line ? line + ' ' + w : w; if (c.measureText(t).width > 572 && line) { n++; line = w; } else line = t; }); c.restore(); return n + (line ? 1 : 0); }
    function bubble(c, text, name, hx, hy, kind, fs, low) {
      fs = fs || 36; var FNT = '600 ' + fs + 'px Handjet, "Arial Narrow", sans-serif', lh = fs / 2;
      c.setTransform(1, 0, 0, 1, 0, 0); c.font = FNT; c.textBaseline = 'top';
      var ls = [], line = ''; text.split(' ').forEach(function (w) { var t = line ? line + ' ' + w : w; if (c.measureText(t).width > 572 && line) { ls.push(line); line = w; } else line = t; }); if (line) ls.push(line);
      c.setTransform(2, 0, 0, 2, 0, 0); var bh = ls.length * lh + 8, by = low ? Math.max(15, Math.round(hy - bh - 20)) : 15, col = kind === 'hard' ? '#fee761' : kind === 'low' ? '#c0cbdc' : '#ffffff', tx = Math.max(24, Math.min(296, hx));
      c.fillStyle = '#0e0c18'; c.beginPath(); c.moveTo(tx - 8, by + bh); c.lineTo(tx + 10, by + bh); c.lineTo(hx + 2, hy + 2); c.closePath(); c.fill();
      R(c, '#0e0c18', 10, by + 2, 304, bh); R(c, col, 8, by, 304, bh);
      c.fillStyle = col; c.beginPath(); c.moveTo(tx - 6, by + bh - 1); c.lineTo(tx + 6, by + bh - 1); c.lineTo(hx, hy); c.closePath(); c.fill();
      c.setTransform(1, 0, 0, 1, 0, 0); c.font = '16px "Press Start 2P", monospace'; var nw = c.measureText(name).width + 20; c.setTransform(2, 0, 0, 2, 0, 0);
      R(c, '#0e0c18', 8, by - 13, nw / 2 + 2, 14); R(c, '#2ce8f5', 8, by - 13, nw / 2, 13);
      c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = INK; c.fillText(name, 26, (by - 13) * 2 + 6); c.font = FNT; ls.forEach(function (l, n) { c.fillText(l, 30, (by + 3) * 2 + n * fs); }); c.setTransform(2, 0, 0, 2, 0, 0);
    }
    // Реплика: [кто, текст, 'кто=эмоция:значок:поза кто=...', вид пузыря]. Состояние копится от реплики к реплике.
    var DATA = {
      '1a': { title: 'ПЕРВЫЙ ДЕНЬ', bg: 'room', warm: true, cast: { you: [40, 112, 'stand'], sht: [124, 102, 'sit'], bat: [188, 102, 'sit'] }, lines: [
        ['sht', 'О, новенький! Шкафчик у окна не бери, там дует. Будешь Малой.', 'sht=joy you=wow'],
        ['you', 'У меня вообще-то имя есть.', 'you=stern:anger sht=joy:laugh bat=smirk'],
        ['sht', 'У всех есть. Я вот Штанга: попадаю в неё чаще, чем в ворота. Моё имя уже и мама не помнит.', 'sht=joy::sit+up you=norm'],
        ['bat', 'Батя. Мне девятнадцать. Для них это динозавр, только с правами.', 'bat=smirk sht=norm::sit'],
        ['ded', 'Малой. Первая смена твоя.', 'ded=stern::cross@262,112 you=wow:bang sht=wow bat=norm', 'hard'],
        ['ded', 'Клюшку вижу. Коньки вижу. Кто ты без шайбы, малой?', 'ded=stern you=sad:dots', 'hard'],
        ['sht', 'Это он так здоровается. Мне в первый день сказал «шнурки». Просто «шнурки». Тебе хоть вопрос достался.', 'sht=smirk you=norm', 'low']
      ] },
      '1b': { title: 'ПОСЛЕ ПЕРВОГО МАТЧА', bg: 'room', warm: true, cast: { you: [70, 102, 'sit'], sht: [140, 102, 'sit'], bat: [10, 102, 'sit'], ded: [256, 114, 'cross'] }, make: function () {
        var m = S.mem1 || { w: 1, tops: 0, foc: 0 }, v = (S.values[0] || 'Упорство').toLowerCase(), L = [];
        if (m.w > 0) { L.push(['sht', 'Стоп. Ты точно новенький? Я тут три года, и у меня так не выходит. Это нечестно.', 'sht=joy:laugh:sit+up you=smirk bat=norm ded=stern']); L.push(['you', 'Оно само. Я не специально.', 'you=norm sht=joy::sit']); }
        else if (m.w < 0) { L.push(['sht', 'Первый блин. У меня таких блинов на всю масленицу.', 'sht=smirk you=sad:sweat:slump bat=norm ded=stern']); L.push(['you', 'Это всё из-за меня. Можно не утешать.', 'you=sad::slump']); }
        else { L.push(['sht', 'Ничья в первый день. Я в свой первый день вышел на лёд в чехлах.', 'sht=joy:laugh:sit+up you=smirk bat=norm ded=stern']); L.push(['you', 'В чехлах? Серьёзно?', 'you=norm sht=joy::sit']); }
        if (m.tops >= 3) L.push(['bat', 'Малой, а бросок-то не малой.', 'bat=wow you=wow:bang:sit sht=joy']);
        else L.push(m.w > 0 ? ['bat', 'Само получается у тех, кто много бросает. У меня вот само не получается.', 'bat=smirk you=norm::sit'] : m.w < 0 ? ['bat', 'Испортить матч в одиночку надо уметь. Ты пока не умеешь.', 'bat=smirk you=wow::sit sht=joy:laugh'] : ['bat', 'Серьёзно. Я видел. Очко есть очко, садись.', 'bat=smirk you=norm::sit']);
        L.push(m.foc ? ['ded', 'Перед броском ты замираешь. Не теряй это.', 'ded=stern you=wow sht=wow', 'hard'] : ['ded', 'Щёлкаешь не глядя. Быстро. Посмотрим, надолго ли тебя хватит.', 'ded=stern you=sad:sweat sht=norm', 'hard']);
        L.push(['ded', 'Ты мне сказал: ' + v + '. Я записал. Я всё записываю.', 'ded=stern you=wow:dots', 'hard']);
        L.push(['sht', 'Правда записывает. У него там мои оценки за девятый класс. Зачем?!', 'sht=smirk you=smirk', 'low']);
        L.push(['ded', 'И ещё. Ошибся на тренировке: сделай движение, выдохни, скажи слово. На это уходит три секунды. Штанга, не смейся, ты следующий.', 'ded=stern you=norm', 'hard']);
        return L; }, lines: [['sht', '...', '']] },
      '2a': { title: 'ПО ДОРОГЕ НА ИГРУ', bg: 'street', cast: { you: [96, 118, 'stand'], anya: [176, 118, 'stand'] }, lines: [
        ['anya', 'Ты молчишь уже четыре светофора.', 'anya=smirk you=sad'],
        ['you', 'Там в составе все на голову выше меня.', 'you=sad:sweat'],
        ['anya', 'В прямом смысле?', 'anya=norm'],
        ['you', 'В прямом. Я проверял у шкафчиков.', 'you=stern'],
        ['anya', 'Отлично. Значит, шайбу внизу они видят хуже тебя.', 'anya=joy you=wow:bang'],
        ['anya', 'А что будет, если ты ошибёшься? Ну вот прямо совсем.', 'anya=norm you=sad:dots'],
        ['you', 'Посадят на скамейку. Навсегда. И напишут на ней моё имя.', 'you=sad:sweat'],
        ['anya', 'Зато своя скамейка. Иди уже. Хуже, чем молчать четыре светофора, не будет.', 'anya=joy:laugh you=smirk']
      ] },
      '2b': { title: 'РАЗДЕВАЛКА ПОСЛЕ ИГРЫ', bg: 'room', warm: true, cast: { you: [70, 102, 'sit'], sht: [140, 102, 'sit'], bat: [10, 102, 'sit'], ded: [256, 114, 'cross'] }, make: function () {
        var m = MR(2), said = DI('after_goal'), v = S.values.map(function (x) { return x.toLowerCase(); }).join(', '), L = [];
        if (m.hot >= 8 || !m.cooled) { L.push(['sht', 'Не грузись. Я в прошлом сезоне забил в свои ворота. Дважды. В одном матче.', 'sht=joy:laugh:sit+up you=sad:sweat:slump bat=norm ded=stern']); L.push(['you', 'И что тебе сказали?', 'you=wow::sit sht=joy::sit']); L.push(['sht', 'Что у меня хотя бы бросок поставлен.', 'sht=smirk you=smirk']); }
        else { L.push(['ded', 'Ошибку я видел. Все видели. Следующую смену я тоже видел.', 'ded=stern you=wow:bang sht=wow bat=norm', 'hard']); L.push(['sht', 'Это он хвалит. Лет через пять привыкнешь.', 'sht=smirk you=norm', 'low']); }
        if (said === 0) L.push(['bat', '«Моя». Ты сказал это вслух. Я такое слышу раз в сезон.', 'bat=smirk you=norm sht=wow']);
        else if (said === 2) L.push(['bat', '«Отыграю сам». И пошёл отыгрывать. Злой, но пошёл. Только партнёра в следующий раз не оставляй одного.', 'bat=stern you=norm sht=norm']);
        else if (said === 1) L.push(['bat', 'Ты промолчал и собрался. Тоже способ.', 'bat=norm you=norm']);
        if (m.w > 0 && m.riv >= 2) { L.push(['sht', 'Там твоя Аня орала громче всей трибуны. Она хоть поняла, что мы выиграли?', 'sht=joy:laugh:sit+up you=smirk']); L.push(['you', 'Она спросила, почему судья в полоску.', 'you=joy sht=joy::sit']); }
        if (v) L.push(['ded', 'Вчера ты сказал: ' + v + '. Сегодня я это ' + (m.cooled ? 'видел.' : 'пока не увидел.'), 'ded=stern you=wow:dots', 'hard']);
        L.push(['ded', 'Завтра выезд. Там громко. Автобус в семь. Штанга, в семь утра.', 'ded=stern you=norm sht=sad:sweat', 'hard']);
        return L; }, lines: [['ded', '...', '']] },
      '3a': { title: 'ГОСТЕВАЯ РАЗДЕВАЛКА', bg: 'room', warm: false, cast: { you: [70, 102, 'sit'], sht: [140, 102, 'sit'], bat: [10, 102, 'sit'], ded: [256, 114, 'cross'] }, make: function () {
        var w = S.reset && S.reset.w, L = [];
        L.push(['sht', 'Тут пахнет чужими носками. И слышите? За стенкой кричалку учат.', 'sht=wow you=norm bat=norm ded=stern']);
        L.push(['you', 'Про кого?', 'you=wow']);
        L.push(['sht', 'Про тебя. «Малой, иди домой». В рифму не попали, но стараются.', 'sht=joy:laugh:sit+up you=sad:sweat']);
        L.push(['bat', 'Запомнили. Значит, боятся. Или смеются. Сейчас выясним.', 'bat=smirk sht=norm::sit you=norm']);
        L.push(['ded', 'Шум ты не выключишь. Чем ты его перекроешь?', 'ded=stern you=wow:dots', 'hard']);
        L.push(['you', w ? '«' + w + '».' : 'Словом. Своим.', 'you=stern']);
        L.push(['ded', 'Найди одно слово. Не речь, а одно слово. Когда трибуны полезут в голову, скажи его себе.', 'ded=stern you=norm', 'hard']);
        return L; }, lines: [['sht', '...', '']] },
      '3b': { title: 'ПОСЛЕ ВЫЕЗДА', bg: 'room', warm: false, cast: { you: [70, 102, 'sit'], sht: [140, 102, 'sit'], bat: [10, 102, 'sit'], ded: [256, 114, 'cross'] }, make: function () {
        var m = MR(3), w = S.reset && S.reset.w, L = [];
        if (m.w > 0) L.push(['sht', 'Слышишь? Тишина. Это они нас уважают. Или ушли за пирожками.', 'sht=joy:laugh:sit+up you=smirk bat=smirk ded=stern']);
        else { L.push(['bat', 'Они кричали на тебя весь матч. На меня за три года не крикнули ни разу. На слабых не кричат.', 'bat=smirk you=sad::slump sht=norm ded=stern']); L.push(['you', 'Это комплимент?', 'you=wow::sit']); L.push(['bat', 'Это наблюдение.', 'bat=smirk you=smirk']); }
        if (m.trig >= 3 || m.tops >= 3) { L.push(['you', 'В третьем периоде они кричали «Малой» по-другому. Слышали?', 'you=wow sht=norm::sit']); L.push(['sht', 'Показалось. Хотя нет. Не показалось.', 'sht=wow you=joy']); }
        L.push(w && m.trig > 0 ? ['ded', '«' + w + '». Хорошее слово. Я его запомнил.', 'ded=stern you=wow:bang sht=norm::sit', 'hard'] : ['ded', 'Своё слово ты сегодня так и не сказал. Трибуны сказали за тебя.', 'ded=stern you=sad:sweat sht=norm::sit', 'hard']);
        L.push(['ded', 'На тренировке делай так же: отвлёкся, сказал своё слово. За час наберётся раз десять. У Штанги наберётся сто.', 'ded=stern you=norm', 'hard']);
        return L; }, lines: [['sht', '...', '']] },
      '4a': { title: 'СОСТАВ', bg: 'room', warm: false, cast: { you: [70, 102, 'sit'], bat: [140, 102, 'sit'], ded: [236, 112, 'cross'] }, make: function () {
        var w = S.reset && S.reset.w, L = [];
        L.push(['ded', 'Состав на первый период. Малой, ты пока сидишь.', 'ded=stern you=wow:bang bat=norm', 'hard']);
        L.push(['you', 'За что?', 'you=stern:anger']);
        L.push(['ded', 'Ни за что. Сидишь.', 'ded=stern you=sad:dots']);
        if (w) L.push(['ded', '«' + w + '». Так ты себе говоришь? Вот и скажи.', 'ded=stern you=stern', 'hard']);
        L.push(['bat', 'Двигайся. Я на этой скамейке третий год сижу лучше всех в лиге.', 'bat=smirk you=sad::slump']);
        L.push(['bat', 'Садись, я нагрел. Вопрос один: ты сейчас в игре или в обиде?', 'bat=norm you=sad:dots:sit']);
        return L; }, lines: [['ded', '...', '']] },
      '4b': { title: 'ПОСЛЕ ИГРЫ', bg: 'room', warm: true, cast: { you: [70, 102, 'sit'], bat: [140, 102, 'sit'], sht: [216, 102, 'sit'] }, make: function () {
        var d = DI('coach'), L = [];
        L.push(['bat', d === 0 ? 'Ты спросил его прямо. Я за три года не спросил ни разу.' : d === 1 ? 'Ты за них болел громче трибун. Я слышал.' : d === 2 ? 'Молчать тоже надо уметь. Но не так.' : 'Знаешь, что видно со скамейки? Всё.', 'bat=norm you=norm sht=norm']);
        L.push(['you', 'Ты поэтому не злишься, что мало играешь?', 'you=wow']);
        L.push(['bat', 'Злюсь. Просто сижу при этом с пользой.', 'bat=smirk you=smirk']);
        L.push(['sht', 'Он врёт. Он там семечки ест.', 'sht=joy:laugh:sit+up bat=stern:anger', 'low']);
        L.push(['bat', 'Один совет, и я снова молчу. Когда мало играл, перечитай вечером свои три черты. Я сам так делаю. Только никому не рассказывай.', 'bat=norm you=norm sht=norm::sit']);
        return L; }, lines: [['bat', '...', '']] },
      '4c': { title: 'ЗАБЫТАЯ ПЕРЧАТКА', bg: 'room', warm: false, cast: { you: [150, 112, 'stand'] }, lines: [
        ['you', 'Перчатку забыл. Как всегда.', 'you=norm'],
        ['ded', 'Да, тот самый. Которого вы не взяли.', 'ded=stern::cross@344,112 you=wow', 'low'],
        ['you', 'Это он про меня?', 'you=wow:dots'],
        ['ded', 'Да. «Не дорастёт». Это писал я.', 'ded=stern you=sad:bang', 'low'],
        ['you', '...', 'you=sad:dots']
      ] },
      '5a': { title: 'ПО ДОРОГЕ НА ИГРУ', bg: 'street', cast: { you: [96, 118, 'stand'], anya: [176, 118, 'stand'] }, lines: [
        ['you', 'Он сказал, что я не дорасту. Дед. Какому-то человеку из Академии.', 'you=sad anya=norm'],
        ['anya', 'И что ты будешь делать? Доказывать ему или себе?', 'anya=stern you=stern:anger'],
        ['you', 'А есть разница? Счёт-то один.', 'you=stern'],
        ['anya', 'По-моему, это разные матчи.', 'anya=smirk you=wow:dots'],
        ['anya', 'Ты когда-нибудь играл просто так? Не для кого-то, а потому что нравится?', 'anya=norm you=sad'],
        ['you', 'Давно. Во дворе, с воротами из портфелей.', 'you=sad:dots anya=norm']
      ] },
      '5b': { title: 'ПОСЛЕ ИГРЫ', bg: 'room', warm: true, cast: { you: [70, 102, 'sit'], sht: [140, 102, 'sit'], bat: [10, 102, 'sit'], ded: [256, 114, 'cross'] }, make: function () {
        var m = MR(5), L = [];
        if (m.flows >= 1) L.push(['sht', 'Что это сейчас было? Не знаю, что ты делал, но не останавливайся!', 'sht=joy:laugh:sit+up you=smirk bat=norm ded=stern']);
        L.push(m.w > 0 ? ['bat', 'Сегодня на тебя было приятно смотреть. Я редко это говорю. Я вообще редко говорю.', 'bat=smirk you=wow:bang sht=wow::sit ded=stern'] : ['bat', 'Ты играл против него, а не за нас. Это видно с лавки.', 'bat=stern you=sad:sweat:slump sht=norm::sit ded=stern']);
        if (m.flows >= 2) L.push(['sht', 'Дед что-то пишет в блокнот. На играх он никогда не пишет. Или нам конец, или нам премия.', 'sht=wow you=wow::sit', 'low']);
        else L.push(['you', m.w > 0 ? 'Я сегодня просто играл. Странное чувство. Мне понравилось.' : 'Я хотел ему доказать. А он даже не смотрел.', 'you=norm::sit bat=norm']);
        return L; }, lines: [['bat', '...', '']] },
      '6a': { title: 'ПЕРЕД КОНЦОВКОЙ', bg: 'room', warm: false, cast: { you: [70, 102, 'sit'], sht: [140, 102, 'sit'], bat: [10, 102, 'sit'], ded: [256, 114, 'cross'] }, lines: [
        ['ded', 'Концовку играет звено Малого.', 'ded=stern you=wow:bang sht=wow bat=norm', 'hard'],
        ['sht', 'А можно я заболею? У меня уже колено чешется.', 'sht=sad:sweat you=norm'],
        ['ded', 'В конце все хотят не ошибиться. Мне нужен тот, кто хочет забить.', 'ded=stern you=norm sht=norm', 'hard'],
        ['you', 'Почему я? Вы же сами сказали, что я...', 'you=stern:anger'],
        ['ded', 'Что я сказал, обсудим потом. Сейчас концовка.', 'ded=stern you=sad:dots', 'hard']
      ] },
      '6b': { title: 'ПОСЛЕ ИГРЫ', bg: 'room', warm: true, cast: { you: [70, 102, 'sit'], sht: [140, 102, 'sit'], bat: [10, 102, 'sit'], ded: [256, 114, 'cross'] }, make: function () {
        var m = MR(6), L = [];
        L.push(m.ge > 0 ? ['sht', 'Я знал. То есть надеялся. То есть закрыл глаза.', 'sht=joy:laugh:sit+up you=smirk bat=smirk ded=stern'] : ['sht', 'Ну вот. Теперь мы попадаем в штангу вдвоём.', 'sht=sad:sweat you=sad::slump bat=norm ded=stern']);
        if (m.bz > 0) L.push(['bat', 'Вся скамейка выбежала. Дед не двинулся. Сказал в пустоту: «Ну наконец-то».', 'bat=smirk you=wow:bang:sit sht=joy::sit']);
        L.push(['sht', 'Ту шайбу я отдал тебе сам. Запомни это. Когда-нибудь попрошу вернуть, с процентами.', 'sht=smirk you=norm::sit', 'low']);
        return L; }, lines: [['sht', '...', '']] },
      '7a': { title: 'ГОРОД ПЕРЕД ДЕРБИ', bg: 'street', cast: { you: [96, 118, 'stand'], anya: [176, 118, 'stand'] }, lines: [
        ['anya', 'Весь город в их шарфах. А это кто на афише?', 'anya=wow you=stern'],
        ['you', 'Принц. Его так даже учителя зовут.', 'you=stern:dots'],
        ['anya', 'Это тот, кого взяли вместо тебя? Симпатичный.', 'anya=smirk you=stern:anger'],
        ['anya', 'Что? Я просто сказала.', 'anya=joy:laugh you=smirk']
      ] },
      '7p': { title: 'ПЕРЕД ДЕРБИ', bg: 'room', warm: false, cast: { you: [70, 102, 'sit'], sht: [140, 102, 'sit'], bat: [10, 102, 'sit'] }, lines: [
        ['bat', 'Тебя сегодня будут выводить. Специально. У них для этого отдельный человек.', 'bat=stern you=norm sht=sad:sweat'],
        ['bat', 'Вопрос один: кто кем управляет. Ты злостью или она тобой.', 'bat=norm you=wow:dots']
      ] },
      '7b': { title: 'ПОСЛЕ ДЕРБИ', bg: 'room', warm: true, cast: { you: [70, 102, 'sit'], sht: [140, 102, 'sit'], pr: [236, 112, 'stand'] }, make: function () {
        var m = MR(7), L = [];
        if (S.jd) L.push(['sht', S.jd.c ? 'Тот гол был чистый. Все видели. А ты даже не дёрнулся.' : 'Тот гол был чистый. Но потом ты минуту играл с судьёй, а не с ними.', S.jd.c ? 'sht=wow you=smirk pr=norm' : 'sht=sad you=stern pr=norm']);
        if (m.w > 0) L.push(['sht', 'Мы обыграли Принца! Ну, ты обыграл. Я присутствовал.', 'sht=joy:laugh:sit+up you=joy pr=norm']);
        if (m.ft) { L.push(['pr', 'Понятно.', 'pr=stern you=stern sht=norm::sit', 'low']); L.push(['pr', 'Деду привет передай. Он меня два года тренировал.', 'pr=stern you=wow:bang']); }
        else { L.push(['pr', 'А, это тебя тогда не взяли.', 'pr=norm you=stern:anger sht=wow::sit']); L.push(['pr', 'Передай Деду привет. Он меня два года тренировал. Единственный, кто говорил мне «нет».', 'pr=smirk you=wow:bang']); }
        L.push(['you', 'Дед тренировал Принца. Значит, он работал в Академии.', 'you=wow:dots sht=wow']);
        return L; }, lines: [['pr', '...', '']] },
      '8a': { title: 'БЕЗ ДЕДА', bg: 'room', warm: false, cast: { you: [70, 102, 'sit'], bat: [140, 102, 'sit'], sht: [216, 102, 'sit'] }, lines: [
        ['bat', 'Деда сегодня нет. Состав читаю я. Почерк у него как у врача, так что не привыкайте.', 'bat=stern you=norm sht=wow'],
        ['you', 'Я искал фломастер для доски. Нашёл папку.', 'you=sad:dots bat=norm'],
        ['you', 'Лист просмотра. Моя фамилия. «Не дорастёт». И подпись Деда. Значит, тогда мне не послышалось.', 'you=stern:anger bat=norm sht=wow:bang'],
        ['bat', 'Теперь ты видел это сам. Играть будешь или дверью хлопнешь?', 'bat=stern you=sad:dots']
      ] },
      '8b': { title: 'ПОСЛЕ ИГРЫ', bg: 'room', warm: true, cast: { you: [70, 102, 'sit'], bat: [140, 102, 'sit'], sht: [216, 102, 'sit'] }, make: function () {
        var m = MR(8), L = [];
        L.push(['bat', 'Я знал с первого дня. Дед сказал: этого парня я привёз сюда сам. Присмотри за ним. И молчи.', 'bat=norm you=wow:bang sht=wow']);
        L.push(['you', 'И ты молчал? Я с тобой на одной лавке сижу!', 'you=stern:anger']);
        L.push(['bat', 'Я капитан. Мне приходится молчать и о вещах похуже.', 'bat=smirk you=sad:dots']);
        L.push(m.w > 0 ? ['sht', 'Мы выиграли без тренера. Давайте ему не скажем, а то зазнаемся.', 'sht=joy:laugh:sit+up you=smirk bat=smirk', 'low'] : ['sht', 'Без Деда мы как без рук. С Дедом тоже, но там хоть виноватый есть.', 'sht=smirk you=smirk bat=smirk', 'low']);
        return L; }, lines: [['bat', '...', '']] },
      '9a': { title: 'ВЕЧЕР ПЕРЕД ИГРОЙ', bg: 'street', cast: { you: [96, 118, 'stand'], anya: [176, 118, 'stand'] }, make: function () {
        var w = 0, cl = 0, n = 0, gm = 0, q, L = [], lim = typeof CID === 'function' ? CID(9) : 9; for (q = 1; q < lim; q++) { if ((S.res || {})[q] != null) gm++; if ((S.res || {})[q]) w++; if (S.mr && S.mr[q]) { n++; if (S.mr[q].cooled) cl++; } }
        L.push(['you', 'Лист с его подписью. Ношу с собой третий день. Уже помялся.', 'you=sad:dots anya=norm']);
        L.push(['anya', 'Я ничего не понимаю в хоккее. Поэтому я всё записывала.', 'anya=smirk you=wow:bang']);
        L.push(['anya', (w > 0 ? 'Матчей сыграно: ' + gm + '. Побед: ' + w + '. Я считала.' : 'Матчей сыграно: ' + gm + '. Ты вышел на каждый. Я считала.'), 'anya=norm you=norm']);
        if (n >= 4) L.push(['anya', 'В ' + cl + ' матчах из ' + n + ' ты после каждой пропущенной сначала остывал. Я ставила галочки.', 'anya=norm you=wow']);
        L.push(MR(7).ft ? ['anya', 'В дерби ты подрался. Я закрыла глаза.', 'anya=stern you=smirk:sweat'] : ['anya', 'В дерби тебя выводили весь матч. Ты не ответил.', 'anya=smirk you=norm']);
        L.push(['anya', 'Вот это всё делал человек, который не дорастёт?', 'anya=stern you=sad:dots']);
        L.push(['anya', 'Ложись спать. Или не ложись. Но телефон отдай.', 'anya=smirk you=smirk']);
        return L; }, lines: [['anya', '...', '']] },
      '9b': { title: 'ПОСЛЕ ИГРЫ', bg: 'room', warm: true, cast: { you: [70, 102, 'sit'], sht: [140, 102, 'sit'], bat: [10, 102, 'sit'], ded: [256, 114, 'cross'] }, make: function () {
        var m = MR(9), L = [];
        L.push(m.w > 0 ? ['ded', 'Играли без меня. Видел запись. Выговаривать не за что. Обидно даже.', 'ded=stern you=wow:bang sht=wow bat=smirk'] : ['ded', 'Видел запись. Проиграли как команда. Раньше проигрывали каждый сам по себе.', 'ded=stern you=sad sht=sad bat=norm']);
        L.push(['sht', 'Он вернулся. Все делаем вид, что не скучали.', 'sht=smirk you=smirk bat=smirk ded=stern', 'low']);
        if (DI('evening') === 0) { L.push(['you', 'Аня вернула телефон. На заставке Штанга попадает в штангу.', 'you=joy:laugh sht=wow:bang']); L.push(['sht', 'Это мой лучший кадр. Я там хотя бы попал.', 'sht=smirk you=joy']); }
        return L; }, lines: [['ded', '...', '']] },
      '10a': { title: 'ПЕРЕД ИГРОЙ', bg: 'room', warm: false, cast: { you: [70, 102, 'sit'], sht: [140, 102, 'sit'], bat: [10, 102, 'sit'] }, lines: [
        ['you', 'Штанга, ты чего молчишь?', 'you=norm sht=sad:dots:slump bat=norm'],
        ['sht', 'Нормально всё. Отстань.', 'sht=sad::slump you=wow', 'low'],
        ['bat', 'У него четыре матча без гола. Он считает. Мы делаем вид, что нет.', 'bat=norm you=sad sht=sad::slump', 'low'],
        ['bat', 'Когда ошибался ты, тебе было что себе сказать. А ему ты что скажешь?', 'bat=stern you=wow:dots']
      ] },
      '10b': { title: 'ПОСЛЕ ИГРЫ', bg: 'room', warm: true, cast: { you: [70, 102, 'sit'], sht: [140, 102, 'sit'], bat: [10, 102, 'sit'] }, make: function () {
        var d = DI('mate'), L = [];
        if (d === 0 || d === 1) { L.push(['sht', d === 0 ? 'Ты сказал мне то же, что тогда себе.' : 'Ты сказал: дыши. Я дышал. Помогло, не поверишь.', 'sht=norm you=norm bat=smirk']); L.push(['sht', 'Я слышал тогда. Я всё слышу, когда не шучу.', 'sht=smirk you=wow:bang']); }
        else { L.push(['sht', 'Ты сказал: докажем на льду. Я доказывал. Клюшку вот сломал, пока доказывал.', 'sht=smirk you=smirk bat=norm']); L.push(['bat', 'Он встал, потому что ты встал рядом. Злость на двоих легче. Но остывать вам обоим придётся по одному.', 'bat=stern you=norm sht=norm']); }
        return L; }, lines: [['sht', '...', '']] },
      '10c': { title: 'ТРЕНЕРСКАЯ', bg: 'room', warm: false, cast: { you: [100, 102, 'stand'], ded: [210, 114, 'stand'] }, make: function () {
        var c = DI('coach'), own = S.s4 && Object.keys(S.s4).length > 0, L = [];
        L.push(['you', 'Это ваша подпись.', 'you=stern:anger ded=stern']);
        L.push(['ded', 'Моя. Только это не весь лист. Вот оригинал, прочитай целиком.', 'ded=norm you=wow']);
        L.push(['you', '«В их системе не дорастёт. Там растят одинаковых».', 'you=wow:bang ded=norm']);
        L.push(['ded', 'Они оставили от этого два слова. Через месяц я оттуда ушёл.', 'ded=stern you=sad:dots']);
        L.push(['you', 'А звонок из Ледогорска? Мне сказали, что есть место.', 'you=stern ded=norm']);
        L.push(['ded', 'Звонил я. Места не было. Я его сделал.', 'ded=stern you=wow:bang', 'hard']);
        L.push(['you', 'Значит, меня взяли по вашей просьбе. А не потому, что я гожусь.', 'you=sad:dots ded=norm', 'low']);
        L.push(['ded', 'Я попросил только пустить тебя на лёд. Всё, что было потом, ты сделал сам.', 'ded=stern you=wow']);
        L.push(['ded', 'Сказать надо было в первый день. Я боялся, что ты развернёшься и уедешь.', 'ded=norm you=norm', 'low']);
        L.push(['you', 'А скамейка? Зачем вы меня посадили?', 'you=stern ded=norm']);
        L.push(['ded', 'В Академии смотрят, какой ты с шайбой. Я посадил тебя, чтобы увидеть, какой ты без неё.', 'ded=stern you=wow']);
        L.push(['ded', c === 0 ? 'Ты спросил, что исправить. Мало кто спрашивает.' : c === 1 ? 'Ты болел за тех, кто на льду. Этого в листах просмотра нет.' : 'Ты сидел и молчал. Я тоже так умею. Толку мало.', 'ded=smirk you=norm']);
        L.push(['ded', own ? 'Ты всё делал по-своему. Я потому и написал, что написал.' : 'Ты меня слушал. Не привыкай.', 'ded=smirk you=smirk']);
        return L; }, lines: [['ded', '...', '']] },
      '11a': { title: 'ОДИН ШАНС', bg: 'room', warm: false, cast: { you: [70, 102, 'sit'], sht: [140, 102, 'sit'], bat: [10, 102, 'sit'], ded: [256, 114, 'cross'] }, lines: [
        ['ded', 'Если победим, следующая игра с Академией. На трибуне будут скауты.', 'ded=stern you=wow:bang sht=wow bat=norm', 'hard'],
        ['sht', 'То есть если проиграем, всё? Отлично. Люблю, когда просто.', 'sht=smirk:sweat you=smirk'],
        ['ded', 'Сегодня я подсказывать не буду. Вам это уже не нужно.', 'ded=stern you=norm sht=norm'],
        ['ded', 'Или надо?', 'ded=smirk you=wow:dots', 'low']
      ] },
      '11b': { title: 'ПОСЛЕ ИГРЫ', bg: 'room', warm: true, cast: { you: [70, 102, 'sit'], sht: [140, 102, 'sit'], bat: [10, 102, 'sit'], ded: [256, 114, 'cross'] }, make: function () {
        var m = MR(11), L = [];
        if (m.w <= 0) L.push(['ded', 'Вы проиграли, а они всё равно едут. Попросили товарищескую игру. Подумайте, почему.', 'ded=stern you=sad sht=sad bat=norm']);
        L.push(['ded', 'Скауты едут за одним игроком. Мне назвали две фамилии. Ваши.', 'ded=stern you=wow:bang sht=wow:bang bat=norm', 'hard']);
        L.push(['sht', 'А можно они просто кинут монетку? Я за решку.', 'sht=sad:sweat you=sad:dots', 'low']);
        return L; }, lines: [['ded', '...', '']] },
      '12a': { title: 'ПРОСМОТР', bg: 'room', warm: false, cast: { you: [70, 102, 'sit'], sht: [140, 102, 'sit'], bat: [10, 102, 'sit'], ded: [256, 114, 'cross'] }, lines: [
        ['sht', 'Давай договоримся. Кого бы ни взяли, второй имеет право обидеться.', 'sht=stern you=norm bat=norm ded=stern'],
        ['sht', 'На неделю. Не больше.', 'sht=smirk you=smirk'],
        ['you', 'Договорились. Но если что, неделя моя.', 'you=norm sht=norm'],
        ['ded', 'Они приехали смотреть, кто из вас лучше. Я пришёл смотреть, кто вы.', 'ded=stern you=wow:dots sht=wow', 'hard']
      ] },
      '12p': { title: 'ПЕРЕД ВБРАСЫВАНИЕМ', bg: 'room', warm: false, cast: { you: [100, 102, 'sit'], pr: [210, 112, 'stand'] }, make: function () {
        return MR(7).ft ? [['you', 'Принц смотрит мимо меня. Значит, будет жёстко.', 'you=stern pr=stern', 'low'], ['pr', 'Играй.', 'pr=stern you=stern:anger']] : [['pr', 'Постарайся. Мне там одному скучно.', 'pr=smirk you=wow:bang'], ['you', 'Постараюсь. Ты только не зевай.', 'you=smirk pr=norm']]; }, lines: [['pr', '...', '']] },
      '12b': { title: 'ПОСЛЕ ПРОСМОТРА', bg: 'room', warm: true, cast: { you: [70, 102, 'sit'], sht: [140, 102, 'sit'], bat: [10, 102, 'sit'], ded: [256, 114, 'cross'] }, make: function () {
        var gave = DI('last') === 0, best = DI('coach') !== 2 && DI('truth') !== 2, L = [];
        if (gave) L.push(['sht', 'Она зашла. Ты видел? Она зашла.', 'sht=wow:bang:sit+up you=joy:laugh:sit+up bat=smirk ded=stern']);
        else { L.push(['sht', 'Я бы тоже бросил.', 'sht=norm you=sad:sweat bat=norm ded=stern']); L.push(['you', 'Нет. Ты бы отдал.', 'you=sad:dots sht=smirk', 'low']); }
        L.push(['bat', 'Ко мне подошёл человек из взрослой команды. Три года я ждал от них звонка. А он взял и приехал сам.', 'bat=wow you=wow:bang:sit sht=wow:bang:sit ded=smirk']);
        L.push(['bat', best ? 'Они смотрели, как я веду молодых. Мне было кого вести. Спасибо, Малой.' : 'Они смотрели, как я веду молодых. Ты мне работу не облегчал. Но спасибо.', 'bat=smirk you=joy sht=joy']);
        L.push(['ded', 'Просили передать: забирать тебя пока рано. Я ответил, что однажды они про тебя уже так писали. Смеялись не все.', 'ded=smirk you=smirk sht=joy:laugh']);
        return L; }, lines: [['bat', '...', '']] },
      '12c': { title: 'ПОСЛЕДНИЙ РАЗГОВОР СЕЗОНА', bg: 'room', warm: true, cast: { you: [70, 102, 'sit'], sht: [140, 102, 'sit'], bat: [10, 102, 'sit'], ded: [256, 114, 'cross'] }, make: function () {
        var bz = (S.ag && S.ag.buzz) || 0, nk = (typeof crowdNick === 'function' && crowdNick()) || 'Малой', L = [];
        L.push(['ded', DI('after_goal') === 0 && DI('mate') === 0 ? 'После своей ошибки ты сказал: следующая смена. После чужой сказал то же самое. Этому я не учил.' : 'После своей ошибки ты нашёл слова. Для чужой пока ищешь. Ищи.', 'ded=norm you=wow sht=norm bat=norm']);
        L.push(['ded', MR(7).ft ? 'В дерби ты подрался. Красиво. Больше не надо.' : 'В дерби тебя выводили три периода. Из себя ты не вышел.', 'ded=smirk you=smirk sht=smirk']);
        L.push(['ded', DI('last') === 0 ? 'На просмотре, при скаутах, ты отдал. Я тридцать лет в хоккее. Я такое видел раза три.' : 'На просмотре ты бросил сам. Я бы в твои годы тоже бросил. Потому я и тренер, а не игрок.', 'ded=stern you=norm sht=norm']);
        L.push(['ded', bz >= 2 ? 'И ' + bz + (bz < 5 ? ' гола' : ' голов') + ' с сиреной. Я думал, часы сломались.' : bz === 1 ? 'И гол с сиреной. Один. Я запомнил.' : (MR(5).flows >= 2 ? 'Когда у тебя всё получалось, я писал в блокнот. Я не пишу в блокнот.' : 'За сезон ты ни разу не хлопнул дверью. Я считал.'), 'ded=smirk you=joy sht=joy:laugh bat=smirk']);
        L.push(['sht', 'Какой он теперь Малой. За сезон вымахал, скоро меня догонит. Я мерил.', 'sht=smirk you=wow bat=smirk ded=stern']);
        L.push(['bat', nk === 'Малой' ? 'Тогда по фамилии. Заслужил.' : 'Тогда ' + nk + '. Трибуны давно так зовут.', 'bat=smirk you=joy:bang:sit+up sht=joy']);
        L.push(['ded', 'Меня зовут обратно. Я сказал: приду, когда там начнут растить разных.', 'ded=stern you=wow::sit sht=wow bat=norm']);
        L.push(['ded', 'Обещали подумать. Значит, я здесь надолго.', 'ded=smirk you=joy sht=joy:laugh bat=smirk']);
        L.push(['you', 'Телефон. Одно слово: «Обмен».', 'you=wow:bang sht=wow bat=norm ded=stern', 'low']);
        return L; }, lines: [['ded', '...', '']] }
    };
    function MR(id) { id = typeof CID === 'function' ? CID(id) : id; return (S.mr && S.mr[id]) || { w: 1, tops: 0, foc: 0, hot: 0, cooled: 1, you: 0, riv: 0, trig: 0, flows: 0, ge: 0, bz: 0, ft: 0 }; }
    function DI(k) { return S.di && S.di[k] != null ? S.di[k] : -1; }
    function stateAt(sc, i) {
      var st = {}, k; for (k in sc.cast) { st[k] = { x: sc.cast[k][0], y: sc.cast[k][1], pose: sc.cast[k][2], emo: 'norm', on: true }; for (var q in CAST[k]) st[k][q] = CAST[k][q]; }
      if (!sc.cast.ded) { st.ded = { on: false }; for (var q2 in CAST.ded) st.ded[q2] = CAST.ded[q2]; }
      for (var n = 0; n <= i; n++) { for (k in st) st[k].emote = ''; (sc.lines[n][2] || '').split(' ').forEach(function (tok) { if (!tok) return; var a = tok.split('='), id = a[0], at = a[1].split('@'), p = at[0].split(':'), o = st[id]; if (!o) return;
        o.on = true; o.emo = p[0] || o.emo; o.emote = p[1] || ''; if (p[2]) { var ps = p[2].split('+'); o.pose = ps[0]; o.arm = ps[1] || ''; } if (at[1]) { o.x = +at[1].split(',')[0]; o.y = +at[1].split(',')[1]; } }); }
      for (k in st) st[k].talk = k === sc.lines[i][0];
      return st;
    }
    function draw(c, key, i) {
      var sc = DATA[key], st = stateAt(sc, i), who = sc.lines[i][0], tx;
      c.imageSmoothingEnabled = false; c.setTransform(2, 0, 0, 2, 0, 0);
      if (sc.bg === 'street') street(c); else room(c, sc.warm);
      var ord = Object.keys(st).sort(function (a, b) { return st[a].y - st[b].y; }).filter(function (k) { return st[k].on && st[k].x != null; });
      ord.forEach(function (k) { big(c, st[k].x, st[k].y, st[k]); });
      // говорящий в свету, остальные чуть в тени
      c.fillStyle = 'rgba(14,12,24,.38)'; c.fillRect(0, 0, 320, 220); big(c, st[who].x, st[who].y, st[who]);
      bubble(c, text(key, i), CAST[who].name, st[who].x + 13, st[who].y + (st[who].pose === 'slump' ? 3 : -5), sc.lines[i][3]);
    }
    // раздевалка на главном экране: реплики зависят от того, как идёт сезон
    function homeLines() {
      var L = [], last = S.lp ? S.lp.id : S.last && S.last.id, win = S.lp ? S.lp.win : last && S.res && S.res[last], nk = (typeof crowdNick === 'function') ? crowdNick() : 'Малой';
      if (!S.done || !S.done[1]) return [['sht', 'Новенький? Садись, не съедим. Наверное.', 'sht=joy bat=norm'], ['bat', 'Клюшку держи крюком вниз. Остальному научим.', 'bat=smirk'], ['ded', 'Меньше разговоров. Через десять минут выход.', 'ded=stern::cross', 'hard']];
      if (last) L.push(win ? ['sht', 'Вот это мы вчера! Я, правда, опять в штангу. Но красиво.', 'sht=joy:laugh:sit+up bat=smirk'] : ['sht', 'Проиграли. Зато я нашёл, где у них в буфете пирожки.', 'sht=smirk bat=stern']);
      if (nk !== 'Малой' && !(typeof pxNx === 'function' && pxNx() > 20)) L.push(['bat', 'Слышал, как тебя зовут трибуны? ' + nk + '. Здесь ты всё равно Малой.', 'bat=smirk sht=joy']);
      if ((S.trust || 0) >= 2) L.push(['ded', 'Концовку оставляю за тобой. Не заставь пожалеть.', 'ded=stern::cross', 'hard']); else if (!(S.trust || 0) && S.done[4]) L.push(['ded', 'Голову остуди. Потом поговорим про игровое время.', 'ded=stern::cross', 'hard']);
      if ((S.room || 0) >= 2) L.push(['sht', 'С тобой удобно играть. Ты там, куда я отдаю.', 'sht=joy']); else if (S.done[4]) L.push(['sht', 'Ты только не убегай вперёд. Я же пас отдаю, а не открытку шлю.', 'sht=smirk bat=joy:laugh']);
      if ((S.rep || 0) >= 2) L.push(['bat', 'Внизу пацаны автограф просили. Не у меня.', 'bat=smirk sht=wow']);
      if (S.ag && S.ag.fights) L.push(['bat', 'Дрался красиво. Глупо, но красиво.', 'bat=smirk sht=joy:laugh']);
      L.push(['bat', 'Я на этой лавке третий сезон. Знаю, где не дует.', 'bat=smirk sht=norm']);
      L.push(['sht', 'Клею клюшку. Третью за неделю. Штанги, они твёрдые.', 'sht=sad:sweat bat=joy:laugh']);
      L.push(['ded', 'Следующая игра важнее прошлой. Всегда.', 'ded=stern::cross']);
      return L;
    }
    function home(c, i) { DATA.home = { title: 'РАЗДЕВАЛКА', bg: 'room', warm: true, cast: { sht: [44, 102, 'sit'], bat: [128, 102, 'sit'], ded: [244, 112, 'cross'] }, lines: homeLines() }; var n = DATA.home.lines.length; draw(c, 'home', ((i % n) + n) % n); return n; }
    // комната-меню: раздевалка во весь экран. Сверху стена со шкафчиками, посередине лавка, внизу тоннель на лёд
    // в сценах камера приближена к лавке: фигуры и лица крупнее
    var ZM = { z: 1, ox: 0, oy: 0 };
    function zbase(c) { c.setTransform(2 * ZM.z, 0, 0, 2 * ZM.z, -ZM.ox * 2 * ZM.z, -ZM.oy * 2 * ZM.z); }
    // круг 12: призрак Деда у камня. Не во весь рост: крупная светлая голова в небе над камнем, улыбается
    function skyHead(c, o) { zbase(c); var f = img('fc_grandfather_joy_' + (o.talk && Math.floor(Date.now() / 260) % 2 ? 'o' : 'c') + '.png'), t = Date.now() / 1000, x = Math.min(o.x + 2, ZM.ox + 320 / ZM.z - 78), y = o.y + 22 + Math.sin(t * 1.3) * 2; glow(c, x + 36, y + 30, 84, 'rgba(255,247,214,0.55)'); c.globalAlpha = 0.74; if (f && f.complete && f.naturalWidth) c.drawImage(f, x, y, 72, f.naturalHeight * 1.8); else { c.save(); c.translate(x + 12, y); head(c, 0, 0, 6, { hair: '#c0cbdc', beard: true, emo: 'joy' }); c.restore(); } c.globalAlpha = 1; }
    function big2(c, x, y, o) { if (o.ghost && o.sky) return skyHead(c, o); c.setTransform(4 * ZM.z, 0, 0, 4 * ZM.z, (x - ZM.ox) * 2 * ZM.z, (y - ZM.oy) * 2 * ZM.z); man(c, 0, 0, o); zbase(c); }
    function glow(c, x, y, r, col) { var g = c.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
    function stall(c, x, mine, num) {
      var wd = mine ? '#c98a5e' : '#8a5a44', dk = sh(wd, -0.45), jc = '#2ce8f5';
      R(c, dk, x, 66, 44, 112); R(c, wd, x, 66, 3, 112); R(c, wd, x + 41, 66, 3, 112); R(c, sh(wd, 0.2), x, 66, 44, 3); R(c, wd, x + 3, 86, 38, 3); R(c, sh(wd, -0.3), x + 3, 89, 38, 1);
      // шлем на полке
      R(c, INK, x + 13, 71, 18, 15); R(c, '#f4f4f4', x + 14, 72, 16, 13); R(c, '#c0cbdc', x + 26, 72, 4, 13); R(c, jc, x + 14, 76, 16, 3); R(c, INK, x + 17, 81, 10, 3);
      // свитер на крючке
      R(c, '#c0cbdc', x + 20, 91, 4, 3); R(c, INK, x + 9, 94, 26, 32); R(c, jc, x + 10, 95, 24, 30); R(c, sh(jc, -0.3), x + 28, 95, 6, 30); R(c, sh(jc, 0.3), x + 10, 95, 18, 2); R(c, INK, x + 5, 96, 5, 16); R(c, jc, x + 6, 97, 4, 14); R(c, INK, x + 34, 96, 5, 16); R(c, sh(jc, -0.3), x + 34, 97, 4, 14); R(c, '#ffffff', x + 10, 118, 24, 3);
      if (!mine) { R(c, '#ffffff', x + 17, 102, 10, 10); R(c, sh(jc, -0.3), x + 19, 104, 6, 6); }
      // щитки и коньки внизу
      R(c, '#feae34', x + 7, 150, 9, 18); R(c, sh('#feae34', -0.35), x + 13, 150, 3, 18); R(c, INK, x + 22, 158, 14, 11); R(c, '#c0cbdc', x + 21, 169, 16, 2);
      if (mine) { R(c, '#fee761', x - 1, 64, 46, 2); R(c, '#fee761', x - 1, 64, 2, 114); R(c, '#fee761', x + 43, 64, 2, 114); R(c, INK, x + 8, 132, 28, 12); R(c, '#fee761', x + 9, 133, 26, 10); }
    }
    // вечерняя улица в высоком кадре
    function street2(c) { var g = c.createLinearGradient(0, 0, 0, 480); g.addColorStop(0, '#0e0c18'); g.addColorStop(0.5, '#181425'); g.addColorStop(1, '#262b44'); c.fillStyle = g; c.fillRect(0, 0, 320, 480); for (var i = 0; i < 40; i++) R(c, '#ffffff', (i * 53) % 320, (i * 37) % 170, 1, 1); c.fillStyle = '#fee761'; c.beginPath(); c.arc(222, 100, 9, 0, 6.3); c.fill(); c.fillStyle = '#14111f'; c.beginPath(); c.arc(226, 97, 8, 0, 6.3); c.fill();
      c.save(); c.translate(0, 150); street(c); c.restore(); R(c, '#3a4466', 0, 370, 320, 110); for (var d = 0; d < 320; d += 40) R(c, '#fee761', d + 6, 420, 20, 2); R(c, '#262b44', 0, 370, 320, 3); }
    function scenePos(o, street) { if (o.x == null) return; if (street) { o.x = 20 + o.x * 0.9; o.y = 264; return; } var sit = o.pose === 'sit' || o.pose === 'slump'; o.x = 84 + o.x * 0.72; if (!sit && o.x > 258) o.x = 258; o.y = sit ? (o.pose === 'slump' ? 134 : 130) : 128; }
    // живой кадр сюжетной сцены: дыхание, моргание, речь
    function alive(st, who, fx) { var n = 0, k; for (k in st) { var o = st[k]; n++; if (o.x == null) continue; if (Math.sin(fx.t * 1.5 + n * 1.9) > 0.55) o.y -= 0.5; o.blink = ((fx.t + n * 1.37) % 3.6) < 0.15; o.talk = k === who && fx.typing && Math.floor(fx.t * 7) % 2 === 0; } }
    function snow(c, t) { for (var i = 0; i < 54; i++) { var near = i % 4 === 0, x = (i * 67 + Math.sin(t * 0.7 + i) * 7 + t * 5) % 320, y = (i * 41 + t * (13 + (i % 5) * 5)) % 480; A(c, '#ffffff', near ? 0.9 : 0.55, x, y, near ? 2 : 1, near ? 2 : 1); } }
    function streetFx(c, st, t, front) {
      if (!front) for (var b = 0; b < 7; b++) { var bx = b * 50 - 10, bh = 40 + (b * 37) % 40; for (var w = 0; w < 6; w++) { var lit = (b + w) % 3 !== 0, ph = Math.floor((t + b * 1.3 + w * 2.1) / 4.5); if ((b * 7 + w * 13 + ph * 5) % 8 === 0) R(c, lit ? '#262b44' : '#feae34', bx + 6 + (w % 3) * 12, 300 - bh + 8 + Math.floor(w / 3) * 14, 5, 6); } }
      if (front) { steam(); return; }
      var f = t % 6.1, off = f < 0.1 || (f > 0.22 && f < 0.3); if (off) { R(c, '#7a6a3a', 34, 206, 15, 5); A(c, '#0e0c18', 0.16, 0, 0, 320, 480); } else glow(c, 40, 262, 96, 'rgba(254,231,97,' + (0.1 + 0.03 * Math.sin(t * 2.3)).toFixed(3) + ')');
      function steam() { var n = 0; for (var k in st) { var o = st[k]; n++; if (!o.on || o.x == null) continue; var p = (t * 0.45 + n * 0.37) % 1; if (p < 0.6) A(c, '#ffffff', 0.34 * (1 - p / 0.6), o.x + 22 + p * 12, o.y + 18 - p * 14, 5 + p * 7, 3 + p * 5); } }
    }
    // комната художника: фон целиком, поверх живые детали (календарь по пройденным матчам, пустой шкафчик без подарков, люди, вывеска)
    function roomArt(c, art, st, fx, key) {
      var k, t, im, hb = !key && typeof hubArt === 'function'; if (hb) art = hubArt(art); c.drawImage(art, 0, 0); if (typeof spJersey === 'function') spJersey(c, key);
      // левая ножка лавки на рисунке попадает под сидящего с краю и читается как третья нога: закрываем её соседним куском пола (файл художника не меняется)
      for (k in st) if (st[k].on && st[k].x != null && !st[k].ghost && st[k].x < 112 && st[k].x + 40 > 100) { c.drawImage(art, 112, 196, 12, 18, 100, 196, 12, 18); break; }
      c.fillStyle = INK; c.font = '8px "Press Start 2P", monospace'; c.textBaseline = 'top'; c.textAlign = 'center'; c.fillText(String(S.num || ''), 101.5, 103); c.textAlign = 'left';
      var dn = 0; for (k in (S.done || {})) if (S.done[k]) dn++;
      for (k = 0; k < 9; k++) { var qx = 267 + (k % 3) * 14, qy = 76 + Math.floor(k / 3) * 16; R(c, k < dn ? '#63c74d' : k === dn ? '#fee761' : '#ffffff', qx, qy, 12, 14); R(c, '#e43b44', qx + 4, qy - 1, 4, 3); if (k < dn) { R(c, '#ffffff', qx + 5, qy + 4, 4, 1); R(c, '#ffffff', qx + 3, qy + 5, 6, 1); R(c, '#ffffff', qx + 3, qy + 6, 2, 2); } }
      var inv = S.inv || {}, has = false; for (k in inv) if (inv[k]) has = true; if (!has && (im = img('room_locker_empty.png'))) c.drawImage(im, 79, 73);
      if (fx) for (t = 0; t < 16; t++) A(c, '#fff7d6', 0.3 + 0.2 * Math.sin(fx.t * 1.3 + t), 84 + (t * 47 + fx.t * 3 + Math.sin(fx.t * 0.6 + t) * 5) % 190, 20 + (t * 31 + fx.t * (2 + t % 3)) % 150, 1, 1);
      Object.keys(st).sort(function (a, b) { return st[a].y - st[b].y; }).filter(function (q) { return st[q].on && st[q].x != null; }).forEach(function (q) { big2(c, st[q].x, st[q].y, st[q]); });
      if ((im = img(!key && typeof skPts === 'function' && skPts() > 0 ? 'room_board_hi.png' : 'room_board.png'))) c.drawImage(im, hb ? HUBP.board[0] : 232, hb ? HUBP.board[1] : 189);
      if (hb && typeof hubFront === 'function') hubFront(c, art);
      if (!key && (im = img('room_sign_ru.png'))) c.drawImage(im, 97, 344); // табличка двери только в раздевалке: в сценах на её месте кнопка «пропустить»
    }
    // ---------- правки 9 декабря: свои фоны под сцены не в раздевалке, перекраска формы, рост героя ----------
    // какой фон у сцены: по ключу. Нет в списке: раздевалка или улица, как раньше
    var BGK = { '27a': 'bus', '37a': 'bus', '54k': 'bus', '34a': 'bus', '3a': 'away', '3b': 'away', '4a': 'away', '17a': 'away', '25a': 'away', '11p': 'away', '11b': 'away',
      '16c': 'office', '41a': 'office', '45a': 'office', '35a': 'home', '41c': 'home', '31b': 'flat', '58a': 'hall', '12k': 'hall', '7m': 'rink', '24m': 'rink', '20p': 'rink', '60b': 'rink', '30b': 'stands', '60d': 'stone', '14a': 'myroom' };
    function upClub(key) { var n = parseInt(key, 10); return (n >= 21 && n <= 32) || key === '33a' || key === '39b' || key === '40a' || key === '40b'; }
    function hsl(r, g, b) { r /= 255; g /= 255; b /= 255; var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn, h = 0, s = 0; if (d) { s = d / (1 - Math.abs(2 * l - 1)); h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; } return [h, s, l]; }
    function rgb(h, s, l) { var c0 = (1 - Math.abs(2 * l - 1)) * s, x = c0 * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c0 / 2, q = h < 60 ? [c0, x, 0] : h < 120 ? [x, c0, 0] : h < 180 ? [0, c0, x] : h < 240 ? [0, x, c0] : h < 300 ? [x, 0, c0] : [c0, 0, x]; return [Math.round((q[0] + m) * 255), Math.round((q[1] + m) * 255), Math.round((q[2] + m) * 255)]; }
    // вид перекраски: [тон, насыщенность, яркость] для бирюзовой формы; grey: светлые волосы становятся седыми
    var TINT = { up: [357, 0.95, 1], coat: [232, 0.3, 0.42], away: [14, 0.95, 0.92], coach: [232, 0.3, 0.42], med: [263, 0.55, 0.93], stal: [22, 1, 0.96], bcoach: [235, 0.12, 0.4] }, RC = {}; /* версия 99 (решение владельца): «Звезда Столицы» красно-белая, «Сталевары» оранжевые с бирюзовой эмблемой. em: цвет эмблемы на груди, wall: чем красятся стены и пол раздевалки (у красно-белого клуба они светлые, а не красные) */ TINT.up.em = [255, 255, 255]; TINT.up.wall = [354, 0.3, 1.3]; TINT.stal.em = [0x17, 0xa7, 0xb8]; /* круг 12: med «Малая Медведица», stal «Сталевары», bcoach тренерская куртка Бати (kit-next.js) */
    function recolor(name, kind) {
      var id = name + '|' + kind; if (RC[id]) return RC[id]; var im = typeof img === 'function' && img(name); if (!im || !im.complete || !im.naturalWidth) return null;
      try { var cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight; var x = cv.getContext('2d'); x.drawImage(im, 0, 0); var d = x.getImageData(0, 0, cv.width, cv.height), p = d.data, T = TINT[kind], i, q, o;
        for (i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; q = hsl(p[i], p[i + 1], p[i + 2]);
          if (q[0] >= 160 && q[0] <= 202 && q[1] > 0.25) { o = T.wall && (q[1] < 0.5 || q[2] < 0.47) && name.indexOf('room_') === 0 ? rgb(T.wall[0], Math.min(1, q[1] * T.wall[1]), Math.min(1, q[2] * T.wall[2])) : rgb(T[0], Math.min(1, q[1] * T[1]), Math.min(1, q[2] * T[2])); p[i] = o[0]; p[i + 1] = o[1]; p[i + 2] = o[2]; }
          else if (kind === 'coach' && q[0] >= 40 && q[0] <= 64 && q[1] > 0.5 && q[2] > 0.4) { o = rgb(215, 0.12, Math.min(1, q[2] * 1.12)); p[i] = o[0]; p[i + 1] = o[1]; p[i + 2] = o[2]; } }
        x.putImageData(d, 0, 0); cv.complete = true; cv.naturalWidth = cv.width; cv.naturalHeight = cv.height; RC[id] = cv; return cv; } catch (e) { return im; }
    }
    function sky(c, top, bot, h) { var g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, top); g.addColorStop(1, bot); c.fillStyle = g; c.fillRect(0, 0, 320, h); }
    function floorFade(c, col, y) { var g = c.createLinearGradient(0, y, 0, 480); g.addColorStop(0, col); g.addColorStop(1, '#0e0c18'); c.fillStyle = g; c.fillRect(0, y, 320, 480 - y); }
    function seatBench(c, col, x0, x1) { A(c, '#000000', 0.35, x0 + 1, 214, x1 - x0 - 2, 4); R(c, INK, x0 - 1, 183, x1 - x0 + 2, 9); R(c, col, x0, 184, x1 - x0, 6); R(c, sh(col, 0.3), x0, 184, x1 - x0, 1); R(c, sh(col, -0.4), x0, 190, x1 - x0, 2); [x0 + 9, Math.round((x0 + x1) / 2), x1 - 15].forEach(function (lx) { R(c, sh(col, -0.55), lx, 192, 6, 22); }); }
    // фоны художницы 320 на 480 (сдача 14 декабря): bg_away гостевая раздевалка, bg_corridor коридор арены, bg_night комната героя ночью, bg_street ночная улица.
    // dy: на сколько точек фон сдвинут, чтобы лавка и пол встали под фигуры. Свитера на bg_away перекрашиваются в цвета клуба героя, как в своей раздевалке
    var ABG = {};
    // камера сцены на фоне художницы: фон нарисован под целый кадр, поэтому наезд меньше, а люди стоят ниже, на полу рисунка.
    // f: файл фона, z: наезд, ox и oy: левый верхний угол кадра, fy: на сколько точек опустить фигуры, stand: лавки на рисунке нет, все стоят
    var ACAM = { away: { f: 'bg_away.png', z: 1.35, ox: 62, oy: 62, fy: 45 }, hall: { f: 'bg_corridor.png', z: 1.2, ox: 34, oy: 80, fy: 216, stand: 1 }, myroom: { f: 'bg_night.png', z: 1.2, ox: 26, oy: 80, fy: 190 }, bus: { z: 1.5, ox: 85, oy: 8 } };
    function artCam(alt) { var q = ACAM[alt]; return q && (!q.f || (typeof AS !== 'undefined' && AS[q.f] && img(q.f))) ? q : null; }
    function artBg(c, n, key) { if (typeof AS === 'undefined' || !AS[n]) return false; var kt = n === 'bg_away.png' && key && typeof kitTint === 'function' ? kitTint(key) : '', im = kt ? recolor(n, kt) : img(n); if (!im || im.complete === false || !im.naturalWidth) return false;
      var dy = ABG[n] || 0; c.drawImage(im, 0, dy); if (dy < 0) c.drawImage(im, 0, 480 + dy, 320, -dy, 0, 480 + dy, 320, -dy); return true; }
    var ALT = {
      bus: function (c, fx) { var t = fx ? fx.t : 0, k, x;
        R(c, '#1b1930', 0, 0, 320, 480); R(c, '#2a2742', 0, 60, 320, 130); R(c, '#3a3658', 0, 60, 320, 4); R(c, '#12101f', 0, 0, 320, 60);
        for (k = 0; k < 4; k++) { x = 70 + k * 64; R(c, INK, x - 1, 79, 58, 62); R(c, '#0b1026', x, 80, 56, 60); for (var s = 0; s < 5; s++) A(c, '#ffffff', 0.6, x + (s * 23 + k * 7) % 54, 84 + (s * 17) % 30, 1, 1);
          var lx = (t * 46 + k * 90 + 20) % 200 - 40; if (lx > x - 20 && lx < x + 56) A(c, '#feae34', 0.7, Math.max(x, lx), 118, Math.min(14, x + 56 - Math.max(x, lx)), 3);
          R(c, '#161a38', x, 128, 56, 12); R(c, '#5a6988', x + 27, 80, 2, 60); A(c, '#ffffff', 0.07, x + 4, 82, 8, 56); }
        R(c, '#8b9bb4', 60, 70, 260, 2); for (k = 0; k < 5; k++) R(c, '#8b9bb4', 96 + k * 50, 70, 2, 8);
        for (k = 0; k < 4; k++) { x = 86 + k * 55; R(c, INK, x - 1, 123, 50, 68); R(c, '#733e39', x, 124, 48, 66); R(c, '#9e2835', x + 3, 127, 42, 30); R(c, sh('#733e39', -0.3), x + 40, 124, 8, 66); R(c, '#c0cbdc', x + 12, 124, 24, 5); }
        R(c, INK, 84, 189, 226, 9); R(c, '#9e2835', 85, 190, 224, 6); R(c, sh('#9e2835', 0.25), 85, 190, 224, 1); R(c, '#12101f', 85, 198, 224, 20);
        floorFade(c, '#26233a', 218); for (k = 0; k < 8; k++) A(c, '#000000', 0.2, 0, 228 + k * 14, 320, 1); R(c, '#fee761', 60, 222, 260, 2);
        A(c, '#fff7d6', 0.08 + 0.02 * Math.sin(t * 3), 60, 60, 260, 160); },
      away: function (c, fx, key) { if (artBg(c, 'bg_away.png', key)) return; var a = recolor('room_cold.png', 'away') || recolor('room_warm.png', 'away'); if (a) c.drawImage(a, 0, 0); else R(c, '#3b2a2a', 0, 0, 320, 480); A(c, '#0e0c18', 0.12, 0, 0, 320, 480);
        R(c, INK, 16, 88, 46, 16); R(c, '#f4f4f4', 17, 89, 44, 14); c.fillStyle = INK; c.font = '6px "Press Start 2P", monospace'; c.textBaseline = 'top'; c.fillText('ГОСТИ', 22, 93); },
      office: function (c) { var k;
        sky(c, '#23283f', '#3a4466', 190); for (k = 0; k < 320; k += 24) A(c, '#000000', 0.08, k, 0, 1, 190); R(c, '#5a6988', 0, 166, 320, 3);
        R(c, INK, 95, 60, 110, 74); R(c, '#f4f4f4', 97, 62, 106, 70); R(c, '#c0cbdc', 97, 128, 106, 4); R(c, '#e43b44', 149, 62, 2, 66); R(c, '#0099db', 122, 62, 1, 66); R(c, '#0099db', 177, 62, 1, 66);
        c.strokeStyle = '#e43b44'; c.lineWidth = 1; c.beginPath(); c.arc(150, 95, 12, 0, 6.3); c.stroke(); [[110, 80], [128, 108], [168, 84], [186, 110]].forEach(function (q, n) { R(c, n % 2 ? '#0099db' : '#e43b44', q[0], q[1], 5, 5); }); R(c, INK, 115, 84, 12, 1); R(c, INK, 172, 90, 1, 18);
        R(c, INK, 214, 64, 54, 60); R(c, '#8a5a44', 215, 65, 52, 58); for (k = 0; k < 3; k++) { R(c, sh('#8a5a44', -0.4), 217, 68 + k * 19, 48, 15); for (var f = 0; f < 6; f++) R(c, ['#e43b44', '#feae34', '#2ce8f5', '#c0cbdc', '#63c74d', '#b55088'][(f + k) % 6], 219 + f * 8, 70 + k * 19, 6, 13); }
        R(c, INK, 276, 70, 34, 44); R(c, '#0b1026', 278, 72, 30, 40); for (k = 0; k < 7; k++) R(c, '#3a4466', 278, 74 + k * 6, 30, 2);
        R(c, '#fee761', 110, 140, 22, 3); R(c, INK, 150, 140, 30, 12); R(c, '#feae34', 152, 142, 10, 8); R(c, '#c0cbdc', 166, 142, 12, 8);
        floorFade(c, '#3b3352', 190); for (k = 0; k < 320; k += 32) A(c, '#000000', 0.14, k, 190, 1, 290); seatBench(c, '#5a6988', 86, 232); },
      officeFront: function (c) { A(c, '#000000', 0.35, 236, 262, 76, 4); R(c, INK, 233, 203, 80, 12); R(c, '#b86f50', 234, 204, 78, 9); R(c, sh('#b86f50', 0.25), 234, 204, 78, 1); R(c, sh('#b86f50', -0.45), 238, 213, 5, 50); R(c, sh('#b86f50', -0.45), 303, 213, 5, 50); R(c, sh('#b86f50', -0.3), 243, 213, 60, 26);
        R(c, '#f4f4f4', 242, 198, 18, 6); R(c, '#c0cbdc', 244, 200, 12, 1); R(c, '#feae34', 266, 196, 12, 8); R(c, INK, 286, 186, 3, 18); R(c, '#63c74d', 280, 182, 16, 6); R(c, '#fee761', 282, 188, 12, 2); },
      home: function (c, fx) { var k, t = fx ? fx.t : 0;
        R(c, '#6b5444', 0, 0, 320, 190); for (k = 0; k < 320; k += 16) { A(c, '#000000', 0.08, k, 0, 1, 190); A(c, '#feae34', 0.12, k + 7, 40 + (k * 7) % 30, 2, 2); A(c, '#feae34', 0.12, k + 7, 110 + (k * 5) % 30, 2, 2); } R(c, '#4a3a30', 0, 166, 320, 24); R(c, '#8a6a50', 0, 164, 320, 2);
        R(c, INK, 92, 62, 54, 70); R(c, '#0b1026', 94, 64, 50, 66); for (k = 0; k < 9; k++) A(c, '#ffffff', 0.7, 96 + (k * 19) % 46, 66 + (k * 13) % 40, 1, 1); for (k = 0; k < 6; k++) A(c, '#ffffff', 0.5, 96 + ((k * 31 + t * 6) % 46), 66 + ((k * 23 + t * 14) % 62), 1, 1); R(c, '#c0cbdc', 118, 64, 2, 66); R(c, '#c0cbdc', 94, 96, 50, 2); R(c, '#9e2835', 88, 58, 10, 78); R(c, '#9e2835', 142, 58, 10, 78); R(c, '#733e39', 86, 56, 68, 4);
        R(c, INK, 170, 70, 44, 34); R(c, '#ead4aa', 172, 72, 40, 30); R(c, '#5a6988', 176, 78, 32, 18); for (k = 0; k < 5; k++) { R(c, '#2ce8f5', 178 + k * 6, 84, 4, 8); R(c, '#e8b796', 179 + k * 6, 81, 2, 3); } R(c, '#fee761', 186, 98, 12, 2);
        R(c, INK, 230, 66, 22, 22); R(c, '#f4f4f4', 232, 68, 18, 18); R(c, INK, 240, 72, 1, 6); R(c, INK, 240, 77, 5, 1);
        R(c, INK, 262, 92, 50, 6); R(c, '#8a5a44', 263, 93, 48, 4); R(c, '#fee761', 268, 80, 8, 12); R(c, '#feae34', 266, 78, 12, 3); R(c, '#c0cbdc', 284, 82, 8, 10); R(c, '#b86f50', 298, 84, 10, 8);
        floorFade(c, '#5a4636', 190); for (k = 0; k < 8; k++) A(c, '#000000', 0.16, 0, 204 + k * 18, 320, 1); for (k = 0; k < 320; k += 46) A(c, '#000000', 0.14, k, 190, 1, 290);
        A(c, '#000000', 0.35, 86, 214, 150, 4); R(c, INK, 83, 141, 154, 76); R(c, '#63503e', 84, 142, 152, 44); R(c, '#7a6450', 88, 146, 144, 36); R(c, '#63503e', 84, 184, 152, 10); R(c, sh('#63503e', 0.25), 84, 184, 152, 1); R(c, sh('#63503e', -0.4), 84, 194, 152, 20); R(c, '#9e2835', 92, 150, 20, 16); R(c, '#feae34', 206, 150, 20, 16);
        glow(c, 200, 40, 150, 'rgba(254,200,120,' + (0.2 + 0.015 * Math.sin(t * 5)).toFixed(3) + ')'); R(c, '#3a4466', 190, 0, 20, 10); R(c, '#feae34', 186, 10, 28, 8); },
      homeFront: function (c) { A(c, '#000000', 0.35, 238, 262, 74, 4); R(c, INK, 233, 205, 82, 10); R(c, '#f4f4f4', 234, 206, 80, 7); R(c, '#e43b44', 234, 211, 80, 2); R(c, sh('#8a5a44', -0.3), 240, 215, 5, 48); R(c, sh('#8a5a44', -0.3), 303, 215, 5, 48); R(c, '#c0cbdc', 240, 215, 68, 16); for (var k = 0; k < 6; k++) R(c, '#e43b44', 242 + k * 11, 217, 5, 5);
        R(c, INK, 240, 190, 18, 16); R(c, '#2ce8f5', 241, 191, 16, 14); R(c, '#ffffff', 241, 191, 16, 3); R(c, INK, 257, 194, 5, 3); R(c, INK, 246, 187, 6, 4); R(c, '#f4f4f4', 266, 198, 8, 8); R(c, '#b86f50', 267, 199, 6, 2); R(c, '#ead4aa', 280, 199, 28, 7); R(c, INK, 282, 201, 14, 1); R(c, '#8b9bb4', 282, 203, 22, 1); },
      myroom: function (c, fx) { if (artBg(c, 'bg_night.png')) return; var k, t = fx ? fx.t : 0;
        sky(c, '#1d2440', '#2e3a5e', 190); for (k = 0; k < 320; k += 18) A(c, '#ffffff', 0.04, k, 0, 2, 190); R(c, '#1a1f36', 0, 180, 320, 10); R(c, '#4a5a86', 0, 178, 320, 2);
        R(c, INK, 92, 62, 54, 70); R(c, '#0b1026', 94, 64, 50, 66); for (k = 0; k < 9; k++) A(c, '#ffffff', 0.7, 96 + (k * 19) % 46, 66 + (k * 13) % 40, 1, 1); for (k = 0; k < 6; k++) A(c, '#ffffff', 0.5, 96 + ((k * 31 + t * 6) % 46), 66 + ((k * 23 + t * 14) % 62), 1, 1);
        c.fillStyle = '#fee761'; c.beginPath(); c.arc(132, 78, 6, 0, 6.3); c.fill(); c.fillStyle = '#0b1026'; c.beginPath(); c.arc(135, 76, 5, 0, 6.3); c.fill();
        R(c, '#c0cbdc', 118, 64, 2, 66); R(c, '#c0cbdc', 94, 96, 50, 2); R(c, '#2ce8f5', 88, 58, 9, 78); R(c, sh('#2ce8f5', -0.3), 95, 58, 2, 78); R(c, '#2ce8f5', 143, 58, 9, 78); R(c, sh('#2ce8f5', -0.3), 143, 58, 2, 78); R(c, '#5a6988', 86, 56, 68, 3);
        // вымпел клуба и расписание над кроватью
        R(c, INK, 165, 62, 34, 4); R(c, '#2ce8f5', 166, 66, 32, 26); c.fillStyle = '#2ce8f5'; c.beginPath(); c.moveTo(166, 92); c.lineTo(182, 108); c.lineTo(198, 92); c.closePath(); c.fill(); R(c, '#ffffff', 176, 72, 12, 12); R(c, sh('#2ce8f5', -0.45), 179, 75, 6, 6);
        R(c, INK, 210, 64, 34, 44); R(c, '#f4f4f4', 211, 65, 32, 42); R(c, '#e43b44', 211, 65, 32, 6); for (k = 0; k < 12; k++) R(c, k < 8 ? '#63c74d' : k === 8 ? '#fee761' : '#c0cbdc', 214 + (k % 4) * 7, 75 + Math.floor(k / 4) * 10, 5, 7);
        // полка: шайба, кубок, книги
        R(c, INK, 254, 96, 52, 5); R(c, '#8a5a44', 255, 97, 50, 3); R(c, INK, 259, 91, 9, 5); R(c, '#fee761', 274, 82, 8, 9); R(c, '#feae34', 272, 80, 12, 3); R(c, '#feae34', 276, 91, 4, 5); R(c, '#e43b44', 289, 84, 4, 12); R(c, '#0099db', 293, 86, 4, 10); R(c, '#63c74d', 297, 83, 4, 13);
        // клюшка у стены
        R(c, INK, 226, 112, 4, 80); R(c, '#b86f50', 227, 113, 2, 78); R(c, INK, 218, 190, 12, 5); R(c, '#f4f4f4', 219, 191, 10, 3);
        floorFade(c, '#3a3350', 190); for (k = 0; k < 8; k++) A(c, '#000000', 0.16, 0, 204 + k * 18, 320, 1); for (k = 0; k < 320; k += 46) A(c, '#000000', 0.14, k, 190, 1, 290);
        // коврик и баул
        A(c, '#2ce8f5', 0.18, 110, 226, 120, 30); A(c, '#ffffff', 0.08, 116, 230, 108, 2); A(c, '#ffffff', 0.08, 116, 250, 108, 2);
        A(c, '#000000', 0.35, 88, 216, 44, 4); R(c, INK, 87, 196, 44, 22); R(c, '#9e2835', 88, 197, 42, 20); R(c, '#e43b44', 88, 197, 42, 6); R(c, '#fee761', 96, 208, 24, 2); R(c, INK, 98, 191, 20, 6); R(c, '#9e2835', 100, 193, 16, 3);
        glow(c, 286, 176, 120, 'rgba(254,200,120,' + (0.2 + 0.012 * Math.sin(t * 5)).toFixed(3) + ')'); },
      // кровать и лампа на тумбочке: перед людьми
      myroomFront: function (c) { if (typeof AS !== 'undefined' && AS['bg_night.png'] && img('bg_night.png')) return; A(c, '#000000', 0.35, 250, 264, 70, 4); R(c, INK, 273, 198, 26, 20); R(c, '#8a5a44', 274, 199, 24, 18); R(c, sh('#8a5a44', -0.3), 274, 207, 24, 1); R(c, '#fee761', 284, 202, 4, 2);
        R(c, INK, 284, 186, 3, 12); R(c, '#feae34', 278, 177, 16, 10); R(c, '#fee761', 280, 179, 12, 6);
        R(c, INK, 247, 216, 73, 50); R(c, '#f4f4f4', 248, 217, 72, 10); R(c, '#2ce8f5', 248, 227, 72, 26); R(c, sh('#2ce8f5', -0.25), 248, 247, 72, 6); R(c, '#ffffff', 248, 232, 72, 2); R(c, sh('#8a5a44', -0.3), 248, 253, 72, 12);
        R(c, INK, 251, 208, 24, 10); R(c, '#ffffff', 252, 209, 22, 8); R(c, '#c0cbdc', 252, 215, 22, 2); },
      flat: function (c, fx) { var k, t = fx ? fx.t : 0;
        sky(c, '#15131f', '#2b2438', 190); R(c, INK, 84, 56, 110, 84); R(c, '#0b1026', 86, 58, 106, 80); for (k = 0; k < 9; k++) { var bh = 16 + (k * 23) % 40; R(c, '#1b2148', 88 + k * 12, 138 - bh, 10, bh); for (var w = 0; w < 4; w++) if ((k + w + Math.floor(t / 3 + k)) % 3) R(c, '#feae34', 90 + k * 12 + (w % 2) * 4, 138 - bh + 3 + Math.floor(w / 2) * 7, 2, 3); } R(c, '#3a4466', 138, 58, 2, 80); R(c, '#fee761', 170, 66, 8, 8); R(c, '#0b1026', 173, 64, 8, 8);
        R(c, INK, 206, 66, 104, 5); R(c, '#feae34', 207, 67, 102, 3); for (k = 0; k < 4; k++) { var x = 214 + k * 24; R(c, '#fee761', x, 46, 14, 12); R(c, '#feae34', x + 10, 46, 4, 12); R(c, '#ffffff', x + 2, 48, 2, 6); R(c, '#fee761', x + 5, 58, 4, 5); R(c, '#feae34', x + 1, 63, 12, 3); R(c, '#fee761', x - 3, 48, 3, 6); R(c, '#fee761', x + 14, 48, 3, 6); }
        for (k = 0; k < 8; k++) { R(c, INK, 208 + (k % 4) * 25, 80 + Math.floor(k / 4) * 28, 20, 22); R(c, k % 3 ? '#3a4466' : '#733e39', 209 + (k % 4) * 25, 81 + Math.floor(k / 4) * 28, 18, 20); R(c, '#fee761', 215 + (k % 4) * 25, 87 + Math.floor(k / 4) * 28, 6, 6); R(c, '#e43b44', 216 + (k % 4) * 25, 83 + Math.floor(k / 4) * 28, 4, 4); }
        R(c, '#3b3352', 0, 150, 320, 40); floorFade(c, '#2a2438', 190); for (k = 0; k < 320; k += 40) A(c, '#ffffff', 0.04, k, 190, 20, 290);
        A(c, '#000000', 0.35, 86, 214, 150, 4); R(c, INK, 83, 139, 154, 78); R(c, '#262b44', 84, 140, 152, 46); R(c, '#3a4466', 88, 144, 144, 38); for (k = 0; k < 3; k++) A(c, '#000000', 0.25, 134 + k * 48 - 48, 144, 1, 38); R(c, '#262b44', 84, 184, 152, 10); R(c, sh('#3a4466', 0.2), 84, 184, 152, 1); R(c, '#181425', 84, 194, 152, 20);
        glow(c, 260, 60, 110, 'rgba(254,231,97,0.14)'); },
      flatFront: function (c) { A(c, '#000000', 0.35, 238, 262, 74, 4); R(c, INK, 233, 207, 82, 6); A(c, '#c0e6ff', 0.55, 234, 208, 80, 4); R(c, '#8b9bb4', 240, 213, 3, 50); R(c, '#8b9bb4', 305, 213, 3, 50); R(c, INK, 256, 196, 12, 12); R(c, '#262b44', 257, 197, 10, 10); R(c, '#63c74d', 259, 192, 3, 5); R(c, '#feae34', 280, 201, 10, 6); },
      hall: function (c, fx) { if (artBg(c, 'bg_corridor.png')) return; var k, t = fx ? fx.t : 0;
        sky(c, '#2a3350', '#3f4a70', 190); R(c, '#2ce8f5', 0, 112, 320, 3); R(c, '#1f2740', 0, 115, 320, 75);
        for (k = 0; k < 3; k++) { var x = 96 + k * 86; R(c, INK, x - 1, 61, 42, 130); R(c, '#5a6988', x, 62, 40, 128); R(c, '#3a4466', x + 4, 68, 32, 40); R(c, '#3a4466', x + 4, 116, 32, 66); R(c, '#fee761', x + 32, 126, 4, 4); R(c, INK, x + 8, 50, 24, 9); R(c, '#f4f4f4', x + 9, 51, 22, 7); R(c, INK, x + 12, 54, 16, 1); }
        R(c, INK, 150, 76, 24, 12); R(c, '#63c74d', 151, 77, 22, 10); R(c, '#ffffff', 155, 81, 10, 2); R(c, '#ffffff', 163, 79, 2, 6); R(c, '#ffffff', 165, 80, 2, 4);
        for (k = 0; k < 3; k++) { R(c, '#3a4466', 60 + k * 100, 0, 44, 4); R(c, '#fff7d6', 64 + k * 100, 4, 36, 3); glow(c, 82 + k * 100, 30, 120, 'rgba(220,235,255,' + (0.16 + (k === 1 ? 0.04 * Math.sin(t * 11) : 0)).toFixed(3) + ')'); }
        floorFade(c, '#39405c', 190); for (k = 0; k < 320; k += 32) A(c, '#000000', 0.16, k, 190, 1, 290); for (k = 0; k < 9; k++) A(c, '#000000', 0.16, 0, 206 + k * 20, 320, 1); A(c, '#ffffff', 0.06, 0, 196, 320, 6);
        seatBench(c, '#8a5a44', 86, 300); },
      rink: function (c, fx) { ALT.ice(c, fx, 1); },
      ice: function (c, fx, bench) { var k, t = fx ? fx.t : 0; bench = bench === 1;
        R(c, '#0e0c18', 0, 0, 320, 480); for (k = 0; k < 5; k++) { R(c, '#1a1830', 0, 40 + k * 10, 320, 9); for (var s = 0; s < 20; s++) R(c, ['#262b44', '#3a4466', '#262b44', '#733e39'][(s + k) % 4], 4 + s * 16 + (k % 2) * 8, 42 + k * 10, 8, 5); }
        for (k = 0; k < 3; k++) { R(c, '#fff7d6', 70 + k * 90, 6, 30, 4); glow(c, 85 + k * 90, 20, 130, 'rgba(210,235,255,' + (bench && k === 2 ? 0.05 + 0.04 * (Math.sin(t * 0.8) > 0.6 ? 0 : 1) : 0.2).toFixed(3) + ')'); }
        R(c, INK, 0, 90, 320, 2); A(c, '#c0e6ff', 0.14, 0, 92, 320, 20); for (k = 0; k < 320; k += 40) R(c, '#8b9bb4', k, 92, 1, 20); R(c, '#f4f4f4', 0, 112, 320, 14); R(c, '#fee761', 0, 124, 320, 3); R(c, '#e43b44', 0, 112, 320, 2);
        var g = c.createLinearGradient(0, 127, 0, 480); g.addColorStop(0, '#b8d6ee'); g.addColorStop(0.35, '#e4eef8'); g.addColorStop(1, '#ffffff'); c.fillStyle = g; c.fillRect(0, 127, 320, 353);
        R(c, '#e43b44', 0, 150, 320, 2); c.strokeStyle = 'rgba(228,59,68,.7)'; c.lineWidth = 2; c.beginPath(); c.ellipse(196, 250, 70, 26, 0, 0, 6.3); c.stroke(); R(c, '#e43b44', 193, 248, 6, 4); R(c, '#0099db', 0, 300, 320, 3);
        for (k = 0; k < 14; k++) A(c, '#ffffff', 0.7, (k * 71) % 320, 160 + (k * 53) % 240, 18 + (k * 7) % 20, 1); for (k = 0; k < 9; k++) A(c, '#5a6988', 0.25, (k * 97) % 300, 170 + (k * 41) % 220, 14, 1);
        if (bench) { R(c, INK, 78, 150, 242, 70); R(c, '#f4f4f4', 80, 152, 240, 34); R(c, '#fee761', 80, 182, 240, 4); R(c, '#e43b44', 80, 152, 240, 2); for (k = 0; k < 6; k++) A(c, '#000000', 0.12, 80 + k * 44, 152, 1, 34); R(c, '#262b44', 80, 186, 240, 34); floorFade(c, '#262b44', 220); for (k = 0; k < 320; k += 28) A(c, '#000000', 0.2, k, 220, 1, 260); seatBench(c, '#c98a5e', 86, 300);
          R(c, INK, 240, 222, 26, 20); R(c, '#5a6988', 241, 223, 24, 18); for (k = 0; k < 5; k++) R(c, INK, 244 + k * 4, 219 + (k % 2), 4, 2); R(c, INK, 272, 236, 5, 2); R(c, INK, 282, 240, 5, 2); }
        else { A(c, '#000000', 0.12, 60, 216, 220, 6); } },
      stands: function (c, fx) { var k, r, t = fx ? fx.t : 0;
        R(c, '#12101f', 0, 0, 320, 480); for (r = 0; r < 6; r++) { var y = 56 + r * 22; R(c, '#1d1b33', 0, y, 320, 22); for (k = 0; k < 11; k++) { var x = 60 + k * 24 + (r % 2) * 12; R(c, INK, x - 1, y + 3, 20, 18); R(c, '#3b55b8', x, y + 4, 18, 16); R(c, sh('#3b55b8', -0.3), x + 13, y + 4, 5, 16); if ((k * 7 + r * 5) % 9 < 2) { R(c, ['#e8b796', '#d9a066'][k % 2], x + 5, y - 4, 8, 8); R(c, ['#9e2835', '#262b44', '#feae34'][(k + r) % 3], x + 3, y + 4, 12, 12); } } }
        R(c, INK, 84, 187, 226, 9); R(c, '#3b55b8', 85, 188, 224, 6); R(c, sh('#3b55b8', 0.3), 85, 188, 224, 1); R(c, '#12101f', 85, 196, 224, 22);
        R(c, '#1d1b33', 0, 218, 320, 30); R(c, '#8b9bb4', 0, 246, 320, 3); for (k = 0; k < 320; k += 30) R(c, '#8b9bb4', k, 232, 2, 16); R(c, '#8b9bb4', 0, 232, 320, 2);
        var g = c.createLinearGradient(0, 249, 0, 480); g.addColorStop(0, '#8fb8e0'); g.addColorStop(1, '#ffffff'); c.fillStyle = g; c.fillRect(0, 249, 320, 231); R(c, '#e43b44', 0, 290, 320, 3); for (k = 0; k < 4; k++) { var px = (k * 83 + t * (10 + k * 6)) % 320; R(c, k % 2 ? '#2ce8f5' : '#e43b44', px, 310 + k * 18, 6, 9); R(c, '#e8b796', px + 1, 306 + k * 18, 4, 4); }
        glow(c, 160, 300, 220, 'rgba(210,235,255,0.2)'); },
      stone: function (c, fx) { var k, t = fx ? fx.t : 0;
        var g = c.createLinearGradient(0, 0, 0, 480); g.addColorStop(0, '#2a3350'); g.addColorStop(0.45, '#7a6f96'); g.addColorStop(0.62, '#feae34'); g.addColorStop(0.63, '#dfe9f5'); g.addColorStop(1, '#b8c8e0'); c.fillStyle = g; c.fillRect(0, 0, 320, 480);
        for (k = 0; k < 24; k++) A(c, '#ffffff', 0.5, (k * 53) % 320, (k * 37) % 170, 1, 1); glow(c, 232, 170, 120, 'rgba(255,247,214,0.42)');
        for (k = 0; k < 7; k++) { var x = 30 + k * 38 + (k % 2) * 9, h = 70 + (k * 29) % 50; R(c, '#f4f4f4', x, 302 - h, 4, h); R(c, INK, x, 302 - h + 12 + (k * 7) % 20, 4, 2); R(c, INK, x, 302 - h + 40 + (k * 5) % 14, 4, 3); R(c, '#3a4466', x - 8, 302 - h - 6, 20, 2); R(c, '#3a4466', x - 5, 302 - h + 6, 6, 1); R(c, '#3a4466', x + 4, 302 - h + 16, 8, 1); }
        c.fillStyle = '#dfe9f5'; c.beginPath(); c.moveTo(0, 302); c.quadraticCurveTo(160, 286, 320, 300); c.lineTo(320, 480); c.lineTo(0, 480); c.closePath(); c.fill(); for (k = 0; k < 12; k++) A(c, '#8b9bb4', 0.3, (k * 61) % 300, 320 + (k * 43) % 120, 16, 1);
        A(c, '#5a6988', 0.3, 196, 344, 56, 5); R(c, INK, 201, 285, 44, 62); R(c, '#5a6988', 203, 287, 40, 60); R(c, '#8b9bb4', 203, 287, 40, 3); R(c, '#3a4466', 237, 287, 6, 60); R(c, '#f4f4f4', 201, 282, 44, 4);
        R(c, '#c0cbdc', 222, 296, 2, 26); R(c, '#c0cbdc', 216, 320, 8, 3); R(c, '#c0cbdc', 210, 330, 26, 1); R(c, '#c0cbdc', 213, 334, 20, 1);
        R(c, INK, 194, 345, 58, 6); R(c, '#8b9bb4', 195, 346, 56, 4); },
      stoneFront: function (c, fx, st, i, n) { if (i >= 1 || n <= 1) [[206, '#fee761'], [220, '#fee761'], [234, '#fee761']].forEach(function (m) { R(c, '#e43b44', m[0] + 1, 339, 4, 6); R(c, INK, m[0] - 1, 343, 8, 8); R(c, m[1], m[0], 344, 6, 6); R(c, '#ffffff', m[0] + 1, 345, 2, 2); }); if (fx) snow(c, fx.t); }
    };
    function poster(c) { R(c, '#3a4466', 52, 322, 3, 26); R(c, '#3a4466', 86, 322, 3, 26); R(c, INK, 44, 256, 54, 70); R(c, '#9e2835', 46, 258, 50, 66);
      var b = img('ch_prince_stand.png'), f = img('fc_prince_smirk_c.png'); if (b && b.complete) { c.drawImage(b, 61, 262, 20, 42); if (f && f.complete) c.drawImage(f, 61, 262, 20, f.naturalHeight / 2); }
      R(c, '#733e39', 46, 300, 50, 24); R(c, '#fee761', 50, 304, 42, 3); R(c, '#ffffff', 54, 311, 34, 2); R(c, '#ffffff', 58, 316, 26, 2);
      [[150, '#9e2835'], [232, '#9e2835']].forEach(function (q) { R(c, q[1], q[0], 318, 5, 16); R(c, '#ffffff', q[0], 322, 5, 2); R(c, '#ffffff', q[0], 328, 5, 2); R(c, '#5a6988', q[0] - 6, 316, 17, 2); }); }
    // прощание: та же раздевалка, но на месте Деда его портрет с чёрной лентой, гвоздики и свеча; свет приглушён
    function farewell(c, fx) { var t = fx ? fx.t : 0, f = img('fc_grandfather_norm_c.png'), fl = 0.75 + 0.25 * Math.sin(t * 9) * Math.sin(t * 3.7);
      A(c, '#0e0c18', 0.22, 0, 0, 320, 480);
      R(c, INK, 249, 142, 30, 43); R(c, '#b86f50', 250, 143, 28, 41); R(c, '#ead4aa', 253, 146, 22, 35); if (f && f.complete && f.naturalWidth) c.drawImage(f, 254, 152, 20, f.naturalHeight / 2); R(c, '#3a4466', 256, 168, 16, 13);
      c.fillStyle = INK; c.beginPath(); c.moveTo(266, 184); c.lineTo(278, 172); c.lineTo(278, 178); c.lineTo(272, 184); c.closePath(); c.fill();
      [[226, 180], [232, 177]].forEach(function (q) { R(c, '#3e8948', q[0], q[1] + 3, 16, 1); R(c, '#e43b44', q[0] - 4, q[1] + 1, 5, 5); R(c, '#9e2835', q[0] - 3, q[1] + 2, 2, 2); });
      R(c, '#f4f4f4', 286, 174, 4, 11); R(c, '#c0cbdc', 289, 174, 1, 11); R(c, '#feae34', 287, 170, 2, 4); R(c, '#fee761', 287, 171, 2, 2); glow(c, 288, 170, 34, 'rgba(254,200,120,' + (0.3 * fl).toFixed(3) + ')'); }
    // кто как выглядит в этой сцене: форма верхнего клуба, рост героя по годам, пальто на прощании, седой Штанга в пути Деда
    function castFix(st, key, isSt, isStone) {
      var n = parseInt(key, 10), k, on = [];
      if (st.you && st.you.art) { if (typeof kitTint === 'function' ? kitTint(key) : upClub(key)) st.you.tint = typeof kitTint === 'function' ? kitTint(key) : 'up'; if (n >= 21) { st.you.grow = n >= 41 ? 1.15 : 1.08; st.you.age = n >= 41 ? 3 : 2; }
        // стоячая фигура героя ниже остальных на девять рядов: подтягиваем, чтобы рядом с Аней он не был ей по плечо
        if (st.you.pose !== 'sit' && st.you.pose !== 'slump') st.you.grow = (st.you.grow || 1) * 1.12; }
      if (key.charAt(0) === '0' && st.sht) st.sht.tint = 'coach';
      if (/^(home|flat|stands|office|bus|hall)$/.test(BGK[key] || '')) ['you', 'sht', 'bat'].forEach(function (q) { if (st[q] && !st[q].tint) st[q].tint = 'coat'; });
      if (typeof kitCast === 'function') kitCast(st, key, isSt);
      if (key === '59a' || key === '60d') { if (st.sht) st.sht.tint = 'coat'; if (st.bat) st.bat.tint = 'coat'; }
      if (st.kep && n >= 41) st.kep.suit2 = true; /* Кэп в пути 3 работает в кабинете: тренерский костюм */
      if (st.mal) { st.mal.sc = 0.86; st.mal.shirt = '#2ce8f5'; }
      if (isSt) { for (k in st) if (st[k].on && st[k].x != null && k !== 'ded') on.push(k); on.sort(function (a, b) { return st[a].x - st[b].x; });
        if (on.length >= 3 || isStone) on.forEach(function (q, j) { st[q].x = (isStone ? [50, 100, 150] : [46, 108, 170])[j] || 170; });
        if (isStone && st.ded && st.ded.on) { st.ded.x = 205; st.ded.y = 176; st.ded.ghost = true; st.ded.sky = true; /* круг 12: над камнем не фигура, а крупная голова с неба */ } }
    }
    var FR5 = null; /* кадр последней живой сцены: края окна и крайние фигуры, для проверки V153 */
    function hub(c, i, key, fx) {
      if (!key) DATA.home = (typeof pxHub === 'function' && pxHub()) || { title: 'РАЗДЕВАЛКА', bg: 'room', warm: true, cast: { sht: [112, 130, 'sit'], bat: [172, 130, 'sit'], ded: [226, 128, 'cross'] }, lines: homeLines() };
      var sc = DATA[key || 'home'], n = sc.lines.length; i = ((i % n) + n) % n; var st = stateAt(sc, i), who = sc.lines[i][0], k, t, bgk = key ? BGK[key] : '', isStone = bgk === 'stone', isSt = (sc.bg === 'street' && !(bgk && ALT[bgk])) || isStone, alt = !isSt && bgk && ALT[bgk] ? bgk : '', bx0 = key ? 80 : 99, bx1 = key ? 300 : 291;
      if (key) for (k in st) { st[k].pose = st[k].pose || 'stand'; scenePos(st[k], isSt); }
      if (key) { if (st.you) st.you.coat = true; castFix(st, key, isSt, isStone); }
      else if (typeof kitCast === 'function') kitCast(st, '', false); /* круг 12: на главном экране команда в форме своего клуба, Батя-тренер в куртке */
      if (key && PROPS[key]) PROPS[key].forEach(function (q) { if (st[q[0]] && i >= q[2] && i <= q[3]) st[q[0]].prop = q[1]; });
      if (key && who === 'ded' && st.ded.art && sc.lines[i][3] === 'hard' && !st.ded.ghost) st.ded.pose = 'point';
      if (key && !isSt) { var bb = 2 * (15 + bubbleN(c, text(key, i), 44) * 22 + 8) + 4; for (k in st) if (st[k].emote && st[k].y != null && (st[k].y + 6 - 44) * 3 - 6 * 9 < bb) st[k].emote = ''; }
      // фон раздевалки от художника: assets/room_warm.png и room_cold.png. Лавка на нём ниже на 6 точек
      var rn = sc.warm === false ? 'room_cold.png' : 'room_warm.png', rk12 = typeof kitTint === 'function' ? (key ? kitTint(key) : kitTintNow()) : (key ? upClub(key) : typeof pxUpNow === 'function' && pxUpNow()) ? 'up' : '', art = isSt || alt ? null : rk12 ? recolor(rn, rk12) : img(rn); /* V156: раздевалка на главном экране того же цвета, что и сцены этого клуба */ if (art || alt) for (k in st) if (st[k].y != null && !st[k].ghost) st[k].y += 6;
      ZM = key ? (isSt ? { z: 1.5, ox: 36, oy: 96 } : { z: 1.5, ox: 85, oy: 18 }) : { z: 1, ox: 0, oy: 0 };
      var acam = key && alt ? artCam(alt) : null; if (acam) { for (k in st) if (st[k].y != null) { if (acam.stand && (st[k].pose === 'sit' || st[k].pose === 'slump')) { st[k].pose = 'stand'; st[k].y -= 2; } st[k].y += acam.fy || 0; } ZM = { z: acam.z, ox: acam.ox, oy: acam.oy }; }
      if (fx) { var z1 = ZM.z * (1 + Math.min(0.07, fx.t * 0.0035)), cl = 1e9, cr = -1e9;
        /* V153: медленный наезд камеры не режет крайних героев. Кто целиком в кадре в начале сцены, остаётся в кадре: наезд останавливается раньше, кадр не уезжает за крайнюю фигуру */
        if (key) for (k in st) if (st[k].on && st[k].x != null && !st[k].ghost) { cl = Math.min(cl, st[k].x - 6); cr = Math.max(cr, st[k].x + 38); /* фигура занимает от x - 4 до x + 36 */ }
        if (cr > cl) { cl = Math.max(cl, ZM.ox); cr = Math.min(cr, ZM.ox + 320 / ZM.z); if (cr > cl) z1 = Math.max(ZM.z, Math.min(z1, 320 / (cr - cl))); }
        ZM = { z: z1, ox: ZM.ox + (320 / ZM.z - 320 / z1) / 2, oy: ZM.oy + (480 / ZM.z - 480 / z1) * (isSt ? 0.62 : 0.3) }; if (cr > cl) ZM.ox = Math.max(cr - 320 / z1, Math.min(ZM.ox, cl)); FR5 = { l: ZM.ox, r: ZM.ox + 320 / z1, cl: cl + 2, cr: cr - 2, z: z1 }; alive(st, who, fx); }
      var sw = fx ? Math.sin(fx.t * 0.9) * 3 : 0, la = fx ? 0.2 + 0.015 * Math.sin(fx.t * 9) : 0.2; var bhx = (st[who].x + 18 - ZM.ox) * ZM.z, bhy = (st[who].y - 4 - ZM.oy) * ZM.z;
      c.imageSmoothingEnabled = false; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#0e0c18'; c.fillRect(0, 0, 640, 960); zbase(c);
      if (isSt) { if (isStone) ALT.stone(c, fx); else if (artBg(c, 'bg_street.png')) { if (key === '11a') poster(c); } else { street2(c); if (fx) streetFx(c, {}, fx.t); if (key === '11a') poster(c); } Object.keys(st).filter(function (q) { return st[q].on && st[q].x != null; }).forEach(function (q) { big2(c, st[q].x, st[q].y, st[q]); }); c.fillStyle = 'rgba(14,12,24,.3)'; c.fillRect(0, 0, 320, 480); big2(c, st[who].x, st[who].y, st[who]); if (isStone) ALT.stoneFront(c, fx, st, i, n); else if (fx) { streetFx(c, st, fx.t, true); snow(c, fx.t); } bubble(c, text(key, i), sc.lines[i][4] || CAST[who].name, bhx, bhy, sc.lines[i][3], 44, true); ZM = { z: 1, ox: 0, oy: 0 }; c.setTransform(2, 0, 0, 2, 0, 0); return n; }
      var front = alt && ALT[alt + 'Front'];
      if (alt) { ALT[alt](c, fx, key); Object.keys(st).sort(function (a, b) { return st[a].y - st[b].y; }).filter(function (q) { return st[q].on && st[q].x != null; }).forEach(function (q) { big2(c, st[q].x, st[q].y, st[q]); }); if (front) front(c, fx); }
      else if (art) { roomArt(c, art, st, fx, key); if (key === '59a') farewell(c, fx); } else {
      // стена
      var wg = c.createLinearGradient(0, 0, 0, 186); wg.addColorStop(0, '#1d1b33'); wg.addColorStop(1, '#3b3352'); c.fillStyle = wg; c.fillRect(0, 0, 320, 186);
      for (t = 0; t < 320; t += 20) A(c, '#000000', 0.1, t, 0, 1, 186); R(c, '#2ce8f5', 0, 60, 320, 2); R(c, '#0e0c18', 0, 62, 320, 2);
      // таблица лиги: меловая доска
      R(c, INK, 5, 70, 66, 84); R(c, '#b86f50', 6, 71, 64, 82); R(c, '#17382c', 9, 74, 58, 76); R(c, '#fee761', 12, 77, 22, 3);
      for (k = 0; k < 6; k++) { R(c, k === 1 ? '#fee761' : '#9fd3b8', 12, 86 + k * 10, 4, 5); R(c, k === 1 ? '#fee761' : '#6fa58b', 19, 87 + k * 10, 28 - (k * 7) % 11, 3); R(c, '#ffffff', 54, 87 + k * 10, 9, 3); }
      R(c, '#f4f4f4', 30, 153, 14, 3);
      // расписание: листы на пробковой доске
      R(c, INK, 266, 68, 50, 54); R(c, '#b86f50', 267, 69, 48, 52); R(c, '#d9a066', 269, 71, 44, 48); var dn = 0; for (k in (S.done || {})) if (S.done[k]) dn++;
      for (k = 0; k < 9; k++) { var qx = 272 + (k % 3) * 13, qy = 75 + Math.floor(k / 3) * 14; R(c, sh('#d9a066', -0.3), qx + 1, qy + 1, 11, 12); R(c, k < dn ? '#63c74d' : k === dn ? '#fee761' : '#ffffff', qx, qy, 11, 12); R(c, '#e43b44', qx + 4, qy - 1, 3, 3); if (k < dn) { R(c, '#ffffff', qx + 3, qy + 6, 2, 3); R(c, '#ffffff', qx + 5, qy + 4, 4, 2); } }
      // шкафчики: первый твой
      for (k = 0; k < 4; k++) stall(c, 78 + k * 46, k === 0, S.num);
      // пол
      var fg = c.createLinearGradient(0, 186, 0, 340); fg.addColorStop(0, '#34304a'); fg.addColorStop(1, '#1c1a2e'); c.fillStyle = fg; c.fillRect(0, 186, 320, 154);
      for (t = 0; t < 320; t += 32) A(c, '#000000', 0.16, t, 186, 1, 154); for (t = 210; t < 340; t += 26) A(c, '#000000', 0.16, 0, t, 320, 1);
      // эмблема на полу
      c.fillStyle = 'rgba(44,232,245,.22)'; c.beginPath(); c.ellipse(160, 268, 62, 26, 0, 0, 6.3); c.fill(); c.fillStyle = '#1c1a2e'; c.beginPath(); c.ellipse(160, 268, 52, 21, 0, 0, 6.3); c.fill();
      c.fillStyle = 'rgba(44,232,245,.3)'; [[128, 262, 44], [140, 268, 52], [132, 274, 38]].forEach(function (q) { c.fillRect(q[0], q[1], q[2], 3); c.fillRect(q[0] + q[2], q[1] - 3, 6, 3); });
      // лавка
      A(c, '#000000', 0.35, bx0 + 1, 208, bx1 - bx0 - 2, 4); R(c, INK, bx0 - 1, 177, bx1 - bx0 + 2, 9); R(c, '#c98a5e', bx0, 178, bx1 - bx0, 6); R(c, sh('#c98a5e', 0.3), bx0, 178, bx1 - bx0, 1); R(c, sh('#c98a5e', -0.4), bx0, 184, bx1 - bx0, 2); [bx0 + 9, 190, bx1 - 15].forEach(function (lx) { R(c, sh('#c98a5e', -0.55), lx, 186, 6, 22); });
      // свет ламп
      [[100, 0], [220, 0]].forEach(function (l) { R(c, '#3a4466', l[0] - 16, 0, 32, 4); R(c, '#fff7d6', l[0] - 13, 4, 26, 3); glow(c, l[0] + sw, 30, 170, 'rgba(254,231,150,' + la.toFixed(3) + ')'); }); glow(c, 100 + sw * 1.5, 120, 70, 'rgba(254,231,97,0.16)');
      if (fx) for (t = 0; t < 16; t++) A(c, '#fff7d6', 0.3 + 0.2 * Math.sin(fx.t * 1.3 + t), 84 + (t * 47 + fx.t * 3 + Math.sin(fx.t * 0.6 + t) * 5) % 190, 20 + (t * 31 + fx.t * (2 + t % 3)) % 150, 1, 1);
      // люди
      Object.keys(st).sort(function (a, b) { return st[a].y - st[b].y; }).filter(function (q) { return st[q].on && st[q].x != null; }).forEach(function (q) { big2(c, st[q].x, st[q].y, st[q]); });
      // сумка
      A(c, '#000000', 0.35, 18, 246, 60, 4); R(c, INK, 17, 216, 58, 32); R(c, '#9e2835', 19, 218, 54, 28); R(c, '#e43b44', 19, 218, 54, 8); R(c, sh('#9e2835', -0.35), 63, 218, 10, 28); R(c, INK, 34, 210, 24, 7); R(c, '#9e2835', 36, 212, 20, 4); R(c, '#fee761', 30, 232, 30, 2); R(c, '#ffffff', 41, 228, 8, 10); R(c, '#9e2835', 43, 231, 4, 4);
      // тактическая доска: дерево навыков
      A(c, '#000000', 0.35, 238, 262, 44, 4); R(c, sh('#c98a5e', -0.5), 242, 250, 3, 14); R(c, sh('#c98a5e', -0.5), 275, 250, 3, 14); R(c, INK, 237, 212, 46, 40); R(c, '#f4f4f4', 239, 214, 42, 36); R(c, '#c0cbdc', 239, 246, 42, 4); R(c, '#e43b44', 244, 219, 5, 5); R(c, '#e43b44', 256, 225, 5, 5); R(c, '#0099db', 268, 219, 5, 5); R(c, '#0099db', 262, 236, 5, 5); R(c, INK, 249, 222, 7, 1); R(c, INK, 261, 228, 3, 8); R(c, '#63c74d', 244, 238, 12, 3);
      // клюшки у стены
      [0, 1, 2, 3].forEach(function (w) { R(c, INK, 285 + w * 8, 196, 4, 70); R(c, ['#b86f50', '#feae34', '#b86f50', '#c0cbdc'][w], 286 + w * 8, 197, 2, 68); R(c, INK, 281 + w * 8, 264, 9, 5); R(c, '#f4f4f4', 282 + w * 8, 265, 7, 3); }); R(c, '#5a6988', 281, 214, 36, 3);
      // тоннель на лёд
      R(c, '#0e0c18', 0, 338, 320, 142); c.fillStyle = '#17152a'; c.beginPath(); c.moveTo(0, 338); c.lineTo(320, 338); c.lineTo(320, 480); c.lineTo(282, 480); c.lineTo(262, 356); c.lineTo(58, 356); c.lineTo(38, 480); c.lineTo(0, 480); c.closePath(); c.fill();
      for (t = 0; t < 5; t++) { R(c, '#fee761', 6 + t * 9, 344 + t * 2, 5, 3); R(c, '#fee761', 309 - t * 9, 344 + t * 2, 5, 3); }
      var ig = c.createLinearGradient(0, 356, 0, 480); ig.addColorStop(0, '#8fb8e0'); ig.addColorStop(0.4, '#dfe9f5'); ig.addColorStop(1, '#ffffff'); c.fillStyle = ig; c.beginPath(); c.moveTo(58, 356); c.lineTo(262, 356); c.lineTo(282, 480); c.lineTo(38, 480); c.closePath(); c.fill();
      R(c, '#181425', 58, 356, 204, 18); for (k = 0; k < 25; k++) R(c, ['#e43b44', '#feae34', '#2ce8f5', '#c0cbdc', '#5a6988', '#9e2835'][k % 6], 61 + k * 8, 359 + (k % 2) * 6, 6, 6); R(c, '#ffffff', 57, 374, 206, 4); R(c, '#fee761', 57, 378, 206, 2);
      R(c, '#e43b44', 53, 404, 214, 3); R(c, '#0099db', 46, 446, 228, 3); A(c, '#ffffff', 0.5, 70, 384, 60, 2); A(c, '#ffffff', 0.5, 180, 420, 70, 2);
      c.fillStyle = 'rgba(223,233,245,.10)'; c.beginPath(); c.moveTo(58, 356); c.lineTo(262, 356); c.lineTo(300, 300); c.lineTo(20, 300); c.closePath(); c.fill();
      if (!key) { R(c, INK, 96, 336, 128, 18); R(c, '#63c74d', 98, 338, 124, 14); R(c, sh('#63c74d', -0.3), 98, 350, 124, 2); } // табличка двери только в раздевалке: в сценах на её месте кнопка «пропустить»
      }
      if (key) { c.fillStyle = 'rgba(14,12,24,.34)'; c.fillRect(0, 0, 320, 480); big2(c, st[who].x, st[who].y, st[who]);
        // говорящий справа стоит за доской или столом, а не поверх них
        if (st[who].x + 40 > 232 && (front || art)) { c.save(); c.beginPath(); c.rect(230, front ? 186 : 189, 90, front ? 82 : 66); c.clip(); if (front) front(c, fx); else { var bi = img('room_board.png'); if (bi) c.drawImage(bi, 232, 189); } c.fillStyle = 'rgba(14,12,24,.34)'; c.fillRect(230, 186, 90, 84); c.restore(); } }
      bubble(c, text(key || 'home', i), CAST[who].name, bhx, bhy, sc.lines[i][3], key ? 44 : 36);
      var zk = 2 * ZM.z; c.setTransform(1, 0, 0, 1, 0, 0); c.textBaseline = 'top'; c.textAlign = 'center'; c.fillStyle = INK; c.font = Math.round(8 * zk) + 'px "Press Start 2P", monospace'; if (!art && !alt) c.fillText(String(S.num || ''), (101.5 - ZM.ox) * zk, (134 - ZM.oy) * zk); c.font = Math.round(7 * zk) + 'px "Press Start 2P", monospace'; c.fillStyle = '#0e0c18'; if (!art && !alt && !key) c.fillText('ВЫХОД НА ЛЁД', (160 - ZM.ox) * zk, (341.5 - ZM.oy) * zk); c.textAlign = 'left'; c.setTransform(2, 0, 0, 2, 0, 0); ZM = { z: 1, ox: 0, oy: 0 };
      return n;
    }
    function text(key, i) { return DATA[key].lines[i][1].replace('{name}', S.name ? S.name + '.' : 'Меня зовут...'); }
    return { data: DATA, draw: draw, cast: CAST, text: text, home: home, hub: hub, man: man, fr: function () { return FR5; } };
  })();
  var SC = null;
  var HOMEQ = 0;
  function homeRoom() { var c = document.getElementById('homeroom'); if (c) SCENE.hub(c.getContext('2d'), HOMEQ); ['room_warm.png', 'room_cold.png'].forEach(function (n) { var ri = IMG[n]; if (ri && !ri.complete) ri.onload = homeRoom; }); }
  function scnWant(key) { return !!SCENE.data[key] && !(S.sc && S.sc[key]) && !SIM && !(navigator.webdriver && !window.__scenes); }
  function isCine(key) { return key !== 'home' && !!SCENE.data[key]; } /* круг 12: все сцены сюжета во весь экран, одним размером (решение владельца) */
  function cineDraw() { var cv = document.getElementById('scn'); if (!cv || !SC) return; var now = Date.now(), tx = SCENE.text(SC.key, SC.i), n = SC.full ? tx.length : Math.min(tx.length, Math.floor((now - SC.t0) / 30)); if (n >= tx.length) SC.full = true;
    SCENE.hub(cv.getContext('2d'), SC.i, SC.key, { t: SC.still ? 0 : (now - SC.start) / 1000, typing: !SC.full });
    if (n !== SC.shown) { SC.shown = n; var a = document.getElementById('cinea'), z = document.getElementById('cinez'); if (a) { a.textContent = tx.slice(0, n); z.textContent = tx.slice(n); } } }
  function cineLoop() { if (!SC || !SC.cine || !document.getElementById('cine')) return; var now = Date.now(); if (now - (SC.last || 0) >= 70) { SC.last = now; cineDraw(); } requestAnimationFrame(cineLoop); }
  function cineShow() {
    var sc = SCENE.data[SC.key], n = sc.lines.length, who = sc.lines[SC.i][0];
    if (view !== 'scene' || !document.getElementById('cine')) { view = 'scene'; SC.start = Date.now();
      screen(sc.title, '<div class="cine" id="cine"><div class="cinetop">' + sc.title + '</div><div class="cinepic"><canvas id="scn" width="640" height="960" data-act="scn" role="img"></canvas></div>' +
        '<div class="cinebot" data-act="scn"><b id="cinewho"></b><p class="cinetxt"><span id="cinea"></span><span id="cinez"></span></p>' +
        '<div class="scnhint" id="scnhint" style="position:static;margin:0 0 6px"></div>' + scnTone() + '<div class="cinenav"><button class="cinebtn" type="button" data-act="scnback" id="scnback">◀</button><div class="cinedots" id="scndots"></div><button class="cinebtn" type="button" data-act="scnskip">ПРОПУСТИТЬ ▶▶</button></div></div></div>', ''); }
    SC.still = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); SC.t0 = Date.now(); SC.full = true; SC.shown = -1;
    document.getElementById('cinewho').textContent = SCENE.cast[who].name; document.getElementById('cinewho').className = 'cw-' + who;
    document.getElementById('scn').setAttribute('aria-label', SCENE.cast[who].name + ': ' + SCENE.text(SC.key, SC.i));
    var d = ''; for (var k = 0; k < n; k++) d += '<i' + (k === SC.i ? ' class="on"' : k < SC.i ? ' class="was"' : '') + '></i>'; document.getElementById('scndots').innerHTML = d;
    document.getElementById('scnback').style.visibility = SC.i === 0 ? 'hidden' : 'visible';
    var ch5 = document.getElementById('scnhint'); if (ch5) ch5.textContent = SC.i === n - 1 ? 'НАЖМИ: ДАЛЬШЕ ▶▶' : 'НАЖМИ, ЧТОБЫ ЛИСТАТЬ ▶'; /* V152: в сценах во весь экран та же подсказка, что и в сценах в рамке */
    try { var cb12 = document.querySelector('#cine .cinebot'); if (cb12 && cb12.offsetHeight > 40) CINEBH = cb12.offsetHeight; } catch (e) {}
    cineDraw(); if (!SC.still && !SC.loop) { SC.loop = true; requestAnimationFrame(cineLoop); }
  }
  // три цвета облачка объясняются один раз, в первой сцене, которую видит игрок
  function scnToneK() { var n = SC && SC.key ? parseInt(SC.key, 10) || 1 : 1, p = n > 60 ? 4 : Math.ceil(n / 20); return p <= 1 ? 'tone' : 'tone' + p; } /* V154: легенда цветов реплик повторяется в первой сцене каждого пути */
  function scnTone() { var t = S.tips || {}; if (t[scnToneK()] && !(SC && SC.tone)) return ''; if (SC) SC.tone = 1; return '<div class="scntone" id="scntone"><span><i style="background:#ffffff"></i>белое: обычная реплика</span><span><i style="background:#fee761"></i>жёлтое: важное</span><span><i style="background:#c0cbdc"></i>серое: вполголоса</span></div>'; }
  function scnShow() {
    if (SC.cine) return cineShow();
    var sc = SCENE.data[SC.key], n = sc.lines.length, last = SC.i === n - 1;
    if (view !== 'scene' || !document.getElementById('scn')) { view = 'scene';
      screen(sc.title, '<div class="hub scn"><canvas id="scn" width="640" height="960" data-act="scn" role="img" style="cursor:pointer"></canvas>' +
        '<button class="scnmini scnmini--skip" type="button" data-act="scnskip">ПРОПУСТИТЬ ▶▶</button><button class="scnmini scnmini--back" type="button" data-act="scnback" id="scnback">◀</button>' +
        '<div class="scndots" id="scndots"></div><div class="scnhint" id="scnhint"></div>' + scnTone() + '</div>', ''); }
    var cvs = document.getElementById('scn'); SCENE.hub(cvs.getContext('2d'), SC.i, SC.key);
    cvs.setAttribute('aria-label', SCENE.cast[sc.lines[SC.i][0]].name + ': ' + SCENE.text(SC.key, SC.i));
    var d = ''; for (var k = 0; k < n; k++) d += '<i' + (k === SC.i ? ' class="on"' : k < SC.i ? ' class="was"' : '') + '></i>'; document.getElementById('scndots').innerHTML = d;
    document.getElementById('scnhint').textContent = last ? 'НАЖМИ: ДАЛЬШЕ ▶▶' : 'НАЖМИ, ЧТОБЫ ЛИСТАТЬ ▶'; document.getElementById('scnback').style.visibility = SC.i === 0 ? 'hidden' : 'visible';
  }
  // O11: решение показывается в рамке сцены. Сверху остаётся последняя сцена (фон и герои), вопрос стоит под ней как реплика, ниже кнопки вариантов с плашками «что изменится».
  // Решения посреди игры на льду (view 'play') идут прежним экраном. Сцены ещё не было: рамкой служит раздевалка.
  var SCL = null, SDEC = false;
  function scnDecPic() { try { var cv = document.getElementById('scn'); if (!cv) return; var k = SCL && SCENE.data[SCL.key] && SCENE.data[SCL.key].lines && SCENE.data[SCL.key].lines.length ? SCL.key : ''; if (k) SCENE.hub(cv.getContext('2d'), SCENE.data[k].lines.length - 1, k); else SCENE.hub(cv.getContext('2d'), HOMEQ); } catch (e) {} }
  /* круг 12: решение поверх той же картинки во весь экран. Картинка того же размера, что в сцене (снизу та же чёрная полоса), вопрос и варианты ложатся на тёмную подложку поверх нижней трети */
  var CINEBH = 92;
  function scnDecFrame(top, body, foot) { screen('РЕШЕНИЕ', '<style>.cine.cine--dec .cinepic { flex: 1 1 auto; min-height: 0; } .cinegap { flex: none; background: #000; } .cineov { position: absolute; left: 0; right: 0; bottom: 0; max-height: 62%; display: flex; flex-direction: column; z-index: 3; background: linear-gradient(to bottom, rgba(0,0,0,0), rgba(0,0,0,.84) 26px, rgba(0,0,0,.92)); } .cine--done .cineov { max-height: 70%; } .cine.cine--dec .cinedec { position: static; flex: 0 1 auto; max-height: none; min-height: 0; overflow-y: auto; background: none; padding: 30px 10px calc(10px + env(safe-area-inset-bottom)); overscroll-behavior: contain; -webkit-overflow-scrolling: touch; touch-action: pan-y; } .cine--done .cinedec { padding-bottom: 8px; } .cinedec > * { flex: none; } .cinedec .cineq { text-shadow: 0 2px 0 #000; } .cinedec .opt { height: auto; min-height: 0; overflow: visible; background: rgba(38,43,68,.94); } .cinedec .opt .chips { flex-wrap: wrap; } .cinedec .panel { background: rgba(24,20,37,.94); } .cinefoot { flex: none; padding: 6px 10px calc(10px + env(safe-area-inset-bottom)); } .cinemore { margin: 0 0 4px; text-align: center; font-family: var(--head); font-size: 8px; color: var(--yellow); } @media (max-height: 600px) { .cineov, .cine--done .cineov { max-height: 80%; } }<' + '/style><div class="cine cine--dec' + (foot ? ' cine--done' : '') + '" id="cine"><div class="cinetop">' + top + '</div><div class="cinepic"><canvas id="scn" width="640" height="960" role="img" aria-label="Сцена, в которой ты решаешь"></canvas></div><div class="cinegap" style="height:' + CINEBH + 'px"></div><div class="cineov"><div class="cinedec" id="cinedec">' + body + '</div>' + (foot ? '<div class="cinefoot"><p class="cinemore" id="cinemore" hidden>▼ ЛИСТАЙ: НИЖЕ ЕСТЬ ЕЩЁ</p>' + foot + '</div>' : '') + '</div></div>', ''); scnDecPic(); if (foot) scnDecMore(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (view === 'decide' || view === 'decided') scnDecPic(); }); }
  // V57, круг 11: на экране «Ты выбрал» кнопка «Дальше» стоит в своей нижней полосе и список не закрывает; список листается, а если он не помещается, над кнопкой видна подсказка
  function scnDecMore() { var d = document.getElementById('cinedec'), m = document.getElementById('cinemore'); if (!d || !m) return; function f() { m.hidden = !(d.scrollHeight - d.clientHeight - d.scrollTop > 6); } d.addEventListener('scroll', f); f(); setTimeout(f, 300); }
  function scnDec(q, opts, tag) {
    SDEC = false; if (SIM || view0Ice()) return false;
    try { scnDecFrame(tag || 'РЕШЕНИЕ', '<p class="cineq">' + q + '</p>' + opts.map(function (o, i) { return '<button class="opt" type="button" data-act="choose" data-i="' + i + '"><b>' + o.label + '</b>' + (typeof chipsOf === 'function' ? chipsOf(o) : '') + '</button>'; }).join('')); SDEC = true; return true; } catch (e) { return false; } }
  function view0Ice() { return !!G && view === 'play' && (G.T || 0) > 0.5 && !!document.getElementById('rink') && !(SCL && Date.now() - SCL.t < 1500); } /* «на льду» это только идущий матч: его часы уже пошли. Решение перед матчем идёт в рамке сцены, даже если каток от прошлого матча ещё в памяти */ /* каток на экране и сцены только что не было: решение задано на льду */
  function scnDecided(o, chips, lines) {
    if (!SDEC) return false; SDEC = false;
    try { scnDecFrame('ТЫ ВЫБРАЛ', '<p class="cineq cineq--me">' + o.label + '</p>' + (chips || '') + (lines.length ? '<section class="panel"><h2 class="h2">ЧТО ИЗМЕНИЛОСЬ</h2>' + lines.map(function (l) { return '<p class="line">' + l + '</p>'; }).join('') + '</section>' : ''), '<button class="btn" type="button" data-act="decided">ДАЛЬШЕ ▶</button>'); return true; } catch (e) { return false; } }
  function playScene(key, done) { if (SCENE.data[key].make) SCENE.data[key].lines = SCENE.data[key].make(); SC = { key: key, i: 0, done: done, cine: isCine(key), rt0: Date.now(), ms: [] }; if (view === 'scene') view = ''; log(parseInt(key, 10), 'scene', { k: key }); scnShow(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (SC && view === 'scene') scnShow(); }); }
  function scnMark() { if (!SC) return; var now = Date.now(); SC.ms = SC.ms || []; if (SC.rt0) SC.ms[SC.i] = (SC.ms[SC.i] || 0) + (now - SC.rt0); SC.rt0 = now; }
  function scnNext() { if (!SC) return; scnMark(); if (SC.cine && !SC.full) { SC.full = true; return cineDraw(); } if (SC.i < SCENE.data[SC.key].lines.length - 1) { SC.i++; return scnShow(); } scnEnd(false); }
  function scnBack() { scnMark(); if (SC && SC.i > 0) { SC.i--; scnShow(); } }
  function scnEnd(skipped) { if (!SC) return; scnMark(); var d = SC.done; S.sc = S.sc || {}; S.sc[SC.key] = 1; if (SC.tone) { S.tips = S.tips || {}; S.tips[scnToneK()] = 1; } save(); try { var ls = SCENE.data[SC.key].lines || [], ms = [], ch = [], tot = 0; for (var qi = 0; qi < ls.length; qi++) { var mv = SC.ms && SC.ms[qi] ? Math.round(SC.ms[qi] / 100) / 10 : 0; ms.push(mv); tot += mv; ch.push(String(ls[qi][1] || '').length); } log(parseInt(SC.key, 10), 'scene_read', { k: SC.key, s: Math.round(tot * 10) / 10, ms: ms, ch: ch, skip: skipped ? SC.i + 1 : 0 }); } catch (e) {} if (skipped) log(parseInt(SC.key, 10), 'scene_skip', { k: SC.key, at: SC.i + 1 }); SCL = { key: SC.key, t: Date.now() }; SC = null; d(); }
