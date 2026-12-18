#!/usr/bin/env python3
"""Круг 1 (v4): встроенный поворот PixelLab по нашему анфасу (в v3 не пробовали):
generate-8-rotations-v3, generate-8-rotations-v2 (Pro), create-character-v3, create-character-pro (rotate_character);
вход: бюст 2x и 4x, игровая фигура целиком.   python3 krug1.py"""
import pl, json, time, threading, base64, os, sys
V = pl.ROOT + "/вход/"
DESC = ("chunky pixel-art bust of a boy, 9 years old, young hockey player: big round head, dark brown hair cap with a short fringe, thick brown eyebrows, "
        "eyes as flat dark slits with one white glint pixel, small nose, short mouth line, small ears, almost no neck, turquoise hockey jersey. Flat colors, no outlines, big pixels.")
DESCF = DESC.replace("bust of a boy", "boy, full figure")
def sz(p):
    from PIL import Image
    return Image.open(p).size
def rot3(name, src, desc=DESC, **kw):
    pl.run("ответы/" + name, "/generate-8-rotations-v3", dict({"first_frame": pl.img(src), "description": desc, "no_background": True}, **kw), files=[src])
def rot2(name, src, desc=DESC, view="side"):
    w, h = sz(src)
    pl.run("ответы/" + name, "/generate-8-rotations-v2", {"method": "rotate_character", "reference_image": {"image": pl.img(src), "width": w, "height": h},
            "image_size": {"width": w, "height": h}, "description": desc, "view": view, "no_background": True}, files=[src])
def char3(name, src, desc=DESC, view="side"):
    pl.run("ответы/" + name, "/create-character-v3", {"description": desc, "reference_image": pl.img(src), "view": view, "name": "Maloy v4 " + name, "no_background": True}, files=[src])
def charpro(name, src, desc=DESC, view="side"):
    w, h = sz(src)
    pl.run("ответы/" + name, "/create-character-pro", {"description": desc, "method": "rotate_character", "reference_image": pl.img(src), "view": view,
            "image_size": {"width": w, "height": h}, "no_background": True}, files=[src])
JOBS = [
 (rot3, "k1_rot3_byust160", V + "anfas_byust_4x_160x160.png"),
 (rot3, "k1_rot3_figura", V + "figura_2x_144x144.png", DESCF),
 (rot2, "k1_rot2pro_byust80", V + "anfas_byust_2x_80x80.png"),
 (rot2, "k1_rot2pro_byust160", V + "anfas_byust_4x_160x160.png"),
 (rot2, "k1_rot2pro_figura", V + "figura_2x_144x144.png", DESCF),
 (char3, "k1_char3_byust80", V + "anfas_byust_2x_80x80.png"),
 (charpro, "k1_charpro_byust80", V + "anfas_byust_2x_80x80.png"),
]
if __name__ == "__main__":
    b0 = pl.balance()
    ts = [threading.Thread(target=j[0], args=j[1:]) for j in JOBS]
    [t.start() for t in ts]; [t.join() for t in ts]
    b1 = pl.balance(); print("остаток", b1, "потрачено", b0 - b1)
