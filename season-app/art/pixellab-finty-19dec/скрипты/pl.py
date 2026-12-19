#!/usr/bin/env python3
"""PixelLab, разведка инструментов (19.12.2026). Ключ не хранится (подставляет прокси или PIXELLAB_TOKEN).
pl.py <папка ответов> <имя> <эндпоинт> <запрос.json>
Картинки в запросе заданы как {"file": "путь.png"}. Сохраняет <имя>.request.json, <имя>.json (ответ как есть),
<имя>[_NN].png (все картинки ответа), файлы по ссылкам (vfx). Расход пишет в _rashod.txt."""
import base64, json, os, subprocess, sys, time
API="https://api.pixellab.ai/v2"; TOKEN=os.environ.get("PIXELLAB_TOKEN","placeholder")
def call(m,p,body=None):
    cmd=["curl","-sS","-m","180","-X",m,API+p,"-H",f"Authorization: Bearer {TOKEN}","-H","Content-Type: application/json","-w","\n%{http_code}"]
    if body is not None: cmd+=["--data-binary","@-"]
    for _ in range(5):
        r=subprocess.run(cmd,input=json.dumps(body).encode() if body is not None else None,capture_output=True)
        if r.returncode==0: break
        time.sleep(5)
    t,c=r.stdout.decode().rsplit("\n",1)
    return int(c),(json.loads(t) if t.strip().startswith(("{","[")) else t)
def bal(): return call("GET","/balance")[1]["subscription"]["generations"]
def sub(o):
    if isinstance(o,dict):
        if set(o)=={"file"}: return {"type":"base64","base64":base64.b64encode(open(o["file"],"rb").read()).decode(),"format":"png"}
        return {k:sub(v) for k,v in o.items()}
    if isinstance(o,list): return [sub(v) for v in o]
    return o
def find(o,out,urls):
    if isinstance(o,dict):
        if isinstance(o.get("base64"),str) and len(o["base64"])>100: out.append(o["base64"])
        else:
            for v in o.values(): find(v,out,urls)
    elif isinstance(o,list):
        for v in o: find(v,out,urls)
    elif isinstance(o,str) and o.startswith("http") and o.split("?")[0].rsplit(".",1)[-1] in ("gif","png","json","zip"): urls.append(o)
def wait(job):
    while True:
        time.sleep(6); code,resp=call("GET",f"/background-jobs/{job}")
        if not isinstance(resp,dict) or resp.get("status") not in ("processing","pending","queued","in_progress"): return resp
if __name__=="__main__":
    out,name,path,req=sys.argv[1:5]
    raw=json.load(open(req)); json.dump(raw,open(f"{out}/{name}.request.json","w"),ensure_ascii=False,indent=1)
    b0=bal()
    for attempt in range(20):
        code,resp=call("POST",path,sub(raw))
        if code==429: print("429, жду"); time.sleep(30); continue
        break
    print("POST",path,code,json.dumps(resp,ensure_ascii=False)[:600])
    if code not in (200,201,202): sys.exit(1)
    first=resp
    jobs=[resp.get("background_job_id")] if resp.get("background_job_id") else [j.get("background_job_id") if isinstance(j,dict) else j for j in (resp.get("background_job_ids") or resp.get("jobs") or [])]
    res=[wait(j) for j in jobs if j]
    if res: resp={"first":first,"jobs":res} if len(res)>1 or True else res[0]
    json.dump(resp,open(f"{out}/{name}.json","w"),ensure_ascii=False)
    imgs=[];urls=[];find(resp,imgs,urls)
    for i,s in enumerate(imgs):
        s=s.split(",",1)[1] if s.startswith("data:") else s
        open(f"{out}/{name}"+(f"_{i:02d}" if len(imgs)>1 else "")+".png","wb").write(base64.b64decode(s))
    for u in dict.fromkeys(urls):
        fn=f"{out}/{name}__"+u.split("?")[0].rsplit("/",1)[-1]
        subprocess.run(["curl","-sS","-m","120","-L","-o",fn,u])
    b1=bal(); st=[r.get("status") if isinstance(r,dict) else r for r in res]
    print(f"status={st} images={len(imgs)} urls={len(urls)} balance {b0}->{b1} (-{b0-b1})")
    open(f"{out}/_rashod.txt","a").write(f"{name}\t{path}\t{b0}\t{b1}\n")
