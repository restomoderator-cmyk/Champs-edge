#!/usr/bin/env python3
"""Сборка короткого вертикального ролика «Трюки от Деда» / "Gramps' Tricks" (RU и EN) по описанию JSON.

    python3 build_tryuk.py primery/tryuk-2-uverennost.json --out ПАПКА [--lang ru,en] [--no-tts] [--no-stt]
                           [--preview 0,3,10] [--music файл.wav|none]

Порядок как в главном промпте: сначала голос (озвучка, распознавание, файл времени), потом кадры по меткам слов.
Формат описания: README.md рядом. Ничего не перезаписывает: каждый ролик пишется новым файлом с датой и временем.
"""
import os, sys, json, re, math, argparse, subprocess, datetime, shutil
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw
import kadry as K
import golos as G
import muzyka as M

FPS = 30
KART = os.path.join(K.APP, 'docs', 'serial', 'zvuk', 'firmennyi-kartridzh.mp3')
KART_LEN = 1.18          # от щелчка до конца ролика
CRT_AT = 0.65            # выключение кинескопа через столько после начала щелчка
CRT_FRAMES = 14
DEFAULTS = {
    'ru': {'tag': 'ТРЮК ОТ ДЕДА', 'tag_final': 'ТРЮКИ ОТ ДЕДА', 'speaker': 'ДЕД', 'handle': '@edgechamps_ru', 'tempo': 0.96},
    'en': {'tag': "GRAMPS' TRICK", 'tag_final': "GRAMPS' TRICKS", 'speaker': 'GRAMPS', 'handle': '@edgechamps', 'tempo': 1.0},
}


# ---------------------------------------------------------------- время
class Clock:
    def __init__(self, timing):
        self.t = timing
        self.ph = {p['id']: p for p in timing['phrases']}

    def at(self, ref, lang):
        if isinstance(ref, dict):
            ref = ref.get(lang, ref.get('all'))
        if ref is None:
            return None
        if isinstance(ref, (int, float)):
            return float(ref)
        m = re.match(r'^\s*([a-z]\w*)(?:\.w(\d+))?(\.end)?\s*([+-]\s*[\d.]+)?\s*$', ref)
        if not m:
            raise ValueError('не понял метку ' + ref)
        name, wi, end, off = m.groups()
        off = float(off.replace(' ', '')) if off else 0.0
        if name == 'end':
            return self.t['end'] + off
        if name == 'final':
            name = self.t['final_id']
        p = self.ph[name]
        if wi:
            w = p['words'][int(wi) - 1]
            return (w['end'] if end else w['start']) + off
        return (p['end'] if end else p['start']) + off


def chunks_of(say):
    """Строки субтитров: фраза делится знаком «/». Возвращает списки слов."""
    s = re.sub(r'\[[^\]]*\]', ' ', say)
    return [c.split() for c in s.split('/') if c.split()]


# ---------------------------------------------------------------- кадр
def ease(k):
    return 1 - (1 - k) ** 3


def talking(timing, t, phrase_ids=None):
    for p in timing['phrases']:
        if phrase_ids and p['id'] not in phrase_ids:
            continue
        for w in p['words']:
            if w['start'] <= t <= w['end']:
                return True
    return False


def draw_cast(img, shot, t, t0, lang, clock, timing, f, prev_scene):
    d = ImageDraw.Draw(img)
    floor = shot.get('floor', 184) * K.PX
    for i, c in enumerate(shot.get('cast', [])):
        if 'show' in c and t < clock.at(c['show'], lang):
            continue
        if 'hide' in c and t >= clock.at(c['hide'], lang):
            continue
        if 'extra' in c:
            fig = K.EXTRAS[c['extra']]()
        else:
            mo = False
            if c.get('talk'):
                ids = c.get('talk') if isinstance(c.get('talk'), list) else None
                mo = talking(timing, t, ids) and (f // 4) % 2 == 0
            pose = c['pose']
            if 'pose2' in c and t >= clock.at(c['pose2'][0], lang):
                pose = c['pose2'][1]
            fig = K.figure(c['who'], pose, c.get('face'), mo)
        if c.get('flip'):
            fig = fig.transpose(Image.FLIP_LEFT_RIGHT)
        bb = fig.getbbox()
        x = c['x'] * K.PX
        y = floor - bb[3] * K.PX
        # движение по льду
        mv = c.get('move')
        if mv:
            a, b = clock.at(mv['t0'], lang), clock.at(mv['t1'], lang)
            k = 0 if t <= a else 1 if t >= b else (t - a) / (b - a)
            x = int((c['x'] + (mv['to'] - c['x']) * ease(k)) * K.PX)
            if 0 < k < 1:
                for j in range(3):
                    yy = floor - 30 - j * 26
                    d.rectangle([x - 60 - j * 20, yy, x - 10 - j * 20, yy + 4], fill=(240, 244, 250))
        an = c.get('anim', 'bob')
        if an == 'tremble':
            x += K.PX * (1 if (f // 3) % 2 else -1) // 2 * 2
        elif an == 'bob':
            if ((f + i * 11) // 15) % 2:
                y += K.PX // 2
        if c.get('enter') and t - t0 < 0.33:
            k = ease((t - t0) / 0.33)
            x = int(x - (1 - k) * c.get('enter_dx', 60) * K.PX)
        if t - t0 < 0.1 and c.get('pop'):
            y -= K.PX
        # тень
        d.rectangle([x + 3 * K.PX, floor - K.PX, x + (bb[2] - 3) * K.PX, floor + K.PX], fill=(0, 0, 0) if shot['scene'] == 'bench' else (150, 160, 180))
        big = fig.resize((fig.width * K.PX, fig.height * K.PX), Image.NEAREST)
        st = c.get('stick')
        if st == 'up':
            K.stick(d, x + (bb[0] - 4) * K.PX, floor - 342, 'up')
        img.paste(big, (int(x), int(y)), big)
        if st == 'diag':
            K.stick(d, x + (bb[2] - 6) * K.PX, floor - 170)


def draw_fx(img, shot, t, t0, lang, clock, f):
    d = ImageDraw.Draw(img)
    for fx in shot.get('fx', []):
        if fx['type'] == 'puck':
            a, b = clock.at(fx['t0'], lang), clock.at(fx['t1'], lang)
            if t < a and not fx.get('before'):
                continue
            k = 0 if t <= a else 1 if t >= b else (t - a) / (b - a)
            (x0, y0), (x1, y1) = fx['from'], fx['to']
            x = (x0 + (x1 - x0) * k) * K.PX
            y = (y0 + (y1 - y0) * k) * K.PX
            K.puck(d, int(x), int(y), trail=18 if 0 < k < 1 else 0)
        elif fx['type'] == 'sparkles':
            pts = fx.get('at_px', [[130, 128], [75, 178], [150, 155]])
            for j, (sx, sy) in enumerate(pts):
                ph = (f + j * 13) % 40
                if ph < 22:
                    K.sparkle(d, sx * K.PX, sy * K.PX, 6, K.YELLOW if ph % 8 < 5 else K.WHITE)


def header_state(spec, lang, clock, t):
    st = {'title': None, 'plate': False, 'checks': False, 'final': False}
    for h in spec.get('header', []):
        if clock.at(h['at'], lang) <= t:
            for k in ('title', 'plate', 'checks', 'final'):
                if k in h:
                    st[k] = h[k]
    return st


def draw_header(img, spec, lang, L, clock, t, f):
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, K.W, K.SCENE_TOP - 8], fill=K.BG)
    d.rectangle([0, K.SCENE_TOP - 8, K.W, K.SCENE_TOP], fill=K.SEP)
    st = header_state(spec, lang, clock, t)
    K.draw_tag(d, L['tag_final'] if st['final'] else L['tag'], blink_on=(f // 15) % 2 == 0)
    TX = spec['text'][lang]
    plate = None
    if st['plate']:
        plate = TX['plate'] if st['plate'] is True else TX[st['plate']]
    # содержимое шапки ставится по центру полосы 300-556 (как в трюке 2), но не выше 300
    h = (K.title_h(TX[st['title']]) if st['title'] else 0) + (101 if plate else 0) + (156 if st['checks'] else 0) - 16
    y = max(300, 428 - h // 2)
    if st['title']:
        y = K.draw_title(d, TX[st['title']], y)
    if plate:
        y = K.draw_plate(d, plate, y)
    if st['checks']:
        ck = spec['checks']
        labels = [TX[k] for k in ck['labels']]
        state = []
        for i in range(len(labels)):
            fo = clock.at(ck['focus'][i], lang)
            dn = clock.at(ck['done'][i], lang)
            state.append((fo <= t < dn, t >= dn))
        K.draw_checks(d, labels, state, y)
    return st


def draw_sub(img, spec, lang, L, clock, timing, t, final):
    d = ImageDraw.Draw(img)
    cur = None
    for ph, pt in zip(L['phrases'], timing['phrases']):
        chs = chunks_of(ph['say'])
        wi = 0
        for ch in chs:
            ws = pt['words'][wi:wi + len(ch)]
            st = ws[0]['start'] if ws else pt['start']
            if t >= st - 0.05 or cur is None:
                n = sum(1 for w in ws if w['start'] <= t)
                cur = (ch, n, ph)
            wi += len(ch)
    handle = L['handle'] if final else None
    if t < 1.0 / FPS:
        K.draw_subtitle(d, L['speaker'], [], 0, handle=handle)
        return
    ch, n, ph = cur
    note = None
    if final and ph.get('note'):
        if t >= clock.at(ph['id'] + '.end', lang):
            note = ph['note']
    K.draw_subtitle(d, L['speaker'], ch, n, final=final and ph.get('final', False), note=note, handle=handle)


def frame_at(spec, lang, L, clock, timing, f):
    t = f / FPS
    shots = spec['shots']
    idx = 0
    for i, s in enumerate(shots):
        if clock.at(s['at'], lang) <= t + 1e-6:
            idx = i
    shot = shots[idx]
    t0 = clock.at(shot['at'], lang)
    final = bool(shot.get('final'))
    img = K.background(shot['scene'], shot.get('dim', 0.84 if final else 1.0)).copy()
    draw_fx(img, {'fx': [x for x in shot.get('fx', []) if x.get('behind')], 'scene': shot['scene']}, t, t0, lang, clock, f)
    prev = shots[idx - 1]['scene'] if idx > 0 else None
    draw_cast(img, shot, t, t0, lang, clock, timing, f, prev)
    draw_fx(img, {'fx': [x for x in shot.get('fx', []) if not x.get('behind')], 'scene': shot['scene']}, t, t0, lang, clock, f)
    # смена места: короткая вспышка
    if prev is not None and prev != shot['scene'] and t - t0 < 2.0 / FPS:
        k = 0.55 if t - t0 < 1.0 / FPS else 0.25
        img = Image.blend(img, Image.new('RGB', img.size, (255, 255, 255)), k)
    draw_header(img, spec, lang, L, clock, t, f)
    draw_sub(img, spec, lang, L, clock, timing, t, final)
    d = ImageDraw.Draw(img)
    b = 12
    d.rectangle([0, 0, K.W, b], fill=K.BORDER); d.rectangle([0, K.H - b, K.W, K.H], fill=K.BORDER)
    d.rectangle([0, 0, b, K.H], fill=K.BORDER); d.rectangle([K.W - b, 0, K.W, K.H], fill=K.BORDER)
    # конец: щелчок картриджа и выключение кинескопа
    crt0 = timing['cart_at'] + CRT_AT
    if t >= crt0:
        k = (t - crt0) * FPS / CRT_FRAMES
        img = K.crt_off(img, min(1.0, k))
    return img


# ---------------------------------------------------------------- звук
def loud(path):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', path, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json',
                        '-f', 'null', '-'], capture_output=True, text=True).stderr
    return json.loads(r[r.rindex('{'):r.rindex('}') + 1])


def mix_audio(work, lang, timing, music):
    total = timing['end']
    voice = timing['voice_wav']
    if music == 'none':
        mus = None
    elif music:
        mus = music
    else:
        mus = M.write(os.path.join(work, 'music_%s.wav' % lang), total)
    raw = os.path.join(work, 'mix_raw_%s.wav' % lang)
    ins = ['-i', voice, '-i', KART]
    fl = '[0]apad=whole_dur=%.3f,asplit=2[v][sc];' % total
    fl += '[1]adelay=%d:all=1,volume=1.0[k];' % int(timing['cart_at'] * 1000)
    if mus:
        ins += ['-i', mus]
        # музыка тихо под голосом и приседает, когда Дед говорит
        fl += '[2]atrim=0:%.3f,volume=0.22[m];[m][sc]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=300[md];' % total
        fl += '[v][md][k]amix=inputs=3:normalize=0:duration=first[o]'
    else:
        fl += '[sc]anullsink;[v][k]amix=inputs=2:normalize=0:duration=first[o]'
    G.ff(*(ins + ['-filter_complex', fl, '-map', '[o]', '-ar', '48000', '-ac', '1', '-t', '%.3f' % total, raw]))
    m = loud(raw)
    out = os.path.join(work, 'mix_%s.wav' % lang)
    G.ff('-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=%s:measured_TP=%s:measured_LRA=%s:measured_thresh=%s:'
         'offset=%s:linear=true,alimiter=limit=0.84:level=false,aresample=48000' % (
             m['input_i'], m['input_tp'], m['input_lra'], m['input_thresh'], m['target_offset']),
         '-ac', '2', out)
    return out


# ---------------------------------------------------------------- сборка
def stamp():
    return datetime.datetime.now().strftime('%d.%m.%Y %H-%M')


def free_name(path):
    if not os.path.exists(path):
        return path
    b, e = os.path.splitext(path)
    k = 2
    while os.path.exists('%s (%d)%s' % (b, k, e)):
        k += 1
    return '%s (%d)%s' % (b, k, e)


def build(spec, lang, out_dir, work, allow_tts, allow_stt, music, preview, log=print):
    L = dict(DEFAULTS[lang])
    L.update(spec['langs'][lang])
    os.makedirs(work, exist_ok=True)
    log('[%s] голос' % lang)
    timing = G.assemble(L, work, lang, allow_tts, allow_stt, log)
    fin = [p for p in L['phrases'] if p.get('final')]
    timing['final_id'] = (fin[-1] if fin else L['phrases'][-1])['id']
    timing['cart_at'] = round(timing['voice_end'] + L.get('cart_after', 0.45), 3)
    timing['end'] = round(timing['cart_at'] + KART_LEN, 3)
    json.dump(timing, open(os.path.join(work, 'timing_%s.json' % lang), 'w'), ensure_ascii=False, indent=1)
    for p in timing['phrases']:
        if p['diff']:
            log('  ВНИМАНИЕ %s %s: %s' % (lang, p['id'], '; '.join(p['diff'])))
    clock = Clock(timing)
    nframes = int(round(timing['end'] * FPS))
    if preview is not None:
        outs = []
        for tt in preview:
            fi = min(nframes - 1, int(round(tt * FPS)))
            p = os.path.join(out_dir, 'kadr_%s_%05.2f.png' % (lang, tt))
            frame_at(spec, lang, L, clock, timing, fi).save(p)
            outs.append(p)
        log('  кадры: %s' % ', '.join(outs))
        return None
    log('[%s] кадры: %d (%.2f с)' % (lang, nframes, timing['end']))
    vid = os.path.join(work, 'video_%s.mp4' % lang)
    pr = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (K.W, K.H),
                           '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17',
                           '-pix_fmt', 'yuv420p', vid], stdin=subprocess.PIPE)
    for fi in range(nframes):
        pr.stdin.write(frame_at(spec, lang, L, clock, timing, fi).tobytes())
    pr.stdin.close()
    pr.wait()
    log('[%s] звук' % lang)
    aud = mix_audio(work, lang, timing, music)
    name = spec.get('name', 'tryuk')
    out = free_name(os.path.join(out_dir, '%s %s (%s).mp4' % (name, lang.upper(), stamp())))
    G.ff('-i', vid, '-i', aud, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
         '-shortest', '-movflags', '+faststart', out)
    shutil.copy(os.path.join(work, 'timing_%s.json' % lang), out[:-4] + ' timing.json')
    lm = loud(out)
    log('[%s] готово: %s  (%.2f с, %s LUFS, пик %s dBTP)' % (lang, out, timing['end'], lm['input_i'], lm['input_tp']))
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('spec')
    ap.add_argument('--out', required=True, help='папка для готовых роликов')
    ap.add_argument('--work', help='рабочая папка (голос, кэш распознавания); по умолчанию OUT/work')
    ap.add_argument('--lang', default='ru,en')
    ap.add_argument('--no-tts', action='store_true', help='не озвучивать: фразы без записи идут тишиной')
    ap.add_argument('--no-stt', action='store_true', help='не распознавать: метки слов по длине слов')
    ap.add_argument('--music', help='свой трек (wav/mp3) или none; по умолчанию 8-битная подложка muzyka.py')
    ap.add_argument('--preview', help='только кадры на этих секундах, через запятую')
    ap.add_argument('--fontcheck', action='store_true', help='кадр со всеми буквами шрифтов (проверка «ё» и др.)')
    a = ap.parse_args()
    if a.fontcheck:
        img = Image.new('RGB', (K.W, 700), K.BG)
        d = ImageDraw.Draw(img)
        line = 'ЁЙЩЪЫЭЮЯ ёйщъыэюя 0123456789 ?!:·«»'
        y = 30
        for name, sz in (('ps', 32), ('ps', 24), ('hj', 72), ('hj', 48)):
            for part in (line, "ABCXYZ abcxyz '\"&@_"):
                K.text(d, name, sz, 40, y, part, K.CREAM)
                y += sz + 22
        os.makedirs(a.out, exist_ok=True)
        p = os.path.join(os.path.abspath(a.out), 'shrift-proverka.png')
        img.save(p)
        print(p)
        return
    spec = json.load(open(a.spec, encoding='utf-8'))
    a.out = os.path.abspath(a.out)
    if a.work:
        a.work = os.path.abspath(a.work)
    if a.music and a.music != 'none':
        a.music = os.path.abspath(a.music)
    base = os.path.dirname(os.path.abspath(a.spec))
    os.chdir(base)          # пути к готовым записям в описании считаются от файла описания
    os.makedirs(a.out, exist_ok=True)
    pv = [float(x) for x in a.preview.split(',')] if a.preview else None
    for lang in a.lang.split(','):
        build(spec, lang, a.out, a.work or os.path.join(a.out, 'work'), not a.no_tts, not a.no_stt, a.music, pv)


if __name__ == '__main__':
    main()
