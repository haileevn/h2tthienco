import os,tempfile,unittest
from unittest.mock import patch
from fastapi.testclient import TestClient
from app import app
from cloud import ATTEMPTS,db
from knowledge import ranked,chart_refs
class KnowledgeProTests(unittest.TestCase):
 def setUp(self):
  ATTEMPTS.clear(); self.tmp=tempfile.TemporaryDirectory();self.addCleanup(self.tmp.cleanup)
  env=patch.dict(os.environ,{'H2T_DB_PATH':self.tmp.name+'/db.sqlite','H2T_INVITE_CODE':'test-invite-code-24-characters','H2T_ADMIN_EMAIL':'','H2T_EMBEDDING_MODEL_PATH':''});env.start();self.addCleanup(env.stop)
  self.a=TestClient(app,base_url='https://testserver');self.b=TestClient(app,base_url='https://testserver')
  for c,email in [(self.a,'a@example.com'),(self.b,'b@example.com')]:
   c.headers['X-H2T-Request']='1';self.assertEqual(c.post('/api/cloud/register',json={'email':email,'password':'test-password-123','invite':'test-invite-code-24-characters'}).status_code,200)
  with db() as c:c.execute("UPDATE users SET role='admin' WHERE email='a@example.com'")
  self.path='/api/knowledge-pro/documents';self.doc={'title':'Sao thử nghiệm riêng','mode':'tuvi','body':'Tri thức thử nghiệm','source':'H2T test','license':'own','rights_confirmed':True}
 def test_permissions(self):
  self.assertEqual(self.b.post(self.path,json=self.doc).status_code,403);self.assertEqual(self.b.get(self.path).status_code,403)
 def test_publish(self):
  r=self.a.post(self.path,json=self.doc);self.assertEqual(r.status_code,200);i=r.json()['id'];self.assertNotIn(i,[d['id'] for d in ranked('thử nghiệm riêng')[0]])
  self.assertEqual(self.a.put(self.path+'/'+i,json={**self.doc,'published':True}).status_code,200);self.assertIn(i,[d['id'] for d in ranked('thử nghiệm riêng')[0]]);self.assertIn(i,[d['id'] for d in chart_refs({'tuvi':{'star':'Sao thử nghiệm riêng'}},'thử nghiệm riêng')]);self.assertEqual(self.a.delete(self.path+'/'+i).status_code,200);self.assertNotIn(i,[d['id'] for d in ranked('thử nghiệm riêng')[0]])
 def test_rights(self):
  self.assertEqual(self.a.post(self.path,json={**self.doc,'rights_confirmed':False}).status_code,422);self.assertEqual(self.a.post(self.path,json={**self.doc,'reference':'javascript:alert(1)'}).status_code,422)
 def test_hybrid(self):
  with patch('knowledge.semantic_scores',side_effect=lambda q,d:[.8]+[0]*(len(d)-1)):
   items,method=ranked('unmatchedphrase','tuvi');self.assertEqual(method,'hybrid local embeddings');self.assertEqual(len(items),1)
 def test_lexical(self):
  items,method=ranked('tu vi','tuvi');self.assertEqual(method,'lexical retrieval');self.assertTrue(items)
 def test_admin_page(self):self.assertEqual(self.a.get('/knowledge-admin.html').status_code,200)
