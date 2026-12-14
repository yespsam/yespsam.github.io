import {water,cacheAt,keyOf} from './archipelago.mjs';
import {directions,distance,equal,street,pathTo,siteAt,nodes,home,perform,fresh} from './records.mjs';
import {townView,neighbours} from './town-view.mjs';

const keys={arrowup:'up',w:'up',arrowdown:'down',s:'down',arrowleft:'left',a:'left',arrowright:'right',d:'right'};
const mix=(a,b,f)=>a+(b-a)*f;
export function walk(canvas,places,people,callbacks){
  const view=townView(canvas,places,people);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const s={mode:'welcome',name:'',coat:0,minute:520,time:0,zoom:0,direction:-1,trail:[],pulse:0};
  let held='',travel=0,intro=0,last=0,arrival=null;
  function cancel(){
    held='';travel=0;arrival=null;s.routing=false;s.trail=[];s.walking=false;
    s.person=s.world.pos;
  }
  function reset(w=fresh(),minute=520){
    s.world=w;s.minute=minute;s.time=0;s.pulse=0;s.direction=-1;
    s.npc=neighbours(0);s.cat=[w.pos[0]+1,w.pos[1]+.33];cancel();
  }
  reset();
  function act(op,x=0,y=0){
    const at=Math.max(Date.now(),s.world.events.at(-1)?.[0]||0);
    perform(s.world,[at,op,x,y]);
  }
  function active(){
    return s.mode==='play'&&!callbacks.paused();
  }
  function go(to,then=null){
    cancel();
    if(equal(s.world.pos,to)){then?.();return}
    s.trail=pathTo(s.world.pos,to);s.routing=s.trail.length>0;arrival=then;
    canvas.focus({preventScroll:true});
  }
  function dirNext(){
    const [x,z]=s.world.pos,[dx,dz]=directions[held];
    const next=[x+dx,z+dz];
    if(street(next))s.trail.push(next);
    else{
      // Holding a direction into a house walks around it and back onto that heading.
      while(!street(next)){next[0]+=dx;next[1]+=dz}
      s.trail=pathTo(s.world.pos,next);
      if(!s.trail.length)held='';
    }
  }
  function press(dir){
    if(!active()||dir===held)return;
    if(s.trail.length>1||arrival)cancel();
    arrival=null;s.routing=false;held=dir;
    if(!s.trail.length)dirNext();
  }
  function tick(dt){
    // Only the player can end a game day and trigger settlements.
    s.minute=Math.min(s.minute+dt*1.4,1439);
    s.pulse=Math.max(0,s.pulse-dt*.72);
    if(!s.trail.length&&held)dirNext();
    s.walking=!!s.trail.length;
    if(s.walking){
      const a=s.world.pos,b=s.trail[0];
      travel=Math.min(1,travel+dt*(water(a)?9:5.1));
      if(a[0]!==b[0])s.direction=b[0]<a[0]?1:-1;
      s.person=[mix(a[0],b[0],travel),mix(a[1],b[1],travel)];
      if(travel>=1){
        act('walk',...s.trail.shift());travel=0;
        if(!s.trail.length)s.routing=false;
        if(!s.trail.length&&arrival){
          const done=arrival;arrival=null;done();
        }
      }
    }
    const spin=s.world.habit===1&&s.pulse&&!s.reduced?s.pulse*Math.PI*2:0;
    const dx=s.person[0]>13.5?-1:1;
    const target=[s.person[0]+dx*Math.cos(spin)*1.03,s.person[1]+.39+Math.sin(spin)*1.18];
    s.cat=target.map((v,j)=>mix(s.cat[j],v,Math.min(1,dt*8)));
    callbacks.hud();
  }
  function loop(now){
    requestAnimationFrame(loop);
    if(callbacks.paused()||document.hidden){last=now;return}
    if(now-last<(active()?28:45))return;
    const dt=Math.min(.09,(now-last)/1000);last=now;
    s.reduced=reduced.matches;
    s.time+=dt;
    s.npc=neighbours(reduced.matches?0:s.time);
    if(s.mode==='intro'){
      intro+=dt;
      const f=reduced.matches?1:Math.min(1,intro/2.4);
      s.zoom=f*f*(3-2*f);
      if(intro>=(reduced.matches?1:2.4))callbacks.ready();
    }else if(active())tick(dt);
    view.draw(s);
  }
  requestAnimationFrame(loop);
  function closest(){
    return s.npc.findIndex(p=>distance(p,s.person)<1.85);
  }
  function interact(){
    if(s.routing){cancel();callbacks.hud();return}
    const here=siteAt(s.world.pos),who=closest();
    const cache=cacheAt(s.world.pos);
    if(cache&&!s.world.finds[keyOf(cache)])callbacks.explore();
    else if(here>=0)callbacks.enter(here);
    else if(who>=0)callbacks.talk(who);
    else callbacks.sam();
  }
  canvas.addEventListener('click',ev=>{
    if(!active())return;
    const target=view.pick(ev);
    if(!target)return;
    if(target.target)go(target.target,callbacks.explore);
    else if(target.garden)callbacks.builder();
    else if(target.cat)callbacks.sam();
    else if(target.talk!=null){
      const id=target.talk;
      const [x,z]=s.npc[id];
      const tile=[Math.round(x-.34),Math.round(z+.32)];
      go(tile,()=>callbacks.talk(id));
    }else if(target.to!=null)go(nodes[target.to],()=>callbacks.enter(target.to));
    else if(target.move)go(target.move);
  });
  window.addEventListener('keydown',ev=>{
    if(!active()||ev.ctrlKey||ev.metaKey||ev.altKey)return;
    const dir=keys[ev.key.toLowerCase()];
    if(dir){
      ev.preventDefault();if(!ev.repeat)press(dir);
    }else if(ev.key==='Escape')cancel();
    else if(ev.key===' '||ev.key==='Enter'){
      if(document.activeElement.tagName==='BUTTON')return;
      ev.preventDefault();if(!ev.repeat)interact();
    }else if(ev.key.toLowerCase()==='m')callbacks.map();
    else if(ev.key.toLowerCase()==='j')callbacks.journal();
    else if(ev.key.toLowerCase()==='b')callbacks.builder();
    else if(ev.key.toLowerCase()==='r')callbacks.ring();
    else if(ev.key.toLowerCase()==='n')callbacks.ledger();
  });
  window.addEventListener('keyup',ev=>{if(keys[ev.key.toLowerCase()]===held)held=''});
  window.addEventListener('blur',()=>{held=''});
  for(const button of document.querySelectorAll('[data-dir]')){
    button.onpointerdown=e=>{
      e.preventDefault();button.setPointerCapture(e.pointerId);press(button.dataset.dir);
    };
    button.onpointerup=button.onpointercancel=button.onlostpointercapture=()=>{
      if(held===button.dataset.dir)held='';
    };
    button.onclick=e=>{if(!e.detail){press(button.dataset.dir);held=''}};
  }
  return {s,reset,act,cancel,closest,interact,go,begin(){intro=0;s.mode='intro';s.zoom=0},
    redraw(){view.draw(s)}};
}
