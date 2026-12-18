#!/usr/bin/env python3
"""Круг 3: повтор слабых эмоций круга 2 с более точным описанием (глаза строго по высоте в точках, блик на месте)."""
import sys, threading, pl, krug2
EMO3 = [
 ("vniz", "looks down: each eye becomes a flat dark line 5 px wide, 1 px high, 1 px lower than now, skin-colored eyelid above it; no white pixels."),
 ("ustalost", "tired: eyes only 1 px high, no glint; outer eyebrow ends drooping; small slack open mouth 3 px wide, dark inside; one light-blue drop on the temple."),
 ("strah", "scared: eyebrows raised, inner ends up; eyes 3 px tall, dark, glint kept; small open mouth with a white row of clenched teeth."),
 ("udivlenie", "surprised 'oh?': eyebrows 2 px higher; eyes 3 px tall, dark, glint kept; small round open mouth, dark inside."),
 ("vostorg", "delighted: eyebrows high; eyes 3 px tall, dark, two white glint pixels each; big open smile with a white row of teeth."),
 ("hitrost", "sly: near eyebrow 2 px up, far eyebrow lowered to the eye; eyes unchanged; mouth line with one corner lifted 2 px."),
 ("trevoga", "worried: inner eyebrow ends 2 px up (sad slant); eyes unchanged; small wavy mouth, corners down."),
 ("styd", "ashamed: eyes 1 px high and 1 px lower, no glint; sad eyebrows; small tight mouth 3 px; pink blush 3x2 px on the cheek."),
 ("zlost", "angry: eyebrows tilted down toward the nose, touching the eyes; eyes unchanged; clenched mouth with a pure white row of teeth 5 px wide."),
]
if __name__ == "__main__":
    def go(v): 
        part = EMO3
        name = f"ответы/k3_{v}_1_" + "-".join(e[0] for e in part)
        desc = (f"{len(part)} copies of the same chunky pixel-art boy hockey player ({krug2.WHAT[v]}). Change ONLY the facial expression (eyebrows, eyes, mouth), a different one in each image. Clear, exaggerated, emoji-like:\n"
                + "".join(f"Image {k + 1}: {e[1]}\n" for k, e in enumerate(part)) + krug2.KEEP)
        assert len(desc) <= 2000, len(desc)
        pl.pro_edit(name, [krug2.BASES[v]] * len(part), desc, (80, 80))
    ts = [threading.Thread(target=go, args=(v,)) for v in sys.argv[1:]]
    [t.start() for t in ts]; [t.join() for t in ts]
    print("остаток", pl.balance())
