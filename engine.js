import {TEAMS,CIRCUITS,TYRES,POINTS,PARTS,RESERVES} from './data.js';
import {courseCarRating,splitLap} from './circuit-geometry.js';
import {baseOvr,ovr,effectiveDriverStats,refreshRatings,ratingDetails,seasonTitle} from './ratings.js';
export {baseOvr,ovr,effectiveDriverStats,refreshRatings,ratingDetails};
export const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export const round=(n,p=1)=>Number(n.toFixed(p));
export const clone=x=>JSON.parse(JSON.stringify(x));
export function random(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296;}
const noise=(s,m=1)=>(random(s)+random(s)+random(s)-1.5)*m;
export const carRating=t=>Math.round(t.power*.3+t.aero*.32+t.handling*.25+t.reliability*.13);
export const driver=(s,id)=>s.drivers.find(d=>d.id===id);
export const team=(s,id=s.teamId)=>s.teams.find(t=>t.id===id);
export const roster=(s,t=team(s))=>t.seats.map(id=>driver(s,id));
export const championship=s=>s.teams.slice().sort((a,b)=>b.points-a.points||b.wins-a.wins||carRating(b)-carRating(a));
export const driverChampionship=s=>s.drivers.filter(d=>d.teamId||d.starts).slice().sort((a,b)=>b.points-a.points||b.wins-a.wins||b.podiums-a.podiums||ovr(b)-ovr(a));
export const defaultPlan=()=>({start:'M',pace:'normal',auto:true,focus:'balanced',next:'H'});
function makeDriver(d,teamId,year){const [id,name,num,age,nation,pace,qual,cons,tyre,racecraft,potential]=d;return {id,name,num,age,nation,pace,qual,cons,tyre,racecraft,potential,teamId,contract:year+(pace>90?2:1),salary:round(Math.max(1.2,(pace-76)**2*.033)),points:0,wins:0,podiums:0,poles:0,starts:0,totalPoints:0,careerWins:0,careerPodiums:0,morale:76,form:0,fatigue:0,injury:0};}
export function createCareer(teamId='mcl',name='Director',seed=Date.now(),custom=null){
 const s={version:1,game:'grid-director',teamId,manager:String(name||'Director').slice(0,30),year:2026,round:0,seed:seed>>>0,teams:[],drivers:[],reserve:[],plan:{},projects:[],news:[],finance:[],results:[],honors:[],budgetUsed:0,race:null,qualifying:null,lastRace:null,training:'balanced',board:78,setup:50};
 for(const t of TEAMS){const seats=t.drivers.map(d=>d[0]);s.teams.push({...t,seats,drivers:undefined,points:0,wins:0,podiums:0,facility:70+Math.floor((t.crew-75)*.6),sponsor:round(3.1+(t.cash-65)*.037),engineer:74+Math.round((t.crew-75)*.7),target:Math.max(1,TEAMS.indexOf(t)+1)});s.drivers.push(...t.drivers.map(d=>makeDriver(d,t.id,s.year)));}
 for(const [id,n,age,nation,p,potential] of RESERVES)s.drivers.push(makeDriver([id,n,99,age,nation,p,p+1,p-1,p,p+1,potential],null,s.year));
 if(custom){const t=team(s);t.name=String(custom.name||'APEX Motorsport').slice(0,30);t.code=String(custom.code||'APX').toUpperCase().slice(0,3);t.color=/^#[0-9a-f]{6}$/i.test(custom.color)?custom.color:'#c5f55b';t.power=82;t.aero=82;t.handling=82;t.reliability=83;t.crew=82;t.cash=92;t.sponsor=4.4;t.target=8;}
 for(const d of roster(s))s.plan[d.id]=defaultPlan();
 addNews(s,'시즌 개막','2026년 신규 기술 규정 시대가 시작되었습니다. 팀의 장기 전략을 설계하세요.','TEAM');
 addNews(s,'이사회 목표',team(s).name+'의 컨스트럭터 챔피언십 목표는 '+team(s).target+'위입니다.','BOARD');
 refreshRatings(s);
 return s;
}
export function addNews(s,title,body,tag='PADDOCK'){s.news.unshift({year:s.year,round:s.round,title,body,tag});if(s.news.length>80)s.news.length=80;}
export function tx(s,amount,description,kind='운영'){const t=team(s);t.cash=round(t.cash+amount,2);s.finance.unshift({year:s.year,round:s.round,amount:round(amount,2),description,kind});if(s.finance.length>200)s.finance.length=200;}
export function updatePlan(s,id,patch){if(driver(s,id)?.teamId!==s.teamId)return false;s.plan[id]={...defaultPlan(),...s.plan[id],...patch};return true;}
export function train(s,focus){if(s.race||s.qualifying)return '레이스 주말이 진행 중입니다.';if(s.preparedRound===s.round)return '이번 라운드의 훈련은 이미 완료했습니다.';const t=team(s);s.training=focus;s.preparedRound=s.round;s.setup=clamp(s.setup+8+(t.engineer-70)*.2,0,100);for(const d of roster(s)){if(focus==='recovery'){d.fatigue=Math.max(0,d.fatigue-28);d.morale=clamp(d.morale+3,0,100);}else{const attr=focus==='qualifying'?'qual':focus==='tyres'?'tyre':focus==='racecraft'?'racecraft':'pace';d[attr]=clamp(d[attr]+Math.max(.04,(d.potential-baseOvr(d))*.035)*(t.facility/80),70,100);d.fatigue=clamp(d.fatigue+3,0,100);}}addNews(s,'훈련 세션 완료','레이스 엔지니어가 다음 그랑프리의 차량 세팅과 드라이버 준비 상태를 갱신했습니다.','TEAM');return null;}
export function startProject(s,key){if(s.race||s.qualifying)return '레이스 주말 중에는 개발을 시작할 수 없습니다.';const part=PARTS.find(p=>p[0]===key);if(!part)return '부품을 찾을 수 없습니다.';if(s.projects.some(p=>p.key===key))return '이미 진행 중인 프로젝트입니다.';if(s.projects.length>=3)return '동시 개발은 최대 3개입니다.';const [,label,,cost,gain]=part;const t=team(s);if(t[key]>=99)return '최대 성능에 도달했습니다.';if(t.cash<cost+8)return '운영 예비비가 부족합니다.';if(s.budgetUsed+cost>105)return '연간 개발 비용 한도를 초과합니다.';tx(s,-cost,label+' 개발','R&D');s.budgetUsed+=cost;s.projects.push({key,label,cost,gain,remaining:2,total:2});addNews(s,'새 개발 착수',label+'의 신형 패키지를 설계합니다. 2라운드 후 장착됩니다.','R&D');return null;}
export function improveFacility(s){const t=team(s);if(s.race||s.qualifying)return '레이스 주말 중에는 투자할 수 없습니다.';if(t.facility>=100)return '최대 레벨입니다.';if(t.cash<20)return '보유 예산이 부족합니다.';tx(s,-12,'시뮬레이터 및 공장 개선','시설');t.facility=clamp(t.facility+6,0,100);return null;}
export function recruitEngineer(s){const t=team(s);if(s.race||s.qualifying)return '레이스 주말 중에는 채용할 수 없습니다.';if(t.engineer>=98)return '최고 수준의 엔지니어링 부서입니다.';if(t.cash<17)return '보유 예산이 부족합니다.';tx(s,-9,'수석 엔지니어 및 기술진 강화','인력');t.engineer=clamp(t.engineer+5,0,99);return null;}
export function renew(s,id){const d=driver(s,id);if(!d||d.teamId!==s.teamId||s.race||s.qualifying)return '현재 계약 연장이 불가능합니다.';if(d.contract>=s.year+4)return '계약은 최대 4시즌 후까지 연장할 수 있습니다.';const fee=round(d.salary*.25+.8);if(team(s).cash<fee+8)return '예산이 부족합니다.';tx(s,-fee,d.name+' 계약 연장','계약');d.contract=Math.max(s.year,d.contract)+2;d.salary=round(d.salary*1.04);d.morale=clamp(d.morale+5,0,100);return null;}
export function signDriver(s,newId,oldId){if(s.race||s.qualifying)return '그랑프리 도중에는 드라이버를 교체할 수 없습니다.';const d=driver(s,newId),old=driver(s,oldId),t=team(s);if(!d||d.teamId||!old||old.teamId!==s.teamId)return '영입할 수 없는 드라이버입니다.';const fee=round(2+d.salary*.65+Math.max(0,ovr(d)-80)*.2);if(t.cash<fee+8)return '계약금과 예비비가 부족합니다.';tx(s,-fee,d.name+' 계약금','계약');t.seats[t.seats.indexOf(oldId)]=d.id;old.teamId=null;d.teamId=t.id;d.contract=s.year+2;d.morale=78;delete s.plan[oldId];s.plan[d.id]=defaultPlan();addNews(s,'드라이버 계약 발표',d.name+'이(가) '+t.name+'의 드라이버로 합류합니다.','MARKET');return null;}
function qualifyingLap(s,raw,c,setup,stage){const d=effectiveDriverStats(raw),t=team(s,d.teamId),skill=(d.qual*.58+d.pace*.32+d.cons*.10),car=courseCarRating(c,t);return round(c.base-6.2+(100-car)*.105+(100-skill)*.065+(d.teamId===s.teamId?(50-setup)*.006:0)+noise(s,.64+(100-d.cons)*.014)+Math.max(0,d.fatigue-25)*.008,3);}
export function qualify(s){if(s.round>=CIRCUITS.length||s.race||s.qualifying)return false;refreshRatings(s);const c=CIRCUITS[s.round],all=s.teams.flatMap(t=>t.seats).map(id=>driver(s,id));const stage=ds=>ds.map(d=>({id:d.id,time:qualifyingLap(s,d,c,s.setup)})).sort((a,b)=>a.time-b.time);const q1=stage(all),q2=stage(q1.slice(0,16).map(x=>driver(s,x.id))),q3=stage(q2.slice(0,10).map(x=>driver(s,x.id)));const grid=[...q3,...q2.slice(10),...q1.slice(16)];s.qualifying={q1,q2,q3,grid};return true;}
function tyreChoice(wetness){return wetness>.64?'W':wetness>.2?'I':null;}
export function startRace(s){if(s.race||s.round>=CIRCUITS.length)return false;if(!s.qualifying)qualify(s);const c=CIRCUITS[s.round],wet=random(s)<c.rain*.46?(.24+random(s)*.42):0;const rs={lap:0,circuit:s.round,weather:wet>0?'습윤':'건조',wetness:wet,weatherTrend:wet>0?.015:0,flag:'GREEN',flagLaps:0,temperature:Math.floor(25+random(s)*16),cars:[],events:[],frames:[],complete:false,bestLap:999,fastest:null,wetRace:wet>.2,weekendForm:Object.fromEntries(s.teams.map(t=>[t.id,noise(s,1.35)]))};
 s.qualifying.grid.forEach((g,i)=>{const d=driver(s,g.id);const own=d.teamId===s.teamId,p=own?s.plan[d.id]||defaultPlan():defaultPlan();const tyre=tyreChoice(wet)|| (own?p.start:['M','M','S','H'][Math.floor(random(s)*4)]);rs.cars.push({id:d.id,teamId:d.teamId,grid:i+1,pos:i+1,elapsed:i*.19,tyre,life:100,age:0,pits:0,compounds:[tyre],pace:p.pace||'normal',auto:!own||p.auto,next:p.next||'H',pitRequest:null,last:0,best:999,retired:false,reason:'',lap:0,status:'TRACK',battery:84});});s.race=rs;raceEvent(rs,'그린 플래그 · 레이스 시작','GREEN');frame(rs);return true;}
function raceEvent(r,text,tag='INFO'){r.events.unshift({lap:r.lap,text,tag});if(r.events.length>160)r.events.length=160;}
function frame(r){r.frames.push({lap:r.lap,flag:r.flag,wetness:r.wetness,cars:r.cars.map(x=>({id:x.id,pos:x.pos,elapsed:round(x.elapsed,3),tyre:x.tyre,life:round(x.life),retired:x.retired,pits:x.pits,last:x.last,best:x.best}))});}
export function setRaceOrder(s,id,pace){const car=s.race?.cars.find(x=>x.id===id&&x.teamId===s.teamId);if(!car||car.retired)return false;car.pace=pace;return true;}
export function pitRequest(s,id,tyre){const car=s.race?.cars.find(x=>x.id===id&&x.teamId===s.teamId);if(!car||car.retired||!TYRES[tyre]||s.race.complete)return false;car.pitRequest=tyre;return true;}
export function raceAuto(s,id,auto){const car=s.race?.cars.find(x=>x.id===id&&x.teamId===s.teamId);if(!car||car.retired)return false;car.auto=!!auto;return true;}
function tyreLoss(c,wet){const t=TYRES[c.tyre],life=c.life;let penalty=t.delta+(Math.max(0,85-life)*.011)+Math.max(0,37-life)**1.11*.043;
 if(wet>.2&&!['I','W'].includes(c.tyre))penalty+=(wet-.16)*19;
 if(c.tyre==='I')penalty+=wet<.14?4.7:Math.max(0,wet-.72)*11;
 if(c.tyre==='W')penalty+=wet<.48?Math.max(0,.54-wet)*12:0;
 return penalty;}
function pickDry(car,remain){if(remain<=14)return car.tyre==='S'?'M':'S';if(remain<=25)return car.tyre==='M'?'S':'M';return car.tyre==='H'?'M':'H';}
function pitDecision(s,car,r,c){const remaining=c.laps-r.lap;if(car.pitRequest){let tr=car.pitRequest;car.pitRequest=null;return tr;}if(!car.auto&&car.life>7)return null;const needed=tyreChoice(r.wetness),onWet=['I','W'].includes(car.tyre);if(needed&&car.tyre!==needed&&(r.wetness>.27||onWet)&&remaining>2)return needed;if(!needed&&onWet&&r.wetness<.13&&remaining>2)return remaining<19?'S':'M';if(remaining<2)return null;const dryUsed=car.compounds.filter(x=>['S','M','H'].includes(x));if(!r.wetRace&&dryUsed.length<2&&car.pits===0&&remaining<6)return pickDry(car,remaining);if(needed)return car.life<23?needed:null;const wear=TYRES[car.tyre].wear*c.wear;if(car.life<18||car.life-wear*remaining<9&&car.life<36||(['SC','VSC'].includes(r.flag)&&car.life<55&&remaining>12)){return pickDry(car,remaining);}return null;}
export function stepRace(s){
 const r=s.race;if(!r||r.complete)return false;const c=CIRCUITS[r.circuit];r.lap++;
 if(r.flagLaps>0){r.flagLaps--;if(!r.flagLaps){r.flag='GREEN';raceEvent(r,'레이스 재개 · GREEN FLAG','GREEN');}}
 if(random(s)<c.rain*.048&&r.weatherTrend<=0&&r.wetness<.48){r.weatherTrend=.045+random(s)*.035;raceEvent(r,'비구름 감지 · 트랙 컨디션 변화 예상','WEATHER');}
 if(r.wetness>.67&&r.weatherTrend>0&&random(s)<.18)r.weatherTrend=-.033;
 if(r.weatherTrend>0&&r.wetness>.15&&random(s)<.06)r.weatherTrend=-.027;
 if(r.wetness<.01&&r.weatherTrend<0)r.weatherTrend=0;
 r.wetness=clamp(r.wetness+r.weatherTrend,0,.98);if(r.wetness>.2)r.wetRace=true;r.weather=r.wetness>.64?'폭우':r.wetness>.2?'습윤':r.wetness>.05?'약한 비':'건조';
 const active=r.cars.filter(a=>!a.retired).sort((a,b)=>a.elapsed-b.elapsed);const prev=new Map(active.map(a=>[a.id,a.elapsed]));const before=new Map(active.map(a=>[a.id,a.pos]));
 let incident=false;
 for(let i=0;i<active.length;i++){const car=active[i],d=effectiveDriverStats(driver(s,car.id)),t=team(s,car.teamId);car.status='TRACK';
  const pace=car.pace==='attack'?-0.46:car.pace==='conserve'?.58:0;
  const wearMode=car.pace==='attack'?1.26:car.pace==='conserve'?.73:1;
  const attr=courseCarRating(c,t),skill=(d.pace*.4+d.cons*.22+d.racecraft*.23+d.tyre*.15);
  let lap=c.base+(100-attr)*.098+(100-skill)*.068+(r.weekendForm?.[car.teamId]||0)+tyreLoss(car,r.wetness)+pace-(d.form||0)*.05+Math.max(0,d.fatigue-20)*.012+noise(s,.75+(100-d.cons)*.022)+(car.teamId===s.teamId?(50-s.setup)*.007:0);
  if(i>0&&prev.get(car.id)-prev.get(active[i-1].id)<1.6){lap+=.25+(3-c.overtake)*.075-(c.overtake>1&&car.battery>22?.38:0);}
  if(car.pace==='attack'){car.battery=clamp(car.battery-6,0,100);if(car.battery<12)lap+=.25;}else car.battery=clamp(car.battery+(car.pace==='conserve'?6:2),0,100);
  if(r.flag!=='GREEN')lap=c.base*(r.flag==='SC'?1.31:1.16)+(i*.022)+noise(s,.17);
  const pit=pitDecision(s,car,r,c);let pitLoss=0;
  if(pit){const loss=(c.pitLoss||20)*(r.flag==='SC'?.55:r.flag==='VSC'?.70:1)+(100-t.crew)*.045+random(s)*.9;pitLoss=loss;lap+=loss;car.tyre=pit;car.life=100;car.age=0;car.pits++;car.compounds=[...new Set([...car.compounds,pit])];car.status='PIT';raceEvent(r,d.name+' · '+TYRES[pit].name+' 타이어 피트인 ('+round(loss,1)+'초)','PIT');}
  else{car.life=clamp(car.life-TYRES[car.tyre].wear*c.wear*wearMode*(1.15-(d.tyre-70)*.011)*(r.flag!=='GREEN'?.47:1)*(r.wetness<.10&&['I','W'].includes(car.tyre)?1.8:1)*(1-(t.handling-80)*.006),0,100);car.age++;}
  const failure=(100-t.reliability)*.000067+(100-d.cons)*.000037+(r.wetness*.00035)+(car.life<6?.0035:0)+(car.pace==='attack'?.00023:0);
  if(random(s)<failure&&r.lap>1){car.retired=true;car.status='DNF';car.reason=random(s)<.58?'기계적 문제':'레이스 사고';car.lap=r.lap-1;raceEvent(r,d.name+' · 리타이어 ('+car.reason+')','DNF');incident=true;continue;}
  if(random(s)<(100-d.cons)*.0007+r.wetness*.003&&r.flag==='GREEN'){lap+=2+random(s)*4;raceEvent(r,d.name+' · 주행 실수, 시간 손실','YELLOW');}
  car.last=round(lap,3);car.elapsed+=lap;car.lap=r.lap;car.lastSectors=splitLap(c,car.last,pitLoss);
  if(!pit&&r.flag==='GREEN'){car.best=Math.min(car.best,car.last);car.bestSectors=(car.bestSectors||[999,999,999]).map((v,i)=>Math.min(v,car.lastSectors[i]));r.sectorBests=(r.sectorBests||[999,999,999]).map((v,i)=>Math.min(v,car.lastSectors[i]));if(car.best<r.bestLap){r.bestLap=car.best;r.fastest=car.id;}}
 }
 if(incident&&r.flag==='GREEN'&&random(s)<.6){r.flag=random(s)<.58?'SC':'VSC';r.flagLaps=r.flag==='SC'?2+Math.floor(random(s)*3):2;raceEvent(r,r.flag==='SC'?'세이프티 카 투입':'가상 세이프티 카 발령',r.flag);}
 const live=r.cars.filter(x=>!x.retired).sort((a,b)=>a.elapsed-b.elapsed);
 if(r.flag==='SC'&&live.length>1){const first=live[0].elapsed;for(let i=1;i<live.length;i++){live[i].elapsed=Math.max(live[i-1].elapsed+.28,first+(live[i].elapsed-first)*.67);}}
 const dead=r.cars.filter(x=>x.retired).sort((a,b)=>b.lap-a.lap||a.elapsed-b.elapsed);r.cars=[...live,...dead];r.cars.forEach((x,i)=>{x.pos=i+1;if(!x.retired&&x.teamId===s.teamId&&before.get(x.id)>x.pos&&x.status!=='PIT'&&r.flag==='GREEN')raceEvent(r,driver(s,x.id).name+' · P'+x.pos+'로 순위 상승','PASS');});
 if(r.lap>=c.laps||!live.length){if(!r.wetRace){for(const x of live){if(x.compounds.filter(t=>['S','M','H'].includes(t)).length<2){x.elapsed+=30;raceEvent(r,driver(s,x.id).name+' · 의무 타이어 규정 미충족 +30초','PENALTY');}}live.sort((a,b)=>a.elapsed-b.elapsed);r.cars=[...live,...dead];r.cars.forEach((x,i)=>x.pos=i+1);}r.complete=true;raceEvent(r,'체커드 플래그 · 레이스 종료','FINISH');}
 frame(r);return true;
}
export function skipRace(s){if(!s.race)startRace(s);let n=0;while(s.race&&!s.race.complete&&n++<100)stepRace(s);return s.race?.complete||false;}
export function settleRace(s){const r=s.race;if(!r?.complete)return false;const c=CIRCUITS[r.circuit],winner=r.cars.find(x=>!x.retired),pole=s.qualifying.grid[0]?.id;const classified=[];
 for(const x of r.cars){const d=driver(s,x.id),t=team(s,x.teamId);d.starts++;d.fatigue=clamp(d.fatigue+2.6,0,100);let pts=x.retired?0:(POINTS[x.pos-1]||0);d.points+=pts;d.totalPoints+=pts;t.points+=pts;if(x.id===pole)d.poles++;if(!x.retired){if(x.pos===1){d.wins++;d.careerWins++;t.wins++;}if(x.pos<=3){d.podiums++;d.careerPodiums++;t.podiums++;}d.form=clamp((d.form||0)*.62+(x.grid-x.pos)*.34,-5,5);d.morale=clamp(d.morale+(x.pos<=x.grid?2.2:-1.6),35,100);}else d.morale=clamp(d.morale-2,35,100);classified.push({id:x.id,teamId:x.teamId,pos:x.pos,grid:x.grid,pts,retired:x.retired,reason:x.reason,best:x.best,elapsed:round(x.elapsed,3),pits:x.pits});}
 const result={year:s.year,round:s.round,circuit:c.name,pole,winner:winner?.id||null,fastest:r.fastest,entries:classified};s.results.push(result);s.lastRace={...r,qualifying:s.qualifying,result};if(s.results.length>240)s.results.shift();
 const own=classified.filter(x=>x.teamId===s.teamId);const pts=own.reduce((a,x)=>a+x.pts,0);const t=team(s);tx(s,t.sponsor+pts*.072,'그랑프리 스폰서 및 성적 수입','수입');tx(s,-(roster(s).reduce((a,d)=>a+d.salary,0)/24+1.9+(t.facility-70)*.014),'급여 및 그랑프리 운영비','운영');if(own.some(x=>x.retired))tx(s,-.8,'차량 수리 및 부품 교체','수리');
 for(const p of s.projects){p.remaining--;if(p.remaining===0){t[p.key]=clamp(t[p.key]+p.gain+(t.engineer>=85?1:0),0,100);addNews(s,'신형 부품 장착',p.label+'의 개발이 완료되었습니다.','R&D');}}s.projects=s.projects.filter(p=>p.remaining>0);
 for(const ai of s.teams.filter(x=>x.id!==s.teamId)){if(random(s)<.35){const part=PARTS[Math.floor(random(s)*PARTS.length)][0];ai[part]=clamp(ai[part]+.25+random(s)*.8,0,98);}}
 const d1=winner?driver(s,winner.id):null;addNews(s,c.name+' GP 결과',d1?d1.name+' 우승. '+t.name+'은(는) '+pts+'점을 획득했습니다.':'모든 차량 리타이어.','RACE');s.board=clamp(s.board+(pts>=Math.max(2,20-t.target*2)?2:-1.4)+(t.cash<5?-3:0),0,100);
 for(const d of s.drivers){d.fatigue=clamp(d.fatigue-3,0,100);if(d.teamId&&d.age<28&&random(s)<.45)d.pace=clamp(d.pace+.06,0,d.potential);}
 s.round++;s.race=null;s.qualifying=null;s.setup=45;s.preparedRound=null;refreshRatings(s);return true;
}
export function advanceSeason(s){if(s.round<CIRCUITS.length||s.race)return false;refreshRatings(s);const teams=championship(s),t=team(s),position=teams.findIndex(x=>x.id===s.teamId)+1,title=s.ratingSeasonTitle||seasonTitle(s);const first=driver(s,title.driverId),champion=team(s,title.teamId)||teams[0];s.honors.unshift({...title,driver:first?.name,team:champion.name,ownPosition:position,ownPoints:t.points,ownWins:t.wins});delete s.ratingSeasonTitle;tx(s,round(46+(12-position)*4.8),'시즌 상금 및 차기 시즌 예산','상금');s.year++;s.round=0;s.budgetUsed=0;s.board=clamp(s.board+(position<=t.target?10:-8),0,100);s.setup=50;s.preparedRound=null;s.projects=[];s.lastRace=null;
 for(const a of s.teams){a.points=0;a.wins=0;a.podiums=0;a.power=clamp(a.power-1.6+random(s)*2,75,97);a.aero=clamp(a.aero-1.5+random(s)*2,75,97);}
 for(const d of s.drivers){d.age++;d.points=0;d.wins=0;d.podiums=0;d.poles=0;d.starts=0;d.form=0;d.fatigue=0;if(!d.teamId)continue;if(d.age<27){const inc=Math.max(0,d.potential-baseOvr(d))*.075;d.pace=clamp(d.pace+inc,0,100);d.qual=clamp(d.qual+inc*.7,0,100);}if(d.contract<s.year){d.contract=s.year+1;d.morale=Math.max(50,d.morale-5);}}
 if(s.year%2===0){const names=['Evan Holt','Ren Takahashi','Lucas Weber','Mateo Silva','Noah Park','Luca Moretti','Alex Martin','Hugo Laurent'];const n=names[(s.year/2)%names.length],p=76+Math.floor(random(s)*8);s.drivers.push(makeDriver(['N'+s.year,n,99,19,'INT',p,p+1,p-1,p,p,90+Math.floor(random(s)*9)],null,s.year));}
 addNews(s,'새 시즌 개막',s.year+'년 시즌이 시작됩니다. 전년도 챔피언십 기록은 명예의 전당에서 확인할 수 있습니다.','TEAM');refreshRatings(s);return true;}
export function validateSave(s){return !!(s&&s.game==='grid-director'&&s.version===1&&Number.isInteger(s.year)&&s.year>=2026&&Number.isInteger(s.round)&&s.round>=0&&s.round<=24&&Array.isArray(s.teams)&&s.teams.length===11&&Array.isArray(s.drivers)&&s.teams.some(t=>t.id===s.teamId)&&s.teams.every(t=>/^[a-z0-9]+$/.test(t.id)&&/^#[0-9a-f]{6}$/i.test(t.color)&&typeof t.name==='string'&&typeof t.code==='string'&&['power','aero','handling','reliability','crew','cash','facility','engineer','target','points','wins','podiums','sponsor'].every(k=>Number.isFinite(t[k]))&&Array.isArray(t.seats)&&t.seats.length===2&&t.seats.every(id=>s.drivers.some(d=>d.id===id&&d.teamId===t.id)))&&s.drivers.every(d=>/^[A-Z0-9]+$/.test(d.id)&&typeof d.name==='string'&&typeof d.nation==='string'&&['num','age','pace','qual','cons','tyre','racecraft','potential','salary','contract','points','wins','podiums','poles','starts','totalPoints','careerWins','careerPodiums','morale','fatigue','form'].every(k=>Number.isFinite(d[k])))&&['projects','news','finance','results','honors'].every(k=>Array.isArray(s[k]))&&s.plan&&Number.isFinite(s.seed)&&Number.isFinite(s.setup)&&Number.isFinite(s.board)&&Number.isFinite(s.budgetUsed)&&typeof s.manager==='string'&&(!s.race||Array.isArray(s.race.cars)&&Array.isArray(s.race.frames)&&Array.isArray(s.race.events)&&s.race.cars.every(c=>s.drivers.some(d=>d.id===c.id)&&TYRES[c.tyre])));}
