import * as T from './vendor/three.module.min.js';
import {world,SCALE} from './plan.mjs';
import {regionalBounds} from './regional-roads-plan.mjs';

// An inexpensive impression of the surrounding Valley, not surveyed parcels.
// Every footprint lies beyond the movement bounds. Streets, the river, and
// existing nearby buildings keep their established geometry and collision.
const random=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const rnd=random(91403),buildings=[];
const wallColors=[0xb8b5a8,0xc3b9a8,0xaaaead,0xc6c4b8,0xaeb4ad,0xb6a99a];
const glassColors=[0x5d737c,0x748387,0x82908d,0x9e9580];
const groundY=-.19;
function addBuilding(sector,x,z,row,column){
 const width=58+rnd()*66,depth=48+rnd()*62;
 const office=(row+column)%7===0,levels=office?5+Math.floor(rnd()*4):1+Math.floor(rnd()*3);
 const height=levels*(office?3.25:3.0)+.6;
 const bounds=[x-width/2,z-depth/2,x+width/2,z+depth/2];
 const [w,n,e,s]=regionalBounds;
 if(!(bounds[2]<w-60||bounds[0]>e+60||bounds[3]<n-60||bounds[1]>s+60))return;
 buildings.push(Object.freeze({id:sector+'-'+row+'-'+column,sector,x,z,width,depth,height,levels,
  wall:wallColors[Math.floor(rnd()*wallColors.length)],glass:glassColors[Math.floor(rnd()*glassColors.length)],
  annex:(row+column)%3===0,bounds:Object.freeze(bounds)}));
}
// Offset rows and varied gaps suggest ordinary city blocks, leaving the
// foothills visible behind a predominantly low-rise neighborhood.
for(const [row,x] of [85,305,535,765].map(offset=>regionalBounds[2]+offset).entries()){
 for(let column=0;column<9;column++)addBuilding('east',x+(rnd()-.5)*45,-1310+column*344+(row%2)*85+(rnd()-.5)*36,row,column);
}
for(const [row,x] of [-1680,-1880,-2080].entries()){
 for(let column=0;column<9;column++)addBuilding('west',x+(rnd()-.5)*36,-1300+column*352+(row%2)*90+(rnd()-.5)*36,row,column);
}
for(const [row,z] of [230,410,590].map(offset=>regionalBounds[1]-offset).entries()){
 for(let column=0;column<11;column++)addBuilding('north',-1420+column*282+(row%2)*60+(rnd()-.5)*30,z+(rnd()-.5)*28,row,column);
}
for(const [row,z] of [1700,1940,2180,2420].entries()){
 for(let column=0;column<10;column++)addBuilding('south',-1420+column*310+(row%2)*75+(rnd()-.5)*32,z+(rnd()-.5)*30,row,column);
}
export const distantBuildings=Object.freeze(buildings);

export function createDistantNeighborhood(parent){
 const group=new T.Group();group.name='Distant Valley neighborhood';parent.add(group);
 const bodyMaterial=new T.MeshLambertMaterial({color:0xffffff});bodyMaterial.name='Distant neighborhood walls';
 const roofMaterial=new T.MeshLambertMaterial({color:0xb5b9b2});roofMaterial.name='Distant neighborhood roofs and ground';
 const glassMaterial=new T.MeshBasicMaterial({color:0xffffff,fog:true});glassMaterial.name='Distant neighborhood window bands';
 const geometry=new T.BoxGeometry(1,1,1),windowGeometry=new T.PlaneGeometry(1,1),shells=[],caps=[],windows=[];
 const box=(list,x,y,z,w,h,d,color,yaw=0)=>list.push({p:[x,y,z],size:[w,h,d],color,yaw});
 function shell(x,z,width,depth,height,levels,wall,glass){
  const [wx,wz]=world([x,z]),w=width*SCALE,d=depth*SCALE;
  box(shells,wx,groundY+height/2,wz,w,height,d,wall);
  box(caps,wx,groundY+height+.065,wz,w+.34,.13,d+.34);
  // Thin horizontal glazing bands need no downloaded or generated textures.
  // All four faces stay readable from the tower, freeway, and street corners.
  const spacing=(height-.6)/levels;
  for(let floor=0;floor<levels;floor++){
   const y=groundY+spacing*(floor+.57),h=Math.min(1.10,spacing*.37);
   for(const side of [-1,1]){
    box(windows,wx,y,wz+side*(d/2+.025),w*.78,h,1,glass,side<0?Math.PI:0);
    box(windows,wx+side*(w/2+.025),y,wz,d*.75,h,1,glass,side*Math.PI/2);
   }
  }
 }
 for(const b of buildings){
  shell(b.x,b.z,b.width,b.depth,b.height,b.levels,b.wall,b.glass);
  if(b.annex){
   // A low adjoining wing breaks the silhouette without another mesh type.
   const wingWidth=b.width*.40,wingDepth=b.depth*.53,wingHeight=Math.min(5.4,b.height*.58);
   const x=b.x+(b.sector==='west'?-1:1)*(b.width+wingWidth)*.43;
   const z=b.z+(b.sector==='north'?-1:1)*b.depth*.18;
   shell(x,z,wingWidth,wingDepth,wingHeight,1,b.wall,b.glass);
  }
 }
 // The existing near landscape ends around this rectangle. Four shallow
 // strips support the distant blocks, leaving its entire river opening and
 // walkable map untouched. They share the roof batch and its snow color.
 const nearW=Math.min(-1600,regionalBounds[0]-100),nearE=Math.max(1600,regionalBounds[2]+100),nearN=Math.min(-1700,regionalBounds[1]-100),nearS=Math.max(1600,regionalBounds[3]+100);
 const farE=Math.max(2820,regionalBounds[2]+1225);
 for(const [w,n,e,s] of [[-2820,regionalBounds[1]-950,farE,nearN],[-2820,nearS,farE,2780],
  [-2820,nearN,nearW,nearS],[nearE,nearN,farE,nearS]]){
  const [x,z]=world([(w+e)/2,(n+s)/2]);
  box(caps,x,groundY-.07,z,(e-w)*SCALE,.13,(s-n)*SCALE);
 }
 const matrix=new T.Matrix4(),position=new T.Vector3(),rotation=new T.Quaternion(),scale=new T.Vector3(),color=new T.Color(),up=new T.Vector3(0,1,0);
 function instances(name,material,list,colored,shape=geometry){
  const mesh=new T.InstancedMesh(shape,material,list.length);mesh.name=name;
  for(let i=0;i<list.length;i++){
   const item=list[i];rotation.setFromAxisAngle(up,item.yaw);matrix.compose(position.fromArray(item.p),rotation,scale.fromArray(item.size));mesh.setMatrixAt(i,matrix);
   if(colored)mesh.setColorAt(i,color.setHex(item.color));
  }
  mesh.instanceMatrix.needsUpdate=true;if(colored)mesh.instanceColor.needsUpdate=true;
  // Far scenery needs no shadow-map draws, per-frame updates, or colliders.
  mesh.castShadow=false;mesh.receiveShadow=false;mesh.computeBoundingBox();mesh.computeBoundingSphere();group.add(mesh);
  return mesh;
 }
 const meshes=[instances('Distant building shells',bodyMaterial,shells,true),
  instances('Distant roof caps and terrain',roofMaterial,caps,false),
  instances('Distant window bands',glassMaterial,windows,true,windowGeometry)];
 const instanceBytes=meshes.reduce((sum,mesh)=>sum+mesh.instanceMatrix.array.byteLength+(mesh.instanceColor?.array.byteLength||0),0);
 const geometryBytes=[geometry,windowGeometry].reduce((sum,g)=>sum+Object.values(g.attributes).reduce((bytes,a)=>bytes+a.array.byteLength,0)+g.index.array.byteLength,0);
 const stats=Object.freeze({buildings:buildings.length,shells:shells.length,roofCaps:caps.length-4,groundStrips:4,
  windowBands:windows.length,meshes:meshes.length,geometries:2,textures:0,triangles:12*(shells.length+caps.length)+2*windows.length,
  instanceBytes,geometryBytes});
 group.userData.stats=stats;
 let snowy=false;
 return {group,stats,setSnow(enabled){
  enabled=!!enabled;if(enabled===snowy)return;
  snowy=enabled;roofMaterial.color.setHex(enabled?0xe8edeb:0xb5b9b2);
 }};
}
