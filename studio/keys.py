import json,sys,os
D=sys.argv[1]; os.makedirs(D+'/lang',exist_ok=True)
en=[l.split('\t')[0] for l in open('en.tsv')]; extra=['b5.art','h1.art','h3.art','credits.tr']+['ui.'+x for x in('play','stop','nosound','lang')]+[f'nav.{i}' for i in range(1,9)]
T=dict(l.rstrip('\n').split('\t') for l in open('en.tsv'))
for l in 'zh hi es ar fr bn pt id ru'.split():
    d=dict(x.rstrip('\n').split('|',1) for x in open(f'tr/{l}.txt') if x.strip())
    miss=[k for k in en+extra if k not in d]; bad=[k for k in d if k not in en+extra]
    for k,v in d.items():
        if v.count('*')%2 or v.count('*')!=T.get(k,'').count('*') : print(l,k,'stars',v[:50])
        if k in T and T[k].count('/')!=v.count('/'): print(l,k,'slash',T[k][:40],'|',v[:40])
    print(l,len(d),'unknown',bad,'untranslated',[(k,T.get(k)) for k in miss] if l in('zh','es') else len(miss))
    import re
    d['b5.art']='/'.join('— '+x.strip() for x in re.split('[—–]+',d['b5.art']) if x.strip())
    assert d['b5.art'].count('/')==7,(l,d['b5.art'])
    if l=='fr': d={k:re.sub(' ([?!:;»])','\u00a0\\1',v).replace('« ','«\u00a0') for k,v in d.items()}
    json.dump(d,open(f'{D}/lang/{l}.json','w'),ensure_ascii=False,indent=1)
