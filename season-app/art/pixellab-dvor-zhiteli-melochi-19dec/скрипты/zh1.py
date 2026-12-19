from obsh import *
G = ["janitor_a", "janitor_b", "janitor_c", "neighbor_bag_a", "neighbor_bag_b", "neighbor_a", "neighbor_c", "moroz_a", "moroz_b", "moroz_c", "truck", "horse_a", "horse_b", "tree", "cake"]
ref = collage([YK + "yk_val_a.png", YK + "yk_push_c.png", YK + "yk_yula_a.png", YK + "yk_dog_sit.png", YK + "sl_snowman.png", YK + "sl_bench.png"], 192, 64); ref.save(V + "_obrazec_dvor.png")
ims = []; meta = {}
for n in G:
    c, m = pad(n, 64); ims.append(c); meta[n] = m; c.save(V + "pad_" + n + ".png")
json.dump(meta, open(V + "pad_zh1.json", "w"))
D = ("Redraw every rough sprite as finished pixel art in exactly the style of the reference image (the courtyard kids, dog, snowman, bench): same outline, same shading, same face style. Keep in every image the same subject, size, pose, direction and position. "
 "Images 1-3: the same yard janitor, an older man with grey hair in a brown fur ushanka hat, grey-blue coat with an orange safety vest with two stripes, holding a snow shovel to the right; 1 stands, 2 mid-step, 3 talks with one arm raised. "
 "Images 4-7: the same sleepy neighbour man with grey messy hair, no hat, purple dressing gown, pale blue pyjama trousers, pink slippers; 4 and 5 walk carrying a black rubbish bag, 6 stands without the bag, 7 waves one arm. "
 "Images 8-10: the same Russian Ded Moroz (Father Frost): long red coat with white fur trim, red hat, big white beard, white mittens, a tall golden staff with an ice crystal on top, a red gift sack with a golden tie on the ground; 8 stands, 9 mid-step, 10 one arm raised. "
 "Image 11: side view of a small snow removal truck facing left: blue cab with a window, orange tipper body loaded with a heap of white snow, two black wheels. "
 "Images 12-13: a brown horse with a dark mane walking to the right, pulling a red sleigh with golden runners and a driver in a green coat and grey hat; a red harness arch with a golden bell over the horse; two walking frames, legs differ. "
 "Image 14: a decorated New Year fir tree: green tiers with snow on the branch tips, coloured garland bulbs (red, yellow, cyan, pink), a golden star on top, a red and a blue gift box under it. "
 "Image 15: a pink birthday cake with white icing and three lit candles on a white plate, and three balloons (red, yellow, cyan) on strings. " + PIX)
print(len(D))
edit("zh/zh1_a", ims, D, 64, 64, ref, None, True)
print(balance())
