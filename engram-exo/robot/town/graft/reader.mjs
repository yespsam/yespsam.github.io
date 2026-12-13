// The base never changes. Later observations are a separate source, never additional votes.
import {ledger} from '../../room/century/reader.mjs';
import {answer,parse} from '../trust/reader.mjs';

const check=ok=>{if(!ok)throw Error('invalid archive')};
const base=480*7;

export function decode(rows){
  check(rows.length===base || rows.length===base+35);
  const local=parse(rows.slice(0,base));
  for(const [i,[d,r,item,seen]] of local.entries()){
    check(d===1+Math.floor(i/6)&&r===i%3&&item===(d-1)%4&&seen===Number(i%6<3));
  }
  const fragment=rows.slice(base).map((p,j)=>{
    check(p.trial_id==='p'+(base+j));
    return {...p,trial_id:'p'+j};
  });
  const imported=fragment.length?parse(fragment):[];
  const combined=local.slice();
  for(const [i,row] of imported.entries()){
    const [d,r,obj,seen]=row, [first,resident,item]=imported[0];
    check(first>40&&seen===1&&d===first+4*i&&r===resident&&obj===item);
    const k=(d-1)*6+r;
    check(local[k][2]===obj);
    combined[k]=row;
  }
  return {personal:answer(local),imported,combined:answer(combined)};
}

export async function recall(image,pin){
  return decode(await ledger(image,pin));
}
