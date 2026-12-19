"""inpaint-v3 по прямоугольникам (координаты 1x на кадре 40x40 головы и плеч).
    вызов из кода: inp(имя, кадр 1x (Image 40x40), [(x0,y0,x1,y1)...], описание, зерно)"""
from obsh import *
def inp(name, im, boxes, desc, seed):
    src = V + name + "_vhod_2x.png"; x2(im).save(src)
    m = Image.new("RGB", (im.width * 2, im.height * 2), "black")
    for x0, y0, x1, y1 in boxes: m.paste((255, 255, 255), (x0 * 2, y0 * 2, x1 * 2 + 2, y1 * 2 + 2))
    mf = V + name + "_maska.png"; m.save(mf)
    sz = {"width": m.width, "height": m.height}
    body = {"description": desc, "inpainting_image": {"image": pl.img(src), "size": sz}, "mask_image": {"image": pl.img(mf), "size": sz}, "seed": seed, "no_background": True}
    pl.run("ответы/" + name, "/inpaint-v3", body, files=[src, mf])
