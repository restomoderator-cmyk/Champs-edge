#!/usr/bin/env python3
"""Жители и мелочи, правки 19.12 днём: сосед явно мужчина; шнурки; болельщики аэрохоккея уже (шаг мест 23). Образец: нынешний кадр."""
import sys; from pl import *
A='/home/user/Champs-edge/season-app/art/pixellab-dvor-zhiteli-melochi-19dec/assets/'
PIX="Chunky retro pixel art, crisp pixels, flat bright colours with one shade, 1 pixel dark navy outline #181425 around every figure and object, no dithering, no text, not anime. Faces: small dark eyes, no blush. Transparent background, no ground shadow. "
def pad(f,size,dy=6,sc=1):
    im=Image.open(A+f).convert('RGBA'); c=Image.new('RGBA',(size,size),(0,0,0,0)); ox,oy=(size-im.width)//2,size-im.height-dy; c.paste(im,(ox,oy)); return c
J=[]; w=sys.argv[1:]
if 'sosed' in w:
    N=['yd_neighbor_bag_a.png','yd_neighbor_bag_b.png','yd_neighbor_a.png','yd_neighbor_c.png']
    J.append((edit,'zh/sosed',[pad(n,64) for n in N],"The same sleepy neighbour in all four images, same size, pose, direction and position in every image. Change ONLY the head so that he is clearly an elderly MAN: short messy grey hair with a bald spot on top (receding hairline, no bun, no long hair, hair does not cover the ears), thick grey eyebrows, a big nose, a bushy grey moustache and grey stubble on the chin, a wide jaw. Keep everything else exactly: the purple dressing gown with the belt, pale blue striped pyjama trousers, pink slippers, the black rubbish bag in images 1 and 2, no bag in image 3, the raised waving arm in image 4. "+PIX,64,64,None,7,True))
if 'laces' in w:
    J.append((edit,'zh/laces',[pad('it_laces.png',32,4)]*4,"Redraw this icon so that it clearly reads as a new pair of SHOELACES for hockey skates, not a bow and not scissors: a flat white lace wound many times into a neat long oval skein (hank), held in the middle by a small orange paper band, with two short lace ends sticking out, each end with an orange plastic tip. Same size, centred. Four slightly different variants. "+PIX,32,32,None,8,True))
if 'fans' in w:
    F=[('pushka','boy in an orange jacket, dark blue ushanka, yellow scarf'),('rikoshet','boy in a purple jacket, dark knit hat with pompom, cyan scarf and mittens'),('shtanga','big blond boy, spiky yellow hair, cyan jacket, white scarf, red mittens'),('valenok','boy in a green jacket, blue-grey ushanka, orange scarf'),('yula','small girl, white knit hat with pompom, orange braids, blue jacket, yellow scarf')]
    ims=[]; 
    for n,_ in F: ims+=[pad('air_fan_%s_a.png'%n,64,6),pad('air_fan_%s_b.png'%n,64,6)]
    J.append((edit,'zh/fans',ims,"Ten half-length figures of yard kids watching a game (odd images: standing calmly; even images: the same kid cheering with both arms raised). Redraw each one NARROWER so that the kids can stand side by side without overlapping: every figure, including shoulders, elbows and raised arms, must fit into a column only 22 pixels wide: narrow shoulders, arms pressed to the body in the calm images; in the cheering images the arms go straight UP close to the head, not out to the sides. Keep the same heads, faces, hats, hair, clothes, colours and the same height; cut at the waist as now. Images 1-2: "+F[0][1]+". 3-4: "+F[1][1]+". 5-6: "+F[2][1]+". 7-8: "+F[3][1]+". 9-10: "+F[4][1]+". "+PIX,64,64,None,9,True))
par(J,3); print(balance())
