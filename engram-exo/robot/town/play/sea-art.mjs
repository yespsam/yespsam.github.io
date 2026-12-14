import {blocks,bake,camera,sunlight} from '../blocks.mjs';
import {ground,noise,spots,island,sector} from './archipelago.mjs';

const {sin,cos,PI,abs}=Math;
// Terrain takes the same lighting, block geometry and camera as Tidehaven.
const biomes=[
  null,
  ['e4f5ff','b3d6ed','6793b0','2083a6','50cce0','e0ffff'],
  ['81cd78','b4dd6c','955845','d24382','eb73a3','ffc0cd'],
  ['ffe294','fbd077','c68148','068573','29bb77','94d537'],
  ['a3bf47','d6c25c','8a5231','bb4026','f3782e','ffba3a']
];
function grove(i){
  const scene=blocks(),p=scene.put;
  const {kind,seed}=i,colors=biomes[kind];
  const clearings=spots(i).map(c=>[c.x-i.x,c.z-i.z]);
  const oak='814632',gold='ffce62',white='fff5de';
  function tree(x,z,f){
    const put=(a,y,b,w,h,d,c)=>p(x+f*a,.05+y*f,z+f*b,w*f,h*f,d*f,c);
    put(0,0,0,.3,1.55,.3,oak);
    if(kind===1){
      for(let k=0;k<4;k++){
        const w=1.75-.36*k,y=.62+.55*k;
        put(0,y,0,w,.59,w,colors[3]);
        put(0,y+.51,0,w+.04,.125,w+.04,colors[5]);
      }
    }else if(kind===3){
      for(let j=0;j<4;j++){
        const xdir=[1,-1,0,0][j],zdir=[0,0,1,-1][j];
        for(let k=1;k<5;k++)put(xdir*k*.32,1.75-(k-2)**2*.115,zdir*k*.32,.45,.214,.48,colors[3+(k+j)%3]);
      }
      put(0,1.68,0,.41,.45,.42,colors[4]);
      put(.22,1.33,.15,.33,.34,.34,'b45d28');
    }else{
      put(0,1,0,1.38,.91,1.43,colors[3]);
      put(0,1.46,0,1.7,.7,1.82,colors[4]);
      put(.16,2.08,-.1,1.1,.42,1.23,colors[5]);
      for(const n of [-1,1])put(n*.68,1.21,.58,.57,.61,.61,n===1?colors[5]:colors[4]);
    }
  }
  for(let u=-13;u<=13;u++)for(let v=-11;v<=11;v++){
    const land=(a,b)=>ground(i,i.x+a,i.z+b);
    if(!land(u,v))continue;
    const x=8+u,z=7+v,h=noise(u,v,seed);
    const beach=!land(u-1,v)||!land(u+1,v)||!land(u,v+1)||!land(u,v-1);
    const path=!u||!v;
    const top=path?(kind===1?'bcdce5':'ebbf81'):beach?(kind===1?'acdaef':'f7d68c'):colors[h%2];
    p(x,-.94,z,1,.78,1,colors[2]);
    p(x,-.16,z,1,.23,1,top);
    const clear=clearings.some(([a,b])=>Math.abs(a-u)<2&&Math.abs(b-v)<2);
    if(path){
      for(let n=-1;n<=1;n++)p(x+(v?n*.24:0),.071,z+(u?n*.24:0),v?.2:.72,.024,u?.2:.72,kind===1?'daecfc':'ffe3a1');
      continue;
    }
    if(clear)continue;
    if(beach){
      if(h%4===0)p(x,.07,z,.26,.11,.21,h%8?'f79785':white);
    }else if(h%9===0&&abs(u)>1&&abs(v)>1&&!(u>=-2&&u<=2&&v>=-5&&v<0)){
      tree(x,z,.79+(h%7)*.068);
    }else if(h%5===0){
      if(kind===1){
        for(let k=0;k<3;k++)p(x+k*.19,.07,z-.2*k,.249,.26+((h>>(k+1))%6)*.12,.231,k?'6ecce7':'*82edff');
      }else for(let k=-1;k<=1;k++){
        p(x+.23*k,.07,z+.2*k,.067,.22,.08,'449644');
        p(x+.23*k,.26,z+.2*k,.18,.13,.17,k===0?white:colors[5]);
      }
    }else for(let j=0;j<2;j++){
      p(x+((h>>j)&7)*.1-.35,.071,z+((h>>(8+j))&7)*.1-.35,.19,.017,.12,kind===1?'fcffff':colors[(h+j)%2]);
    }
  }
  // A distinct landmark above each island's central marker.
  const X=8,Z=4.6;
  if(kind===1){
    for(let k=-2;k<=2;k++){
      const y=3.7-abs(k)*.95;
      for(let j=0;j<3;j++)p(X+k*.67,.08+y*j/3,Z+abs(k)*.27,.74-.13*j,y/3,.84-.12*j,j===2?'!b2ffff':j?'7cd4f2':'3286b5');
    }
    scene.lamp(X,2,Z+1,2,'#3cecff');
  }else if(kind===2){
    for(const d of [-1,1]){
      p(X+1.66*d,.08,Z,.26,2.66,.27,'ce4234');
      p(X+1.66*d,.08,Z,.4,.53,.4,'32455c');
    }
    p(X,2.03,Z,4.15,.16,.18,'c33731');
    p(X,2.59,Z,4.75,.21,.38,'d04736');
    p(X,2.81,Z,4.9,.17,.5,'313858');
    for(const d of [-1,1])p(X+d*.95,1.64,Z,.28,.47,.31,'!ffbd60');
  }else if(kind===3){
    p(X,.07,Z,3.9,.34,1.9,oak);
    for(const d of [-1,1])p(X+d*1.58,.38,Z,.15,1.91,.17,'8f5836');
    for(let j=-5;j<=5;j++){
      p(X+j*.37,1.88,Z,.369,.29,2.1,j%2?'2ab4c2':white);
      p(X+j*.37,1.65,Z+1,.369,.3,.14,j%2?'1b9ba5':white);
    }
    for(let k=-3;k<=3;k++)p(X+k*.38,.41,Z,.29,.42,.41,k%2?gold:'f2663c');
  }else{
    for(let z=-1;z<=1;z++)for(let j=0;j<4;j++)p(X-(j*.31),.08+j*.55,Z+z*.76,.84,.56,.75,j%2?'b45d38':'e18c4e');
    for(let k=0;k<5;k++)p(X+.81,.08+k*.43,Z,.76,.43,1+k*.28,k%2?'cc6747':'894c3a');
    tree(X-1.2,Z,1.22);
  }
  for(const d of [-1,1]){
    p(X+d*1.23,.08,7,.17,1.2,.17,oak);
    p(X+d*1.23,1.25,7,.32,.36,.32,'!ffdc71');
    p(X+d*1.23,1.6,7,.43,.1,.41,'403552');
    scene.lamp(X+d*1.23,1.42,7,1.6);
  }
  return scene;
}

// Blend the outer water pixels into the continuous sea. Never fade the central land.
export function feather(canvas){
  const {width:w,height:h}=canvas,g=canvas.getContext('2d');
  g.save();g.globalCompositeOperation='destination-in';
  for(const [a,b] of [[w,0],[0,h]]){
    const m=g.createLinearGradient(0,0,a,b);
    for(const [d,c] of [[0,'#0000'],[.102,'#000'],[.898,'#000'],[1,'#0000']])m.addColorStop(d,c);
    g.fillStyle=m;g.fillRect(0,0,w,h);
  }
  g.restore();return canvas;
}
function waterTile(night){
  const c=document.createElement('canvas');c.width=c.height=512;
  const g=c.getContext('2d');
  g.fillStyle=night?'#061f50':'#096caa';g.fillRect(0,0,512,512);
  for(let i=0;i<1750;i++){
    const h=noise(i,321),x=h%512,y=(h>>10)&511;
    g.fillStyle=h%3?'#7deafc0c':'#001f510e';
    g.fillRect(x,y,3+h%43,2+h%13);
  }
  return c;
}
export function seascape(yaw,tilt){
  const frames=new Map(),tiles=[waterTile(false),waterTile(true)];
  const scale=innerWidth<650?34:43,w=scale*34,h=scale*25;
  const cam=camera(yaw,tilt,scale,w/2,h/2,8,7);
  function tile(i,night){
    const key=[i.a,i.b,night].join('/');
    let frame=frames.get(key);
    if(!frame){
      const scene=grove(i);
      frame=feather(bake(scene,cam,w,h,night,sunlight(scene)).canvas);
    }
    frames.delete(key);frames.set(key,frame);
    if(frames.size>6)frames.delete(frames.keys().next().value);
    return frame;
  }
  return function draw(g,point,person,unit,width,height,night,time){
    const [ox,oy]=point([8,7],0),m=unit*6;
    for(let x=ox%m-m;x<width;x+=m)for(let y=oy%m-m;y<height;y+=m){
      g.drawImage(tiles[+night],x,y,m+1,m+1);
      g.fillStyle='#b5faff7e';
      for(let j=0;j<18;j++){
        const f=sin(time*1.43+j*5.7);
        if(f>0)g.fillRect(x+(j*.472%1)*m,y+(j*.361%1)*m,f*unit*.21,1.5);
      }
    }
    const [a,b]=sector(person);
    for(let v=b-1;v<=b+1;v++)for(let u=a-1;u<=a+1;u++){
      if(!u&&!v)continue;
      const i=island(u,v),[x,y]=point([i.x,i.z],0);
      if(x< -unit*15||x>width+unit*15||y< -unit*10||y>height+unit*11)continue;
      const k=unit/scale;
      g.drawImage(tile(i,night),x-w*k/2,y-h*k/2,w*k,h*k);
    }
  };
}

// Cache tiny transparent props independently of the terrain, so claiming a chest
// or moving across waves never triggers a new terrain render.
const props=new Map();
function sprite(name,night,build){
  const key=name+night;
  if(!props.has(key)){
    const scene=blocks();build(scene.put);
    const view=camera(.235,.689,116,205,236,0,0);
    props.set(key,bake(scene,view,410,348,night,null).canvas);
  }
  return props.get(key);
}
function hull(p){
  const trim='fff0bc',cedar='b86636',blue='10829a';
  for(let j=-6;j<=6;j++){
    const x=j*.2,d=1.08-Math.max(0,abs(j)-4)*.28;
    p(x,-.19,0,.201,.19,d,blue);
    p(x,0,0,.199,.04,d,j%2?'d38247':'edab68');
    for(const side of [-1,1]){
      const z=side*d/2;
      p(x,-.1,z,.202,.32,.105,blue);
      p(x,.2,z,.204,.068,.132,trim);
      if(j===-4||j===4)p(x,-.08,z,.149,.38,.148,'f86c36');
    }
  }
  for(const side of [-1,1]){
    p(1.22*side,0,0,.189,.212,.64,blue);
    p(1.22*side,.2,0,.217,.076,.65,trim);
  }
  p(-1.07,.1,-.23,.077,1.58,.077,cedar);
  p(-1.41,1.35,-.23,.65,.29,.086,'e94c3b');
  p(-1.53,1.38,-.18,.063,.24,.031,trim);
  p(-1.07,1.65,-.23,.12,.12,.12,'!ffd463');
  p(1.1,.21,0,.14,.17,.14,cedar);p(1.1,.38,0,.21,.24,.21,'!ffdc76');
  p(1.1,.62,0,.24,.06,.24,'38536a');
}
function crate(p){
  p(0,0,0,.84,.39,.57,'844124');
  for(let j=0;j<3;j++)p(0,j*.107+.03,.27,.826,.096,.06,'b06432');
  p(0,.39,0,.89,.21,.619,'e5883a');
  for(const n of [-1,1]){
    p(n*.31,0,0,.073,.6,.64,'633630');
    p(n*.31,.598,0,.077,.026,.63,'f6b446');
  }
  p(0,.27,.329,.18,.2,.052,'ffcb51');p(0,.316,.369,.057,.085,.03,'543140');
}
export function chest(g,r,night){
  const scale=r*1.86/116;
  g.drawImage(sprite('chest',night,crate),-205*scale,-236*scale,410*scale,348*scale);
}
export function skiff(g,x,y,unit,time,moving,night){
  g.save();g.translate(x,y);g.scale(unit,unit);
  g.fillStyle='#001b434d';g.beginPath();g.ellipse(0,.07,1.31,.48,0,0,2*PI);g.fill();
  if(moving)for(let i=0;i<24;i++){
    const a=i*.267,r=1+((time*1.6+i*.42)%1)*.42;
    g.fillStyle='#b8fffb99';g.fillRect(cos(a)*r*1.1,sin(a)*r*.42,.13,.037);
  }
  g.drawImage(sprite('boat',night,hull),-205/116,-236/116,410/116,348/116);
  g.restore();
}
