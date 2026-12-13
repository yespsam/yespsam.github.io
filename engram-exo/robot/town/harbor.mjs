// Scenery is a read-only view of the logged grid. Camera and daylight never select a route.
import {nodes} from './life.mjs';
import {camera,sunlight,bake} from './blocks.mjs';
import {townBlocks,sites} from './tidehaven.mjs';
import {paintCat} from './tabby.mjs';

export const palette=['#ff967d','#ffd070','#79e8b1','#abacff','#ff9acf','#96dcff','#e9bdff','#6cf4ff','#ffe6a4'];
const {min,max,cos,sin,abs,floor,round,PI}=Math;
const clip=(n,l,h)=>max(l,min(n,h));
let island,shade;
const homeYaw=.31,homeTilt=.674;
const corners=[[-1,0,0],[16,-.5,-1],[17,0,10],[15,-.4,13.5],[13.58,-.8,16.33],[2.5,-.8,16.4],
  [.25,-.64,13.51],[-1.65,0,10],[-1.64,0,4.25],[17.9,.23,4.76],[17.55,.5,7],
  [3.3,3,-.2],[10.3,3,-.32],...sites.map(([x,z,y])=>[x,y+.42,z])];
export function createHarbor(canvas,onPick){
  const g=canvas.getContext('2d',{alpha:false});
  let w,h,ratio=1,yaw=homeYaw,tilt=homeTilt,zoom=1,follow=false,focus=null;
  let drag,settle,raf,fast=false,last,hotspots=[],view,unit,surface;
  const cache=new Map();
  function fit(){
    const {point}=camera(yaw,tilt,1,0,0);
    const all=corners.map(p=>point(...p)),xs=all.map(p=>p[0]),ys=all.map(p=>p[1]);
    const l=min(...xs),r=max(...xs),t=min(...ys),b=max(...ys);
    const scale=min((w-14)/(r-l+.98),(h-24)/(b-t+1.28));
    return [scale,w*.5-.5*(l+r)*scale,h*.51-.5*(t+b)*scale];
  }
  function landscape(u,v,night){
    if(!island){island=townBlocks();shade=sunlight(island)}
    const [base,cx,cy]=fit();
    unit=base*zoom;
    const center=focus||[u,0,v];
    const cameraMode=follow||focus;
    view=camera(yaw,tilt,unit,cameraMode?w/2:cx,cameraMode?h*.61:cy,
      cameraMode?center[0]:8,cameraMode?center[2]:6.55);
    const r=fast?min(.78,550/w):min(max(1.65,ratio),1680/w,1340/h);
    let saved=cache.get(night);
    const dx=saved?view.point(saved.x,0,saved.z)[0]-saved.ox+saved.pad:0;
    const dy=saved?view.point(saved.x,0,saved.z)[1]-saved.oy+saved.pad:0;
    if(!saved||abs(dx)>saved.pad+.001||abs(dy)>saved.pad+.001){
      const pad=follow?round(min(240,unit*2.63)):0;
      const ox=view.cx+pad,oy=view.cy+pad;
      const cam=camera(yaw,tilt,unit*r,ox*r,oy*r,view.x,view.z);
      const result=bake(island,cam,round((w+2*pad)*r),round((h+2*pad)*r),night,shade,fast);
      saved={...result,x:view.x,z:view.z,ox,oy,pad};
      if(follow)cache.clear();
      cache.set(night,saved);
    }
    const [x,y]=view.point(saved.x,0,saved.z);
    g.drawImage(saved.canvas,x-saved.ox,y-saved.oy,saved.canvas.width/r,saved.canvas.height/r);
    return {saved,r,left:x-saved.ox,top:y-saved.oy};
  }
  function line(points,color,width){
    g.beginPath();
    for(const [x,y,z] of points)g.lineTo(...view.point(x,y,z).slice(0,2));
    g.strokeStyle=color;g.lineWidth=width;g.stroke();
  }
  function halo(x,y,r,color){
    const glow=g.createRadialGradient(x,y,0,x,y,r);
    glow.addColorStop(0,color);glow.addColorStop(1,color.slice(0,7)+'00');
    g.fillStyle=glow;g.fillRect(x-r,y-r,2*r,2*r);
  }
  function visible([x,y,d]){
    const {saved,r,left,top}=surface;
    const u=round((x-left)*r),v=round((y-top)*r);
    return u>=0&&u<saved.canvas.width&&v>=0&&v<saved.canvas.height&&
      saved.depth[u+v*saved.canvas.width]<d+.09;
  }
  // Trim the ground trace at nearer surfaces such as a roof or tree canopy.
  function streetLine(points,col,width){
    g.beginPath();
    let gap=true;
    for(let j=1;j<points.length;j++){
      const [a,h,b]=points[j-1],[x,,z]=points[j];
      for(let k=0;k<=14;k++){
        const p=view.point(a+(x-a)*k/14,h,b+(z-b)*k/14);
        if(!visible(p)){gap=true;continue}
        if(gap)g.moveTo(p[0],p[1]);else g.lineTo(p[0],p[1]);
        gap=false;
      }
    }
    g.strokeStyle=col;g.lineWidth=width;g.stroke();
  }
  function timepiece(minutes){
    const [x,z]=sites[8];
    for(const s of [-1,1])for(const horizontal of [true,false]){
      const at=(off,y)=>horizontal?[x+off,y,z+s*.756]:[x+s*.756,y,z-off];
      const hub=at(0,2.78);
      if(!visible(view.point(...hub)))continue;
      for(const [period,len] of [[60,.392],[720,.282]]){
        const theta=minutes*2*PI/period;
        line([hub,at(s*sin(theta)*len,2.78+cos(theta)*len)],'#462d32',max(1.25,unit*.075));
      }
    }
  }
  function lights(count,minutes,night){
    for(let i=0;i<count;i++){
      const head=view.point(.74+i*.66,.334,13.45);
      if(!visible(head))continue;
      const [x,y]=head;
      const k=max(1.5,unit*.082);
      halo(x,y,k*5.36,'#ff922de9');
      g.fillStyle='#ffea9d';g.fillRect(x-k,y-k,k*2,k*2);
    }
    if(!night)return;
    const [x,z]=sites[1],[X,Y]=view.point(x,4.21,z);
    const angle=.071*minutes;
    const end=d=>view.point(x+cos(angle+d)*9,2.89,z+sin(angle+d)*9);
    const [U,V]=end(0),beam=g.createLinearGradient(X,Y,U,V);
    beam.addColorStop(0,'#fff5a78c');beam.addColorStop(1,'#ffe89700');
    g.beginPath();g.moveTo(X,Y);g.lineTo(...end(.17).slice(0,2));g.lineTo(...end(-.17).slice(0,2));
    g.fillStyle=beam;g.fill();halo(X,Y,unit*1.4,'#ffe799cc');
  }
  function actor(X,Y,step,dx,dz,walking,carry){
    const f=clip((dx*view.a-dz*view.b)*-.54,-.54,.54);
    const stride=walking?sin(step*PI*2):0;
    const k=clip(unit*1.08,20,min(101,h*.238));
    g.beginPath();g.ellipse(X,Y,k*.68,k*.216,0,0,2*PI);
    g.fillStyle='#142033b5';g.fill();
    g.strokeStyle='#62fff4';g.lineWidth=2;g.stroke();
    g.save();g.shadowColor='#1c1226a8';g.shadowBlur=k*.081;g.shadowOffsetY=k*.057;
    paintCat(g,X,Y,2.07*k,walking?f:-.13,stride,carry?'carry':walking?'walk':'greet');
    g.restore();
    return k;
  }
  function signs(active,labels,names,sx,sy,body){
    const fs=clip(w/72,10.5,13.5),H=fs+9,occupied=[];
    hotspots=[];
    g.textAlign='center';g.textBaseline='middle';
    for(const i of [active,...sites.map((_,j)=>j).filter(j=>j!==active)]){
      const [x,z,y]=sites[i];
      const [px,py]=view.point(x,y,z);
      const [bx,by]=view.point(x,y*.55,z);
      hotspots.push({i,x:bx,y:by,w:unit*1.14,h:unit*y*.52});
      const selected=i===active;
      if(!labels)continue;
      if(px<0||px>w||by<0||py>h)continue;
      g.font=(selected?'bold ':'500 ')+fs+'px system-ui, sans-serif';
      const W=g.measureText(names[i]).width+19;
      let a=clip(px,W*.5+6,w-W*.5-6),b=max(py-H*.78,18);
      if(b<57&&(a<268||a>w-168))b=w<580&&a<175?84:61;
      if(abs(a-sx)<W/2+body*.94&&b>sy-body*2.36-H&&b<sy+H){
        if(!selected)continue;
        a=clip(sx+(sx>w/2?-1:1)*(body*.94+W/2),W/2+4,w-W/2-4);
        b=clip(sy-body*1.28,53,h-46);
      }
      if(b>h-37||occupied.some(box=>abs(box.a-a)<(W+box.W)/2+4&&abs(box.b-b)<H+4))continue;
      occupied.push({a,b,W});
      g.beginPath();g.roundRect(a-W/2,b-H/2,W,H,5);
      g.fillStyle=selected?'#a5fff1':'#0b1e30e6';g.fill();
      g.lineWidth=1;g.strokeStyle=selected?'#efffff':'#ffffff68';g.stroke();
      g.fillStyle=selected?'#0a2838':'#f1ffff';g.fillText(names[i],a,b+.3);
      hotspots.unshift({i,x:a,y:b,w:W*.54,h:H*.66});
    }
  }
  function draw(state){
    last=state;
    if(!w||!h)return;
    const {minutes,path,step,trace,active,names,labels,blocked,walking,delivery,finished,lamps}=state;
    const n=floor(step),t=step-n,[x,z]=path[n],[X,Z]=path[n+1]||path[n];
    const u=x+(X-x)*t,v=z+(Z-z)*t,night=minutes>=1060;
    g.setTransform(ratio,0,0,ratio,0,0);
    surface=landscape(u,v,night);
    const {saved,r,left,top}=surface;
    const pulse=(minutes-420)/9;
    g.fillStyle=night?'#b2e7ff6e':'#e0ffffc9';
    for(const [px,py,seed] of saved.sparks){
      const a=(sin(seed+pulse)+1)*.5;
      if(a>.41)g.fillRect(px/r+left+a*2,py/r+top,a*unit*.24,1.17);
    }
    if(!night){
      const dusk=clip((minutes-875)/185,0,1),dawn=clip((556-minutes)/136,0,1);
      const fill=g.createLinearGradient(0,0,w,h);
      fill.addColorStop(0,'rgba(255,157,46,'+(.33*dusk+.14*dawn)+')');
      fill.addColorStop(1,'rgba(208,80,104,'+(.29*dusk+.025*dawn)+')');
      g.fillStyle=fill;g.fillRect(0,0,w,h);
    }
    lights(lamps,minutes,night);
    timepiece(minutes);
    if(blocked){
      const [a,b]=blocked,along=a===8,A=along?.67:0,B=along?0:.67;
      const bar=[[a-A,.4,b-B],[a+A,.4,b+B]];
      for(const s of [-1,1])line([[a+A*s,.05,b+B*s],[a+A*s,.6,b+B*s]],'#423337',unit*.15);
      line(bar,'#ed4839',unit*.24);
      g.setLineDash([unit*.24,unit*.25]);line(bar,'#fff4be',unit*.19);g.setLineDash([]);
    }
    if(trace){
      const route=path.map(([p,q])=>[p,.15,q]);
      g.lineJoin='round';g.lineCap='round';
      const traveled=route.slice(0,n+1).concat([[u,.16,v]]);
      streetLine(traveled,'#0d5368ae',max(3,unit*.14));
      streetLine(traveled,'#3effee',max(1.6,unit*.084));
      g.setLineDash([unit*.11,unit*.29]);
      const future=[[u,.16,v],...route.slice(n+1)];
      streetLine(future,'#14253192',max(3,unit*.145));
      streetLine(future,'#fcf5db',max(1.5,unit*.069));
      g.setLineDash([]);
    }
    const [ax,az]=nodes[active],[dx,dy]=view.point(ax,.16,az);
    halo(dx,dy,unit*.86,'#ffeb859e');
    g.beginPath();g.ellipse(dx,dy,unit*.51,unit*.51*view.s,0,0,PI*2);
    g.lineWidth=2;g.strokeStyle='#fff5a7';g.stroke();
    const [sx,sy]=view.point(u,.113,v);
    const body=actor(sx,sy,step,X-x,Z-z,walking,delivery);
    signs(active,labels,names,sx,sy,body);
    if(finished)for(let j=0;j<3;j++){
      const p=w*[.175,.488,.851][j],q=h*[.32,.19,.36][j];
      for(let i=0;i<24;i++){
        const a=i*PI/12,k=unit*(i%3===0?1:.72);
        g.fillStyle=['#ffaf77','#fff6a7','#7feeff'][j];
        g.fillRect(p+cos(a)*k,q+sin(a)*k+sin(i*.87)*3,2,2);
      }
    }
  }
  function refresh(preview=false){
    clearTimeout(settle);cancelAnimationFrame(raf);cache.clear();
    fast=preview;
    if(last)draw(last);
    if(preview)settle=setTimeout(()=>refresh(),140);
  }
  new ResizeObserver(()=>{
    const W=canvas.clientWidth,H=canvas.clientHeight;
    if(!W||!H||W===w&&H===h)return;
    w=W;h=H;ratio=min(2,max(1.5,devicePixelRatio||1));
    canvas.width=round(w*ratio);canvas.height=round(h*ratio);refresh();
  }).observe(canvas);
  function hit(e){
    const rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
    return hotspots.find(p=>abs(p.x-x)<p.w&&abs(p.y-y)<p.h);
  }
  canvas.onpointerdown=e=>{
    drag={x:e.clientX,y:e.clientY,yaw,tilt,id:e.pointerId};
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const x=e.clientX-drag.x,y=e.clientY-drag.y;
    if(Math.hypot(x,y)<5)return;
    yaw=drag.yaw+x*.008;
    if(e.pointerType==='mouse')tilt=clip(drag.tilt+y*.005,.32,1.32);
    cancelAnimationFrame(raf);
    raf=requestAnimationFrame(()=>refresh(true));
  };
  canvas.onpointerup=e=>{
    if(drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6){
      const target=hit(e);
      if(target){
        onPick(target.i);
        if(zoom>1.18&&!follow)centerOn(target.i);
      }
    }
    drag=null;
  };
  canvas.onlostpointercapture=canvas.onpointercancel=()=>{drag=null};
  function centerOn(i){
    const [x,z,y]=sites[i];
    focus=[x,y*.55,z];zoom=max(2,zoom);refresh();
  }
  canvas.ondblclick=e=>{
    const target=hit(e);
    if(target&&!follow)centerOn(target.i);
  };
  return {draw,
    follow(value){follow=value;zoom=follow?2.24:1;focus=null;refresh()},
    zoom(f){zoom=clip(zoom*f,.72,3.35);if(zoom<1.12)focus=null;refresh()},
    rotate(delta){yaw+=delta;refresh()},
    reset(){yaw=homeYaw;tilt=homeTilt;zoom=1;follow=false;focus=null;refresh()}
  };
}
