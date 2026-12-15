#!/usr/bin/env python3
"""Сетка сравнения двух роликов: кадр в секунду, слева первый (образец), справа второй (новая сборка).

    python3 sravnenie.py образец.mp4 новый.mp4 сетка.jpg [--cols 5]
"""
import sys, os, subprocess, tempfile, argparse, glob
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.dont_write_bytecode = True
import kadry as K


def frames(src, d):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-vf', 'fps=1,scale=180:320', os.path.join(d, '%03d.png')], check=True)
    return sorted(glob.glob(os.path.join(d, '*.png')))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('a'); ap.add_argument('b'); ap.add_argument('out'); ap.add_argument('--cols', type=int, default=5)
    a = ap.parse_args()
    with tempfile.TemporaryDirectory() as t:
        os.makedirs(t + '/a'); os.makedirs(t + '/b')
        fa, fb = frames(a.a, t + '/a'), frames(a.b, t + '/b')
        n = max(len(fa), len(fb))
        cw, ch = 380, 350
        rows = (n + a.cols - 1) // a.cols
        S = Image.new('RGB', (a.cols * cw, rows * ch), (40, 40, 48))
        d = ImageDraw.Draw(S)
        for i in range(n):
            x, y = (i % a.cols) * cw, (i // a.cols) * ch
            for k, fl in enumerate((fa, fb)):
                if i < len(fl):
                    S.paste(Image.open(fl[i]).convert('RGB'), (x + 6 + k * 186, y + 24))
            K.text(d, 'hj', 20, x + 8, y + 2, '%d с   образец | новый' % i, (240, 240, 240))
        S.save(a.out, quality=80)
        print(a.out, S.size, os.path.getsize(a.out))


if __name__ == '__main__':
    main()
