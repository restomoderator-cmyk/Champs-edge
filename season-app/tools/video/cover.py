"""Основа обложек трюков: тёмный фон, лицо Малого крупно (спрайт художницы, пиксель 24), искры, капли пота.

Восстановлено 15.12.2026 по образцу season-app/docs/serial/oblozhki/obrazec-tryuk.jpg.
Используется в cover_tryuk.py (обложка по разделу 14 промпта) и в старом cover_band_tryuki.py.
"""
import sys
sys.dont_write_bytecode = True
from PIL import Image, ImageDraw
import kadry as K

W, H = K.W, K.H
SX0, SX1 = K.SX0, K.SX1
BG = (26, 22, 40)
GLOW = [(48, 26, 44), (62, 28, 48), (74, 30, 50)]
FACE_PX = 24

COVERS = {
    'ru': {'tag': 'ТРЮКИ ОТ ДЕДА', 'who': 'hero', 'pose': 'sit', 'face': 'stern', 'blush': True, 'sweat': True, 'sparkles': True},
    'en': {'tag': "GRAMPS' TRICKS", 'who': 'hero', 'pose': 'sit', 'face': 'stern', 'blush': True, 'sweat': True, 'sparkles': True},
}


def _blush(fig, top, rows=34):
    """Покраснел: кожа лица в красный (как на образце «Трясёт перед игрой»)."""
    px = fig.load()
    for y in range(top, min(fig.height, top + rows)):
        for x in range(fig.width):
            r, g, b, a = px[x, y]
            if a and r > 150 and g > 90 and b < 175 and r - b > 40 and r > g:
                k = (r + g + b) / (3 * 200.0)
                px[x, y] = (min(255, int(240 * k)), int(64 * k), int(68 * k), a)
    return fig


def _cheeks(img, fx, fy):
    """Румянец эффектом поверх лица (спрайт не перекрашивается): полупрозрачные красные пятна на щеках
    под глазами. Координаты в пикселях лица fc_* (40x28): щёки в строках 18-20, столбцы 9-13 и 26-30."""
    lay = Image.new('RGBA', img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    for cx0 in (9, 26):
        d.rectangle([fx + cx0 * FACE_PX, fy + 18 * FACE_PX, fx + (cx0 + 5) * FACE_PX - 1, fy + 21 * FACE_PX - 1], fill=(232, 52, 64, 120))
        d.rectangle([fx + (cx0 + 1) * FACE_PX, fy + 18 * FACE_PX, fx + (cx0 + 4) * FACE_PX - 1, fy + 20 * FACE_PX - 1], fill=(240, 70, 80, 70))
    img.alpha_composite(lay)


def _glow(img, cx, cy):
    lo = Image.new('RGBA', (W // FACE_PX + 1, H // FACE_PX + 1), (0, 0, 0, 0))
    d = ImageDraw.Draw(lo)
    gx, gy = cx // FACE_PX, cy // FACE_PX
    for i, c in enumerate(GLOW):
        rx, ry = 22 - i * 4, 30 - i * 5
        d.ellipse([gx - rx, gy - ry, gx + rx, gy + ry], fill=c + (255,))
    lo = lo.resize((lo.width * FACE_PX, lo.height * FACE_PX), Image.NEAREST)
    img.alpha_composite(lo, (0, 0))


def _drop(d, x, y, s=24):
    d.rectangle([x + s, y - s, x + 2 * s, y], fill=(130, 200, 250))
    d.rectangle([x, y, x + 3 * s, y + 3 * s], fill=(20, 130, 210))
    d.rectangle([x + s, y + s, x + 2 * s, y + 2 * s], fill=(190, 230, 255))


def cover(c):
    """Фон обложки с лицом. Надписи (бирку и две строки) ставит вызывающий скрипт."""
    img = Image.new('RGBA', (W, H), BG + (255,))
    face_top = c.get('face_top', 805)
    who, pose = c.get('who', 'hero'), c.get('pose', 'sit')
    fig = K.figure(who, pose, c.get('face', 'stern'))
    off = K.face_off(who, pose)
    if c.get('blush') and c.get('blush') != 'cheeks':
        fig = _blush(fig, off)
    big = fig.resize((fig.width * FACE_PX, fig.height * FACE_PX), Image.NEAREST)
    x0 = (W - big.width) // 2
    y0 = face_top - off * FACE_PX
    _glow(img, W // 2, face_top + 300)
    img.alpha_composite(big, (x0, y0))
    if c.get('blush') == 'cheeks':
        _cheeks(img, x0, y0 + off * FACE_PX)
    d = ImageDraw.Draw(img)
    if c.get('sweat'):
        for x, y in ((72, 924), (936, 1020), (96, 1188)):
            _drop(d, x, y)
    if c.get('sparkles'):
        for x, y in ((972, 840), (996, 1248), (108, 1320)):
            K.sparkle(d, x, y, 24, (247, 230, 92))
            d.rectangle([x - 12, y - 12, x + 12, y + 12], fill=(255, 248, 220))
    return img.convert('RGB')
