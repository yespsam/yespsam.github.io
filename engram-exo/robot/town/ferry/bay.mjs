// An illustration of the selected line. Only the verified choice controls the marker.
import {blocks,camera,bake} from '../blocks.mjs';
import {paintCat} from '../tabby.mjs';

const W=1440,H=820;
function layer(){
  const c=document.createElement('canvas');
  c.width=W;c.height=H;
  return c.getContext('2d');
}
function ferry(sign){
  const model=blocks(), put=model.put;
  const paint=sign<0?'198dff':'ff832d', edge=sign<0?'14488c':'bf411f', trim=sign<0?'66edff':'ffdc59';
  // Stern, stepped prow, rub rail and deck.
  for(let j=0;j<4;j++){
    const w=3.02-j*.48,d=5.16+j*.49;
    put(0,.02,j*.19,w-.3,.44,d,'093857');
    put(0,.33,j*.19,w,.53,d,paint);
    put(0,.76,j*.19,w+.08,.13,d+.07,'eff8f3');
    put(0,.88,j*.19,w+.14,.15,d+.07,'173350');
    put(0,1.025,j*.19,w,.09,d,'ecbb7b');
  }
  put(0,1.09,-.44,2.65,1.39,3.95,'fff4d5');
  for(const s of [-1,1]){
    for(let j=0;j<5;j++){
      put(1.33*s,1.57,j*.73-1.93,.08,.61,.57,'183b5a');
      put(1.38*s,1.87,j*.73-1.93,.04,.25,.51,'6cd7e0');
    }
    for(let j=0;j<3;j++){
      put(1.6*s,.5,j*1.73-1.86,.2,.66,.32,'163048');
      put(1.61*s,.64,j*1.73-1.86,.2,.25,.34,'426079');
    }
    for(let j=0;j<4;j++)put(s*1.15,1.1,1.58+j*.54,.07,.44,.075,'fef6cd');
    put(s*1.15,1.53,2.35,.085,.08,1.71,'fef6cd');
    put(s*.97,1.2,1.55,.43,.78,.08,'d5a47d');
    for(let i=0;i<8;i++){
      const a=Math.PI*i/4;
      put(s*.97+Math.cos(a)*.22,1.48+Math.sin(a)*.22,1.64,.18,.18,.16,i%2?'fff2d3':'ff4930');
    }
    put(s*1.18,2.74,-1.64,.52,.87,.59,edge);
    put(s*1.18,3.27,-1.64,.54,.19,.6,'fff5d3');
    put(s*1.18,3.54,-1.64,.59,.17,.68,'183453');
    put(s*1.17,2.81,.69,.11,.76,1.24,'214972');
    put(s*1.17,3.19,.69,.12,.34,1.19,'6cd7e0');
    put(s*.86,3.95,.59,.22,.19,.25,'!fff478');
  }
  put(0,1.11,1.62,1.07,1.26,.14,paint);
  for(const s of [-1,1]) put(s*.23,1.58,1.71,.35,.69,.08,'174263');
  put(0,2.23,-.45,2.77,.24,4.24,trim);
  put(0,2.47,-.45,2.91,.29,4.28,paint);
  put(0,2.76,.36,2.31,.96,2.22,'fffae8');
  for(let i=-1;i<=1;i++){
    put(i*.72,2.9,1.47,.63,.72,.09,'153755');
    put(i*.72,3.29,1.53,.6,.29,.06,'69e2e5');
    put(i*.72-.23,3.2,1.54,.09,.35,.06,'bdf5ec');
  }
  put(0,3.64,.36,2.59,.23,2.52,paint);
  put(0,3.88,.36,2.5,.09,2.44,trim);
  put(0,3.97,.15,.09,1.16,.09,'fffbe6');
  put(-sign*.43,4.63,.15,.83,.48,.09,paint);
  put(-sign*.98,4.83,.15,.3,.31,.09,trim);
  put(0,1.14,3.1,.49,.15,.45,'6d5039');
  put(0,1.29,3.1,.18,.3,.17,'313651');
  return bake(model,camera(sign*.69,.32,67,720+sign*391,499,0,0),W,H,false,null).canvas;
}

function panorama(){
  const c=layer();
  let seed=31;
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.floor(x),Math.floor(y),w,h)}
  function grad(y,h,a,b){
    const g=c.createLinearGradient(0,y,0,y+h);
    g.addColorStop(0,a);g.addColorStop(1,b);box(0,y,W,h,g);
  }
  grad(0,300,'#529cf0','#ffdab2');
  for(const [x,y,k] of [[55,91,1.5],[510,69,1],[1030,104,1.5],[750,161,.72],[177,161,.84],[1250,47,.65]]){
    for(const [dx,dy,w,h] of [[0,28,200,9],[20,18,150,14],[68,0,70,25],[40,10,110,16],[-41,33,35,4],[220,29,26,6]]){
      box(x+dx*k,y+dy*k,w*k,(h+3)*k,'#f7dabe');
      box(x+dx*k,y+dy*k-3,w*k,h*k,'#fff5db');
    }
  }
  for(const [x,y] of [[826,99],[870,72],[776,73],[1230,141],[485,153]]){
    for(const d of [-1,1]){
      box(x+6*d-6,y,12,5,'#435f89');box(x+16*d-6,y-5,12,5,'#435f89');
    }
  }
  for(let x=0;x<W;x+=15){
    const h=35+Math.round((Math.sin(x*.011)*28+Math.cos(x*.026)*15+Math.abs(x-690)*.07)/10)*10;
    box(x,300-h,15,h,'#8ca4be');box(x,315-h,15,h,'#819ab9');
  }
  // Far island, pines and a striped harbor beacon.
  for(let x=0;x<W;x+=10){
    const h=Math.max(0,40*Math.sin(.014*x+.2)+Math.abs(x-700)*.065-12);
    box(x,296-h,10,h+4,'#447d89');
    if(h>10 && rnd()<.25){
      for(let i=0;i<4;i++)box(x-4*i,253-h+i*9,7+8*i,16,'#2e6b76');
    }
  }
  for(let j=0;j<12;j++){
    box(85-j,142+j*11,40+j*2,11,j%4>=2?'#fff6d6':'#f35c43');
    box(111,142+j*11,14+j,11,j%4>=2?'#b5c4c6':'#b44148');
  }
  box(75,135,60,9,'#203a57');box(84,106,42,29,'#305674');box(90,109,18,23,'#fff8a6');
  for(let i=0;i<4;i++)box(76+i*6,100-i*6,58-i*12,6,'#be3b3a');
  box(48,269,140,26,'#536275');
  grad(295,H-295,'#71efd9','#14638d');
  for(let i=0;i<580;i++){
    const y=296+rnd()*540;
    box(rnd()*W,y,10+Math.round(rnd()*100),y<400?3:6,
        ['#acfff366','#e3fff59f','#095b8628','#188ca440'][i%4]);
  }
  for(const x of [340,1100])for(let i=0;i<85;i++){
    box(x-165+rnd()*290,495+rnd()*120,50+rnd()*90,8,'#002f5f33');
  }
  for(const s of [-1,1]){
    const fg=s<0?'#1689cb':'#e16e22';
    for(let i=0;i<22;i++)box(670+s*360+rnd()*100,538+i*6,rnd()*100,5,fg+'55');
  }
  for(let j=0;j<20;j++){
    const y=508+j*17,w=151+j*13;
    box(720-w,y,2*w,17,'#7e4736');
    box(720-w,y,2*w,14,['#eaa867','#e9b47d','#f5c48a'][j%3]);
    box(720-w,y,2*w,3,'#ffe0a3');
    for(let i=0;i<4;i++)box(720-w+30+rnd()*(2*w-95),y+8,38,2,'#ab633959');
  }
  for(let i=0;i<3;i++)for(const s of [-1,1]){
    const x=720+s*(161+108*i),y=533+134*i;
    box(x-20,y-80,40,105,'#613c37');box(x-20,y-80,25,100,'#9b5737');
    box(x-24,y-86,48,14,'#efbe88');
    for(let j=0;j<3;j++)box(x-21,y-56+j*7,42,5,'#ffdd9a');
    if(i>0){
      c.strokeStyle='#67443f';c.lineWidth=10;c.beginPath();
      c.moveTo(x,y-51);c.quadraticCurveTo(x-65*s,y-44,x-108*s,y-185);c.stroke();
    }
  }
  return c.canvas;
}

export function bay(canvas){
  const ctx=canvas.getContext('2d'),base=panorama(),blue=ferry(-1),amber=ferry(1);
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let sign=0,shown=false,id;
  function draw(ms){
    const t=motion.matches?0:ms*.002;
    ctx.drawImage(base,0,0);
    for(const s of [-1,1]){
      const rise=Math.round(Math.sin(t+s)*5);
      ctx.drawImage(s===1?amber:blue,0,rise);
      if(s===sign){
        const x=720+s*392,y=95+Math.round(Math.sin(t*1.3)*6);
        for(const [off,col] of [[0,'#132943'],[10,'#fff7bc']]){
          ctx.fillStyle=col;
          ctx.beginPath();ctx.moveTo(x-44+off,y+off*.6);ctx.lineTo(x+44-off,y+off*.6);
          ctx.lineTo(x,y+45-off*.85);ctx.closePath();ctx.fill();
        }
      }
    }
    ctx.fillStyle='#5931335e';ctx.beginPath();ctx.ellipse(720,703,127,24,0,0,Math.PI*2);ctx.fill();
    paintCat(ctx,720,706,254,-.5*sign,0,'carry');
    if(shown&&!motion.matches)id=requestAnimationFrame(draw);
  }
  function refresh(){cancelAnimationFrame(id);draw(performance.now())}
  new IntersectionObserver(([entry])=>{shown=entry.isIntersecting;refresh()}).observe(canvas);
  motion.addEventListener('change',refresh);
  return s=>{sign=s;refresh()};
}
