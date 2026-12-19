"""Шаг 2: движение по сторонам (characters/animations, pixminimax, одна сторона за запрос).
python3 anim.py <кто> <движение> <стороны через запятую|all> [суффикс]"""
import sys, json, urllib.request; from pl import *
from rot import WHO, tool, feet
DIRS = ["south", "south-east", "east", "north-east", "north", "north-west", "west", "south-west"]
SHORT = dict(zip(DIRS, ["s", "se", "e", "ne", "n", "nw", "w", "sw"]))
def cid(ch): return json.load(open(ROOT + "/ответы/rot/%s.json" % ch))["last_response"]["character_id"]
def rotations(ch):
    """скачать повороты персонажа с подписями сторон: ответы/rot/<кто>_<сторона>.png"""
    c, r = call("GET", "/characters/" + cid(ch)); out = {}
    for d, u in r["rotation_urls"].items():
        f = ROOT + "/ответы/rot/%s_%s.png" % (ch, SHORT[d])
        if not os.path.exists(f):
            p = subprocess.run(["curl", "-sS", "-m", "60", u, "-o", f]); 
        out[SHORT[d]] = f
    return out
def moves(ch):
    jan = ch.startswith("jan"); st = "broom" if jan else "hockey stick"; go = "ice skating stride, pushing off with the skates" if ch == "yula" else "running in winter boots, knees lifting, arms pumping a little"
    return {
     "run": (8, "smooth looping cycle: %s, moving forward. Both hands keep holding the %s on the left side of the body, the %s stays low near the ground on the left side and does not wave. The head stays level, the hat and clothes do not change." % (go, st, "broom head" if jan else "blade"),
             "standing, holding the %s with both hands, %s on the ground by the left foot" % (st, "broom head" if jan else "blade")),
     "windup": (4, "raises the %s high up and back behind the body on the left side, like a hockey slap shot wind-up, knees bent, and holds it up. He keeps facing the same way the whole time, does not turn around. Both hands stay on the shaft. Feet stay in place." % st, "standing, holding the %s with both hands" % st),
     "shot": (4, "hockey shot, left-handed: sweeps the %s forward along the ground in the direction he is facing and ends leaning forward with the %s stretched out low in front of him. He keeps facing the same way the whole time, the body does not turn around. Both hands stay on the shaft. Feet wide, knees bent." % (st, "broom head" if jan else "blade"), "standing, holding the %s with both hands" % st),
     "pass": (4, "short push pass: a small push of the %s forward along the ground with both hands, leaning forward a little. He keeps facing the same way the whole time, the body and head do not turn. The %s stays on the left side of the body." % ("broom head" if jan else "stick blade", st), "standing, holding the %s with both hands" % st),
     "fall": (8, "slips on the ice and falls down flat on the ground, legs fly up, lands lying on the back, the %s drops beside him. He stays lying on the ground at the end." % st, "standing, holding the %s with both hands" % st),
    }
def one(ch, mv, d, sfx="", start=None, seed=None):
    n, act, pose = moves(ch)[mv]; name = "anim/%s_%s_%s%s" % (ch, mv, SHORT[d], sfx); full = os.path.join(ROOT, "ответы", name)
    if os.path.exists(full + ".json"): return
    os.makedirs(os.path.dirname(full), exist_ok=True)
    fx = ROOT + "/вход/fix/%s_%s.png" % (ch, SHORT[d])
    if start is None and os.path.exists(fx): start = fx   # исправленный поворот: клюшка в левой руке
    body = {"character_id": cid(ch), "mode": "pixminimax", "frame_count": n, "directions": [d], "action_description": act,
            "subject_description": ("a " + WHO[ch] + ", holding " + tool(ch))[:300], "initial_pose": pose, "animation_name": "%s %s%s" % (mv, SHORT[d], sfx)}
    if start is not None: body["custom_start_frame"] = b64(start)
    if seed is not None: body["seed"] = seed
    json.dump({"endpoint": "/characters/animations", "body": strip(body)}, open(full + ".request.json", "w"), ensure_ascii=False, indent=1)
    code, resp = call("POST", "/characters/animations", body)
    if code not in (200, 202): print("ОШИБКА", name, code, json.dumps(resp, ensure_ascii=False)[:500], flush=True); return
    job = resp["background_job_ids"][0]; t0 = time.time(); r2 = None
    while time.time() - t0 < 1500:
        time.sleep(6); code, r2 = call("GET", "/background-jobs/" + job)
        if isinstance(r2, dict) and r2.get("status") not in ("processing", "pending", "queued", None): break
    imgs = []; find_images(r2, imgs)
    if not imgs: json.dump(r2, open(full + ".fail.json", "w")); print("ПУСТО", name, json.dumps(strip(r2), ensure_ascii=False)[:500], flush=True); return
    json.dump({"create": resp, "job": r2}, open(full + ".json", "w"))
    for i, s in enumerate(imgs):
        s = s.split(",", 1)[1] if s.startswith("data:") else s; open(full + "_%02d.png" % i, "wb").write(base64.b64decode(s))
    print("%s: %s кадров=%d %dс usage=%s" % (name, r2.get("status"), len(imgs), time.time() - t0, json.dumps(r2.get("usage"))), flush=True)
if __name__ == "__main__":
    chs, mv, ds = sys.argv[1:4]; sfx = sys.argv[4] if len(sys.argv) > 4 else ""
    inv = {v: k for k, v in SHORT.items()}; ds = DIRS if ds == "all" else [inv[x] for x in ds.split(",")]
    par([(one, ch, m, d, sfx) for ch in chs.split(",") for m in mv.split(",") for d in ds], 3); print(balance())
