"""Лица героя в нашем стиле: 6 игровых эмоций (рот закрыт или открыт) одним запросом edit-images-v2.
    python3 lica.py <hero> <c|o> [метка] [seed]"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl, lib
WHO = {
 "hero2": "One young man about 18 years old, a hockey player, front view, head and shoulders, dark brown hair, turquoise hockey sweater",
 "hero3": "One adult man about 30 years old, a hockey player, front view, head and shoulders, dark brown hair, light stubble shading on the jaw and chin, turquoise hockey sweater",
 "hero4": "One old man about 65 years old, a former hockey player, front view, head and shoulders, grey hair, grey brows, clean-shaven, wrinkles, dark navy track jacket",
 "kid": "One small boy about 8 years old, front view, head and shoulders, bright orange-blond hair, turquoise hockey sweater",
 "hero": "One teenage boy, a hockey player, front view, head and shoulders, dark brown hair, turquoise hockey sweater",
}
BROW = {"hero2": "light brown #6E4A34", "hero3": "light brown #6E4A34", "hero": "light brown #6E4A34", "hero4": "grey", "kid": "darker orange-brown"}
EMO = {
 "norm": "calm face, mouth is a short straight closed line",
 "joy": "joy: wide smile showing a white row of teeth, eyes a little narrowed but open, brows raised",
 "sad": "sad and hurt: inner ends of the brows raised high, mouth corners clearly down, lower lip pushed out",
 "smirk": "sly smirk: one corner of the mouth clearly raised, one brow raised higher than the other",
 "stern": "stern and determined: brows drawn low together to the nose, mouth straight and tight",
 "wow": "surprised: brows raised high, each eye is a dark navy block 4 dots wide and 3 dots tall with one white glint dot, NO eye whites around it, mouth slightly open as a small flat dark slit",
}
TALK = {
 "norm": "calm face, he is speaking: mouth open, a small dark opening 4 dots wide 2 dots tall",
 "joy": "joy, he is laughing and speaking: wide open smile with a white row of upper teeth and dark inside below, eyes a little narrowed but open",
 "sad": "sad and hurt, he is speaking: inner ends of the brows raised, mouth open small with corners down",
 "smirk": "sly smirk, he is speaking: mouth open on one side, one corner raised, one brow higher than the other",
 "stern": "stern, he is speaking angrily: brows drawn low together to the nose, mouth open flat showing a white row of teeth",
 "wow": "surprised, he is speaking: brows raised high, each eye is a dark navy block 4 dots wide and 3 dots tall with one white glint dot, NO eye whites around it, mouth open as a flat dark rectangle 3 dots wide 3 dots tall",
}
def desc(hero, kind):
    E = EMO if kind == "c" else TALK
    d = WHO[hero] + ". Six facial expressions of the same face.\n" + "".join(f"Image {i+1}: {E[e]}.\n" for i, e in enumerate(E))
    d += ("Redraw every image in one style. Add a dark outline (#181425), exactly 1 chunky dot thick, around the whole outer silhouette: hair, sides of the head, ears, jaw, chin line, neck, shoulders. "
          "Eyes: each eye is a level horizontal dark navy bar 5 dots wide and 2 dots tall with one white glint dot at its top right end: ordinary open eyes, level, horizontal, no slant. "
          f"Eyebrows {BROW[hero]}. The expression is exaggerated so it reads on a small phone screen, like an emoji, but no shock. "
          "Keep the same person: same haircut and hair colours, same face width and head size, same skin colours, small nose, ears, neck, same clothes and colours, same size and position. "
          "Not anime: no blush, no arc eyes, no big eye whites, no big red mouth, no round o mouth. No hands, no tears. Do not outline eyes, nose or mouth. "
          "Chunky 2x2 dots, flat colours, no text, transparent background.")
    return d
if __name__ == "__main__":
    hero, kind = sys.argv[1], sys.argv[2]; tag = sys.argv[3] if len(sys.argv) > 3 else "a"; seed = int(sys.argv[4]) if len(sys.argv) > 4 else None
    srcs = []; V = "_v2" if hero in ("hero3", "hero4") else ""
    for e in EMO:
        f = f"{lib.ROOT}/вход/{hero}_{e}_{kind}{V}_2x.png"
        if not os.path.exists(f): lib.x2(lib.frame40(hero, f"{e}_{kind}", dy=1)).save(f)
        srcs.append(f)
    d = desc(hero, kind); print(len(d))
    pl.pro_edit(f"ответы/{hero}/lica_{kind}_{tag}", srcs, d, (80, 80), seed=seed)
