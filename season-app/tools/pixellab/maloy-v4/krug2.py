#!/usr/bin/env python3
"""Круг 2 (v4): поворот v3 на поле с запасом (в круге 1 профиль упирался носом в край кадра 80x80), несколько зёрен;
проба состояния-эмоции create-character-state на персонаже круга 1.   python3 krug2.py"""
import pl, threading, json, subprocess
from PIL import Image
from krug1 import rot3, char3, DESC, V
def pad(src, out, m=16):
    a = Image.open(src).convert("RGBA"); q = Image.new("RGBA", (a.width + 2 * m, a.height + m)); q.alpha_composite(a, (m, m)); q.save(out); return out
def state(name, cid, edit):
    pl.run("ответы/" + name, "/create-character-state", {"character_id": cid, "edit_description": edit, "state_name": name, "use_color_palette_from_reference": True})
def fetch(name):
    r = json.load(open(f"{pl.ROOT}/ответы/{name}.json")); lr = r.get("last_response") or {}
    for i, d in enumerate(["south", "south-east", "east", "north-east", "north", "north-west", "west", "south-west"]):
        u = (lr.get("storage_urls") or {}).get(d)
        if u: subprocess.run(["curl", "-sS", "-m", "60", "-o", f"{pl.ROOT}/ответы/{name}_{i:02d}_{d}.png", u])
    return lr
if __name__ == "__main__":
    P = pad(V + "anfas_byust_2x_80x80.png", V + "anfas_byust_2x_pole_112x96.png")
    CID = "a9aa3fff-e74b-4d42-8172-66a4b39e6ed7"
    jobs = [(rot3, f"k2_rot3_pole_s{s}", P, DESC, ) for s in (11, 22, 33, 44, 55, 66)]
    ts = [threading.Thread(target=rot3, args=(f"k2_rot3_pole_s{s}", P), kwargs={"seed": s}) for s in (11, 22, 33, 44, 55, 66)]
    ts += [threading.Thread(target=state, args=("k2_state_udivlenie", CID, "surprised face: eyebrows raised high, mouth open in a round 'o'. Eyes stay flat dark slits. Nothing else changes.")),
           threading.Thread(target=state, args=("k2_state_strah", CID, "scared face: eyebrows raised with inner ends up, mouth open showing clenched white teeth. Eyes stay flat dark slits. Nothing else changes."))]
    b0 = pl.balance(); [t.start() for t in ts]; [t.join() for t in ts]
    for n in ("k2_state_udivlenie", "k2_state_strah"):
        try: print(json.dumps(fetch(n))[:300])
        except Exception as e: print("fetch", n, e)
    b1 = pl.balance(); print("остаток", b1, "потрачено", b0 - b1)
