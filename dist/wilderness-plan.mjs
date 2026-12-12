import {SCALE} from './plan.mjs';
import {regionalBounds,riverPoints} from './regional-roads-plan.mjs';
import {trailArrival,venturaTrailZ} from './ventura-trail.mjs';

// A playful, imagined 1880s landscape. These buildings and the unnamed creek
// are scenic additions, not a surveyed village or a documented historical map.
export const wildernessBounds=regionalBounds;
export const wildernessCarHome=Object.freeze({
 p:Object.freeze([-22.5,trailArrival.p[1]+7.75]),y:0,yaw:Math.PI/2,
 profile:'DeLorean',name:'DeLorean time machine'
});
const cabinPoints=[[-135,450],[155,440],[-220,315],[225,300],[-90,225],
 [170,90],[350,200],[290,-30],[-240,80],[610,390]];
const shelterPoints=[[-80,475],[95,495],[-155,375],[125,350],[-30,320],
 [0,150],[-165,155],[205,165],[360,365],[520,230]];
export const wildernessCabins=Object.freeze(cabinPoints.map((p,i)=>Object.freeze({
 id:'valley-cabin-'+(i+1),p:Object.freeze(p),angle:Math.atan2(trailArrival.p[0]-p[0],trailArrival.p[1]-p[1]),
 width:5.8,depth:6.3,wallHeight:2.7,roofHeight:4.15,height:4.85
})));
const retainedTipiIndices=new Set([5,6,8,9]);
export const wildernessTipis=Object.freeze(shelterPoints.flatMap((p,i)=>retainedTipiIndices.has(i)?[Object.freeze({
 id:'valley-teepee-'+(i+1),p:Object.freeze(p),angle:Math.atan2(trailArrival.p[0]-p[0],trailArrival.p[1]-p[1]),
 radius:2.10+(i%3)*.13,height:4.7+(i%3)*.18,poleHeight:5.8*(4.7+(i%3)*.18)/4.7+.025
})]:[]));
// Willow-framed, tule-thatched domes draw on local tribal reconstructions and
// regional museum references. The placements in this imagined landscape are
// not a reconstruction of a particular village. See the release source notes.
export const wildernessTuleDwellings=Object.freeze(shelterPoints.filter((_,i)=>!retainedTipiIndices.has(i)).map((p,i)=>Object.freeze({
 id:'valley-tule-dwelling-'+(i+1),p:Object.freeze(p),angle:Math.atan2(trailArrival.p[0]-p[0],trailArrival.p[1]-p[1]),
 radius:2.35+(i%3)*.15,height:2.30+(i%3)*.12
})));
// These normalized dimensions also shape the shared rendered dome. A shallow
// inset dark vent and a closed woven mat keep the shelters visibly nonenterable.
export const wildernessTuleProfile=Object.freeze({base:.025,ventRatio:.09,ventDepth:.07,thatchOffset:.035,
 doorHalfWidthRatio:.22,doorHeightRatio:.71,doorProjectionRatio:.044});
export function wildernessTuleRoofHeight(dwelling,radius){
 if(radius>dwelling.radius+wildernessTuleProfile.thatchOffset)return 0;
 const r=Math.min(1,Math.max(wildernessTuleProfile.ventRatio,radius/dwelling.radius));
 return wildernessTuleProfile.base+dwelling.height*Math.sqrt(1-r*r);
}
// Local dimensions are metres; the plan coordinates retain the shared grid.
export function wildernessPoint(object,u,v){
 const c=Math.cos(object.angle||0),s=Math.sin(object.angle||0);
 return [object.p[0]+(u*c+v*s)/SCALE,object.p[1]+(-u*s+v*c)/SCALE];
}
// Bring the original store halfway toward the unchanged trail arrival, then
// turn its front (+local Z) directly toward the arriving visitor.
const originalStorePoint=[440,524];
const storePoint=Object.freeze(originalStorePoint.map((v,i)=>(v+trailArrival.p[i])/2));
const storeAngle=Math.atan2(trailArrival.p[0]-storePoint[0],trailArrival.p[1]-storePoint[1]);
const storePose={p:storePoint,angle:storeAngle};
const storeEntrance=Object.freeze(wildernessPoint(storePose,0,3.5));
const storeApproach=Object.freeze(wildernessPoint(storePose,0,8.5));
const storeTrailApproach=Object.freeze([storeApproach[0],venturaTrailZ(storeApproach[0])]);
export const wildernessGeneralStore=Object.freeze({
 id:'valley-general-store',p:storePoint,angle:storeAngle,width:10.6,depth:7,
 wallHeight:3.25,roofHeight:4.85,height:5.22,doorWidth:1.6,
 entrance:storeEntrance,approach:storeApproach,trailApproach:storeTrailApproach,
 accessPath:Object.freeze([storeTrailApproach,storeApproach,storeEntrance]),
 interior:Object.freeze(wildernessPoint(storePose,0,1.2))
});

function smooth(anchors){
 const points=[];
 for(let i=0;i<anchors.length-1;i++){
  const a=anchors[Math.max(0,i-1)],b=anchors[i],c=anchors[i+1],d=anchors[Math.min(anchors.length-1,i+2)];
  const steps=Math.max(3,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/18));
  for(let j=0;j<steps;j++){
   const t=j/steps,t2=t*t,t3=t2*t;
   points.push(Object.freeze([0,1].map(k=>.5*(2*b[k]+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(-a[k]+3*b[k]-3*c[k]+d[k])*t3))));
  }
 }
 points.push(Object.freeze(anchors.at(-1)));return Object.freeze(points);
}
// The stream runs north toward the river. Its exact course is deliberately
// unnamed: no historical source establishes a tributary at this arrival point.
export const wildernessCreek=Object.freeze({
 id:'seasonal-creek',name:'Seasonal creek',bankHalfWidth:3.35,waterHalfWidth:1.38,
 points:smooth([[130,1450],[110,1050],[80,800],[10,650],[10,595],[20,550],
  [55,485],[15,410],[50,330],[90,240],[50,130],[80,-20],[25,-220],
  [105,-400],[80,-600],[100,-850]])
});
export const wildernessRiver=Object.freeze({
 id:'natural-los-angeles-river',name:'Los Angeles River',bankHalfWidth:10.5,waterHalfWidth:3.9,
 points:riverPoints
});
export const wildernessWaterways=Object.freeze([wildernessRiver,wildernessCreek]);
export function distanceToWildernessPath(x,z,points){
 let nearest=Infinity;
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],dx=b[0]-a[0],dz=b[1]-a[1],length=dx*dx+dz*dz;
  const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/length));
  nearest=Math.min(nearest,Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)*SCALE);
 }
 return nearest;
}
export function wildernessLocal(object,x,z){
 const dx=(x-object.p[0])*SCALE,dz=(z-object.p[1])*SCALE,c=Math.cos(object.angle||0),s=Math.sin(object.angle||0);
 return [dx*c-dz*s,dx*s+dz*c];
}
export function wildernessWaterDistance(x,z){
 return Math.min(...wildernessWaterways.map(w=>distanceToWildernessPath(x,z,w.points)-w.bankHalfWidth));
}

// The general store is the only enterable building. A continuous, level front
// door and the small interior share these exact visible wall/fixture boxes.
const store=wildernessGeneralStore,w=store.width,d=store.depth,t=.18,door=store.doorWidth;
export const wildernessStoreBoxes=Object.freeze([
 {p:[-w/2,store.wallHeight/2,0],size:[t,store.wallHeight,d]},
 {p:[w/2,store.wallHeight/2,0],size:[t,store.wallHeight,d]},
 {p:[0,store.wallHeight/2,-d/2],size:[w,store.wallHeight,t]},
 {p:[-(w+door)/4,store.wallHeight/2,d/2],size:[(w-door)/2,store.wallHeight,t]},
 {p:[(w+door)/4,store.wallHeight/2,d/2],size:[(w-door)/2,store.wallHeight,t]},
 {p:[0,2.99,d/2],size:[door,.52,t]},
 {p:[0,.56,-1.5],size:[6.5,1.12,.85],fixture:'counter'},
 {p:[-4.60,1.0,-.65],size:[.72,2.0,3.8],fixture:'shelves'},
 {p:[4.48,.43,1.5],size:[.88,.86,.88],fixture:'crate'},
 {p:[-4.6,1.57,4.62],size:[.16,3.14,.16],fixture:'porch-post'},
 {p:[4.6,1.57,4.62],size:[.16,3.14,.16],fixture:'porch-post'}
].map(box=>Object.freeze({...box,p:Object.freeze(box.p),size:Object.freeze(box.size)})));
export function wildernessSettlementObstacle(x,z,height=0,margin=0,vehicle=false){
 const pad=.18+Math.max(0,margin);
 for(const cabin of wildernessCabins){
  if(height<-.3||height>cabin.height)continue;
  const [u,v]=wildernessLocal(cabin,x,z);
  if(Math.abs(u)<cabin.width/2+pad&&Math.abs(v)<cabin.depth/2+pad)return true;
 }
 for(const tipi of wildernessTipis){
  if(height<-.3||height>tipi.poleHeight)continue;
  const radius=height<tipi.height?tipi.radius*Math.max(.08,1-Math.max(0,height)/tipi.height):.23;
  if(Math.hypot(x-tipi.p[0],z-tipi.p[1])*SCALE<radius+pad)return true;
 }
 for(const dwelling of wildernessTuleDwellings){
  if(height<-.3||height>wildernessTuleRoofHeight(dwelling,0)+.025)continue;
  const y=Math.max(0,height-wildernessTuleProfile.base)/dwelling.height;
  const radius=dwelling.radius*Math.sqrt(Math.max(0,1-y*y));
  if(Math.hypot(x-dwelling.p[0],z-dwelling.p[1])*SCALE<radius+wildernessTuleProfile.thatchOffset+pad)return true;
 }
 const [u,v]=wildernessLocal(store,x,z);
 if(height>=-.3&&height<=store.height){
  for(const box of wildernessStoreBoxes){
   if(vehicle&&box.fixture&&box.fixture!=='porch-post')continue;
   if(height>=box.p[1]-box.size[1]/2-.22&&height<=box.p[1]+box.size[1]/2&&
      Math.abs(u-box.p[0])<box.size[0]/2+pad&&Math.abs(v-box.p[2])<box.size[2]/2+pad)return true;
  }
  if(height>store.wallHeight-.2&&Math.abs(u)<w/2+.3+pad&&Math.abs(v)<d/2+.3+pad)return true;
  if(height>2.85&&height<3.3&&Math.abs(u)<5.2+pad&&v>3.4-pad&&v<4.9+pad)return true;
 }
 return false;
}
export function wildernessSettlementSolidHeight(x,z,{vehicle=false}={}){
 let top=0;
 for(const cabin of wildernessCabins){
  const [u,v]=wildernessLocal(cabin,x,z);
  if(Math.abs(u)<=cabin.width/2+.32&&Math.abs(v)<=cabin.depth/2+.32){
   top=Math.max(top,cabin.roofHeight-(cabin.roofHeight-cabin.wallHeight)*Math.min(1,Math.abs(u)/(cabin.width/2))+.10);
   if(u>1.62&&u<2.35&&v<-.87&&v>-1.7)top=Math.max(top,cabin.height);
  }
 }
 for(const tipi of wildernessTipis){
  const r=Math.hypot(x-tipi.p[0],z-tipi.p[1])*SCALE;
  if(r<tipi.radius+.12)top=Math.max(top,tipi.height*Math.max(0,1-r/tipi.radius));
  if(!vehicle&&r<.43)top=Math.max(top,tipi.poleHeight);
 }
 for(const dwelling of wildernessTuleDwellings){
  const [u,v]=wildernessLocal(dwelling,x,z),r=Math.hypot(u,v);
  top=Math.max(top,wildernessTuleRoofHeight(dwelling,r));
  // The closed mat and its willow frame sit slightly proud of the thatch.
  // Include that small front projection in the otherwise round flight solid.
  if(Math.abs(u)<dwelling.radius*wildernessTuleProfile.doorHalfWidthRatio&&v>0){
   const projectedV=Math.max(0,v-dwelling.radius*wildernessTuleProfile.doorProjectionRatio);
   const fraction=(u*u+projectedV*projectedV)/(dwelling.radius*dwelling.radius);
   if(fraction<1)top=Math.max(top,wildernessTuleProfile.base+dwelling.height*Math.min(wildernessTuleProfile.doorHeightRatio,Math.sqrt(1-fraction)));
  }
 }
 const [u,v]=wildernessLocal(store,x,z);
 if(Math.abs(u)<w/2+.3&&Math.abs(v)<d/2+.3)top=Math.max(top,store.roofHeight+.12);
 if(!vehicle&&Math.abs(u)<4.50&&v>3.72&&v<4.02)top=Math.max(top,store.height);
 if(Math.abs(u)<5.2&&v>3.4&&v<4.9)top=Math.max(top,3.25);
 return top;
}
export function wildernessReservedArea(x,z){
 if(Math.hypot(x-trailArrival.p[0],z-trailArrival.p[1])*SCALE<25)return true;
 if(wildernessWaterDistance(x,z)<3.4)return true;
 for(const cabin of [...wildernessCabins,wildernessGeneralStore]){
  const [u,v]=wildernessLocal(cabin,x,z);
  if(Math.abs(u)<cabin.width/2+5&&Math.abs(v)<cabin.depth/2+5)return true;
 }
 for(const tipi of wildernessTipis)if(Math.hypot(x-tipi.p[0],z-tipi.p[1])*SCALE<tipi.radius+5)return true;
 for(const dwelling of wildernessTuleDwellings)if(Math.hypot(x-dwelling.p[0],z-dwelling.p[1])*SCALE<dwelling.radius+5)return true;
 // Reserve a fan of open views from the original arrival to each settlement.
 for(const object of [...wildernessCabins,...wildernessTipis,...wildernessTuleDwellings,wildernessGeneralStore]){
  if(distanceToWildernessPath(x,z,[trailArrival.p,object.p])<5.8)return true;
 }
 if(distanceToWildernessPath(x,z,store.accessPath)<3.4)return true;
 return false;
}
