import * as T from './vendor/three.module.min.js';
import {imperialRooftop as roof} from './imperial-rooftop-plan.mjs';

// A compact, shared rooftop scene. The tower and original service block are
// built by exterior.mjs; this adds only the low guards, pad and hidden tribute.
export function buildImperialRooftop({material,box,shape,add,at,canvasMap}){
 const M=.31,up=new T.Vector3(0,1,0),turn=new T.Quaternion().setFromAxisAngle(up,Math.PI/2);
 const flat=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2);
 const concrete=material('Imperial rooftop parapet concrete',0xb4b5ab,{roughness:.86});
 const coping=material('Imperial rooftop aluminum coping',0x8e9695,{roughness:.42,metalness:.28});
 const tarmac=material('Imperial rooftop helipad asphalt',0x3b4549,{roughness:.92});
 const paint=material('Imperial rooftop traffic paint white',0xf3efdd,{roughness:.82});
 const yellow=material('Imperial rooftop traffic paint amber',0xe7bc58,{roughness:.79});
 const lights=material('Imperial rooftop low green perimeter lights',0x8ee4c2,{roughness:.28,emissive:0x219f77,emissiveIntensity:.85});
 const dark=material('Imperial rooftop display midnight lining',0x15252e,{roughness:.84});
 const frame=material('Imperial rooftop display dark bronze',0x383d3b,{roughness:.42,metalness:.48});
 const trim=material('Imperial rooftop display champagne trim',0xb5aa82,{roughness:.35,metalness:.58});
 const stone=material('Imperial rooftop display pale stone',0xbfc5bc,{roughness:.81});
 const white=material('Imperial rooftop Michael Jackson white glove',0xf8f6e9,{roughness:.38,metalness:.08,emissive:0x363d44,emissiveIntensity:.12});
 const silver=material('Imperial rooftop glove silver sequins',0xc3dbe1,{roughness:.19,metalness:.7});
 const sparkle=material('Imperial rooftop glove pearl highlights',0xffffff,{roughness:.15,metalness:.28,emissive:0xc8ebf3,emissiveIntensity:.16});
 // The Valley story now belongs to this one glove, including after batching.
 for(const mat of [white,silver,sparkle])mat.userData.tributeId='michael';
 const glass=material('Imperial rooftop display clear glass',0xc6e0e3,{transparent:true,opacity:.07,depthWrite:false,roughness:.12,metalness:.05});

 for(const guard of roof.parapets){
  const [w,n,e,s]=guard.bounds,p=[(w+e)/2,(n+s)/2],width=(e-w)*M,depth=(s-n)*M;
  box(p,roof.height+.29,width,.58,depth,concrete);
  box(p,roof.height+.61,width,.06,depth,coping);
 }
 const ring=(radius,width,y,mat)=>{
  const g=new T.RingGeometry(radius-width,radius,96);
  add(g,mat,at(roof.pad.center,y),flat);g.dispose();
 };
 const circle=Array.from({length:96},(_,i)=>{
  const angle=i*Math.PI/48;return [roof.pad.center[0]+Math.cos(angle)*roof.pad.radius/M,roof.pad.center[1]+Math.sin(angle)*roof.pad.radius/M];
 });
 // Paint sits a few millimetres above the existing snow sheet, keeping the
 // landing symbol readable during Christmas without raising the landing deck.
 shape(circle,[],roof.height+.022,tarmac);
 ring(roof.pad.paintRadius,.26,roof.height+.029,paint);
 ring(roof.pad.radius-.12,.09,roof.height+.030,yellow);
 const padMark=(dx,dz,w,d,mat=paint)=>box([roof.pad.center[0]+dx/M,roof.pad.center[1]+dz/M],roof.height+.028,w,.008,d,mat);
 for(const side of [-1,1])padMark(side*1.48,0,.88,4.8);
 padMark(0,0,3.82,.84);
 // Four narrow yellow cardinal ticks make the circle read from an aircraft.
 for(const side of [-1,1]){
  padMark(side*7.54,0,.40,.11,yellow);padMark(0,side*7.54,.11,.40,yellow);
 }
 for(const light of roof.pad.lights){
  box(light.p,roof.height+.020,.22,.040,.22,frame);
  const lens=new T.CylinderGeometry(.084,.084,.022,12);
  add(lens,lights,at(light.p,roof.height+.053));lens.dispose();
 }

 // The white glove moved here from Hayvenhurst. Local u runs north/south;
 // local v faces east, toward the open roof and the helicopter landing pad.
 const point=(u,v=0)=>[roof.glove.p[0]+v/M,roof.glove.p[1]-u/M];
 const localBox=(u,y,v,w,h,d,mat)=>box(point(u,v),roof.height+y,w,h,d,mat,Math.PI/2);
 function polygon(points,mat,u,y,v,depth=.045){
  const s=new T.Shape(points.map(p=>new T.Vector2(...p)));s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,steps:1,curveSegments:1});
  add(g,mat,at(point(u,v),roof.height+y),turn);g.dispose();
 }
 localBox(0,.24,0,1.90,.48,1.15,stone);
 localBox(0,.48,0,1.90,.025,1.15,trim);
 localBox(0,.53,-.23,1.74,.12,.34,frame);
 localBox(0,1.60,-.23,1.78,2.08,.12,frame);
 localBox(0,1.60,-.16,1.62,1.94,.035,dark);
 for(const side of [-1,1]){
  localBox(side*.855,1.60,-.10,.07,2.10,.30,trim);
  localBox(side*.805,1.60,.112,.016,1.94,.018,frame);
 }
 for(const y of [.56,2.64])localBox(0,y,-.10,1.78,.07,.30,trim);
 localBox(0,2.67,-.10,1.85,.06,.38,frame);

 const glove=[[-.18,-.28],[.18,-.28],[.20,-.04],[.40,.10],[.46,.28],[.39,.36],[.30,.29],[.22,.18],
  [.19,.55],[.15,.71],[.08,.70],[.06,.56],[.04,.25],[.02,.76],[-.05,.80],[-.12,.74],[-.12,.26],
  [-.17,.69],[-.24,.71],[-.30,.65],[-.26,.20],[-.31,.50],[-.38,.51],[-.42,.45],[-.35,.02],[-.30,-.13],[-.24,-.28]];
 const gloveScale=1.12;
 polygon(glove.map(p=>p.map(v=>v*gloveScale)),white,0,1.52,-.105,.075);
 localBox(-.02,1.23,-.022,.50,.18,.09,silver);
 const jewels=[[-.20,-.09,.028],[.03,-.08,.024],[-.10,.06,.028],[.11,.10,.022],[-.20,.24,.023],
  [-.07,.29,.026],[-.08,.48,.019],[-.07,.66,.021],[.13,.50,.021],[-.23,.53,.023],[-.34,.37,.018],
  [.32,.22,.023],[-.15,-.19,.020],[.11,-.20,.026],[-.26,.09,.021]];
 for(const [i,[x,y,r]] of jewels.entries()){
  polygon([[x-r,y],[x,y-r],[x+r,y],[x,y+r]].map(p=>p.map(v=>v*gloveScale)),i%3===0?sparkle:silver,0,1.52,-.022,.009);
 }
 // A few pinpoints on the cuff catch both moonlight and sunset light.
 for(let i=0;i<7;i++)localBox((i-3)*.058,1.25,.030,.018,.022,.008,i%2?silver:sparkle);
 localBox(0,1.60,.119,1.59,1.94,.012,glass);

 const atlas=canvasMap(768,256,(g,W,H)=>{
  g.fillStyle='#17242b';g.fillRect(0,0,W,H);
  g.strokeStyle='#bbad82';g.lineWidth=5;g.strokeRect(6,134,W-12,116);
  g.fillStyle='#f3ecce';g.textAlign='center';g.textBaseline='middle';
  g.font='bold 56px Georgia';g.fillText('MICHAEL JACKSON',W/2,62,W-30);
  g.font='bold 41px Georgia';g.fillText('THE WHITE GLOVE',W/2,174,W-30);
  g.font='25px Arial';g.fillStyle='#d0dddf';g.fillText('Sequined stage-style tribute',W/2,224,W-32);
 });
 atlas.name='Imperial rooftop hidden glove plaque atlas';
 const ink=new T.MeshBasicMaterial({map:atlas,side:T.FrontSide,toneMapped:false});
 ink.name='Imperial rooftop hidden glove captions';
 ink.userData.tributeId='michael';
 function artwork(y,v,width,h,top,bottom){
  const g=new T.PlaneGeometry(width,h),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setY(i,1-(top+(1-uv.getY(i))*(bottom-top))/256);
  add(g,ink,at(point(0,v),roof.height+y),turn);g.dispose();
 }
 artwork(2.535,.128,1.52,.185,0,128);
 localBox(0,.27,.574,1.68,.32,.008,trim);
 artwork(.27,.579,1.62,.285,128,256);
 return {atlas,displays:['Michael Jackson white glove'],pad:roof.pad,glove:roof.glove};
}
