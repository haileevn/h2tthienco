import os, json, tempfile, subprocess, sys, asyncio, urllib.request
from pathlib import Path
from fastapi import FastAPI, HTTPException, Header
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
app=FastAPI(title='H2T Thien Co',version='1.2.0')
from knowledge import router, chart_refs
app.include_router(router)
from knowledge_pro import router as knowledge_pro_router
app.include_router(knowledge_pro_router)
from intelligence import router as ai_router, authorize, ask, Ask
app.include_router(ai_router)
ROOT=Path(os.getenv('ENGINE_ROOT','/opt/engines'))
ENGINES={'tuvi':('ziwei-doushu','ziwei_cli.py'),'battu':('bazi','bazi_cli.py'),'kymon':('qimen-dunjia','qimen_cli.py')}
class Request(BaseModel):
    mode:str
    data:dict
class Reading(BaseModel):
    charts:dict
    consent:bool=False

def engine(mode):
    if mode not in ENGINES: raise HTTPException(400,'Bo mon khong hop le')
    folder, script=ENGINES[mode]; return ROOT/folder/'scripts'/script
@app.get('/api/health')
def health(): return {'engines':{m:engine(m).is_file() for m in ENGINES},'ai':bool(os.getenv('AI_API_KEY'))}
@app.get('/api/guide/{mode}')
def guide(mode:str):
    p=engine(mode).parent.parent/'SKILL.md'
    if not p.is_file(): raise HTTPException(503,'Engine unavailable')
    return {'guide':p.read_text(encoding='utf-8')[:50000]}
@app.post('/api/chart')
def chart(req:Request):
    p=engine(req.mode)
    if not p.is_file(): raise HTTPException(503,'Engine unavailable')
    if len(json.dumps(req.data))>20000: raise HTTPException(413,'Input too large')
    with tempfile.TemporaryDirectory() as tmp:
        i=Path(tmp)/'input.json'; o=Path(tmp)/'output.json'; i.write_text(json.dumps(req.data,ensure_ascii=False),encoding='utf-8')
        try: r=subprocess.run([sys.executable,str(p),'--input',str(i),'--output',str(o)],cwd=p.parent,capture_output=True,text=True,timeout=30)
        except subprocess.TimeoutExpired: raise HTTPException(504,'Engine timeout')
        if r.returncode or not o.exists(): raise HTTPException(422,(r.stderr or r.stdout or 'Invalid input')[-2000:])
        try: return {'mode':req.mode,'chart':json.loads(o.read_text(encoding='utf-8'))}
        except ValueError: raise HTTPException(502,'Invalid engine output')
@app.post('/api/reading')
def reading(req:Reading, x_ai_access:str|None=Header(default=None)):
    authorize(x_ai_access)
    if not req.charts: raise HTTPException(422,'Thiếu lá số')
    mode='fusion' if set(req.charts)==set(ENGINES) else next(iter(req.charts))
    if len(req.charts)==2: raise HTTPException(422,'Chọn một bộ môn hoặc đủ ba bộ môn trong Thiên Cơ AI')
    result=ask(Ask(mode=mode,charts=req.charts,question='Luận giải tổng quan lá số',consent=req.consent),x_ai_access)
    return {'reading':result['answer'],'sources':result['sources']}
from dual import Birth, Dual, calculate
@app.post('/api/ziwei-b')
def ziwei_b(req:Birth):
    return {'chart':calculate(req)}
@app.post('/api/dual')
def dual(req:Dual):
    a=chart(Request(mode='tuvi',data=req.python_input))['chart']
    b=calculate(req.birth)
    return {'a':a,'b':b,'comparison':'Hai dau vao doc lap; can doi chieu quy tac va cung truoc khi ket luan.'}
from calendar_vn import router as calendar_router
app.include_router(calendar_router)
from cloud import router as cloud_router, user as cloud_user
from hardening import router as hardening_router, reserve
app.include_router(hardening_router)
from fastapi import Request as HTTPRequest
from fastapi.responses import JSONResponse, RedirectResponse
app.include_router(cloud_router)
@app.middleware('http')
async def cloud_gate(req:HTTPRequest,call_next):
    path=req.url.path
    if path.startswith('/api/'):
        if req.method not in ('GET','HEAD','OPTIONS') and req.headers.get('X-H2T-Request')!='1':
            return JSONResponse({'detail':'Yêu cầu thiếu header chống CSRF'},status_code=403)
        u=None
        if path not in ('/api/health','/api/cloud/login','/api/cloud/register'):
            u=await asyncio.to_thread(cloud_user,req)
        if path not in ('/api/health','/api/cloud/login','/api/cloud/register') and not u:
            return JSONResponse({'detail':'Cần đăng nhập'},status_code=401,headers={'X-H2T-Login':'1','Cache-Control':'no-store'})
        if req.method=='POST' and u:
            kind='ai' if path in ('/api/reading','/api/intelligence/ask') else 'engine' if path in ('/api/chart','/api/dual','/api/ziwei-b') else None
            if kind and not await asyncio.to_thread(reserve,u['id'],kind):
                return JSONResponse({'detail':'Đã hết hạn mức yêu cầu hôm nay (UTC)'},status_code=429,headers={'Cache-Control':'no-store'})
        response=await call_next(req);response.headers['Cache-Control']='no-store';return response
    if path=='/' or (path.endswith('.html') and path!='/account.html'):
        if not await asyncio.to_thread(cloud_user,req):return RedirectResponse('/account.html',status_code=303)
    return await call_next(req)
@app.middleware('http')
async def security_headers(req:HTTPRequest,call_next):
    response=await call_next(req)
    response.headers['X-Content-Type-Options']='nosniff'
    response.headers['X-Frame-Options']='DENY'
    response.headers['Referrer-Policy']='no-referrer'
    response.headers['Permissions-Policy']='camera=(), microphone=(), geolocation=()'
    if req.url.path=='/' or req.url.path.endswith('.html'):response.headers['Cache-Control']='no-store'
    return response
app.mount('/', StaticFiles(directory=Path(__file__).parent/'static',html=True),name='web')
