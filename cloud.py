"""Small single-instance, invitation-only account store. SQLite WAL on durable disk."""
import os, sqlite3, secrets, hashlib, hmac, time, json, re, threading
from pathlib import Path
from contextlib import contextmanager
from fastapi import APIRouter, Request, Response, HTTPException
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
router=APIRouter(prefix='/api/cloud')
COOKIE='h2t_session'; TTL=86400*7; LOCK=threading.Lock(); ATTEMPTS={}
SCHEMA='''CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,email TEXT UNIQUE NOT NULL,pw TEXT NOT NULL,role TEXT NOT NULL DEFAULT 'member',created INTEGER NOT NULL,active INTEGER NOT NULL DEFAULT 1);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS profiles(id TEXT PRIMARY KEY,user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,title TEXT NOT NULL,charts TEXT NOT NULL,updated INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS request_usage(user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,day TEXT NOT NULL,kind TEXT NOT NULL,count INTEGER NOT NULL,PRIMARY KEY(user_id,day,kind));
CREATE INDEX IF NOT EXISTS profiles_owner ON profiles(user_id); CREATE INDEX IF NOT EXISTS sessions_exp ON sessions(expires);'''
@contextmanager
def db():
    path=Path(os.getenv('H2T_DB_PATH','data/cloud.sqlite3'));path.parent.mkdir(parents=True,exist_ok=True)
    c=sqlite3.connect(path,timeout=10);c.row_factory=sqlite3.Row
    try:
        c.execute('PRAGMA foreign_keys=ON');c.execute('PRAGMA journal_mode=WAL');c.executescript(SCHEMA)
        yield c;c.commit()
    except BaseException:c.rollback();raise
    finally:c.close()
def hash_pw(pw,salt=None):
    salt=salt or secrets.token_hex(16)
    return salt+':'+hashlib.scrypt(pw.encode(),salt=bytes.fromhex(salt),n=16384,r=8,p=1,dklen=32).hex()
def verify_pw(pw,stored):
    return hmac.compare_digest(hash_pw(pw,stored.split(':')[0]),stored)
def digest(t):return hashlib.sha256(t.encode()).hexdigest()
def email_norm(s):
    s=s.strip().lower()
    if not re.fullmatch(r'[^\s@]+@[^\s@]+\.[^\s@]+',s):raise HTTPException(422,'Email không hợp lệ')
    return s
def user(req):
    token=req.cookies.get(COOKIE,'')
    if not token or len(token)>100:return None
    with db() as c:
        row=c.execute('SELECT u.id,u.email,u.role FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND s.expires>? AND u.active=1',(digest(token),int(time.time()))).fetchone()
        return dict(row) if row else None
def need(req,admin=False):
    u=user(req)
    if not u:raise HTTPException(401,'Cần đăng nhập')
    if admin and u['role']!='admin':raise HTTPException(403,'Chỉ quản trị viên')
    return u
def throttle(req,email):
    host=req.client.host if req.client else 'unknown'; key=(host,email); ipkey=(host,'*'); now=time.monotonic()
    with LOCK:
        for k,(start,n) in list(ATTEMPTS.items()):
            if now-start>600:ATTEMPTS.pop(k,None)
        if key not in ATTEMPTS and len(ATTEMPTS)>=1998:raise HTTPException(429,'Quá nhiều yêu cầu, thử lại sau')
        start,n=ATTEMPTS.get(key,(now,0));
        if n>=8:raise HTTPException(429,'Quá nhiều lần thử, đợi 10 phút')
        ipstart,ipn=ATTEMPTS.get(ipkey,(now,0))
        if ipn>=40:raise HTTPException(429,'Quá nhiều lần thử từ địa chỉ này')
        ATTEMPTS[key]=(start,n+1);ATTEMPTS[ipkey]=(ipstart,ipn+1)
def session(c,response,uid):
    raw=secrets.token_urlsafe(32);now=int(time.time());c.execute('DELETE FROM sessions WHERE expires<=?',(now,));c.execute('INSERT INTO sessions VALUES(?,?,?)',(digest(raw),uid,now+TTL));response.set_cookie(COOKIE,raw,max_age=TTL,httponly=True,secure=os.getenv('H2T_COOKIE_SECURE','1')!='0',samesite='strict',path='/')
class Login(BaseModel):
    email:str=Field(max_length=254);password:str=Field(min_length=12,max_length=128)
class Signup(Login):invite:str=Field(max_length=256)
@router.post('/register')
def register(req:Request,res:Response,body:Signup):
    email=email_norm(body.email);throttle(req,email);expected=os.getenv('H2T_INVITE_CODE','')
    if len(expected)<24:raise HTTPException(503,'Đăng ký chưa được bật')
    if not hmac.compare_digest(body.invite,expected):raise HTTPException(403,'Mã mời không hợp lệ')
    pw=hash_pw(body.password)
    with db() as c:
        c.execute('BEGIN IMMEDIATE')
        # Admin is explicitly configured, never awarded to the first public registrant.
        admin_email=os.getenv('H2T_ADMIN_EMAIL','').strip().lower()
        role='admin' if email==admin_email and admin_email else 'member'
        if role=='admin':
            # Local bootstrap provisions admin; shared invites cannot claim it.
            raise HTTPException(403,'Tài khoản quản trị phải được tạo bằng lệnh bootstrap')
        try: uid=c.execute('INSERT INTO users(email,pw,role,created) VALUES(?,?,?,?)',(email,pw,role,int(time.time()))).lastrowid
        except sqlite3.IntegrityError:raise HTTPException(409,'Email đã được sử dụng')
        session(c,res,uid)
    return {'email':email,'role':role}
@router.post('/login')
def login(req:Request,res:Response,body:Login):
    email=email_norm(body.email);throttle(req,email)
    with db() as c:
        row=c.execute('SELECT * FROM users WHERE email=?',(email,)).fetchone()
        stored=row['pw'] if row else '00'*16+':'+'00'*32
        ok=verify_pw(body.password,stored)
        if not row or not ok or not row['active']:raise HTTPException(401,'Email hoặc mật khẩu không hợp lệ')
        session(c,res,row['id']);return {'email':email,'role':row['role']}
@router.post('/logout')
def logout(req:Request,res:Response):
    with db() as c:c.execute('DELETE FROM sessions WHERE token=?',(digest(req.cookies.get(COOKIE,'')),))
    res.delete_cookie(COOKIE,path='/',secure=os.getenv('H2T_COOKIE_SECURE','1')!='0',httponly=True,samesite='strict');return {'ok':True}
@router.get('/me')
def me(req:Request):return need(req)
class Profile(BaseModel):
    title:str=Field(min_length=1,max_length=100);charts:dict;consent:bool=False
@router.get('/profiles')
def profiles(req:Request):
    u=need(req)
    with db() as c:return {'items':[dict(r) for r in c.execute('SELECT id,title,updated FROM profiles WHERE user_id=? ORDER BY updated DESC',(u['id'],))]}
@router.post('/profiles')
def save(req:Request,body:Profile):
    u=need(req)
    if not body.consent:raise HTTPException(400,'Cần đồng ý lưu dữ liệu trên máy chủ')
    if not body.charts or set(body.charts)-{'tuvi','battu','kymon'} or any(not isinstance(v,dict) for v in body.charts.values()):raise HTTPException(422,'JSON phải gồm tuvi, battu hoặc kymon')
    raw=json.dumps(body.charts,ensure_ascii=False)
    if len(raw.encode())>200000:raise HTTPException(413,'Dữ liệu quá lớn')
    id=secrets.token_hex(16)
    with db() as c:
        c.execute('BEGIN IMMEDIATE')
        if c.execute('SELECT COUNT(*) FROM profiles WHERE user_id=?',(u['id'],)).fetchone()[0]>=100:raise HTTPException(409,'Tối đa 100 hồ sơ mỗi tài khoản')
        c.execute('INSERT INTO profiles VALUES(?,?,?,?,?)',(id,u['id'],body.title,raw,int(time.time())))
    return {'id':id}
@router.get('/profiles/{id}')
def profile(req:Request,id:str):
    u=need(req)
    with db() as c:
        r=c.execute('SELECT id,title,charts,updated FROM profiles WHERE user_id=? AND id=?',(u['id'],id)).fetchone()
        if not r:raise HTTPException(404,'Không tìm thấy hồ sơ')
        return {**dict(r),'charts':json.loads(r['charts'])}
@router.delete('/profiles/{id}')
def delete(req:Request,id:str):
    u=need(req)
    with db() as c:
        if c.execute('DELETE FROM profiles WHERE user_id=? AND id=?',(u['id'],id)).rowcount!=1:raise HTTPException(404,'Không tìm thấy hồ sơ')
    return {'ok':True}
@router.get('/admin')
def admin(req:Request):
    need(req,True)
    with db() as c:return {'users':[dict(r) for r in c.execute('SELECT id,email,role,active,created FROM users ORDER BY created DESC LIMIT 500')],'profile_count':c.execute('SELECT COUNT(*) FROM profiles').fetchone()[0]}
class Active(BaseModel):active:bool
@router.patch('/admin/users/{id}')
def active(req:Request,id:int,body:Active):
    u=need(req,True)
    if id==u['id']:raise HTTPException(400,'Không thể tự khóa tài khoản')
    with db() as c:
        if c.execute("UPDATE users SET active=? WHERE id=? AND role='member'",(int(body.active),id)).rowcount!=1:raise HTTPException(404,'Không tìm thấy thành viên')
        if not body.active:c.execute('DELETE FROM sessions WHERE user_id=?',(id,))
    return {'ok':True}
@router.delete('/account')
def delete_account(req:Request,res:Response,body:Login):
    u=need(req)
    if u['role']=='admin':raise HTTPException(403,'Quản trị viên không thể tự xóa')
    with db() as c:
        row=c.execute('SELECT pw FROM users WHERE id=?',(u['id'],)).fetchone()
        if email_norm(body.email)!=u['email'] or not verify_pw(body.password,row['pw']):raise HTTPException(401,'Xác nhận mật khẩu không đúng')
        c.execute('DELETE FROM users WHERE id=?',(u['id'],))
    res.delete_cookie(COOKIE,path='/',secure=os.getenv('H2T_COOKIE_SECURE','1')!='0',httponly=True,samesite='strict');return {'ok':True}
class PasswordChange(BaseModel):
    current_password:str=Field(min_length=12,max_length=128)
    new_password:str=Field(min_length=12,max_length=128)
@router.post('/password')
def change_password(req:Request,res:Response,body:PasswordChange):
    u=need(req);throttle(req,u['email'])
    if body.current_password==body.new_password:raise HTTPException(422,'Mật khẩu mới phải khác mật khẩu hiện tại')
    with db() as c:
        c.execute('BEGIN IMMEDIATE')
        row=c.execute('SELECT pw,active FROM users WHERE id=?',(u['id'],)).fetchone()
        if not row or not row['active'] or not verify_pw(body.current_password,row['pw']):raise HTTPException(401,'Mật khẩu hiện tại không đúng')
        c.execute('UPDATE users SET pw=? WHERE id=?',(hash_pw(body.new_password),u['id']))
        c.execute('DELETE FROM sessions WHERE user_id=?',(u['id'],))
        session(c,res,u['id'])
    return {'ok':True}
@router.get('/export')
def export_account(req:Request):
    u=need(req)
    with db() as c:
        items=[{**dict(r),'charts':json.loads(r['charts'])} for r in c.execute('SELECT id,title,charts,updated FROM profiles WHERE user_id=? ORDER BY updated DESC',(u['id'],))]
    return {'account':{'email':u['email'],'role':u['role']},'profiles':items}
@router.put('/profiles/{id}')
def update_profile(req:Request,id:str,body:Profile):
    u=need(req)
    if not body.consent:raise HTTPException(400,'Cần đồng ý lưu dữ liệu trên máy chủ')
    if not body.charts or set(body.charts)-{'tuvi','battu','kymon'} or any(not isinstance(v,dict) for v in body.charts.values()):raise HTTPException(422,'JSON phải gồm tuvi, battu hoặc kymon')
    raw=json.dumps(body.charts,ensure_ascii=False)
    if len(raw.encode())>200000:raise HTTPException(413,'Dữ liệu quá lớn')
    with db() as c:
        if c.execute('UPDATE profiles SET title=?,charts=?,updated=? WHERE id=? AND user_id=?',(body.title,raw,int(time.time()),id,u['id'])).rowcount!=1:raise HTTPException(404,'Không tìm thấy hồ sơ')
    return {'id':id}
def bootstrap():
    import getpass
    email=email_norm(os.environ['H2T_ADMIN_EMAIL']);pw=getpass.getpass('Admin password (12–128 characters): ')
    if not 12<=len(pw)<=128:raise SystemExit('Invalid password length')
    with db() as c:
        c.execute('BEGIN IMMEDIATE');c.execute("INSERT INTO users(email,pw,role,created) VALUES(?,?,'admin',?)",(email,hash_pw(pw),int(time.time())))
    print('Admin created')
if __name__=='__main__':bootstrap()
