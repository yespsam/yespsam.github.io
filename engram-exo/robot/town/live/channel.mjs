// The server is the sole writer. Viewers interpolate only the current committed trip.
import {digest} from '../../room/memory.mjs';
import {route,points} from '../life.mjs';
export const endpoint='https://engram-exo-ledger.netlify.app/api/sam/live';
const minute=60000;
const check=ok=>{if(!ok)throw Error('invalid live feed')};
const valid=(value,max)=>Number.isSafeInteger(value)&&value>=0&&value<=max;

export async function verify(message,previous){
  const {now,feed:f,digest:pin}=message;
  check(await digest(new TextEncoder().encode(JSON.stringify(f)))===pin);
  check(f.schema==='sam.live.v1' && f.source==='synthetic' && /^[a-f0-9]{64}$/.test(f.sha256));
  check(Number.isSafeInteger(now) && valid(f.savedAt,now) && valid(f.slot,Math.floor(now/minute))
     && valid(f.birth,f.slot) && f.savedAt>=f.slot*minute && valid(f.caughtUp,1440));
  const n=f.slot-f.birth;
  check(f.visits.length===Math.min(n,48));
  f.visits.forEach(([j,who,item,met,v,a,neutral],i)=>{
    check(j===n-f.visits.length+1+i && valid(who,2) && valid(item,3) &&
          valid(neutral,2) && [met,v,a].every(x=>valid(x,1)));
  });
  const plan=f.plan;
  check(valid(plan.who,2)&&valid(plan.neutral,2)&&valid(plan.item,3)&&typeof plan.explore==='boolean');
  check(f.from===(n?4+f.visits.at(-1)[1]:7));
  check(plan.options.length===3 && new Set(plan.options.map(x=>x.who)).size===3);
  for(const o of plan.options){
    check(valid(o.who,2)&&[o.v,o.a].every(b=>b===null||valid(b,1)));
    const recent=f.visits.slice().reverse().find(r=>r[1]===o.who&&r[2]===plan.item);
    check(o.prior===(recent?.[0]??null)&&o.met===(recent?.[3]??null));
    check(o.fact===(recent?(recent[3]?1:-1):0) && (recent||o.v===null&&o.a===null));
    check(o.affect===(o.v===null?0:(o.v?1:-1)*(o.a===1?3:2)));
  }
  for(const name of ['who','neutral']){
    const value=o=>o.fact+(name==='who'?o.affect:0);
    const winner=plan.explore?plan.options[0]:plan.options.reduce((a,b)=>value(a)>=value(b)?a:b);
    check(winner.who===plan[name]);
  }
  if(previous){
    check(f.birth===previous.birth&&f.slot>=previous.slot);
    if(f.slot===previous.slot)check(f.sha256===previous.sha256);
    const old=new Map(previous.visits.map(row=>[row[0],row]));
    for(const row of f.visits){
      if(old.has(row[0]))check(row.join()===old.get(row[0]).join());
      if(row[0]===previous.slot-previous.birth+1)
        check(row[1]===previous.plan.who&&row[2]===previous.plan.item&&row[6]===previous.plan.neutral);
    }
  }
  return f;
}

export function trip(feed){
  const {from,plan}=feed,place=plan.item,arrival=4+plan.who;
  const first=route(from,place),second=route(place,arrival);
  return {path:points(from,first+second),split:first.length,place,arrival};
}

export function moment(feed,journey,now){
  const age=Math.max(0,now-feed.slot*minute);
  const seconds=Math.min(60,age/1000),n=feed.slot-feed.birth;
  const length=journey.path.length-1;
  const progress=Math.min(1,seconds/57);
  const step=progress*length;
  const date=7+n+seconds/60;
  const hour=date%24;
  return {
    remaining:Math.max(0,Math.ceil(60-seconds)),age,step,
    day:1+Math.floor(date/24),hour:Math.floor(hour),mins:Math.floor(hour*60+.000001)%60,
    minutes:hour<6?(24+hour)*60:hour*60,
    phase:progress===1?'waiting':step<journey.split?'away':'meeting',
    active:step<journey.split?journey.place:journey.arrival
  };
}
