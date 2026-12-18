"""Печать точек вокруг глаз после сведения: python3 setka.py <ответ.png> ... (ряды 15-22, x от 10)."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import svod
PAL = {'3C1C0F': 'h', 'E8B796': '.', '181425': '#', '6E4A34': 'b', 'FFFFFF': 'W', 'C98A5E': 's', '4C3426': 'H'}
def pech(f, x0=10, x1=34, y0=15, y1=23):
    im = svod.kadr(f)
    print(f.split("/")[-1])
    for y in range(y0, y1):
        s = ""
        for x in range(x0, x1):
            p = im.getpixel((x, y)); k = "%02X%02X%02X" % p[:3]
            s += " " if p[3] == 0 else PAL.get(k, "?")
        print("%2d" % y, s)
if __name__ == "__main__":
    for f in sys.argv[1:]: pech(f)
