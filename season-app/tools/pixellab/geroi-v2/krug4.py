"""Круг 4: эмоции Малого правкой опорных кадров. Pro (edit-images-v2): N копий опорного кадра, в каждой своя эмоция.
80x80: 9 кадров за запрос; 88x80 (профиль в шлеме): 4 кадра. Каждый запрос 10 генераций, приходит по 2 варианта."""
import pl, sys
from PIL import Image
from krug2 import lst
V = pl.ROOT + "/вход/"; R = pl.ROOT + "/Малой/ответы/"
EMO = [
 ("morg", "blink: eyes closed as short flat dark lines, no glint; calm mouth."),
 ("radost", "joy: big happy smile with mouth corners up and a white row of teeth, eyebrows raised a little, eyes stay narrow slits with the glint."),
 ("smeh", "laughing out loud: eyes closed as happy upward arcs, mouth wide open with white upper teeth and dark inside."),
 ("udivlenie", "mild surprise, a soft 'oh?': eyebrows raised 2 pixels higher, eyes one pixel taller, small closed-to-round 'o' mouth. Not shocked."),
 ("trevoga", "worried, anxious: inner ends of the eyebrows raised (sad slant), eyes looking slightly aside, mouth a small wavy uneasy line. Not shocked, not crying."),
 ("strah", "scared: eyebrows raised and slanted, eyes taller (dark rectangles 4 pixels high with the white glint), mouth open small with a wavy lower edge, teeth clenched."),
 ("podvel", "he feels he let everyone down: eyebrows in a steep sad slant, eyes glossy, lower lip bitten, exactly ONE light-blue tear drop under one eye."),
 ("styd", "ashamed: eyes looking down (slits lowered, no glint), eyebrows slanted, mouth small and tight, a pink blush patch on the cheek."),
 ("obida", "offended, sulking: cheeks puffed out, lips pouted in a small pushed-out mouth, eyebrows frowning, eyes narrowed looking aside."),
 ("zlost", "angry at himself: eyebrows pulled down hard toward the nose in a V, eyes narrowed, mouth a clenched line showing gritted teeth."),
 ("reshimost", "determined: eyebrows lowered and angled toward the nose, eyes narrow and sharp, mouth a firm straight line with a slight confident corner."),
 ("sobran", "focused and collected: eyebrows level and slightly lowered, calm narrow eyes, mouth a short firm straight line."),
 ("hitrost", "sly, cunning: one eyebrow raised, the other lowered, eyes narrowed, a crooked smirk lifted at one corner."),
 ("ustalost", "tired: eyelids half lowered over the eyes, eyebrows relaxed and drooping at the outer ends, mouth slightly open and slack, a small sweat drop on the temple."),
 ("vostorg", "delighted, in awe: eyebrows raised high, eyes wide open and sparkling (taller dark eyes with two white glints), big open happy smile."),
 ("vniz", "looks down: eyelids lowered, the dark slits sit 2 pixels lower, no glint, calm mouth."),
 ("oy", "winces 'ouch': eyes squeezed shut as short angled lines, eyebrows pulled together, mouth stretched in a grimace showing teeth."),
 ("ulybka", "small calm friendly smile: mouth corners slightly up, everything else unchanged."),
]
KEEP = ("Keep everything else pixel-exact in every image: head shape and angle, wide square face, hair or helmet, ear, neck, turquoise jersey, position and size. "
        "Unless the line says otherwise, eyes are narrow dark horizontal slits with one white glint pixel; never white eyeballs with round pupils. "
        "Eyebrows are thin, of the hair color, a little lighter than the hair. Flat skin color without noise. No hands. Same chunky pixel size, flat colors.")
def crop80(src, dst):
    Image.open(src).crop((0, 0, 80, 80)).save(dst); return dst
BASES = {
 "anfas": (crop80(V + "maloy_anfas_2x_80x96.png", V + "maloy_anfas_2x_80x80.png"), (80, 80), 9, "front view, no helmet"),
 "34": (crop80(R + "k2_04_pro_vidy_02.png", V + "maloy_34_opora_80x80.png"), (80, 80), 9, "three-quarter view, no helmet"),
 "shlem34": (R + "k3_01_pro_shlem_00.png", (80, 80), 9, "three-quarter view, in his hockey helmet"),
 "shlemprofil": (R + "k3_02_pro_shlem_profil_00.png", (88, 80), 4, "side profile, in his hockey helmet; only one eye and one eyebrow are visible"),
}
def go(view, emos=None, tag="", keep=None):
    src, size, n, what = BASES[view]
    emos = emos or [e for e in EMO if not (view == "shlemprofil" and e[0] in ("vniz", "oy", "ulybka"))]
    if view == "shlemprofil": emos = emos + [EMO[-1]]
    for i in range(0, len(emos), n):
        part = emos[i:i + n]
        name = f"Малой/ответы/k4_{view}{tag}_{i // n + 1}_" + "-".join(e[0] for e in part)
        desc = f"{len(part)} copies of the same boy hockey player ({what}). Change ONLY the facial expression (eyebrows, eyes, mouth), a different one in each image. Expressions are clear and exaggerated like emoji, readable at a glance:\n" + lst([e[1] for e in part]) + (keep or KEEP)
        pl.pro_edit(name, [src] * len(part), desc, size)
if __name__ == "__main__":
    global_keep = None
    for v in sys.argv[1:]:
        if v == "anfas_v2":   # круг правки: в первом заходе анфас глаза ушли от щёлочек
            KEEP = ("Keep everything else pixel-exact: head, hair, jersey, position. EYES: unless the line says otherwise, each eye stays EXACTLY as in the input, "
                    "a flat dark slit 5 px wide and 2 px high with ONE white glint pixel at its right end; never bigger, rounder or squarer, no white on the left side. "
                    "Thin eyebrows of the hair color. Flat skin. No hands. Same chunky pixel size.")
            BASES["anfasv2"] = BASES["anfas"]; go("anfasv2", keep=KEEP)
        else: go(v)
    print(pl.balance())
