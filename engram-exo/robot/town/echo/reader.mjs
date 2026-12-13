// Isolated B and the replay share this reader. No events, intervention schedule or keys.
import {ledger,bit} from '../../room/century/reader.mjs';
const check=ok=>{if(!ok)throw Error('invalid echo archive')};

async function cue(day,who,item){
  const bytes=new TextEncoder().encode('sam-echo-v1|'+day+'|'+who+'|'+item);
  const raw=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
  return Array.from({length:256},(_,i)=>(raw[i>>3] & (128>>(i%8)))?1:-1);
}

export async function recall(raw,pin){
  const packets=await ledger(raw,pin);
  check(packets.length===3872);
  let n=0;
  function take(len){
    let v=0;
    for(let i=0;i<len;i++,n++){
      const b=bit(packets[n],n,'sam-echo','2001-09-01T00:00:00Z','sam-echo-v1');
      check(b!==null);
      v|=b<<i;
    }
    return v;
  }
  const facts=Array.from({length:48},()=>[take(2),take(2),take(1),take(1)]);
  check(facts.every(([who])=>who<3));
  const groups=Array.from({length:12},()=>[]);
  facts.forEach(([who,item],i)=>groups[4*who+item].push(i+1));
  check(groups.every(days=>days.length===4 && days.every((d,i)=>Math.floor((d-1)/12)===i)));
  const total=facts.reduce((sum,x)=>sum+x[3],0);
  const traces=Array.from({length:2},()=>Array.from({length:256},()=>{
    const value=take(7);
    const w=value>=64?value-128:value;
    check(Math.abs(w)<=total && (total-w)%2===0);
    return w;
  }));
  const evidence=await Promise.all(facts.map(async ([who,item,,available],i)=>{
    if(!available)return [null,null];
    const x=await cue(i+1,who,item);
    return traces.map(axis=>axis.reduce((acc,w,j)=>acc+w*x[j],0));
  }));
  const visits=facts.map(([who,item,met],i)=>[who,item,met,...evidence[i].map(v=>
    v===null || Math.abs(v)<64?null:Number(v>0))]);
  const undated=groups.map(days=>days.length===1?days[0]:null);
  return {answers:{visits,undated},evidence};
}
