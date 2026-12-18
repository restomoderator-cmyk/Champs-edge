#!/usr/bin/env python3
"""PixelLab API v2, герои v2 (18.12.2026). Ключ в файле НЕ хранится: заголовок подставляет прокси среды
(снаружи: переменная окружения PIXELLAB_TOKEN). Каждый ответ сохраняется как есть: <имя>.json, <имя>_NN.png,
текст запроса <имя>.request.json. Готовые имена не перезаписываются (повторный вызов пропускается)."""
import base64, json, os, subprocess, sys, time
API = "https://api.pixellab.ai/v2"
TOKEN = os.environ.get("PIXELLAB_TOKEN", "placeholder")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def call(method, path, body=None):
    cmd = ["curl", "-sS", "-m", "120", "-X", method, API + path, "-H", f"Authorization: Bearer {TOKEN}",
           "-H", "Content-Type: application/json", "-w", "\n%{http_code}"]
    if body is not None: cmd += ["--data-binary", "@-"]
    for attempt in range(6):
        r = subprocess.run(cmd, input=json.dumps(body).encode() if body is not None else None, capture_output=True)
        if r.returncode == 0:
            text, code = r.stdout.decode().rsplit("\n", 1)
            if int(code) == 429 or int(code) >= 500:
                time.sleep(20); continue
            return int(code), (json.loads(text) if text.strip().startswith(("{", "[")) else text)
        time.sleep(10)
    return 0, "curl failed"

def img(path):
    return {"type": "base64", "base64": base64.b64encode(open(path, "rb").read()).decode(), "format": "png"}

def balance():
    return call("GET", "/balance")[1]["subscription"]["generations"]

def find_images(o, out):
    if isinstance(o, dict):
        if isinstance(o.get("base64"), str) and len(o["base64"]) > 100: out.append(o["base64"])
        else:
            for v in o.values(): find_images(v, out)
    elif isinstance(o, list):
        for v in o: find_images(v, out)

def strip(o):
    """Запрос без картинок (для .request.json): base64 заменяется на имя файла."""
    if isinstance(o, dict):
        if "base64" in o: return {"file": o.get("_file", "?")}
        return {k: strip(v) for k, v in o.items()}
    if isinstance(o, list): return [strip(v) for v in o]
    return o

def run(name, path, body, files=None, poll=None):
    """name: путь от корня папки без расширения, напр. 'Дед/ответы/d01_baza'."""
    name = os.path.join(ROOT, name)
    os.makedirs(os.path.dirname(name), exist_ok=True)
    if os.path.exists(name + ".json"):
        print("есть, пропуск:", name); return
    json.dump({"endpoint": path, "files": files, "body": strip(body)}, open(name + ".request.json", "w"), ensure_ascii=False, indent=1)
    code, resp = call("POST", path, body)
    if code not in (200, 202):
        print("ОШИБКА", path, code, json.dumps(resp, ensure_ascii=False)[:600]); return
    job = resp.get("background_job_id")
    t0 = time.time()
    while job and time.time() - t0 < 900:
        time.sleep(5)
        code, r2 = call("GET", (poll or "/background-jobs/") + job)
        if isinstance(r2, dict) and r2.get("status") not in ("processing", "pending", "queued", None):
            resp = r2; break
    json.dump(resp, open(name + ".json", "w"))
    imgs = []; find_images(resp, imgs)
    for i, s in enumerate(imgs):
        s = s.split(",", 1)[1] if s.startswith("data:") else s
        open(name + f"_{i:02d}.png", "wb").write(base64.b64decode(s))
    print(f"{os.path.basename(name)}: status={resp.get('status')} images={len(imgs)} {int(time.time()-t0)}s usage={json.dumps(resp.get('usage'))}", flush=True)
    if not imgs: print(json.dumps(resp, ensure_ascii=False)[:500])

def pixen(name, src, desc, seed=None, w=None, h=None):
    body = {"image": img(src), "description": desc, "no_background": True}
    if seed is not None: body["seed"] = seed
    if w: body["width"], body["height"] = w, h
    run(name, "/edit-image-pixen", body, files=[src])

def pro_edit(name, srcs, desc, size, ref=None, seed=None, nobg=True):
    from PIL import Image
    ei = []
    for s in srcs:
        w, h = Image.open(s).size
        ei.append({"image": img(s), "width": w, "height": h})
    body = {"method": "edit_with_reference" if ref else "edit_with_text", "edit_images": ei,
            "image_size": {"width": size[0], "height": size[1]}, "description": desc, "no_background": nobg}
    if ref:
        w, h = Image.open(ref).size
        body["reference_image"] = {"image": img(ref), "width": w, "height": h}
    if seed is not None: body["seed"] = seed
    run(name, "/edit-images-v2", body, files=srcs + ([ref] if ref else []))

def anim(name, first, action, n=8, last=None, seed=None):
    body = {"first_frame": img(first), "action": action, "frame_count": n, "no_background": True}
    if last: body["last_frame"] = img(last)
    if seed: body["seed"] = seed
    run(name, "/animate-with-text-v3", body, files=[first, last])

if __name__ == "__main__":
    print(balance())
