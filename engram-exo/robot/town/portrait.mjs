// Local character turntable. It never opens a cold image or advances the replay.
import {bake,camera} from './blocks.mjs';
import {tabby,catSprite} from './tabby.mjs';
const $=id=>document.getElementById(id),portrait=$('portrait'),dialog=$('profile'),stage=$('turntable');
const thumb=portrait.querySelector('canvas').getContext('2d'),ctx=stage.getContext('2d');
thumb.drawImage(catSprite(),38,7,216,215,0,0,150,150);
// A separate moonlit backdrop frames the turntable, never the day/night clock.
const sky=document.createElement('canvas');
sky.width=stage.width;sky.height=stage.height;
function cherryNight(){
  const g=sky.getContext('2d');
  for(let i=1;i<145;i++){
    g.fillStyle=['#ffe6fb88','#ffb8ffaf','#8387e990'][i%3];
    g.fillRect((i*197)%800,(i*i*127)%623,i%4+1,i%2+1);
  }
  for(const sign of [1,-1]){
    g.save();
    if(sign<0){g.translate(800,0);g.scale(-1,1)}
    for(let i=0;i<22;i++){
      g.fillStyle=sign<0?'#190f38':'#211039';
      const x=i*12,y=(sign===1?34:94)-i*3+Math.floor(Math.sin(i/3)*12);
      g.fillRect(x,y,16,29-i);
      for(let j=1;j<5;j++){
        const u=x+(i*j*13)%71-34,v=y+(i*37+j*41)%83-44;
        g.fillStyle=['#663181','#a34da6','#542570','#da80c5','#6d3688'][(i*j+j)%5];
        g.fillRect(u,v,20-j*2,18-j*2);
        g.fillRect(u-5,v+4,30-j*2,9);
      }
    }
    for(let i=0;i<15;i++){
      const x=(i*77)%159,y=110+(i*i*37+sign*13)%510;
      g.fillStyle=i%2?'#f6bbee':'#cd77dc';g.fillRect(x,y,8,6);g.fillRect(x+4,y-3,6,5);
    }
    for(let i=0;i<6;i++){
      const x=i*30,y=425+((i+9)*73)%137;
      g.fillStyle='#210f3e9e';g.fillRect(x,y,32,770-y);
      g.fillRect(x-5,y-9,44,16);
      g.fillStyle='#fc91c372';g.fillRect(x+2,y+18,6,13);g.fillRect(x+18,y+18,6,13);
    }
    g.restore();
  }
  const glow=g.createLinearGradient(0,554,0,760);
  glow.addColorStop(0,'#38154500');glow.addColorStop(1,'#120e2d');
  g.fillStyle=glow;g.fillRect(0,554,800,206);
}
cherryNight();
let pose='greet',yaw=-.15,drag,tick,previous=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function render(){
  cancelAnimationFrame(tick);
  if(!dialog.open)return;
  const walking=pose==='walk'&&!reduced.matches;
  const stride=walking?Math.sin(performance.now()*.008):pose==='walk'?1:0;
  const unit=244,W=stage.width,H=stage.height;
  const cam=camera(yaw,.135,unit,W/2,H*.894,0,0);
  const {canvas}=bake(tabby(stride,pose),cam,W,H,false,null);
  ctx.clearRect(0,0,W,H);ctx.drawImage(sky,0,0);
  ctx.beginPath();ctx.ellipse(W/2,H*.886,unit*.915,unit*.139,0,0,Math.PI*2);
  ctx.strokeStyle='#ab93ff8a';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#0b091b99';ctx.fill();
  ctx.drawImage(canvas,0,0);
  if(walking)tick=requestAnimationFrame(animate);
}
function animate(now){
  if(now-previous<40){tick=requestAnimationFrame(animate);return}
  previous=now;render();
}

portrait.onclick=()=>{
  yaw=-.15;dialog.showModal();stage.focus({preventScroll:true});render();
};
dialog.addEventListener('close',()=>cancelAnimationFrame(tick));
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
for(const button of $('looks').children)button.onclick=()=>{
  pose=button.value;
  for(const b of $('looks').children)b.setAttribute('aria-pressed',String(b===button));
  render();
};
stage.onpointerdown=e=>{drag=[yaw,e.clientX];stage.setPointerCapture(e.pointerId)};
stage.onpointermove=e=>{
  if(!drag)return;
  yaw=drag[0]+(e.clientX-drag[1])*6/stage.clientWidth;
  cancelAnimationFrame(tick);tick=requestAnimationFrame(render);
};
stage.onlostpointercapture=stage.onpointercancel=stage.onpointerup=()=>{drag=null};
stage.onkeydown=e=>{
  if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
  e.preventDefault();yaw+=e.key==='ArrowLeft'?-.14:.14;render();
};
reduced.addEventListener('change',render);
