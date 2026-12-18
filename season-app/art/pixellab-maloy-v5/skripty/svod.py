"""Сведение ответа Pro: сетка 2x -> 1x (40x40), цвета к чистой палитре. Кадр целиком от генератора.
svesti(файл) -> Image 1x; save(имя, img) кладёт 1x и 2x, готовые имена не перезаписывает."""
import os
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAL = [(0x3C,0x1C,0x0F),(0x4C,0x34,0x26),(0xE8,0xB7,0x96),(0xC9,0x8A,0x5E),(0x18,0x14,0x25),(255,255,255),
       (0x2C,0xE8,0xF5),(0x23,0xBA,0xC4),(0x1D,0x97,0x9F),(0x18,0x6C,0x90),(0x6E,0x4A,0x34),
       (0xF0,0xA4,0x98),   # румянец
       (0x68,0x20,0x20),   # рот внутри
       (0xA0,0x28,0x38),   # язык / губа
       (0x8C,0xD8,0xF8)]   # слеза
def near(p): return min(PAL, key=lambda c: sum((a-b)**2 for a, b in zip(c, p[:3])))
def svesti(f):
    a = Image.open(f).convert("RGBA"); w, h = a.size
    o = Image.new("RGBA", (w//2, h//2), (0,0,0,0))
    for y in range(h//2):
        for x in range(w//2):
            ps = [a.getpixel((2*x+i, 2*y+j)) for i in (0,1) for j in (0,1)]
            if sum(p[3] > 127 for p in ps) >= 2:
                ps = [p for p in ps if p[3] > 127]
                p = max(set(ps), key=ps.count)
                o.putpixel((x, y), near(p) + (255,))
    return o
def brovi(o):
    """Брови к #6E4A34: точки цвета волос, не связанные с шапкой волос (отдельные островки на лице)."""
    HAIR = {(0x3C,0x1C,0x0F), (0x4C,0x34,0x26)}; px = o.load(); w, h = o.size
    seen = set(); comps = []
    for y in range(h):
        for x in range(w):
            if (x, y) in seen or not px[x, y][3] or px[x, y][:3] not in HAIR: continue
            st = [(x, y)]; seen.add((x, y)); comp = []
            while st:
                cx, cy = st.pop(); comp.append((cx, cy))
                for nx, ny in ((cx+1, cy), (cx-1, cy), (cx, cy+1), (cx, cy-1)):
                    if 0 <= nx < w and 0 <= ny < h and (nx, ny) not in seen and px[nx, ny][3] and px[nx, ny][:3] in HAIR:
                        seen.add((nx, ny)); st.append((nx, ny))
            comps.append(comp)
    big = max(comps, key=len)
    for comp in comps:
        if comp is not big and len(comp) <= 14 and max(y for _, y in comp) <= 22:  # прядь под ухом не трогать
            for x, y in comp: px[x, y] = (0x6E, 0x4A, 0x34, 255)
    return o
def save(name, o):
    for d, k in (("кадры 1x", 1), ("кадры 2x", 2)):
        f = f"{R}/{d}/{name}.png"
        if os.path.exists(f): print("есть, пропуск:", f); continue
        o.resize((o.width*k, o.height*k), Image.NEAREST).save(f)
if __name__ == "__main__":
    import sys
    for arg in sys.argv[1:]:
        name, src = arg.split("=")
        save(name, svesti(f"{R}/ответы/{src}.png"))
