import * as T from './vendor/three.module.min.js';
import {vehicleCurbHome} from './vehicle-curb-plan.mjs';

// The starter time machine waits on Ventura beside the Galleria front entrance.
export const deloreanHome=vehicleCurbHome({profile:'DeLorean',name:'DeLorean time machine'});
export const deloreanStop={id:'time-machine',name:'DeLorean · Galleria front entrance',level:0,height:deloreanHome.y,
 p:[deloreanHome.p[0]+Math.cos(deloreanHome.yaw)*6.5,deloreanHome.p[1]+Math.sin(deloreanHome.yaw)*6.5],
 target:deloreanHome.p,pitch:-.15,fov:75,outdoor:true};
export const pinesSigns=Object.freeze({
 wilderness:Object.freeze({label:'MANY PINES',trees:6}),
 brick:Object.freeze({label:'TWIN PINES',trees:2}),
 photo:Object.freeze({label:'LONE PINE',trees:1}),
 modern:Object.freeze({label:'NO PINES',trees:0})
});

// The moving body, driver's door and their glazing each have one geometry.
// Local -Z points toward the front bumper and local -X toward the driver.
function metalwork(material){
 const points=[],colors=[],palette=new Map();
 function face(a,b,c,d,color){
  if(!palette.has(color)){
   const col=new T.Color(color);palette.set(color,[col.r,col.g,col.b].map(v=>Math.round(v*255)));
  }
  const rgb=palette.get(color);
  for(const v of [a,b,c,a,c,d]){points.push(...v);colors.push(...rgb)}
 }
 function box(x,y,z,w,h,l,ink){
  const a=x-w/2,b=x+w/2,lo=y-h/2,hi=y+h/2,n=z-l/2,s=z+l/2;
  face([a,lo,n],[a,hi,n],[b,hi,n],[b,lo,n],ink);
  face([b,lo,s],[b,hi,s],[a,hi,s],[a,lo,s],ink);
  face([a,lo,s],[a,hi,s],[a,hi,n],[a,lo,n],ink);
  face([b,lo,n],[b,hi,n],[b,hi,s],[b,lo,s],ink);
  face([a,hi,n],[a,hi,s],[b,hi,s],[b,hi,n],ink);
  face([a,lo,s],[a,lo,n],[b,lo,n],[b,lo,s],ink);
 }
 function rod(a,b,r,color,sides=6,endRadius=r){
  const axis=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize();
  const u=axis.clone().cross(Math.abs(axis.y)<.85?new T.Vector3(0,1,0):new T.Vector3(1,0,0)).normalize();
  const v=axis.clone().cross(u);
  const rim=(p,rad,i)=>new T.Vector3().fromArray(p)
   .addScaledVector(u,Math.cos(i*2*Math.PI/sides)*rad)
   .addScaledVector(v,Math.sin(i*2*Math.PI/sides)*rad).toArray();
  for(let j=0;j<sides;j++){
   const x=rim(a,r,j),xx=rim(a,r,j+1),y=rim(b,endRadius,j),yy=rim(b,endRadius,j+1);
   face(x,xx,yy,y,color);
   // Pole caps are only needed by the axle and drum faces.
   if(sides>=12){face(a,xx,x,a,color);face(b,y,yy,b,color)}
  }
 }
 function line(path,r,ink){for(let i=1;i<path.length;i++)rod(path[i-1],path[i],r,ink)}
 function finish(node){
  if(!points.length)return;
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true));
  geo.computeVertexNormals();geo.computeBoundingSphere();
  const piece=new T.Mesh(geo,material);node.add(piece);return piece;
 }
 return {face,box,rod,line,finish};
}

function instruments(node){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;
 const ctx=canvas.getContext('2d');
 const paint=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)};
 const type=(s,x,y,font,color,maxWidth)=>{
  ctx.fillStyle=color;ctx.font=font;ctx.textAlign='center';
  if(maxWidth)ctx.fillText(s,x,y,maxWidth);else ctx.fillText(s,x,y);
 };
 function pines({label,trees}){
  paint(0,0,256,96,'#16252b');paint(2,2,252,92,'#e3e7ce');paint(5,5,246,86,'#163c3c');
  // The small grove stays inside the icon column, clear of the main lettering.
  const grove=trees>2?[[17,35,.65],[34,31,.65],[51,36,.65],[22,54,.75],[39,57,.75],[55,53,.65]]:
   trees===2?[[23,43,.88],[46,48,.88]]:trees===1?[[34,46,1]]:[];
  for(const [cx,cy,scale] of grove){
   paint(cx-1.5*scale,cy,3*scale,13*scale,'#bbe0bf');
   for(const [y,w] of [[cy,22],[cy-11*scale,16],[cy-20*scale,11]]){
    ctx.beginPath();ctx.moveTo(cx,y-16*scale);ctx.lineTo(cx-w*scale/2,y+4*scale);ctx.lineTo(cx+w*scale/2,y+4*scale);ctx.fill();
   }
  }
  type(label,157,40,'bold 25px Georgia','#fbf0c2',174);
  type('M A L L',157,69,'bold 19px Arial','#c2dfd5');
  paint(24,79,208,1,'#d4b77a');
 }
 paint(0,100,240,92,'#152a49');paint(3,103,234,86,'#ddad4e');paint(5,105,230,82,'#203854');
 type('CALIFORNIA',120,125,'bold 15px Arial','#ffdd85');type('OUTATIME',120,170,'bold 38px monospace','#ffda79');
 paint(250,100,262,92,'#192124');type('D M C',381,164,'bold italic 57px Arial','#dbe2de');
 paint(0,196,512,60,'#161e21');
 for(const [i,[name,num,color]] of [['DESTINATION','OCT 26 1985','#ff5a33'],['PRESENT','NOV 05 1955','#64e58b'],['LAST DEPARTED','OCT 26 1985','#ffc44e']].entries()){
  type(name,74,213+i*18,'bold 11px Arial','#dbddd1');type(num,326,213+i*18,'bold 17px monospace',color);
 }
 const positions=[],uv=[];
 function decal(corners,rect){
  const [x,y,w,h]=rect;
  const tex=[[x,y+h],[x+w,y+h],[x+w,y],[x,y]];
  for(const i of [0,1,2,0,2,3]){
   positions.push(...corners[i]);
   uv.push(tex[i][0]/512,1-tex[i][1]/256);
  }
 }
 // The souvenir faces the seats. Keep its printed face behind the windshield,
 // with a plain opaque backing in the body mesh instead of an exterior copy.
 const x=-.075,l=x-.205,r=x+.205,z=-.50;
 decal([[l,.895,z],[r,.895,z],[r,1.044,z+.028],[l,1.044,z+.028]],[1,1,254,94]);
 decal([[-.175,.42,2.084],[.175,.42,2.084],[.175,.565,2.084],[-.175,.565,2.084]],[1,101,238,90]);
 decal([[.144,.513,-2.105],[-.144,.513,-2.105],[-.144,.591,-2.105],[.144,.591,-2.105]],[251,101,260,90]);
 decal([[-.13,.68,-.461],[.36,.68,-.461],[.36,.835,-.492],[-.13,.835,-.492]],[1,197,510,58]);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 const texCoords=new T.Float32BufferAttribute(uv,2);geo.setAttribute('uv',texCoords);
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
 texture.name='DeLorean dashboard instruments';
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map:texture,toneMapped:false,side:T.FrontSide}));
 mesh.name='DeLorean dashboard signs';node.add(mesh);
 let activeEra=null;
 return era=>{
  const sign=pinesSigns[era];if(!sign)throw new RangeError('Unknown DeLorean sign era: '+era);
  if(era===activeEra)return;
  pines(sign);texture.needsUpdate=true;activeEra=era;
 };
}

export function createTimeMachine(){
 const root=new T.Group(),hinge=new T.Group();root.add(hinge);
 root.name=deloreanHome.name;
 const steel=new T.MeshStandardMaterial({vertexColors:true,roughness:.38,metalness:.30,side:T.DoubleSide});
 const glazing=new T.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.35,depthWrite:false,
  roughness:.16,metalness:.07,side:T.DoubleSide});
 const body=metalwork(steel),left=metalwork(steel),glass=metalwork(glazing),leftGlass=metalwork(glazing);
 const silver=0xaab4bc,light=0xd4dcda,shade=0x76818a,black=0x242931,rubber=0x191b22,grey=0x47535c;
 const tint=0x849eaa,wire=0x5bb4bd,copper=0xb87842;
 // Section cuts form the wedge nose and wheel openings. The central cockpit is hollow.
 const stations=[[-2.04,.385,.653,.769],[-1.68,.285,.688,.861],[-1.57,.53,.696,.885],
  [-1.42,.633,.71,.90],[-1.22,.663,.725,.908],[-1.05,.585,.742,.911],[-.91,.37,.755,.908],
  [-.84,.255,.764,.901],[.76,.255,.782,.898],[.94,.37,.791,.902],[1.04,.565,.796,.909],
  [1.24,.678,.807,.91],[1.45,.642,.811,.902],[1.60,.515,.813,.887],[1.72,.31,.811,.877],[2.016,.375,.786,.838]];
 function station([z,b,t,w]){
  return [[-w+.07,b,z],[w-.07,b,z],[w,b+.04,z],[w,t-.077,z],[w-.048,t,z],[-w+.048,t,z],[-w,t-.077,z],[-w,b+.04,z]];
 }
 const sections=stations.map(station);
 for(let k=1;k<sections.length;k++){
  const prev=sections[k-1],next=sections[k];
  for(let i=0;i<8;i++){
   if(i===4&&stations[k][0]>-.85&&stations[k-1][0]<.75)continue;
   if(i>=2&&i<=6&&k===8)continue;
   const j=(i+1)%8;body.face(prev[i],prev[j],next[j],next[i],i===0?black:(i===1||i===7)?shade:silver);
  }
 }
 body.box(0,.506,-2.015,1.53,.265,.108,grey);body.box(0,.425,-2.035,1.68,.12,.12,black);
 body.box(0,.538,-2.083,.66,.154,.038,black);
 body.box(0,.495,2.015,1.66,.245,.119,grey);body.box(0,.398,2.018,1.73,.12,.125,black);
 for(const side of [-1,1]){
  body.box(side*.591,.57,-2.067,.486,.16,.064,black);
  for(const xx of [.482,.706])body.box(side*xx,.572,-2.102,.202,.125,.013,0xf4e8cf);
  body.box(side*.683,.467,-2.102,.255,.028,.012,0xca782f);
  body.box(side*.54,.548,2.075,.635,.166,.027,black);
  for(let i=0;i<5;i++)body.box(side*(.294+i*.119),.55,2.093,.100,.110,.011,i===0?0xf0d799:i===4?0xe69642:0xb64047);
  const hood=side*.48;
  body.line([[hood*.86,.653,-1.91],[hood,.726,-1.24],[hood*1.13,.752,-.96]],.008,shade);
 }
 body.box(0,.302,-.06,1.66,.105,1.80,black);
 body.box(0,.713,-.657,1.43,.21,.31,black);
 body.box(.115,.755,-.508,.52,.178,.073,grey);
 body.box(-.40,.826,-.657,.43,.092,.185,grey);
 for(const x of [-.48,-.345])body.rod([x,.823,-.577],[x,.823,-.557],.036,black,14);
 for(const x of [.465,.51,.555])body.box(x,.788,-.494,.019,.051,.020,shade);
 body.box(-.075,.872,-.493,.41,.04,.107,black);
 // A dark, unprinted back conceals the dashboard souvenir through the glass.
 body.face([-.29,.890,-.507],[.14,.890,-.507],[.14,1.050,-.477],[-.29,1.050,-.477],black);
 for(const side of [-1,1]){
  const s=side;
  body.box(s*.848,.36,-.025,.095,.17,1.65,black);
  body.box(s*.856,.357,-.025,.105,.042,1.65,light);
  body.box(s*.397,.409,.015,.52,.15,.55,grey);
  body.box(s*.398,.66,.291,.52,.50,.125,grey);body.box(s*.40,.94,.302,.38,.155,.13,black);
  for(let n=0;n<4;n++)body.box(s*.397,.495+n*.080,.22,.43,.013,.020,black);
 }
 // Windshield, rails and the fixed central roof spine that carries the gullwing hinges.
 const axle=.19,hingeY=1.205;
 const leftFoot=[-.819,.753,-.962],rightFoot=[.819,.753,-.962],leftTop=[-.653,1.203,-.304],rightTop=[.653,1.203,-.304];
 glass.face(leftFoot,leftTop,rightTop,rightFoot,tint);
 body.line([leftFoot,leftTop,rightTop,rightFoot],.030,light);body.rod(leftFoot,rightFoot,.023,black);
 body.box(0,1.193,.056,axle*2,.052,.736,silver);
 for(const side of [-1,1]){
  const darkDoor=side<0?left:body,pane=side<0?leftGlass:glass;
  const v=(x,y,z)=>[side*x,y,z];
  const rf=v(.65,1.207,-.30),rr=v(.65,1.207,.420),bf=v(.854,.768,-.897),br=v(.851,.778,.720);
  darkDoor.face(v(axle,1.214,-.303),rf,rr,v(axle,1.214,.420),silver);
  // Upholstered headliner and dropped door pockets read as a door when it is raised.
  darkDoor.face(v(axle+.027,1.200,-.27),v(.619,1.193,-.27),v(.619,1.193,.39),v(axle+.027,1.200,.39),grey);
  darkDoor.box(side*.359,1.185,.024,.085,.028,.34,black);
  darkDoor.box(side*.353,1.165,.025,.055,.018,.155,shade);
  darkDoor.face(bf,v(.874,.366,-.73),v(.875,.365,.565),br,silver);
  darkDoor.face(v(.845,.742,-.81),v(.857,.40,-.67),v(.859,.395,.526),v(.845,.745,.643),grey);
  darkDoor.line([v(.833,.63,-.39),v(.810,.61,-.26),v(.81,.61,.28),v(.834,.63,.34)],.035,black);
  darkDoor.box(side*.837,.690,.28,.027,.04,.13,light);
  darkDoor.face(v(.875,.47,-.771),v(.875,.419,-.747),v(.877,.422,.586),v(.877,.473,.619),black);
  for(const [a,b] of [[rf,rr],[rf,bf],[rr,br],[bf,br]])darkDoor.rod(a,b,.022,shade);
  pane.face(bf,rf,rr,br,tint);
  // The DMC's inset toll window opens within a much larger fixed piece of side glass.
  darkDoor.line([v(.85,.787,-.613),v(.746,1.008,-.371),v(.748,1.007,.16),v(.851,.792,.214)],.012,black);
  darkDoor.box(side*.866,.706,.415,.025,.035,.147,black);
  darkDoor.rod(v(.835,.789,-.676),v(.941,.841,-.64),.029,black);
  darkDoor.box(side*.947,.858,-.65,.132,.095,.143,grey);
  body.line([v(.695,1.172,.47),v(.812,.934,1.08),v(.819,.819,1.20)],.058,grey);
  body.line([v(.895,.37,-.80),v(.94,.476,-.58),v(.952,.48,.62),
   v(.955,.79,.99),v(.887,.892,1.54),v(.81,.89,1.80)],.030,black);
  body.line([v(.930,.398,-.70),v(.95,.515,-.54),v(.958,.523,.60),
   v(.957,.816,.99),v(.883,.92,1.55)],.012,wire);
  for(const z of [-.47,-.07,.37,.62])body.box(side*.955,.502,z,.028,.085,.031,light);
 }
 // Preserve the driving tire geometry, but give each wheel its own inboard
 // pivot so the same four tires fold flat into the familiar hover position.
 const wheels=[];
 for(const side of [-1,1])for(const z of [-1.265,1.302]){
  const r=z<0?.286:.304,cy=r,p=(x,y,zOff)=>[side*x,cy+y,z+zOff];
  const tire=metalwork(steel),pivot=new T.Group();
  pivot.name='DeLorean '+(side<0?'left':'right')+' '+(z<0?'front':'rear')+' hover wheel';
  pivot.position.set(side*.715,cy,z);root.add(pivot);
  tire.rod(p(.715,0,0),p(.899,0,0),r,rubber,20);tire.rod(p(.887,0,0),p(.924,0,0),r-.019,rubber,20,r-.036);
  tire.rod(p(.923,0,0),p(.931,0,0),r*.70,shade,18);tire.rod(p(.931,0,0),p(.936,0,0),r*.60,black,18);
  const radial=(a,rr,x)=>p(x,Math.cos(a)*rr,Math.sin(a)*rr);
  for(let j=0;j<16;j++){
   const a=j*Math.PI/8;tire.face(radial(a,.062,.943),radial(a+.14,.064,.943),
    radial(a+.31,r*.605,.941),radial(a+.15,r*.605,.941),light);
  }
  tire.rod(p(.938,0,0),p(.947,0,0),.052,grey,12);
  const mesh=tire.finish(pivot);
  mesh.geometry.translate(-side*.715,-cy,-z);
  mesh.geometry.computeBoundingSphere();
  wheels.push({pivot,side,cy,z});
 }
 // Four shared, thin cyan rings supply a restrained hover glow. One instanced
 // draw, no light sources, particles, new textures, or per-frame geometry.
 const glowMaterial=new T.MeshBasicMaterial({color:0x81e6f3,transparent:true,opacity:0,
  blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,toneMapped:false});
 const hoverGlow=new T.InstancedMesh(new T.RingGeometry(.225,.35,20),glowMaterial,4);
 hoverGlow.name='DeLorean hover wheel glow';hoverGlow.visible=false;hoverGlow.frustumCulled=false;
 hoverGlow.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(hoverGlow);
 const glowLocal=new T.Matrix4(),glowTransform=new T.Matrix4(),glowRotation=new T.Quaternion();
 const glowOffset=new T.Vector3(),glowScale=new T.Vector3(1,1,1),verticalAxis=new T.Vector3(0,1,0);
 let flightBlend=-1;
 function setFlight(value=0){
  const blend=Number.isFinite(value)?Math.max(0,Math.min(1,value)):0;
  if(blend===flightBlend)return;flightBlend=blend;
  const ease=blend*blend*(3-2*blend);
  for(const [i,{pivot,side,cy,z}] of wheels.entries()){
   pivot.position.set(side*(.715+.27*ease),cy,z);
   pivot.rotation.z=-side*Math.PI*.5*ease;pivot.updateMatrix();
   glowRotation.setFromAxisAngle(verticalAxis,side*Math.PI*.5);
   glowLocal.compose(glowOffset.set(side*.241,0,0),glowRotation,glowScale);
   glowTransform.multiplyMatrices(pivot.matrix,glowLocal);hoverGlow.setMatrixAt(i,glowTransform);
  }
  hoverGlow.instanceMatrix.needsUpdate=true;
  hoverGlow.visible=blend>.02;glowMaterial.opacity=.48*ease;
 }
 // Cabin time circuits, Y-shaped flux capacitor and the two flared exhaust housings.
 for(let i=0;i<11;i++){const a=i*2*Math.PI/11,b=(i+1)*2*Math.PI/11;
  body.rod([-.39+.14*Math.cos(a),.80+.11*Math.sin(a),-.431],[-.39+.14*Math.cos(b),.80+.11*Math.sin(b),-.431],.014,black)}
 for(const [x,y] of [[-.50,.825],[-.277,.825],[-.39,.696]])body.rod([-.39,.8,-.432],[x,y,-.432],.016,grey);
 body.rod([-.39,.8,-.432],[-.39,.73,-.53],.036,grey);
 body.box(0,.80,.432,.365,.45,.094,grey);body.box(0,.8,.376,.294,.354,.022,black);
 for(const [x,y] of [[-.10,.928],[.10,.928],[0,.662]])body.rod([0,.8,.357],[x,y,.357],.015,0xffdd94);
 body.box(0,.856,1.42,1.60,.16,1.14,black);
 for(const s of [-1,1]){
  const x=s*.48;
  body.box(x,.957,1.33,.55,.17,.83,shade);
  const opening=(z,w,y0,y1)=>[[x-w,y0,z],[x+w,y0,z],[x+w,y1,z],[x-w,y1,z]];
  const narrow=opening(1.31,.18,.965,1.09),wide=opening(1.91,.277,1.01,1.324);
  for(let j=0;j<4;j++)body.face(narrow[j],narrow[(j+1)%4],wide[(j+1)%4],wide[j],j===2?shade:grey);
  body.face(...wide,black);
  for(let j=1;j<=4;j++)body.box(x,1.023+j*.057,1.917,.535,.014,.038,shade);
  for(const side of [-1,1])body.line([[x+side*.183,1.09,1.31],[x+side*.277,1.326,1.91]],.014,light);
  for(const z of [.9,1.03,1.15])body.box(x,.995,z,.53,.065,.028,light);
  body.line([[s*.81,.83,1.85],[s*.794,1.016,1.75],[s*.79,1.015,1.20],[s*.66,1.092,.85]],.029,copper);
  for(const z of [1.34,1.55,1.69])body.box(s*.794,1.014,z,.075,.073,.035,black);
 }
 for(const [y,r,h,ink] of [[.936,.184,.15,shade],[1.06,.148,.15,light],[1.174,.118,.115,black]]){
  body.rod([0,y-h/2,1.42],[0,y+h/2,1.42],r,ink,14);
 }
 body.box(0,.96,.86,.37,.21,.41,grey);
 for(let i=0;i<6;i++)body.box(0,1.073,.696+i*.065,.32,.025,.022,light);

 // Pivot geometry is generated in car coordinates to meet the fixed door jamb exactly.
 body.finish(root);glass.finish(root);
 const hingeX=-axle;
 hinge.position.set(hingeX,hingeY,0);
 for(const builder of [left,leftGlass]){
  const mesh=builder.finish(hinge);
  mesh.geometry.translate(-hingeX,-hingeY,0);
 }
 const setEra=instruments(root);
 function setOccupied(occupied){hinge.rotation.z=occupied?0:-1.58}
 setOccupied(false);setEra('photo');setFlight(0);
 return {root,setEra,setOccupied,setFlight};
}
