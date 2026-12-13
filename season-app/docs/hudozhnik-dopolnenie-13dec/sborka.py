# Сборка составных картинок из снимков snimki.js: три состояния кнопки «МЕТЕОР» и шесть фонов сцен. Запуск: python3 sborka.py [папка]
import sys, os, glob
from PIL import Image
d = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
a = [Image.open('%s/raw-met-%d.png' % (d, i)) for i in (1, 2, 3)]
w, h = a[0].size
m = Image.new('RGB', (w, h * 3 + 16), (24, 20, 37))
for i, im in enumerate(a): m.paste(im, (0, i * (h + 8)))
m.save(d + '/06-meteor-knopka.png')
ks = ['27a', '16c', '35a', '31b', '7m', '60d']
ims = [Image.open('%s/raw-scn-%s.png' % (d, k)).crop((0, 0, 804, 1300)).resize((402, 650), Image.NEAREST) for k in ks]
s = Image.new('RGB', (402 * 3 + 16, 650 * 2 + 8), (24, 20, 37))
for i, im in enumerate(ims): s.paste(im, ((i % 3) * 410, (i // 3) * 658))
s.save(d + '/09-fony-scen.png')
for f in glob.glob(d + '/raw-*.png'): os.remove(f)
# знак CE: копия значка сайта
src = os.path.join(d, '..', '..', '..', 'img', 'apple-touch-icon.png')
if os.path.exists(src): Image.open(src).save(d + '/11-znak-ce.png')
# снимки в 200 цветов без сглаживания: файлы в несколько раз легче
for f in sorted(glob.glob(d + '/*.png')):
    im = Image.open(f)
    if im.mode != 'P': im.convert('RGB').quantize(colors=200, method=Image.MEDIANCUT, dither=Image.NONE).save(f, optimize=True)
    print(os.path.basename(f), Image.open(f).size)
