#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Песочница арены: одна страница без сети для опытов с семью аренами игры и спрайтами игроков.

Рисует ТЕМ ЖЕ кодом, что нырок игры: берёт слой DV3 из season-app/dive-next.js как есть (не копию)
и при сборке вставляет в него «живую арену» (season-app/dive7-next.js) по меткам из списка HOOKS (файл vstavki.py).
Игру сборка песочницы не трогает.
В матч вид В ставит patch-dive.py: тот же список HOOKS и тот же dive7-next.js.

Запуск:  python3 tools/pesochnica/sborka.py            (из season-app; итог в tools/pesochnica/out/)
         SEASON_OUT=<папка> python3 tools/pesochnica/sborka.py
"""
import base64, io, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(os.path.dirname(HERE))
OUT = os.environ.get('SEASON_OUT') or os.path.join(HERE, 'out')

sys.path.insert(0, HERE)
from vstavki import HOOKS, PESOCHNICA, modul, vstavki   # вставки живой арены: общий список с игрой


def zhivaya(layer, live):
    """Слой нырка с живой ареной: текст dive7-next.js встаёт внутрь DV3, вставки связывают его с кадром. Карточки с опорой и следы: только песочница."""
    cards = open(os.path.join(HERE, 'kartochki.js'), encoding='utf-8').read()
    return modul(vstavki(layer, HOOKS + PESOCHNICA), live.rstrip('\n') + '\n' + cards)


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
MALOY54 = os.path.join(APP, 'art', 'maloy-katanie-v54')


def webp(path):
    """Та же картинка без потерь, но легче: рисунки пакета в PNG весят 1,4 МБ, в WebP без потерь 0,25 МБ. Точки сверяются здесь же, иначе сборка останавливается."""
    from PIL import Image
    im = Image.open(path).convert('RGBA'); b = io.BytesIO(); im.save(b, 'WEBP', lossless=True, quality=100, method=6, exact=True)
    assert Image.open(io.BytesIO(b.getvalue())).convert('RGBA').tobytes() == im.tobytes(), path
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()


def maloy_png():
    """Малой v5.2: ленты (mb_), переходы (mt_); v5.4: то же с приставкой m4; тестовая шайба; для сравнения старые ленты героя из игры."""
    A = {'mpuck': durl(os.path.join(MALOY, 'puck-test.png'), 'image/png')}
    assert open(os.path.join(MALOY, 'puck-test.png'), 'rb').read() == open(os.path.join(MALOY54, 'puck.png'), 'rb').read()   # шайба у двух пакетов одна
    for d in 'n ne e se s sw w nw'.split():
        for pre, root in (('m', MALOY), ('m4', MALOY54)): A[pre + 'b_' + d] = webp(os.path.join(root, 'out', 'ice_hero_skate_%s.png' % d))
        A['ice_hero_skate_' + d] = durl(os.path.join(APP, 'assets', 'ice_hero_skate_%s.png' % d), 'image/png')
    for pre, root in (('m', MALOY), ('m4', MALOY54)):
        for f in sorted(os.listdir(os.path.join(root, 'bridges'))):
            if f.endswith('.png'): A[pre + 't_' + f[:-4]] = webp(os.path.join(root, 'bridges', f))
    return A


def maloy_data(root, po_noge=False):
    """Ритм, переходы и шайба как в order.json; коньки: [x, y, предварительно] для L и R, null когда нога в воздухе. po_noge: «предварительно» у каждой ноги своё (в v5.4 общий признак кадра остался от прошлой разметки). Опоры старых лент из match8.json."""
    o = json.load(open(os.path.join(root, 'bridges', 'order.json'), encoding='utf-8'))
    c = json.load(open(os.path.join(root, 'contacts', 'blade_contacts_v1.json'), encoding='utf-8')); feet = {}
    for f in c['frames']:
        feet.setdefault(f['dir'], [None] * 16)[f['phase'] - 1] = [f[k]['contact_xy'] + [1 if (f[k] if po_noge else f)['preliminary'] else 0] if f[k]['on_ice'] and not f[k]['lift_off'] else None for k in 'LR']
    m = json.load(open(os.path.join(APP, 'art', 'pixellab-match-8storon-19dec', 'assets', 'match8.json'), encoding='utf-8'))
    for p in o['turns'].values():
        for r in p: r.pop('anchor_xy', None); r.pop('step', None)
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
    for mark, val in (('/*FONTS*/', fonts), ('<!--ARENY-->', chunks), ('/*ARENAS*/null', J(L)), ('/*ASSETS*/null', json.dumps(assets(), separators=(',', ':'))), ('/*MDATA*/null', json.dumps({'v52': maloy_data(MALOY), 'v54': dict(maloy_data(MALOY54, True), cell=[88, 84, 44, 68], pre='m4')}, separators=(',', ':'))), ('/*MALOY*/', open(os.path.join(HERE, 'maloy.js'), encoding='utf-8').read()), ('/*LAYER*/', layer), ('/*APP*/', js)):
        assert html.count(mark) == 1, mark
        html = html.replace(mark, val)
    p = os.path.join(OUT, 'pesochnica-areny.html')
    open(p, 'w', encoding='utf-8').write(html)
    print('песочница арены: %s, %d КБ (слой %d КБ, семь арен %d КБ)' % (p, len(html.encode('utf-8')) // 1024, len(layer.encode('utf-8')) // 1024, len(chunks.encode('utf-8')) // 1024))
    for a in L['list']:
        print('  %-8s' % a['id'], ', '.join('%s %d КБ' % (n, len(J(T['arena_' + a['id'] + s]).encode('utf-8')) // 1024) for n, s in (('В', '_v'), ('Б', '_pix'), ('как сейчас', ''))))


if __name__ == '__main__':
    main()
