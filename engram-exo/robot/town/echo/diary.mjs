// A room illustration. The colors and icon reflect only B's retrieved bits.
import {blocks,camera,bake} from '../blocks.mjs';
import {paintCat} from '../tabby.mjs';

const W=1360,H=664;
const items=new Map();
function prop(i){
  if(items.has(i))return items.get(i);
  const model=blocks(),box=model.put;
  if(i===0){
    box(0,0,0,1.08,.07,1.08,'e5ebff');
    box(0,.07,0,.74,.76,.74,'78deee');
    box(0,.8,0,.78,.08,.78,'fff9dc');
    box(0,.88,0,.65,.01,.65,'694435');
    box(.49,.21,0,.36,.12,.14,'fff1d3');
    box(.49,.63,0,.36,.12,.14,'fff1d3');
    box(.62,.23,0,.11,.45,.14,'ffedc9');
    box(0,.29,.38,.3,.31,.02,'fff3e8');
    box(0,.32,.4,.22,.18,.02,'f79560');
  }else if(i===1){
    box(0,0,0,.94,.12,.78,'188e87');box(0,.12,0,.67,.08,.52,'61c5a7');
    box(0,.18,0,.12,.74,.12,'ffdb83');
    box(.35,.68,0,.02,.35,.02,'ffbc5e');
    box(.35,.62,0,.08,.09,.08,'eab05a');
    for(let j=0;j<5;j++)box(0,.84+j*.12,0,1.28-j*.13,.12,1.28-j*.13,j?'!ffda86':'!fff3ba');
    box(0,1.44,0,.16,.13,.16,'fea750');
  }else if(i===2){
    box(0,0,0,.85,.09,.85,'d3844c');box(0,.09,0,.76,.55,.76,'f58a52');
    box(0,.53,0,.86,.17,.86,'ffd494');box(0,.7,0,.76,.05,.76,'653535');
    for(const s of [-1,1]){
      box(.2*s,.74,.12*s,.09,.59,.09,'419957');
      box(.35*s,1.03,.08*s,.59,.16,.26,'70c65c');
      box(.58*s,1.17,.04*s,.3,.16,.27,'a8ee7e');
      box(.08*s,.92,-.4*s,.22,.16,.48,'328e63');
      box(.1*s,1.07,-.5*s,.19,.21,.37,'73d992');
    }
    box(0,.74,0,.11,.86,.11,'367c41');
    box(.09,1.41,0,.3,.36,.24,'78d571');box(.19,1.72,0,.22,.16,.22,'b3e375');
    box(-.16,1.29,0,.32,.22,.23,'4ba961');
    box(-.34,1.42,0,.24,.23,.23,'95da75');
  }else{
    for(let j=0;j<3;j++){
      const x=[0,.1,-.04][j],y=j*.25,base=['19638b','d76544','258075'][j];
      for(const h of [0,.2])box(x,y+h,0,1.41,.05,.96,base);
      box(x,y+.05,0,1.32,.15,.9,'fff2bc');
      box(x-.67,y,0,.085,.25,.96,base);
      box(x+.25,y+.08,.49,.13,.06,.22,'ffb846');
    }
    box(.03,.75,0,.66,.02,.42,'ffd98e');
  }
  const sprite=bake(model,camera(-.39,.3,128,160,276,0,0),320,320,false,null).canvas;
  items.set(i,sprite);return sprite;
}

function room(mood){
  const frame=document.createElement('canvas');frame.width=W;frame.height=H;
  const g=frame.getContext('2d');
  const box=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.floor(x),Math.floor(y),w,h)};
  const gradient=(y,h,a,b)=>{
    const grad=g.createLinearGradient(0,y,0,y+h);grad.addColorStop(0,a);grad.addColorStop(1,b);
    box(0,y,W,h,grad);
  };
  let seed=117;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const skies=[['#343b7a','#89bfd2'],['#2f2559','#ad6fbd'],['#324384','#ffa78d'],['#9a4178','#ffcc7a'],['#233b59','#7da4b7']];
  gradient(0,328,...skies[mood]);
  for(let j=0;j<103;j++){
    const x=rand()*W,y=rand()*220;
    box(x,y,4,4,'#ffe9b6cf');
    if(j%9===0){box(x-4,y,12,4,'#fff8de');box(x,y-4,4,12,'#fff8de')}
  }
  for(let j=0;j<15;j++){
    const half=Math.floor(Math.sqrt(56-(7-j)**2))*7;
    box(853-half,81+j*7,half*2,7,'#fff2bc');
  }
  for(let j=0;j<19;j++){
    const x=rand()*W,y=165+rand()*95;
    box(x,y,48+rand()*120,8,'#ffe5d959');box(x+24,y-7,64,7,'#ffe5d959');
  }
  for(let j=0;j<92;j++){
    const x=j*15,h=43+18*Math.round(Math.sin(j*.23)+.6*Math.sin(j*.5))+rand()*24;
    box(x,335-h,16,h,'#56477f');
  }
  gradient(318,141,'#887bb4','#345078');
  for(let j=0;j<140;j++){
    const x=rand()*W;box(x,319+rand()*122,rand()*72+4,4,Math.abs(x-833)<64?'#ffe8aebe':'#efcdff48');
  }
  for(let j=0;j<21;j++){
    const x=j*69-18,y=265+rand()*36;
    if(x>765 && x<950)continue;
    box(x,y,65,326-y,'#2f315a');
    for(let r=0;r<4;r++)box(x-6+6*r,y-6*(r+1),77-12*r,7,'#37375e');
    for(let n=0;n<3;n++)box(x+8+n*19,y+9,9,14,rand()>.4?'#ffcb79':'#5d5884');
    box(x,323,68,8,'#272a50');
  }
  // Wooden window, bookshelf and trailing vines.
  for(const x of [0,218,1000,1128,1340]){
    box(x,0,32,475,'#462d44');box(x+2,0,6,475,'#935550');box(x+24,0,8,475,'#2c243a');
  }
  box(0,430,W,45,'#542c3e');box(0,431,W,9,'#cc7d5b');
  for(const side of [0,1]){
    const x=side?1150:0;
    box(x,0,210,471,'#251d38');
    for(let j=0;j<3;j++){
      const y=136+j*144;
      for(let i=0;i<7;i++){
        const h=55+rand()*61,xx=x+6+i*29;
        box(xx,y-h,26,h,['#34677b','#71486a','#bd6353','#367d76','#553e61','#d08b5b'][(i+j)%6]);
        box(xx,y-h+12,26,4,'#fbc68f96');box(xx,y-13,26,4,'#d3927066');
      }
      box(x,y,210,20,'#774338');box(x,y,210,6,'#ba7861');
    }
  }
  box(0,0,W,29,'#472c3d');
  for(let j=0;j<22;j++){
    const x=1054+(j%5)*13,y=33+j*12;
    box(1079,y,6,14,'#447953');box(x,y,32,18,j%2?'#5b9a66':'#295c55');
  }
  for(let i=0;i<38;i++){
    const x=178+i*26,y=18+44*Math.sin(i*.084);
    box(x,y,27,5,'#432a49');
    if(i%3===0){
      box(x,y+4,8,13,'#692d37');box(x-6,y+15,20,21,'#ffb550');box(x-3,y+16,13,17,'#fff7a3');
    }
  }
  for(let i=0;i<10;i++){
    box(0,460+i*22,W,22,['#915147','#a46050','#b2684e'][i%3]);
    box(0,460+i*22,W,3,'#713d3e');
    for(let j=0;j<10;j++)box(rand()*W,465+i*22+rand()*12,14+rand()*110,3,'#f5b58044');
  }
  // Glass lamp, left foreground.
  const glow=g.createRadialGradient(158,384,20,158,384,250);
  glow.addColorStop(0,'#ffbd48a6');glow.addColorStop(1,'#ff864000');
  box(0,110,495,542,glow);
  box(77,497,165,19,'#542d3b');box(90,485,139,14,'#ffe094');
  box(150,342,17,143,'#74373b');
  for(let i=0;i<8;i++)box(96-7*i,247+i*14,129+14*i,15,i===7?'#fff5aa':'#ffb655');
  for(let i=0;i<5;i++)box(1073+i*12,535-i*24,257-i*7,21,['#484069','#e7a468','#488f82','#ffc68d','#724860'][i]);
  return frame;
}

export function diary(canvas){
  const ctx=canvas.getContext('2d'),cache=new Map();
  return (item,feelings)=>{
    const [v,a]=feelings;
    const mood=v===null||a===null?4:2*v+a;
    if(!cache.has(mood))cache.set(mood,room(mood));
    ctx.drawImage(cache.get(mood),0,0);
    ctx.fillStyle='#53293b9c';
    for(const [x,y,w] of [[528,551,185],[886,559,106]]){
      ctx.beginPath();ctx.ellipse(x,y,w,31,0,0,Math.PI*2);ctx.fill();
    }
    paintCat(ctx,526,555,378,-.19,0,'greet');
    ctx.drawImage(prop(item),726,279);
    const shapes=[
      ['011110','100001','100001','000010','000100','000000','000100'],
      ['00100','00100','01110','01110','11111','11111','01110'],
      ['01100','01100','01100','01100','00000','01100'],
      ['01100110','11111111','11111111','01111110','00111100','00011000'],
      ['00011000','00011000','00111100','11111111','11111111','00111100','00011000','00011000']
    ];
    const symbol=shapes[[1,2,3,4,0][mood]],size=12;
    for(const border of [true,false]){
      ctx.fillStyle=border?'#3a223b':['#a3d5ff','#ffad7a','#ff8295','#ffe976','#dce7f0'][mood];
      const d=border?4:0;
      symbol.forEach((line,y)=>Array.from(line).forEach((ch,x)=>{
        if(ch==='1')ctx.fillRect(675+x*size-d,132+y*size-d,size+2*d,size+2*d);
      }));
    }
  };
}
