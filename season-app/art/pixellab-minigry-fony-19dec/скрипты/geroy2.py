from pl import *
B = ROOT + "/ответы/slalom/geroy_baza_b_00.png"
KEEP = ("The same boy seen from behind in every image: keep exactly the same character, proportions, pixel size, outline and colours (red knit hat with pompom and white stripe, teal scarf, dark navy jacket, red mittens, brown trousers, black skates, wooden hockey stick with white taped blade). Always back view, he skates away from the viewer, we never see his face. Chunky retro pixel art, 1 pixel dark navy outline, flat colours, transparent background, no text. Change only the pose: ")
P = {
 "skate_a": "skating stride, pushing off with the left leg: left leg stretched out to the side and back, right knee bent, body leaning slightly forward",
 "skate_b": "skating stride, pushing off with the right leg: right leg stretched out to the side and back, left knee bent, body leaning slightly forward",
 "left": "turning left: whole body leans to the left, both skates edged, the stick held in front of him with both hands",
 "jump_a": "crouching low before a jump, knees deeply bent, arms pulled back",
 "jump_b": "in the air in a jump: both legs tucked up under him, the stick raised up with one hand, the scarf flying up, skates off the ground",
 "jump_c": "just landed: deep squat on both skates, arms spread wide to the sides for balance",
 "fall_a": "funny trip: flying forward horizontally, arms spread wide, legs up behind, the stick flying away to the side",
 "fall_b": "sitting on the ice with his back to us, legs spread forward, the hat pushed askew to one side, the stick lying on the ice next to him",
 "fall_c": "getting up: one knee on the ice, the other foot on its skate, leaning on the stick held upright with both hands",
}
names = list(P); J = []
for a in range(0, 9, 3):
    part = names[a:a + 3]
    desc = KEEP + " ".join("Image %d: %s." % (i + 1, P[n]) for i, n in enumerate(part))
    J.append((edit, "slalom/geroy_" + "_".join(part), [B] * len(part), desc, 64, 96, None, None, True))
par(J, 3)
