import {mesh,render} from '../mesh.mjs';
import {buildSam} from '../sam-model.mjs';

const {PI,sin,cos,min,max}=Math;
const cyan='!60ffed',gold='!ffce76',ink='102539',teal='247480',brass='cb8554',light='a9bbc1';
function scene(lamp,used,hasArchive){
  const m=mesh(),{disk,box,ball,group,glow,rod}=m;
  // Low sea wall, quay planks, bolts and the rail behind the reading station.
  disk([0,-.39,-.1],3.66,.44,'14273e',3.61,70);
  disk([0,-.194,-.1],3.64,.048,'36808e',3.64,70);
  disk([0,-.106,-.1],3.62,.15,ink,3.6,70);
  for(let i=-13;i<=13;i++){
    const z=i*.26,r=Math.sqrt(3.55**2-z*z);
    box([0,-.033,z-.1],[2*r,.063,.245],['3c5766','38525f','425968'][(i+15)%3]);
    for(const s of [-1,1])disk([s*(r-.08),.001,z-.1],.021,.004,'12233b',.021,7);
  }
  for(const s of [-1,1]){
    for(let i=0;i<6;i++){
      const a=i*.29-.38;
      const p=(angle,y)=>[s*3.27*cos(angle),y,-3.27*sin(angle)];
      const foot=p(a,.33);
      disk(foot,.067,.66,ink,.067,12);
      disk(p(a,.67),.086,.046,brass);
      if(i<5)rod(p(a,.62),p(a+.29,.62),.026,light);
    }
  }
  // Miniature lighthouse on a separate breakwater.
  group([2.49,-.44,-3.46],[],()=>{
    disk([0,.187,0],1.11,.44,ink,.91,9);
    disk([0,.414,0],.9,.095,'547186',.9,10);
    disk([0,.616,0],.544,.33,'213452');
    for(let i=0;i<5;i++)disk([0,.974+i*.412,0],.481-i*.047,.413,i%2?'da5c4e':'bbd0cf',.434-i*.047);
    for(let i=0;i<3;i++)box([0,.977+i*.821,.46-i*.094],[.093,.188,.028],i===1?gold:ink);
    disk([0,2.83,0],.33,.162,ink,.527);
    for(let i=0;i<12;i++){
      const a=i*PI/6;
      const point=a=>[.48*sin(a),3.101,.48*cos(a)];
      rod(point(a),point(a+PI/6),.016,light);
      rod(point(a),[.48*sin(a),2.89,.48*cos(a)],.014,light);
    }
    disk([0,3.201,0],.251,.526,gold);
    for(let i=0;i<6;i++)rod([.26*sin(i*PI/3),2.89,.26*cos(i*PI/3)],[.26*sin(i*PI/3),3.48,.26*cos(i*PI/3)],.026,ink);
    disk([0,3.57,0],.438,.292,'be4636',.045,20);
    disk([0,3.803,0],.023,.36,brass);
    glow([0,3.28,.254],1.09,'#ffad56',.8);
  });
  // Small waterfront library and annex.
  function home(x,z,size,face,wall){
    group([x,-.39,z],[0,face],()=>{
      disk([0,.192,0],1.29*size,.49,ink,1.16*size,8);
      box([0,.97*size,0],[1.45*size,1.55*size,1.28*size],wall);
      for(let j=0;j<9;j++){
        const f=1-j/10;
        box([0,(1.77+j*.094)*size,0],[(1.47*f+.3)*size,.102*size,(1.21*f+.38)*size],
          j%2?'253753':'345170');
      }
      box([-.38*size,2.391*size,-.38*size],[.2*size,.738*size,.242*size],ink);
      for(const h of [.76,1.36])for(const side of [-.442,0,.442]){
        const center=[side*size,h*size,.656*size];
        box(center,[.343*size,.465*size,.059],ink);
        for(let j=-1;j<=1;j+=2)box([center[0]+.072*j*size,center[1],center[2]+.032],[.117*size,.361*size,.031],gold);
        glow([center[0],center[1],center[2]+.05],.43*size,'#ff9d4a',.29);
      }
      for(let k=0;k<3;k++)box([.731*size,1.22*size,(k-1)*.37*size],[.018,.43*size,.148*size],gold);
    });
  }
  home(-3.35,-2.23,1.21,.49,'b76055');
  home(-2.06,-4.33,.81,.26,'45838e');
  for(const [x,z,h] of [[-2.09,-2.13,1.56],[-4.14,-1.88,1.8],[3.06,-2.48,1.38],[2.82,-2.07,1.14]]){
    disk([x,h*.22,z],.08,h*.7,brass);
    for(let j=0;j<3;j++)disk([x,h*(.46+j*.195),z],h*(.28-.048*j),h*.475,['115367','1d7377','37a497'][j],.014,9);
  }
  for(const s of [-1,1]){
    const x=2.52*s,z=.15;
    disk([x,.75,z],.046,1.5,ink,.037);
    disk([x,.18,z],.123,.33,ink,.092);
    disk([x,1.45,z],.139,.085,brass);
    disk([x,1.645,z],.083,.308,gold,.137,6);
    disk([x,1.851,z],.18,.116,teal,.037,6);
    glow([x,1.635,z+.07],.62,'#ff9a41',.53);
  }
  // A double rail of illuminated ceramic and the recessed five-position reader.
  disk([-.54,.021,.33],1.069,.057,'12263c',1.069,54);
  disk([-.54,.069,.33],.985,.043,teal,.994,54);
  disk([-.54,.105,.33],.956,.043,cyan,.956,54);
  disk([-.54,.129,.33],.924,.051,'284258',.924,54);
  disk([-.54,.162,.33],.756,.019,'192c3e',.755,48);
  for(let i=0;i<40;i++){
    const a=i*PI/20;
    group([-.54,.159,.33],[0,a],()=>box([0,0,.842],[.018,.009,i%5?.052:.104],i%5?'85acb7':cyan));
  }
  group([-.54,.183,.33],[0,.25],()=>buildSam(m,{look:.12}));
  group([1.202,0,.445],[0,-.22],()=>{
    disk([0,.072,0],.658,.144,ink,.622);
    disk([0,.178,0],.574,.078,teal,.511);
    disk([0,.43,0],.48,.488,'26425a',.403);
    for(let i=0;i<12;i++)group([0,.425,0],[0,i*PI/6],()=>box([0,0,.451],[.072,.279,.055],i%3?ink:cyan));
    disk([0,.679,0],.499,.146,ink,.689);
    disk([0,.765,0],.681,.04,hasArchive?cyan:brass,.681,46);
    disk([0,.828,0],.684,.091,'426277',.687,46);
    disk([0,.88,0],.527,.018,ink);
    disk([0,.896,0],.455,.022,hasArchive?cyan:brass);
    disk([0,.909,0],.416,.018,teal);
    if(lamp){
      disk([0,1.181,0],.306,.103,brass,.247);
      disk([0,1.435,0],.058,.52,brass);
      ball([0,1.701,0],[.193,.21,.193],'!ffecad');
      disk([0,1.921,0],.517,.522,'ff9d42',.285,32);
      disk([0,1.669,0],.519,.032,gold,.513,32);
      disk([0,2.19,0],.294,.036,brass);
      ball([0,2.241,0],[.053,.069,.053],gold);
      glow([0,1.637,.23],1.018,'#ff9228',.53);
    }else{
      group([0,1.555,0],[-.16,-.17,-.16],()=>{
        box([0,0,0],[.762,.995,.213],'ffe6aa',.038);
        for(const s of [-1,1])box([0,0,s*.13],[.825,1.045,.058],'c35036',.029);
        box([-.361,0,0],[.142,1.05,.317],'f28e42',.07);
        for(const y of [-.354,-.295,.295,.354])box([-.361,y,0],[.145,.025,.324],gold,.011);
        for(const x of [-.239,.345])box([x,0,.161],[.017,.884,.012],gold);
        for(const y of [-.441,.441])box([.052,y,.161],[.602,.016,.012],gold);
        group([.051,.03,.17],[0,0,PI/4],()=>{
          box([0,0,0],[.259,.259,.017],gold);
          box([0,0,.015],[.191,.191,.012],'c35036');
          box([0,0,.026],[.098,.098,.014],gold);
        });
        box([.13,-.53,0],[.117,.239,.022],teal);
      });
    }
    glow([0,1.016,.02],.69,'#13ffe8',.41);
  });
  group([.15,.155,1.846],[0,0,0],()=>{
    box([0,0,0],[2.592,.299,.48],ink,.107);
    for(let j=0;j<5;j++){
      const x=(j-2)*.462,lit=used.includes(j);
      box([x,.147,0],[.389,.097,.357],lit?teal:'31495d',.042);
      box([x,.2,.006],[.285,.04,.18],lit?cyan:hasArchive?'7593ab':'1f3342',.019);
      box([x,.023,.241],[.24,.037,.016],lit?cyan:'4f6778');
      if(lit)glow([x,.214,.035],.312,'#00eeda',.4);
    }
  });
  return m;
}

function dusk(ctx,w,h,yaw){
  // Draw the backdrop into a separate buffer, behind the model's depth-tested pixels.
  const bg=document.createElement('canvas');bg.width=w;bg.height=h;
  const g=bg.getContext('2d'),rand=n=>Math.abs(Math.sin(n*854.34+11)*827.43)%1;
  const sky=g.createLinearGradient(0,0,0,h);
  for(const [p,color] of [[0,'#04142c'],[.26,'#1b587c'],[.408,'#c88c91'],[.449,'#ffb878'],[.45,'#34819e'],[1,'#06162e']])sky.addColorStop(p,color);
  g.fillStyle=sky;g.fillRect(0,0,w,h);
  for(let j=0;j<96;j++){
    g.fillStyle='rgba(221,251,255,'+rand(j)*.81+')';
    const r=rand(j+9)*w*.002;
    g.fillRect(((rand(j+333)-yaw*.08)%1+1)%1*w,rand(j+88)*h*.36,r,r);
  }
  const x=w*.5+h*(.301-yaw*.22),y=h*.201;
  const flare=g.createRadialGradient(x,y,0,x,y,h*.34);
  flare.addColorStop(0,'#ffe9bf77');flare.addColorStop(1,'#ffe9bf00');
  g.fillStyle=flare;g.fillRect(0,0,w,h);
  g.fillStyle='#fff2d3';g.beginPath();g.arc(x,y,h*.057,0,2*PI);g.fill();
  for(let i=0;i<3;i++){
    g.fillStyle=['#415174','#263a59','#102c48'][i];
    g.beginPath();g.moveTo(0,h*.45);
    for(let j=0;j<=175;j++){
      const a=j*.12+yaw;
      g.lineTo(w*j/175,h*(.372+i*.032-.048*Math.abs(sin(a*.59+i)+.3*cos(a*2+i))+.009*rand(j)));
    }
    g.lineTo(w,h*.45);g.fill();
  }
  for(let i=0;i<164;i++){
    const f=rand(i+5);
    g.fillStyle=i%3?'#aeeaff55':'#ffbd7544';
    g.fillRect(w*rand(4*i),h*(.458+.52*f),w*.062*rand(i+51),1.7*f+.7);
  }
  ctx.drawImage(bg,0,0);
}

export function quay(canvas){
  let yaw=.05,tilt=.17,zoom=1,model,drag,frame,timer,last='';
  function draw(preview){
    if(!model||!canvas.clientWidth)return;
    const dpr=preview ? .72 : min(2,1620/canvas.clientWidth);
    canvas.width=Math.round(canvas.clientWidth*dpr);
    canvas.height=Math.round(canvas.clientHeight*dpr);
    render(canvas,model,{yaw,tilt,zoom,focus:1.314,span:4.44,sky:dusk});
  }
  function queue(fast=false){
    cancelAnimationFrame(frame);clearTimeout(timer);
    frame=requestAnimationFrame(()=>draw(fast));
    if(fast)timer=setTimeout(()=>queue(),145);
  }
  canvas.onpointerdown=e=>{
    drag=[e.clientX,e.clientY,yaw,tilt];
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(!drag)return;
    yaw=drag[2]+(drag[0]-e.clientX)*.009;
    if(e.pointerType==='mouse')tilt=max(.04,min(.77,drag[3]+(e.clientY-drag[1])*.005));
    queue(true);
  };
  canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=()=>{drag=null};
  canvas.onkeydown=e=>{
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();yaw+=e.key==='ArrowLeft'?-.19:.19;queue();
    }
  };
  new ResizeObserver(()=>queue()).observe(canvas);
  return {
    set(lamp,used,present){
      const key=[lamp,used.join(','),present].join('/');
      if(key!==last){model=scene(lamp,used,present);last=key;queue()}
    },
    reset(){yaw=.05;tilt=.17;zoom=1;queue()},
    zoom(factor){zoom=min(1.5,max(.65,zoom*factor));queue()}
  };
}
