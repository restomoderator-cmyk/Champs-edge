import json, collections, bisect
I=json.load(open('items.json')); regs=json.load(open('regions.json'))
def mod(o):
    for s,e,n in regs:
        if s<=o<e: return n
    return 'engine/base'
c=collections.defaultdict(list)
for i in I:
    f=i['funcs'][0] if i['funcs'] else ('['+(i['propPath'][0] if i['propPath'] else '')+']')
    c[(mod(i['start']),f)].append(i['seg'])
for k,v in sorted(c.items(), key=lambda kv:(kv[0][0], -len(kv[1]))):
    print(k[0],k[1],len(v),'|',v[0][:70].replace('\n',' '),'|',v[-1][:50].replace('\n',' '))
