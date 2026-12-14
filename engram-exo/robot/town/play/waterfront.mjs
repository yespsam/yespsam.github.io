// This private scene belongs only to the playable town. The archive uses its own mesh.
import {blocks} from '../blocks.mjs';
import {size} from './economy.mjs';

export const dock=[5.38,12.64],markets=[[4.07,3.77],[12.17,3.75],[3.85,7.78],[12.04,7.8]];
export function scenery(scene,w){
  const occupied=w.plot.some(c=>c.length);
  if(!occupied&&!w.stalls.some(Boolean)&&!w.lanterns)return scene;
  const addition=blocks(),p=addition.put;
  // Swap the empty decorative kiosk on the west pier for the player's garden.
  const old=occupied?scene.cubes.filter(c=>!(Math.abs(c.x-5.46)<.8&&c.z>=12.7&&c.z<13.2&&c.y>0)):scene.cubes;
  if(occupied){
    const [x,z]=dock;
    p(x,.08,z,2.12,.13,2.12,'a55e38');
    w.plot.forEach((c,i)=>{
      const a=x+(i%size-2.5)*.332,b=z+(Math.floor(i/size)-2.5)*.332;
      p(a,.21,b,.331,.093,.331,i%2?'82c64a':'95d35b');
      c.forEach((n,j)=>{
        const y=.304+j*.335;
        p(a,y,b,.329,.329,.329,['d7894d','9caecb','68ba4c','*3ecbda','ed5940','!fff379'][n]);
        if(n===5){
          for(const h of [0,.286])p(a,y+h,b,.34,.04,.34,'ea9f37');
          addition.lamp(a,y+.19,b,.67);
        }
      });
    });
  }
  w.stalls.forEach((level,i)=>{
    if(!level)return;
    const [x,z]=markets[i],tint=['e95537','277ea0','4fab67','9258c6'][i];
    p(x,.03,z,1.51,.52,.74,'b4743d');p(x,.56,z,1.59,.08,.83,'ffcb6a');
    for(const d of [-1,1])p(x+d*.63,.63,z,.086,.7,.09,'6a422f');
    for(let j=-3;j<=3;j++){
      const col=j%2?tint:'fff4ce';
      p(x+j*.22,1.32,z,.22,.15,.96,col);
      p(x+j*.22,1.18,z+.45,.22,.14,.084,col);
      p(x+j*.16,.64,z+.19,.156,.15,.18,['ff8a45','68e1e7','ee6c90','826eef'][i]);
    }
    if(level>=2){
      p(x,1.48,z,.92,.29,.12,'24536a');
      for(let k=0;k<level;k++)p(x+(k-(level-1)/2)*.23,1.55,z+.08,.12,.13,.05,'!ffdc74');
    }
    if(level===3)for(const d of [-1,1]){
      p(x+d*.66,.936,z+.4,.19,.25,.19,'!ffcd66');
      addition.lamp(x+d*.66,1.04,z+.4,.87);
    }
  });
  if(w.lanterns)for(const [x,z] of [[8,7.42],[8,11.75]]){
    for(const d of [-1,1])p(x+d*2.65,.05,z,.083,2.35,.083,'843a30');
    for(let k=-12;k<=12;k++){
      const a=x+k*.21,y=1.97+.003*k*k;
      p(a,y,z,.22,.035,.035,'6e4933');
      if(k%3===0){
        const tint=['ff667b','ffe37c','51ffde'][(k+12)/3%3];
        p(a,y-.266,z,.162,.266,.14,'!'+tint);
        addition.lamp(a,y-.165,z,.67,'#'+tint);
      }
    }
  }
  return {cubes:old.concat(addition.cubes),lights:scene.lights.concat(addition.lights)};
}
