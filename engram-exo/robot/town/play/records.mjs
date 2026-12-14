// Positions are the actual lane coordinates of the existing Tidehaven island.
import {nodes,home} from '../life.mjs';
import {district,trade} from './economy.mjs';
export {nodes,home};
export const routes=[[0,8,2,4],[1,3,8,5],[6,8,7,6]];
export const directions={up:[0,-1],left:[-1,0],right:[1,0],down:[0,1]};
export const equal=(a,b)=>a[0]===b[0]&&a[1]===b[1];
export const siteAt=p=>nodes.findIndex(n=>equal(p,n));
export const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export const street=([x,z])=>Number.isInteger(x)&&Number.isInteger(z)&&x>=2&&x<=14&&z>=3&&z<=11&&
  ([2,8,14].includes(x)||[3,7,11].includes(z));
export function pathTo(start,goal){
  const seen=new Set([String(start)]),queue=[[start,[]]];
  for(const [p,steps] of queue){
    if(equal(p,goal))return steps;
    for(const [a,b] of Object.values(directions)){
      const next=[p[0]+a,p[1]+b];
      if(street(next)&&!seen.has(String(next))){
        seen.add(String(next));queue.push([next,steps.concat([next])]);
      }
    }
  }
  return [];
}
export function fresh(){
  return {...district(),pos:nodes[home],inside:-1,items:[0,1,2,3],marks:Array(9).fill(0),visits:Array(9).fill(0),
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
  if(op==='walk'&&!w.seen.some(p=>equal(p,w.pos)))w.seen.push(w.pos);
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
