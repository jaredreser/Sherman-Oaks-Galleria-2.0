import * as T from './vendor/three.module.min.js';
import {pfChangsCourt as court,pfChangsSignCurve,modernChristmasDisplay as christmas,modernChristmasLayers} from './modern-holiday-court-plan.mjs';

// The court is assembled into a small number of material batches. The tree,
// gifts, sleigh and horse wreath have their own group for the Xmas selector.
export function buildModernHolidayCourt(parent,makeCanvas=()=>document.createElement('canvas')){
 const group=new T.Group();group.name='2000s P.F. Chang’s northern court';parent.add(group);
 const seasonal=new T.Group();seasonal.name='2000s northern court Christmas';seasonal.visible=false;group.add(seasonal);
 const buckets=new Map(),up=new T.Vector3(0,1,0),identity=new T.Quaternion(),one=new T.Vector3(1,1,1);
 const V=p=>new T.Vector3(...p),world=(p,y)=>new T.Vector3((p[0]-150)*.31,y,(p[1]-195)*.31);
 const box=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,12,8),smallSphere=new T.SphereGeometry(1,8,5),tube=new T.CylinderGeometry(1,1,1,8);
 const cone=new T.ConeGeometry(1,1,8),fineTube=new T.CylinderGeometry(1,1,1,4,1,true),lampSphere=new T.IcosahedronGeometry(1,0);
 const material=(name,color,extra={})=>{const m=new T.MeshStandardMaterial({color,roughness:.7,...extra});m.name=name;return m};
 const steel=material('P.F. Chang’s curved sign steel',0x354345,{metalness:.45,roughness:.38});
 const limestone=material('P.F. Chang’s pale entrance limestone',0xd5c9ae);
 const white=material('P.F. Chang’s carved white stone',0xe9e8db,{roughness:.9});
 const carving=material('P.F. Chang’s raised stone harness',0xcbd1c6,{roughness:.84});
 const eye=material('P.F. Chang’s recessed carved eyes',0x67736e);
 const tileColors=[0x465e5f,0x8b6b52,0x68766e,0x5a6259].map((c,i)=>material('P.F. Chang’s slate plinth '+i,c,{roughness:.81}));
 const darkGlass=material('P.F. Chang’s entrance glass',0x293f42,{metalness:.2,roughness:.25});
 const silver=material('P.F. Chang’s door aluminum',0xb7c4bf,{metalness:.65,roughness:.28});
 const red=material('Northern court red Christmas parcels',0xa91423,{metalness:.21,roughness:.35});
 const ribbon=material('Northern court silver ribbons and sleigh',0xdce1df,{metalness:.55,roughness:.33,side:T.DoubleSide});
 const foliage=material('Northern court spruce foliage',0xffffff,{vertexColors:true,side:T.DoubleSide,roughness:.95});
 const metallic=material('Northern court Christmas ornaments',0xffffff,{vertexColors:true,metalness:.42,roughness:.26});
 const bulbs=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});bulbs.name='Northern court warm Christmas lamps';
 const treeWood=material('Northern court spruce trunk',0x654e35);
 const foliageColors=[0x183b2a,0x235139,0x2c5b3f,0x194630,0x346044],ornaments=[0xbf2434,0xe0d9bb,0xb9953f,0xaa1829,0x477b4f,0xe1e1d7];
 const matrix=new T.Matrix4(),nm=new T.Matrix3(),vp=new T.Vector3(),vn=new T.Vector3(),color=new T.Color();
 function add(g,m,p=V([0,0,0]),q=identity,scale=one,dest=group,tint){
  const key=m.uuid+'|'+dest.uuid;
  if(!buckets.has(key))buckets.set(key,{m,dest,p:[],n:[],uv:[],c:[],indices:[],vertices:new Map()});
  const b=buckets.get(key);matrix.compose(p,q,scale);nm.getNormalMatrix(matrix);
  const positions=g.attributes.position,normals=g.attributes.normal,uv=g.attributes.uv,index=g.index;
  const rgb=color.setHex(tint??0xffffff).toArray(),count=index?index.count:positions.count;
  for(let i=0;i<count;i++){
   const k=index?index.getX(i):i;vp.fromBufferAttribute(positions,k).applyMatrix4(matrix);vn.fromBufferAttribute(normals,k).applyNormalMatrix(nm);
   const values=[vp.x,vp.y,vp.z,vn.x,vn.y,vn.z,uv?.getX(k)||0,uv?.getY(k)||0,...rgb],vkey=values.map(v=>Math.round(v*1e5)).join('/');
   if(!b.vertices.has(vkey)){b.vertices.set(vkey,b.p.length/3);b.p.push(...values.slice(0,3));b.n.push(...values.slice(3,6));b.uv.push(...values.slice(6,8));b.c.push(...rgb);}
   b.indices.push(b.vertices.get(vkey));
  }
 }
 function beam(a,b,r,m,dest=group,tint){const d=V(b).sub(V(a)),len=d.length();if(len<1e-6)return;
  add(r<.032?fineTube:tube,m,V(a).lerp(V(b),.5),new T.Quaternion().setFromUnitVectors(up,d.normalize()),V([r,len,r]),dest,tint);}
 function quad(points,m,dest=group,uv=[0,0,1,0,1,1,0,1],tint){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();add(g,m,undefined,undefined,undefined,dest,tint);g.dispose();
 }
 const pf=(u,y,v)=>world(court.point(u,v),court.base+y).toArray();
 const cb=(u,y,v,w,h,d,m)=>add(box,m,V(pf(u,y,v)),identity,V([w,h,d]));
 const cp=(u,y,v,sc,m,shape=sphere)=>add(shape,m,V(pf(u,y,v)),identity,V(sc));
 const line=(a,b,r,m,dest=group,tint)=>beam(pf(...a),pf(...b),r,m,dest,tint);
 // A limestone door bay sits directly on the building's north facade.
 cb(0,2.05,-.035,10.65,4.10,.15,limestone);
 cb(0,1.75,.055,9.65,3.50,.10,darkGlass);
 for(const u of [-4.9,-.25,3.5,4.9])cb(u,1.77,.12,.11,3.54,.09,silver);
 for(const y of [.11,2.77,3.51])cb(0,y,.12,9.8,.09,.09,silver);
 cb(1.62,1.38,.15,.065,2.76,.065,silver);
 for(const u of [1.46,1.78])line([u,.95,.23],[u,1.57,.23],.025,silver);
 cb(1.62,2.80,.35,4.15,.18,.73,steel);
 // Separate slate tiles preserve the horse's multicolored stone plinth.
 const h=court.horse;
 cb(h.u,h.plinth/2,h.v,h.width,h.plinth,h.depth,limestone);
 const tile=.43;
 for(let i=0;i<4;i++)for(let j=0;j<6;j++){
  const u=h.u-h.width/2+(i+.5)*h.width/4,v=h.v-h.depth/2+(j+.5)*h.depth/6;
  cb(u,h.plinth+.011,v,h.width/4-.018,.026,h.depth/6-.018,tileColors[(i+2*j)%4]);
 }
 for(const side of [-1,1])for(let i=0;i<4;i++)cb(h.u-h.width/2+(i+.5)*h.width/4,h.plinth/2,h.v+side*(h.depth/2+.009),h.width/4-.015,h.plinth-.03,.024,tileColors[(i+(side>0?0:2))%4]);
 for(const side of [-1,1])for(let i=0;i<6;i++)cb(h.u+side*(h.width/2+.009),h.plinth/2,h.v-h.depth/2+(i+.5)*h.depth/6,.024,h.plinth-.03,h.depth/6-.018,tileColors[(i+1)%4]);
 // Sculpture coordinates face north. A lofted neck and fitted limbs keep the
 // silhouette recognizably equine from both the front and the promenade.
 const hp=([x,y,z])=>pf(h.u+x*h.scale,h.plinth+y*h.scale,h.v+z*h.scale);
 const hs=(p,s,m=white,g=sphere,q=identity,dest=group,tint)=>add(g,m,V(hp(p)),q,V(s.map(v=>v*h.scale)),dest,tint);
 const hb=(a,b,r,m=white,dest=group,tint)=>beam(hp(a),hp(b),r*h.scale,m,dest,tint);
 hs([0,1.98,-.32],[.56,.62,1.01]);hs([0,1.94,.39],[.53,.66,.52]);hs([0,1.94,-.91],[.56,.61,.55]);
 function loft(rings,m){
  const pos=[],idx=[],uv=[],n=16;
  for(let j=0;j<rings.length;j++){const [y,z,rx,rz]=rings[j];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;pos.push(...hp([Math.cos(a)*rx,y,z+Math.sin(a)*rz]));uv.push(i/n,j/(rings.length-1));}}
  for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n,c=j*n+(i+1)%n,d=j*n+i;idx.push(a,b,c,a,c,d);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();add(g,m);g.dispose();
 }
 loft([[1.95,.25,.48,.48],[2.2,.29,.46,.44],[2.5,.36,.35,.37],[2.85,.43,.27,.33],[3.13,.49,.23,.28],[3.34,.55,.21,.23]],white);
 hs([0,3.13,.65],[.25,.39,.33]);
 const faceTilt=new T.Quaternion().setFromAxisAngle(V([1,0,0]),-.36);
 hs([0,2.98,.85],[.225,.38,.28],white,sphere,faceTilt);
 hs([0,2.84,1.00],[.235,.19,.24]);
 for(const side of [-1,1]){
  const upper=[side*.34,1.88,.49],knee=[side*.36,.90,.55],ankle=[side*.35,.25,.60];
  hb(upper,knee,.15);hb(knee,ankle,.095);hs(knee,[.14,.16,.14]);hs(ankle,[.12,.15,.14]);
  hs([side*.35,.105,.61],[.19,.105,.24]);
  const rear=[side*.38,1.78,-.94],hock=[side*.37,.81,-1.09],rearAnkle=[side*.36,.24,-.90];
  hb(rear,hock,.17);hb(hock,rearAnkle,.10);hs(hock,[.145,.17,.15]);hs(rearAnkle,[.13,.14,.15]);hs([side*.36,.105,-.86],[.20,.105,.25]);
  hs([side*.18,3.51,.49],[.09,.21,.13],white,cone,new T.Quaternion().setFromAxisAngle(V([0,0,1]),-side*.18));
  hs([side*.173,3.53,.556],[.046,.13,.023],carving);
  hs([side*.232,3.19,.76],[.026,.036,.039],eye);
  hs([side*.137,2.86,1.213],[.041,.047,.014],eye);
  // Stone cheek straps and rings, matching the ceremonial carved harness.
  hb([side*.245,3.35,.52],[side*.238,2.96,1.02],.018,carving);
  hs([side*.25,3.01,.98],[.042,.054,.026],carving);
 }
 hb([-.21,2.99,1.10],[.21,2.99,1.10],.018,carving);
 hb([-.225,2.73,1.08],[.225,2.73,1.08],.012,carving);
 // Raised forelock, short carved mane and a tapered tail.
 for(let i=0;i<13;i++){
  const t=i/12;hs([0,3.38-t*1.10,.30-t*.35],[.055,.095,.083],carving,smallSphere);
 }
 const tail=[[0,2.24,-1.18],[0,1.96,-1.37],[.07,1.48,-1.51],[.11,.99,-1.44],[.04,.49,-1.27]];
 for(let i=1;i<tail.length;i++)hb(tail[i-1],tail[i],.105-i*.01,carving);
 for(let j=0;j<30;j++){
  const a=j/29*Math.PI,xx=Math.cos(a)*.48,yy=1.98-Math.sin(a)*.23;
  if(j)hb([Math.cos((j-1)/29*Math.PI)*.48,1.98-Math.sin((j-1)/29*Math.PI)*.23,.90],[xx,yy,.90],.023,carving);
 }
 hs([0,1.73,.928],[.10,.12,.032],carving);
 // Photo-style bowed tubular sign: red title above a dark China Bistro band.
 const cv=makeCanvas();cv.width=2048;cv.height=512;const ctx=cv.getContext('2d');
 ctx.clearRect(0,0,2048,512);ctx.fillStyle='#363840';ctx.fillRect(0,257,2048,235);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.font='160px Arial';
 ctx.strokeStyle='#1d2929';ctx.lineWidth=15;ctx.strokeText("P.F. CHANG'S",1028,154,1960);
 ctx.strokeStyle='#d7a6a2';ctx.lineWidth=8;ctx.strokeText("P.F. CHANG'S",1024,148,1960);
 ctx.strokeStyle='#a62e36';ctx.lineWidth=3;ctx.strokeText("P.F. CHANG'S",1024,148,1960);
 ctx.fillStyle='#913037';ctx.fillText("P.F. CHANG'S",1024,148,1960);
 ctx.strokeStyle='#c85559';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(60,248);ctx.quadraticCurveTo(1024,213,1988,248);ctx.stroke();
 ctx.fillStyle='#f1e9d6';ctx.font='91px Arial';const name='CHINA BISTRO';
 [...name].forEach((letter,i)=>ctx.fillText(letter,130+i*162.5,374));
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const signMat=new T.MeshBasicMaterial({map,transparent:true,alphaTest:.12,side:T.DoubleSide,toneMapped:false});signMat.name='P.F. Chang’s curved red title and China Bistro';
 const parts=32;
 for(let i=0;i<parts;i++){
  const a=-5.1+10.2*i/parts,b=-5.1+10.2*(i+1)/parts;
  const pa=pfChangsSignCurve(a),pb=pfChangsSignCurve(b);
  // Reversed u is intentional: the north-facing text reads left to right.
  quad([pf(b,3.55,pb+.075),pf(a,3.55,pa+.075),pf(a,5.55,pa+.075),pf(b,5.55,pb+.075)],signMat,group,[1-(i+1)/parts,0,1-i/parts,0,1-i/parts,1,1-(i+1)/parts,1]);
  for(const y of [3.55,3.86,4.17,4.48,4.79,5.10,5.41])line([a,y,pa],[b,y,pb],.047,steel);
 }
 for(const u of [-5.1,5.1])line([u,3.55,pfChangsSignCurve(u)],[u,5.41,pfChangsSignCurve(u)],.052,steel);
 for(const u of court.sign.braceU){
  cb(u,4.18,-.01,.39,.65,.12,steel);
  line([u,3.83,0],[u,4.38,pfChangsSignCurve(u)],.068,steel);
  line([u,4.58,0],[u,4.58,pfChangsSignCurve(u)],.055,steel);
 }
 function buildSeasonal(){
 // Horse wreath: irregular sprays wrapped around an upright oval, present
 // only in Xmas mode, with the sculpture and its entrance visible year-round.
 for(let i=0;i<74;i++){
  const a=i/74*Math.PI*2,p=[.85*Math.cos(a),1.91+1.02*Math.sin(a),.75+.10*Math.sin(a*5)];
  hs(p,[.20,.17,.19],foliage,lampSphere,identity,seasonal,foliageColors[i%5]);
  const p2=[p[0]+.10*Math.cos(a*3),p[1]+.08*Math.sin(a*4),p[2]+.12];
  add(lampSphere,foliage,V(hp(p2)),identity,V([.11,.12,.12]),seasonal,foliageColors[i%5]);
 }
 // The northern tree is taller, fuller and more densely ornamented than the
 // historic atrium display. Every branch remains actual scene geometry.
 const tp=([x,y,z])=>world(christmas.point(x,z),christmas.base+y).toArray();
 const ts=(shape,p,scale,m,tint,q=identity)=>add(shape,m,V(tp(p)),q,V(scale),seasonal,tint);
 const tb=(a,b,r,m,tint)=>beam(tp(a),tp(b),r,m,seasonal,tint);
 const tri=(a,b,c,tint)=>quad([tp(a),tp(b),tp(c),tp(c)],foliage,seasonal,undefined,tint);
 const xyz=(r,a,y)=>[r*Math.cos(a),y,r*Math.sin(a)];
 ts(tube,[0,.50,0],[.20,1,.20],treeWood);
 for(let i=0;i<modernChristmasLayers.length;i++){
  const layer=modernChristmasLayers[i],r=layer.radius,y=layer.y;
  for(let j=0;j<layer.count;j++){
   const a=j/layer.count*Math.PI*2+i*2.39,w=Math.PI*2/layer.count*.55;
   const tip=xyz(r*(.97+.03*Math.cos(j*7+i)),a,y),root=xyz(r*.28,a,y+.59),ridge=xyz(r*.76,a,y+.28);
   const left=xyz(r*.73,a-w,y+.04),right=xyz(r*.73,a+w,y+.04),tone=foliageColors[(j+i*2)%5];
   tri(root,left,ridge,tone);tri(root,ridge,right,tone);tri(ridge,left,tip,tone);tri(ridge,tip,right,foliageColors[(j+i+1)%5]);
   tri(left,xyz(r*.4,a,y+.02),tip,0x153624);tri(right,tip,xyz(r*.4,a,y+.02),0x153624);
   for(const side of [-1,1]){const wing=xyz(r*.95,a+side*w*.65,y+.04),edge=side<0?left:right;tri(ridge,wing,edge,tone);}
  }
  // Opaque central cones prevent the sky showing through the branch tiers.
  ts(cone,[0,y+.28,0],[r*.79,.72,r*.79],foliage,0x204731);
 }
 const radiusAt=y=>{
  const i=Math.min(modernChristmasLayers.length-1,Math.max(0,Math.floor((y-.82)/.475)));
  const l=modernChristmasLayers[i],fraction=Math.max(0,Math.min(1,(y-l.y)/.475));return l.radius*(1-.16*fraction);
 };
 let prev;
 for(let i=0;i<=360;i++){
  const f=i/360,a=f*Math.PI*2*8.8,y=.97+f*8.25,p=xyz(radiusAt(y)+.025,a,y);
  if(prev)tb(prev,p,.008,metallic,0xb2a16c);if(i%2===0)ts(lampSphere,p,[.027,.032,.027],bulbs,i%5?0xffe7b3:0xffd58d);prev=p;
 }
 for(let layer=0;layer<16;layer++){
  const y=1.01+layer*.49,count=20-layer;
  for(let j=0;j<count;j++){
   const a=j/count*Math.PI*2+layer*2.38,hh=y+.10*Math.sin(j*8+layer),r=.10+(15-layer)*.0039;
   const p=xyz(radiusAt(hh)+r*.21,a,hh);
   ts(smallSphere,p,[r,r,r],metallic,ornaments[(layer*3+j)%ornaments.length]);
   ts(tube,[p[0],hh+r+.018,p[2]],[.025,.036,.025],metallic,0xbaaa73);
  }
 }
 // Fine metal starburst matching the slender radiating crown in the photo.
 const star=[0,9.66,0];tb([0,9.1,0],star,.025,metallic,0xcecec0);
 for(let i=0;i<32;i++){
  const a=i/32*Math.PI*2,r=i%2?.44:.64;
  tb(star,[Math.cos(a)*r,star[1]+Math.sin(a)*r,.025*Math.cos(a*3)],.012,metallic,0xe8e3d0);
 }
 for(let i=0;i<24;i++){
  const a=(i+.25)/24*Math.PI*2,r=i%2?.43:.62;
  tb(star,[0,star[1]+Math.sin(a)*r,Math.cos(a)*r],.012,metallic,0xe8e3d0);
 }
 ts(smallSphere,star,[.065,.065,.065],bulbs,0xffe6ad);
 for(let i=0;i<christmas.gifts.length;i++){
  const [x,z,w,y,d]=christmas.gifts[i],p=[x,y/2+.025,z];
  ts(box,p,[w,y,d],red);
  ts(box,p,[w*.14,y+.012,d+.018],ribbon);
  ts(box,p,[w+.014,y+.018,d*.14],ribbon);
  for(const side of [-1,1])ts(smallSphere,[x+side*w*.12,y+.07,z],[w*.15,.075,.075],ribbon);
 }
 // Silver sleigh with curved runners, scalloped sideboards and open seat.
 const s=christmas.sleigh,sc=(u,y,v)=>[s.u-v,y,s.v+u];
 ts(box,sc(0,.51,0),[.81,.16,1.68],ribbon);
 ts(box,sc(-.48,.78,-.31),[.72,.57,.16],ribbon);
 for(const side of [-1,1]){
  const z=side*.44,path=[[-1.02,.17],[-.79,.09],[.70,.09],[.99,.22],[1.05,.46],[.97,.60],[.78,.60]];
  for(let i=1;i<path.length;i++)tb(sc(path[i-1][0],path[i-1][1],z),sc(path[i][0],path[i][1],z),.030,ribbon);
  for(const x of [-.65,.58])tb(sc(x,.12,z),sc(x,.49,z),.035,ribbon);
  const outline=[[-.93,.48],[-.93,1.07],[-.73,1.25],[-.55,1.16],[-.56,.91],[-.34,.69],[.36,.69],[.57,.85],[.69,1.12],[.84,1.18],[.98,1.08],[.82,.91],[.92,.50]];
  const points=outline.map(p=>new T.Vector2(...p)),shape=new T.Shape(points),g=new T.ShapeGeometry(shape);
  const p=g.attributes.position;for(let i=0;i<p.count;i++){const mapped=tp(sc(p.getX(i),p.getY(i),z));p.setXYZ(i,...mapped);}g.computeVertexNormals();add(g,ribbon,undefined,undefined,undefined,seasonal);g.dispose();
  for(let i=1;i<outline.length;i++)tb(sc(outline[i-1][0],outline[i-1][1],z),sc(outline[i][0],outline[i][1],z),.023,ribbon);
 }
 flush();
 [box,sphere,smallSphere,tube,cone,fineTube,lampSphere].forEach(g=>g.dispose());
 }
 const stats={meshes:0,triangles:0,geometryBytes:0,textures:0};group.userData.stats=stats;
 function flush(){
 for(const b of buckets.values()){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
  if(b.m.vertexColors)g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));g.setIndex(b.indices);g.computeBoundingSphere();
  const mesh=new T.Mesh(g,b.m);mesh.name=b.m.name;mesh.castShadow=!b.m.transparent;mesh.receiveShadow=true;b.dest.add(mesh);
  stats.meshes++;stats.triangles+=b.indices.length/3;stats.geometryBytes+=b.p.length*4+b.n.length*4+b.uv.length*4+(b.m.vertexColors?b.c.length*4:0)+g.index.array.byteLength;if(b.m.map)stats.textures++;
 }
 buckets.clear();
 }
 flush();let seasonalBuilt=false;
 return {group,seasonal,stats,setChristmas(enabled){
  if(enabled&&!seasonalBuilt){buildSeasonal();seasonalBuilt=true;}
  seasonal.visible=!!enabled;
 }};
}
