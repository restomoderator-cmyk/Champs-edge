from obsh import *
G = ["cat_a", "cat_b", "crow_sit", "crow_fly_a", "crow_fly_b", "snegir_sit", "snegir_fly_a", "snegir_fly_b", "ezh_a", "ezh_b", "ezh_curl"]
ref = collage([YK + "yk_dog_sit.png", YK + "yk_dog_run_a.png", YK + "yk_dog_wag_a.png"], 96, 32, 2); ref.save(V + "_obrazec_sobaka.png")
ims = []; meta = {}
for n in G:
    c, m = pad(n, 32, 5); ims.append(c); meta[n] = m; c.save(V + "pad_" + n + ".png")
json.dump(meta, open(V + "pad_zh2.json", "w"))
D = ("Redraw every rough tiny sprite as finished pixel art in exactly the style of the reference image (the small courtyard dog): same outline and shading. Keep in every image the same animal, size, pose, direction and position. "
 "Images 1-2: the same black cat with yellow eyes sitting, looking right, tail to the left; in 2 the tail tip is raised. "
 "Image 3: a black-grey crow standing, looking right, holding a small red mitten in its beak. Images 4-5: the same crow flying to the right, 4 wings up, 5 wings down, orange beak, no mitten. "
 "Image 6: a bullfinch bird sitting: black cap, bright red breast, blue-grey back, black tail, looking right. Images 7-8: the same bullfinch flying right, 7 wings up, 8 wings down. "
 "Images 9-10: the same small hedgehog walking to the left: dark brown spines, beige face with a black nose, tiny beige feet; two walking frames. Image 11: the same hedgehog curled into a round spiky ball. " + PIX)
print(len(D))
edit("zh/zh2_a", ims, D, 32, 32, ref, None, True)
