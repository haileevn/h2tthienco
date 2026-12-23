import cloud
import os, unittest, tempfile
from unittest.mock import patch
from fastapi.testclient import TestClient
from app import app
import intelligence

class IntelligenceTests(unittest.TestCase):
    def setUp(self):
        cloud.ATTEMPTS.clear()
        self.env=patch.dict(os.environ,{'AI_ACCESS_TOKEN':'test-secret','AI_API_KEY':'test-key','AI_MODEL':'test-model','AI_CACHE':'1','AI_SECONDARY_API_KEY':'','AI_SECONDARY_MODEL':''});self.env.start();self.addCleanup(self.env.stop)
        intelligence.CACHE.clear();self.client=TestClient(app,base_url="https://testserver"); self.tmp=tempfile.TemporaryDirectory();self.addCleanup(self.tmp.cleanup);self.db_env=patch.dict(os.environ,{"H2T_DB_PATH":self.tmp.name+"/db.sqlite","H2T_INVITE_CODE":"test-invite-code-24-characters","H2T_ADMIN_EMAIL":""});self.db_env.start();self.addCleanup(self.db_env.stop);self.client.headers["X-H2T-Request"]="1";self.assertEqual(self.client.post("/api/cloud/register",json={"email":"test@example.com","password":"test-password-123","invite":"test-invite-code-24-characters"}).status_code,200)
        self.body={'mode':'tuvi','charts':{'tuvi':{'star':'紫微'}},'question':'Giải thích sao Tử Vi','consent':True};self.headers={'X-AI-Access':'test-secret'}
    def post(self,**changes):return self.client.post('/api/intelligence/ask',json={**self.body,**changes},headers=self.headers)
    def test_config_no_secrets(self):
        r=self.client.get('/api/intelligence/config');self.assertEqual(r.status_code,200);self.assertNotIn('test-key',r.text);self.assertNotIn('test-secret',r.text)
    def test_access(self):self.assertEqual(self.client.post('/api/intelligence/ask',json=self.body).status_code,401)
    def test_legacy_protected(self):self.assertEqual(self.client.post('/api/reading',json={'charts':self.body['charts']}).status_code,401)
    def test_consent(self):self.assertEqual(self.post(consent=False).status_code,400)
    def test_fusion_requires_three(self):self.assertEqual(self.post(mode='fusion').status_code,422)
    def test_unconfigured_provider(self):self.assertEqual(self.post(provider='secondary').status_code,503)
    def test_mock_ai_and_cache(self):
        with patch('intelligence.request_ai',return_value=('Luận giải thử nghiệm',{'total_tokens':90})) as mock:
            first=self.post();second=self.post();self.assertEqual(first.status_code,200);self.assertFalse(first.json()['cached']);self.assertTrue(second.json()['cached']);self.assertIsNone(second.json()['usage']);self.assertTrue(first.json()['sources']);self.assertEqual(mock.call_count,1)
    def test_failure(self):
        with patch('intelligence.request_ai',side_effect=ValueError('test-key')):
            r=self.post();self.assertEqual(r.status_code,502);self.assertNotIn('test-key',r.text)
    def test_pages(self):
        for path in ['/','/dual.html','/knowledge.html','/intelligence.html','/intelligence.js']:
            self.assertEqual(self.client.get(path).status_code,200)
    def test_fusion(self):
        with patch('intelligence.request_ai',return_value=('Tổng hợp',{})) as mock:
            r=self.post(mode='fusion',charts={m:{'term':'Ngũ hành'} for m in ('tuvi','battu','kymon')});self.assertEqual(r.status_code,200);self.assertIn('Tam thuật hợp luận',mock.call_args.args[-1][0]['content'])
if __name__=='__main__':unittest.main()
