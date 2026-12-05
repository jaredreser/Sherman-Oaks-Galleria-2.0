import * as T from './vendor/three.module.min.js';
import {executiveTower,towerPoint,towerLocal,towerRect,towerRoofStop} from './executive-tower-plan.mjs';

// A continuous 20-storey elevation above the lobby. Facets share rows of glass
// and granite, while every change of direction catches the sun independently.
export function buildExecutiveTower(building,{material,canvasMap,add,at,shape,panel,box,lettering,trim,dark,snowCaps}){
 const {outline,floors}=building;
 const base=4.7,crown=88.6,roof=executiveTower.roofHeight,upperFloors=floors-1;
 const stone=material('Valley Executive rose granite',0x878085,{roughness:.64});
 const elevation=canvasMap(512,2048,(g,w,h)=>{
  const row=h/upperFloors,pane=w/12;
  for(let f=0;f<upperFloors;f++){
   const top=Math.round(f*row),bottom=Math.round((f+1)*row),skyTop=top+Math.round(row*.43);
   g.fillStyle='#94868a';g.fillRect(0,top,w,bottom-top);
   g.fillStyle='#ac9b9c';g.fillRect(0,top,w,2);
   for(let j=0;j<12;j++){
    const x=Math.round(j*pane),end=Math.round((j+1)*pane);
    const v=Math.sin(j*13.7+f*3.7)*7;
    g.fillStyle='rgba(63,47,59,'+(j%4===0?.27:.12)+')';g.fillRect(x,top,1,skyTop-top);
    const gradient=g.createLinearGradient(0,skyTop,0,bottom);
    const level=1-f/upperFloors;
    const lit=(r,green,b)=>'rgb('+[r,green,b].map(n=>Math.round(n+v)).join(',')+')';
    gradient.addColorStop(0,lit(42+level*24,70+level*30,84+level*43));
    gradient.addColorStop(.8,lit(55+level*34,88+level*32,100+level*45));
    gradient.addColorStop(1,lit(49,80,90));g.fillStyle=gradient;g.fillRect(x,skyTop,end-x,bottom-skyTop);
    // Reflections of neighboring office ribbons fall across the lower glazing.
    const reflectedRoof=14+Math.floor(2*Math.sin(j*.53));
    if(f>=reflectedRoof){
     g.fillStyle='rgba(117,135,118,.30)';g.fillRect(x,skyTop+4,end-x,Math.round(row*.19));
     g.fillStyle='rgba(165,170,155,.42)';g.fillRect(x,skyTop+row*.18,end-x,3);
    }
    if((j*13+f*7)%23<2){
     g.fillStyle='rgba(211,209,163,.23)';g.fillRect(x+4,skyTop+6,end-x-8,Math.round(row*.085));
    }
    g.fillStyle='rgba(23,40,43,.72)';g.fillRect(x,skyTop,2,bottom-skyTop);
   }
   g.fillStyle='#374752';g.fillRect(0,skyTop,w,2);g.fillRect(0,bottom-2,w,2);
  }
 });
 elevation.wrapS=T.RepeatWrapping;
 const skin=material('Valley Executive ribbon windows',0xffffff,{map:elevation,metalness:.06,roughness:.64});
 const lobby=executiveTower.lobbyOutline;
 const lobbyGlass=material('Executive tower foyer glass',0x46616a,{roughness:.54,metalness:.13});
 let paneIndex=0;
 outline.forEach((a,i)=>{
  const next=(i+1)%outline.length,b=outline[next];
  const a0=at(a,base),b0=at(b,base),a1=at(a,crown),b1=at(b,crown);
  const span=a0.distanceTo(b0),bays=Math.max(1,Math.round(span/1.55));
  const u=paneIndex/12,v=(paneIndex+bays)/12;paneIndex+=bays;
  const face=new T.BufferGeometry();
  face.setAttribute('position',new T.Float32BufferAttribute([a0,a1,b1,b0].flatMap(p=>p.toArray()),3));
  face.setAttribute('uv',new T.Float32BufferAttribute([u,0,u,1,v,1,v,0],2));
  face.setIndex([0,1,2,0,2,3]);face.computeVertexNormals();add(face,skin);face.dispose();
  panel(a,b,(roof+crown)/2,roof-crown,.14,stone);
  panel(a,b,base-.16,.32,.20,stone);
  // The Ventura entrance is an actual opening through the recessed glazing.
  if(i===0){
   panel(lobby[i],towerPoint(-1.7,0),base/2,base,.15,lobbyGlass);
   panel(towerPoint(1.7,0),lobby[next],base/2,base,.15,lobbyGlass);
   panel(towerPoint(-1.7,0),towerPoint(1.7,0),(base+3)/2,base-3,.15,lobbyGlass);
  }else panel(lobby[i],lobby[next],base/2,base,.15,lobbyGlass);
  if(span>2){
   for(let j=0;j<bays;j++){
    const f=j/bays,p=[lobby[i][0]*(1-f)+lobby[next][0]*f,lobby[i][1]*(1-f)+lobby[next][1]*f];
    if(i===0&&Math.abs(towerLocal(...p)[0])<1.85)continue;
    box(p,base/2,.076,base,.076,trim);
   }
   if(i===0){
    panel(lobby[i],towerPoint(-1.7,0),2.78,.10,.17,trim);
    panel(towerPoint(1.7,0),lobby[next],2.78,.10,.17,trim);
   }else panel(lobby[i],lobby[next],2.78,.10,.17,trim);
  }
 });
 const yaw=-Math.atan2(executiveTower.tangent[1],executiveTower.tangent[0]);
 const floor=material('Executive tower lobby floor',0xbeb7ab,{roughness:.54});
 const wall=material('Executive tower lobby walls',0xd4cbb9,{roughness:.68});
 const liftMetal=material('Executive tower lift surrounds',0x59646a,{metalness:.38,roughness:.40});
 const glow=material('Executive tower entrance lighting',0xfff1cc,{emissive:0xffe6b5,emissiveIntensity:.35,roughness:.4});
 const path=material('Executive tower roof guide',0xd9c390,{roughness:.70});
 const railGlass=material('Executive tower roof glass',0xb2d5db,{transparent:true,opacity:.17,depthWrite:false,roughness:.18,metalness:.05});
 const localPanel=(a,b,y,h,thickness,mat)=>panel(towerPoint(...a),towerPoint(...b),y,h,thickness,mat);
 const localBox=(u,v,y,w,h,d,mat)=>box(towerPoint(u,v),y,w,h,d,mat,yaw);
 const sign=(label,depth,y,width,height,ink='#fff2ce')=>lettering(towerPoint(width/2,depth),towerPoint(-width/2,depth),y,height,label,
  {ink,paper:'#34494e',face:'bold 64px Arial'});

 // A short, open lobby leads directly to the express cabin.
 shape(towerRect(-2.5,0,2.5,6.4),[],.012,floor);
 shape(towerRect(-1.7,-.8,1.7,.1),[],.014,floor);
 for(const side of [-1,1]){
  localPanel([side*2.5,0],[side*2.5,6.2],2.25,4.5,.16,wall);
  localBox(side*1.74,0,1.52,.11,3.04,.16,trim);
  localPanel([side*2.5,6.2],[side*1.7,6.2],1.5,3,.16,wall);
  localBox(side*1.47,6.19,1.4,.12,2.8,.16,liftMetal);
 }
 localBox(0,0,3.04,3.58,.12,.16,trim);
 localBox(0,3.12,4.55,5.16,.22,6.24,wall);
 localBox(0,3.1,4.40,2.9,.035,.18,glow);
 localBox(0,6.19,2.85,3.1,.16,.18,liftMetal);
 sign('ROOF ELEVATOR',-.10,3.48,3.25,.46);
 sign('EXPRESS TO ROOF',6.09,3.24,3.5,.43);
 // A small illuminated call panel is visible on the right side of the lift.
 localBox(1.95,6.08,1.23,.22,.48,.07,liftMetal);
 localBox(1.95,6.035,1.26,.075,.075,.025,glow);

 // The enclosed shaft has only two landings. It uses four thin static panels.
 for(const side of [-1,1])localPanel([side*1.85,6.2],[side*1.85,10],(roof+3.15)/2,roof+3.15,.17,liftMetal);
 localPanel([-1.85,10],[1.85,10],(roof+3.15)/2,roof+3.15,.17,liftMetal);
 localPanel([-1.85,6.2],[1.85,6.2],(roof+3.04)/2,roof-3.04,.17,liftMetal);

 // The existing tower cap becomes a real roof floor, with a cut for the cabin.
 shape(outline,[executiveTower.cabinOpening],roof,stone);
 if(snowCaps)shape(outline,[executiveTower.cabinOpening],roof+.015,snowCaps);
 for(const side of [-1,1]){
  localPanel([side*1.85,6.2],[side*1.43,6.2],roof+1.5,3,.17,liftMetal);
  localBox(side*1.47,6.19,roof+1.4,.12,2.8,.16,trim);
 }
 localBox(0,6.19,roof+2.88,3.82,.24,.18,liftMetal);
 localBox(0,8.1,roof+3.22,3.9,.18,4.0,liftMetal);
 sign('LOBBY ELEVATOR',6.07,roof+2.50,2.72,.36);
 localBox(1.65,6.05,roof+1.18,.16,.36,.07,trim);
 localBox(1.65,6.005,roof+1.23,.055,.055,.025,glow);

 // Open glass guards preserve the downward sightline from the northwest edge.
 const rail=executiveTower.roofRail;
 rail.forEach((a,i)=>{
  const b=rail[(i+1)%rail.length],length=at(a,0).distanceTo(at(b,0));
  panel(a,b,roof+.54,.94,.025,railGlass);
  panel(a,b,roof+1.035,.035,.045,trim);
  panel(a,b,roof+.085,.035,.045,trim);
  const count=Math.max(1,Math.ceil(length/2.9));
  for(let j=0;j<count;j++){
   const t=j/count,p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
   box(p,roof+.53,.045,1.06,.045,trim);
  }
 });
 const walk=[towerPoint(0,5),towerPoint(-4,4),towerRoofStop.p];
 for(let i=1;i<walk.length;i++)panel(walk[i-1],walk[i],roof+.009,.018,.66,path);
 // The street number sits on the Ventura-facing front of the actual footprint.
 const a=outline[0],b=outline[1],middle=(a[0]+b[0])/2;
 lettering([middle+9,a[1]-.44],[middle-9,a[1]-.44],base-.24,.64,'15260',
  {ink:'#fff5d9',paper:'#4c4241',face:'64px Georgia'});
}

// A single small cabin is shared by all three mall eras. The controller moves
// only this group; the shaft, lobby, and observation roof remain static.
export function createExecutiveLift(parent){
 const group=new T.Group();group.name='Executive Tower express elevator';
 const [gx,gz]=executiveTower.liftCenter;
 group.position.set((gx-150)*.31,0,(gz-195)*.31);
 group.rotation.y=-Math.atan2(executiveTower.tangent[1],executiveTower.tangent[0]);
 const positions=[],colors=[],palette=new Map();
 function face(a,b,c,d,tint){
  if(!palette.has(tint)){
   const color=new T.Color(tint);palette.set(tint,[color.r,color.g,color.b]);
  }
  const color=palette.get(tint);
  for(const p of [a,b,c,a,c,d]){positions.push(...p);colors.push(...color)}
 }
 function box(x,y,z,w,h,d,tint){
  const a=x-w/2,b=x+w/2,n=z-d/2,s=z+d/2,lo=y-h/2,hi=y+h/2;
  face([a,lo,n],[a,hi,n],[b,hi,n],[b,lo,n],tint);
  face([b,lo,s],[b,hi,s],[a,hi,s],[a,lo,s],tint);
  face([a,lo,s],[a,hi,s],[a,hi,n],[a,lo,n],tint);
  face([b,lo,n],[b,hi,n],[b,hi,s],[b,lo,s],tint);
  face([a,hi,n],[a,hi,s],[b,hi,s],[b,hi,n],tint);
  face([a,lo,s],[a,lo,n],[b,lo,n],[b,lo,s],tint);
 }
 box(0,-.065,0,3.4,.13,3.2,0xaaa69e);
 box(0,2.77,0,3.4,.12,3.2,0xe1dace);
 for(const side of [-1,1]){
  box(side*1.64,1.36,0,.12,2.72,3.2,0x78858a);
  box(side*1.52,1.36,-1.55,.13,2.72,.13,0xc6c9c1);
  box(side*1.55,1.04,.05,.045,.055,2.68,0xdbd5bf);
 }
 box(0,1.36,1.54,3.28,2.72,.12,0x839095);
 box(0,2.66,-1.55,3.16,.13,.13,0xc6c9c1);
 box(0,1.04,1.45,2.95,.055,.045,0xdbd5bf);
 box(1.22,1.35,1.465,.23,.45,.025,0x3f4c53);
 box(1.22,1.43,1.44,.055,.055,.018,0xf9ddb0);
 box(1.22,1.26,1.44,.055,.055,.018,0xf9ddb0);
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geometry.computeVertexNormals();geometry.computeBoundingSphere();
 const shell=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.56,metalness:.16}));
 group.add(shell);
 const light=new T.Mesh(new T.BoxGeometry(1.5,.018,.2),new T.MeshBasicMaterial({color:0xfff0ca,toneMapped:false}));
 light.position.set(0,2.699,.15);group.add(light);parent.add(group);
 return {group,setHeight(height){this.group.position.y=height}};
}
