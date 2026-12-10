import * as T from './vendor/three.module.min.js';
import {world} from './plan.mjs';
import {venturaYaw} from './road-grid.mjs';
import {encinoOak as site} from './encino-oak-plan.mjs';
import {Float32Builder} from './geometry-buffers.mjs';
import {indexExactGeometry} from './geometry-index.mjs';
import {cacheStaticTransform} from './static-transform.mjs';
import {overlayDepth} from './render-depth.mjs';

// A preserved landmark uses one common root/base, one living crown, and one
// modern broken top. Era changes only switch these static groups; the tree is
// never rebuilt or retextured. The same base is the discovery target in all eras.
export function createEncinoOak(parent,makeCanvas=()=>document.createElement('canvas')){
 const group=new T.Group();group.name='The Encino Oak';group.userData.tributeId=site.id;group.userData.noWorldDamage=true;
 const [x,z]=world(site.anchor);group.position.set(x,0,z);group.rotation.y=venturaYaw;parent?.add(group);
 const common=new T.Group(),living=new T.Group(),stump=new T.Group(),marker=new T.Group(),oldInk=new T.Group(),newInk=new T.Group();
 common.name='Ancient oak roots and lower trunk';living.name='Living Encino Oak';stump.name='Encino Oak surviving stump';marker.name='Encino Oak historical marker';
 oldInk.name='Standing oak marker face';newInk.name='Lost oak marker face';group.add(common,living,stump,marker);marker.add(oldInk,newInk);
 const wood=new T.MeshStandardMaterial({name:'Encino Oak furrowed bark',vertexColors:true,roughness:1});
 const leaves=new T.MeshStandardMaterial({name:'Encino Oak layered foliage',vertexColors:true,roughness:1,flatShading:true});
 const plaque=new T.MeshStandardMaterial({name:'Encino Oak bronze and timber marker',vertexColors:true,roughness:.76,metalness:.10});
 const batches=new Map(),palette=new Map(),identity=new T.Quaternion(),unit=new T.Vector3(1,1,1),up=new T.Vector3(0,1,0);
 const matrix=new T.Matrix4(),normalMatrix=new T.Matrix3(),p=new T.Vector3(),n=new T.Vector3();
 const cube=new T.BoxGeometry(),sphere=new T.IcosahedronGeometry(1,2),roughSphere=new T.IcosahedronGeometry(1,1),plane=new T.PlaneGeometry();
 const P=(u,y,v)=>new T.Vector3(u,y,-v),rgb=hex=>{if(!palette.has(hex)){const c=new T.Color(hex);palette.set(hex,[c.r,c.g,c.b])}return palette.get(hex)};
 function batch(parent,material){
  const key=parent.uuid+'|'+material.uuid;
  if(!batches.has(key))batches.set(key,{parent,material,p:new Float32Builder(),n:new Float32Builder(),colors:new Float32Builder(),uv:new Float32Builder()});
  return batches.get(key);
 }
 function put(geometry,ink,parent=common,material=wood,position=new T.Vector3(),quaternion=identity,scale=unit){
  const dst=batch(parent,material),color=rgb(ink),attrs=geometry.attributes,index=geometry.index,count=index?index.count:attrs.position.count;
  matrix.compose(position,quaternion,scale);normalMatrix.getNormalMatrix(matrix);
  for(let i=0;i<count;i++){
   const k=index?index.getX(i):i;p.fromBufferAttribute(attrs.position,k).applyMatrix4(matrix);n.fromBufferAttribute(attrs.normal,k).applyNormalMatrix(normalMatrix);
   dst.p.push(p.x,p.y,p.z);dst.n.push(n.x,n.y,n.z);
   if(material.vertexColors)dst.colors.push(...color);
   if(material.map)dst.uv.push(attrs.uv.getX(k),attrs.uv.getY(k));
  }
 }
 function triangle(a,b,c,color,parent=common,material=wood){
  const points=[a,b,c].map(p=>P(...p)),normal=points[1].clone().sub(points[0]).cross(points[2].clone().sub(points[0])).normalize(),dst=batch(parent,material),ink=rgb(color);
  for(const p of points){dst.p.push(p.x,p.y,p.z);dst.n.push(normal.x,normal.y,normal.z);dst.colors.push(...ink)}
 }
 const quad=(a,b,c,d,color,parent=common,material=wood)=>{triangle(a,b,c,color,parent,material);triangle(a,c,d,color,parent,material)};
 const barkColors=[0x62533e,0x6c5b43,0x574b3b,0x72614b,0x60513e,0x7b674b,0x554a3b,0x6a5942];
 const sides=28,atRing=(r,k,offset=0)=>{
  const a=k/sides*Math.PI*2,rough=1+.045*Math.sin(a*5+.3)+.028*Math.sin(a*9+.8),radius=r.r*rough+offset;
  return [r.u+Math.sin(a)*radius,r.y,r.v+Math.cos(a)*radius];
 };
 function bark(rings,parent){
  for(let j=1;j<rings.length;j++)for(let k=0;k<sides;k++){
   const a=atRing(rings[j-1],k),b=atRing(rings[j],k),c=atRing(rings[j],k+1),d=atRing(rings[j-1],k+1);
   quad(a,b,c,d,barkColors[(k*3+j)%barkColors.length],parent);
   // Fine, irregular raised fissures catch daylight on the old bark.
   if(k%2===0){
    const a1=atRing(rings[j-1],k+.12,.012),a2=atRing(rings[j],k+.23,.012),a3=atRing(rings[j],k+.35,.014),a4=atRing(rings[j-1],k+.22,.014);
    quad(a1,a2,a3,a4,0x433c31,parent);
   }
  }
 }
 bark(site.baseRings,common);bark(site.upperRings,living);
 // Broad shallow root flares remain easy to step across outside the visible
 // lower trunk. They are scenery at foot level, not a wide blocking fence.
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4+.18,rx=Math.sin(a),rz=Math.cos(a),length=2.85+(i%3)*.19;
  const geo=new T.CylinderGeometry(.08,.37,length,7);geo.translate(0,length/2,0);
  const start=P(rx*1.18,.25,rz*1.18),end=P(rx*length,.045,rz*length),delta=end.clone().sub(start);
  // The emitted cone's length is normalized to the authored endpoints.
  geo.scale(1,delta.length()/length,1);
  put(geo,barkColors[i],common,wood,start,new T.Quaternion().setFromUnitVectors(up,delta.normalize()));geo.dispose();
 }
 for(const [i,l] of site.branches.entries()){
  const start=P(...l.a),end=P(...l.b),delta=end.clone().sub(start),length=delta.length();
  const geo=new T.CylinderGeometry(l.r1,l.r0,length,12,1);
  put(geo,barkColors[i%barkColors.length],living,wood,start.add(end).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(up,delta.normalize()));geo.dispose();
 }
 // Small bark swellings make the trunk visibly older than the park's trees.
 for(const [u,y,v,sx,sy,sz] of [[-.83,3.05,1.03,.42,.64,.32],[1.07,4.0,.68,.36,.52,.33],[-.64,5.6,-.62,.35,.44,.35]])
  put(roughSphere,0x594c39,living,wood,P(u,y,v),identity,new T.Vector3(sx,sy,sz));
 const foliage=[0x3f6540,0x4e7042,0x628049];
 for(const [i,q] of site.crowns.entries()){
  const geo=sphere.clone(),pos=geo.attributes.position;
  // Tiny deterministic irregularities keep the canopy from looking like a
  // stack of identical perfect ellipsoids while retaining a generous outline.
  for(let k=0;k<pos.count;k++){
   const a=pos.getX(k),b=pos.getY(k),c=pos.getZ(k),r=.98+.018*Math.sin(a*13+b*17+c*11+i*.7);
   pos.setXYZ(k,a*r,b*r,c*r);
  }
  geo.computeVertexNormals();
  put(geo,foliage[q.tone],living,leaves,P(q.u,q.y,q.v),identity,new T.Vector3(q.rx,q.ry,q.rz));geo.dispose();
 }
 // A broad weathered broken surface, with slightly irregular growth rings.
 // Annular pieces meet edge-to-edge rather than overlapping coplanar decals.
 const top=site.baseRings.at(-1),radii=[0,.27,.32,.54,.58,.81,.85,1.09,1.13,1.36,1.40,1.55];
 const topAt=(radius,k)=>{
  const angle=k/sides*Math.PI*2,rough=1+.045*Math.sin(angle*5+.3)+.028*Math.sin(angle*9+.8);
  return [top.u+Math.sin(angle)*radius*rough,1.665+.048*Math.sin(angle*3+.5)*radius/1.55,top.v+Math.cos(angle)*radius*rough];
 };
 for(let ring=1;ring<radii.length;ring++)for(let k=0;k<sides;k++){
  const a=topAt(radii[ring-1],k),b=topAt(radii[ring-1],k+1),c=topAt(radii[ring],k+1),d=topAt(radii[ring],k);
  quad(a,b,c,d,ring%2?0xc6a06b:0x9d764a,stump);
 }
 // A few short splintered ribs convey a lost ancient tree rather than a neat
 // logging cylinder. They never restore a tall collision in the modern era.
 for(const [k,height] of [[2,.11],[8,.14],[17,.09],[23,.12]]){
  const a=atRing(top,k),b=atRing(top,k+.7),tip=[(a[0]+b[0])/2,1.65+height,(a[2]+b[2])/2];
  triangle(a,tip,b,0x746044,stump);triangle(b,tip,a,0x746044,stump);
 }

 const canvas=makeCanvas();canvas.width=512;canvas.height=256;const g=canvas.getContext('2d');
 function paint(y,subtitle){
  g.fillStyle='#3b473a';g.fillRect(0,y,512,128);g.strokeStyle='#bcaa7c';g.lineWidth=3;g.strokeRect(6,y+6,500,116);
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#f0e8c9';g.font='bold 37px Georgia, serif';g.fillText('THE ENCINO OAK',256,y+45,478);
  g.font='16px Arial, sans-serif';g.fillText(subtitle,256,y+87,470);
 }
 paint(0,'THE LANG OAK · AN ANCIENT VALLEY LANDMARK');paint(128,'A VALLEY LANDMARK LOST IN THE 1998 STORM');
 const map=new T.CanvasTexture(canvas);map.name='Encino Oak shared era-marker artwork';map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;
 const ink=new T.MeshBasicMaterial({name:'Encino Oak marker lettering',map,toneMapped:false,...overlayDepth});
 const sg=site.sign;
 put(cube,0x3c4639,marker,plaque,P(sg.u,sg.y,sg.v),identity,new T.Vector3(sg.width,sg.height,sg.depth));
 for(const du of [-.94,.94]){
  const geo=new T.CylinderGeometry(.055,.065,sg.top+.04,8);
  put(geo,0x766245,marker,plaque,P(sg.u+du,(sg.top+.04)/2,sg.v));geo.dispose();
 }
 function signFace(parent,row){
  const geo=plane.clone(),uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(1+uv.getX(i)*510)/512,(row===0?.5:0)+(1+uv.getY(i)*126)/256);
  put(geo,0xffffff,parent,ink,P(sg.u,sg.y,sg.v+sg.depth/2+.004),new T.Quaternion().setFromAxisAngle(up,Math.PI),new T.Vector3(sg.width-.025,sg.height-.025,1));geo.dispose();
 }
 signFace(oldInk,0);signFace(newInk,1);
 const stats={meshes:0,triangles:0,geometryBytes:0,textureBytes:512*256*4};
 for(const b of batches.values()){
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(b.p.drain(),3));
  geometry.setAttribute('normal',new T.BufferAttribute(b.n.drain(),3));
  if(b.colors.length)geometry.setAttribute('color',new T.BufferAttribute(b.colors.drain(),3));
  if(b.uv.length)geometry.setAttribute('uv',new T.BufferAttribute(b.uv.drain(),2));
  indexExactGeometry(geometry);geometry.computeBoundingBox();geometry.computeBoundingSphere();
  const mesh=cacheStaticTransform(new T.Mesh(geometry,b.material));mesh.name=b.parent.name+' · '+b.material.name;mesh.userData.tributeId=site.id;
  mesh.castShadow=b.material!==ink;mesh.receiveShadow=b.material!==ink;b.parent.add(mesh);
  stats.meshes++;stats.triangles+=(geometry.index?geometry.index.count:geometry.attributes.position.count)/3;
  stats.geometryBytes+=Object.values(geometry.attributes).reduce((sum,a)=>sum+a.array.byteLength,0)+(geometry.index?.array.byteLength||0);
 }
 for(const geo of [cube,sphere,roughSphere,plane])geo.dispose();
 batches.clear();cacheStaticTransform(group);
 function setEra(era){living.visible=era!=='modern';stump.visible=era==='modern';marker.visible=era!=='wilderness';oldInk.visible=era!=='modern';newInk.visible=era==='modern';group.userData.era=era}
 setEra('brick');group.userData.encinoOak={id:site.id,stats};
 return {group,common,living,stump,marker,setEra,stats};
}
