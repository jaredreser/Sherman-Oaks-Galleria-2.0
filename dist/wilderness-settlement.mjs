import * as T from './vendor/three.module.min.js';
import {SCALE,world} from './plan.mjs';
import {venturaTrailZ} from './ventura-trail.mjs';
import {indexExactGeometry} from './geometry-index.mjs';
import {wildernessCabins,wildernessTipis,wildernessTuleDwellings,wildernessTuleProfile,wildernessGeneralStore,wildernessStoreBoxes,wildernessWaterways} from './wilderness-plan.mjs';

// Repeated buildings share three small colored geometries. All water, furniture,
// and signage is static; this scene adds no lights, particles or animation loop.
function builder(){
 const vertices=[],colors=[],palette=new Map();
 const color=ink=>{
  if(!palette.has(ink)){const c=new T.Color(ink);palette.set(ink,[c.r,c.g,c.b])}
  return palette.get(ink);
 };
 function triangle(a,b,c,ink){const rgb=color(ink);for(const p of [a,b,c]){vertices.push(...p);colors.push(...rgb)}}
 function quad(a,b,c,d,ink){triangle(a,b,c,ink);triangle(a,c,d,ink)}
 function box(x,y,z,w,h,d,ink){
  const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,n=z-d/2,s=z+d/2;
  quad([l,b,s],[r,b,s],[r,t,s],[l,t,s],ink);quad([r,b,n],[l,b,n],[l,t,n],[r,t,n],ink);
  quad([r,b,s],[r,b,n],[r,t,n],[r,t,s],ink);quad([l,b,n],[l,b,s],[l,t,s],[l,t,n],ink);
  quad([l,t,s],[r,t,s],[r,t,n],[l,t,n],ink);quad([l,b,n],[r,b,n],[r,b,s],[l,b,s],ink);
 }
 function rod(a,b,r,ink,sides=6){
  const p=new T.Vector3(...a),q=new T.Vector3(...b),axis=q.clone().sub(p).normalize();
  const u=axis.clone().cross(Math.abs(axis.y)<.85?new T.Vector3(0,1,0):new T.Vector3(1,0,0)).normalize();
  const v=axis.clone().cross(u),rim=(origin,i)=>origin.clone().addScaledVector(u,Math.cos(i*Math.PI*2/sides)*r).addScaledVector(v,Math.sin(i*Math.PI*2/sides)*r).toArray();
  for(let i=0;i<sides;i++)quad(rim(p,i),rim(p,i+1),rim(q,i+1),rim(q,i),ink);
 }
 function roof(w,d,h,peak,ink,wall){
  const x=w/2,z=d/2;
  quad([-x,h,-z],[-x,h,z],[0,peak,z],[0,peak,-z],ink);
  quad([0,peak,-z],[0,peak,z],[x,h,z],[x,h,-z],ink);
  triangle([-x,h,z],[x,h,z],[0,peak,z],wall);triangle([x,h,-z],[-x,h,-z],[0,peak,-z],wall);
 }
 function finish(){
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();geometry.computeBoundingSphere();return geometry;
 }
 return {triangle,quad,box,rod,roof,finish};
}
function cabinGeometry(){
 const b=builder(),w=5.8,d=6.3,h=2.7;
 b.box(0,h/2,0,w,h,d,0x79543c);
 for(let row=0;row<11;row++){
  const y=.12+row*.24,ink=[0x8e6546,0x966e4c,0x80583e][row%3];
  b.box(0,y,d/2+.035,w+.08,.17,.12,ink);b.box(0,y,-d/2-.035,w+.08,.17,.12,ink);
  b.box(-w/2-.035,y,0,.12,.17,d+.12,ink);b.box(w/2+.035,y,0,.12,.17,d+.12,ink);
 }
 b.roof(w+.60,d+.55,h,4.15,0x4a4239,0x936c4e);
 b.box(-w/2-.18,h,0,.16,.17,d+.64,0x352f2a);b.box(w/2+.18,h,0,.16,.17,d+.64,0x352f2a);
 b.box(0,4.13,0,.15,.14,d+.6,0x3e352c);
 b.box(1.97,3.86,-1.29,.64,1.98,.70,0x8d8676);b.box(1.97,4.82,-1.29,.79,.08,.84,0x514c45);
 b.box(0,1.08,d/2+.115,1.10,2.16,.15,0x49382b);
 for(const x of [-.60,.60])b.box(x,1.13,d/2+.21,.11,2.27,.12,0xc3a57b);
 b.box(0,2.29,d/2+.21,1.31,.12,.12,0xc3a57b);b.box(.32,1.05,d/2+.22,.08,.11,.07,0xc0a371);
 for(const x of [-1.82,1.82]){
  b.box(x,1.57,d/2+.11,1.13,.94,.12,0x546564);
  for(const dx of [-.60,0,.60])b.box(x+dx,1.57,d/2+.21,.075,1.06,.09,0xd4c09a);
  for(const y of [1.03,1.57,2.11])b.box(x,y,d/2+.21,1.28,.075,.09,0xd4c09a);
 }
 // Dark panels read as closed doors, without suggesting an invisible entrance.
 b.box(0,.045,d/2+.40,1.6,.09,.65,0x9d8968);
 return b.finish();
}
function tipiGeometry(){
 const b=builder(),radius=2.1,height=4.7,segments=16,palette=[0xd9c6a0,0xe3d3b5,0xc8b797,0xe8d9be];
 for(let i=0;i<segments;i++){
  const a=i/segments*Math.PI*2,c=(i+1)/segments*Math.PI*2;
  b.triangle([Math.sin(a)*radius,.025,Math.cos(a)*radius],[Math.sin(c)*radius,.025,Math.cos(c)*radius],[0,height,0],palette[i%4]);
 }
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4;
  b.rod([Math.sin(a)*2.11,.04,Math.cos(a)*2.11],[-Math.sin(a)*.37,5.8,-Math.cos(a)*.37],.035,0x7f6345,5);
 }
 b.triangle([-.58,.06,2.13],[.58,.06,2.13],[0,2.16,1.19],0x9b805c);
 b.rod([0,.08,2.14],[0,2.16,1.20],.018,0x735839,4);
 return b.finish();
}
function tuleDwellingGeometry(){
 const b=builder(),radius=2.5,height=2.4,segments=64,courses=11,base=wildernessTuleProfile.base;
 const ventAngle=Math.asin(wildernessTuleProfile.ventRatio),span=Math.PI/2-ventAngle;
 const straw=[0xb59a65,0xbda16b,0xc3a874,0xb49a68,0xab905e,0xc0a572];
 const reed=[0xcab180,0xd0b78a,0xc3a873,0xbba16e];
 const point=(a,t,offset=0)=>[(radius*Math.sin(t)+offset)*Math.sin(a),base+height*Math.cos(t),(radius*Math.sin(t)+offset)*Math.cos(a)];
 // Short overlapping courses give the half-orange dome a thatched surface.
 // Fine reed strips use real vertex colors, with no Canvas or GPU texture.
 for(let row=0;row<courses;row++){
  const bottom=Math.PI/2-span*row/courses,top=Math.PI/2-span*(row+1)/courses;
  for(let i=0;i<segments;i++){
   const a=i*Math.PI*2/segments,c=(i+1)*Math.PI*2/segments;
   const lowerA=point(a,bottom,.018),lowerC=point(c,bottom,.018);
   if(row){lowerA[1]-=.018;lowerC[1]-=.018}
   b.quad(lowerA,lowerC,point(c,top),point(a,top),straw[(i*7+row*3)%straw.length]);
   const stripeA=a+(c-a)*.22,stripeC=a+(c-a)*.32;
   const stripeBottom=bottom+(top-bottom)*.09,stripeTop=bottom+(top-bottom)*.91;
   b.quad(point(stripeA,stripeBottom,.027),point(stripeC,stripeBottom,.027),point(stripeC,stripeTop,.027),point(stripeA,stripeTop,.027),reed[(i+row)%reed.length]);
  }
 }
 // A small recessed roof vent, without the projecting poles of a teepee.
 const ventY=base+height*Math.cos(ventAngle),ventRadius=radius*wildernessTuleProfile.ventRatio;
 for(let i=0;i<segments;i++){
  const a=i*Math.PI*2/segments,c=(i+1)*Math.PI*2/segments;
  const rimA=[Math.sin(a)*ventRadius,ventY,Math.cos(a)*ventRadius],rimC=[Math.sin(c)*ventRadius,ventY,Math.cos(c)*ventRadius];
  const lowA=[rimA[0],ventY-wildernessTuleProfile.ventDepth,rimA[2]],lowC=[rimC[0],ventY-wildernessTuleProfile.ventDepth,rimC[2]];
  b.quad(rimA,rimC,lowC,lowA,0x746247);b.triangle([0,lowA[1],0],lowA,lowC,0x474230);
 }
 // A low woven mat is closed across the front. Its curved frame follows the
 // dome instead of implying a walk-through doorway in a solid scenic model.
 const front=(x,y,offset=.047)=>[x,base+y,Math.sqrt(Math.max(0,radius*radius-x*x-(y/height*radius)**2))+offset];
 const halfWidth=y=>y<=1.38?.47:.47*Math.sqrt(Math.max(0,1-((y-1.38)/.25)**2));
 const matRows=12,matColumns=18;
 for(let row=0;row<matRows;row++){
  const y=.04+row*1.58/matRows,top=.04+(row+1)*1.58/matRows;
  for(let col=0;col<matColumns;col++){
   const u=col/matColumns*2-1,v=(col+1)/matColumns*2-1;
   b.quad(front(u*halfWidth(y),y),front(v*halfWidth(y),y),front(v*halfWidth(top),top),front(u*halfWidth(top),top),[0x8e774e,0x9c8356,0xa18a60,0x927b51][(col+row%2)%4]);
  }
 }
 for(const side of [-1,1])for(let j=0;j<5;j++){
  b.rod(front(side*.51,.03+j*1.35/5,.075),front(side*.51,.03+(j+1)*1.35/5,.075),.033,0x786146,5);
 }
 for(let i=0;i<10;i++){
  const a=i*Math.PI/10,c=(i+1)*Math.PI/10;
  b.rod(front(Math.cos(a)*.51,1.38+Math.sin(a)*.29,.075),front(Math.cos(c)*.51,1.38+Math.sin(c)*.29,.075),.033,0x786146,5);
 }
 for(const y of [.31,.74,1.15])b.rod(front(-.45,y,.065),front(.45,y,.065),.014,0x715e41,4);
 const geometry=b.finish(),positions=geometry.attributes.position,normals=geometry.attributes.normal,normal=new T.Vector3();
 // Smooth the round shell while leaving the little door frame and vent crisp.
 // Matching normals also let shared corners compact into one indexed mesh.
 for(let i=0;i<courses*segments*12;i++){
  normal.set(positions.getX(i)/(radius*radius),(positions.getY(i)-base)/(height*height),positions.getZ(i)/(radius*radius)).normalize();
  normals.setXYZ(i,normal.x,normal.y,normal.z);
 }
 indexExactGeometry(geometry);geometry.computeBoundingBox();return geometry;
}
function addInstances(root,name,geometry,material,objects,scaleOf=()=>[1,1,1]){
 const mesh=new T.InstancedMesh(geometry,material,objects.length),matrix=new T.Matrix4(),q=new T.Quaternion(),p=new T.Vector3(),s=new T.Vector3();
 objects.forEach((object,i)=>{
  const [x,z]=world(object.p);p.set(x,0,z);q.setFromAxisAngle(new T.Vector3(0,1,0),object.angle||0);s.fromArray(scaleOf(object));
  matrix.compose(p,q,s);mesh.setMatrixAt(i,matrix);
 });
 mesh.name=name;mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=true;mesh.receiveShadow=true;mesh.computeBoundingSphere();root.add(mesh);return mesh;
}
function addWater(root){
 function ribbon(water){
  const positions=[],colors=[],indices=[],c=new T.Color();
  for(const way of wildernessWaterways){
   const offset=positions.length/3;
   for(let i=0;i<way.points.length;i++){
    const p=way.points[i],a=way.points[Math.max(0,i-1)],b=way.points[Math.min(way.points.length-1,i+1)];
    const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),nx=-dz/len,nz=dx/len;
    const width=(water?way.waterHalfWidth:way.bankHalfWidth)*(1+.085*Math.sin(i*.8));
    for(let side=-1;side<=1;side++){
     const [x,z]=world([p[0]+nx*side*width/SCALE,p[1]+nz*side*width/SCALE]);
     positions.push(x,water?.021:.010,z);
     c.setHex(water?(side===0?0x7ea49e:0x92aaa0):(side===0?0xa99b78:0xc6b896));colors.push(c.r,c.g,c.b);
    }
    if(i<way.points.length-1)for(let col=0;col<2;col++){
     const v=offset+i*3+col;indices.push(v,v+1,v+3,v+1,v+4,v+3);
    }
   }
  }
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();geometry.computeBoundingSphere();
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:water?.24:1,metalness:water?.06:0});
  const mesh=new T.Mesh(geometry,material);mesh.name=water?'Natural river and seasonal creek water':'Sandy natural riverbanks';mesh.receiveShadow=true;root.add(mesh);
 }
 ribbon(false);ribbon(true);
 // A broad gravel ford lies on the old trail. It is flat enough for both the
 // visitor and the DeLorean, with no hidden river walls or bridge barriers.
 const b=builder(),[x,z]=world([16,venturaTrailZ(16)]);
 b.box(x,.024,z,5.1,.018,2.10,0xb8a685);
 // A short path turns from the Ventura trail onto the rotated front porch.
 // Each segment follows the same plan points used by the tree clearance.
 const path=wildernessGeneralStore.accessPath;
 for(let i=1;i<path.length;i++){
  const [ax,az]=world(path[i-1]),[bx,bz]=world(path[i]);
  const length=Math.hypot(bx-ax,bz-az),nx=-(bz-az)/length*1.3,nz=(bx-ax)/length*1.3;
  b.quad([ax+nx,.019,az+nz],[bx+nx,.019,bz+nz],[bx-nx,.019,bz-nz],[ax-nx,.019,az-nz],0xa98b61);
 }
 const gravel=new T.Mesh(b.finish(),new T.MeshStandardMaterial({vertexColors:true,roughness:1}));gravel.name='Shallow trail ford and store approach';gravel.receiveShadow=true;root.add(gravel);
}
function addStore(root,material,makeCanvas){
 const store=wildernessGeneralStore,b=builder(),group=new T.Group(),[x,z]=world(store.p);
 group.name='Ventura corner general store';group.position.set(x,0,z);group.rotation.y=store.angle;root.add(group);
 for(const wall of wildernessStoreBoxes){
  const ink=wall.fixture==='counter'?0x6d4b31:wall.fixture==='shelves'?0x594330:wall.fixture==='crate'?0xa08054:wall.fixture==='porch-post'?0xdec9a2:0xa1845c;
  b.box(...wall.p,...wall.size,ink);
 }
 b.box(0,.02,.1,10.45,.04,7.0,0xb29870);b.box(0,.035,4.12,10.6,.07,1.9,0x927653);
 for(let i=0;i<17;i++)b.box(-5+i*.625,.061,4.12,.025,.008,1.86,0x66513c);
 b.roof(11.1,7.6,3.25,4.85,0x6c4f39,0xa1845c);
 b.box(0,3.14,4.15,10.4,.20,1.5,0x644735);
 b.box(0,4.30,3.85,8.65,1.70,.20,0xd4b98a);
 b.box(0,5.14,3.87,8.95,.14,.28,0x72543b);
 for(const side of [-1,1]){
  const wx=side*2.9;
  b.box(wx,1.69,3.61,2.65,1.43,.12,0x495854);
  for(const dx of [-1.37,0,1.37])b.box(wx+dx,1.69,3.70,.085,1.58,.12,0xe4d0a9);
  for(const y of [.89,1.69,2.49])b.box(wx,y,3.70,2.82,.085,.12,0xe4d0a9);
 }
 for(const dx of [-.85,.85])b.box(dx,1.37,3.61,.10,2.74,.18,0xe3ceaa);
 b.box(0,2.77,3.61,1.80,.12,.18,0xe3ceaa);
 // A few sacks, tins and boxes make the open shop worth visiting.
 for(let i=0;i<8;i++){
  b.box(-2.65+i*.73,1.27,-1.52,.40,.29,.37,[0x9c6745,0xb4aa7d,0x7f9484,0xb5a282][i%4]);
 }
 for(let shelf=0;shelf<3;shelf++)for(let i=0;i<5;i++){
  const y=.37+shelf*.57,pz=-2.18+i*.68;
  b.box(-4.17,y,pz,.26,.30,.30,[0xd2bc8c,0x82917e,0xb08c5c][(i+shelf)%3]);
 }
 for(const sx of [-3.2,3.4]){
  b.box(sx,.40,4.20,.70,.8,.70,0x886443);
  for(const y of [.16,.63])b.box(sx,y,4.20,.73,.065,.73,0x524d40);
 }
 const building=new T.Mesh(b.finish(),material);building.name='General store walls, roof and goods';building.castShadow=true;building.receiveShadow=true;group.add(building);
 const canvas=makeCanvas();canvas.width=512;canvas.height=128;const g=canvas.getContext('2d');
 g.fillStyle='#decca5';g.fillRect(0,0,512,128);g.fillStyle='#654831';g.fillRect(8,8,496,3);g.fillRect(8,117,496,3);
 g.textAlign='center';g.textBaseline='middle';g.fillStyle='#443223';g.font='bold 55px Georgia, serif';g.fillText('GENERAL STORE',256,51,476);
 g.font='22px Georgia, serif';g.fillText('PROVISIONS  ·  DRY GOODS',256,96,460);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=false;map.minFilter=map.magFilter=T.LinearFilter;
 const label=new T.Mesh(new T.PlaneGeometry(8.10,1.28),new T.MeshBasicMaterial({map,toneMapped:false}));
 label.name='General store painted sign';label.position.set(0,4.30,3.964);group.add(label);
 return group;
}
export function createWildernessSettlement(root,makeCanvas=()=>document.createElement('canvas')){
 const group=new T.Group();group.name='Imagined valley creek and settlements';root.add(group);
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.93,side:T.DoubleSide});
 addWater(group);
 addInstances(group,'Ten timber cabins',cabinGeometry(),material,wildernessCabins);
 addInstances(group,'Four canvas teepees',tipiGeometry(),material,wildernessTipis,t=>[t.radius/2.1,t.height/4.7,t.radius/2.1]);
 addInstances(group,'Six traditional tule dwellings',tuleDwellingGeometry(),material,wildernessTuleDwellings,d=>[d.radius/2.5,d.height/2.4,d.radius/2.5]);
 addStore(group,material,makeCanvas);
 return group;
}
