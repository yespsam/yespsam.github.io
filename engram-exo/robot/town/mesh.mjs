// Local triangle renderer. Works on phones and headless browsers without a WebGL context.
// Y up. Mutations are confined to building a scene, never to the recorded choices.
const {sin,cos,max,min,PI,hypot}=Math, tau=2*PI;
const unit=v=>{const len=hypot(...v)||1;return v.map(x=>x/len)};
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const basis=[[1,0,0],[0,1,0],[0,0,1]];
const plus=([x,y,z],[a,b,c])=>[x+a,y+b,z+c];
function transform([a,b,c],[x,y,z]){
  return [0,1,2].map(i=>a[i]*x+b[i]*y+c[i]*z);
}
function axes([a=0,b=0,c=0]){
  return basis.map(([x,y,z])=>{
    [y,z]=[y*cos(a)-z*sin(a),y*sin(a)+z*cos(a)];
    [x,z]=[x*cos(b)+z*sin(b),z*cos(b)-x*sin(b)];
    return [x*cos(c)-y*sin(c),y*cos(c)+x*sin(c),z];
  });
}

export function mesh(){
  let origin=[0,0,0],frame=basis;
  const points=[],faces=[],lights=[];
  const at=xyz=>plus(origin,transform(frame,xyz));
  function group(center,rotation,build){
    const o=origin,f=frame;
    origin=at(center);
    frame=(Array.isArray(rotation[0])?rotation:axes(rotation)).map(a=>transform(f,a));
    build();
    origin=o;frame=f;
  }
  const materials=new Map();
  function paint(color){
    if(!materials.has(color)){
      const rgb=parseInt(color.slice(-6),16);
      materials.set(color,[rgb>>16,(rgb>>8)&255,rgb&255,color[0]==='!']);
    }
    return materials.get(color);
  }
  function patch(u,v,vertex,color){
    const m=paint(color);
    for(let j=0;j<=v;j++)for(let i=0;i<=u;i++){
      const [p,n]=vertex(i,j);
      points.push([...at(p),...transform(frame,n),...m]);
      if(i&&j){
        const d=points.length-1,b=d-u-1;
        faces.push(b-1,b,d,d,d-1,b-1);
      }
    }
  }
  function box(center,dimensions,color,fillet=0,steps=2){
    const h=dimensions.map(x=>x*.5);
    const r=min(fillet,...h)*.9999;
    const coords=h.map(s=>{
      if(!r)return [-s,s];
      const t=Array.from({length:steps+1},(_,i)=>s-r+i*r/steps);
      return [...t.map(x=>-x).reverse(),...t];
    });
    for(let k=0;k<3;k++)for(const sign of [-1,1]){
      const a=(k+1)%3,b=(k+2)%3;
      patch(coords[a].length-1,coords[b].length-1,(i,j)=>{
        const p=[0,0,0];p[a]=coords[a][i];p[b]=coords[b][j];p[k]=h[k]*sign;
        const corner=p.map((x,t)=>min(h[t]-r,max(r-h[t],x)));
        const n=r?unit(p.map((x,t)=>x-corner[t])):basis[k].map(x=>sign*x);
        return [plus(center,corner.map((x,t)=>x+r*n[t])),n];
      },color);
    }
  }
  function ball(center,radii,color,steps=18){
    const h=steps>>1;
    patch(steps,h,(i,j)=>{
      const a=i*tau/steps,t=j*PI/h-PI/2;
      const n=[sin(a)*cos(t),sin(t),cos(a)*cos(t)];
      return [plus(center,n.map((x,k)=>x*radii[k])),unit(n.map((x,k)=>x/radii[k]))];
    },color);
  }
  // A surface of revolution defined by a lower and upper radius.
  function disk(center,r,h,color,top=r,count=28){
    const slope=(r-top)/h;
    patch(count,1,(i,j)=>{
      const a=tau*i/count,R=j?top:r;
      return [plus(center,[R*sin(a),h*(j-.5),R*cos(a)]),unit([sin(a),slope,cos(a)])];
    },color);
    for(const s of [-1,1]){
      const rad=s<0?r:top;
      if(rad)patch(count,1,(i,j)=>[plus(center,[rad*j*sin(tau*i/count),s*h/2,rad*j*cos(tau*i/count)]),[0,s,0]],color);
    }
  }
  function rod(a,b,r,color,count=9){
    const v=b.map((x,i)=>x-a[i]),y=unit(v);
    const z=unit(cross(Math.abs(y[0])<.95?basis[0]:basis[2],y));
    group(a,[cross(y,z),y,z],()=>disk([0,hypot(...v)*.5,0],r,hypot(...v),color,r,count));
  }
  function glow(p,r,color,opacity=.45){lights.push([at(p),r,color,opacity])}
  return {group,box,ball,disk,rod,glow,points,faces,lights};
}

// Barycentric depth and colour interpolation. A pixel is shaded only by its nearest surface.
function raster(a,b,c,w,h,depth,pixels){
  const x1=a[0],y1=a[1],x2=b[0],y2=b[1],x3=c[0],y3=c[1];
  const x0=max(0,Math.ceil(min(x1,x2,x3))),xe=min(w-1,Math.floor(max(x1,x2,x3)));
  const y0=max(0,Math.ceil(min(y1,y2,y3))),ye=min(h-1,Math.floor(max(y1,y2,y3)));
  if(x0>xe||y0>ye)return;
  const det=(y2-y3)*(x1-x3)+(x3-x2)*(y1-y3);
  if(Math.abs(det)<1e-6)return;
  const ax=(y2-y3)/det,ay=(x3-x2)/det,bx=(y3-y1)/det,by=(x1-x3)/det;
  for(let y=y0;y<=ye;y++){
    let u=ax*(x0-x3)+ay*(y-y3),v=bx*(x0-x3)+by*(y-y3);
    for(let x=x0,k=y*w+x0;x<=xe;x++,k++,u+=ax,v+=bx){
      if(u<-.00001||v<-.00001||u+v>1.00001)continue;
      const t=1-u-v,d=u*a[2]+v*b[2]+t*c[2];
      if(d<=depth[k])continue;
      depth[k]=d;
      const i=k*4;
      pixels[i]=a[3]*u+b[3]*v+c[3]*t;
      pixels[i+1]=a[4]*u+b[4]*v+c[4]*t;
      pixels[i+2]=a[5]*u+b[5]*v+c[5]*t;
      pixels[i+3]=255;
    }
  }
}

export function render(canvas,model,{yaw=0,tilt=.2,zoom=1,focus=1.32,span=4.1,sky,backdrop=true}={}){
  const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  const image=ctx.createImageData(w,h),pixels=image.data;
  const depth=new Float32Array(w*h).fill(-100);
  const scale=min(h/span,w/(span*1.11))*zoom;
  const c=cos(yaw),s=sin(yaw),l=cos(tilt),k=sin(tilt);
  const project=(x,y,z)=>{
    const rot=x*s+z*c,Y=y-focus;
    const d=rot*l+Y*k,sz=scale*12/(12-d);
    return [w*.5+sz*(x*c-z*s),h*.50+sz*(k*rot-l*Y),d];
  };
  const [hx,hy,hz]=unit([s*l-.53,k+.77,c*l+.36]);
  const screen=model.points.map(([x,y,z,nx,ny,nz,r,g,b,lit])=>{
    const p=project(x,y,z);
    if(lit)return [...p,r,g,b];
    const sun=max(0,-.53*nx+.77*ny+.36*nz);
    const ambient=.46+.18*ny;
    const spec=46*max(0,hx*nx+hy*ny+hz*nz)**20;
    const rim=(1-min(1,Math.abs((s*nx+c*nz)*l+k*ny)))**3;
    const edge=max(0,nx*.73+ny*.24-nz*.62);
    const warm=max(0,-nx*.33+ny*.3-nz*.83);
    const a=ambient+.61*sun;
    const metal=spec+rim*28;
    return [...p,r*(a-.12)+metal+warm*80+edge*4,g*a+metal+edge*49+warm*34,
      b*(a+.13)+metal+edge*65+warm*12];
  });
  const f=model.faces;
  for(let i=0;i<f.length;i+=3)raster(screen[f[i]],screen[f[i+1]],screen[f[i+2]],w,h,depth,pixels);
  // Screen-space contact shading around joints and objects meeting the floor.
  if(backdrop){
    const radius=max(2,Math.round(scale*.052));
    const kernel=[-radius,radius,-w*radius,w*radius,1+w,1-w,-1+w,-1-w];
    for(let y=radius;y<h-radius;y++)for(let x=radius;x<w-radius;x++){
      const i=y*w+x,z=depth[i];
      if(z===-100)continue;
      let shade=1;
      for(let j=0;j<8;j++){
        const d=depth[i+kernel[j]]-z;
        if(d>(j<4 ? .065 : .027)&&d<.65)shade-=.072*(1-d/.65);
      }
      for(let j=i*4;j<i*4+3;j++)pixels[j]*=shade;
    }
  }
  ctx.putImageData(image,0,0);
  ctx.save();
  if(sky){
    ctx.globalCompositeOperation='destination-over';
    sky(ctx,w,h,yaw);
  }
  ctx.globalCompositeOperation='lighter';
  for(const [xyz,r,color,alpha] of model.lights){
    const [x,y,z]=project(...xyz),R=r*scale;
    if(x<0||x>=w||y<0||y>=h||depth[(y|0)*w+(x|0)]>z+r*.48)continue;
    const light=ctx.createRadialGradient(x,y,0,x,y,R);
    light.addColorStop(0,color);light.addColorStop(.28,color+'77');light.addColorStop(1,color+'00');
    ctx.globalAlpha=alpha;ctx.fillStyle=light;ctx.fillRect(x-R,y-R,2*R,2*R);
  }
  ctx.restore();
}
