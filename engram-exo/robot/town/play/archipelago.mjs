// Gameplay geography only. One coordinate system for walking, the chart and save verification.
export const span=32;
export const sector=([x,z])=>[Math.round((x-8)/span),Math.round((z-7)/span)];
export function noise(a,b,salt=0){
  let n=Math.imul(a,0x632be5ab)^Math.imul(b,0x85157af5)^Math.imul(salt,0x45d9f3b);
  n=Math.imul(n^(n>>>16),0x7feb352d);
  n=Math.imul(n^(n>>>15),0x846ca68b);
  return (n^(n>>>16))>>>0;
}
// Coordinates, not visit order, determine the terrain. Keep the four nearest islands distinctive.
export function island(a,b){
  const seed=noise(a,b,17),near=Math.abs(a)+Math.abs(b)<=1;
  let kind=seed%4+1;
  if(!a&&!b)kind=0;
  else if(near)kind=b<0?1:a>0?2:b>0?3:4;
  else if(Math.abs(a)===1&&Math.abs(b)===1)kind=a<0?(b<0?4:2):(b<0?3:1);
  const x=a*span+8+(near?0:(seed>>8&3)-2),z=b*span+7+(near?0:(seed>>11&3)-2);
  return {a,b,x,z,kind,seed,rx:8+(seed>>16&3),rz:8+(seed>>18&1)};
}
export const at=p=>island(...sector(p));
export function ground(i,x,z){
  if(!i.kind){
    if(z>=12&&z<=13&&x>=0&&x<=16)return true;
    if(z>13)return z<=16&&(x===4||x===12);
    const margin=z<1||z>10?0:-1;
    return z>=-1&&x>=margin&&x<=16-margin;
  }
  const dx=x-i.x,dz=z-i.z;
  const d=(dx/i.rx)**2+(dz/i.rz)**2;
  return d<.58||d<1.26&&d<.94+.15*Math.sin(dx*1.16+i.seed)+.1*Math.cos(dz*.93-i.seed);
}
export function water(p){return !ground(at(p),...p)}
export function heightAt([x,z]){
  const i=at([x,z]);
  if(!ground(i,x,z))return -.67;
  if(i.kind)return .09;
  if(x===8&&z===13)return .7;
  if(z>=4&&z<=10&&z!==7&&x>=3&&x<=13&&x!==8)return .31;
  return .1;
}
// Only the building footprints are solid. Town streets, grass, beaches and the sea are navigable.
const buildings=[
  [0,3,0,2],[4,5,0,1],[7,9,0,2],[13,15,0,2],
  [0,1,5,7],[15,17,5,7],[9,10,5,6],[0,1,8,10],[15,17,9,10],
  [5,6,12,13],[10,11,12,13]
];
export function openCell([x,z]){
  return Number.isSafeInteger(x)&&Number.isSafeInteger(z)&&
    (x<0||x>17||z<0||z>13||!buildings.some(([l,r,t,b])=>x>=l&&x<=r&&z>=t&&z<=b));
}
export function spots(i){
  if(!i.kind)return [];
  const {x,z,kind,seed}=i;
  const dx=4+(seed>>4&1),dz=4+(seed>>6&1);
  return [[0,0],[-dx,2],[3,-dz],[dx,3],[-2,-dz]].map(([u,v],j)=>({
    x:x+u,z:z+v,kind,beacon:j===0,material:[0,1,2,3,0][kind],amount:j?3:5
  }));
}
export const keyOf=p=>p.x+','+p.z;
export const cacheAt=pos=>spots(at(pos)).find(p=>p.x===pos[0]&&p.z===pos[1]);
export function claim(w,x,z){
  const cache=cacheAt([x,z]);
  if(w.inside!==-1||w.pos[0]!==x||w.pos[1]!==z||!cache||w.finds[keyOf(cache)])throw Error('Invalid discovery');
  w.finds[keyOf(cache)]=true;
  w.stock[cache.material]+=cache.amount;
  w.shells+=cache.beacon?10:2;
}
