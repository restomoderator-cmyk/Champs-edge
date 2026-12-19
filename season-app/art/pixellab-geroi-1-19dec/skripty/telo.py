"""Фигуры героя: игровая фигура с новой головой (как её соберёт игра) уходит в PixelLab за контуром.
    python3 telo.py <hero> <pose> [метка]      запрос
Сведение: sbor_tela.py"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl, lib
from PIL import Image
def off(hero, pose):
    if hero == "hero": return 15 if pose == "stand" else 10 if pose.startswith("stand_kit") else 9
    if hero == "kid": return 18 if pose.startswith("sit") else 12
    return lib.OFF[hero]
def face(hero, emo="norm_c"):
    return lib.op(f"{lib.ROOT}/assets/{hero}/fc_{hero}_{emo}.png")
def sad_eyes(im):
    """Глаза старого рисунка (###o над #####) в позах с опущенной головой заменяются нашим грустным глазом: ##### и ####o (блик внизу)."""
    p = im.load(); n = 0; I = lib.INK[:3]
    def ink(x, y): return 0 <= x < im.width and 0 <= y < im.height and p[x, y][3] == 255 and p[x, y][:3] == I
    for y in range(1, im.height - 1):
        for x in range(1, im.width - 5):
            if all(ink(x + i, y) for i in range(5)) and not ink(x - 1, y) and not ink(x + 5, y):
                for y2 in (y - 1, y + 1):
                    k = sum(ink(x + i, y2) for i in range(5))
                    if 2 <= k <= 4 and any(p[x + i, y2][:3] == (255, 255, 255) for i in range(5)):
                        t, b = min(y, y2), max(y, y2)
                        for i in range(5): p[x + i, t] = lib.INK; p[x + i, b] = lib.INK
                        p[x + 4, b] = (255, 255, 255, 255); n += 1
    return n
def foot(hero, pose):
    """Голова, которая в игре ляжет на фигуру, и строка фигуры, с которой она начинается. У hero это вся голова (на 2 строки выше файла лица)."""
    if hero == "hero": return lib.op(f"{lib.ROOT}/kadry/hero/golova.png"), off(hero, pose) - 2
    return face(hero), off(hero, pose)
def composite(hero, pose):
    """Игровая фигура + новая голова на месте, куда её нарисует игра. У поз *_sad и *_top своя голова: не трогаем."""
    b = lib.op(lib.A + f"ch_{hero}_{pose}.png")
    if pose.endswith("_sad") or pose.endswith("_top"):
        assert sad_eyes(b) == 2, (hero, pose); return b
    o = off(hero, pose); old = lib.op(lib.A + f"fc_{hero}_norm_c.png"); new = face(hero); p = b.load(); q = old.load(); n = new.load()
    for y in range(old.height):
        for x in range(40):
            if 0 <= y + o < 84 and q[x, y][3] and (hero == 'hero' or n[x, y][3] or y < old.height - 6): p[x, y + o] = (0, 0, 0, 0)
    hd, hy = foot(hero, pose); b.alpha_composite(hd, (0, hy))
    top = lib.A + f"ch_{hero}_{pose}_top.png"
    if os.path.exists(top):
        t = lib.op(top); sad_eyes(t); b.alpha_composite(t)
    return b
WHO = {"hero2": "a young man about 18, dark brown hair, turquoise hockey sweater with a square emblem, navy trousers, dark shoes",
       "hero3": "an adult man about 30, dark brown hair, stubble, turquoise hockey sweater with a square emblem, navy trousers, dark shoes",
       "hero4": "an old man about 65, grey hair, dark navy track suit, dark shoes",
       "kid": "a small boy about 8, orange-blond hair, turquoise hockey sweater with a square emblem, navy trousers, dark shoes",
       "hero": "a teenage boy, dark brown hair, turquoise hockey sweater with a square emblem, navy trousers, dark shoes",
       "grandfather": "an old hockey coach with grey hair and a grey beard, dark navy track suit with a red zipper, dark shoes"}
POSE = {"stand": "standing, arms down along the body", "sit": "sitting, legs shorter, arms down", "sit_hand": "sitting, one arm raised straight up with an open hand",
        "sit_sad": "sitting, head bowed down, both hands on the head, upset", "stand_hand": "standing, one hand pointing to the side",
        "sit_look": "sitting, arms down", "slump": "sitting slumped, both hands on the head", "stand_kit": "standing in hockey sweater, arms down",
        "stand_kit_note": "standing, holding a white sheet of paper with both hands", "up": "sitting, one arm raised straight up",
        "cross": "standing, arms crossed on the chest", "note": "standing, holding an open olive-green notebook with both hands", "paper": "standing, holding a newspaper with both hands",
        "point": "standing, one hand raised with the index finger up", "sit_note": "sitting, holding an open olive-green notebook with both hands", "sit_paper": "sitting, holding a newspaper with both hands"}
def desc(hero, pose):
    d = (f"Full-body game sprite, front view: {WHO[hero]}; {POSE[pose]}.\n"
         "Image 1: add a dark outline (#181425), exactly 1 chunky dot thick, around the whole outer silhouette of the body: shoulders, both arms, hands, torso, legs and shoes, "
         "and a thin dark line where an arm or a hand lies over the torso so it reads apart. The head already has its outline: keep it.\n")
    if pose.endswith("_sad"):
        d += ("The head also gets the same outline (hair, sides of the head, jaw). Eyes: level dark navy bars with one white glint dot, no slant, no eye whites. ")
    d += ("Change ONLY the outline. Keep everything inside dot for dot: head, hair, face, eyes, mouth, hands, clothes, emblem, stripes, colours, pose, size and position. "
          "Do not zoom, do not crop, do not move the figure. Do not outline eyes, nose or mouth. Not anime. Chunky 2x2 dots, flat colours, no text, transparent background.")
    return d
def vhod(hero, pose):
    c = Image.new("RGBA", (44, 88)); c.alpha_composite(composite(hero, pose), (2, 2)); return lib.x2(c)
if __name__ == "__main__":
    hero, pose = sys.argv[1], sys.argv[2]; tag = sys.argv[3] if len(sys.argv) > 3 else "a"
    f = f"{lib.ROOT}/вход/{hero}_telo_{pose}_2x.png"; vhod(hero, pose).save(f)
    pl.pro_edit(f"ответы/{hero}/telo_{pose}_{tag}", [f], desc(hero, pose), (88, 176))
