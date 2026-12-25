# -*- coding: utf-8 -*-
"""Арена для нырка: низкополигональная чаша в координатах площадки игры.

Одна функция build(preset) собирает любую арену по параметрам: размер чаши, число ярусов и рядов, с каких сторон трибуны,
цвета клуба, высота крыши, куб-табло или табло на стене. Готовые наборы параметров лежат в PRESETS (семь арен игры).

Площадка в игре: ширина 320, длина 800; внутренние стенки бортов x = 8 и 312, y = -28 и 792; высота борта 20.
Ворота соперника: створ x 110..210, линия ворот y = 82. Скамейка своих: левый борт, y 466..702."""
import math
import lib
from lib import Tex, Atlas, Mesh, Rnd, PAL, shadec, mixc, rgb

RX0, RX1, RY0, RY1 = 8.0, 312.0, -28.0, 792.0
BH, BT = 20.0, 4.0          # высота и толщина борта
SEG = 82.0                  # длина секции борта и стекла
TILE_U = 192.0              # сколько единиц площадки занимает одна полоса зрителей (128 точек по 1,5)
CARD_H = 30.0               # высота карточки ряда (20 точек по 1,5)
BENCH = (466.0, 702.0)      # скамейка своих вдоль левого борта (как в виде сверху)
CRITIC = (260.0, -44.0, 36.0)  # критик с блокнотом: x, y, высота помоста
PBOX = (500.0, 668.0)       # штрафные и судейский столик у правого борта
SIDES = 'NaEbScWd'          # обход по часовой: дальний торец, угол, правая сторона, угол, ближний торец, угол, левая, угол
NORMALS = {'N': (0, -1), 'a': (.7071, -.7071), 'E': (1, 0), 'b': (.7071, .7071), 'S': (0, 1), 'c': (-.7071, .7071), 'W': (-1, 0), 'd': (-.7071, -.7071)}

RK = [('#3b55b8', '#1b2a6b', '#feae34'), ('#e43b44', '#9e2835', '#ffffff'), ('#3e8948', '#265c42', '#ffffff'), ('#262b44', '#181425', '#f77622'),
      ('#b55088', '#68386c', '#fee761'), ('#8b9bb4', '#5a6988', '#e43b44'), ('#feae34', '#b86f50', '#181425'), ('#fee761', '#c28a28', '#124e89')]

GUEST = ('#3b55b9', '#1b2a6c', '#fdad33')     # опорные цвета чужих арен: набор соперника 0 со сдвигом на единицу. Слой нырка узнаёт их и меняет на цвета соперника

PRESETS = {
    # маленький каток первой команды: деревянные лавки справа и за воротами, кирпичная стена с окнами, низкая крыша, табло на стене
    'shkola': dict(title='Школьный каток «Северного Ветра»', size='маленькая', club=('#17a7b8', '#0b5f6b', '#ffffff'), away=RK[0],
                   seat='#b86f50', benchseats=True, style='school', d0=16, c0=0, roof=128, cube=False, fill=0.62, away_fill=0.35, seed=3,
                   tiers=[dict(rows=4, rise=11, tread=14, segs='NE')], gap=dict(N=40, E=20, S=40, W=44), glass=(16, 30), pnet=70,
                   wall='#7a3b33', wall2='#a8553f', roofc='#733e39', trussc='#b86f50', lampc='#feae34', rooflit=0.92, garland=True, pennants=True, aisles=dict(E=[218, 546], N=[122])),
    # бабушкин домашний каток Деда: как школьный, но бирюзовые лавки с трёх сторон и гирлянды
    'ded': dict(title='Каток Деда', size='маленькая', club=('#17a7b8', '#0b5f6b', '#ffffff'), away=RK[4],
                seat='#17a7b8', benchseats=True, style='school', d0=16, c0=0, roof=136, cube=False, fill=0.8, away_fill=0.3, seed=5,
                tiers=[dict(rows=4, rise=11, tread=14, segs='NEW')], gap=dict(N=40, E=20, S=40, W=44), glass=(16, 30), pnet=70,
                wall='#3a4466', wall2='#5a6988', roofc='#3a4466', trussc='#8b9bb4', lampc='#ffffff', rooflit=0.92, garland=True, pennants=True, aisles=dict(E=[218, 546], W=[218], N=[122])),
    # старая бетонная арена «Малой Медведицы»: один ярус, почти пусто
    'medved': dict(title='Бетонная арена «Малой Медведицы»', size='средняя', club=('#7a4bc4', '#45287a', '#fee761'), away=RK[2],
                   seat='#8b9bb4', benchseats=True, style='concrete', d0=22, c0=24, roof=190, cube=False, fill=0.14, away_fill=0.06, seed=9,
                   tiers=[dict(rows=7, rise=12, tread=14, segs='NaEbScWd')], glass=(20, 34), pnet=90,
                   wall='#5a6988', wall2='#8b9bb4', roofc='#181425', trussc='#3a4466', lampc='#feae34', aisles=dict(E=[136, 382, 628], W=[136, 382], N=[160], S=[160])),
    # средняя арена «Сталеваров»: ярус и балкон по сторонам, торцы в один ярус, полные трибуны
    'stal': dict(title='Арена «Сталеваров»', size='средняя', club=('#f77622', '#a8431a', '#17a7b8'), away=RK[0],
                 seat='#3e2731', style='pro', d0=24, c0=26, roof=236, cube=True, fill=0.97, away_fill=0.9, seed=11,
                 tiers=[dict(rows=7, rise=12, tread=14, segs='NaEbScWd'), dict(rows=5, rise=14, tread=13, segs='EW')], glass=(24, 36), pnet=100,
                 wall='#3e2731', wall2='#733e39', roofc='#181425', trussc='#5a6988', lampc='#fff4c7',
                 aisles=dict(E=[136, 300, 464, 628], W=[136, 300, 464, 628], N=[100, 220], S=[100, 220])),
    # большой лёд «Звезды Столицы»: полная чаша в два яруса, красно-белая, куб-табло
    'zvezda': dict(title='Большой лёд «Звезды Столицы»', size='большая', club=('#e43b44', '#9e2835', '#ffffff'), away=RK[0],
                   seat='#c0cbdc', style='pro', d0=24, c0=30, roof=330, cube=True, fill=1.0, away_fill=1.0, seed=17, bright=1.12,
                   tiers=[dict(rows=7, rise=12, tread=14, segs='NaEbScWd'), dict(rows=8, rise=14, tread=13, segs='NaEbScWd')], glass=(24, 36), pnet=110,
                   wall='#262b44', wall2='#3a4466', roofc='#181425', trussc='#8b9bb4', lampc='#ffffff',
                   aisles=dict(E=[136, 300, 464, 628], W=[136, 300, 464, 628], N=[100, 220], S=[100, 220])),
    # чужая арена, вид А: средняя, бирюзовые кресла (цвет хозяев задаётся набором соперника)
    'gosti_a': dict(title='Чужая арена А', size='средняя', club=GUEST, away=('#17a7b8', '#0b5f6b', '#ffffff'),
                    seat='#2c3038', style='pro', d0=24, c0=26, roof=220, cube=True, fill=0.9, away_fill=0.5, seed=21,
                    tiers=[dict(rows=9, rise=12, tread=14, segs='NaEbScWd')], glass=(24, 36), pnet=100,
                    wall='#262b44', wall2='#3a4466', roofc='#181425', trussc='#5a6988', lampc='#fff4c7',
                    aisles=dict(E=[136, 300, 464, 628], W=[136, 300, 464, 628], N=[160], S=[160])),
    # чужая арена, вид Б: большая тёмная чаша в три яруса с флагами
    'gosti_b': dict(title='Чужая арена Б', size='большая', club=GUEST, away=('#17a7b8', '#0b5f6b', '#ffffff'),
                    seat='#181425', style='pro', d0=24, c0=30, roof=350, cube=True, fill=1.0, away_fill=0.7, seed=23, dark=0.86,
                    tiers=[dict(rows=6, rise=12, tread=14, segs='NaEbScWd'), dict(rows=5, rise=13, tread=13, segs='NaEbScWd'), dict(rows=5, rise=15, tread=12, segs='NEWS')],
                    glass=(24, 36), pnet=110, wall='#181425', wall2='#262b44', roofc='#0e0c18', trussc='#3a4466', lampc='#c0cbdc',
                    aisles=dict(E=[136, 300, 464, 628], W=[136, 300, 464, 628], N=[100, 220], S=[100, 220])),
}


def with_rival(p, k):
    """Чужая арена в цветах набора соперника k (0..7), как ar_gosti_*_k0..k7 в игре."""
    q = dict(p)
    q['club'] = RK[k]
    return q


# ---------------------------------------------------------------- текстура арены
def paint_atlas(p):
    c1, c2, c3 = p['club']
    A = Atlas(512, 512)
    rnd = Rnd(p.get('seed', 1))
    W, S, Y, R = '#ffffff', '#c0cbdc', '#fee761', '#e43b44'
    school = p['style'] == 'school'

    def speck(t, cols, n):
        for _ in range(n):
            t.px(rnd.i(t.w), rnd.i(t.h), rnd.pick(cols))
        return t

    # борт изнутри, 4 вида: белый щит, красная планка сверху, жёлтый отбойник снизу, рекламные щиты без надписей
    ads = [(c1, c3), ('#262b44', '#feae34'), (c2, c3), ('#124e89', '#ffffff')]
    for k in range(4):
        t = Tex(80, 20, W)
        t.rect(0, 0, 80, 2, S); t.rect(0, 2, 80, 1, R); t.rect(0, 14, 80, 1, S); t.rect(0, 15, 80, 5, Y); t.rect(0, 19, 80, 1, '#feae34')
        t.rect(0, 3, 1, 12, S)
        a, b = ads[k]
        t.rect(8, 4, 64, 9, a)
        if k == 0:
            for i in range(3):
                t.rect(16 + i * 8, 6, 5, 5, b)
            t.rect(48, 6, 16, 2, b); t.rect(48, 9, 10, 2, b)
        elif k == 1:
            for i in range(5):
                t.rect(12 + i * 4, 5 + (i % 2) * 3, 3, 4, b)
            t.rect(40, 7, 26, 3, b)
        elif k == 2:
            t.rect(12, 5, 7, 7, b); t.rect(14, 7, 3, 3, a); t.rect(24, 6, 40, 1, b); t.rect(24, 8, 30, 1, b); t.rect(24, 10, 36, 1, b)
        else:
            for i in range(8):
                t.rect(12 + i * 7, 5 + (i * 3) % 5, 4, 3, b)
        A.add('board%d' % k, t)
    t = Tex(16, 20, S); t.rect(0, 0, 16, 2, '#8b9bb4'); t.rect(0, 16, 16, 4, '#8b9bb4'); t.rect(0, 2, 1, 14, '#8b9bb4'); A.add('boardout', t)
    t = Tex(8, 4, c1 if not school else R); t.rect(0, 3, 8, 1, shadec(c1 if not school else R, 0.7)); A.add('cap', t)
    # защитное стекло: почти прозрачное, блики, стойка и верхняя планка
    for name, hgt in (('glass', 24), ('glass_end', 36)):
        t = Tex(40, hgt)
        t.rect(0, 0, 40, hgt, '#dfe9f5', 18)
        for i in range(3):      # блик мелкий: три точки лесенкой у верхнего края (крупные полосы вблизи закрывали лёд)
            t.px(31 - i, 3 + i, W, 90)
        t.rect(0, 0, 40, 1, S, 230); t.rect(0, 0, 2, hgt, '#8b9bb4', 255); t.rect(2, 0, 1, hgt, W, 140)
        A.add(name, t)
    # сетка за воротами: редкая клетка
    t = Tex(32, 32)
    for i in range(0, 32, 8):
        t.rect(i, 0, 1, 32, S, 64); t.rect(0, i, 32, 1, S, 64)
    A.add('pnet', t)
    # передняя стенка трибуны и ступени
    t = Tex(32, 16, shadec(c2, 0.8)); t.rect(0, 0, 32, 2, c1); t.rect(0, 2, 32, 1, shadec(c1, 0.7)); t.rect(0, 13, 32, 3, '#181425')
    for i in range(0, 32, 16):
        t.rect(i, 3, 1, 10, shadec(c2, 0.6))
    A.add('standfront', t)
    conc = '#5a6988' if p['style'] != 'school' else '#733e39'
    t = speck(Tex(16, 8, shadec(conc, 0.62)), [shadec(conc, 0.55), shadec(conc, 0.7)], 10); t.rect(0, 0, 16, 1, shadec(conc, 0.9)); A.add('tread', t)
    t = Tex(16, 8, shadec(conc, 0.5)); t.rect(0, 0, 16, 1, Y if not school else '#feae34'); t.rect(0, 1, 16, 1, shadec(conc, 0.8)); A.add('riser', t)
    t = speck(Tex(16, 16, shadec(conc, 0.45)), [shadec(conc, 0.4), shadec(conc, 0.5)], 16); A.add('floor', t)
    # пояс между ярусами: тёмный, ряд светящихся окон лож, светодиодная лента цвета клуба
    t = Tex(64, 28, '#181425')
    t.rect(0, 0, 64, 3, c1); t.rect(0, 3, 64, 1, shadec(c1, 0.6)); t.rect(0, 1, 64, 1, shadec(c1, 1.25))
    for i in range(4):
        t.rect(2 + i * 16, 9, 12, 9, '#262b44'); t.rect(3 + i * 16, 10, 10, 6, '#feae34' if i % 2 == 0 else '#3a4466'); t.rect(3 + i * 16, 14, 10, 2, shadec('#feae34', 0.7) if i % 2 == 0 else '#262b44')
    t.rect(0, 22, 64, 1, '#3a4466'); t.rect(0, 24, 64, 4, '#0e0c18')
    A.add('suite', t)
    t = Tex(64, 8, '#262b44'); t.rect(0, 0, 64, 1, '#5a6988'); t.rect(0, 2, 64, 4, c1)
    for i in range(0, 64, 16):
        t.rect(i + 2, 3, 6, 2, c3)
    t.rect(0, 7, 64, 1, '#181425'); A.add('fascia', t)
    # стены и крыша
    wl, wl2 = p['wall'], p['wall2']
    if school:      # кирпич
        t = Tex(32, 32, wl)
        for y in range(0, 32, 4):
            t.rect(0, y + 3, 32, 1, shadec(wl, 0.7))
            for x in range((y // 4 % 2) * 4, 32, 8):
                t.rect(x, y, 1, 3, shadec(wl, 0.7))
        speck(t, [wl2, shadec(wl, 0.85)], 40)
        A.add('wall', t)
    else:
        t = Tex(32, 32, wl)
        for y in (0, 15, 16, 31):
            t.rect(0, y, 32, 1, shadec(wl, 0.75))
        t.rect(0, 6, 32, 2, wl2); t.rect(0, 22, 32, 1, wl2)
        A.add('wall', t)
    # окна (школьный каток): вечернее небо за стеклом
    t = Tex(32, 32, wl)
    t.rect(3, 4, 26, 22, '#181425'); t.rect(4, 5, 24, 20, '#124e89'); t.rect(4, 5, 24, 8, '#262b44'); t.rect(4, 19, 24, 6, '#3a4466')
    t.rect(15, 5, 2, 20, '#181425'); t.rect(4, 14, 24, 1, '#181425'); t.rect(3, 26, 26, 2, '#c0cbdc')
    for q in ((7, 8), (22, 10), (11, 11)):
        t.px(q[0], q[1], '#ffffff')
    A.add('window', t)
    rc = p['roofc']
    t = Tex(32, 32, rc)
    for y in range(0, 32, 8):
        t.rect(0, y, 32, 1, shadec(rc, 1.5) if rc != '#0e0c18' else '#181425'); t.rect(0, y + 1, 32, 1, mixc(rc, '#3a4466', 0.35))
    A.add('roof', t)
    tc = p['trussc']
    t = Tex(64, 12)
    t.rect(0, 0, 64, 2, tc); t.rect(0, 10, 64, 2, shadec(tc, 0.75))
    for i in range(0, 64, 16):
        t.rect(i, 0, 2, 12, shadec(tc, 0.85))
        for k in range(8):
            t.px(i + 2 + k * 2 * 14 // 16, 2 + k, tc); t.px(i + 3 + k * 2 * 14 // 16, 2 + k, tc)
            t.px(i + 15 - k * 2 * 14 // 16, 2 + k, shadec(tc, 0.85))
    A.add('truss', t)
    lc = p['lampc']
    t = Tex(16, 8, '#3a4466'); t.rect(1, 1, 14, 6, lc); t.rect(1, 1, 14, 1, '#ffffff'); t.rect(7, 1, 2, 6, mixc(lc, '#8b9bb4', 0.3)); A.add('lamp', t)
    t = Tex(8, 8, lc); t.rect(1, 1, 6, 6, '#ffffff'); A.add('lampside', t)
    # куб-табло: экран без букв и цифр (слой может подменить часть cube_screen своей картинкой со счётом)
    t = Tex(48, 32, '#181425')
    t.rect(1, 1, 46, 30, '#124e89'); t.rect(1, 1, 46, 6, '#262b44')
    t.rect(4, 10, 12, 12, c1); t.rect(6, 12, 8, 8, c3); t.rect(8, 14, 4, 4, c1)
    t.rect(32, 10, 12, 12, p['away'][0]); t.rect(34, 12, 8, 8, p['away'][2]); t.rect(36, 14, 4, 4, p['away'][0])
    t.rect(20, 11, 3, 10, '#fee761'); t.rect(25, 11, 3, 10, '#fee761'); t.rect(22, 15, 4, 2, '#181425')
    for i in range(3):
        t.rect(19 + i * 4, 25, 2, 2, '#63c74d' if i == 0 else '#3a4466')
    t.rect(4, 3, 40, 1, '#5a6988')
    A.add('screen', t)
    t = Tex(16, 16, '#262b44'); t.rect(0, 0, 16, 1, '#5a6988'); t.rect(0, 15, 16, 1, '#181425'); t.rect(0, 7, 16, 2, '#3a4466'); A.add('cubebody', t)
    t = Tex(32, 4, c1); t.rect(0, 0, 32, 1, shadec(c1, 1.3)); t.rect(8, 1, 6, 2, c3); t.rect(24, 1, 6, 2, c3); A.add('ring', t)
    # ложа критика: тёмная доска с жёлтой каймой сверху
    t = Tex(18, 20, '#181425'); t.rect(0, 0, 18, 1, '#fee761'); t.rect(0, 1, 18, 1, '#b86f50'); t.rect(0, 2, 1, 18, '#3a4466'); t.rect(17, 2, 1, 18, '#3a4466'); t.rect(2, 5, 14, 1, '#262b44'); t.rect(2, 11, 14, 1, '#262b44'); A.add('booth', t)
    # вымпелы под крышей (без номеров и букв)
    for k, (a, b) in enumerate(((c1, c3), (c3, c1), (c2, c3))):
        t = Tex(12, 24, a); t.rect(0, 0, 12, 2, '#fee761'); t.rect(2, 5, 8, 3, b); t.rect(2, 10, 8, 8, b); t.rect(4, 12, 4, 4, a)
        t.a[22:, :2] = 0; t.a[22:, 10:] = 0; t.a[23:, :4] = 0; t.a[23:, 8:] = 0
        A.add('banner%d' % k, t)
    # тоннель выхода команд: тёмный проём с подсветкой и рамой цвета клуба
    t = Tex(40, 40, c2)
    t.rect(0, 0, 40, 4, c1); t.rect(0, 4, 40, 1, shadec(c1, 0.6)); t.rect(4, 8, 32, 32, '#0e0c18'); t.rect(8, 12, 24, 28, '#181425'); t.rect(12, 16, 16, 24, '#262b44')
    t.rect(16, 20, 8, 20, '#3a4466'); t.rect(18, 12, 4, 2, '#feae34'); t.rect(4, 38, 32, 2, '#3a4466'); t.rect(3, 7, 1, 33, c3); t.rect(36, 7, 1, 33, c3); t.rect(3, 7, 34, 1, c3)
    A.add('tunnel', t)
    t = Tex(16, 16, c2); t.rect(0, 0, 16, 2, c1); t.rect(0, 14, 16, 2, shadec(c2, 0.7)); A.add('canopy', t)
    # скамейка, штрафные, судейский столик
    t = Tex(32, 24, '#262b44'); t.rect(0, 0, 32, 2, c1); t.rect(0, 2, 32, 1, '#181425')
    for i in range(0, 32, 8):
        t.rect(i, 3, 1, 21, '#3a4466')
    A.add('benchwall', t)
    wd = '#b86f50'
    t = Tex(16, 8, wd); t.rect(0, 0, 16, 1, shadec(wd, 1.2)); t.rect(0, 7, 16, 1, '#8a5140'); t.rect(7, 0, 1, 8, '#8a5140'); A.add('benchseat', t)
    t = Tex(16, 8, '#3a4466'); speck(t, ['#262b44', '#5a6988'], 8); A.add('rubber', t)
    t = Tex(32, 12, '#ffffff'); t.rect(0, 0, 32, 2, '#262b44'); t.rect(0, 10, 32, 2, '#c0cbdc'); t.rect(4, 4, 6, 4, '#e43b44'); t.rect(22, 4, 6, 4, '#124e89'); t.rect(14, 3, 4, 6, '#262b44'); A.add('table', t)
    t = Tex(32, 16, wd)
    for y in range(0, 16, 4):
        t.rect(0, y + 3, 32, 1, '#8a5140')
    speck(t, ['#8a5140', shadec(wd, 1.1)], 14); A.add('wood', t)
    # гирлянда флажков (каток Деда)
    t = Tex(64, 10)
    for i in range(8):
        col = ['#e43b44', '#fee761', '#17a7b8', '#63c74d', '#f77622', '#b55088'][i % 6]
        t.rect(i * 8, 1 + abs(3 - i % 7) // 2, 8, 1, '#c0cbdc')
        for k in range(4):
            t.rect(i * 8 + 1 + k // 2, 2 + abs(3 - i % 7) // 2 + k, 6 - k, 1, col)
    A.add('garland', t)
    # световое пятно под лампой (для школьного катка: висячие лампы)
    t = Tex(16, 16)
    for y in range(16):
        for x in range(16):
            d = math.hypot(x - 7.5, y - 7.5)
            if d < 7.5:
                t.px(x, y, '#fff4c7', 150 if d < 3 else 80 if d < 5.5 else 34)
    A.add('glow', t)
    return A


# ---------------------------------------------------------------- геометрия
def ring(d, c0):
    """Восьмиугольник вокруг бортов на отступе d. Возвращает 8 точек, сегмент k идёт от точки k к точке k+1."""
    x0, x1, y0, y1 = RX0 - BT - d, RX1 + BT + d, RY0 - BT - d, RY1 + BT + d
    c = c0 + 0.5858 * d if c0 > 0 else 0.0
    return [(x0 + c, y0), (x1 - c, y0), (x1, y0 + c), (x1, y1 - c), (x1 - c, y1), (x0 + c, y1), (x0, y1 - c), (x0, y0 + c)]


def seg_pts(d, c0, k):
    r = ring(d, c0)
    return r[k], r[(k + 1) % 8]


def lerp2(a, b, t):
    return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)


def build(name, p=None, treads_all=False):
    """Собрать арену. Возвращает (Mesh, Atlas, параметры зрителей)."""
    p = dict(PRESETS[name] if p is None else p)
    A = paint_atlas(p)
    m = Mesh('arena_' + name, {'atlas': (A.w, A.h), 'crowd': (512, 256)})
    for part, tex, mode in (('floor', 'atlas', 'opaque'), ('shell', 'atlas', 'opaque'), ('lights', 'atlas', 'emit'), ('cube_screen', 'atlas', 'emit'),
                            ('cutout', 'atlas', 'cutout'), ('crowd_home', 'crowd', 'crowd'), ('crowd_away', 'crowd', 'crowd'), ('glass', 'atlas', 'blend')):
        m.part(part, tex, mode)
    R = A.r
    c0, d0 = p['c0'], p['d0']
    dark = p.get('dark', 1.0) * p.get('bright', 1.0)
    school = p['style'] == 'school'
    gs, ge = p['glass']
    cx, cy = (RX0 + RX1) / 2, (RY0 + RY1) / 2
    rnd = Rnd(p.get('seed', 1) + 100)

    # ---- борта: секции по 82, изнутри щит с рекламой, сверху планка, снаружи серая стенка
    nseg = int(round((RY1 - RY0) / SEG))
    for i in range(nseg):
        ya, yb = RY0 + i * SEG, RY0 + (i + 1) * SEG
        for side, xin, xout, nx in (('W', RX0, RX0 - BT, 1), ('E', RX1, RX1 + BT, -1)):
            door = side == 'W' and BENCH[0] - 4 < ya and yb < BENCH[1] + 10
            m.wall('shell', (xin, ya), (xin, yb), 0, BH, R('board%d' % ((i + (side == 'E')) % 4)), (nx, 0))
            m.wall('shell', (xout, ya), (xout, yb), 0, BH, R('boardout'), (-nx, 0))
            m.floor('shell', min(xin, xout), ya, max(xin, xout), yb, BH, R('cap'))
            if not door and not (side == 'E' and False):
                m.wall('glass', (xin + nx * -2, ya), (xin + nx * -2, yb), BH, BH + gs, R('glass'), (nx, 0), flat=1.0)
    nx_ = 4
    wseg = (RX1 - RX0) / nx_
    for i in range(nx_):
        xa, xb = RX0 + i * wseg, RX0 + (i + 1) * wseg
        for yin, yout, ny in ((RY0, RY0 - BT, 1), (RY1, RY1 + BT, -1)):
            if p.get('gate_s') and yin == RY1 and i in (1, 2):
                continue
            m.wall('shell', (xa, yin), (xb, yin), 0, BH, R('board%d' % ((i + 1) % 4)), (0, ny))
            m.wall('shell', (xa, yout), (xb, yout), 0, BH, R('boardout'), (0, -ny))
            m.floor('shell', xa, min(yin, yout), xb, max(yin, yout), BH, R('cap'))
            m.wall('glass', (xa, yin - ny * 2), (xb, yin - ny * 2), BH, BH + ge, R('glass_end'), (0, ny), flat=1.0)
            # защитная сетка над стеклом за воротами
            if p.get('pnet'):
                m.wall('glass', (xa, yin - ny * 2), (xb, yin - ny * 2), BH + ge, BH + ge + p['pnet'], R('pnet'), (0, ny), flat=1.0)

    # ---- пол вокруг площадки
    far = 60 + sum(t['rows'] * t['tread'] for t in p['tiers']) + d0
    m.floor('floor', RX0 - BT - far - 40, RY0 - BT - far - 40, RX1 + BT + far + 40, RY1 + BT + far + 40, -0.5, R('floor'), flat=0.8)

    # ---- место критика: низкий помост за воротами соперника чуть правее, одинаковый на всех аренах
    kx, ky, kz = CRITIC
    m.box('shell', kx - 27, kx + 27, ky - 7, ky + 8, 0, kz, R('standfront'), R('tread'), faces='xXyYZ', sh=0.95)
    m.wall('shell', (kx - 27, ky - 7), (kx + 27, ky - 7), kz, kz + 60, R('booth'), (0, 1), flat=1.0)       # тёмная спинка: на ней его видно на фоне любой толпы

    # ---- трибуны: ярусы, ряды, проходы
    crowd_tile = 512.0     # ширина текстуры зрителей в точках: u в «полосах» умножается на неё
    side_depth = {k: 0.0 for k in 'NESW'}
    top_z = {k: 0.0 for k in 'NESW'}
    d, z = d0, 16.0 if not school else 12.0
    row_no = 0
    fans, critic = [], [CRITIC[0], CRITIC[1], CRITIC[2], 0, 1]
    away_y = 54.0
    for ti, t in enumerate(p['tiers']):
        segs = t['segs']
        if ti > 0:      # пояс между ярусами: стена лож и парапет верхнего яруса
            for k, sname in enumerate(SIDES):
                if sname not in segs:
                    continue
                a, b = seg_pts(d, c0, k)
                nrm = NORMALS[sname]
                L = math.hypot(b[0] - a[0], b[1] - a[1])
                n = max(1, int(round(L / 96)))
                for j in range(n):
                    pa, pb = lerp2(a, b, j / n), lerp2(a, b, (j + 1) / n)
                    m.wall('shell', pa, pb, z, z + 34, R('suite', (0, 0, 64, 26)), (-nrm[0], -nrm[1]), sh=0.9 * dark)
                    a2, b2 = seg_pts(d + 2, c0, k)
                    m.wall('shell', lerp2(a2, b2, j / n), lerp2(a2, b2, (j + 1) / n), z + 34, z + 42, R('fascia'), (-nrm[0], -nrm[1]), sh=dark)
            d += 2
            z += 42
        for i in range(t['rows']):
            zi = z + i * t['rise']
            di = d + i * t['tread']
            shr = max(0.5, (1.0 - 0.028 * row_no)) * dark
            for k, sname in enumerate(SIDES):
                if sname not in segs:
                    continue
                nrm = NORMALS[sname]
                inward = (-nrm[0], -nrm[1])
                a, b = seg_pts(di, c0, k)
                a2, b2 = seg_pts(di + t['tread'], c0, k)
                # подступёнок (у первого ряда: передняя стенка трибуны)
                if i == 0 and ti == 0:
                    L = math.hypot(b[0] - a[0], b[1] - a[1]); n = max(1, int(round(L / 96)))
                    for j in range(n):
                        m.wall('shell', lerp2(a, b, j / n), lerp2(a, b, (j + 1) / n), 0, zi, R('standfront'), inward, sh=dark)
                else:
                    m.wall('shell', a, b, zi - t['rise'], zi, R('riser'), inward, sh=shr)
                # ступень: только там, где её видно с высоты глаз (или везде, если модель идёт в рендер сверху)
                if treads_all or zi < 66:
                    m.quad('shell', [(a2[0], a2[1], zi), (b2[0], b2[1], zi), (b[0], b[1], zi), (a[0], a[1], zi)], R('tread'), (0, 0, 1), sh=shr)
                # карточки ряда со зрителями, разрезанные проходами
                dc = di + t['tread'] - 2.0
                ca, cb = seg_pts(dc, c0, k)
                L = math.hypot(cb[0] - ca[0], cb[1] - ca[1])
                cuts = []
                if sname in 'EW':
                    for yy in p.get('aisles', {}).get(sname, []):
                        cuts.append(abs(yy - ca[1]))
                    if sname == 'E' and len(p['tiers'][0]['segs']) > 1:
                        cuts.append(abs(away_y - ca[1]))
                elif sname in 'NS':
                    for xx in p.get('aisles', {}).get(sname, []):
                        cuts.append(abs(xx - ca[0]))
                cuts = sorted(set(round(c, 1) for c in cuts if 12 < c < L - 12))
                spans, s0 = [], 0.0
                for c in cuts:
                    spans.append((s0, c - 5.0)); s0 = c + 5.0
                spans.append((s0, L))
                v0 = (row_no % 2) * 20
                uoff = (row_no * 0.37 + k * 0.21) % 1.0
                for (sa, sb) in spans:
                    pa, pb = lerp2(ca, cb, sa / L), lerp2(ca, cb, sb / L)
                    mid_y = (pa[1] + pb[1]) / 2
                    away = (sname == 'E' and mid_y < away_y and len(p['tiers'][0]['segs']) > 1 and ti == 0) or (sname == 'a')
                    if p['size'] != 'большая':     # сектор гостей только на больших аренах
                        away = False
                    ua, ub = uoff + sa / TILE_U, uoff + sb / TILE_U
                    vv = 40 if away else v0
                    # u растёт слева направо, если смотреть с площадки
                    left_is_a = (inward[0] * -(pb[1] - pa[1]) - (-inward[1]) * (pb[0] - pa[0])) >= 0
                    uL, uR = (ua, ub) if left_is_a else (ub, ua)
                    P = [(pa[0], pa[1], zi + CARD_H), (pb[0], pb[1], zi + CARD_H), (pb[0], pb[1], zi), (pa[0], pa[1], zi)]
                    uv = [(ua * crowd_tile, vv), (ub * crowd_tile, vv), (ub * crowd_tile, vv + 20), (ua * crowd_tile, vv + 20)]
                    m.quad('crowd_away' if away else 'crowd_home', P, uv, (inward[0], inward[1], 0), flat=min(1.0, (1.0 - 0.022 * row_no) * dark * 1.04))
                    # места для карточек-зрителей в первом ряду и место критика
                    if ti == 0 and i == 0 and sname in 'EW':
                        y = min(pa[1], pb[1]) + 14
                        while y < max(pa[1], pb[1]) - 10:
                            if not (sname == 'W' and BENCH[0] - 20 < y < BENCH[1] + 60) and not (sname == 'E' and abs(y - 410) < 30):
                                fans.append([round(pa[0] + inward[0] * 3, 1), round(y, 1), zi, inward[0], 0, 1 if away else 0])
                            y += 54
                # торцы яруса, если соседней секции нет
                for (kk, end, endpt2) in ((SIDES[(k - 1) % 8], a, a2), (SIDES[(k + 1) % 8], b, b2)):
                    if kk not in segs:
                        other = b if end is a else a
                        fdir = (end[0] - other[0], end[1] - other[1])
                        m.quad('shell', [(end[0], end[1], zi + 1), (endpt2[0], endpt2[1], zi + 1), (endpt2[0], endpt2[1], 0), (end[0], end[1], 0)], R('wall'), (fdir[0], fdir[1], 0), sh=0.8 * dark)
            row_no += 1
        d += t['rows'] * t['tread']
        z += t['rows'] * t['rise']
        for sname in 'NESW':
            if sname in segs:
                side_depth[sname] = d
                top_z[sname] = z
    ZR = float(p['roof'])

    # ---- стены зала и крыша
    gap = p.get('gap', {})
    off = {s: (side_depth[s] + 4 if side_depth[s] > 0 else gap.get(s, 34)) for s in 'NESW'}
    allseg = ''.join(t['segs'] for t in p['tiers'])
    x0, x1, y0, y1 = RX0 - BT - off['W'], RX1 + BT + off['E'], RY0 - BT - off['N'], RY1 + BT + off['S']

    def cut(sa, sb, corner):
        if corner in allseg and c0 > 0:
            return c0 + 0.5858 * max(off[sa], off[sb])
        return 0.0
    cNW, cNE, cSE, cSW = cut('N', 'W', 'd'), cut('N', 'E', 'a'), cut('S', 'E', 'b'), cut('S', 'W', 'c')
    poly = []
    poly += [(x0, y0 + cNW), (x0 + cNW, y0)] if cNW else [(x0, y0)]
    poly += [(x1 - cNE, y0), (x1, y0 + cNE)] if cNE else [(x1, y0)]
    poly += [(x1, y1 - cSE), (x1 - cSE, y1)] if cSE else [(x1, y1)]
    poly += [(x0 + cSW, y1), (x0, y1 - cSW)] if cSW else [(x0, y1)]
    wall_uv = R('wall')
    for i in range(len(poly)):
        a, b = poly[i], poly[(i + 1) % len(poly)]
        mid = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
        if p.get('gate_s') and mid[1] > RY1 and abs(a[1] - b[1]) < 1:
            continue
        inward = (cx - mid[0], cy - mid[1])
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        if school and L > 200:      # кирпичная стена с окнами: секции
            n = int(round(L / 64))
            for j in range(n):
                pa, pb = lerp2(a, b, j / n), lerp2(a, b, (j + 1) / n)
                m.wall('shell', pa, pb, 0, 64, R('wall'), inward, sh=1.0)
                win = j % 3 == 1 and abs(inward[0]) > abs(inward[1])
                m.wall('shell', pa, pb, 64, ZR, R('window') if win else R('wall'), inward, sh=1.0)
        else:
            n = max(1, int(round(L / 128))) if school else 1
            for j in range(n):
                m.wall('shell', lerp2(a, b, j / n), lerp2(a, b, (j + 1) / n), 0, ZR, wall_uv, inward, sh=0.62 * dark)
    m.floor('shell', x0, y0, x1, y1, ZR, R('roof', (0, 2, 32, 5)), up=False, flat=p.get('rooflit', 0.62) * dark)   # rooflit: на Школе и катке Деда крыша светлее (волна 5: верх кадра в нырке был тёмным)

    # ---- фермы и прожекторы
    lights = []
    ny = max(3, int(round((y1 - y0) / 150)))
    for j in range(ny):
        yy = y0 + (j + 0.5) * (y1 - y0) / ny
        n = max(2, int(round((x1 - x0) / 96)))
        for i in range(n):
            xa, xb = x0 + i * (x1 - x0) / n, x0 + (i + 1) * (x1 - x0) / n
            m.wall('cutout', (xa, yy), (xb, yy), ZR - 18, ZR, R('truss'), (0, 1), flat=0.85)
        nl = 2 if school else (4 if (x1 - x0) > 560 else 3)
        for i in range(nl):
            lx = RX0 + (i + 0.5) * (RX1 - RX0) / nl
            lz = ZR - 20 if not school else ZR - 34
            if school:      # висячая лампа: шнур, плафон, пятно света
                m.wall('shell', (lx - 0.7, yy), (lx + 0.7, yy), lz + 6, ZR, R('boardout', (0, 16, 4, 4)), (0, 1), flat=0.5)
                m.box('lights', lx - 7, lx + 7, yy - 7, yy + 7, lz, lz + 6, R('lampside'), R('lamp'), faces='xXyYz')
                m.quad('glass', [(lx - 22, yy, lz + 22), (lx + 22, yy, lz + 22), (lx + 22, yy, lz - 22), (lx - 22, yy, lz - 22)], R('glow'), (0, 1, 0), flat=1.0)
            else:
                m.box('lights', lx - 12, lx + 12, yy - 5, yy + 5, lz, lz + 5, R('lampside'), R('lamp'), faces='yYz')
                m.quad('glass', [(lx - 26, yy, lz + 16), (lx + 26, yy, lz + 16), (lx + 26, yy, lz - 20), (lx - 26, yy, lz - 20)], R('glow'), (0, 1, 0), flat=1.0)
            lights.append([round(lx, 1), round(yy, 1), lz])

    # ---- табло
    if p.get('cube'):
        cz0 = max(150.0, ZR * 0.56)
        h, w = 44.0, 38.0
        m.box('cube_screen', cx - w, cx + w, 400 - w, 400 + w, cz0, cz0 + h, R('screen'), faces='xXyY')
        m.box('shell', cx - w - 2, cx + w + 2, 400 - w - 2, 400 + w + 2, cz0 + h, cz0 + h + 6, R('cubebody'), faces='xXyYZ', sh=0.9)
        m.box('shell', cx - w - 2, cx + w + 2, 400 - w - 2, 400 + w + 2, cz0 - 3, cz0, R('cubebody'), faces='xXyYz', sh=0.9)
        m.box('lights', cx - w * 0.7, cx + w * 0.7, 400 - w * 0.7, 400 + w * 0.7, cz0 - 12, cz0 - 6, R('ring'), R('cubebody'), faces='xXyYz')
        for sx in (-1, 1):
            for sy in (-1, 1):
                m.wall('shell', (cx + sx * w * 0.8 - 0.8, 400 + sy * w * 0.8), (cx + sx * w * 0.8 + 0.8, 400 + sy * w * 0.8), cz0 + h + 6, ZR, R('boardout', (0, 16, 4, 4)), (0, 1), flat=0.5)
        m.anchors['cube'] = [cx, 400.0, cz0 + h / 2, w, h]
    else:           # табло на дальней стене
        wy = y0 + 1.5
        m.box('shell', cx - 44, cx + 44, wy, wy + 3, ZR - 62, ZR - 14, R('cubebody'), faces='Y', sh=1.0)
        m.wall('cube_screen', (cx - 40, wy + 3.2), (cx + 40, wy + 3.2), ZR - 58, ZR - 18, R('screen'), (0, 1))
        m.anchors['cube'] = [cx, round(wy + 3.2, 1), ZR - 38, 40.0, 40.0]

    # ---- вымпелы под крышей
    if not school or p.get('pennants'):
        for i in range(6):
            bx = RX0 + 34 + i * 47
            if school and i in (2, 3):      # на маленьких аренах табло висит на дальней стене: вымпелы его не закрывают
                continue
            for yy in (RY0 + 60, RY1 - 60):
                m.wall('cutout', (bx - 9, yy), (bx + 9, yy), ZR - 62, ZR - 22, R('banner%d' % (i % 3)), (0, 1 if yy < 400 else -1), flat=0.9)
    if p.get('garland'):
        for yy in (RY0 + 200, 400, RY1 - 200):
            for i in range(4):
                m.wall('cutout', (RX0 + i * 76, yy), (RX0 + (i + 1) * 76, yy), ZR - 46, ZR - 34, R('garland'), (0, 1), flat=1.0)

    # ---- скамейка своих (левый борт): помост, лавка, задняя стенка, козырёк тоннеля рядом
    bw = min(d0 - 2, 22.0)
    bx1 = RX0 - BT
    bx0 = bx1 - bw
    m.floor('shell', bx0, BENCH[0], bx1, BENCH[1], 4, R('rubber'))
    m.wall('shell', (bx0, BENCH[0]), (bx1, BENCH[0]), 0, 4, R('rubber'), (0, -1)); m.wall('shell', (bx0, BENCH[1]), (bx1, BENCH[1]), 0, 4, R('rubber'), (0, 1))
    m.box('shell', bx0 + 2, bx0 + 9, BENCH[0] + 8, BENCH[1] - 8, 4, 12, R('benchseat'), faces='XyYZ')
    n = 4
    for j in range(n):
        ya, yb = BENCH[0] + j * (BENCH[1] - BENCH[0]) / n, BENCH[0] + (j + 1) * (BENCH[1] - BENCH[0]) / n
        m.wall('shell', (bx0, ya), (bx0, yb), 4, 40, R('benchwall'), (1, 0), sh=0.95)
    for yy in BENCH:
        m.wall('shell', (bx0, yy), (bx1, yy), 4, 40, R('benchwall', (0, 0, 16, 24)), (0, 1 if yy == BENCH[0] else -1), sh=0.85)
        m.wall('shell', (bx0, yy), (bx1, yy), 4, 40, R('benchwall', (0, 0, 16, 24)), (0, -1 if yy == BENCH[0] else 1), sh=0.85)
    m.anchors['bench'] = [bx0, BENCH[0], bx1, BENCH[1], 4.0]
    # тоннель: ближе к своим воротам, сразу за скамейкой
    ty0, ty1 = BENCH[1] + 8, BENCH[1] + 48
    tdepth = max(bw + 16, 40.0) if not school else off['W'] - 1
    tx0 = bx1 - tdepth
    m.box('shell', tx0, bx1 - 2, ty0, ty1, 0, 44, R('canopy'), faces='yYZ', sh=0.95)
    m.wall('shell', (bx1 - 2, ty0), (bx1 - 2, ty1), 0, 44, R('tunnel'), (1, 0))
    m.anchors['tunnel'] = [bx1 - 2, (ty0 + ty1) / 2, 0.0, 40.0, 40.0]

    # ---- штрафные и судейский столик (правый борт)
    px0 = RX1 + BT
    px1 = px0 + bw
    m.floor('shell', px0, PBOX[0], px1, PBOX[1], 4, R('rubber'))
    for j in range(3):
        ya, yb = PBOX[0] + j * (PBOX[1] - PBOX[0]) / 3, PBOX[0] + (j + 1) * (PBOX[1] - PBOX[0]) / 3
        m.wall('shell', (px1, ya), (px1, yb), 4, 40, R('benchwall'), (-1, 0), sh=0.95)
        m.wall('shell', (px0, ya), (px1, ya), 4, 34, R('benchwall', (0, 0, 16, 24)), (0, 1), sh=0.85)
        m.wall('shell', (px0, yb), (px1, yb), 4, 34, R('benchwall', (0, 0, 16, 24)), (0, -1), sh=0.85)
        if j == 1:
            m.box('shell', px0 + 2, px0 + 10, ya + 6, yb - 6, 4, 18, R('table'), R('benchseat'), faces='xyYZ')
            m.box('lights', px0 + 4, px0 + 8, (ya + yb) / 2 - 3, (ya + yb) / 2 + 3, 18, 22, R('lampside'), faces='xXyYZ')
        else:
            m.box('shell', px1 - 9, px1 - 2, ya + 6, yb - 6, 4, 12, R('benchseat'), faces='xyYZ')
    m.anchors['penalty'] = [px0, PBOX[0], px1, PBOX[1], 4.0]
    m.anchors['scorer'] = [px0 + 6, (PBOX[0] + PBOX[1]) / 2, 18.0]

    m.anchors['fans'] = fans
    if critic:
        m.anchors['critic'] = critic
    m.anchors['lights'] = lights
    m.anchors['goal'] = [160.0, 82.0, 0.0]
    m.meta.update(title=p['title'], size=p['size'], north='N' in ''.join(t['segs'] for t in p['tiers']), trusses=ny, lamps=nl, reg=[list(q) for q in A.reg.values()], roof=ZR, hall=[round(x0, 1), round(y0, 1), round(x1, 1), round(y1, 1)],
                  club=[lib.hexc(c) for c in p['club']], away=[lib.hexc(c) for c in p['away']],
                  tiers=[dict(rows=t['rows'], segs=t['segs']) for t in p['tiers']], rink=[RX0, RY0, RX1, RY1], boardH=BH)
    cp = dict(club=p['club'], away=p['away'], seat=p['seat'], fill=p['fill'], seed=p.get('seed', 1), bench=bool(p.get('benchseats')), away_fill=p.get('away_fill'))
    return m, A, cp


# ---------------------------------------------------------------- ворота: рама и сетка настоящей моделью
def build_goal():
    """Ворота соперника: створ x 104..216 (стойки внутри), линия ворот y = 82, высота 44, глубина до y = 50."""
    T = Tex(64, 64)
    red, w, blue = '#e43b44', '#ffffff', '#a3d4f9'
    T.rect(0, 0, 8, 8, red); T.rect(0, 0, 8, 1, '#f6757a'); T.rect(0, 7, 8, 1, '#a22633')
    T.rect(8, 0, 8, 8, w); T.rect(8, 7, 8, 1, '#c0cbdc')
    T.rect(16, 0, 8, 8, '#353535')
    for y in range(32):
        for x in range(32):
            T.px(x, 16 + y, blue if (x % 4 == 0 or y % 4 == 0) else w)
    for y in range(32):
        for x in range(32):
            T.px(32 + x, 16 + y, mixc(blue, '#5a6988', 0.25) if (x % 4 == 0 or y % 4 == 0) else '#c0cbdc')
    m = Mesh('goal', {'atlas': (64, 64)})
    m.part('net', 'atlas', 'opaque'); m.part('frame', 'atlas', 'opaque')
    RED, WH, DK, NET, NET2 = (0.5, 0.5, 7, 7), (8.5, 0.5, 7, 6), (16.5, 0.5, 7, 7), (0, 16, 32, 32), (32, 16, 32, 32)
    xl, xr, yf, yb, yt, H = 106.0, 214.0, 82.0, 50.0, 68.0, 44.0
    r = 2.0
    for x in (xl, xr):
        m.beam('frame', (x, yf, 0), (x, yf, H), r, RED)
    m.beam('frame', (xl - r, yf, H - r), (xr + r, yf, H - r), r, RED)
    # тёмная кромка внутри рамы, как на рисунке игры
    m.wall('frame', (xl + r, yf - 0.2), (xr - r, yf - 0.2), H - 2 * r - 1.5, H - 2 * r, DK, (0, 1), flat=1.0)
    for x, s in ((xl + r, 1), (xr - r, -1)):
        m.wall('frame', (x, yf - 0.2), (x + s * 1.5, yf - 0.2), 0, H - 2 * r, DK, (0, 1), flat=1.0)
    # основание и задняя дуга (белые)
    for x in (xl, xr):
        m.beam('frame', (x, yf, 1.2), (x, yb, 1.2), 1.2, WH)
        m.beam('frame', (x, yf, H - 1.2), (x, yt, H - 1.2), 1.2, WH)
    m.beam('frame', (xl, yb, 1.2), (xr, yb, 1.2), 1.2, WH)
    m.beam('frame', (xl, yt, H - 1.2), (xr, yt, H - 1.2), 1.2, WH)
    # сетка: задняя стенка (наклонная), верх, бока
    m.quad('net', [(xl, yt, H - 1), (xr, yt, H - 1), (xr, yb, 0), (xl, yb, 0)], NET, (0, 1, 0.3), flat=0.96)
    m.quad('net', [(xl, yt, H - 1.5), (xr, yt, H - 1.5), (xr, yf, H - 1.5), (xl, yf, H - 1.5)], (0, 16, 32, 6), (0, 0, -1), flat=0.82)
    for x, s in ((xl, 1), (xr, -1)):
        m.quad('net', [(x, yt, H - 1), (x, yf, H - 1), (x, yf, 0), (x, yb, 0)], NET2, (s, 0, 0), flat=0.9)
    m.anchors['mouth'] = [110.0, 210.0, 82.0, 44.0]
    m.meta.update(title='Ворота', note='створ как в игре: NET_L 110, NET_R 210, линия y 82, высота 44')
    return m, T
