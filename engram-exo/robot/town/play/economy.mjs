// All decisions, including the dice, are inputs. Replaying a save never rolls again.
export const ring=[7,4,2,0,6,1,3,5];
export const size=6, height=5;
export const visits=[0,1,3]; // Mira, Arlo and Nova meet at different shops.
export const finds=[0,1,2,3,2,1,3,0,0];
export const price=[2,2,3,3];
export const recipes=[[0,1],[1,3]];
export const costs=[18,32,54];
export function district(){
  return {day:1,shells:32,revision:0,lanterns:false,stock:[12,10,8,6,6,2],plot:Array.from({length:size*size},()=>[]),
    stalls:[0,0,0,0],collected:Array(9).fill(false),dug:false,die:0,token:0,boat:4,
    meetings:[0,0,0],hearts:[0,0,0],misses:[0,0,0],hidden:[false,false,false]};
}
// Three patterns can coexist anywhere in the garden. Only the top block is exposed.
export function patterns(w){
  const top=w.plot.map(c=>c.at(-1));
  const beside=(i,kind)=>[i+size,i-size,i%size?i-1:-1,i%size<size-1?i+1:-1].some(j=>top[j]===kind);
  return [
    top.some((v,i)=>v===2&&beside(i,3)),
    w.plot.some(c=>c.length>=3&&c.at(-1)===5),
    top.some((v,i)=>v===4&&beside(i,4)&&w.plot[i].includes(0))
  ];
}
export const hot=w=>[0,2,1,3][(w.day-1)%4];
export const due=(w,i)=>w.meetings[i]===w.day;
export const showing=(w,i)=>w.meetings[i]&&!w.hidden[i];
export function revenue(w){
  const bonus=patterns(w).filter(Boolean).length;
  return w.stalls.map((level,i)=>level?level*4+(i===hot(w)?3:0)+bonus+
    (w.stalls[i^2]?2:0)+(visits.includes(i)?w.hearts[visits.indexOf(i)]:0):0);
}
export const total=w=>revenue(w).reduce((sum,v)=>sum+v,0);
export const canLease=(w,i)=>w.stalls[i]<3&&w.shells>=costs[w.stalls[i]]&&w.stock[i]>=2*w.stalls[i];
export const canLight=w=>!w.lanterns&&w.shells>=60&&w.stock[5]>=3&&w.stalls.filter(Boolean).length>=2&&patterns(w).every(Boolean);
export function landing(w,dir){
  const pos=(w.token+dir*w.die+8)%8,site=ring[pos];
  // Landing back at home pays a welcome bonus. Passengers visit the same shops.
  const base=site===7?12:site<4?4+w.stalls[site]*3:6+w.hearts[site-4]*2;
  return {pos,site,material:finds[site],units:dir===1?1:4,shells:base+(dir===1?4:0)};
}
export function passenger(w){
  const pos=(w.boat+w.die)%8,site=ring[pos];
  return {pos,site,rent:site<4?w.stalls[site]*(w.lanterns?12:6):0};
}
const check=value=>{if(!value)throw Error('Invalid Tidehaven action')};
export function trade(w,op,x,y){
  const outside=w.inside===-1;
  const person=x>=0&&x<3;
  switch(op){
    case 'collect':
      check(x>=0&&x<9&&w.inside===x&&!w.collected[x]&&y===finds[x]);
      w.collected[x]=true;w.stock[y]+=3;w.shells+=2;break;
    case 'dig':
      check(x===(w.day+Math.max(w.habit,0))%4&&y===0&&!w.dug);
      w.dug=true;w.stock[x]+=4;break;
    case 'lease':
      check(x>=0&&x<4&&w.inside===x&&y===w.stalls[x]&&canLease(w,x));
      w.shells-=costs[y];w.stock[x]-=2*y;w.stalls[x]++;w.revision++;break;
    case 'buy': case 'sell':{
      check(x>=0&&x<4&&y===0);
      if(op==='buy'){
        check(w.shells>=price[x]);w.shells-=price[x];w.stock[x]++;
      }else{
        check(w.stock[x]>0);w.shells+=price[x]-1;w.stock[x]--;
      }
      break;
    }
    case 'craft':
      check(x>=4&&x<6&&y===0&&recipes[x-4].every(j=>w.stock[j]>0));
      for(const j of recipes[x-4])w.stock[j]--;
      w.stock[x]+=2;break;
    case 'build': case 'reclaim':{
      const c=w.plot[x];
      check(c&&y>=0&&y<6);
      if(op==='build'){
        check(c.length<height&&w.stock[y]>0);c.push(y);w.stock[y]--;
      }else{
        check(c.at(-1)===y);w.stock[y]++;c.pop();
      }
      w.revision++;break;
    }
    case 'light':
      check(w.inside===8&&x===0&&y===0&&canLight(w));
      w.lanterns=true;w.stock[5]-=3;w.shells-=60;w.revision++;break;
    case 'roll':
      check(outside&&w.die===0&&x>=1&&x<=6&&y===0);
      w.die=x;break;
    case 'sail':{
      check(outside&&w.die>0&&Math.abs(x)===1);
      const dest=landing(w,x),guest=passenger(w);
      check(y===dest.site);
      w.token=dest.pos;w.boat=guest.pos;w.shells+=dest.shells+guest.rent;
      w.stock[dest.material]+=dest.units;w.die=-1;break;
    }
    case 'invite':
      check(person&&!w.meetings[x]&&y===w.day+1);
      w.meetings[x]=y;break;
    case 'veil':
      check(outside&&x===0&&y===0&&w.meetings.some(Boolean));
      w.hidden=w.meetings.map(Boolean);break;
    case 'remind':
      check(person&&w.hidden[x]&&y===0);
      w.hidden[x]=false;break;
    case 'meet':
      check(person&&due(w,x)&&w.inside===visits[x]&&y===w.day);
      w.hearts[x]=Math.min(5,w.hearts[x]+1);w.meetings[x]=0;w.hidden[x]=false;
      w.shells+=8;w.stock[5]++;break;
    case 'rest':
      check(outside&&x===w.day+1&&y===total(w));
      w.shells+=y;
      for(let i=0;i<3;i++)if(due(w,i)){
        w.misses[i]++;w.hearts[i]=Math.max(0,w.hearts[i]-1);
        w.meetings[i]=0;w.hidden[i]=false;
      }
      w.day=x;w.die=0;w.dug=false;w.collected.fill(false);break;
    default:throw Error('Unknown choice');
  }
}
