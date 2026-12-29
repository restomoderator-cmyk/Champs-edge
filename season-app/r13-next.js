  /* ---------- Круг 13 (решения владельца 12 декабря по тесту версии 97): механики и ошибки ----------
     1. Часы матча и давление соперника стоят всё празднование гола (patch-r13.py).
     2. Лакросс по дуге, вратарь у дальней штанги, шайба над плечом; спинорама не идёт сквозь второго игрока (fx4-next.js).
     3. Метеор: события расплаты по одному; шесть секунд «Характер» голову не остужает; кнопка-шкала без текста (p3-next.js, r12-next.js и этот файл).
        После круга 13 (решение владельца): карточка «ЦЕНА МЕТЕОРА» показывается один раз перед первым матчем с кнопкой, а не после броска;
        третий Метеор разрешён в любой момент, удаление досиживается в следующем периоде; период снова 24 секунды.
     4. Пауза: после выбора финта или празднования игрок остаётся в списке; в паузе открывается полный планшет тактики.
     5. Звук: возвращается после блокировки экрана и звонка, играет в беззвучном режиме айфона. Форма героя в рамках и вставках по клубу.
     Автопроверка (SIM) играет без карточек и кнопок. */
  var R13LOCK = 6;
  function r13Calm(g) { return !SIM && !!g && (g.r13T > g.T || !!g.r13card); }
  // «Характер» после Метеора: шесть секунд голову не остужает и при этом не тратится
  function r13CoreLock(g) { if (SIM || !g || !(g.r13lock > g.T)) return false; say('ГОЛОВА ЕЩЁ КИПИТ', '#e43b44', 1.4, 'ПОСЛЕ МЕТЕОРА «ХАРАКТЕР» ЖДЁТ: ЕЩЁ ' + Math.max(1, Math.ceil(g.r13lock - g.T)) + ' С'); buzz(20); return true; }
  // карточка «ЦЕНА МЕТЕОРА» (решение владельца после круга 13): один раз, перед первым матчем, где есть кнопка «МЕТЕОР» (обычно матч 45).
  // Как карточка-урок: что даёт Метеор и чем за него платишь. Игра стоит, пока игрок не коснётся экрана (или двадцать секунд). В самом матче карточки-паузы нет
  function r13CardLines(c) {
    var sd = S.lefty ? 'справа' : 'слева';
    return [['g', 'Нажмёшь кнопку «МЕТЕОР», и шесть секунд ты бросаешь сам.'], ['g', 'Соперник отступает, и бросок почти наверняка станет голом.'],
      ['p', 'Головы закипят у тебя и у партнёров.'], ['p', 'Шесть секунд «Характер» не остудит голову.'], ['p', 'До конца периода партнёры играют без тебя.'], ['p', 'Трибуны долго скандируют, потом шумят.'], ['p', 'Если Малой уже вырос на твоих пасах, он теряет шаг роста.'],
      ['n', 'Второй Метеор за матч кончится стычкой.'], ['n', 'Третий Метеор за матч кончится удалением на полпериода. Если до сирены не хватит времени, ты досидишь удаление в следующем периоде.'], ['n', 'Кнопка стоит ' + sd + ' вверху и заполняется, как шкала. Полная кнопка готова.']]; }
  function r13BtnVis(on) { try { var mb = document.getElementById('metbtn'); if (mb && mb.style.visibility !== (on ? '' : 'hidden')) mb.style.visibility = on ? '' : 'hidden'; } catch (e) {} }
  function r13PreCard(g) {
    if (SIM || !g || g.r13pre || g.seg !== 0 || g.t > 1 || g.done || typeof p3MetOn !== 'function' || !p3MetOn() || (S.tips || {}).metCard) return false;
    g.r13pre = 1; S.tips = S.tips || {}; S.tips.metCard = 1; S.tips.met3 = 1; save();
    g.r13card = { pre: 1 }; PL = PR = null; breathSound(false); g.breathing = false; g.msgT = 0; g.sub = ''; if (g.bark) g.bark.t = 0; g.tip = null;
    g.pause = 20; g.pauseHold = true; g.pauseAge = 0; g.uiHoldMax = 20; g.pauseText = ['ЦЕНА МЕТЕОРА', r13CardLines(g.r13card).map(function (l) { return l[1]; }).join(' ')]; buzz([30, 30, 30]); log(M.id, 'r13_card', { pre: 1 }); return true; }
  function r13CardDraw(g) {
    var c = g.r13card; if (!c || SIM) return false; r13BtnVis(false); /* кнопка не висит поверх карточки */ var F = 'px "Press Start 2P", monospace', L = r13CardLines(c), rows = [], last = '', i, y, bw = 296, x0 = 160 - bw / 2, HD = { g: ['ЧТО ДАЁТ', '#63c74d'], p: ['ЦЕНА ПОСЛЕ БРОСКА', '#ff8a90'], n: ['ПОМНИ', '#8b9bb4'] };
    cx.save(); cx.textBaseline = 'top'; cx.font = 8 + F;
    L.forEach(function (l) { if (l[0] !== last) { rows.push({ h: l[0], gap: rows.length ? 8 : 0 }); last = l[0]; } uiLines(tr(l[1]), bw - 44).forEach(function (t, j) { rows.push({ t: t, k: l[0], dot: !j }); }); });
    var hh = 34; rows.forEach(function (r) { hh += r.h ? 16 + r.gap : 13; }); hh += 30; y = Math.max(40, Math.round((H - hh) / 2) - 20);
    cx.fillStyle = 'rgba(14,12,24,.9)'; cx.fillRect(-EX, 0, W + 2 * EX, H); R(OUT, x0 - 3, y - 3, bw + 6, hh + 6); R('#fee761', x0, y, bw, hh); R('#181425', x0 + 2, y + 2, bw - 4, hh - 4);
    cx.textAlign = 'center'; cx.font = 14 + F; cx.fillStyle = '#fee761'; cx.fillText(tr('ЦЕНА МЕТЕОРА'), 160, y + 12); var yy = y + 34;
    rows.forEach(function (r) { if (r.h) { yy += r.gap; cx.textAlign = 'left'; cx.font = 10 + F; cx.fillStyle = HD[r.h][1]; cx.fillText(tr(HD[r.h][0]), x0 + 14, yy + 2); yy += 16; } else { if (r.dot) R(HD[r.k][1], x0 + 16, yy + 2, 5, 5); cx.textAlign = 'left'; cx.font = 8 + F; cx.fillStyle = r.k === 'n' ? '#c0cbdc' : '#ffffff'; cx.fillText(r.t, x0 + 28, yy + 1); yy += 13; } });
    if (g.pauseAge > 0.9 && Math.floor(g.pauseAge * 2) % 2 === 0) { cx.textAlign = 'center'; cx.font = 8 + F; cx.fillStyle = '#2ce8f5'; cx.fillText(tr('НАЖМИ, ЧТОБЫ ПРОДОЛЖИТЬ'), 160, y + hh - 18); }
    cx.restore(); return true; }
  if (typeof window !== 'undefined') window.__r13 = { card: r13PreCard, lines: r13CardLines, calm: r13Calm };
  /* ---------- звук (круг 13) ----------
     Беззвучный режим айфона глушит звук страницы, пока страница не считается проигрывателем. Два способа, оба включены сразу (тест 29 декабря: одной настройки внутри Telegram не хватило):
     1) настройка audioSession: при загрузке, потом по каждому касанию, раньше чем создаётся звуковой движок, и при возврате на страницу;
     2) тихая запись (6 секунд по кругу) в обычном проигрывателе страницы, пока звук в игре включён.
     После блокировки экрана, звонка или сворачивания звуковой движок засыпает («приостановлен» или «прерван»): будим его при возврате и по первому касанию, музыку запускаем заново. */
  var R13SIL = null, R13WAKE = false, R13IOS = false;
  function r13SilSrc() { var n = 48000, b = 'RIFF' + r13U32(36 + n) + 'WAVEfmt ' + r13U32(16) + '\x01\x00\x01\x00' + r13U32(8000) + r13U32(8000) + '\x01\x00\x08\x00' + 'data' + r13U32(n), i; for (i = 0; i < n; i++) b += '\x80'; return 'data:audio/wav;base64,' + btoa(b); }
  function r13U32(v) { return String.fromCharCode(v & 255, (v >> 8) & 255, (v >> 16) & 255, (v >> 24) & 255); }
  function r13Sil(on) { if (!R13IOS) return; try { if (!on) { if (R13SIL && !R13SIL.paused) R13SIL.pause(); return; } if (!R13SIL) { R13SIL = document.createElement('audio'); R13SIL.setAttribute('playsinline', ''); R13SIL.setAttribute('x-webkit-airplay', 'deny'); R13SIL.loop = true; R13SIL.preload = 'auto'; R13SIL.src = r13SilSrc(); } if (R13SIL.paused) { var pr = R13SIL.play(); if (pr && pr.catch) pr.catch(function () {}); } } catch (e) {} }
  function r13Cat() { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} }
  function r13SndWake(touch) { try { if (S.sound) r13Cat(); if (!S.sound) { r13Sil(false); return; } if (touch) r13Sil(true); if (!audio) return; if (audio.state !== 'running') { var pr = audio.resume(); if (touch && R13WAKE) { R13WAKE = false; musicStop(); } if (pr && pr.catch) pr.catch(function () {}); } else if (touch && R13WAKE) { R13WAKE = false; musicStop(); /* музыка начнётся заново со следующего такта проверки */ } } catch (e) {} }
  (function () { if (typeof document === 'undefined' || typeof navigator === 'undefined') return; try { var ua = navigator.userAgent || ''; R13IOS = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1); r13Cat(); } catch (e) {}
    ['touchstart', 'pointerdown'].forEach(function (n) { document.addEventListener(n, function () { if (S.sound) r13Cat(); }, true); }); // самое начало касания: движок звука создаётся позже
    document.addEventListener('visibilitychange', function () { if (document.hidden) { R13WAKE = true; r13Sil(false); } else r13SndWake(false); });
    window.addEventListener('pageshow', function () { r13SndWake(false); }); window.addEventListener('focus', function () { r13SndWake(false); });
    ['touchend', 'pointerup', 'click'].forEach(function (n) { document.addEventListener(n, function () { r13SndWake(true); }, true); });
    // окно айфона «Undo Paste» выскакивало посреди матча после ввода номера или кода: нажал кнопку, фокус с поля ввода уходит
    document.addEventListener('click', function (e) { try { var t = e.target, a = document.activeElement; if (a && a !== t && /^(INPUT|TEXTAREA)$/.test(a.tagName) && t && t.closest && t.closest('button')) a.blur(); } catch (x) {} }, true); })();
