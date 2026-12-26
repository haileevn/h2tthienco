/* H2T Linh So: explicit deterministic conventions, not a scientific prediction. */
(function(root){
'use strict';
const names=['Càn','Đoài','Ly','Chấn','Tốn','Khảm','Cấn','Khôn'];
const bits=['111','110','101','100','011','010','001','000']; // bottom to top
const hexNames=[
['Thuần Càn','Thiên Trạch Lý','Thiên Hỏa Đồng Nhân','Thiên Lôi Vô Vọng','Thiên Phong Cấu','Thiên Thủy Tụng','Thiên Sơn Độn','Thiên Địa Bĩ'],
['Trạch Thiên Quải','Thuần Đoài','Trạch Hỏa Cách','Trạch Lôi Tùy','Trạch Phong Đại Quá','Trạch Thủy Khốn','Trạch Sơn Hàm','Trạch Địa Tụy'],
['Hỏa Thiên Đại Hữu','Hỏa Trạch Khuê','Thuần Ly','Hỏa Lôi Phệ Hạp','Hỏa Phong Đỉnh','Hỏa Thủy Vị Tế','Hỏa Sơn Lữ','Hỏa Địa Tấn'],
['Lôi Thiên Đại Tráng','Lôi Trạch Quy Muội','Lôi Hỏa Phong','Thuần Chấn','Lôi Phong Hằng','Lôi Thủy Giải','Lôi Sơn Tiểu Quá','Lôi Địa Dự'],
['Phong Thiên Tiểu Súc','Phong Trạch Trung Phu','Phong Hỏa Gia Nhân','Phong Lôi Ích','Thuần Tốn','Phong Thủy Hoán','Phong Sơn Tiệm','Phong Địa Quan'],
['Thủy Thiên Nhu','Thủy Trạch Tiết','Thủy Hỏa Ký Tế','Thủy Lôi Truân','Thủy Phong Tỉnh','Thuần Khảm','Thủy Sơn Kiển','Thủy Địa Tỷ'],
['Sơn Thiên Đại Súc','Sơn Trạch Tổn','Sơn Hỏa Bí','Sơn Lôi Di','Sơn Phong Cổ','Sơn Thủy Mông','Thuần Cấn','Sơn Địa Bác'],
['Địa Thiên Thái','Địa Trạch Lâm','Địa Hỏa Minh Di','Địa Lôi Phục','Địa Phong Thăng','Địa Thủy Sư','Địa Sơn Khiêm','Thuần Khôn']];
const element=['','Thủy','Thổ','Mộc','Mộc','Thổ','Kim','Kim','Thổ','Hỏa'];
const cycle=['Mộc','Hỏa','Thổ','Kim','Thủy'];
const folk={'68':'Lộc phát','86':'Phát lộc','39':'Thần tài nhỏ','79':'Thần tài lớn','38':'Ông địa nhỏ','78':'Ông địa lớn','88':'Song phát','99':'Trường cửu'};
const sum=a=>a.reduce((s,x)=>s+x,0);
function normalize(s,kind){let v=s.trim().replace(/[\s.()-]/g,'');if(kind==='sim'){if(/^\+84\d{9}$/.test(v))v='0'+v.slice(3);if(!/^0\d{9}$/.test(v))throw Error('SIM phải có 10 chữ số bắt đầu bằng 0 hoặc +84 tương ứng');}else if(kind==='plate'){if(!/^\d{5}$/.test(v))throw Error('Chỉ nhập 5 chữ số cuối biển xe');}else throw Error('Loại dãy số không hợp lệ');return v}
function hex(lines){const lower=bits.indexOf(lines.slice(0,3)),upper=bits.indexOf(lines.slice(3));if(lower<0||upper<0)throw Error('Hào không hợp lệ');return {name:hexNames[upper][lower],upper:names[upper],lower:names[lower],lines}}
function analyze(s,kind='sim',master='',period=9){const number=normalize(s,kind),a=Array.from(number,Number),total=sum(a),even=a.filter(x=>x%2===0).length;const counts=Object.fromEntries(cycle.map(x=>[x,0]));let unassigned=0;for(const x of a){if(element[x])counts[element[x]]++;else unassigned++}const relation={same:0,support:0,other:0,unassigned};if(cycle.includes(master)){const prev=cycle[(cycle.indexOf(master)+4)%5];relation.same=counts[master];relation.support=counts[prev];relation.other=a.length-unassigned-relation.same-relation.support}
let divination=null;if(kind==='sim'){const upperSum=sum(a.slice(0,5)),lowerSum=sum(a.slice(5)),upper=(upperSum%8||8)-1,lower=(lowerSum%8||8)-1,lines=bits[lower]+bits[upper],moving=total%6||6;const changed=lines.split('');changed[moving-1]=changed[moving-1]==='1'?'0':'1';divination={upperSum,lowerSum,main:hex(lines),mutual:lines==='111111'||lines==='000000'?null:hex(lines.slice(1,4)+lines.slice(2,5)),moving,changed:hex(changed.join(''))}}
const pairs=[];for(let i=0;i<number.length-1;i++){const p=number.slice(i,i+2);if(folk[p])pairs.push({pair:p,meaning:folk[p],position:i+1})}return {number,total,even,odd:a.length-even,nut:total%10,counts,unassigned,relation,master,period,periodCount:a.filter(x=>x===period).length,pairs,divination}}
const api={normalize,analyze,hex};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.H2TLinhSo=api;
})(typeof globalThis!=='undefined'?globalThis:this);