"""Перезапись 11 звуков игры (18.12.2026, решение владельца: без пищалок и высоких частот).
Генерация 3 вариантов на звук в audio-draft/sfx-vybor-v2-18dec/varianty/syroe/.
Звуки: ElevenLabs sound-generation. Мама зовёт: озвучка женским голосом (RU «Домооой!», EN «Come home!»),
даль и эхо добавляются при обработке (sfx_v2_obrabotka.py).
Ключ не нужен: заголовок xi-api-key: placeholder, настоящий подставляет сетевой прокси."""
import os, sys, json, time, requests
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, '..', '..', 'audio-draft', 'sfx-vybor-v2-18dec', 'varianty', 'syroe'))
API = 'https://api.elevenlabs.io/v1'
H = {'xi-api-key': 'placeholder'}
SOFT = " Warm, soft, mid-range, no high-pitched tones, no beeps, no ringing, no hiss."

# (номер, вид, [(запрос, секунд), x3])
SFX = [
 ("02", "shot", [
   ("Hockey wrist shot: short stick swoosh and a solid wooden puck smack, close, single hit." + SOFT, 0.6),
   ("Ice hockey slapshot, heavy wooden stick thwack on a rubber puck, punchy low-mid thump, single hit." + SOFT, 0.6),
   ("Cartoon hockey shot, quick low whoosh ending in a round thick thud, single hit." + SOFT, 0.5)]),
 ("07", "crowd_cheer", [
   ("Small crowd of parents and kids at a youth hockey game cheering 'yay' and clapping after a goal, warm adult voices, no whistling, no screaming.", 2.5),
   ("Friendly small arena crowd happy cheer and applause, mostly adult voices, warm and round, short, no whistles, no shrieks.", 2.5),
   ("Cozy crowd celebration, people shouting 'hooray' together and clapping, muffled from inside a small rink, no whistles.", 2.5)]),
 ("09", "crowd_gasp", [
   ("Small crowd collective low 'ooh!' of surprise at a near miss, adult voices, short, warm, no screaming.", 1.0),
   ("Group of adults at a hockey game gasping 'oooh' together, low and round, short.", 1.0),
   ("Crowd tense 'ohh!' reaction, deep warm voices, quick rise and fall, short, no shrieks.", 1.0)]),
 ("10", "board_hit", [
   ("Hockey puck hitting wooden rink boards, solid hollow wooden thump, short, no glass rattle." + SOFT, 0.5),
   ("Puck banging into the boards of an outdoor wooden rink, dull knock with short wooden resonance, single hit." + SOFT, 0.5),
   ("Body bump against wooden boards, deep muffled thud, single hit, dry." + SOFT, 0.5)]),
 ("11", "ui_tap", [
   ("Single soft muted wooden click, very short, low and dull, like pressing a soft plastic button, dry, no beep.", 0.5),
   ("Quiet dull plastic button press, short low thock, muffled, dry, no beep, no ring.", 0.5),
   ("Tiny soft knock of a fingertip on a wooden table, short low tap, dry.", 0.5)]),
 ("12", "ui_move", [
   ("Soft short cloth swish, gentle low whoosh, muffled, no chime, no sparkle, user interface page change.", 0.5),
   ("Paper card sliding on felt, soft short low swipe, quiet, no chime.", 0.5),
   ("Gentle muffled air whoosh, short and round, low pitched, no sparkle, for a menu transition.", 0.5)]),
 ("14", "level_up", [
   ("Warm short level up jingle, soft wooden marimba playing three rising notes ending on a warm low major chord, mellow, no bells, no high notes.", 1.2),
   ("Cozy retro game level up, soft rounded square-wave in low-middle register, quick rising arpeggio landing on a warm major chord, mellow, no high notes, no sparkle.", 1.2),
   ("Short triumphant soft brass and warm electric piano rising phrase ending on a warm major chord, gentle, no bells, no cymbal.", 1.3)]),
 ("15", "tick", [
   ("Single dull wooden tock, one short muted woodblock knock, low pitch, dry.", 0.5),
   ("One soft low clock tock, short dull wooden tick, dry, no beep.", 0.5),
   ("Single muted knock on a hollow wooden box, short, low, dry.", 0.5)]),
 ("16", "hot_warning", [
   ("Kettle water starting to boil, low warm bubbling and gurgling rising quickly, no whistle, no hiss.", 1.2),
   ("Cartoon pot boiling over, thick low bubbling gurgle with a soft round steam puff, comic, no whistle.", 1.2),
   ("Bubbling thick soup boiling in a pot, warm low blub-blub bubbles, short, no hiss, no whistle.", 1.2)]),
 ("23", "quiz_right", [
   ("Correct answer sound: soft warm marimba playing two rising notes, mid-range, gentle and pleasant, no bells.", 0.7),
   ("Correct answer: warm mellow electric piano major chord, short soft pluck, mid-range, no ring.", 0.7),
   ("Correct answer: two gentle rising felt-mallet vibraphone notes in the middle register, warm, soft, short.", 0.7)]),
]

# Второй заход (варианты v4-v6): у первых трёх удар о борт, переход меню и тик ушли почти целиком ниже 250 Гц
# (на телефоне не слышно), поэтому просим средние частоты прямо.
SFX2 = [
 ("10", "board_hit", [
   ("Hockey puck hitting a wooden board fence, short knock-thud like a fist knocking on a thick wooden door, mid-range, dry, single hit, no glass.", 0.5),
   ("Wooden crate hit with a rubber ball, single short hollow knock, mid frequencies, dry, no rattle.", 0.5),
   ("Retro video game impact, short punchy mid-range thump with a little wooden knock, single hit, no ringing.", 0.5)]),
 ("12", "ui_move", [
   ("Single soft quick page turn of a thick paper book, short papery flip, close, quiet, no chime.", 0.5),
   ("Quick soft swipe of a hand across a cotton shirt, short gentle swish, close microphone, no chime.", 0.5),
   ("Short soft retro game menu slide, gentle filtered noise swoosh in the mid range, quick, no beep, no chime.", 0.5)]),
 ("15", "tick", [
   ("Single knock of a wooden pencil on a wooden desk, one short dry tock, mid-range, no beep.", 0.5),
   ("One short woodblock hit, warm hollow tok, middle pitch, dry, single hit.", 0.5),
   ("Single tongue click cluck sound, one short hollow tok, dry, close.", 0.5)]),
]

# Мама: (имя, голос, язык, текст)
MOM = [
 ("21-ru", "matilda", "XrExE9yKIg1WjnnlVkGX", "ru", "[shouting] Домо-о-о-ой!"),
 ("21-ru", "lily",    "pFZP5JQG7iQjIQuC4Bku", "ru", "[shouting] До-мо-о-о-ой!"),
 ("21-ru", "sarah",   "EXAVITQu4vr4xnSDxMaL", "ru", "[calling out loudly from far away] Домо-о-о-о-ой!"),
 ("21-en", "matilda", "XrExE9yKIg1WjnnlVkGX", "en", "[shouting] Come ho-o-o-ome!"),
 ("21-en", "lily",    "pFZP5JQG7iQjIQuC4Bku", "en", "[shouting] Di-i-i-inner!"),
 ("21-en", "sarah",   "EXAVITQu4vr4xnSDxMaL", "en", "[calling out loudly from far away] Come ho-o-o-o-ome!"),
]

def sfx(prompt, sec, dst):
    if os.path.exists(dst): return
    for a in range(4):
        r = requests.post(API + '/sound-generation', params={'output_format': 'mp3_44100_192'}, headers=H, timeout=300,
                          json={'text': prompt, 'duration_seconds': sec, 'prompt_influence': 0.5, 'model_id': 'eleven_text_to_sound_v2'})
        if r.status_code == 200: open(dst, 'wb').write(r.content); return
        print('sfx', r.status_code, r.text[:300], flush=True); time.sleep(8 * (a + 1))
    raise RuntimeError(dst)

def tts(voice, lang, text, dst):
    if os.path.exists(dst): return
    for a in range(4):
        r = requests.post(f'{API}/text-to-speech/{voice}', params={'output_format': 'mp3_44100_192'}, headers=H, timeout=300,
                          json={'text': text, 'model_id': 'eleven_v3', 'language_code': lang})
        if r.status_code == 200: open(dst, 'wb').write(r.content); return
        print('tts', r.status_code, r.text[:300], flush=True); time.sleep(8 * (a + 1))
    raise RuntimeError(dst)

def main():
    os.makedirs(OUT, exist_ok=True)
    jobs, meta = [], {}
    for num, kind, vs in SFX:
        for i, (p, s) in enumerate(vs, 1):
            f = os.path.join(OUT, f'{num}_{kind}_v{i}.mp3'); meta[os.path.basename(f)] = dict(prompt=p, sec=s)
            jobs.append(lambda p=p, s=s, f=f: sfx(p, s, f))
    for num, kind, vs in SFX2:
        for i, (p, s) in enumerate(vs, 4):
            f = os.path.join(OUT, f'{num}_{kind}_v{i}.mp3'); meta[os.path.basename(f)] = dict(prompt=p, sec=s)
            jobs.append(lambda p=p, s=s, f=f: sfx(p, s, f))
    for i, (pre, name, vid, lang, text) in enumerate(MOM):
        f = os.path.join(OUT, f'{pre}_mom_call_v{i % 3 + 1}_{name}.mp3'); meta[os.path.basename(f)] = dict(voice=name, text=text, lang=lang)
        jobs.append(lambda vid=vid, lang=lang, text=text, f=f: tts(vid, lang, text, f))
    with ThreadPoolExecutor(4) as ex: list(ex.map(lambda j: j(), jobs))
    json.dump(meta, open(os.path.join(OUT, 'zaprosy.json'), 'w'), ensure_ascii=False, indent=1)

if __name__ == '__main__':
    main()
