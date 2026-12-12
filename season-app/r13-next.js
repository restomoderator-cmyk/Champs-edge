  /* ---------- Круг 13 (решения владельца 12 декабря по тесту версии 97): механики и ошибки ----------
     1. Часы матча и давление соперника стоят всё празднование гола; период на длинной площадке стал короче (patch-r13.py).
     2. Лакросс по дуге, вратарь у дальней штанги, шайба над плечом; спинорама не идёт сквозь второго игрока (fx4-next.js).
     3. Метеор: карточка «ЦЕНА МЕТЕОРА» после броска, дальше события по одному; шесть секунд «Характер» голову не остужает;
        третий Метеор не включается в последние 20 секунд периода; кнопка-шкала без текста (p3-next.js, r12-next.js и этот файл).
     4. Пауза: после выбора финта или празднования игрок остаётся в списке; в паузе открывается полный планшет тактики.
     5. Звук: возвращается после блокировки экрана и звонка, играет в беззвучном режиме айфона. Форма героя в рамках и вставках по клубу.
     Автопроверка (SIM) играет без карточек и кнопок. */
  var R13LOCK = 6;
  function r13Calm(g) { return !SIM && !!g && (g.r13T > g.T || !!g.r13card); }
  // «Характер» после Метеора: шесть секунд голову не остужает и при этом не тратится
  function r13CoreLock(g) { if (SIM || !g || !(g.r13lock > g.T)) return false; say('ГОЛОВА ЕЩЁ КИПИТ', '#e43b44', 1.4, 'ПОСЛЕ МЕТЕОРА «ХАРАКТЕР» ЖДЁТ: ЕЩЁ ' + Math.max(1, Math.ceil(g.r13lock - g.T)) + ' С'); buzz(20); return true; }
  // карточка «ЦЕНА МЕТЕОРА»: что получил и чем заплатил. Игра стоит, пока игрок не коснётся экрана (или девять секунд)
  function r13CardLines(c) {
    var L = [['g', c.goal ? 'Гол. Шесть секунд ты бросал сам, соперник отступил.' : 'Шесть секунд ты бросал сам. Гола не вышло, а цена та же.'], ['p', 'Головы кипят у тебя и у партнёров.'], ['p', 'Шесть секунд «Характер» голову не остудит.']];
    if (c.n < 3) L.push(['p', 'До конца периода партнёры играют без тебя.']);
    if (c.fd) L.push(['p', 'Малой потерял шаг роста.']);
    if (c.n === 2) L.push(['p', 'Это второй Метеор за матч: сейчас будет стычка.']);
    if (c.n >= 3) L.push(['p', 'Это третий Метеор за матч: ты удалён до конца периода.']);
    if (c.n === 1) L.push(['n', 'Второй Метеор за матч кончится стычкой.']); else if (c.n === 2) L.push(['n', 'Третий Метеор за матч кончится удалением.']);
    return L; }
  function r13MetCard(g) {
    var n = g.metN || 1; g.r13card = { n: n, goal: g.goals > (g.r13g0 == null ? g.goals : g.r13g0), fd: !!g.r13fd }; PL = PR = null; breathSound(false); g.breathing = false; g.msgT = 0; g.sub = ''; if (g.bark) g.bark.t = 0; g.tip = null;
    g.pause = 9; g.pauseHold = true; g.pauseAge = 0; g.uiHoldMax = 9; g.pauseText = ['ЦЕНА МЕТЕОРА', r13CardLines(g.r13card).map(function (l) { return l[1]; }).join(' ')]; buzz([30, 30, 30]); log(M.id, 'r13_card', { n: n, goal: g.r13card.goal ? 1 : 0 }); }
  function r13CardDraw(g) {
    var c = g.r13card; if (!c || SIM) return false; var F = 'px "Press Start 2P", monospace', L = r13CardLines(c), rows = [], last = '', i, y, bw = 296, x0 = 160 - bw / 2, HD = { g: ['ТЫ ПОЛУЧИЛ', '#63c74d'], p: ['ТЫ ЗАПЛАТИЛ', '#ff8a90'], n: ['ДАЛЬШЕ', '#8b9bb4'] };
    cx.save(); cx.textBaseline = 'top'; cx.font = 8 + F;
    L.forEach(function (l) { if (l[0] !== last) { rows.push({ h: l[0], gap: rows.length ? 8 : 0 }); last = l[0]; } uiLines(tr(l[1]), bw - 44).forEach(function (t, j) { rows.push({ t: t, k: l[0], dot: !j }); }); });
    var hh = 34; rows.forEach(function (r) { hh += r.h ? 16 + r.gap : 13; }); hh += 30; y = Math.max(40, Math.round((H - hh) / 2) - 20);
    cx.fillStyle = 'rgba(14,12,24,.9)'; cx.fillRect(-EX, 0, W + 2 * EX, H); R(OUT, x0 - 3, y - 3, bw + 6, hh + 6); R('#fee761', x0, y, bw, hh); R('#181425', x0 + 2, y + 2, bw - 4, hh - 4);
    cx.textAlign = 'center'; cx.font = 14 + F; cx.fillStyle = '#fee761'; cx.fillText(tr('ЦЕНА МЕТЕОРА'), 160, y + 12); var yy = y + 34;
    rows.forEach(function (r) { if (r.h) { yy += r.gap; cx.textAlign = 'left'; cx.font = 10 + F; cx.fillStyle = HD[r.h][1]; cx.fillText(tr(HD[r.h][0]), x0 + 14, yy + 2); yy += 16; } else { if (r.dot) R(HD[r.k][1], x0 + 16, yy + 2, 5, 5); cx.textAlign = 'left'; cx.font = 8 + F; cx.fillStyle = r.k === 'n' ? '#c0cbdc' : '#ffffff'; cx.fillText(r.t, x0 + 28, yy + 1); yy += 13; } });
    if (g.pauseAge > 0.9 && Math.floor(g.pauseAge * 2) % 2 === 0) { cx.textAlign = 'center'; cx.font = 8 + F; cx.fillStyle = '#2ce8f5'; cx.fillText(tr('НАЖМИ, ЧТОБЫ ПРОДОЛЖИТЬ'), 160, y + hh - 18); }
    cx.restore(); return true; }
  if (typeof window !== 'undefined') window.__r13 = { card: r13MetCard, lines: r13CardLines, calm: r13Calm };
  /* ---------- звук (круг 13) ----------
     Беззвучный режим айфона глушит звук страницы, пока страница не считается проигрывателем. Новые версии системы: одна настройка (audioSession).
     Старые: тихая пустая запись в обычном проигрывателе страницы, пока звук в игре включён.
     После блокировки экрана, звонка или сворачивания звуковой движок засыпает («приостановлен» или «прерван»): будим его при возврате и по первому касанию, музыку запускаем заново. */
  var R13SIL = null, R13WAKE = false, R13IOS = false;
  function r13SilSrc() { var n = 2000, b = 'RIFF' + r13U32(36 + n) + 'WAVEfmt ' + r13U32(16) + '\x01\x00\x01\x00' + r13U32(8000) + r13U32(8000) + '\x01\x00\x08\x00' + 'data' + r13U32(n), i; for (i = 0; i < n; i++) b += '\x80'; return 'data:audio/wav;base64,' + btoa(b); }
  function r13U32(v) { return String.fromCharCode(v & 255, (v >> 8) & 255, (v >> 16) & 255, (v >> 24) & 255); }
  function r13Sil(on) { if (!R13IOS) return; try { if (!on) { if (R13SIL && !R13SIL.paused) R13SIL.pause(); return; } if (!R13SIL) { R13SIL = document.createElement('audio'); R13SIL.setAttribute('playsinline', ''); R13SIL.setAttribute('x-webkit-airplay', 'deny'); R13SIL.loop = true; R13SIL.preload = 'auto'; R13SIL.src = r13SilSrc(); } if (R13SIL.paused) { var pr = R13SIL.play(); if (pr && pr.catch) pr.catch(function () {}); } } catch (e) {} }
  function r13SndWake(touch) { try { if (!S.sound) { r13Sil(false); return; } if (touch) r13Sil(true); if (!audio) return; if (audio.state !== 'running') { var pr = audio.resume(); if (touch && R13WAKE) { R13WAKE = false; musicStop(); } if (pr && pr.catch) pr.catch(function () {}); } else if (touch && R13WAKE) { R13WAKE = false; musicStop(); /* музыка начнётся заново со следующего такта проверки */ } } catch (e) {} }
  (function () { if (typeof document === 'undefined' || typeof navigator === 'undefined') return; try { var ua = navigator.userAgent || ''; R13IOS = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1); if (navigator.audioSession) { navigator.audioSession.type = 'playback'; R13IOS = false; } } catch (e) {}
    document.addEventListener('visibilitychange', function () { if (document.hidden) { R13WAKE = true; r13Sil(false); } else r13SndWake(false); });
    window.addEventListener('pageshow', function () { r13SndWake(false); }); window.addEventListener('focus', function () { r13SndWake(false); });
    ['touchend', 'pointerup', 'click'].forEach(function (n) { document.addEventListener(n, function () { r13SndWake(true); }, true); });
    // окно айфона «Undo Paste» выскакивало посреди матча после ввода номера или кода: нажал кнопку, фокус с поля ввода уходит
    document.addEventListener('click', function (e) { try { var t = e.target, a = document.activeElement; if (a && a !== t && /^(INPUT|TEXTAREA)$/.test(a.tagName) && t && t.closest && t.closest('button')) a.blur(); } catch (x) {} }, true); })();
