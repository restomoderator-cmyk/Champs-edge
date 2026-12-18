"""Круг 2: эмоции на трёх ракурсах. Pro edit-images-v2, edit_with_text. Вход: опорные кадры 2x (анфас v2, 3/4 и профиль владельца).
krug2.py radost  -> проба: радость, 3 ракурса по 2 копии
krug2.py ostalnye -> обида, решимость, растерянность на 3 ракурсах (9 кадров)"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl
D = pl.ROOT + "/кадры 2x/"
A, T, P = D + "maloy_anfas_v2.png", D + "maloy_34_vladelec.png", D + "maloy_profil_vladelec.png"
VID = {A: "front view", T: "3/4 view", P: "right profile"}
def lst(xs): return "".join(f"Image {i+1}: {x}\n" for i, x in enumerate(xs))
E = {
 "radost": "JOY: wide open happy smile showing a white row of teeth, eyes squeezed into happy upward arcs (^ ^), brows raised, cheeks lifted",
 "obida": "SULKING, offended pout: eyes look away to the side, upper eyelids half lowered, mouth pressed and pulled to one side, lips pouted, brows low and flat, light pink blush on the cheek",
 "reshimost": "DETERMINATION: brows pulled together and angled down to the nose, eyes open looking straight ahead, lips pressed in a firm straight line, jaw set",
 "rasteryan": "CONFUSED, lost: inner brow ends raised high (worried slanted brows), eyes open looking to the side, mouth a small round 'o'",
}
COMMON = ("Change ONLY the facial expression (brows, eyes, mouth, blush). Keep everything else dot for dot: head shape and size, dark outline, hair, ear, nose, jaw, chin line, "
          "neck, turquoise jersey, view angle. Expression is exaggerated and readable like an emoji, but the same boy of 12. Brows stay brown (#6E4A34). "
          "Chunky 2x2 dots, flat colors, no hands, no fingers, no text, no extra details, transparent background.")
def go(name, pairs):
    srcs = [s for s, _ in pairs]
    pl.pro_edit("ответы/" + name, srcs, "One boy, head close-up.\n" + lst([f"({VID[s]}) {E[e]}." for s, e in pairs]) + COMMON, (80, 80))
m = sys.argv[1]
if m == "radost": go("k2_radost", [(A, "radost"), (T, "radost"), (P, "radost")] * 2)
if m == "ostalnye": go("k2_ostalnye", [(s, e) for e in ("obida", "reshimost", "rasteryan") for s in (A, T, P)])
print(pl.balance())
