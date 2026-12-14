// Positions are the actual lane coordinates of the existing Tidehaven island.
import {nodes,home} from '../life.mjs';
import {openCell,claim} from './archipelago.mjs';
import {district,trade} from './economy.mjs';
export {nodes,home};
export const routes=[[0,8,2,4],[1,3,8,5],[6,8,7,6]];
export const directions={up:[0,-1],left:[-1,0],right:[1,0],down:[0,1]};
export const equal=(a,b)=>a[0]===b[0]&&a[1]===b[1];
export const siteAt=p=>nodes.findIndex(n=>equal(p,n));
export const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export const street=openCell;
// Far from town the route is unobstructed. Search only the small rectangle containing houses.
function straight(a,b){
  const steps=[];
  let [x,z]=a;
  while(x!==b[0]||z!==b[1]){
    if(Math.abs(x-b[0])>Math.abs(z-b[1]))x+=Math.sign(b[0]-x);
    else z+=Math.sign(b[1]-z);
    steps.push([x,z]);
  }
  return steps;
}
export function pathTo(start,goal){
  if(!street(start)||!street(goal)||equal(start,goal))return [];
  const direct=straight(start,goal);
  if(direct.every(street))return direct;
  const clamp=([x,z])=>[Math.min(18,Math.max(-1,x)),Math.min(14,Math.max(-1,z))];
  const a=clamp(start),b=clamp(goal);
  const parents=new Map([[String(a),null]]),queue=[a];
  for(const p of queue){
    if(equal(p,b)){
      const route=[];
      for(let n=p;!equal(n,a);n=parents.get(String(n)))route.push(n);
      return straight(start,a).concat(route.reverse(),straight(b,goal));
    }
    for(const [u,v] of Object.values(directions)){
      const n=[p[0]+u,p[1]+v];
      if(equal(n,clamp(n))&&street(n)&&!parents.has(String(n))){
        parents.set(String(n),p);queue.push(n);
      }
    }
  }
  return [];
}
const footprints=new WeakMap();
export function fresh(){
  return {...district(),finds:{},pos:nodes[home],inside:-1,items:[0,1,2,3],marks:Array(9).fill(0),visits:Array(9).fill(0),
          talks:[0,0,0],habit:-1,play:0,paws:[],seen:[],events:[]};
}
// Owners 0..8 are sites, 9 is the player, 10..12 the neighbours.
export const pocket=9;
const valid=(v,n)=>Number.isInteger(v)&&v>=0&&v<n;
const check=v=>{if(!v)throw Error('Invalid game record')};
export function perform(w,e){
  const [at,op,x,y]=e, here=siteAt(w.pos);
  check(e.length===4&&Number.isSafeInteger(at)&&at>=(w.events.at(-1)?.[0]??0));
  check(Number.isInteger(x)&&Number.isInteger(y));
  switch(op){
    case 'walk':
      check(w.inside===-1&&street([x,y])&&distance([x,y],w.pos)===1);
      w.pos=[x,y];break;
    case 'explore':claim(w,x,y);break;
    case 'ferry':
      check(w.inside===-1&&x===0&&y===0);w.pos=nodes[home];break;
    case 'enter':
      check(here===x&&valid(x,9)&&w.inside===-1);
      w.inside=x;w.visits[x]++;break;
    case 'exit':
      check(w.inside===x&&x>=0);w.inside=-1;break;
    case 'act':
      check(w.inside===x&&x>=0);w.marks[x]++;break;
    case 'take':
      check(valid(x,4)&&y===w.inside&&y>=0&&w.items[x]===y);
      w.items[x]=pocket;break;
    case 'drop':
      check(valid(x,4)&&y===w.inside&&y>=0&&w.items[x]===pocket);
      w.items[x]=y;break;
    case 'gift': case 'return':
      check(valid(x,4)&&valid(y,3)&&w.items[x]===(op==='gift'?pocket:10+y));
      w.items[x]=op==='gift'?10+y:pocket;break;
    case 'talk':
      check(valid(x,3)&&valid(y,2));w.talks[x]++;break;
    case 'habit':
      check(valid(x,3));w.habit=x;break;
    case 'paw':
      check(equal([x,y],w.pos));
      if(!w.paws.some(p=>equal(p,w.pos)))w.paws.push(w.pos);
      break;
    case 'sam':
      check(x===w.habit);w.play++;break;
    default:
      trade(w,op,x,y);
      if(op==='rest')w.pos=nodes[home];
  }
  if(op==='walk'){
    let index=footprints.get(w);
    if(!index){index=new Set(w.seen.map(String));footprints.set(w,index)}
    const key=String(w.pos);
    if(!index.has(key)){w.seen.push(w.pos);index.add(key)}
  }
  w.events.push(e);
}
export function replay(data){
  check(data.schema==='reme.tidehaven.save.v1'&&data.source==='synthetic_game'&&
    typeof data.name==='string'&&data.name.length>0&&data.name.length<=16&&valid(data.coat,4)&&
    /^[a-f0-9]{32}$/.test(data.roundId)&&Array.isArray(data.events)&&valid(data.minute,1440));
  const w=fresh();
  for(const e of data.events){check(Array.isArray(e));perform(w,e)}
  check(w.inside===-1);
  return w;
}
export function randomId(){
  return Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('');
}
export async function hash(data){
  const bytes=new TextEncoder().encode(JSON.stringify(data));
  const digest=await crypto.subtle.digest('SHA-256',bytes);
  return Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
}
