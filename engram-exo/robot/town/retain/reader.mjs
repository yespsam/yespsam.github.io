// Shared by an isolated process and the browser. No batch, current date or world log as input.
import {bit,ledger} from '../../room/century/reader.mjs';
import {parse,pairs,dateOf} from '../trust/reader.mjs';
import {decode} from '../graft/reader.mjs';

const check=ok=>{if(!ok)throw Error('invalid continuation')};
export function decide(seen,imports,day){
  const window=seen.filter(row=>row[0]>day-40&&row[0]<=day);
  const used=imports.filter(row=>row[0]>day-40&&row[0]<=day);
  const ratings=allow=>{
    const counts=Array.from({length:4},()=>[[],[],[]]);
    for(const [d,r,item,,kept] of window){
      const patch=allow&&used.find(x=>x[0]===d&&x[1]===r&&x[2]===item);
      counts[item][r].push(patch?patch[4]:kept);
    }
    const scores=counts.map(row=>row.map(xs=>xs.length===10?xs.filter(Boolean).length:null));
    const choices=scores.flatMap(row=>pairs.map(([a,b])=>{
      if(row[a]===null||row[b]===null||row[a]===row[b])return null;
      return row[a]>row[b]?a:b;
    }));
    return {scores,choices};
  };
  return {used:used.map(row=>row[0]),personal:ratings(false),combined:ratings(true)};
}

export async function recall(image,pin){
  const rows=await ledger(image,pin);
  const day=Math.floor(rows.length/42),extra=rows.length%42;
  check(day>=80&&day<=120&&day%8===0&&(extra===0||extra===35));
  const base=480*7;
  const {imported}=decode(rows.slice(0,base+extra));
  const original=parse(rows.slice(0,base));
  const seen=original.filter(x=>x[3]),hearsay=original.filter(x=>!x[3]);
  for(let n=base+extra;n<rows.length;n+=7){
    const i=(n-base-extra)/7,d=81+Math.floor(i/6),r=i%3,first=i%6<3;
    const stamp=dateOf(d)+'T'+String((first?9:13)+r).padStart(2,'0')+':00:00Z';
    const values=rows.slice(n,n+7).map((p,j)=>bit(p,n+j,'trust-'+d,stamp,'sam-trust-v1'));
    const [a,b,c,e,source,kept,mood]=values;
    check(!values.slice(0,6).includes(null)&&2*a+b===(d-1)%4&&2*c+e===r);
    check(source===Number(first)&&(first?mood!==null:mood===null));
    (first?seen:hearsay).push([d,r,2*a+b,source,kept,mood]);
  }
  return {day,seen,hearsay,imported,then:decide(seen,imported,80),now:decide(seen,imported,day)};
}
