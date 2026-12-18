# -*- coding: utf-8 -*-
"""Фазы рта Деда для речи в роликах (18.12.2026): к лицам высокого разрешения из make_ded_faces_hires.py
дорисованы полуоткрытый рот (rot1) и открытый (rot2). Эмоция сохраняется: у усмешки рот набок, у «нет»
уголки вниз, у подмигивания улыбка. На rot2 усы приподняты на точку. Голова, брови, глаза и значки те же
точка в точку, поэтому при смене фаз голова не прыгает. Рук и пальцев нет (правило владельца).
Ещё вариант «обычного» лица с глазами вниз (norm_vniz): Дед смотрит в блокнот.
Запуск: python3 make_ded_faces_rot.py [ЧЧ-ММ]
Файлы: fc_grandfather_<эмоция>_rot1_big_hires.png, _rot2_big_hires.png (и без big: лицо 80x56 без значков),
fc_grandfather_norm_vniz[_rot1|_rot2]_big_hires.png. Старые файлы не трогаются."""
import os, sys
from PIL import Image, ImageDraw, ImageFont
import make_ded_faces_hires as M
from make_ded_faces_hires import Face, Fill, base_face, eyes, open_eye, lip, m_closed, m_smile, EYE, SPARK_S, BAN, I

HERE = M.HERE
STAMP = sys.argv[1] if len(sys.argv) > 1 else '00-00'


def dark(w, h):
    """Полуоткрытый рот: тёмная щель без зубов."""
    return Fill(w, h, teeth=-1, tongue=0)


def _norm_mouth(f, rot):
    if rot == 0:
        m_closed(f); f.mus()
    elif rot == 1:
        f.shape(34, 44, [1, 0, 0, 1], dark(12, 4)); lip(f, 36, 43, 48); f.mus()
    else:
        f.shape(33, 43, [2, 1, 0, 0, 0, 1, 2, 4], Fill(14, 8, teeth=1, tongue=3)); lip(f, 37, 42, 51); f.mus(0, 0, 37)


def norm(rot=0, down=False):
    f = Face(); base_face(f)
    f.brow(21, 22, 36, 22)
    if down:                                # глаза вниз: веки опущены, под ними ресницы дугой
        for xl in (26, 44):
            f.rect(xl + 1, 27, xl + 8, 27, 'd')
            f.spr(['#........#', '##......##', '.########.'], xl, 29)
        f.bags(33)
    else:
        eyes(f, EYE, 27); f.bags()
    _norm_mouth(f, rot)
    return f


def smirk(rot=0):
    f = Face(); base_face(f)
    f.brow(21, 24, 36, 24, 'L')
    f.brow(21, 20, 28, 18, 'R'); f.brow(28, 18, 36, 20, 'R')
    for xl in (26, 44):
        open_eye(f, xl, 28, 10, 4, (5, 1, 4, 2), glint=False)
        f.rect(xl + 1, 27, xl + 8, 27, 'd'); f.rect(xl + 1, 32, xl + 8, 32, 'd')
    if rot == 0:
        f.rect(34, 46, 43, 47, '#')
    elif rot == 1:
        f.shape(34, 45, [1, 0, 0, 1], dark(11, 4))
    else:
        f.shape(33, 44, [2, 0, 0, 0, 0, 1, 3], Fill(12, 7, teeth=1, tongue=2))
    f.rect(44, 45, 46, 46, '#'); f.rect(47, 44, 48, 45, '#'); f.rect(49, 43, 50, 44, '#')   # уголок рта уходит вверх набок
    lip(f, 36, 43, 48) if rot == 0 else lip(f, 36, 42, 49) if rot == 1 else lip(f, 37, 41, 51)
    f.mus(1, -5, 37 if rot == 2 else 38)
    f.line(57, 34, 57, 38, 'd')
    return f


def podmig(rot=0):
    f = Face(); base_face(f)
    f.brow(21, 23, 36, 24, 'L')
    f.brow(21, 19, 28, 17, 'R'); f.brow(28, 17, 36, 18, 'R')
    f.spr(['..######..', '.########.', '###....###', '#........#'], 26, 28)
    f.px(23, 30, 'd'); f.px(24, 29, 'd'); f.px(23, 27, 'd')
    open_eye(f, 44, 24, 10, 7, (3, 1, 4, 4))
    f.cheeks(33, 36, 6)
    if rot == 0:
        m_smile(f, 29, 42, 22)
    elif rot == 1:
        f.shape(29, 42, [0, 0, 0, 1, 2, 4, 6], Fill(22, 7, teeth=1, tongue=2)); lip(f, 36, 43, 49)
    else:
        f.shape(29, 42, [0, 0, 0, 0, 1, 2, 3, 5, 7], Fill(22, 9, teeth=2, tongue=3)); lip(f, 37, 42, 51)
    f.mus(-4, -4, 36 if rot == 2 else 37)
    f.spr(SPARK_S, 14, 22, fx=I)
    return f


def net(rot=0):
    f = Face(); f.wrinkles(y=28); f.nose(); f.folds()
    f.brow(20, 21, 37, 26)
    f.line(38, 22, 38, 27, 'm'); f.line(41, 22, 41, 27, 'm')
    eyes(f, ['##########', '.########.'], 29)
    f.rect(27, 28, 34, 28, 'd'); f.rect(45, 28, 52, 28, 'd')
    f.bags(33)
    if rot == 0:
        f.rect(32, 46, 47, 47, '#'); f.rect(30, 47, 31, 49, '#'); f.rect(48, 47, 49, 49, '#'); lip(f, 35, 44, 48)
    elif rot == 1:                          # рот дугой вниз: сверху уже, уголки опущены
        f.shape(32, 45, [3, 1, 0, 0], dark(16, 4)); f.rect(30, 47, 31, 50, '#'); f.rect(48, 47, 49, 50, '#'); lip(f, 35, 44, 49)
    else:
        f.shape(32, 44, [4, 2, 0, 0, 0, 0], Fill(16, 6, teeth=1, tongue=2))
        f.rect(30, 47, 31, 51, '#'); f.rect(48, 47, 49, 51, '#'); lip(f, 35, 44, 50)
    f.mus(5, 5, 37 if rot == 2 else 38)
    f.spr(BAN, 67, 1, fx=I)
    return f


SET = [('smirk', 'усмешка', smirk), ('net', 'строгое «нет»', net), ('norm', 'обычное', norm), ('podmig', 'подмигивает', podmig),
       ('norm_vniz', 'смотрит в блокнот', lambda rot=0: norm(rot, True))]


def main():
    K = 4
    sh = Image.new('RGBA', (3 * (96 * K + 10) + 10, 46 + len(SET) * (72 * K + 34)), M.BG + (255,))
    d = ImageDraw.Draw(sh)
    fh = ImageFont.truetype(M.FONT, 22); ft = ImageFont.truetype(M.FONT, 18)
    d.text((14, 8), 'Дед говорит: рот закрыт, полуоткрыт, открыт', font=fh, fill=(254, 231, 97))
    for r, (key, name, fn) in enumerate(SET):
        for rot in (0, 1, 2):
            small, big = fn(rot).out()
            if rot or key == 'norm_vniz':
                nm = key + ('_rot%d' % rot if rot else '')
                for p, im in (('fc_grandfather_%s_hires.png' % nm, small), ('fc_grandfather_%s_big_hires.png' % nm, big)):
                    im.save(os.path.join(HERE, p))
            else:                           # закрытый рот: должен совпасть с готовым лицом точка в точку
                old = Image.open(os.path.join(HERE, 'fc_grandfather_%s_big_hires%s.png' % (key, '_v2' if key == 'net' else ''))).convert('RGBA')
                assert list(old.getdata()) == list(big.getdata()), key
            x, y = 10 + rot * (96 * K + 10), 46 + r * (72 * K + 34)
            sh.alpha_composite(M.up(big, K), (x, y))
            d.text((x + 30, y + 72 * K), '%s, рот %d' % (name, rot), font=ft, fill=(255, 255, 255))
    sh.save(os.path.join(HERE, 'Дед говорит, фазы рта (18.12.2026 %s).png' % STAMP))


if __name__ == '__main__':
    main()
