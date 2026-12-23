"""Approximate astronomical Vietnamese lunar calendar, fixed UTC+7.
Meeus-style new moon/solar longitude series; not an ephemeris-grade service.
"""
import math, calendar
from datetime import date, datetime, timedelta
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, Field
router=APIRouter(prefix='/api/calendar')
R=math.pi/180
CAN='Giáp Ất Bính Đinh Mậu Kỷ Canh Tân Nhâm Quý'.split()
CHI='Tý Sửu Dần Mão Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi'.split()
ELEMENTS=['Mộc','Mộc','Hỏa','Hỏa','Thổ','Thổ','Kim','Kim','Thủy','Thủy']
TERMS=['Xuân phân','Thanh minh','Cốc vũ','Lập hạ','Tiểu mãn','Mang chủng','Hạ chí','Tiểu thử','Đại thử','Lập thu','Xử thử','Bạch lộ','Thu phân','Hàn lộ','Sương giáng','Lập đông','Tiểu tuyết','Đại tuyết','Đông chí','Tiểu hàn','Đại hàn','Lập xuân','Vũ thủy','Kinh trập']
def jd(d): return d.toordinal()+1721425
def new_moon(k):
    t=k/1236.85; t2=t*t; t3=t2*t
    j=2415020.75933+29.53058868*k+0.0001178*t2-0.000000155*t3+0.00033*math.sin((166.56+132.87*t-0.009173*t2)*R)
    m=359.2242+29.10535608*k-0.0000333*t2-0.00000347*t3
    mp=306.0253+385.81691806*k+0.0107306*t2+0.00001236*t3
    f=21.2964+390.67050646*k-0.0016528*t2-0.00000239*t3
    s=lambda x:math.sin(x*R)
    c=(0.1734-0.000393*t)*s(m)+0.0021*s(2*m)-0.4068*s(mp)+0.0161*s(2*mp)-0.0004*s(3*mp)+0.0104*s(2*f)-0.0051*s(m+mp)-0.0074*s(m-mp)+0.0004*s(2*f+m)-0.0004*s(2*f-m)-0.0006*s(2*f+mp)+0.0010*s(2*f-mp)+0.0005*s(2*mp+m)
    dt=(-0.000278+0.000265*t+0.000262*t2) if t>=-11 else (0.001+0.000839*t+0.0002261*t2-0.00000845*t3-0.000000081*t*t3)
    return math.floor(j+c-dt+0.5+7/24)
def longitude(j):
    t=(j-2451545.0)/36525; t2=t*t
    m=(357.52910+35999.05030*t-0.0001559*t2-0.00000048*t*t2)*R
    l=280.46645+36000.76983*t+0.0003032*t2+(1.914600-0.004817*t-0.000014*t2)*math.sin(m)+(0.019993-0.000101*t)*math.sin(2*m)+0.000290*math.sin(3*m)
    return l%360
def sector(j): return int(longitude(j-0.5-7/24)/30)
def month11(y):
    k=math.floor((jd(date(y,12,31))-2415021.076998695)/29.530588853); n=new_moon(k)
    return new_moon(k-1) if sector(n)>=9 else n
def leap_offset(a):
    k=math.floor(0.5+(a-2415021.076998695)/29.530588853); last=sector(new_moon(k+1)); i=2
    while i<14:
        arc=sector(new_moon(k+i))
        if arc==last: break
        last=arc; i+=1
    return i-1
def lunar(d):
    j=jd(d); k=math.floor((j-2415021.076998695)/29.530588853); start=new_moon(k+1)
    if start>j: start=new_moon(k)
    a=b=month11(d.year)
    if a>=start: y=d.year; a=month11(d.year-1)
    else: y=d.year+1; b=month11(d.year+1)
    day=j-start+1; diff=(start-a)//29; month=diff+11; leap=False
    if b-a>365:
        off=leap_offset(a)
        if diff>=off: month=diff+10; leap=diff==off
    if month>12: month-=12
    if month>=11 and diff<4: y-=1
    return {'day':day,'month':month,'year':y,'leap':leap}
def info(d):
    l=lunar(d); j=jd(d); a=(j+9)%10; b=(j+1)%12; y=l['year']; s=longitude(j-7/24)
    return {'solar':d.isoformat(),'lunar':l,'day_can_chi':CAN[a]+' '+CHI[b],'year_can_chi':CAN[(y+6)%10]+' '+CHI[(y+8)%12],'day_stem_element':ELEMENTS[a],'term':TERMS[int(s/15)],'solar_longitude_approx':round(s,2)}
@router.get('/month')
def month(year:int=Query(ge=1901,le=2098),month:int=Query(ge=1,le=12)):
    return {'timezone':'UTC+07:00','method':'approximate astronomical series; solar terms sampled at local noon','days':[info(date(year,month,d)) for d in range(1,calendar.monthrange(year,month)[1]+1)]}
class SolarTime(BaseModel):
    local:str=Field(max_length=25)
    longitude:float=Field(ge=-180,le=180)
    utc_offset_minutes:int=Field(ge=-720,le=840)
@router.post('/solar-time')
def solar_time(req:SolarTime):
    try:
        dt=datetime.fromisoformat(req.local)
        if dt.tzinfo is not None or not 1901<=dt.year<=2098: raise ValueError()
    except ValueError: raise HTTPException(422,'Ngày giờ địa phương không hợp lệ')
    gamma=2*math.pi/(366 if calendar.isleap(dt.year) else 365)*(dt.timetuple().tm_yday-1+(dt.hour+dt.minute/60-12)/24)
    e=229.18*(0.000075+0.001868*math.cos(gamma)-0.032077*math.sin(gamma)-0.014615*math.cos(2*gamma)-0.040849*math.sin(2*gamma))
    correction=e+4*req.longitude-req.utc_offset_minutes
    true=dt+timedelta(minutes=correction)
    return {'local':dt.isoformat(timespec='minutes'),'apparent_solar_approx':true.isoformat(timespec='seconds'),'correction_minutes':round(correction,2),'equation_of_time_minutes':round(e,2),'hour_branch':CHI[((true.hour+1)//2)%12],'warning':'Xấp xỉ; không tự áp dụng quy tắc đổi ngày giờ Tý. Kiểm tra múi giờ lịch sử.'}
