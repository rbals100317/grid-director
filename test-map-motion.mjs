import assert from 'node:assert/strict';
import {CIRCUITS} from './data.js';
import {createRaceMap} from './circuit-view.js';
// Minimal SVG test surface: assert the renderer updates existing marker nodes
// continuously, rather than recreating the map at every simulation lap.
class Node {constructor(){this.children=[];this.attrs={};this.parent=null;}setAttribute(k,v){this.attrs[k]=String(v);}append(n){if(n.parent)n.remove();n.parent=this;this.children.push(n);}remove(){if(this.parent){this.parent.children=this.parent.children.filter(x=>x!==this);this.parent=null;}}}
let clock=0,next=0;const frames=new Map();
globalThis.document={createElementNS:()=>new Node()};
Object.defineProperty(globalThis,'performance',{value:{now:()=>clock},configurable:true});
globalThis.requestAnimationFrame=fn=>{frames.set(++next,fn);return next;};
globalThis.cancelAnimationFrame=id=>frames.delete(id);
function frame(ms){clock+=ms;const pending=[...frames];frames.clear();for(const [,f] of pending)f(clock);}
const group=new Node(),map=createRaceMap(group,CIRCUITS[0],()=> '#ff8700');
const r={lap:0,complete:false,cars:[{id:'NOR',teamId:'mcl',pos:1,elapsed:0,last:0},{id:'PC',teamId:'cad',pos:2,elapsed:.3,last:0}]};
map.sync(r,1);frame(16);const own=group.children.at(-1),first=own.attrs.transform;
for(let i=0;i<8;i++)frame(16);
assert.notEqual(first,own.attrs.transform);assert.equal(group.children.at(-1),own);
r.lap++;r.cars[1].elapsed=1.2;map.sync(r,1);frame(16);assert.equal(group.children.at(-1),own);
map.sync(r,0);for(let i=0;i<20;i++)frame(16);assert.equal(frames.size,0);
const stopped=own.attrs.transform;r.lap++;map.sync(r,0);for(let i=0;i<40;i++)frame(16);assert.notEqual(stopped,own.attrs.transform);
map.destroy();assert.equal(frames.size,0);
console.log('PASS: frame-by-frame movement, preserved SVG markers across laps, smooth manual step, pause and cleanup.');
