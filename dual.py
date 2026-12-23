import json, subprocess, tempfile, os
from pathlib import Path
from datetime import date
from typing import Literal
from pydantic import BaseModel, Field
from fastapi import HTTPException
class Birth(BaseModel):
    year:int=Field(ge=1900,le=2099)
    month:int=Field(ge=1,le=12)
    day:int=Field(ge=1,le=31)
    clockHour:int=Field(ge=0,le=23)
    clockMinute:int=Field(ge=0,le=59)
    utcOffsetMinutes:int=Field(ge=-720,le=840)
    longitude:float=Field(ge=-180,le=180)
    gender:Literal['male','female']
    lateZishi:Literal['next-day','current-day']='next-day'
class Dual(BaseModel):
    birth:Birth
    python_input:dict

def calculate(birth):
    try: date(birth.year,birth.month,birth.day)
    except ValueError: raise HTTPException(422,'Ngay sinh khong hop le')
    root=Path('/opt/ziwei')
    if not (root/'bridge.ts').exists(): raise HTTPException(503,'Engine B chua duoc cai dat')
    with tempfile.TemporaryDirectory() as tmp:
        p=Path(tmp)/'birth.json';p.write_text(birth.model_dump_json() if hasattr(birth,'model_dump_json') else birth.json())
        try:
            r=subprocess.run([str(root/'node_modules/.bin/tsx'),str(root/'bridge.ts'),str(p)],cwd=root,capture_output=True,text=True,timeout=30)
        except subprocess.TimeoutExpired: raise HTTPException(504,'Engine B timeout')
        if r.returncode: raise HTTPException(502,'Engine B loi; xem kiem thu build')
        try: return json.loads(r.stdout)
        except ValueError: raise HTTPException(502,'Engine B output invalid')
