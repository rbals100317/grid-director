// Geometry utilities for the projected open circuit dataset.
const cache=new Map();
const lerp=(a,b,t)=>a+(b-a)*t;
const wrap=x=>((x%1)+1)%1;
const xy=p=>p.map(x=>+x.toFixed(2)).join(' ');
export function circuitMetrics(c){
  if(cache.has(c.id))return cache.get(c.id);
  const pts=c.points,dist=[0];
  for(let i=1;i<pts.length;i++)dist.push(dist.at(-1)+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  const length=dist.at(-1);
  const at=f=>{const target=Math.max(0,Math.min(1,f))*length;let lo=1,hi=dist.length-1;while(lo<hi){const m=(lo+hi)>>1;if(dist[m]<target)lo=m+1;else hi=m;}const i=lo,ratio=(target-dist[i-1])/(dist[i]-dist[i-1]||1);return [lerp(pts[i-1][0],pts[i][0],ratio),lerp(pts[i-1][1],pts[i][1],ratio)];};
  const point=f=>at(wrap(f));
  const tangent=f=>{const a=point(f-.002),b=point(f+.002),dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return [dx/l,dy/l];};
  const pathRange=(a,b)=>{const arr=[at(a)];for(let i=1;i<pts.length-1;i++){const f=dist[i]/length;if(f>a&&f<b)arr.push(pts[i]);}arr.push(at(b));return 'M'+arr.map(xy).join(' L');};
  const sectors=[0,1,2].map(i=>({id:i+1,path:pathRange(i/3,(i+1)/3),mid:at((i+.5)/3),begin:at(i/3),end:at((i+1)/3)}));
  const curves=[],timeWeights=[0,0,0];
  for(let i=0;i<180;i++){const f=(i+.5)/180,ta=tangent(f-.006),tb=tangent(f+.006),angle=Math.acos(Math.max(-1,Math.min(1,ta[0]*tb[0]+ta[1]*tb[1])));timeWeights[Math.floor(f*3)]+=1+angle*.65;if(angle>.16)curves.push({f,angle});}
  const selected=[];for(const x of curves.sort((a,b)=>b.angle-a.angle)){if(selected.length>=17)break;if(selected.some(y=>Math.min(Math.abs(x.f-y.f),1-Math.abs(x.f-y.f))<.035))continue;selected.push(x);}
  const total=timeWeights.reduce((a,b)=>a+b,0),shares=timeWeights.map(x=>x/total);
  const m={pts,length,at,point,tangent,pathRange,sectors,curves:selected,shares};cache.set(c.id,m);return m;
}
export function courseCarRating(c,t){const [power,aero,handling]=c.weights||[.33,.34,.33];return t.power*power+t.aero*aero+t.handling*handling;}
export function splitLap(c,lap,pitLoss=0){
  const {shares}=circuitMetrics(c),raw=shares.map((share,i)=>Math.max(0,lap-pitLoss)*share+(i===2?pitLoss:0));
  const a=Math.round(raw[0]*1000)/1000,b=Math.round(raw[1]*1000)/1000;
  return [a,b,Math.round((lap-a-b)*1000)/1000];
}
