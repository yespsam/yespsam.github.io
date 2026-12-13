// The isolated reader and website share this decoder. Inputs are an image and its trusted digest.
import {bit,ledger} from '../../room/century/reader.mjs';
import {digest} from '../../room/memory.mjs';

export const pairs=[[0,1],[0,2],[1,2]];
const require=v=>{if(!v)throw Error('invalid trust archive')};
export const dateOf=d=>new Date(Date.UTC(2001,5,d)).toISOString().slice(0,10);

export function parse(packets){
  require(packets.length>0&&packets.length%7===0&&packets.length<=480*7);
  const entries=[];
  let last='';
  for(let n=0;n<packets.length;n+=7){
    const p=packets[n], stamp=p.timestamp_utc, day=Number(p.session_id.slice(6));
    require(Number.isInteger(day)&&day>0&&day<=80&&stamp>last);
    const row=packets.slice(n,n+7).map((q,j)=>bit(q,n+j,'trust-'+day,stamp,'sam-trust-v1'));
    const [a,b,c,d,seen,kept,mood]=row, who=2*c+d;
    require(!row.slice(0,6).includes(null)&&who<3&&(seen?mood!==null:mood===null));
    const hour=String((seen?9:13)+who).padStart(2,'0');
    require(stamp===dateOf(day)+'T'+hour+':00:00Z');
    entries.push([day,who,2*a+b,seen,kept,mood]);
    last=stamp;
  }
  return entries;
}

export function answer(entries){
  const events=Array(240).fill(null);
  const recent=Array.from({length:4},()=>[[],[],[]]);
  for(const [day,who,item,seen,kept,mood] of entries){
    if(!seen)continue;
    const i=(day-1)*3+who;
    require(events[i]===null);
    events[i]=[item,kept,mood];
    if(day>40)recent[item][who].push(kept);
  }
  const scores=recent.map(group=>group.map(values=>values.length===10?values.reduce((a,b)=>a+b,0):null));
  const choices=scores.flatMap(row=>pairs.map(([a,b])=>{
    if(row[a]===null||row[b]===null||row[a]===row[b])return null;
    return row[a]>row[b]?a:b;
  }));
  return {events,scores,choices};
}

export async function recall(image,pin){
  require(image.length===2097152);
  let entries;
  if(image.every(x=>x===255)){
    require(await digest(image)===pin);
    entries=[];
  }else entries=parse(await ledger(image,pin));
  return answer(entries);
}
