import cloud
import unittest, tempfile, os
from unittest.mock import patch
from datetime import date
from calendar_vn import lunar,info,solar_time,SolarTime
from app import app
from fastapi.testclient import TestClient
class CalendarTests(unittest.TestCase):
 def test_tet(self):
  for y,m,d in [(2024,2,10),(2025,1,29),(2026,2,17)]: self.assertEqual(lunar(date(y,m,d)),{'day':1,'month':1,'year':y,'leap':False})
 def test_leap(self): self.assertEqual(lunar(date(2023,3,22)),{'day':1,'month':2,'year':2023,'leap':True})
 def test_month(self):
  cloud.ATTEMPTS.clear()
  tmp=tempfile.TemporaryDirectory();self.addCleanup(tmp.cleanup);env=patch.dict(os.environ,{'H2T_DB_PATH':tmp.name+'/db.sqlite','H2T_INVITE_CODE':'test-invite-code-24-characters','H2T_ADMIN_EMAIL':''});env.start();self.addCleanup(env.stop);c=TestClient(app,base_url='https://testserver');c.headers['X-H2T-Request']='1';self.assertEqual(c.post('/api/cloud/register',json={'email':'test@example.com','password':'test-password-123','invite':'test-invite-code-24-characters'}).status_code,200);self.assertEqual(len(c.get('/api/calendar/month?year=2024&month=2').json()['days']),29);self.assertEqual(c.get('/api/calendar/month?year=2024&month=13').status_code,422)
 def test_solar(self): self.assertLess(abs(solar_time(SolarTime(local='2026-02-17T12:00',longitude=105,utc_offset_minutes=420))['correction_minutes']),20)
