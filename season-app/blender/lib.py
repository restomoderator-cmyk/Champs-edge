# -*- coding: utf-8 -*-
"""Общие кирпичи для графики «Сезона» из Blender. Чистый Python + numpy, без bpy.

Здесь:
  - палитра игры (цвета взяты из рисунков и кода игры);
  - чтение и запись PNG без сторонних библиотек (в поставке bpy нет Pillow);
  - Tex: холст для пиксельных текстур, Atlas: раскладка кусочков на один лист;
  - Mesh: сборщик низкополигональной модели из четырёхугольников и коробок;
  - export_js / export_meshbin: компактный вид для слоя на WebGL 1.

Координаты везде ИГРОВЫЕ: x 0..320 поперёк площадки, y вдоль (0 у чужих ворот, 800 у своих), z вверх.
В Blender ось Y отражается (Y = -y), это делает bl.py.
"""
import base64, json, math, os, struct, zlib
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(HERE)
ASSETS = os.path.join(APP, 'assets')
OUT = os.environ.get('BL_OUT') or os.path.join(HERE, 'out')
WORK = os.environ.get('BL_WORK') or os.path.join(HERE, '_work')

# ---------------------------------------------------------------- палитра игры
PAL = dict(
    ink='#181425', night='#0e0c18', navy='#262b44', slate='#3a4466', steel='#5a6988', fog='#8b9bb4',
    silver='#c0cbdc', white='#ffffff', ice='#dfe9f5', red='#e43b44', wine='#a22633', dred='#9e2835',
    orange='#f77622', amber='#feae34', yellow='#fee761', green='#63c74d', dgreen='#3e8948', pine='#265c42',
    teal='#17a7b8', dteal='#0b5f6b', cyan='#2ce8f5', blue='#0099db', dblue='#124e89', lineblue='#1973b8',
    wood='#b86f50', dwood='#8a5140', brown='#733e39', dbrown='#3e2731', skin='#e8b796', skin2='#c28569',
    sand='#ead4aa', tan='#e4a672', pink='#f6757a', plum='#68386c', violet='#b55088', purple='#7a4bc4',
    dpurple='#45287a', snow='#eaf1fa', snow2='#c0d4ea', snow3='#8da3c7', dusk='#131226', yard='#494f6e',
    brick='#a8553f', dbrick='#7a3b33', cream='#fff4c7', net='#a3d4f9',
)


def rgb(h):
    """'#rrggbb' или имя из палитры -> (r, g, b)"""
    if isinstance(h, (tuple, list)):
        return tuple(int(v) for v in h[:3])
    h = PAL.get(h, h).lstrip('#')
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


def rgba(h, a=255):
    if isinstance(h, (tuple, list)) and len(h) == 4:
        return tuple(int(v) for v in h)
    return rgb(h) + (a,)


def mixc(a, b, k):
    a, b = rgb(a), rgb(b)
    return tuple(int(round(a[i] + (b[i] - a[i]) * k)) for i in range(3))


def shadec(c, k):
    """k<1 темнее (к цвету тени игры), k>1 светлее"""
    c = rgb(c)
    return mixc(c, PAL['ink'], 1 - k) if k <= 1 else mixc(c, '#ffffff', k - 1)


def hexc(c):
    return '#%02x%02x%02x' % tuple(rgb(c))


class Rnd:
    """Свой счётчик случайных чисел: сборка повторяется байт в байт."""

    def __init__(s, seed=1):
        s.s = (seed * 2654435761 + 12345) % 2147483647 or 7

    def u(s):
        s.s = (s.s * 16807) % 2147483647
        return s.s / 2147483647.0

    def i(s, n):
        return int(s.u() * n) % n

    def pick(s, a):
        return a[s.i(len(a))]


# ---------------------------------------------------------------- PNG
def _chunk(t, d):
    return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)


def png_bytes(a):
    """a: массив H x W x 4 uint8. Если цветов не больше 256, пишется PNG с палитрой (он заметно меньше)."""
    a = np.ascontiguousarray(a, dtype=np.uint8)
    h, w = a.shape[:2]
    flat = a.reshape(-1, 4)
    key = flat.view(np.uint32).reshape(-1)
    uniq, inv = np.unique(key, return_inverse=True)
    out = b'\x89PNG\r\n\x1a\n'
    if len(uniq) <= 256:
        pal = uniq.view(np.uint8).reshape(-1, 4)
        bits = 1 if len(uniq) <= 2 else 2 if len(uniq) <= 4 else 4 if len(uniq) <= 16 else 8
        idx = inv.reshape(h, w).astype(np.uint8)
        if bits < 8:
            per = 8 // bits
            pad = (-w) % per
            if pad:
                idx = np.concatenate([idx, np.zeros((h, pad), np.uint8)], 1)
            g = idx.reshape(h, -1, per)
            rows = np.zeros(g.shape[:2], np.uint8)
            for k in range(per):
                rows |= (g[:, :, k] << (8 - bits * (k + 1))).astype(np.uint8)
        else:
            rows = idx
        raw = b''.join(b'\x00' + rows[y].tobytes() for y in range(h))
        out += _chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, bits, 3, 0, 0, 0))
        out += _chunk(b'PLTE', pal[:, :3].tobytes())
        if (pal[:, 3] < 255).any():
            out += _chunk(b'tRNS', pal[:, 3].tobytes())
    else:
        raw = b''.join(b'\x00' + a[y].tobytes() for y in range(h))
        out += _chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 6, 0, 0, 0))
    return out + _chunk(b'IDAT', zlib.compress(raw, 9)) + _chunk(b'IEND', b'')


def png_write(path, a):
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    with open(path, 'wb') as f:
        f.write(png_bytes(a))


def png_read(path):
    """PNG -> массив H x W x 4 uint8. Понимает 8 бит (серый, RGB, RGBA, палитра) и палитру 1/2/4 бита, без чересстрочности."""
    d = open(path, 'rb').read()
    assert d[:8] == b'\x89PNG\r\n\x1a\n', path
    p, idat, plte, trns = 8, [], None, None
    while p < len(d):
        n, t = struct.unpack('>I4s', d[p:p + 8])
        body = d[p + 8:p + 8 + n]
        p += 12 + n
        if t == b'IHDR':
            w, h, bd, ct, _, _, il = struct.unpack('>IIBBBBB', body)
        elif t == b'PLTE':
            plte = np.frombuffer(body, np.uint8).reshape(-1, 3)
        elif t == b'tRNS':
            trns = np.frombuffer(body, np.uint8)
        elif t == b'IDAT':
            idat.append(body)
    assert il == 0 and (bd == 8 or ct == 3), 'PNG такого вида не поддержан: ' + path
    ch = {0: 1, 2: 3, 3: 1, 4: 2, 6: 4}[ct]
    bpp = max(1, ch * bd // 8)
    stride = (w * ch * bd + 7) // 8
    raw = zlib.decompress(b''.join(idat))
    rows = np.zeros((h, stride), np.uint8)
    prev = np.zeros(stride, np.int32)
    q = 0
    for y in range(h):
        f = raw[q]
        line = np.frombuffer(raw, np.uint8, stride, q + 1).astype(np.int32)
        q += stride + 1
        if f == 1:
            for i in range(bpp):
                line[i::bpp] = np.cumsum(line[i::bpp]) & 255
        elif f == 2:
            line = (line + prev) & 255
        elif f == 3:
            for i in range(stride):
                line[i] = (line[i] + (((line[i - bpp] if i >= bpp else 0) + prev[i]) >> 1)) & 255
        elif f == 4:
            L = line.tolist(); P = prev.tolist()
            for i in range(stride):
                a = L[i - bpp] if i >= bpp else 0
                b = P[i]
                c = P[i - bpp] if i >= bpp else 0
                pa, pb, pc = abs(b - c), abs(a - c), abs(a + b - 2 * c)
                L[i] = (L[i] + (a if pa <= pb and pa <= pc else b if pb <= pc else c)) & 255
            line = np.array(L, np.int32)
        rows[y] = line
        prev = line
    out = np.zeros((h, w, 4), np.uint8)
    out[:, :, 3] = 255
    if ct == 3:
        if bd < 8:
            bits = np.unpackbits(rows, axis=1)[:, :w * bd].reshape(h, w, bd)
            idx = np.zeros((h, w), np.int32)
            for k in range(bd):
                idx = (idx << 1) | bits[:, :, k]
        else:
            idx = rows[:, :w].astype(np.int32)
        out[:, :, :3] = plte[idx]
        if trns is not None:
            al = np.full(256, 255, np.uint8)
            al[:len(trns)] = trns
            out[:, :, 3] = al[idx]
    elif ct == 0:
        out[:, :, 0] = out[:, :, 1] = out[:, :, 2] = rows[:, :w]
    elif ct == 4:
        g = rows.reshape(h, w, 2)
        out[:, :, 0] = out[:, :, 1] = out[:, :, 2] = g[:, :, 0]
        out[:, :, 3] = g[:, :, 1]
    elif ct == 2:
        out[:, :, :3] = rows.reshape(h, w, 3)
    else:
        out[:] = rows.reshape(h, w, 4)
    return out


# ---------------------------------------------------------------- холст для пиксельных текстур
class Tex:
    def __init__(s, w, h, fill=None):
        s.w, s.h = w, h
        s.a = np.zeros((h, w, 4), np.uint8)
        if fill is not None:
            s.a[:] = rgba(fill)

    def rect(s, x, y, w, h, c, a=255):
        x0, y0, x1, y1 = max(0, int(x)), max(0, int(y)), min(s.w, int(x + w)), min(s.h, int(y + h))
        if x1 > x0 and y1 > y0:
            s.a[y0:y1, x0:x1] = rgba(c, a)
        return s

    def px(s, x, y, c, a=255):
        if 0 <= x < s.w and 0 <= y < s.h:
            s.a[int(y), int(x)] = rgba(c, a)
        return s

    def blit(s, o, x, y, over=True):
        src = o.a if isinstance(o, Tex) else o
        h, w = src.shape[:2]
        x0, y0 = max(0, x), max(0, y)
        x1, y1 = min(s.w, x + w), min(s.h, y + h)
        if x1 <= x0 or y1 <= y0:
            return s
        part = src[y0 - y:y1 - y, x0 - x:x1 - x]
        if over:
            m = part[:, :, 3] > 0
            s.a[y0:y1, x0:x1][m] = part[m]
        else:
            s.a[y0:y1, x0:x1] = part
        return s

    def crop(s, x, y, w, h):
        t = Tex(w, h)
        t.a[:] = s.a[y:y + h, x:x + w]
        return t

    def save(s, path):
        png_write(path, s.a)
        return path

    @staticmethod
    def load(path):
        a = png_read(path)
        t = Tex(a.shape[1], a.shape[0])
        t.a[:] = a
        return t

    def scaled(s, k):
        t = Tex(s.w * k, s.h * k)
        t.a[:] = np.repeat(np.repeat(s.a, k, 0), k, 1)
        return t


class Atlas(Tex):
    """Лист текстуры: кусочки кладутся полками по сетке 8 точек, между ними не меньше 8 точек зазора.
    Зазор нужен уменьшенным копиям текстуры в игре: слой закрашивает его крайними точками соседа, и вдали чужой кусочек не подмешивается."""

    def __init__(s, w, h):
        super().__init__(w, h)
        s.reg = {}
        s.cx, s.cy, s.rowh = 8, 8, 0

    def add(s, name, t):
        up = lambda v: (v + 7) // 8 * 8
        if s.cx + t.w + 8 > s.w:
            s.cx, s.cy, s.rowh = 8, up(s.cy + s.rowh + 8), 0
        assert s.cy + t.h + 4 <= s.h, 'лист текстуры переполнен: ' + name
        s.blit(t, s.cx, s.cy, over=False)
        s.reg[name] = (s.cx, s.cy, t.w, t.h)
        s.cx = up(s.cx + t.w + 8)
        s.rowh = max(s.rowh, t.h)
        return s.reg[name]

    def r(s, name, sub=None):
        x, y, w, h = s.reg[name]
        if sub:
            return (x + sub[0], y + sub[1], sub[2], sub[3])
        return (x, y, w, h)

    def used(s):
        return s.cy + s.rowh + 4


# ---------------------------------------------------------------- модель
def _v(a):
    return np.array(a, dtype=np.float64)


def to_bl(p):
    return (p[0], -p[1], p[2])


LIGHT = _v((-0.25, 0.35, 0.9)) / np.linalg.norm((-0.25, 0.35, 0.9))


def face_shade(nb):
    """Свет запекается в число на грань: верх светлый, стены средние, низ тёмный. nb: нормаль в осях Blender."""
    up = nb[2]
    side = 0.5 + 0.5 * (nb[0] * LIGHT[0] + nb[1] * LIGHT[1])
    if up > 0.5:
        return 1.0
    if up < -0.5:
        return 0.55
    return 0.72 + 0.14 * side + 0.14 * max(0.0, up)


class Mesh:
    """Модель из частей. Часть: имя, текстура, способ рисования (opaque, cutout, blend, emit, crowd).
    Каждый четырёхугольник хранит свои 4 вершины: грани плоские, свет запечён в вершину."""

    def __init__(s, name, tex_sizes):
        s.name = name
        s.tex_sizes = dict(tex_sizes)   # имя текстуры -> (w, h) в точках
        s.parts = {}
        s.order = []
        s.anchors = {}
        s.meta = {}

    def part(s, name, tex='atlas', mode='opaque'):
        if name not in s.parts:
            s.parts[name] = dict(tex=tex, mode=mode, quads=[])
            s.order.append(name)
        return name

    def quad(s, part, pts, uv, face=None, sh=1.0, flat=None, tri=False):
        """pts: четыре угла (верх-лево, верх-право, низ-право, низ-лево), как видно спереди, в игровых осях.
        uv: прямоугольник (x, y, w, h) в точках текстуры или четыре пары (u, v) в точках.
        face: куда смотрит лицо (вектор в игровых осях); если нормаль выходит обратной, углы зеркалятся.
        flat: задать освещённость грани числом вместо расчёта по нормали."""
        P = [_v(to_bl(p)) for p in pts]
        if not isinstance(uv[0], (tuple, list)):
            x, y, w, h = uv
            uv = [(x, y), (x + w, y), (x + w, y + h), (x, y + h)]
        uv = [tuple(q) for q in uv]
        n = np.cross(P[3] - P[0], P[1] - P[0])
        if np.linalg.norm(n) < 1e-9:
            n = np.cross(P[2] - P[1], P[0] - P[1])
        ln = np.linalg.norm(n)
        if ln < 1e-9:
            return
        n = n / ln
        if face is not None:
            fb = _v(to_bl(face))
            if float(np.dot(n, fb)) < 0:
                if tri:
                    P = [P[0], P[2], P[1], P[1]]
                    uv = [uv[0], uv[2], uv[1], uv[1]]
                else:
                    P = [P[1], P[0], P[3], P[2]]
                n = -n
        shade = (flat if flat is not None else face_shade(n)) * sh
        s.parts[part]['quads'].append((P, uv, n, max(0.0, min(1.0, shade)), tri))

    def wall(s, part, a, b, z0, z1, uv, face, sh=1.0, flat=None):
        """Вертикальная стенка от точки a до точки b на земле, от высоты z0 до z1. face: точка или направление, куда смотрит."""
        d = (b[0] - a[0], b[1] - a[1])
        nrm = (-d[1], d[0])
        if nrm[0] * face[0] + nrm[1] * face[1] < 0:
            nrm = (-nrm[0], -nrm[1])
        # слева направо, если смотреть спереди (в осях Blender Y отражён)
        left, right = a, b
        fx, fy = nrm[0], -nrm[1]
        dx, dy = d[0], -d[1]
        if fx * dy - fy * dx < 0:
            left, right = b, a
        s.quad(part, [(left[0], left[1], z1), (right[0], right[1], z1), (right[0], right[1], z0), (left[0], left[1], z0)], uv, (nrm[0], nrm[1], 0), sh, flat)

    def floor(s, part, x0, y0, x1, y1, z, uv, up=True, sh=1.0, flat=None):
        s.quad(part, [(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], uv, (0, 0, 1 if up else -1), sh, flat)

    def box(s, part, x0, x1, y0, y1, z0, z1, uv, top=None, faces='xXyYzZ', sh=1.0, flat=None):
        """Коробка. uv: текстура боков; top: текстура верха (и низа). faces: какие грани нужны
        (x: смотрит к меньшему x, X: к большему, так же y, Y, z низ, Z верх)."""
        top = top or uv
        if 'x' in faces: s.wall(part, (x0, y0), (x0, y1), z0, z1, uv, (-1, 0), sh, flat)
        if 'X' in faces: s.wall(part, (x1, y0), (x1, y1), z0, z1, uv, (1, 0), sh, flat)
        if 'y' in faces: s.wall(part, (x0, y0), (x1, y0), z0, z1, uv, (0, -1), sh, flat)
        if 'Y' in faces: s.wall(part, (x0, y1), (x1, y1), z0, z1, uv, (0, 1), sh, flat)
        if 'Z' in faces: s.floor(part, x0, y0, x1, y1, z1, top, True, sh, flat)
        if 'z' in faces: s.floor(part, x0, y0, x1, y1, z0, top, False, sh, flat)

    def beam(s, part, a, b, r, uv, sh=1.0, flat=None, caps=False):
        """Брус квадратного сечения со стороной 2r от точки a до точки b (любое направление)."""
        A, B = _v(a), _v(b)
        d = B - A
        L = np.linalg.norm(d)
        if L < 1e-6:
            return
        d /= L
        ref = _v((0, 0, 1)) if abs(d[2]) < 0.9 else _v((1, 0, 0))
        u = np.cross(d, ref); u /= np.linalg.norm(u)
        w = np.cross(d, u)
        for k in range(4):
            c0 = (u if k % 2 == 0 else w) * (1 if k < 2 else -1)
            c1 = (w if k % 2 == 0 else u) * (1 if k in (0, 3) else -1)
            p = [A + (c0 + c1) * r, B + (c0 + c1) * r, B + (c0 - c1) * r, A + (c0 - c1) * r]
            s.quad(part, [tuple(q) for q in p], uv, tuple(c0), sh, flat)
        if caps:
            for P0, sg in ((A, -1), (B, 1)):
                p = [P0 + (u + w) * r, P0 + (u - w) * r, P0 + (-u - w) * r, P0 + (-u + w) * r]
                s.quad(part, [tuple(q) for q in p], uv, tuple(d * sg), sh, flat)

    def tris(s):
        return sum((1 if q[4] else 2) for p in s.parts.values() for q in p['quads'])

    # ---- сведение в массивы (игровые оси)
    def arrays(s):
        pos, nrm, uvs, shd, idx, parts = [], [], [], [], [], []
        seen = {}
        for name in s.order:
            p = s.parts[name]
            tw, th = s.tex_sizes[p['tex']]
            i0 = len(idx)
            for (P, uv, n, sh, tri) in p['quads']:
                ids = []
                for k in range(4):
                    key = (round(P[k][0], 3), round(P[k][1], 3), round(P[k][2], 3), round(uv[k][0], 3), round(uv[k][1], 3), round(sh, 3),
                           round(n[0], 2), round(n[1], 2), round(n[2], 2), p['tex'])
                    j = seen.get(key)
                    if j is None:
                        j = seen[key] = len(pos)
                        pos.append((P[k][0], -P[k][1], P[k][2]))
                        nrm.append((n[0], -n[1], n[2]))
                        uvs.append((uv[k][0] / tw, uv[k][1] / th))
                        shd.append(sh)
                    ids.append(j)
                idx += [ids[0], ids[1], ids[2]]
                if not tri:
                    idx += [ids[0], ids[2], ids[3]]
            parts.append(dict(n=name, tex=p['tex'], mode=p['mode'], i0=i0, ic=len(idx) - i0))
        return (np.array(pos, np.float64).reshape(-1, 3), np.array(nrm, np.float64).reshape(-1, 3),
                np.array(uvs, np.float64).reshape(-1, 2), np.array(shd, np.float64), np.array(idx, np.int64), parts)


# ---------------------------------------------------------------- компактный вид для WebGL 1
STRIDE = 14
UVK = 4096.0


def pack_vertices(pos, nrm, uvs, shd, scale):
    """14 байт на вершину: место int16 x3 (в долях scale), нормаль int8 x3, свет uint8, UV int16 x2 (в 1/4096)."""
    n = len(pos)
    buf = np.zeros(n, dtype=[('p', '<i2', 3), ('n', 'i1', 3), ('s', 'u1'), ('t', '<i2', 2)])
    q = np.round(pos / scale)
    assert np.abs(q).max() < 32767, 'модель не влезает в 16 бит, увеличь scale'
    buf['p'] = q.astype(np.int16)
    buf['n'] = np.clip(np.round(nrm * 127), -127, 127).astype(np.int8)
    buf['s'] = np.clip(np.round(shd * 255), 0, 255).astype(np.uint8)
    t = np.round(uvs * UVK)
    assert np.abs(t).max() < 32767, 'UV не влезает'
    buf['t'] = t.astype(np.int16)
    assert buf.dtype.itemsize == STRIDE
    return buf.tobytes()


def model_dict(mesh, scale=0.125, extra=None):
    pos, nrm, uvs, shd, idx, parts = mesh.arrays()
    assert len(pos) < 65536, 'больше 65535 вершин: индексы 16 бит не годятся'
    d = dict(v=1, name=mesh.name, scale=scale, uvScale=1 / UVK, stride=STRIDE, nv=int(len(pos)), ni=int(len(idx)), tris=int(len(idx) // 3),
             layout='pos:i16x3@0 nrm:i8x3@6 shade:u8@9 uv:i16x2@10',
             bbox=[[round(float(v), 2) for v in pos.min(0)], [round(float(v), 2) for v in pos.max(0)]],
             parts=parts, anchors=mesh.anchors, meta=mesh.meta,
             vb=base64.b64encode(pack_vertices(pos, nrm, uvs, shd, scale)).decode(),
             ib=base64.b64encode(idx.astype('<u2').tobytes()).decode())
    if extra:
        d.update(extra)
    return d


def write_js(path, key, d, textures=None):
    """Один файл на модель: window.BL3D[key] = {...}. textures: имя -> путь PNG, кладутся внутрь как data:."""
    d = dict(d)
    if textures:
        d['tex'] = {k: 'data:image/png;base64,' + base64.b64encode(open(v, 'rb').read()).decode() for k, v in textures.items()}
    os.makedirs(os.path.dirname(path), exist_ok=True)
    js = '(window.BL3D=window.BL3D||{})[' + json.dumps(key) + ']=' + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + ';\n'
    with open(path, 'w', encoding='utf-8') as f:
        f.write(js)
    return len(js.encode('utf-8'))


def r2(v):
    return [round(float(x), 2) for x in v]
