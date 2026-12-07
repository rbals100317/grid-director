import assert from 'node:assert/strict';
import * as E from './engine.js';
import * as D from './driver-career.js';
import {HISTORICAL_GP,HISTORICAL_TITLES} from './history-2021-25.js';
import {ratingDetails,effectiveDriverStats,refreshRatings,raceDate,BASE_OVR_FLOOR} from './ratings.js';
import {ratingBreakdown} from './rating-view.js';

const s=E.createCareer('mcl','QA',123);
assert.equal(HISTORICAL_GP.length,114);
assert.equal(HISTORICAL_TITLES.length,5);
const ver=E.driver(s,'VER'),nor=E.driver(s,'NOR'),ham=E.driver(s,'HAM');
assert.deepEqual(ver.ratingRecent,{wins:61,podiums:24,wdc:4,wcc:2});
assert.equal(ratingDetails(ver).bonus,43.7);
assert.equal(ratingDetails(ver).floor,99);
assert.deepEqual(nor.ratingRecent,{wins:11,podiums:32,wdc:1,wcc:2});
assert.equal(ratingDetails(nor).bonus,18.1);
assert.equal(ratingDetails(nor).floor,96.1);
assert.equal(E.ovr(nor),96.1);
assert.equal(ratingDetails(ham).agePenalty,0,'opening ratings represent actual current ages');

const newPC=D.createDriverCareer({age:31,trait:'balanced',name:'QA DRIVER'},1729),d=D.pc(newPC);
assert.deepEqual(d.ratingRecent,{wins:0,podiums:0,wdc:0,wcc:0});
const base=E.ovr(d);d.age=32;assert.equal(E.ovr(d),Number((base-2).toFixed(1)));d.age=33;assert.equal(E.ovr(d),Number((base-4).toFixed(1)));
const oldPC=D.createDriverCareer({age:38,name:'Veteran'},2);assert.equal(ratingDetails(D.pc(oldPC)).agePenalty,14);
const maxDriver={...d,pace:100,qual:100,cons:100,tyre:100,racecraft:100,age:32,ratingAgeStart:31};
assert.equal(E.ovr(maxDriver),97);

const low={...d,age:30,ratingAgeStart:30,pace:75,qual:75,cons:75,tyre:75,racecraft:75,ratingRecent:{wins:2,podiums:3,wdc:1,wcc:1}};
const lowRating=ratingDetails(low);assert.equal(lowRating.bonus,3.9);assert.equal(lowRating.floor,BASE_OVR_FLOOR+3.9);assert.equal(lowRating.effective,81.9);
const hi={...low,pace:95,qual:95,cons:95,tyre:95,racecraft:95};
assert.equal(E.ovr(hi),95,'bonus raises the floor, not the top attributes');
assert(Math.abs(E.baseOvr(effectiveDriverStats(low))-E.ovr(low))<.11);
assert(ratingBreakdown(low).includes('81.9'));

// Historic Bahrain 2021 expires exactly five years later.
assert.equal(raceDate(2026,2),20260329);
s.round=3;refreshRatings(s);assert.equal(E.driver(s,'HAM').ratingRecent.wins,9);
assert.equal(E.driver(s,'VER').ratingRecent.podiums,23);

// Simulated title credit follows the driver who raced for the winning team.
const car=D.createDriverCareer({teamId:'mcl',name:'Career PC',age:31},823),p=D.pc(car);
const basePC=E.ovr(p);
car.round=24;E.team(car,'mcl').points=500;p.points=300;p.wins=1;p.starts=1;
car.results=[{year:2026,round:0,entries:[{id:'PC',teamId:'mcl',pos:1,retired:false},{id:'NOR',teamId:'mcl',pos:2,retired:false},{id:'RUS',teamId:'mer',pos:3,retired:false}]}];
refreshRatings(car);assert.deepEqual(p.ratingRecent,{wins:1,podiums:0,wdc:1,wcc:1});
assert.equal(ratingDetails(p).bonus,2.5);
assert(E.advanceSeason(car));assert.equal(p.age,32);assert.equal(ratingDetails(p).agePenalty,2);
assert.deepEqual(p.ratingRecent,{wins:1,podiums:0,wdc:1,wcc:1},'titles are not duplicated on rollover');
assert.equal(E.ovr(p),Number((basePC-2).toFixed(1)));
assert.equal(car.honors[0].driverId,'PC');assert(car.honors[0].constructorDriverIds.includes('PC'));
car.year=2031;car.round=1;refreshRatings(car);assert.equal(p.ratingRecent.wins,0);assert.equal(p.ratingRecent.wdc,1);
car.round=24;car.ratingSeasonTitle={year:2031,driverId:'RUS',teamId:'mer',constructorDriverIds:['RUS']};refreshRatings(car);
assert.deepEqual(p.ratingRecent,{wins:0,podiums:0,wdc:0,wcc:0});

// Old saves are upgraded without retroactive age penalties.
const old=E.clone(D.createDriverCareer({age:30,name:'Old Save'},9));
for(const d of old.drivers){delete d.ratingAgeStart;delete d.ratingRecent;}
assert(D.validateDriverSave(old));refreshRatings(old);assert.equal(ratingDetails(E.driver(old,'HAM')).agePenalty,0);assert.equal(E.driver(old,'VER').ratingRecent.wins,61);
console.log('PASS: historical rating credits, rolling 5-year expiry, non-stacking wins, one-time titles, minimum floor, 32+ aging, live skill effects, old save migration.');
