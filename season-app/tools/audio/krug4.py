# -*- coding: utf-8 -*-
"""Музыка игры, круг 4 (18 декабря 2026, вечер): по решениям владельца из audio-draft/music-krug3-18dec/pravka.md.
match-organ-1-v3: начало без мелодии темы. Вместо темы (такты 5-12) своя кричалка органа в ритме заводилки, по ступеням вниз за басом темы.
                  Всё остальное (заводилка, разгон, тема полным органом в середине, сбивка на трибунах, выход) как в v2.
match-rok-1-v3:   новый трек без мелодии темы. 144, ля минор, «галоп». Бас темы ля-соль-фа-ми вдвое чаще (аккорд на такт), свой запев и свой припев.
menu-fon-final:   та же запись menu-8t-v2, только тише (около -23,5 LUFS) и со сшитым стыком: первые 60 мс петли плавно выходят
                  из продолжения записи (такт 9), конец не уводится в ноль. Ничего не добавлено, сжатия нет.
dvor-den-final = dvor-azart-v2, dvor-vecher-final = dvor-den (копии, оригиналы не тронуты).
python3 krug4.py [id ...]      черновой прогон: KRUG3_DRAFT=папка"""
import os, sys, shutil, subprocess, numpy as np, soundfile as sf, pyloudnorm
from scipy.signal import resample_poly
import krug3_lib as L
import krug3_match as M
import krug3_pravka as PR
from krug3_lib import Song, P1, P2, TH, ph, chord, fold, filt, lvl, dia, harmo, A4, E4, C5, B4, G4, F4, F5, D5, E5, Gs4
from krug3_match import drum, rock_mix, pw, claps, stomps, organ_mix, LK
HERE = os.path.dirname(os.path.abspath(__file__)); K3 = os.path.join(HERE, '..', '..', 'audio-draft', 'music-krug3-18dec')
K3V = '/home/user/champs-edge-files/Музыка/Музыка игры, круг 3, правка (18.12.2026 15-16)'
L.VAULT = os.environ.get('KRUG4_VAULT') or '/home/user/champs-edge-files/Музыка/Музыка игры, круг 4 (18.12.2026 22-27)'
if not L.DRAFT: L.OUT = os.path.join(HERE, '..', '..', 'audio-draft', 'music-krug4-18dec'); L.RAW = os.path.join(L.OUT, 'raw')
SR = L.SR; G5 = 79

# ---------- орган 1, v3 ----------
# Кричалка органа вместо темы: ритм заводилки («та-та-та, таа-та, таа»), начинается с квинты, а не с тоники; каждые два такта на ступень ниже (Am, G), потом подъём (F) и спуск (Em)
OX = [(0, .45, E5), (.5, .45, E5), (1, .45, C5), (1.5, .9, E5), (2.5, .45, D5), (3, .9, C5), (4, .45, A4), (4.5, .45, C5), (5, .45, E5), (5.5, .9, C5), (6.5, .45, D5), (7, .9, E5)]
ONEW = OX + [(8 + s, d, dia(n, -1)) for s, d, n in OX] + \
       [(16, .45, A4), (16.5, .45, C5), (17, .45, F5), (17.5, .9, D5), (18.5, .45, C5), (19, .9, A4), (20, .45, C5), (20.5, .45, D5), (21, .45, E5), (21.5, .9, F5), (22.5, .45, E5), (23, .9, C5),
        (24, .45, B4), (24.5, .45, B4), (25, .45, G4), (25.5, .9, B4), (26.5, .45, A4), (27, .9, G4), (28, .45, E4), (28.5, .45, G4), (29, .45, B4), (29.5, .9, E5), (30.5, .45, D5), (31, .9, B4)]
def organ1v3():
    S = Song('match-organ-1-v3', 140, 32, seed=51)
    prog = [(0, 'm'), (0, 'm'), (-2, 'M'), (-2, 'M')] + TH + [(-4, 'M'), (-2, 'M'), (-5, 'M'), (-5, 'M')] + TH + [(0, 'm')] * 4 + [(0, 'm'), (-2, 'M'), (-4, 'M'), (-5, 'M')]
    lk = lambda at, st, v=100: [(at + s, d, dia(n, st), v) for s, d, n in LK]
    rh = lk(0, 0) + lk(8, -1) + [(16 + s, d, n, 102 if s % 4 in (0, 1.5) else 94) for s, d, n in ONEW] + PR.rit(P2, 64, 104)
    rh += [(60 + s, d, n, 104) for s, d, n in [(0, .45, E4), (.5, .45, Gs4), (1, .45, B4), (1.5, .45, D5), (2, 1.9, E5)]]
    rh += [(110 + i * .25, .25, 61 + i, 70 + 4 * i) for i in range(8)]
    rh += lk(112, 0, 104) + lk(116, -1, 104) + lk(120, -2, 104) + [(124 + s, d, n, 106) for s, d, n in [(0, .4, E4), (.5, .4, E4), (1, .4, E4), (1.5, .9, Gs4), (2.5, .4, B4), (3, .9, Gs4)]]
    lh, ped, st, cl, dr = [], [], [], [], []
    bounce = lambda b, r: [(b + i * .5, .42, r - 12 + (12 if i % 2 else 0), 100 if i % 2 == 0 else 82) for i in range(8)]
    for bar, (o, q) in enumerate(prog):
        b = bar * 4; r = 45 + o; c = chord(57 + o, q)
        if bar < 4:
            ped += bounce(b, r); dr += [(b + i, .2, 36, 110) for i in range(4)] + [(b + i + .5, .1, 42, 56) for i in range(4)]
            if bar % 2 == 0: lh += [(b + t, .3, n, 96) for t in (0, 1.5, 3) for n in c]
            else: cl += [(b + t, v) for t, v in ((0, .9), (1, .9), (2, 1), (2.5, .9), (3, 1))]; dr += [(b + 1, .2, 38, 96), (b + 3, .2, 38, 100)]
            if bar == 3: dr += [(b + 3 + i * .25, .2, 38, 80 + 8 * i) for i in range(4)]
        elif bar < 12 or 16 <= bar < 24:
            big = bar >= 16; last = bar in (11, 23)
            lh += [(b + t, 0.24, n, 96 if t % 1 else 100) for t in ((.5, 1.5, 2.5, 3.5) if not last else (.5, 1.5, 2, 2.5, 3, 3.5)) for n in c]
            ped += bounce(b, r)
            if big: rh += [(64 + s, d - .06, fold(n2, n - 9), 72) for s, d, n in P2 if d >= 1.5 and int((64 + s) // 4) == bar for n2 in c[:2]]
            drum(dr, b, 'chorus' if big else 'punk', 'snare8' if bar in (7, 19) else ('toms' if last else None), crash=bar % 2 == 0 if big else bar % 4 == 0)
            st += [(b, 1), (b + .5, .9), (b + 2, 1), (b + 2.5, .9)]; cl += [(b + 1, 1), (b + 3, 1)] + ([(b + 2.5, .8), (b + 3.5, .9)] if big and bar % 2 else [])
        elif bar < 16:
            k = bar - 12
            if k < 3: lh += [(b + i * .5, .3, n + (12 if k == 2 else 0), 84 + 4 * k + (6 if i % 2 == 0 else 0)) for i in range(8) for n in c]
            else: lh += [(b, .4, n, 100) for n in c] + [(b + 2, 1.9, n, 104) for n in c]
            ped += [(b + i * .5, .42, r - 12, 96) for i in range(8)]; drum(dr, b, None, 'build' if k < 3 else 'roll')
            cl += [(b + i, .8) for i in range(4)] if k == 0 else ([(b + i * .5, .75 + .03 * i) for i in range(8)] if k < 3 else [(b + i * .25, .5 + .035 * i) for i in range(16)])
        elif bar < 28:
            st += [(b, 1.5), (b + .5, 1.4), (b + 2, 1.5), (b + 2.5, 1.4)]; cl += [(b + 1, 1.5), (b + 3, 1.5)]; dr += [(b + t, .2, 36, 114) for t in (0, .5, 2, 2.5)]
            if bar >= 26: ped += bounce(b, r); cl += [(b + 1.5, 1.1), (b + 3.5, 1.2)]
            if bar == 27: dr += [(b + 2 + i * .25, .2, 38, 64 + 7 * i) for i in range(8)]
        else:
            lh += [(b + t, .3, n, 98) for t in (0, 1.5, 3) for n in c]; ped += bounce(b, r)
            drum(dr, b, 'chorus', 'toms' if bar == 31 else None, crash=True); cl += [(b + 1, 1), (b + 3, 1)]; st += [(b, 1), (b + 2, 1)]
    d_ = filt(S.fs('barabany', dr, drums=True, human=(3, 4)), 'lp', 6500)
    return organ_mix(S, rh, lh, ped, [lvl(d_, -2), lvl(stomps(S, st), -9), lvl(claps(S, cl), -4)], ped_db=-3.5, room=(1.2, 0.12))

# ---------- рок 1, v3 ----------
M.BEAT['gal'] = [(0, 36, 114), (1.75, 36, 88), (2, 36, 110), (3.75, 36, 86), (1, 38, 112), (3, 38, 114)] + M.H8      # «галоп»: бочка с подскоком перед сильной долей
AND = [(0, 'm'), (-2, 'M'), (-4, 'M'), (-5, 'M')]                                              # Am G F E: бас темы, но аккорд на такт (в теме на два)
CHP = [(-4, 'M'), (3, 'M'), (-2, 'M'), (0, 'm'), (-4, 'M'), (3, 'M'), (-5, 'M'), (-5, 'M')]    # припев: F C G Am F C E E
IR = [(0, 0, 3, 0, 5, 0, 7, 10), (0, 0, 3, 0, 5, 7, 5, 3)]                                     # рифф баса (ля-ля-до-ля-ре-ля-ми-соль), два такта
HK = [(0, .5, E4), (.5, .5, G4), (1, 1.5, A4), (2.5, .5, G4), (3, .5, A4), (3.5, .5, C5), (4, 1.5, D5), (5.5, .5, E5), (6, 1, D5), (7, 1, B4),          # запев: фраза вверх по пентатонике
      (8, .5, F4), (8.5, .5, A4), (9, 1.5, C5), (10.5, .5, A4), (11, .5, C5), (11.5, .5, D5)]
HK1 = HK + [(12, 1.5, E5), (13.5, .5, D5), (14, 2, B4)]; HK2 = HK + [(12, 1, E5), (13, .5, D5), (13.5, .5, B4), (14, 2, Gs4)]
CHL = [(0, .5, A4), (.5, 1, C5), (1.5, 2.4, F5), (4, .5, G4), (4.5, 1, C5), (5.5, 2.4, E5), (8, .5, G4), (8.5, 1, B4), (9.5, 1.5, D5), (11, 1, E5), (12, 2.5, C5), (14.5, .5, A4), (15, 1, C5),   # припев: скачки вверх с затактом
       (16, .5, A4), (16.5, 1, C5), (17.5, 2.4, F5), (20, .5, E5), (20.5, 1, G5), (21.5, 2.4, E5), (24, .5, E5), (24.5, 1, D5), (25.5, 2.4, B4), (28, 1, Gs4), (29, 1, B4), (30, 2, E5)]
def rok1v3():
    S = Song('match-rok-1-v3', 144, 32, seed=61); prog = [(0, 'm')] * 4 + AND * 2 + CHP + [(0, 'm')] * 4 + AND * 2
    lead1 = ph(HK1, 16, 0, 108, gap=.04) + ph(HK2, 32, 0, 108, gap=.04)                       # запев: одна гитара
    lead = ph(CHL, 48, 0, 110, gap=.04) + ph(HK1, 96, 0, 112, gap=.04) + ph(HK2[:-4], 112, 0, 112, gap=.04)
    lead += [(124 + s, d, n, 112) for s, d, n in [(0, .45, E4), (.5, .45, Gs4), (1, .45, B4), (1.5, .45, D5), (2, .45, E5), (2.5, .45, D5), (3, .45, B4), (3.5, .45, Gs4)]]   # выход: пробежка по доминанте
    harm = harmo(CHL, 48, prog, 0, 98, gap=.04, sel=lambda s, d: d >= 1) + harmo(HK1, 96, prog, 0, 98, gap=.04, sel=lambda s, d: d >= 1) + harmo(HK2[:-4], 112, prog, 0, 98, gap=.04, sel=lambda s, d: d >= 1)
    chug, hit, bass, dr, cl = [], [], [], [], []
    def gallop(b, r, skip0=True, v=0):
        o = []
        for i in range(4):
            for t, vel in ((0, 98), (.5, 82), (.75, 90)):
                if skip0 and i == 0 and t == 0: continue
                o += [(b + i + t, .2 if t else .3, r, vel + v), (b + i + t, .2 if t else .3, r + 7, vel + v - 6)]
        return o
    for bar, (o, q) in enumerate(prog):
        b = bar * 4; r = fold(45 + o, 38); rb = fold(r - 12, 28)
        if bar < 4 or 20 <= bar < 24:                                                        # вступление и сбивка: рифф баса
            k = bar - (0 if bar < 4 else 20); riff = [(b + i * .5, .46, 33 + IR[bar % 2][i], 108 if i % 2 == 0 else 96) for i in range(8)]; bass += riff
            if bar < 4:
                drum(dr, b, 'toms' if k < 3 else None, None if k < 3 else 'build', crash=k in (0, 2))
                if k < 2: hit += pw(b, r, 3.8, 104)                                           # аккорд звенит над томами
                if k >= 2: hit += [(s, d, n + 12, v - 4) for s, d, n, v in riff] + [(s, d, n + 24, v - 14) for s, d, n, v in riff]      # гитары подхватывают рифф в унисон
            else:
                dr += [(b + i, .2, 36, 112) for i in range(4)] + [(b + i * .5, .1, 42, 60 if i % 2 == 0 else 44) for i in range(8)]
                cl += [(b + 1, 1), (b + 3, 1)] if k < 2 else ([(b + i, .9) for i in range(4)] if k == 2 else [(b + i * .5, .6 + .05 * i) for i in range(8)])
                if k >= 2: chug += [(s, .3, n + 12, 62 + 14 * (k - 2) + 2 * i) for i, (s, d, n, v) in enumerate(riff)]                  # гитары подкрадываются
                if k == 3: dr += [(b + i * .25, .2, 38, 50 + int(4.2 * i)) for i in range(16)]
        elif bar < 12 or bar >= 24:                                                          # запев и финал: галоп
            fin = bar >= 24
            hit += pw(b, r, .45, 110); chug += gallop(b, r, v=4 if fin else 0)
            if fin: hit += pw(b + 2.5, r, .45, 100)
            bass += [(b + i * .5, .46, rb + (12 if i == 7 and bar % 2 else 0), 106 if i % 2 == 0 else 92) for i in range(8)]
            drum(dr, b, 'gal', 'toms' if bar in (11, 31) else ('snare8' if bar == 27 else None), crash=bar % 4 == 0 if not fin else bar % 2 == 0)
        else:                                                                                # припев: аккорды с затактами
            for t, d, v in ((0, 1.4, 108), (1.5, .9, 104), (2.5, .9, 98), (3.5, .45, 100)): hit += pw(b + t, r, d, v)
            bass += [(b + i * .5, .46, rb, 108 if i in (0, 3, 5, 7) else 92) for i in range(8)]
            drum(dr, b, 'chorus', 'snare8' if bar in (15, 19) else None, crash=bar % 2 == 0)
    return rock_mix(S, lead, lead1, harm, chug, hit, bass, dr, extra=lvl(claps(S, cl), -7), r_db=-6.5, r_gain=(9, 10), lead_gain=15)

# ---------- меню: тихий фон ----------
def menu_fon(lufs=-23.5):
    """Берётся мастер menu-8t-v2 (без сжатия) как есть. Стык: начало записи шло из тишины (первые 20-30 мс тише, чем на остальных границах тактов),
    а конец уводился в ноль. Здесь конец возвращён (как в записи), а первые 60 мс петли плавно выходят из продолжения записи (начало такта 9)."""
    fl, sr = sf.read(os.path.join(K3V, 'mastera', 'menu-8t-v2.flac')); assert sr == SR; n = len(fl)
    tmp = os.path.join(L.RAW, '_hero.wav'); os.makedirs(L.RAW, exist_ok=True)
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(L.TEMA, 'hero-1.mp3'), '-ar', str(SR), tmp]); h, _ = sf.read(tmp); os.remove(tmp)
    a = int(round(0.028 * SR)); src = h[a:a + n]
    s0, s1 = n - int(.4 * SR), n - int(.02 * SR); g = float((fl[s0:s1] * src[s0:s1]).sum() / (src[s0:s1] ** 2).sum())           # ручка громкости v2 в конце петли
    err = float(np.sqrt(((fl[s0:s1] - g * src[s0:s1]) ** 2).mean() / (fl[s0:s1] ** 2).mean())); assert err < 0.05, err
    out = fl.copy(); x6 = int(0.02 * SR); out[-x6:] = src[-x6:] * g                                                             # конец как в записи, без ухода в ноль
    x0 = int(0.015 * SR); x = int(0.060 * SR); w = np.concatenate([np.zeros(x0), 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, x - x0))])[:, None]   # первые 15 мс целиком продолжение (там запись ещё только разгоняется из тишины)
    out[:x] = h[a + n:a + n + x] * g * (1 - w) + fl[:x] * w                                                                     # начало выходит из продолжения записи
    print('menu: усиление конца %.3f, расхождение с записью %.4f' % (g, err))
    return out * L.db(lufs + 19.0)
def finalize_quiet(out, fid, lufs, kbps=192):
    """Как L.finalize, но без ограничителя пиков (запас большой): только громкость по готовому mp3."""
    dst = os.path.join(L.OUT, fid + '.mp3'); assert L.DRAFT or not os.path.exists(dst), 'не перезаписывать ' + dst
    m = pyloudnorm.Meter(SR); wav = os.path.join(L.RAW, '_' + fid + '.wav'); tmp = os.path.join(L.RAW, '_' + fid + '_d.wav')
    for i in range(3):
        assert np.abs(resample_poly(out, 4, 1, axis=0)).max() < L.db(-3)
        sf.write(wav, out, SR, subtype='PCM_24')
        subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-c:a', 'libmp3lame', '-b:a', '%dk' % kbps, dst])
        subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', dst, tmp]); q, _ = sf.read(tmp); os.remove(tmp); assert len(q) == len(out), (len(q), len(out))
        out = out * L.db(lufs - m.integrated_loudness(q))
    if not L.DRAFT:
        fl = os.path.join(L.RAW, fid + '.flac'); subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', wav, fl]); L.vault(fl, 'mastera'); os.remove(fl); L.vault(dst)
    os.remove(wav); print('ok', fid, round(len(out) / SR, 3), 'c', kbps, 'кбит/с', os.path.getsize(dst) // 1024, 'КБ', flush=True)

def kopii():
    for src, dst in ((os.path.join(K3, 'dvor-azart-v2.mp3'), 'dvor-den-final.mp3'), (os.path.join(K3, 'dvor-den.mp3'), 'dvor-vecher-final.mp3')):
        t = os.path.join(L.OUT, dst); assert L.DRAFT or not os.path.exists(t), 'не перезаписывать ' + t
        shutil.copyfile(src, t); print('копия', os.path.basename(src), '->', dst, flush=True)
        if not L.DRAFT: L.vault(t)

REC = {'match-organ-1-v3': organ1v3, 'match-rok-1-v3': rok1v3}
if __name__ == '__main__':
    os.makedirs(L.RAW, exist_ok=True)
    for fid in (sys.argv[1:] or list(REC) + ['menu-fon-final', 'kopii']):
        if fid == 'menu-fon-final': finalize_quiet(menu_fon(), fid, -23.5)
        elif fid == 'kopii': kopii()
        else: L.finalize(REC[fid](), fid, lufs=-18.0)
