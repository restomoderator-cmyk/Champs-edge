#!/usr/bin/env python3
"""PixelLab: проба кадров трейлера (18.12.2026). Ключ не хранится (подставляет прокси или PIXELLAB_TOKEN).
pl.py <имя> <эндпоинт> <запрос.json>  — картинки в запросе заданы как {"file": "путь.png"}.
Сохраняет otv/<имя>.request.json, otv/<имя>.json (ответ как есть), otv/<имя>[_N].png."""
import base64, json, os, subprocess, sys, time
API="https://api.pixellab.ai/v2"; TOKEN=os.environ.get("PIXELLAB_TOKEN","placeholder")
def call(m,p,body=None):
    cmd=["curl","-sS","-X",m,API+p,"-H",f"Authorization: Bearer {TOKEN}","-H","Content-Type: application/json","-w","\n%{http_code}"]
    if body is not None: cmd+=["--data-binary","@-"]
    r=subprocess.run(cmd,input=json.dumps(body).encode() if body is not None else None,capture_output=True,check=True)
    t,c=r.stdout.decode().rsplit("\n",1)
    return int(c),(json.loads(t) if t.strip().startswith(("{","[")) else t)
def bal(): return call("GET","/balance")[1]["subscription"]["generations"]
def sub(o):
    if isinstance(o,dict):
        if set(o)=={"file"}: return {"type":"base64","base64":base64.b64encode(open(o["file"],"rb").read()).decode(),"format":"png"}
        return {k:sub(v) for k,v in o.items()}
    if isinstance(o,list): return [sub(v) for v in o]
    return o
def find(o,out):
    if isinstance(o,dict):
        if isinstance(o.get("base64"),str) and len(o["base64"])>100: out.append(o["base64"])
        else:
            for v in o.values(): find(v,out)
    elif isinstance(o,list):
        for v in o: find(v,out)
name,path,req=sys.argv[1:4]
raw=json.load(open(req)); json.dump(raw,open(f"otv/{name}.request.json","w"),ensure_ascii=False,indent=1)
b0=bal()
for attempt in range(20):
    code,resp=call("POST",path,sub(raw))
    if code==429: print("429, жду"); time.sleep(30); continue
    break
print("POST",path,code,json.dumps(resp)[:300])
if code not in (200,202): sys.exit(1)
job=resp.get("background_job_id")
while job:
    time.sleep(6); code,resp=call("GET",f"/background-jobs/{job}")
    if not isinstance(resp,dict) or resp.get("status")!="processing": break
json.dump(resp,open(f"otv/{name}.json","w"))
imgs=[];find(resp,imgs)
for i,s in enumerate(imgs):
    s=s.split(",",1)[1] if s.startswith("data:") else s
    open(f"otv/{name}"+(f"_{i:02d}" if len(imgs)>1 else "")+".png","wb").write(base64.b64decode(s))
b1=bal(); print(f"status={resp.get('status') if isinstance(resp,dict) else resp} images={len(imgs)} balance {b0}->{b1} (-{b0-b1})")
open("otv/_rashod.txt","a").write(f"{name}\t{path}\t{b0}\t{b1}\n")
