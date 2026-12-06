import * as T from './vendor/three.module.min.js';
import {venturaYaw} from './road-grid.mjs';
import {montanaBank as site} from './montana-bank-plan.mjs';

// A small period bank with tall windows, brick piers and a recessed public
// lobby. Its narrow footprint fits between the existing neighboring fixtures.
export function buildMontanaBank({material,box,panel,beam,cylinder,shape,at,add,canvasMap,snowCaps}){
 const {point,shop:[w,n,e,s]}=site;
 const mat=(name,color,extra={})=>material('Valley Bank '+name,color,extra);
 const ivory=mat('limestone trim',0xe5d8bc),brick=mat('warm red brick',0x966956,{roughness:.91});
 const dark=mat('bronze window frames',0x4c4840,{metalness:.22,roughness:.52});
 const glass=mat('blue window glass',0x6c969c,{side:T.DoubleSide,transparent:true,opacity:.32,depthWrite:false});
 const teal=mat('green enamel',0x355b58),black=mat('recessed shadow',0x263f42);
 const stone=mat('terrazzo floor',0xc9c0ae),paving=mat('sidewalk',0xc2b6a3),asphalt=mat('lot asphalt',0x555b5b);
 const paint=mat('traffic paint',0xe6dfc7),wood=mat('walnut counters',0x79543b),seat=mat('waiting chair upholstery',0x747d66);
 const leaf=mat('clipped planter shrubs',0x526c4b),soil=mat('planter soil',0x514f42);
 const lit=mat('warm wall lamps',0xffe5b6,{emissive:0xf8cd85,emissiveIntensity:.25});
 const part=(u,v,y,width,height,depth,m)=>box(point(u,v),y,width,height,depth,m,venturaYaw);
 const line=(u,v,eu,ev,y,height,depth,m)=>panel(point(u,v),point(eu,ev),y,height,depth,m);
 const floor=([a,b,c,d],y,m)=>shape([[a,b],[c,b],[c,d],[a,d]].map(p=>point(...p)),[],y,m);
 const rod=(u,v,y,eu,ev,ey,r,m)=>beam(point(u,v),y,point(eu,ev),ey,r,m);
 function art(a,b,y,h,m){
  const A=at(point(...b),y),B=at(point(...a),y),d=B.clone().sub(A),g=new T.PlaneGeometry(d.length(),h);
  add(g,m,A.add(B).multiplyScalar(.5),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-Math.atan2(d.z,d.x)));g.dispose();
 }
 function signTexture(label,sub){
  const tex=canvasMap(768,192,(g,W,H)=>{
   g.fillStyle='#294c49';g.fillRect(0,0,W,H);g.strokeStyle='#d3bc81';g.lineWidth=5;g.strokeRect(8,8,W-16,H-16);
   g.fillStyle='#f4e9cb';g.textAlign='center';g.textBaseline='middle';g.font='bold 76px Georgia,serif';g.fillText(label,W*.5,sub?H*.42:H*.51,W*.92);
   if(sub){g.font='22px Arial,sans-serif';g.fillText(sub,W*.5,H*.81,W*.90)}
  });return mat(label+' sign',0xffffff,{map:tex,roughness:.7});
 }
 const sign=signTexture('VALLEY BANK','NEIGHBORHOOD BANKING'),hours=signTexture('ATM','24 HOUR BANKING');
 floor(site.lotLocal,.007,asphalt);floor([-31.1,0,-20.9,2.4],.019,paving);
 floor([-23.0,2.4,-20.9,16.42],.021,paving);floor([w-.2,12.6,e+.2,16.42],.022,paving);
 for(const u of [-28.0,-24.4])line(u,5.1,u,11.8,.027,.012,.08,paint);
 line(-28,11.8,-24.4,11.8,.027,.012,.08,paint);
 for(const v of [3.1,4.25])line(-28.15,v,-24.25,v,.027,.014,.10,paint);
 // Solid side and rear walls surround the open front lobby.
 floor(site.shop,.027,stone);
 for(const u of [w,e])part(u,(n+s)*.5,2.39,.22,4.78,s-n,brick);
 part((w+e)*.5,s,2.39,e-w,4.78,.22,brick);
 part((w+e)*.5,26.10,2.38,e-w,4.76,.19,ivory);
 part((w+e)*.5,(n+s)*.5,site.roof-.11,e-w+.16,.22,s-n+.15,ivory);
 for(const u of [w,e])part(u,(n+s)*.5,site.roof+.085,.24,.21,s-n,ivory);
 part((w+e)*.5,s,site.roof+.085,e-w,.21,.24,ivory);
 // Brick pilasters and recessed blue glazing give the small facade depth.
 for(const u of [w,w+2.40,e-2.4,e]){
  part(u,n-.02,2.59,.34,5.18,.39,brick);
  part(u,n-.09,.36,.50,.72,.55,ivory);part(u,n-.09,4.36,.49,.20,.55,ivory);
 }
 for(const [a,b] of [[w+.18,site.door[0]],[site.door[1],e-.18]]){
  part((a+b)/2,n,.37,b-a,.74,.22,ivory);
  part((a+b)/2,n,2.06,b-a,2.67,.05,glass);
  part((a+b)/2,n-.04,3.43,b-a,.11,.12,dark);
  for(const u of [a,b,(a+b)/2])part(u,n-.04,2.07,.065,2.77,.10,dark);
  part((a+b)/2,n-.05,2.05,b-a,.065,.10,dark);
 }
 // Open central doorway, with sidelights and handles on the fixed glazing.
 for(const u of site.door)part(u,n-.03,1.72,.10,3.44,.14,dark);
 part((site.door[0]+site.door[1])*.5,n-.03,3.40,site.door[1]-site.door[0],.12,.15,dark);
 for(const u of [site.door[0]-.18,site.door[1]+.18])rod(u,n-.12,.90,u,n-.12,1.49,.025,dark);
 part((w+e)*.5,n+.53,5.40,e-w+.16,1.82,1.23,ivory);
 part((w+e)*.5,n-.11,6.22,e-w+.33,.26,.30,ivory);
 part((w+e)*.5,n-.12,4.52,e-w+.24,.17,.30,ivory);
 art([w+.69,n-.238],[e-.69,n-.238],5.40,.93,sign);
 const [cw,cn,ce,cs]=site.canopy;
 part((cw+ce)/2,(cn+cs)/2,(site.canopyBottom+site.canopyTop)/2,ce-cw,site.canopyTop-site.canopyBottom,cs-cn,teal);
 line(cw,cn,ce,cn,site.canopyTop-.045,.09,.13,ivory);
 for(const u of [w+.43,e-.43]){part(u,n-.24,2.70,.24,.41,.20,dark);part(u,n-.353,2.71,.15,.26,.03,lit)}
 // A walk-up ATM lives in the east window bay, clear of the entrance.
 part(e-.83,n-.18,1.12,.77,1.53,.38,teal);part(e-.83,n-.382,1.35,.57,.36,.025,black);
 part(e-.83,n-.40,1.35,.40,.23,.008,glass);part(e-.83,n-.39,.98,.46,.055,.015,dark);
 art([e-1.25,n-.406],[e-.42,n-.406],2.09,.31,hours);
 // Simple visible teller stations, writing desk and waiting chairs.
 const [tw,tn,te,ts]=site.counter;
 part((tw+te)/2,(tn+ts)/2,.56,te-tw,1.12,ts-tn,wood);
 part((tw+te)/2,(tn+ts)/2,1.16,te-tw+.10,.10,ts-tn+.10,dark);
 for(const u of [-28.6,-26.3,-24.0]){
  part(u,25.72,1.68,.06,1.00,.08,dark);part(u,25.72,2.16,1.64,.06,.08,dark);
  part(u,25.36,1.25,.58,.11,.28,ivory);
 }
 for(const [u,v] of site.chairs){
  part(u,v,.48,.73,.15,.70,seat);part(u-.31,v,.80,.12,.64,.70,seat);
  for(const a of [-.25,.25])for(const b of [-.23,.23])part(u+a,v+b,.24,.035,.48,.035,dark);
 }
 part(-23.0,21.50,.92,.95,.11,2.10,wood);
 for(const v of [20.70,22.30])part(-23.0,v,.45,.075,.90,.075,dark);
 for(const u of [-28.7,-25.7,-23.3])part(u,20.8,4.59,1.24,.06,.35,lit);
 part(-27.2,28.95,5.22,2.0,.80,1.9,dark);part(-27.2,28.95,5.66,2.09,.07,1.99,ivory);
 // Two clipped shrubs frame the bank entry while leaving the van's drive clear.
 const shrub=new T.IcosahedronGeometry(1,1),q=new T.Quaternion();
 for(const [u,v] of site.planters){
  cylinder(point(u,v),.26,.44,.52,ivory);cylinder(point(u,v),.531,.37,.014,soil);
  add(shrub,leaf,at(point(u,v),.85),q,new T.Vector3(.38,.33,.38));
 }
 shrub.dispose();
 if(snowCaps){floor(site.shop,site.roof+.012,snowCaps);floor(site.canopy,site.canopyTop+.012,snowCaps)}
}
