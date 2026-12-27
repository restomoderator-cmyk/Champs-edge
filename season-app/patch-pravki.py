# Правки по разбору тестов 19-26 декабря, части 2 и 3 (27 декабря 2026): модуль pravki-next.js и места, куда он встаёт.
# Запускается из build_next.py после patch-dive.py и до patch-en.py. Номера находок: docs/razbor-testov-19-26dec.md.
# Сборка без этих правок: SEASON_PRAVKI=0 python3 build_next.py.
import os as _os
p = 'mvp2.html'; s = open(p, encoding='utf-8').read()
def fin(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:90]); s = s.replace(a, b)
_d = _os.path.dirname(_os.path.abspath(__file__))
if _os.environ.get('SEASON_PRAVKI', '1') != '0' and _os.environ.get('SEASON_DIVE', '1') != '0':
    _m = open(_d + '/pravki-next.js', encoding='utf-8').read(); assert chr(8212) not in _m
    fin("\n  pxHomeFix();\n  home();\n})();", "\n" + _m + "\n  pxHomeFix();\n  home();\n})();")
    # 1.2, 2.4: облачко последней реплики гаснет на экране решения
    fin("  function scnDecPic() { try {", "  function scnDecPic() { SCNOB = true; try { scnDecPic0(); } finally { SCNOB = false; } }\n  function scnDecPic0() { try {")
    fin("      bubble(c, text(key || 'home', i), CAST[who].name, bhx, bhy, sc.lines[i][3], key ? 44 : 36);", "      if (!SCNOB) bubble(c, text(key || 'home', i), CAST[who].name, bhx, bhy, sc.lines[i][3], key ? 44 : 36);")
    fin("bubble(c, text(key, i), sc.lines[i][4] || CAST[who].name, bhx, bhy, sc.lines[i][3], 44, true);", "if (!SCNOB) bubble(c, text(key, i), sc.lines[i][4] || CAST[who].name, bhx, bhy, sc.lines[i][3], 44, true);")
    # 1.3: крупная кнопка «назад» в сценах
    fin('data-act="scnback" id="scnback">◀</button>', 'data-act="scnback" id="scnback">◀ НАЗАД</button>', 2)
    fin("</style>", """
.cinebtn#scnback, .scnmini--back { font-size: 11px; line-height: 1.3; color: #ffffff; background: rgba(38,43,68,.95); border: 2px solid var(--steel); padding: 10px 10px; min-height: 44px; min-width: 96px; white-space: nowrap; }
.pronav { display: flex; gap: 8px; } .pronav .btn { flex: 1 1 auto; min-width: 0; padding-left: 6px; padding-right: 6px; white-space: nowrap; } .pronav #pro6p { flex: 0 0 42%; padding-left: 4px; padding-right: 4px; } .pronav .btn[hidden] { display: none; }
</style>""", s.count("</style>") and 1)
    # 1.4, 3.4: вратарь в карточках обучения и в показе финтов
    fin("c.save(); if (down) { c.translate(g + 22, 56);", "if (prGk(c, g, 11, hot, down ? 'down' : '')) return; c.save(); if (down) { c.translate(g + 22, 56);")
    fin("    function keeper(x, y, down, lost) { var q = x - 22, d = y - 96, O = '#181425', gc = practice ? '#b86f50' : '#3b55b8'; c.save(); if (down) {",
        "    function keeper(x, y, down, lost) { var q = x - 22, d = y - 96, O = '#181425', gc = practice ? '#b86f50' : '#3b55b8', nw = prGk(c, q, 51 + d, 0, down ? 'down' : lost ? 'lost' : ''); c.save(); if (nw) c.globalAlpha = 0; if (down) {")
    # 1.8: вратарь в газете и в повторе гола
    fin("      Rr(OUT, a.gx - 1, 66, GW + 2, 30); Rr('#3b55b8', a.gx, 67, GW, 14); Rr('#ffffff', a.gx, 81, GW, 14); Rr(OUT, a.gx + 13, 53, 18, 16); Rr('#f4f4f4', a.gx + 14, 54, 16, 14);",
        "      if (!prGk(cx2, a.gx, 51 - cam, 0, '')) { Rr(OUT, a.gx - 1, 66, GW + 2, 30); Rr('#3b55b8', a.gx, 67, GW, 14); Rr('#ffffff', a.gx, 81, GW, 14); Rr(OUT, a.gx + 13, 53, 18, 16); Rr('#f4f4f4', a.gx + 14, 54, 16, 14); }")
    fin("c.save(); if (Q.k === 'cele') { c.translate(0, 96);", "if (!prGk(c, gx, 51, 0, Q.k === 'cele' ? 'lost' : '')) { c.save(); if (Q.k === 'cele') { c.translate(0, 96);")
    fin("Rr(OUT, gx + 20, 60, 1, 5); Rr(OUT, gx + 23, 60, 1, 5); c.restore();", "Rr(OUT, gx + 20, 60, 1, 5); Rr(OUT, gx + 23, 60, 1, 5); c.restore(); }")
    # 2.12: планшет
    fin("""data-act="pdclr"><b>СТЕРЕТЬ</b></button>""", """data-act="pdclr"><b>СТЕРЕТЬ</b></button>' + (S.pd ? '<button class="opt" type="button" style="display:inline-block;width:auto;margin:3px;padding:8px 10px;min-height:0" data-act="pdel"><b>УБРАТЬ КОМБИНАЦИЮ</b></button>' : '') + '""")
    fin("if (a === 'pdel') { S.pd = null; save(); labScreen(); return true; }", "if (a === 'pdel') return prPdDel();")
    fin("hx('<p class=\"note\">Сначала проведи линию.</p>')", "hx('<p class=\"note\">Сначала проведи линию.' + (S.pd ? ' Чтобы партнёр не ездил по старой, нажми «Убрать комбинацию».' : '') + '</p>')")
    # 2.2: перенос кодом
    _n = "<p class=\"note\" style=\"color:#fee761\">Код хранит прогресс на ту минуту, когда ты его скопировал. Сыграл новые матчи: скопируй код заново.</p>"
    fin("Код никуда не отправляется.</p><textarea class=\"log\" id=\"logbox\"", "Код никуда не отправляется.</p>" + _n + "<textarea class=\"log\" id=\"logbox\"")
    fin("<span class=\"tag\">ПЕРЕНОС ПРОГРЕССА</span><h2 class=\"h2\">КОРОТКИЙ КОД</h2>'", "<span class=\"tag\">ПЕРЕНОС ПРОГРЕССА</span>" + _n + "<h2 class=\"h2\">КОРОТКИЙ КОД</h2>'")
    # 2.11: гол на сирене
    fin("    if (g.t >= g.segLen && p.s !== 'fly' && !g.so && !g.soPend) { breathSound(false);", "    if (g.t >= g.segLen && p.s !== 'fly' && !g.so && !g.soPend && !prHold(g)) { prHorn(g); breathSound(false);")
    # 2.9: игра уже идёт, пока висит надпись
    fin("M.oneT ? 'ОТКРОЙСЯ ПОД ПАС: МОЖНО В КАСАНИЕ' : 'ОТКРОЙСЯ ПОД ПАС ПАРТНЁРА'", "M.oneT ? 'ИГРА ИДЁТ: МОЖНО БИТЬ В КАСАНИЕ' : 'ИГРА ИДЁТ: ОТКРОЙСЯ ПОД ПАС'")
    # 2.13: правило выхода 2 в 1
    fin("'Привёл защитника на себя: жми «Пас», партнёр бросит сам.'", "'Уведи защитника к себе и жми «Пас»: партнёр бросит сам. Защитник рядом с ним: он вернёт шайбу тебе.¶Смотри на вратаря. Он ближе к тебе: партнёр забьёт. Он сместился к партнёру: бей сам.'")
    fin("    var g = G, wasFace = g.faceoff; if (g.play && g.play.msg) {", "    var g = G, wasFace = g.faceoff, prW = !!(g.play && g.play.msg); if (g.play && g.play.msg) {")
    fin("say(text, soft ? '#fee761' : '#e43b44', 1.7, why);", "say(text, soft ? '#fee761' : '#e43b44', prW && !SIM ? 2.8 : 1.7, why);")
    # 2.15: сюжетная осада в матче 60
    fin("196, '#e43b44');\n    if (g.r12down > 0)", "196, '#e43b44');\n    prSiege(g);\n    if (g.r12down > 0)")
    fin("    if ((g.r12out || g.r12sg) && g.pause <= 0 && !g.fight && !g.la && !g.so) return true;", "    if ((g.r12out || g.r12sg) && g.pause <= 0 && !g.fight && !g.la && !g.so) { if (g.r12sg) g.prTap = plNow(); return true; }")
    # 1.12, 2.6: шайба в сетке, вставка празднования ждёт 0,6 с и при виде сверху
    fin("          if (!g.so) g.you++; fxGoal(g);", "          if (!SIM) g.prN = { x: Math.max(NET_L + 9, Math.min(NET_R - 9, p.x)), t: g.T }; if (!g.so) g.you++; fxGoal(g);")
    fin("return !!g.cn && g.cn === DVCNS && DVCNH > 0 && g.cn.t < DVCNH; }", "return !!g.cn && g.cn.t < prCnH(g); }")
    fin("var c = g.cn; return c === DVCNS && DVCNH > 0 ? Math.max(0, (c.t - DVCNH) * c.D / (c.D - DVCNH)) : c.t; }", "var c = g.cn, h = prCnH(g); return Math.max(0, (c.t - h) * c.D / (c.D - h)); }")
    fin("var cnH = !base && dvCnHold(g);", "var cnH = !base && DVCNH > 0 && dvCnHold(g);")
    fin("    g.parts.forEach(function (q) { R(q.c, q.x, q.y, 3, 3); }); if (typeof plFxDraw", "    prIce(g); g.parts.forEach(function (q) { R(q.c, q.x, q.y, 3, 3); }); if (typeof plFxDraw")
    # 1.5: трибуны. Двигаются люди, скамейки стоят
    fin("    function strip(im, dy, a) { cx.globalAlpha = a; for (var x = -320; x < W + EX; x += 320) if (x + 320 > -EX) cx.drawImage(im, x, -62 + dy); cx.globalAlpha = 1; }",
        "    function strip(im, dy, a) { cx.globalAlpha = a; var ly = prCrowd(im === calm ? 'calm' : im === cheer ? 'cheer' : 'boo', im); for (var x = -320; x < W + EX; x += 320) if (x + 320 > -EX) { if (ly) { cx.drawImage(ly.b, x, -62); cx.drawImage(ly.p, x, -62 + dy); } else cx.drawImage(im, x, -62 + dy); } cx.globalAlpha = 1; }")
    # 1.10: соперники на празднике
    fin("if (typeof poseFig === 'function') poseFig(c, ox, oy, { z: 1.15,", "if (prStrip(c, 'ice_f_skate_' + (i === 1 ? 'l' : 'r'), 0, { j: '#3b55b8', d: '#1b2a6b', t: '#feae34' }, ox, oy + 26, 1, false)) { } else if (typeof poseFig === 'function') poseFig(c, ox, oy, { z: 1.15,")
    # 2.16: последняя атака и финал втроём
    fin("o.z = z; poseFig(cx, x, fy - 15 * z, o); tag(nm, x, fy + 5, col); }", "o.z = z; if (!prLaMan(cx, x, fy, o)) poseFig(cx, x, fy - 15 * z, o); tag(nm, x, fy + 5, col); }")
    for _x, _y, _sp, _j, _o in (('62', '62', 'МАЛОЙ', 'j1', "trim: '#fee761'"), ('180', '62', 'ШТАНГА', 'j3', "trim: '#fee761'")):
        _a = "poseFig(cx, IX + %s, IY + %s - (sp === '%s' ? %s : 0), { z: 2.6," % (_x, _y, _sp, _j)
        fin(_a, "if (!prLaMan(cx, IX + %s, IY + 124 - (sp === '%s' ? %s : 0), { arms: 'up', %s }, 2)) " % (_x if _x == '62' else '184', _sp, _j, _o) + _a)
    _a = "poseFig(cx, IX + 120, IY + 58 - (sp === 'ТЫ' ? j2 : 0), { z: 2.9,"; fin(_a, "if (!prLaMan(cx, IX + 121, IY + 126 - (sp === 'ТЫ' ? j2 : 0), { arms: 'up' }, 2)) " + _a)
    # 2.19: карточка перед матчем
    fin("+ M.about + pxAbout() + p3About() + (typeof r12About === 'function' ? r12About() : '')]; ruleFix(); uiCardHold(); }", "+ M.about + pxAbout() + (G.prTail = p3About() + (typeof r12About === 'function' ? r12About() : ''))]; ruleFix(); prCard(G, G.prTail); uiCardHold(); if (G.prMore) { G.pauseHold = true; G.pauseAge = 0; G.uiHoldMax = Math.max(12, G.uiHoldMax || 0); } }")
    fin("foot = hold ? 26 : 0;", "prB = prMoreOn(g) && g.prMore.i < 0, foot = prB ? 72 : hold ? 26 : 0;")
    fin("cx.fillText(tr('НАЖМИ, ЧТОБЫ ПРОДОЛЖИТЬ'), W / 2, Math.min(H - 16, Math.max(psh ? 392 : 340, yy + bl.length * lh + 8))); }\n  }", "cx.fillText(tr('НАЖМИ, ЧТОБЫ ПРОДОЛЖИТЬ'), W / 2, Math.min(prB ? H - 70 : H - 16, Math.max(psh ? 392 : 340, yy + bl.length * lh + 8))); }\n    prMoreDraw(g);\n  }")
    fin("      if (G.pause > 0 && G.pauseHold) { if (G.pauseAge > 0.9)", "      if (prMoreTap(q)) return;\n      if (G.pause > 0 && G.pauseHold) { if (G.pauseAge > 0.9)")
    # 2.3, 3.2: «назад» в прологе и заставках
    fin("""<button class="btn btn--ghost" type="button" data-act="pro6s">ПРОПУСТИТЬ ▶▶</button></div></div>'""", """<div class="pronav"><button class="btn btn--ghost" type="button" data-act="pro6p" id="pro6p" hidden>◀ НАЗАД</button><button class="btn btn--ghost" type="button" data-act="pro6s">ПРОПУСТИТЬ ▶▶</button></div></div></div>'""")
    fin("el.innerHTML = d; var b = document.getElementById('pro6b');", "el.innerHTML = d; var bp = document.getElementById('pro6p'); if (bp) bp.hidden = p.i === 0 && p.b === 0; var b = document.getElementById('pro6b');")
    fin("    if (a === 'pro6s') { proEnd(true); return true; }", "    if (a === 'pro6s') { proEnd(true); return true; }\n    if (a === 'pro6p') { proPrev(); return true; }")
    # 3.2: игроки на льду в прологе
    fin("c.globalAlpha = 0.35; if (spr.def) c.drawImage(", "c.globalAlpha = 0.35; if (prStrip(c, i % 2 ? 'ice_f_skate_l' : 'ice_f_skate_r', Math.floor(t * 14 + i * 3) % 16, { j: '#3b55b8', d: '#1b2a6b', t: '#feae34' }, (i % 2 ? 320 - ox : ox) + 19, oy + 42, 1, false)) { } else if (spr.def) c.drawImage(")
    fin("      if (me) c.drawImage(me.fr ? me.fr[[1, 0, 2, 0][Math.floor(t * 9) % 4]] : me, Math.round(hx - 4), Math.round(hy), 51, 54);", "      var rt = Math.cos(t * 1.1) >= 0; if (prStrip(c, rt ? 'ice_f_skate_r' : 'ice_f_skate_l', Math.floor(t * 14) % 16, { j: '#e43b44', d: '#9e2835', t: '#ffffff' }, hx + 21, hy + 52, 1, false)) { if (!rt) hx -= 44; } else if (me) c.drawImage(me.fr ? me.fr[[1, 0, 2, 0][Math.floor(t * 9) % 4]] : me, Math.round(hx - 4), Math.round(hy), 51, 54);")
    # 1.9: тренерская. Хозяин кабинета стоит за столом, а не на его боковой панели
    fin("      officeFront: function (c) { if (artHas('bg_office.png')) return;", "      officeFront: function (c) { if (artHas('bg_office.png')) { var od = img('bg_office.png'); c.drawImage(od, 207, 307, 90, 10, 207, 307, 90, 10); c.drawImage(od, 211, 317, 83, 36, 211, 317, 83, 36); return; }")
    fin("st[k].y += acam.fy || 0; } ZM = { z: acam.z,", "st[k].y += acam.fy || 0; } if (alt === 'office') { var ofk = ''; for (k in st) if (st[k].on && st[k].x != null && st[k].x > 170 && (!ofk || st[k].x > st[ofk].x)) ofk = k; if (ofk) st[ofk].x = Math.max(st[ofk].x, 232); } ZM = { z: acam.z,")
    fin("c.save(); c.beginPath(); c.rect(230, front ? 186 : 189, 90, front ? 82 : 66); c.clip();", "c.save(); c.beginPath(); if (alt === 'office' && acam) { c.rect(207, 307, 90, 10); c.rect(211, 317, 83, 36); } else c.rect(230, front ? 186 : 189, 90, front ? 82 : 66); c.clip();")
    fin("c.fillStyle = 'rgba(14,12,24,.34)'; c.fillRect(230, 186, 90, 84); c.restore(); }", "c.fillStyle = 'rgba(14,12,24,.34)'; if (alt === 'office' && acam) c.fillRect(200, 300, 110, 60); else c.fillRect(230, 186, 90, 84); c.restore(); }")
    open(p, 'w', encoding='utf-8').write(s)
