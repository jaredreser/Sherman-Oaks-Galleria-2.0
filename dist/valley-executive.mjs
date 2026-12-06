import * as T from './vendor/three.module.min.js';
import {executiveTower,towerPoint,towerLocal,towerRect,towerRoofStop} from './executive-tower-plan.mjs';

const SCALE=.31;
const interpolate=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];

// A small mitered setback keeps the glazing parallel to each facet, including
// the reentrant angles where the two wings step toward Ventura.
function insetRing(ring,metres){
 const normal=(a,b)=>{
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  return [-dz/length,dx/length];
 };
 return ring.map((p,i)=>{
  const left=normal(ring[(i+ring.length-1)%ring.length],p),right=normal(p,ring[(i+1)%ring.length]);
  const offset=metres/(SCALE*(1+left[0]*right[0]+left[1]*right[1]));
  return [p[0]+offset*(left[0]+right[0]),p[1]+offset*(left[1]+right[1])];
 });
}

function graniteMap(canvasMap){
 const tex=canvasMap(512,64,(g,w,h)=>{
  g.fillStyle='#827d7c';g.fillRect(0,0,w,h);
  for(let bay=0;bay<8;bay++){
   const x=bay*w/8,v=[0,4,-1,2,-4,1,3,-2][bay];
   g.fillStyle=`rgb(${130+v},${125+v},${124+v})`;g.fillRect(x,0,w/8,h);
   g.fillStyle='#5f5b59';g.fillRect(x,0,1.15,h);
  }
  // Fine, seeded aggregate softens the broad stone panels up close.
  let seed=247;
  for(let i=0;i<1900;i++){
   seed=(Math.imul(1664525,seed)+1013904223)>>>0;
   g.fillStyle=(seed&32)?'rgba(250,243,229,.13)':'rgba(36,33,31,.12)';
   g.fillRect((seed>>12)&511,(seed>>21)&63,1.1,1);
  }
  g.fillStyle='#595956';g.fillRect(0,h-1,w,1);
 });
 tex.wrapS=tex.wrapT=T.RepeatWrapping;return tex;
}

function ribbonMap(canvasMap,floors,west){
 const tex=canvasMap(768,1024,(g,w,h)=>{
  const bays=24,bay=w/bays,row=h/floors;
  const sky=g.createLinearGradient(0,0,0,h);
  sky.addColorStop(0,west?'#507e99':'#3e6683');sky.addColorStop(.57,west?'#75a6af':'#527b8c');
  sky.addColorStop(.81,west?'#91aaaa':'#719293');sky.addColorStop(1,'#3c6662');
  g.fillStyle=sky;g.fillRect(0,0,w,h);
  // Reflected horizontal floors and diagonals of the offices across the road.
  // They cross several panes before the individual glazing joints interrupt them.
  g.save();g.beginPath();
  g.moveTo(0,h*(west?.65:.76));g.lineTo(w*.44,h*(west?.57:.68));
  g.lineTo(w*.69,h*(west?.69:.73));g.lineTo(w,h*(west?.65:.76));g.lineTo(w,h);g.lineTo(0,h);g.closePath();g.clip();
  g.fillStyle=west?'#55777a':'#3e5a60';g.fillRect(0,h*.54,w,h*.46);
  for(let j=0;j<13;j++){
   const top=(.54+j*.044)*h;
   g.beginPath();g.moveTo(0,top);g.lineTo(w*.44,top-h*.075);
   g.lineTo(w*.69,top-h*.018);g.lineTo(w,top-h*.002);
   g.lineTo(w,top+h*.013);g.lineTo(w*.69,top-h*.002);g.lineTo(w*.44,top-h*.059);g.lineTo(0,top+h*.016);
   g.closePath();g.fillStyle=west?'#b1b8a2':'#92a59f';g.fill();
  }
  // Tree crowns soften the reflection near the lobby.
  g.fillStyle='#415a50';
  for(let x=-20;x<w+32;x+=24){
   const crest=.95+.025*Math.cos(x*.033);
   g.beginPath();g.arc(x,crest*h,23+10*Math.sin(x*.05),0,Math.PI*2);g.fill();
  }
  g.restore();
  for(let f=0;f<floors;f++){
   const y=f*row;
   for(let j=0;j<bays;j++){
    const x=j*bay,v=Math.sin(j*15.17+f*8.7)*.11;
    g.fillStyle=v<0?`rgba(12,32,43,${-v})`:`rgba(193,218,222,${v})`;g.fillRect(x,y,bay,row);
    if((f*11+j*17)%67===1){
     g.fillStyle='rgba(199,199,168,.35)';g.fillRect(x+2,y+2,bay-4,row*.33);
    }
    g.fillStyle='rgba(24,43,49,.85)';g.fillRect(x,y,1.6,row);
   }
   g.fillStyle='#304447';g.fillRect(0,y,w,1.6);g.fillRect(0,y+row-1.8,w,1.8);
  }
 });
 tex.wrapS=T.RepeatWrapping;return tex;
}

export function buildExecutiveTower(building,{material,canvasMap,add,at,shape,panel,box,lettering,trim,snowCaps,modernOnly}){
 const {outline,floors}=building;
 const base=4.7,crown=88.6,roof=executiveTower.roofHeight,upperFloors=floors-1;
 const stone=material('Executive roof granite',0x867f7b,{roughness:.78});
 const granite=material('Executive jointed graphite granite',0xffffff,{map:graniteMap(canvasMap),roughness:.75});
 const reveals=material('Executive spandrel reveals',0x474b4b,{roughness:.72});
 const glass=material('Executive blue ribbon glass',0xffffff,{map:ribbonMap(canvasMap,upperFloors,false),roughness:.35,metalness:.07});
 const westGlass=material('Executive west ribbon glass',0xffffff,{map:ribbonMap(canvasMap,upperFloors,true),roughness:.35,metalness:.07});
 const lobby=executiveTower.lobbyOutline;
 const lobbyGlass=material('Executive tower foyer glass',0x36575f,{roughness:.43,metalness:.08});
 const glassRing=insetRing(outline,.16),crownSkin=insetRing(outline,-.09),crownBack=insetRing(outline,.17);
 // The eastern pavilion has a higher stone parapet. Its two transitions
 // follow the reentrant bevels, outside the walkable observation deck.
 const topAt=outline.map((_,i)=>roof+(i<6?.58:.10));
 const surfaces=new Map();
 function face(mat,points,u0,u1,v0,v1){
  if(!surfaces.has(mat))surfaces.set(mat,{vertices:[],uv:[],indices:[]});
  const {vertices,uv,indices}=surfaces.get(mat),first=vertices.length/3;
  for(const p of points)vertices.push(p.x,p.y,p.z);
  uv.push(u0,v0,u0,v1,u1,v1,u1,v0);indices.push(first,first+1,first+2,first,first+2,first+3);
 }
 let paneIndex=0;
 outline.forEach((a,i)=>{
  const next=(i+1)%outline.length,b=outline[next],span=at(a,0).distanceTo(at(b,0));
  const bays=Math.max(1,Math.round(span/1.5)),u0=paneIndex,u1=paneIndex+bays;
  const rect=(lo,hi,bottom,top)=>[at(lo[i],bottom),at(hi[i],top),at(hi[next],top),at(lo[next],bottom)];
  const glazing=(i===9||i===10||i===12)?westGlass:glass;
  for(let floor=0;floor<upperFloors;floor++){
   const bottom=base+(crown-base)*floor/upperFloors,top=base+(crown-base)*(floor+1)/upperFloors;
   const sill=bottom+Math.min(1.80,(top-bottom)*.44);
   face(granite,rect(outline,outline,bottom,sill),u0/8,u1/8,0,1);
   face(reveals,rect(outline,glassRing,sill,sill+.035),0,1,0,1);
   face(glazing,rect(glassRing,glassRing,sill+.035,top-.035),u0/24,u1/24,floor/upperFloors,(floor+1)/upperFloors);
   face(reveals,rect(glassRing,outline,top-.035,top),0,1,0,1);
  }
  face(reveals,rect(outline,crownSkin,crown,crown+.07),0,1,0,1);
  const aCap=at(crownSkin[i],topAt[i]),bCap=at(crownSkin[next],topAt[next]);
  const aBack=at(crownBack[i],topAt[i]),bBack=at(crownBack[next],topAt[next]);
  face(granite,[at(crownSkin[i],crown+.07),aCap,bCap,at(crownSkin[next],crown+.07)],u0/8,u1/8,0,2);
  face(reveals,[aCap,aBack,bBack,bCap],0,1,0,1);
  face(reveals,[at(crownBack[next],roof),bBack,aBack,at(crownBack[i],roof)],0,1,0,1);
  panel(a,b,base-.16,.32,.20,stone);
  paneIndex+=bays;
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
    if(j%4===0){
     // Deep polished-stone piers alternate with the green storefront glass.
     const left=interpolate(lobby[i],lobby[next],Math.max(0,f-.48/span));
     const right=interpolate(lobby[i],lobby[next],Math.min(1,f+.48/span));
     if(i!==0||Math.abs(towerLocal(...p)[0])>2.3)panel(left,right,base/2,base,.33,stone);
    }else box(p,base/2,.076,base,.076,trim);
   }
   if(i===0){
    panel(lobby[i],towerPoint(-1.7,0),2.78,.10,.17,trim);
    panel(towerPoint(1.7,0),lobby[next],2.78,.10,.17,trim);
   }else panel(lobby[i],lobby[next],2.78,.10,.17,trim);
  }
 });
 for(const [mat,{vertices,uv,indices}] of surfaces){
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geom.setIndex(indices);geom.computeVertexNormals();add(geom,mat);geom.dispose();
 }
 // Two discrete sets of mounted letters, readable heading east on Ventura
 // and looking south on Sepulveda. The period versions keep their stone crown.
 modernOnly(()=>{
  const letters=insetRing(outline,-.19);
  for(const [facet,label] of [[0,'CITY NATIONAL BANK'],[9,'CITY NATIONAL']]){
   const a=letters[facet],b=letters[(facet+1)%letters.length];
   lettering(interpolate(a,b,.91),interpolate(a,b,.09),(crown+roof)/2,2.65,label,
    {ink:'#f1eee6',face:'bold 91px Arial, sans-serif',wordWidth:.96});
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

// Low parking structure along Dickens, contiguous with the south end of the
// tower. The edge on the shared wall is hidden, the exposed west side is open.
export function buildExecutiveGarage(building,{material,at,shape,panel,box}){
 const ring=building.outline,inside=insetRing(ring,1.38);
 const shell=material('Executive garage precast facing',0xbfb9ac,{roughness:.88});
 const trim=material('Executive garage coping',0xd3cdbf,{roughness:.76});
 const deck=material('Executive garage deck',0x77776f,{roughness:.91});
 const iron=material('Executive garage barrier rail',0x565a56,{roughness:.70});
 const opening=material('Executive garage shaded interior',0x44484a,{roughness:.88});
 const back=insetRing(ring,4.0);
 for(let f=0;f<building.floors;f++){
  const y=(f+1)*2.8;shape(ring,[],y,deck);
  for(let i=4;i<ring.length;i++){
   const j=(i+1)%ring.length,a=ring[i],b=ring[j];
   const span=at(a,0).distanceTo(at(b,0)),bays=Math.max(1,Math.round(span/6.5));
   panel(a,b,y+.24,.91,.46,shell);
   panel(a,b,y+.72,.10,.48,trim);
   panel(inside[i],inside[j],y-.93,.085,.085,iron);
   panel(back[i],back[j],y-1.28,2.58,.12,opening);
   for(let k=0;k<bays;k++){
    const pos=interpolate(a,b,k/bays);
    box(pos,y-1.39,.75,2.8,.75,shell);
   }
  }
 }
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
