import * as T from './vendor/three.module.min.js';
import {northRetailSites} from './north-retail-plan.mjs';
import {drawRetailBrand,retailBrandSpecs} from './retail-branding.mjs';

// Shared exterior scenery. All doors remain visibly closed, and every roof,
// canopy, pole and solid fixture uses the matching physics plan.
export function buildNorthRetail({material,box,panel,beam,cylinder,shape,add,at,canvasMap,snowCaps}){
 const M=.31,up=new T.Vector3(0,1,0),q=yaw=>new T.Quaternion().setFromAxisAngle(up,yaw);
 const mat=(name,color,extra={})=>material('North retail '+name,color,extra);
 const asphalt=mat('parking asphalt',0x626665,{roughness:.98}),paving=mat('concrete paving',0xc2c0b4,{roughness:.95});
 const white=mat('warm white panels',0xe9e8df,{roughness:.84}),stone=mat('sandstone panels',0xbfb7a3,{roughness:.95});
 const gray=mat('warehouse wall panels',0xc6c9c6,{roughness:.75}),dark=mat('dark frames',0x36424a,{roughness:.58,metalness:.18});
 const red=mat('red architectural panels',0xc6282f,{roughness:.67}),blue=mat('warehouse blue accents',0x255181,{roughness:.67});
 const metal=mat('brushed steel',0x9aa6a6,{metalness:.48,roughness:.42}),roof=mat('flat roof membrane',0x8e9691,{roughness:.98});
 const glass=mat('closed reflective storefront glass',0x3c6473,{metalness:.28,roughness:.28});
 const line=mat('parking white paint',0xeee9d8,{roughness:.92}),yellow=mat('crossing yellow paint',0xd9b75e,{roughness:.89});
 const lamp=mat('lamp lenses',0xe3e8df,{emissive:0xb7c8a3,emissiveIntensity:.22,roughness:.57});
 const bluePaint=mat('accessible blue paint',0x2c608e,{roughness:.86});
 asphalt.userData.worldDamageSupportSurface=true;paving.userData.worldDamageSupportSurface=true;
 line.userData.worldDamageSupportSurface=true;yellow.userData.worldDamageSupportSurface=true;bluePaint.userData.worldDamageSupportSurface=true;
 // One small repeating masonry map supplies Wendy's lower walls and the
 // muted Target plinth. The three brand maps are shared by facade and pylon.
 const brickMap=canvasMap(256,128,(g,w,h)=>{
  g.fillStyle='#bca58b';g.fillRect(0,0,w,h);
  const colors=['#92654d','#a27458','#9b7056','#a97c60'];
  for(let row=0;row<12;row++)for(let col=-1;col<8;col++){
   g.fillStyle=colors[(row*5+col+8)%4];g.fillRect((col+.5*(row%2))*w/8+1,row*h/12+1,w/8-1.5,h/12-1.5);
  }
 });
 brickMap.name='North retail masonry';brickMap.wrapS=brickMap.wrapT=T.RepeatWrapping;
 const brick=mat('warm masonry',0xffffff,{map:brickMap,roughness:.95});
 const brandMaterials=new Map();
 for(const site of northRetailSites){
  const ratio=retailBrandSpecs[site.id].aspect,width=site.id==='wendys'?768:1536,height=Math.round(width/ratio);
  const map=canvasMap(width,height,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);drawRetailBrand(g,site.id,w*.035,h*.055,w*.93,h*.89)});
  map.name=site.name+' shared official sign artwork';
  const ink=new T.MeshBasicMaterial({name:site.name+' opaque brand sign',map,toneMapped:false});
  brandMaterials.set(site.id,ink);
 }
 const rectangle=b=>[[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]];
 const slab=(b,top,thickness,m)=>box([(b[0]+b[2])/2,(b[1]+b[3])/2],top-thickness/2,(b[2]-b[0])*M,thickness,(b[3]-b[1])*M,m);
 const solidBox=(s,m)=>slab(s.bounds,s.top,s.top-s.bottom,m);
 const stroke=(a,b,y,width,m)=>panel(a,b,y,.012,width,m);
 const frontBlock=(x,z,y,depth,height,width,m)=>box([x,z],y,depth,height,width,m);
 function frontPlane(x,z,y,width,height,normal,m){
  const g=new T.PlaneGeometry(width,height);add(g,m,at([x,z],y),q(normal*Math.PI/2));g.dispose();
 }
 function brickBand(bounds,height){
  const [w,n,e,s]=bounds;
  const g=new T.BoxGeometry((e-w)*M,height,(s-n)*M),position=g.attributes.position,normals=g.attributes.normal,uv=g.attributes.uv;
  for(let i=0;i<position.count;i++){
   const horizontal=Math.abs(normals.getX(i))>.5?position.getZ(i):position.getX(i);
   uv.setXY(i,horizontal/2.7,position.getY(i)/1.1);
  }
  add(g,brick,at([(w+e)/2,(n+s)/2],height/2));g.dispose();
 }
 const ball=new T.SphereGeometry(.46,14,10);
 for(const site of northRetailSites){
  const [w,n,e,s]=site.building,frontX=site.front>0?e:w;
  shape(site.lotOutline,[],.008,asphalt);
  for(const b of site.driveways)shape(rectangle(b),[],.008,asphalt);
  // Broad flush walking aprons and painted crossings avoid curb snags at the
  // closed doors, and leave both fire-station and regional roads untouched.
  shape(rectangle([w-5,n-5,e+5,s+5]),[],.022,paving);
  const c=site.canopy;
  shape(rectangle([c.bounds[0]-6,c.bounds[1]-6,c.bounds[2]+6,c.bounds[3]+6]),[],.025,paving);
  for(const row of site.parking){
   const end=row.x+row.side*row.depth/M;
   for(let z=row.z0;z<=row.z1;z+=9.5)stroke([row.x,z],[end,z],.033,.075,line);
   stroke([end,row.z0],[end,row.z1],.033,.075,line);
  }
  const pathStart=site.id==='costco'?site.entrance[0]-54:410,doorZ=site.entrance[1],pathEnd=site.entrance[0]-site.front*4;
  for(let x=Math.min(pathStart,pathEnd);x<Math.max(pathStart,pathEnd);x+=5.8)
   slab([x,doorZ-4.5,x+2.3,doorZ+4.5],.039,.01,line);
  const accessibleX=site.id==='costco'?site.entrance[0]-50:432;
  for(let z=doorZ-17;z<doorZ-7;z+=2.5)stroke([accessibleX-5,z],[accessibleX+5,z+3.8],.038,.085,bluePaint);
  // Main warehouse, entrance block, parapets and canopy are exact plan boxes.
  for(const physical of site.solids){
   if(physical.kind==='building')solidBox(physical,physical.id.endsWith('-entrance')?site.id==='costco'?white:red:site.id==='wendys'?stone:site.id==='costco'?gray:white);
   else if(physical.kind==='parapet')solidBox(physical,site.id==='costco'?gray:site.id==='wendys'?red:stone);
   else if(physical.kind==='canopy')solidBox(physical,site.id==='costco'?red:dark);
   else if(physical.kind==='post')solidBox(physical,site.id==='costco'?red:metal);
   else if(physical.kind==='hvac'){
    solidBox(physical,metal);const b=physical.bounds;
    slab([b[0]-.15,b[1]-.15,b[2]+.15,b[3]+.15],physical.top,.09,dark);
    for(let z=b[1]+2;z<b[3];z+=2.8)stroke([b[0]+1,z],[b[2]-1,z],physical.top+.004,.05,dark);
   }else if(physical.kind==='light'){
    solidBox(physical,dark);slab(physical.bounds,physical.bottom+.025,.025,lamp);
   }
  }
  for(const r of site.roofs){slab(r.bounds,r.height,.075,r.height===c.top?dark:roof);if(snowCaps)shape(rectangle(r.bounds),[],r.height+.018,snowCaps)}
  if(site.id==='wendys')brickBand([w-.02/M,n-.02/M,e+.02/M,s+.02/M],1.1);
  if(site.id==='target')brickBand([w-.018/M,n-.018/M,e+.018/M,s+.018/M],.8);
  // Layered, closed storefront panes retain the visible door mullions without
  // implying that these three new stores contain enterable rooms.
  const faceOffset=site.front*.025/M;
  if(site.id!=='costco')for(let z=n+13;z<s-10;z+=19){
   if(z+8>site.portal[1]&&z-8<site.portal[3])continue;
   frontBlock(frontX+faceOffset,z,2.8,.035,3.45,4.8,glass);
   for(const side of [-1,1])frontBlock(frontX+site.front*.038/M,z+side*2.43/M,2.8,.055,3.55,.065,metal);
   frontBlock(frontX+site.front*.04/M,z,2.8,.06,3.55,.07,metal);
   for(const y of [1.05,4.55])frontBlock(frontX+site.front*.038/M,z,y,.055,.065,4.93,metal);
  }
  const doorHeight=site.id==='wendys'?2.65:3.18,doorFace=site.entrance[0]+site.front*.022/M;
  frontBlock(doorFace,doorZ,doorHeight/2,.035,doorHeight,site.doorWidth,glass);
  for(const side of [-1,0,1])frontBlock(doorFace+site.front*.02/M,doorZ+side*site.doorWidth/(2*M),doorHeight/2,.055,doorHeight,.075,metal);
  for(const y of [.09,doorHeight-.035])frontBlock(doorFace+site.front*.02/M,doorZ,y,.055,.075,site.doorWidth,metal);
  for(const side of [-1,1])frontBlock(doorFace+site.front*.035/M,doorZ+side*.35/M,1.18,.07,.36,.035,metal);
  if(site.id==='target'){
   for(const z of [n+6,s-6])frontBlock(e+.02/M,z,5.4,.045,8.6,2.3,red);
   frontBlock(e+.025/M,(n+s)/2,8.75,.05,.32,(s-n)*M,red);
   // A subtle three-part backing makes the entrance block read as architecture
   // even before the red bullseye and real wordmark are visible in the distance.
   for(const z of [site.portal[1]+3,site.portal[3]-3])frontBlock(site.portal[2]+.025/M,z,5.75,.05,11.3,.55,white);
  }else if(site.id==='wendys'){
   frontBlock(e+.023/M,n+20,5.3,.05,.55,10.8,red);
   for(let x=w+10;x<e-10;x+=13){
    box([x,s+.024/M],2.75,3.7,3.1,.035,glass);
    box([x,s+.038/M],2.75,.065,3.17,.055,metal);
   }
   // The closed service window sits beside the open drive-through lane.
   frontBlock(w-.025/M,-1690,1.64,.04,1.15,2.1,glass);
   frontBlock(w-.04/M,-1690,1.08,.08,.10,2.22,metal);
   for(let z=-1738;z<=-1700;z+=6.5)stroke([253,z],[267,z],.033,.08,yellow);
  }else{
   // Broad metal panels, a continuous red fascia and real roof equipment give
   // the long low building a warehouse silhouette from every approach.
   for(let z=n+8;z<s-5;z+=15){
    frontBlock(w-.025/M,z,5.9,.06,11.7,.06,metal);frontBlock(e+.025/M,z,5.9,.06,11.7,.06,metal);
   }
   for(let x=w+10;x<e-8;x+=15)for(const z of [n-.025/M,s+.025/M])box([x,z],5.9,.06,11.7,.06,metal);
   for(const x of [w-.024/M,e+.024/M])frontBlock(x,(n+s)/2,11.35,.055,.55,(s-n)*M,red);
   for(const z of [n-.024/M,s+.024/M])box([(w+e)/2,z],11.35,(e-w)*M,.55,.055,red);
   frontBlock(w-.028/M,(n+s)/2,1.05,.06,.25,(s-n)*M,blue);
   for(const z of [n+35,(n+s)/2,s-35]){
    frontBlock(e+.026/M,z,2.25,.045,4.5,4.8,dark);
    for(let y=.24;y<4.45;y+=.30)frontBlock(e+.039/M,z,y,.05,.045,4.65,metal);
   }
  }
  for(const sign of site.signs){
   const [x,z]=sign.p,y=sign.bottom+sign.height/2;
   const ratio=retailBrandSpecs[site.id].aspect,artWidth=Math.min(sign.width-.03,(sign.height-.03)*ratio),artHeight=artWidth/ratio;
   frontBlock(x,z,y,sign.depth,sign.height,sign.width,white);
   for(const normal of sign.kind==='pylon'?[sign.normal,-sign.normal]:[sign.normal])
    frontPlane(x+normal*(sign.depth/2+.007)/M,z,y,artWidth,artHeight,normal,brandMaterials.get(site.id));
  }
  for(const round of site.roundSolids){
   if(round.kind==='ball')add(ball,red,at(round.p,.46));
   else cylinder(round.p,(round.bottom+round.top)/2,round.radius,round.top-round.bottom,dark);
  }
  for(const [w,n,e,s] of site.corrals){
   for(const x of [w,e]){
    for(const z of [n,s])cylinder([x,z],.56,.055,1.12,metal);
    for(const y of [.38,1.07])beam([x,n],y,[x,s],y,.045,metal);
   }
   for(const y of [.38,1.07])beam([w,s],y,[e,s],y,.045,metal);
  }
  // Static nested carts use the same occupied rectangles as pedestrian,
  // vehicle and flight collision, including entry through a corral's mouth.
  for(const cart of site.carts){
   const [x,z]=cart.p,b=cart.bounds,width=(b[2]-b[0])*M,depth=(b[3]-b[1])*M;
   box(cart.p,cart.top-.21,width,.42,depth,metal);box(cart.p,cart.top-.18,width-.07,.36,depth-.07,dark);
   for(const dx of [-.40,.40])cylinder([x+dx/M,z],.18,.10,.14,dark);
  }
 }
 ball.dispose();
 return {sites:northRetailSites.length,brandMaps:brandMaterials.size,buildings:northRetailSites.map(s=>s.id)};
}
