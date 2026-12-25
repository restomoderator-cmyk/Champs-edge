  /* ===== ПЕСОЧНИЦА 2: сюжетный матч с нырком камеры при прицеливании. Всё ниже добавлено поверх копии игры; правил матча не трогает ===== */
  var DVREC = null, DVA = null, DVBASE = null, DVCAP = '', DVDEEP = false, SB = { dive: true, fps: false }, D3 = window.DIVE2 || null, GLOK = !!(D3 && D3.probe());
  try { var sb0 = JSON.parse(localStorage.getItem('dive2-menu') || 'null'); if (sb0) { SB.dive = sb0.dive !== false; SB.fps = !!sb0.fps; } } catch (e) {}
  try { var sbq = new URLSearchParams(location.search); if (sbq.get('dive') != null) SB.dive = sbq.get('dive') === '1'; if (sbq.get('fps') != null) SB.fps = sbq.get('fps') === '1'; if (D3) { D3.opt.finish = sbq.get('finish') === '1'; D3.opt.keep = sbq.get('keep') === '1'; } } catch (e) {}
  function sbSave() { try { localStorage.setItem('dive2-menu', JSON.stringify(SB)); } catch (e) {} }
  if (D3) D3.opt.sound = function () { return !!S.sound; };
  // какие кадры игроков игра нарисовала в этом кадре: их же ставит 3D-слой
  var dvSk0 = skater; skater = function (im, x) { if (!DVREC) return dvSk0.apply(this, arguments); DVCAP = im && im === spr.me && G && Math.abs(x - (G.px - 25)) < 0.5 ? 'me' : 'sk'; try { return dvSk0.apply(this, arguments); } finally { DVCAP = ''; } };
  function dvHook(c) { var d0 = c.drawImage; c.drawImage = function (f, a1, a2, a3, a4, a5, a6, a7, a8) { if (DVCAP && DVREC && f) { var n = arguments.length; if (n === 9) DVREC.push([DVCAP, f, a5, a6, a7, a8, c.globalAlpha, a1, a2, a3, a4]); else if (n === 5) DVREC.push([DVCAP, f, a1, a2, a3, a4, c.globalAlpha]); else if (n === 3) DVREC.push([DVCAP, f, a1, a2, f.width, f.height, c.globalAlpha]); } return d0.apply(c, arguments); }; if (D3) D3.stop(); DVDEEP = false; dvF.last = 0; }
  // лёд целиком и трибуны: рисует сама игра, только в запасной холст
  function dvGround(c2, y0) { var cx0 = cx; cx = c2; try { cx.setTransform(1, 0, 0, 1, EX, -y0); cx.textBaseline = 'top'; cx.imageSmoothingEnabled = false; R('#181425', -EX, y0, W + 2 * EX, c2.canvas.height); artRink(G); if (typeof spIce === 'function') spIce(G); bench(G); if (G.u4D && typeof u4OwnNet === 'function') u4OwnNet(G); cx.fillStyle = '#dfe9f5'; cx.fillRect(104, 40, 112, 38); } finally { cx = cx0; } }
  function dvCrowd(c2) { var cx0 = cx; cx = c2; try { cx.setTransform(1, 0, 0, 1, EX, 62); cx.textBaseline = 'top'; cx.imageSmoothingEnabled = false; cx.globalAlpha = 1; crowd(G); } finally { cx = cx0; } }
  // лёд и игроки нарисованы, дальше игра рисует надписи и кнопки: здесь решается, ныряет ли камера, и надписи уходят на слой поверх 3D
  function dvSplit(g, cam) {
    var rec = DVREC, A = DVA; DVREC = null;
    if (!rec || !D3) { DVDEEP = false; return; }
    var art = typeof artRinkOn === 'function' && artRinkOn(g), hard = !art || g.pause > 0 || !!g.fight || !!g.la || !!g.dkI || !!g.cn || !!g.dk, ok = !hard && !g.cele;
    var want = ok && !!A && A.armed && !!PR && PR.id !== -1 && g.puck.s === 'ready', hc = null;
    try { hc = D3.frame({ cv: cv, g: g, EX: EX, W: W, H: H, WH: WH(), cam: cam, s: stick(), A: A && PR ? A : null, want: want, ok: ok, hard: hard, rec: rec, PRon: !!PR, GOAL_Y: GOAL_Y, NET_L: NET_L, NET_R: NET_R, CLOCK: CLOCK, pdy: typeof artPuckDy === 'function' ? artPuckDy() : 0, kit: g.kit && g.kit.me, blind: !!M.blind, key: M.id + '|' + EX + '|' + WH(), ground: dvGround, crowd: dvCrowd, net: img('rink_long.png') }); }
    catch (e) { hc = null; SB.dive = false; window.__diveErr = String(e && e.stack || e); try { D3.stop(); console.error('нырок выключен: ' + window.__diveErr); } catch (x) {} }
    DVDEEP = !!hc && D3.stat().s > 0.3;
    if (hc) { DVBASE = cx; hc.setTransform(1, 0, 0, 1, EX, 0); hc.textBaseline = 'top'; hc.textAlign = cx.textAlign; hc.font = cx.font; hc.globalAlpha = 1; hc.lineWidth = 1; cx = hc; }
  }
  // счётчик кадров
  var dvF = { t: 0, n: 0, last: 0, worst: 0, el: null };
  function dvFps() {
    var t = performance.now(); if (dvF.last) { var gp = t - dvF.last; dvF.n++; dvF.t += gp; if (gp > dvF.worst) dvF.worst = gp; } dvF.last = t; if (dvF.t <= 500) return;
    window.__fps = { fps: 1000 * dvF.n / dvF.t, worst: dvF.worst };
    if (SB.fps) { if (!dvF.el) { dvF.el = document.createElement('div'); dvF.el.style.cssText = 'position:fixed;left:4px;bottom:2px;z-index:99;font:8px "Press Start 2P",monospace;color:#c0cbdc;background:rgba(24,20,37,.8);padding:3px 4px;pointer-events:none'; document.body.appendChild(dvF.el); }
      var st = D3 ? D3.stat() : null; dvF.el.style.display = 'block'; dvF.el.textContent = Math.round(window.__fps.fps) + ' к/с · худший ' + Math.round(dvF.worst) + ' мс' + (st && st.frames ? ' · 3D ' + st.ms.toFixed(1) + ' мс' : '') + (D3 && D3.why ? ' · ' + D3.why : ''); if (D3) D3.reset(); }
    else if (dvF.el) dvF.el.style.display = 'none';
    dvF.t = 0; dvF.n = 0; dvF.worst = 0;
  }
  // меню песочницы вместо раздевалки игры
  function sbMenu() {
    if (D3) D3.stop(); cancelAnimationFrame(raf); try { breathSound(false); } catch (e) {} G = null; PL = PR = null; view = 'decide'; if (dvF.el) dvF.el.style.display = 'none';
    var h = '<span class="tag tag--red">ПЕСОЧНИЦА · НЕ ИГРА И НЕ ДЛЯ ТЕСТЕРОВ</span><h1 class="h1">СЮЖЕТНЫЙ МАТЧ С НЫРКОМ</h1>' +
      '<p class="lead">Обычный матч из сюжета: те же правила, время, управление и рисунки. Добавлено одно: как только начинается прицеливание, камера уходит из вида сверху в голову игрока. Отпускаешь: бросок от первого лица, камера возвращается наверх.</p>' +
      (GLOK ? '' : '<p class="line" style="color:#e43b44">В этом браузере нет WebGL: нырок выключен, матч идёт как в игре.</p>') +
      '<section class="panel"><h2 class="h2">УПРАВЛЕНИЕ</h2><p>На компьютере: стрелки или WASD ведут игрока. Мышь на правой половине льда: зажми и держи (это фокус и прицел), веди вбок (метка в воротах едет следом), отпусти (бросок). Быстрое нажатие мышью: щелчок без прицела, нырка при нём нет.</p><p>На телефоне: левый палец ведёт, правый держит, ведёт метку и отпускает.</p></section>' +
      '<button class="opt" type="button" data-act="sbdive"><b>НЫРОК В ГОЛОВУ: ' + (!GLOK ? 'НЕДОСТУПЕН' : SB.dive ? 'ВКЛЮЧЁН' : 'ВЫКЛЮЧЕН') + '</b></button>' +
      '<button class="opt" type="button" data-act="sbfps"><b>СЧЁТЧИК КАДРОВ: ' + (SB.fps ? 'ВКЛЮЧЁН' : 'ВЫКЛЮЧЕН') + '</b></button>' +
      '<h2 class="h2">ВЫБЕРИ МАТЧ ПЕРВОГО ПУТИ</h2>';
    MATCHES.forEach(function (m) { if (m.id > 20) return; h += '<button class="node ' + (m.id === 3 ? 'node--open' : 'node--done') + '" type="button" data-act="sbgo" data-m="' + m.id + '"><span class="grow"><b>' + m.id + ' · ' + m.name + (m.id === 3 ? ' <span style="color:#fee761">· НАЧНИ С НЕГО</span>' : '') + '</b>«' + m.team + '»' + (typeof cityOf === 'function' ? cityOf(m.team) : '') + (typeof gkKind === 'function' ? ' · ' + gkKind(m.rival) : '') + '</span><span class="st">▶</span></button>'; });
    h += '<p class="note">Сборка /*STAMP*/. Основа: рабочая копия игры. Матч запускается так же, как по кнопке «ПЕРЕИГРАТЬ». Игра, её сохранения и её хранилище не менялись. Там, где лёд не обычный (двор, ночь), нырок не включается.</p>';
    screen('ПЕСОЧНИЦА', h, '');
  }
  function sbAct(a, m) {
    if (a === 'sbgo') { if (D3) D3.wake(); startMatch(m); return true; }
    if (a === 'sbdive') { SB.dive = !SB.dive; sbSave(); sbMenu(); return true; }
    if (a === 'sbfps') { SB.fps = !SB.fps; sbSave(); sbMenu(); return true; }
    return false;
  }
  // всё, что в игре вело в раздевалку или дальше по сюжету, ведёт в меню песочницы
  home = function () { sbMenu(); }; after = function () { sbMenu(); };
  function sbBoot() { try { save(); } catch (e) {} sbMenu(); }
  if (typeof window !== 'undefined') window.__sb = { cfg: SB, pr: function () { return PR; }, deep: function () { return DVDEEP; }, menu: sbMenu, view: function () { return view; }, rec: function () { return DVREC; } };
