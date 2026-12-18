"""Круг 2: эмоции на трёх ракурсах, без контура и без «аниме». Вход: спокойные кадры этого круга (кадры 2x).
krug2.py a -> радость и обида; krug2.py b -> решимость и растерянность (по 6 кадров, по 2 варианта)."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl
D = pl.ROOT + "/кадры 2x/"
A, T, P = D + "maloy_anfas_norm.png", D + "maloy_34_norm.png", D + "maloy_profil_norm.png"
VID = {A: "front view", T: "3/4 view", P: "right profile"}
def lst(xs): return "".join(f"Image {i+1}: {x}\n" for i, x in enumerate(xs))
E = {
 "radost": "JOY: wide smile showing one white row of teeth, mouth corners up; eyes stay dark slits, squinted narrower (1 dot tall) but OPEN, straight, NOT curved arcs; brows slightly raised",
 "obida": "SULKING, offended: brows low and flat, pressed down on the eyes; eyes stay dark slits, narrower; small mouth with corners down and lower lip pushed out",
 "reshimost": "DETERMINATION: brows pulled together and slanted down to the nose; eyes stay dark slits looking ahead; lips pressed in a firm straight line",
 "rasteryan": "CONFUSED, lost: brows like a roof, inner ends raised high, outer ends down; eyes stay dark slits; mouth slightly open as a flat dark horizontal slit 3 dots wide, 1 dot tall (not a round 'o')",
}
COMMON = ("Change ONLY brows, eyes and mouth. Keep everything else dot for dot: head shape and size, hair, ear, nose, jaw, chin, neck, turquoise jersey, view angle. "
          "Realistic western retro pixel art, NOT anime, NOT chibi: no blush, no pink cheeks, no big eyes, no eye whites, no curved '^' eyes, no sparkles, no tears. "
          "Eyes are always narrow dark slits with one white glint. No outline around the face: lineless, the skin edge has no dark line. "
          "The same boy of 12. Brows brown (#6E4A34). Chunky 2x2 dots, flat colors, no hands, no fingers, no text, transparent background.")
def go(name, es):
    pairs = [(s, e) for e in es for s in (A, T, P)]
    desc = "One boy, head close-up.\n" + lst([f"({VID[s]}) {E[e]}." for s, e in pairs]) + COMMON
    print(len(desc))
    pl.pro_edit("ответы/" + name, [s for s, _ in pairs], desc, (80, 80))
m = sys.argv[1]
if m == "a": go("k2_radost_obida", ["radost", "obida"])
if m == "b": go("k2_reshimost_rasteryan", ["reshimost", "rasteryan"])
print(pl.balance())
