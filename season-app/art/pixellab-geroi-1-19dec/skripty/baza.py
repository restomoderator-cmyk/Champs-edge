"""Опорный кадр героя (спокойно, рот закрыт): только контур и глаза. 3 копии игрового кадра. python3 baza.py <hero> [метка]"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl, lib, lica
hero = sys.argv[1]; tag = sys.argv[2] if len(sys.argv) > 2 else "a"
V = "_v2" if hero in ("hero3", "hero4") else ""
f = f"{lib.ROOT}/вход/{hero}_norm_c{V}_2x.png"
if not os.path.exists(f): lib.x2(lib.frame40(hero, "norm_c")).save(f)
line = ("add a dark outline (#181425), exactly 1 chunky dot thick, around the whole outer silhouette: hair, sides of the head, jaw, chin line, neck, shoulders. "
        "Redraw only the eyes: each eye is a level horizontal dark navy bar 5 dots wide and 2 dots tall with one white glint dot at its top right end, ordinary open eyes, level, no slant, no eye whites.")
d = (lica.WHO[hero] + ", calm face.\n" + "".join(f"Image {i+1}: {line}\n" for i in range(3)) +
     "Change ONLY the outline and the eyes. Keep everything else dot for dot: haircut and hair colours, brows, nose, mouth, wrinkles, skin colours, face width, head size, neck, clothes, size and position. "
     "Do not zoom, do not crop, do not move the head. Not anime. No hands. Do not outline eyes, nose or mouth. Chunky 2x2 dots, flat colours, no text, transparent background.")
print(len(d)); pl.pro_edit(f"ответы/{hero}/baza_{tag}", [f] * 3, d, (80, 80))
