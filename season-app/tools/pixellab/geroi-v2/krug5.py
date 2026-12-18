"""Круг 5: рот Деда (vocal-animation, говорящий портрет) и короткие анимации (animate-with-text-v3)."""
import pl, sys
from PIL import Image
V = pl.ROOT + "/вход/"; RM = pl.ROOT + "/Малой/ответы/"
def pad(src, dst, w, h):
    im = Image.open(src).convert("RGBA"); c = Image.new("RGBA", (w, h)); c.alpha_composite(im, ((w - im.width) // 2, h - im.height)); c.save(dst); return dst
STYLE = " Keep the chunky pixel style, flat colors, same size and position, the character stays the same in every frame."
for step in sys.argv[1:]:
    if step == "vocal":
        for eng in ("pixminimax", "v3"):
            pl.run(f"Дед/ответы/k5_vocal_{eng}", "/vocal-animation", {"portrait": pl.img(V + "ded_cross_2x_80x80.png"), "mood": "neutral", "viseme_count": 3 if eng == "v3" else 7, "engine": eng, "no_background": True},
                   files=[V + "ded_cross_2x_80x80.png"], poll="/vocal-animation/")
    if step == "povorot":
        a = pad(RM + "k3_01_pro_shlem_00.png", V + "anim_maloy_shlem34_88x80.png", 88, 80)
        pl.anim("анимации/ответы/a1_maloy_povorot", a, "The boy in the hockey helmet turns his head to the right, from three-quarter view to a strict side profile, smoothly. The head stays in place, the helmet keeps its design." + STYLE, 8, last=RM + "k3_02_pro_shlem_profil_00.png")
    if step == "kivok":
        a = RM + "k3_01_pro_shlem_00.png"
        pl.anim("анимации/ответы/a2_maloy_kivok", a, "The boy nods 'yes' once: the whole head with the helmet tilts forward and moves DOWN by 4-6 pixels, the chin goes toward the chest, then the head comes back up to the start. Eyes stay open, he does not blink. Shoulders stay still." + STYLE, 8, last=a)
    if step == "ded_kivok":
        a = V + "ded_cross_2x_80x96.png"
        pl.anim("анимации/ответы/a3_ded_kivok", a, "The old coach nods 'yes' once, approving: the whole head with hair and beard moves DOWN by 4-6 pixels and tilts forward, then comes back up. Eyes stay open, he does not blink. Body and crossed arms stay still." + STYLE, 8, last=a)
    if step == "ded_net":
        a = V + "ded_cross_2x_80x96.png"
        pl.anim("анимации/ответы/a4_ded_net", a, "The old coach shakes his head 'no': the head turns slightly to the left, then slightly to the right, then back to the front. Eyes stay open. Body and crossed arms stay still." + STYLE, 8, last=a)
print(pl.balance())
