"""Moderated shared library; no remote embedding calls or automatic downloads."""
import json, re, os, math, uuid, threading
from pathlib import Path
from typing import Literal
from fastapi import APIRouter, Request, HTTPException
from pydantic import BaseModel, Field
from cloud import db, need
router=APIRouter(prefix='/api/knowledge-pro')
SCHEMA='''CREATE TABLE IF NOT EXISTS knowledge_docs(id TEXT PRIMARY KEY,title TEXT NOT NULL,mode TEXT NOT NULL,aliases TEXT NOT NULL,body TEXT NOT NULL,source TEXT NOT NULL,reference TEXT NOT NULL,license TEXT NOT NULL,published INTEGER NOT NULL DEFAULT 0);'''
class Document(BaseModel):
    title:str=Field(min_length=1,max_length=160)
    mode:Literal['tuvi','battu','kymon']
    aliases:str=Field(default='',max_length=500)
    body:str=Field(min_length=1,max_length=12000)
    source:str=Field(min_length=1,max_length=500)
    reference:str=Field(default='',max_length=500)
    license:Literal['own','public-domain','CC0','CC-BY-4.0','MIT']
    rights_confirmed:bool=False
    published:bool=False

def records(published=True):
    with db() as c:
        c.execute(SCHEMA)
        return [dict(r) for r in c.execute('SELECT * FROM knowledge_docs '+('WHERE published=1 ' if published else '')+'ORDER BY id LIMIT 200')]

def check(d):
    if not d.rights_confirmed:raise HTTPException(422,'Cần xác nhận quyền sử dụng tài liệu')
    if d.reference and not re.fullmatch(r'https://[^\s]+',d.reference):raise HTTPException(422,'Chỉ chấp nhận liên kết HTTPS')
    if d.license not in ('own','CC0') and not d.reference:raise HTTPException(422,'Cần liên kết nguồn')
    if not all(x.strip() for x in (d.title,d.body,d.source)):raise HTTPException(422,'Nội dung không được để trống')

@router.get('/documents')
def list_docs(req:Request):
    need(req,admin=True);return {'items':records(False)}
@router.post('/documents')
def create(req:Request,d:Document):
    need(req,admin=True);check(d);ident='KP-'+uuid.uuid4().hex
    with db() as c:
        c.execute(SCHEMA);c.execute('BEGIN IMMEDIATE')
        if c.execute('SELECT COUNT(*) FROM knowledge_docs').fetchone()[0]>=200:raise HTTPException(409,'Giới hạn 200 tài liệu')
        c.execute('INSERT INTO knowledge_docs VALUES (?,?,?,?,?,?,?,?,?)',(ident,d.title,d.mode,d.aliases,d.body,d.source,d.reference,d.license,int(d.published)))
    return {'id':ident}
@router.put('/documents/{ident}')
def update(req:Request,ident:str,d:Document):
    need(req,admin=True);check(d)
    with db() as c:
        c.execute(SCHEMA)
        if not c.execute('UPDATE knowledge_docs SET title=?,mode=?,aliases=?,body=?,source=?,reference=?,license=?,published=? WHERE id=?',(d.title,d.mode,d.aliases,d.body,d.source,d.reference,d.license,int(d.published),ident)).rowcount:raise HTTPException(404,'Không tìm thấy')
    return {'id':ident}
@router.delete('/documents/{ident}')
def delete(req:Request,ident:str):
    need(req,admin=True)
    with db() as c:
        c.execute(SCHEMA)
        if not c.execute('DELETE FROM knowledge_docs WHERE id=?',(ident,)).rowcount:raise HTTPException(404,'Không tìm thấy')
    return {'ok':True}

MODEL=None; LOCK=threading.Lock(); VECTOR_CACHE={}
def semantic_scores(query,docs):
    """Optional local model, explicitly provisioned by operator. Fail closed to lexical."""
    global MODEL
    path=os.getenv('H2T_EMBEDDING_MODEL_PATH','')
    if not path or not Path(path).is_dir() or not query.strip() or not docs:return None
    try:
        with LOCK:
            if MODEL is None:
                from sentence_transformers import SentenceTransformer
                MODEL=SentenceTransformer(path,local_files_only=True,trust_remote_code=False,device='cpu')
            texts=[d['title']+' '+d['aliases']+' '+d['body'][:2000] for d in docs]
            import hashlib
            key=hashlib.sha256(json.dumps(texts,ensure_ascii=False).encode()).hexdigest()
            if key not in VECTOR_CACHE:
                VECTOR_CACHE.clear();VECTOR_CACHE[key]=MODEL.encode(texts,normalize_embeddings=True)
            q=MODEL.encode([query[:1000]],normalize_embeddings=True)[0]
            return [float(v@q) for v in VECTOR_CACHE[key]]
    except Exception:return None
