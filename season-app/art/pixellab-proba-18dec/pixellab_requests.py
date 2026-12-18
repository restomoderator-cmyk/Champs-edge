#!/usr/bin/env python3
"""Запросы к PixelLab API v2 для пробы «Малой в шлеме» (18.12.2026).
Ключ в скрипте НЕ хранится: заголовок Authorization подставляет прокси среды
(снаружи заменить PIXELLAB_TOKEN на свой токен через переменную окружения).
Каждый ответ сохраняется как есть: <имя>.json (полный ответ задания) и <имя>[_N].png.
Использование:
  pixellab_requests.py balance
  pixellab_requests.py pixen-edit  <имя> <вход.png> "<описание>" [seed]
  pixellab_requests.py pro-generate <имя> <запрос.json>      # POST /generate-image-v2
  pixellab_requests.py pro-edit     <имя> <запрос.json>      # POST /edit-images-v2
"""
import base64, json, os, subprocess, sys, time
API = "https://api.pixellab.ai/v2"
TOKEN = os.environ.get("PIXELLAB_TOKEN", "placeholder")

def call(method, path, body=None):
    cmd = ["curl", "-sS", "-X", method, API + path, "-H", f"Authorization: Bearer {TOKEN}",
           "-H", "Content-Type: application/json", "-w", "\n%{http_code}"]
    if body is not None:
        cmd += ["--data-binary", "@-"]
    r = subprocess.run(cmd, input=json.dumps(body).encode() if body is not None else None,
                       capture_output=True, check=True)
    text, code = r.stdout.decode().rsplit("\n", 1)
    return int(code), (json.loads(text) if text.strip().startswith(("{", "[")) else text)

def b64(path):
    return base64.b64encode(open(path, "rb").read()).decode()

def balance():
    return call("GET", "/balance")[1]["subscription"]["generations"]

def find_images(o, out):
    if isinstance(o, dict):
        if isinstance(o.get("base64"), str) and len(o["base64"]) > 100:
            out.append(o["base64"])
        else:
            for v in o.values(): find_images(v, out)
    elif isinstance(o, list):
        for v in o: find_images(v, out)

def run(name, path, body):
    before = balance()
    code, resp = call("POST", path, body)
    print("POST", path, code, json.dumps(resp)[:400])
    if code not in (200, 202):
        sys.exit(1)
    job = resp.get("background_job_id")
    while job:
        time.sleep(6)
        code, resp = call("GET", f"/background-jobs/{job}")
        st = resp.get("status") if isinstance(resp, dict) else None
        if st != "processing":
            break
    json.dump(resp, open(name + ".json", "w"))
    imgs = []; find_images(resp, imgs)
    for i, s in enumerate(imgs):
        fn = name + (f"_{i:02d}" if len(imgs) > 1 else "") + ".png"
        s = s.split(",", 1)[1] if s.startswith("data:") else s
        open(fn, "wb").write(base64.b64decode(s))
    after = balance()
    print(f"status={resp.get('status')} images={len(imgs)} usage={resp.get('usage')} balance {before} -> {after}")

if __name__ == "__main__":
    a = sys.argv[1:]
    if a[0] == "balance":
        print(balance())
    elif a[0] == "pixen-edit":
        body = {"image": {"type": "base64", "base64": b64(a[2]), "format": "png"},
                "description": a[3], "no_background": True}
        if len(a) > 4: body["seed"] = int(a[4])
        json.dump({k: v for k, v in body.items() if k != "image"} | {"image_file": a[2]},
                  open(a[1] + ".request.json", "w"), ensure_ascii=False, indent=1)
        run(a[1], "/edit-image-pixen", body)
    elif a[0] in ("pro-generate", "pro-edit"):
        # в запрос.json картинки заданы как {"file": "путь.png"}; здесь они заменяются на base64
        def sub(o):
            if isinstance(o, dict):
                if set(o) == {"file"}:
                    return {"type": "base64", "base64": b64(o["file"]), "format": "png"}
                return {k: sub(v) for k, v in o.items()}
            if isinstance(o, list): return [sub(v) for v in o]
            return o
        run(a[1], "/generate-image-v2" if a[0] == "pro-generate" else "/edit-images-v2",
            sub(json.load(open(a[2]))))
