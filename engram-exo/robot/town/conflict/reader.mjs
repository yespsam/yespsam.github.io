// A closed-image decision. Names, simulation seeds, true times and grading logs stay outside.
import {bit,ledger} from '../../room/century/reader.mjs';
import {dateOf} from '../trust/reader.mjs';

const check=ok=>{if(!ok)throw Error('invalid visit')};
const count=24,report=count*7,clock=count*10;

export function judge(times){
  if(!times.length||times.every(x=>x===null))return {finding:null,reason:'absent'};
  if(times.length<2||times.includes(null))return {finding:null,reason:'single'};
  const onTime=times.map(x=>x<=30);
  if(onTime[0]!==onTime[1])return {finding:null,reason:'disputed'};
  return {finding:Number(onTime[0]),reason:'matched'};
}

export function decode(rows){
  const n=rows.length;
  check([2*report,3*report,3*report+clock,3*report+2*clock].includes(n));
  function read(offset,i,timing=false,later=false){
    const d=i+1+(later?count:0),w=timing?10:7,start=offset+i*w;
    const stamp=dateOf(d)+'T20:00:00Z';
    const bits=rows.slice(start,start+w).map((p,j)=>bit(p,start+j,
      (timing?'visit-':'trust-')+d,stamp,timing?'sam-clock-read-v1':'sam-trust-v1'));
    check(!bits.slice(0,4).includes(null)&&2*bits[0]+bits[1]===i%4&&2*bits[2]+bits[3]===i%3);
    if(!timing){
      check(bits[4]===1&&!bits.includes(null));
      return bits.slice(5);
    }
    const code=bits.slice(4);
    if(code.every(x=>x===null))return null;
    check(!code.includes(null));
    const value=code.reduce((a,v)=>a*2+v,0);
    check(value<=59);
    return value;
  }
  return Array.from({length:count},(_,i)=>{
    const accounts=[read(0,i),read(report,i)];
    check(accounts[0][0]!==accounts[1][0]&&accounts[0][1]!==accounts[1][1]);
    const later=n>=3*report?read(2*report,i,false,true):null;
    const times=[];
    for(let offset=3*report;offset<n;offset+=clock)times.push(read(offset,i,true));
    const {finding,reason}=judge(times);
    const supports=finding===null?null:accounts.findIndex(a=>a[0]===finding);
    return {event:[i+1,i%3,i%4],accounts,later,times,finding,reason,supports};
  });
}

export async function recall(image,pin){
  return decode(await ledger(image,pin));
}
