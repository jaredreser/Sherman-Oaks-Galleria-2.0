import * as T from './vendor/three.module.min.js';
import {gridMetres as M} from './district-plan.mjs';
import {foodCourtTablesForEra,foodCourtPlantersForEra} from './food-court-plan.mjs';
import {foodCourtRenovation} from './renovated-food-court-plan.mjs';

// An interpretive 1992-93 finish layer. The shared plan owns every occupied
// footprint; this module adds no hidden wall across the public corridor.
export function buildRenovatedFoodCourt(ctx,{eastTerminus=foodCourtRenovation.eastTerminus.mode}={}){
 const {base,at,add,box,panel,cylinder,beam,quad,shape,material,
  cream,green,metal,brass,soil,leaf,lilyBlade,glass,glow}=ctx;
 const permitted=foodCourtRenovation.eastTerminus.modes;
 if(!permitted.includes(eastTerminus))throw new RangeError('Unknown food-court east terminus: '+eastTerminus);
 const terra=material('renovated court terra cotta',0xb87e63,{roughness:.35});
 const enamel=material('renovated dining ivory enamel',0xf6efdc,{roughness:.25,metalness:.09});
 const seat=material('renovated dining sage',0x5b7c6a,{roughness:.66});
 const flowerColors=[0xb95074,0xe5c1b5,0xf7efdd,0xd88b9d].map((c,i)=>
  material('renovated seasonal flower '+i,c,{roughness:.82}));
 const pollen=material('renovated flower pollen',0xe3be6b,{roughness:.86});
 const flower=new T.SphereGeometry(1,6,4),rotation=new T.Quaternion();
 const yaw=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),a);
 const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 const local=(p,x,z,a=0)=>[p[0]+(Math.cos(a)*x+Math.sin(a)*z)/M,p[1]+(-Math.sin(a)*x+Math.cos(a)*z)/M];

 // Light marble covers the common floor. Narrow bands and inset diamonds
 // articulate the principal east-west route without changing its elevation.
 for(const z of [152.2,164.8])panel([148,z],[241,z],base+.012,.014,.085,green);
 for(const x of [160,176,192,208,224,239]){
  const z=158.5,r=.27/M;
  shape([[x-r,z],[x,z-r],[x+r,z],[x,z+r]],[],base+.023,terra);
 }

 for(const p of foodCourtTablesForEra('photo')){
  cylinder(p,base+.765,.57,.075,brass,true);
  cylinder(p,base+.803,.548,.022,enamel,true);
  cylinder(p,base+.39,.055,.74,metal,true);
  cylinder(p,base+.036,.23,.045,metal,true);
  for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
   const q=local(p,0,.82,a);
   cylinder(q,base+.46,.205,.065,seat,true);
   for(const side of [-1,1]){
    beam(local(q,side*.145,-.11,a),base+.08,local(q,side*.145,.11,a),base+.435,.022,metal);
    beam(local(q,side*.145,.11,a),base+.10,local(q,side*.145,-.11,a),base+.435,.022,metal);
    beam(local(q,side*.145,.11,a),base+.44,local(q,side*.145,.16,a),base+.88,.019,metal);
   }
   for(const h of [.64,.77])panel(local(q,-.17,.15,a),local(q,.17,.15,a),base+h,.078,.028,enamel);
   beam(local(q,-.16,.16,a),base+.88,local(q,.16,.16,a),base+.88,.022,brass);
  }
 }

 for(const bed of foodCourtPlantersForEra('photo')){
  const dx=bed.b[0]-bed.a[0],dz=bed.b[1]-bed.a[1],a=-Math.atan2(dz,dx);
  box(bed.center,base+bed.height/2,bed.length,bed.height,bed.width,cream,a);
  box(bed.center,base+.09,bed.length+.022,.13,bed.width+.022,green,a);
  box(bed.center,base+bed.height-.025,bed.length+.07,.055,bed.width+.07,brass,a);
  box(bed.center,base+bed.height+.008,bed.length-.07,.018,bed.width-.07,soil,a);
  const count=Math.ceil(bed.length/.33);
  for(let i=0;i<count;i++){
   const p=mix(bed.a,bed.b,(i+.5)/count),origin=at(p,base+bed.height+.025);
   for(let j=0;j<8;j++){
    const bearing=j*2.4+i*.71;
    add(lilyBlade,leaf[(i+j)%leaf.length],origin,yaw(-bearing),new T.Vector3(.15,.20+.025*(j%3),.15));
   }
   for(let j=0;j<3;j++){
    const angle=i*.91+j*2.1,tip=origin.clone().add(new T.Vector3(Math.cos(angle)*.11,.22+.04*(j%2),Math.sin(angle)*.11));
    add(flower,flowerColors[(i+j)%flowerColors.length],tip,rotation,new T.Vector3(.068,.031,.068));
    add(flower,pollen,tip.clone().add(new T.Vector3(0,.025,0)),rotation,new T.Vector3(.018,.014,.018));
   }
  }
 }

 // The documentary evidence supports the long sightline, but does not settle
 // whether the terminal wall had exterior glazing. The default is a pale,
 // skylit end wall with a high light cove, not an invented outdoor view.
 const {a,b}=foodCourtRenovation.eastTerminus;
 if(eastTerminus!=='opaque'){
  const wash=material('renovated east skylight wash',0xf5f3e6,{emissive:0xdce5d9,emissiveIntensity:.16,roughness:.80});
  panel(a,b,base+2.23,4.34,.035,wash);
  panel(a,b,base+4.40,.15,.24,cream);
  panel(a,b,base+4.31,.022,.28,glow);
  panel(a,b,base+.11,.18,.045,green);
  if(eastTerminus==='glazed'){
   // A provisional internal screen can be selected without altering the
   // historic outer-wall polygon or giving access through that wall.
   const shift=p=>[p[0]-.12/M,p[1]+.12/M],ga=shift(a),gb=shift(b);
   quad([at(ga,base+.24),at(gb,base+.24),at(gb,base+4.22),at(ga,base+4.22)],glass);
   for(const t of [0,1/3,2/3,1]){
    const p=mix(ga,gb,t);beam(p,base+.22,p,base+4.24,.045,metal,true);
   }
  }
 }
 flower.dispose();
 return {eastTerminus,tables:foodCourtTablesForEra('photo').length};
}
