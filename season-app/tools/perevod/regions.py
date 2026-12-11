import glob, os, json
D='/home/user/Champs-edge/season-app/'
B=open(D+'check-next.js',encoding='utf-8').read()
regs=[]
for f in sorted(glob.glob(D+'*-next.js')):
    n=os.path.basename(f)
    if n=='check-next.js': continue
    t=open(f,encoding='utf-8').read()
    head=t[:300]; s=B.find(head)
    if s<0: print('nohead',n); continue
    tail=t[-300:].rstrip(); e=B.find(tail,s)
    e = e+len(tail) if e>=0 else s+len(t)
    regs.append((s,e,n)); print(n,s,e,e-s,len(t))
json.dump(regs,open('regions.json','w'))
