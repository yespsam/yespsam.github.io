// Same cold reader for the isolated B process and the public replay.
import {ledger,bit} from '../../room/century/reader.mjs';
const check=ok=>{if(!ok) throw Error('invalid ferry input')};

export function contributions(weights, mask) {
  return weights.map((w,j)=>mask & (1<<j) ? w : -w);
}

export async function decide(raw, pin, questions) {
  const rows=await ledger(raw,pin);
  check(rows.length===24*64 && Array.isArray(questions) && questions.length===24);
  const states=questions.map((set,k)=>{
    check(Array.isArray(set) && set.length===64 && new Set(set).size===64 &&
          set.every(m=>Number.isInteger(m) && m>=0 && m<256 && set.includes(255-m)));
    return Array.from({length:8},(_,j)=>{
      let w=0;
      for(let b=0;b<8;b++){
        const n=k*64+j*8+b;
        const v=bit(rows[n],n,'port-'+(k+1),'2001-08-01T00:00:00Z','sam-ferry-v1');
        check(v!==null);
        w|=v<<b;
      }
      if(w>=128) w-=256;
      check(Math.abs(w)<=96 && w%2===0);
      return w;
    });
  });
  const answers=questions.map((set,k)=>set.map(m=>
    contributions(states[k],m).reduce((a,b)=>a+b,0)>0 ? 1 : -1));
  return {states,answers};
}
