import json,re,unicodedata
from pathlib import Path
from collections import Counter
from math import log
from fastapi import APIRouter,Query
from knowledge_pro import records,semantic_scores
router=APIRouter(prefix='/api/knowledge')
ENTRIES=json.loads((Path(__file__).parent/'knowledge.json').read_text(encoding='utf-8'))
def tokens(s):
    s=''.join(c for c in unicodedata.normalize('NFD',s.lower().replace('đ','d')) if unicodedata.category(c)!='Mn')
    return re.findall(r'[a-z0-9]+|[\u3400-\u9fff]',s)
def library():return ENTRIES+records()
def ranked(q='',mode='all',limit=6,hybrid=True):
    docs=[e for e in library() if mode=='all' or e['mode']==mode];terms=set(tokens(q))
    if not terms:return docs[:limit],'catalog'
    bags=[Counter(tokens(e['title']+' '+e['aliases']+' '+e['body'])) for e in docs]
    weights={t:log(1+(len(docs)+1)/(1+sum(t in b for b in bags))) for t in terms}
    lexical=[sum(weights[t]*(min(b[t],3)+(3 if t in set(tokens(e['title']+' '+e['aliases'])) else 0)) for t in terms) for e,b in zip(docs,bags)]
    sem=semantic_scores(q,docs) if hybrid else None
    peak=max(lexical,default=0) or 1
    scored=[]
    for i,e in enumerate(docs):
        s=lexical[i]/peak
        if sem is not None:s=.65*s+.35*max(0,sem[i])
        if lexical[i]>0 or (sem is not None and sem[i]>=.55):scored.append((s,e))
    return [e for _,e in sorted(scored,key=lambda x:-x[0])[:limit]],'hybrid local embeddings' if sem is not None else 'lexical retrieval'
def search(q='',mode='all',limit=6):return ranked(q,mode,limit)[0]
@router.get('')
def catalog(q:str=Query('',max_length=300),mode:str=Query('all',pattern='^(all|tuvi|battu|kymon)$'),limit:int=Query(50,ge=1,le=100)):
    items,method=ranked(q,mode,limit);return {'items':items,'total':len(library()),'method':method,'edition':'1.2'}
def chart_refs(charts,question=''):
    refs=[];docs=library()
    for mode,chart in charts.items():
        words=set(tokens(json.dumps(chart,ensure_ascii=False)))
        matched=[]
        for e in docs:
            if e['mode']!=mode:continue
            aliases=[set(tokens(a)) for a in e['aliases'].split('|')]+[set(tokens(e['title']))]
            if any(a and a<=words for a in aliases):matched.append(e)
        for e in matched[:4]+(ranked(question,mode,4)[0] if question.strip() else []):
            if not any(r['id']==e['id'] for r in refs):refs.append(e)
    return [{**e,'body':e['body'][:1800]} for e in refs[:12]]
