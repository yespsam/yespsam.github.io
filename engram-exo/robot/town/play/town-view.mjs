import {skiff,chest,feather,seascape} from './sea-art.mjs';
import {at,spots,keyOf,heightAt,water} from './archipelago.mjs';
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
  for(const dest of stops.slice(1)){
    // Preserve the old promenade for the three residents even on open terrain.
    const next=nodes[dest],corner=[next[0],path.at(-1)[1]];
    path.push(...pathTo(path.at(-1),corner),...pathTo(corner,next));
  }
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
  const scene=townBlocks(),sea=seascape(yaw,tilt);
  // Replace distant decorative islets with actual navigable water and islands.
  scene.cubes=scene.cubes.filter(c=>c.x>=-2&&c.x<=18&&c.z>=-2&&c.z<=16.5);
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
    background={frame:feather(frame),sparks,night};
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
    const afloat=water(world.pos);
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
    sea(g,point,person,unit,width,height,night,t);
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
          if(Math.abs(p[0]-person[0])>20||Math.abs(p[1]-person[1])>20)continue;
          const [a,b]=point(p,heightAt(p));
          g.beginPath();g.arc(a,b,j?4:2.6,0,2*PI);g.fill();
        }
      }
      for(const [x,z] of world.paws){
        if(Math.abs(x-person[0])>20||Math.abs(z-person[1])>20)continue;
        const [a,b]=point([x-.56,z+.34],heightAt([x,z]));
        g.save();g.translate(a,b);g.rotate(-.32);
        const size=min(1,unit/66);
        g.scale(size,size);
        g.fillStyle='#00495b';g.strokeStyle='#aaffff';g.lineWidth=2;
        for(const [u,v,r] of [[0,4,8],[-10,-3,3],[-4,-9,3],[4,-9,3],[10,-3,3]]){
          g.beginPath();g.arc(u,v,r,0,2*PI);g.fill();g.stroke();
        }
        g.restore();
      }
      for(const c of spots(at(person))){
        const target=[c.x,c.z],found=world.finds[keyOf(c)],near=distance(person,target)<.8;
        const [u,v]=point(target);
        const r=unit*(c.beacon?.48:.33);
        g.save();g.translate(u,v);
        g.fillStyle=found?'#3ad9c094':'#fff4acb5';
        g.strokeStyle=found?'#d3ffff':'#fffceb';g.lineWidth=2;
        g.beginPath();g.ellipse(0,0,r*1.31,r*.69,.16,0,2*PI);g.fill();g.stroke();
        if(found){
          g.fillStyle='#5c3828';g.fillRect(-2,-r*2.2,4,r*2.2);
          g.fillStyle='#00dffe';g.fillRect(1,-r*2.2,r*.98,r*.71);
        }else{
          chest(g,r,night);
          const starY=-r*1.78+sin(t*3)*r*.1;
          g.fillStyle='#fff5a0';g.beginPath();
          for(let k=0;k<8;k++){
            const d=r*(k%2?.1:.39);g.lineTo(d*cos(k*PI/4),starY+d*sin(k*PI/4));
          }
          g.fill();
        }
        g.restore();
        if(!found&&!near)hits.push({x:u,y:v-r*.5,w:Math.max(22,r),h:Math.max(22,r*1.2),target});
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
    const deck=heightAt(world.pos);
    const groundY=mix(deck,heightAt(trail[0]||world.pos),distance(world.pos,person));
    const swell=afloat?.04*sin(2.3*t):0;
    if(afloat){
      const [bx,by]=point(person,groundY+swell);
      skiff(g,bx,by,unit,t,walking,night);
    }
    const actors=npc.map((p,i)=>({p,id:i}));
    const rider=afloat?[person[0]-.4,person[1]]:person;
    const mate=afloat?[person[0]+.46,person[1]]:cat;
    actors.push({p:rider,id:3},{p:mate,id:4});
    const drawActor=({p,id})=>{
      const hero=id===3,isCat=id===4;
      const [a,b]=point(p,id<3?.101:groundY+swell+(afloat?.09:0));
      const h=hero?playerHeight:isCat?playerHeight*.717:playerHeight*.805;
      if(a< -h||a>width+h||b<0||b>height+h)return;
      const stride=sin(time*14)*(walking&&!afloat?1:0);
      g.beginPath();g.ellipse(a,b,h*.356,h*.119,0,0,2*PI);
      g.fillStyle='#24143668';g.fill();
      if(hero){g.strokeStyle='#bfffff';g.lineWidth=2.2;g.stroke()}
      const wave=!reduced&&pulse>0?sin(pulse*PI*3):0;
      const bob=isCat&&pulse>0?Math.abs(wave)*h*.19:0;
      const pose=world.habit===2?'carry':walking&&!afloat||world.habit===1&&pulse>0?'walk':'greet';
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
    // Invert the same orthographic view for clicks on water, land and alleys.
    const [ox,oy]=point([0,0],0),u=(x-ox)/unit,v=(y-oy)/(unit*sin(tilt));
    const X=Math.round(u*cos(yaw)+v*sin(yaw)),Z=Math.round(v*cos(yaw)-u*sin(yaw));
    let best=Infinity,move;
    for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){
      const p=[X+dx,Z+dz];
      if(!street(p))continue;
      const [a,b]=point(p,heightAt(p)),d=Math.hypot(x-a,y-b);
      if(d<best){best=d;move=p}
    }
    if(move)return {move};
  }
  return {draw,pick};
}
