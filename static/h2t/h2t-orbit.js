/**
 * H2T Orbit Signature · original circular outline family, v1.0.0.
 * True circular arcs, measured openings and functional orbital nodes.
 * Geometry and motion are self-contained; no dependencies or external assets.
 */
const p = d => `<path d="${d}" pathLength="100"/>`;
const c = (x,y,r) => `<circle cx="${x}" cy="${y}" r="${r}" pathLength="100"/>`;
const precision = value => Number(value.toFixed(3));
const arc = (x,y,r,start,end) => {
  const a = start*Math.PI/180;
  const b = end*Math.PI/180;
  return p(`M${precision(x+r*Math.cos(a))} ${precision(y+r*Math.sin(a))}A${r} ${r} 0 ${Math.abs(end-start)>180?1:0} ${end>start?1:0} ${precision(x+r*Math.cos(b))} ${precision(y+r*Math.sin(b))}`);
};
const frame = (x,y,w,h,r) => p(`M${x+r} ${y}H${x+w-r}A${r} ${r} 0 0 1 ${x+w} ${y+r}V${y+h-r}A${r} ${r} 0 0 1 ${x+w-r} ${y+h}H${x+r}A${r} ${r} 0 0 1 ${x} ${y+h-r}V${y+r}A${r} ${r} 0 0 1 ${x+r} ${y}Z`);

// [id, English name, Vietnamese label, category, motion, motion label, tags,
// stable semantic base, moving functional detail, optional movement settings].
// The 32 shared IDs stay in this order for consistent cross-family browsing.
const drawings = [
  ['home','Home','Trang chủ','general','shift','Mở vòm cửa',['home','nhà','dashboard'],
    p('M3.5 10.5 12 3.5l8.5 7M5.5 9.1v9.4a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V9.1')+c(12,8.5,1),
    p('M9 20.5V15a3 3 0 0 1 6 0v5.5'),{dx:0,dy:-.55}],
  ['search','Search','Tìm kiếm','general','orbit','Quét một cung tìm kiếm',['find','lookup','kính lúp'],
    c(10,10,6.5)+p('M14.6 14.6 20.5 20.5'),
    arc(10,10,3.7,205,275),{origin:'10px 10px',angle:22}],
  ['bell','Bell','Thông báo','general','orbit','Chạm một nhịp quả lắc',['notification','alert','nhắc việc'],
    p('M4 17h16l-2-3V10a6 6 0 0 0-12 0v4ZM12 3v1'),
    p('M12 17v1.8')+c(12,20,1.2),{origin:'12px 17px',angle:14}],
  ['settings','Settings','Cài đặt','general','turn','Chỉnh góc núm xoay',['gear','dial','options','tùy chỉnh'],
    c(12,12,7)+p('M12 2.5v2.5M21.5 12H19M12 21.5V19M2.5 12H5'),
    c(12,12,2.5)+p('M13.8 10.2 16 8'),{angle:28}],
  ['menu','Menu','Danh mục','general','shift','Căn hàng điểm mục',['navigation','list','danh sách'],
    p('M8 6h12M8 12h9M8 18h12'),
    c(4.5,6,1.1)+c(4.5,12,1.1)+c(4.5,18,1.1),{dx:.65,dy:0}],
  ['plus','Plus','Thêm mới','general','turn','Khớp dấu thêm',['add','new','tạo mới','cộng'],
    p('M5 12h14'),
    p('M12 5v14'),{angle:12}],
  ['grid','Grid','Tổng quan','general','shift','Căn ô tổng quan',['layout','dashboard','bố cục','lưới'],
    frame(3.5,3.5,6.5,6.5,2.3)+frame(14,3.5,6.5,6.5,2.3)+frame(3.5,14,6.5,6.5,2.3),
    c(17.25,17.25,3.25),{dx:0,dy:-.65}],
  ['filter','Filter','Bộ lọc','general','shift','Đưa điểm qua bộ lọc',['funnel','lọc','filter'],
    p('M3.5 4.5h17l-6.2 8v6l-4.6 2v-8Z'),
    p('M8 8h4.5')+c(15.5,8,1.1),{dx:0,dy:.6}],

  ['folder','Folder','Thư mục','workspace','shift','Căn nhãn thư mục',['directory','files','tệp','folder'],
    p('M3 10V6a2 2 0 0 1 2-2h4l3 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8h18'),
    c(8,15.5,1.1)+p('M12 15.5h4'),{dx:.65,dy:0}],
  ['file','File','Tài liệu','workspace','sweep','Đọc điểm và dòng tài liệu',['document','page','văn bản','tệp'],
    p('M7.5 3.5H14L19 8.5V18a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 18V6a2.5 2.5 0 0 1 2.5-2.5ZM14 3.5v3a2 2 0 0 0 2 2h3'),
    c(8.8,12.8,1)+p('M12.5 12.8h3M8 17h7.5')],
  ['calendar','Calendar','Lịch hẹn','workspace','shift','Đặt vòng ngày hẹn',['date','schedule','ngày đặt','nhắc việc'],
    frame(3.5,5,17,15.5,3)+p('M3.5 10h17M7.5 3v4M16.5 3v4M14.5 14h2M14.5 17.5h2'),
    c(8.5,15.5,2.1),{dx:0,dy:-.55}],
  ['edit','Edit','Chỉnh sửa','workspace','shift','Đẩy nét chì theo trục',['pencil','write','sửa','viết'],
    p('M4.5 19.5 5.5 15.5 16.2 4.8a2.1 2.1 0 0 1 3 3L8.5 18.5ZM13.8 7.2l3 3M4.5 21h15'),
    p('M8 14.7 13.8 8.9'),{dx:.5,dy:-.5}],
  ['users','Users','Thành viên','workspace','shift','Đưa thành viên vào nhóm',['team','people','account','người dùng','nhóm'],
    c(9,7,3)+p('M3.5 20a5.5 5.5 0 0 1 11 0'),
    c(17,8.5,2.4)+arc(17,19.5,4,270,360),{dx:-.55,dy:0}],
  ['clock','Clock','Thời gian','workspace','turn','Tiến một góc kim',['time','giờ','lịch'],
    c(12,12,8.25)+p('M12 5.5V6M18.5 12H18M12 18.5V18'),
    c(12,12,1.1)+p('M12 7v3.9M13.1 12.4l3.4 1.2'),{angle:24}],

  ['cart','Cart','Giỏ hàng','commerce','shift','Hạ hàng vào giỏ',['shopping','basket','mua sắm','giỏ'],
    p('M3 4.5h2l2 11h11.2L20.5 7H6M7 15.5l-.6 1.7a1 1 0 0 0 .9 1.3H19')+c(8.5,20,1.5)+c(17.5,20,1.5),
    p('M10 10h6M10 12.8h4'),{dx:0,dy:.6}],
  ['package','Package','Kiện hàng','commerce','sweep','Đọc đai và dấu kiện hàng',['box','delivery','đóng gói','giao hàng'],
    p('M12 3 20.5 7.5v9L12 21l-8.5-4.5v-9ZM3.5 7.5 12 12l8.5-4.5M12 12v9'),
    p('M8 5.1 16.5 9.6v2')+c(16.5,14,1.3)],
  ['wallet','Wallet','Ví điện tử','finance','shift','Khớp nắp ví tròn',['money','balance','số dư','ví'],
    p('M20 7V5a2 2 0 0 0-2.3-2L5.5 5A2.5 2.5 0 0 0 3 7.5V18a2.5 2.5 0 0 0 2.5 2.5h13A2.5 2.5 0 0 0 21 18V9a2.5 2.5 0 0 0-2.5-2.5h-13'),
    p('M21 10h-4a3 3 0 0 0 0 6h4')+c(17.5,13,.9),{dx:-.6,dy:0}],
  ['credit-card','Credit card','Thẻ thanh toán','finance','sweep','Đọc vùng nhận thẻ',['payment','bank card','thẻ','thanh toán'],
    frame(3,5,18,14,3)+p('M3 9h18'),
    frame(6,12,4,4,1.3)+p('M13 15h4')],
  ['receipt','Receipt','Đơn hàng','commerce','sweep','Đọc dòng và dấu đơn',['order','bill','biên lai','phiếu đặt'],
    p('M7.5 3.5h9a2 2 0 0 1 2 2v15L15 19l-3 1.5L9 19l-3.5 1.5v-15a2 2 0 0 1 2-2Z'),
    p('M8.5 8h7M8.5 12h4')+c(15.5,15.8,1.6)],
  ['chart','Chart','Thống kê','finance','sweep','Nối các điểm dữ liệu',['analytics','revenue','biểu đồ','doanh thu'],
    p('M3.5 5v13.5a2 2 0 0 0 2 2H21'),
    p('M6.5 16 10.5 12l3.5 2 5-7')+c(10.5,12,1.15)+c(19,7,1.15)],

  ['leaf','Leaf','Chiếc lá','iot','orbit','Đưa gân lá theo cung',['green','nature','lá','xanh','cây'],
    p('M5 18.5A11 11 0 0 1 18.5 5A11 11 0 0 1 5 18.5Z'),
    p('M3.5 20.5 16.5 7.5')+arc(13.1,10.9,4,90,152),{origin:'5px 18.5px',angle:4}],
  ['water','Water','Giọt nước','iot','orbit','Đọc cung mực nước',['droplet','humidity','độ ẩm','tưới','nước'],
    p('M12 3 17.515 10.996A6.7 6.7 0 1 1 6.485 10.996Z'),
    arc(12,14.8,3.8,20,110),{origin:'12px 14.8px',angle:15}],
  ['wifi','Wi-Fi','Kết nối Wi-Fi','iot','sweep','Nối các cung tín hiệu',['wireless','network','mạng','kết nối'],
    c(12,19.5,1),
    arc(12,19.5,12,225,315)+arc(12,19.5,8,225,315)+arc(12,19.5,4,225,315)],
  ['power','Power','Nguồn điện','iot','shift','Khớp điểm tiếp nguồn',['on','off','bật','tắt','nguồn'],
    arc(12,12.5,8,-52,232),
    p('M12 3.5v6.3')+c(12,12,1.3),{dx:0,dy:.55}],

  ['code','Code','Mã nguồn','dev','shift','Căn trục mã nguồn',['coding','developer','lập trình','code'],
    p('M7.5 6.5 3.7 10.3a2.4 2.4 0 0 0 0 3.4l3.8 3.8M16.5 6.5l3.8 3.8a2.4 2.4 0 0 1 0 3.4l-3.8 3.8'),
    p('M14 4.5 10 19.5'),{dx:.5,dy:0}],
  ['terminal','Terminal','Dòng lệnh','dev','shift','Tiến con trỏ lệnh',['cli','console','shell','dòng lệnh'],
    frame(3,4.5,18,15,3)+p('M7 9.5 10 12l-3 2.5'),
    p('M13 15.5h4'),{dx:.7,dy:0}],
  ['cloud','Cloud','Đám mây','dev','shift','Nối điểm dữ liệu đám mây',['online','sync','lưu trữ','đồng bộ'],
    p('M7 20a4.5 4.5 0 0 1 0-9 5 5 0 0 1 10 0 4.5 4.5 0 0 1 0 9Z'),
    c(9.5,15.5,1.3)+p('M13.5 15.5H17'),{dx:.55,dy:0}],
  ['download','Download','Tải xuống','dev','shift','Đưa tệp vào khay',['save','file','download','tải xuống'],
    p('M3.5 15.5V18A2.5 2.5 0 0 0 6 20.5h12a2.5 2.5 0 0 0 2.5-2.5v-2.5'),
    p('M12 3.5V15M8 11.5l4 4 4-4'),{dx:0,dy:.7}],

  ['check','Check','Hoàn tất','status','sweep','Khép nét xác nhận',['done','success','đúng','xong'],
    arc(12,12,8.2,-10,280),
    p('M7.5 11.5 11 15l9-9')],
  ['alert','Alert','Cần xử lý','status','shift','Nhấn dấu cần kiểm tra',['error','warning','lỗi','cảnh báo'],
    p('M10.7 4.8a1.5 1.5 0 0 1 2.6 0l7.2 12.5a1.5 1.5 0 0 1-1.3 2.2H4.8a1.5 1.5 0 0 1-1.3-2.2Z'),
    p('M12 8.5v5')+c(12,17,1.05),{dx:0,dy:-.45}],
  ['refresh','Refresh','Đồng bộ','status','orbit','Tiến một cung đồng bộ',['sync','reload','làm mới','đồng bộ'],
    arc(12,12,8,210,350)+arc(12,12,8,30,170)+p('M16.8 10.6H20V7.4M7.2 13.4H4v3.2'),
    arc(12,12,4,205,280),{angle:28}],
  ['h2t-mark','H2T Mark','Dấu H2T','general','sweep','Nối cung số hai H2T',['brand','logo','monogram','nhận diện','h2t'],
    p('M3 6.5v11M7 6.5v11M3 12h4M17.5 6.5H21M19.25 6.5v11'),
    p('M10 8.5a2.5 2.5 0 1 1 4.268 1.768L10 15v2.5h5')],
];

export const ORBIT_ANIMATIONS = Object.freeze([
  {id:'auto',label:'Theo thiết kế'},
  {id:'orbit',label:'Đi một cung ngắn'},
  {id:'turn',label:'Chỉnh một góc'},
  {id:'shift',label:'Căn một nhịp'},
  {id:'sweep',label:'Nối cung và điểm'},
  {id:'none',label:'Tĩnh'},
].map(Object.freeze));

const definitions = new Map(drawings.map(([id,name,label,category,animation,motionLabel,tags,base,detail,movement={}]) =>
  [id,{id,name,label,category,animation,motionLabel,tags,base,detail,movement}]));
export const ORBIT_ICONS = Object.freeze(drawings.map(([id,name,label,category,animation,motionLabel,tags]) =>
  Object.freeze({id,name,label,nameEnglish:name,labelVietnamese:label,category,animation,motionLabel,tags:Object.freeze([...tags,'orbit','cung tròn','h2t'])})));

const animationIds = new Set(ORBIT_ANIMATIONS.map(animation => animation.id));
let count = 0;
const session = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2,9)}`;
const cleanText = value => Array.from(String(value), character => {
  const code = character.codePointAt(0);
  return code===9 || code===10 || code===13 || (code>=0x20 && code<=0xD7FF) || (code>=0xE000 && code<=0xFFFD) || code>=0x10000 ? character : '\uFFFD';
}).join('');
const xml = value => cleanText(value).replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[character]));
const number = (value,fallback,min,max) => {
  try { const result = Number(value); return Number.isFinite(result) ? Math.max(min,Math.min(max,result)) : fallback; }
  catch { return fallback; }
};
const colorValue = value => typeof value === 'string' && /^(?:#[\da-f]{3,4}|#[\da-f]{6}|#[\da-f]{8}|[a-z]{1,24}|(?:rgb|hsl)a?\([\d.,%\s/+\-]+\)|var\(--[a-z\d_-]+\))$/i.test(value.trim()) ? value.trim() : 'currentColor';

/**
 * Complete standalone SVG with a stable silhouette and one functional detail.
 * size:12..512, strokeWidth:.8..3, duration:200..2400ms.
 * Defaults: size48, stroke1.7, duration820, currentColor, animate:false, loop:false.
 * Hover responds to keyboard focus on an enclosing real button or link.
 * Explicit motion-off stays still on hover and in the preview replay state.
 */
export function renderOrbitIcon(id, options = {}) {
  const drawing = definitions.get(id);
  if (!drawing) throw new RangeError(`Unknown H2T Orbit icon: ${String(id)}`);
  const o = options && typeof options === 'object' ? options : {};
  const size = number(o.size ?? 48,48,12,512);
  const strokeWidth = number(o.strokeWidth ?? 1.7,1.7,.8,3);
  const duration = number(o.duration ?? 820,820,200,2400);
  const requested = animationIds.has(o.animation) ? o.animation : 'auto';
  const animation = requested === 'auto' ? drawing.animation : requested;
  const animate = o.animate === true && animation !== 'none';
  const loop = o.loop === true;
  const trigger = o.trigger === 'hover' ? 'hover' : 'auto';
  const label = xml(o.title ?? `H2T Orbit Signature · ${drawing.label}`);
  const scope = `h2torbit-${session}-${++count}`;
  const root = `.${scope}`;
  const detail = `${root} .h2t-orbit-detail`;
  const moving = animation === 'sweep' ? `${detail}>*` : detail;
  const animationName = `${scope}-${animation}`;
  const css = [];
  if (animate) {
    const movement = drawing.movement;
    const origin = movement.origin || '12px 12px';
    const dx = movement.dx ?? .55;
    const dy = movement.dy ?? 0;
    const angle = movement.angle ?? 16;
    const keyframes = {
      orbit:`0%,100%{transform:rotate(0deg)}48%{transform:rotate(${angle}deg)}78%{transform:rotate(${angle*.2}deg)}`,
      turn:`0%,100%{transform:rotate(0deg)}52%{transform:rotate(${angle}deg)}84%{transform:rotate(${angle*.08}deg)}`,
      shift:`0%,100%{transform:translate(0,0)}48%{transform:translate(${dx}px,${dy}px)}82%{transform:translate(${dx*.12}px,${dy*.12}px)}`,
      sweep:'0%{stroke-dashoffset:30;opacity:.8}62%{opacity:1}100%{stroke-dashoffset:0;opacity:1}',
    };
    css.push(`@keyframes ${animationName}{${keyframes[animation]}}`);
    css.push(`${detail}{transform-box:view-box;transform-origin:${origin}}`);
    if (animation === 'sweep') css.push(`${moving}{stroke-dasharray:100;stroke-dashoffset:0}`);
    const selectors = [`${root}:hover`,`${root}:focus-visible`,`${root}:focus-within`,`:focus-visible ${root}`,`${root}.h2t-preview-playing`];
    const target = trigger === 'hover' ? selectors.map(selector => `${selector} .h2t-orbit-detail${animation==='sweep'?'>*':''}`).join(',') : moving;
    css.push(`${target}{animation:${animationName} ${duration}ms cubic-bezier(.22,1,.36,1) ${loop?'infinite':'1'} both}`);
  }
  css.push(`@media(prefers-reduced-motion:reduce){${detail},${detail}>*{animation:none!important;transform:none!important;stroke-dasharray:none!important;stroke-dashoffset:0!important;opacity:1!important}}`);
  const accessibility = o.decorative===true ? 'aria-hidden="true" focusable="false"' : `role="img" aria-label="${label}" focusable="false"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}" class="h2t-orbit ${scope}" data-icon="${drawing.id}" data-variant="orbit" data-motion="${animation}" color="${colorValue(o.color)}" fill="none" ${accessibility} style="overflow:visible;flex-shrink:0">${o.decorative===true?'':`<title>${label}</title>`}<style>${css.join('')}</style><g stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round"><g class="h2t-orbit-base">${drawing.base}</g><g class="h2t-orbit-detail">${drawing.detail}</g></g></svg>`;
}

/** Mount atomically: validate the next SVG before replacing existing content. */
export function mountOrbitIcon(element, id = 'h2t-mark', options = {}) {
  if (!element || typeof element.replaceChildren !== 'function' || !element.ownerDocument) throw new TypeError('Pass a DOM element to mountOrbitIcon.');
  let currentId = id;
  let current = options && typeof options === 'object' ? {...options} : {};
  let destroyed = false;
  function apply(nextId,nextOptions) {
    if (destroyed) throw new Error('This H2T Orbit icon was destroyed. Mount a new instance.');
    const svg = renderOrbitIcon(nextId,nextOptions);
    const Parser = element.ownerDocument.defaultView?.DOMParser || globalThis.DOMParser;
    if (!Parser) throw new Error('mountOrbitIcon requires a browser DOMParser.');
    const document = new Parser().parseFromString(svg,'image/svg+xml');
    if (document.querySelector('parsererror')) throw new Error('Invalid H2T Orbit SVG output.');
    const node = element.ownerDocument.importNode(document.documentElement,true);
    element.replaceChildren(node);
    currentId = nextId;
    current = nextOptions;
  }
  apply(currentId,current);
  return Object.freeze({
    update(next = {}) { apply(currentId,{...current,...(next && typeof next==='object'?next:{})}); },
    setIcon(nextId) { apply(nextId,current); },
    replay() { apply(currentId,current); },
    destroy() { if (!destroyed) { element.replaceChildren(); destroyed = true; } },
  });
}
