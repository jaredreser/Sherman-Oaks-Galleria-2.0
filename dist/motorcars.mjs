import * as T from './vendor/three.module.min.js';
import {SCALE,world} from './plan.mjs';
import {freewayDeck} from './freeway-plan.mjs';

// One mesh per moving car. Paint, glass, brightwork, lenses and wheels are
// colored vertices; all models share a material and use no image downloads.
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
 const fleet=new T.Group();fleet.name='Galleria motorcars';scene.add(fleet);
 const forms=new Map();
 function car(profile,paint,roof,name){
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
  const mesh=new T.Mesh(geometry,material);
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
 const shade=new T.InstancedMesh(patch,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}),6);
 shade.name='Tire contact shadows';shade.frustumCulled=false;shade.instanceMatrix.setUsage(T.DynamicDrawUsage);fleet.add(shade);
 const hidden=new T.Matrix4().makeScale(0,0,0);
 function shadow(slot,mesh,show){
  if(show)mesh.updateMatrix();
  shade.setMatrixAt(slot,show?mesh.matrix:hidden);shade.instanceMatrix.needsUpdate=true;
 }
 const coupes=[car('coupe',0x993548,0xf0dbb8,'Garnet and champagne touring coupe'),
  car('coupe',0x45777d,0xe0d7b9,'Pacific teal touring coupe')];
 const grounded=[true,true];
 for(let i=0;i<coupes.length;i++){coupes[i].visible=false;shadow(i,coupes[i],false)}
 function setPlayer(x,z,y,yaw,pitch=0,slot=0,onGround=true){
  const coupe=coupes[slot],[wx,wz]=world([x,z]);coupe.position.set(wx,y,wz);
  coupe.rotation.set(pitch,-yaw,0,'YXZ');coupe.visible=true;
  grounded[slot]=onGround;shadow(slot,coupe,onGround);
 }

 // A stadium-shaped path follows the marked U-turns at the model's ends.
 // Distances along the centerline are in plan units. Traffic slows for the bends.
 const mid=(freewayDeck.west+freewayDeck.east)/2,radius=23;
 const north=freewayDeck.north+36,south=freewayDeck.south-36;
 const leg=south-north,arc=Math.PI*radius,loop=2*(leg+arc);
 function highwayFrame(c){
  const s=c.p;
  if(s<leg){c.x=mid+radius;c.z=south-s;c.dx=0;c.dz=-1;return}
  if(s<leg+arc){
   const angle=(s-leg)/radius,cs=Math.cos(angle),sn=Math.sin(angle);
   c.x=mid+radius*cs;c.z=north-radius*sn;c.dx=-sn;c.dz=-cs;return;
  }
  if(s<2*leg+arc){c.x=mid-radius;c.z=north+s-leg-arc;c.dx=0;c.dz=1;return}
  const angle=(s-2*leg-arc)/radius,cs=Math.cos(angle),sn=Math.sin(angle);
  c.x=mid-radius*cs;c.z=south+radius*sn;c.dx=sn;c.dz=cs;
 }
 function highwayProjection(x,z){
  const dx=x-mid;
  if(z<north)return [leg+radius*Math.atan2(north-z,dx),Math.abs(Math.hypot(dx,north-z)-radius)];
  if(z>south)return [2*leg+arc+radius*Math.atan2(z-south,-dx),Math.abs(Math.hypot(dx,z-south)-radius)];
  return [dx>0?south-z:leg+arc+z-north,Math.abs(Math.abs(dx)-radius)];
 }
 // The two Ventura routes wrap far beyond the playable district. Their inner
 // through lanes clear all parked curbside cars. The 405's merge lane stays free.
 const cars=[
  {lane:558,dir:-1,p:299,speed:8.1,paint:0x879592,roof:0xcccebd,type:'wagon'},
  {lane:579,dir:1,p:-166,speed:9.1,paint:0x9e674f,roof:0xe0c6a1,type:'sedan'},
  {p:south-674,speed:16.5,paint:0x637b8a,roof:0xcbd0ca,type:'sedan'},
  {p:leg+arc+118-north,speed:15.8,paint:0xaca67b,roof:0xd9d3b9,type:'wagon'},
 ];
 function pose(c){
  if(c.lane){c.x=c.p;c.z=c.lane;c.dx=c.dir;c.dz=0}
  else highwayFrame(c);
  c.mesh.position.set((c.x-150)*SCALE,c.y,(c.z-195)*SCALE);
  c.mesh.rotation.y=-Math.atan2(c.dx,-c.dz);shadow(c.slot,c.mesh,true);
 }
 for(const [i,c] of cars.entries()){
  c.slot=i+2;c.y=c.lane?-.11:freewayDeck.height;c.velocity=c.speed;
  c.mesh=car(c.type,c.paint,c.roof,c.type==='wagon'?'Estate wagon':'Two-tone sedan');
  pose(c);
 }
 let active=true;
 function updateTraffic(dt,visible=true,player=null,parked=[]){
  const changed=active!==visible;
  if(changed){active=visible;for(const c of cars){c.mesh.visible=visible;shadow(c.slot,c.mesh,visible)}}
  if(!visible||dt<=0)return changed;
  const elapsed=Math.min(dt,.25),obstacles=player?[...parked,player]:parked;
  let moved=false;
  for(const c of cars){
   let gap=Infinity,target=c.speed;
   if(!c.lane){
    const toTurn=c.p<leg?leg-c.p:c.p>=leg+arc&&c.p<2*leg+arc?2*leg+arc-c.p:0;
    target=Math.min(target,Math.sqrt(4.3**2+2*3.4*toTurn*SCALE));
    for(const other of cars)if(other!==c&&!other.lane){
     const distance=(other.p-c.p+loop)%loop;
     gap=Math.min(gap,Math.max(0,distance*SCALE-5.25));
    }
   }
   for(const o of obstacles){
    if(!o||Math.abs(o.y-c.y)>=1.7)continue;
    let ahead,offset;
    if(c.lane){ahead=(o.x-c.p)*c.dir;offset=Math.abs(o.z-c.lane)}
    else{
     const projection=highwayProjection(o.x,o.z);
     ahead=(projection[0]-c.p+loop)%loop;offset=projection[1];
    }
    if(ahead>=0&&offset*SCALE<3.35)gap=Math.min(gap,Math.max(0,ahead*SCALE-5.25));
   }
   target=Math.min(target,Math.sqrt(2*3.4*gap));
   c.velocity+=Math.max(-8*elapsed,Math.min(2.4*elapsed,target-c.velocity));
   const advance=Math.min(gap,c.velocity*elapsed)/SCALE;
   if(advance<.0001)continue;
   if(c.lane){
    let next=c.p+c.dir*advance;
    if(next>1332||next< -1234){
     next=c.dir===1?-1234:1332;
     if(obstacles.some(o=>o&&Math.abs(o.y-c.y)<1.7&&Math.abs(o.z-c.lane)*SCALE<3.35
      &&Math.abs(o.x-next)*SCALE<5.3))continue;
    }
    c.p=next;
   }else c.p=(c.p+advance)%loop;
   pose(c);moved=true;
  }
  return moved||changed;
 }
 // Test in the car's own axes. Curving through a freeway turnaround rotates the
 // collision footprint with the body. Callers can sample a pedestrian or car corners.
 function trafficBlocked(x,z,y,extra=0){
  if(!active)return false;
  return cars.some(c=>{
   if(Math.abs(y-c.y)>=1.7)return false;
   const ox=(x-c.x)*SCALE,oz=(z-c.z)*SCALE;
   return Math.abs(ox*c.dx+oz*c.dz)<2.19+extra&&Math.abs(ox*c.dz-oz*c.dx)<.98+extra;
  });
 }
 return {setPlayer,setVisible(visible,slot=0){coupes[slot].visible=visible;shadow(slot,coupes[slot],visible&&grounded[slot])},updateTraffic,trafficBlocked};
}
