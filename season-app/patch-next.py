# Правки текстов копии игры поверх patch2.py (запускается из build_next.py во временной папке)
p='mvp2.html';s=open(p,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]); s=s.replace(a,b)
rep("Защитник: бросок из-за синей линии летит быстрее и пробивает одного защитника, но разворачивается он тяжелее.","Защитник: бросок из-за синей линии летит быстрее, а его щелчок издалека вратарь не успевает прочитать. Разворачивается он тяжелее.")
rep("Три отрезка по 35 секунд.","' + (m.id === 1 ? 'Три коротких отрезка по 25 секунд.' : 'Три отрезка по 35 секунд.') + '")
rep("<title>Edge Season Two Thumbs</title>","<title>Edge Season Next</title>")
rep("    brief(m);\n  }\n  function brief(m) {","    if (m.pre && !(S.pre && S.pre[id])) return m.pre(function () { brief(m); });\n    brief(m);\n  }\n  function brief(m) {")
rep("var si = Math.random() < 0.5 ? 0 : 1,","var si = Math.floor(Math.random() * opts.length),")
rep("Четыре матча пройдены. Дальше в полной версии: дерби и первый месяц до конца.","Все готовые матчи пройдены. Продолжение в работе.")
rep(": '<span class=\"tag tag--mute\">В НАСТОЯЩЕЙ ЖИЗНИ</span><h1 class=\"h1\">ДЕНЬ, КОГДА МАЛО ИГРАЛ</h1>",": MATCHES[id - 1].life ? '<span class=\"tag tag--mute\">В НАСТОЯЩЕЙ ЖИЗНИ</span><h1 class=\"h1\">' + MATCHES[id - 1].life.h + '</h1><p class=\"lead\">' + MATCHES[id - 1].life.t + '</p>' : '<span class=\"tag tag--mute\">В НАСТОЯЩЕЙ ЖИЗНИ</span><h1 class=\"h1\">ДЕНЬ, КОГДА МАЛО ИГРАЛ</h1>")
rep("case 'quit': x = 'вышел из матча'; break;","case 'quit': x = 'вышел из матча'; break;\n      case 'word': x = 'сказал своё слово, шум ушёл'; break;")
rep("    screen(m.name, '<span class=\"tag\">МАТЧ","    extra += worldBrief(m);\n    screen(m.name, '<span class=\"tag\">МАТЧ")
rep("'<span>РАЗДЕВАЛКА</span>' + pips(S.room) +","'<span>РАЗДЕВАЛКА</span>' + pips(S.room) + '<span>РЕПУТАЦИЯ</span>' + pips(S.rep || 0) +")
rep("var nb = { home: 1, decide: 1, decided: 1, quit: 1, result: 1, fix: 1 };","var nb = { home: 1, decide: 1, decided: 1, quit: 1, result: 1, fix: 1, world: 1 };")
rep("icept: 'защитник перехватил пас' }","icept: 'защитник перехватил пас', badpass: 'пас партнёра не дошёл' }")
rep("case 'word': x = 'сказал своё слово, шум ушёл'; break;","case 'word': x = 'сказал своё слово, шум ушёл'; break;\n      case 'path_end': x = 'ИТОГ ПУТИ, баллов ' + r.sc; break;")
rep("if (!S.done[MATCHES[i].id]) return MATCHES[i].id;","if (!S.done[MATCHES[i].id] && !MATCHES[i].pool) return MATCHES[i].id;")
rep("var done = S.done[m.id], open = m.id === nx,","if (m.id === 13) h += '<h2 class=\"h2\">ОБЫЧНЫЕ МАТЧИ: ИГРАЙ ЛЮБЫЕ' + (S.done[7] ? '' : ' ПОСЛЕ ДЕРБИ') + '</h2>' + (S.rec ? '<p class=\"note\">Рекорд тренировки: идеальных бросков ' + S.rec + '</p>' : '');\n      if (m.id === 28) h += '<h2 class=\"h2\">ОБЫЧНЫЕ МАТЧИ ВТОРОГО ПУТИ' + (S.done[22] ? '' : ': ПОСЛЕ ДЕБЮТА') + '</h2>';\n      var done = S.done[m.id], open = m.pool ? !!S.done[m.pool2 ? 22 : 7] && !done : m.id === nx,")
rep("function screen(title, body, foot) { app.innerHTML = hud(title) + '<main class=\"stage gut\" id=\"stage\"><div class=\"stage__in\">' + body + '</div></main>' + (foot ? '<div class=\"foot gut\">' + foot + '</div>' : ''); }","function screen(title, body, foot) { app.innerHTML = hx(hud(title)) + '<main class=\"stage gut\" id=\"stage\"><div class=\"stage__in\">' + hx(body) + '</div></main>' + (foot ? '<div class=\"foot gut\">' + hx(foot) + '</div>' : ''); }")
rep("if (!S.sound || !audio || audio.state","if (!S.sound || S.music === false || !audio || audio.state")
rep("<button class=\"btn btn--ghost\" type=\"button\" data-act=\"logs\">ЖУРНАЛ ТЕСТА</button><button class=\"btn btn--ghost\" type=\"button\" data-act=\"wipeask\">НАЧАТЬ ЗАНОВО</button>');","<button class=\"btn btn--ghost\" type=\"button\" data-act=\"settings\">НАСТРОЙКИ</button>');")
rep("    if (a === 'life1go') {","    if (a === 'settings') return settings();\n    if (a === 'tgl') { var tk = el.getAttribute('data-k'); if (tk === 'lang') S.lang = S.lang === 'en' ? 'ru' : 'en'; else S[tk] = tk === 'lefty' || tk === 'fast1' || tk === 'short' || tk === 'nofight' ? !S[tk] : S[tk] === false ? true : false; save(); if (!S.sound) breathSound(false); return settings(); }\n    if (a === 'parent') return parentInfo();\n    if (a === 'parentgo') return +pick.pans === pick.pa[0] * pick.pa[1] ? parentInfo() : parentGate(true);\n    if (a === 'life1go') {")
rep("var nb = { home: 1, decide: 1, decided: 1, quit: 1, result: 1, fix: 1, world: 1 };","var nb = { home: 1, decide: 1, decided: 1, quit: 1, result: 1, fix: 1, world: 1, settings: 1, parent: 1 };")
rep("if (m.id === 13) h +=","if (m.id === 22) h += '<span class=\"tag tag--red\">ПУТЬ 2 · ГЕРОЙ · ЧЕРНОВИК, ШЕСТЬ МАТЧЕЙ ИЗ ДВЕНАДЦАТИ</span>';\n      if (m.id === 13) h +=")
rep("icept: 'перехват паса', rival_goal","icept: 'перехват паса', noise: 'шум трибун', badpass: 'пас не дошёл', rival_goal")
rep("+ (r.far ? ', издалека' : ''); break;","+ (r.far ? ', издалека' : '') + (r.one ? ', в касание' : ''); break;\n      case 'flow': x = 'ПОТОК: три идеальных гола подряд'; break;\n      case 'sit': x = 'ситуация: ' + ({ pp: 'большинство', pk: 'меньшинство', empty: 'пустые ворота' }[r.s] || r.s); break;\n      case 'world': x = 'мир изменился: ' + r.d; break;\n      case 'series': x = 'серия ' + r.w + ':' + r.l + (r.over ? ', решена' : ''); break;")
rep("save(); log(d.mid, 'decision',","S.dec = S.dec || {}; S.dec[d.mid + ':' + d.key] = o.label; save(); log(d.mid, 'decision',")
rep("<button class=\"btn btn--ghost\" type=\"button\" data-act=\"settings\">НАСТРОЙКИ</button>');","<button class=\"btn btn--ghost\" type=\"button\" data-act=\"stars\">МОИ ЗВЁЗДЫ И РЕШЕНИЯ</button><button class=\"btn btn--ghost\" type=\"button\" data-act=\"settings\">НАСТРОЙКИ</button>');")
rep("    if (a === 'settings') return settings();","    if (a === 'stars') return starsScreen();\n    if (a === 'settings') return settings();")
rep("  function musicTick() {\n","  function musicTick() {\n    if (musicFile()) return;\n")
rep("    if (id === 1 && !S.role) return pre1a();","    if (id === 1 && !S.role && S.fast1) { S.role = 'F'; S.num = '9'; S.askRole = true; save(); log(1, 'fast_entry'); return startMatch(1); }\n    if (id === 1 && !S.role) return pre1a();")
rep("return brief(MATCHES[0]); }","if (S.askRole && G) { S.askRole = false; save(); return FLOW(); } return brief(MATCHES[0]); }")
rep("    if (a === 'stars') return starsScreen();","    if (a === 'savecode') return saveCode();\n    if (a === 'loadcode') return codeTry(pick.code);\n    if (a === 'stars') return starsScreen();")
rep("case 'path_end':","case 'fast_entry': x = 'вход для теста: сразу на лёд'; break;\n      case 'path_end':")
rep("fix: 1, world: 1, settings: 1, parent: 1 };","fix: 1, world: 1, settings: 1, parent: 1, savecode: 1 };")
rep("'</b>«' + m.team + '» · вратарь ' + m.rival + '</span>","'</b>«' + m.team + '»' + cityOf(m.team) + ' · ' + gkKind(m.rival) + '</span>")  # V115: тип вратаря словами, а не прозвище
rep("Ты в команде «Северный Ветер».","Ты в команде «Северный Ветер» из Ледогорска.")
rep("TEAM.toUpperCase() + '</span><span>ДОВЕРИЕ</span>'","TEAM.toUpperCase() + cityOf(TEAM).toUpperCase() + '</span><span>ДОВЕРИЕ</span>'")
# Облако: прогресс и журнал копии дублируются в хранилище страницы, чтобы не пропадать при выходе
rep("  function save() { if (SIM) return; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }",
"""  var CL = null, clReady = false, clBusy = false, clDirty = false, clT = 0, TS0 = S.ts || 0, LB = [], lgId = 'c' + T0, lgBusy = false, lgT = 0;
  function save() { if (SIM) return; S.ts = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} cloudSave(); }
  function cloudSave() { if (!CL || !clReady) return; clDirty = true; clearTimeout(clT); clT = setTimeout(cloudFlush, 2500); }
  function cloudFlush() { if (clBusy || !clDirty) return; clBusy = true; clDirty = false; CL.doc('season/state').set({ ts: S.ts || 0, json: JSON.stringify(S) }).catch(function () {}).then(function () { clBusy = false; if (clDirty) cloudSave(); }); }
  function cloudLog() { if (!CL || !clReady || lgT || !LB.length) return; lgT = setTimeout(function () { lgT = 0; if (lgBusy) return cloudLog(); lgBusy = true; var id = lgId, n = LB.length; CL.doc('log/' + id).set({ t0: T0, n: n, d: DEV, json: JSON.stringify(LB.slice(0, n)) }).then(function () { if (n >= 250) { LB = LB.slice(n); lgId = 'c' + Date.now(); } }).catch(function () {}).then(function () { lgBusy = false; if (LB.length > n || (n >= 250 && LB.length)) cloudLog(); }); }, 5000); }
  try { if (window.claude && window.claude.use) window.claude.use('db').then(function (db) { if (!db) return; CL = db; return db.doc('season/state').get().then(function (sn) { var d = sn.exists ? sn.data() : null; if (d && d.json && (d.ts || 0) > TS0 && !G) { var o = JSON.parse(d.json); S = blank(); for (var k in o) S[k] = o[k]; try { localStorage.setItem(KEY, d.json); } catch (e) {} if (view === 'home') home(); } clReady = true; if ((S.ts || 0) > ((d && d.ts) || 0)) cloudSave(); cloudLog(); }); }).catch(function () {}); } catch (e) {}""")
rep("LOG.push(r); if (LOG.length > 3000) LOG.shift();","LOG.push(r); if (LOG.length > 3000) LOG.shift(); LB.push(r); cloudLog(); if (typeof tsetMark === 'function') tsetMark(e, r);")
# Сцены между матчами (scenes-next.js): перед матчами 1-4 и после матчей 3 и 4
import os as _os
rep("  function runMatch(id) {", open(_os.path.dirname(_os.path.abspath(__file__)) + '/scenes-next.js', encoding='utf-8').read() + "  function runMatch(id) {")

rep("    if (id === 1 && !S.life[1]) return life(1, home);", "    if (scnWant(id + 'b')) return playScene(id + 'b', function () { after(id); });\n    if (id === 1 && !S.life[1]) return life(1, home);")
rep("    if (a === 'savecode') return saveCode();", "    if (a === 'scn') return scnNext();\n    if (a === 'scnback') return scnBack();\n    if (a === 'scnskip') return scnEnd(true);\n    if (a === 'savecode') return saveCode();")
rep("case 'fast_entry':", "case 'scene': x = 'сцена ' + r.k; break;\n      case 'buzzer': x = 'ГОЛ С СИРЕНОЙ: на последних секундах отрезка'; break;\n      case 'fight_prov': x = 'ПРОВОКАЦИЯ: толкнули после свистка'; break;\n      case 'shadow_on': x = r.m >= 4 ? 'СОПЕРНИК ЗАВЁЛСЯ: три гола подряд, личный защитник, давление втрое' : 'ОПЕКУН: три гола подряд, приставили личного защитника'; break;\n      case 'shadow_off': x = 'соперник остыл, опекуна сняли'; break;\n      case 'fight': x = r.r === 'walk' ? 'не ответил на провокацию, отъехал' : 'ответил: драка, ' + (r.r === 'win' ? 'победил' : 'проиграл') + ', попаданий ' + r.hits; break;\n      case 'scene_skip': x = 'пропустил сцену ' + r.k + ' на реплике ' + r.at; break;\n      case 'fast_entry':")
# Пачка 27 ноября: имя героя, сцена после выбора игрока, тексты без повторов
rep("if (S.askRole && G) { S.askRole = false; save(); return FLOW(); } return brief(MATCHES[0]); }", "if (S.askRole && G) { S.askRole = false; save(); return FLOW(); } return runMatch(1); }")
rep("S.role = pick.role; S.num = pick.num; save(); log(1, 'player'", "S.role = pick.role; S.num = pick.num; S.name = pick.name ? String(pick.name).slice(0, 12) : (S.name || ''); save(); log(1, 'player'")
rep("placeholder=\"Свой номер: от 1 до 99\" aria-label=\"Свой номер\" value=\"' + esc(own) + '\">',", "placeholder=\"Свой номер: от 1 до 99\" aria-label=\"Свой номер\" value=\"' + esc(own) + '\">' +\n      '<h2 class=\"h2\">ИМЯ</h2><input class=\"inp\" data-inp=\"name\" maxlength=\"12\" placeholder=\"Как тебя зовут в игре\" aria-label=\"Имя в игре\" value=\"' + esc(pick.name || S.name || '') + '\"><p class=\"note\">Имя остаётся только на этом устройстве. Можно не вводить.</p>',")
rep("about: 'Юниорская лига. Ты в команде «Северный Ветер» из Ледогорска. Тренер выпускает тебя в первой смене. Вратарь соперника новичок: двигается медленно.'", "about: 'Вратарь соперника новичок: двигается медленно. Самое время попробовать всё.'")
rep("горячая голова сразу остывает. Один раз за матч.", "горячая голова сразу остывает. Потом его надо зарядить заново.", 2)
# На время тестов на главном экране только первые LIMIT матчей
rep("if (m.id === 22) h +=", "if (m.id > LIMIT) return;\n      if (m.id === 22) h +=")
rep("if (!S.done[MATCHES[i].id] && !MATCHES[i].pool) return MATCHES[i].id;", "if (!S.done[MATCHES[i].id] && !MATCHES[i].pool && MATCHES[i].id <= LIMIT) return MATCHES[i].id;")
# Подсказка по ходу игры не закрывает лёд
rep(".coach b {", ".coach--low { top: auto; bottom: 34px; width: min(98%, 420px); padding: 5px 8px; border-width: 3px; }\n.coach--low b { display: inline; margin-right: 8px; }\n.coach--low p { display: inline; font-size: 18px; }\n.coach b {")
# Главный экран: кнопка «следующий матч» и отметка последнего сыгранного
rep("<b>' + m.id + ' · ' + m.name + '</b>«' + m.team", "<b>' + m.id + ' · ' + m.name + (S.last && S.last.id === m.id ? ' <span style=\"color:#2ce8f5\">◀ ИГРАЛ ПОСЛЕДНИМ</span>' : '') + '</b>«' + m.team")
rep("screen('СЕЗОН', h, '<button class=\"btn btn--ghost\" type=\"button\" data-act=\"stars\">", "screen('СЕЗОН', h, (nx ? '<button class=\"btn\" type=\"button\" data-act=\"match\" data-m=\"' + nx + '\">▶ СЛЕДУЮЩИЙ МАТЧ: ' + nx + ' · ' + MATCHES[nx - 1].name + '</button>' : '') + '<button class=\"btn btn--ghost\" type=\"button\" data-act=\"stars\">")
# Фишки (extras-next.js): повтор гола, чёрный ящик, прозвище, таблица
rep("  function runMatch(id) {", open(_os.path.dirname(_os.path.abspath(__file__)) + '/extras-next.js', encoding='utf-8').read() + "  function runMatch(id) {")
rep("    if (a === 'scn') return scnNext();", "    if (a === 'table') return leagueTable();\n    if (a === 'home') return home();\n    if (a === 'scn') return scnNext();")
rep("'<button class=\"btn btn--ghost\" type=\"button\" data-act=\"stars\">МОИ ЗВЁЗДЫ И РЕШЕНИЯ</button>", "'<button class=\"btn btn--ghost\" type=\"button\" data-act=\"table\">ТАБЛИЦА ЛИГИ</button><button class=\"btn btn--ghost\" type=\"button\" data-act=\"stars\">МОИ ЗВЁЗДЫ И РЕШЕНИЯ</button>")
rep("'<span>РАЗДЕВАЛКА</span>' + pips(S.room) + '<span>РЕПУТАЦИЯ</span>' + pips(S.rep || 0) +", "'<span>РАЗДЕВАЛКА</span>' + pips(S.room) + '<span>РЕПУТАЦИЯ</span>' + pips(S.rep || 0) + '<span>ПРОЗВИЩЕ</span><span style=\"color:#fee761\">' + nickNow().toUpperCase() + '</span>' +")
# Вторая пачка фишек: живая раздевалка на главном экране, празднование, матч «один шанс»
rep("h = '<span class=\"tag\">ПУТЬ 1 · ТАЛАНТ</span><h1 class=\"h1\">СЕЗОН</h1>';", "h = '<span class=\"tag\">ПУТЬ 1 · ТАЛАНТ</span><h1 class=\"h1\">СЕЗОН</h1><canvas id=\"homeroom\" width=\"640\" height=\"440\" data-act=\"roomtap\" style=\"width:100%;height:auto;border:4px solid var(--slate);cursor:pointer\" role=\"img\" aria-label=\"Раздевалка\"></canvas><p class=\"note\">Нажми на раздевалку: послушай, о чём говорят.</p>';")
rep("    if (a === 'table') return leagueTable();", "    if (a === 'table') return leagueTable();\n    if (a === 'roomtap') { HOMEQ++; return homeRoom(); }\n    if (a === 'celenext') { var ci = 0; CELE.forEach(function (q, i) { if (q[0] === celeKind()) ci = i; }); S.cele = CELE[(ci + 1) % CELE.length][0]; save(); return settings(); }")
rep("(done || open ? '' : ' disabled')", "((done && !(m.once && !S.allm)) || open ? '' : ' disabled')")
rep("<b>' + m.id + ' · ' + m.name + (S.last", "<b>' + m.id + ' · ' + m.name + (m.once ? ' <span style=\"color:#e43b44\">· ОДИН ШАНС</span>' : '') + (S.last")
rep("    extra += worldBrief(m);", "    if (m.once) extra += '<section class=\"panel panel--hot\"><h2 class=\"h2\">ОДИН ШАНС</h2><p>Этот матч нельзя переиграть. Каким сыграешь, таким он и останется в истории сезона.</p></section>';\n    extra += worldBrief(m);")
rep("data-act=\"settings\">НАСТРОЙКИ</button>');", "data-act=\"settings\">НАСТРОЙКИ</button>'); homeRoom(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(homeRoom);")
# Смысл на льду: никаких экранов перед матчем, блокнот вместо обещаний, новые сцены кнопкой на главном экране
rep("    if (m.pre && !(S.pre && S.pre[id])) return m.pre(function () { brief(m); });\n    brief(m);", "    startMatch(id);")
rep("log(2, 'values', { values: S.values }); return brief(MATCHES[1]); }", "log(2, 'values', { values: S.values }); return startMatch(2); }")
rep("if (S.askRole && G) { S.askRole = false; save(); return FLOW(); } return runMatch(1); }", "if (S.askRole && G) { S.askRole = false; save(); return FLOW(); } return startMatch(1); }")
rep("    if (id === 4 && !S.life[4]) return life(4, home);", "    if (id === 4 && !S.life[4]) noteAdd(4);")
rep("    if (id > 4 && MATCHES[id - 1].life && !S.life[id]) return life(id, function () { after(id); });", "    if (id > 4 && MATCHES[id - 1].life && !S.life[id]) noteAdd(id);")
rep("<p class=\"note\">Нажми на раздевалку: послушай, о чём говорят.</p>';", "<p class=\"note\">Нажми на раздевалку: послушай, о чём говорят.</p>' + scenesNew().map(function (k) { return '<button class=\"opt\" type=\"button\" data-act=\"scnplay\" data-k=\"' + k + '\"><b>▶ НОВАЯ СЦЕНА: ' + SCENE.data[k].title + '</b></button>'; }).join('');")
rep("    if (a === 'table') return leagueTable();", "    if (a === 'scnplay') return playScene(el.getAttribute('data-k'), home);\n    if (a === 'table') return leagueTable();")
rep("data-act=\"stars\">МОИ ЗВЁЗДЫ И РЕШЕНИЯ</button>", "data-act=\"stars\">БЛОКНОТ И ЗВЁЗДЫ' + (S.noteNew ? ' · НОВОЕ' : '') + '</button>")
rep("case 'scene': x = 'сцена ' + r.k; break;", "case 'scene': x = 'сцена ' + r.k; break; case 'note': x = 'задание легло в блокнот'; break;")
# Главное меню: раздевалка со значком новой сцены, одна строка игрока, одна большая кнопка и три маленькие в ряд
_a = s.index("    if (S.role) h += '<section class=\"panel\"><div class=\"meters\"><span>ИГРОК</span>"); _b = s.index("    MATCHES.forEach(function (m) {\n      if (m.id > LIMIT) return;")
s = s[:_a] + """    if (S.role) h += '<p class="hstrip">№' + esc(S.num) + ' · ' + (S.role === 'D' ? 'ЗАЩИТНИК' : 'НАПАДАЮЩИЙ') + ' · <span style="color:#fee761">' + nickNow().toUpperCase() + '</span></p><div class="hpips"><span>ДОВЕРИЕ' + pips(S.trust) + '</span><span>РАЗДЕВАЛКА' + pips(S.room) + '</span><span>РЕПУТАЦИЯ' + pips(S.rep || 0) + '</span></div>';
    h += '<h2 class="h2" style="margin-top:6px">ВСЕ МАТЧИ</h2>';
""" + s[_b:]
_a = s.index("h = '<span class=\"tag\">ПУТЬ 1 · ТАЛАНТ</span><h1 class=\"h1\">СЕЗОН</h1><canvas id=\"homeroom\""); _b = s.index("    if (S.role) h += '<p class=\"hstrip\">")
s = s[:_a] + """sn = scenesNew(), h = '<div style="position:relative"><canvas id="homeroom" width="640" height="440" data-act="roomtap" style="width:100%;height:auto;border:4px solid var(--slate);cursor:pointer;display:block" role="img" aria-label="Раздевалка. Нажми, чтобы послушать, о чём говорят"></canvas>' + (sn.length ? '<button class="hbadge" type="button" data-act="scnplay" data-k="' + sn[0] + '">▶ НОВАЯ СЦЕНА' + (sn.length > 1 ? ' · ' + sn.length : '') + '</button>' : '') + '</div>';
""" + s[_b:]
rep("'<button class=\"btn btn--ghost\" type=\"button\" data-act=\"table\">ТАБЛИЦА ЛИГИ</button><button class=\"btn btn--ghost\" type=\"button\" data-act=\"stars\">БЛОКНОТ И ЗВЁЗДЫ' + (S.noteNew ? ' · НОВОЕ' : '') + '</button><button class=\"btn btn--ghost\" type=\"button\" data-act=\"settings\">НАСТРОЙКИ</button>'",
    "'<div class=\"hrow\"><button class=\"btn btn--ghost\" type=\"button\" data-act=\"table\">ТАБЛИЦА</button><button class=\"btn btn--ghost\" type=\"button\" data-act=\"stars\">БЛОКНОТ' + (S.noteNew ? ' <span style=\"color:#fee761\">●</span>' : '') + '</button><button class=\"btn btn--ghost\" type=\"button\" data-act=\"settings\">НАСТРОЙКИ</button></div>'")
rep("</style>", ".hstrip { font-family: var(--head); font-size: 9px; line-height: 1.6; color: var(--white); margin: 8px 0 4px; }\n.hpips { display: flex; flex-wrap: wrap; gap: 6px 14px; }\n.hpips span { font-family: var(--head); font-size: 8px; color: var(--mist); display: flex; align-items: center; gap: 6px; }\n.hbadge { position: absolute; right: 10px; bottom: 10px; font-family: var(--head); font-size: 9px; line-height: 1.4; background: var(--cyan); color: var(--ink); border: 0; padding: 10px 10px; min-height: 40px; box-shadow: 0 4px 0 #0e0c18; cursor: pointer; }\n.hrow { display: flex; gap: 8px; }\n.hrow .btn { flex: 1 1 0; min-width: 0; font-size: 8px; padding: 10px 4px; min-height: 44px; }\n</style>")
# Раздевалка как меню: прежний экран становится списком матчей, новый home() живёт в extras-next.js
_a = s.index("  function home() {\n    view = 'home'; var nx = next(), sn = scenesNew(), h = "); _l = "    h += '<h2 class=\"h2\" style=\"margin-top:6px\">ВСЕ МАТЧИ</h2>';\n"; _b = s.index(_l) + len(_l)
s = s[:_a] + "  function matchList() {\n    view = 'home'; var nx = next(), h = '';\n" + s[_b:]
_a = s.index("    screen('СЕЗОН', h, (nx ?"); _l = "document.fonts.ready.then(homeRoom);"; _b = s.index(_l, _a) + len(_l)
s = s[:_a] + "    screen('ВСЕ МАТЧИ', h, '<button class=\"btn btn--ghost\" type=\"button\" data-act=\"home\">◀ В РАЗДЕВАЛКУ</button>');" + s[_b:]
rep("    if (a === 'roomtap') { HOMEQ++; return homeRoom(); }", "    if (a === 'roomtap') { HOMEQ++; return homeRoom(); }\n    if (a === 'matches') return matchList();")
rep("</style>", ".stage__in:has(.hub) { margin-block: 0 auto; gap: 8px; }\n.hcard { display: grid; grid-template-columns: auto 1fr; gap: 6px 10px; align-items: center; background: #262b44; border: 3px solid var(--slate); padding: 8px 10px; }\n.hnum { font-family: var(--head); font-size: 14px; background: var(--cyan); color: var(--ink); min-width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; box-shadow: inset 0 -4px 0 #1a9aa5; }\n.hwho { display: flex; flex-direction: column; gap: 5px; min-width: 0; }\n.hnick { font-family: var(--head); font-size: 11px; color: var(--yellow); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.hrole { font-family: var(--head); font-size: 7px; color: var(--mist); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.hcard .hpips { grid-column: 1 / -1; display: flex; justify-content: space-between; gap: 6px; border-top: 2px solid var(--slate); padding-top: 7px; }\n.hcard .hpips span { font-family: var(--head); font-size: 6px; color: var(--mist); display: flex; flex-direction: column; gap: 4px; }\n.hcard .pips i { width: 14px; height: 8px; }\n.hub { position: relative; border: 4px solid var(--slate); width: min(100%, calc((100dvh - 190px) / 1.5)); margin-inline: auto; box-shadow: 0 6px 0 #0e0c18; }\n.hub canvas { width: 100%; height: auto; display: block; image-rendering: pixelated; }\n.hs { position: absolute; background: transparent; border: 0; padding: 0; cursor: pointer; display: flex; align-items: flex-end; justify-content: center; --c: #2ce8f5; }\n.hs i { display: none; }\n.hs:active i, .hs:focus-visible i { background-color: rgba(255,255,255,.14); }\n.hs span { animation: hsl 1.2s steps(2, jump-none) infinite; position: relative; font-family: var(--head); font-size: 7px; line-height: 1.3; background: #0e0c18; color: var(--c); padding: 4px 6px; transform: translateY(70%); white-space: nowrap; box-shadow: 0 0 0 2px var(--c); }\n.hs--new { --c: #fee761; }\n.hs--new span { background: #fee761; color: #181425; }\n.hs--talk { --c: #ffffff; }\n.hs--talk span { transform: translateY(40%); }\n.hdoor { position: absolute; left: 20%; right: 20%; bottom: 5%; background: var(--gold); color: var(--ink); border: 0; padding: 12px 8px 14px; display: flex; flex-direction: column; align-items: center; gap: 7px; cursor: pointer; box-shadow: inset 0 4px 0 var(--yellow), inset 0 -5px 0 #b86f50, 0 0 0 3px #0e0c18, 0 6px 0 3px #0e0c18; animation: hsp 1.3s ease-in-out infinite; }\n.hdoor b { font-family: var(--head); font-size: 15px; }\n.hdoor span { font-family: var(--head); font-size: 7px; line-height: 1.5; text-align: center; }\n.hdoor:active { transform: translateY(3px); }\n@keyframes hsp { 50% { box-shadow: inset 0 4px 0 var(--yellow), inset 0 -5px 0 #b86f50, 0 0 0 3px #0e0c18, 0 6px 0 3px #0e0c18, 0 0 26px 6px rgba(254,231,97,.75); } }\n@keyframes hsl { 50% { opacity: .45; } }\n@media (prefers-reduced-motion: reduce) { .hdoor, .hs span { animation: none; } }\n</style>")
rep("(S.last && S.last.id === m.id ? ' <span style=", "(((S.lp && S.lp.id) || (S.last && S.last.id)) === m.id ? ' <span style=")
# Сцена перед матчем включается сама, если её ещё не видели (пропустить можно)
rep("    var m = MATCHES[id - 1]; pick = {}; log(id, 'open');", "    if (scnWant(id + 'a')) return playScene(id + 'a', function () { runMatch(id); });\n    if (scnWant(id + 'p')) return playScene(id + 'p', function () { runMatch(id); });\n    var m = MATCHES[id - 1]; pick = {}; log(id, 'open');")
# Навыки: действия, очко за решение по характеру, стили
rep("    if (a === 'matches') return matchList();", "    if (a === 'matches') return matchList();\n    if (a === 'skills') return skills();\n    if (a === 'skup') return skUp(el.getAttribute('data-k'));")
rep("return; } var r = { t: Math.round((Date.now() - T0) / 100) / 10,", "return; } if (e === 'decision' && d && d.spirit && d.key) { S.decP = S.decP || {}; if (!S.decP[m + ':' + d.key]) { S.decP[m + ':' + d.key] = 1; S.skDec = (S.skDec || 0) + 1; } } var r = { t: Math.round((Date.now() - T0) / 100) / 10,")
rep("</style>", ".skhead { display: flex; align-items: center; justify-content: space-between; background: #262b44; border: 3px solid var(--yellow); padding: 10px 12px; font-family: var(--head); font-size: 9px; color: var(--yellow); }\n.skhead b { font-size: 16px; color: var(--white); }\n.skrec { border-color: var(--yellow); }\n.skrec b { font-family: var(--head); font-size: 9px; color: var(--yellow); line-height: 1.5; }\n.skrow { display: flex; align-items: center; gap: 8px; background: #262b44; border: 3px solid var(--slate); padding: 8px 10px; }\n.skrow--rec { border-color: var(--yellow); }\n.skrow .grow { flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; gap: 4px; }\n.skrow .grow b { font-family: var(--head); font-size: 8px; line-height: 1.5; color: var(--white); }\n.skrow .grow span { font-size: 18px; line-height: 1.1; color: var(--mist); }\n.skbtn { font-family: var(--head); font-size: 7px; line-height: 1.4; min-width: 58px; min-height: 44px; background: var(--gold); color: var(--ink); border: 0; box-shadow: inset 0 3px 0 var(--yellow), inset 0 -3px 0 #b86f50; cursor: pointer; }\n.skbtn:disabled { background: #3a4466; color: #8b9bb4; box-shadow: none; font-size: 7px; }\n.h2.sk-m { color: var(--cyan); }\n.h2.sk-a { color: var(--green); }\n.h2.sk-t { color: var(--gold); }\n</style>")
# Инвентарь в шкафчике
rep("var h = '<span class=\"tag\">БЛОКНОТ И ЗВЁЗДЫ</span>' + notesHtml(),", "var h = '<span class=\"tag\">ШКАФЧИК</span>' + lockTop(),")  # V108: блокнот выше списка вещей (lockTop в extras-next.js)
rep("    if (a === 'skills') return skills();", "    if (a === 'skills') return skills();\n    if (a === 'invtgl') return invTgl(el.getAttribute('data-k'));")
# Экран сцены: на весь экран, как раздевалка
rep("</style>", ".hub.scn { width: min(100%, calc((100dvh - 100px) / 1.5)); }\n.scnmini { position: absolute; font-family: var(--head); font-size: 7px; line-height: 1.3; background: rgba(14,12,24,.82); color: var(--mist); border: 2px solid var(--slate); padding: 9px 9px; min-height: 36px; cursor: pointer; }\n.scnmini--skip { right: 8px; bottom: 8px; }\n.scnmini--back { left: 8px; bottom: 54px; font-size: 10px; min-width: 40px; }\n.scndots { position: absolute; left: 0; right: 0; bottom: 58px; display: flex; justify-content: center; gap: 6px; pointer-events: none; }\n.scndots i { width: 10px; height: 10px; background: rgba(14,12,24,.7); border: 2px solid var(--mist); display: block; }\n.scndots i.on { background: var(--yellow); border-color: var(--yellow); }\n.scndots i.was { background: var(--mist); }\n.scnhint { position: absolute; left: 0; right: 0; bottom: 80px; text-align: center; font-family: var(--head); font-size: 7px; color: #ffffff; text-shadow: 0 2px 0 #0e0c18; pointer-events: none; animation: hsl 1.2s steps(2, jump-none) infinite; }\n@media (prefers-reduced-motion: reduce) { .scnhint { animation: none; } }\n</style>")
rep("</style>", ".cine { position: fixed; inset: 0; z-index: 60; background: #000; display: flex; flex-direction: column; align-items: stretch; max-width: 520px; margin: 0 auto; }\n.cinetop { flex: 0 0 auto; padding: calc(10px + env(safe-area-inset-top)) 12px 10px; font-family: var(--head); font-size: 8px; letter-spacing: 1px; color: var(--dim); text-align: center; background: #000; }\n.cinepic { flex: 1 1 auto; min-height: 0; overflow: hidden; background: #0e0c18; }\n.cinepic canvas { width: 100%; height: 100%; object-fit: contain; object-position: 50% 0; display: block; image-rendering: pixelated; cursor: pointer; }\n.cinebot { flex: 0 0 auto; min-height: 0; padding: 12px 16px calc(10px + env(safe-area-inset-bottom)); background: #000; display: flex; flex-direction: column; cursor: pointer; }\n.cinebot b { font-family: var(--head); font-size: 9px; letter-spacing: 1px; color: var(--cyan); margin-bottom: 8px; }\n.cinebot b.cw-ded { color: var(--mist); } .cinebot b.cw-anya { color: var(--gold); } .cinebot b.cw-bat, .cinebot b.cw-sht { color: var(--green); } .cinebot b.cw-you { color: var(--yellow); } .cinebot b.cw-pr { color: #7f9cff; }\n.cinetxt { font-family: var(--body); font-size: 25px; line-height: 1.12; color: #fff; margin: 0; flex: 1 1 auto; }\n.cinetxt #cinez { visibility: hidden; }\n.cinebot b, .cinetxt { display: none; }\n.cinenav { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 8px; }\n.cinebtn { font-family: var(--head); font-size: 7px; background: none; color: var(--steel); border: 0; padding: 12px 4px; min-height: 36px; min-width: 40px; cursor: pointer; }\n.cinedots { display: flex; gap: 6px; } .cinedots i { width: 8px; height: 8px; border: 2px solid var(--steel); display: block; } .cinedots i.on { background: var(--yellow); border-color: var(--yellow); } .cinedots i.was { background: var(--steel); }\n</style>")
# Образцовый матч 1: вопрос Деда и три черты до первого выхода, память о первом матче
rep("    if (id === 1 && !S.role) return pre1a();\n    if (id === 2 && S.values.length < 3) return values();", "    if (id <= 2 && S.values.length < 3) { pick.vm = id; return values(); }\n    if (id === 1 && !S.role) return pre1a();")
rep("log(2, 'values', { values: S.values }); return startMatch(2); }", "var vm = pick.vm || 2; log(vm, 'values', { values: S.values }); return runMatch(vm); }")
rep("<span class=\"tag\">АНКЕТА НОВИЧКА</span><h1 class=\"h1\">В ЧЁМ ТВОЯ СУПЕРСИЛА?</h1>", "<span class=\"tag\">ДЕД СПРАШИВАЕТ</span><h1 class=\"h1\">КТО ТЫ БЕЗ ШАЙБЫ, МАЛОЙ?</h1>")
rep("S.lp = { id: m.id, win:", "if (m.id === 1 && first) S.mem1 = { w: r.you > r.riv ? 1 : r.you < r.riv ? -1 : 0, tops: r.tops || 0, foc: r.shots > 0 && r.narrow / r.shots >= 0.5 ? 1 : 0 }; S.lp = { id: m.id, win:")
# Перестройка «матч = неделя»: новый порядок первых двенадцати матчей, ссылки на конкретный матч идут через старый номер (oid)
import re as _re
s = _re.sub(r"decide\((\d+), '", lambda m: "decide(NID(" + m.group(1) + "), '", s)
s = _re.sub(r"'МАТЧ (\d+) · ", lambda m: "'МАТЧ ' + NID(" + m.group(1) + ") + ' · ", s)
s = _re.sub(r"preSet\((\d+), ", lambda m: "preSet(NID(" + m.group(1) + "), ", s)
rep("S.pre && S.pre[11] && S.pre[11].focus", "S.pre && S.pre[NID(11)] && S.pre[NID(11)].focus")
rep("MATCHES[10].star3 = line;", "MATCHES[NID(11) - 1].star3 = line;")
rep("if (i === 0) g.press = M.id === 3 ? 0.85 : 0;", "if (i === 0) g.press = M.oid === 3 ? 0.85 : 0;")
rep("if (M.id === 3 && ns === 1) return decide(", "if (M.oid === 3 && ns === 1) return decide(")
rep("if (M.id === 2 && ns === 1) return decide(", "if (M.oid === 2 && ns === 1) return decide(")
rep("spr.ch = id === 2 ? mk(", "spr.ch = MATCHES[id - 1].sid === 2 ? mk(")
rep("img(M.id === 2 || g.shadow ? 'chaser.png'", "img(SID(M.id) === 2 || g.shadow ? 'chaser.png'")
rep("    if (id === 3 && !S.fix) return review(0, home);", "    if (scnWant(id + 'c')) return playScene(id + 'c', function () { after(id); });\n    if (id === 2 && !S.fix) return review(0, home);")
rep("ghost: id === 4 && S.fix,", "ghost: id === 3 && S.fix,")
rep("S.fix = id === 4; S.pre = {};", "S.fix = id === 3; S.pre = {};")
rep("В матче 4 в первом твоём", "В матче 3 в первом твоём")
_i = s.rindex("  home();\n"); s = s[:_i] + "  var NIDM = {};\n  (function () { var ORD = [1, 3, 5, 15, 4, 8, 13, 9, 17, 20, 7, 16, 11, 6, 14, 10, 18, 19, 2, 12], old = MATCHES.slice(0, 20); ORD.forEach(function (o, i) { var m = old[o - 1]; m.oid = o; m.id = i + 1; MATCHES[i] = m; NIDM[o] = i + 1; }); })();\n  chain20();\n  story58();\n  story912();\n" + s[_i:]
rep("  function next() {", "  function NID(o) { return (typeof NIDM !== 'undefined' && NIDM[o]) || o; }\n  function next() {")
# третьи варианты решений по сценарию и память о выборе
rep("'Раздевалка без изменений: партнёр остался один со своей ошибкой']; } }], go,", "'Раздевалка без изменений: партнёр остался один со своей ошибкой']; } },\n      { label: '«ДАЙТЕ ШАЙБУ. ОТЫГРАЮ САМ»', dots: [['Голова', 1]], vals: ['Упорство', 'Смелость'], apply: function () { G.heat = Math.min(1, G.heat + 0.15); G.press = Math.max(0, G.press - 0.15); return ['Ты выходишь злым: соперник давит на тебя слабее', 'Но голова теплее на старте периода', 'Раздевалка без изменений: партнёр остался один со своей ошибкой']; } }], go,")
rep("'Доверие без изменений: тренер этого не заметил']; } }\n    ], function (i, spirit) {", "'Доверие без изменений: тренер этого не заметил']; } },\n      { label: 'СИЖУ И МОЛЧУ', dots: [['Голова', 1]], vals: ['Смирение'], apply: function () { G.heat = Math.min(1, G.heat + 0.2); return ['Ничего не изменилось', 'Голова теплее: обида никуда не делась']; } }\n    ], function (i, spirit) {")
rep("S.dec = S.dec || {}; S.dec[d.mid + ':' + d.key] = o.label; save();", "S.dec = S.dec || {}; S.dec[d.mid + ':' + d.key] = o.label; S.di = S.di || {}; S.di[d.key] = i; save();")
rep("if (m.id === 1 && first) S.mem1 = {", "if (first) { S.mr = S.mr || {}; S.mr[m.id] = { w: r.you > r.riv ? 1 : r.you < r.riv ? -1 : 0, tops: r.tops || 0, foc: r.shots > 0 && r.narrow / r.shots >= 0.5 ? 1 : 0, hot: r.hot || 0, cooled: r.cooledAll ? 1 : 0, you: r.you, riv: r.riv, trig: r.trig || 0, flows: r.flows || 0, ge: r.goalsEnd || 0, bz: g.buzz || 0, ft: g.fought ? 1 : 0 }; } if (m.id === 1 && first) S.mem1 = {")
rep("В раздевалке тебя теперь зовут: ' + newNick + '.", "Трибуны теперь зовут тебя: ' + newNick + '.")
# сброс прогресса: новый ключ хранения и новый документ в облаке
rep("var KEY = 'ce-season-mvp-2', LOGKEY = 'ce-season-mvp-log-2';", "var KEY = 'ce-season-mvp-3', LOGKEY = 'ce-season-mvp-log-3';")
s = s.replace("'season/state'", "'season/s3-' + DEV")
rep("  var CL = null, clReady = false,", "  var DEV = ''; try { DEV = localStorage.getItem('ce-season-dev') || ''; if (!DEV) { DEV = Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36); localStorage.setItem('ce-season-dev', DEV); } } catch (e) { DEV = 'x' + Date.now().toString(36); }\n  var CL = null, clReady = false,")
# Задания «в жизни»: без обещаний, с пробой и вопросом перед следующим матчем
rep("'>СДЕЛАЮ</button><button class=\"btn btn--ghost\" type=\"button\" data-act=\"lifeno\" data-m=\"' + id + '\">ПОЗЖЕ</button>'", "'>' + (id === 1 ? 'ГОТОВО ▶' : 'ПОНЯТНО') + '</button><button class=\"btn btn--ghost\" type=\"button\" data-act=\"lifeno\" data-m=\"' + id + '\">ПРОПУСТИТЬ</button>'")
rep("if (m === 1 && a === 'lifeyes') S.reset = { g: pick.gest, w: pick.word }; save(); log(m, 'life', { answer: S.life[m] }); return (FLOW || home)(); }", "if (m === 1 && a === 'lifeyes') S.reset = { g: pick.gest, w: pick.word }; save(); log(m, 'life', { answer: S.life[m] }); if (m === 1 && a === 'lifeyes') { pick.tr = 0; return lifeTry(); } return (FLOW || home)(); }\n    if (a === 'trystep') { pick.tr = (pick.tr || 0) + 1; return lifeTry(); }\n    if (a === 'trydone') { S.note = S.note || []; if (!S.note.some(function (n) { return n.id === 1; })) S.note.unshift({ id: 1, h: 'ПЕРЕЗАГРУЗКА', t: 'После каждой ошибки на тренировке: движение, выдох, слово. Три секунды.', ts: Date.now() }); S.noteNew = true; save(); return (FLOW || home)(); }\n    if (a === 'lifeans') return lifeAns(el.getAttribute('data-v'));\n    if (a === 'lifeansgo') return (FLOW || home)();\n    if (a === 'lifemark') { S.lf = S.lf || {}; S.lf[+el.getAttribute('data-m')] = 'yes'; save(); return starsScreen(); }")
rep("    var m = MATCHES[id - 1]; pick = {}; log(id, 'open');", "    var ld = lifeDue.m === id ? null : lifeDue(id); if (ld) { lifeDue.m = id; return lifeAsk(ld, function () { runMatch(id); }); }\n    var m = MATCHES[id - 1]; pick = {}; log(id, 'open');")
rep("fix: 1, world: 1, settings: 1, parent: 1, savecode: 1 };", "fix: 1, world: 1, settings: 1, parent: 1, savecode: 1, lifeask: 1 };")
rep("json: JSON.stringify(S) }).catch(", "json: JSON.stringify(S, function (k, v) { return k === 'lf' || k === 'reset' || k === 'name' || k === 'values' ? undefined : v; }) }).catch(")
rep("aria-pressed=\"' + (pick.vals.indexOf(v) >= 0) + '\">' + v + '</button>'; }).join('') + '</div><p class=\"note\">Выбрано:", "aria-pressed=\"' + (pick.vals.indexOf(v) >= 0) + '\">' + v + '<small>' + (VMEAN[v] || '') + '</small></button>'; }).join('') + '</div><p class=\"note\">Выбрано:")
rep("</style>", ".card small { display: block; font-size: 13px; line-height: 1.2; color: var(--mist); margin-top: 3px; font-weight: 400; }\n.card[aria-pressed=\"true\"] small { color: inherit; }\n</style>")
rep("    if (id > 4 && MATCHES[id - 1].life && !S.life[id]) noteAdd(id);", "    if (id > 1 && id !== 4 && MATCHES[id - 1].life && !S.life[id]) noteAdd(id);")
# Предложение Деда о сложности
rep("    var ld = lifeDue.m === id ? null : lifeDue(id);", "    if (S.offer && S.offer.id === id && !SIM && !(navigator.webdriver && !window.__scenes)) { var of0 = S.offer; S.offer = null; save(); return offerAsk(of0, function () { runMatch(id); }); }\n    var ld = lifeDue.m === id ? null : lifeDue(id);")
rep("    if (a === 'lifeans') return lifeAns(", "    if (a === 'keepoff') { S.keep = null; if (S.mode && S.mode.k === 'hard') S.mode = null; save(); log(S.lp ? S.lp.id : 0, 'keep_off', {}); var kb = document.getElementById('keep5'); if (kb) kb.innerHTML = hx('<p class=\"note\">Понял. Дальше обычные смены.</p>'); return; }\n    if (a === 'offer') { var dv = el.getAttribute('data-v'), ov = dv === 'yes' || dv === 'keep'; if (dv === 'keep') S.keep = 1; if (ov) S.mode = { id: pick.of.id, k: pick.of.k, lv: pick.of.lv || 1 }; save(); log(pick.of.id, 'offer', { k: pick.of.k, lv: pick.of.lv || 0, yes: ov ? 1 : 0, keep: dv === 'keep' ? 1 : 0, ko: pick.of.keep ? 1 : 0 }); return (FLOW || home)(); }\n    if (a === 'lifeans') return lifeAns(")
rep("savecode: 1, lifeask: 1 };", "savecode: 1, lifeask: 1, offer: 1 };")
rep("</style>", ".chips { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 6px; }\n.chips { align-items: flex-start; }\n.dch { font-family: var(--head); font-size: 8px; line-height: 1; padding: 0 6px; border: 2px solid; height: 20px; box-sizing: border-box; display: inline-flex; align-items: center; white-space: nowrap; }\n.dch--up { color: #63c74d; border-color: #63c74d; }\n.dch--dn { color: #e43b44; border-color: #e43b44; }\n.dch--cool { color: #2ce8f5; border-color: #2ce8f5; }\n.dch--hot { color: #feae34; border-color: #feae34; }\n</style>")
rep("case 'scene': x = 'сцена ' + r.k; break;", "case 'scene': x = 'сцена ' + r.k; break; case 'offer': x = 'Дед предложил ' + (r.k === 'hard' ? (r.lv === 3 ? 'лучшую пятёрку' : (r.lv === 2 ? 'первое' : 'второе') + ' звено') + ' соперника' : 'смену полегче') + (r.ko ? ' в каждом матче' : '') + ': ' + (r.keep ? 'согласился на каждый матч' : r.yes ? (r.ko ? 'только на следующий' : 'согласился') : 'отказался'); break; case 'keep_off': x = 'сам отказался от первого звена в каждом матче'; break; case 'life_ask': x = 'вопрос о задании из блокнота'; break; case 'hot_hint': x = 'подсказка Деда: голова кипит'; break; case 'post_in': x = 'от штанги в ворота'; break; case 'play': x = 'выход ' + (r.k === '20' ? '2 в 0' : '2 в 1'); break; case 'play_pass': x = 'пас в выходе'; break; case 'play_goal': x = 'гол из игровой ситуации'; break; case 'rebound': x = 'отскок от вратаря'; break;")
# Кадры катания: генератор фигурки рисует толчок левой и толчок правой
rep("function mk(path) { var c = document.createElement('canvas'); c.width = 34; c.height = 36; drawHockeyPlayer(c.getContext('2d'), 2, 3, path, 0, false); return c; }", "function mk(path) { function f(fr, sh) { var c = document.createElement('canvas'); c.width = 34; c.height = 36; drawSkater(c.getContext('2d'), fr >= 2 ? 3 : 2, fr >= 2 ? 2 : 3, path, fr, sh); return c; } var c0 = f(0, false); c0.fr = [c0, f(2, false), f(3, false)]; c0.sh = f(0, true); c0.idle = f(1, false); return c0; }")
# Три обычных матча открыты после дерби: большинство, меньшинство, пустые ворота
rep("      if (m.id > LIMIT) return;\n", "      if (m.id > LIMIT && !POOLOPEN[m.id]) return;\n")
rep("  function NID(o) {", "  var POOLOPEN = { 13: 1, 14: 1, 17: 1 };\n  function NID(o) {")
# Словарь игры: последним шагом, по всем текстам
import sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__))); import retext; s = retext.apply(s)

# Тексты для 10-16 лет: замены по готовому тексту
def fin(a, b):
    global s
    assert s.count(a) >= 1, a[:60]; s = s.replace(a, b)
fin("Характер это твоя опора. Голова кипит: жми кнопку справа, и она остынет.", "Характер: твои три черты. Голова кипит? Жми кнопку справа, и она остынет.")
fin("Характер это твоя опора. Выбери три черты. Играешь по ним: характер готов.", "Выбери три черты, которые про тебя. Под каждой написано, что она значит на льду. Со второго матча они станут твоей кнопкой «Характер».")
fin("Характер это твоя опора. Голова кипит? Справа внизу загорится кнопка «Характер»: жми, и голова остынет.", "Характер: твои три черты. Голова кипит? Справа внизу загорится кнопка «Характер»: жми, и голова остынет.")
fin("Сброс это короткий ритуал после ошибки: движение, выдох, слово. Три секунды.", "Перезагрузка: три секунды после ошибки. Движение, выдох, слово.")
fin("То же самое после пропущенной шайбы или потери. Всегда одинаково, чтобы срабатывало само.", "Делай её после каждой пропущенной шайбы или потери. Всегда одинаково: тогда она сработает сама.")
fin("Три вопроса. Ошибка это материал, а не приговор.", "Три вопроса. Ошибку разбирают, а не носят с собой.")
fin("Раздели лист пополам. Слева: что в твоей игре живёт само. Справа: что держится на силе воли. Выбери одно из правого столбца на эту неделю.", "Раздели лист пополам. Слева: что в игре получается само. Справа: что получается, только когда заставляешь себя. Выбери одно справа на эту неделю. Например: «не опускать голову после потери».")
fin("'ОДНА МИКРОПРИВЫЧКА'", "'ОДНА ПРИВЫЧКА'")
fin("Выбери одну маленькую привычку на неделю и привяжи её к тому, что уже делаешь каждый день. Одну, а не три.", "Выбери одну маленькую привычку на неделю и делай её сразу после того, что и так делаешь каждый день. Например: зашнуровал коньки, сказал своё слово. Одну, а не три.")
fin("'ТРИГГЕР ФОКУСА'", "'СВОЁ СЛОВО'")
fin("Десять раз за тренировку скажи себе своё слово в тот момент, когда внимание ушло. Слово то же, что в игре.", "Десять раз за тренировку скажи себе своё слово, когда поймал себя на том, что отвлёкся. Слово то же, что в игре.")
fin("Скажи одному партнёру одно честное и заботливое слово после его ошибки. Не совет, а поддержку.", "Скажи одному партнёру одно честное слово после его ошибки. Не совет, а поддержку. Например: «Бывает. Следующая наша».")
fin("Вспомни свой лучший матч и что ты делал за час до него. Три вещи. Это начало твоего ритуала.", "Вспомни свой лучший матч и что ты делал за час до него. Три вещи. Например: та же разминка, та же музыка, тишина. С этого начинается твой ритуал перед игрой.")
fin("Точки: что изменится. Звезда: выбор по твоему характеру, он возвращает кнопку «Характер».", "Точки показывают, что изменится. Звезда: это по твоему характеру, такой выбор заряжает кнопку «Характер».")
fin("Как герой провёл вечер, так он и начнёт матч.", "Как ты провёл вечер, так и начнёшь матч.")
fin("герой не выспался", "ты не выспался")
fin("Герой устал: фокус длиннее.", "Ты устал: фокус длиннее.")
fin("Раньше бросок сам шёл в свободный угол. Больше нет. Веди палец броска вбок: метка в воротах едет за ним. Белый круг: угол открыт, это гол. Красный крест: там вратарь.", "Теперь угол выбираешь ты. Веди палец вбок: метка едет за ним. Белый круг: гол. Красный крест: вратарь.")
fin("Он идёт за твоим прицелом, пока ты держишь палец. Поймав фокус, плавно сдвинь прицел и сразу бросай. Резкий рывок пальцем собьёт фокус.", "Он едет за твоим прицелом. Поймал фокус: плавно сдвинь прицел и сразу бросай.")
fin("Поставь палец броска ещё до паса, наведи метку и отпусти сразу, как принял шайбу. Только с холодной головой.", "Поставь палец до паса, наведи метку и отпусти, как только принял шайбу. Голова должна быть холодной.")
fin("(mineOf(o) ? '<span class=\"mine\">★ Твоя черта: ' + mineOf(o) + '</span>' : '') + (o.dots ? '<span class=\"dots\">' + o.dots.map(function (d) { return '<span><i class=\"dot ' + (d[1] > 1 ? 'l' : 's') + '\"></i>' + d[0] + '</span>'; }).join('') + '</span>' : '')", "chipsOf(o)")
fin("Точки показывают, что изменится. Звезда: это по твоему характеру, такой выбор заряжает кнопку «Характер».", "Плашки показывают, что изменится. Если выбор окажется по твоему характеру, кнопка «Характер» зарядится.")
assert chr(8212) not in s
# История: пересмотр сцен из шкафчика
fin("lockTop(), any = false", "lockTop() + storyHtml(), any = false")
fin("    if (a === 'scnskip') return scnEnd(true);", "    if (a === 'scnskip') return scnEnd(true);\n    if (a === 'scnre') return playScene(el.getAttribute('data-k'), starsScreen);")
# Матчи 9-12: открыты, сцены с двузначными номерами, последняя атака, новый итог пути
fin("var LIMIT = S.allm ? 99 : 8;", "var LIMIT = S.allm ? 99 : 20;")
fin("    if (scnWant(id + 'b')) return playScene(id + 'b', function () { after(id); });", "    if (MATCHES[id - 1].oid === 12 && !S.la) return lastAttack(id);\n    if (scnWant(id + 'b')) return playScene(id + 'b', function () { after(id); });")
fin("return pathEnd();", "return pathEndNew();")
fin("if (M.oid === 2 && ns === 1) return decide(", "if (M.oid === 2 && ns === 1 && !M.one) return decide(")
fin("if (g.play || p.reb || p.assist) log(M.id, 'play_goal'", "if (p.assist) g.asst = (g.asst || 0) + 1; if (g.play || p.reb || p.assist) log(M.id, 'play_goal'")
fin("var r = { goalsEnd: g.goalsEnd || 0,", "var r = { coreUsed: !!g.coreUsed, asst: g.asst || 0, goalsEnd: g.goalsEnd || 0,")
# Цепочка из 20: сравнения номера матча с числом идут по сюжетному месту (sid), а не по порядковому номеру
import re as _re
fin("S.life[4]) noteAdd(4);", "S.life[id]) noteAdd(id);")
s = s.replace("S.done[4]", "S.done[CID(4)]").replace("S.done[7]", "S.done[CID(7)]")
s = _re.sub(r"\b([mMn])\.id (===|!==|>=|<=|>|<) (\d+)\b", r"SID(\1.id) \2 \3", s)
s = _re.sub(r"(?<![.\w])id (===|!==|>=|<=|>|<) (\d+)\b", r"SID(id) \1 \2", s)
# v70: починки по аудиту связок
# рекорд тренировки хранится отдельно от совета Деда
fin("if (m.record) S.rec = Math.max(S.rec || 0, r.tops);", "if (m.record) S.trec = Math.max(S.trec || 0, r.tops);")
fin("РЕКОРД ' + (S.rec || r.tops)", "РЕКОРД ' + (S.trec || r.tops)")
fin("(S.rec ? '<p class=\"note\">Рекорд тренировки: идеальных бросков ' + S.rec + '</p>' : '')", "(S.trec ? '<p class=\"note\">Рекорд тренировки: идеальных бросков ' + S.trec + '</p>' : '')")
fin("  chain20();", "  if (typeof S.rec === 'number') { S.trec = S.rec || 0; S.rec = null; }\n  chain20();")
# тренировка: не поражение, без предложений Деда до и после
fin("S.lp = { id: m.id, win: (se ? se.w >= m.series : r.you > r.riv) ? 1 : 0 }; S.lrow = r.you > r.riv ? 0 : (S.lrow || 0) + 1;", "S.lp = { id: m.id, win: (se ? se.w >= m.series : r.you > r.riv) ? 1 : 0, tr: m.record ? 1 : 0 }; if (!m.record) S.lrow = r.you > r.riv ? 0 : (S.lrow || 0) + 1;")
fin("if (nxo && !m.pool && !se) {", "if (nxo && !m.pool && !se && !m.record && !MATCHES[nxo - 1].record) {")
fin("if (last) L.push(win ? ['sht', 'Вот это мы вчера!", "if (last && S.lp && S.lp.tr) L.push(['sht', 'После тренировки руки гудят. Зато штанга звенела как надо.', 'sht=joy bat=smirk']); else if (last) L.push(win ? ['sht', 'Вот это мы вчера!")
# ритуал: напоминание перед матчем и спокойный старт
fin("if (M.tired) G.breathK *= 1.15; if (M.startHeat) G.heat = Math.max(G.heat, M.startHeat);", "if (M.tired) G.breathK *= 1.15; if (M.startHeat) G.heat = Math.max(G.heat, M.startHeat);\n    if (S.ritual && !SIM && id > NID(8)) { G.heat = Math.max(0, G.heat - 0.1); G.breathK *= 0.97; }")
fin("    if (m.chase) extra += '<p class=\"note\">' + (SID(m.id) === 2", "    if (S.ritual && m.id > NID(8)) extra += '<p class=\"note\">Твой ритуал: ' + esc(String(S.ritual).toLowerCase()) + '. Старт спокойнее: голова чуть холоднее и фокус чуть быстрее.</p>';\n    if (m.chase) extra += '<p class=\"note\">' + (SID(m.id) === 2")
fin("return ['Это теперь твой ритуал перед игрой', 'Холодный старт'];", "return ['Это теперь твой ритуал: он будет с тобой перед каждой игрой', 'Холодный старт'];")
# репутация на трибунах: 0 молчат, 2 скандируют прозвище, 3 ещё и волна
fin("G.crowd = (S.rep || 0) >= 2;", "G.crowd = (S.rep || 0) >= 2; G.repL = S.rep || 0;")
fin("if (g.crowd) g.cheer = 6; crowdMood(buzzer ? 1.8 : p.top ? 1.4 : 1.1); if (g.streak >= 2 && !M.noise) g.wave = 1.6;", "if (g.crowd) g.cheer = 6; if (g.crowd && !M.noise) g.chant = 2.6; if (!(g.repL === 0 && !M.noise)) crowdMood(buzzer ? 1.8 : p.top ? 1.4 : 1.1); if ((g.streak >= 2 || g.repL >= 3) && !M.noise) g.wave = 1.6;")
fin("if (g.wave > 0) g.wave -= dt;", "if (g.wave > 0) g.wave -= dt; if (g.chant > 0) g.chant -= dt;")
fin("    R('#c0cbdc', -EX, 0, W + 2 * EX, 2); R('#ffffff', -EX, 2, W + 2 * EX, 6); R('#fee761', -EX, 6, W + 2 * EX, 2);", "    if (g.chant > 0) { var cn = nickNow().toUpperCase() + '!', cb = Math.floor(g.T * 6) % 2; cx.save(); cx.font = '8px \"Press Start 2P\", monospace'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; var cwd = Math.min(W - 8, cn.length * 8 + 14); R('#181425', W / 2 - cwd / 2, -40 - cb, cwd, 15); R('#fee761', W / 2 - cwd / 2, -40 - cb, cwd, 1); R('#fee761', W / 2 - cwd / 2, -26 - cb, cwd, 1); cx.fillStyle = '#fee761'; cx.fillText(cn, W / 2, -32 - cb); cx.restore(); }\n    R('#c0cbdc', -EX, 0, W + 2 * EX, 2); R('#ffffff', -EX, 2, W + 2 * EX, 6); R('#fee761', -EX, 6, W + 2 * EX, 2);")
fin("'Репутация: ' + ((S.rep || 0) >= 2 ? 'трибуны за тебя, после твоего гола фокус быстрее' : 'трибуны пока присматриваются')", "'Репутация: ' + ((S.rep || 0) >= 3 ? 'трибуны твои: после гола скандируют прозвище, идёт волна, фокус быстрее' : (S.rep || 0) >= 2 ? 'трибуны за тебя: после гола скандируют прозвище, фокус быстрее' : !(S.rep || 0) ? 'трибуны молчат даже после твоего гола' : 'трибуны пока присматриваются')")
# матч 4 (обычный, до «Скамейки»): нагрев между матчами 3 и 5
fin("SID(M.id) <= 2 ? 0 : SID(M.id) === 3 ? 0.3 : SID(M.id) === 4 ? 0.5 : 0.7;", "SID(M.id) <= 2 ? 0 : SID(M.id) === 3 ? 0.3 : SID(M.id) < 4 ? 0.4 : SID(M.id) === 4 ? 0.5 : 0.7;")
fin("S.modeWas = mk0; S.modeLvWas = lv0;", "if (!m.record) { S.modeWas = mk0; S.modeLvWas = lv0; }")
# волна 1 фишек (fx-next.js)
fin("  function runMatch(id) {", open(_os.path.dirname(_os.path.abspath(__file__)) + '/fx-next.js', encoding='utf-8').read() + open(_os.path.dirname(_os.path.abspath(__file__)) + '/fx2-next.js', encoding='utf-8').read() + open(_os.path.dirname(_os.path.abspath(__file__)) + '/fx3-next.js', encoding='utf-8').read() + open(_os.path.dirname(_os.path.abspath(__file__)) + '/fx4-next.js', encoding='utf-8').read() + open(_os.path.dirname(_os.path.abspath(__file__)) + '/fx5-next.js', encoding='utf-8').read() + open(_os.path.dirname(_os.path.abspath(__file__)) + '/fx6-next.js', encoding='utf-8').read() + open(_os.path.dirname(_os.path.abspath(__file__)) + '/fx7-next.js', encoding='utf-8').read() + open(_os.path.dirname(_os.path.abspath(__file__)) + '/show-next.js', encoding='utf-8').read() + open(_os.path.dirname(_os.path.abspath(__file__)) + '/show2-next.js', encoding='utf-8').read() + open(_os.path.dirname(_os.path.abspath(__file__)) + '/lessons-next.js', encoding='utf-8').read() + open(_os.path.dirname(_os.path.abspath(__file__)) + '/kit-next.js', encoding='utf-8').read() + "  function runMatch(id) {")
# круг 12: форма клубов на льду (kit-next.js): после того как движок собрал фигурки, клуб героя и соперник получают свои цвета
rep("trim: '#181425', beard: null, letter: null }) : spr.def;\n", "trim: '#181425', beard: null, letter: null }) : spr.def;\n    if (typeof kitMatch === 'function') kitMatch(id);\n")
fin("    else if (G.stop > 0) G.stop -= dt; else update(dt);", "    else if (G.stop > 0) G.stop -= dt; else { fxPre(dt); fx2Pre(dt); if (G) update(dt * zoneK(dt)); }")
fin("    if (g.heat >= 0.66 && !M.blind && g.pause <= 0) { cx.strokeStyle = 'rgba(228,59,68,'", "    if (!SIM) { fxDraw(g); fx2Draw(g); }\n    if (g.heat >= 0.66 && !M.blind && g.pause <= 0) { cx.strokeStyle = 'rgba(228,59,68,'")
fin("cv.addEventListener('pointerdown', function (e) { e.preventDefault(); if (!G) return; var q = pos(e);", "cv.addEventListener('pointerdown', function (e) { e.preventDefault(); if (!G) return; var q = pos(e); rageTap();")
fin("g.heat = Math.min(1, g.heat + v); g.shake = 0.25;", "g.heat = Math.min(1, g.heat + v); g.shake = 0.25; if (why !== 'noise') g.rageWin = 2.5;")
fin("if (!g.so) g.you++; g.press = Math.max(0, g.press - tv('goalPush'));", "if (!g.so) g.you++; fxGoal(g); fx2Goal(g, p); g.press = Math.max(0, g.press - tv('goalPush'));")
fin("* modeK() * (0.85 + HK() * g.heat)", "* modeK() * (g.darkK || 1) * (g.mirK || 1) * (0.85 + HK() * g.heat)")
fin("    CROWD.forEach(function (q) { var inW", "    CROWD.forEach(function (q) { if (fxSeat(q)) return; var inW")
fin("    if (g.chant > 0) { var cn = nickNow()", "    fxBanners(g);\n    if (g.chant > 0) { var cn = nickNow()")
fin("    if (a === 'scnskip') return scnEnd(true);", "    if (a === 'scnskip') return scnEnd(true);\n    if (fxAct(a, el) || fx2Act(a, el)) return;")
fin("(newNick ? '<p class=\"line\">Трибуны теперь зовут тебя: '", "fxResult(g, r, m) + (newNick ? '<p class=\"line\">Трибуны теперь зовут тебя: '")
fin("    BEST = g.best || null; BOX = {", "    paperMake(g, r, m); fx2Fin(g, r, m);\n    BEST = g.best || null; BOX = {")
fin("lockTop() + storyHtml(), any = false", "lockTop() + storyHtml() + paperBtn() + filmBtn(), any = false")
fin("      '<button class=\"opt\" type=\"button\" data-act=\"celenext\">", "      tg('voice', S.voice !== false, 'ДИКТОР АРЕНЫ: ВКЛЮЧЁН. Объявляет твои голы', 'ДИКТОР АРЕНЫ: ВЫКЛЮЧЕН') + '<button class=\"opt\" type=\"button\" data-act=\"hornset\"><b>СИРЕНА ГОЛА: ' + (S.horn && S.horn.length ? 'СВОЯ' : 'ОБЫЧНАЯ') + '. Собрать свою</b></button>' +\n      '<button class=\"opt\" type=\"button\" data-act=\"celenext\">")
fin("    if (g.sit || g.empty) log(M.id, 'sit', { s: g.empty ? 'empty' : g.sit });", "    if (g.sit || g.empty) log(M.id, 'sit', { s: g.empty ? 'empty' : g.sit });\n    fxSeg(i);")
fin("+ extrasHtml() +", "+ extrasHtml() + fx2Result(g, r, m) +")
fin("      matchTips(); run(); }", "      matchTips(); mirStart(G); run(); }")

# волна 3
fin("{ fxPre(dt); fx2Pre(dt); if (G) update(dt * zoneK(dt)); }", "{ fxPre(dt); fx2Pre(dt); fx3Pre(dt); if (G && !fx3Hold(dt)) update(dt * zoneK(dt)); }")
fin("if (!SIM) { fxDraw(g); fx2Draw(g); }", "if (!SIM) { fxDraw(g); fx2Draw(g); fx3Draw(g); }")
fin("if (fxAct(a, el) || fx2Act(a, el)) return;", "if (fxAct(a, el) || fx2Act(a, el) || fx3Act(a, el)) return;")
fin("paperMake(g, r, m); fx2Fin(g, r, m);", "paperMake(g, r, m); fx2Fin(g, r, m); fx3Fin(g, r, m);")
fin("+ extrasHtml() + fx2Result(g, r, m) +", "+ extrasHtml() + fx2Result(g, r, m) + fx3Result(g, r, m) +")
fin("matchTips(); mirStart(G); run(); }", "matchTips(); mirStart(G); fx3Start(G); run(); }")
fin("var q = pos(e); rageTap(); try { cv.setPointerCapture(e.pointerId); } catch (x) {}", "var q = pos(e); rageTap(); try { cv.setPointerCapture(e.pointerId); } catch (x) {}\n      if (fx3Down()) return;")
fin("cv.addEventListener('pointerup', function (e) { e.preventDefault(); up(e, false); });", "cv.addEventListener('pointerup', function (e) { e.preventDefault(); if (fx3Up()) return; up(e, false); });")
fin("    var g = G, m = M; cancelAnimationFrame(raf); breathSound(false);\n    var r = { coreUsed:", "    var g = G, m = M; cancelAnimationFrame(raf); breathSound(false); if (g.night && !SIM) return nightEnd(g);\n    var r = { coreUsed:")
fin("    if (!nx) h += typeof dedOpen", "    h += nightBtn();\n    if (!nx) h += typeof dedOpen")
fin("tg('voice', S.voice !== false,", "micBtn() + tg('voice', S.voice !== false,")

# волна 4
fin("if (G && !fx3Hold(dt)) update(dt * zoneK(dt)); }", "if (G && !fx3Hold(dt)) { update(dt * zoneK(dt)); fx4Post(dt); } }")
fin("fxDraw(g); fx2Draw(g); fx3Draw(g); }", "fxDraw(g); fx2Draw(g); fx3Draw(g); fx4Draw(g); }")
fin("|| fx3Act(a, el)) return;", "|| fx3Act(a, el) || fx4Act(a, el)) return;")
fin("+ fx3Result(g, r, m) +", "+ fx3Result(g, r, m) + fx4Result(g, r, m) +")
fin("if (fx3Down()) return;", "if (fx3Down() || fx4Down(q)) return;")
fin("    h += nightBtn();", "    h += nightBtn() + fx4Home();")

# финт «спинорама»: бросок проходит мимо защитников
fin("pierce: far && !slap ? T.pierce : 0,", "pierce: !SIM && g.dekeP > 0 ? 3 : far && !slap ? T.pierce : 0,")

# волна 5
fin("{ fxPre(dt); fx2Pre(dt); fx3Pre(dt); if (G && !fx3Hold(dt))", "{ fxPre(dt); fx2Pre(dt); fx3Pre(dt); fx5Pre(dt); if (G && !fx3Hold(dt))")
fin("if (fxAct(a, el) || fx2Act(a, el)", "if (fx5Act(a, el) || fxAct(a, el) || fx2Act(a, el)")
fin("fx2Fin(g, r, m); fx3Fin(g, r, m);", "fx2Fin(g, r, m); fx3Fin(g, r, m); fx5Fin(g, r, m);")
fin("+ fx4Result(g, r, m) +", "+ fx4Result(g, r, m) + fx5Result(g, r, m) +")
fin("    h += nightBtn() + fx4Home();", "    h += fx5Home() + nightBtn() + fx4Home();")
fin("+ paperBtn() + filmBtn(), any = false", "+ paperBtn() + filmBtn() + bookBtn(), any = false")
fin("<button class=\"btn btn--ghost\" type=\"button\" data-act=\"logs\">ЖУРНАЛ ТЕСТА</button>", "' + fbBox() + '<button class=\"btn btn--ghost\" type=\"button\" data-act=\"test5\">ХОД ТЕСТА</button><button class=\"btn btn--ghost\" type=\"button\" data-act=\"any6\">ТЕСТ: ЛЮБОЙ МАТЧ</button><button class=\"btn btn--ghost\" type=\"button\" data-act=\"logs\">ЖУРНАЛ ТЕСТА</button>")

# честный текст про данные: в тестовой копии ход игры без имени уходит в облако страницы
fin("События этой игры. Хранятся только на этом телефоне и никуда не отправляются. Наблюдатель может скопировать их и переслать.</p>'", "События этой игры. Хранятся на этом телефоне. Наблюдатель может скопировать их и переслать.</p>' + cloudNote()")
fin("<p>Игра ничего не собирает и никуда не отправляет. Всё, что ребёнок выбирает и пишет, остаётся на этом телефоне.</p></section>'", "<p>Имя, контакты и возраст игра не спрашивает. Всё, что ребёнок пишет сам, остаётся на этом телефоне.</p>' + cloudNote() + '</section>'")

# на «Внутреннем льду» и в сцене Деда кнопка «Характер» не рисуется
fin("if (SID(M.id) >= 2 && S.values.length > 0 && !g.fight && !g.so) { var cbx = CB.x(),", "if (SID(M.id) >= 2 && S.values.length > 0 && !g.fight && !g.so && !g.inner && !g.calm && !g.la) { var cbx = CB.x(),")

# кнопки фишек внутри раздевалки
fin("      (rid ? '<button class=\"hdoor\" type=\"button\" data-act=\"match\"", "      fx5Hub(hs) + (rid ? '<button class=\"hdoor\" type=\"button\" data-act=\"match\"")
fin("    if (a === 'match') return runMatch(m);", "    if (a === 'match') { if (fx5Door(el)) return; return runMatch(m); }")

# финт как сцена: пока она идёт, матч стоит
fin("if (G && !fx3Hold(dt)) { update(dt * zoneK(dt)); fx4Post(dt); } }", "if (G && !fx3Hold(dt) && !fx4Hold(dt)) { update(dt * zoneK(dt) * dkSlow()); fx4Post(dt); } }")
# волна 6: пролог перед первым матчем
fin("if (fx5Act(a, el) || fxAct(a, el)", "if (fx6Act(a, el) || fx5Act(a, el) || fxAct(a, el)")
fin("    if (scnWant(id + 'a')) return playScene(id + 'a', function () { runMatch(id); });", "    if (id === 1 && proWant()) return proPlay(function () { runMatch(1); });\n    if (scnWant(id + 'a')) return playScene(id + 'a', function () { runMatch(id); });")
fin("    if (!any) return ''; var ord = { a: 0, p: 1, b: 2, c: 3 };", "    if (!any) return ''; var ord = { a: 0, p: 1, b: 2, c: 3 }; if (S.tips && S.tips.prolog) h += '<button class=\"btn btn--ghost\" type=\"button\" data-act=\"pro6re\" style=\"margin-bottom:6px\">▶ ПРОЛОГ</button>';")
fin("(T.soft[M.id] || 1) * modeK() * (g.darkK || 1)", "(T.soft[M.id] || 1) * modeK() * (g.shadow && M.id >= 4 ? T.angK : 1) * (g.darkK || 1)")
fin("  function home() {\n    if (!S.role && !S.done[1] && !FIRST", "  function home() {\n    if (tsetDue()) return tsetAsk();\n    if (!S.role && !S.done[1] && !FIRST")
fin("case 'scene': x = 'сцена ' + r.k; break;", "case 'scene': x = 'сцена ' + r.k; break;\n      case 'tset_start': x = 'НАБОР ДЛЯ ТЕСТА: начал «' + ({ 'new': 'Новичок, матчи 1–3', mid: 'Середина, матчи 7–9', fin: 'Финал, матчи 19–20', p2a: 'Путь 2, матчи 21–25', p2b: 'Путь 2, матчи 26–30', p2c: 'Путь 2, матчи 31–35', p2d: 'Путь 2, матчи 36–40', p2: 'Путь 2 целиком, матчи 21–40' }[r.k] || r.k) + '»'; break;\n      case 'tset_answer': x = 'НАБОР ПРОЙДЕН, ответ: ' + ({ ok: 'всё было понятно', lost: 'не понимал, что делать', hard: 'слишком трудно', easy: 'слишком легко', bore: 'скучно или долго', txt: 'своими словами' }[r.a] || r.a) + (r.txt ? '. Своими словами: «' + r.txt + '»' : ''); break;")
fin("      default: x = r.e;", "      case 'any_match': x = 'вход для теста: сразу в этот матч'; break;\n      case 'dark': x = 'тёмная арена: свет приглушён'; break;\n      case 'ded_on': x = 'сцена с Дедом началась'; break;\n      case 'ded_off': x = 'сцена с Дедом закончилась: голова ' + (r.h || 0) + '%' + (r.c > 0 ? ', остался спокоен' : r.c < 0 ? ', вскипел' : ''); break;\n      case 'deke': x = 'ФИНТ: ' + ({ lac: 'лакросс', spin: 'спинорама', fake: 'ложный замах' }[r.k] || r.k); break;\n      case 'dekefail': x = 'финт не вышел, голова ' + p(r.h); break;\n      case 'feedback': x = 'СООБЩИЛ О ПРОБЛЕМЕ: ' + ({ stuck: 'зависло или сломалось', lost: 'непонятно, что делать', hard: 'слишком трудно', easy: 'слишком легко', bore: 'скучно', other: 'другое' }[r.r] || r.r) + ' (версия ' + r.v + ', экран ' + r.w + ')'; break;\n      case 'inner_on': x = 'внутренний лёд: начал' + (r.first ? ' (первый раз)' : ''); break;\n      case 'inner_off': x = 'внутренний лёд: ' + (r.ok ? 'остыл' : 'не остыл') + ', ' + (r.sec || 0) + ' с, нажатий ' + (r.taps || 0); break;\n      case 'intro': x = 'знакомство с новой фишкой: ' + r.k; break;\n      case 'item': x = 'вещь «' + r.k + '»: ' + (r.on ? 'надел' : 'снял'); break;\n      case 'judge': x = 'спорное решение судьи'; break;\n      case 'judge_end': x = 'после судьи: ' + (r.c ? 'остыл' : 'не остыл') + ', голова ' + (r.h || 0) + '%'; break;\n      case 'night': x = 'ДВОР: ' + (r.solo ? 'один' : 'с ребятами'); break;\n      case 'prolog': x = 'заставка: начало'; break;\n      case 'prolog_skip': x = 'пропустил заставку на кадре ' + r.at; break;\n      case 'rage': x = 'колотит по стеклу (раз: ' + r.n + ')'; break;\n      case 'rewind': x = 'ПЕРЕМОТКА: вернулся в момент матча'; break;\n      case 'rewind_end': x = 'перемотка закончилась: стало ' + r.dy + ':' + r.dr + ', было ' + (r.was || []).join(':'); break;\n      case 'skill': x = 'прокачал навык «' + ({ focus: 'Фокус', reset: 'Перезагрузка', speed: 'Скорость', burst: 'Рывок', shot: 'Бросок', slap: 'Щелчок', pass: 'Пас', 'char': 'Характер', word: 'Своё слово', flow: 'Кураж', cool: 'Хладнокровие', stam: 'Выносливость', bal: 'Равновесие', pow: 'Сила', recv: 'Приём', reb: 'Добивание', read: 'Чтение вратаря' }[r.k] || r.k) + '» до уровня ' + r.lv; break;\n      case 'play_back': x = 'выход ' + (r.k === '20' ? '2 в 0' : '2 в 1') + ': вернул пас партнёру'; break;\n      default: x = r.e;")
# версия 83: давление соперника стоит, пока герой празднует гол; кнопка «Обратно» в выходе 2 в 0 держится дольше
fin("if (!teaching && !g.so && !g.soPend && live) { var inPlay", "if (!teaching && !g.so && !g.soPend && live && !g.cele) { var inPlay")
fin("pl.pass = { ph: 'hold', t: 0.75, t0: 0.75 };", "pl.pass = { ph: 'hold', t: 1.3, t0: 1.3 };")
# v84: запрет выделения текста и системного меню телефона по долгому нажатию (видно на записях тестировщиков)
fin("</style>", "html, body, body * { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }\ninput, textarea { -webkit-user-select: text; user-select: text; -webkit-touch-callout: default; }\n</style>")
rep("<script>", "<script>(function () { function ed(t) { return !!(t && t.closest && t.closest('input, textarea')); } ['selectstart', 'contextmenu', 'dragstart'].forEach(function (n) { document.addEventListener(n, function (e) { if (!ed(e.target)) e.preventDefault(); }); }); })();\n")
# журнал теста: понятные названия вместо служебных
fin("x = 'знакомство с новой фишкой: ' + r.k;", "x = 'знакомство с новой фишкой: ' + (r.h || r.k);")
fin("return t + '  матч ' + r.m + '  ' + x;", "return t + '  ' + (r.yard ? 'двор    ' : r.m ? 'матч ' + r.m : 'раздевалка') + '  ' + x;")
fin("x = 'решение «' + r.key + '»: вариант '", "x = 'решение' + ((S.dec || {})[r.m + ':' + r.key] ? ': выбрал ' + (S.dec || {})[r.m + ':' + r.key] : ' «' + r.key + '»') + ': вариант '")
# ---------- Пути 2 и 3 (paths-next.js, scenes23-next.js): матчи 21-60, первая сборка ----------
# аэрохоккей во дворе: отдельный модуль air-next.js
fin("  function runMatch(id) {", open(_os.path.dirname(_os.path.abspath(__file__)) + '/air-next.js', encoding='utf-8').read() + open(_os.path.dirname(_os.path.abspath(__file__)) + '/week-next.js', encoding='utf-8').read() + open(_os.path.dirname(_os.path.abspath(__file__)) + '/daily-next.js', encoding='utf-8').read() + open(_os.path.dirname(_os.path.abspath(__file__)) + '/char-next.js', encoding='utf-8').read() + open(_os.path.dirname(_os.path.abspath(__file__)) + '/season-next.js', encoding='utf-8').read() + open(_os.path.dirname(_os.path.abspath(__file__)) + '/ded-next.js', encoding='utf-8').read() + open(_os.path.dirname(_os.path.abspath(__file__)) + '/net-next.js', encoding='utf-8').read() + "  function runMatch(id) {")
fin("if (fx6Act(a, el) || fx5Act(a, el) || fxAct(a, el)", "if (dedAct(a, el) || netAct(a, el) || seasonAct(a, el) || chrAct(a, el) || dailyAct(a, el) || weekAct(a, el) || airAct(a, el) || fx6Act(a, el) || fx5Act(a, el) || fxAct(a, el)")
fin("    if (spirit && S.values.length) { S.core = true; lines.push('Характер готов", "    chrAdd(o, lines);\n    if (spirit && S.values.length) { S.core = true; lines.push('Характер готов")
# экран итога матча: наверху счёт, причина и звёзды; газета, график, уговор и цифры свёрнуты под «Подробнее о матче».
# Раньше нижние блоки уходили под закреплённые кнопки и выглядели обрезанными (ревизия, пункт про экран итога)
def res_fold():
    global s
    a0 = s.index("      fxResult(g, r, m) + (newNick ?"); b0 = s.index("      '<section class=\"panel panel--hot\"><h2 class=\"h2\">ЗВЁЗДЫ ДАЮТ ЗА ГОЛОВУ", a0)
    c0 = s.index("      '<section class=\"panel\"><div class=\"stats\"><span>Бросков с узким прицелом", b0); c1 = s.index("</div></section>',\n", c0) + len("</div></section>'")
    A = s[a0:b0].rstrip(); assert A.endswith('+'); A = A[:-1].rstrip()
    B = s[b0:c0]; C = s[c0:c1]
    s = s[:a0] + B + "      resMore(" + A.strip() + " +\n" + C + ")" + s[c1:]
fin("  function finish() {", "  function resMore(h) { return h ? '<details class=\"resmore\" open><summary class=\"opt\" style=\"list-style:none;cursor:pointer;text-align:center\"><b class=\"rmo\">ПОДРОБНЕЕ О МАТЧЕ ▾</b><b class=\"rmc\">СВЕРНУТЬ ПОДРОБНОСТИ ▴</b></summary>' + h + '</details>' : ''; }\n  function finish() {")
res_fold()
# ворота для новичка (решение владельца 7 декабря): в матчах 1-3 после трёх бросков подряд без гола вратарь устаёт,
# и следующий бросок заходит. Правило объявлено перед матчем и на льду в ту секунду, когда оно включается. В расчётах баланса (SIM) не участвует
fin("  function finish() {", "  function nvOn(g) { return !SIM && !!g && !g.daily && !g.so && M.id <= 3; }\n  function nvAbout() { return !SIM && M.id <= 3 ? 'Новичку: если три броска подряд не зашли, вратарь устаёт и следующий бросок зайдёт. ' : ''; }\n  function nvMissed(g, kind) { if (!nvOn(g) || ['save', 'post', 'block', 'wide'].indexOf(kind) < 0) return ''; g.nvN = (g.nvN || 0) + 1; if (g.nvN < 3) return ''; g.nvOpen = 1; log(M.id, 'nv_open', { n: g.nvN }); bark('ДЕД', ['Вратарь устал. Бросай, зайдёт.']); return 'ВРАТАРЬ УСТАЛ: СЛЕДУЮЩИЙ БРОСОК ЗАЙДЁТ'; }\n  function nvShot(g) { if (!nvOn(g) || !g.nvOpen) return false; g.nvOpen = 0; return true; }\n  if (typeof window !== 'undefined') window.__nv = { on: nvOn, missed: nvMissed, shot: nvShot, about: nvAbout };\n  function finish() {")
fin("    var g = G, wasFace = g.faceoff; if (g.play && g.play.msg) { why = g.play.msg; g.play.msg = null; }", "    var g = G, wasFace = g.faceoff; if (g.play && g.play.msg) { why = g.play.msg; g.play.msg = null; } var nvW = nvMissed(g, kind); if (nvW) why = nvW;")
fin("var sure = top && !S.firstTop && !SIM; if (sure) { S.firstTop = true; save(); ang = Math.atan2((g.gx + GW / 2 < 160 ? 192 : 128) - s[0], s[1] - GOAL_Y); }", "var sure = top && !S.firstTop && !SIM; if (sure) { S.firstTop = true; save(); ang = Math.atan2((g.gx + GW / 2 < 160 ? 192 : 128) - s[0], s[1] - GOAL_Y); } if (!sure && !slap && nvShot(g)) { sure = true; ang = Math.atan2((g.gx + GW / 2 < 160 ? 192 : 128) - s[0], s[1] - GOAL_Y); }")
fin("if (p.first) deed('resp'); if (g.streak >= 2) deed('joy'); g.missRow = 0;", "if (p.first) deed('resp'); if (g.streak >= 2) deed('joy'); g.missRow = 0; g.nvN = 0; g.nvOpen = 0;")
fin("G.pauseText = [M.name, (M.once ?", "G.pauseText = [M.name, nvAbout() + (M.once ?")
# путь Деда: мальчик на льду ниже ростом и со своим номером на табличке над головой (решение владельца 7 декабря: собрать из того, что есть)
fin("      else skater(him, g.px - 25, g.py - 27 - jy - cj, ha.ph || 0, !!ha.on); }", "      else if (g.daily && g.daily.ded) { cx.save(); cx.translate(Math.round(g.px), Math.round(g.py + 25)); cx.scale(0.8, 0.8); skater(him, -25, -52 - jy - cj, ha.ph || 0, !!ha.on); cx.restore(); dedTag(g, jy + cj); }\n      else skater(him, g.px - 25, g.py - 27 - jy - cj, ha.ph || 0, !!ha.on); }")
# путь Деда: партнёр мальчика на льду не Штанга (Штанга там уже взрослый тренер вратарей)
fin("var mtn = tr('ШТАНГА'),", "var mtn = tr(g.daily && g.daily.ded ? 'ПАРТНЁР' : 'ШТАНГА'),")
# журнал: «Стоп, дышим» и бросок партнёра в 2 в 1
fin("      case 'any_match':", "      case 'calm_on': x = r.m === 'stop' ? 'Дед остановил перед матчем: два горячих поражения подряд, три выдоха' : 'Дед остановил матч: голова красная, один выдох'; break;\n      case 'calm_off': x = 'Стоп с Дедом закончен: ' + (r.ok ? 'выдох сделан, голова остыла' : 'выдоха не было'); break;\n      case 'play_mate': x = '2 в 1: партнёр был открыт и бросил сам, ' + (r.ok ? 'гол' : 'вратарь ждал пас'); break;\n      case 'any_match':")
rep(".coach b {", ".show { margin: 10px auto; text-align: center; }\n.show canvas { width: 100%; max-width: 280px; height: auto; image-rendering: pixelated; display: block; margin: 0 auto; border: var(--px) solid var(--line, #3a4466); }\n.show p { margin-top: 6px; font-size: 19px; line-height: 1.15; color: var(--white); }\n.shows { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 8px; }\n.shows .show { margin: 0; }\n.shows .show p { font-size: 17px; }\n.coach canvas { display: block; width: 200px; height: auto; image-rendering: pixelated; margin: 0 auto 6px; }\n.coach--low.coach--show { display: flex; align-items: center; gap: 8px; text-align: left; }\n.coach--low canvas { width: 150px; margin: 0; flex: none; }\n.coach--low.coach--show p { font-size: 17px; }\n.coach b {")
fin("      case 'any_match':", "      case 'scene_read': x = 'сцена ' + r.k + ': на экране ' + r.s + ' с' + (r.skip ? ', пропущена на реплике ' + r.skip : ', дочитана') + '. Секунд по репликам: ' + (r.ms || []).join(' ') + '. Знаков: ' + (r.ch || []).join(' '); break;\n      case 'scene_late': x = 'сцена ' + r.k + ' не показана перед матчем: лежит в «Истории»'; break;\n      case 'any_match':")
fin(", с горячей головой ' + r.hotSec + ' с,", ", с горячей головой ' + r.hotSec + ' с, бросков ' + (r.shots || 0) + ', из них в фокусе ' + p(r.fShare || 0) + ', с горячей головой ' + p(r.hShare || 0) + ',")
# сцены «перед матчем» показываются после предыдущего матча; «Играть» ведёт на лёд
fin("    if (scnWant(id + 'a')) return playScene(id + 'a', function () { runMatch(id); });\n    if (scnWant(id + 'p')) return playScene(id + 'p', function () { runMatch(id); });", "    if ((id - 1) % 20 === 0) { if (scnWant(id + 'a')) return playScene(id + 'a', function () { runMatch(id); });\n    if (scnWant(id + 'p')) return playScene(id + 'p', function () { runMatch(id); }); }\n    else ['a', 'p'].forEach(function (q) { if (scnWant(id + q)) { S.sc = S.sc || {}; S.sc[id + q] = 1; save(); log(id, 'scene_late', { k: id + q }); } });")
fin("    if (SID(id) === 2 && !S.fix) return review(0, home);", "    var nxs = id + 1; if (id <= 20 && id % 20 !== 0 && MATCHES[nxs - 1] && S.done[id] && next() === nxs) { if (scnWant(nxs + 'a')) return playScene(nxs + 'a', function () { after(id); }); if (scnWant(nxs + 'p')) return playScene(nxs + 'p', function () { after(id); }); }\n    if (SID(id) === 2 && !S.fix) return review(0, home);")
fin("    if (SID(id) === 1 && !S.life[1]) return life(1, home);", "    if (SID(id) === 1 && !S.life[1]) return life(1, function () { after(id); });")
fin("    if (SID(id) === 2 && !S.fix) return review(0, home);", "    if (SID(id) === 2 && !S.fix) return review(0, function () { after(id); });")
# Показ вместо текста, второй этап: характер, перезагрузка, правило матча, шкалы решений, разбор, «В жизни», Дед, буллиты, значки промахов
def span(a, z, b):
    global s
    i = s.index(a); j = s.index(z, i); s = s[:i] + b + s[j:]
span("    var extra = SID(m.id) === 2 ? '<section class=\"panel panel--hot\"><h2 class=\"h2\">НОВОЕ: ХАРАКТЕР</h2>", "      : SID(m.id) > 2 && S.values.length ?", "    var extra = SID(m.id) === 2 ? '<section class=\"panel panel--hot\"><h2 class=\"h2\">НОВОЕ: ХАРАКТЕР</h2>' + showTag('core', 'Голова кипит? Жми кнопку «Характер» справа: голова остынет.') + '</section>'\n")
span("    if (SID(m.id) >= 2 && S.values.length) extra += '<section class=\"panel\"><h2 class=\"h2\">КАК ВЕРНУТЬ ХАРАКТЕР НА ЛЬДУ</h2>'", "    if (S.ritual", "    if (SID(m.id) >= 2 && S.values.length) extra += deedPanel(SID(m.id) <= 3);\n")
fin("<h1 class=\"h1\">' + m.name + '</h1><p class=\"lead\">' + m.about + '</p>' + keys + extra +", "<h1 class=\"h1\">' + m.name + '</h1>' + (ruleOf(m) ? showTag(ruleOf(m)[0], ruleOf(m)[1]) : '<p class=\"lead\">' + m.about + '</p>') + lsBrief(m) + keys + extra +")
fin("+ M.about]; }", "+ M.about]; ruleFix(); }")
span("      '<section class=\"panel\"><h2 class=\"h2\">ЗАЧЕМ</h2><p>После ошибки голова остаётся там", "      '<button class=\"btn\" type=\"button\" data-act=\"life1go\">", "      showTag('reset', 'Ошибка осталась в прошлой смене. Ты снова здесь.'),\n")
fin("MATCHES[id - 1].life.h + '</h1><p class=\"lead\">' + MATCHES[id - 1].life.t + '</p>'", "MATCHES[id - 1].life.h + '</h1>' + lifeCard(MATCHES[id - 1].life)")
fin("<h2 class=\"h2\">' + n.h + '</h2><p>' + n.t + '</p></section>'", "<h2 class=\"h2\">' + n.h + '</h2>' + stripTag(n.h) + '<p>' + (LIFE1[n.h] || n.t) + '</p></section>'")
fin("'<button class=\"opt\" type=\"button\" data-act=\"rev\" data-i=\"' + i + '\"><b>' + o + '</b></button>'", "'<button class=\"opt optp\" type=\"button\" data-act=\"rev\" data-i=\"' + i + '\">' + showTag(REVSH[step][i], '', 1) + '<b>' + o + '</b></button>'")
fin("G.pause = 3.2; G.pauseText = ['БУЛЛИТЫ', 'Один бросок, одна попытка. Твой вратарь пропустит две из трёх: тебе нужны все три или серия пойдёт дальше.'];", "G.pause = 4.8; G.pauseText = ['БУЛЛИТЫ', 'Один бросок, одна попытка. Твой вратарь пропустит две из трёх: тебе нужны все три или серия пойдёт дальше.', 'so'];")
fin("g.pause = 3.4; g.pauseText = ['БУЛЛИТЫ', 'По три попытки. Твой вратарь пропустит первую и возьмёт две следующие. Забей больше одной.'];", "g.pause = 4.8; g.pauseText = ['БУЛЛИТЫ', 'По три попытки. Твой вратарь пропустит первую и возьмёт две следующие. Забей больше одной.', 'so'];")
fin("G.pause = 2.4; G.pauseText = ns === 3 ? ['ОВЕРТАЙМ', 'Ничьих в хоккее нет. Двадцать секунд до первого гола. Давление соперника растёт: потеряешь шайбу, забьют тебе.']", "G.pause = ns === 3 ? 4.8 : 2.4; G.pauseText = ns === 3 ? ['ОВЕРТАЙМ', 'Ничьих в хоккее нет. Двадцать секунд до первого гола.', 'ot']")
fin("g.pause = 3.6; g.pauseText = ['УДАЛЕНИЕ', 'Оба на скамейке штрафников. Команда играла без тебя: шесть секунд матча ушли, соперник давил. Доверие тренера ниже, раздевалка это запомнит.'];", "g.pause = 4.8; g.pauseText = ['УДАЛЕНИЕ', 'Пока ты сидел на скамейке штрафников, команда играла без тебя. Доверие тренера ниже, раздевалка это запомнит.', 'pen'];")
fin("function say(m, c, d, sub) { m = hands(m); sub = hands(sub); G.msg = m;", "function say(m, c, d, sub) { m = hands(m); sub = hands(sub); G.subK = null; G.msg = m;")
fin("say(text, soft ? '#fee761' : '#e43b44', 1.7, why); if (soft) SFX.post();", "say(text, soft ? '#fee761' : '#e43b44', 1.7, why); G.subK = kind; lsMiss(kind); if (soft) SFX.post();")
fin("cx.fillText(g.sub, W / 2, 177, W - 16); } }", "cx.fillText(g.sub, W / 2, 177, W - 16); if (g.subK) missIcon(g.subK, W / 2 - 9, 196); } }")
fin(".show { margin: 10px auto;", ".dsc { gap: 3px; }\n.dsc em { font-style: normal; margin-right: 3px; }\n.dsc i { width: 8px; height: 8px; border: 2px solid currentColor; box-sizing: border-box; display: inline-block; }\n.dsc i.on { background: #fee761; border-color: #fee761; }\n.dsc i.g { background: #63c74d; border-color: #63c74d; animation: dscb .7s steps(1) infinite; }\n.dsc i.l { background: #e43b44; border-color: #e43b44; animation: dscl .7s steps(1) infinite; }\n@keyframes dscb { 50% { background: #ffffff; border-color: #ffffff; } }\n@keyframes dscl { 50% { background: transparent; } }\n.hb { width: 44px; height: 8px; background: #262b44; display: inline-block; position: relative; overflow: hidden; }\n.hb u { position: absolute; left: 0; top: 0; bottom: 0; }\n.hb--up u { animation: hbu 1.6s ease-in-out infinite; }\n.hb--dn u { animation: hbd 1.6s ease-in-out infinite; }\n@keyframes hbu { 0% { width: 30%; background: #feae34; } 60%, 100% { width: 82%; background: #e43b44; } }\n@keyframes hbd { 0% { width: 82%; background: #e43b44; } 60%, 100% { width: 22%; background: #63c74d; } }\n.more { margin: 8px 0; }\n.more summary { font-family: var(--head); font-size: 8px; line-height: 1.6; color: #2ce8f5; cursor: pointer; list-style: none; padding: 8px 0; }\n.more p { margin-top: 6px; }\n.show canvas.strip { max-width: 312px; }\nbutton.opt.optp { display: flex; flex-direction: row; align-items: center; gap: 10px; text-align: left; }\nbutton.opt.optp .show { margin: 0; flex: 0 0 124px; width: 124px; }\n.show { margin: 10px auto;")
# Новые уроки путей 2 и 3, фокус остужает партнёра, режим одной руки
fin("    g.T += dt;\n    var teaching", "    g.T += dt; lsTick(g, dt); if (g.pause > 0 || g.fight) return;\n    var teaching")
fin("* (g.darkK || 1)", "* (g.lsK || 1) * (g.darkK || 1)")
fin("g.riv++; g.rivGoals.push({ at: g.T, cooled: false });", "g.riv++; g.rivGoals.push({ at: g.T, cooled: false }); lsRivGoal(g);")
fin("    save(); log(M.id, 'fight', { r: kind,", "    lsFight(kind, f); save(); log(M.id, 'fight', { r: kind,")
fin("if (g.msgT > 0 && g.pause <= 0) { cx.font = '14px", "if (g.pause <= 0) lsDraw(g); if (g.msgT > 0 && g.pause <= 0 && !g.dk && !g.cn) { cx.font = '14px")
fin("if (coreBtnOn() && q[0] > CB.x()", "if (lsTap(q)) return; if (coreBtnOn() && q[0] > CB.x()")
fin("{ lastL = 0; useWord(); }", "{ lastL = 0; if (!lsWord()) useWord(); }")
fin("function between(ns) {\n    cancelAnimationFrame(raf);", "function between(ns) {\n    cancelAnimationFrame(raf);\n    if (lsLocker(ns)) return;")
fin("    if (a === 'life1go')", "    if (a === 'lsl') return lsLockerPick(+el.getAttribute('data-i')); if (a === 'lslgo') return lsLockerGo();\n    if (a === 'life1go')")
fin("'ГОТОВА' : 'НЕ ГОТОВА'", "'ГОТОВ' : 'НЕ ГОТОВ'")
fin("      if ((q[0] < W / 2) !== !!S.lefty) PL = { id:", "      if (!S.one && (q[0] < W / 2) !== !!S.lefty) PL = { id:")
fin("else if (PR && PR.id === e.pointerId) { PR.mv += ", "else if (PR && PR.id === e.pointerId) { if (S.one && !PR.lock) { var o1x = q[0] - PR.ox, o1y = q[1] - PR.oy; if (performance.now() - PR.t0 > 200) PR.lock = true; else if (Math.hypot(o1x, o1y) > 14) { if (o1y < Math.abs(o1x) * 0.6) { PL = { id: e.pointerId, ox: PR.ox, oy: PR.oy, x: q[0], y: q[1], sx: PR.ox - 99, sy: PR.oy, t0: PR.t0 }; PR = null; return; } PR.lock = true; } } PR.mv += ")
fin("tk === 'lefty' || tk === 'fast1'", "tk === 'lefty' || tk === 'one' || tk === 'fast1'")
fin("'РУКИ: ДЛЯ ЛЕВШИ. Ведёт правая рука, бросает левая') +", "'РУКИ: ДЛЯ ЛЕВШИ. Ведёт правая рука, бросает левая') +\n      tg('one', !S.one, 'ОДНОЙ РУКОЙ: ВЫКЛ. Играют два пальца', 'ОДНОЙ РУКОЙ: ВКЛ (проба). Один палец в любом месте: потянул вниз или замер, это бросок; повёл вверх или вбок, это игрок') +")
# игра без сети: файл игры сохраняется на устройство и открывается без интернета
fin("(function () {\n  'use strict';\n  var OUT =", "(function () {\n  'use strict';\n  var SRC0 = ''; try { if (typeof document !== 'undefined' && document.documentElement) SRC0 = '<!doctype html><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\">' + document.documentElement.outerHTML; } catch (e0) {}\n  var OUT =")
fin("ОДНОЙ РУКОЙ: ВКЛ (проба). Один палец в любом месте: потянул вниз или замер, это бросок; повёл вверх или вбок, это игрок') +", "ОДНОЙ РУКОЙ: ВКЛ (проба). Один палец в любом месте: потянул вниз или замер, это бросок; повёл вверх или вбок, это игрок') +\n      (SRC0 ? '<button class=\"opt\" type=\"button\" data-act=\"offsave\"><b>ИГРА БЕЗ СЕТИ: СКАЧАТЬ ФАЙЛ</b></button><p class=\"note\" data-offmsg>Сохранит игру одним файлом. Его можно открыть без интернета. Прогресс в файле свой, отдельный от этой страницы.</p>' : '') +")
fin("    if (a === 'lsl') return", "    if (a === 'offsave') { var om = document.querySelector('[data-offmsg]'), ob = new Blob([SRC0], { type: 'text/html;charset=utf-8' }), ot = function (t) { if (om) om.textContent = t; };\n      var opl = function () { try { var l = document.createElement('a'); l.href = URL.createObjectURL(ob); l.setAttribute('down' + 'load', 'sezon.html'); document.body.appendChild(l); l.click(); l.remove(); ot('Готово: файл sezon.html в загрузках. Открой его браузером.'); } catch (e) { ot('Не получилось сохранить на этом устройстве.'); } };\n      if (window.claude && window.claude.use) window.claude.use('downloads').then(function (d) { if (!d) return opl(); d.save({ filename: 'sezon.html', data: ob }).then(function () { ot('Сохранено: файл sezon.html. Открой его браузером.'); }, function () { ot('Не сохранилось. Попробуй ещё раз.'); }); }, opl); else opl(); return; }\n    if (a === 'lsl') return")
# одна рука: подсказки говорят про один палец; медленное ведение не считается броском
fin("t = tr(t); if (!S.lefty) return t;", "t = tr(t); if (S.one) t = oneTxt(t); if (!S.lefty) return t;")
fin("  function hands(t) {", """  var ONE = [['Правый палец: коснись справа внизу, подержи и отпусти', 'Веди палец вниз, замри и отпусти'], ['Правый палец: тяни назад и отпусти', 'Тяни палец вниз и отпусти'], ['Води слева внизу: ведёшь игрока', 'Веди палец вверх или вбок: ведёшь игрока'], ['коснись справа внизу и держи', 'веди палец вниз и держи'], ['ЗАЩИТНИК ОТОБРАЛ: УЕЗЖАЙ ЛЕВЫМ ПАЛЬЦЕМ', 'ЗАЩИТНИК ОТОБРАЛ. УЕЗЖАЙ: ПАЛЕЦ ВВЕРХ ИЛИ ВБОК'], ['Два быстрых тапа левым пальцем', 'Кнопка на льду'], ['Нажми дважды левым пальцем', 'Нажми кнопку слева'], ['нажми дважды левым пальцем', 'нажми кнопку слева'], ['НАЖМИ ДВАЖДЫ ЛЕВЫМ', 'КНОПКА СЛЕВА'],
    ['УЕЗЖАЙ ЛЕВЫМ ПАЛЬЦЕМ', 'УЕЗЖАЙ: ПАЛЕЦ ВВЕРХ ИЛИ ВБОК'], ['Уезжай от него левым пальцем', 'Уезжай от него: веди палец вверх или вбок'], ['Быстро нажми правым пальцем', 'Быстро нажми пальцем'], ['Быстро нажми правым', 'Быстро нажми'],
    ['Води левым пальцем слева внизу', 'Веди палец вверх или вбок'], ['Левый палец ведёт игрока', 'Палец вверх или вбок ведёт игрока'], ['ЛЕВЫЙ ПАЛЕЦ ВЕДЁТ', 'ВВЕРХ ИЛИ ВБОК: ИГРОК'], ['Коснись справа внизу, тяни назад', 'Коснись, тяни вниз'], ['жми кнопку справа', 'жми кнопку']];
  function oneTxt(t) { t = String(t); ONE.forEach(function (p) { if (t.indexOf(p[0]) >= 0) t = t.split(p[0]).join(p[1]); }); return t; }
  function hands(t) {""")
fin("if (!PL) { cx.fillText(hands('ЛЕВЫЙ ПАЛЕЦ'), mvx, 414); cx.fillText(tr('ВЕДЁТ'), mvx, 428); }", "if (!PL) { cx.fillText(S.one ? 'ВВЕРХ, ВБОК' : hands('ЛЕВЫЙ ПАЛЕЦ'), mvx, 414); cx.fillText(S.one ? 'ИГРОК' : tr('ВЕДЁТ'), mvx, 428); }")
fin("if (!PR) { cx.fillText(hands('ПРАВЫЙ ПАЛЕЦ'), amx, 414); cx.fillText(tr('ДЕРЖИ И ВЕДИ'), amx, 428); }", "if (!PR) { cx.fillText(S.one ? 'ВНИЗ, ЗАМРИ' : hands('ПРАВЫЙ ПАЛЕЦ'), amx, 414); cx.fillText(S.one ? 'БРОСОК' : tr('ДЕРЖИ И ВЕДИ'), amx, 428); }")
fin("if (performance.now() - PR.t0 > 200) PR.lock = true; else if", "if (Math.hypot(o1x, o1y) <= 14) { if (performance.now() - PR.t0 > 380) PR.lock = true; } else if")
# приём, о котором говорят в сюжетной сцене, показан живой картинкой в углу кадра
fin("  function cineDraw() {", """  var SCNSH = [[/выдохни, скажи слово/, 'reset'], [/сказал своё слово/, 'noise'], [/Потрать её на голову/, 'pp'], [/читает прицел/, 'mirror'], [/Десять с выдохом|секунде до броска|Сначала выдох|Начал выдох, доведи|выдох всегда будет чуть длиннее/, 'hold'], [/рука пошла раньше выдоха/, 'snap'], [/фокус будет набираться дольше|фокус станет длиннее/, 'tired']];
  function scnShowKey(tx) { for (var i = 0; i < SCNSH.length; i++) if (SCNSH[i][0].test(tx) && SHOWS[SCNSH[i][1]]) return SCNSH[i][1]; return null; }
  function scnInset(c, tx) { var k = scnShowKey(tx); if (!k || typeof showDraw !== 'function') return; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#fee761'; c.fillRect(166, 590, 308, 241); showDraw(c, k, 170, 594, 300); c.fillStyle = '#fee761'; c.fillRect(170, 805, 300, 22); c.fillStyle = '#181425'; c.font = '11px \"Press Start 2P\", monospace'; c.textAlign = 'center'; c.textBaseline = 'top'; c.fillText({ reset: 'СБРОС ЗА ТРИ СЕКУНДЫ', noise: 'ШУМ: СКАЖИ СВОЁ СЛОВО', pp: 'БОЛЬШИНСТВО: ПАС БЫСТРЕЕ', mirror: 'ВРАТАРЬ ЧИТАЕТ ПРИЦЕЛ', hold: 'СНАЧАЛА ВЫДОХ', snap: 'РУКА РАНЬШЕ ВЫДОХА', tired: 'УСТАЛ: ФОКУС ДОЛЬШЕ' }[k] || '', 320, 811); c.textAlign = 'left'; c.restore(); c.setTransform(2, 0, 0, 2, 0, 0); }
  function scnTick() { if (!SC || SC.cine || view !== 'scene') return; var cv = document.getElementById('scn'); if (cv) scnInset(cv.getContext('2d'), SCENE.text(SC.key, SC.i)); }
  function cineDraw() {""")
fin("SCENE.hub(cvs.getContext('2d'), SC.i, SC.key);", "SCENE.hub(cvs.getContext('2d'), SC.i, SC.key); scnTick();")
fin("{ t: SC.still ? 0 : (now - SC.start) / 1000, typing: !SC.full });\n    if (n !== SC.shown)", "{ t: SC.still ? 0 : (now - SC.start) / 1000, typing: !SC.full }); scnInset(cv.getContext('2d'), tx);\n    if (n !== SC.shown)")

# ===== UI-FIX (TEST-PATHS, раздел 5): читаемость, размеры экрана, плашки, голоса скамейки. Стоит до NO_P23: попадает в обе сборки =====
rep("  function runMatch(id) {", """  /* ---------- правки экранов: помощники ---------- */
  function uiTrain(m) { m = m || M; return !!m && !!m.record && m.id > 20; }
  // переигровка пройденного матча: решение на льду действует в этом матче, но сохранённые доверие, раздевалка, репутация, характер, слава и запись решения остаются прежними
  var UIRPK = ['trust', 'room', 'rep', 'chr', 'chrNew', 'chrK', 'chrWas', 'dec', 'di', 'p2', 'p3'];
  function uiRpSnap(d) { if (SIM || !G || !G.rp || G.daily || !M || !d || d.mid !== M.id || d.key === 'cele') return null; var o = {}; UIRPK.forEach(function (k) { o[k] = S[k] === undefined ? undefined : JSON.stringify(S[k]); }); return o; }
  function uiRpBack(o, lines) { if (!o) return; UIRPK.forEach(function (k) { if (o[k] === undefined) delete S[k]; else S[k] = JSON.parse(o[k]); }); for (var i = lines.length - 1; i >= 0; i--) if (/(Доверие|Раздевалка|Репутация|Слава)[^:.]* [+−-][0-9]|Так поступил бы|между характерами|характер сложился/.test(lines[i])) lines.splice(i, 1); lines.push('Переигровка: доверие, раздевалка и характер остаются как после первой игры.'); }
  // пути 2 и 3: сцена «a» следующего матча идёт после зеркала и подарка, а не сразу за сценами «b/c» (находка 79). Перед ней утренняя сцена характера этого матча (пометка pre, находка 80)
  function uiNextA(id) { if (SIM || id <= 20 || !S.done[id]) return false; var k, nxs = id + 1, back = function () { after(id); };
    for (k in SCENE.data) if (SCENE.data[k].pre && parseInt(k, 10) === id && scnWant(k)) { playScene(k, back); return true; }
    if (id % 20 !== 0 && MATCHES[nxs - 1] && next() === nxs) { if (scnWant(nxs + 'a')) { playScene(nxs + 'a', back); return true; } if (scnWant(nxs + 'p')) { playScene(nxs + 'p', back); return true; } }
    return false; }
  function uiPl(n, one, few, many) { var a = Math.abs(n) % 100, b = a % 10; return n + ' ' + (a > 10 && a < 20 ? many : b === 1 ? one : b >= 2 && b <= 4 ? few : many); }
  function uiCx(x, half) { return Math.max(half - EX + 2, Math.min(W + EX - half - 2, x)); }
  // чей голос со скамейки: только те, кто сидит на этой скамейке в текущем пути. Пустая строка: молчим (тренировка в одиночку)
  function uiWho(who) {
    if (!M || !G || !who) return who; var u = String(who).toUpperCase();
    if (G.daily && G.daily.ded) return u === 'ДЕД' ? 'ТЫ' : 'СКАМЕЙКА';
    if (uiTrain()) return '';
    if (G.daily && G.daily.sz && typeof pxNx === 'function' && typeof pxWho === 'function' && pxNx() > 20) return u === 'ДЕД' ? pxWho(pxNx(), 'ДЕД') : u === 'ШТАНГА' ? pxWho(pxNx(), 'Штанга').toUpperCase() : who;
    if (M.id > 20 && M.id <= 40 && !(M.id >= 33 && M.id <= 38)) { if (u === 'ДЕД') return 'ШЕФ'; if (u === 'ШТАНГА') return 'ПРИНЦ'; if (u === 'БАТЯ') return 'СКАМЕЙКА'; }
    if (M.id > 20 && u === 'ДЕД') return 'БАТЯ';
    return who;
  }
  function uiCoachName() { return uiWho(typeof pxWho === 'function' && M ? pxWho(M.id, 'ДЕД') : 'ДЕД'); }
  function uiWordWho() { var c = uiCoachName(); return c === 'ДЕД' || c === 'ТЫ' ? c : 'ТВОЁ СЛОВО'; }
  // плашка-подсказка не показывается поверх вставок, пауз, стычек и празднования, и на тренировке
  function uiCoachOff() { var g = G; if (!g || !M || g.lesson < 9) return false; return uiTrain() || g.pause > 0 || !!g.cn || !!g.dk || !!g.fight || !!g.calm || !!g.dedSc || !!g.inner || g.celA > 0; }
  function uiDrawEnd(g) {
    if (SIM || !g || !els.coach || !els.coach.setAttribute) return;
    var cut = !!(g.cn || g.dk); if (cut !== !!g.uiCut) { g.uiCut = cut; var w = document.getElementById('wrap'); if (w && w.classList) w.classList.toggle('cut', cut); }
    if (els.coach.hidden === false && uiCoachOff()) els.coach.hidden = true;
    if (UIMQ && UIMQ.matches) uiRot();
    if (g.uiHoldMax) { if (!(g.pause > 0) || !g.pauseHold) g.uiHoldMax = 0; else if (g.pauseAge > g.uiHoldMax) { g.uiHoldMax = 0; g.pauseHold = false; g.pause = 0.12; } }
  }
  // вставка гола или финта рисуется последней: кнопки, реплики и вспышки её не закрывают
  function uiCutTop(g) {
    if (SIM || !g || !(g.cn || g.dk)) return;
    if (g.cn && typeof celPaint === 'function') { cx.save(); cx.globalAlpha = 1; cx.fillStyle = 'rgba(14,12,24,.96)'; cx.fillRect(-EX, 0, W + 2 * EX, H); cx.translate(0, 64); celPaint(cx, g.cn.k, g.cn.t, g.cn.D, CELN[g.cn.k] || ''); cx.restore(); }
    else if (g.dk && typeof dkPaint === 'function') { cx.save(); cx.globalAlpha = 1; cx.fillStyle = 'rgba(14,12,24,.96)'; cx.fillRect(-EX, 0, W + 2 * EX, H); cx.translate(0, 64); DKMIR = !!g.dk.mir; dkPaint(cx, g.dk.k, g.dk.t, g.dk.D, dekeLabel(), false, g.dk.fail); DKMIR = false; cx.restore(); }
  }
  // карточка на паузе: заголовок переносится, текст всегда помещается в рамку катка
  function uiLines(text, maxW) { var ls = []; String(text == null ? '' : text).split('¶').forEach(function (par, pi) { var line = ''; if (pi && ls.length) ls.push(''); /* V102: знак ¶ в тексте карточки начинает новый абзац */ par.trim().split(' ').forEach(function (w) { var tl = line ? line + ' ' + w : w; if (cx.measureText(tl).width > maxW && line) { ls.push(line); line = w; } else line = tl; }); if (line) ls.push(line); }); return ls; }
  function uiSub(t) { cx.font = '10px "Press Start 2P", monospace'; var ls = uiLines(t, W - 28 + 2 * EX), w = 0, lh = 14; if (ls.length > 2) { cx.font = '8px "Press Start 2P", monospace'; lh = 12; ls = uiLines(t, W - 28 + 2 * EX); } if (ls.length > 2) ls = [ls[0], ls.slice(1).join(' ')]; ls.forEach(function (l) { w = Math.max(w, cx.measureText(l).width); }); var sw = Math.min(W - 8 + 2 * EX, w + 14); R('#181425', W / 2 - sw / 2, 172, sw, 8 + lh * ls.length); cx.fillStyle = '#ffffff'; ls.forEach(function (l, i) { cx.fillText(l, W / 2, 177 + i * lh, W - 16 + 2 * EX); }); return lh * ls.length / 12; }
  function uiCard(g) {
    var pt = g.pauseText, psh = pt[2] && SHOWS[pt[2]] ? pt[2] : null, hold = !!g.pauseHold, F = 'px "Press Start 2P", monospace', body = hands(pt[1]) || '';
    cx.fillStyle = 'rgba(24,20,37,.88)'; cx.fillRect(-EX, 0, W + 2 * EX, H); cx.textAlign = 'center';
    cx.font = 14 + F; var tl = uiLines(pt[0], W - 12 + 2 * EX);
    var fs = 10, lh = 17; cx.font = fs + F; var bl = uiLines(body, 292); if (bl.length > (psh ? 3 : 6)) { fs = 8; lh = 15; cx.font = fs + F; bl = uiLines(body, 284); }
    var head = tl.length * 20 + (psh ? 212 : 14), foot = hold ? 26 : 0;
    if (head + bl.length * lh + foot > H - 20) lh = 13; if (head + bl.length * lh + foot > H - 20) lh = 12;
    var y0 = psh ? 104 : 190; if (y0 + head + bl.length * lh + foot > H - 10) y0 = Math.max(8, H - 10 - head - bl.length * lh - foot);
    var yy = y0 + head, mx = Math.max(1, Math.floor((H - 6 - foot - yy) / lh)); if (bl.length > mx) { bl = bl.slice(0, mx); bl[mx - 1] = bl[mx - 1].replace(/.{0,3}$/, '...'); }
    cx.font = 14 + F; cx.fillStyle = '#fee761'; tl.forEach(function (l, i) { cx.fillText(l, W / 2, y0 + i * 20); });
    if (psh) showDraw(cx, psh, 20, y0 + tl.length * 20 - 2, 280);
    cx.font = fs + F; cx.fillStyle = '#ffffff'; bl.forEach(function (l, i) { cx.fillText(l, W / 2, yy + i * lh); });
    if (hold && g.pauseAge > 0.9 && Math.floor(g.T * 2 + g.pauseAge * 2) % 2 === 0) { cx.font = 8 + F; cx.fillStyle = '#2ce8f5'; cx.fillText(tr('НАЖМИ, ЧТОБЫ ПРОДОЛЖИТЬ'), W / 2, Math.min(H - 16, Math.max(psh ? 392 : 340, yy + bl.length * lh + 8))); }
  }
  // длинная карточка перед матчем новых путей ждёт касания (но не дольше, чем нужно на чтение с запасом)
  function uiCardHold() { if (SIM || !G || !M || !(M.id > 20) || G.daily || !G.pauseText || !(G.pause > 0)) return; var n = String(G.pauseText[1] || '').length; if (n > 110) { G.pauseHold = true; G.pauseAge = 0; G.uiHoldMax = Math.max(8, Math.min(30, n * 0.09)); } }
  // название соперника в шапке стоит вплотную за своей цифрой: одна строка, если тесно, то буквы мельче (до 80%), если и так тесно, две строки. Перенос ставится явно: сам браузер растягивал блок и прижимал цифру к времени (тест 29 декабря)
  function brdFit() {
    try { var em = app.querySelector('.board em'), sp = em && em.parentNode, b = sp && sp.querySelector('b'); if (!sp || !sp.clientWidth) return;
      var t = tr(em.textContent.replace(/ +/g, ' ').trim()), w = t.split(' '), cs = getComputedStyle(b), room = sp.clientWidth - (b.offsetWidth ? b.offsetWidth + parseFloat(cs.marginLeft) + parseFloat(cs.marginRight) : 0) - 1, i, k, best = null;
      var set = function (a, z) { em.textContent = a; if (z) { em.appendChild(document.createElement('br')); em.appendChild(document.createTextNode(z)); } }, put = function (f) { em.style.setProperty('--bf', f); }, wid = function () { return em.getBoundingClientRect().width; };
      set(t); put(1); k = room / wid(); if (k >= 1) return; if (k >= 0.8) { put(Math.floor(k * 100) / 100); return; }
      for (i = 1; i < w.length; i++) { var a = w.slice(0, i).join(' ') + ' ', z = w.slice(i).join(' '), m = Math.max(a.length - 1, z.length); if (!best || m < best[2]) best = [a, z, m]; }
      if (best) { set(best[0], best[1]); put(0.8); k = 0.8 * room / wid(); if (k >= 0.8) return; }
      put(Math.max(0.5, Math.floor(k * 100) / 100)); } catch (e) {}
  }
  var BRDO = null;
  function brdWatch() { if (SIM) return; brdFit(); try { var b = app.querySelector('.board b#sRiv'); if (BRDO) BRDO.disconnect(); if (b && typeof ResizeObserver === 'function') { BRDO = new ResizeObserver(brdFit); BRDO.observe(b); } } catch (e) {} setTimeout(brdFit, 60); /* после перевода надписи */ }
  if (typeof window !== 'undefined' && window.addEventListener) { window.addEventListener('resize', brdFit); if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) document.fonts.ready.then(brdFit); }
  // тренировка новых путей (флаг record): без табло соперника и давления
  function uiMatchDom() {
    if (SIM || !uiTrain()) return;
    try { var b = app.querySelector('.board'); if (!b) return; b.classList.add('board--tr'); var s = b.querySelector('span'); if (s && s.firstChild && s.firstChild.nodeType === 3) s.firstChild.nodeValue = 'ИДЕАЛЬНЫХ'; var em = b.querySelector('em'); if (em) em.textContent = 'ЦЕЛЬ: ' + (M.topGoal || 5); } catch (e) {}
  }
  // третья звезда не повторяет первую
  function uiStar3() { var D = 'Остудил голову после каждой пропущенной'; MATCHES.forEach(function (m) { if (m && m.star3 === D) { m.star3 = 'Голова кипела меньше десяти секунд'; m.s3 = function (r) { return r.hot < 10; }; } }); }
  function uiPlan(m) { return !!m && !!m.stepBack; }
  // итог запланированного поражения: модули не добавляют своих упрёков (перемотка «вот тут ты закипел», стекло, совет с микрофоном, заголовок газеты про горячие головы)
  function uiPlanQuiet(g, r, m) { if (!uiPlan(m) || r.you > r.riv) return ''; g.rw = null; g.rage = 0; g.hotSeen = false; g.dekeFail = 0; if (g.jdone && !g.jdone.c) g.jdone = null; if (S.paper && S.paper.id === m.id && /ПОДВЕЛИ/.test(S.paper.h || '')) { S.paper.h = S.paper.h.replace(/УСТУПИЛ: .*$/, 'УСТУПИЛ, НО БИЛСЯ ДО СИРЕНЫ'); save(); } return ''; }
  function uiPlanLine(m) { return (m.startScore ? 'Начинали при ' + m.startScore[0] + ':' + m.startScore[1] + '. ' : '') + 'Ты доиграл период до сирены.'; }
  // после отрисовки экрана: метка «листай», если текст ниже края; раздевалка ужимается под высоту экрана
  function uiAfterScreen() {
    try { uiStar3(); var st = document.getElementById('stage'); if (!st) return; var hb = st.querySelector('.hub'); if (hb && view === 'home') { setTimeout(function () { if (view === 'home') uiHubFit(); }, 400); uiHubFit(); } // раздевалка во всю ширину: что не влезло по высоте, листается, внизу метка «листай»
      if (view === 'world' && app.querySelector('.hud__t') && /ИТОГ ПУТИ/.test(app.querySelector('.hud__t').textContent)) st.classList.add('stage--sum'); // итог пути: плотная вёрстка, чтобы помещался на невысоком экране
      // метка «листай» стоит отдельной полосой под текстом, а не поверх последней строки
      var cue = function () { if (!st.classList || !st.parentNode) return; var rest = st.scrollHeight - st.scrollTop - st.clientHeight, mo = document.getElementById('uimore'); if (!st.classList.contains('stage--scroll')) { if (rest <= 14) return; st.classList.add('stage--scroll'); }
        if (!mo && rest > 14) { mo = document.createElement('div'); mo.id = 'uimore'; mo.className = 'uimore'; mo.textContent = '▼ ЛИСТАЙ'; st.parentNode.insertBefore(mo, st.nextSibling); } if (mo) mo.hidden = !(rest > 14); st.classList.toggle('stage--more', rest > 14); };
      st.addEventListener('scroll', cue, { passive: true }); cue(); setTimeout(cue, 350);
    } catch (e) {}
  }
  function uiHubFit() {
    try { var st = document.getElementById('stage'), hub = st && st.querySelector('.hub'); if (!hub || (hub.classList && hub.classList.contains('scn'))) return; hub.style.width = '';
      var hr = hub.getBoundingClientRect(), si = hub.parentNode, below = si && si.getBoundingClientRect ? Math.max(0, si.getBoundingClientRect().bottom - hr.bottom) : 0, room = st.getBoundingClientRect().bottom - hr.top - 12 - below, hh = hr.height;
      // 12 декабря, команда владельца: раздевалка всегда в край телефона, по высоте её больше не ужимаем
      var dr = hub.querySelector('.hdoor'); if (dr) { dr.style.bottom = ''; var H2 = hub.clientHeight, dt = dr.offsetTop; if (H2 > 0 && dt < H2 * 0.765) dr.style.bottom = Math.max(4, Math.round(H2 * 0.289 - dr.offsetHeight)) + 'px'; } // кнопка либо целиком ниже таблички двери, либо закрывает её целиком
    } catch (e) {}
  }
  // телефон набок: игра встаёт на паузу, поверх экрана просьба повернуть обратно
  var UIMQ = null; try { UIMQ = window.matchMedia ? window.matchMedia('(orientation: landscape) and (max-height: 500px) and (min-width: 560px)') : null; } catch (e) {}
  function uiRot() { try { if (UIMQ && UIMQ.matches && view === 'play' && G && !SIM && !navigator.webdriver) quit(); } catch (e) {} }
  (function () { try {
    if (UIMQ) { if (UIMQ.addEventListener) UIMQ.addEventListener('change', uiRot); else if (UIMQ.addListener) UIMQ.addListener(uiRot); }
    if (!document.getElementById('uirot')) { var d = document.createElement('div'); d.id = 'uirot'; d.setAttribute('role', 'alert'); d.innerHTML = '<b>ПОВЕРНИ ТЕЛЕФОН</b><span>Игра идёт вертикально. Матч стоит на паузе.</span>'; document.body.appendChild(d); }
    window.addEventListener('resize', function () { if (view === 'home') uiHubFit(); });
  } catch (e) {} })();
  function runMatch(id) {""")
# голоса скамейки
rep("g.barkCd > 0 || g.so) return; g.bark = { who: who,", "g.barkCd > 0 || g.so) return; who = uiWho(who); if (!who) return; g.bark = { who: who,")
rep("if (!SIM) { g.bark = { who: 'ДЕД', text: 'Молодчики, парни, проявили характер!!', t: 2.6 }; g.barkCd = 5.5; }", "if (!SIM && uiCoachName() && g.coreSaid !== g.seg && g.you >= g.riv) { g.coreSaid = g.seg; var cbL = ['Вот это характер!', 'Собрались. Играем дальше.', 'Голова на месте. Работаем.', 'Так держать, парни!', 'Вижу характер. Молодцы.']; g.coreSayN = ((g.coreSayN == null ? Math.floor(Math.random() * cbL.length) : g.coreSayN) + 1) % cbL.length; g.bark = { who: uiCoachName(), text: cbL[g.coreSayN], t: 2.6 }; g.barkCd = 5.5; }")
rep("g.hotRun2 > 8 && SID(M.id) >= 2 && SID(M.id) <= 4 && g.hintSeg", "g.hotRun2 > 8 && SID(M.id) >= 2 && g.hintSeg")
# V63: слово героя кричит только Дед (он его и дал). В путях 2 и 3 плашка подписана «ТВОЁ СЛОВО», а не именем тренера
rep("dtx = tr('ДЕД') + ': «'", "dtx = tr(uiWordWho()) + ': «'")
# один вид выхода из матча: экран «ПАУЗА»
rep("var qn = performance.now(); if (!(G.quitT && qn - G.quitT < 2500)) { G.quitT = qn; say('ВЫЙТИ ИЗ МАТЧА?', '#fee761', 2.2, 'НАЖМИ «НАЗАД» ЕЩЁ РАЗ'); return; } ", "G.quitT = performance.now(); ")
# табло: длинное имя соперника не ломает строку; тренировка без соперника
rep("<span><b id=\"sRiv\">0</b>' + M.team.toUpperCase() + '</span></div>'", "<span><b id=\"sRiv\">0</b><em>' + M.team.toUpperCase() + '</em></span></div>'")
rep("fit(); bind(); if (G) marks();", "uiMatchDom(); brdWatch(); fit(); bind(); if (G) marks();")
rep("'ПЕРИОД ' + (g.seg + 1) + ' / 3'", "(uiTrain() ? 'ПОДХОД ' : 'ПЕРИОД ') + (g.seg + 1) + ' / 3'")
rep("nextPuck(T.goalT); if (WH() > H && !g.so && g.seg !== 3 && g.lesson >= 9 && SY() > 600) {", "nextPuck(T.goalT); if (WH() > H && !g.so && g.seg !== 3 && g.lesson >= 9 && SY() > 600 && !uiTrain() && !alone()) {")
rep("if (first && SID(m.id) >= 4) worldAfter(m, r, n, g);", "if (first && SID(m.id) >= 4 && !uiTrain(m)) worldAfter(m, r, n, g);")
rep("      resMore(fxResult(g, r, m) + ", "      resMore(uiPlanQuiet(g, r, m) + fxResult(g, r, m) + ")
# переигровка: решение на льду не меняет сохранённые значения (находка 56)
rep("lines = o.apply() || [], spirit = ", "rp0 = uiRpSnap(d), lines = o.apply() || [], spirit = ")
rep("    chrAdd(o, lines);\n    if (spirit && S.values.length) {", "    chrAdd(o, lines); uiRpBack(rp0, lines);\n    if (spirit && S.values.length) {")
rep("S.dec = S.dec || {}; S.dec[d.mid + ':' + d.key] = o.label; S.di = S.di || {}; S.di[d.key] = i; save();", "if (!rp0) { S.dec = S.dec || {}; S.dec[d.mid + ':' + d.key] = o.label; S.di = S.di || {}; S.di[d.key] = i; } save();")
# тренировка новых путей: трибун нет, значит и рёва после гола нет
rep("function roar(v) { var n = noise(", "function roar(v) { if (G && view === 'play' && uiTrain()) return; var n = noise(")
# плашки и вставки
rep("var c = els.coach; if (!title) { c.hidden = true; return; }", "var c = els.coach; if (!title || uiCoachOff()) { c.hidden = true; return; }")
rep("    var left = Math.max(0, Math.ceil(g.segLen - g.t))", "    uiDrawEnd(g);\n    var left = Math.max(0, Math.ceil(g.segLen - g.t))")
rep("ruleFix(); }", "ruleFix(); uiCardHold(); }")
rep("cx.fillText(tr(hh >= 0.66 ? 'ГОЛОВА КИПИТ' : 'ГОЛОВА ГРЕЕТСЯ'), g.px + 1, hly + 1); cx.fillStyle = hc; cx.fillText(tr(hh >= 0.66 ? 'ГОЛОВА КИПИТ' : 'ГОЛОВА ГРЕЕТСЯ'), g.px, hly);", "cx.fillText(tr(hh >= 0.66 ? 'ГОЛОВА КИПИТ' : 'ГОЛОВА ГРЕЕТСЯ'), uiCx(g.px, 60) + 1, hly + 1); cx.fillStyle = hc; cx.fillText(tr(hh >= 0.66 ? 'ГОЛОВА КИПИТ' : 'ГОЛОВА ГРЕЕТСЯ'), uiCx(g.px, 60), hly);")
# итог матча
rep("var g = G, m = M; cancelAnimationFrame(raf); breathSound(false);", "var g = G, m = M; uiStar3(); cancelAnimationFrame(raf); breathSound(false);")
rep("screen('ИТОГ', '<span class=\"tag' + (win ? '' : ' tag--red') + '\">МАТЧ '", "screen('ИТОГ', '<i class=\"resmark\" hidden></i><span class=\"tag' + (win ? '' : ' tag--red') + '\">МАТЧ '")
rep("'<div class=\"final\">' + r.tops + '<small>ИДЕАЛЬНЫХ БРОСКОВ · РЕКОРД '", "'<div class=\"final\">' + r.tops + '<small>' + uiPl(r.tops, 'ИДЕАЛЬНЫЙ БРОСОК', 'ИДЕАЛЬНЫХ БРОСКА', 'ИДЕАЛЬНЫХ БРОСКОВ').replace(/^[0-9]+ /, '') + ' · РЕКОРД '")
rep("(!win && !m.record ? '<p class=\"line\">' + lossWhy(g, r) + '</p>'", "(!win && !m.record ? '<p class=\"line\">' + (uiPlan(m) ? uiPlanLine(m) : lossWhy(g, r)) + '</p>'")
rep("function ch(k, name, v, who, quote) { if (v > 0 && S.upAt[k] === m.id - 1) return;", "function ch(k, name, v, who, quote) { if (v < 0 && uiPlan(m) && !win) return; if (v > 0 && S.upAt[k] === m.id - 1) return;")
rep("S.last = { id: m.id, d: d, seen: false };", "if (uiPlan(m) && !win) d.push('Трибуны стоят. За такой период не свистят.'); S.last = { id: m.id, d: d, seen: false };")
rep("(foot ? '<div class=\"foot gut\">' + hx(foot) + '</div>' : ''); }", "(foot ? '<div class=\"foot gut\">' + hx(foot) + '</div>' : ''); uiAfterScreen(); }")
# заголовок события и пояснение помещаются в каток: длинный заголовок мельче, пояснение в две строки
rep("cx.font = '14px \"Press Start 2P\", monospace'; cx.fillStyle = OUT; cx.fillText(g.msg, W / 2 + 2, 152); cx.fillStyle = g.msgC; cx.fillText(g.msg, W / 2, 150);", "cx.font = '14px \"Press Start 2P\", monospace'; if (cx.measureText(g.msg).width > W - 8 + 2 * EX) cx.font = '10px \"Press Start 2P\", monospace'; if (typeof u3MsgPlate === 'function') u3MsgPlate(g); cx.fillStyle = OUT; cx.fillText(g.msg, W / 2 + 2, 152); cx.fillStyle = g.msgC; cx.fillText(g.msg, W / 2, 150);")
rep("var sw = Math.min(W - 8, cx.measureText(g.sub).width + 14); R('#181425', W / 2 - sw / 2, 172, sw, 18); cx.fillStyle = '#ffffff'; cx.fillText(g.sub, W / 2, 177, W - 16); if (g.subK) missIcon(g.subK, W / 2 - 9, 196);", "var sbn = uiSub(g.sub); if (g.subK) missIcon(g.subK, W / 2 - 9, 196 + (sbn - 1) * 12);")
# решение без плашек: подсказка про плашки не показывается, кнопки ниже
rep("'<p class=\"note\">Плашки показывают, что изменится. Если выбор окажется по твоему характеру, кнопка «Характер» зарядится.</p>');", "'<p class=\"note\" id=\"decnote\">Плашки показывают, что изменится. Если выбор окажется по твоему характеру, кнопка «Характер» зарядится.</p>'); try { var dn0 = document.getElementById('decnote'); if (dn0 && !document.querySelector('#stage .dch')) dn0.textContent = 'Если выбор окажется по твоему характеру, кнопка «Характер» зарядится.'; } catch (e) {}")
# журнал тестера: русские названия новых событий
rep("      case 'quit': x = 'вышел из матча'; break;", "      case 'quit': x = 'вышел из матча'; break;\n      case 'meteor': x = '«Метеор»: бросает сам' + (r.n ? ', раз за матч: ' + r.n : ''); break;\n      case 'mal_feed': x = 'голевой пас Малому, всего ' + r.feed; break;\n      case 'ls_hear': x = 'урок «Что слышать»: ' + (r.ok ? 'получилось' : 'не вышло'); break;\n      case 'ls_provok': x = 'урок «Провокатор»: ' + (r.ok ? 'не ответил' : 'ответил'); break;\n      case 'ls_task': x = 'урок «Задача вместо счёта»'; break;\n      case 'ls_ghost': x = 'урок «Микрофон»: держал фокус ' + r.sec + ' с'; break;\n      case 'ls_gesture': x = 'урок «Лидер без слов»: ' + (r.ok ? 'получилось' : 'не вышло'); break;\n      case 'ls_dirty': x = 'урок «Чёрная работа»: ' + r.n; break;\n      case 'ls_locker': x = 'перерыв в раздевалке'; break;\n      case 'ls_locker_pick': x = 'перерыв в раздевалке: вариант ' + (r.i + 1); break;\n      case 'round_lost': x = 'раунд плей-офф проигран: история идёт дальше'; break;\n      case 'px_skip': x = 'идёт дальше без победы после поражений подряд: ' + r.n; break;\n      case 'ded_book': x = 'блокнот Деда: записей ' + r.n; break;\n      case 'daily_start': x = 'матч дня начался'; break;\n      case 'nv_open': x = 'вратарь устал: открылся после ' + r.n + ' бросков'; break;", 1)
# «История»: ролики путей (сцены пути Деда добавляет ded-next.js)
rep("    return '<section class=\"panel\"><h2 class=\"h2\">ИСТОРИЯ: ПЕРЕСМОТРИ СЦЕНЫ</h2>' + h + '</section>'; }", "    var rt = S.tips || {}, rl = ''; if (typeof reelGo === 'function') [['reel1', 21, 'СЕМЬ ЛЕТ'], ['reel2', 41, 'ТРИ ГОДА']].forEach(function (q) { if (rt[q[0]]) rl += '<button class=\"btn btn--ghost\" type=\"button\" data-act=\"uireel\" data-m=\"' + q[1] + '\" style=\"margin-bottom:6px\">▶ РОЛИК «' + q[2] + '»</button>'; });\n    if (rl) h += '<p class=\"note\" style=\"margin:10px 0 4px\">РОЛИКИ</p>' + rl;\n    return '<section class=\"panel\"><h2 class=\"h2\">ИСТОРИЯ: ПЕРЕСМОТРИ СЦЕНЫ</h2>' + h + '</section>'; }")
rep("    if (a === 'pro6re') { proPlay(starsScreen); return true; }", "    if (a === 'pro6re') { proPlay(starsScreen); return true; }\n    if (a === 'uireel') { if (typeof reelGo === 'function') reelGo(+el.getAttribute('data-m'), starsScreen); return true; }")
# стили: минимум 11 px для всего, что читают; экран итога без прокрутки; плашка над катком; планшет; телефон набок
rep("</style>", """/* --- UI-FIX --- */
:root { --k: 1; }
html, body { margin: 0; padding: 0; }
.app { height: 100dvh; }
.hud__t { font-size: calc(11px * var(--k)); white-space: normal; line-height: 1.35; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.chip { font-size: calc(11px * var(--k)); }
.h2, .tag, .keys b, .opt b, .node b, .meters span, .more summary, .hstrip, .hpips span, .hbadge, .skhead, .skrec b, .skrow .grow b, .cinebot b, .coach b { font-size: calc(11px * var(--k)); }
.tag { line-height: 1.5; }
.final small { font-size: calc(11px * var(--k)); line-height: 1.6; margin-top: 6px; }
.board { font-size: calc(11px * var(--k)); }
.board > span { display: flex; align-items: center; min-width: 0; white-space: nowrap; }
.board > span:last-child { justify-content: flex-end; }
.board > span.t { display: block; }
.board em { flex: none; font-style: normal; font-family: var(--body); font-size: calc(19px * var(--k) * var(--bf, 1)); line-height: .95; letter-spacing: .03em; white-space: nowrap; text-align: left; }
.board b { position: relative; display: inline-block; min-width: 1ch; flex: none; }
.board b[style*="hidden"]::after { content: '?'; visibility: visible; position: absolute; left: 0; right: 0; top: 0; text-align: center; color: var(--dim); }
.board--tr #sRiv { display: none; }
.board--tr ~ .pace--riv, .board--tr ~ .pacecap span:last-child { visibility: hidden; }
.pacecap { font-family: var(--body); font-size: calc(16px * var(--k)); letter-spacing: .04em; line-height: 1; }
.hrole { font-family: var(--body); font-size: calc(15px * var(--k)); line-height: 1; letter-spacing: .03em; }
.hwho { gap: 3px; }
/* показатель характера: плашка в правом верхнем углу карточки игрока, в строке с прозвищем. Жёлтая и мерцает, пока смену характера не прочитали (то же правило, что у кнопок раздевалки) */
.hwho--chr { position: relative; }
.hwho--chr > .hnick { padding-right: var(--hchr, 96px); min-height: 17px; }
.hchr { position: absolute; right: 2px; top: 0; font-family: var(--body); font-size: calc(15px * var(--k)); line-height: 1; letter-spacing: .03em; white-space: nowrap; padding: 1px 6px 2px; background: #0e0c18; color: #2ce8f5; box-shadow: 0 0 0 2px #2ce8f5; cursor: pointer; }
.hchr--none { color: #8b9bb4; box-shadow: 0 0 0 2px #5a6988; top: -4px; font-size: calc(13px * var(--k)); padding: 0 5px 1px; }
.hwho--chr:has(.hchr--none) > .hnick { padding-right: 108px; }
.hchr--new { background: #fee761; color: #181425; box-shadow: 0 0 0 2px #fee761; animation: hsl 1.2s steps(2, jump-none) infinite; }
@media (prefers-reduced-motion: reduce) { .hchr--new { animation: none; } }
.hcard .hpips span { font-family: var(--body); font-size: calc(14px * var(--k)); letter-spacing: .03em; }
.hs span { font-family: var(--body); font-size: calc(15px * var(--k)); line-height: 1.05; letter-spacing: .03em; padding: 3px 6px; }
.hdoor { padding: 10px 8px 12px; gap: 5px; }
.hdoor span { font-family: var(--body); font-size: calc(16px * var(--k)); line-height: 1.05; letter-spacing: .03em; }
.hdoor[data-replay] { animation: none; }
/* O3: в раздевалке мерцает только подпись кнопки, за которой есть новое непросмотренное; «Играть» выделена цветом, без мерцания */
.hs span { animation: none; }
.hs--new span { animation: hsl 1.2s steps(2, jump-none) infinite; }
.hdoor { animation: none; }
@media (prefers-reduced-motion: reduce) { .hs--new span { animation: none; } }
.hded { align-self: stretch; margin: 3px 3px 9px; background: var(--cyan); color: var(--ink); border: 0; padding: 10px 8px 12px; display: flex; flex-direction: column; align-items: center; gap: 5px; cursor: pointer; box-shadow: inset 0 4px 0 #ffffff, inset 0 -5px 0 #1a9aa5, 0 0 0 3px #0e0c18, 0 6px 0 3px #0e0c18; }
.hded b { font-family: var(--head); font-size: calc(13px * var(--k)); line-height: 1.4; text-align: center; }
.hded span { font-family: var(--body); font-size: calc(16px * var(--k)); line-height: 1.05; letter-spacing: .03em; text-align: center; }
.hrow .btn { font-size: 11px; }
.skbtn, .skbtn:disabled { font-size: 11px !important; min-width: 76px !important; }
.dch { font-size: 11px; height: 24px; }
.scnmini { font-size: 11px; min-height: 40px; color: #ffffff; }
.scnmini--back { font-size: 12px; }
.scnhint { font-size: 11px; }
.cinetop { font-size: 11px; }
.cinebtn { font-size: 11px; color: var(--mist); min-height: 40px; }
button.opt[data-act="choose"]:not(:has(.dch)) { min-height: 52px; justify-content: center; }
.resmore > summary.opt { min-height: 44px; justify-content: center; padding: 8px 12px; }
.resmore .rmc, .resmore[open] .rmo { display: none; } .resmore[open] .rmc { display: inline; } /* круг 12: подробности открыты сразу (просьба владельца), кнопка их сворачивает */
.app:has(.resmark) .stage { padding-block: 10px; }
.app:has(.resmark) .stage__in { gap: 8px; }
.app:has(.resmark) .line { font-size: 23px; }
.app:has(.resmark) .panel { padding: 8px 10px; gap: 5px; }
.app:has(.resmark) .star { grid-template-columns: 24px 1fr; gap: 8px; font-size: 20px; line-height: 1.05; }
.app:has(.resmark) .star i { font-size: 22px; }
.app:has(.resmark) .foot { flex-direction: row; flex-wrap: wrap; align-items: stretch; }
.app:has(.resmark) .foot .btn { flex: 1.2 1 0; width: auto; min-width: 0; padding-inline: 8px; }
.app:has(.resmark) .foot .btn--ghost { flex: 1 1 0; }
.app:has(.resmark) .foot .note { flex: 1 1 100%; font-size: 19px; }
.foot { padding-bottom: max(14px, env(safe-area-inset-bottom, 0px)); }
.foot { flex: none; }
.app { max-height: 100dvh; }
.app:has(.resmark) .foot { gap: 6px; padding-top: 6px; }
.app:has(.resmark) .foot .btn { min-height: 46px; padding-block: 8px; }
.app:has(.resmark) .foot .note { font-size: 17px; line-height: 1.05; }
.stage--scroll::after { content: '▼ ЛИСТАЙ'; position: sticky; bottom: -16px; align-self: stretch; flex: none; height: 26px; margin-bottom: -16px; box-sizing: border-box; font-family: var(--head); font-size: 11px; line-height: 24px; text-align: center; color: var(--yellow); background: var(--ink); border-top: 2px solid var(--slate); z-index: 4; pointer-events: none; visibility: hidden; }
.stage--more::after { visibility: visible; }
.stage--scroll::after { content: none; display: none; }
.uimore { flex: none; height: 24px; box-sizing: border-box; font-family: var(--head); font-size: 11px; line-height: 22px; text-align: center; color: var(--yellow); background: var(--ink); border-top: 2px solid var(--slate); pointer-events: none; }
.uimore[hidden] { display: none; }
.stage--sum { padding-block: 8px; }
.stage--sum .stage__in { gap: 7px; }
.stage--sum .h1 { font-size: 15px; margin: 0; }
.stage--sum .lead { font-size: 21px; line-height: 1.08; }
.stage--sum .panel { padding: 7px 10px; gap: 4px; font-size: 19px; line-height: 1.08; }
.stage--sum .panel p { margin: 0; }
.stage--sum .stats { gap: 2px 10px; font-size: 18px; }
.scntone { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px 12px; padding: 6px 8px; font-size: 18px; line-height: 1.1; color: var(--mist); background: rgba(14,12,24,.9); }
.scntone i { display: inline-block; width: 12px; height: 12px; margin-right: 5px; border: 2px solid #0e0c18; outline: 1px solid var(--slate); vertical-align: -1px; }
.hub.scn .scntone { position: absolute; left: 6px; right: 6px; bottom: 100px; border: 2px solid var(--slate); z-index: 3; pointer-events: none; }
.coach[hidden] { display: none !important; }
.hub:not(.scn) { width: auto; margin-inline: calc(-1 * max(16px, env(safe-area-inset-left, 0px))) calc(-1 * max(16px, env(safe-area-inset-right, 0px))); border-left-width: 0; border-right-width: 0; } /* 12 декабря, владелец: «раздевалка в край телефона, как было раньше». Ширина не зависит от высоты экрана, поля по бокам убраны */
.hub.scn { width: min(100%, calc((100dvh - 100px) / 1.5)); }
.coach--low { top: var(--cmid, 20%); bottom: auto; transform: translateX(-50%); width: min(94%, 420px); }
.coach--low canvas { display: none; }
.coach--low.coach--show { display: block; }
.rinkwrap.cut .coach, .rinkwrap.cut #metbtn, .rinkwrap.cut #metcap { visibility: hidden; }
#uirot { display: none; }
@media (orientation: landscape) and (max-height: 500px) and (min-width: 560px) {
  #uirot { display: flex; position: fixed; inset: 0; z-index: 300; background: var(--ink); flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 24px; text-align: center; }
  #uirot b { font-family: var(--head); font-size: 16px; font-weight: 400; line-height: 1.6; color: var(--yellow); }
  #uirot span { font-size: 24px; color: var(--mist); }
}
@media (max-height: 640px) { .stage:has(.hub) { padding-block: 8px; } .hcard { padding: 5px 10px; } }
@media (min-width: 700px) and (min-height: 860px) {
  :root { --k: 1.25; }
  body { font-size: 27px; }
  .app, .cine { max-width: min(96vw, 68dvh); }
  .h1 { font-size: 21px; } .btn { font-size: 14px; min-height: 60px; } .hnick { font-size: 14px; } .hdoor b { font-size: 19px; } .board b { font-size: 22px; } .board .t { font-size: 15px; }
  .note { font-size: 30px; } .lead { font-size: 36px; } .line { font-size: 34px; } .card { font-size: 27px; } .coach p, .coach--low p { font-size: 24px; } .opt .dots { font-size: 23px; }
  .dch, .scnmini, .scnhint, .cinetop, .cinebtn, .hrow .btn { font-size: 13px; } .stats b { font-size: 14px; }
}
</style>""")

# третий круг правок (ui3-next.js): места надписей на льду, стрелка «ТЫ», значок вратаря, кнопка «ФИНТ» над джойстиком
rep("  function runMatch(id) {", open(_os.path.dirname(_os.path.abspath(__file__)) + '/ui3-next.js', encoding='utf-8').read() + "  function runMatch(id) {")
rep("    recFrame(G);", "    recFrame(G); u3Begin(G);")
rep("    uiDrawEnd(g);\n    var left = Math.max(0, Math.ceil(g.segLen - g.t))", "    u3So(g); uiDrawEnd(g);\n    var left = Math.max(0, Math.ceil(g.segLen - g.t))")
rep("rp0 = uiRpSnap(d), lines = o.apply() || [], spirit = ", "rp0 = uiRpSnap(d), u3ch = u3Chips(o), lines = o.apply() || [], spirit = ")
rep("'<span class=\"tag\">ТЫ ВЫБРАЛ</span><h1 class=\"h1\">' + o.label + '</h1>' + lines.map(function (l) { return '<p class=\"line\">' + l + '</p>'; }).join(''),", "'<span class=\"tag\">ТЫ ВЫБРАЛ</span><h1 class=\"h1\">' + o.label + '</h1>' + u3ch + (lines.length ? '<section class=\"panel\"><h2 class=\"h2\">ЧТО ИЗМЕНИЛОСЬ</h2>' + lines.map(function (l) { return '<p class=\"line\">' + l + '</p>'; }).join('') + '</section>' : ''),")
rep("if (g.msgT > 0 && g.pause <= 0 && !g.dk && !g.cn) { cx.font = '14px", "if (g.msgT > 0 && g.pause <= 0 && !g.dk && !g.cn) { cx.save(); cx.translate(0, U3DY); cx.font = '14px")
rep("missIcon(g.subK, W / 2 - 9, 196 + (sbn - 1) * 12); } }", "missIcon(g.subK, W / 2 - 9, 196 + (sbn - 1) * 12); } cx.restore(); cx.textAlign = 'center'; }")
rep("if (hh >= 0.33) { cx.font = '8px \"Press Start 2P\", monospace'; cx.textAlign = 'center'; var hly = hy0 - 13; if (g.mate && !g.so && Math.abs(g.px - g.mate.x) < 96 && hly > g.mate.y + 16 && hly < g.mate.y + 52) hly = -99; cx.fillStyle = OUT; cx.fillText(tr(hh >= 0.66 ? 'ГОЛОВА КИПИТ' : 'ГОЛОВА ГРЕЕТСЯ'), uiCx(g.px, 60) + 1, hly + 1); cx.fillStyle = hc; cx.fillText(tr(hh >= 0.66 ? 'ГОЛОВА КИПИТ' : 'ГОЛОВА ГРЕЕТСЯ'), uiCx(g.px, 60), hly); cx.textAlign = 'left'; } }", "if (hh >= 0.33) u3Head(g, tr(hh >= 0.66 ? 'ГОЛОВА КИПИТ' : 'ГОЛОВА ГРЕЕТСЯ'), hy0 - 15, hc); }")
rep("    if (g.grace > 0) { cx.strokeStyle", "    u3You(g, jy);\n    if (g.grace > 0) { cx.strokeStyle")
rep("    g.defs.forEach(function (d) { skater(img('defender.png')", "    u3Gk(g);\n    g.defs.forEach(function (d) { skater(img('defender.png')")
rep("if (SID(M.id) <= 12 && !(g.play && g.puck.s === 'ready')) { cx.font = '8px \"Press Start 2P\", monospace'; cx.textAlign = 'center'; var mtn = tr(g.daily && g.daily.ded ? 'ПАРТНЁР' : 'ШТАНГА'), mtw = cx.measureText(mtn).width + 8; cx.globalAlpha = 0.85; R(OUT, g.mate.x - mtw / 2, g.mate.y + 28, mtw, 12); cx.globalAlpha = 1; cx.fillStyle = '#2ce8f5'; cx.fillText(mtn, g.mate.x, g.mate.y + 30);", "if (SID(M.id) <= 12 && !(g.play && g.puck.s === 'ready') && !u3Card(g)) { cx.font = u3F(10); cx.textAlign = 'center'; var mtn = tr(g.daily && g.daily.ded ? 'ПАРТНЁР' : 'ШТАНГА'), mtw = cx.measureText(mtn).width + 8; cx.globalAlpha = 0.85; R(OUT, g.mate.x - mtw / 2, g.mate.y + 28, mtw, 14); cx.globalAlpha = 1; cx.fillStyle = '#2ce8f5'; cx.fillText(mtn, g.mate.x, g.mate.y + 30);")
rep("cx.beginPath(); cx.arc(PL.ox, PL.oy, 22, 0, 6.3); cx.stroke(); var lx = PL.x - PL.ox, ly = PL.y - PL.oy, ll = Math.hypot(lx, ly) || 1, lk = Math.min(1, 22 / ll); cx.fillStyle = 'rgba(0,153,219,.8)'; cx.beginPath(); cx.arc(PL.ox + lx * lk, PL.oy + ly * lk, 8, 0, 6.3); cx.fill(); }", "var jo = fx4Joy(PL.ox, PL.oy); cx.beginPath(); cx.arc(jo[0], jo[1], 22, 0, 6.3); cx.stroke(); var lx = PL.x - PL.ox, ly = PL.y - PL.oy, ll = Math.hypot(lx, ly) || 1, lk = Math.min(1, 22 / ll); cx.fillStyle = 'rgba(0,153,219,.8)'; cx.beginPath(); cx.arc(jo[0] + lx * lk, jo[1] + ly * lk, 8, 0, 6.3); cx.fill(); }")
rep("cx.font = '8px \"Press Start 2P\", monospace'; cx.textAlign = 'center'; var hy = g.strip ? 372 : 444; R('rgba(24,20,37,.82)', 8 - EX, hy, W - 16 + 2 * EX, 18); cx.fillStyle = '#2ce8f5'; cx.fillText('ХАРАКТЕР: ' + shortOf(hv), W / 2, hy + 5, W - 24); }", "cx.textAlign = 'center'; var hy = g.strip ? 370 : 444, hvt = shortOf(hv); R('rgba(24,20,37,.92)', 8 - EX, hy, W - 16 + 2 * EX, 25); cx.font = u3F(8); cx.fillStyle = '#c0cbdc'; cx.fillText(tr('ЗАДАНИЕ ДЛЯ ХАРАКТЕРА:'), W / 2, hy + 3); u3Font(hvt, W - 24 + 2 * EX); cx.fillStyle = '#2ce8f5'; cx.fillText(hvt, W / 2, hy + 13, W - 24 + 2 * EX); cx.textAlign = 'left'; }")
rep("{ cx.font = '8px \"Press Start 2P\", monospace'; cx.textAlign = 'center'; var ndt = tr('ГОЛОВА КИПИТ: ЖМИ «ХАРАКТЕР»'), ndw = cx.measureText(ndt).width + 14; R(OUT, W / 2 - ndw / 2 - 2, 70, ndw + 4, 20); R(Math.floor(g.T * 4) % 2 ? '#2ce8f5' : '#ffffff', W / 2 - ndw / 2, 72, ndw, 16); cx.fillStyle = '#181425'; cx.fillText(ndt, W / 2, 76); }", "u3Hint('nudge', tr('ГОЛОВА КИПИТ: ЖМИ «ХАРАКТЕР»'), Math.floor(g.T * 4) % 2 ? '#2ce8f5' : '#ffffff', '#181425');")
rep("cx.font = '8px \"Press Start 2P\", monospace'; cx.textAlign = 'center'; var dww = cx.measureText(dtx).width + 16; R(OUT, W / 2 - dww / 2 - 2, 60, dww + 4, 22); R('#fee761', W / 2 - dww / 2, 62, dww, 18); cx.fillStyle = OUT; cx.fillText(dtx, W / 2, 68); cx.textAlign = 'left'; }", "u3Say(g, dtx); }")
# O11: решение сразу после сцены или перед матчем рисуется в рамке сцены (scnDec, scnDecided в scenes-next.js); на льду прежний экран
rep("    view = 'decide';\n    screen('РЕШЕНИЕ', '<span class=\"tag tag--red\">'", "    view = 'decide'; if (scnDec(q, opts, tag)) return;\n    screen('РЕШЕНИЕ', '<span class=\"tag tag--red\">'")
rep("    view = 'decided';\n    screen('РЕШЕНИЕ', '<span class=\"tag\">ТЫ ВЫБРАЛ</span>", "    view = 'decided'; if (scnDecided(o, u3ch, lines)) { D.after = function () { d.cb(i, !!spirit); }; return; }\n    screen('РЕШЕНИЕ', '<span class=\"tag\">ТЫ ВЫБРАЛ</span>")
rep("</style>", ".cine--dec .cinepic { min-height: 110px; }\n.cinedec { flex: 0 1 auto; max-height: 70%; overflow-y: auto; background: #000; padding: 8px 10px calc(10px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 6px; }\n.cineq { font-family: var(--body); font-size: calc(21px * var(--k, 1)); line-height: 1.1; color: #fff; margin: 0 0 2px; border-left: 4px solid var(--yellow); padding-left: 8px; }\n.cineq--me { color: var(--yellow); }\n.cinedec .opt { margin: 0; padding: 7px 9px; min-height: 0; }\n.cinedec .panel { margin: 0; padding: 8px 10px; }\n.cinedec .btn { margin-top: 2px; }\n</style>")
# ===== Круг 6: сюжет видит лёд (V55, V56, V96). Стоит до NO_P23: попадает в обе сборки =====
# V55: шкала на нуле, которая ни разу не поднималась (новый профиль), не описывается как наказание. S.wmx помнит, до скольки шкала доходила
fin("  function worldLines() {", "  function worldNew(k) { var mx = S.wmx || (S.wmx = {}); if ((S[k] || 0) > (mx[k] || 0)) mx[k] = S[k] || 0; return !(S[k] || 0) && !mx[k]; }\n  function worldLines() { worldNew('trust'); worldNew('room'); worldNew('rep');")
fin("!S.trust ? 'в концовке тренер меняет тебя раньше'", "!S.trust ? (worldNew('trust') ? 'тренер к тебе ещё присматривается, смена обычная' : 'в концовке тренер меняет тебя раньше')")
fin("!S.room ? 'пас запаздывает'", "!S.room ? (worldNew('room') ? 'партнёры к тебе ещё привыкают, пас идёт чуть медленнее' : 'пас запаздывает')")
fin("!(S.rep || 0) ? 'трибуны молчат даже после твоего гола'", "!(S.rep || 0) ? (worldNew('rep') ? 'трибуны пока присматриваются' : 'трибуны молчат даже после твоего гола')")
fin("if (nv !== o) { S[k] = nv; if (v > 0) S.upAt[k] = m.id;", "if (nv !== o) { worldNew(k); S[k] = nv; worldNew(k); if (v > 0) S.upAt[k] = m.id;")
# V56: за перехваченные пасы раздевалка не упрекает, если голевых передач героя больше, чем перехватов
fin("if (ran >= 2) ch('room', 'Раздевалка', -1,", "if (ran >= 2 && (g.asst || 0) <= ran && !(r.you - r.riv >= 5)) ch('room', 'Раздевалка', -1,")
# V96: после поражения тренер хвалит за голову другими словами, без «концовка твоя»
fin("'Голова холодная, задание выполнил. Концовка твоя.'", "(win ? 'Голова холодная, задание выполнил. Концовка твоя.' : 'Счёт не наш. Но голова была холодная, и задание ты выполнил. Так и держи.')")
# NO_P23=1: сборка для выкладки без путей 2 и 3 (всё ниже пропускается)
if _os.environ.get('NO_P23'):
    open(p,'w',encoding='utf-8').write(s); raise SystemExit
fin("  story912();\n  home();", "  story912();\n" + open(_os.path.dirname(_os.path.abspath(__file__)) + '/paths-next.js', encoding='utf-8').read() + open(_os.path.dirname(_os.path.abspath(__file__)) + '/scenes23-next.js', encoding='utf-8').read() + open(_os.path.dirname(_os.path.abspath(__file__)) + '/p3-next.js', encoding='utf-8').read() + "  pxHomeFix();\n  home();")
fin("var LIMIT = S.allm ? 99 : 20;", "var LIMIT = S.allm ? 99 : 60;")
# круг 11: комикс «Последняя атака» после матча 60 убран, атака идёт на льду (p3-next.js, laStart)
fin("    if (scnWant(id + 'c')) return playScene(id + 'c', function () { after(id); });", "    if (scnWant(id + 'c')) return playScene(id + 'c', function () { after(id); });\n    if (scnWant(id + 'd')) return playScene(id + 'd', function () { after(id); });")
fin("    if (id === 1 && proWant()) return proPlay(function () { runMatch(1); });", "    if (reelWant(id)) return reelGo(id, function () { runMatch(id); });\n    if (id === 1 && proWant()) return proPlay(function () { runMatch(1); });")
fin("window.__seasonLimit = LIMIT", "window.__seasonLimit = 20")
fin("matchTips(); mirStart(G); fx3Start(G); run(); }", "pxStart(G, id); matchTips(); mirStart(G); fx3Start(G); run(); }")
fin("  function after(id) {\n    pick = {};", "  function after(id) {\n    pick = {}; pxHomeFix();\n    if (id > 20 && !S.done[id] && !SIM) return pxRetry(id);")
fin("    if (scnWant(id + 'c')) return playScene(id + 'c', function () { after(id); });", "    if (pxPost(id)) return;\n    if (scnWant(id + 'c')) return playScene(id + 'c', function () { after(id); });")
fin("    if (MATCHES[id - 1].pathEnd === true && !S.path1) return pathEndNew();\n", "    if (MATCHES[id - 1].pathEnd === true && !S.path1) return pathEndNew();\n    if (pxAfter(id)) return;\n    if (uiNextA(id)) return;\n    if (pxEnd(id)) return;\n")
fin("se.over = se.w >= m.series || se.l >= m.series;", "se.over = se.w >= (m.seriesW || m.series) || se.l >= m.series;")
assert s.count("(se ? se.w >= m.series : r.you > r.riv)") == 2
s = s.replace("(se ? se.w >= m.series : r.you > r.riv)", "(se ? se.w >= (m.seriesW || m.series) : r.you > r.riv)")
fin("var first = !S.done[m.id] && !serOpen;", "var mwF = false; if (m.mustWin && !SIM && !S.done[m.id] && !serOpen && !(se ? se.w >= (m.seriesW || m.series) : r.you > r.riv)) { serOpen = true; mwF = true; } var first = !S.done[m.id] && !serOpen;")
fin("'Серия идёт до ' + m.series + ' побед.'", "(m.seriesW ? 'Нужны победы подряд: ' + (m.seriesW - (m.seriesStart || [0, 0])[0]) + '.' : 'Серия идёт до ' + m.series + ' побед.')")
fin("if (g.coreUsed && g.deedC < (SK('char') >= 2 ? 1 : 2)) {", "if (g.deedC < (g.coreUsed ? (SK('char') >= 2 ? 1 : 2) : 1) + pxDim()) {")
# V34: черта, которая зарядила «Характер», в зеркале тусклая: игра говорит об этом сама, а не объявляет её просто «твоей»
V34A = "if (g.msgT > 0.3) g.sub = 'ХАРАКТЕР ГОТОВ: ' + q.toUpperCase(); else say('ХАРАКТЕР ГОТОВ', '#2ce8f5', 1.8, q.toUpperCase());"
fin(V34A, "var qd = pxDimV(q) ? ': ТУСКЛАЯ, НО ТВОЯ' : ''; if (g.msgT > 0.3) g.sub = qd ? q.toUpperCase() + qd : 'ХАРАКТЕР ГОТОВ: ' + q.toUpperCase(); else say('ХАРАКТЕР ГОТОВ', '#2ce8f5', 1.8, q.toUpperCase() + qd);")
V34B = "lines.push('Характер готов: ты сыграл по-своему. Твоя черта: «' + spirit + '»');"
assert s.count(V34B) >= 1
fin(V34B, "lines.push('Характер готов: ты сыграл по-своему. Твоя черта: «' + spirit + '»' + (pxDimV(spirit, d.mid) ? '. В зеркале она пока тусклая, но всё ещё твоя' : ''));")
fin("  function bark(who, list) { var g = G;", "  function bark(who, list) { var g = G; if (M) who = pxWho(M.id, who);")
fin("function ch(k, name, v, who, quote) {", "function ch(k, name, v, who, quote) { who = pxWho(m.id, who);")
fin("      if (m.id > LIMIT && !POOLOPEN[m.id]) return;", "      if (m.id > LIMIT && !POOLOPEN[m.id]) return;\n      if (!S.allm && ((m.id > 20 && !S.done[20]) || (m.id > 40 && !S.done[40]))) return;\n      if (m.id === 21) h += '<span class=\"tag tag--red\">ПУТЬ 2 · ГЕРОЙ</span>';\n      if (m.id === 41) h += '<span class=\"tag tag--red\">ПУТЬ 3 · ЛЕГЕНДА</span>';")
fin("      if (SID(m.id) === 22) h +=", "      if (false) h +=")
fin("      if (SID(m.id) === 28) h +=", "      if (false) h +=")
# (круг 8, V148: список истории теперь сам идёт по всем готовым матчам, текущий путь первым: extras-next.js storyHtml)
fin("<p>В телефоне одно слово: «Обмен». Второй путь начнётся в команде, где играет Принц. Он ещё в работе.</p>", "<p>Дальше семь лет пролетят за минуту. Тебя ждёт «Звезда Столицы».</p>")
fin("<span class=\"hnick\">МАЛОЙ</span>", "<span class=\"hnick\">' + pxNick() + '</span>")
fin("      default: x = r.e;", "      case 'glory': x = 'слава: ' + r.v + ' из 5' + (r.why ? ' (' + r.why + ')' : ''); break;\n      case 'gift': x = 'подарок славы № ' + r.n; break;\n      default: x = r.e;")
assert s.count("<span class=\"tag\">ДЕД ПРЕДЛАГАЕТ</span>") == 2
s = s.replace("<span class=\"tag\">ДЕД ПРЕДЛАГАЕТ</span>", "<span class=\"tag\">' + pxWho(of.id, 'ДЕД') + ' ПРЕДЛАГАЕТ</span>")
fin("(serOpen ? '<button class=\"btn\" type=\"button\" data-act=\"go\"", "(serOpen && !mwF ? '<button class=\"btn\" type=\"button\" data-act=\"go\"")
fin("<p class=\"note\">Уговор с Дедом:", "<p class=\"note\">Уговор с ' + ({ 'Дед': 'Дедом', 'Шеф': 'Шефом', 'Батя': 'Батей' })[pxWho(typeof pxNx === 'function' ? pxNx() : next() || 60, 'Дед')] + ':")
# доверие Малого (путь 3): голова партнёра на льду, плашка в решениях, подсказка перед матчем
fin("if (M.mateHead) g.mheat = Math.min(1, g.mheat + 0.4);", "if (M.mateHead) g.mheat = Math.min(1, g.mheat + 0.4 * pxMateK());")
fin("f: S.form == null ? 1 : S.form, h: G", "f: S.form == null ? 1 : S.form, ml: (S.p3 || {}).mal || 0, h: G")
fin("(M.once ? 'ОДИН ШАНС: этот матч нельзя переиграть. ' : '') + M.about]", "(M.once ? 'ОДИН ШАНС: этот матч нельзя переиграть. ' : '') + M.about + pxAbout()]")
# своя механика пути 3 (p3-next.js): кнопка «Метеор», рост Малого, финальный вратарь
fin("var sure = top && !S.firstTop && !SIM; if (sure) { S.firstTop = true; save(); ang = Math.atan2((g.gx + GW / 2 < 160 ? 192 : 128) - s[0], s[1] - GOAL_Y); }", "var sure = top && !S.firstTop && !SIM; if (sure) { S.firstTop = true; save(); ang = Math.atan2((g.gx + GW / 2 < 160 ? 192 : 128) - s[0], s[1] - GOAL_Y); } g.malSelf = 0; if (!sure && !slap && p3Shot(g)) { sure = true; ang = Math.atan2((g.gx + GW / 2 < 160 ? 192 : 128) - s[0], s[1] - GOAL_Y); }")
fin("sure: sure, open: openNow,", "sure: sure, hotS: !sure && p3Cold(g), open: openNow,")
fin("goal = pl.pgk ? pl.pgk === 'me' && pl.pgt > T.gk20[2] : Math.random() < 0.5,", "goal = (pl.pgk ? pl.pgk === 'me' && pl.pgt > T.gk20[2] : Math.random() < 0.5) || p3MalGoal(),")
fin("return playSet().length > 0 && !!G && G.lesson >= 9 && !G.so && WH() > H;", "return playSet().length > 0 && !!G && G.lesson >= 9 && !G.so && WH() > H && !p3NoPlay();")
fin("saved = !g.empty && !p.sure && !p.open && Math.abs(", "saved = !g.empty && !p.sure && (!!p.hotS || !p.open && Math.abs(")
fin("(p.big ? 18 : 0);\n        if (p.dkS", "(p.big ? 18 : 0));\n        if (p.dkS")
fin("else if (saved && inNet) miss('СЕЙВ', ", "else if (saved && inNet) miss('СЕЙВ', p.hotS ? 'ЭТОГО ВРАТАРЯ ПРОБИВАЕТ ТОЛЬКО ХОЛОДНАЯ ГОЛОВА: СНАЧАЛА ФОКУС' : ")
fin("if (p.assist) say('ГОЛЕВОЙ ПАС!', '#2ce8f5', 1.6, 'ВРАТАРЬ БЫЛ НА ТЕБЕ. ТЫ ОТДАЛ');", "if (p3GoalSay(g, p)) { } else if (p.assist) say('ГОЛЕВОЙ ПАС!', '#2ce8f5', 1.6, 'ВРАТАРЬ БЫЛ НА ТЕБЕ. ТЫ ОТДАЛ');")
fin("<div class=\"coach\" id=\"coach\" hidden></div></div>';", "<div class=\"coach\" id=\"coach\" hidden></div>' + p3Btn() + '</div>';")
fin("M.about + pxAbout()", "M.about + pxAbout() + p3About()")
fin("if (dedAct(a, el) || netAct(a, el)", "if (p3Act(a) || dedAct(a, el) || netAct(a, el)")
# третий круг: после урока одна строка «зачем это было» (lessons-next.js)
fin("'<section class=\"panel panel--hot\"><h2 class=\"h2\">ЗВЁЗДЫ ДАЮТ ЗА ГОЛОВУ, А НЕ ЗА СЧЁТ</h2>' +", "lsWhy(m) + '<section class=\"panel panel--hot\"><h2 class=\"h2\">ЗВЁЗДЫ ДАЮТ ЗА ГОЛОВУ, А НЕ ЗА СЧЁТ</h2>' +")
# ===== круг 5 (eng5): правки по готовому тексту =====
# T11: гол партнёра с паса героя в журнале не выдаётся за гол героя
fin("      case 'goal': x = 'ГОЛ' + (", "      case 'goal': x = r.mate ? 'ГОЛ ПАРТНЁРА с твоего паса' : 'ГОЛ' + (")
# V110: «соперник завёлся» читался как голы соперника
fin("СОПЕРНИК ЗАВЁЛСЯ", "ТЕБЯ ВЗЯЛИ ПОД ОПЕКУ")
fin("'ТРИ ГОЛА ПОДРЯД: ЛИЧНЫЙ ЗАЩИТНИК, ДАВЛЕНИЕ ВТРОЕ'", "'ТЫ ЗАБИЛ ТРИ ПОДРЯД: ЛИЧНЫЙ ЗАЩИТНИК, ДАВЛЕНИЕ ВТРОЕ'")
# T12: экран-список после перерисовки не прыгает в начало (общая функция screen)
fin("function screen(title, body, foot) { app.innerHTML = ", "var SCRK = '';\n  function screen(title, body, foot) { var scS = null, scY = 0, scK = title + '|' + view + '|' + String(body).slice(0, 40).replace(/[0-9]+/g, ''); try { scS = document.getElementById('stage'); scY = scS && scK === SCRK && !{ review: 1, film: 1, scene: 1, world: 1, decide: 1, decided: 1, result: 1, quit: 1 }[view] ? scS.scrollTop : 0; } catch (e) {} SCRK = scK; app.innerHTML = ")
fin(" + hx(foot) + '</div>' : ''); uiAfterScreen(); }", " + hx(foot) + '</div>' : ''); uiAfterScreen(); if (scY > 0) try { scS = document.getElementById('stage'); if (scS) scS.scrollTop = scY; } catch (e) {} }")
# T16: в паузе строки «Финт» и «Празднование» (функции pz* в engine-next.js), журнал
fin("    if (a === 'quitno') { rebuildMatchDom(); return run(); }", "    if (a === 'quitno') { rebuildMatchDom(); return run(); }\n    if (a === 'pzlist') return pzList(el.getAttribute('data-k'));\n    if (a === 'pzback') { view = 'quit'; return quit(); }\n    if (a === 'pzset') { pzSet(el.getAttribute('data-k'), el.getAttribute('data-v')); view = 'quit'; return quit(); }\n    if (a === 'pztgl') return pzTgl(el.getAttribute('data-k'));")
fin("      default: x = r.e;", "      case 'pause_set': x = 'в паузе сменил ' + (r.k === 'deke' ? 'финт' : 'празднование') + ': ' + r.v; break;\n      default: x = r.e;")
# T17: вратарь у ближней штанги берёт всё, кроме дальнего угла; причина сейва написана
fin("        if (p.dkS && !g.empty) saved = true;", "        if (p.dkS && !g.empty) saved = true; if (!SIM && g.wrapT > 0 && !g.empty && !g.so && !p.sure && !p.deke && !p.assist && inNet && (g.wrapS < 0 ? p.x < (NET_L + NET_R) / 2 : p.x > (NET_L + NET_R) / 2)) { saved = true; p.wrapS = 1; }")
fin("else if (saved && inNet) miss('СЕЙВ', p.hotS ?", "else if (saved && inNet) miss('СЕЙВ', p.wrapS ? 'ВРАТАРЬ ДЕРЖАЛ БЛИЖНЮЮ ШТАНГУ: ОТКРЫТ БЫЛ ДАЛЬНИЙ УГОЛ' : p.hotS ?")
# V71 и T8: карточка буллитов без предсказания, с правилом «только вперёд»
fin("'Один бросок, одна попытка. Твой вратарь пропустит две из трёх: тебе нужны все три или серия пойдёт дальше.'", "'Три попытки у тебя, три у соперника, бросаете по очереди. У кого голов больше, тот и взял матч. Едешь только вперёд и в стороны. Встанешь надолго: попытка сгорит.'")
fin("'По три попытки. Твой вратарь пропустит первую и возьмёт две следующие. Забей больше одной.'", "'По три попытки, бросаете по очереди. У кого голов больше, тот и победил. Едешь только вперёд и в стороны. Встанешь надолго: попытка сгорит.'")
# V40 (просьба story5): вратарь «Зеркало» теперь «Двойник»; «зеркало» остаётся словом про черты героя.
# Замены мягкие (без assert): часть строк живёт в чужих модулях и может поменяться
for _a, _b in [("rival: 'Зеркало'", "rival: 'Двойник'"), ("name: 'Зеркало'", "name: 'Двойник'"), ("'Утёс', 'Зеркало',", "'Утёс', 'Двойник',"), ("m11.rival = 'Зеркало'", "m11.rival = 'Двойник'"),
               ("Вратарь «Зеркало»", "Вратарь «Двойник»"), ("ВРАТАРЬ-ЗЕРКАЛО", "ВРАТАРЬ-ДВОЙНИК"), ("ЗЕРКАЛО ЧИТАЕТ ЩЕЛЧОК", "ДВОЙНИК ЧИТАЕТ ЩЕЛЧОК"), ("'«Зеркало» медленнее", "'«Двойник» медленнее"),
               ("['Зеркало', 'The Mirror']", "['Зеркало', 'The Mirror'], ['Двойник', 'The Double']"), ("['ЗЕРКАЛО', 'THE MIRROR']", "['ЗЕРКАЛО', 'THE MIRROR'], ['ДВОЙНИК', 'THE DOUBLE']")]:
    s = s.replace(_a, _b)
# T11/T17: журнал: «попросил шайбу обратно» (раньше читалось как пас героя партнёру)
fin("': вернул пас партнёру'", "': попросил шайбу обратно' + (r.rim ? ', пас вдоль борта за ворота' : '')")
# O2: подписи зон (вратарь, «ТЫ», «ГОЛОВА ГРЕЕТСЯ») последним проходом кадра
fin("    u3So(g); uiDrawEnd(g);", "    u3Flush(g); u3So(g); uiDrawEnd(g);")
# подпись причины под заголовком события: не мельче 10 px, до трёх строк
fin("if (ls.length > 2) { cx.font = '8px \"Press Start 2P\", monospace'; lh = 12; ls = uiLines(t, W - 28 + 2 * EX); } if (ls.length > 2) ls = [ls[0], ls.slice(1).join(' ')];", "if (ls.length > 3) ls = [ls[0], ls[1], ls.slice(2).join(' ')];")
# O4: один во дворе или на тренировке: скамейка молчит
fin("who = uiWho(who); if (!who) return; g.bark = { who: who,", "who = uiWho(who); if (!who || alone()) return; g.bark = { who: who,")
# ===== Круг 8 (находки с видео) =====
# V83: темнота туннеля рисуется раньше кнопок, реплик и полосы задания
fin("    if (!SIM) { fxDraw(g); fx2Draw(g); fx3Draw(g); fx4Draw(g); }", "    if (!SIM && g.pause <= 0 && typeof lsTunnel === 'function') lsTunnel(g);\n    if (!SIM) { fxDraw(g); fx2Draw(g); fx3Draw(g); fx4Draw(g); }")
# V26: прозвище на полосе трибун одно: при скандировании прыгает плакат, центральная табличка рисуется только там, где плаката нет
fin("    fxBanners(g);\n    if (g.chant > 0) { var cn = nickNow()", "    fxBanners(g);\n    if (g.chant > 0 && !(typeof fxNickOn === 'function' && fxNickOn())) { var cn = nickNow()")
# V45: серая плашка «шкалы на месте»
fin("</style>", ".dch--mute { color: #8b9bb4; border-color: #5a6988; }\n</style>")
# ===== Версия 96 =====
# короткий код переноса (fx5-next.js: shMake, codeTry): крупные 6 знаков
fin("</style>", ".shc { font-size: 26px; letter-spacing: .25em; color: var(--yellow); padding: 6px 0 2px; user-select: text; -webkit-user-select: text; }\n</style>")
# копирование длинного кода на экране прогресса: своя подпись вместо «Записей: N»
fin("msg.textContent = 'Скопировано. Записей: ' + LOG.length;", "msg.textContent = view === 'savecode' ? 'Скопировано. Telegram режет длинный код, пересылай файлом или почтой.' : 'Скопировано. Записей: ' + LOG.length;")
# облако: состояние записи (CLST) видно в коде журнала «CE…» и в настройках; ошибки больше не глотаются молча
fin("  var CL = null, clReady = false,", "  var CLST = 'n', CL = null, clReady = false,")
fin("  function cloudSave() {", "  function cloudErr(e) { CLST = 'e:' + String((e && (e.code || e.name)) || 'x').replace(/[^A-Za-z0-9_]/g, '').slice(0, 24); }\n  function cloudSave() {")
fin("}) }).catch(function () {}).then(function () { clBusy = false; if (clDirty) cloudSave(); }); }", "}) }).then(function () { CLST = 'ok'; }, function (e) { cloudErr(e); if (/unavailable|resource_exhausted|timeout/.test(CLST)) setTimeout(function () { clDirty = true; cloudSave(); }, 30000); }).then(function () { clBusy = false; if (clDirty) cloudSave(); }); }")
fin("}).catch(function () {}).then(function () { lgBusy = false;", "}).catch(cloudErr).then(function () { lgBusy = false;")
fin("window.claude.use('db').then(function (db) { if (!db) return; CL = db; return db.doc('season/s3-' + DEV).get()", "window.claude.use('db').then(function (db) { if (!db) { CLST = '0'; return; } CL = db; CLST = 'w'; return db.doc('season/s3-' + DEV).get()")
fin("if ((S.ts || 0) > ((d && d.ts) || 0)) cloudSave(); cloudLog(); }); }).catch(function () {}); } catch (e) {}", "if ((S.ts || 0) > ((d && d.ts) || 0)) cloudSave(); cloudLog(); }); }).catch(function (e) { cloudErr(e); if (CL && !clReady) { clReady = true; cloudSave(); cloudLog(); } }); } catch (e) {}")
# главный экран (11 декабря, команда владельца): «Настройки» в шапке рядом со «Звук»; столбик слева под чемоданчиком; доска таблицы без подписи
fin("'</span><button class=\"chip\" data-act=\"sound\" type=\"button\" aria-pressed=\"'", "'</span>' + (view === 'home' ? '<button class=\"chip chip--set\" data-act=\"settings\" type=\"button\">НАСТРОЙКИ</button>' : '') + '<button class=\"chip\" data-act=\"sound\" type=\"button\" aria-pressed=\"'")
fin("</style>", """.chip--set { color: var(--white); border-color: var(--white); }
.hcol { position: absolute; left: 3.75%; top: 49%; display: flex; flex-direction: column; align-items: stretch; gap: 7px; }
.hcol .hs { position: static; display: block; text-align: center; }
.hcol .hs span { display: block; transform: none; }
.hs--bare span { display: none; }
.hs--bare { animation: hsb 2.4s ease-in-out infinite; }
.hs--bare:hover, .hs--bare:focus-visible { animation: none; box-shadow: inset 0 0 0 3px #2ce8f5; }
.hs--bare:active { box-shadow: inset 0 0 0 3px #2ce8f5; background: rgba(44,232,245,.14); }
@keyframes hsb { 50% { box-shadow: inset 0 0 0 2px rgba(44,232,245,.45); } }
@media (prefers-reduced-motion: reduce) { .hs--bare { animation: none; } }
</style>""")
# ONLY_P2=1: сборка для тестеров с путём 2, без пути 3 и пути Деда
# ONLY_P3=1 (11 декабря, команда владельца «открой путь 3 для тестировщиков»): пути 1–3, без пути Деда, наборы пути 2 на месте
if _os.environ.get('ONLY_P2') or _os.environ.get('ONLY_P3'):
    if _os.environ.get('ONLY_P2'): fin("var LIMIT = S.allm ? 99 : 60;", "var LIMIT = S.allm ? 99 : 40;")
    fin("function dedOpen() { return MATCHES.length > 40 && !!(S.path3 || S.allm); }", "function dedOpen() { return false; }")
    # наборы пути 2 для тестеров: четыре по пять матчей и весь путь целиком (данные и логика в fx6-next.js)
    fin("var TP2 = false,", "var TP2 = true,")
    # V12: после последнего открытого матча строка честная
    fin("Все готовые матчи пройдены. Продолжение в работе.", ("Путь 2" if _os.environ.get('ONLY_P2') else "Путь 3") + " пройден. Продолжение в работе.")
open(p,'w',encoding='utf-8').write(s)
