import * as T from './vendor/three.module.min.js';
import {world,RISE,canyonCabinet,canyonCabinetYaw} from './plan.mjs';
import {pinballTable} from './felix-pinball-plan.mjs';
import {pinballPicture,felixBackglass} from './felix-pinball-art.mjs';

// One small static cabinet uses the same table artwork as the playable game.
// Its1.40×2.18m footprint fits the old simulator's collision rectangle.
export function buildFelixPinballCabinet(makeCanvas=()=>document.createElement('canvas')){
 const root=new T.Group();root.name='Felix the Cat pinball table';
 const [x,z]=world(canyonCabinet);root.position.set(x,RISE*2,z);root.rotation.y=canyonCabinetYaw;
 const wood=new T.MeshStandardMaterial({color:0xe6d5a5,roughness:.73});
 const dark=new T.MeshStandardMaterial({color:0x253c40,roughness:.55});
 const red=new T.MeshStandardMaterial({color:0xb84c3c,roughness:.54});
 const chrome=new T.MeshStandardMaterial({color:0xbfc6bb,roughness:.33,metalness:.58});
 const gold=new T.MeshStandardMaterial({color:0xe4b74b,roughness:.39,metalness:.3});
 const unit=new T.BoxGeometry(1,1,1);
 const tilt=.12,fieldWidth=1.10,fieldLength=1.86,base=1.225;
 function box(px,py,pz,w,h,d,mat){const mesh=new T.Mesh(unit,mat);mesh.position.set(px,py,pz);mesh.scale.set(w,h,d);mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);return mesh}
 // The wooden case follows the playfield slope so its front cannot hide the
 // lower playfield and flippers. Keep a flat underside above the chrome legs.
 const bodyGeometry=new T.BoxGeometry(1.28,.51,1.96),bodyPositions=bodyGeometry.attributes.position;
 for(let i=0;i<bodyPositions.count;i++)if(bodyPositions.getY(i)>0){
  bodyPositions.setY(i,base-.02-.92-Math.tan(tilt)*bodyPositions.getZ(i));
 }
 bodyGeometry.computeVertexNormals();
 const body=new T.Mesh(bodyGeometry,wood);body.position.set(0,.92,.02);body.castShadow=true;body.receiveShadow=true;root.add(body);
 box(0,.706,.02,1.31,.09,1.99,dark);
 // A narrow red band and gold stars read as painted side art, not extra signs.
 for(const side of [-1,1]){
  box(side*.652,.96,.03,.025,.15,1.78,red);
  for(const v of [-.57,-.15,.27,.69]){
   const diamond=box(side*.667,.96,v,.023,.12,.12,gold);diamond.rotation.x=Math.PI/4;
  }
  for(const v of [-.78,.82]){
   const leg=box(side*.52,.36,v,.085,.72,.085,chrome);leg.rotation.z=side*.055;
   box(side*.54,.035,v,.14,.07,.14,dark);
  }
  const rail=box(side*.616,1.254,.02,.065,.08,1.99,chrome);rail.rotation.x=.12;
  box(side*.666,1.035,.70,.065,.10,.10,red);
 }
 box(0,1.12,1.017,1.33,.13,.13,chrome);
 box(0,.92,1.012,.38,.35,.04,dark);
 box(0,.955,1.040,.30,.25,.035,chrome);
 for(const sx of [-.075,.075]){
  box(sx,1.015,1.062,.063,.073,.024,dark);box(sx,1.029,1.077,.038,.009,.010,gold);
 }
 box(0,.85,1.064,.13,.025,.022,dark);
 box(.42,.98,1.062,.06,.06,.06,chrome);box(.42,.98,1.099,.12,.11,.055,red);
 box(0,1.83,-.91,1.40,.94,.28,dark);
 box(0,1.83,-.752,1.31,.84,.045,wood);
 box(0,2.285,-.91,1.44,.075,.30,chrome);
 function art(canvas,name,w,h,px,py,pz,rx=0){
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=false;map.minFilter=map.magFilter=T.LinearFilter;
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false}));
  mesh.name=name;mesh.position.set(px,py,pz);mesh.rotation.x=rx;root.add(mesh);return mesh;
 }
 const backglass=makeCanvas();backglass.width=512;backglass.height=256;felixBackglass(backglass);
 art(backglass,'Felix pinball backglass',1.27,.635,0,1.90,-.724);
 box(0,1.462,-.716,1.24,.115,.025,dark);
 for(let i=0;i<15;i++)box(-.50+i*.071,1.462,-.698,.018,.060,.013,chrome);
 const field=makeCanvas();field.width=252;field.height=432;
 const rest={status:'ready',ball:{...pinballTable.launch},flippers:pinballTable.flippers.map(f=>({angle:f.rest})),score:0,targetHits:[],hits:{},multiplier:1};
 pinballPicture(field,rest,true);
 art(field,'Felix pinball playfield',fieldWidth,fieldLength,0,base,.02,-Math.PI/2+tilt);
 // Small physical caps give the sloping table a recognizable pinball profile.
 const cap=new T.CylinderGeometry(1,1,1,16),ballGeometry=new T.SphereGeometry(.024,12,8);
 function fieldPoint(px,py,up=0){
  const v=(.5-py/pinballTable.height)*fieldLength;
  return [(px/pinballTable.width-.5)*fieldWidth,base+Math.sin(tilt)*v+up,.02-Math.cos(tilt)*v];
 }
 for(const b of pinballTable.bumpers){
  const mesh=new T.Mesh(cap,b.id==='bag-bumper'?gold:red);mesh.position.fromArray(fieldPoint(b.x,b.y,.022));
  mesh.scale.set(b.radius/pinballTable.width*fieldWidth,.035,b.radius/pinballTable.width*fieldWidth);mesh.castShadow=true;root.add(mesh);
 }
 for(const f of pinballTable.flippers){
  const cx=f.pivot[0]+Math.cos(f.rest)*f.length/2,cy=f.pivot[1]+Math.sin(f.rest)*f.length/2;
  const [px,py,pz]=fieldPoint(cx,cy,.014),flipper=box(px,py,pz,f.length/pinballTable.width*fieldWidth,.025,.038,wood);
  flipper.rotation.y=-Math.atan2(Math.sin(f.rest)*fieldLength/pinballTable.height,Math.cos(f.rest)*fieldWidth/pinballTable.width);
 }
 const ball=new T.Mesh(ballGeometry,chrome);ball.name='Felix pinball steel ball';ball.position.fromArray(fieldPoint(pinballTable.launch.x,pinballTable.launch.y,.026));root.add(ball);
 // Merge the static case, legs and hardware by material instead of leaving
 // dozens of tiny draw calls in an already detailed arcade.
 const batches=new Map(),v=new T.Vector3(),n=new T.Vector3(),normalMatrix=new T.Matrix3();
 for(const mesh of [...root.children]){
  if(!mesh.isMesh||mesh.material.map||mesh===ball)continue;
  if(!batches.has(mesh.material))batches.set(mesh.material,{position:[],normal:[]});
  const out=batches.get(mesh.material),geo=mesh.geometry;
  mesh.updateMatrix();normalMatrix.getNormalMatrix(mesh.matrix);
  const indices=geo.index?.array||Array.from({length:geo.attributes.position.count},(_,i)=>i);
  for(const i of indices){
   v.fromBufferAttribute(geo.attributes.position,i).applyMatrix4(mesh.matrix);out.position.push(v.x,v.y,v.z);
   n.fromBufferAttribute(geo.attributes.normal,i).applyMatrix3(normalMatrix).normalize();out.normal.push(n.x,n.y,n.z);
  }
  root.remove(mesh);
 }
 for(const [material,attributes] of batches){
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(attributes.position,3));
  geometry.setAttribute('normal',new T.Float32BufferAttribute(attributes.normal,3));geometry.computeBoundingSphere();
  const mesh=new T.Mesh(geometry,material);mesh.name='Felix pinball cabinet hardware';mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);
 }
 unit.dispose();bodyGeometry.dispose();cap.dispose();
 root.userData.era='brick';root.userData.footprint=[1.44,2.187];
 return root;
}
