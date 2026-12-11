import * as T from './vendor/three.module.min.js';
import {garageLegendGeometry} from './garage-legend-geometry.mjs';

// Two light, self-contained cartoon visitors. Local -Z is forward, with the
// rollers or landing pads resting at y=0. All opaque details use the fleet's
// one vertex-colour material. Only the Jetsons canopy needs transparency.
const wood=0xa94737,woodDark=0x713e2b,grain=0xdba066,hide=0xf1e7c8;
const stone=0xb4b9ba,stoneLight=0xd0d2cc,stoneDark=0x878e8e;
const green=0x55bb48,greenLight=0x83d454,greenDark=0x288c43;
const cream=0xf1efcc,teal=0x429b91,dark=0x263f4c;

function wheelRing(b,center,radius,ink){
 const [x,y,z]=center,path=Array.from({length:19},(_,i)=>{
  const a=i*Math.PI/9;return [x+Math.cos(a)*radius,y+Math.sin(a)*radius*.77,z+Math.sin(a)*radius*.64];
 });
 b.line(path,.026,ink,6);
 b.rod(center,[x-radius,y,z],.022,ink,6);
 b.rod(center,[x+radius,y,z],.022,ink,6);
 b.rod(center,[x,y-radius*.77,z-radius*.64],.022,ink,6);
}

function flintstones(root,material){
 const b=garageLegendGeometry(material);
 // Broad stone cylinders, rather than four modern tires. Bevelled shoulders,
 // irregular seams and a few chips keep their hand-hewn cartoon silhouette.
 for(const z of [-1.72,1.72]){
  b.latheX(0,.65,z,[[-1.20,.53],[-1.12,.63],[-.98,.65],[.98,.65],[1.12,.63],[1.20,.53]],stone,20);
  for(const side of [-1,1]){
   b.disk([side*1.203,.65,z],[side,0,0],.49,stoneLight,14);
   b.disk([side*1.206,.65,z],[side,0,0],.18,stoneDark,12);
   const at=(a,c)=>[side*1.209,.65+a,z+c];
   b.line([at(.29,-.31),at(.15,-.21),at(.08,-.27)],.012,stoneDark,4);
   b.line([at(-.36,.05),at(-.20,.12),at(-.12,.05)],.011,stoneDark,4);
  }
  b.rod([-1.29,.65,z],[1.29,.65,z],.125,woodDark,10);
  for(const side of [-1,1])b.disk([side*1.294,.65,z],[side,0,0],.093,grain,10);
  // Shallow stone scoring follows the curved roller instead of a flat box.
  for(const x of [-.56,.46]){
   const points=Array.from({length:9},(_,i)=>{const a=(-.9+i*.23)*Math.PI;return [x+.035*Math.sin(i*2.1),.65+.653*Math.cos(a),z+.653*Math.sin(a)]});
   b.line(points,.008,stoneDark,4);
  }
 }
 // The two longitudinal red timber rails remain open down the middle so the
 // driver can actually see through the foot-powered cabin to the ground.
 for(const side of [-1,1]){
  b.rod([side*.97,.75,-2.20],[side*.97,.75,2.20],.145,wood,9,.17);
  for(const z of [-2.205,2.205]){
   b.disk([side*.97,.75,z],[0,0,Math.sign(z)],.124,grain,9);
   b.disk([side*.97,.75,z+Math.sign(z)*.004],[0,0,Math.sign(z)],.063,woodDark,9);
  }
  b.line([[side*1.073,.81,-1.30],[side*1.08,.84,-.28],[side*1.085,.79,.80],[side*1.095,.85,1.40]],.011,woodDark,5);
  // Forked upright sticks support the hide; none form a solid side window.
  for(const z of [-1.12,1.17]){
   b.rod([side*.99,.79,z],[side*1.04,1.55,z+.025],.072,woodDark,8,.055);
   b.rod([side*1.04,1.55,z+.025],[side*1.15,2.07,z-.02],.055,woodDark,8,.041);
   b.rod([side*1.03,1.69,z],[side*.83,2.20,z],.045,woodDark,7,.032);
  }
 }
 for(const z of [-1.16,1.17])b.rod([-1.08,.82,z],[1.08,.82,z],.095,wood,9);
 for(const z of [-.16,.91]){
  b.bevelBox(0,1.055,z,1.98,.20,.52,.045,wood);
  b.bevelBox(0,1.187,z-.015,1.86,.09,.45,.035,0xddc794);
  b.bevelBox(0,1.39,z+.24,1.96,.52,.13,.04,wood);
  b.bevelBox(0,1.42,z+.16,1.80,.35,.035,.012,0xd5bb89);
  for(const side of [-1,1])b.rod([side*.74,.75,z],[side*.74,.98,z],.06,woodDark,7);
 }
 b.rod([-.49,.86,-1.12],[-.49,1.40,-.80],.057,woodDark,8,.042);
 wheelRing(b,[-.49,1.45,-.79],.29,woodDark);
 b.disk([-.49,1.45,-.80],[0,.77,-.64],.065,grain,10);
 // A softly pitched ivory hide, with a distinct scalloped hem on each side.
 const cross=[[-1.24,2.04],[-.70,2.27],[0,2.36],[.70,2.27],[1.24,2.04]];
 for(let i=1;i<cross.length;i++){
  const [x0,y0]=cross[i-1],[x1,y1]=cross[i],color=i===1||i===4?0xe4d9b7:hide;
  const p=[[x0,y0,-1.45],[x0,y0,1.48],[x1,y1,1.48],[x1,y1,-1.45]];
  b.polygon(p,color,[0,1,0]);b.polygon(p.map(([x,y,z])=>[x,y-.025,z]),0xd5c9a7,[0,-1,0]);
 }
 const edgeZ=[-1.45,-1.17,-.88,-.55,-.23,.10,.42,.75,1.05,1.30,1.48];
 for(const side of [-1,1])for(let i=1;i<edgeZ.length;i++){
  const z0=edgeZ[i-1],z1=edgeZ[i],drop0=i%2?.13:.045,drop1=i%2?.045:.13;
  b.polygon([[side*1.24,2.04,z0],[side*1.24,2.04,z1],[side*1.25,2.04-drop1,z1],[side*1.25,2.04-drop0,z0]],hide,[side,0,0]);
 }
 for(const z of [-1.45,1.48]){
  for(let i=1;i<cross.length;i++){
   const [x0,y0]=cross[i-1],[x1,y1]=cross[i];
   b.polygon([[x0,y0,z],[x1,y1,z],[x1,y1-.085,z],[x0,y0-.085,z]],0xe9debc,[0,0,Math.sign(z)]);
  }
  b.line(cross.map(([x,y])=>[x,y-.095,z*.93]),.025,woodDark,6);
 }
 root.userData.cartoonFeatures=['Stone roller wheels','Open footwell','Ivory hide canopy','Red timber frame'];
 return b.finish(root);
}

function ellipseRing(b,rx,rz,y,r,ink,segments=32){
 b.line(Array.from({length:segments+1},(_,i)=>{const a=i*Math.PI*2/segments;return [rx*Math.cos(a),y,rz*Math.sin(a)]}),r,ink,5);
}

function jetsons(root,material){
 const b=garageLegendGeometry(material),n=32;
 const profile=[[.38,1.13,1.51],[.50,1.47,2.00],[.73,1.74,2.44],
  [.83,1.80,2.54],[.90,1.78,2.51],[1.00,1.49,2.08],[1.06,1.23,1.69]];
 const at=(p,i)=>{const a=i*Math.PI*2/n;return [p[1]*Math.cos(a),p[0],p[2]*Math.sin(a)]};
 for(let j=1;j<profile.length;j++)for(let i=0;i<n;i++)
  b.quad(at(profile[j-1],i),at(profile[j],i),at(profile[j],i+1),at(profile[j-1],i+1),j===4?cream:j<3?greenDark:j===3?green:greenLight);
 b.polygon(Array.from({length:n},(_,i)=>at(profile[0],i)),greenDark,[0,-1,0]);
 // The upper saucer is an open cockpit well, not a solid lid below the dome.
 const inside=[1.06,1.13,1.57],floor=[.98,.99,1.40];
 for(let i=0;i<n;i++){
  b.polygon([at(profile.at(-1),i),at(profile.at(-1),i+1),at(inside,i+1),at(inside,i)],cream,[0,1,0]);
  b.quad(at(inside,i),at(floor,i),at(floor,i+1),at(inside,i+1),teal);
 }
 b.polygon(Array.from({length:n},(_,i)=>at(floor,i)),0x5da899,[0,1,0]);
 // Two front bucket seats and a rear bench are readable through the glass.
 for(const x of [-.47,.47]){
  b.bevelBox(x,1.12,-.30,.66,.18,.65,.06,cream);
  b.bevelBox(x,1.46,-.02,.67,.61,.16,.06,cream);
  b.bevelBox(x,1.46,-.11,.50,.41,.025,.012,0xf3ad71);
  b.bevelBox(x,1.231,-.32,.53,.065,.50,.025,0xf3ad71);
 }
 b.bevelBox(0,1.16,.86,1.54,.18,.45,.055,cream);
 b.bevelBox(0,1.46,1.05,1.52,.56,.13,.05,cream);
 b.bevelBox(0,1.47,.973,1.32,.37,.018,.007,0xeca46c);
 b.bevelBox(0,1.26,-1.06,1.43,.24,.34,.05,greenDark);
 for(const x of [-.29,-.10,.09,.28])b.disk([x,1.38,-.93],[0,.38,1],.045,x<0?0xe7f2df:0xef8a4d,10);
 b.rod([-.47,1.21,-.95],[-.47,1.47,-.72],.025,dark,6);
 wheelRing(b,[-.47,1.49,-.70],.21,cream);
 b.rod([.20,1.27,-.90],[.20,1.46,-.83],.018,cream,6);
 b.ellipsoid(.20,1.47,-.83,.044,.044,.044,0xe3784a,10,5);
 // A single rear exhaust and two slim fins establish the flying direction.
 b.rod([0,.79,2.32],[0,.79,2.69],.20,cream,18,.24);
 b.disk([0,.79,2.696],[0,0,1],.176,dark,18);
 b.disk([0,.79,2.70],[0,0,1],.108,0xefa756,14);
 for(const side of [-1,1]){
  b.extrudeX(side*1.02,.12,[[1.18,.98],[1.68,1.39],[2.13,1.52],[2.24,.89]],green);
  b.line([[side*1.02,.99,1.19],[side*1.02,1.41,1.69],[side*1.02,1.53,2.13]],.024,cream,5);
  b.rod([side*1.015,1.09,2.20],[side*1.015,1.09,2.30],.065,0xdd5e3c,10);
 }
 ellipseRing(b,1.21,1.66,1.075,.028,cream);
 const arc=Array.from({length:12},(_,i)=>{
  const a=.27+i*.066;return [1.197*Math.cos(-2.35)*Math.cos(a),1.075+1.408*Math.sin(a),1.648*Math.sin(-2.35)*Math.cos(a)];
 });
 b.line(arc,.012,0xe0f3dd,5);
 b.finish(root);

 // A hemisphere with a low, full oval base. This is one transparent mesh,
 // with no refraction pass, texture, dynamic light, or postprocessing effect.
 const glassGeometry=new T.SphereGeometry(1,32,12,0,Math.PI*2,0,Math.PI/2);
 glassGeometry.scale(1.19,1.40,1.64);glassGeometry.translate(0,1.075,0);
 const glassMaterial=new T.MeshStandardMaterial({color:0x9ddce2,transparent:true,opacity:.24,
  roughness:.19,metalness:.05,depthWrite:false,side:T.FrontSide});
 const canopy=new T.Mesh(glassGeometry,glassMaterial);canopy.name='Jetsons transparent bubble canopy';
 canopy.renderOrder=1;root.add(canopy);
 const supports=new T.Group();supports.name='Jetsons retractable landing supports';
 const landing=garageLegendGeometry(material);
 for(const [x,z] of [[0,-1.47],[-1.08,.95],[1.08,.95]]){
  landing.rod([x,.10,z],[x*.92,.55,z*.94],.060,cream,8,.075);
  landing.bevelBox(x,.055,z,.45,.11,.34,.035,cream);
  landing.box(x,.012,z,.30,.024,.22,greenDark);
 }
 landing.finish(supports);root.add(supports);
 root.userData.setFlight=value=>{
  const blend=Number.isFinite(value)?Math.max(0,Math.min(1,value)):0;
  supports.position.y=blend*.45;supports.visible=blend<.985;
 };
 root.userData.cartoonFeatures=['Green saucer body','Transparent bubble canopy','Visible family seating','Retractable landing supports'];
 return root;
}

export function createCartoonVehicle(id,material){
 const root=new T.Group();root.rotation.order='YXZ';root.userData.cartoonVehicleId=id;
 if(id==='flintstones-car'){root.name='The Flintstones family car';flintstones(root,material)}
 else if(id==='jetsons-car'){root.name='The Jetsons flying car';jetsons(root,material)}
 else throw new Error('Unknown cartoon vehicle: '+id);
 let meshes=0,triangles=0,geometryBytes=0;
 root.traverse(node=>{if(node.isMesh){
  meshes++;triangles+=(node.geometry.index?.count??node.geometry.attributes.position.count)/3;
  geometryBytes+=Object.values(node.geometry.attributes).reduce((n,a)=>n+a.array.byteLength,0)+(node.geometry.index?.array.byteLength??0);
 }});
 root.userData.stats={meshes,triangles,geometryBytes,textures:0};
 return root;
}
