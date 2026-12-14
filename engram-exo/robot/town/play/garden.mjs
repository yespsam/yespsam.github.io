import {size,height} from './economy.mjs';

// The builder, item palette and the streetside model use the same little cubes.
const shades=[
  ['#ffd08b','#cc8044','#925136'],['#d9e2f1','#8dabc6','#607da4'],
  ['#acef6d','#61b950','#35944d'],['#9cffff','#3bd4df','#1691c9'],
  ['#ff9878','#ef584b','#ab3946'],['#fffcc1','#ffd156','#e98734'],
  ['#a4d768','#507b46','#395a47'],['#a2f6ff','#37cdd4','#1b89bb']
];
function polygon(g,pts,fill,stroke='#051b3430',width=.7){
  g.beginPath();
  for(const p of pts)g.lineTo(...p);
  g.closePath();g.fillStyle=fill;g.fill();
  if(width){g.lineWidth=width;g.strokeStyle=stroke;g.stroke()}
}
function cube(g,x,y,s,id,hits,slot,deep=.92){
  const r=s*.5,b=s*deep,[cap,left,right]=shades[id];
  const top=[[x-s,y],[x,y-r],[x+s,y],[x,y+r]];
  const a=[top[0],top[3],[x,y+r+b],[x-s,y+b]];
  const c=[top[3],top[2],[x+s,y+b],[x,y+r+b]];
  polygon(g,a,left);polygon(g,c,right);polygon(g,top,cap);
  // Grass tiles are shallow, but their projected faces are playable too.
  if(hits)hits.push({x,y,s,b,slot});
  if(deep<.9)return;
  g.save();
  g.translate(x,y);g.scale(s,s);
  function stripe(x1,y1,x2,y2,w,color){
    g.lineWidth=w;g.strokeStyle=color;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();
  }
  if(id===5){
    g.shadowBlur=s*.45;g.shadowColor='#ffe457';
    for(const side of [-1,1])stripe(.5*side,.42,.5*side,1,.63,'#fff8a0');
  }else if(id===0||id===1||id===4){
    for(const d of [-1,1]){
      for(const v of [.34,.65])stripe(.01*d,v+.5,.99*d,v,.038,'#361c313e');
      stripe(.63*d,.27,.63*d,.52,.045,'#361c313e');
      stripe(.31*d,.73,.31*d,.99,.04,'#361c313e');
    }
    if(id===0)for(const a of [.3,.7])stripe(a-1,-a*.5,a,(1-a)*.5,.045,'#99562666');
  }else if(id===3){
    stripe(-.6,.02,.05,-.3,.11,'#ffffffdd');stripe(.24,.88,.68,.18,.1,'#ffffff80');
    stripe(-.6,.87,-.28,.6,.1,'#ffffff80');
  }else{
    for(const [a,b] of [[-.5,-.09],[.09,.13],[-.4,.8],[.65,.48],[.23,.86]]){
      g.fillStyle=a>0?'#edff773f':'#117e4044';g.fillRect(a,b,.2,.16);
    }
  }
  g.restore();
}
export function swatch(canvas,n){
  const g=canvas.getContext('2d');g.clearRect(0,0,64,64);
  cube(g,32,19,30,n);
}
function ocean(g){
  const sea=g.createLinearGradient(0,0,0,660);
  sea.addColorStop(0,'#135982');sea.addColorStop(.56,'#199bbb');sea.addColorStop(1,'#083955');
  g.fillStyle=sea;g.fillRect(0,0,800,660);
  for(let j=0;j<130;j++){
    const x=(j*377)%800,y=(j*j*23+38*j)%670;
    g.fillStyle=j%4?'#99fbff52':'#95eeff26';g.fillRect(x,y,8+j%5*8,2+j%4);
  }
  // Tiny sailboats outside the work area
  for(const [x,y] of [[96,195],[731,525]]){
    polygon(g,[[x-24,y],[x+30,y],[x+17,y+11],[x-16,y+11]],'#925738');
    polygon(g,[[x,y-52],[x,y-4],[x-23,y-4]],'#fff8dc');
    polygon(g,[[x+4,y-41],[x+4,y-5],[x+25,y-5]],'#ff8962');
  }
}
export function garden(canvas,w,rot=0,cursor=-1,mini=false){
  const g=canvas.getContext('2d'),hits=[];
  g.clearRect(0,0,800,660);
  if(!mini)ocean(g);
  const s=54,base=297;
  // Back to front. A rotated cell always addresses the same stored stack.
  for(let r=0;r<2*size-1;r++)for(let u=0;u<size;u++){
    const v=r-u;
    if(v<0||v>=size)continue;
    let a=u,b=v;
    for(let j=0;j<rot;j++)[a,b]=[b,size-1-a];
    const slot=a+b*size,stack=w.plot[slot];
    const x=400+(u-v)*s,y=base+r*s/2;
    cube(g,x,y+s*.22,s,0,null,slot,.36);
    cube(g,x,y,s,cursor===slot?7:6,hits,slot,.22);
    if(!stack.length){
      const f=(a*3+b*7)%5;
      g.fillStyle='#4d934448';
      g.fillRect(x-21+f*5,y-5,9,6);g.fillRect(x+12,y+3+f,8,5);
    }
    stack.forEach((id,k)=>cube(g,x,y-(k+1)*s*.92,s,id,hits,slot));
    if(slot===cursor){
      const h=y-stack.length*s*.92;
      polygon(g,[[x-s,h],[x,h-s/2],[x+s,h],[x,h+s/2]],'#ffffff34','#fff',5);
    }
  }
  return (x,y)=>{
    const hit=hits.findLast(p=>Math.abs(p.x-x)<=s&&
      y>=p.y-(s-Math.abs(p.x-x))*.5&&y<=p.y+p.b+(s-Math.abs(p.x-x))*.5);
    return hit?.slot??-1;
  };
}
// Tall stacks can cover neighbouring squares. The plan view exposes every square.
function planView(canvas,w,rot,cursor){
  const g=canvas.getContext('2d'),tiles=[];
  ocean(g);
  for(let v=0;v<size;v++)for(let u=0;u<size;u++){
    let a=u,b=v;
    for(let j=0;j<rot;j++)[a,b]=[b,size-1-a];
    const slot=a+b*size,stack=w.plot[slot],x=115+95*u,y=20+95*v;
    tiles.push(slot);
    g.fillStyle=slot===cursor?'#ffffff':'#144557';g.fillRect(x,y,95,95);
    const inset=slot===cursor?6:2;
    g.fillStyle=shades[stack.at(-1)??6][0];
    g.fillRect(x+inset,y+inset,95-2*inset,95-2*inset);
    if(stack.length){
      g.font='600 37px sans-serif';g.fillStyle='#123049';g.textAlign='center';
      g.fillText(stack.length,x+47,y+60);
    }
  }
  return (x,y)=>x<115||x>=685||y<20||y>=590?-1:tiles[Math.floor((y-20)/95)*size+Math.floor((x-115)/95)];
}
export function workshop(canvas,w,edit,hint){
  let rot=0,cursor=14,material=0,pick,flat=false;
  const paint=()=>{pick=(flat?planView:garden)(canvas,w,rot,cursor)};
  function use(){
    const stack=w.plot[cursor];
    if(material===-1){
      if(!stack.length)return hint('empty');
      edit('reclaim',cursor,stack.at(-1));
    }else{
      if(!w.stock[material])return hint('out');
      if(stack.length===height)return hint('high');
      edit('build',cursor,material);
    }
    paint();
  }
  function find(e){
    const box=canvas.getBoundingClientRect();
    return pick((e.clientX-box.left)*800/box.width,(e.clientY-box.top)*660/box.height);
  }
  canvas.onpointermove=e=>{
    if(e.pointerType!=='mouse')return;
    const slot=find(e);
    if(slot>=0&&slot!==cursor){cursor=slot;paint()}
  };
  canvas.onclick=e=>{
    const slot=find(e);
    if(slot<0)return;
    cursor=slot;use();
  };
  canvas.onkeydown=e=>{
    const delta={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
    if(delta){
      e.preventDefault();
      let [dx,dz]=delta;
      for(let j=0;j<rot;j++)[dx,dz]=[dz,-dx];
      const clamp=v=>Math.max(0,Math.min(size-1,v));
      cursor=clamp(cursor%size+dx)+size*clamp(Math.floor(cursor/size)+dz);
      paint();
    }else if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)use()}
  };
  paint();
  return {
    select(n){material=n;canvas.focus({preventScroll:true})},
    toggle(){flat=!flat;paint();canvas.focus({preventScroll:true});return flat},
    rotate(){rot=(rot+1)%4;paint();canvas.focus({preventScroll:true})}
  };
}

// Market awnings grow a second counter and a lit sign with upgrades.
export function stall(g,x,y,u,i,level){
  g.save();g.translate(x,y);g.scale(u/110,u/110);
  g.fillStyle='#06264548';g.beginPath();g.ellipse(0,0,63,18,0,0,Math.PI*2);g.fill();
  const accent=['#eb6256','#378ee5','#48b070','#a371dc'][i];
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  for(const v of [-49,42])rect(v,-74,7,66,'#934126');
  rect(-53,-28,106,28,'#ad592d');rect(-57,-33,114,8,'#ffcf79');
  for(let j=0;j<9;j++){
    const c=j%2?'#fffadc':accent;
    rect(-58+j*13,-83,13,27,c);rect(-58+j*13,-60,13,6,'#4e181332');
    rect(-53+j*12,-20,11,17,'#e79245');
  }
  rect(-61,-86,123,6,'#76362a');
  for(let j=0;j<3*level;j++)rect(-48+j*11,-43-j%2*4,10,10+j%2*4,['#acdb68','#f34951','#ffe95f'][j%3]);
  if(level>=2){rect(-39,-101,78,17,'#1b3f50');rect(-31,-95,62,5,'#ffebb3')}
  if(level>=3)for(const v of [-53,43]){rect(v,-61,12,18,'#ffaa22');rect(v,-58,12,10,'#fffebb')}
  g.restore();
}
