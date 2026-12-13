// sam's orange-and-cream coat. One articulated voxel sculpture for the room,
// town, inspection stand and both memory comparison stages. Feet at y = 0.
import {blocks, camera, bake} from './blocks.mjs';
const fur='ffe5bd',ivory='fff3d5',tip='fffae8',warm='efbf8c',ginger='eb8a38',
  russet='c35c28',honey='ffa648',pink='ee8181',blush='ffad98',ink='38252c';
const pair=[-1,1],unit=.054;
export function tabby(stride=0,pose='greet'){
  const model=blocks();
  const box=(x,y,z,w,h,d,color)=>model.put(x*unit,y*unit,z*unit,w*unit,h*unit,d*unit,color);
  // Tail curves around the far hip with four painted bands.
  for(let j=0;j<11;j++){
    const x=[5,7,9,11,13,15,16,17,17,16,15][j];
    const y=[2,2,1,1,1,2,3,5,7,9,10][j];
    const z=[-6,-6,-6,-5,-5,-4,-3,-2,-1,0,.6][j];
    box(x,y+Math.max(stride,0)*j*.13,z,4.2,4.2,4.2,[ginger,ginger,ivory,ivory,ginger,ginger,ivory,ginger,ginger,ivory,tip][j]);
  }
  for(const s of pair){
    const t=stride*s,lift=Math.max(t,0)*2.1;
    box(s*5.6,lift,.4+t*2.8,6.44,5.5,7.3,warm);
    box(s*5.6,lift,3.6+t*2.8,6.68,3.3,5.2,ivory);
    for(const n of [-1,0,1])box(s*5.6+n*2.08,lift+.16,6.3+t*2.8,1.97,2.33,1.55,tip);
  }
  const bounce=Math.abs(stride)*.67;
  const B=(x,y,z,w,h,d,col)=>box(x,y+bounce,z,w,h,d,col);
  // Body tapers into a fluffy bib with a pale belly.
  for(const [y,h,w,d,c] of [[3,2,18,12,warm],[5,4,22,15,fur],[9,4,23,15.6,fur],
    [13,3,21,15,fur],[16,3,19,14,ivory],[19,3,17,13,warm],[22,2,15,12,ivory]]){
    B(0,y,-.65,w,h,d,c);
    B(0,y,d*.5-1.2,w*.66,h,3,ivory);
    for(const s of pair){
      B(s*(w*.5-.23),y+.15,-1.33,.7,h*.77,d*.47,y%2?ginger:honey);
      B(s*(w*.5-1.88),y,-d*.5,3.86,h,2.52,ginger);
    }
  }
  for(const s of pair){
    B(s*9.42,7.1,6.83,3.26,2.67,1.25,honey);
    B(s*8.48,7.65,6.9,2.43,1.52,1.1,ginger);
    B(s*10.25,11.6,6.65,2.64,1.9,1.22,ginger);
    B(s*6.6,14.91,7,2.7,5.77,2.14,tip);
    B(s*4.1,13.56,7.18,2.77,7.17,2.43,tip);
  }
  B(0,12.33,7.53,5.8,7.96,2.17,tip);
  B(0,20.37,0,17.9,1.61,14.2,'24546b');
  B(0,19.17,9.08,3.76,2.49,1.16,'134056');
  B(0,19.6,9.8,2.62,1.5,.37,'!65fff8');
  // Broad stepped cheeks, muzzle, crown and triangular ears with a recessed pink centre.
  const head=(x,y,z,w,h,d,col)=>B(x,y,z+.68,w,h,d,col);
  head(0,21.55,0,16,1.9,13.7,'ebc59d');
  head(0,23.4,0,21.8,2.11,16,ivory);
  head(0,25.48,0,25.6,5.94,17.4,fur);
  head(0,31.4,0,23.8,3.96,16.93,fur);
  head(0,35.32,0,20.22,2.25,15.91,fur);
  head(0,37.54,0,15.68,1.2,12.83,fur);
  for(const s of pair){
    for(let n=0;n<7;n++){
      const width=8.9-n*1.16,x=s*(7.5+n*.54),y=34.23+n*1.6;
      head(x,y,-.12,width,1.66,6.02,n===6?ginger:honey);
      head(x,y,2.48,width-.36,1.66,1.29,ivory);
      if(n<6)head(x,y,3.13,width-1.92,1.635,.27,n>3?'cf6f74':pink);
    }
    head(s*10.5,26.08,7.9,5.39,4.16,2,ivory);
    head(s*12.27,27.13,7.91,2.88,2.33,2.22,fur);
    head(s*8.72,27.7,8.8,6.26,1.13,.68,honey);
    head(s*10.86,29.32,8.83,3.94,1.49,.66,ginger);
    head(s*11.03,31.07,8.51,1.82,1.3,.55,honey);
    head(s*11.43,31.07,0,1.4,2,15.72,ginger);
    head(s*12.49,27.33,0,1.01,1.9,15.72,honey);
    head(s*3.61,35.04,8.12,1.49,2.54,.86,ginger);
    head(s*3.03,34.15,8.46,1.06,1.54,.6,honey);
    head(s*5.72,33.66,8.54,1.31,1.78,.63,honey);
    head(s*4.34,37.1,0,1.87,1.81,13.56,ginger);
    head(s*5.13,29.83,-8.42,4.18,6.59,1.04,ginger);
    head(s*3.74,27.88,-8.36,2.34,3.73,1.09,honey);
    // Almond eyes. Dark upper lids, olive irises and two catchlights.
    head(s*4.62,28.86,8.94,4.96,3.29,.85,ink);
    head(s*4.99,31.51,8.94,4.95,1.02,1.06,ink);
    head(s*7.36,31.36,8.98,1.34,1.21,.68,ink);
    head(s*4.69,29.05,9.44,4.19,2.63,.48,'!94b930');
    head(s*4.71,28.81,9.51,3.53,.93,.47,'!d4e663');
    head(s*4.76,29.35,9.79,1.28,2.85,.42,'!202018');
    head(s*4.75-.68,30.91,10.11,1.05,1.05,.29,'!ffffff');
    head(s*4.72+.84,29.2,10.16,.54,.47,.2,'!fffaba');
    head(s*2.87,24.36,8.84,5.68,3.71,2.45,tip);
    head(s*6.88,26.06,9.38,2.04,.77,.36,blush);
    head(s*2.81,25.51,10.11,1.72,.46,.28,ink);
    head(s*1.41,25.07,10.11,1.45,.56,.32,ink);
    head(s*.56,25.54,10.16,.73,.53,.32,ink);
    for(let j=0;j<3;j++){
      head(s*(4.27+.72*j),26.26+(j%2)*.57,10.14,.29,.32,.37,'925141');
      for(let k=0;k<4;k++)
        head(s*(8.12+2.36*k),26.83+j*.51+(j-1.02)*k*.49,10.24,2.42,.228,.25,'!fff5d7');
    }
  }
  head(0,35.55,.55,2.46,3.34,15.23,ginger);
  head(0,34.27,8.32,2,2.67,1,ginger);
  head(0,33.3,8.57,.95,1.37,.66,honey);
  head(0,23.07,8.49,6.19,1.82,2.27,ivory);
  head(0,25.5,10.23,.43,1.83,.33,ink);
  head(0,27.03,10.37,1.53,.77,.73,'bf625f');
  head(0,27.61,10.32,2.88,.91,.99,pink);
  head(-.5,27.97,10.93,.74,.34,.22,'!ffc4b6');
  // Narrow raised centre digit, folded outer toes and orange markings on each wrist.
  for(const s of pair){
    if(pose==='greet'){
      B(s*10.65,13.82,7.45,4.42,5.16,4.6,warm);
      B(s*11.45,15.73,9.81,4.35,6.89,4.38,fur);
      B(s*11.51,17.82,10.02,4.58,1.46,4.61,ginger);
      B(s*12.32,20.39,11.03,4.57,4.23,4.36,ivory);
      B(s*12.81,23.51,11.93,1.87,6.81,3.11,ivory);
      B(s*12.81,30.26,11.97,1.4,.69,2.52,ivory);
      for(const j of [-1,1])B(s*(12.44+j*1.63),22.3,12.49,1.42,2.73,2.89,fur);
      B(s*10.04,21.13,12.75,1.24,2.97,2.73,ivory);
    }else{
      const carry=pose==='carry', forward=carry?3:-s*stride*3;
      B(s*10.06,13,3.61+forward,4.24,6,4.81,fur);
      B(s*10.54,11.69,4.44+forward,4.42,1.92,4.62,ginger);
      B(s*(carry?8.55:10.63),8.37,5.31+forward,4.62,3.95,4.94,ivory);
    }
  }
  if(pose==='carry'){
    B(0,5.45,11.34,14.34,10.34,6.94,'bc6032');
    B(0,6.04,11.76,13.39,9.85,6.42,'f8a341');
    B(0,5.56,11.74,2.18,10.43,6.81,'fff0ba');
    B(0,12.52,11.64,14.67,.93,7.04,'ffe9a8');
  }
  return model;
}

// High-resolution, cached views for the walking pieces. A pose never changes a replay position.
const cache=new Map();
export function catSprite(pose='greet',stride=0,turn=0){
  const y=Math.round(turn*6),t=Math.round(stride*4),key=pose+'/'+y+'/'+t;
  if(!cache.has(key)){
    const model=tabby(t/4,pose);
    const cam=camera(y/6,.125,107,146,276,0,0);
    const frame=bake(model,cam,292,310,false,null).canvas;
    if(cache.size>=64)cache.delete(cache.keys().next().value);
    cache.set(key,frame);
  }
  return cache.get(key);
}
export function paintCat(ctx,x,y,height,turn,stride,pose){
  const cat=catSprite(pose,stride,turn),scale=height/260;
  ctx.drawImage(cat,x-146*scale,y-276*scale,292*scale,310*scale);
}
