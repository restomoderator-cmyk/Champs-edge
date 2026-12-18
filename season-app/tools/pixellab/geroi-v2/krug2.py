"""Круг 2: Pro (edit-images-v2), несколько копий одного кадра, в каждой своя правка.
Вход 80x80 (до 9 кадров за запрос, 10 генераций), 80x96 (до 4 кадров)."""
import pl, sys
from PIL import Image
V = pl.ROOT + "/вход/"
def crop80(src, dst):
    Image.open(src).crop((0, 0, 80, 80)).save(dst); return dst
KD = ("Keep everything else pixel-exact in every image: messy grey hair cap with the white lock at top right, wide flat rectangular face, light grey eyebrows, "
      "short grey beard, navy sweater with red tag. Eyes are narrow dark slits with a tiny white glint: never white eyeballs, never round pupils. "
      "No hands near the face. Same chunky pixel size, flat colors, no new outlines.")
KM = ("Keep the boy pixel-exact in every image: wide square face, eyes are narrow dark horizontal slits with one white glint pixel at the outer corner, "
      "light brown straight thin eyebrows, nose of 2-3 shade pixels, short dark-brown fringe, turquoise jersey. Never white eyeballs, never round pupils, never big square eyes. "
      "No hands. Same chunky pixel size, flat colors, no outlines.")
def lst(items): return "\n".join(f"Image {i+1}: {t}" for i, t in enumerate(items)) + "\n"
step = sys.argv[1]
if step == "ded9":
    d80 = crop80(V + "ded_cross_2x_80x96.png", V + "ded_cross_2x_80x80.png")
    pl.pro_edit("Дед/ответы/k2_01_pro_9lic", [d80] * 9, "Nine copies of the same old hockey coach. Change ONLY the facial expression, a different one in each image:\n" + lst([
        "strict, stern: eyebrows lowered and angled down toward the nose, mouth a short firm straight line.",
        "sly squint with a smirk: eyes narrowed even more, one corner of the mouth lifted.",
        "he winks: the eye on the right side of the picture is closed as a short dark line, the other eye stays open, small smile.",
        "blink: both eyes closed as short flat dark lines, calm mouth.",
        "he looks down: eyelids lowered, the dark slits sit 2 pixels lower, no glints, calm mouth.",
        "joy: warm wide smile showing a white row of teeth, eyebrows raised a little, eyes stay slits.",
        "laughing out loud: both eyes closed as happy upward arcs, mouth wide open with white upper teeth.",
        "mild surprise: eyebrows raised high, eyes a little taller, small round open mouth.",
        "proud: chin slightly up, content closed-mouth smile, eyes half closed, eyebrows relaxed."]) + KD, (80, 80))
if step == "ded9b":
    d80 = V + "ded_cross_2x_80x80.png"
    pl.pro_edit("Дед/ответы/k2_02_pro_9lic_b", [d80] * 9, "Nine copies of the same old hockey coach. Change ONLY what is listed, different in each image:\n" + lst([
        "sad: inner ends of the eyebrows raised, eyes lowered, mouth corners down.",
        "disapproving 'no': eyes closed as flat lines, eyebrows frowning, mouth pressed into a tight line with corners down.",
        "talking, mouth slightly open: a small dark opening 2 pixels high under the moustache.",
        "talking, mouth open: a dark opening 4 pixels high with a white row of upper teeth.",
        "talking, mouth rounded as a small 'O'.",
        "strict and talking: eyebrows lowered and angled down to the nose, mouth slightly open, dark opening 2 pixels high.",
        "strict and talking: eyebrows lowered and angled down to the nose, mouth open, dark opening 4 pixels high with white upper teeth.",
        "sly squint with a smirk and talking: eyes narrowed, mouth slightly open and lifted at one corner.",
        "sly squint with a smirk and talking: eyes narrowed, mouth open with white upper teeth, lifted at one corner."]) + KD, (80, 80))
if step == "ded_tela":
    s = V + "ded_cross_2x_80x96.png"
    pl.pro_edit("Дед/ответы/k2_03_pro_tela", [s] * 4, "Four copies of the same old hockey coach, waist-up, front view. Change ONLY the arms and hands, different in each image; the head, hair, face, beard and sweater stay pixel-exact:\n" + lst([
        "one arm bent, the hand held next to his neck below the beard with the index finger raised to chin height, thoughtful 'hmm' gesture; the other arm hangs down. The hand does not cover the beard or the face.",
        "same gesture, second phase: the hand next to the neck is 2-3 pixels higher and the index finger is tilted slightly outward; the other arm hangs down. The hand does not cover the beard or the face.",
        "both arms hang straight down along the body, relaxed, hands visible at the bottom.",
        "he holds an open olive-green notebook in front of his chest with both hands, fingers visible on its edges."]) + KD, (80, 96))
if step == "mal_vidy":
    a = V + "maloy_anfas_2x_80x96.png"
    pl.pro_edit("Малой/ответы/k2_04_pro_vidy", [a, a], "Two copies of the same boy hockey player without a helmet. Turn the head and shoulders, different in each image:\n" + lst([
        "three-quarter view, turned to the right: the far cheek narrower, ear visible on the left side, both eyes visible.",
        "strict side profile facing right: one eye visible, small nose sticking out 2 pixels, ear visible, flat mouth."]) + KM.replace("light brown straight thin eyebrows", "straight thin eyebrows of the hair color, slightly lighter than the hair"), (80, 96))
print(pl.balance())
