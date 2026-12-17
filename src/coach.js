import * as T from 'three';
const V=(...a)=>new T.Vector3(...a), Q=()=>new T.Quaternion(), X=V(1,0,0), Y=V(0,1,0), Z=V(0,0,1);
const {sin,cos,sqrt,PI,min,max,abs}=Math, clamp=x=>max(0,min(x,1)), wave=t=>(1-cos(2*PI*t))/2;
const unit=a=>a.clone().normalize(), mul=(v,s)=>v.clone().multiplyScalar(s), add=(v,w)=>v.clone().add(w), sub=(v,w)=>v.clone().sub(w);
const cross=(a,b)=>unit(V().crossVectors(a,b)), ortho=(axis,v)=>cross(cross(axis,v),axis);
function basis(x,y){
  const a=unit(x), c=cross(a,y);
  return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(a,cross(c,a),c));
}
function obj(parent,mesh,pos){parent.add(mesh);if(pos)mesh.position.copy(pos);return mesh}
const mat=(color,properties)=>new T.MeshStandardMaterial({color,...properties});
function ball(g,m,p,a,b=a,c=a){
 const o=obj(g,new T.Mesh(new T.SphereGeometry(1,32,22),m),p);o.scale.set(a,b,c);return o
}
function cylinder(g,m,r,h,at=0,n=48){
 const o=obj(g,new T.Mesh(new T.CylinderGeometry(r,r,h,n),m),V(at,0,0));o.rotation.z=PI/2;return o
}
const black=mat(0x25282c),rubber=mat(0x363a40),metal=mat(0xb2b6ba,{metalness:.36,roughness:.3}),green=mat(0xc0f748),glove=mat(0x45494d);
function bell(parent,bar=false){
 const g=obj(parent,new T.Group());
 cylinder(g,metal,.118,bar?11.8:2.65);
 for(const s of [-1,1]){
  const b=bar?4.44:1.03,r=bar?1.14:.635;
  cylinder(g,black,r,.66,b*s,12);
  cylinder(g,rubber,r*.9,.69,b*s,12);
  cylinder(g,black,r*.68,.71,b*s,24);
  cylinder(g,metal,.195,.77,b*s);
  cylinder(g,green,.12,.78,b*s)
 }
 return g
}
function disc(parent){
 const g=obj(parent,new T.Group()),rim=new T.Shape();
 rim.absarc(0,0,1.57,0,2*PI,false);
 const hole=(x,y,r)=>{const p=new T.Path();p.absarc(x,y,r,0,2*PI,true);rim.holes.push(p)};
 hole(0,0,.25);
 for(let k=0;k<4;k++){
  const p=new T.Path(),a=k*PI/2,t=.42;
  p.absarc(0,0,1.205,a-t,a+t,false);p.absarc(0,0,.82,a+t,a-t,true);p.closePath();rim.holes.push(p);
 }
 const geo=new T.ExtrudeGeometry(rim,{depth:.21,bevelSegments:4,steps:1,bevelSize:.045,bevelThickness:.043,curveSegments:48});
 geo.translate(0,0,-.105);obj(g,new T.Mesh(geo,black));
 for(const s of [-1,1]){
  for(const [r,t,m] of [[1.49,.052,rubber],[.34,.076,metal],[.56,.024,green],[.66,.04,rubber]]){
   obj(g,new T.Mesh(new T.TorusGeometry(r,t,10,64),m),V(0,0,.15*s));
  }
 }
 return g
}
function hand(root,s){
 const g=obj(root,new T.Group()),fist=obj(g,new T.Group()),flat=obj(g,new T.Group());
 ball(fist,black,V(0,-.26,-.06),.49,.48,.36);
 for(let i=0;i<4;i++){
  const x=(i-1.5)*.212;
  ball(fist,glove,V(x,.105,.014),.13,.23,.305);
  ball(fist,rubber,V(x,.005,.215),.122,.22,.147)
 }
 ball(fist,rubber,V(-.275*s,-.16,.235),.175,.335,.164).rotation.z=-s*.72;
 ball(flat,rubber,V(0,-.16,0),.433,.14,.57);ball(flat,black,V(0,.124,-.055),.307,.55,.294);
 for(let i=0;i<4;i++)ball(flat,glove,V((i-1.5)*.21,-.16,.64),.105,.113,.45-abs(1.5-i)*.055);
 ball(flat,glove,V(-.42*s,-.16,.23),.138,.14,.34).rotation.y=-s*.64;
 const band=obj(root,new T.Group());cylinder(band,black,.348,.445);cylinder(band,rubber,.357,.064,.135);
 return {g,fist,flat,band}
}
function surface(root,d,m){
 const geo=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(d.p,3);
 geo.setAttribute('position',pos);geo.setIndex(d.f);geo.computeVertexNormals();
 const mesh=obj(root,new T.Mesh(geo,m));mesh.frustumCulled=false;return geo
}
function skinning(data,geo){
 const xyz=data.p, w=data.w, out=geo.attributes.position, transforms=[], ids=[];
 for(let i=0;i<out.count;i++)if(w[7*i]<.999)ids.push(i);
 const q=Q(),v=V(),offset=V();
 return (arms)=>{
  transforms[0]=[Q(),V()];
  for(let k=0;k<2;k++){
   let {rot,rot2,shoulder,elbow,target,S,E}=arms[k];
   for(const [i,r,a,b] of [[1,rot,S,shoulder],[2,rot2,E,elbow]]){
    transforms[3*k+i]=[r,sub(b,a.clone().applyQuaternion(r))];
   }
   transforms[3*k+3]=transforms[3*k+2]
  }
  for(const i of ids){
   const base=i*7;v.fromArray(xyz,i*3);offset.set(0,0,0);q.set(0,0,0,0);
   let ref=null;
   for(let j=0;j<7;j++){
    const f=w[base+j];if(f<=0)continue;
    const [rot,shift]=transforms[j];if(!ref)ref=rot;
    const t=ref.dot(rot)<0?-f:f;
    // Blend around local joint pivots to preserve arm volume.
    q.x+=rot.x*t;q.y+=rot.y*t;q.z+=rot.z*t;q.w+=rot.w*t;
    offset.addScaledVector(v.clone().applyQuaternion(rot).add(shift),f);
   }
   if(w[base]>.01 && w[base]<.99){
    const a=arms[xyz[i*3]>0?0:1],pivot=a.S;
    const z=v.sub(pivot).applyQuaternion(q.normalize()).add(pivot).addScaledVector(sub(a.shoulder,pivot),1-w[base]);
    offset.lerp(z,.67)
   }
   out.setXYZ(i,offset.x,offset.y,offset.z)
  }
  out.needsUpdate=true;geo.computeVertexNormals()
 }
}
function muscleColors(geo,d,mode){
 const c=new T.Color(),a=[],p=d.p,w=d.w;
 for(let i=0;i<p.length;i+=3){
  const x=abs(p[i]),y=p[i+1],z=p[i+2],b=i/3*7;
  const arm=w[b+1]+w[b+4],u=.66*(x-1.82)-.75*(y-5.18);
  const delta=clamp((x-1.29)*4)*clamp((y-3.84)*4)*clamp((1.34-u-.18*abs(z-.15))*6)*clamp((x+.7*y-4.62)*5);
  let light=delta;
  if(mode===1)light*=clamp((z+.14)*3.1);
  if(mode===2)light*=clamp((.39-z)*3.2);
  if(mode===3)light=clamp(arm*2)*clamp((.17-z)*3.7)*clamp((u-.53)*3)*clamp((2.38-u)*5);
  const shade=clamp((y-1.5)*2)*.18+.82;
  c.setHex(0xc4c8ca).multiplyScalar(shade).lerp(new T.Color(0xb0fa28),light);a.push(c.r,c.g,c.b)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(a,3))
}
export const seconds=[8,3.6,4,5,9,4,4,3.8,4,2.3,4,4,3.8];
export const angles=[.58,.25,.23,.47,.22,1.02,.85,.3,2.37,1.99,1.27,1.18,1.31];
export function createCoach(canvas,data){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true});
 renderer.setClearColor(0,0);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-10,10,6,-6,.1,120);
 scene.add(new T.HemisphereLight(0xf8fbff,0x737883,1.02));
 for(const [p,color,intensity] of [[[-5,10,6],0xfffaf3,2.45],[[4,4,-5],0xe2edff,3.3],[[5,1,4],0xcbd9ed,.45],[[-4,1,-3],0xfaffef,.75]]){
  const l=obj(scene,new T.DirectionalLight(color,intensity),V(...p).multiplyScalar(2));
  if(p[0]===-5){
   l.castShadow=true;l.shadow.mapSize.set(1024,1024);
   Object.assign(l.shadow.camera,{left:-12,right:12,bottom:-12,top:14,near:1,far:48});
   l.shadow.normalBias=.036;l.shadow.bias=-.00042
  }
 }
 const root=obj(scene,new T.Group()),torso=obj(root,new T.Group());
 const skin=mat(0xffffff,{vertexColors:true,roughness:.66,side:T.DoubleSide});
 const body=surface(torso,data.body,skin),deform=skinning(data.body,body);
 const shorts=surface(root,data.shorts,mat(0x20232a,{side:T.DoubleSide,roughness:.88}));
 const legs=surface(root,data.legs,mat(0xb4bbc0));
 const belt=obj(root,new T.Group());
 for(const [y,r,h,col] of [[1.64,1.5,.38,black],[1.78,1.51,.023,rubber],[1.5,1.52,.024,rubber]]){
   const band=obj(belt,new T.Mesh(new T.CylinderGeometry(r,r+.045,h,64),col),V(0,y,.06));
   band.scale.z=.72
 }
 function hip(lean){
  const a=shorts.attributes.position;
  for(let j=0;j<a.count;j++){
   const v=V().fromArray(data.shorts.p,3*j),angle=lean*clamp((v.y+.65)/1.76);
   v.y-=.84;v.applyAxisAngle(X,angle);v.y+=.84;
   a.setXYZ(j,v.x,v.y,v.z)
  }
  a.needsUpdate=true;shorts.computeVertexNormals();
  belt.rotation.x=lean;belt.position.set(0,.84*(1-cos(lean)),-.84*sin(lean));
 }
 const plate=disc(torso),bar=bell(torso,true),bench=obj(scene,new T.Group());
 obj(bench,new T.Mesh(new T.BoxGeometry(3.3,.63,12.4),rubber),V(0,-.61,-2.58));
 for(const z of [-6.5,1.6])obj(bench,new T.Mesh(new T.BoxGeometry(.61,3.6,.71),black),V(0,-2.68,z));
 const arms=[1,-1].map(s=>{
  const [S,E,W,eye]=data.j.map(([x,y,z])=>V(x*s,y,z));
  ball(torso,mat(0xa6adb0),eye,.127,.112,.136);
  const upper=sub(E,S),lower=sub(W,E);
  return {s,S,E,W,upper,lower,hand:hand(torso,s),weight:bell(torso),L:upper.length(),F:lower.length()+.57}
 });
 scene.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});let last=-1;
 function pose(i,t){
  const u=wave(t),isPlate=i===0||i===6,press=[1,3,4].includes(i),push=i===12,lie=i===11,lean=i===8||i===9;
  if(i!==last){
   muscleColors(body,data.body,[0,0,0,0,0,1,1,0,2,2,3,3,3][i]);
   hip(lean?1.07:0);last=i
  }
  plate.visible=isPlate;bar.visible=i===7||lie;bench.visible=lie;
  const bend=lean?1.07:0;
  torso.rotation.x=bend;torso.position.set(0,.84*(1-cos(bend)),-.84*sin(bend));
  const alpha=.265-.235*u;root.rotation.x=lie?-PI/2:push?PI/2-alpha:0;
  root.position.set(0,push?7.99*sin(alpha)+2.01*cos(alpha):lie?.67:0,push?7.99*cos(alpha)-2.01*sin(alpha)-7.99:0);
  if(i===0){
   const theta=2*PI*wave(t),a=sin(theta),b=cos(theta);
   plate.position.set(2.59*a,5.05+2.86*(1-b)*.5+1.59*a*a,.76+2.67*b);
   plate.quaternion.copy(basis(V(1,-1.38*a,0),V(0,b,-abs(a))));
  }
  if(i===6){
   const a=.34+1.19*u;
   plate.position.set(0,5.18-5.37*cos(a),.15+5.37*sin(a));
   plate.quaternion.copy(basis(X,V(0,sin(a),cos(a))))
  }
  if(i===7)bar.position.set(0,.22+3.63*u,2.05+.13*u);
  if(lie){const a=1.77*u-.08;bar.position.set(0,5.7+3.08*sin(a),2.57+3.08*cos(a))}
  for(const arm of arms){
   const {s,S,E,upper,lower,L,F,weight,hand}=arm;
   const shoulder=S.clone(),side=V(s,0,0);
   let target,pole,grip=X.clone(),elbow;
   weight.visible=[1,2,3,4,5,8,9,10].includes(i);
   if(isPlate){
    target=add(plate.position,V(1.37*s,0,0).applyQuaternion(plate.quaternion));
    grip=Y.clone().applyQuaternion(plate.quaternion);
    pole=i===0?V(s*.83,-1+clamp((target.y-5)/2.7)*1.74,.47):V(s*.6,-1,-.1);
   }else if(press){
    let f=i===4?(t<1/3?(s===-1?wave(t*3):0):t<2/3?(s===1?wave(t*3):0):wave(t*3)):u;
    const twist=i===3?clamp(1-f*1.75):0;
    shoulder.y+=.36*f;
    target=V(s*(4.04-2.12*f-2.53*twist),6.61+4.35*f-.58*twist,.98-.54*f+2.03*twist);
    pole=V(s*(1-.85*twist),-.56,.19+.55*twist);
    grip=V(cos(PI*twist),0,s*sin(PI*twist));
   }else if(i===2||i===5||i===8||i===9){
    const a=i===2?.125+1.36*u:i===5?.24+1.26*u:i===9?-1.03-.23*u:.13+1.34*u;
    const axis=i===2?unit(V(s,0,.23)):i===5?unit(V(s*.025,0,1)):side;
    const direction=(ang)=>i===9?V(.17*s,-cos(ang),sin(ang)).normalize():add(mul(axis,sin(ang)),V(0,-cos(ang),0));
    const b=direction(a),c=direction(a+(i===5?.21:i===9?.09:-.14));
    if(i===8||i===9){b.applyAxisAngle(X,-bend);c.applyAxisAngle(X,-bend)}
    if(i===2||i===8){c.z+=.16;c.normalize()}
    elbow=add(shoulder,mul(b,L));target=add(elbow,mul(c,F));
    grip=i===5?X.clone():i===8||i===9?V(0,sin(bend),cos(bend)):Z.clone();
   }else if(i===7||lie){
    target=add(bar.position,V((lie?1.71:2.27)*s,0,0));
    pole=lie?V(.08*s,.27,-1):V(s,.44,-.1);
    if(lie)elbow=add(shoulder,mul(unit(V(-.04*s,.21,1)),L))
   }else if(i===10){
    const a=.04+2.07*u;
    elbow=add(shoulder,mul(unit(V(-s*.06,1,.065)),L));target=add(elbow,V(0,F*cos(a),-F*sin(a)));
    grip=X.clone();
   }else if(push){
    target=V(1.66*s,.28-root.position.y,4.63-root.position.z).applyAxisAngle(X,-root.rotation.x);
    pole=V(.22*s,-1,-.4)
   }
   if(!elbow){
    const d=sub(target,shoulder),dist=min(L+F-.014,d.length()),len=max(.65,dist),h=(L*L-F*F+len*len)/(2*len);
    elbow=add(add(shoulder,mul(unit(d),h)),mul(ortho(d,pole),sqrt(max(0,L*L-h*h))));
   }
   const a=sub(elbow,shoulder),b=sub(target,elbow),lift=unit(b);
   let front=b;
   if([2,5,8,9].includes(i))front=i===2?V(0,0,1):i===5?V(0,sin(.24+1.26*u),cos(.24+1.26*u)):V(0,sin(bend),cos(bend));
   const rot=basis(a,front).multiply(basis(upper,lower).invert());
   const rot2=Q().setFromUnitVectors(unit(lower.clone().applyQuaternion(rot)),lift).multiply(rot);
   Object.assign(arm,{shoulder,elbow,rot,rot2,target});
   weight.position.copy(target);weight.quaternion.setFromUnitVectors(X,unit(grip));
   hand.g.position.copy(target);hand.g.quaternion.copy(basis(grip,push?V(0,1,0).applyAxisAngle(X,-root.rotation.x):lift));
   hand.flat.visible=push;hand.fist.visible=!push;
   hand.band.position.copy(target).addScaledVector(lift,-.59);hand.band.quaternion.setFromUnitVectors(X,lift)
  }
  deform(arms)
 }
 function draw(i,t,azimuth=angles[i],zoom=1,elevation=0){
  pose(i,t);
  const aspect=canvas.width/canvas.height;
  const [height,width,cy,cz,pitch]=[
    [12.4,10.8,5.15,.55,.16],[13.3,12,5.92,.1,.07],[11.65,17.8,4,.4,.1],
    [13.4,12.5,5.91,.6,.12],[13.35,12.3,5.82,0,.06],[12.5,11,3.38,2,.12],
    [13.22,10.4,3.26,2,.1],[12.3,13,3.45,.72,.12],[10.55,17.8,2.15,3.3,.46],
    [10.9,12.8,2.5,2.1,.28],[12.5,10,5.92,-.6,.08],[12.6,17.8,3.14,-4.5,.26],[10,20.6,3.37,.38,.32]
  ][i];
  const h=max(height,width/aspect)/zoom,w=h*aspect;
  Object.assign(cam,{left:-w/2,right:w/2,top:h/2,bottom:-h/2});cam.updateProjectionMatrix();
  const e=pitch+elevation,center=V(0,cy,cz);
  cam.position.copy(center).addScaledVector(V(sin(azimuth)*cos(e),sin(e),cos(azimuth)*cos(e)),50);
  cam.lookAt(center);renderer.render(scene,cam)
 }
 return {draw,resize:(w,h)=>renderer.setSize(w,h,false)}
}
