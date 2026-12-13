// Skin only. Walk direction and timing stay with the verified replay.
import {catSprite} from './town/tabby.mjs';
const walker=document.getElementById('walker'),canvas=document.getElementById('robot');
const ctx=canvas.getContext('2d');
let tick;
function update(){
  clearTimeout(tick);
  const moving=walker.classList.contains('walking');
  const stride=moving?Math.sin(performance.now()*.018):0;
  const turn=moving?(parseFloat(walker.style.left)<50?.46:-.46):0;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(catSprite(moving?'walk':'greet',stride,turn),0,0);
  if(moving)tick=setTimeout(update,70);
}
new MutationObserver(update).observe(walker,{attributes:true,attributeFilter:['class']});
update();
