#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Библиотека кадров движения для роликов «Грани Чемпионов».

Кадры ДОРИСОВАНЫ программой из спрайтов художницы (тот же размер пикселя,
её палитра, героев не перекрашиваем). Малой в профиль собран «куклой»:
голова и корпус из её спрайта ch_hero_profile_standi, ноги, руки и клюшка
нарисованы её цветами по образцу её кадров push/throw. Дед: её спрайты
ch_grandfather_* с перерисованными руками и лицом.

Запуск:  python3 kadry_lib.py            пишет kadry-lib/*.png и kadry-lib/kadry.json
         python3 kadry_lib.py лист.png   ещё и общий лист по группам
В роликах:  import kadry_lib as KL;  im, meta = KL.kadr('maloy_beg_3')
"""
import os, sys, json, math, random
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(os.path.dirname(HERE))
LIB = os.path.join(HERE, 'kadry-lib')
PROF = os.path.join(APP, 'art', 'designer-15dec', 'profile')
ASSETS = os.path.join(APP, 'assets')

W_ = (255, 255, 255, 255); G_ = (192, 203, 220, 255); S_ = (232, 183, 150, 255)
O_ = (201, 138, 94, 255); C_ = (44, 232, 245, 255); c_ = (35, 186, 196, 255)
T_ = (29, 151, 159, 255); D_ = (24, 20, 37, 255); N_ = (58, 68, 102, 255)
n_ = (38, 43, 68, 255); H_ = (60, 28, 15, 255); L_ = (172, 239, 244, 255)
R_ = (228, 59, 68, 255); Y_ = (254, 174, 52, 255); GR = (116, 127, 144, 255)
Z = (0, 0, 0, 0)

CW, CH, GROUND, HIPX = 96, 104, 100, 44      # холст кадра Малого, линия льда, ось таза
OX, OY = HIPX - 11, GROUND - 84              # куда ложится её спрайт 40x84

_cache = {}
def _src(path):
    if path not in _cache:
        _cache[path] = Image.open(path).convert('RGBA')
    return _cache[path]

def _stand():
    return _src(os.path.join(PROF, 'ch_hero_profile_standi with a hockey stick.png'))

# ---------------------------------------------------------------- голова
def head_profile():
    """Голова в шлеме из её спрайта (координаты спрайта сохранены)."""
    s = _stand(); h = Image.new('RGBA', (40, 40), Z); sp = s.load(); hp = h.load()
    for y in range(8, 38):
        for x in range(40):
            p = sp[x, y]
            if p[3] and p != C_:
                hp[x, y] = p
    return h

def head_34():
    """Голова в три четверти: её шлем, лицо шире, два глаза (дорисовано)."""
    h = head_profile(); p = h.load()
    for y in range(24, 32):
        for x in range(15, 28):
            p[x, y] = S_
        p[13, y] = W_; p[14, y] = W_; p[12, y] = G_
        for x in (10, 11):
            if p[x, y][3]: p[x, y] = H_
    for x in range(15, 27): p[x, 23] = H_
    p[28, 30] = Z; p[28, 31] = Z
    for y in (32, 33, 34):
        for x in range(15, 27): p[x, y] = S_
        p[13, y] = W_; p[14, y] = W_
        for x in (11, 12):
            if p[x, y][3]: p[x, y] = Z
    for x in range(16, 26): p[x, 35] = S_
    p[22, 29] = O_; p[22, 30] = O_; p[23, 30] = O_
    return h

VIEWS = {'profil': dict(eyes=[(23, 3, +1)], mouth=(23, 26)),
         '34': dict(eyes=[(17, 2, +1), (23, 2, -1)], mouth=(19, 24))}
EMO = ['norm', 'strah', 'styd', 'udivlenie', 'reshimost', 'radost', 'obida', 'hitrost', 'ustalost', 'smeh']
EMO_RU = dict(norm='спокойно', strah='страх', styd='стыд', udivlenie='удивление', reshimost='решимость',
              radost='радость', obida='обида', hitrost='хитрость', ustalost='усталость', smeh='смех')

def face(h, view, emo):
    """Рисует эмоцию на голове (правит только пиксели лица)."""
    p = h.load(); v = VIEWS[view]
    def put(x, y, c):
        if 15 <= x <= 28 and 24 <= y <= 34 and p[x, y][3]: p[x, y] = c
    for i, (x0, w, inner) in enumerate(v['eyes']):
        xs = list(range(x0 - 1, x0 + w + 1))
        for y in range(25, 30):
            for x in xs: put(x, y, S_)
        dark = list(range(x0 + 1, x0 + w + 1))
        inn = xs[len(xs) // 2:] if inner > 0 else xs[:len(xs) // 2 + 1]
        out = [x for x in xs if x not in inn]
        def brow(col, sad=False, angry=False, up=False):
            for x in xs:
                y = 25 if up else 26
                if sad and x in inn: y = 25
                if angry and x in out: y = 25
                put(x, y, col)
        if emo == 'norm':
            brow(O_); put(x0, 27, W_)
            for x in dark: put(x, 27, D_); put(x, 28, D_)
        elif emo in ('strah', 'udivlenie'):
            brow(O_, up=True, sad=(emo == 'strah'))
            for x in [x0] + dark: put(x, 27, W_); put(x, 28, W_)
            px_ = dark[-1] if inner > 0 else dark[0]
            put(px_, 28, D_)
            if emo == 'udivlenie': put(px_, 27, D_)
            for x in [x0] + dark: put(x, 26, D_ if emo == 'strah' else O_)
            if emo == 'strah':
                for x in xs: put(x, 25, O_ if x in inn else S_)
                for x in inn: put(x, 24, O_)
        elif emo in ('styd', 'ustalost', 'obida'):
            brow(H_ if emo == 'obida' else O_, sad=(emo != 'obida'))
            for x in [x0] + dark: put(x, 27, O_)
            for x in dark: put(x, 28, D_)
            if emo == 'ustalost':
                for x in dark: put(x, 29, O_)
            if emo == 'styd':
                for x in xs[1:-1]: put(x, 30, O_)
        elif emo == 'reshimost':
            brow(H_, angry=True)
            for x in xs: put(x, 26, H_)
            put(x0, 28, W_)
            for x in dark: put(x, 27, D_); put(x, 28, D_)
        elif emo in ('radost', 'smeh'):
            brow(O_, up=True)
            a = [x0, x0 + 1, x0 + 2] if w == 2 else [x0 + 1, x0 + 2, x0 + 3]
            put(a[0], 28, D_); put(a[1], 27, D_); put(a[2], 28, D_)
        elif emo == 'hitrost':
            if i == 0:
                brow(O_, up=True); put(x0, 28, W_)
                for x in dark: put(x, 27, D_); put(x, 28, D_)
            else:
                brow(O_)
                for x in dark: put(x, 28, D_)
            if len(v['eyes']) == 1:
                for x in xs: put(x, 25, S_); put(x, 26, O_)
                for x in inn: put(x, 26, S_); put(x, 25, O_)
                for x in dark: put(x, 27, S_)
                put(x0, 28, W_)
    a, b = v['mouth']
    for y in (32, 33, 34):
        for x in range(a - 1, b + 1): put(x, y, S_)
    line = lambda x0, x1, y, c=O_: [put(x, y, c) for x in range(x0, x1 + 1)]
    prof = len(v['eyes']) == 1
    if emo == 'norm': line(a, b, 33)
    elif emo == 'strah':
        for k, x in enumerate(range(a, b + 1)): put(x, 33 - (k % 2), O_)
    elif emo == 'udivlenie':
        m = b - 1 if prof else (a + b) // 2
        for x in (m, m + 1): put(x, 32, D_); put(x, 33, D_)
    elif emo == 'styd': line(a + 1, b, 33); put(a, 34, O_)
    elif emo == 'reshimost': line(a - 1, b, 33)
    elif emo == 'radost':
        line(a, b, 33); put(a - 1, 32, O_)
        if not prof: put(b + 1, 32, O_)
        line(a + 1, b - 1, 33, W_); line(a + 1, b - 1, 34)
    elif emo == 'obida':
        line(b - 2, b, 33); put(b - 3, 34, O_)
        if not prof: put(b + 1, 34, O_)
    elif emo == 'hitrost': line(a, b - 1, 33); put(b, 32, O_)
    elif emo == 'ustalost':
        m = b - 1 if prof else (a + b) // 2
        line(m, m + 1, 32, D_); line(m, m + 1, 33, D_); line(m, m + 1, 34)
    elif emo == 'smeh':
        line(a, b, 32, W_); line(a, b, 33, D_); line(a + 1, b - 1, 34)
    return h

def helmet_stripe(h, col):
    """Для массовки: полоса на шлеме (как у партнёра в спрайтах игры)."""
    p = h.load()
    for x in range(40):
        for y in (12, 13):
            if p[x, y] == W_: p[x, y] = col
    return h

# ---------------------------------------------------------------- кукла
def _torso():
    s = _stand().load(); rows = {}
    for y in range(35, 65):
        xs = [x for x in range(0, 23) if s[x, y][3] and s[x, y] not in (S_, O_) or (y >= 38 and x <= 22 and s[x, y][3])]
        row = {}
        for x in xs:
            p = s[x, y]
            if y < 38:
                if p == C_: row[x] = C_
                continue
            if p in (N_, n_, D_, c_): p = C_
            if y in (61, 63): p = W_
            if y in (62, 64): p = C_
            row[x] = p
        rows[y] = row
    for y in (35, 36, 37):                       # шея под головой
        for x in range(12, 20): rows[y].setdefault(x, S_)
    return rows

def seg(px, A, B, w, colfn, ext=0.5):
    """Толстый отрезок без сглаживания; colfn(t 0..1, d поперёк) -> цвет."""
    (ax, ay), (bx, by) = A, B
    L = math.hypot(bx - ax, by - ay) or 1e-6
    ux, uy = (bx - ax) / L, (by - ay) / L
    r = w / 2 + 2
    for y in range(int(min(ay, by) - r), int(max(ay, by) + r) + 1):
        for x in range(int(min(ax, bx) - r), int(max(ax, bx) + r) + 1):
            if not (0 <= x < CW and 0 <= y < CH): continue
            dx, dy = x + .5 - ax, y + .5 - ay
            t = dx * ux + dy * uy; d = dx * uy - dy * ux
            if -ext <= t <= L + ext and abs(d) <= w / 2:
                c = colfn(max(0, min(1, t / L)), d)
                if c: px[x, y] = c

def disc(px, cx, cy, r, col):
    for y in range(int(cy - r - 1), int(cy + r + 2)):
        for x in range(int(cx - r - 1), int(cx + r + 2)):
            if 0 <= x < CW and 0 <= y < CH and (x + .5 - cx) ** 2 + (y + .5 - cy) ** 2 <= r * r:
                px[x, y] = col

def pol(a, L):
    r = math.radians(a)
    return L * math.sin(r), L * math.cos(r)

DEF = dict(lean=0, hx=0, air=0, head=(0, 0), nod=0, view='profil', emo='norm',
           near=(0, 0, 0), far=(6, 0, 0), arm=(20, 55), stick=dict(sa=32, ice=True),
           far_glove=True, kit={}, hands2=True)

def maloy(**kw):
    """Собирает кадр Малого. Возвращает (картинка 96x104, опорные точки)."""
    s = dict(DEF); s.update(kw)
    img, anch, bottom = _draw(s, 0)
    dy = GROUND - bottom - s['air']
    if dy:
        img, anch, _ = _draw(s, dy)
    return img, anch

def _leg(px, hip, spec, far, kit):
    ta, sa, fa = spec
    tx, ty = pol(ta, 9); knee = (hip[0] + tx, hip[1] + ty)
    sx, sy = pol(sa, 6); ank = (knee[0] + sx, knee[1] + sy)
    pants = kit.get('pants', N_)
    seg(px, hip, knee, 9, lambda t, d: (n_ if (far and d > 2.4) else pants))
    disc(px, knee[0], knee[1], 4.2, pants)
    sock = kit.get('sock', C_)
    seg(px, knee, ank, 8, lambda t, d: (W_ if .38 <= t < .62 else (T_ if (far and d > 2.9) else sock)), ext=1)
    r = math.radians(fa)
    fx, fy = math.cos(r), math.sin(r)
    c = (ank[0] + 1.0 * fx - 2.5 * fy, ank[1] + 1.0 * fy + 2.5 * fx)
    a = (c[0] - 6.5 * fx, c[1] - 6.5 * fy); b = (c[0] + 6.5 * fx, c[1] + 6.5 * fy)
    seg(px, a, b, 5, lambda t, d: D_, ext=0)
    return knee, ank

def _arm(px, shoulder, elbow, hand, kit):
    jersey = kit.get('jersey')
    sl = jersey or C_; sl2 = kit.get('shade', c_) if jersey else c_
    seg(px, shoulder, elbow, 7, lambda t, d: sl2 if d > 2.4 else sl)
    disc(px, elbow[0], elbow[1], 3.4, sl)
    seg(px, elbow, hand, 7, lambda t, d: sl2 if d > 2.4 else sl)
    disc(px, hand[0], hand[1], 4.3, N_)
    for dx_ in (-1, 0):
        X, Y = int(hand[0] + dx_ - 1), int(hand[1] + 2)
        if 0 <= X < CW and 0 <= Y < CH and px[X, Y] == N_: px[X, Y] = n_

def _draw(s, dy):
    img = Image.new('RGBA', (CW, CH), Z); px = img.load()
    kit = s['kit']; jersey = kit.get('jersey'); lean = s['lean']
    ox, oy = OX + s['hx'], OY + dy
    sh = lambda y: int(round(lean * (64 - y) / 29.0))
    hipn = (ox + 8.5, oy + 64.5); hipf = (ox + 13.5, oy + 64.5)
    # дальняя нога, ближняя нога
    kf, af = _leg(px, hipf, s['far'], True, kit)
    if not s.get('legs_front'):
        kn, an = _leg(px, hipn, s['near'], False, kit)
    tmp = Image.new('RGBA', (CW, CH), Z); _leg(tmp.load(), hipn, s['near'], False, kit)
    b1 = img.getbbox(); b2 = tmp.getbbox()
    legs_bottom = max(b1[3] if b1 else 0, b2[3] if b2 else 0)
    # рука и клюшка: считаем точки
    shoulder = (ox + 10.5 + sh(43), oy + 43.5)
    ua, fa_ = s['arm']
    ex, ey = pol(ua, 8); elbow = (shoulder[0] + ex, shoulder[1] + ey)
    hx_, hy_ = pol(fa_, 8); hand = (elbow[0] + hx_, elbow[1] + hy_)
    st = s['stick']; blade = None; fglove = None
    if st:
        sa = st.get('sa', 30)
        base = st.get('pos') or hand
        ux, uy = pol(sa, 1)
        if st.get('ice') and uy > 0.25:
            Lb = min(46, (GROUND - 3 - base[1]) / uy)
        else:
            Lb = st.get('L', 25)
        heel = (base[0] + ux * Lb, base[1] + uy * Lb)
        butt = (base[0] - ux * st.get('up', 6), base[1] - uy * st.get('up', 6))
        if st.get('ice') and uy > 0.25:
            bd = (1, 0) if sa > -8 else (-1, 0)
        else:
            a2 = math.radians(sa + st.get('bl', 70)); bd = (math.sin(a2), math.cos(a2))
        blade = (heel[0] + bd[0] * 10, heel[1] + bd[1] * 10)
        if s['far_glove'] and s['hands2']:
            fglove = (base[0] + ux * 8 + 1, base[1] + uy * 8)
    if isinstance(s['far_glove'], tuple):
        fglove = (ox + s['far_glove'][0], oy + s['far_glove'][1])
    if fglove:
        seg(px, (shoulder[0] + 6, shoulder[1] + 1), fglove, 6, lambda t, d: jersey and kit.get('shade') or c_)
        disc(px, fglove[0], fglove[1], 3.6, n_)
    # таз и корпус
    for y in range(65, 70):
        for x in range(3, 20):
            px[ox + x, oy + y] = n_ if y < 67 else kit.get('pants', N_)
    for y, row in _torso().items():
        for x, p in row.items():
            if jersey and p in (C_, T_): p = jersey if p == C_ else kit.get('shade', n_)
            X, Y = ox + x + sh(y), oy + y
            if 0 <= X < CW and 0 <= Y < CH: px[X, Y] = p
    if s.get('legs_front'):
        _leg(px, hipn, s['near'], False, kit)
    if s.get('arm_behind'):
        _arm(px, shoulder, elbow, hand, kit)
    # голова
    h = kit.get('head') or face(head_34() if s['view'] == '34' else head_profile(), s['view'], s['emo'])
    hp = h.load(); hd = s['head']; nod = s['nod']
    for y in range(8, 38):
        k = int(round(nod * (36 - y) / 26.0))
        for x in range(40):
            if hp[x, y][3]:
                X, Y = ox + x + sh(36) + hd[0] + k, oy + y + hd[1]
                if 0 <= X < CW and 0 <= Y < CH: px[X, Y] = hp[x, y]
    head_c = (ox + 16 + sh(36) + hd[0], oy + 22 + hd[1])
    # клюшка
    if st:
        under = img.copy().load()
        seg(px, butt, heel, 2.2, lambda t, d: D_)
        seg(px, heel, blade, 4, lambda t, d: D_, ext=0)
        for y in range(1, CH - 1):                      # светлая обводка на джерси, как у неё
            for x in range(1, CW - 1):
                if px[x, y] == D_ and under[x, y] in (C_, jersey):
                    for xx in (x - 1, x + 1):
                        if px[xx, y] in (C_, jersey) and y < oy + 61: px[xx, y] = L_
    # ближняя рука
    if not s.get('arm_behind'):
        _arm(px, shoulder, elbow, hand, kit)
    bottom = max(legs_bottom, oy + 70 if s.get('sit') else 0)
    anch = dict(nogi=[HIPX + s['hx'], GROUND - s['air']], golova=[int(head_c[0]), int(head_c[1])],
                ruka=[int(hand[0]), int(hand[1])])
    if blade: anch['kryuk'] = [int(blade[0]), int(blade[1])]
    return img, anch, bottom

# ---------------------------------------------------------------- позы Малого
def _poses():
    P = {}
    def add(name, group, text, **kw): P[name] = (group, text, kw)
    G = 'Малой: бег (цикл 8 кадров)'
    cyc = [dict(near=(-30, -55, 40), far=(32, -4, 0), lean=7, arm=(28, 62)),
           dict(near=(-46, -74, 58), far=(22, 0, 0), lean=9, arm=(34, 66)),
           dict(near=(-12, -58, 34), far=(12, 0, 0), lean=7, arm=(26, 60), head=(0, -1)),
           dict(near=(20, -12, 0), far=(2, -2, 0), lean=5, arm=(18, 54)),
           dict(far=(-30, -55, 40), near=(32, -4, 0), lean=7, arm=(24, 58)),
           dict(far=(-46, -74, 58), near=(22, 0, 0), lean=9, arm=(30, 62)),
           dict(far=(-12, -58, 34), near=(12, 0, 0), lean=7, arm=(24, 58), head=(0, -1)),
           dict(far=(20, -12, 0), near=(2, -2, 0), lean=5, arm=(18, 54))]
    txt = ['толчок ближней', 'нога вытянута', 'подтянул ногу', 'ноги вместе', 'толчок дальней', 'нога вытянута', 'подтянул ногу', 'ноги вместе']
    for i, c in enumerate(cyc):
        add('maloy_beg_%d' % (i + 1), G, txt[i], emo='reshimost', **c)
    G = 'Малой: торможение'
    add('maloy_tormoz_1', G, 'корпус назад', lean=-3, near=(22, 30, 0), far=(30, 36, 0), arm=(30, 70), stick=dict(sa=50, ice=True), emo='reshimost')
    add('maloy_tormoz_2', G, 'присел, кант в лёд', lean=-6, near=(40, 46, -12), far=(46, 50, -12), arm=(36, 66), stick=dict(sa=48, ice=True), emo='reshimost', head=(0, 1))
    add('maloy_tormoz_3', G, 'встал', lean=-1, near=(8, 10, 0), far=(14, 14, 0), arm=(22, 56), stick=dict(sa=36, ice=True))
    G = 'Малой: замах, бросок, проводка'
    add('maloy_brosok_1', G, 'замах', lean=3, near=(-8, -6, 0), far=(22, 4, 0), arm=(-28, 8), stick=dict(sa=-58, L=24, bl=-35), emo='reshimost')
    add('maloy_brosok_2', G, 'клюшка вниз', lean=8, near=(-18, -34, 14), far=(34, 0, 0), arm=(0, 30), stick=dict(sa=-18, ice=True), emo='reshimost')
    add('maloy_brosok_3', G, 'удар по шайбе', lean=11, near=(-34, -56, 38), far=(36, 4, 0), arm=(26, 56), stick=dict(sa=26, ice=True), emo='reshimost')
    add('maloy_brosok_4', G, 'проводка', lean=9, near=(-42, -82, 62), far=(16, 0, 0), arm=(62, 84), stick=dict(sa=74, L=22, bl=35), emo='reshimost')
    add('maloy_brosok_5', G, 'смотрит вслед', lean=3, near=(-14, -36, 18), far=(8, 0, 0), arm=(50, 96), stick=dict(sa=104, L=22, bl=35), head=(0, -1))
    G = 'Малой: пас'
    add('maloy_pas_1', G, 'отвёл клюшку', lean=3, near=(-14, -14, 0), far=(20, 4, 0), arm=(4, 30), stick=dict(sa=-14, ice=True))
    add('maloy_pas_2', G, 'толкнул шайбу', lean=6, near=(-18, -22, 6), far=(26, 2, 0), arm=(26, 56), stick=dict(sa=30, ice=True))
    add('maloy_pas_3', G, 'проводил', lean=5, near=(-20, -26, 10), far=(24, 2, 0), arm=(40, 62), stick=dict(sa=47, ice=True), head=(0, -1))
    G = 'Малой: падение и подъём'
    add('maloy_padenie_1', G, 'споткнулся', lean=14, nod=3, near=(-52, -84, 70), far=(-14, -42, 30), arm=(78, 96), stick=dict(sa=122, L=20, bl=35), hands2=False, far_glove=(30, 44), emo='strah', head=(1, 1))
    add('maloy_padenie_2', G, 'сел на лёд', lean=-4, near=(84, 96, -84), far=(72, 88, -80), arm=(-34, -8), stick=dict(pos=(44, 97), sa=90, L=26, up=8, bl=-90), hands2=False, sit=True, legs_front=True, emo='udivlenie', head=(0, 1))
    add('maloy_padenie_3', G, 'на колене', lean=6, near=(78, 0, 0), far=(4, -90, 86), arm=(48, 30), stick=dict(sa=4, ice=True), hands2=False, far_glove=False, legs_front=True, emo='obida')
    add('maloy_padenie_4', G, 'встаёт', lean=9, near=(34, -6, 0), far=(-10, -28, 10), arm=(24, 40), stick=dict(sa=22, ice=True), emo='reshimost')
    G = 'Малой: поворот к камере'
    add('maloy_povorot_1', G, 'в профиль (её кадр, кукла)', arm=(14, 50), stick=dict(sa=34, ice=True))
    add('maloy_povorot_2', G, 'голова в три четверти', view='34', arm=(14, 50), stick=dict(sa=34, ice=True), head=(-1, 0))
    add('maloy_povorot_3', G, 'три четверти, клюшка у ноги', view='34', emo='radost', arm=(6, 30), stick=dict(sa=10, ice=True), head=(-1, -1), near=(-4, 0, 0), far=(10, 0, 0))
    G = 'Малой: выбивание шайбы'
    add('maloy_vybil_1', G, 'присел, ждёт', lean=8, near=(-14, -32, 10), far=(32, 0, 0), arm=(30, 62), stick=dict(sa=42, ice=True), emo='hitrost')
    add('maloy_vybil_2', G, 'выпад клюшкой', lean=13, near=(-42, -62, 40), far=(42, 2, 0), arm=(58, 66), stick=dict(sa=50, ice=True, up=3), hands2=False, far_glove=(24, 50), emo='reshimost')
    G = 'Малой: радость'
    add('maloy_radost_1', G, 'прыжок, клюшка вверх', air=5, near=(-10, -40, 20), far=(16, -20, 10), arm=(200, 186), arm_behind=True, stick=dict(sa=172, L=22, up=4, bl=60), hands2=False, far_glove=(27, 38), emo='smeh', head=(0, -1))
    add('maloy_radost_2', G, 'кулак вверх', near=(58, -8, 0), far=(0, 0, 0), arm=(66, 128), stick=dict(pos=(59, 62), sa=4, ice=True, up=10), hands2=False, far_glove=(25, 60), emo='radost', lean=-2, legs_front=True)
    add('maloy_radost_3', G, 'на колене по льду', lean=-3, near=(78, 4, 0), far=(4, -90, 86), arm=(200, 184), arm_behind=True, stick=dict(sa=176, L=20, up=4, bl=60), hands2=False, far_glove=(25, 46), legs_front=True, emo='smeh')
    G = 'Малой: поник и прячется (для «Ошибки»)'
    add('maloy_ponik_1', G, 'плечи вниз', lean=5, nod=3, head=(0, 2), arm=(6, 14), stick=dict(sa=40, ice=True), hands2=False, far_glove=False, emo='styd')
    add('maloy_ponik_2', G, 'голова ниже, клюшка волочится', lean=8, nod=5, head=(1, 3), arm=(2, 6), stick=dict(sa=58, ice=True), hands2=False, far_glove=False, emo='styd', near=(6, -8, 0), far=(14, -4, 0))
    add('maloy_pryachetsya_1', G, 'сжался', lean=10, nod=4, head=(0, 3), near=(48, -38, 0), far=(56, -30, 0), arm=(60, 150), stick=dict(pos=(62, 97), sa=90, L=20, up=6, bl=-90), hands2=False, far_glove=False, emo='strah')
    add('maloy_pryachetsya_2', G, 'рука на шлеме', lean=12, nod=6, head=(0, 4), near=(54, -44, 0), far=(60, -36, 0), arm=(120, 196), stick=dict(pos=(62, 97), sa=90, L=20, up=6, bl=-90), hands2=False, far_glove=False, emo='styd')
    return P

# ---------------------------------------------------------------- Дед
def _ded_body(pose):
    return _src(os.path.join(ASSETS, 'ch_grandfather_%s.png' % pose)).copy()

def _ded_face(name):
    return _src(os.path.join(ASSETS, 'fc_grandfather_%s.png' % name)).copy()

def ded_morg(f):
    """Моргание: глаза закрыты (правим две строки её лица)."""
    p = f.load()
    for x in list(range(12, 18)) + list(range(22, 28)):
        p[x, 12] = S_; p[x, 13] = D_
    return f

def ded_rot_pol(f):
    """Рот приоткрыт (между её закрытым и открытым)."""
    p = f.load()
    for x in range(17, 23): p[x, 21] = D_
    return f

def _with_face(body, f, dy=0):
    body.paste((0, 0, 0, 0), (0, 0, 40, 30))
    body.alpha_composite(f, (0, dy))
    return body

def _fist(b):
    """Вырезает кулак из позы point и закрашивает место курткой."""
    fist = b.crop((5, 40, 14, 48))
    p = b.load()
    for y in range(40, 48):
        for x in range(5, 14): p[x, y] = N_
        p[13, y] = N_
    for y in (46, 47): p[4, y] = N_
    return fist

def _deds():
    D = {}
    def add(name, text, im, src): D[name] = ('Дед: жесты, моргание, рот', text, im, src)
    # «слушай сюда»: палец вверх
    for k, (up, ln) in enumerate([(9, 5), (11, 6)]):
        b = _ded_body('point'); fist = _fist(b); p = b.load()
        b.alpha_composite(fist, (5, 40 - up))
        for y in range(48 - up, 48): p[13, y] = n_; p[4, y] = n_
        for y in range(40 - up - ln, 40 - up):
            if y > 25: p[9, y] = S_; p[10, y] = S_; p[11, y] = O_
        _with_face(b, _ded_face('stern_o' if k else 'norm_o'))
        add('ded_palec_%d' % (k + 1), 'слушай сюда' + (' (палец выше)' if k else ''), b, 'ch_grandfather_point')
    # термос
    def thermos(p, x, y, hgt):
        for yy in range(y, y + hgt):
            for xx in range(x, x + 6):
                p[xx, yy] = R_ if yy < y + 3 else (G_ if xx == x + 1 else GR)
            p[x - 1, yy] = n_; p[x + 6, yy] = n_
        for xx in range(x, x + 6): p[xx, y - 1] = n_
    b = _ded_body('point'); fist = _fist(b); p = b.load()
    thermos(p, 6, 31, 20); b.alpha_composite(fist, (5, 40))
    _with_face(b, _ded_face('smirk_c'))
    add('ded_termos_1', 'термос в руке', b, 'ch_grandfather_point')
    b = _ded_body('point'); fist = _fist(b); p = b.load()
    _with_face(b, ded_morg(_ded_face('norm_c')), dy=0)
    thermos(p, 14, 20, 16); b.alpha_composite(fist, (13, 30))
    for y in range(38, 48): p[21, y] = n_; p[12, y] = n_
    add('ded_termos_2', 'пьёт из термоса', b, 'ch_grandfather_point')
    # блокнот: её кадр и «пишет»
    b = _ded_body('note'); p = b.load()
    for k in range(6): p[22 + k // 2, 36 + k] = D_
    p[22, 35] = R_; p[25, 42] = Y_
    _with_face(b, ded_morg(_ded_face('norm_c')), dy=1)
    add('ded_bloknot_pishet', 'пишет в блокнот, смотрит вниз', b, 'ch_grandfather_note')
    # прищур
    b = _ded_body('cross'); _with_face(b, _ded_face('stern_c'), dy=1)
    add('ded_prishur', 'прищур (её лицо stern на её позе cross, голова ниже)', b, 'ch_grandfather_cross + fc stern')
    # махнул рукой
    try:
        import anim_stil as A
        for k in range(3):
            add('ded_mahnul_%d' % (k + 1), 'махнул рукой, кадр %d' % (k + 1), A.dorisovano()['ded_wave%d' % k][0].copy(), 'ch_grandfather_point')
    except Exception as e:                               # библиотека живёт и без проб
        print('ded_mahnul пропущен:', e)
    # хлопки
    for k, gap in enumerate([5, 0]):
        b = _ded_body('point'); _fist(b); p = b.load()
        left = b.crop((0, 33, 20, 58)); b.alpha_composite(left.transpose(Image.FLIP_LEFT_RIGHT), (20, 33))
        for y in range(59, 67):
            for x in range(31, 40): p[x, y] = Z
        for x in range(31, 34):
            for y in range(59, 67): p[x, y] = N_
        hand = _ded_body('paper').crop((5, 39, 13, 48))
        for y in range(39, 48):
            for x in range(4, 36): p[x, y] = N_ if p[x, y] != R_ else R_
        b.alpha_composite(hand, (12 - gap, 39)); b.alpha_composite(hand.transpose(Image.FLIP_LEFT_RIGHT), (20 + gap, 39))
        if gap == 0:
            for (x, y) in [(10, 37), (9, 36), (8, 38), (29, 37), (30, 36), (31, 38)]: p[x, y] = W_
        _with_face(b, _ded_face('joy_o' if gap == 0 else 'joy_c'))
        add('ded_hlopok_%d' % (k + 1), 'хлопает: ' + ('ладони вместе' if gap == 0 else 'ладони врозь'), b, 'ch_grandfather_point + руки из paper')
    # лица
    for nm in ('norm', 'smirk', 'sad'):
        add('ded_lico_%s_morg' % nm, 'лицо %s: моргнул' % nm, ded_morg(_ded_face(nm + '_c')), 'fc_grandfather_%s_c' % nm)
    add('ded_lico_norm_rot_pol', 'рот приоткрыт', ded_rot_pol(_ded_face('norm_c')), 'fc_grandfather_norm_c')
    return D

# ---------------------------------------------------------------- массовка и эффекты
def _extras():
    E = {}
    kits = [('partner', 'партнёр (своя форма, красная полоса на шлеме)', dict(head=helmet_stripe(face(head_profile(), 'profil', 'norm'), R_))),
            ('sopernik', 'соперник (тёмная форма)', dict(jersey=R_, shade=n_, sock=R_, head=helmet_stripe(face(head_profile(), 'profil', 'reshimost'), N_)))]
    cyc = [v[2] for k, v in _poses().items() if k.startswith('maloy_beg_')]
    for nm, text, kit in kits:
        for i in (0, 2, 4, 6):
            kw = dict(cyc[i]); kw.pop('emo', None)
            im, an = maloy(kit=kit, **kw)
            E['mass_%s_%d' % (nm, i // 2 + 1)] = ('Массовка: игроки на заднем плане', text + ', кадр бега %d' % (i // 2 + 1), im, an)
    calm = _src(os.path.join(ASSETS, 'crowd_calm.png')); cheer = _src(os.path.join(ASSETS, 'crowd_cheer.png'))
    rnd = random.Random(7)
    for k in range(3):
        im = calm.copy()
        for col in range(32):
            if rnd.random() < 0.3:
                strip = calm.crop((col * 10, 0, col * 10 + 10, 64)); im.paste(strip, (col * 10, -1))
        E['tribuny_%d' % (k + 1)] = ('Трибуны с движением', 'спокойные, кадр %d (часть рядов привстала)' % (k + 1), im, dict(nogi=[0, 64]))
    for k in range(2):
        im = cheer.copy()
        for col in range(32):
            if (col + k) % 2 == 0:
                strip = cheer.crop((col * 10, 0, col * 10 + 10, 64)); im.paste(strip, (col * 10, -1))
        E['tribuny_ura_%d' % (k + 1)] = ('Трибуны с движением', 'радуются, кадр %d' % (k + 1), im, dict(nogi=[0, 64]))
    # эффекты: брызги льда и пар изо рта
    for k in range(3):
        im = Image.new('RGBA', (40, 24), Z); p = im.load(); r = random.Random(20 + k)
        for i in range(26 + 10 * k):
            a = r.uniform(0.15, 1.25); d = r.uniform(4, 12 + 9 * k)
            x = int(2 + d * math.cos(a)); y = int(22 - d * math.sin(a) * (0.9 - 0.15 * k))
            if 0 <= x < 39 and 0 <= y < 23:
                c = r.choice([W_, W_, L_, G_]); p[x, y] = c
                if r.random() < 0.45 and k < 2: p[x + 1, y] = c; p[x, y + 1] = c
        E['fx_bryzgi_%d' % (k + 1)] = ('Эффекты', 'снежные брызги из-под конька, кадр %d' % (k + 1), im, dict(nogi=[2, 23]))
    for k in range(3):
        im = Image.new('RGBA', (16, 12), Z); p = im.load()
        pts = [[(1, 8), (2, 8), (2, 7), (3, 7)], [(3, 7), (4, 6), (5, 6), (5, 5), (6, 6), (7, 5), (4, 7)], [(7, 4), (9, 3), (10, 4), (12, 2), (8, 5), (11, 2)]][k]
        for (x, y) in pts: p[x, y] = W_ if k < 2 else L_
        E['fx_par_%d' % (k + 1)] = ('Эффекты', 'пар изо рта, кадр %d' % (k + 1), im, dict(nogi=[0, 8]))
    return E

# ---------------------------------------------------------------- сборка библиотеки
def build():
    """Возвращает список (имя, группа, подпись, картинка, опорные точки, источник)."""
    out = []
    for name, (group, text, kw) in _poses().items():
        im, an = maloy(**kw)
        out.append((name, group, text, im, an, 'ch_hero_profile_standi (голова, корпус), ноги/руки/клюшка дорисованы'))
    for view, ru in (('profil', 'профиль'), ('34', 'три четверти')):
        for e in EMO:
            h = face(head_34() if view == '34' else head_profile(), view, e)
            im = h.crop((2, 8, 32, 38))
            out.append(('maloy_lico_%s_%s' % (view, e), 'Малой: эмоции, ' + ru, EMO_RU[e], im, dict(nogi=[14, 30], golova=[14, 14]), 'голова ch_hero_profile_standi, лицо дорисовано'))
    for name, (group, text, im, src) in _deds().items():
        an = dict(nogi=[20, im.height], golova=[20, 14])
        out.append((name, group, text, im, an, src))
    for name, (group, text, im, an) in _extras().items():
        out.append((name, group, text, im, an, 'кукла Малого / crowd_calm, crowd_cheer / нарисовано'))
    return out

_lib = {}
def kadr(name):
    """Кадр из папки kadry-lib (картинка RGBA, запись из kadry.json)."""
    if not _lib:
        with open(os.path.join(LIB, 'kadry.json'), encoding='utf-8') as f:
            _lib['meta'] = json.load(f)['kadry']
    if name not in _lib:
        _lib[name] = Image.open(os.path.join(LIB, name + '.png')).convert('RGBA')
    return _lib[name], _lib['meta'][name]

def save(frames):
    os.makedirs(LIB, exist_ok=True)
    meta = {}
    for name, group, text, im, an, src in frames:
        im.save(os.path.join(LIB, name + '.png'))
        meta[name] = dict(gruppa=group, opisanie=text, razmer=[im.width, im.height], istochnik=src, **an)
    with open(os.path.join(LIB, 'kadry.json'), 'w', encoding='utf-8') as f:
        json.dump(dict(pro='Кадры дорисованы программой kadry_lib.py из спрайтов художницы. nogi: точка опоры на льду; golova: центр головы; ruka: ближняя перчатка; kryuk: конец крюка. Все герои смотрят вправо, зеркалить при выводе.',
                       kadry=meta), f, ensure_ascii=False, indent=1)

def sheet(frames, path, k=4):
    """Общий лист по группам с подписями."""
    sys.path.insert(0, HERE)
    import kadry as K
    groups = {}
    for fr in frames: groups.setdefault(fr[1], []).append(fr)
    Wd = 2400; pad = 14; rows = []; y = 150
    for g, fs in groups.items():
        y += 60; x = pad; rh = 0; row = []
        for fr in fs:
            im = fr[3]; kk = (8 if fr[0].startswith('fx_') else k) if im.width <= 96 else 3
            bb = im.getbbox() or (0, 0, im.width, im.height)
            cw = max((bb[2] - bb[0]) * kk + 24, 250); ch_ = (bb[3] - bb[1]) * kk
            if x + cw > Wd - pad:
                y += rh + 74; x = pad; rh = 0
            row.append((fr, x, y, cw, kk, bb)); x += cw + 10; rh = max(rh, ch_)
        rows.append((g, row)); y += rh + 84
    out = Image.new('RGB', (Wd, y + 20), (150, 178, 205)); d = ImageDraw.Draw(out)
    K.text(d, 'ps', 34, pad, 26, 'БИБЛИОТЕКА КАДРОВ', K.YELLOW, 'l')
    K.text(d, 'hj', 30, pad, 84, 'Дорисовано программой из спрайтов художницы: её пиксель, её палитра. Все кадры лежат в season-app/tools/video/kadry-lib/', (24, 20, 37), 'l')
    for g, row in rows:
        gy = min(r[2] for r in row) - 52
        d.rectangle((0, gy - 6, Wd, gy + 38), fill=(58, 68, 102))
        K.text(d, 'hj', 34, pad, gy - 4, g, (255, 255, 255), 'l')
        rh = {}
        for fr, x, yy, cw, kk, bb in row: rh[yy] = max(rh.get(yy, 0), (bb[3] - bb[1]) * kk)
        for fr, x, yy, cw, kk, bb in row:
            im = fr[3].crop(bb); im = im.resize((im.width * kk, im.height * kk), Image.NEAREST)
            by = yy + rh[yy]
            d.rectangle((x, by, x + cw - 4, by + 2), fill=(235, 245, 255))
            if fr[0].startswith('fx_'):
                d.rectangle((x, by - im.height - 6, x + cw - 4, by), fill=(58, 68, 102))
            out.paste(im, (x + (cw - im.width) // 2, by - im.height), im)
            K.text(d, 'hj', 20, x, by + 6, fr[0], (24, 20, 37), 'l')
            for i, ln in enumerate(K.wrap('hj', 20, fr[2], cw - 6)[:2]):
                K.text(d, 'hj', 20, x, by + 28 + i * 20, ln, (38, 43, 68), 'l')
    out.save(path)
    return out.size

if __name__ == '__main__':
    fr = build(); save(fr)
    print('кадров:', len(fr), '->', LIB)
    if len(sys.argv) > 1:
        print('лист:', sheet(fr, sys.argv[1]))
