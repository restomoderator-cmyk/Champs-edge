#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Песочница арены: одна страница без сети для опытов с семью аренами игры и спрайтами игроков.

Рисует ТЕМ ЖЕ кодом, что нырок игры: берёт слой DV3 из season-app/dive-next.js как есть (не копию)
и при сборке вставляет в него «живую арену» (season-app/dive7-next.js) по меткам из списка HOOKS.
Игру сборка не трогает: dive-next.js и patch-dive.py остаются прежними.
Перенос в матч потом: те же вставки HOOKS делает patch-dive.py, а dive7-next.js подключается как есть.

Запуск:  python3 tools/pesochnica/sborka.py            (из season-app; итог в tools/pesochnica/out/)
         SEASON_OUT=<папка> python3 tools/pesochnica/sborka.py
"""
import base64, io, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(os.path.dirname(HERE))
OUT = os.environ.get('SEASON_OUT') or os.path.join(HERE, 'out')

# вставки живой арены в слой нырка: (что найти, на что заменить). Каждая метка обязана встретиться ровно один раз
HOOKS = [
    ("if (!yd && BL['fans_' + b]) L.push('fans_' + b);",
     "if (!yd && BL['fans_' + b]) L.push('fans_' + b); if (!yd) lvNeed(b, L);"),
    ("function blFree() { if (!MD) return;",
     "function blFree() { if (!MD) return; lvFree(MD);"),
    ("if (guest && rv) { recol(da, pa.w, m.club, tri(rv), 0, pa.h);",
     "if (guest && rv) { if (!lvRecol(da, b, m, rv)) recol(da, pa.w, m.club, tri(rv), 0, pa.h);"),
    ("MD = o; o.atlas = mipTex(da, pa.w, pa.h, id);",
     "MD = o; o.atlas = mipTex(da, pa.w, pa.h, id); lvAtlas(o, da, pa, A);"),
    ("ARX = [(152 + view.EX) / 152, (view.WH - 8 + 28) / 820]; CP = A.anchors.critic; }",
     "ARX = [(152 + view.EX) / 152, (view.WH - 8 + 28) / 820]; CP = A.anchors.critic; lvInit(o, A, b, view); }"),
    ("TX.ground = tex(gc);",
     "TX.ground = lvGround(gc, view) || tex(gc);"),
    ("if (pass && (c.blend || c.k === 'mod' && !c.id)) continue;",
     "if (pass && (c.blend || MODK[c.k] && !c.id)) continue;"),
    ("if (c.k !== cur) { if (c.k === 'mod') {",
     "if (c.k !== cur) { if (MODK[c.k]) {"),
    ("else if (cur === 'mod') { gl.disableVertexAttribArray(3); gl.disableVertexAttribArray(4); } cur = c.k;",
     "else if (MODK[cur]) { gl.disableVertexAttribArray(3); gl.disableVertexAttribArray(4); } cur = c.k;"),
    ("if (c.k === 'tex') { var cnt = c.n == null ? c.b.n : c.n; if (!cnt) continue; if (c.blend) { gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.depthMask(false); }",
     "if (c.k === 'tex' || c.k === 'ice' || c.k === 'shd') { var cnt = c.n == null ? c.b.n : c.n; if (!cnt) continue; if (c.pre) c.pre(U, c); if (c.blend) { gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, c.add ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.depthMask(false); }"),
    ("gl.uniformMatrix4fv(U.uM, false, ID4); bindBatch(c.b);",
     "gl.uniformMatrix4fv(U.uM, false, c.M2 || ID4); bindBatch(c.b);"),
    ("else if (c.k === 'mod') { vb1 = c.vb || c.m.vb;",
     "else if (MODK[c.k]) { if (c.pre) c.pre(U, c); vb1 = c.vb || c.m.vb;"),
    ("      if (cur === 'mod') { gl.disableVertexAttribArray(3); gl.disableVertexAttribArray(4); }",
     "      if (MODK[cur]) { gl.disableVertexAttribArray(3); gl.disableVertexAttribArray(4); }"),
    ("var lf = [NEAR, 1 / Math.log(FAR / NEAR)], pass;",
     "var lf = [NEAR, 1 / Math.log(FAR / NEAR)], pass; pkCards(view, cmds, cam, sh); lvFrame(view, g, cmds, cam, k2, rdt, lf, sh, [ex, ey, fwd, bf]); pkAfter(cmds);"),
    ("bn = view.bench || null; REP = view.rep || null;",
     "bn = view.bench || null; REP = view.rep || null; lvTick(view, g, rdt);"),
    # свободная камера песочницы (в игре не нужна): место, поворот, наклон и угол зрения задаёт страница
    ("lerp(th0, th1, e)); if (g.shake > 0 && k2 > 0.5) {",
     "lerp(th0, th1, e)); if (DIVE.opt.camFree) { var cF = DIVE.opt.camFree; cam = camOf(cF.x, cF.y, cF.z, cF.yaw, cF.pitch, Math.tan(cF.fov * PI / 360)); } if (g.shake > 0 && k2 > 0.5) {"),
]
PLACE = "    DIVE.frame = function (view) {"


def zhivaya(layer, live):
    """Слой нырка с живой ареной: текст dive7-next.js встаёт внутрь DV3, вставки HOOKS связывают его с кадром."""
    for a, b in HOOKS:
        assert layer.count(a) == 1, 'метка не найдена или не одна: ' + a[:70]
        layer = layer.replace(a, b)
    assert layer.count(PLACE) == 1
    cards = open(os.path.join(HERE, 'kartochki.js'), encoding='utf-8').read()   # карточки с опорой и следы: только песочница
    return layer.replace(PLACE, live.rstrip('\n') + '\n' + cards.rstrip('\n') + '\n' + PLACE)


def layer_src():
    t = open(os.path.join(APP, 'dive-next.js'), encoding='utf-8').read()
    a = t.index('  var DVBL = /*DVBL*/null;'); b = t.index('    return DIVE;\n  })();') + len('    return DIVE;\n  })();')
    return t[a:b]


def bl(k):
    f = os.path.join(os.environ.get('PES_MODELS') or os.path.join(APP, 'blender', 'out'), k + '.js')
    if not os.path.exists(f):
        f = os.path.join(APP, 'blender', 'out', k + '.js')
    t = open(f, encoding='utf-8').read()
    return json.loads(t[t.index(']=') + 2:].rstrip().rstrip(';'))


def pick(d, ks): return {k: d[k] for k in ks if k in d}
def tex(d): return {'main': list(d['tex'].values())[0]}


def models():
    """Модели: общие (ворота, руки) встают в слой сразу; арены лежат в странице отдельными кусками текста, страница разбирает только ту, что на экране.
    Возвращает (общие, {имя: кусок}, список арен для кнопок)."""
    B, T, L = {}, {}, []
    M0 = ('hall', 'roof', 'trusses', 'lamps', 'reg', 'club', 'away', 'north')
    sys.path.insert(0, os.path.join(APP, 'blender'))
    import arena
    col = lambda c: {'j': c[0], 'd': c[1], 't': c[2]}
    for a in ('shkola', 'ded', 'medved', 'stal', 'zvezda', 'gosti_a', 'gosti_b'):
        P = arena.PRESETS[a]
        # «как сейчас в игре»: те же поля, что берёт patch-dive.py; карточки зрителей первого ряда только там, где их ставит игра
        F = bl('fans_' + a) if a in FANS else None
        A = bl('arena_' + a); fans = A['anchors'].get('fans') or []; q = pick(A, ('scale', 'uvScale', 'parts', 'vb', 'ib')); q['tex'] = tex(A); q['anchors'] = pick(A['anchors'], ('critic',) + (('fans',) if F else ()))
        q['meta'] = pick(A['meta'], M0); q['meta']['big'] = A['meta']['size'] == 'большая'; T['arena_' + a] = q
        C = bl('crowd_' + a); T['crowd_' + a] = dict(pick(C, ('w', 'h', 'cols', 'cellW', 'cellH', 'moodH')), tex=tex(C))
        if F: T['fans_' + a] = dict(pick(F, ('w', 'h', 'cellW', 'cellH', 'people')), tex=tex(F))
        # живая арена: вид В (гладкий, свет запечён) и вид Б (пиксельный)
        for lk in ('v', 'pix'):
            A = bl('arena_%s_%s' % (a, lk)); q = pick(A, ('scale', 'uvScale', 'parts', 'vb', 'ib')); q['tex'] = tex(A)
            q['anchors'] = pick(A['anchors'], ('critic', 'lights', 'cube', 'wallboard', 'seats', 'seatsA', 'goal'))
            if F: q['anchors']['fans'] = fan_places(a, fans)
            q['meta'] = pick(A['meta'], M0 + ('look', 'lmax', 'lm', 'lmRect', 'lq', 'wm', 'sq', 'shl')); q['meta']['big'] = A['meta']['size'] == 'большая'
            T['arena_%s_%s' % (a, lk)] = q
        guest = a.startswith('gosti_')
        L.append(dict(id=a, name=P['title'], guest=guest, fans=bool(F), hall=A['meta']['hall'], roof=A['meta']['roof'], west='W' in ''.join(t['segs'] for t in P['tiers']), kit=col(P['away'] if guest else P['club']), rv=col(P['club'] if guest else P['away'])))
    for k, ks in (('goal', ('scale', 'uvScale', 'parts', 'vb', 'ib')), ('hands', ('scale', 'uvScale', 'parts', 'vb', 'ib', 'poses'))):
        x = bl(k); B[k] = dict(pick(x, ks), tex=tex(x))
    for k in ('goal_zv', 'goal_zv_pix'):
        B[k] = {'tex': tex(bl(k))}
    pal = [dict(name=n, **col(arena.RK[k])) for n, k in (('Синий', 0), ('Красный', 1), ('Зелёный', 2), ('Розовый', 4))]     # наборы соперника, какие есть в игре
    return B, T, {'list': L, 'pal': pal}


FANS = ('shkola', 'ded', 'medved')


def fan_places(a, fans):
    """Места карточек первого ряда, как их расставляет слой игры (blBuild): в «Малой Медведице» каждый третий, на Школе и катке Деда ряд гуще."""
    if a == 'medved':
        return [q for i, q in enumerate(fans) if i % 3 == 1]
    out = []
    for q in fans:
        out.append(q)
        if any(z[0] == q[0] and q[1] + 1 < z[1] < q[1] + 60 for z in fans):
            out += [[q[0], q[1] + 18, q[2]], [q[0], q[1] + 36, q[2]]]
    return out


def durl(path, mime):
    return 'data:%s;base64,%s' % (mime, base64.b64encode(open(path, 'rb').read()).decode())


def assets():
    A = {}
    names = ['rink_long', 'goalie_cool_stand_s', 'goalie_cool_move_s']
    for who, dirs in (('b', 'n ne nw r s se sw w'), ('d', 'n ne nw r s se sw'), ('k', 'e n ne nw s se sw w')):
        names += ['ice_%s_skate_%s' % (who, d) for d in dirs.split()]
    for n in names:
        A[n] = durl(os.path.join(APP, 'assets', n + '.png'), 'image/png')
    A.update(maloy_png())
    return A


MALOY = os.path.join(APP, 'art', 'maloy-katanie-v52')


def webp(path):
    """Та же картинка без потерь, но легче: рисунки пакета в PNG весят 1,4 МБ, в WebP без потерь 0,25 МБ. Точки сверяются здесь же, иначе сборка останавливается."""
    from PIL import Image
    im = Image.open(path).convert('RGBA'); b = io.BytesIO(); im.save(b, 'WEBP', lossless=True, quality=100, method=6, exact=True)
    assert Image.open(io.BytesIO(b.getvalue())).convert('RGBA').tobytes() == im.tobytes(), path
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()


def maloy_png():
    """Малой v5.2: ленты (mb_), переходы (mt_), тестовая шайба; для сравнения старые ленты героя из игры."""
    A = {'mpuck': durl(os.path.join(MALOY, 'puck-test.png'), 'image/png')}
    for d in 'n ne e se s sw w nw'.split():
        A['mb_' + d] = webp(os.path.join(MALOY, 'out', 'ice_hero_skate_%s.png' % d))
        A['ice_hero_skate_' + d] = durl(os.path.join(APP, 'assets', 'ice_hero_skate_%s.png' % d), 'image/png')
    for f in sorted(os.listdir(os.path.join(MALOY, 'bridges'))):
        if f.endswith('.png'): A['mt_' + f[:-4]] = webp(os.path.join(MALOY, 'bridges', f))
    return A


def maloy_data():
    """Ритм, переходы и шайба как в order.json; коньки: [x, y, предварительно] для L и R, null когда нога в воздухе. Опоры старых лент из match8.json."""
    o = json.load(open(os.path.join(MALOY, 'bridges', 'order.json'), encoding='utf-8'))
    c = json.load(open(os.path.join(MALOY, 'contacts', 'blade_contacts_v1.json'), encoding='utf-8')); feet = {}
    for f in c['frames']:
        feet.setdefault(f['dir'], [None] * 16)[f['phase'] - 1] = [f[k]['contact_xy'] + [1 if f['preliminary'] else 0] if f[k]['on_ice'] and not f[k]['lift_off'] else None for k in 'LR']
    m = json.load(open(os.path.join(APP, 'art', 'pixellab-match-8storon-19dec', 'assets', 'match8.json'), encoding='utf-8'))
    return {'order': o, 'feet': feet, 'oldAx': {d: m['ice_hero_skate_%s.png' % d]['opora'][0] for d in 'n ne e se s sw w nw'.split()}}


def main():
    os.makedirs(OUT, exist_ok=True)
    layer = zhivaya(layer_src(), open(os.path.join(APP, 'dive7-next.js'), encoding='utf-8').read())
    J = lambda d: json.dumps(d, ensure_ascii=False, separators=(',', ':'))
    B, T, L = models(); B = J(B)
    chunks = '\n'.join('<script type="application/json" id="M_%s">%s</script>' % (k, J(v)) for k, v in T.items())
    assert chunks.count('</script') == len(T)
    assert '</script' not in B and layer.count('/*DVBL*/null') == 1
    layer = layer.replace('/*DVBL*/null', B)
    fonts = ''.join("@font-face{font-family:'Press Start 2P';font-style:normal;font-weight:400;src:url(%s) format('woff2');unicode-range:%s}\n" % (durl(os.path.join(APP, '..', 'fonts', f), 'font/woff2'), ur)
                    for f, ur in (('press-start-2p-cyrillic-400-normal.woff2', 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'), ('press-start-2p-latin-400-normal.woff2', 'U+0000-00FF,U+2000-206F')))
    html = open(os.path.join(HERE, 'stranica.html'), encoding='utf-8').read()
    js = open(os.path.join(HERE, 'pesochnica.js'), encoding='utf-8').read()
    for mark, val in (('/*FONTS*/', fonts), ('<!--ARENY-->', chunks), ('/*ARENAS*/null', J(L)), ('/*ASSETS*/null', json.dumps(assets(), separators=(',', ':'))), ('/*MDATA*/null', json.dumps(maloy_data(), separators=(',', ':'))), ('/*MALOY*/', open(os.path.join(HERE, 'maloy.js'), encoding='utf-8').read()), ('/*LAYER*/', layer), ('/*APP*/', js)):
        assert html.count(mark) == 1, mark
        html = html.replace(mark, val)
    p = os.path.join(OUT, 'pesochnica-areny.html')
    open(p, 'w', encoding='utf-8').write(html)
    print('песочница арены: %s, %d КБ (слой %d КБ, семь арен %d КБ)' % (p, len(html.encode('utf-8')) // 1024, len(layer.encode('utf-8')) // 1024, len(chunks.encode('utf-8')) // 1024))
    for a in L['list']:
        print('  %-8s' % a['id'], ', '.join('%s %d КБ' % (n, len(J(T['arena_' + a['id'] + s]).encode('utf-8')) // 1024) for n, s in (('В', '_v'), ('Б', '_pix'), ('как сейчас', ''))))


if __name__ == '__main__':
    main()
