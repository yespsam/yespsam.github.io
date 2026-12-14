import {at,sector,span,island,ground,keyOf,spots,water} from './archipelago.mjs';
import {t} from './words.mjs';

const zones=t(['潮汐镇','霜晶岛','樱风岛','椰湾岛','枫火岛'],['Tidehaven','Frost Isle','Bloom Isle','Palm Bay','Ember Isle']);
const symbols=['⌂','❄','✿','☀','◆'];
const colors=['#7bda83','#ceefff','#f8a6ca','#ffcf7d','#ee9264'];
const materials=t(['','青石','绿叶','海玻璃','松木'],['','Stone','Leaves','Glass','Wood']);
export function zoneName(i){
  if(Math.abs(i.a)+Math.abs(i.b)<=1)return zones[i.kind];
  return zones[i.kind]+' '+i.a+','+i.b;
}
export function placeName(pos){
  const i=at(pos);
  return water(pos)?t('海上','At sea'):i.kind?zoneName(i):t('海滨小路','Sea Lane');
}
export function discovery(pos){
  const i=at(pos),main=pos[0]===i.x&&pos[1]===i.z;
  return zoneName(i)+' · '+materials[i.kind]+(main?' +5 · ':' +3 · ')+(main?10:2)+t(' 贝壳',' shells');
}
export function logLine([,op,x,z]){
  if(op==='explore')return discovery([x,z]);
  if(op==='ferry')return t('与 Sam 乘船回到家门口','Took the ferry home with Sam');
  return '';
}

function discs(g,x,y,r,color){
  g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=color;g.fill();
}
function coastline(g,i,x,y,k){
  const radius=i.kind?13:10;
  for(let v=-radius;v<=radius;v++)for(let u=-radius;u<=radius;u++){
    if(!ground(i,i.x+u,i.z+v))continue;
    const r=x+u*k,s=y+v*k;
    g.fillStyle=colors[i.kind];g.fillRect(r-k*.5,s-k*.5,k+.4,k+.4);
    if(i.kind===0&&(v%4===0||u%6===0)&&Math.abs(v)<5&&Math.abs(u)<7){
      g.fillStyle='#ffeeae';g.fillRect(r-k*.5,s-k*.5,k+.3,k+.3);
    }
  }
}
function islands(w){
  const [a,b]=sector(w.pos),out=[];
  for(let z=-1;z<=1;z++)for(let x=-1;x<=1;x++)out.push(island(a+x,b+z));
  return out;
}
export function chart(canvas,w,go){
  const g=canvas.getContext('2d'),tiles=islands(w);
  const center=tiles[4],cx=8+center.a*span,cz=7+center.b*span;
  const k=8,xy=(x,z)=>[405+(x-cx)*k,405+(z-cz)*k];
  g.fillStyle='#0d4862';g.fillRect(0,0,810,810);
  for(let n=0;n<195;n++){
    g.fillStyle='#99faff32';g.fillRect(n*139%810,n*n*127%810,11+n%16,3);
  }
  g.lineWidth=2;g.setLineDash([6,12]);g.strokeStyle='#ffffff59';
  for(let n=0;n<3;n++){
    const q=149+n*256;
    g.beginPath();g.moveTo(q,149);g.lineTo(q,661);g.moveTo(149,q);g.lineTo(661,q);g.stroke();
  }
  g.setLineDash([]);
  for(const i of tiles){
    const [x,y]=xy(i.x,i.z);
    coastline(g,i,x,y,k);
    const claimed=w.finds[keyOf(i)];
    if(i.kind){
      g.textAlign='center';g.textBaseline='middle';g.font='600 33px sans-serif';g.fillStyle='#073751';
      g.fillText(symbols[i.kind],x,y-39);
    }
    discs(g,x,y,18,'#06344c');
    discs(g,x,y,11,claimed?'#44e7ef':'#ffcc56');
    const label=zoneName(i);
    g.textAlign='center';g.textBaseline='middle';g.font='600 28px "Noto Sans SC",sans-serif';
    const width=Math.min(234,g.measureText(label).width+24);
    g.fillStyle='#061c31e8';g.beginPath();g.roundRect(x-width/2,y+52,width,46,14);g.fill();
    g.fillStyle='white';g.fillText(label,x,y+75,width-12);
  }
  const [px,py]=xy(...w.pos);
  discs(g,px,py,18,'#fff');discs(g,px,py,13,'#0865ac');discs(g,px,py,7,'#5ffdfa');
  canvas.onclick=e=>{
    const box=canvas.getBoundingClientRect();
    const x=(e.clientX-box.left)/box.width*810,y=(e.clientY-box.top)/box.height*810;
    const index=p=>Math.max(0,Math.min(2,Math.floor((p-21)/256)));
    go(tiles[index(x)+3*index(y)]);
  };
}

let last;
export function compass(canvas,w,trail){
  const pos=w.pos,i=at(pos),target=trail.at(-1),id=[...pos,target,Object.keys(w.finds).length].join(':');
  if(id===last)return;
  last=id;
  const g=canvas.getContext('2d');
  g.fillStyle='#084760';g.fillRect(0,0,200,200);
  const k=4,local=(x,z)=>[100+(x-pos[0])*k,100+(z-pos[1])*k];
  const marker=(x,z,ink)=>{
    const [u,v]=local(x,z),dx=u-100,dy=v-100,theta=Math.atan2(dy,dx);
    if(Math.hypot(dx,dy)<80)return;
    g.save();g.translate(100,100);g.rotate(theta);g.fillStyle=ink;
    g.beginPath();g.moveTo(94,0);g.lineTo(76,-10);g.lineTo(76,10);g.fill();g.restore();
  };
  for(const other of islands(w)){
    const [x,y]=local(other.x,other.z);
    if(x< -60||x>260||y< -60||y>260)continue;
    coastline(g,other,x,y,k);
    if(other.kind)for(const c of spots(other)){
      if(!w.finds[keyOf(c)])discs(g,...local(c.x,c.z),c.beacon?7:4,'#a44019');
    }
  }
  if(i.kind||water(pos)){
    discs(g,...local(8,11),7,'#ffcf47');marker(8,11,'#ffdd7e');
  }
  if(target){
    for(const p of trail.slice(0,28))discs(g,...local(...p),1.9,'#fff');
    marker(...target,'#fff');
  }
  discs(g,100,100,12,'#042747');discs(g,100,100,8,'white');discs(g,100,100,5,'#00b4cd');
}
