"""Круг 3 лиц: 6 копий НОВОГО спокойного кадра героя (уже с контуром), в каждой меняется только выражение.
    python3 lica3.py <герой> ..."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl, lica
from PIL import Image
SET = ["wow_c", "wow_o", "sad_o", "smirk_o", "stern_o", "norm_m"]
EMO = {
 "wow_c": "surprise: brows raised high, eyes open wider (same dark bars but 3 dots tall, each with one white glint dot), mouth closed and small",
 "wow_o": "surprise, talking: brows raised high, eyes open wider (same dark bars but 3 dots tall, each with one white glint dot), mouth open as a small dark flat slot",
 "sad_o": "clear sadness, talking: inner ends of brows raised, mouth slightly open with corners turned down",
 "smirk_o": "sly smirk, talking: mouth slightly open and one corner pulled up, one brow raised higher than the other",
 "stern_o": "stern, talking: brows low and drawn together to the nose, mouth open as a flat slot with a white row of teeth",
 "norm_m": "calm, talking: mouth just slightly open, a dark flat slot 1 dot tall and 3 dots wide",
}
def baza(h):
    o = pl.ROOT + f"/вход/baza_{h}_2x.png"
    b = Image.open(pl.ROOT + f"/assets/ch_{h}_stand.png").convert("RGBA")
    b.alpha_composite(Image.open(pl.ROOT + f"/assets/fc_{h}_norm_c.png").convert("RGBA"), (0, lica.OFF.get(h, 0)))
    b.crop((0, 0, 40, 40)).resize((80, 80), Image.NEAREST).save(o); return o
def go(h, name="l3"):
    who, he = lica.WHO[h]; src = baza(h)
    desc = (f"Head and shoulders of one character of a retro mobile hockey game, front view: {who}. Six copies of the same frame; change ONLY the facial expression (brows, eyes, mouth).\n" +
            "".join(f"Image {i+1}: {EMO[e]}.\n" for i, e in enumerate(SET)) +
            "Keep everything else dot for dot in every image: the dark outline, hair, head shape, ears, nose, stubble, skin tones, neck, clothes, size and position. "
            "The eyes stay level dark navy bars with a white glint, no slant. Expressions a bit exaggerated so they read on a small phone screen, like emoji, but no shock. "
            "Not anime: no blush circles, no arc eyes, no big eye whites, no big red mouth, no round o mouth, no big black mouth. No hands, no tears, no new lines on the face. "
            "Chunky 2x2 dots, flat colors, no text, transparent background.")
    print(len(desc)); pl.pro_edit(f"ответы/{h}_lica_c_{name}", [src] * 6, desc, (80, 80))
if __name__ == "__main__":
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(3) as ex: list(ex.map(go, sys.argv[1:]))
    print(pl.balance())
