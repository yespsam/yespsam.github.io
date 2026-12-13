// Orthographic block renderer. Cache the landscape, not the moving replay.
// Only visible faces enter the depth buffer. No GPU, runtime library or texture downloads.
const {min,max,ceil,floor,abs,sin,cos}=Math;
export function blocks(){
  const cubes=[],lights=[];
  // (x,z) centre, y at the underside. "!" materials emit light, "*" are windows.
  function put(x,y,z,w,h,d,material){
    const kind=material[0];
    cubes.push({x,y,z,w:w*.5,h,d:d*.5,rgb:parseInt(material.slice(-6),16),
      emissive:kind==='!',window:kind==='*'});
  }
  function lamp(x,y,z,r,color='#ffb343',strength=.52){lights.push({x,y,z,r,color,strength})}
  return {cubes,lights,put,lamp};
}

export function camera(yaw,tilt,unit,cx,cy,x=8,z=6.55){
  const a=cos(yaw),b=sin(yaw),c=cos(tilt),s=sin(tilt);
  function point(X,Y,Z){
    const dx=X-x,dz=Z-z,q=dx*b+dz*a;
    return [cx+unit*(dx*a-dz*b),cy+unit*(q*s-c*Y),q*c+s*Y];
  }
  return {a,b,c,s,unit,cx,cy,x,z,point};
}

// Scan a parallelogram at pixel centres. Traverse one front-facing side on each axis.
function faces(cubes,W,H,project,dir,depth,colors){
  const xs=[0,0,0,0],ys=[0,0,0,0];
  function quad(p,u,v,mat){
    const X=p[0],Y=p[1],a=u[0],b=u[1],c=v[0],d=v[1],det=a*d-b*c;
    if(abs(det)<1e-7)return;
    xs[0]=X;xs[1]=X+a;xs[2]=X+a+c;xs[3]=X+c;
    ys[0]=Y;ys[1]=Y+b;ys[2]=Y+b+d;ys[3]=Y+d;
    const start=max(0,ceil(min(...ys))),end=min(H,ceil(max(...ys)));
    const dx=(d*u[2]-b*v[2])/det,dy=(a*v[2]-c*u[2])/det;
    for(let y=start;y<end;y++){
      let left=W,right=0;
      for(let i=0,j=3;i<4;j=i++){
        if((ys[i]>y)===(ys[j]>y))continue;
        const x=xs[i]+(xs[j]-xs[i])*(y-ys[i])/(ys[j]-ys[i]);
        left=min(x,left);right=max(x,right);
      }
      const lo=max(0,ceil(left)),hi=min(W,ceil(right));
      let t=p[2]+dx*(lo-X)+dy*(y-Y);
      for(let i=y*W+lo,stop=y*W+hi;i<stop;i++,t+=dx){
        if(t<depth[i]-.000015)continue;
        depth[i]=t;
        if(colors)colors[i]=mat;
      }
    }
  }
  const [nx,nz]=dir;
  const zero=project(0,0,0);
  const axis=(x,y,z)=>project(x,y,z).map((v,i)=>v-zero[i]);
  const U=axis(-2*nx,0,0),V=axis(0,-1,0),D=axis(0,0,-2*nz);
  for(const {x,y,z,w,h,d,rgb,emissive,window} of cubes){
    const p=project(x+w*nx,y+h,z+d*nz);
    const u=[U[0]*w,U[1]*w,U[2]*w],v=[V[0]*h,V[1]*h,V[2]*h],f=[D[0]*d,D[1]*d,D[2]*d];
    if(p[0]+abs(u[0])+abs(f[0])<0||p[0]-abs(u[0])-abs(f[0])>=W)continue;
    const id=rgb|(emissive?1<<27:window?1<<28:0);
    quad(p,u,f,id);
    quad(p,v,f,id|((nx>0?1:2)<<24));
    quad(p,u,v,id|((nz>0?3:4)<<24));
  }
}

const S=40,N=40*S;
// Sun above the left shore. Cache a light-space height field for all camera positions.
export function sunlight(scene){
  const depth=new Float32Array(N*N).fill(-10);
  faces(scene.cubes,N,N,(x,y,z)=>[(x+.73*y+12)*S,(z-.38*y+13)*S,y],[-1,1],depth);
  // Distance to the first solid block at the waterline, in horizontal eighths.
  const n=320,shore=new Uint16Array(n*n).fill(1000);
  for(const {x,y,z,w,h,d} of scene.cubes){
    if(y>-.4||y+h<-.84)continue;
    const lo=max(0,floor((x-w+12)*8)),hi=min(n,ceil((x+w+12)*8));
    for(let j=max(0,floor((z-d+13)*8));j<min(n,ceil((z+d+13)*8));j++)
      shore.fill(0,j*n+lo,j*n+hi);
  }
  for(let k=n;k<shore.length;k++)shore[k]=min(shore[k],shore[k-1]+1,shore[k-n]+1);
  for(let k=shore.length-n-1;k>=0;k--)shore[k]=min(shore[k],shore[k+1]+1,shore[k+n]+1);
  return {depth,shore};
}
function hash(a,b){
  let v=Math.imul(a,184953973)^Math.imul(b,124324121);
  v=Math.imul(v^(v>>>14),0x45d9f3b);
  return (v^(v>>>16))&255;
}
export function bake(scene,cam,W,H,night,shadow,preview=false){
  const sunMap=shadow?.depth;
  const {point,unit,cx,cy,a,b,c,s}=cam;
  const canvas=document.createElement('canvas');
  canvas.width=W;canvas.height=H;
  const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(W,H),out=pixels.data;
  const depth=new Float32Array(W*H).fill(-100), ink=new Uint32Array(W*H);
  faces(scene.cubes,W,H,point,[b>=0?1:-1,a>=0?1:-1],depth,ink);
  const radius=max(2,Math.round(.09*unit)), R=radius*W,sea=-.84;
  const sides=[1,.75,1,.89,.68];
  const sparks=[];
  for(let j=0,i=0;j<H;j++){
    const Y=(j-cy)/unit;
    for(let x=0;x<W;x++,i++){
      const X=(x-cx)/unit,id=ink[i],t=depth[i];
      if(!id&&!shadow)continue;
      const y=id?s*t-c*Y:sea, q=id?c*t+s*Y:(Y+c*sea)/s;
      const u=cam.x+a*X+b*q,v=cam.z-b*X+a*q;
      let r,g,B;
      const side=(id>>>24)&7;
      const emit=id&(1<<27),win=(id&(1<<28))&&night;
      // Pixel grain is attached to each face, so a camera move doesn't change materials.
      const grain=hash(floor((side===1||side===2?v:u)*10+.0001),floor((side?y:v)*10+.0001));
      let sun=1;
      if(shadow&&!emit&&!win){
        const U=floor((u+.73*y+12)*S),V=floor((v-.38*y+13)*S);
        if(U>1&&U<N-2&&V>1&&V<N-2){
          const k=V*N+U,limit=y+(side?.115:.047);
          sun-=.25*((sunMap[k-1]>limit)+(sunMap[k+1]>limit)+(sunMap[k-N]>limit)+(sunMap[k+N]>limit));
        }
      }
      if(!id){
        // Turquoise shelf and progressively deeper, blue water beyond the sand.
        const P=floor(u*3),Q=floor(v*3), noise=hash(P,Q)/255;
        const col=floor((u+12)*8),row=floor((v+13)*8);
        const dist=col>0&&row>0&&col<320&&row<320?shadow.shore[row*320+col]:40;
        const shallow=max(0,1-dist*.056),lit=.57+.43*sun;
        const ripple=(noise-.5)*10+((grain-127)*.021)+(hash(P>>2,Q>>2)-128)*.057;
        const foam=dist<2?36+noise*85:dist<5&&noise>.73?45:0;
        r=(9+shallow*25+ripple+foam)*lit;
        g=(106+shallow*104+ripple+foam*.69)*lit;
        B=(169+shallow*53+ripple*.5+foam*.47)*lit;
        if(night){r=r*.32;g=g*.29;B=B*.46}
        if((x%14===0)&&(j%7===0)&&hash(x,j)>249)sparks.push([x,j,hash(j,x)]);
      }else{
        const light=sides[side],texture=(grain-124)*.00046;
        let ao=1;
        if(!preview&&x>radius&&x<W-radius&&j>radius&&j<H-radius){
          const margin=.14;
          const edges=(depth[i+radius]>t+margin)+(depth[i-radius]>t+margin)+
            (depth[i+R]>t+margin)+(depth[i-R]>t+margin);
          const near=(depth[i+1]>t+.06)+(depth[i-1]>t+.06)+(depth[i+W]>t+.06)+(depth[i-W]>t+.06);
          ao-=.052*edges+.074*near;
        }
        const f=(light+texture)*ao;
        r=(id>>16)&255;g=(id>>8)&255;B=id&255;
        if(emit||win){
          if(win){r=255;g=184+(id%47);B=90}
          r*=.79+.25*light;g*=.77+.26*light;B*=light;
        }else if(night){
          r=r*f*(.28+.17*sun)+4;g=g*f*(.34+.19*sun)+9;B=B*f*(.65+.20*sun)+24;
        }else{
          r=r*f*(.59+.46*sun)+3;g=g*f*(.71+.3*sun)+4;B=B*f*(.83+.12*sun)+10;
        }
      }
      if(shadow){
        const mist=max(0,min(.43,(-q-6)*.045));
        r+=mist*((night?25:143)-r);g+=mist*((night?44:213)-g);B+=mist*((night?99:242)-B);
      }
      const p=i*4;
      out[p]=r;out[p+1]=g;out[p+2]=B;out[p+3]=255;
    }
  }
  ctx.putImageData(pixels,0,0);
  if(night&&shadow){
    ctx.globalCompositeOperation='lighter';
    for(const {x,y,z,r,color,strength} of scene.lights){
      const [px,py,d]=point(x,y,z),rad=unit*r;
      if(px<0||py<0||px>=W||py>=H||depth[(py|0)*W+(px|0)]>d+r*.36)continue;
      const bloom=ctx.createRadialGradient(px,py,0,px,py,rad);
      bloom.addColorStop(0,color);bloom.addColorStop(.26,color+'68');bloom.addColorStop(1,color+'00');
      ctx.fillStyle=bloom;ctx.globalAlpha=strength;ctx.fillRect(px-rad,py-rad,rad*2,rad*2);
    }
  }
  return {canvas,sparks,depth};
}
