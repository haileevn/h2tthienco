import os, tempfile, sqlite3, unittest
from unittest.mock import patch
from fastapi.testclient import TestClient
from app import app
from cloud import ATTEMPTS
from backup import backup
class HardeningTests(unittest.TestCase):
 def setUp(self):
  ATTEMPTS.clear();self.tmp=tempfile.TemporaryDirectory();self.addCleanup(self.tmp.cleanup)
  self.env=patch.dict(os.environ,{'H2T_DB_PATH':self.tmp.name+'/db.sqlite','H2T_INVITE_CODE':'test-invite-code-24-characters','H2T_ADMIN_EMAIL':'','H2T_COOKIE_SECURE':'1','H2T_AI_DAILY_LIMIT':'2','H2T_ENGINE_DAILY_LIMIT':'1'});self.env.start();self.addCleanup(self.env.stop)
  self.a=self.client();self.b=self.client();self.register(self.a,'a@example.com');self.register(self.b,'b@example.com')
 def client(self):
  c=TestClient(app,base_url='https://testserver');c.headers['X-H2T-Request']='1';return c
 def register(self,c,email):self.assertEqual(c.post('/api/cloud/register',json={'email':email,'password':'test-password-123','invite':'test-invite-code-24-characters'}).status_code,200)
 def test_quota_isolation(self):
  for _ in range(2):self.assertNotEqual(self.a.post('/api/intelligence/ask',json={}).status_code,429)
  self.assertEqual(self.a.post('/api/reading',json={}).status_code,429);self.assertNotEqual(self.b.post('/api/reading',json={}).status_code,429)
  self.assertEqual(self.a.get('/api/cloud/usage').json()['budgets']['ai'],{'used':2,'limit':2})
 def test_engine_budget(self):
  self.assertNotEqual(self.a.post('/api/chart',json={}).status_code,429);self.assertEqual(self.a.post('/api/dual',json={}).status_code,429)
 def test_password(self):
  old=self.client();old.cookies.update(self.a.cookies);r=self.a.post('/api/cloud/password',json={'current_password':'test-password-123','new_password':'new-password-12345'});self.assertEqual(r.status_code,200);self.assertEqual(old.get('/api/cloud/me').status_code,401);self.assertEqual(self.a.get('/api/cloud/me').status_code,200)
  self.assertEqual(old.post('/api/cloud/login',json={'email':'a@example.com','password':'test-password-123'}).status_code,401)
  self.assertEqual(old.post('/api/cloud/login',json={'email':'a@example.com','password':'new-password-12345'}).status_code,200)
 def test_update_export(self):
  data={'title':'Original','charts':{'tuvi':{'x':1}},'consent':True};p='/api/cloud/profiles/'+self.a.post('/api/cloud/profiles',json=data).json()['id'];self.assertEqual(self.b.put(p,json=data).status_code,404);self.assertEqual(self.a.put(p,json={**data,'title':'New'}).status_code,200);self.assertEqual(self.a.get('/api/cloud/export').json()['profiles'][0]['title'],'New');self.assertEqual(self.b.get('/api/cloud/export').json()['profiles'],[])
 def test_backup(self):
  p=backup(self.tmp.name+'/backup.sqlite');self.assertEqual(p.stat().st_mode&0o777,0o600)
  with sqlite3.connect(p) as c:self.assertEqual(c.execute('SELECT COUNT(*) FROM users').fetchone()[0],2)
  with self.assertRaises(FileExistsError):backup(p)
 def test_headers(self):
  r=self.a.get('/account.html');self.assertEqual(r.headers['X-Frame-Options'],'DENY');self.assertEqual(r.headers['Cache-Control'],'no-store')
