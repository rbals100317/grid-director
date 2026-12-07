import {circuitMetrics} from './circuit-geometry.js';
const SECTOR_COLORS=['#6dc8f9','#cfef72','#ffb269'];
const ns='http://www.w3.org/2000/svg';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const xy=p=>p.map(x=>+x.toFixed(2)).join(' ');
const wrap=x=>((x%1)+1)%1;
const point=(p,dx,dy)=>[p[0]+dx,p[1]+dy];
function crossLine(g,f,width){const p=g.point(f),t=g.tangent(f),n=[-t[1],t[0]];return 'M'+xy(point(p,n[0]*width,n[1]*width))+' L'+xy(point(p,-n[0]*width,-n[1]*width));}
export function circuitSVG(c,live=false){
 const g=circuitMetrics(c),start=g.point(0),startT=g.tangent(0),angle=Math.atan2(startT[1],startT[0])*180/Math.PI;
 const kerbs=g.curves.map(({f})=>`<path d="${g.pathRange(Math.max(0,f-.008),Math.min(1,f+.008))}" fill="none" stroke="#dedce1" stroke-width="18" stroke-linecap="round"/><path d="${g.pathRange(Math.max(0,f-.008),Math.min(1,f+.008))}" fill="none" stroke="#de6268" stroke-dasharray="3 3" stroke-width="18" stroke-linecap="butt"/>`).join('');
 const arrows=[.15,.49,.82].map(f=>{const p=g.point(f),t=g.tangent(f),a=Math.atan2(t[1],t[0])*180/Math.PI;return `<g transform="translate(${xy(p)}) rotate(${a})"><path d="M-3 -3 L1 0 L-3 3" fill="none" stroke="#d6e0e8" stroke-width="1.25" opacity=".8"/></g>`;}).join('');
 return `<svg class="circuit-svg" viewBox="0 0 310 295" role="img" aria-label="${esc(c.track)} 실제 중심선 기반 서킷 지도"><defs><pattern id="grid-${c.id}" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#93a6bd" stroke-opacity=".065"/></pattern><filter id="glow-${c.id}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3"/></filter></defs><rect width="310" height="295" fill="url(#grid-${c.id})"/><g transform="translate(14 18)"><path d="M7 3L7 17M3 8L7 3L11 8" stroke="#6b7888" stroke-width="1" fill="none"/><text x="7" y="0" text-anchor="middle" fill="#8091a6" font-size="8" font-weight="800">N</text></g><path d="${c.path}" fill="none" stroke="#010507" stroke-opacity=".75" stroke-width="24" stroke-linejoin="round" stroke-linecap="round"/><path d="${c.path}" fill="none" stroke="#283641" stroke-width="21" stroke-linejoin="round" stroke-linecap="round"/><path d="${c.path}" fill="none" stroke="#475969" stroke-width="16" stroke-linejoin="round" stroke-linecap="round"/>${kerbs}<path d="${c.path}" fill="none" stroke="#1b222a" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"/>${g.sectors.map((q,i)=>`<path d="${q.path}" fill="none" stroke="${SECTOR_COLORS[i]}" stroke-width="2.1" stroke-opacity=".95" stroke-linejoin="round" stroke-linecap="round"/>`).join('')}${arrows}${[1/3,2/3].map((f,i)=>`<path d="${crossLine(g,f,7.8)}" stroke="${SECTOR_COLORS[i+1]}" stroke-width="2.1"/>`).join('')}<g transform="translate(${xy(start)}) rotate(${angle})"><rect x="-2.5" y="-8" width="5" height="16" fill="#f3f5f7"/><path d="M-2.5 -8h2.5v4h-2.5zM0 -4h2.5v4H0zM-2.5 0H0v4h-2.5zM0 4h2.5v4H0z" fill="#131920"/></g><text x="${Math.max(14,Math.min(294,start[0]))}" y="${Math.max(13,start[1]-11)}" text-anchor="middle" font-size="9" font-weight="900" paint-order="stroke" stroke="#11161b" stroke-width="3" fill="#fff">S/F</text>${g.sectors.map((q,i)=>{const a=g.tangent((i+.5)/3),m=q.mid,n=[-a[1],a[0]],p=point(m,n[0]*15,n[1]*15);return `<g transform="translate(${xy(p)})"><rect x="-11" y="-7" width="22" height="14" rx="3" fill="#11161b" stroke="${SECTOR_COLORS[i]}" stroke-opacity=".8"/><text x="0" y="3" text-anchor="middle" fill="${SECTOR_COLORS[i]}" font-size="9" font-weight="900">S${i+1}</text></g>`;}).join('')}${live?'<g id="track-cars"></g>':''}<g transform="translate(12 282)"><text font-size="8" fill="#7f8e9f" font-weight="700">${(c.length/1000).toFixed(3)} KM</text><text x="286" text-anchor="end" font-size="8" fill="#7f8e9f" font-weight="700">NORTH UP · S1–3 SIM</text></g></svg>`;
}
export function trackSummary(c){return `<div class="track-facts"><span><small>코스</small><b>${(c.length/1000).toFixed(3)} km</b></span><span><small>특성</small><b>${esc(c.profile)}</b></span><span><small>피트 손실 예상</small><b>${c.pitLoss}s</b></span></div>`;}
export const SPEED_MS={1:1700,2:850,5:340};
export function createRaceMap(group,c,colorFor){
 const g=circuitMetrics(c),markers=new Map();let phase=0,frameId=0,lastTime=0,lastLap=0,running=0,initialized=false,manualTarget=null,settleUntil=0;
 function element(name,attrs){const node=document.createElementNS(ns,name);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);return node;}
 function mark(car){let item=markers.get(car.id);if(item)return item;const is=car.id==='PC',el=element('g',{}),dot=element('circle',{r:is?5:3.3,fill:is?'#c5f55b':colorFor(car.teamId),stroke:is?'#fff':'#0a1119','stroke-width':is?1.8:1.15});el.append(dot);
   if(is){el.append(element('circle',{r:9,fill:'none',stroke:'#c5f55b','stroke-width':1.4,'stroke-dasharray':'3 2'}));const label=element('text',{x:10,y:-8,fill:'#fff',stroke:'#101419','stroke-width':2.8,'paint-order':'stroke', 'font-size':9,'font-weight':900});label.textContent='YOU';el.append(label);}
   item={el,dot,target:0,offset:0,side:0};markers.set(car.id,item);group.append(el);return item;
 }
 function draw(t){frameId=0;const dt=Math.min(.05,Math.max(0,(t-lastTime)/1000||0));lastTime=t;
   if(running)phase+=dt*1000/(SPEED_MS[running]||1700);
   else if(manualTarget!==null){phase=Math.min(manualTarget,phase+dt*2);if(phase>=manualTarget)manualTarget=null;}
   for(const item of markers.values()){item.offset+=(item.target-item.offset)*Math.min(1,dt*11+.07);const f=wrap(phase-item.offset),pos=g.point(f),tan=g.tangent(f),off=item.side;item.el.setAttribute('transform',`translate(${(pos[0]-tan[1]*off).toFixed(2)} ${(pos[1]+tan[0]*off).toFixed(2)})`);}
   if(running||manualTarget!==null||t<settleUntil)frameId=requestAnimationFrame(draw);
 }
 function sync(r,speed=0){
   const cars=r.cars.filter(x=>!x.retired).slice().sort((a,b)=>a.pos-b.pos),leader=cars[0],lapTime=Math.max(50,leader?.last>0?leader.last:c.base),lead=leader?.elapsed||0;
   const oldSpeed=running;running=r.complete?0:speed;if(!initialized){lastLap=r.lap;phase=0;initialized=true;}
   else if(!running&&!oldSpeed&&r.lap>lastLap&&!r.complete){manualTarget=phase+Math.min(1,r.lap-lastLap);}
   lastLap=r.lap;
   const live=new Set(cars.map(x=>x.id));for(const [id,item] of markers)if(!live.has(id)){item.el.remove();markers.delete(id);}
   let prev=null,cluster=0;for(const car of cars){const newItem=!markers.has(car.id),item=mark(car),frac=Math.max(0,(car.elapsed-lead)/lapTime);if(newItem)item.offset=frac;item.target=frac;
     cluster=prev!==null&&Math.abs(frac-prev)<.012?cluster+1:0;item.side=cluster?((cluster%2===0?-1:1)*Math.min(5,Math.ceil(cluster/2)*2.1)):0;prev=frac;
     item.dot.setAttribute('stroke',car.status==='PIT'?'#f6cb68':car.id==='PC'?'#fff':'#0a1119');}
   const own=markers.get('PC');if(own)group.append(own.el);
   settleUntil=performance.now()+240;
   if(!frameId){lastTime=performance.now();frameId=requestAnimationFrame(draw);}
 }
 return {sync,destroy(){if(frameId)cancelAnimationFrame(frameId);frameId=0;markers.clear();}};
}
