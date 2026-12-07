import {CIRCUITS} from './data.js';
import {HISTORICAL_GP,HISTORICAL_TITLES} from './history-2021-25.js';

export const BASE_OVR_FLOOR=78;
export const MAX_OVR=99;
export const OVR_AGE_THRESHOLD=32;
export const PERFORMANCE_WEIGHTS={podium:.3,win:.5,wdc:1,wcc:1};
const attributes=[['pace',.29],['qual',.19],['cons',.19],['tyre',.15],['racecraft',.18]];
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const tenth=x=>Math.round(x*10)/10;
const emptyStats=()=>({wins:0,podiums:0,wdc:0,wcc:0});
const rawOvr=d=>attributes.reduce((n,[k,w])=>n+Number(d[k]||0)*w,0);
export const baseOvr=d=>tenth(rawOvr(d));
export function ratingDetails(d){
  const stat=d.ratingRecent||emptyStats();
  const bonus=tenth(Math.max(0,Number(stat.wins)||0)*PERFORMANCE_WEIGHTS.win+Math.max(0,Number(stat.podiums)||0)*PERFORMANCE_WEIGHTS.podium+Math.max(0,Number(stat.wdc)||0)+Math.max(0,Number(stat.wcc)||0));
  // Opening-season ratings already describe each real driver's present age.
  // Apply -2 in every NEW season at age 32 or above, without charging older
  // drivers again for seasons before the career was created/migrated.
  const age=Number.isFinite(d.age)?d.age:31,begin=Number.isFinite(d.ratingAgeStart)?d.ratingAgeStart:age;
  const agingYears=Math.max(0,age-Math.max(OVR_AGE_THRESHOLD-1,begin));
  const agePenalty=agingYears*2;
  const floor=Math.min(MAX_OVR,BASE_OVR_FLOOR+bonus);
  const base=baseOvr(d);
  const effective=tenth(clamp(Math.min(MAX_OVR,Math.max(base,floor))-agePenalty,0,MAX_OVR));
  return {base,bonus,agePenalty,agingYears,baseFloor:BASE_OVR_FLOOR,floor:tenth(floor),effectiveFloor:tenth(clamp(floor-agePenalty,0,MAX_OVR)),effective,wins:stat.wins||0,podiums:stat.podiums||0,wdc:stat.wdc||0,wcc:stat.wcc||0};
}
export const ovr=d=>ratingDetails(d).effective;

// Use the very same overall rating in qualifying and race calculations.
// Equal shifts preserve each driver's skill distribution; if an attribute
// hits the bounds, solve for a common shift whose weighted mean is the target.
export function effectiveDriverStats(d){
  const target=ovr(d),raw=rawOvr(d),delta=target-raw;
  let shift=delta;
  if(attributes.some(([k])=>d[k]+shift<0||d[k]+shift>MAX_OVR)){
    let lo=-100,hi=100;
    for(let i=0;i<18;i++){const mid=(lo+hi)/2,avg=attributes.reduce((n,[k,w])=>n+clamp(d[k]+mid,0,MAX_OVR)*w,0);if(avg<target)lo=mid;else hi=mid;}
    shift=(lo+hi)/2;
  }
  const out={...d};for(const [k] of attributes)out[k]=clamp(d[k]+shift,0,MAX_OVR);return out;
}

export function raceDate(year,round){const date=CIRCUITS[round]?.date;if(!date)return year*10000+101;return year*10000+Number(date.replace('.',''));}
// The career's displayed calendar date is the current race weekend.
export function ratingDate(s){return raceDate(s.year,Math.min(23,s.round));}
const inWindow=(date,now)=>date>now-50000&&date<=now;
const constructorParticipants=(s,year,teamId)=>[...new Set(s.results.filter(r=>r.year===year).flatMap(r=>(r.entries||[]).filter(x=>x.teamId===teamId).map(x=>x.id)))];
const teamCar=t=>Math.round(t.power*.3+t.aero*.32+t.handling*.25+t.reliability*.13);

export function seasonTitle(s){
  const teams=s.teams.slice().sort((a,b)=>b.points-a.points||b.wins-a.wins||teamCar(b)-teamCar(a));
  const drivers=s.drivers.filter(d=>d.teamId||d.starts).slice().sort((a,b)=>b.points-a.points||b.wins-a.wins||b.podiums-a.podiums||ovr(b)-ovr(a));
  const champion=teams[0],driver=drivers[0];
  return {year:s.year,driverId:driver?.id||null,teamId:champion?.id||null,constructorDriverIds:champion?constructorParticipants(s,s.year,champion.id):[]};
}
function honorTitle(s,entry){
  const teamId=entry.teamId||s.teams.find(t=>t.name===entry.team)?.id,driverId=entry.driverId||s.drivers.find(d=>d.name===entry.driver)?.id;
  return {year:entry.year,teamId,driverId,constructorDriverIds:Array.isArray(entry.constructorDriverIds)?entry.constructorDriverIds:constructorParticipants(s,entry.year,teamId)};
}
export function refreshRatings(s){
  const now=ratingDate(s),counts=new Map(s.drivers.map(d=>[d.id,emptyStats()]));
  const credit=(id,k)=>{if(counts.has(id))counts.get(id)[k]++;};
  for(const [date,winner,second,third] of HISTORICAL_GP){if(!inWindow(date,now))continue;credit(winner,'wins');credit(second,'podiums');credit(third,'podiums');}
  for(const h of HISTORICAL_TITLES){if(!inWindow(h.date,now))continue;credit(h.wdc,'wdc');for(const id of h.wcc)credit(id,'wcc');}
  for(const result of s.results){
    if(result.year<2026||!inWindow(raceDate(result.year,result.round),now))continue;
    for(const entry of result.entries||[]){if(entry.retired)continue;if(entry.pos===1)credit(entry.id,'wins');else if(entry.pos===2||entry.pos===3)credit(entry.id,'podiums');}
  }
  // A title is credited once at the final round, and persists in honors
  // afterward. Constructor credit follows actual race participation, not
  // the team a driver happens to be contracted to in a later season.
  const titles=new Map();
  for(const h of s.honors){if(h.year>=2026&&inWindow(raceDate(h.year,23),now))titles.set(h.year,honorTitle(s,h));}
  if(s.round>=24){if(s.ratingSeasonTitle?.year!==s.year)s.ratingSeasonTitle=seasonTitle(s);titles.set(s.year,s.ratingSeasonTitle);}
  for(const title of titles.values()){credit(title.driverId,'wdc');for(const id of new Set(title.constructorDriverIds||[]))credit(id,'wcc');}
  for(const d of s.drivers){if(!Number.isFinite(d.ratingAgeStart)||d.ratingAgeStart>d.age)d.ratingAgeStart=d.age;d.ratingRecent=counts.get(d.id);}
  return s;
}
