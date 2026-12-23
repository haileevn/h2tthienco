/**
 * H2T Nagi Signature · Bold design 2.0.1.
 * The approved B character: sculpted jade, almond eyes, paired temple strokes.
 * SVG only. Application state changes only through explicit setState calls.
 */
export const NAGI_PALETTE=Object.freeze({
  body:'#3F774A',belly:'#F2E6C5',ink:'#193E2B',highlight:'#8EBB7E',shadow:'#1E4B32',bellyShadow:'#C5B582',
});
export const NAGI_STATES=Object.freeze([
  {id:'idle',label:'Chờ thao tác',description:'Dáng cuộn vững, ánh nhìn tự tin và bình tĩnh.'},
  {id:'welcome',label:'Chào đón',description:'Nghiêng mình, nâng đuôi chào bằng một nhịp mềm.'},
  {id:'thinking',label:'Suy nghĩ',description:'Ngước nhìn, cuộn đuôi gần má để cân nhắc.'},
  {id:'working',label:'Làm việc',description:'Hạ thân và hướng ánh nhìn vào việc đang làm.'},
  {id:'loading',label:'Đang xử lý',description:'Thân cuộn rộng, một nhịp chuyển động theo vòng thân.'},
  {id:'success',label:'Hoàn tất',description:'Vươn người cùng đôi mắt cười sau kết quả đã xác nhận.'},
  {id:'error',label:'Có lỗi',description:'Hạ đầu bối rối, chờ hướng dẫn xử lý tiếp theo.'},
  {id:'warning',label:'Cần kiểm tra',description:'Vươn cổ, mở mắt và chú ý tới việc cần xác nhận.'},
  {id:'offline',label:'Mất kết nối',description:'Cuộn gọn, kiên nhẫn nhìn sang bên chờ kết nối.'},
  {id:'empty',label:'Chưa có dữ liệu',description:'Nghiêng người và hướng đuôi về khoảng trống.'},
  {id:'sleep',label:'Nghỉ',description:'Đầu tựa lên vòng thân, khép mắt nghỉ yên.'},
  {id:'celebrate',label:'Ăn mừng',description:'Vươn cao, mở đuôi và cười vui ở một cột mốc.'},
].map(Object.freeze));
const states=new Map(NAGI_STATES.map(item=>[item.id,item]));
const {body,belly,ink,highlight,shadow,bellyShadow}=NAGI_PALETTE;
const path=(d,attrs='')=>`<path d="${d}" ${attrs}/>`;
const ellipse=(cx,cy,rx,ry,attrs='')=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" ${attrs}/>`;
const n=value=>Math.round(value*1000)/1000;

// The head is drawn once in local coordinates; each pose has its own complete
// neck, underside, tail and coil geometry. The two temple strokes stay intrinsic.
const HEAD='M14 48C18 26 40 8 67 5c27-3 48 8 56 27 7 17 1 35-11 47-12 12-33 16-56 12-20 0-35-3-45-10C1 74 0 63 7 56Z';
const JAW='M10 73c20 9 43 8 64-6 14-9 31-10 39-4-3 15-23 27-46 28-24 0-45-5-56-13Z';
const TEMPLE_A='M91 30c8-15 22-18 31-7-10-6-20-1-31 7Z';
const TEMPLE_B='M96 38c7-10 17-12 25-5-8-3-16 0-25 5Z';
const EYE_L='M14 45C22 42 32 46 39 55C31 62 20 57 14 45Z';
const EYE_R='M56 51C62 37 78 33 91 35C88 47 73 56 56 51Z';
const WIDE_L='M14 43C24 35 37 44 41 56C29 65 18 58 14 43Z';
const WIDE_R='M55 52C60 32 80 27 94 35C91 52 72 62 55 52Z';
const SOFT_L='M14 44C23 39 35 45 40 55C32 63 19 58 14 44Z';
const SOFT_R='M56 51C61 35 78 29 92 34C91 50 73 60 56 51Z';
const POSES=Object.freeze({
  idle:{head:[67,13,1,0],coil:[128,194,85,31],tail:'M176 190C205 194 228 159 201 135c28 1 38 30 25 54-10 19-32 27-53 22Z'},
  welcome:{head:[61,9,1,-6],coil:[127,196,83,29],tail:'M173 189C205 187 222 150 204 117c29 13 32 46 13 72-10 15-29 23-45 21Z'},
  thinking:{head:[82,17,.94,-12],coil:[128,197,84,28],tail:'M181 194C206 177 184 135 155 113c-19-15-28-23-20-38-19 5-20 24-4 42 24 27 34 47 34 70Z'},
  working:{head:[97,97,.94,14],coil:[100,197,76,27],tail:'M67 194C38 188 31 171 47 151c-27 6-36 34-21 53 10 13 31 16 48 11Z'},
  loading:{head:[49,32,.95,-5],coil:[127,187,91,39],tail:'M184 183C207 175 224 150 207 129c25 7 29 34 12 55-10 12-27 23-43 22Z'},
  success:{head:[64,5,.98,-4],coil:[130,198,83,28],tail:'M178 193C202 189 219 165 207 143c25 9 26 34 10 52-11 12-27 18-42 17Z'},
  error:{head:[51,52,.95,8],coil:[130,197,87,29],tail:'M178 196C197 196 214 184 215 170c13 18 0 36-19 42-11 4-22 2-30-1Z'},
  warning:{head:[68,4,.96,-1],coil:[126,199,82,26],tail:'M171 192C194 193 215 175 206 151c23 12 24 35 7 51-11 10-27 15-42 10Z'},
  offline:{head:[48,64,.92,3],coil:[128,195,88,31],tail:'M172 195C191 195 211 188 218 174c5 23-17 40-42 37Z'},
  empty:{head:[76,45,.93,9],coil:[115,198,82,28],tail:'M164 192C190 194 205 180 226 179c-13 15-34 26-53 31Z'},
  sleep:{head:[50,112,.91,8],coil:[126,191,91,35],tail:'M174 191C197 193 212 183 211 171c14 12 12 30-9 38-13 6-29 3-36 0Z'},
  celebrate:{head:[54,4,.96,-9],coil:[119,203,82,24],tail:'M163 196C197 198 228 170 205 139c30 9 30 41 11 62-13 14-36 23-54 17Z'},
});

// Major anatomy is filled geometry, never a wide gradient stroke or a masked
// tube. Explicit coordinates avoid paint-server bounds differing by renderer.
function gradients(scope){
  const id=name=>`${scope}-${name}`;
  return `<defs>
<linearGradient id="${id('jade')}" gradientUnits="userSpaceOnUse" x1="40" y1="100" x2="205" y2="226"><stop offset="0" stop-color="${highlight}"/><stop offset=".4" stop-color="${body}"/><stop offset="1" stop-color="${shadow}"/></linearGradient>
<radialGradient id="${id('head')}" gradientUnits="userSpaceOnUse" cx="38" cy="20" r="105"><stop offset="0" stop-color="${highlight}"/><stop offset=".4" stop-color="${body}"/><stop offset="1" stop-color="${shadow}"/></radialGradient>
<linearGradient id="${id('ivory')}" gradientUnits="userSpaceOnUse" x1="77" y1="112" x2="165" y2="230"><stop offset="0" stop-color="${belly}"/><stop offset=".56" stop-color="${belly}"/><stop offset="1" stop-color="${bellyShadow}"/></linearGradient>
<linearGradient id="${id('jaw')}" gradientUnits="userSpaceOnUse" x1="24" y1="62" x2="105" y2="94"><stop offset="0" stop-color="${belly}"/><stop offset=".55" stop-color="${belly}"/><stop offset="1" stop-color="${bellyShadow}"/></linearGradient>
<linearGradient id="${id('recess')}" gradientUnits="userSpaceOnUse" x1="145" y1="165" x2="150" y2="202"><stop offset="0" stop-color="${shadow}"/><stop offset="1" stop-color="${body}"/></linearGradient>
</defs>`;
}
function headPoint(pose,x,y){
  const [tx,ty,scale,degrees]=pose.head,angle=degrees*Math.PI/180;
  const dx=x-106,dy=y-80;
  return [n(tx+scale*(106+dx*Math.cos(angle)-dy*Math.sin(angle))),n(ty+scale*(80+dx*Math.sin(angle)+dy*Math.cos(angle)))];
}
const point=p=>`${n(p[0])} ${n(p[1])}`;
function bodyPaths(state,pose){
  // Each standing outline flows from the shoulder, into the inner bend and
  // around the full coil before returning to the opposite shoulder. A single
  // contour and one continuous underside replace all former assembly seams.
  const [cx,cy,rx,ry]=pose.coil;
  const r=headPoint(pose,116,64),l=headPoint(pose,74,84);
  const a=headPoint(pose,77,83),b=headPoint(pose,106,73);
  const c=(x,y)=>point([cx+rx*x,cy+ry*y]);
  // Upright poses hold more volume through the S bend. The shoulder reaches
  // forward before curling into the coil, with the ivory remaining inset.
  const upright=['idle','welcome','thinking','success','warning','celebrate'].includes(state);
  const shoulder=upright?[24,58]:[13,38];
  let outline=`M${point(r)}C${point([r[0]+shoulder[0],r[1]+shoulder[1]])} ${c(-.58,-.1)} ${c(-.2,-.48)}C${c(.12,-1.2)} ${c(.82,-1)} ${c(.97,-.18)}C${c(1.16,.7)} ${c(.55,1.05)} ${c(-.1,1.02)}C${c(-.75,1.02)} ${c(-1.05,.65)} ${c(-.98,.05)}C${c(-.95,-.95)} ${point([l[0]+(state==='thinking'?-8:14),l[1]+32])} ${point(l)}Z`;
  let underside=`M${point(a)}C${point([a[0]+10,a[1]+30])} ${c(-.84,-.76)} ${c(-.69,.32)}C${c(-.45,.96)} ${c(.41,1.04)} ${c(.84,.48)}C${c(.38,.86)} ${c(-.45,.22)} ${c(-.38,-.26)}C${c(-.32,-.85)} ${point([b[0]+9,b[1]+38])} ${point(b)}Z`;
  let recess=`M${c(-.03,-.3)}C${c(.2,-.85)} ${c(.59,-.88)} ${c(.69,-.46)}C${c(.6,-.03)} ${c(.18,.08)} ${c(-.03,-.3)}Z`;
  let lip=`M${c(-.01,-.23)}C${c(.2,.04)} ${c(.58,-.06)} ${c(.69,-.46)}`;
  if(state==='working'){
    // The low head meets a short, bent shoulder. The coil and shoulder remain
    // one outline, so the underside cannot expose a triangular gap between them.
    outline='M207 153C215 174 184 180 176 198C168 225 65 235 33 213C15 201 23 180 46 173C71 165 106 171 123 160C132 152 133 139 146 132C165 124 194 135 207 153Z';
    underside='M164 166C154 179 118 183 106 196C93 210 112 214 143 216C115 220 83 216 79 207C73 192 101 178 123 168C140 159 144 148 150 144Z';
    recess='M43 187C50 177 75 176 92 181C104 187 85 194 68 195C55 195 45 192 43 187Z';
    lip='M43 187C53 197 80 197 94 186';
  }
  if(state==='sleep'){
    // The shoulder is tucked fully into the coil; the head actually rests on
    // that surface. No freestanding neck or cut-out hole is needed in this pose.
    outline='M40 187C35 165 79 155 131 157C160 157 187 157 204 174C230 198 207 219 163 225C120 232 67 223 46 210C37 205 34 196 40 187Z';
    underside='M52 198C72 211 103 214 131 215C162 216 186 211 203 203C193 220 158 226 119 223C89 221 64 214 52 198Z';
    recess='M159 174C176 167 195 175 197 185C193 194 173 198 160 191C153 185 151 179 159 174Z';
    lip='M160 191C173 198 193 194 197 185';
  }
  return {outline,underside,recess,lip};
}
function eyes(state,scope){
  const closed=['sleep','success','celebrate'].includes(state);
  const joyful=state==='success'||state==='celebrate';
  if(closed)return `<g class="nagi-gaze" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round">${path(joyful?'M17 51q10-11 20 3M58 46q13-15 27-6':'M16 49q10 12 21 6M59 45q13 9 26-6')}</g>`;
  let left=EYE_L,right=EYE_R,dx=0,dy=0;
  if(state==='welcome'){left=SOFT_L;right=SOFT_R;}
  if(state==='warning'){left=WIDE_L;right=WIDE_R;}
  if(state==='thinking'){dx=-2;dy=-2;}
  if(state==='working'){dx=-1;dy=3;}
  if(state==='error'){left=SOFT_L;right=SOFT_R;dy=2;}
  if(state==='offline'){dx=-3;dy=1;}
  if(state==='empty'){dx=-2;dy=3;}
  return `<defs><clipPath id="${scope}-eye-l">${path(left)}</clipPath><clipPath id="${scope}-eye-r">${path(right)}</clipPath></defs>
<g class="nagi-eyes">${path(left,`fill="${belly}"`)}${path(right,`fill="${belly}"`)}
<g clip-path="url(#${scope}-eye-l)"><g class="nagi-gaze">${ellipse(27+dx,50+dy,6.8,10,`fill="${ink}"`)}${ellipse(28+dx,46+dy,1.5,1.8,'fill="#FFFFFF"')}</g></g>
<g clip-path="url(#${scope}-eye-r)"><g class="nagi-gaze">${ellipse(76+dx,40+dy,9,12,`fill="${ink}"`)}${ellipse(78+dx,39+dy,2,2.2,'fill="#FFFFFF"')}</g></g>
${path(left,`fill="none" stroke="${ink}" stroke-width=".8" stroke-opacity=".7"`)}${path(right,`fill="none" stroke="${ink}" stroke-width=".8" stroke-opacity=".7"`)}
${path(left.slice(0,left.indexOf('C',left.indexOf('C')+1))+right.slice(0,right.indexOf('C',right.indexOf('C')+1)),`fill="none" stroke="${ink}" stroke-width="1.7" stroke-linecap="round"`)}</g>`;
}
function head(state,scope,flat=false){
  const fill=name=>flat?(name==='ivory'?belly:body):`url(#${scope}-${name==='ivory'?'jaw':name})`;
  let mouth='M11 72c22 12 46 7 63-6';
  if(state==='thinking')mouth='M15 76c17 5 35 2 45-3';
  if(state==='working')mouth='M15 77c18 4 37 0 50-6';
  if(state==='error')mouth='M19 80c12-5 28-5 40-6';
  if(state==='offline')mouth='M19 79c16 3 31-1 43-5';
  if(state==='empty')mouth='M15 77c16 6 37 1 48-6';
  if(state==='sleep')mouth='M17 78c13 4 29 1 39-4';
  if(state==='success')mouth='M12 73c19 15 44 13 63-6';
  const smiling=state==='welcome'||state==='celebrate';
  return `<g class="nagi-face" stroke-linejoin="round">
${path(HEAD,`fill="${fill('head')}" stroke="${ink}" stroke-width=".65" stroke-opacity=".38"`)}
${flat?'':path('M18 46C29 18 51 11 75 11c15 0 29 5 39 13C99 6 71-1 46 12 31 20 21 31 18 46Z',`fill="${highlight}" opacity=".26"`)}
${path(JAW,`fill="${fill('ivory')}"`)}
${eyes(state,scope)}
<g class="nagi-temple" fill="${belly}">${path(TEMPLE_A)}${path(TEMPLE_B)}</g>
<g fill="${ink}" opacity=".75">${ellipse(35,66,1.25,1.75,'transform="rotate(25 35 66)"')}${ellipse(54,63,1.2,1.7,'transform="rotate(30 54 63)"')}</g>
${smiling?path('M12 72c19 10 40 8 57-2-4 15-15 22-30 20-12-1-22-7-27-18Z',`fill="${ink}"`)+path('M27 85c12-4 23-3 30-2-10 10-22 9-30 2Z',`fill="${bellyShadow}"`):path(mouth,`fill="none" stroke="${ink}" stroke-width="1.25" stroke-linecap="round"`)}
${state==='error'?path('M19 37q9 0 15-4M63 23q12 6 23 5',`fill="none" stroke="${shadow}" stroke-width="2" stroke-linecap="round"`):''}
</g>`;
}
function construction(state,scope){
  const pose=POSES[state];
  const [x,y,scale,angle]=pose.head;
  const shape=bodyPaths(state,pose);
  const loading=state==='loading'?`<g class="nagi-flow" fill="none" stroke="${highlight}" stroke-width="1.7" stroke-linecap="round">${path(shape.lip,'pathLength="100" stroke-opacity=".75"')}</g>`:'';
  return `${gradients(scope)}<g class="nagi-body" data-pose="${state}"><g class="nagi-upper">
<g class="nagi-tail">${path(pose.tail,`fill="url(#${scope}-jade)"`)}</g>
<g class="nagi-base">${path(shape.outline,`fill="url(#${scope}-jade)" data-anatomy="silhouette"`)}${path(shape.recess,`fill="url(#${scope}-recess)" data-anatomy="recess"`)}${path(shape.lip,`fill="none" stroke="${highlight}" stroke-width="1.2" stroke-opacity=".2"`)}</g>
<g class="nagi-neck">${path(shape.underside,`fill="url(#${scope}-ivory)" data-anatomy="underside"`)}</g>
<g class="nagi-head-motion"><g transform="translate(${x} ${y}) scale(${scale}) rotate(${angle} 106 80)">${head(state,scope)}</g></g>
${loading}</g></g>`;
}

let sequence = 0;
const session = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2,9)}`;
const scopeName=()=>`h2tnagi-${session}-${++sequence}`;
const cleanText=value=>Array.from(String(value),character=>{
  const n=character.codePointAt(0);
  return n===9||n===10||n===13||(n>=0x20&&n<=0xD7FF)||(n>=0xE000&&n<=0xFFFD)||n>=0x10000?character:'\uFFFD';
}).join('');
const xml=value=>cleanText(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const number=(value,fallback,min,max)=>{try{const n=Number(value);return Number.isFinite(n)?Math.max(min,Math.min(max,n)):fallback;}catch{return fallback;}};
const colorValue=value=>typeof value==='string'&&/^(?:#[\da-f]{3,4}|#[\da-f]{6}|#[\da-f]{8}|[a-z]{1,24}|(?:rgb|hsl)a?\([\d.,%\s/+\-]+\)|var\(--[a-z\d_-]+\))$/i.test(value.trim())?value.trim():'currentColor';
function accessibility(options,label) {
  return options.decorative===true?{attributes:'aria-hidden="true" focusable="false"',title:''}:{attributes:`role="img" aria-label="${label}" focusable="false"`,title:`<title>${label}</title>`};
}


function motionCSS(scope,state,duration,loop){
  const root=`.${scope}`,repeat=loop?'infinite':'1';
  const css=[];
  const animate=(target,name,frames,origin='110px 203px',timing='cubic-bezier(.22,.8,.28,1)')=>{
    const id=`${scope}-${name}`;
    css.push(`@keyframes ${id}{${frames}}${root} ${target}{transform-box:view-box;transform-origin:${origin};animation:${id} ${duration}ms ${timing} ${repeat} both}`);
  };
  const upper={
    idle:'0%,100%{transform:rotate(0deg)}45%{transform:rotate(-.7deg)}',
    welcome:'0%,100%{transform:rotate(0deg)}30%{transform:rotate(-2deg)}70%{transform:rotate(.8deg)}',
    thinking:'0%,100%{transform:rotate(0deg)}55%{transform:rotate(-1.6deg)}',
    working:'0%,100%{transform:translate(0,0)}50%{transform:translate(1.2px,2px)}',
    loading:'0%,100%{transform:rotate(0deg)}50%{transform:rotate(-1.2deg)}',
    success:'0%,100%{transform:translate(0,0)}20%{transform:translate(0,1px)}58%{transform:translate(0,-3px)}',
    error:'0%,100%{transform:rotate(0deg)}35%{transform:rotate(1.4deg)}70%{transform:rotate(-.8deg)}',
    warning:'0%,100%{transform:translate(0,0)}45%{transform:translate(0,-2px)}',
    offline:'0%,100%{transform:rotate(0deg)}55%{transform:rotate(1.2deg)}',
    empty:'0%,100%{transform:rotate(0deg)}50%{transform:rotate(1.6deg)}',
    sleep:'0%,100%{transform:translate(0,0)}55%{transform:translate(0,-1px)}',
    celebrate:'0%,100%{transform:translate(0,0)}20%{transform:translate(0,1px)}55%{transform:translate(0,-4px)}80%{transform:translate(0,-1px)}',
  };
  animate('.nagi-upper','upper',upper[state]);
  if(['welcome','success','celebrate','empty','thinking'].includes(state)){
    const amount=state==='welcome'?-5:state==='celebrate'?-4:state==='thinking'?2:-2.5;
    animate('.nagi-tail','tail',`0%,18%,100%{transform:rotate(0deg)}52%{transform:rotate(${amount}deg)}82%{transform:rotate(${n(-amount*.3)}deg)}`,'174px 199px');
  }
  if(['thinking','working','offline','empty'].includes(state))animate('.nagi-gaze','gaze','0%,100%{transform:translate(0,0)}30%,60%{transform:translate(-1px,0)}','60px 45px');
  if(state==='loading')animate('.nagi-flow path','flow','0%{stroke-dasharray:28 72;stroke-dashoffset:0;opacity:.4}50%{opacity:1}100%{stroke-dasharray:28 72;stroke-dashoffset:-100;opacity:.4}','128px 187px','linear');
  return css.join('');
}

/** Complete portable SVG; static unless animate:true. No implicit state changes. */
export function renderNagi(state='idle',options={}){
  const definition=states.get(state);
  if(!definition)throw new RangeError(`Unknown H2T Nagi state: ${String(state)}`);
  const o=options&&typeof options==='object'?options:{};
  const size=number(o.size??240,240,64,720),duration=number(o.duration??1000,1000,400,3000);
  const scope=scopeName(),label=xml(o.title??`H2T Nagi · ${definition.label}`),a=accessibility(o,label);
  const moving=o.animate===true?motionCSS(scope,state,duration,o.loop===true):'';
  const reduced=`@media(prefers-reduced-motion:reduce){.${scope} .nagi-upper,.${scope} .nagi-tail,.${scope} .nagi-gaze,.${scope} .nagi-flow path{animation:none!important;transform:none!important;stroke-dasharray:none!important;stroke-dashoffset:0!important;opacity:1!important}}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="${size}" height="${size}" class="h2t-nagi ${scope}" data-character="nagi" data-state="${definition.id}" data-variant="mascot" data-design="bold-2" ${a.attributes} style="overflow:visible;flex-shrink:0">${a.title}<style>${moving}${reduced}</style>${construction(state,scope)}</svg>`;
}

/** A separately simplified, static mark; monochrome cutouts are transparent. */
export function renderNagiMark(options={}){
  const o=options&&typeof options==='object'?options:{};
  const size=number(o.size??48,48,16,256),monochrome=o.monochrome===true,scope=scopeName();
  const label=xml(o.title??'H2T Nagi · Dấu nhận diện'),a=accessibility(o,label);
  const pose=POSES.idle,shape=bodyPaths('idle',pose);
  const silhouette=fill=>`<g fill="${fill}">${path(pose.tail)}${path(shape.outline)}<g transform="translate(67 13)">${path(HEAD)}</g></g>`;
  const cutouts=fill=>`<g transform="translate(67 13)" fill="${fill}">${path(EYE_R)}${path(TEMPLE_A)}${path(TEMPLE_B)}</g>`;
  let drawing;
  if(monochrome){
    const mask=`${scope}-mark`;
    drawing=`<defs><mask id="${mask}" maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="240">${silhouette('white')}${cutouts('black')}</mask></defs>${path('M0 0h240v240H0Z',`fill="currentColor" mask="url(#${mask})"`)}`;
  }else{
    drawing=`${silhouette(body)}<g transform="translate(67 13)">${path(JAW,`fill="${belly}"`)}${path(EYE_R,`fill="${ink}"`)}${path(TEMPLE_A,`fill="${belly}"`)}${path(TEMPLE_B,`fill="${belly}"`)}</g>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="${size}" height="${size}" class="h2t-nagi-mark ${scope}" data-character="nagi" data-variant="mark" data-design="bold-2" data-monochrome="${monochrome}" color="${colorValue(o.color)}" ${a.attributes} style="overflow:visible;flex-shrink:0">${a.title}${drawing}</svg>`;
}

/** Mount safely. Only setState changes state; update/replay retain the current one. */
export function mountNagi(element,state='idle',options={}) {
  if(!element||typeof element.replaceChildren!=='function'||!element.ownerDocument)throw new TypeError('Pass a DOM element to mountNagi.');
  let currentState=state;
  let current=options&&typeof options==='object'?{...options}:{};
  let destroyed=false;
  function apply(nextState,nextOptions) {
    if(destroyed)throw new Error('This H2T Nagi instance was destroyed. Mount a new instance.');
    const svg=renderNagi(nextState,nextOptions);
    const Parser=element.ownerDocument.defaultView?.DOMParser||globalThis.DOMParser;
    if(!Parser)throw new Error('mountNagi requires a browser DOMParser.');
    const document=new Parser().parseFromString(svg,'image/svg+xml');
    if(document.querySelector('parsererror'))throw new Error('Invalid H2T Nagi SVG output.');
    const node=element.ownerDocument.importNode(document.documentElement,true);
    element.replaceChildren(node);
    currentState=nextState;
    current=nextOptions;
  }
  apply(currentState,current);
  return Object.freeze({
    update(next={}){apply(currentState,{...current,...(next&&typeof next==='object'?next:{})});},
    setState(nextState){
      if(!states.has(nextState))throw new RangeError(`Unknown H2T Nagi state: ${String(nextState)}`);
      apply(nextState,current);
    },
    replay(){apply(currentState,current);},
    destroy(){if(!destroyed){element.replaceChildren();destroyed=true;}},
  });
}
