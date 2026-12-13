// The two 3D stations mount the same voxel sam as the street and room.
import {tabby} from './tabby.mjs';
export function buildSam(m,{look=0}={}){
  const first=m.points.length;
  m.group([0,0,0],[0,look],()=>{
    for(const {x,y,z,w,h,d,rgb,emissive} of tabby().cubes){
      const material=(emissive?'!':'')+rgb.toString(16).padStart(6,'0');
      m.box([x*1.13,(y+h*.5)*1.13,z*1.13],[2*w*1.13,h*1.13,2*d*1.13],material);
    }
  });
  // A warm diffuse key on the fur keeps the metal-stage shader off the coat.
  for(let i=first;i<m.points.length;i++){
    const p=m.points[i];
    if(p[9])continue;
    const f=.79+.17*p[4]+.13*p[5]-.12*p[3];
    p[6]*=f+.075;p[7]*=f;p[8]*=f+.012;p[9]=true;
  }
}
