// Original 3D display only. The reader does not receive the scene, highlights or camera state.
import {mesh,render} from '../mesh.mjs';
import {buildSam} from '../sam-model.mjs';

const {PI,sin,cos,min,max}=Math;
const ice='!7ffff3',amber='!ffd079',ink='122438',steel='455c76';
function object(m,item){
  const {disk,rod,group,box,ball,glow}=m;
  if(item===0){
    // Hollow enamel mug with a curved handle.
    disk([0,-.035,0],.282,.54,'db6447',.32,44);
    disk([0,.241,0],.328,.038,'fff2da',.328,44);
    disk([0,.262,0],.287,.01,'4e2624',.287,44);
    disk([0,-.295,0],.247,.07,'ded9d0');
    disk([0,-.166,0],.295,.031,amber,.299);
    const point=j=>[.28+.212*cos(j),-.005+.179*sin(j),0];
    for(let i=0;i<14;i++){
      const a=PI*(i/14-.5);
      rod(point(a),point(a+PI/14),.044,'f28350',14);
    }
  }else if(item===1){
    disk([0,-.432,0],.269,.081,'d78149',.187);
    disk([0,-.16,0],.043,.524,steel);
    ball([0,.111,0],[.14,.145,.14],'!fff2b7');
    disk([0,.275,0],.376,.36,'ffa349',.217,32);
    disk([0,.089,0],.382,.028,amber);
    glow([0,.053,.147],.57,'#ff9931',.68);
  }else if(item===2){
    disk([0,-.19,0],.21,.38,'de7054',.304);
    disk([0,.018,0],.32,.088,'ffc079');
    disk([0,.066,0],.261,.014,'4c3025');
    for(let i=0;i<8;i++)group([0,.08,0],[0,i*2.4],()=>{
      group([0,0,0],[0,0,i%2 ? .49 : 1.03],()=>{
        ball([0,.237,0],[.12,.298,.082],i%2?'62dda5':'239873');
      });
    });
  }else{
    group([0,0,0],[-.11,-.14,-.14],()=>{
      box([0,0,0],[.702,.918,.198],'eacc90',.03);
      for(const s of [-1,1])box([0,0,s*.116],[.75,.965,.052],'a23d46',.025);
      box([-.342,0,0],[.135,.969,.289],'dd7048',.06);
      for(const y of [-.316,-.255,.255,.316])box([-.342,y,0],[.135,.022,.292],amber,.01);
      for(const x of [-.227,.332])box([x,0,.146],[.014,.872,.012],amber);
      for(const y of [-.43,.43])box([.052,y,.146],[.562,.015,.012],amber);
      group([.056,0,.152],[0,0,PI/4],()=>{
        box([0,0,0],[.242,.242,.02],amber);
        box([0,0,.015],[.186,.186,.018],'a23d46');
        box([0,0,.03],[.085,.085,.016],amber);
      });
    });
  }
}

function station(item,selected){
  const m=mesh(),{disk,group,box,glow,rod}=m;
  const ends=[ice,amber];
  const colors=['#18efe5','#ffa437'];
  disk([0,-.315,0],4.46,.47,ink,4.33,84);
  disk([0,-.077,0],4.35,.051,'28465c',4.35,84);
  for(let i=0;i<44;i++){
    group([0,0,0],[0,i*PI/22],()=>{
      box([0,-.041,3.91],[.035,.02,i%4?.312:.559],i%4?steel:'80a3b7');
    });
  }
  for(const j of [0,1]){
    const side=j?1:-1,c=ends[j];
    const x=side*1.607,active=selected===j;
    // Two identical mechanical assemblies with different enamel and instrument lighting.
    group([x,.051,0],[],()=>{
      disk([0,-.017,0],1.149,.178,ink,1.035,48);
      disk([0,.081,0],1.056,.046,c,1.065,48);
      disk([0,.149,0],1.085,.101,steel,1.015,48);
      disk([0,.206,0],.938,.024,'23384d',.94,48);
      disk([0,.226,0],.754,.025,active?c:ink,.754,48);
      disk([0,.247,0],.704,.024,'182d40',.706,48);
      for(let i=0;i<28;i++)group([0,.225,0],[0,i*PI/14],()=>{
        box([0,0,.835],[.031,.013,.095],active||i%7===0?c:steel);
      });
      const first=m.points.length,lamps=m.lights.length;
      const angle=.41;
      group([0,.262,0],[[-side*cos(angle),0,-sin(angle)],[0,1,0],[-side*sin(angle),0,cos(angle)]],()=>{
        buildSam(m,{look:.183});
      });
      if(j){
        for(let i=first;i<m.points.length;i++){
          const p=m.points[i];
          if(p[9]&&p[6]===101&&p[7]===255){p[6]=255;p[7]=197;p[8]=86}
        }
        for(const light of m.lights.slice(lamps))light[2]=colors[1];
      }
      if(active)glow([0,.287,.727],1.09,colors[j],.39);
    });
    for(let i=0;i<14;i++){
      const a=i*.097, pos=[side*4.16*sin(a),.38,-4.16*cos(a)];
      group(pos,[0,-side*a],()=>{
        box([0,0,0],[.389,.878,.133],'1a334e');
        box([0,.328,.077],[.303,.024,.019],i%3?steel:c);
        if(i>3&&i%3===1){
          box([0,1.113,0],[.111,2.3,.158],ink);
          box([0,1.16,.086],[.037,2.072,.018],c);
        }
      });
    }
    const link=selected===null?steel:active?c:ink;
    rod([0,.012,.42],[x,.007,1.31],.029,link);
    for(let k=0;k<7;k++)box([side*(1.27+k*.099),.139,1.052],[.069,.047,.037],active?c:steel);
  }
  const hue=selected===null?'!b0c6ff':ends[selected];
  disk([0,.04,.43],.601,.168,ink,.56);
  disk([0,.165,.43],.51,.128,'365f70',.464);
  disk([0,.511,.43],.377,.59,ink,.288);
  for(let i=0;i<12;i++)group([0,.496,.43],[0,i*PI/6],()=>box([0,0,.368],[.05,.35,.051],i%2?steel:hue));
  disk([0,.838,.43],.38,.127,'344e70',.552);
  disk([0,.923,.43],.55,.044,hue);
  disk([0,.971,.43],.55,.067,ink);
  disk([0,1.009,.43],.412,.02,'4c6e7d');
  group([-.015,1.772,.46],[.094,-.18],()=>object(m,item));
  glow([0,1.15,.56],.67,colors[selected]||'#8dbeff',.47);
  return m;
}

function backdrop(ctx,w,h){
  const gradient=ctx.createLinearGradient(0,0,w,0);
  for(const [at,color] of [[0,'#125767'],[.48,'#122843'],[.56,'#152a43'],[1,'#5f4034']])gradient.addColorStop(at,color);
  const bg=document.createElement('canvas');bg.width=w;bg.height=h;
  const g=bg.getContext('2d');
  g.fillStyle=gradient;g.fillRect(0,0,w,h);
  const shadow=g.createLinearGradient(0,0,0,h);
  shadow.addColorStop(0,'#020617ad');shadow.addColorStop(.54,'#02061700');shadow.addColorStop(1,'#0206178f');
  g.fillStyle=shadow;g.fillRect(0,0,w,h);
  g.translate(w/2,h*.48);
  const step=h*.053;
  for(let i=-24;i<=24;i++)for(let j=-9;j<8;j++){
    g.fillStyle=i%4||j%4?'#b2ecff22':'#b2ecff55';
    const a=i%4||j%4?1.6:3;
    g.fillRect(step*i,step*j,a,a);
  }
  for(let i=0;i<3;i++){
    g.beginPath();g.arc(0,0,h*(.344+i*.018),0,2*PI);
    g.strokeStyle=i===2?'#c7dbff38':'#a1e4ff1c';g.lineWidth=i===2?1.8:1;g.stroke();
  }
  for(let i=0;i<60;i++){
    g.fillStyle=i%5?'#c7dbff42':'#c7dbff80';
    g.fillRect(-1,h*.386,2,h*(i%5 ? .012 : .027));
    g.rotate(PI/30);
  }
  ctx.drawImage(bg,0,0);
}

export function lab(canvas){
  let model,key,drag,raf,timer;
  let yaw=0,tilt=.17,zoom=1;
  function draw(quick){
    if(!model||!canvas.clientWidth)return;
    const ratio=quick ? .73 : min(2,1560/canvas.clientWidth);
    canvas.width=Math.round(canvas.clientWidth*ratio);
    canvas.height=Math.round(canvas.clientHeight*ratio);
    const span=max(4.12,6.45*canvas.height/canvas.width);
    render(canvas,model,{yaw,tilt,zoom,focus:1.49,span,sky:backdrop});
  }
  function refresh(fast=false){
    cancelAnimationFrame(raf);clearTimeout(timer);
    raf=requestAnimationFrame(()=>draw(fast));
    if(fast)timer=setTimeout(()=>refresh(),160);
  }
  canvas.onpointerdown=e=>{
    drag=[e.clientX,e.clientY,yaw,tilt];
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(!drag)return;
    yaw=max(-.86,min(.86,drag[2]+(drag[0]-e.clientX)*.006));
    if(e.pointerType==='mouse')tilt=max(.05,min(.56,drag[3]+(e.clientY-drag[1])*.004));
    refresh(true);
  };
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>{drag=null};
  canvas.onkeydown=e=>{
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();
      yaw=min(.86,max(-.86,yaw+(e.key==='ArrowLeft'?-.18:.18)));
      refresh();
    }
  };
  new ResizeObserver(()=>refresh()).observe(canvas);
  return {
    set(item,selected){
      const next=item+'/'+selected;
      if(next!==key){key=next;model=station(item,selected);refresh()}
    },
    zoom(k){zoom=max(.78,min(1.45,k*zoom));refresh()},
    reset(){yaw=0;tilt=.17;zoom=1;refresh()}
  };
}
