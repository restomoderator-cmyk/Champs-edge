#!/usr/bin/env python3
"""Контактный лист ролика: кадр каждые N секунд с подписью времени (проверка движения, безопасного поля, субтитров).

    python3 kontakt.py ролик.mp4 лист.jpg [--step 0.5] [--cols 10] [--w 216] [--safe]

--safe рисует рамку безопасного поля (12-72 % по высоте, 6-86 % по ширине, раздел 12 промпта).
"""
import sys, os, subprocess, tempfile, argparse, glob
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw
import kadry as K


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('src'); ap.add_argument('out')
    ap.add_argument('--step', type=float, default=0.5); ap.add_argument('--cols', type=int, default=10)
    ap.add_argument('--w', type=int, default=216); ap.add_argument('--safe', action='store_true')
    a = ap.parse_args()
    w = a.w; h = w * 16 // 9
    with tempfile.TemporaryDirectory() as t:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a.src, '-vf', 'fps=1/%g,scale=%d:%d' % (a.step, w, h),
                        os.path.join(t, '%04d.png')], check=True)
        fs = sorted(glob.glob(os.path.join(t, '*.png')))
        rows = (len(fs) + a.cols - 1) // a.cols
        S = Image.new('RGB', (a.cols * (w + 6) + 6, rows * (h + 30) + 6), (40, 40, 48))
        d = ImageDraw.Draw(S)
        for i, f in enumerate(fs):
            x, y = 6 + (i % a.cols) * (w + 6), 6 + (i // a.cols) * (h + 30)
            im = Image.open(f).convert('RGB')
            if a.safe:
                dd = ImageDraw.Draw(im)
                dd.rectangle([int(w * 0.06), int(h * 0.12), int(w * 0.86), int(h * 0.72)], outline=(0, 255, 120))
            S.paste(im, (x, y + 24))
            K.text(d, 'hj', 22, x, y, '%.1f с' % (i * a.step), (240, 240, 240))
        S.save(a.out, quality=82)
        print(a.out, S.size, os.path.getsize(a.out))


if __name__ == '__main__':
    main()
