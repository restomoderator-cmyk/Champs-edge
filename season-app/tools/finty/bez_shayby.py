# Убирает шайбу, которую PixelLab нарисовал на крюке в лентах лакросса: шайбу рисует игра (на крюке кадра).
# Справа (ice_hero_lacrosse): блок 6x2 «######/##==##» прямо над крюком. Слева (новая лента): шайба цвета #c98a5e
# с обводкой: убираем точки #c98a5e вдали от лица и обводку, которая держалась только за них.
import sys, os
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kryuk
K, M, SK, SK2 = (0x18, 0x14, 0x25), (0x26, 0x2b, 0x44), (0xc9, 0x8a, 0x5e), (0xe8, 0xb7, 0x96)
def block(im):
    px = im.load(); w, h = im.size; n = 0
    for y in range(1, h - 2):
        for x in range(w - 6):
            r1 = [px[x + i, y] for i in range(6)]; r2 = [px[x + i, y + 1] for i in range(6)]
            if all(p[3] and p[:3] == K for p in r1) and [p[:3] if p[3] else None for p in r2] == [K, K, M, M, K, K] \
               and all(not px[x + i, y - 1][3] for i in range(6)) and px[x + 2, y + 2][3] and px[x + 2, y + 2][:3] == K:
                for i in range(6): px[x + i, y] = (0, 0, 0, 0); px[x + i, y + 1] = (0, 0, 0, 0)
                n += 1
    return n
def skin(im, tip=None):
    px = im.load(); w, h = im.size
    face = [(x, y) for y in range(h) for x in range(w) if px[x, y][3] and px[x, y][:3] == SK2]
    pk = [(x, y) for y in range(h) for x in range(w) if px[x, y][3] and px[x, y][:3] == SK and not any(abs(x - a) <= 3 and abs(y - b) <= 3 for a, b in face) and (tip is None or (x - tip[0]) ** 2 + (y - tip[1]) ** 2 <= 100)]
    S = set(pk)
    for x, y in pk: px[x, y] = (0, 0, 0, 0)
    # обводка шайбы: тёмные точки рядом с убранными, у которых нет соседа-заливки клюшки и нет других не тёмных соседей
    for _ in range(2):
        rm = []
        for y in range(h):
            for x in range(w):
                p = px[x, y]
                if not (p[3] and p[:3] == K): continue
                nb = [(x + dx, y + dy) for dx in (-1, 0, 1) for dy in (-1, 0, 1) if (dx or dy) and 0 <= x + dx < w and 0 <= y + dy < h]
                if not any(q in S for q in nb): continue
                if any(px[a, b][3] and px[a, b][:3] != K for a, b in nb): continue
                solid = sum(1 for a, b in nb if px[a, b][3])
                if solid <= 4: rm.append((x, y))
        for x, y in rm: px[x, y] = (0, 0, 0, 0); S.add((x, y))
    return len(pk)
if __name__ == '__main__':
    mode, src, out = sys.argv[1:4]; im = Image.open(src).convert('RGBA'); fw = 64; n = im.width // fw; tot = 0
    for k in range(n):
        f = im.crop((k * fw, 0, k * fw + fw, 64))
        if mode == 'block': c = block(f)
        else:
            # только у конца клюшки (радиус 10): тени шеи и запястья не трогаем
            a = kryuk.analyze(f, 0); c = skin(f, a['tip'] if a.get('ok') else (-99, -99))
        tot += c; im.paste(f, (k * fw, 0))
        print(k, c)
    im.save(out)
