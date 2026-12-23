import { generateTrueSolarChart } from './lib/ziwei/chart-entry';
import { readFileSync } from 'node:fs';
const p=JSON.parse(readFileSync(process.argv[2],'utf8'));
const {year,month,day,clockHour,clockMinute,utcOffsetMinutes,gender,longitude,lateZishi}=p;
const chart=generateTrueSolarChart({year,month,day,hour:0,gender,longitude},{year,month,day,clockHour,clockMinute,utcOffsetMinutes},{lateZishi});
process.stdout.write(JSON.stringify(chart));
