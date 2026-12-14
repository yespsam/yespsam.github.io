import {scenery,dock,markets} from './waterfront.mjs';
import {townBlocks,sites} from '../tidehaven.mjs';
import {camera,sunlight,bake} from '../blocks.mjs';
import {createHarbor} from '../harbor.mjs';
import {paintCat} from '../tabby.mjs';
import {actor,icon} from './art.mjs';
import {nodes,home,routes,pathTo,distance,street} from './records.mjs';

const {sin,cos,PI,min,max}=Math;
const mix=(a,b,t)=>a+(b-a)*t;
const walkLoops=routes.map((route,i)=>{
  const stops=[4+i,...route,4+i],path=[nodes[stops[0]]];
  for(const dest of stops.slice(1))path.push(...pathTo(path.at(-1),nodes[dest]));
  return path;
});
export function neighbours(seconds){
  return walkLoops.map((path,i)=>{
    const t=(seconds*.84+i*1.75)%(path.length-1),a=path[Math.floor(t)],b=path[Math.floor(t)+1];
    return [mix(a[0],b[0],t%1)+.34,mix(a[1],b[1],t%1)-.32,b[0]<a[0]?1:-1];
  });
}
// The original rotatable harbor serves as the interactive travel atlas.
export function atlas(canvas,select,world,labels,sam,minute){
  const harbor=createHarbor(canvas,select);
  const nearest=nodes.reduce((k,p,i)=>distance(p,world.pos)<distance(nodes[k],world.pos)?i:k,home);
  harbor.draw({minutes:minute,path:[sam],step:0,trace:false,active:nearest,names:labels,
    labels:true,walking:false,delivery:world.habit===2,lamps:world.marks.filter(Boolean).length});
}

const yaw=.235,tilt=.689;
const roads=[];
for(let x=2;x<=14;x++)for(let z=3;z<=11;z++)if(street([x,z]))roads.push([x,z]);
const icons=[0,1,2,3].map(icon);
function tag(g,label,x,y,accent=false,fs=13){
  g.font='600 '+fs+'px "Noto Sans SC",sans-serif';
  const w=g.measureText(label).width+20;
  g.fillStyle=accent?'#bdfff8':'rgba(5,23,40,.86)';
  g.beginPath();g.roundRect(x-w/2,y-13,w,26,10);g.fill();
  g.fillStyle=accent?'#05283c':'white';g.textAlign='center';g.textBaseline='middle';g.fillText(label,x,y);
  return w;
}
export function townView(canvas,labels,people){
  const g=canvas.getContext('2d',{alpha:false});
  let width=0,height=0,dpr,background,unit,point,hits=[],isWelcome=false;
  const scene=townBlocks();
  // Remove the three fixed bystanders from this private scene only. They walk below.
  const neighboursAt=[[1.04,10.71],[15,10.83],[8.98,2.29]];
  scene.cubes=scene.cubes.filter(c=>!neighboursAt.some(([x,z])=>Math.abs(c.x-x)<.14&&
      Math.abs(c.z-z)<.211&&[.011,.214,.53,.68,.89,.989].includes(c.y)));
  let terrain=scene,shadow=sunlight(scene),lastWorld,lastRevision;
  const pixels=innerWidth<650?66:93;
  const W=pixels*34,H=pixels*25,cam=camera(yaw,tilt,pixels,W/2,H/2,8,6.55);
  function resize(){
    width=canvas.clientWidth;height=canvas.clientHeight;
    dpr=min(2,devicePixelRatio||1);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
  }
  let current;
  resize();
  new ResizeObserver(()=>{resize();if(current)draw(current)}).observe(canvas);
  function sky(night,world){
    if(world!==lastWorld||world.revision!==lastRevision){
      const next=scenery(scene,world);
      lastWorld=world;lastRevision=world.revision;
      if(next!==terrain){
        terrain=next;shadow=sunlight(next);background=null;
      }
    }
    if(background?.night===night)return;
    const {canvas:frame,sparks}=bake(terrain,cam,W,H,night,shadow);
    background={frame,sparks,night};
  }
  function draw(s){
    current=s;
    if(!width||!height)return;
    const {world,person,cat,minute,time,mode,zoom,walking,direction,name,coat,npc,pulse,reduced,trail}=s;
    isWelcome=mode==='welcome';
    hits=[];
    const small=width<720;
    const t=reduced?0:time,night=minute>=1080||minute<360;
    sky(night,world);
    const wide=width/height;
    const full=min(width/22.5,height/17.2);
    const near=min(116,max(49,min(width/8.7,height/5.86)));
    unit=isWelcome?min(height/16,width/(small?18.4:31.7)):mix(full,near,zoom);
    const center=isWelcome?[8,6.55]:[mix(8,person[0],zoom),mix(6.55,person[1],zoom)];
    const cx=width*(isWelcome&&!small?.697:.5);
    const cy=height*(isWelcome?.506:mix(.52,small?.493:.565,zoom));
    const view=camera(yaw,tilt,unit,cx,cy,...center);
    point=(p,h=.101)=>view.point(p[0],h,p[1]);
    const [mx,my]=point([8,6.55],0),k=unit/pixels,left=mx-k*W/2,top=my-k*H/2;
    g.setTransform(dpr,0,0,dpr,0,0);
    g.fillStyle=night?'#041e4d':'#0969a8';g.fillRect(0,0,width,height);
    g.drawImage(background.frame,left,top,k*W,k*H);
    g.fillStyle=night?'#a8dbff66':'#edffffb9';
    for(const [u,v,d] of background.sparks){
      const f=sin(t*1.3+d);
      if(f>.15)g.fillRect(left+u*k+3*f,top+v*k,f*unit*.212,1.4);
    }
    const [x,z]=sites[8];
    for(const [period,len] of [[60,.392],[720,.278]]){
      const a=minute*2*PI/period;
      g.lineWidth=max(1,unit*.069);g.strokeStyle='#462d32';g.beginPath();
      g.moveTo(...view.point(x,2.78,z+.756).slice(0,2));
      g.lineTo(...view.point(x+sin(a)*len,2.78+cos(a)*len,z+.756).slice(0,2));g.stroke();
    }
    if(!night){
      const sunset=max(0,min(1,(minute-810)/260));
      const wash=g.createLinearGradient(0,0,width,height);
      wash.addColorStop(0,'rgba(255,187,86,'+(.065+.38*sunset)+')');
      wash.addColorStop(1,'rgba(245,91,131,'+(.018+.3*sunset)+')');
      g.fillStyle=wash;g.fillRect(0,0,width,height);
    }
    if(isWelcome||zoom<.5){
      for(let j=0;j<7;j++){
        const a=(j+1)*.872+t*.032;
        const gx=cx+unit*8.3*cos(a),gy=cy+unit*(4.5*sin(a)-4.6);
        g.lineWidth=max(1.6,unit*.053);g.strokeStyle='#fffceb';g.beginPath();
        const dy=(.23+.11*sin(t*3+j))*unit;
        g.moveTo(gx-unit*.34,gy-dy);g.lineTo(gx,gy);g.lineTo(gx+unit*.34,gy-dy);g.stroke();
      }
    }
    if(!isWelcome&&zoom>.5){
      // Footprints and the untraveled route are distinct; neither is an experiment log.
      for(const [j,list] of [world.seen,trail].entries()){
        g.fillStyle=j?'#fffcec':'#13566c82';
        for(const p of list){
          const [a,b]=point(p);
          g.beginPath();g.arc(a,b,j?4:2.6,0,2*PI);g.fill();
        }
      }
      for(const [x,z] of world.paws){
        const [a,b]=point([x-.56,z+.34]);
        g.save();g.translate(a,b);g.rotate(-.32);
        const size=min(1,unit/66);
        g.scale(size,size);
        g.fillStyle='#00495b';g.strokeStyle='#aaffff';g.lineWidth=2;
        for(const [u,v,r] of [[0,4,8],[-10,-3,3],[-4,-9,3],[4,-9,3],[10,-3,3]]){
          g.beginPath();g.arc(u,v,r,0,2*PI);g.fill();g.stroke();
        }
        g.restore();
      }
      if(world.plot.some(c=>c.length)){
        const [x,y]=point(dock,.53);
        hits.push({x,y,w:unit,h:unit*.7,garden:true});
      }
      world.stalls.forEach((level,i)=>{
        if(!level)return;
        const [x,y]=point(markets[i],.86);
        hits.push({x,y,w:unit*.77,h:unit*.64,to:i});
      });
      for(let i=0;i<sites.length;i++){
        const [sx,sz,sy]=sites[i], [a,b]=point([sx,sz],sy*.62);
        const [u,v]=point(nodes[i]);
        hits.push({x:a,y:b,w:unit*1.4,h:unit*sy*.48,to:i});
        if(u< -60||u>width+60||v<0||v>height+50)continue;
        const active=world.marks[i]>0;
        if(world.visits[i]){
          g.strokeStyle=active?'#fff095':'#67fbff';g.lineWidth=3;g.beginPath();
          g.ellipse(u,v,unit*.51,unit*.25,0,0,2*PI);g.stroke();
        }
        const items=world.items.flatMap((l,n)=>l===i?[n]:[]);
        items.forEach((n,j)=>{
          const size=min(42,unit*.66),ix=u+unit*.46+j*size*.55,iy=v+unit*.17;
          g.drawImage(icons[n],ix-size*.5,iy-size*.69,size,size);
        });
        if(distance(nodes[i],person)>.91){
          const tx=max(54,min(width-54,u)),ty=v-unit*.31;
          const w=tag(g,(active?'✦ ':world.visits[i]?'✓ ':'')+labels[i],tx,ty,active,small?12:14);
          hits.push({x:tx,y:ty,w:w/2+6,h:23,to:i});
        }
      }
    }
    const playerHeight=isWelcome?unit*1.4:min(115,unit*1.37);
    const actors=npc.map((p,i)=>({p,id:i}));
    actors.push({p:person,id:3},{p:cat,id:4});
    const drawActor=({p,id})=>{
      const [a,b]=point(p),hero=id===3,isCat=id===4;
      const h=hero?playerHeight:isCat?playerHeight*.717:playerHeight*.805;
      if(a< -h||a>width+h||b<0||b>height+h)return;
      const stride=sin(time*14)*(walking?1:0);
      g.beginPath();g.ellipse(a,b,h*.356,h*.119,0,0,2*PI);
      g.fillStyle='#24143668';g.fill();
      if(hero){g.strokeStyle='#bfffff';g.lineWidth=2.2;g.stroke()}
      const wave=!reduced&&pulse>0?sin(pulse*PI*3):0;
      const bob=isCat&&pulse>0?Math.abs(wave)*h*.19:0;
      const pose=world.habit===2?'carry':walking||world.habit===1&&pulse>0?'walk':'greet';
      if(isCat)paintCat(g,a,b-bob,h,.22*direction,stride||wave,pose);
      else actor(g,hero?coat:id+4,a,b,h,hero?direction:p[2],hero?stride:sin(t*6+id));
      if(isWelcome||zoom<.72)return;
      if(id<3){
        const carried=world.items.flatMap((l,j)=>l===10+id?[j]:[]);
        carried.forEach((n,j)=>g.drawImage(icons[n],a+h*.25+j*14,b-h*.6,29,29));
        hits.push({x:a,y:b-h*.56,w:max(h*.43,23),h:h*.72,talk:id});
      }
      if(hero||isCat||distance(p,person)>1.22){
        const label=hero?name:isCat?'Sam':people[id]+(world.meetings[id]?' !':world.hearts[id]?' ♥':'');
        const ty=b-h-bob-19;
        if(isCat&&pulse>0){
          g.font='bold 24px sans-serif';g.textAlign='center';g.fillStyle='#ff5874';g.fillText(['♥','♪','✦'][max(0,world.habit)],a,ty);
        }else tag(g,label,a,ty,hero,hero?14:12);
        if(isCat)hits.push({x:a,y:b-h*.62,w:h*.54,h:h*.93,cat:true});
      }
    };
    actors.sort((a,b)=>point(a.p)[1]-point(b.p)[1]).forEach(drawActor);
  }
  function pick(ev){
    if(isWelcome||!point)return;
    const box=canvas.getBoundingClientRect(),x=ev.clientX-box.left,y=ev.clientY-box.top;
    const hit=hits.slice().reverse().find(p=>Math.abs(p.x-x)<p.w&&Math.abs(p.y-y)<p.h);
    if(hit)return hit;
    let best=Infinity,move;
    for(const p of roads){
      const [a,b]=point(p),d=Math.hypot(x-a,y-b);
      if(d<best){best=d;move=p}
    }
    if(best<unit*1.76)return {move};
  }
  return {draw,pick};
}
