import {TEAMS,CIRCUITS,PARTS,TYRES} from './data.js';
import * as E from './engine.js';
export const PC_ID='PC';
export const TRAITS={
  balanced:{name:'올라운더',pace:85,qual:86,cons:85,tyre:85,racecraft:85,potential:98},
  speed:{name:'퀄리파잉 스페셜리스트',pace:87,qual:91,cons:82,tyre:82,racecraft:85,potential:98},
  smooth:{name:'타이어 마스터',pace:84,qual:84,cons:89,tyre:91,racecraft:85,potential:98},
  fighter:{name:'레이스 크래프트',pace:86,qual:84,cons:84,tyre:84,racecraft:91,potential:98}
};
export const ACTIVITIES={
  balanced:{label:'종합 훈련',desc:'전체 주행 능력의 균형 잡힌 성장',stats:['pace','qual','cons','tyre','racecraft'],effort:8},
  simulator:{label:'시뮬레이터',desc:'퀄리파잉과 순수 페이스, 차량 적응',stats:['pace','qual'],effort:8},
  racecraft:{label:'레이스 훈련',desc:'추월·방어 능력과 일관성',stats:['racecraft','cons'],effort:9},
  tyres:{label:'롱런 훈련',desc:'타이어 관리와 일관성',stats:['tyre','cons'],effort:8},
  fitness:{label:'피지컬 트레이닝',desc:'페이스와 체력 회복 효율',stats:['pace'],effort:5},
  recovery:{label:'휴식 & 회복',desc:'피로 감소, 정신적 자신감 회복',effort:-25},
  media:{label:'미디어 데이',desc:'팬덤, 인지도와 스폰서 매력 상승',effort:2}
};
export const TRAINING_FOCUSES=['balanced','simulator','racecraft','tyres','fitness'];
export const DEFAULT_TRAINING={training:65,focus:'balanced',auto:true};
export const pc=s=>E.driver(s,PC_ID);
export const teammate=s=>E.roster(s).find(d=>d.id!==PC_ID);
export const playerCar=s=>s.race?.cars.find(c=>c.id===PC_ID);
export const teamRank=s=>E.championship(s).findIndex(t=>t.id===s.teamId)+1;
export const playerRank=s=>E.driverChampionship(s).findIndex(d=>d.id===PC_ID)+1;
export const targetPos=s=>E.clamp(Math.round(12-(E.carRating(E.team(s))-82)*.65),3,18);
export function createDriverCareer(opts={},seed=Date.now()){
  const {teamId='cad',name='Rookie',nation='KR',age=20,number=7,trait='balanced'}=opts;
  const t0=TEAMS.find(t=>t.id===teamId)||TEAMS.at(-1),s=E.createCareer(t0.id,String(name||'Rookie'),seed);
  const t=E.team(s),replaced=E.driver(s,t.seats[1]),ratings=TRAITS[trait]||TRAITS.balanced;
  replaced.teamId=null;const taken=new Set(s.drivers.filter(d=>d.teamId).map(d=>d.num));let num=E.clamp(Math.floor(Number(number)||7),2,99);
  if(taken.has(num)){for(let i=2;i<=99;i++)if(!taken.has(i)){num=i;break;}}
  const driver={...replaced,...ratings,id:PC_ID,name:String(name||'Rookie').trim().slice(0,30)||'Rookie',num,age:E.clamp(Math.floor(Number(age)||20),18,38),nation:String(nation||'KR').toUpperCase().replace(/[^A-Z]/g,'').slice(0,3)||'KR',teamId:t.id,contract:2027,salary:E.round(2.5+Math.max(0,E.carRating(t)-82)*.4),morale:78,form:0,fatigue:0,injury:0,points:0,wins:0,podiums:0,poles:0,starts:0,totalPoints:0,careerWins:0,careerPodiums:0};
  // The new fictional player has no historical race credit, and begins
  // from an unaged trait template (unlike the already-rated real drivers).
  driver.ratingAgeStart=Math.min(driver.age,31);driver.ratingRecent={wins:0,podiums:0,wdc:0,wcc:0};
  s.drivers.push(driver);t.seats[1]=PC_ID;s.plan={[t.seats[0]]:E.defaultPlan(),PC:E.defaultPlan()};
  E.refreshRatings(s);
  s.pc={version:1,trait:TRAITS[trait]?trait:'balanced',reputation:34,fanbase:1200,confidence:75,relationship:72,fitness:72,experience:0,cash:0,earnings:0,totalStarts:0,totalPoles:0,championships:0,lastTraining:null,trainingLog:[],offers:[],offerKey:'',signed:null,history:[],raceHistory:[],careerLog:[],radio:[],qualMode:'balanced',strategy:'M',agent:'standard',stintTarget:null};
  s.news=[];log(s,'드라이버 데뷔',driver.name+'이(가) '+t.name+'의 정식 드라이버로 데뷔합니다.','CAREER');log(s,'첫 번째 목표','다음 GP 목표 P'+targetPos(s)+' · 팀 동료와 경쟁하고 안정적인 결과를 확보하세요.','TEAM');return s;
}
function log(s,title,body,tag='CAREER'){E.addNews(s,title,body,tag);s.pc.careerLog.unshift({year:s.year,round:s.round,title,body,tag});if(s.pc.careerLog.length>100)s.pc.careerLog.length=100;}
function money(s,amount){s.pc.cash=E.round(s.pc.cash+amount,3);s.pc.earnings=E.round(s.pc.earnings+Math.max(0,amount),3);}
export function trainingPlan(s){const p=s.pc.trainingPlan||DEFAULT_TRAINING;return {training:E.clamp(Math.round(Number(p.training)||0),0,100),focus:TRAINING_FOCUSES.includes(p.focus)?p.focus:'balanced',auto:p.auto!==false};}
export function setTrainingPlan(s,patch={}){
  if(s.race||s.qualifying||s.round>=24)return '현재 훈련 계획을 변경할 수 없습니다.';
  const plan={...trainingPlan(s),...patch};
  if(!Number.isFinite(Number(plan.training)))return '훈련 비율은 0~100% 사이여야 합니다.';
  if(!TRAINING_FOCUSES.includes(plan.focus))return '올바르지 않은 훈련 분야입니다.';
  s.pc.trainingPlan={training:E.clamp(Math.round(Number(plan.training)),0,100),focus:plan.focus,auto:!!plan.auto};return null;
}
export function previewTraining(s,plan=trainingPlan(s)){
  const d=pc(s),t=E.team(s),p=s.pc,a=ACTIVITIES[plan.focus]||ACTIVITIES.balanced,ratio=E.clamp(Number(plan.training)||0,0,100)/100,rest=1-ratio;
  const fatigueChange=E.round(a.effort*ratio*(1-(p.fitness-70)*.009)+10*Math.max(0,(ratio-.8)/.2)**2-25*rest,1);
  const futureFatigue=E.clamp(d.fatigue+fatigueChange,0,100);
  const gains={};
  for(const k of a.stats||[]){
    const split=plan.focus==='balanced'?.53:1;
    const raw=Math.max(.12,(d.potential-E.baseOvr(d))*.045)*(t.facility/80)*(1-E.clamp(d.fatigue+Math.max(0,fatigueChange)*.5,0,100)*.006)*ratio*1.35*split;
    gains[k]=E.round(Math.max(0,Math.min(99-d[k],raw)),2);
  }
  return {training:Math.round(ratio*100),rest:Math.round(rest*100),fatigueChange,futureFatigue,gains,experience:E.round(4*ratio,2),confidence:rest*4,fitness:rest*.6+(plan.focus==='fitness'?ratio*2.7:0)};
}
export function applyTrainingPlan(s,plan=trainingPlan(s)){
  if(s.race||s.qualifying||s.round>=24)return '지금은 훈련할 수 없습니다.';
  if(s.pc.lastTraining===s.year+':'+s.round)return '이번 라운드 훈련은 이미 완료했습니다.';
  const d=pc(s),p=s.pc,v=previewTraining(s,plan),labels={pace:'페이스',qual:'퀄리파잉',cons:'일관성',tyre:'타이어',racecraft:'레이스 기술'};
  for(const [k,g] of Object.entries(v.gains))d[k]=E.clamp(d[k]+g,65,99);
  p.experience+=v.experience;p.fitness=E.clamp(p.fitness+v.fitness,0,100);p.confidence=E.clamp(p.confidence+v.confidence,0,100);d.morale=E.clamp(d.morale+v.rest*.05,0,100);d.fatigue=v.futureFatigue;
  p.lastTraining=s.year+':'+s.round;const gains=Object.entries(v.gains).filter(([,g])=>g>0).map(([k,g])=>labels[k]+' +'+g.toFixed(2)).join(' · ');
  const details='훈련 '+v.training+'% · 휴식 '+v.rest+'% · 피로 '+(v.fatigueChange>=0?'+':'')+v.fatigueChange.toFixed(1)+(gains?' · '+gains:'');
  p.trainingLog.unshift({year:s.year,round:s.round,activity:plan.focus,training:v.training,rest:v.rest,details});if(p.trainingLog.length>50)p.trainingLog.length=50;
  log(s,'주간 훈련 계획 완료',details,'TRAINING');return null;
}
// Older action callers and saves remain compatible with the new ratio system.
export function trainDriver(s,activity){
  if(activity==='recovery')return applyTrainingPlan(s,{training:0,focus:'balanced'});
  if(!TRAINING_FOCUSES.includes(activity))return '올바르지 않은 훈련입니다.';
  return applyTrainingPlan(s,{training:100,focus:activity});
}
function teamPrepare(s){
  if(s.pc.preparedKey===s.year+':'+s.round)return;s.pc.preparedKey=s.year+':'+s.round;
  const t=E.team(s);s.setup=E.clamp(49+(t.engineer-70)*.65+E.random(s)*9+(s.pc.relationship-60)*.08,35,90);
  const mate=teammate(s);if(mate)s.plan[mate.id]={...E.defaultPlan(),start:E.random(s)<.5?'M':'H'};
  if(s.round%3===0&&s.round<22&&t.cash>23&&s.projects.length<2){
    const candidates=PARTS.filter(p=>t[p[0]]<97&&!s.projects.some(x=>x.key===p[0])).sort((a,b)=>t[a[0]]-t[b[0]]);
    if(candidates[0])E.startProject(s,candidates[0][0]);
  }
  if(s.round>0&&s.round%9===0&&t.cash>42&&t.facility<92)E.improveFacility(s);
  if(s.round%12===6&&t.engineer<92&&t.cash>30)E.recruitEngineer(s);
}
export function qualifyDriver(s,mode='balanced'){
  if(s.qualifying||s.race||s.round>=24)return false;
  if(trainingPlan(s).auto&&s.pc.lastTraining!==s.year+':'+s.round)applyTrainingPlan(s);
  teamPrepare(s);const d=pc(s),base=d.qual,pcp=s.pc;pcp.qualMode=mode;
  const buff=mode==='push'?2.8:mode==='safe'?-1.5:0;
  const pressure=mode==='push'&&E.random(s)<Math.max(.06,.22-(d.cons-80)*.007)?-5:0;
  d.qual=E.clamp(base+buff+pressure+(pcp.confidence-70)*.045,65,100);
  const ok=E.qualify(s);d.qual=base;if(!ok)return false;
  d.fatigue=E.clamp(d.fatigue+(mode==='push'?4:mode==='safe'?1:2),0,100);
  const pos=s.qualifying.grid.findIndex(g=>g.id===PC_ID)+1;
  pcp.radio=[{lap:0,text:'엔지니어: 예선 P'+pos+'. 첫 스틴트 전략을 준비하겠습니다.'}];
  if(pressure)pcp.radio.unshift({lap:0,text:'엔지니어: 푸시 랩에서 실수가 발생했습니다.'});return true;
}
export function startDriverRace(s,tyre='M',auto=true){
  if(s.race||s.round>=24)return false;if(!s.qualifying)qualifyDriver(s);
  if(!['S','M','H'].includes(tyre))tyre='M';s.pc.strategy=tyre;E.updatePlan(s,PC_ID,{start:tyre,auto,pace:'normal'});
  const okay=E.startRace(s);if(okay)s.pc.radio.unshift({lap:0,text:'엔지니어: 그린 플래그입니다. 타이어 온도와 에너지에 유의하세요.'});return okay;
}
export function setPace(s,pace){if(!['attack','normal','conserve'].includes(pace)||!s.race||s.race.complete)return false;return E.setRaceOrder(s,PC_ID,pace);}
export function pit(s,tyre){return E.pitRequest(s,PC_ID,tyre);}
export function setAutoPit(s,value){return E.raceAuto(s,PC_ID,!!value);}
export function radioCall(s,command){
  const r=s.race,c=playerCar(s);if(!r||!c||r.complete||c.retired)return false;let text='';
  if(command==='status'){const near=r.cars.find(x=>x.pos===c.pos-1&&!x.retired);text='엔지니어: P'+c.pos+', 타이어 '+Math.round(c.life)+'%, 에너지 '+Math.round(c.battery)+'%. '+(near?'앞차와 '+Math.max(0,c.elapsed-near.elapsed).toFixed(1)+'초 차이.':'앞차 없음.');}
  if(command==='push'){setPace(s,'attack');text='엔지니어: 공격 모드. 에너지와 타이어를 주시하세요.';}
  if(command==='save'){setPace(s,'conserve');text='엔지니어: 타이어와 에너지를 관리하세요.';}
  if(command==='plan'){const remain=CIRCUITS[r.circuit].laps-r.lap,wet=r.wetness;const next=wet>.64?'W':wet>.2?'I':remain<17?'S':remain<27?'M':'H';text='엔지니어: 현재 남은 '+remain+'랩. '+(c.life<35?'피트스톱을 검토하세요. ':'타이어 상태가 양호합니다. ')+'추천 타이어 '+TYRES[next].name+'.';}
  if(!text)return false;s.pc.radio.unshift({lap:r.lap,text});if(s.pc.radio.length>35)s.pc.radio.length=35;return true;
}
export function stepDriverRace(s){
  const r=s.race,c=playerCar(s);if(!r||r.complete)return false;
  // AI manages every other car, including the player's teammate.
  for(const x of r.cars){if(x.id===PC_ID||x.retired)continue;
    const ahead=r.cars.find(y=>!y.retired&&y.pos===x.pos-1);
    x.pace=x.life<27||x.battery<15?'conserve':r.flag==='GREEN'&&ahead&&x.elapsed-ahead.elapsed<1.6&&x.battery>48&&x.life>50?'attack':'normal';
  }
  const prior=c?.pos;if(!E.stepRace(s))return false;
  const now=playerCar(s),p=s.pc;if(now&&r.lap%7===0&&!now.retired){const text=now.life<27?'엔지니어: 타이어 수명이 낮습니다. 전략을 확인하세요.':now.battery<18?'엔지니어: 배터리가 부족합니다. 관리 모드를 고려하세요.':'엔지니어: 현재 P'+now.pos+'. 페이스를 유지하세요.';p.radio.unshift({lap:r.lap,text});}
  if(now&&!now.retired&&now.pos<prior&&r.flag==='GREEN'&&now.status!=='PIT')p.radio.unshift({lap:r.lap,text:'엔지니어: 좋은 추월입니다. P'+now.pos+'!'});
  if(p.radio.length>35)p.radio.length=35;return true;
}
export function skipDriverRace(s){if(!s.race)startDriverRace(s);let n=0;while(s.race&&!s.race.complete&&n++<100)stepDriverRace(s);return !!s.race?.complete;}
export function settleDriverRace(s){
  if(!s.race?.complete)return false;const r=s.race,d=pc(s),x=playerCar(s),mate=teammate(s),m=r.cars.find(a=>a.id===mate.id),p=s.pc,y=s.year,round=s.round,goal=targetPos(s);
  const met=!x.retired&&x.pos<=goal,beat=!x.retired&&(m?.retired||x.pos<m?.pos),pole=s.qualifying.grid[0]?.id===PC_ID;
  const points=x.retired?0:[25,18,15,12,10,8,6,4,2,1][x.pos-1]||0;
  const result={year:y,round,teamId:s.teamId,circuit:CIRCUITS[round].name,pos:x.pos,grid:x.grid,points,retired:x.retired,teammate:m?.pos??22,pole,fastest:r.fastest===PC_ID,met};
  if(!E.settleRace(s))return false;p.totalStarts++;if(pole)p.totalPoles++;p.experience+=3+(points>0?2:0)+(beat?1:0);
  p.reputation=E.clamp(p.reputation+(x.retired?-.7:(met?1.1:.25)+(beat?.55:0)+points*.035),0,100);
  p.relationship=E.clamp(p.relationship+(x.retired?-2:met?1.5:-.6)+(beat?.4:0),0,100);
  p.confidence=E.clamp(p.confidence+(x.retired?-5:met?2.3:-1)+(beat?1:0),20,100);
  p.fanbase=Math.max(0,p.fanbase+Math.floor((points*32+(met?150:30)+(beat?80:0))*Math.max(.65,p.reputation/50)));
  const income=d.salary/24+points*.008+(x.pos===1&&!x.retired?.15:0)+p.fanbase/2e6;money(s,income);
  d.fatigue=E.clamp(d.fatigue-1-(p.fitness-70)*.035,0,100);
  if(!x.retired&&p.experience>=12){p.experience-=12;const k=['pace','qual','cons','tyre','racecraft'][Math.floor(E.random(s)*5)];d[k]=E.clamp(d[k]+Math.max(.10,(d.potential-E.baseOvr(d))*.035),60,99);}
  p.raceHistory.unshift(result);if(p.raceHistory.length>400)p.raceHistory.length=400;
  log(s,'레이스 개인 평가',(x.retired?'리타이어':'P'+x.pos+' · '+points+' PTS')+' · '+(met?'팀 목표 달성':'팀 목표 미달')+' · '+(beat?'팀 동료보다 높은 순위':'팀 동료 경쟁 결과 반영')+'.','RESULT');
  if([8,16,24].includes(s.round))generateOffers(s);
  return true;
}
export function generateOffers(s){
  const d=pc(s),p=s.pc,key=s.year+':'+s.round;if(p.offerKey===key)return p.offers;p.offerKey=key;const offers=[];
  const t=E.team(s),strength=E.ovr(d)*.72+p.reputation*.28;
  offers.push({teamId:s.teamId,salary:E.round(d.salary*(1.04+p.relationship*.003),1),years:2,interest:Math.round(p.relationship),renewal:true});
  for(const target of s.teams.filter(x=>x.id!==s.teamId)){
    const score=E.clamp(50+(strength-(E.carRating(target)*.68+18))*2+(p.reputation-40)*.25+E.random(s)*27,0,99);
    if(score>54){offers.push({teamId:target.id,salary:E.round(Math.max(1.8,(E.ovr(d)-76)*.32+p.reputation*.032)*(E.carRating(target)/84),1),years:score>80?3:2,interest:Math.round(score),renewal:false});}
  }
  p.offers=offers.sort((a,b)=>b.interest-a.interest).slice(0,7);if(!p.offers.some(x=>x.teamId===s.teamId))p.offers.push(offers.find(x=>x.teamId===s.teamId));
  log(s,'드라이버 계약 시장','에이전트가 '+p.offers.length+'개 팀의 차기 시즌 제안을 확보했습니다.','CONTRACT');return p.offers;
}
export function acceptOffer(s,teamId){const p=s.pc,o=p.offers.find(x=>x.teamId===teamId);if(!o||s.race||s.qualifying||s.round<8||p.signed)return '계약을 체결할 수 없습니다.';p.signed={...o};log(s,'차기 시즌 계약 체결',E.team(s,teamId).name+' · 연봉 $'+o.salary+'M · '+o.years+'시즌','CONTRACT');return null;}
export function nextSeason(s){
  if(s.round<24||s.race)return false;const p=s.pc,d=pc(s),t=E.team(s),rank=playerRank(s);
  const oldTeamId=s.teamId,y=s.year,entry={year:y,teamId:oldTeamId,rank,points:d.points,wins:d.wins,podiums:d.podiums,poles:d.poles,ovr:E.ovr(d),earnings:p.earnings};p.history.unshift(entry);if(rank===1){p.championships++;p.reputation=E.clamp(p.reputation+10,0,100);p.fanbase+=12000;}
  const signed=p.signed;if(!E.advanceSeason(s))return false;
  if(signed&&signed.teamId!==oldTeamId){
    const dest=E.team(s,signed.teamId),idx=dest.seats.findIndex(id=>E.ovr(E.driver(s,id))===Math.min(...dest.seats.map(id=>E.ovr(E.driver(s,id))))),out=E.driver(s,dest.seats[idx]),oldIndex=t.seats.indexOf(PC_ID);
    t.seats[oldIndex]=out.id;out.teamId=t.id;dest.seats[idx]=PC_ID;d.teamId=dest.id;s.teamId=dest.id;s.plan={[dest.seats[0]]:E.defaultPlan(),[dest.seats[1]]:E.defaultPlan()};p.relationship=65;
    log(s,'새 팀으로 이적',d.name+'이(가) '+dest.name+'에 합류했습니다.','CONTRACT');
  }
  if(signed){d.salary=signed.salary;d.contract=s.year+signed.years-1;}else if(d.contract<s.year+1){d.contract=s.year+1;d.salary=E.round(d.salary*(1+p.reputation*.002),1);}
  p.signed=null;p.offers=[];p.offerKey='';p.lastTraining=null;p.preparedKey=null;p.radio=[];p.confidence=73;d.fatigue=0;
  log(s,'새 드라이버 시즌',s.year+' 시즌 · '+E.team(s).name+' 소속으로 출전합니다.','CAREER');return true;
}
export function validateDriverSave(s){return E.validateSave(s)&&!!(s.pc?.version===1&&pc(s)?.teamId===s.teamId&&E.team(s).seats.includes(PC_ID)&&['reputation','fanbase','confidence','relationship','fitness','experience','cash','earnings','totalStarts','totalPoles','championships'].every(k=>Number.isFinite(s.pc[k]))&&['offers','history','raceHistory','careerLog','radio','trainingLog'].every(k=>Array.isArray(s.pc[k])));}
