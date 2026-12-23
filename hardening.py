"""Persistent daily request budgets; account owner data and operational helpers."""
import os, time, sqlite3
from datetime import datetime, timezone
from pathlib import Path
from fastapi import APIRouter, Request, HTTPException
from cloud import db, need
router=APIRouter(prefix='/api/cloud')
DEFAULTS={'ai':20,'engine':120}
def limit(kind):
    try: return max(0,min(10000,int(os.getenv('H2T_'+kind.upper()+'_DAILY_LIMIT',str(DEFAULTS[kind])))))
    except ValueError: return DEFAULTS[kind]
def day(): return datetime.now(timezone.utc).date().isoformat()
def reserve(uid,kind):
    with db() as c:
        c.execute('BEGIN IMMEDIATE')
        today=day()
        c.execute('DELETE FROM request_usage WHERE day < date(?,\'-30 days\')',(today,))
        row=c.execute('SELECT count FROM request_usage WHERE user_id=? AND day=? AND kind=?',(uid,today,kind)).fetchone()
        count=row[0] if row else 0
        if count>=limit(kind):return False
        c.execute('INSERT INTO request_usage(user_id,day,kind,count) VALUES(?,?,?,1) ON CONFLICT(user_id,day,kind) DO UPDATE SET count=count+1',(uid,today,kind))
        return True
@router.get('/usage')
def usage(req:Request):
    u=need(req);today=day()
    with db() as c:
        counts={r['kind']:r['count'] for r in c.execute('SELECT kind,count FROM request_usage WHERE user_id=? AND day=?',(u['id'],today))}
    return {'day_utc':today,'budgets':{k:{'used':counts.get(k,0),'limit':limit(k)} for k in DEFAULTS}}
