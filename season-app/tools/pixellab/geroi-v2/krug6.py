"""Круг 6: говорящий рот Деда через /vocal-animation (engine pixminimax, 7 положений рта, 3 генерации на лицо):
портрет = наш кадр лица 80x80 (спокойное, строгое, усмешка). Лицо стоит на месте, двигается только рот."""
import pl, json, time, base64, os, sys
def vocal(name, portrait):
    out = f"{pl.ROOT}/Дед/ответы/{name}"
    if os.path.exists(out + ".json"): return
    body = {"portrait": pl.img(portrait), "mood": "neutral", "viseme_count": 7, "engine": "pixminimax", "no_background": True}
    json.dump({"endpoint": "/vocal-animation", "files": [portrait], "body": pl.strip(body)}, open(out + ".request.json", "w"), ensure_ascii=False, indent=1)
    code, r = pl.call("POST", "/vocal-animation", body); job = r["background_job_id"]
    for i in range(40):
        time.sleep(8); c, r2 = pl.call("GET", "/vocal-animation/" + job)
        if isinstance(r2, dict) and r2.get("status") in ("completed", "failed"): break
    json.dump(r2, open(out + ".json", "w"))
    for k, v in (r2.get("visemes") or {}).items():
        open(f"{out}_{k}.png", "wb").write(base64.b64decode(v["base64"]))
    print(name, r2.get("status"), list((r2.get("visemes") or {}).keys()), flush=True)
A = pl.ROOT + "/Дед/ответы/"
vocal("k6_vocal_strog", A + "k2_01_pro_9lic_00.png")
vocal("k6_vocal_smirk", A + "k2_01_pro_9lic_01.png")
RM = pl.ROOT + "/Малой/ответы/"
pl.anim("анимации/ответы/a5_maloy_kivok_v2", RM + "k3_01_pro_shlem_00.png", "The boy nods 'yes' once with open eyes: the whole head with the helmet tilts forward and moves down by 5 pixels, then returns up to the start pose. The eyes stay open narrow dark slits the whole time, no blinking, calm face. Shoulders stay still. Keep the chunky pixel style, flat colors, same character in every frame.", 8, last=RM + "k3_01_pro_shlem_00.png")
print(pl.balance())
