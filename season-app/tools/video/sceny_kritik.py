"""Режиссура трюка 5 «Критик» (18.12.2026): в шлеме двое, критик и игрок; критика на трибуну.

Формат трюков 3 и 4 (sceny_oshibka_v7.py, sceny_zadacha.py): шапка с биркой и ОДНОЙ надписью, сцена за бортом
скамейки, окно реплики, борт. Героев по льду программа не катает.

Новое: Малой весь ролик в шлеме, лица из пакета художницы от 18.12.2026 (art/designer-18dec/maloy-shlem,
64x64, голова крупно и плечи). Три четверти = Малой слушает критика (над шлемом тёмное облачко «БЛА-БЛА»),
профиль = игрок, смотрит на лёд. На словах «двое» кадр делится пополам жёлтой чертой: слева три четверти
с облачком, справа профиль. Когда критик лезет в игру, облачко переползает через черту. На словах
«на трибуну» черта пропадает, облачко улетает с шлема на трибуну и сидит там с блокнотом до конца ролика.

Сцены по меткам слов (ключ "marks" в описании):
  q      вопрос: Малой в шлеме крупно, Дед рядом; в шапке жёлтая 2 и «В ОДНОМ ШЛЕМЕ» с кадра 0
  two    «в шлеме двое»: кадр пополам; name2: подписи половин
  split  «Раздели их!»: черта бьёт, половины разъезжаются
  crit   «Критик говорит»: левая половина яркая; quote: его слова облачком в шапке; quote2: вторая фраза
  play   «Игрок делает»: правая половина яркая; can: «он всё умеет»
  late   «Критик лезет в игру»: облачко переползает направо; late2: «опаздываешь»
  send   «Отправь его на трибуну»: общий кадр, облачко летит на трибуну; note: блокнот
  later  «Разберёте на тренировке»
  trust  «А игроку доверь играть»: Малой в профиль; find: схема, свободный лёд
  card   шпаргалка, потом заставка (outro), щелчок и кинескоп (их кладёт build_tryuk)

Подключается ключом описания "director": "sceny_kritik".
"""
import math, os
from functools import lru_cache
from PIL import Image, ImageDraw
import kadry as K
import sceny_oshibka as V4
import sceny_oshibka_v7 as V7
import sceny_zadacha as Z

W, H = K.W, K.H
HEAD_B, TOP, LEDGE, ICE_Y = V7.HEAD_B, V7.TOP, V7.LEDGE, V7.ICE_Y
q, clamp, ease_out, smooth, hop = V4.q, V4.clamp, V4.ease_out, V4.smooth, V4.hop
PX2, DED_X, HEAD_Y = V7.PX2, V7.DED_X, V7.HEAD_Y
bg, near_board, put, ded, ded_lib, speaking = V7.bg, V7.near_board, V7.put, V7.ded, V7.ded_lib, V7.speaking
plate = Z.plate
FACES = os.path.join(K.ART, 'designer-18dec', 'maloy-shlem')
MID = 510                       # черта между половинами (центр безопасного поля чуть левее середины кадра)
LX, RX = 262, 760               # центры лиц в половинах
STAND = (490, 684)              # место облачка на трибуне
CALM = ('norm', 'reshimost', 'hitrost', 'sobran')


FACES_NASH = os.path.join(K.ART, 'maloy-shlem-nash-stil-18dec')   # v4: те же головы в шлеме, перерисованы в нашем стиле
FACES_DIR = FACES               # ключ описания "maloy": "nash_stil" переключает на FACES_NASH
NEAR = {'radost': 'reshimost', 'reshimost': 'norm', 'sobran': 'norm', 'hitrost': 'norm', 'strah': 'udivlenie',
        'udivlenie': 'strah', 'podvel': 'strah', 'morg': 'norm'}


@lru_cache(maxsize=128)
def _face(folder, view, emo):
    for e in (emo, NEAR.get(emo, 'norm'), 'norm'):          # нет эмоции в папке: ближайшая
        p = os.path.join(folder, 'maloy_lico_%s_%s.png' % (view, e))
        if os.path.exists(p):
            return Image.open(p).convert('RGBA')
    raise FileNotFoundError('нет лица %s %s в %s' % (view, emo, folder))


def face(view, emo):
    """Лицо Малого в шлеме: view '34' (три четверти) или 'profil'."""
    return _face(FACES_DIR, view, emo)


OLD = False                     # прежний Малой (спрайты трюков 1-4) вместо лиц в шлеме: ключ описания "maloy": "old"
OLD_FACE = {'strah': 'wow', 'udivlenie': 'wow', 'norm': 'norm', 'morg': 'norm', 'podvel': 'sad', 'hitrost': 'smirk',
            'sobran': 'stern', 'reshimost': 'stern', 'radost': 'joy', 'smeh': 'joy'}
OLD_PX = {6: 10, 7: 11, 8: 12}
# v4: те же сцены и та же фигура, что в v3, лица из наборов высокого разрешения (холст 96x72, лицо 80x56 с отступом 8)
HI_M = os.path.join(K.ART, 'maloy-litsa-hires-nabor-v2-18dec', 'fc_hero_%s_big_hires_v2.png')
HI_D = os.path.join(K.ART, 'ded-litsa-hires-18dec', 'fc_grandfather_%s.png')
HI_FACE = {'radost': 'joy'}
DED_HI = False                  # лица Деда высокого разрешения: ключ описания "ded": "hires"
# v5: оба героя в старом игровом разрешении. Малой: головы 32x32, увеличенные вдвое (ключ "maloy": "staroe").
# Дед: лица 40x33 версии 3 на прежнем теле, размер и место как в v1, рот двигается под голос (ключ "ded": "v3_rot").
FACES_STAR = os.path.join(K.ART, 'maloy-shlem-staroe-razreshenie-18dec', 'x2')
# v6: те же головы 32x32, лицо перерисовано по игровому лицу Малого (ключ "maloy": "staroe2").
FACES_STAR2 = os.path.join(K.ART, 'maloy-shlem-staroe-razreshenie-v2-18dec', 'x2')
V3_D = os.path.join(K.ART, 'ded-litsa-hires-18dec', 'fc_grandfather_%s.png')
DED_V3 = False
# v7: все рисунки героев и три анимации Малого сделаны в PixelLab (art/pixellab-tryuk5-18dec, нарезка tools/pixellab/narezka.py).
# Малой 96x96, голова и плечи (ключ "maloy": "pixellab"), Дед 64x96 по пояс с руками (ключ "ded": "pixellab"). Точка
# рисунка у обоих равна двум точкам холста; в общем кадре оба стоят в размере 6 (головы как в v1), точка одна.
FACES_PL = os.path.join(K.ART, 'pixellab-tryuk5-18dec')
PL = False                      # Малой из PixelLab: включает анимации поворота, кивка и «сник»
DED_PL = False
PL_PX = 6
PL_M = {7: 6, 6: 5, 8: 7}       # размер точки Малого из PixelLab вместо размеров v1: голова выходит как в v1


# v8 (19.12.2026): герои, утверждённые владельцем. Режиссура v1, меняются только рисунки.
# Малой в шлеме из PixelLab по референсу владельца (ключ "maloy": "shlem_19dec"): кадр 40x40 с плечами
# (art/maloy-shlem-pixellab-19dec/40x40). Голова там 30 строк, у художницы была 47 из 64, поэтому точка крупнее
# (7 -> 11, 6 -> 9): голова в кадре того же роста, что в v1. Снизу свитер продлён на 4 строки (уходит за борт).
# Дед с контуром (ключ "ded": "kontur"): сборки 40x48 из art/pixellab-ded-kontur/sborka, рот по голосу.
FACES_SH19 = os.path.join(K.ART, 'maloy-shlem-pixellab-19dec')
SH19 = False
SH_M = {7: 11, 6: 9, 8: 13}
DED_K_DIR = os.path.join(K.ART, 'pixellab-ded-kontur', 'sborka')
DED_K = False
DK_PX = 10                      # точка Деда с контуром: рисунок 48 строк закрывает место до борта, как 55 строк v1 при 9
DK_BODY = {'note': 'bloknot'}


@lru_cache(maxsize=64)
def face19(view, emo):
    for e in (emo, NEAR.get(emo, 'norm'), 'norm'):
        p = os.path.join(FACES_SH19, '40x40', 'maloy_shlem%s_%s.png' % (view, e))
        if os.path.exists(p):
            a = Image.open(p).convert('RGBA')
            out = Image.new('RGBA', (40, 44), (0, 0, 0, 0))
            out.paste(a, (0, 0))
            row = a.crop((0, 39, 40, 40))
            for k in range(4):
                out.paste(row, (0, 40 + k))
            return out
    raise FileNotFoundError('нет лица %s %s в %s' % (view, emo, FACES_SH19))


@lru_cache(maxsize=128)
def ded_k_fig(body, emo, r):
    """Сборка Деда с контуром: тело body, лицо emo, фаза рта r (0 закрыт, 1 полуоткрыт, 2 открыт). Кадры рта
    нарисованы для лиц norm, smirk, strog; у остальных лиц (взгляд вниз, подмигивание) рот берётся с лица norm."""
    L = lambda n: Image.open(os.path.join(DED_K_DIR, 'ded_kontur_%s_%s.png' % (body, n))).convert('RGBA')
    if not r:
        return L(emo)
    p = os.path.join(DED_K_DIR, 'ded_kontur_%s_%s_rot%d.png' % (body, emo, r))
    if os.path.exists(p):
        return Image.open(p).convert('RGBA')
    fig = L(emo).copy()
    box = (14, 19, 26, 26)
    fig.paste(L('norm_rot%d' % r).crop(box), box[:2])
    return fig


def ded_k(img, S, t, f, body, emo, cx=DED_X, px=DK_PX, top=HEAD_Y + 14, fps=5):
    """Дед с контуром за бортом: верх головы в top, низ срезан бортом. body: 'cross', 'note', 'palec' (жест пальцем,
    две фазы, пока говорит). Рот открывается по громкости голоса (rot). В паузе на спокойном лице моргает."""
    body = DK_BODY.get(body, body)
    if body == 'palec':
        body = 'palec%d' % (1 + (int(t * fps) % 2 if speaking(S, t) else 0))
    if emo == 'norm' and not speaking(S, t) and (t % 3.4) < 0.09 and t > 0.4:
        emo = 'morg'
    fig = ded_k_fig(body, emo, rot(S, t))
    big = fig.resize((fig.width * px, fig.height * px), Image.NEAREST)
    x0, y0 = int(cx - big.width / 2), int(top + (0 if (f // 12) % 2 else px // 2))
    big = big.crop((0, 0, big.width, max(1, min(big.height, LEDGE + 2 - y0))))
    img.paste(big, (x0, y0), big)


@lru_cache(maxsize=128)
def _pl(name):
    return Image.open(os.path.join(FACES_PL, name + '.png')).convert('RGBA')


def pl_anim(name, dt, step=0.045):
    """Кадр анимации PixelLab (9 кадров) по времени от начала движения; None, когда движение кончилось."""
    i = int(dt / step)
    return _pl('maloy_anim_%s_%d' % (name, i)) if PL and 0 <= dt and i <= 8 else None


def ded_pl(img, S, t, f, body, emo, cx=DED_X, px=PL_PX, top=HEAD_Y, gest=False, fps=5):
    """Дед из PixelLab: тело body ('cross', 'note', 'palec'), лицо emo, рот по голосу. Холст один на все кадры,
    поэтому голова не прыгает. gest: жест пальцем, две фазы, пока говорит."""
    if body == 'palec':
        body = 'palec%d' % (1 + (int(t * fps) % 2 if speaking(S, t) else 0))
    if emo == 'norm' and not speaking(S, t) and (t % 3.4) < 0.09 and t > 0.4:
        emo = 'morg'
    fig = _pl('ded_%s_%s_rot%d' % (body, emo, rot(S, t))).crop((0, 6, 64, 96))
    big = fig.resize((fig.width * px, fig.height * px), Image.NEAREST)
    x0, y0 = int(cx - big.width / 2), int(top + (0 if (f // 12) % 2 else px // 2))
    big = big.crop((0, 0, big.width, max(1, min(big.height, LEDGE + 2 - y0))))
    img.paste(big, (x0, y0), big)


def _v3_name(emo, rot):
    if rot:
        return '%s_o_v3_rot%d' % (emo, rot)
    return emo + ('_o_v3_v2' if emo == 'net' else '_o_v3')


@lru_cache(maxsize=64)
def ded_v3_fig(body, emo, rot):
    """Дед в игровом разрешении: тело из позы художницы или из kadry-lib, поверх лицо 40x33 версии 3."""
    b = (V7.lib(body) if body.startswith('ded_') else K.sprite('ch_grandfather_' + body)).copy()
    fc = Image.open(V3_D % _v3_name(emo, rot)).convert('RGBA')
    if emo == 'net':                                        # знак «нет» справа закрывал бы облачко критика на трибуне:
        sign = fc.crop((33, 0, 40, 7))                      # переносим его на левый край головы
        fc.paste((0, 0, 0, 0), (33, 0, 40, 7))
        fc.alpha_composite(sign, (0, 0))
    b.alpha_composite(fc, (0, b.getbbox()[1]))
    return b


@lru_cache(maxsize=4)
def _env(wav):
    """Огибающая голоса: громкость (RMS) по шагам 1/12 с, в долях громкого уровня записи."""
    import golos as G
    a = G.read_wav(wav)
    import wave
    sr = wave.open(wav).getframerate()
    n = max(1, sr // 12)
    out = []
    for i in range(0, len(a), n):
        seg = a[i:i + n]
        out.append(math.sqrt(sum(float(v) * v for v in seg[::4]) / max(1, len(seg[::4]))))
    top = sorted(out)[int(len(out) * 0.92)] or 1.0
    return [v / top for v in out]


def rot(S, t):
    """Фаза рта Деда: 0 закрыт (пауза), 1 полуоткрыт, 2 открыт. По громкости голоса, смена 12 раз в секунду."""
    if not speaking(S, t):
        return 0
    wav = S['timing'].get('voice_wav')
    i = int(t * 12)
    if not wav or not os.path.exists(wav):
        return (1, 2, 1, 0)[i % 4]
    env = _env(wav)
    lv = lambda k: 0 if not 0 <= k < len(env) else (2 if env[k] > 0.5 else 1 if env[k] > 0.13 else 0)
    ph = lv(i)
    if ph == 2 and lv(i - 1) == 2 and i % 2:                # долгий громкий звук: рот не застывает открытым
        ph = 1
    if ph == 0 and lv(i - 1) == 0:                          # внутри слова рот не замирает закрытым дольше шага
        ph = 1
    return ph


def ded_v3(img, S, t, f, body, emo, cx=DED_X, px=PX2, top=HEAD_Y):
    """Поставить Деда как put() в v1: тот же размер точки, то же место; рот по голосу."""
    return put(img, ded_v3_fig(body, emo, rot(S, t)), px, cx, top + (0 if (f // 12) % 2 else px // 2))


def _hi(body, head, face_png, off, rows, dx=0):
    """Фигура художницы, увеличенная вдвое, с лицом высокого разрешения. body: спрайт 40 точек шириной,
    head: прежнее лицо (по нему стирается старая голова), off: строка спрайта, где начинается лицо,
    rows: сколько строк спрайта взять от начала лица. Холст 96 шириной, лицо с отступом 8 (место значкам)."""
    b = body.crop((0, off, 40, off + rows)).copy()
    old = head.crop((0, 0, 40, 28)).getchannel('A').point(lambda a: 255 if a else 0)
    b.paste((0, 0, 0, 0), (0, 0), old)
    out = Image.new('RGBA', (96, 8 + rows * 2), (0, 0, 0, 0))
    out.alpha_composite(b.resize((80, rows * 2), Image.NEAREST), (8, 8))
    out.alpha_composite(Image.open(face_png).convert('RGBA'), (dx, 0))
    return out


@lru_cache(maxsize=64)
def maloy_hi(emo):
    return _hi(K.sprite('ch_hero_stand_kit'), K.sprite('fc_hero_norm_c'), HI_M % HI_FACE.get(emo, emo), 10, 40)


@lru_cache(maxsize=64)
def ded_hi_fig(body, emo, dx=0):
    """Дед: тело из позы художницы (ch_grandfather_*) или из kadry-lib (ded_*), лицо из набора высокого разрешения."""
    b = V7.lib(body) if body.startswith('ded_') else K.sprite('ch_grandfather_' + body)
    fig = _hi(b, K.sprite('fc_grandfather_norm_c'), HI_D % emo, b.getbbox()[1], 83, dx)
    if emo.startswith('net_big'):                           # знак «нет» справа закрывал бы облачко критика на трибуне:
        box = (74 + dx, 8, 89 + dx, 23)                     # переносим его на левый край головы
        sign = fig.crop(box)
        fig.paste(Image.open(HI_D % 'norm_big_hires').convert('RGBA').crop((74, 8, 89, 23)), box[:2])
        fig.alpha_composite(sign, (7 + dx, 8))
    return fig


def ded_hi(img, f, body, emo, cx=DED_X, px=PX2, top=HEAD_Y, dx=0, crop_b=LEDGE + 2):
    """Поставить Деда с новым лицом: верх головы в top, как у put(); px = размер точки прежнего рисунка."""
    fig = ded_hi_fig(body, emo, dx)
    big = fig.resize((fig.width * px // 2, fig.height * px // 2), Image.NEAREST)
    x0, y0 = int(cx - big.width / 2), int(top + (0 if (f // 12) % 2 else px // 2) - 4 * px)
    big = big.crop((0, 0, big.width, max(1, min(big.height, crop_b - y0))))
    if y0 < TOP:
        big = big.crop((0, TOP - y0, big.width, big.height))
        y0 = TOP
    img.paste(big, (x0, y0), big)


def bust(img, t, f, view, emo, px, cx, dy=0, blink=True, dim=1.0, x0=None, x1=None, anim=None):
    """Малой за бортом. Новый вид: лицо в шлеме по плечи, моргает на 2 кадра раз в 3 с (на спокойных лицах).
    Прежний вид (OLD): три четверти = спрайт анфас без шлема с прежними лицами (слушает критика),
    профиль = поза художницы в шлеме и с клюшкой на льду (игрок): стоит или в стойке.
    dim < 1: половина кадра притемнена. x0, x1: края половины (рисунок не вылезает за черту)."""
    if OLD == 'hires':                                      # v4: фигура и размер v3, лицо высокого разрешения
        p = {6: 11, 7: 13, 8: 15}.get(px, 13)
        if blink and emo in CALM and (t % 3.1) < 0.07 and t > 0.4:
            emo = 'morg'
        fig = maloy_hi(emo)
        big = fig.resize((fig.width * p // 2, fig.height * p // 2), Image.NEAREST)
        bob = 0 if (f // 14) % 2 else px // 2
        x, y = int(cx - big.width / 2), LEDGE + 2 - 59 * px + bob + dy - 4 * p
    elif OLD == 'face':                                     # v3: режиссура v1, только лицо прежнее (анфас, без шлема)
        p = {6: 11, 7: 13, 8: 15}.get(px, 13)
        fig = K.figure('hero', 'stand_kit', OLD_FACE.get(emo, 'norm'), False)
        bb = fig.getbbox()
        fig = fig.crop((0, bb[1], 40, bb[1] + 40))
        big = fig.resize((fig.width * p, fig.height * p), Image.NEAREST)
        bob = 0 if (f // 14) % 2 else px // 2
        x, y = int(cx - big.width / 2), LEDGE + 2 - 59 * px + bob + dy
    elif OLD:
        if view == 'profil':
            pose = V7.P_SQUAT if emo in ('reshimost', 'radost') else V7.P_STAND
            fig = K.sprite(pose)
            bb = fig.getbbox()
            fig = fig.crop((0, bb[1], 40, bb[3]))
            p = 6
            big = fig.resize((fig.width * p, fig.height * p), Image.NEAREST)
            jit = (p // 2 if (f // 2) % 2 else -(p // 2)) if emo == 'strah' else 0
            x, y = int(cx - big.width / 2) + jit, LEDGE - 8 - big.height + dy + (10 if emo == 'podvel' else 0)
        else:
            p = OLD_PX.get(px, 11)
            fig = K.figure('hero', 'stand_kit', OLD_FACE.get(emo, 'norm'), False)
            fig = fig.crop(fig.getbbox())
            big = fig.resize((fig.width * p, fig.height * p), Image.NEAREST)
            jit = (p // 2 if (f // 2) % 2 else -(p // 2)) if emo == 'strah' else 0
            bob = 0 if (f // 14) % 2 else p // 2
            x, y = int(cx - big.width / 2) + jit, LEDGE - 40 * p + bob + dy
    elif PL:                                                # v7: кадр 96x96, верх шлема там же, где в v1
        if blink and emo in CALM and (t % 3.1) < 0.07 and t > 0.4:
            emo = 'morg'
        fig = anim if anim is not None else face(view, emo)   # anim: готовый кадр анимации PixelLab
        p = PL_M.get(px, px)
        big = fig.resize((fig.width * p, fig.height * p), Image.NEAREST)
        bob = 0 if (f // 14) % 2 else p // 2
        x, y = int(cx - big.width / 2), LEDGE + 2 - 59 * px + bob + dy - 12 * p
    elif SH19:                                              # v8: кадр 40x40 с плечами, голова ростом как в v1
        if blink and emo in CALM and (t % 3.1) < 0.07 and t > 0.4:
            emo = 'morg'
        fig = face19(view, emo)
        p = SH_M.get(px, px * 3 // 2)
        big = fig.resize((fig.width * p, fig.height * p), Image.NEAREST)
        bob = 0 if (f // 14) % 2 else p // 2
        x, y = int(cx - big.width / 2), LEDGE + 2 - 41 * p + bob + dy
    else:
        if blink and emo in CALM and (t % 3.1) < 0.07 and t > 0.4:
            emo = 'morg'
        fig = face(view, emo)
        big = fig.resize((64 * px, 64 * px), Image.NEAREST)
        bob = 0 if (f // 14) % 2 else px // 2
        x, y = int(cx - big.width / 2), LEDGE + 2 - big.height + bob + dy + px * 5
    if dim < 1.0:
        a = big.getchannel('A')
        big = Image.blend(big.convert('RGB'), Image.new('RGB', big.size, (20, 18, 34)), 1 - dim).convert('RGBA')
        big.putalpha(a)
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    lay.paste(big, (x, y), big)
    box = (x0 if x0 is not None else 0, TOP, x1 if x1 is not None else W, LEDGE + 2)
    reg = lay.crop(box)
    img.paste(reg, (box[0], box[1]), reg)
    return x, y, x + big.width, y + big.height


def dimmer(img, x0, x1, k, col=(20, 18, 34)):
    """Притемнить половину сцены (кто сейчас молчит)."""
    if k <= 0:
        return
    reg = img.crop((x0, TOP, x1, LEDGE))
    img.paste(Image.blend(reg, Image.new('RGB', reg.size, col), k), (x0, TOP))


def divider(img, t, dt, hit=None):
    """Жёлтая черта между критиком и игроком: вырастает сверху вниз, на «раздели» бьёт толще."""
    if dt < 0:
        return
    d = ImageDraw.Draw(img)
    k = ease_out(dt / 0.18)
    w = 12
    if hit is not None and 0 <= hit < 0.3:
        w = 12 + int(16 * (1 - hit / 0.3))
    y1 = TOP + int((LEDGE - TOP) * k)
    d.rectangle([MID - w // 2 - 6, TOP, MID + w // 2 + 6, y1], fill=K.BLACK)
    d.rectangle([MID - w // 2, TOP, MID + w // 2, y1], fill=K.YELLOW if hit is None or hit > 0.07 or hit < 0 else K.WHITE)


def notebook(img, cx, cy, s, t, dt):
    """Блокнот критика (предмет кодом): листок на пружине, строчки пишутся по одной, карандаш бегает."""
    w, h = int(96 * s), int(116 * s)
    L = Image.new('RGBA', (w + 60, h + 40), (0, 0, 0, 0))
    d = ImageDraw.Draw(L)
    ox, oy = 10, 20
    d.rectangle([ox + 6, oy + 6, ox + w + 6, oy + h + 6], fill=(0, 0, 0, 255))
    d.rectangle([ox, oy, ox + w, oy + h], fill=(142, 150, 60))
    d.rectangle([ox + 6, oy + 6, ox + w - 6, oy + h - 6], fill=(244, 240, 214))
    for x in range(ox + 14, ox + w - 12, max(14, int(22 * s))):
        d.rectangle([x, oy - 8, x + 6, oy + 12], fill=(96, 100, 120))
    n = 4
    phase = (max(0.0, dt) * 1.6) % (n + 1)
    px_, py_ = ox + 16, oy + 28
    for i in range(n):
        y = oy + int((28 + i * 20) * s)
        full = w - 32
        k = 1.0 if i < int(phase) else (phase - int(phase) if i == int(phase) else 0.0)
        if k > 0:
            d.rectangle([ox + 16, y, ox + 16 + int(full * k * (0.9 if i % 2 else 1.0)), y + max(4, int(6 * s))], fill=(60, 60, 80))
        if i == int(phase):
            px_, py_ = ox + 16 + int(full * k), y
    if int(phase) < n:                                     # карандаш
        for j in range(5):
            d.rectangle([px_ + j * 5, py_ - 8 - j * 7, px_ + j * 5 + 9, py_ - j * 7], fill=(236, 190, 60) if j else (40, 36, 54))
    img.paste(L, (int(cx - L.width / 2), int(cy - L.height / 2)), L)


def critic(img, t, f, cx, cy, s, label, tail=None, jit=0, alpha_dim=1.0, note_dt=None):
    """Облачко критика: тёмное, со словом label. note_dt: секунд с момента, когда он достал блокнот
    (тогда в облачке блокнот, а не слова)."""
    if s <= 0.05:
        return
    if note_dt is not None and note_dt >= 0:
        d = ImageDraw.Draw(img)
        K.paste_scaled(img, Z.cloud_blank(300, 250, 'dark'), cx, cy, s)
        notebook(img, cx + 2, cy + 2, s * 1.15, t, note_dt)
        return
    V4.cloud(img, label, 'dark', cx, cy, tail, s, jit, 44)


def ice_page(img, S, t, f, x0, y0, x1, y1, dt):
    """Страница блокнота Деда, вид сверху: я (жёлтый) поднял глаза, вижу свободный лёд (горит зелёным),
    ухожу туда, пас доходит. Соперники красными крестиками."""
    d = V7._page(img, x0, y0, x1, y1)
    d.rectangle([x0 + 12, y0 + 40, x1 - 12, y1 - 12], fill=(232, 240, 246))
    d.rectangle([x0 + 12, y0 + 250, x1 - 12, y0 + 262], fill=(120, 170, 214))
    me0, free, mate = (x0 + 110, y0 + 362), (x0 + 322, y0 + 140), (x0 + 392, y0 + 372)
    for ox, oy in ((x0 + 120, y0 + 190), (x0 + 250, y0 + 330)):
        for sx, sy in ((-1, -1), (1, -1)):
            d.line([(ox + sx * 26 + 5, oy + sy * 26 + 5), (ox - sx * 26 + 5, oy - sy * 26 + 5)], fill=Z.INK, width=16)
        for sx, sy in ((-1, -1), (1, -1)):
            d.line([(ox + sx * 26, oy + sy * 26), (ox - sx * 26, oy - sy * 26)], fill=K.RED, width=16)
    if dt >= 0:                                             # свободный лёд загорается
        on = dt < 0.5 or int(t / 0.3) % 2 == 0
        r = int(74 * min(1.1, K.spring(dt, 9, 15)))
        d.rectangle([free[0] - r, free[1] - r, free[0] + r, free[1] + r], fill=(150, 226, 150) if on else (190, 236, 190))
        d.rectangle([free[0] - r, free[1] - r, free[0] + r, free[1] + r], outline=K.GREEN, width=8)
    go = dt - 0.45
    km = ease_out(go / 0.45) if go >= 0 else 0.0
    me = (me0[0] + (free[0] - me0[0]) * km, me0[1] + (free[1] - me0[1]) * km)
    if km > 0.1:
        d.line([(me0[0] + 20, me0[1] - 26), (me[0] - 18, me[1] + 24)], fill=Z.INK, width=12)
    Z._dot(d, mate[0], mate[1], 32, Z.TEAL)
    Z._dot(d, int(me[0]), int(me[1]), 34, K.YELLOW)
    ps = dt - 0.95                                          # пас на свободный лёд
    if ps >= 0:
        Z._dash(d, (mate[0] - 30, mate[1] - 40), (free[0] + 30, free[1] + 40), clamp(ps / 0.25))
        kb = ease_out((ps - 0.05) / 0.3)
        px_, py_ = mate[0] - 30 + (free[0] + 46 - (mate[0] - 30)) * kb, mate[1] - 46 + (free[1] + 30 - (mate[1] - 46)) * kb
        d.rectangle([px_ - 20, py_ - 12, px_ + 20, py_ + 12], fill=(12, 10, 18))
        d.rectangle([px_ - 20, py_ - 12, px_ + 20, py_ - 6], fill=(90, 86, 110))
        if ps > 0.4 and int(t / 0.25) % 2 == 0:
            K.sparkle(d, int(free[0] - 86), int(free[1] - 70), 6, K.YELLOW)


# ---------------------------------------------------------------- шапка
def header(img, S, t, f):
    """Одна надпись за раз: с кадра 0 жёлтая 2 и «В ОДНОМ ШЛЕМЕ»; потом плашки шагов, слова критика облачком."""
    TX, T = S['TX'], S['T']
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, HEAD_B], fill=K.BG)
    d.rectangle([0, HEAD_B, W, TOP], fill=K.SEP)
    final = t >= T['card']
    K.draw_tag(d, S['L']['tag_final'] if final else S['L']['tag'], blink_on=(f // 15) % 2 == 0)
    if final:
        V7._v4head(img, V4._head_num, TX['head'], t, T['card'], False)
    elif t < T['name2']:
        V7._v4head(img, V4._head_num, TX['head'], t, 0.0, True)
        V4.sparks(ImageDraw.Draw(img), 250, 420, t - T['two'], 130, 6, 0.4)       # цифра 2 искрит на слове «двое»
    elif t < T['split']:
        plate(img, TX['pl_two'], t - T['name2'])
    elif t < T['crit']:
        plate(img, TX['pl_split'], t - T['split'])
    elif t < T['quote']:
        plate(img, TX['pl_crit'], t - T['crit'])
    elif t < T['quote2']:
        V7.head_cloud(img, S, t, f, TX['q1'], 'dark', T['quote'], tail_to=(LX, 660), size=56)
    elif t < T['play']:
        V7.head_cloud(img, S, t, f, TX['q2'], 'dark', T['quote2'], tail_to=(LX, 660), size=56)
    elif t < T['can']:
        plate(img, TX['pl_play'], t - T['play'])
    elif t < T['late']:
        plate(img, TX['pl_can'], t - T['can'])
    elif t < T['late2']:
        V7._v4head(img, V4._head_num, TX['head'], t, T['late'], False)
    elif t < T['send']:
        plate(img, TX['pl_late'], t - T['late2'])
    elif t < T['later']:
        plate(img, TX['pl_send'], t - T['send'])
    elif t < T['trust']:
        plate(img, TX['pl_later'], t - T['later'])
    elif t < T['find']:
        plate(img, TX['pl_trust'], t - T['trust'])
    else:
        plate(img, TX['pl_find'], t - T['find'])


# ---------------------------------------------------------------- сцены
def sc_q(img, S, t, f):
    """На тренировке получается, а в игре нет? Малой в шлеме крупно, глаза круглые. Дед рядом, прищур.
    Над шлемом уже бубнит тёмное облачко. Камера едет вдоль борта."""
    bg(img, t, 'calm', drift=20 + t * 40)
    if DED_K:
        ded_k(img, S, t, f, 'cross', 'smirk', cx=DED_X - 20)
    elif DED_PL:
        ded_pl(img, S, t, f, 'cross', 'smirk', cx=DED_X - 20)
    elif DED_V3:
        ded_v3(img, S, t, f, 'ded_prishur', 'smirk', cx=DED_X - 20)
    elif DED_HI:
        ded_hi(img, f, 'ded_prishur', 'smirk_big_hires', cx=DED_X - 20)
    else:
        put(img, V7.lib('ded_prishur'), PX2, DED_X - 20, HEAD_Y + (0 if (f // 12) % 2 else PX2 // 2))
    emo = 'udivlenie' if t < 0.9 else 'strah'
    bust(img, t, f, '34', emo, 7, 760, dy=hop(t - 0.9, 0.24, 20))
    s = 0.72 * min(1.1, K.spring(t - 0.5, 9, 15)) if t > 0.5 else 0
    critic(img, t, f, 520, 650, s, S['TX']['bla'], tail=(640, 730), jit=(3 if (f // 3) % 2 else -3))


def _halves(img, S, t, f, left, right, ldim=1.0, rdim=1.0, apart=0, cloud=(LX, 656, 0.8), cloud_on='l', hit=None, ldy=0, rdy=0, jit=3):
    """Кадр пополам: слева критик (три четверти, облачко), справа игрок (профиль). Половина, которая молчит, притемнена."""
    T = S['T']
    bg(img, t, 'calm', drift=(t - T['two']) * 8)
    V4.red_wash(img, t, 120, TOP, LEDGE, 0.10)
    dimmer(img, 0, MID, 1 - ldim)
    dimmer(img, MID, W, 1 - rdim)
    bust(img, t, f, '34', left, 6, LX - apart, dy=ldy, dim=0.55 + 0.45 * ldim, x1=MID - 6)
    bust(img, t, f, 'profil', right, 6, RX + apart, dy=rdy, dim=0.55 + 0.45 * rdim, x0=MID + 6)
    divider(img, t, t - T['two'], hit)
    cx, cy, s = cloud
    critic(img, t, f, cx, cy, s, S['TX']['bla'], tail=(cx, 770) if s > 0.6 else None, jit=(jit if (f // 3) % 2 else -jit))


def sc_two(img, S, t, f):
    """В твоём шлеме двое: критик и игрок. Кадр делится: один Малой становится двумя."""
    T = S['T']
    dt = t - T['two']
    k = ease_out(dt / 0.22)
    ap = int(-110 * (1 - k))                                # половины выезжают из середины
    _halves(img, S, t, f, 'norm', 'norm', apart=ap, cloud=(LX + 20 * (1 - k), 656, 0.8 * min(1.0, k + 0.4)))
    d = ImageDraw.Draw(img)
    dn = t - T['name2']
    if dn >= 0:                                             # кто из двоих сейчас назван: стрелка-уголок над головой
        V4.sparks(d, LX, 800, dn, 170, 6, 0.4)
        V4.sparks(d, RX, 800, t - T['name3'], 170, 6, 0.4)


def sc_split(img, S, t, f):
    """Раздели их! Черта бьёт, половины отскакивают друг от друга. Дед машет из-за черты не нужен: сцена про двоих."""
    T = S['T']
    dt = t - T['split']
    ap = int(22 * K.bump(dt, 0.3, 1.0)) if dt < 0.3 else 0
    _halves(img, S, t, f, 'udivlenie' if dt < 0.5 else 'norm', 'reshimost', apart=ap, hit=dt)
    V4.sparks(ImageDraw.Draw(img), MID, 840, dt, 240, 8, 0.45)


def sc_crit(img, S, t, f):
    """Критик говорит: «Не ошибись! Тренер смотрит!» Левая половина яркая, облачко растёт и трясётся,
    Малой слева сжался. Игрок справа в тени."""
    T = S['T']
    dt, dq, dq2 = t - T['crit'], t - T['quote'], t - T['quote2']
    grow = 0.8 + 0.1 * smooth(dt / 0.3) + (0.12 * min(1.1, K.spring(dq, 9, 15)) if dq >= 0 else 0)
    emo = 'norm' if dq < 0 else ('strah' if dq2 < 0.25 else 'podvel')
    _halves(img, S, t, f, emo, 'norm', rdim=0.35, cloud=(LX, 660, grow), ldy=hop(dq, 0.22, 16) + hop(dq2, 0.22, 16),
            jit=3 if dq < 0 else 7)


def sc_play(img, S, t, f):
    """Игрок делает: он всё умеет. Правая половина яркая: Малой в профиль, собран. Критик слева в тени."""
    T = S['T']
    dt, dc = t - T['play'], t - T['can']
    _halves(img, S, t, f, 'norm', 'reshimost' if dc < 0.15 else 'radost', ldim=0.35, rdy=hop(dt, 0.24, 26) + hop(dc, 0.24, 20),
            cloud=(LX, 656, 0.6), jit=2)
    d = ImageDraw.Draw(img)
    V4.sparks(d, RX, 820, dt, 230, 8, 0.45)
    if dc >= 0:
        for k in range(5):
            if int(t * 6 + k) % 3:
                K.sparkle(d, int(590 + (k * 97) % 330), int(640 + (k * 53) % 150), 6, K.WHITE if k % 2 else K.YELLOW)


def sc_late(img, S, t, f):
    """Критик лезет в игру, и ты опаздываешь. Облачко переползает через черту и садится игроку на шлем.
    На «опаздываешь» игрок сник, правая половина краснеет."""
    T = S['T']
    dt, d2 = t - T['late'], t - T['late2']
    k = smooth(dt / max(0.5, T['late2'] - T['late'] - 0.1))
    cx = LX + (RX - 40 - LX) * k
    cy = 656 - int(30 * math.sin(math.pi * k))
    emo = 'reshimost' if k < 0.6 else ('strah' if d2 < 0.2 else 'podvel')
    bg(img, t, 'calm' if d2 < 0 else 'boo', drift=(t - T['two']) * 8)
    if d2 >= 0:
        V4.red_wash(img, t, RX, TOP, LEDGE, 0.30)
    dimmer(img, 0, MID, 0.5 * k)
    bust(img, t, f, '34', 'hitrost' if k > 0.5 else 'norm', 6, LX, dim=1 - 0.4 * k, x1=MID - 6)
    bust(img, t, f, 'profil', emo, 6, RX, dy=(int(10 * smooth(d2 / 0.3)) if d2 >= 0 else 0), x0=MID + 6,
         anim=pl_anim('snik', d2))                          # v7: голова никнет, слеза появляется (анимация PixelLab)
    divider(img, t, 9.0)
    critic(img, t, f, cx, cy, 0.8 + 0.1 * k, S['TX']['bla'], jit=(5 if (f // 3) % 2 else -5))


def _fly(S, t):
    """Полёт облачка с шлема на трибуну: место, размер, долетело ли."""
    T = S['T']
    dt = t - T['send'] - 0.25
    k = smooth(dt / 0.7)
    x0, y0 = 740, 660
    cx = x0 + (STAND[0] - x0) * k
    cy = y0 + (STAND[1] - y0) * k - int(60 * math.sin(math.pi * k))
    return cx, cy, 0.8, k


def sc_send(img, S, t, f):
    """Отправь его на трибуну: пусть смотрит и записывает. Черты больше нет, кадр общий. Дед показывает
    пальцем на трибуну, облачко отрывается от шлема, летит через лёд и садится в ряд. Там достаёт блокнот."""
    T = S['T']
    dt = t - T['send']
    bg(img, t, 'calm', drift=dt * 10)
    cx, cy, s, k = _fly(S, t)
    nd = t - T['note']
    if k >= 1.0:                                            # сел на трибуну: до героев, он далеко
        critic(img, t, f, cx, cy + int(3 * math.sin(t * 5)), s, S['TX']['bla'], note_dt=nd if nd >= 0 else None)
    dtop = HEAD_Y + int(18 * (1 - ease_out(dt / 0.16)))
    if DED_K:                                               # v8: палец вверх, две фазы, как ded_palec_1/2 в v1
        ded_k(img, S, t, f, 'palec', 'strog', cx=DED_X - 10, top=dtop + 14)
    elif DED_PL:                                            # v7: жест вернулся, палец вверх, две фазы
        ded_pl(img, S, t, f, 'palec', 'strog', cx=DED_X - 10, top=dtop)
    elif DED_V3:                                            # без руки: строгое «нет», говорит ртом
        put(img, ded_v3_fig('sit', 'net', rot(S, t)), PX2, DED_X - 10, dtop + (0 if (f // 12) % 2 else PX2 // 2))
    elif DED_HI:                                            # без руки: строгое «нет», пока говорит, качает головой
        sh = (2 if int(t * 5) % 2 else -2) if speaking(S, t) else 0
        ded_hi(img, f, 'sit', 'net_big_hires_v2', cx=DED_X - 10, top=dtop, dx=sh)
    else:
        ded_lib(img, S, t, f, ['ded_palec_1', 'ded_palec_2'], fps=5, cx=DED_X - 10, top=dtop)
    emo = 'udivlenie' if k < 1.0 and dt > 0.25 else ('norm' if dt <= 0.25 else 'hitrost')
    bust(img, t, f, '34', emo, 7, 790, dy=hop(dt - 0.25, 0.24, 18))
    if k < 1.0:                                             # в полёте: поверх героев
        critic(img, t, f, cx, cy, s, S['TX']['bla'], jit=(4 if (f // 3) % 2 else -4))
    else:
        V4.sparks(ImageDraw.Draw(img), STAND[0], STAND[1], dt - 0.95, 120, 6, 0.4)


def sc_later(img, S, t, f):
    """Разберёте на тренировке. Критик на трибуне пишет. Дед с блокнотом кивает, Малой спокоен, моргает."""
    T = S['T']
    dt = t - T['later']
    bg(img, t, 'calm', drift=(t - T['send']) * 10)
    critic(img, t, f, STAND[0], STAND[1] + int(3 * math.sin(t * 5)), 0.8, S['TX']['bla'], note_dt=t - T['note'])
    if DED_K:                                               # как в v1: говорит и через раз опускает взгляд в блокнот
        ded_k(img, S, t, f, 'note', 'norm' if (f // 6) % 2 else 'vniz', cx=DED_X - 10)
    elif DED_PL:
        ded_pl(img, S, t, f, 'note', 'norm' if (f // 6) % 2 else 'vniz', cx=DED_X - 10)
    elif DED_V3:                                            # как в v1: говорит и через раз опускает взгляд в блокнот
        if (f // 6) % 2:
            ded_v3(img, S, t, f, 'note', 'norm', cx=DED_X - 10)
        else:
            ded_v3(img, S, t, f, 'ded_bloknot_pishet', 'norm_vniz', cx=DED_X - 10)
    elif DED_HI:
        ded_hi(img, f, 'note' if (f // 6) % 2 else 'ded_bloknot_pishet', 'norm_big_hires', cx=DED_X - 10)
    elif (f // 6) % 2:
        ded(img, S, t, f, 'note', 'norm', cx=DED_X - 10)
    else:
        put(img, V7.lib('ded_bloknot_pishet'), PX2, DED_X - 10, HEAD_Y + (0 if (f // 12) % 2 else PX2 // 2))
    bust(img, t, f, '34', 'norm' if dt < 0.7 else 'sobran', 7, 790, anim=pl_anim('kivok', dt - 0.7))   # v7: кивок


def sc_trust(img, S, t, f):
    """А игроку доверь играть и ищи свободный лёд. Малой повернулся в профиль: смотрит на лёд. На схеме
    загорается свободное место, он уходит туда, пас доходит. Критик на трибуне мелко, пишет."""
    T = S['T']
    dt, df = t - T['trust'], t - T['find']
    bg(img, t, 'calm' if df < 1.3 else 'cheer', drift=dt * 14)
    critic(img, t, f, 704, 650 + int(3 * math.sin(t * 5)), 0.6, S['TX']['bla'], note_dt=t - T['note'])
    turn = pl_anim('povorot', dt - 0.04)
    if PL and dt < 0.04 + 9 * 0.045:                        # v7: голова поворачивается в профиль (анимация PixelLab)
        bust(img, t, f, '34', 'sobran', 7, 268 - int(18 * clamp((dt - 0.04) / 0.4)), anim=turn)
    elif dt < 0.14:
        bust(img, t, f, '34', 'sobran', 7, 268)
    else:
        emo = 'reshimost' if df < 1.35 else 'radost'
        bust(img, t, f, 'profil', emo, 7, 250, dy=hop(dt - 0.14, 0.22, 16) + hop(df - 1.35, 0.24, 20))
    if df >= -0.05:
        k = min(1.04, K.spring(df + 0.05, 9, 14))
        x0 = 486 + int((1 - k) * 640)
        ice_page(img, S, t, f, x0, 716, x0 + 436, 1142, df - 0.15)


def sc_card(img, S, t, f):
    """Шпаргалка v7. С новыми лицами Дед без пальца: усмешка, один раз подмигивает."""
    if not (DED_HI or DED_V3 or DED_PL or DED_K):
        return V7.card(img, S, t, f)
    dt = t - S['T']['card']
    keep = V7.ded_lib
    if DED_K:                                               # v8: палец, усмешка, один раз подмигивает
        V7.ded_lib = lambda im, S_, t_, f_, frames, fps=6, cx=DED_X, px=PX2, top=HEAD_Y, always=False: ded_k(
            im, S_, t_, f_, 'palec', 'podmig' if 0.9 <= dt < 1.5 else 'smirk', cx=cx + 6, px=9, top=top + 34, fps=fps)
        try:
            return V7.card(img, S, t, f)
        finally:
            V7.ded_lib = keep
    if DED_PL:                                              # v7: палец, усмешка, один раз подмигивает
        V7.ded_lib = lambda im, S_, t_, f_, frames, fps=6, cx=DED_X, px=PX2, top=HEAD_Y, always=False: ded_pl(
            im, S_, t_, f_, 'palec', 'podmig' if 0.9 <= dt < 1.5 else 'smirk', cx=cx, px=6, top=top, fps=fps)
        try:
            return V7.card(img, S, t, f)
        finally:
            V7.ded_lib = keep
    if DED_V3:
        V7.ded_lib = lambda im, S_, t_, f_, frames, fps=6, cx=DED_X, px=PX2, top=HEAD_Y, always=False: ded_v3(
            im, S_, t_, f_, 'sit', 'podmig' if 0.9 <= dt < 1.5 else 'smirk', cx=cx, px=px, top=top)
        try:
            return V7.card(img, S, t, f)
        finally:
            V7.ded_lib = keep
    V7.ded_lib = lambda im, S_, t_, f_, frames, fps=6, cx=DED_X, px=PX2, top=HEAD_Y, always=False: ded_hi(
        im, f_, 'sit', 'podmig_big_hires' if 0.9 <= dt < 1.5 else 'smirk_big_hires', cx=cx, px=px, top=top)
    try:
        return V7.card(img, S, t, f)
    finally:
        V7.ded_lib = keep


SHOTS = [('q', sc_q), ('two', sc_two), ('split', sc_split), ('crit', sc_crit), ('play', sc_play), ('late', sc_late),
         ('send', sc_send), ('later', sc_later), ('trust', sc_trust), ('card', sc_card)]


def marks(spec, lang, clock):
    T = {k: clock.at(v, lang) for k, v in spec['marks'].items()}
    T['q'] = 0.0
    return T


def frame(spec, lang, L, clock, timing, t, f):
    """Кадр без субтитров, рамки и кинескопа (их кладёт build_tryuk). Возвращает (картинка, это_финал)."""
    global OLD, DED_HI, DED_V3, FACES_DIR, PL, DED_PL, SH19, DED_K
    OLD = {'old': True, 'old_face': 'face', 'hires': 'hires'}.get(spec.get('maloy'), False)
    FACES_DIR = {'nash_stil': FACES_NASH, 'staroe': FACES_STAR, 'staroe2': FACES_STAR2,
                 'pixellab': FACES_PL, 'shlem_19dec': FACES_SH19}.get(spec.get('maloy'), FACES)
    PL = spec.get('maloy') == 'pixellab'
    DED_PL = spec.get('ded') == 'pixellab'
    SH19 = spec.get('maloy') == 'shlem_19dec'
    DED_K = spec.get('ded') == 'kontur'
    DED_HI = spec.get('ded') == 'hires'
    DED_V3 = spec.get('ded') == 'v3_rot'
    T = marks(spec, lang, clock)
    T['outro'] = timing.get('outro_at', 1e9)
    S = {'T': T, 'TX': spec['text'][lang], 'lang': lang, 'L': L, 'timing': timing}
    img = Image.new('RGB', (W, H), K.BG)
    if t >= T['outro']:
        V7.outro(img, S, t, f)
        return img, 'outro'
    cur = SHOTS[0]
    for sh in SHOTS:
        if T[sh[0]] <= t + 1e-6:
            cur = sh
    cur[1](img, S, t, f)
    final = t >= T['card']
    near_board(img, 0.84 if final else 1.0)
    header(img, S, t, f)
    return img, final
