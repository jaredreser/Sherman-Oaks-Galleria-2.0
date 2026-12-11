import {createTimeMachine} from './delorean.mjs';
import {createMovieVehicle} from './movie-vehicles.mjs';
import {createHiddenTvVehicle} from './hidden-tv-vehicles.mjs';
import {createHiddenFilmVehicle} from './hidden-film-vehicles.mjs';
import {createOptimusPrime} from './optimus-prime.mjs';
import {createGarageLegendVehicle} from './garage-legends.mjs';
import {garageLegendIds} from './garage-legends-plan.mjs';
import {createCartoonVehicle} from './cartoon-vehicles.mjs';
import {cartoonVehicleIds} from './cartoon-vehicles-plan.mjs';
import {createFireTruck} from './fire-truck.mjs';
import {fireTruckSpec} from './fire-truck-plan.mjs';
import {createAngelyneCorvette} from './angelyne-corvette.mjs';
import {angelyneCorvetteSpec} from './angelyne-corvette-plan.mjs';
import {createMontanaRealtyVan} from './montana-realty-van.mjs';
import {montanaVanSpec} from './montana-bank-plan.mjs';
import {createAirwolf} from './airwolf.mjs';
import {airwolfHome} from './airwolf-plan.mjs';
import * as T from './vendor/three.module.min.js';
import {world} from './plan.mjs';
import {fleetHomes} from './driving.mjs';

// Paint, glass, brightwork, lenses and wheels are
// colored vertices; vehicle bodies share a material. Montana's two side
// badges additionally share the small supplied logo image.
function automobile(profile) {
 const paint=0xff00ff,roof=0x00ff00;
 const pos=[],rgb=[], swatches=new Map();
 const dark=0x302f32, rubber=0x242229, chrome=0xbcc2be, glass=0x405967, pale=0x748b90;
 function tri(a,b,c,ink){
  pos.push(...a,...b,...c);
  if(!swatches.has(ink))swatches.set(ink,new T.Color(ink));
  const col=swatches.get(ink);
  for(let i=0;i<3;i++)rgb.push(Math.round(col.r*255),Math.round(col.g*255),Math.round(col.b*255));
 }
 function quad(a,b,c,d,ink){tri(a,b,c,ink);tri(a,c,d,ink)}
 function box(x,y,z,w,h,l,col){
  const a=x-w/2,b=x+w/2,lo=y-h/2,hi=y+h/2,n=z-l/2,s=z+l/2;
  quad([a,lo,n],[a,hi,n],[b,hi,n],[b,lo,n],col);
  quad([b,lo,s],[b,hi,s],[a,hi,s],[a,lo,s],col);
  quad([b,lo,n],[b,hi,n],[b,hi,s],[b,lo,s],col);
  quad([a,lo,s],[a,hi,s],[a,hi,n],[a,lo,n],col);
  quad([a,hi,n],[a,hi,s],[b,hi,s],[b,hi,n],col);
  quad([a,lo,s],[a,lo,n],[b,lo,n],[b,lo,s],col);
 }
 const coupe=profile==='coupe', wagon=profile==='wagon';
 // Draw the lower body as transverse sections, including both wheel arches.
 const rows=[
  [-2.11,.47,.75,.78],[-1.71,.32,.84,.88],[-1.65,.51,.85,.89],[-1.52,.64,.86,.89],
  [-1.30,.70,.87,.89],[-1.07,.64,.88,.89],[-.95,.50,.89,.89],[-.91,.31,.89,.89],
  [.91,.31,.88,.89],[.95,.50,.88,.89],[1.07,.64,.88,.89],[1.30,.70,.88,.89],
  [1.52,.64,.88,.89],[1.65,.51,.88,.89],[1.71,.32,.88,.88],[2.08,.44,.81,.83]
 ];
 const body=rows.map(([z,b,t,w])=>[
  [-w+.055,b,z],[w-.055,b,z],[w,b+.045,z],[w,t-.085,z],[w-.075,t,z],
  [-w+.075,t,z],[-w,t-.085,z],[-w,b+.045,z]
 ]);
 for(let k=1;k<body.length;k++)for(let i=0;i<8;i++){
  const j=(i+1)%8;quad(body[k-1][i],body[k-1][j],body[k][j],body[k][i],i===0?dark:paint);
 }
 for(let i=1;i<7;i++){
  tri(body[0][0],body[0][i+1],body[0][i],paint);
  tri(body.at(-1)[0],body.at(-1)[i],body.at(-1)[i+1],paint);
 }
 // A folded roof section gives the coupe its long, raked hatch and the wagon
 // an almost upright backlight. The thin glass panels sit inside body-color pillars.
 const footN=-.95,roofN=-.46,roofS=wagon?1.36:coupe?.50:.64,footS=wagon?1.72:coupe?1.53:1.16;
 const sillY=.887,roofY=wagon?1.45:1.385,bw=.775,tw=.655;
 const foot=(side,z)=>[side*bw,sillY,z], top=(side,z)=>[side*tw,roofY,z];
 quad(foot(-1,footN),top(-1,roofN),top(1,roofN),foot(1,footN),roof);
 quad(foot(1,footS),top(1,roofS),top(-1,roofS),foot(-1,footS),roof);
 quad(top(-1,roofN),top(-1,roofS),top(1,roofS),top(1,roofN),roof);
 function screen(front){
  const z0=front?footN:footS,z1=front?roofN:roofS, offset=front?-.009:.009;
  const p=(x,u,layer=1)=>[x*((1-u)*bw+u*tw-.042),sillY+(roofY-sillY)*u,z0+(z1-z0)*u+offset*layer];
  const pane=(a,b,c,d,ink)=>front?quad(a,b,c,d,ink):quad(d,c,b,a,ink);
  pane(p(-1,.054),p(-1,.944),p(1,.944),p(1,.054),dark);
  const points=[p(-.978,.087,1.4),p(-.978,.915,1.4),p(.978,.915,1.4),p(.978,.087,1.4)];
  const low=front?0x3f5660:0x394b54,high=front?0x8499a0:0x718893;
  const inks=front?[low,high,high,low]:[low,high,high,low].reverse();
  if(!front)points.reverse();
  for(const v of [0,1,2,0,2,3]){
   const c=new T.Color(inks[v]);pos.push(...points[v]);
   rgb.push(Math.round(c.r*255),Math.round(c.g*255),Math.round(c.b*255));
  }
  if(coupe&&front)for(const x of [-.75,.12]){
   pane(p(x,.105,1.9),p(x+.49,.144,1.9),p(x+.50,.132,1.9),p(x,.094,1.9),dark);
  }
  if(coupe&&!front)for(let line=0;line<5;line++){
   const u=.19+line*.137;pane(p(-.91,u,1.9),p(-.91,u+.006,1.9),p(.91,u+.006,1.9),p(.91,u,1.9),0x596367);
  }
 }
 screen(true);screen(false);
 for(const side of [-1,1]){
  const panel=(a,b,c,d,ink)=>side>0?quad(a,b,c,d,ink):quad(d,c,b,a,ink);
  panel(foot(side,footN),top(side,roofN),top(side,roofS),foot(side,footS),paint);
  const p=(z,u)=>[side*(bw+(tw-bw)*u+.008),sillY+(roofY-sillY)*u,z];
  const upper=.91,lower=.065;
  const pillar=coupe?.36:.10;
  panel(p(footN+.106,lower),p(roofN+.045,upper),p(pillar-.035,upper),p(pillar-.035,lower),pale);
  panel(p(pillar+.032,lower),p(pillar+.032,upper),p(roofS-.042,upper),p(footS-.135,lower),glass);
  if(wagon)panel(p(.81,lower),p(.81,upper),p(.865,upper),p(.865,lower),dark);
  // Pinstripe, rubbing strip, recessed handle, remote mirror and tilt-out vent.
  // Follow the actual side stamping so the pinstripe doesn't disappear on the hood.
  for(let i=1;i<rows.length;i++){
   const a=rows[i-1],b=rows[i];
   const stripe=(r,dy)=>[side*(r[3]+.002),r[2]-.102+dy,r[0]];
   panel(stripe(a,0),stripe(a,.013),stripe(b,.013),stripe(b,0),roof);
  }
  if(coupe){
   const edge=(z,y)=>[side*.892,y,z];
   for(const [z0,z1] of [[-.81,-.78],[.66,.50]]){
    panel(edge(z0,.784),edge(z0+.009,.784),edge(z1+.009,.386),edge(z1,.386),dark);
   }
  }
  box(side*.882,.49,.01,.018,.065,1.82,dark);
  box(side*.892,.741,.21,.018,.058,.185,dark);
  box(side*.903,.75,.21,.015,.02,.140,chrome);
  box(side*.883,.936,-.68,.19,.12,.19,paint);
  if(!coupe)box(side*.892,.741,.79,.019,.041,.15,chrome);
  for(const z of [-1.30,1.30]){
   const N=coupe?16:12, cy=.310;
   const circle=(r,x,i)=>[side*x,cy+Math.sin(i*2*Math.PI/N)*r,z+Math.cos(i*2*Math.PI/N)*r];
   for(let i=0;i<N;i++){
    const j=i+1;
    const outward=(a,b,c,ink)=>side>0?tri(a,c,b,ink):tri(a,b,c,ink);
    const edge=(a,b,c,d,ink)=>side>0?quad(d,c,b,a,ink):quad(a,b,c,d,ink);
    edge(circle(.310,.733,i),circle(.310,.733,j),circle(.310,.889,j),circle(.310,.889,i),rubber);
    edge(circle(.310,.889,i),circle(.310,.889,j),circle(.285,.910,j),circle(.285,.910,i),rubber);
    if(i<N/2)outward([side*.723,cy,z],circle(.394,.723,i),circle(.394,.723,j),0x24242b);
    outward([side*.911,cy,z],circle(.286,.911,i),circle(.286,.911,j),rubber);
    const innerCenter=[side*.730,cy,z];
    outward(innerCenter,circle(.310,.730,j),circle(.310,.730,i),rubber);
    outward([side*.914,cy,z],circle(.190,.914,i),circle(.190,.914,j),chrome);
    outward([side*.917,cy,z],circle(.144,.917,i),circle(.144,.917,j),i%2===0?0x54616a:0x9aa4a3);
    if(coupe)outward([side*.919,cy,z],circle(.065,.919,i),circle(.065,.919,j),0xd0ccc0);
   }
  }
 }
 for(const side of [-1,1]){
  // Two raised hood creases catch skylight along the long bonnet.
  const x=side*.47;
  quad([x-.006,.789,-1.95],[x-.006,.889,-.99],[x+.006,.889,-.99],[x+.006,.789,-1.95],paint);
 }
 // Laminated bumpers, sealed-beam headlamps, slatted grille and segmented tail lamps.
 for(const [z,w] of [[-2.11,1.69],[2.09,1.72]]){
  box(0,.466,z,w,.147,.145,dark);box(0,.527,z,w+.01,.027,.15,chrome);
 }
 box(0,.657,-2.116,.69,.145,.021,dark);
 for(let j=0;j<3;j++)box(0,.61+j*.045,-2.133,.66,.009,.012,chrome);
 for(const side of [-1,1]){
  box(side*.59,.658,-2.122,.446,.165,.031,chrome);
  for(const x of [.495,.684])box(side*x,.66,-2.144,.169,.114,.018,0xffe9b7);
  box(side*.711,.557,-2.134,.178,.038,.018,0xee973a);
  box(side*.565,.670,2.087,.516,.191,.035,dark);
  box(side*.586,.669,2.111,.415,.138,.020,0xae3035);
  box(side*.431,.669,2.123,.043,.129,.008,0xf1d4ac);
 }
 box(0,.632,2.105,.352,.168,.026,chrome);
 box(0,.633,2.122,.322,.14,.009,0x293a59);
 if(coupe){
  // Blue-and-gold California-era plate, readable when a visitor walks behind the hatch.
  const glyphs=['111100111001111','111101101101111','111100101101111','000000000000000','111101111101111','010110010010111'];
  for(let g=0;g<glyphs.length;g++)for(let j=0;j<15;j++)if(glyphs[g][j]==='1'){
   const x=-.135+g*.046+(j%3)*.013,y=.666-Math.floor(j/3)*.017,z=2.128;
   quad([x,y,z],[x,y-.013,z],[x+.011,y-.013,z],[x+.011,y,z],0xf4cf78);
  }
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geometry.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true));
 geometry.computeVertexNormals();geometry.computeBoundingSphere();
 return geometry;
}

export function createMotorcars(scene){
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.46,metalness:.16});
 const fleet=new T.Group();fleet.name='Galleria motorcars';fleet.userData.noWorldDamage=true;scene.add(fleet);
 const forms=new Map(),variants=new Map();
 const timeMachine=createTimeMachine(),airwolf=createAirwolf(material);
 function car({id,profile,paint,roof,name}){
  if(cartoonVehicleIds.has(id)){
   const model=createCartoonVehicle(id,material);model.name=name;fleet.add(model);return model;
  }
  if(garageLegendIds.has(id)){
   const model=createGarageLegendVehicle(id,material);model.name=name;fleet.add(model);return model;
  }
  if(profile===montanaVanSpec.profile){
   const model=createMontanaRealtyVan(material);model.name=name;fleet.add(model);return model;
  }
  if(profile===angelyneCorvetteSpec.profile){
   const model=createAngelyneCorvette(material);model.name=name;fleet.add(model);return model;
  }
  if(profile===fireTruckSpec.profile){
   const model=createFireTruck(material);model.name=name;fleet.add(model);return model;
  }
  if(profile==='DeLorean'){fleet.add(timeMachine.root);return timeMachine.root}
  if(profile===airwolfHome.profile){fleet.add(airwolf.root);return airwolf.root}
  if(profile==='Optimus Prime'){
   const model=createOptimusPrime(material);model.name=name;fleet.add(model);return model;
  }
  if(profile==='Ecto-1'||profile==='A-Team van'){
   const model=createMovieVehicle(profile,material);model.name=name;fleet.add(model);return model;
  }
  if(profile==='Turtle van'||profile==='KITT'){
   const model=createHiddenTvVehicle(profile,material);model.name=name;fleet.add(model);return model;
  }
  if(profile==='Ferris Ferrari'||profile==='1989 Batmobile'){
   const model=createHiddenFilmVehicle(profile,material);model.name=name;fleet.add(model);return model;
  }
  const key=profile+'/'+paint+'/'+roof;
  if(!variants.has(key)){
   if(!forms.has(profile))forms.set(profile,automobile(profile));
   const form=forms.get(profile),geometry=new T.BufferGeometry();
   geometry.setAttribute('position',form.attributes.position);
   geometry.setAttribute('normal',form.attributes.normal);
   geometry.boundingSphere=form.boundingSphere;
   const colors=form.attributes.color.array.slice();
   const bodyColor=new T.Color(paint),roofColor=new T.Color(roof);
   for(let i=0;i<colors.length;i+=3){
    const ink=colors[i]===255&&colors[i+2]===255?bodyColor:colors[i+1]===255&&colors[i]===0?roofColor:null;
    if(ink){colors[i]=Math.round(ink.r*255);colors[i+1]=Math.round(ink.g*255);colors[i+2]=Math.round(ink.b*255)}
   }
   geometry.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true));
   variants.set(key,geometry);
  }
  const mesh=new T.Mesh(variants.get(key),material);
  mesh.name=name;mesh.rotation.order='YXZ';fleet.add(mesh);return mesh;
 }
 // A pooled transparent footprint grounds parked cars without a dynamic shadow map.
 const verts=[],tints=[],slices=20;
 function contactPoint(u,a,alpha){
  const sx=Math.cos(a),sz=Math.sin(a),curve=v=>Math.sign(v)*Math.pow(Math.abs(v),.64);
  verts.push(curve(sx)*.99*u,.018,curve(sz)*2.17*u);tints.push(.12,.11,.15,alpha);
 }
 for(let i=0;i<slices;i++){
  const a=-i*Math.PI*2/slices,b=-(i+1)*Math.PI*2/slices;
  contactPoint(0,0,.57);contactPoint(.84,a,.45);contactPoint(.84,b,.45);
  contactPoint(.84,a,.45);contactPoint(1,a,0);contactPoint(1,b,0);
  contactPoint(.84,a,.45);contactPoint(1,b,0);contactPoint(.84,b,.45);
 }
 const patch=new T.BufferGeometry();
 patch.setAttribute('position',new T.Float32BufferAttribute(verts,3));patch.setAttribute('color',new T.Float32BufferAttribute(tints,4));
 const shade=new T.InstancedMesh(patch,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}),fleetHomes.length);
 shade.name='Tire contact shadows';shade.frustumCulled=false;shade.instanceMatrix.setUsage(T.DynamicDrawUsage);fleet.add(shade);
 const hidden=new T.Matrix4().makeScale(0,0,0);
 const shadowMatrix=new T.Matrix4(),shadowScale=new T.Matrix4();
 let wilderness=false;
 const grounded=fleetHomes.map(()=>true),available=fleetHomes.map(home=>home.available!==false);
 function shadow(slot,mesh,show){
  show=show&&mesh.visible&&(!wilderness||mesh===timeMachine.root);
  if(show)mesh.updateMatrix();
  if(show&&fleetHomes[slot].body){
   const body=fleetHomes[slot].body;
   shadowMatrix.copy(mesh.matrix).multiply(shadowScale.makeScale((body.halfWidth??.98)/.98,1,(body.halfLength??2.18)/2.18));
   shade.setMatrixAt(slot,shadowMatrix);
  }else shade.setMatrixAt(slot,show?mesh.matrix:hidden);
  shade.instanceMatrix.needsUpdate=true;
 }
 const cars=fleetHomes.map(car);
 const airwolfSlot=cars.indexOf(airwolf.root);
 function visibility(slot){
  const mesh=cars[slot];mesh.visible=available[slot]&&(!wilderness||mesh===timeMachine.root);
  shadow(slot,mesh,grounded[slot]);
 }
 function setAvailable(slot,enabled){
  if(!cars[slot])return;
  available[slot]=!!enabled;visibility(slot);
  if(!enabled){
   if(cars[slot]===timeMachine.root)timeMachine.setOccupied(false);
   if(cars[slot]===airwolf.root)airwolf.setOccupied(false);
  }
 }
 function setPlayer(x,z,y,yaw,pitch=0,slot=0,onGround=true,flightBlend=0,roll=0){
  const mesh=cars[slot],[wx,wz]=world([x,z]);mesh.position.set(wx,y,wz);
  const timeCar=mesh===timeMachine.root,helicopter=mesh===airwolf.root;
  mesh.rotation.set(pitch,-yaw,timeCar||helicopter||fleetHomes[slot].canFly?roll:0,'YXZ');
  if(timeCar)timeMachine.setFlight(flightBlend);
  if(helicopter)airwolf.setFlight(flightBlend);
  mesh.userData.setFlight?.(flightBlend);
  grounded[slot]=onGround;shadow(slot,mesh,onGround);
 }
 function setWilderness(enabled){
  enabled=!!enabled;if(enabled===wilderness)return;
  wilderness=enabled;
  for(let slot=0;slot<cars.length;slot++)visibility(slot);
 }
 for(const [i,home] of fleetHomes.entries()){setPlayer(...home.p,home.y??0,home.yaw,0,i);visibility(i)}
 return {setPlayer,setAvailable,setWilderness,vehicleAt:slot=>cars[slot],setEra:timeMachine.setEra,
  advance(dt){return !wilderness&&available[airwolfSlot]&&airwolf.advance(dt)},
  setDriver(slot){timeMachine.setOccupied(available[slot]&&cars[slot]===timeMachine.root);airwolf.setOccupied(available[slot]&&cars[slot]===airwolf.root)}};
}
