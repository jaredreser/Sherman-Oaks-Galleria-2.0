import {genestaParkPoint} from './genesta-park-plan.mjs';
import {venturaYaw} from './road-grid.mjs';

// The landmark is deliberately across Ventura from the game's Genesta Park.
// Coordinates are the shared map grid; local u/v and every radius are metres.
// +u follows Ventura east and +v points north, toward the park and street.
const M=.31,c=Math.cos(venturaYaw),s=Math.sin(venturaYaw),freeze=Object.freeze;
const anchor=freeze(genestaParkPoint(-3,-43));
export function encinoOakPoint(u,v){return [anchor[0]+(c*u-s*v)/M,anchor[1]+(-s*u-c*v)/M]}
export function encinoOakLocal(x,z){const dx=(x-anchor[0])*M,dz=(z-anchor[1])*M;return [c*dx-s*dz,-s*dx-c*dz]}
const ring=(y,r,u=0,v=0)=>freeze({y,r,u,v});
const baseRings=freeze([ring(0,2.22),ring(.42,1.90),ring(1.65,1.55,.04,.02)]);
const upperRings=freeze([baseRings.at(-1),ring(3.3,1.42,.18,.06),ring(5.1,1.20,.50,.15),ring(6.6,.96,.75,.20)]);
const limb=(a,b,r0,r1)=>freeze({a:freeze(a),b:freeze(b),r0,r1});
const branches=freeze([
 limb([.2,3.4,.05],[-2.4,6.1,.1],1.00,.77),limb([-2.4,6.1,.1],[-5.8,8.3,-.2],.77,.50),limb([-5.8,8.3,-.2],[-9.2,10.3,-.4],.50,.22),
 limb([.55,4.8,.1],[3.1,7.1,-.9],.94,.68),limb([3.1,7.1,-.9],[6.4,9.3,-1.5],.68,.42),limb([6.4,9.3,-1.5],[10.0,11.0,-2.1],.42,.18),
 limb([.5,4.5,.15],[-.8,7.4,3.1],.88,.62),limb([-.8,7.4,3.1],[-2.6,10.1,6.0],.62,.38),limb([-2.6,10.1,6.0],[-4.6,12.0,9.1],.38,.16),
 limb([.65,5.3,.2],[1.4,8.0,-3.3],.80,.59),limb([1.4,8.0,-3.3],[2.9,10.0,-6.2],.59,.36),limb([2.9,10.0,-6.2],[4.9,11.3,-9.4],.36,.14),
 limb([.75,6.2,.2],[-.6,9.0,-.5],.86,.62),limb([-.6,9.0,-.5],[-1.5,12.3,-1.4],.62,.39),limb([-1.5,12.3,-1.4],[-1.1,16.1,-2.0],.39,.16),
 limb([-2.4,6.1,.1],[-4.5,8.7,4.3],.54,.31),limb([-4.5,8.7,4.3],[-7.1,11.2,7.1],.31,.12),
 limb([-5.8,8.3,-.2],[-7.2,10.1,-3.5],.34,.19),limb([-7.2,10.1,-3.5],[-9.6,11.1,-6.8],.19,.07),
 limb([3.1,7.1,-.9],[5.5,9.8,3.7],.51,.29),limb([5.5,9.8,3.7],[8.5,11.7,6.7],.29,.11),
 limb([6.4,9.3,-1.5],[7.6,11.0,-5.1],.31,.16),limb([7.6,11.0,-5.1],[9.1,11.9,-7.6],.16,.07),
 limb([-.8,7.4,3.1],[1.5,10.3,6.0],.39,.22),limb([1.5,10.3,6.0],[4.1,12.6,9.3],.22,.08),
 limb([1.4,8.0,-3.3],[-2.1,10.3,-6.4],.37,.21),limb([-2.1,10.3,-6.4],[-4.4,11.5,-9.4],.21,.08),
 limb([-.6,9.0,-.5],[3.1,12.2,1.0],.46,.28),limb([3.1,12.2,1.0],[5.2,15.3,2.5],.28,.09),
 limb([-1.5,12.3,-1.4],[-4.8,14.4,-.8],.30,.15),limb([-4.8,14.4,-.8],[-6.3,16.1,1.1],.15,.06)
]);
const crown=(u,y,v,rx,ry,rz,tone)=>freeze({u,y,v,rx,ry,rz,tone});
const crowns=freeze([
 crown(0,14.1,0,8.5,4.5,7.3,1),crown(-6.7,12.4,-.8,6.4,4.1,6.0,0),crown(6.8,12.7,-1.8,6.1,4.4,5.5,2),
 crown(-1.9,13.5,6.1,7.0,4.4,5.9,2),crown(1.7,12.9,-7.0,6.7,4.0,5.8,0),crown(-6,11.8,6.3,5.4,3.6,5.2,1),
 crown(7,12.2,6.1,5.6,3.9,5.0,1),crown(-7,11.3,-6.0,5.8,3.6,5.0,0),crown(7,11.7,-6.6,5.2,3.8,5.1,1),
 crown(0,17.4,1.2,7,3.8,6.1,2),crown(-4.2,16.4,-2.0,6,3.4,5.7,1),crown(5,16.1,2.3,5.7,3.6,5.0,2)
]);
const sign=freeze({u:3.35,v:5.05,y:1.24,width:2.45,height:.66,depth:.085,bottom:.91,top:1.57});
const readerPoint=freeze(encinoOakPoint(0,6.8));
export const encinoOakTribute=freeze({id:'encino-oak',p:anchor,y:0,yaw:Math.PI+venturaYaw,aim:freeze([0,1.1,1.60]),
 eras:freeze(['brick','photo','modern','wilderness']),clue:'Across Ventura from Genesta Park, an ancient oak remembers the Valley.',external:true});
export const encinoOak=freeze({id:'encino-oak',name:'The Encino Oak',anchor,point:encinoOakPoint,baseRings,upperRings,branches,crowns,sign,
 fullHeight:21.2,stumpHeight:1.80,rootRadius:3.3,readerPoint,
 walkRoute:freeze([encinoOakPoint(3,19),encinoOakPoint(3,9),readerPoint].map(freeze)),
 visitorStop:freeze({id:'encino-oak',name:'The Encino Oak',directoryName:'Encino Oak · across from Genesta Park',
  p:freeze(encinoOakPoint(0,22)),target:anchor,level:0,height:0,outdoor:true,regional:true,shared:true,pitch:.23,fov:68})});
export function encinoOakReservedAt(x,z,margin=0){const [u,v]=encinoOakLocal(x,z);return (u/(14+margin))**2+(v/(14+margin))**2<1}

function stemParts(u,v,rings,margin=0){
 const parts=[];
 for(let i=1;i<rings.length;i++){
  const a=rings[i-1],b=rings[i],du=b.u-a.u,dv=b.v-a.v,length=du*du+dv*dv;
  const t=length?Math.max(0,Math.min(1,((u-a.u)*du+(v-a.v)*dv)/length)):0;
  const r=Math.max(a.r,b.r)+.04+margin;
  if(Math.hypot(u-a.u-du*t,v-a.v-dv*t)<r)parts.push([a.y,b.y]);
 }
 return parts;
}
// A limb contributes only its own narrow projected cylinder. There is no
// canopy-sized invisible wall at ground level, including underneath the limbs.
function limbPart(u,v,l,margin=0){
 const [ax,ay,az]=l.a,[bx,by,bz]=l.b,dx=bx-ax,dz=bz-az,dd=dx*dx+dz*dz,maxR=Math.max(l.r0,l.r1)+.04+margin;
 const closest=dd?Math.max(0,Math.min(1,((u-ax)*dx+(v-az)*dz)/dd)):0;
 if(Math.hypot(u-ax-dx*closest,v-az-dz*closest)>maxR)return null;
 let bottom=Infinity,top=-Infinity;
 // Tapered, sloping wood sampled over the short relevant interval, rather
 // than using a full branch bounding box that would obstruct empty space.
 const dt=dd?maxR/Math.sqrt(dd):1;
 const start=Math.max(0,closest-dt),end=Math.min(1,closest+dt);
 for(let i=0;i<=10;i++){
  const t=start+(end-start)*i/10,r=l.r0+(l.r1-l.r0)*t+.04+margin,d=Math.hypot(u-ax-dx*t,v-az-dz*t);
  if(d>r)continue;
  const extent=Math.sqrt(Math.max(0,r*r-d*d)),y=ay+(by-ay)*t;
  bottom=Math.min(bottom,y-extent);top=Math.max(top,y+extent);
 }
 return top===-Infinity?null:[bottom,top];
}
function crownPart(u,v,q,margin=0){
 const distance=((u-q.u)/(q.rx+margin))**2+((v-q.v)/(q.rz+margin))**2;
 if(distance>=1)return null;
 const extent=q.ry*Math.sqrt(1-distance);return [q.y-extent,q.y+extent];
}
function partsAt(u,v,era,ignoreTrees=false,margin=0,from=-Infinity,to=Infinity){
 if(Math.abs(u)>15+margin||Math.abs(v)>15+margin)return [];
 const parts=[];
 if(!ignoreTrees){
  parts.push(...stemParts(u,v,baseRings,margin));
  if(era==='modern'){
   if(Math.hypot(u-.04,v-.02)<1.60+margin)parts.push([1.65,1.72]);
  }else{
   parts.push(...stemParts(u,v,upperRings,margin));
   for(const l of branches){
    const r=Math.max(l.r0,l.r1)+.04+margin;
    if(Math.min(l.a[1],l.b[1])-r>to||Math.max(l.a[1],l.b[1])+r<from)continue;
    const p=limbPart(u,v,l,margin);if(p)parts.push(p);
   }
   for(const q of crowns){
    if(q.y-q.ry>to||q.y+q.ry<from)continue;
    const p=crownPart(u,v,q,margin);if(p)parts.push(p);
   }
  }
 }
 if(era!=='wilderness'){
  if(Math.abs(u-sign.u)<sign.width/2+margin&&Math.abs(v-sign.v)<sign.depth/2+.025+margin)parts.push([sign.bottom,sign.top]);
  for(const offset of [-.94,.94])if(Math.hypot(u-sign.u-offset,v-sign.v)<.075+margin)parts.push([0,sign.top+.04]);
 }
 return parts;
}
export function encinoOakGroundBlocked(x,z,y=0,bodyHeight=1.64,era='brick',margin=0){
 const [u,v]=encinoOakLocal(x,z);
 return partsAt(u,v,era,false,Math.max(0,margin),y,y+bodyHeight).some(([bottom,top])=>y<top-.045&&y+bodyHeight>bottom+.025);
}
export const encinoOakVehicleBlocked=(x,z,y=0,bodyHeight=1.55,era='brick',margin=0)=>encinoOakGroundBlocked(x,z,y,bodyHeight,era,margin);
export function encinoOakFlightHeight(x,z,{era='brick',ignoreTrees=false}={}){
 let top;for(const p of partsAt(...encinoOakLocal(x,z),era,ignoreTrees))top=Math.max(top??-Infinity,p[1]);return top;
}
export function encinoOakHeight(x,z,previous=0,era='brick',bodyHeight=1.64){
 let floor;for(const [bottom,top] of partsAt(...encinoOakLocal(x,z),era)){
  if(Math.abs(previous-top)<=.40)floor=Math.max(floor??-Infinity,top);
  else if(previous<top-.045&&previous+bodyHeight>bottom+.025)return null;
 }
 return floor;
}
