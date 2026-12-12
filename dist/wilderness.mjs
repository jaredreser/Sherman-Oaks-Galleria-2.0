import * as T from './vendor/three.module.min.js';
import {SCALE,world} from './plan.mjs';
import {districtBounds,inRect} from './district-plan.mjs';
import {venturaTrailZ,venturaTrailHalfWidth,trailSign,trailArrival,createVenturaTrail,losEncinosTrailReservedAt} from './ventura-trail.mjs';
import {wildernessBounds,wildernessGeneralStore,wildernessReservedArea,wildernessSettlementObstacle,wildernessSettlementSolidHeight} from './wilderness-plan.mjs';
import {createWildernessSettlement} from './wilderness-settlement.mjs';
import {ridgeVertex} from './distant-ridge-plan.mjs';
import {losEncinosParkContains,losEncinosReservedAt,losEncinosParkHeight,losEncinosGroundBlocked,losEncinosFlightHeight} from './los-encinos-plan.mjs';
import {encinoOakReservedAt,encinoOakGroundBlocked,encinoOakFlightHeight} from './encino-oak-plan.mjs';
// Keep the visitor beside the marker and DeLorean, while making the welcoming
// general-store frontage the first view on arrival and Return to trail.
export const wildernessArrival=Object.freeze({...trailArrival,target:wildernessGeneralStore.entrance,pitch:.02});
export {wildernessBounds,wildernessCarHome} from './wilderness-plan.mjs';

// An interpretive oak landscape, not a survey of the site in a specific year.
// Broad crowns and low forks suggest native valley oaks with shared geometry.
// Keep the tree positions shared by rendering and collision.
const random=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const rnd=random(1800),trees=[];
function plant(x,z,distant=false){
 if(Math.abs(z-venturaTrailZ(x))*SCALE<venturaTrailHalfWidth(x)+2.4)return false;
 if(Math.hypot(x-trailSign.x,z-trailSign.z)*SCALE<4.2)return false;
 if(wildernessReservedArea(x,z))return false;
 if(trees.some(t=>Math.hypot(t.x-x,t.z-z)*SCALE<(distant?7.5:5.4)))return false;
 const size=.82+rnd()*.52,height=(3.35+rnd()*.8)*size;
 trees.push(Object.freeze({x,z,size,height,radius:.25*size,distant,seed:Math.floor(rnd()*4294967296)}));
 return true;
}
const [west,north,east,south]=districtBounds;
for(let attempt=0;trees.length<140&&attempt<12000;attempt++){
 plant(west+10+rnd()*(east-west-20),north+10+rnd()*(south-north-20));
}
// Farther groves keep the view green beyond the limits of the walkable model.
for(let attempt=0;trees.length<290&&attempt<12000;attempt++){
 const x=-1150+rnd()*2400,z=-1100+rnd()*2350;
 if(inRect(x,z,[west-24,north-24,east+24,south+24]))continue;
 plant(x,z,true);
}
// Remove only trees that overlap the new historic grounds or connecting trail.
// Filtering after generation preserves every other tree's seeded position/form.
for(let i=trees.length-1;i>=0;i--){
 const t=trees[i],canopy=6.5*t.size;
 if(losEncinosReservedAt(t.x,t.z,canopy)||losEncinosTrailReservedAt(t.x,t.z,canopy)||encinoOakReservedAt(t.x,t.z,canopy))trees.splice(i,1);
}
export const wildernessTrees=Object.freeze(trees);

export function wildernessHeightAt(gx,gz,previous=0,options={}){
 if(!Number.isFinite(gx)||!Number.isFinite(gz)||!inRect(gx,gz,wildernessBounds))return null;
 if(!options.vehicle&&encinoOakGroundBlocked(gx,gz,previous,options.bodyHeight??1.64,'wilderness'))return null;
 if(options.vehicle){const body=options.bodyHeight??1.55;for(const h of [previous,previous+body*.5,previous+body])if(wildernessSettlementObstacle(gx,gz,h,0,true))return null;}
 return losEncinosParkContains(gx,gz)?losEncinosParkHeight(gx,gz,previous,options)??null:0;
}

// Spatial buckets keep walking obstacle probes local, even with many trees.
const cell=48,buckets=new Map();
const key=(x,z)=>Math.floor(x/cell)+','+Math.floor(z/cell);
for(const tree of trees){
 const k=key(tree.x,tree.z);
 if(!buckets.has(k))buckets.set(k,[]);
 buckets.get(k).push(tree);
}
export function wildernessObstacle(gx,gz,height=0,margin=0){
 if(encinoOakGroundBlocked(gx,gz,height,0,'wilderness',margin))return true;
 if(losEncinosGroundBlocked(gx,gz,height,0,margin))return true;
 if(height<-.3||height>8||!Number.isFinite(gx)||!Number.isFinite(gz))return false;
 if(wildernessSettlementObstacle(gx,gz,height,margin))return true;
 const padding=.18+Math.max(0,margin),range=Math.max(1,Math.ceil((padding+.34)/(SCALE*cell)));
 if(height<trailSign.y+trailSign.height/2&&Math.abs(gx-trailSign.x)*SCALE<trailSign.width/2+padding&&
    Math.abs(gz-trailSign.z)*SCALE<trailSign.depth/2+padding)return true;
 const cx=Math.floor(gx/cell),cz=Math.floor(gz/cell);
 for(let ix=cx-range;ix<=cx+range;ix++)for(let iz=cz-range;iz<=cz+range;iz++){
  for(const tree of buckets.get(ix+','+iz)||[]){
   if(height>tree.height+.35)continue;
   if(Math.hypot(gx-tree.x,gz-tree.z)*SCALE<tree.radius+padding)return true;
  }
 }
 return false;
}

// Flight and its chase camera see only the structures of this era. Nearby
// buckets also keep canopy probes local instead of scanning the whole forest.
export function wildernessSolidHeight(gx,gz,{vehicle=false}={}){
 if(!Number.isFinite(gx)||!Number.isFinite(gz)||!inRect(gx,gz,wildernessBounds))return Infinity;
 let top=Math.max(wildernessSettlementSolidHeight(gx,gz,{vehicle}),losEncinosFlightHeight(gx,gz,{vehicle})??0,vehicle?0:encinoOakFlightHeight(gx,gz,{era:'wilderness'})??0);
 if(vehicle)return top;
 if(Math.abs(gx-trailSign.x)*SCALE<=trailSign.width/2&&Math.abs(gz-trailSign.z)*SCALE<=trailSign.depth/2)top=Math.max(top,trailSign.y+trailSign.height/2);
 const cx=Math.floor(gx/cell),cz=Math.floor(gz/cell);
 for(let ix=cx-1;ix<=cx+1;ix++)for(let iz=cz-1;iz<=cz+1;iz++){
  for(const tree of buckets.get(ix+','+iz)||[]){
   const r=4.65*tree.size,dx=(gx-tree.x)*SCALE,dz=(gz-tree.z)*SCALE;
   if(Math.abs(dx)>r||Math.abs(dz)>r||dx*dx+dz*dz>r*r)continue;
   top=Math.max(top,tree.height+2.05*tree.size);
  }
 }
 return top;
}

export function createWilderness(scene,makeCanvas){
 const root=new T.Group();root.name='1880s valley';root.visible=false;scene.add(root);
 const grassPixels=new Uint8Array(128*128*4),grassRandom=random(1864);
 for(let z=0;z<128;z++)for(let x=0;x<128;x++){
  const i=(z*128+x)*4;
  const variation=Math.round(3*Math.sin(x*.13)*Math.cos(z*.17)+grassRandom()*9-4);
  grassPixels[i]=119+variation;grassPixels[i+1]=137+variation;grassPixels[i+2]=91+variation;
  grassPixels[i+3]=255;
 }
 const grassMap=new T.DataTexture(grassPixels,128,128,T.RGBAFormat);
 grassMap.colorSpace=T.SRGBColorSpace;grassMap.wrapS=grassMap.wrapT=T.RepeatWrapping;
 grassMap.repeat.set(150,150);grassMap.magFilter=T.LinearFilter;grassMap.minFilter=T.LinearMipmapLinearFilter;
 grassMap.generateMipmaps=true;grassMap.needsUpdate=true;
 const grass=new T.Mesh(new T.PlaneGeometry(3300,3300),new T.MeshStandardMaterial({map:grassMap,roughness:1}));
 grass.name='Open grassland';grass.rotation.x=-Math.PI/2;grass.receiveShadow=true;root.add(grass);
 createVenturaTrail(root,makeCanvas);
 createWildernessSettlement(root,makeCanvas);

 const barkMaterial=new T.MeshStandardMaterial({color:0x6f6354,roughness:.76});
 const crownMaterial=new T.MeshStandardMaterial({color:0xffffff,roughness:.76});
 const crowns=[],stems=[];
 const palette=[0x3a5844,0x526b46,0x5e774b,0x748653];
 for(const tree of trees){
  const {x,z,size,height,distant}=tree,randomLobe=random(tree.seed);
  const [wx,wz]=world([x,z]);
  const fork=[wx+(randomLobe()-.5)*.55*size,height*.63,wz+(randomLobe()-.5)*.55*size];
  stems.push({from:[wx,0,wz],to:fork,radius:tree.radius});
  const count=distant?5:8,turn=randomLobe()*Math.PI*2;
  for(let j=0;j<count;j++){
   const a=turn+j*2.4,rr=(j===0?.3:1.25+randomLobe()*1.2)*size;
   const px=wx+Math.cos(a)*rr,pz=wz+Math.sin(a)*rr;
   const cy=height+(randomLobe()*.8-(j>4?.45:0))*size;
   if(j<4)stems.push({from:fork,to:[px,cy-.35*size,pz],radius:.11*size});
   // Fewer, wider lobes give an irregular spreading oak canopy at lower cost.
   crowns.push({p:[px,cy,pz],scale:[(1.6+randomLobe()*.5)*size,(.75+randomLobe()*.38)*size,(1.45+randomLobe()*.5)*size],color:palette[j%4]});
  }
 }
 const stemMesh=new T.InstancedMesh(new T.CylinderGeometry(.55,1,1,7),barkMaterial,stems.length);
 const crownMesh=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),crownMaterial,crowns.length);
 stemMesh.name='Valley tree trunks and branches';crownMesh.name='Valley tree crowns';
 const matrix=new T.Matrix4(),position=new T.Vector3(),rotation=new T.Quaternion(),scale=new T.Vector3(),up=new T.Vector3(0,1,0);
 const from=new T.Vector3(),to=new T.Vector3(),color=new T.Color();
 stems.forEach((stem,index)=>{
  from.fromArray(stem.from);to.fromArray(stem.to);
  position.copy(from).add(to).multiplyScalar(.5);
  const length=to.distanceTo(from);rotation.setFromUnitVectors(up,to.sub(from).normalize());
  scale.set(stem.radius,length,stem.radius);matrix.compose(position,rotation,scale);stemMesh.setMatrixAt(index,matrix);
 });
 rotation.identity();
 crowns.forEach((crown,index)=>{
  position.fromArray(crown.p);scale.fromArray(crown.scale);matrix.compose(position,rotation,scale);
  crownMesh.setMatrixAt(index,matrix);crownMesh.setColorAt(index,color.setHex(crown.color));
 });
 for(const mesh of [stemMesh,crownMesh]){
  mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=true;mesh.receiveShadow=true;mesh.computeBoundingSphere();root.add(mesh);
 }
 crownMesh.instanceColor.needsUpdate=true;

 // These are the original three ridge profiles, with no urban frontage.
 for(let layer=0;layer<3;layer++){
  const points=[],positions=[];
  for(let i=0;i<=120;i++){
   const vertex=ridgeVertex(layer,i),h=vertex.height;
   const [x,z]=world(vertex.p);
   points.push([[x,h,z],[x,-3,z]]);
  }
  for(let i=1;i<points.length;i++){
   const a=points[i-1][0],b=points[i][0],c=points[i][1],d=points[i-1][1];
   positions.push(...a,...b,...c,...a,...c,...d);
  }
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.computeVertexNormals();geometry.computeBoundingSphere();
  const ridge=new T.Mesh(geometry,new T.MeshStandardMaterial({color:[0xa5b2a0,0x929e8e,0x858f76][layer],roughness:.76,side:T.DoubleSide}));
  ridge.name='Distant ridgeline '+(layer+1);root.add(ridge);
 }
 return {root,setVisible(visible){root.visible=visible}};
}
