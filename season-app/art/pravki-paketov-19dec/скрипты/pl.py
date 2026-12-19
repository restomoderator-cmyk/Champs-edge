#!/usr/bin/env python3
"""PixelLab API v2: отправка запросов (мини-игры и фоны, 19.12.2026). Ключ в файле НЕ хранится: заголовок подставляет прокси среды
(снаружи: переменная PIXELLAB_TOKEN). Каждый ответ сохраняется как есть: ответы/<имя>.json, <имя>_NN.png, запрос <имя>.request.json.
Готовые имена не перезаписываются (повторный вызов пропускается)."""
import base64, io, json, os, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
API = "https://api.pixellab.ai/v2"
TOKEN = os.environ.get("PIXELLAB_TOKEN", "placeholder")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = "/home/user/Champs-edge/season-app/assets/"

def call(method, path, body=None):
    cmd = ["curl", "-sS", "-m", "180", "-X", method, API + path, "-H", f"Authorization: Bearer {TOKEN}",
           "-H", "Content-Type: application/json", "-w", "\n%{http_code}"]
    if body is not None: cmd += ["--data-binary", "@-"]
    for attempt in range(8):
        r = subprocess.run(cmd, input=json.dumps(body).encode() if body is not None else None, capture_output=True)
        if r.returncode == 0:
            text, code = r.stdout.decode().rsplit("\n", 1)
            if int(code) == 429 or int(code) >= 500:
                time.sleep(20 + 10 * attempt); continue
            return int(code), (json.loads(text) if text.strip().startswith(("{", "[")) else text)
        time.sleep(10)
    return 0, "curl failed"

def b64(src):
    """src: путь или PIL.Image"""
    if isinstance(src, str): data = open(src, "rb").read()
    else:
        bio = io.BytesIO(); src.save(bio, "PNG"); data = bio.getvalue()
    return {"type": "base64", "base64": base64.b64encode(data).decode(), "format": "png"}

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
    if isinstance(o, dict):
        if "base64" in o: return {"file": "см. files"}
        return {k: strip(v) for k, v in o.items()}
    if isinstance(o, list): return [strip(v) for v in o]
    return o

def run(name, path, body, files=None, poll=None):
    name = os.path.join(ROOT, "ответы", name)
    os.makedirs(os.path.dirname(name), exist_ok=True)
    if os.path.exists(name + ".json"):
        print("есть, пропуск:", os.path.basename(name)); return
    json.dump({"endpoint": path, "files": files, "body": strip(body)}, open(name + ".request.json", "w"), ensure_ascii=False, indent=1)
    code, resp = call("POST", path, body)
    if code not in (200, 202):
        print("ОШИБКА", os.path.basename(name), path, code, json.dumps(resp, ensure_ascii=False)[:800], flush=True); return
    job = resp.get("background_job_id")
    t0 = time.time()
    while job and time.time() - t0 < 1200:
        time.sleep(6)
        code, r2 = call("GET", (poll or "/background-jobs/") + job)
        if isinstance(r2, dict) and r2.get("status") not in ("processing", "pending", "queued", None):
            resp = r2; break
    imgs = []; find_images(resp, imgs)
    if not imgs:
        json.dump(resp, open(name + ".fail.json", "w"))
        print("ПУСТО", os.path.basename(name), json.dumps(resp, ensure_ascii=False)[:600], flush=True); return
    json.dump(resp, open(name + ".json", "w"))
    for i, s in enumerate(imgs):
        s = s.split(",", 1)[1] if s.startswith("data:") else s
        open(name + f"_{i:02d}.png", "wb").write(base64.b64decode(s))
    print(f"{os.path.basename(name)}: status={resp.get('status')} images={len(imgs)} {int(time.time()-t0)}s usage={json.dumps(resp.get('usage'))}", flush=True)

def par(jobs, n=3):
    """jobs: список (функция, аргументы...). До n запросов сразу."""
    with ThreadPoolExecutor(n) as ex:
        fs = [ex.submit(j[0], *j[1:]) for j in jobs]
        for f in fs:
            try: f.result()
            except Exception as e: print("сбой:", repr(e), flush=True)

def gen(name, desc, w, h, style=None, refs=None, nobg=False, seed=None, palette=True, style_opts=None):
    """generate-image-v2. style: путь к картинке стиля; refs: [(путь|Image, как использовать)]"""
    body = {"description": desc, "image_size": {"width": w, "height": h}, "no_background": nobg}
    files = []
    if style is not None:
        im = Image.open(style) if isinstance(style, str) else style
        body["style_image"] = {"image": b64(style), "size": {"width": im.width, "height": im.height}}
        body["style_options"] = style_opts or {"color_palette": palette, "outline": True, "detail": True, "shading": True}
        files.append(style if isinstance(style, str) else "style(image)")
    if refs:
        body["reference_images"] = []
        for r, u in refs:
            im = Image.open(r) if isinstance(r, str) else r
            body["reference_images"].append({"image": b64(r), "size": {"width": im.width, "height": im.height}, "usage_description": u})
            files.append(r if isinstance(r, str) else "ref(image)")
    if seed is not None: body["seed"] = seed
    run(name, "/generate-image-v2", body, files=files)

def edit(name, srcs, desc, w, h, ref=None, seed=None, nobg=True):
    ei = []
    for s in srcs:
        im = Image.open(s) if isinstance(s, str) else s
        ei.append({"image": b64(s), "width": im.width, "height": im.height})
    body = {"method": "edit_with_reference" if ref else "edit_with_text", "edit_images": ei,
            "image_size": {"width": w, "height": h}, "description": desc, "no_background": nobg}
    if ref is not None:
        im = Image.open(ref) if isinstance(ref, str) else ref
        body["reference_image"] = {"image": b64(ref), "width": im.width, "height": im.height}
    if seed is not None: body["seed"] = seed
    run(name, "/edit-images-v2", body, files=[s if isinstance(s, str) else "image" for s in srcs])

def inpaint(name, src, mask, desc, seed=None, nobg=False):
    im = Image.open(src) if isinstance(src, str) else src
    body = {"description": desc, "inpainting_image": {"image": b64(src), "size": {"width": im.width, "height": im.height}},
            "mask_image": {"image": b64(mask), "size": {"width": im.width, "height": im.height}}, "no_background": nobg}
    if seed is not None: body["seed"] = seed
    run(name, "/inpaint-v3", body, files=[src if isinstance(src, str) else "image"])

if __name__ == "__main__":
    print(balance())
