import * as T from './vendor/three.module.min.js';
import {SCALE,world} from './plan.mjs';
import {districtBounds,inRect} from './district-plan.mjs';

// The pre-mall valley is an imagined landscape. Its crowns, bark and distant
// ridgelines use the same shapes and palette as the existing street scenery.
// Keep the tree positions shared by rendering and collision.
const clearing=[-27,-139],clearingRadius=14;
const random=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const rnd=random(1800),trees=[];
const nearClearing=(x,z)=>Math.hypot(x-clearing[0],z-clearing[1])*SCALE<clearingRadius;
function plant(x,z,distant=false){
 if(nearClearing(x,z))return false;
 if(trees.some(t=>Math.hypot(t.x-x,t.z-z)*SCALE<(distant?7.5:5.4)))return false;
 const size=.82+rnd()*.52,height=(3.35+rnd()*.8)*size;
 trees.push(Object.freeze({x,z,size,height,radius:.17*size,distant,seed:Math.floor(rnd()*4294967296)}));
 return true;
}
const [west,north,east,south]=districtBounds;
for(let attempt=0;trees.length<350&&attempt<12000;attempt++){
 plant(west+10+rnd()*(east-west-20),north+10+rnd()*(south-north-20));
}
// Farther groves keep the view green beyond the limits of the walkable model.
for(let attempt=0;trees.length<570&&attempt<12000;attempt++){
 const x=-1150+rnd()*2400,z=-1100+rnd()*2350;
 if(inRect(x,z,[west-24,north-24,east+24,south+24]))continue;
 plant(x,z,true);
}
export const wildernessTrees=Object.freeze(trees);

export function wildernessHeightAt(gx,gz){
 return Number.isFinite(gx)&&Number.isFinite(gz)&&inRect(gx,gz,districtBounds)?0:null;
}

// Spatial buckets keep driving footprint probes local, even with many trees.
const cell=48,buckets=new Map();
const key=(x,z)=>Math.floor(x/cell)+','+Math.floor(z/cell);
for(const tree of trees){
 const k=key(tree.x,tree.z);
 if(!buckets.has(k))buckets.set(k,[]);
 buckets.get(k).push(tree);
}
export function wildernessObstacle(gx,gz,height=0,margin=0){
 if(height<-.3||height>6||!Number.isFinite(gx)||!Number.isFinite(gz))return false;
 const padding=.18+Math.max(0,margin),range=Math.max(1,Math.ceil((padding+.24)/(SCALE*cell)));
 const cx=Math.floor(gx/cell),cz=Math.floor(gz/cell);
 for(let ix=cx-range;ix<=cx+range;ix++)for(let iz=cz-range;iz<=cz+range;iz++){
  for(const tree of buckets.get(ix+','+iz)||[]){
   if(height>tree.height+.35)continue;
   if(Math.hypot(gx-tree.x,gz-tree.z)*SCALE<tree.radius+padding)return true;
  }
 }
 return false;
}

export function createWilderness(scene){
 const root=new T.Group();root.name='1800s valley';root.visible=false;scene.add(root);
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

 const barkMaterial=new T.MeshStandardMaterial({color:0x6f6354,roughness:.76});
 const crownMaterial=new T.MeshStandardMaterial({color:0xffffff,roughness:.76});
 const crowns=[],stems=[];
 const palette=[0x3a5844,0x526b46,0x5e774b,0x748653];
 for(const tree of trees){
  const {x,z,size,height,distant}=tree,randomLobe=random(tree.seed);
  const [wx,wz]=world([x,z]);
  stems.push({from:[wx,0,wz],to:[wx,height,wz],radius:tree.radius});
  const count=distant?7:10;
  for(let j=0;j<count;j++){
   const a=j*2.4,rr=(.6+randomLobe())*size;
   const px=wx+Math.cos(a)*rr*3.2*SCALE,pz=wz+Math.sin(a)*rr*3.2*SCALE;
   const cy=height+(.35+randomLobe()*1.85)*size;
   if(j<4)stems.push({from:[wx,height*.64,wz],to:[px,cy,pz],radius:.077*size});
   crowns.push({p:[px,cy,pz],scale:[(1.05+randomLobe()*.66)*size,(1.1+randomLobe()*.67)*size,(1.1+randomLobe()*.56)*size],color:palette[j%4]});
   // Small lobes soften the same faceted crowns used along the boulevards.
   if(!distant&&j<4){
    const az=j*1.57;
    crowns.push({p:[px+Math.cos(az)*2.35*SCALE*size,cy+(.40+randomLobe()*.32)*size,pz+Math.sin(az)*2.35*SCALE*size],
     scale:[(.48+randomLobe()*.29)*size,(.48+randomLobe()*.30)*size,(.55+randomLobe()*.31)*size],color:palette[(j+1)%4]});
   }
  }
 }
 const stemMesh=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,7),barkMaterial,stems.length);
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
  const radius=4300-layer*800,base=20-layer*7,points=[],positions=[];
  for(let i=0;i<=120;i++){
   const a=(i%120)/120*Math.PI*2;
   const rolling=24*Math.sin(3*a+.7)+14*Math.sin(8*a+layer)+8*Math.cos(17*a)+4*Math.sin(36*a);
   const h=base+95*Math.max(0,Math.cos(a-.12))+(24+rolling)*(.65+.35*Math.cos(a));
   const [x,z]=world([360+radius*Math.sin(a),385+radius*Math.cos(a)]);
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
