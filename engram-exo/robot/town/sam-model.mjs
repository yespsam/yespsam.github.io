import {mesh,render} from './mesh.mjs';

const ceramic='e2f2f4',pearl='aecbd9',steel='54718a',rubber='142336',glass='091c30';
const glowBlue='!65fff8',gold='f9a454',seam='223d56';


// sam's standing origin is the ground between the boots. The visor faces +Z.
export function buildSam(m,{stride=0,look=.26,reach=true,small=false}={}){
  const {box,disk,group,ball,rod,glow}=m;
  const sideDisc=(x,y,z,r,h,col)=>group([x,y,z],[0,0,Math.PI/2],()=>disk([0,0,0],r,h,col,r,small?12:30));
  const n=small?1:3;
  for(const s of [-1,1]){
    group([s*.235,0,s*stride*.135],[0,s*.12],()=>{
      const lift=Math.max(0,s*stride*.09);
      box([0,.075+lift,.035],[.405,.143,.575],rubber,.068,n);
      box([0,.18+lift,.046],[.414,.23,.57],pearl,.108,n);
      box([0,.205+lift,.094],[.417,.202,.49],ceramic,.089,n);
      box([0,.13+lift,.325],[.203,.029,.018],glowBlue,.007,1);
      disk([0,.37,0],.125,.22,seam);
      disk([0,.41,0],.138,.048,steel);
      disk([0,.524,0],.152,.18,pearl,.174);
      sideDisc(s*.143,.49,0,.09,.068,steel);
      sideDisc(s*.174,.49,0,.049,.014,glowBlue);
    });
  }
  group([0,Math.abs(stride)*.035,0],[],()=>{
    box([0,.624,0],[.788,.396,.58],seam,.175,n);
    box([0,.85,-.29],[.624,.73,.481],rubber,.111,n);
    box([0,.89,-.414],[.617,.68,.295],pearl,.119,n);
    for(let j=0;j<3;j++)box([0,.754+j*.112,-.561],[.398,.048,.021],seam,.01,1);
    box([0,.978,0],[.95,.806,.729],ceramic,.254,n);
    disk([0,1.371,0],.29,.155,seam);
    box([0,.973,.338],[.672,.387,.127],steel,.063,n);
    box([0,.978,.38],[.614,.331,.099],glass,.049,n);
    box([0,.98,.423],[.367,.057,.025],glowBlue,.012,1);
    glow([0,.98,.44],.288,'#04cfcf',.37);
    box([0,.716,.325],[.3,.033,.024],seam,.011,1);
    for(const s of [-1,1]){
      const raise=reach&&s===1;
      group([s*.458,1.178,0],[-s*stride*.47,0,s*(raise?.55:.18)],()=>{
        sideDisc(s*.08,0,0,.158,.18,rubber);
        sideDisc(s*.157,0,0,.106,.047,steel);
        box([s*.093,-.165,0],[.27,.38,.343],ceramic,.12,n);
        sideDisc(s*.225,-.154,0,.073,.02,seam);
        sideDisc(s*.236,-.154,0,.042,.011,gold);
        ball([s*.084,-.355,0],[.122,.113,.124],rubber,12);
        group([s*.084,-.36,0],[raise?-1.24:-.21,0,raise?1:0],()=>{
          disk([0,-.135,0],.146,.23,pearl,.117,16);
          disk([0,-.156,0],.15,.125,ceramic,.142,16);
          disk([0,-.249,0],.137,.062,seam,.147,16);
          disk([0,-.252,0],.14,.015,glowBlue,.146,16);
          box([0,-.334,0],[.18,.16,.23],steel,.06,n);
          for(let i=-1;i<=1;i++)box([0,-.412,i*.073],[.138,.108,.058],rubber,.025,1);
          box([-s*.095,-.36,.066],[.073,.11,.088],seam,.026,1);
        });
      });
    }
    group([0,1.954,.019],[.044,look,reach?-.061:0],()=>{
      box([0,0,-.03],[1.411,1.091,1.1],pearl,.38,n+1);
      box([0,.02,.007],[1.415,1.079,1.073],ceramic,.371,n+1);
      box([0,.01,.283],[1.313,.91,.665],seam,.307,n+1);
      box([0,.012,.331],[1.288,.877,.626],glass,.306,n+1);
      box([0,.03,.392],[1.225,.771,.565],'051527',.279,n+1);
      for(const s of [-1,1]){
        sideDisc(s*.665,0,-.039,.289,.149,seam);
        sideDisc(s*.744,0,-.039,.238,.056,pearl);
        sideDisc(s*.775,0,-.039,.171,.024,rubber);
        sideDisc(s*.789,0,-.039,.129,.017,glowBlue);
        sideDisc(s*.803,0,-.039,.095,.02,steel);
        const x=.237*s;
        box([x,.054,.68],[.109,.244,.052],glowBlue,.025,n);
        glow([x,.054,.71],.25,'#02eeee',.45);
        box([s*.475,-.077,.64],[.067,.029,.023],'!ffbb7c',.011,1);
      }
      for(let i=-3;i<3;i++){
        const lip=j=>[j*.034,-.177+.0048*j*j,.679];
        rod(lip(i),lip(i+1),.012,glowBlue);
      }
      box([-.125,.285,.657],[.448,.02,.017],'487ba0',.008,1);
      box([.16,.285,.657],[.053,.02,.017],'487ba0',.008,1);
      group([-.345,.518,-.066],[0,0,.22],()=>{
        disk([0,.023,0],.084,.085,seam,.069,14);
        disk([0,.16,0],.027,.23,steel,.025,12);
        ball([0,.275,0],[.084,.084,.084],glowBlue,14);
        glow([0,.275,0],.325,'#30e9ff',.6);
      });
    });
  });
}

// Keep playback inexpensive. Rasterize a pose once and reuse it for matching steps.
const poses=new Map();
export function townSam(ctx,x,y,height,turn,stride){
  const pose=Math.round(stride*2)/2,heading=Math.round(turn*2)/2;
  const key=heading+':'+pose;
  if(!poses.has(key)){
    const canvas=document.createElement('canvas'),model=mesh();
    canvas.width=canvas.height=210;
    buildSam(model,{look:0,reach:false,small:true,stride:pose});
    render(canvas,model,{yaw:-heading*.83,tilt:.186,focus:1.392,span:2.86,backdrop:false});
    poses.set(key,canvas);
  }
  ctx.drawImage(poses.get(key),x-height*.556,y-height*1.065,height*1.112,height*1.112);
}
