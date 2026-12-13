// Original scenery in the coordinate system of life.mjs. Building footprints sit
// beside the recorded streets. Nothing in the simulation reads these models.
import {blocks} from './blocks.mjs';

export const sites=[
  [1.38,1,3.48],[14.45,.82,5.37],[.18,5.96,2.35],[15.82,6.2,3.55],
  [.53,9.14,3.04],[15.62,9.85,2.98],[7.94,.56,3.66],[8,12.72,1.38],[9.58,5.6,4.28]
];
const wood='8f543e',oak='c98549',trunk='654035',dark='324059',navy='183452',snow='ffefc9',
  brass='f4ab3e',tile='374561',stone='a4a7a4',sand='fed480',glass='*58c3d6',trim='f7fff1';
const leaves=['478543','599a43','7bbd45','92d14d'];
const pines=['196251','248454','3aab5f','70c458'];
const blossom=['cb4f75','ed7094','ff95ae','ffb9bb'];
const roofColors=[
  ['9c3632','cd4633','ef5f3a','ff8650'],['22667a','17879a','24a6ac','51c9bb'],
  ['923f57','bc5064','ed7881','ff927b'],['344777','425ca0','557dc2','729cd7'],
  ['573778','764ca5','9968c4','c889d6']
];
const {abs,min,floor}=Math;
const both=[-1,1];
export function townBlocks(){
  const scene=blocks(),{put:P,lamp:L}=scene;
  let seed=2321527; // Decorative variation only, independent of the two lives.
  const roll=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const pick=colors=>colors[floor(roll()*colors.length)];
  function field(x,y,z,w,d,n=8){
    for(let i=0;i<n;i++){
      const u=x+w*(roll()-.5),v=z+d*(roll()-.5);
      P(u,y,v,.052,.13,.046,'37854d');
      P(u,y+.12,v,.13,.085,.12,pick(['fff2b6','ffe04f','ff707d','fff6cf','f783d5']));
    }
  }
  function pine(x,y,z,f){
    P(x,y,z,.27*f,1.57*f,.27*f,trunk);
    for(let j=0;j<4;j++){
      const r=(1.31-j*.267)*f;
      P(x,y+(.48+j*.42)*f,z,r,.47*f,r,pines[j]);
      P(x,y+(.52+j*.42)*f,z,r*1.25,.33*f,r*.53,pines[j]);
      P(x,y+(.52+j*.42)*f,z,r*.53,.33*f,r*1.25,pines[j]);
    }
    P(x,y+2.17*f,z,.21*f,.25*f,.21*f,'8ed451');
  }
  function tree(x,y,z,f,colors=leaves){
    P(x,y,z,.33*f,1.54*f,.32*f,trunk);
    for(const d of both)P(x+d*.28*f,y+.76*f,z,.32*f,.37*f,.25*f,wood);
    for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++){
      if(u*u+v*v>6)continue;
      const h=(abs(u)+abs(v)<2?3:2)+(roll()>.52?1:0);
      const a=x+.327*f*u,b=z+.327*f*v;
      P(a,y+(.83+.13*floor(roll()*3))*f,b,.33*f,(h-.31)*.32*f,.33*f,pick(colors.slice(0,2)));
      P(a,y+(.84+(h-.55)*.32)*f,b,.33*f,.38*f,.33*f,pick(colors.slice(1)));
    }
  }
  function hedge(x,z,w,d){
    P(x,.055,z,w,.32,d,'317650');
    for(let i=0;i<w/.28;i++)P(x-w/2+.14+i*.28,.364,z,.274,.092,d,pick(leaves.slice(1)));
  }
  function rail(x,y,z,n,along=false){
    for(let i=0;i<n;i++)P(x+(along?0:i*.46),y,z+(along?i*.46:0),.112,.49,.112,'c88044');
    for(const t of [.11,.34])P(x+(along?0:(n-1)*.23),y+t,z+(along?(n-1)*.23:0),
      along?.075:n*.46-.35,.096,along?n*.46-.35:.075,'ffc27b');
  }
  function lamp(x,z,h=1.26){
    P(x,.05,z,.23,.2,.23,tile);
    P(x,.21,z,.1,h-.24,.1,navy);
    P(x,h-.04,z,.32,.09,.32,dark);
    P(x,h+.05,z,.225,.32,.225,'!ffe193');
    P(x,h+.36,z,.36,.1,.36,navy);
    P(x,h+.45,z,.15,.12,.15,brass);L(x,h+.18,z,1.21);
    L(x,.12,z,.82,'#ff942e',.6);
  }

  // Each coastline row ends at a different block, with a lower strand below it.
  const widths=[[-.5,3,6,10.5,13,16],[-1,4,5,11,12,16.5],[-1,16.5],
    [-1,17],[-1,17],[-.5,16.5],[0,16.5],[0,16],[-1,16.5],[-1.5,17],
    [-1.5,17.5],[-1.5,17.5],[-1.5,17.5],[-1.5,18],[-1.5,17.5],[-1.5,17.5],
    [-1,17],[-1,17],[-1,17],[-1,17],[-1,17],[-1,17.5],[-1,17],
    [-1,17],[-.5,16.5],[0,16],[0,16],[.5,15.5],[2,6.5,7,10,11,14]];
  for(const [j,row] of widths.entries()){
    const z=-1.25+j*.5;
    for(let k=0;k<row.length;k+=2){
      const a=row[k],b=row[k+1];
      for(let x=a+.25;x<b;x+=.5){
        const edge= x-a<.5||b-x<.5||j<2||j>25;
        if(edge){
          P(x,-.88,z,.502,.79,.502,pick(['91644c','a87046','72645b','c39561']));
          P(x,-.22,z,.503,.22,.504,pick(['66a743','84b746','97c14a']));
          if(roll()<.56)P(x,-.7,z,1,.24,1,pick(['b0946b','ba9361','76868a']));
          P(x,-.95,z,1+floor(roll()*3)*.5,.38,1+floor(roll()*3)*.5,'ebbd74');
        }else P(x,-.88,z,.502,.88,.502,pick(['84c550','87ca53','8bc655','95ce52','80bf4c']));
      }
    }
  }
  function islet(x,z,r,h){
    for(let k=0;k<4;k++){
      const f=(1-.168*k)*r;
      P(x,-.88,z,f*2,.45+h*k*.26,f*1.28,k?'686e64':sand);
      P(x,-.47+h*k*.26,z,f*2,.18,f*1.28,k===3?'85bf40':'629947');
    }
    if(h>.32){
      pine(x,-.3+h*.78,z,h>.5?1.19:.8);
      if(h>1)pine(x+r*.43,-.39+h*.78,z+.21,.64);
      if(h>.5)pine(x-r*.54,-.46+h*.53,z+.12,.86);
    }
  }
  for(const row of [[-5.8,-5.8,2.1,1.3],[1,-8.1,1.3,.44],[11,-9,2.3,2],[21,-3,1.58,1.35],
    [22,4.7,1.1,.4],[-6.4,6.38,1.75,1.49],[-7,12.8,.89,.1],[19.5,18,1.49,1.92],[-4,19,1.51,.4]])islet(...row);
  for(let j=0;j<70;j++){
    const x=roll()*28-6,z=roll()*24-5,r=.25+roll()*.55;
    if(x>-3.6&&x<19&&z>-2.6&&z<16.9)continue;
    P(x,-.86,z,r,.11+roll()*.43,r*.78,pick(['58727c','6a8791','75959d','f3c078']));
  }

  // Streets meet at exactly the nine logged stops. Sidewalks are outside the lanes.
  for(const x of [2,8,14])P(x,.001,7,1.53,.06,9.51,'d9ae72');
  for(const z of [3,7,11])P(8,.001,z,13.5,.06,1.53,'deb678');
  for(let z=2.375;z<11.75;z+=.25)for(let x=1.375;x<14.75;x+=.25){
    const dx=min(...[2,8,14].map(v=>abs(v-x))), dz=min(...[3,7,11].map(v=>abs(v-z)));
    if(min(dx,dz)>.75)continue;
    const edge=min(dx,dz)>.5;
    const mat=edge?pick(['fff0c7','e5d7af','ebd6aa']):pick(['edbe85','f1cc88','ebc489','f7d593','ebbc7d']);
    P(x,.06,z,edge?.236:.248,edge?.046:.012,edge?.236:.248,mat);
  }
  P(8,.073,7,1.86,.05,1.86,'bc824e');
  P(8,.124,7,1.63,.018,1.63,'ffe1a3');
  P(8,.143,7,1.19,.018,1.19,'7abad0');
  for(const q of both){
    P(8+q*.92,.02,7,.42,.29,.41,stone);
    P(8+q*.92,.3,7,.39,.07,.39,trim);
    P(8,.02,7+q*.92,.42,.29,.41,stone);
    P(8,.3,7+q*.92,.39,.07,.39,trim);
  }

  function panes(x,y,z,n,frame=wood){
    P(x,y,z,.59,.74,.13,frame);
    P(x,y+.072,z+n*.04,.49,.58,.12,glass);
    P(x,y+.06,z+n*.121,.052,.65,.05,frame);
    P(x,y+.37,z+n*.125,.49,.04,.055,frame);
    P(x,y,z+n*.06,.74,.09,.28,snow);
    L(x,y+.33,z+n*.18,.93);
  }
  function roof(x,y,z,w,d,pattern,count=6){
    const pal=roofColors[pattern],step=w/(2*count+1);
    for(let i=0;i<count;i++){
      const width=(count-i)*step;
      const base=y+i*.18;
      if(i<count-1)P(x,base,z,2*width,.181,d-.52,snow);
      for(const side of both){
        const X=x+side*width;
        P(X,base-.04,z,step+.008,.26,d,pal[i%2?1:0]);
        const len=d/9;
        for(let j=0;j<9;j++)
          P(X,base+.175,z-d/2+(j+.5)*len,step+.004,.064,len,pick(pal.slice(1)));
        for(const front of both)P(X,base-.12,z+front*(d/2-.04),step+.012,.115,.109,wood);
      }
    }
    P(x,y+count*.18-.075,z,step+.05,.272,d+.14,pal[1]);
    P(x,y+count*.18+.18,z,step+.07,.06,d+.09,pal[3]);
  }
  function cottage(i,color,w,d,height){
    const [x,z]=sites[i],pal=roofColors[color];
    P(x,.018,z,w+.33,.21,d+.27,'989081');
    P(x,.216,z,w,height,d,pick([snow,'ffe1af','ffeaba']));
    for(const s of both){
      const X=x+s*w*.5;
      P(x,.27,z+s*d/2,w,.14,.13,wood);
      for(const f of both){
        P(X,.19,z+f*d/2,.15,height+.05,.16,wood);
        panes(x+s*w*.302,.59,z+f*d/2,f);
        P(X,.49,z+f*d*.199,.105,.84,.52,wood);
        P(X+s*.04,.57,z+f*d*.199,.12,.67,.417,glass);
        P(X+s*.1,.89,z+f*d*.199,.05,.05,.47,snow);
        L(X+s*.12,.82,z+f*d*.199,.82);
      }
      const Z=z+s*d/2;
      P(x,.18,Z,.64,1.18,.14,trunk);
      P(x,.2,Z+s*.021,.49,1.08,.15,pal[1]);
      P(x,.84,Z+s*.055,.335,.29,.15,glass);
      P(x+.14,.63,Z+s*.128,.079,.079,.084,brass);
      P(x,.035,Z+s*.23,.84,.184,.46,'c4b59b');
      P(x,1.31,Z+s*.13,.88,.14,.42,pal[0]);
    }
    roof(x,.22+height,z,w+.61,d+.68,color);
    if(i!==0){
      P(x+.7,1.6,z-.3,.41,1.16,.42,'af5d47');P(x+.7,2.71,z-.3,.54,.15,.53,'dc8654');
      P(x+.7,2.86,z-.3,.31,.02,.31,navy);
    }
  }
  cottage(0,0,2.68,1.77,1.51);
  const [cx,cz]=sites[0];
  for(let n=-5;n<=5;n++){
    const col=n%2?trim:'f95135';
    P(cx+.24*n,1.5,cz+1.22,.241,.12,.81,col);
    P(cx+.24*n,1.32,cz+1.59,.241,.21,.1,col);
  }
  // Porcelain cup above the cafe.
  P(cx,2.96,cz,.93,.091,.85,snow);
  P(cx,3.04,cz,.64,.45,.61,trim);
  P(cx,3.49,cz,.56,.014,.49,'653526');
  for(const y of [3.12,3.37])P(cx+.42,y,cz,.22,.09,.123,trim);
  P(cx+.5,3.12,cz,.1,.31,.123,trim);
  cottage(4,2,2.17,1.55,1.48);
  cottage(5,3,2.12,1.53,1.53);
  cottage(6,4,2.58,1.93,1.95);
  function flag(x,y,z){
    P(x,y,z,.06,1.03,.06,snow);
    P(x+.37,y+.49,z,.7,.46,.08,'f45842');
    P(x+.79,y+.4,z,.23,.43,.08,'ff7741');
    P(x+.38,y+.61,z,.18,.18,.092,trim);
  }
  flag(7.94,3.5,.56);

  // Stepped octagonal light station, lantern room and gallery.
  const [lx,lz]=sites[1];
  function oct(x,y,z,w,h,col){
    P(x,y,z,w,h,w*.63,col);P(x,y,z,w*.63,h,w,col);P(x,y,z,w*.86,h,w*.86,col);
  }
  oct(lx,0,lz,2.69,.32,'938d84');
  for(let k=0;k<5;k++){
    const w=2.07-.191*k;
    oct(lx,.32+k*.635,lz,w,.639,k%2?'ee4932':trim);
    for(const n of both){
      P(lx,.46+k*.635,lz+n*w*.5,.21,.33,.05,navy);
      P(lx+n*w*.5,.5+k*.635,lz,.05,.28,.22,navy);
    }
  }
  oct(lx,3.49,lz,2.12,.2,navy);
  for(const s of both)for(const t of [-.72,-.37,0,.37,.72]){
    P(lx+s*.83,3.68,lz+t,.046,.33,.045,dark);
    P(lx+t,3.68,lz+s*.83,.046,.33,.045,dark);
  }
  for(const n of both){
    P(lx+n*.83,3.99,lz,.054,.055,1.71,navy);
    P(lx,3.99,lz+n*.83,1.71,.055,.054,navy);
  }
  oct(lx,3.69,lz,1,.89,'!ffe376');
  for(const n of both)for(const m of both)P(lx+n*.51,3.66,lz+m*.51,.106,1,.106,navy);
  for(let k=0;k<4;k++)oct(lx,4.54+k*.135,lz,1.82-.377*k,.14,k?'ef4c30':'a63730');
  P(lx,5.06,lz,.088,.58,.088,dark);P(lx,5.6,lz,.16,.13,.16,'!fff5b9');
  L(lx,4.4,lz,2.55,'#ffb131',.93);

  // A framed glasshouse with raised beds. Small vents leave the planting visible.
  const [gx,gz]=sites[2];
  P(gx,0,gz,2.24,.26,2.78,'628c79');
  for(let k=-2;k<=2;k++){
    P(gx+k*.391,1.89-abs(k)*.23,gz,.386,.14,2.8,k%2?'6cdcca':'91efcf');
    P(gx+k*.391,1.78-abs(k)*.23,gz,.39,.155,2.85,'278f91');
    for(const j of [-1,0,1]){
      P(gx+k*.39,1.88-abs(k)*.23,gz+j*1.38,.4,.22,.095,trim);
      if(j)P(gx+k*.39,.26,gz+j*1.32,.339,1.55-abs(k)*.23,.069,'*51c5bd');
    }
  }
  for(const n of both){
    for(let i=-3;i<=3;i++){
      P(gx+n*.94,.21,gz+i*.44,.099,1.16,.39,'*47baac');
      P(gx+n*.98,.21,gz+i*.44+.21,.09,1.19,.064,trim);
    }
    P(gx+n,.24,gz,.14,.19,2.94,'216664');
    P(gx+n*.65,.26,gz+1.41,.078,1.27,.078,trim);
    P(gx,.21,gz+n*1.42,.61,1,.104,'277169');
    L(gx,.97,gz+n*1.43,1.4,'#68ffc3',.6);
  }
  P(gx,2.07,gz,.15,.42,.13,'216a4e');
  P(gx-.21,2.26,gz,.36,.18,.26,'65af31');P(gx+.23,2.38,gz,.41,.19,.24,'a2db31');

  const [rx,rz]=sites[3];
  P(rx,0,rz,2.41,.29,2.64,stone);
  P(rx,.28,rz,2.09,1.59,2.29,'6c6f9a');
  for(const s of both)for(const j of [-1,0,1]){
    panes(rx+j*.66,.43,rz+s*1.16,s,navy);
    P(rx+s*1.06,.43,rz+j*.74,.14,1.21,.53,'*485d87');
    P(rx+s*1.15,.45,rz+j*.74,.11,.73,.47,'986147');
    for(let k=0;k<5;k++)P(rx+s*1.22,.63,rz+j*.74+(k-2)*.09,.058,.23+roll()*.21,.073,
      pick(['ff9b59','e8bf58','f47e65','6bbac9',snow]));
    for(const f of both)P(rx+j*.74+f*.34,.28,rz+s*1.24,.135,1.63,.16,snow);
    L(rx+s*1.28,1.3,rz+j*.74,.99);
  }
  P(rx,1.85,rz,2.61,.19,2.81,'526389');
  roof(rx,2,rz,2.65,2.89,3,4);
  for(const s of both)for(let k=0;k<4;k++){
    P(rx+s*(.095+.18*k),2.87+.072*k,rz,.192,.36,1,'fff0c9');
    P(rx+s*(.095+.18*k),2.85+.072*k,rz,.192,.11,1.12,'984434');
  }

  // The central clock has a face on all four sides.
  const [tx,tz]=sites[8];
  P(tx,.03,tz,1.59,.32,1.6,stone);
  P(tx,.35,tz,1.21,1.9,1.21,'dc985b');
  for(const n of both){
    for(const s of both)P(tx+n*.56,.37,tz+s*.56,.18,1.83,.18,'a15a3b');
    for(let j=0;j<3;j++){
      P(tx+n*.612,.49+j*.52,tz,.073,.32,.208,navy);
      P(tx,.49+j*.52,tz+n*.612,.208,.32,.073,navy);
    }
  }
  P(tx,2,tz,1.65,.17,1.65,wood);
  P(tx,2.16,tz,1.4,1.24,1.4,'773f32');
  for(const n of both){
    for(const [w,h] of [[1.02,.63],[.84,.84],[.63,1.02]]){
      P(tx+n*.71,2.78-h/2,tz,.07,h,w,'!fff2c0');
      P(tx,2.78-h/2,tz+n*.71,w,h,.07,'!fff2c0');
    }
    L(tx+n*.801,2.76,tz,1.05);L(tx,2.76,tz+n*.801,1.05);
  }
  for(let i=0;i<5;i++)P(tx,3.4+i*.195,tz,1.91-i*.35,.204,1.91-i*.35,roofColors[1][i%3]);
  P(tx,4.35,tz,.12,.38,.12,brass);P(tx,4.66,tz,.23,.23,.23,'!ffcc4c');

  // The port: timber pontoons, moored boats and the turquoise charging pad.
  for(let j=0;j<64;j++){
    const x=.125+.25*j;
    P(x,-.64,12.76,.244,.72,1.57,pick(['a06141','b47444','ce9457','d99652']));
  }
  for(const x of [4,12]){
    for(let i=0;i<11;i++)P(x,-.32,13.53+i*.25,1.63,.35-i*.016,.238,pick(['be7843','dc965b','d7985b']));
    for(const s of both)for(let i=0;i<4;i++){
      P(x+s*.79,-.92,13.35+i*.88,.209,1.23,.23,wood);
      P(x+s*.79,.27,13.35+i*.88,.234,.11,.25,snow);
    }
  }
  const [hx,hz]=sites[7];
  oct(hx,.08,hz,2.41,.22,navy);oct(hx,.29,hz,2.12,.097,'!68f6ff');
  oct(hx,.39,hz,1.93,.16,'4b93a0');oct(hx,.55,hz,1.61,.11,'bce0de');oct(hx,.66,hz,1.21,.051,'20657a');
  for(const dir of both){
    P(hx+dir*.92,.4,hz+.42,.24,.91,.28,navy);
    P(hx+dir*.92,1.27,hz+.42,.25,.17,.28,'!84fffa');
  }
  for(const [x,z] of [[.08,.16],[.01,0],[-.08,-.16]])P(hx+x,.706,hz+z,.19,.038,.2,'!caffff');
  L(hx,.96,hz,1.72,'#36f3ff',.94);
  function vessel(x,z,col){
    for(const d of both){
      P(x+d*.48,-.59,z,.11,.26,1.68,col);
      P(x+d*.39,-.61,z+.99,.12,.23,.41,col);
      P(x+d*.28,-.64,z+1.23,.12,.23,.26,col);
    }
    P(x,-.86,z,.95,.39,1.82,wood);P(x,-.64,z+.89,.75,.18,.52,oak);
    P(x,-.88,z+1.11,.51,.42,.59,col);
    P(x,-.66,z-.88,.95,.38,.12,col);
    P(x,-.49,z,.12,2.39,.12,trunk);
    for(let j=0;j<7;j++){
      const width=1.19-.16*j;
      P(x+width*.49,-.08+j*.269,z,width,.27,.105,j===1?col:trim);
      if(j<5)P(x-.45+.065*j,-.08+j*.256,z+.18,.78-j*.124,.262,.09,trim);
    }
    P(x+.195,1.77,z,.59,.28,.1,col);
  }
  vessel(2.41,14.96,'ef6238');vessel(13.58,14.88,'337ca7');
  vessel(-3.49,9.68,'e84d31');vessel(19.15,4.43,'efb038');
  for(let j=0;j<23;j++)P(.74+j*.66,.083,13.45,.17,.21,.17,'543638');

  // Four distinct gardens in the spaces between streets.
  for(const x of [5,11])for(const z of [5,9]){
    P(x,.01,z,4.31,.157,2.34,'97826a');
    P(x,.16,z,4.28,.109,2.32,'83be47');
  }
  for(const x of [3.87,4.92,6]){
    P(x,.28,5,.89,.13,1.97,'764b35');
    for(let i=0;i<5;i++)for(const n of both){
      const h=.11+roll()*.31;
      P(x+n*.18,.41,4.23+i*.37,.251,h,.28,pick(['c4c833','f7c643','f2de55','96ce48']));
      P(x+n*.18,.41+h,4.24+i*.37,.15,.095,.17,pick(['ffc737','fff99b']));
    }
  }
  rail(3.13,.28,6.03,9);rail(3.13,.28,4,9);
  // Terraced pool, stepping stones, water lilies and a small wooden crossing.
  for(const [x,z,w,d] of [[5,9,3.39,1.54],[5.38,8.88,2.06,2],[4.4,9,1.02,1.92]]){
    P(x,.279,z,w+.13,.063,d+.1,'e9dea8');P(x,.34,z,w,.049,d,'34bec2');
  }
  for(let k=0;k<9;k++)P(5.24,.34,8+k*.25,.69,.138+.052*min(k,8-k),.231,oak);
  for(const x of [4.91,5.57])for(const z of [8.2,9.83])P(x,.36,z,.119,.42,.12,trunk);
  for(const [x,z] of [[4.58,9.48],[4.1,8.83],[6.26,8.71],[6.04,9.29]]){
    P(x,.388,z,.31,.05,.29,'469940');P(x,.433,z,.16,.11,.153,'ffa0bc');
  }
  tree(3.76,.28,8.7,.96,blossom);tree(6.54,.28,9.63,.84);
  hedge(12.11,4.01,1.89,.37);field(11.74,.28,5.5,2.23,.8,20);
  pine(12.14,.28,4.81,1.16);pine(12.94,.28,5.65,.74);
  tree(9.88,.28,9,.94);tree(12.59,.28,8.63,1.07,blossom);
  field(11.02,.28,9.67,2.7,.46,22);
  function bench(x,z){
    P(x,.56,z,1.19,.11,.37,oak);
    P(x,.73,z-.21,1.19,.226,.09,'c37941');
    for(const n of both)P(x+n*.43,.28,z-.07,.11,.37,.23,navy);
  }
  bench(11.29,8.37);bench(11.42,5.94);
  // Windmill overlooking the island. Its blades are stepped in voxel space.
  P(4.59,0,.51,2.25,.3,2.16,'68a64c');
  for(let i=0;i<4;i++)P(4.59,.3+.49*i,.51,1.51-.118*i,.50,1.48-.098*i,i%2?'fee2a9':snow);
  roof(4.59,2.22,.51,1.82,1.61,0,4);
  P(4.59,1.97,1.39,.35,.36,.69,trunk);
  for(const n of both)for(const m of both)for(let j=1;j<9;j++){
    const X=4.59+n*.139*j,Y=2.04+m*.139*j;
    P(X,Y,1.72,.2,.205,.11,wood);
    if(j>2)P(X-.14*m,Y+.09*n,1.71,.249,.24,.11,'fff6cd');
  }
  P(4.59,2.04,1.85,.32,.3,.19,'f0b436');
  // Back ridge, flower beds, residents and market.
  for(const [x,z,f] of [[10.12,.26,1.34],[11.36,.95,1.16],[12.46,.29,.85],[11.89,-.64,1.07],
    [5.79,.26,.87],[16.14,3.35,1.18],[.38,3.77,.87],[16.36,11.53,.87],
    [2.74,12,.84],[3.27,8.02,.8],[6.54,4.52,.57],[13.47,12.25,.77]]){
    pine(x,0,z,f);
  }
  tree(6.22,0,1.01,1.05,blossom);tree(15.31,0,4,.79);
  tree(13.12,.01,1.41,.75);tree(.23,0,11.33,.71);
  for(const x of [2,5.32,10.9,13.02]){
    field(x,.04,1.92,1.38,.63,9);field(x,.08,11.92,1.38,.29,6);
  }
  for(const x of [5.46,10.47]){
    const col=x<8?'ee6645':'279baa';
    P(x,.099,12.71,1.45,.51,.79,oak);
    for(const n of both)P(x+n*.59,.11,12.71,.09,1.23,.1,trunk);
    for(let i=-3;i<=3;i++){
      P(x+i*.222,1.21,12.71,.221,.138,.87,i%2?col:snow);
      P(x+i*.222,1.08,13.141,.221,.16,.095,i%2?col:snow);
      P(x+i*.18,.626,12.95,.17,.19,.189,pick(['ff5d35','ffcf42','ade635']));
    }
  }
  for(const [x,z] of [[3,2.13],[6.88,2.14],[12.99,2.11],[2.91,6],[8.93,6.17],[13,6],
    [1.11,7.91],[7.14,7.91],[14.92,7.91],[3.05,10.15],[8.87,10.17],[12.98,10.12],
    [1.13,12.63],[6.52,12.68],[9.44,12.68],[14.83,12.69]])lamp(x,z);
  for(const [x,z,col] of [[1.04,10.71,'e5668d'],[15,10.83,'4688d2'],[8.98,2.29,'ac68bd']]){
    for(const n of both)P(x+n*.098,.011,z,.146,.23,.15,navy);
    P(x,.214,z,.371,.364,.252,col);
    P(x,.53,z,.46,.39,.41,'ffbd85');
    for(const n of both)P(x+n*.119,.68,z+.208,.068,.079,.024,navy);
    P(x,.89,z,.59,.124,.56,col);P(x,.989,z,.4,.162,.39,col);
  }
  return scene;
}
