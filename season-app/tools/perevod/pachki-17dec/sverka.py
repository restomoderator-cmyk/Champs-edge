import json, re, html as H, collections
R=json.load(open('raw.json')); regs=json.load(open('regions.json')); X=json.load(open('../xl.json'))
CYR=re.compile('[А-Яа-яЁё]'); MK=re.compile('\u0001(\\d+)\u0002')
INLINE = re.compile(r'^</?(b|i|em|strong|u|br)\b', re.I)
def mod(o):
    for s,e,n in regs:
        if s<=o<e: return n
    return 'engine/base'
def segs(txt):
    out=[];cur='';pos=0
    for m in re.finditer(r'<[^<>]*>', txt):
        cur+=txt[pos:m.start()]; t=m.group(0); pos=m.end()
        if INLINE.match(t): cur+=re.sub(r'\s+\w+(-\w+)*="[^"]*"','',t); continue
        for a,v in re.findall(r'(aria-label|placeholder|title|alt)="([^"]*)"',t):
            if CYR.search(v): out.append(v)
        out.append(cur); cur=''
    cur+=txt[pos:]; out.append(cur); return out
def clean(s):
    s=H.unescape(s); s=re.sub(r'^[^<А-Яа-яЁё\u0001]*">','',s); return s.strip()
xk={}
for r in X:
    if r['sheet']=='Словарь': continue
    xk[re.sub(r'\{[^}]*\}','{}',str(r['Русский']))]=r
cur=collections.OrderedDict()
for it in R:
    if it['skip'] in('compare','search','console','log','key'): continue
    for s in segs(it['txt']):
        s=clean(s); plain=MK.sub('',s)
        if not CYR.search(plain): continue
        k=MK.sub('{}',s)
        cur.setdefault(k,[]).append((mod(it['start']),it['line'],it['funcs'][:1]))
new=[k for k in cur if k not in xk]; gone=[k for k in xk if k not in cur]
print('сейчас',len(cur),'в переводе',len(xk),'новых',len(new),'ушло',len(gone))
c=collections.Counter(cur[k][0][0] for k in new); print(c.most_common())
json.dump({'new':{k:cur[k] for k in new},'gone':gone},open('diff.json','w'),ensure_ascii=False,indent=0)
