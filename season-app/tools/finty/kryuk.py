# Поиск крюка клюшки в каждом кадре лент финтов (19.12.2026).
# Клюшка в лентах PixelLab: тонкая линия #262b44 с обводкой #181425. Ищем «тонкие» тёмные точки
# (рядом нет формы, кожи, шлема), берём самую большую связную тонкую часть (клюшку) и её конец,
# дальний от рук. Крюк = последние 6-8 точек клюшки; шайба ложится на его середину.
import sys, json
from PIL import Image
DARK = {(0x18, 0x14, 0x25), (0x26, 0x2b, 0x44)}
def frames(path, fw=64):
    im = Image.open(path).convert('RGBA'); return im, im.width // fw
def analyze(im, k, fw=64):
    W = H = fw; px = im.load(); x0 = k * fw
    def P(x, y):
        if x < 0 or y < 0 or x >= W or y >= H: return None
        return px[x0 + x, y]
    def dark(p): return p is not None and p[3] > 0 and p[:3] in DARK
    def solid(p): return p is not None and p[3] > 0
    # тело: все непрозрачные не тёмные точки (форма, кожа, шлем, лезвия коньков)
    body = [(x, y) for y in range(H) for x in range(W) if solid(P(x, y)) and not dark(P(x, y))]
    bx = sum(p[0] for p in body) / len(body); by = sum(p[1] for p in body) / len(body)
    jer = [(x, y) for y in range(H) for x in range(W) if solid(P(x, y)) and P(x, y)[:3] in {(0x17, 0xa7, 0xb8), (0x0b, 0x5f, 0x6b)}]
    jx = sum(p[0] for p in jer) / len(jer); jy = sum(p[1] for p in jer) / len(jer)
    R = 2
    thin = set()
    for y in range(H):
        for x in range(W):
            if not dark(P(x, y)): continue
            ok = True
            for dy in range(-R, R + 1):
                for dx in range(-R, R + 1):
                    q = P(x + dx, y + dy)
                    if solid(q) and not dark(q): ok = False
            if ok: thin.add((x, y))
    # связные части тонких точек
    seen = set(); comps = []
    for p in thin:
        if p in seen: continue
        st = [p]; seen.add(p); c = []
        while st:
            a = st.pop(); c.append(a)
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1):
                    b = (a[0] + dx, a[1] + dy)
                    if b in thin and b not in seen: seen.add(b); st.append(b)
        comps.append(c)
    comps.sort(key=len, reverse=True)
    if not comps or len(comps[0]) < 10: return {'ok': False, 'why': 'клюшка не видна', 'n': len(comps[0]) if comps else 0, 'body': [round(jx, 1), round(jy, 1)]}
    # клюшку перекрывают перчатки, поэтому она может распасться на куски: берём все тонкие куски от 8 точек
    # и самый дальний от центра свитера конец среди них
    MID = (0x26, 0x2b, 0x44)
    # кусок клюшки: от 8 точек и с заливкой #262b44 внутри (у коньков и обводки тела её нет)
    good = [c for c in comps if len(c) >= 8 and sum(1 for p in c if P(*p)[:3] == MID) >= 3]
    if not good: return {'ok': False, 'why': 'клюшка не видна', 'body': [round(jx, 1), round(jy, 1)]}
    st = [p for c in good for p in c]
    tip = max(st, key=lambda p: (p[0] - jx) ** 2 + (p[1] - jy) ** 2)
    st = next(c for c in comps if tip in c)
    # крюк: точки клюшки в радиусе 7 от конца
    hk = [p for p in st if (p[0] - tip[0]) ** 2 + (p[1] - tip[1]) ** 2 <= 49]
    hx = sum(p[0] for p in hk) / len(hk); hy = sum(p[1] for p in hk) / len(hk)
    top = min(p[1] for p in hk); bot = max(p[1] for p in hk)
    # лезвие на льду: низ крюка у нижней строки фигуры (коньки на 61-й строке ленты)
    onice = bot >= 56
    return {'ok': True, 'tip': list(tip), 'hook': [round(hx, 1), round(hy, 1)], 'top': top, 'bot': bot, 'ice': onice, 'n': len(st), 'body': [round(jx, 1), round(jy, 1)]}
# кадры, где герой стоит спиной: шайба лежит перед ним, то есть за телом, рисуется под фигурой
SPINOY = {'ice_hero_spinorama': [2, 3, 4, 5, 6]}
# кадры замаха: крюк в воздухе, шайба на льду (её ведёт игра, см. pl-next.js)
ZAMAH = {'ice_hero_pump_fake': [2, 3, 4, 5], 'ice_f_shot_l': [1, 2, 3, 4], 'ice_hero_lacrosse_l': []}
def lenta(path):
    import os
    im, n = frames(path); name = os.path.basename(path)[:-4]
    fr = []
    for k in range(n):
        a = analyze(im, k)
        if not a['ok']: fr.append({'k': k, 'est': False, 'pochemu': a['why']}); continue
        up = not a['ice']
        hx = a['hook'][0]
        sy = (a['top'] - 3) if up else (a['bot'] - 2)
        fr.append({'k': k, 'est': True, 'kryuk': a['hook'], 'konec': a['tip'], 'shayba': [round(hx, 1), sy], 'na_ldu': a['ice'],
                   'za_spinoy': k in SPINOY.get(name, []), 'zamah': k in ZAMAH.get(name, []), 'istochnik': 'авто'})
    d = 'left' if name.endswith('_l') else 'right'
    return {'lenta': name + '.png', 'dir': d, 'w': 64, 'h': 64, 'ax': 6 if d == 'left' else 7, 'ay': 7,
            'note': 'Координаты в точках кадра 64x64 (от левого верхнего угла кадра). kryuk: середина крюка, konec: конец клюшки, shayba: центр шайбы на крюке (на льду: низ шайбы на уровне низа крюка; крюк поднят: шайба лежит на крюке сверху). Найдено по пикселям: tools/finty/kryuk.py.',
            'frames': fr}
if __name__ == '__main__':
    import os
    for path in sys.argv[1:]:
        j = lenta(path); out = path[:-4] + '.kryuk.json'
        json.dump(j, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        bad = [f['k'] for f in j['frames'] if not f['est']]
        print(out, len(j['frames']), 'кадров', 'без крюка:', bad)
