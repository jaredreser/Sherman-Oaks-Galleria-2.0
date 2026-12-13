import * as T from './vendor/three.module.min.js';
import {metalwork} from './movie-vehicles.mjs';
import {barrysCars} from './barrys-cars-plan.mjs';

// Photo-guided fixed automobiles. Local -Z is the nose and y=0 is the ground.
// Vertex colors put both complete models in two draws with one shared opaque
// material, no image texture and no animation or playable-fleet registration.
const ink={black:0x161d20,white:0xe5e8e1,trim:0x303a3e,rubber:0x161c1f,
 chrome:0xbac7cc,bright:0xe0e5e2,glass:0x2c4652,reflection:0x78959d,
 lamp:0xe0e7da,amber:0xd47b24,red:0xaa303b,plate:0xd8d9ca};

function oval(b,x,y,z,rx,ry,width,color=ink.chrome,segments=20,back=false){
 for(let i=0;i<segments;i++){
  const a=i*Math.PI*2/segments,c=(i+1)*Math.PI*2/segments;
  const points=[[x+Math.cos(a)*rx,y+Math.sin(a)*ry,z],[x+Math.cos(a)*(rx-width),y+Math.sin(a)*(ry-width),z],
   [x+Math.cos(c)*(rx-width),y+Math.sin(c)*(ry-width),z],[x+Math.cos(c)*rx,y+Math.sin(c)*ry,z]];
  if(back)points.reverse();b.quad(...points,color);
 }
}
function mercedesStar(b,y,z,r=.052,back=false){
 oval(b,0,y,z,r,r,.008,ink.bright,16,back);
 for(let i=0;i<3;i++){
  const a=Math.PI/2+i*Math.PI*2/3;
  b.rod([0,y,z-.002],[Math.cos(a)*r*.91,y+Math.sin(a)*r*.91,z-.002],.006,ink.bright,4);
 }
}
function toyotaOval(b,y,z){
 oval(b,0,y,z,.103,.070,.008,ink.bright,20);
 oval(b,0,y+.002,z-.003,.036,.064,.007,ink.bright,16);
 oval(b,0,y+.022,z-.006,.082,.028,.006,ink.bright,16);
}

function bodyShell(b,rows,deck,paint){
 const rings=rows.map(([z,base,w])=>{
  const h=typeof deck==='function'?deck(z):deck;
  return [[-w+.085,base,z],[w-.085,base,z],[w,base+.035,z],[w,h-.115,z],
   [w-.075,h,z],[0,h+.028,z],[-w+.075,h,z],[-w,h-.115,z],[-w,base+.035,z]];
 });
 for(let j=1;j<rings.length;j++)for(let k=0;k<9;k++)b.quad(rings[j-1][k],rings[j-1][(k+1)%9],rings[j][(k+1)%9],rings[j][k],k===0?ink.rubber:paint);
 b.polygon(rings[0],paint,[0,0,-1]);b.polygon(rings.at(-1),paint,[0,0,1]);
}

function cabin(b,{paint,sill,roof,bottomWidth,topWidth,front,roofFront,rear,roofRear,suv=false}){
 const foot=(side,z)=>[side*bottomWidth,sill,z],top=(side,z)=>[side*topWidth,roof,z];
 b.quad(top(-1,roofFront),top(-1,roofRear),top(1,roofRear),top(1,roofFront),paint);
 // A shallow cap bevel softens the roof without turning either car into a wedge.
 b.quad([-(topWidth-.09),roof+.018,roofFront+.08],[-(topWidth-.09),roof+.018,roofRear-.08],[(topWidth-.09),roof+.018,roofRear-.08],[(topWidth-.09),roof+.018,roofFront+.08],paint);
 for(const [direction,z0,z1] of [[-1,front,roofFront],[1,rear,roofRear]]){
  b.polygon([foot(-1,z0),top(-1,z1),top(1,z1),foot(1,z0)],paint,[0,.5,direction]);
  const p=(x,t,layer=1)=>[x*(bottomWidth+(topWidth-bottomWidth)*t-.037),sill+(roof-sill)*t,z0+(z1-z0)*t+direction*.010*layer];
  b.polygon([p(-1,.055),p(-1,.945),p(1,.945),p(1,.055)],ink.trim,[0,.5,direction]);
  b.polygon([p(-.973,.086,1.4),p(-.973,.915,1.4),p(.973,.915,1.4),p(.973,.086,1.4)],ink.glass,[0,.5,direction]);
  b.polygon([p(-.970,.73,1.7),p(-.970,.90,1.7),p(.970,.90,1.7),p(.970,.62,1.7)],ink.reflection,[0,.5,direction]);
  if(direction<0)for(const x of [-.68,.10])b.line([p(x,.11,2),p(x+.45,.16,2)],.010,ink.rubber,4);
 }
 for(const side of [-1,1]){
  const normal=[side,0,0],at=(z,t,offset=0)=>[side*(bottomWidth+(topWidth-bottomWidth)*t+.008+offset),sill+(roof-sill)*t,z];
  b.polygon([foot(side,front),top(side,roofFront),top(side,roofRear),foot(side,rear)],paint,normal);
  const windows=suv?
   [[front+.12,roofFront+.07,.22,.22],[.34,.34,1.14,1.14],[1.27,1.27,roofRear-.07,rear-.12]]:
   [[front+.12,roofFront+.055,.18,.18],[.29,.29,roofRear-.055,rear-.13]];
  for(const [loA,hiA,hiB,loB] of windows){
   b.polygon([at(loA,.055),at(hiA,.94),at(hiB,.94),at(loB,.055)],ink.trim,normal);
   b.polygon([at(loA+.036,.093,.004),at(hiA+.029,.90,.004),at(hiB-.033,.90,.004),at(loB-.035,.093,.004)],ink.glass,normal);
   b.polygon([at(hiA+.045,.76,.007),at(hiA+.040,.88,.007),at(hiB-.042,.88,.007),at(hiB-.047,.68,.007)],ink.reflection,normal);
  }
  if(!suv){
   b.line([at(front+.12,.025,.006),at(rear-.13,.025,.006)],.012,ink.chrome,4);
   b.line([at(roofFront+.06,.97,.008),at(roofRear-.05,.97,.008)],.010,ink.chrome,4);
   // The rear door's small quarter-light is divided by a dark upright.
   b.line([at(1.18,.09,.013),at(.86,.91,.013)],.012,ink.trim,4);
  }
 }
}

function wheels(b,{front,rear,radius,halfTrack,tireWidth,suv=false}){
 const count=suv?24:20,cy=radius+(suv?.0015:0),outer=halfTrack+tireWidth/2,inner=halfTrack-tireWidth/2,rim=radius*(suv?.63:.69);
 for(const side of [-1,1])for(const z of [front,rear]){
  b.rod([side*inner,cy,z],[side*outer,cy,z],radius,ink.rubber,count);
  b.disk([side*(outer+.004),cy,z],[side,0,0],radius*.86,ink.rubber,count);
  b.disk([side*(outer+.008),cy,z],[side,0,0],rim,ink.chrome,count);
  const wheelFace=outer+.012;
  if(suv){
   // Five broad holes, plain center cap and visible lugs match the reference.
   for(let i=0;i<5;i++){
    const a=i*Math.PI*2/5;
    b.disk([side*wheelFace,cy+Math.sin(a)*rim*.63,z+Math.cos(a)*rim*.63],[side,0,0],rim*.235,ink.trim,10);
   }
   for(let i=0;i<count;i++){
    const a=i*Math.PI*2/count,c=a+Math.PI/count*.60,r=radius+.0015;
    const p=(x,t)=>[side*x,cy+Math.sin(t)*r,z+Math.cos(t)*r];
    b.quad(p(inner+.025,a),p(outer-.025,a+.045),p(outer-.025,c+.045),p(inner+.025,c),ink.trim);
   }
  }else{
   b.disk([side*wheelFace,cy,z],[side,0,0],rim*.78,ink.trim,count);
   for(let i=0;i<5;i++){
    const a=i*Math.PI*2/5,p=(r,t)=>[side*(wheelFace+.004),cy+Math.sin(t)*r,z+Math.cos(t)*r];
    b.polygon([p(rim*.28,a-.23),p(rim*.90,a-.14),p(rim*.90,a+.14),p(rim*.28,a+.23)],ink.bright,[side,0,0]);
   }
  }
  b.disk([side*(wheelFace+.008),cy,z],[side,0,0],rim*.34,ink.chrome,16);
  for(let i=0;i<5;i++){
   const a=i*Math.PI*2/5;
   b.disk([side*(wheelFace+.012),cy+Math.sin(a)*rim*.25,z+Math.cos(a)*rim*.25],[side,0,0],.012,ink.bright,6);
  }
 }
}

function sedan(b){
 const paint=ink.black,nose=-2.52,tail=2.51;
 const rows=[[nose,.43,.905],[nose+.16,.34,.915],[-1.97,.31,.945],[-1.90,.49,.945],[-1.73,.67,.945],[-1.47,.72,.945],[-1.21,.67,.945],[-1.04,.48,.945],[-.99,.30,.945],
  [.99,.30,.945],[1.04,.48,.945],[1.21,.67,.945],[1.47,.72,.945],[1.73,.67,.945],[1.90,.49,.945],[1.97,.31,.945],[tail-.16,.34,.915],[tail,.43,.84]];
 const deck=z=>z<-2.15?.91+(z-nose)/(-2.15-nose)*.09:z>2.16?1.00-(z-2.16)*.07:1.00;
 bodyShell(b,rows,deck,paint);
 cabin(b,{paint,sill:1.015,roof:1.48,bottomWidth:.86,topWidth:.745,front:-1.10,roofFront:-.48,rear:1.65,roofRear:.98});
 for(const side of [-1,1]){
  b.box(side*.951,.51,0,.028,.20,1.97,ink.trim);
  b.line([[side*.952,.675,-2.23],[side*.952,.675,2.23]],.011,ink.chrome,4);
  b.line([[side*.951,.952,-2.17],[side*.951,.958,2.20]],.007,ink.trim,4);
  for(const z of [-.96,.24,1.53])b.line([[side*.953,.36,z],[side*.953,.94,z]],.007,ink.trim,4);
  for(const z of [.06,1.15]){b.box(side*.962,.882,z,.018,.055,.175,ink.trim);b.box(side*.975,.889,z,.014,.018,.145,ink.chrome);}
  b.box(side*1.005,1.10,-.85,.16,.14,.26,paint);b.box(side*1.012,1.10,-.705,.135,.103,.012,ink.reflection);
  // Restrained hood creases and sill chrome preserve the long W140 profile.
  b.line([[side*.48,deck(-2.21)+.029,-2.21],[side*.53,1.029,-1.12]],.007,ink.trim,4);
  b.box(side*.94,.323,0,.027,.027,1.9,ink.chrome);
 }
 for(const [z,w] of [[nose-.015,1.83],[tail+.02,1.86]]){
  b.box(0,.48,z,w,.23,.13,ink.trim);b.box(0,.574,z-.004,w+.01,.024,.14,ink.chrome);
 }
 const front=nose-.055;
 b.polygon([[-.405,.635,front],[-.375,1.025,front],[.375,1.025,front],[.405,.635,front]],ink.chrome,[0,0,-1]);
 b.polygon([[-.366,.665,front-.008],[-.340,.992,front-.008],[.340,.992,front-.008],[.366,.665,front-.008]],ink.rubber,[0,0,-1]);
 for(let i=0;i<7;i++)b.box(0,.688+i*.046,front-.018,.69+i*.002,.012,.009,ink.bright);
 b.box(0,.833,front-.025,.019,.307,.009,ink.chrome);
 for(const side of [-1,1]){
  const f=(x,y,d=0)=>[side*x,y,front+.018+Math.max(0,x-.76)*.48-d];
  b.polygon([f(.429,.696),f(.435,.963),f(.837,.938),f(.902,.713)],ink.chrome,[side*.1,0,-1]);
  b.polygon([f(.452,.716,.007),f(.458,.944,.007),f(.802,.925,.007),f(.813,.718,.007)],ink.lamp,[side*.1,0,-1]);
  b.polygon([f(.816,.718,.009),f(.809,.926,.009),f(.858,.912,.009),f(.892,.723,.009)],ink.amber,[side*.4,0,-1]);
  b.line([f(.617,.718,.013),f(.620,.935,.013)],.008,ink.chrome,4);
  b.box(side*.63,.397,nose-.084,.38,.065,.015,ink.rubber);
  b.box(side*.66,.802,tail+.025,.43,.23,.028,ink.red);
  b.box(side*.66,.824,tail+.045,.39,.043,.012,ink.lamp);
 }
 for(let i=0;i<3;i++)b.box(0,.384+i*.031,nose-.085,1.55,.012,.013,ink.rubber);
 b.rod([0,1.025,-2.23],[0,1.085,-2.23],.011,ink.chrome,6);
 mercedesStar(b,1.128,-2.235,.050);
 mercedesStar(b,.89,tail+.047,.040,true);
 b.box(0,.690,tail+.038,.34,.14,.025,ink.plate);
 wheels(b,{front:-1.47,rear:1.47,radius:.34,halfTrack:.84,tireWidth:.25});
}

function landCruiser(b){
 const paint=ink.white,nose=-2.365,tail=2.365,radius=.43;
 const rows=[[nose,.60,.965],[nose+.15,.48,.96],[-1.99,.47,.98],[-1.94,.61,.98],[-1.73,.89,.98],[-1.36,.99,.98],[-.99,.89,.98],[-.78,.61,.98],[-.73,.47,.98],
  [.73,.47,.98],[.78,.61,.98],[.99,.89,.98],[1.36,.99,.98],[1.73,.89,.98],[1.94,.61,.98],[1.99,.47,.98],[tail-.10,.48,.96],[tail,.56,.91]];
 bodyShell(b,rows,z=>z<-1.0?1.28:1.25,paint);
 cabin(b,{paint,sill:1.265,roof:2.02,bottomWidth:.925,topWidth:.835,front:-.99,roofFront:-.60,rear:2.25,roofRear:2.10,suv:true});
 for(const side of [-1,1]){
  // Rounded-square flares stand beyond the upright white side panels.
  for(const axle of [-1.36,1.36])for(let i=0;i<12;i++){
   const a=i*Math.PI/12,c=(i+1)*Math.PI/12,p=(r,t,x)=>[side*x,radius+Math.sin(t)*r,axle+Math.cos(t)*r];
   b.polygon([p(.463,a,1.045),p(.563,a,.985),p(.563,c,.985),p(.463,c,1.045)],paint,[side,0,0]);
   b.quad(p(.463,a,1.045),p(.463,c,1.045),p(.463,c,.955),p(.463,a,.955),paint);
  }
  for(const z of [-.77,.27,1.24])b.line([[side*.987,.53,z],[side*.987,1.23,z]],.008,ink.trim,4);
  for(const z of [.08,1.04]){b.box(side*.994,1.135,z,.020,.070,.18,paint);b.box(side*1.008,1.135,z,.013,.032,.115,ink.trim);}
  b.box(side*1.01,.435,0,.15,.065,1.40,ink.trim);
  b.line([[side*.990,.68,-.70],[side*.990,.68,.70]],.015,paint,4);
  b.box(side*1.015,1.42,-.81,.17,.27,.28,paint);b.box(side*1.017,1.42,-.659,.14,.21,.012,ink.reflection);
  b.box(side*.985,.22,1.94,.025,.35,.18,ink.rubber);
 }
 // Short flat bonnet, upright grille and wide square composite headlights.
 const front=nose-.033;
 b.polygon([[-.58,.860,front],[-.54,1.253,front],[.54,1.253,front],[.58,.860,front]],ink.chrome,[0,0,-1]);
 b.polygon([[-.548,.880,front-.009],[-.510,1.230,front-.009],[.510,1.230,front-.009],[.548,.880,front-.009]],ink.rubber,[0,0,-1]);
 for(let i=0;i<6;i++)b.box(0,.903+i*.057,front-.020,1.045,.019,.012,ink.trim);
 for(const x of [-.36,0,.36])b.box(x,1.057,front-.027,.014,.327,.009,ink.trim);
 toyotaOval(b,1.079,front-.038);
 for(const side of [-1,1]){
  b.box(side*.754,1.105,front+.013,.375,.296,.035,ink.chrome);
  b.box(side*.741,1.107,front-.010,.279,.241,.019,ink.lamp);
  b.box(side*.930,1.108,front+.018,.092,.244,.032,ink.amber);
  for(const x of [.675,.805]){
   b.disk([side*x,1.111,front-.022],[0,0,-1],.094,ink.chrome,14);
   b.disk([side*x,1.111,front-.029],[0,0,-1],.070,ink.lamp,14);
  }
  b.box(side*.765,.841,front-.008,.32,.108,.026,ink.trim);
  b.box(side*.765,.843,front-.025,.282,.074,.013,ink.amber);
  b.box(side*.886,1.105,tail+.017,.161,.36,.035,ink.red);
  b.box(side*.886,1.206,tail+.041,.139,.079,.013,ink.amber);
  b.box(side*.886,1.090,tail+.041,.139,.056,.013,ink.lamp);
 }
 b.box(0,.638,nose-.040,1.93,.31,.17,ink.trim);
 b.box(0,.640,nose-.131,.44,.16,.014,ink.plate);
 for(const side of [-1,1])b.box(side*.47,.679,nose-.132,.32,.105,.014,ink.rubber);
 b.box(0,.520,tail+.030,1.96,.19,.14,ink.trim);
 b.box(0,1.10,tail+.035,.37,.17,.023,ink.plate);
 b.line([[-.82,.949,tail+.036],[.82,.949,tail+.036]],.008,ink.trim,4);
 b.box(0,1.250,tail+.039,.26,.045,.018,ink.chrome);
 b.box(0,1.849,tail-.095,.42,.026,.030,ink.rubber);
 wheels(b,{front:-1.36,rear:1.36,radius,halfTrack:.88,tireWidth:.28,suv:true});
}

export function createBarrysCarGeometry(id){
 const b=metalwork(null);
 if(id==='barrys-mercedes')sedan(b);
 else if(id==='barrys-land-cruiser')landCruiser(b);
 else throw new Error('Unknown fixed Barry vehicle: '+id);
 return b.finish(new T.Group()).children[0].geometry;
}

export function createBarrysCars(world){
 const group=new T.Group();group.name='Barry’s locked driveway cars';group.userData.noWorldDamage=true;
 group.userData.staticVehicles=true;
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.38,metalness:.20});
 material.name='Barry’s photographed cars body, glass and wheels';
 let triangles=0,geometryBytes=0;
 for(const car of barrysCars){
  const geometry=createBarrysCarGeometry(car.id),mesh=new T.Mesh(geometry,material),[x,z]=world(car.p);
  mesh.name=car.name;mesh.position.set(x,car.baseY,z);mesh.rotation.y=-car.yaw;
  mesh.userData={id:car.id,drivable:false,staticVehicle:true,noWorldDamage:true};
  mesh.updateMatrix();mesh.matrixAutoUpdate=false;group.add(mesh);
  triangles+=geometry.attributes.position.count/3;
  geometryBytes+=Object.values(geometry.attributes).reduce((sum,a)=>sum+a.array.byteLength,0);
 }
 group.userData.stats={vehicles:barrysCars.length,meshes:barrysCars.length,materials:1,triangles,geometryBytes,textures:0,lights:0,animations:0};
 return group;
}
