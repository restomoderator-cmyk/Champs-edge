# Графика PixelLab, нарисованная 19 декабря 2026 днём: подключает pl2-next.js и ставит его крючки в собранный текст.
# Запускается из build_next.py во временной папке сразу после patch-pl.py. Файлы в assets/ кладёт tools/pl_install2.py.
import os as _os, json as _json, re as _re
p='mvp2.html';s=open(p,encoding='utf-8').read()
def fin(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
_d = _os.path.dirname(_os.path.abspath(__file__)); _A = _os.environ.get('SEASON_ASSETS') or _d + '/assets'
def _art(n): return _d + '/art/pixellab-%s-19dec/assets/' % n
_mod = open(_d + '/pl2-next.js', encoding='utf-8').read(); assert chr(8212) not in _mod
D = {}
# раздевалки: сдвиги номера, нашивок, календаря
_r = _json.load(open(_art('razdevalki') + 'rooms.json', encoding='utf-8'))
D['rooms'] = {k: {'n': _r[k]['number_xy'], 'sx': _r[k]['sponsor_x'], 'sy': _r[k]['sponsor_y'], 'c': _r[k]['calendar_xy']} for k in ('up', 'stal', 'med', 'ded')}
# матч в 8 сторон: кадров в ленте, точка опоры по x, точки шайбы на крюке (герой и мальчик)
_al = _json.load(open(_A + '/pl2_alias.json', encoding='utf-8')) if _os.path.exists(_A + '/pl2_alias.json') else {}
_m8 = _json.load(open(_art('match-8storon') + 'match8.json', encoding='utf-8')); D['m8'] = {}; D['alias'] = {}
for _n, _q in sorted(_m8.items()):
    _n = _n[:-4]
    if not _os.path.exists(_A + '/' + _al.get(_n, _n) + '.png') or _n.startswith('goalie_'): continue
    if _n in _al: D['alias'][_n] = _al[_n]
    _e = [_q['frames'], _q['opora'][0]]
    if _q['who'] in ('hero', 'k') and _q.get('kryuk'):
        _h = []; _last = None
        for _f in _q['kryuk']:
            if _f.get('est') and _f.get('shayba'): _last = [int(round(_f['shayba'][0])), int(round(_f['shayba'][1]))]
            _h += _last or [_q['opora'][0] + 22, 58]
        _e.append(_h)
    D['m8'][_n] = _e
_sn = _json.load(open(_art('match-8storon') + 'fx_stop_snow8.json', encoding='utf-8')); D['snow'] = {}
for _n, _q in _sn.items():
    _n = _n[:-4]; D['snow'][_n] = _q['sdvig_ot_opory']
    if _n in _al: D['alias'][_n] = _al[_n]
# 3 на 3: кадры атласа 8 сторон, крюк по сторонам и кадрам (нет точки: берётся стойка), клетка и опора ленты поз лицом
_r3 = _json.load(open(_art('3na3-8storon') + 'r3_figs8.json', encoding='utf-8'))
if _os.path.exists(_A + '/r3_sht_me_8dir.png'):
    D['r3'] = {'frames': _r3['frames'], 'poses': _r3['front19']['poses'], 'chars': {}}
    for _k, _c in _r3['chars'].items():
        _hh = []
        for _dd in _r3['dirs']:
            _row = []; _st = _c['hook'][_dd].get('stand') or [0, 0]
            for _f in _r3['frames']: _row += [int(round(_v)) for _v in (_c['hook'][_dd].get(_f) or _st)]
            _hh.append(_row)
        _f19 = _r3['front19']['chars'][_k]; D['r3']['chars'][_k] = {'h': _hh, 'c': _f19['cell'] + _f19['anchor']}
# жители и гости двора: точка опоры каждой картинки
_yd = _json.load(open(_art('dvor-zhiteli-melochi') + 'yd.json', encoding='utf-8')); D['yd'] = {k: [v['ax'], v['ay']] for k, v in _yd.items() if 'ax' in v and _os.path.exists(_A + '/' + k + '.png')}
#PL2DATA-MORE
assert _mod.count('/*PL2DATA*/{}') == 1
_mod = _mod.replace('/*PL2DATA*/{}', _json.dumps(D, separators=(',', ':'), ensure_ascii=False))
_k2 = s.rfind("\n  pxHomeFix();\n  home();\n"); _k = _k2 if _k2 >= 0 else s.rindex("\n  home();\n")
s = s[:_k] + "\n" + _mod + s[_k:]
# ---- раздевалки по клубу ----
fin("art = isSt || alt ? null : rk12 ? recolor(rn, rk12) : img(rn);", "art = isSt || alt ? null : (typeof pl2Room === 'function' && pl2Room(key, rk12, sc.warm !== false)) || (rk12 ? recolor(rn, rk12) : img(rn));")
fin("var k, t, im, hb = !key && typeof hubArt === 'function'; if (hb) art = hubArt(art); c.drawImage(art, 0, 0);", "var k, t, im, hb = !key && typeof hubArt === 'function'; if (hb) art = hubArt(art); var p2 = (PL2RM = typeof pl2RoomOf === 'function' ? pl2RoomOf(art) : null); c.drawImage(art, 0, 0);")
fin("c.fillText(String(S.num || ''), 101.5, 103);", "c.fillText(String(S.num || ''), p2 ? p2.n[0] : 101.5, p2 ? p2.n[1] : 103);")
fin("var qx = 267 + (k % 3) * 14, qy = 76 + Math.floor(k / 3) * 16;", "var qx = (p2 ? p2.c[0] : 267) + (k % 3) * 14, qy = (p2 ? p2.c[1] : 76) + Math.floor(k / 3) * 16;")
fin("if (!has && (im = img('room_locker_empty.png'))) c.drawImage(im, 79, 73);", "if (!has && (im = img(p2 ? p2.le : 'room_locker_empty.png'))) c.drawImage(im, 79, 73);")
fin("[141, 185, 229].forEach(function (x) { c.fillStyle = '#ffffff'; c.fillRect(x, 99, 10, 9); c.fillStyle = bg; c.fillRect(x + 1, 100, 8, 7); if (im) c.drawImage(im, x, 100, 9, 7); else spMini(c, q.text, x + 1, 101, fg); });",
    "var p2 = typeof PL2RM !== 'undefined' ? PL2RM : null, sy = p2 ? p2.sy : 99; (p2 ? p2.sx : [141, 185, 229]).forEach(function (x) { c.fillStyle = '#ffffff'; c.fillRect(x, sy, 10, 9); c.fillStyle = bg; c.fillRect(x + 1, sy + 1, 8, 7); if (im) c.drawImage(im, x, sy + 1, 9, 7); else spMini(c, q.text, x + 1, sy + 2, fg); });")
fin("function farewell(c, fx) { var t = fx ? fx.t : 0, f = img('fc_grandfather_norm_c.png'), fl = 0.75 + 0.25 * Math.sin(t * 9) * Math.sin(t * 3.7);", "function farewell(c, fx) { var t = fx ? fx.t : 0, f = img('fc_grandfather_norm_c.png'), fl = 0.75 + 0.25 * Math.sin(t * 9) * Math.sin(t * 3.7); if (typeof pl2Farewell === 'function' && pl2Farewell(c, fx, f, glow)) return;")
fin("var kt = n === 'bg_away.png' && key && typeof kitTint === 'function' ? kitTint(key) : ''", "var kt = (n === 'bg_away.png' || n === 'bg_away2.png') && key && typeof kitTint === 'function' ? kitTint(key) : ''")
fin("away: function (c, fx, key) { if (artBg(c, 'bg_away.png', key)) return;", "away: function (c, fx, key) { var a2 = typeof pl2Away === 'function' ? pl2Away(key) : ''; if ((a2 && artBg(c, a2, key)) || artBg(c, 'bg_away.png', key)) return;")
# ---- места сцен: трибуна, служебный вход, стена с афишей, детский каток пути Деда ----
fin("stands: function (c, fx) { var k, r, t = fx ? fx.t : 0;", "stands: function (c, fx) { if (artBg(c, 'bg_stands.png')) return; var k, r, t = fx ? fx.t : 0;")
fin("else if (artBg(c, 'bg_street.png')) { if (key === '11a') poster(c); }",
    "else if (artBg(c, /^(40c|60c)$/.test(key) ? 'bg_service.png' : /^(7a|11a)$/.test(key) ? 'bg_poster.png' : 'bg_street.png') || artBg(c, 'bg_street.png')) { if (key === '11a') poster(c); }")
fin("rink: function (c, fx) { if (artBg(c, 'bg_rink_side.png')) return; ALT.ice(c, fx, 1); },", "rink: function (c, fx) { if (artBg(c, 'bg_rink_side.png')) return; ALT.ice(c, fx, 1); },\n      rinkkids: function (c, fx) { artBg(c, 'bg_rink_kids.png'); },")
fin("function artCam(alt) { var q = ACAM[alt];", "function artCam(alt) { var q = alt === 'rinkkids' && ACAM.rink ? { f: 'bg_rink_kids.png', z: ACAM.rink.z, ox: ACAM.rink.ox, oy: ACAM.rink.oy, fy: ACAM.rink.fy } : ACAM[alt];")
fin("bgk = key ? BGK[key] : '',", "bgk = key ? (typeof pl2Bgk === 'function' && pl2Bgk(key)) || BGK[key] : '',")
# ---- арены: слой плей-офф и шарфы до плакатов, растяжки «арена растёт», праздник «Матча дня» ----
fin("    fxBanners(g);\n    if (g.chant > 0 && !(typeof fxNickOn", "    if (typeof pl2CrowdOver === 'function') pl2CrowdOver(g);\n    fxBanners(g);\n    if (g.chant > 0 && !(typeof fxNickOn", 2)
fin("R('#181425', nbx, -24, 44, 15); R('#ffffff', nbx + 1, -23, 42, 13); cx.fillStyle = '#e43b44'; cx.fillText('№' + (S.num || '9'), nbx + 22, -16);", "if (!(typeof pl2GrowNum === 'function' && pl2GrowNum(g, nbx))) { R('#181425', nbx, -24, 44, 15); R('#ffffff', nbx + 1, -23, 42, 13); cx.fillStyle = '#e43b44'; cx.fillText('№' + (S.num || '9'), nbx + 22, -16); }")
fin("R('#181425', nkR - bw, -24 - bj, bw, 15); R('#fee761', nkR + 1 - bw, -23 - bj, bw - 2, 13); cx.fillStyle = '#181425'; cx.fillText(nk, nkR - bw / 2, -16 - bj); }", "if (!(typeof pl2GrowNick === 'function' && pl2GrowNick(g, nkR, nk, bj))) { R('#181425', nkR - bw, -24 - bj, bw, 15); R('#fee761', nkR + 1 - bw, -23 - bj, bw - 2, 13); cx.fillStyle = '#181425'; cx.fillText(nk, nkR - bw / 2, -16 - bj); } }")
fin("    u3Gk(g);\n    g.defs.forEach(function (d) { skater(", "    u3Gk(g); if (typeof pl2FestFront === 'function') pl2FestFront(g);\n    g.defs.forEach(function (d) { skater(")
# ---- матч в 8 сторон: мальчик пути Деда своими лентами, шайба в начале полёта уходит с крюка кадра ----
fin("else if (g.daily && g.daily.ded) { cx.save(); cx.translate(Math.round(g.px), Math.round(g.py + 25)); cx.scale(0.8, 0.8); skater(him, -25, -52 - jy - cj, ha.ph || 0, !!ha.on); cx.restore(); dedTag(g, jy + cj); }",
    "else if (g.daily && g.daily.ded) { if (!(typeof p8Kid === 'function' && p8Kid(g))) { cx.save(); cx.translate(Math.round(g.px), Math.round(g.py + 25)); cx.scale(0.8, 0.8); skater(him, -25, -52 - jy - cj, ha.ph || 0, !!ha.on); cx.restore(); } dedTag(g, jy + cj); }")
fin("g.trail.forEach(function (q, k) { R(p.top ? '#2ce8f5' : '#8b9bb4', q[0] - 2, q[1], 4, 4 + k); }); puckAt(p.x, p.y); }", "g.trail.forEach(function (q, k) { R(p.top ? '#2ce8f5' : '#8b9bb4', q[0] - 2, q[1], 4, 4 + k); }); puckAt(p.x + (typeof p8Fly === 'function' ? p8Fly(g, 0) : 0), p.y + (typeof p8Fly === 'function' ? p8Fly(g, 1) : 0)); }")
# ---- буллиты: лёд рисунком, бросающий левого хвата, шайба у крюка ----
_a = "x.setTransform(2, 0, 0, 2, 0, 0); x.fillStyle = '#dfe9f5'; x.fillRect(0, 0, 320, 440); x.fillStyle = '#e43b44'; x.fillRect(0, 60, 320, 2); x.strokeStyle = '#e43b44'; x.lineWidth = 1; x.beginPath(); x.arc(160, 250, 44, 0, 6.3); x.stroke();\n    x.fillStyle = '#9e2835'; x.fillRect(96, 36, 128, 3); x.fillRect(96, 36, 3, 26); x.fillRect(221, 36, 3, 26); x.fillStyle = 'rgba(58,68,102,.18)'; x.fillRect(99, 39, 122, 21);"
fin(_a, "x.setTransform(2, 0, 0, 2, 0, 0); if (!(typeof pl2DuelRink === 'function' && pl2DuelRink(x))) { " + _a[len("x.setTransform(2, 0, 0, 2, 0, 0); "):] + " }")
fin("if (si) x.drawImage(si, 142, 330); else { var sy = 338 + lean;", "if (si) x.drawImage(si, 142, 330); else if (typeof pl2DuelShooter === 'function' && pl2DuelShooter(x, d, sc, !pvp && duelShooterHuman(d))) { } else { var sy = 338 + lean;")
fin("if (d.ph === 'aim' || d.ph === 'ready') { x.fillStyle = '#181425'; x.fillRect(167, 324 + Math.round(d.hold * 2), 5, 4); }", "var p2p = !si && typeof pl2DuelPuck === 'function' && pl2DuelPuck(x, d); if (!p2p && (d.ph === 'aim' || d.ph === 'ready')) { x.fillStyle = '#181425'; x.fillRect(167, 324 + Math.round(d.hold * 2), 5, 4); }")
fin("if (d.ph === 'fly') { var k = 1 - Math.max(0, d.t) / 0.36; x.fillStyle = '#181425'; x.fillRect(Math.round(169 + (d.sx - 169) * k) - 2, Math.round(324 - 268 * k), 5, 5); }", "if (!p2p && d.ph === 'fly') { var k = 1 - Math.max(0, d.t) / 0.36; x.fillStyle = '#181425'; x.fillRect(Math.round(169 + (d.sx - 169) * k) - 2, Math.round(324 - 268 * k), 5, 5); }")
# ---- неделя, жесты, знаки лиг, кубок ----
fin("    screen('НЕДЕЛЯ', '<span class=\"tag\">МОЯ НЕДЕЛЯ</span>", "    if (typeof pl2Week === 'function') dots = pl2Week(w, L) || dots;\n    screen('НЕДЕЛЯ', '<span class=\"tag\">МОЯ НЕДЕЛЯ</span>")
fin("margin:0;font-size:8px;text-align:center\"><b>' + t + '</b></button>'; }).join('')", "margin:0;font-size:8px;text-align:center\">' + (typeof pl2Gest === 'function' ? pl2Gest(i) : '') + '<b>' + t + '</b></button>'; }).join('')")
fin("h = '<span class=\"tag\">СЕЗОН ' + z.n + ' · ' + L[0] + '</span>', ft2;", "h = (typeof pl2Lg === 'function' ? pl2Lg(z.lg) : '') + '<span class=\"tag\">СЕЗОН ' + z.n + ' · ' + L[0] + '</span>', ft2;")
_a = "      B(K, cxp - 11, cyp - 15, 22, 14); B('#fee761', cxp - 9, cyp - 13, 18, 10);"
fin(_a, "      var cupI = typeof pl2Im === 'function' ? pl2Im('cup.png') : null; if (cupI) { c.imageSmoothingEnabled = false; c.drawImage(cupI, -15, -19, 30, 30); } else {\n" + _a)
fin("B(K, cxp - 9, cyp + 4, 18, 6); B('#c0cbdc', cxp - 7, cyp + 5, 14, 3);\n", "B(K, cxp - 9, cyp + 4, 18, 6); B('#c0cbdc', cxp - 7, cyp + 5, 14, 3); }\n")
# ---- планшет финтов: защитник спинорамы лентой ----
fin("poseFig(c, dx + (u > 0.4 ? L(0, 14, seg(0.4, 0.6)) : 0), dyy, { jersey: '#3b55b8', dark: '#1b2a6b', trim: '#feae34', flip: 1,", "(typeof pl2SpinDef === 'function' && pl2SpinDef(c, dx + (u > 0.4 ? L(0, 14, seg(0.4, 0.6)) : 0), dyy, u, t)) || poseFig(c, dx + (u > 0.4 ? L(0, 14, seg(0.4, 0.6)) : 0), dyy, { jersey: '#3b55b8', dark: '#1b2a6b', trim: '#feae34', flip: 1,")
# ---- сцены пути Деда на новых фонах: крайние фигуры ставятся в кадр ----
fin("if (key) { if (st.you) st.you.coat = true; castFix(st, key, isSt, isStone); }", "if (key) { if (st.you) st.you.coat = true; castFix(st, key, isSt, isStone); if (typeof pl2Cast === 'function') pl2Cast(st, key, alt); }")
#PL2HOOKS-MORE
open(p,'w',encoding='utf-8').write(s)
