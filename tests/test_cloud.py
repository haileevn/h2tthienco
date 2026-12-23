import cloud
import unittest,tempfile,os,time
from unittest.mock import patch
from fastapi.testclient import TestClient
from app import app
from cloud import db,hash_pw
class CloudTests(unittest.TestCase):
 def setUp(self):
  cloud.ATTEMPTS.clear()
  self.tmp=tempfile.TemporaryDirectory();self.addCleanup(self.tmp.cleanup);env=patch.dict(os.environ,{'H2T_DB_PATH':self.tmp.name+'/db.sqlite','H2T_INVITE_CODE':'test-invite-code-24-characters','H2T_ADMIN_EMAIL':'admin@example.com','H2T_COOKIE_SECURE':'1'});env.start();self.addCleanup(env.stop)
  self.a=self.client();self.b=self.client()
 def client(self):
  c=TestClient(app,base_url='https://testserver');c.headers['X-H2T-Request']='1';return c
 def register(self,c,email):return c.post('/api/cloud/register',json={'email':email,'password':'test-password-123','invite':'test-invite-code-24-characters'})
 def test_gate_csrf(self):
  self.assertEqual(self.a.get('/api/knowledge').status_code,401);self.assertEqual(self.a.get('/',follow_redirects=False).status_code,303);self.a.headers.pop('X-H2T-Request');self.assertEqual(self.register(self.a,'a@example.com').status_code,403)
 def test_register_admin_reserved(self):self.assertEqual(self.register(self.a,'admin@example.com').status_code,403)
 def test_profile_isolation(self):
  self.assertEqual(self.register(self.a,'a@example.com').status_code,200);self.assertEqual(self.register(self.b,'b@example.com').status_code,200)
  r=self.a.post('/api/cloud/profiles',json={'title':'Test','charts':{'tuvi':{'star':'test'}},'consent':True});self.assertEqual(r.status_code,200);path='/api/cloud/profiles/'+r.json()['id'];self.assertEqual(self.b.get(path).status_code,404);self.assertEqual(self.b.delete(path).status_code,404);self.assertEqual(self.a.get(path).status_code,200);self.assertEqual(self.a.delete(path).status_code,200)
 def test_admin(self):
  self.register(self.a,'a@example.com');self.assertEqual(self.a.get('/api/cloud/admin').status_code,403)
  with db() as c:c.execute("INSERT INTO users(email,pw,role,created) VALUES(?,?,'admin',?)",('admin@example.com',hash_pw('test-password-123'),int(time.time())))
  self.assertEqual(self.b.post('/api/cloud/login',json={'email':'admin@example.com','password':'test-password-123'}).status_code,200);u=self.a.get('/api/cloud/me').json()['id'];self.assertEqual(self.b.patch('/api/cloud/admin/users/'+str(u),json={'active':False}).status_code,200);self.assertEqual(self.a.get('/api/cloud/me').status_code,401)
 def test_logout_delete(self):
  self.register(self.a,'a@example.com');self.assertEqual(self.a.post('/api/cloud/logout').status_code,200);self.assertEqual(self.a.get('/api/cloud/me').status_code,401);self.assertEqual(self.a.post('/api/cloud/login',json={'email':'a@example.com','password':'test-password-123'}).status_code,200);self.assertEqual(self.a.request('DELETE','/api/cloud/account',json={'email':'a@example.com','password':'test-password-123'}).status_code,200);self.assertEqual(self.a.get('/api/cloud/me').status_code,401)
