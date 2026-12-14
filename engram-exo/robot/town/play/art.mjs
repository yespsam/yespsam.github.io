import {blocks,bake,camera} from '../blocks.mjs';
import {mesh,render} from '../mesh.mjs';
import {buildSam} from '../sam-model.mjs';
import {paintCat} from '../tabby.mjs';

export const colors=['0ca99b','ef6347','6961db','efac29','e45e85','3280d5','9757c6'];
const sprites=new Map();
const dark='27314b',white='fff3d4',oak='a66142',shadow='613f3c',honey='f0ad5b';
export function portrait(canvas){
  const cat=mesh();
  buildSam(cat,{look:-.14});
  render(canvas,cat,{tilt:.08,span:3.24,focus:1.39,backdrop:false});
}
function person(color,step,turn){
  const scene=blocks(),p=scene.put,c=colors[color],skin=['fbc593','e7a378','fdcea0','cd8964'][color%4];
  const hair=color===4?'78352e':color===5?'503633':'47303b';
  for(const s of [-1,1]){
    const z=step*s*.104;
    p(.102*s,.05,z,.163,.26,.191,dark);
    p(.102*s,0,z+.026,.174,.115,.257,'573342');
    p(.102*s,.05,z+.137,.167,.05,.037,white);
    p(.233*s,.285,-z,.125,.246,.183,c);
    p(.233*s,.237,-z,.113,.103,.147,skin);
    p(.267*s,.75,0,.106,.135,.11,skin);
  }
  p(0,.22,0,.38,.369,.26,c);
  p(0,.226,0,.393,.046,.28,'24435b');
  p(0,.347,.139,.043,.19,.023,white);
  p(0,.581,0,.25,.118,.222,skin);
  p(0,.532,0,.432,.11,.318,color===3?'db5744':'ffcf61');
  p(.115,.422,.163,.092,.169,.057,color===3?'db5744':'ffcf61');
  p(0,.28,-.146,.398,.333,.183,'673d39');
  p(0,.34,-.224,.33,.24,.065,honey);
  for(const s of [-1,1])p(.145*s,.275,.132,.034,.255,.042,shadow);
  p(0,.625,0,.52,.456,.435,skin);
  p(0,.71,-.13,.553,.39,.26,hair);
  for(const s of [-1,1]){
    p(s*.12,.767,.225,.043,.085,.024,'252039');
    p(s*.166,.734,.222,.069,.024,.02,'ed816d');
    p(s*.25,.859,.094,.071,.19,.269,hair);
  }
  p(0,.7,.222,.059,.022,.016,'9d4b42');
  for(let i=-2;i<=2;i++)p(i*.098,.964-(i+2)%3*.029,.199,.102,.15,.103,hair);
  p(0,1.048,0,.625,.106,.573,c);
  p(0,1.154,-.032,.544,.105,.459,c);
  p(0,1.256,-.032,.197,.045,.189,white);
  p(0,1.05,.314,.565,.043,.167,c);
  p(.117,1.08,.291,.099,.075,.027,white);
  return bake(scene,camera(turn,.175,136,100,191,0,0),200,210,false,null).canvas;
}
export function actor(ctx,color,x,y,height,turn=-1,step=0){
  const stride=Math.round(step*2),key=[color,turn,stride].join(':');
  if(!sprites.has(key))sprites.set(key,person(color,stride/2,turn*.36));
  const k=height/176;
  ctx.drawImage(sprites.get(key),x-100*k,y-191*k,200*k,210*k);
}
function prop(p,id,x,y,z,scale=1){
  const b=(a,h,d,w,l,r,ink)=>p(x+a*scale,y+h*scale,z+d*scale,w*scale,l*scale,r*scale,ink);
  if(id===0){
    b(0,0,0,.42,.47,.41,'3998cf');b(0,.41,0,.45,.079,.45,white);
    b(0,.49,0,.34,.012,.34,'754538');b(0,.15,.21,.2,.16,.02,white);
    b(.34,.134,0,.065,.26,.08,'55bae5');
    for(const h of [.128,.366])b(.274,h,0,.18,.06,.08,'55bae5');
  }else if(id===1){
    b(0,0,0,.45,.08,.43,oak);b(0,.06,0,.09,.45,.09,'d87e2a');
    b(0,.377,0,.648,.13,.605,'ff9e33');b(0,.5,0,.567,.19,.529,'ffcf60');
    b(0,.68,0,.44,.085,.42,white);
  }else if(id===2){
    b(0,0,0,.37,.34,.39,'d96436');b(0,.27,0,.44,.106,.44,'ffa862');
    b(0,.37,0,.095,.45,.08,'328653');
    for(let i=0;i<4;i++)b((i%2-.5)*.24,.392+i*.071,0,.225,.162,.23,['409649','8dbb3d','4dbc67','a6df61'][i]);
    b(.03,.8,0,.18,.17,.18,'ff7395');
  }else{
    for(let k=0;k<3;k++){
      b(.033*k,.148*k,0,.585,.149,.43,['6c5fba','ab84ec','7048ae'][k]);
      b(.033*k,.148*k+.031,.022,.549,.083,.409,white);
    }
  }
}
export function icon(id){
  const cvs=document.createElement('canvas');
  cvs.width=cvs.height=80;
  const g=cvs.getContext('2d'),scene=blocks();
  prop(scene.put,id,0,0,0);
  g.drawImage(bake(scene,camera(-.45,.26,77,39,65,0,0),80,80,false,null).canvas,0,0);
  return cvs;
}
export function interior(canvas,id,w,coat){
  const box=blocks(),p=box.put;
  const trim=['b54638','275e86','38896c','465486','b74374','3679aa','9662b5','207e86','a45a32'][id];
  const plank=['bd7651','d8905d','e6a76d','cb8556'];
  const changed=w.marks[id]>0;
  p(0,-.27,0,7.7,.26,4.85,shadow);
  for(let j=0;j<15;j++)p((j-7)*.51,-.049,0,.502,.127,4.8,plank[(j*7)%4]);
  if(id!==8){
    p(0,0,-2.28,7.62,3.29,.22,trim);
    for(let s of [-1,1]){
      p(s*3.67,0,-.57,.217,3.05,3.5,trim);
      p(s*3.67,3.05,-.57,.27,.124,3.54,honey);
      p(s*3.67,0,1.15,.278,3.2,.21,oak);
    }
    p(0,3.26,-2.27,7.63,.12,.255,honey);
    p(0,.56,-2.11,2.87,2.41,.13,'ffe5a7');
    p(0,.693,-2,2.65,2.15,.147,'7fe1f1');
    p(0,.708,-1.916,2.62,.71,.04,'229cc7');
    p(.67,2,-1.885,.436,.46,.016,'fff7bc');
    for(const s of [-1,1]){
      p(s*.746,.631,-1.879,.081,2.34,.072,white);
      p(s*1.43,.6,-1.866,.28,2.5,.223,changed?'ffdc64':'c5f6dc');
    }
    p(0,1.7,-1.85,2.91,.086,.133,white);
    p(0,.58,-1.837,3.37,.12,.39,honey);
  }else{
    for(let i=-3;i<=3;i++){
      p(i,0,-1.96,.13,1.27,.17,oak);
      p(i,1.29,-1.96,.27,.37,.27,changed?'ffe58b':white);
    }
    p(0,.73,-1.96,6.8,.125,.17,honey);
  }
  // Local furniture and a lasting change tied to the player's action.
  const shelf=(x,kind)=>{
    const y=kind===3?3:2;
    for(let k=0;k<y;k++){
      p(x,.23+k*.77,-1.58,1.52,.097,.691,shadow);
      if(kind===3){
        for(let j=0;j<7;j++)p(x+(j-3)*.186,.327+k*.77,-1.55,.152,.4+((j*3+k)%4)*.08,.374,
          ['56b9ab','ffbd4b','ac84bb','e55342','ff9a74'][(j+k)%5]);
      }else for(const s of [-1,1])prop(p,kind,x+s*.31,.329+k*.77,-1.56,.76);
    }
    for(const s of [-1,1])p(x+s*.73,0,-1.58,.125,y*.77+.341,.65,oak);
    p(x,y*.77+.23,-1.58,1.58,.106,.74,honey);
  };
  shelf(-2.55,[0,3,2,3,2,3,0,3,2][id]);
  if([2,3,6].includes(id))shelf(2.55,id===2?2:3);
  else{
    p(2.59,.12,-1.35,1.43,.79,.777,oak);
    p(2.59,.9,-1.35,1.55,.123,.86,honey);
    prop(p,id%3,2.55,1.031,-1.35,1.17);
  }
  p(-.38,.081,.36,4.16,.033,2.28,white);
  p(-.38,.12,.36,3.96,.033,2.05,trim);
  p(2.27,.59,.845,2.63,.132,1.08,honey);
  for(const x of [1.17,3.38])for(const z of [.5,1.18])p(x,.06,z,.16,.58,.16,oak);
  const items=w.items.map((loc,i)=>loc===id?i:-1).filter(i=>i>=0);
  items.forEach((n,i)=>prop(p,n,2.22+(i-(items.length-1)/2)*.6,.733,.886,.94));
  if(changed){
    for(let k=-3;k<=3;k++){
      const col=k%2?'fff291':'ff9257';
      p(k*.52,2.43+Math.abs(k)*.094,-1.351,.289,.3,.162,col);
    }
    prop(p,[0,1,2,3,2,1,3,1,2][id],-.28,.1,-1.378,1.16);
  }
  const view=camera(-.13,.36,109,480,328,0,0);
  const g=canvas.getContext('2d');
  g.clearRect(0,0,960,480);
  g.drawImage(bake(box,view,960,480,false,null).canvas,0,0);
  const people=[[-1.41,.75,coat,179],[.12,1.09,-1,110]];
  if(id>=4&&id<=6)people.push([.67,-.64,id,151]);
  for(const [x,z,person,h] of people.reverse()){
    const [a,b]=view.point(x,.17,z);
    g.beginPath();g.ellipse(a,b,h*.32,h*.095,0,0,Math.PI*2);g.fillStyle='#1a1d4080';g.fill();
    if(person===-1)paintCat(g,a,b,h,.22,0,w.habit===2?'carry':'greet');
    else actor(g,person,a,b,h,x<0?-1:1);
  }
}
