# -*- coding: utf-8 -*-
"""Фазы рта Деда для речи в игровом разрешении 40x33 (18.12.2026), к лицам версии 3 (make_ded_faces_o_v3.py).
Для роликов: голова Деда того же размера точки, что его тело и Малой. Рот закрыт (готовое лицо), полуоткрыт
(rot1), открыт (rot2); эмоция та же: у усмешки рот набок, у «нет» уголки вниз, у подмигивания улыбка.
Меняется только рот, голова не прыгает. Рук и пальцев нет. Ещё «обычное» лицо с глазами вниз (norm_vniz).
Запуск: python3 make_ded_faces_o_v3_rot.py [ЧЧ-ММ]
Файлы: fc_grandfather_<эмоция>_o_v3_rot1.png, _rot2.png, fc_grandfather_norm_vniz_o_v3[_rot1|_rot2].png."""
import os, sys
from PIL import Image, ImageDraw, ImageFont
import make_ded_faces_o_v3 as M
from make_ded_faces_o_v3 import Small, eyes, blush

HERE, STAMP = M.HERE, M.STAMP
MOUTH = {
    'norm': (M.M_NORM,
             ['...kkkkkk...', '..k######k..', '...#HHHH#...', '....####....'],
             ['..k######k..', '..#HHHHHH#..', '..#HrrrrH#..', '...######...']),
    'smirk': (M.M_SMIRK,
              ['.........##.', '..#######...', '...#HHHH#...', '....####....'],
              ['.......####.', '..#####HH#..', '..#HHrrH#...', '...#####....']),
    'net': (['...kkkkkk...', '..########..', '.##......##.', '............'],
            ['...kkkkkk...', '...######...', '..#HHHHHH#..', '.##......##.'],
            ['...######...', '..#HHHHHH#..', '.##HrrrrH##.', '.#.######.#.']),
    'podmig': (M.M_JOY,
               ['k..........k', '.##########.', '..#HHHHHH#..', '...######...'],
               ['k..........k', '.##########.', '.#WWWWWWWW#.', '..#HrrrrH#..', '...######...']),
}


def norm(rot=0, down=False):
    f = Small(); f.pair(M.B_FLAT, 10)
    eyes(f, ['dddddd', '#....#', '.####.'] if down else M.E_SLIT)
    f.mouth(MOUTH['norm'][rot]); return f


def smirk(rot=0):
    f = Small(); f.spr(M.B_FLAT, 11, 11); f.spr(M.B_UP, 21, 9, flip=True)
    eyes(f, M.E_SIDE, 13); f.mouth(MOUTH['smirk'][rot]); return f


def podmig(rot=0):
    f = Small(); f.spr(M.B_FLAT, 11, 11); f.spr(M.B_UP, 21, 9, flip=True)
    f.spr(M.E_ARCUP, 12, 13); f.spr(M.E_ROUND, 22, 11); blush(f); f.mouth(MOUTH['podmig'][rot])
    f.spr(M.SPARK, 1, 9, ic=True); return f


def net(rot=0):
    f = Small(); f.pair(M.B_LOW, 11); eyes(f, M.E_LINE, 15)
    f.mouth(MOUTH['net'][rot])
    f.spr(['.rrr.', 'rrWWr', 'rWrWr', 'rWWrr', '.rrr.'], 34, 1, ic=True)
    return f


SET = [('smirk', 'усмешка', smirk), ('net', 'строгое «нет»', net), ('norm', 'обычное', norm), ('podmig', 'подмигивает', podmig),
       ('norm_vniz', 'смотрит в блокнот', lambda rot=0: norm(rot, True))]


def main():
    K = 8
    sh = Image.new('RGBA', (3 * (40 * K + 10) + 10, 46 + len(SET) * (33 * K + 34)), M.BG + (255,))
    d = ImageDraw.Draw(sh)
    fh = ImageFont.truetype(M.FONT, 22); ft = ImageFont.truetype(M.FONT, 16)
    d.text((14, 8), 'Дед говорит, 40x33: рот закрыт, полуоткрыт, открыт', font=fh, fill=(254, 231, 97))
    for r, (key, name, fn) in enumerate(SET):
        for rot in (0, 1, 2):
            im = fn(rot).out()
            if rot or key == 'norm_vniz':
                im.save(os.path.join(HERE, 'fc_grandfather_%s_o_v3%s.png' % (key, '_rot%d' % rot if rot else '')))
            else:                           # закрытый рот: должен совпасть с готовым лицом точка в точку
                old = Image.open(os.path.join(HERE, 'fc_grandfather_%s_o_v3%s.png' % (key, '_v2' if key == 'net' else ''))).convert('RGBA')
                assert old.tobytes() == im.tobytes(), key
            x, y = 10 + rot * (40 * K + 10), 46 + r * (33 * K + 34)
            sh.alpha_composite(M.up(im, K), (x, y))
            d.text((x + 30, y + 33 * K + 4), '%s, рот %d' % (name, rot), font=ft, fill=(255, 255, 255))
    sh.save(os.path.join(HERE, 'Дед говорит 40x33, фазы рта (18.12.2026 %s).png' % STAMP))


if __name__ == '__main__':
    main()
