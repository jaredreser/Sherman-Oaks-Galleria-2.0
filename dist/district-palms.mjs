import * as T from './vendor/three.module.min.js';
import {districtPalms} from './district-palms-plan.mjs';
import {spatialCells,vegetationCellSize} from './spatial-batches.mjs';
import {cacheStaticTransform} from './static-transform.mjs';

// Reuse a few folded-leaf crowns for the entire district. Instancing keeps
// hundreds of varied palms in coarse spatial batches, with no per-frame work.
// A supplied subset lets a revealed garden keep its palms in the same group.
export function buildDistrictPalms({parent,at,palms=districtPalms}){
 const root=new T.Group();root.name='District palms';root.userData.palmCount=palms.length;parent.add(root);
 const bark=new T.MeshStandardMaterial({name:'District palm warm ringed bark',color:0x8b7b62,roughness:1});
 const leaf=new T.MeshStandardMaterial({name:'District palm layered green fronds',color:0xffffff,roughness:.88,side:T.DoubleSide});
 const skirt=new T.MeshStandardMaterial({name:'District palm dry fan skirt',color:0x837055,roughness:1});
 const up=new T.Vector3(0,1,0),identity=new T.Quaternion(),matrix=new T.Matrix4();
 function batch(name,geometry,material,items){
  if(!items.length){geometry.dispose();return null}
  for(const {cell,items:local} of spatialCells(items,item=>item.position)){
   const mesh=cacheStaticTransform(new T.InstancedMesh(geometry,material,local.length));mesh.name='District palms · '+name;
   mesh.castShadow=true;mesh.receiveShadow=true;
   mesh.userData.spatialCell={cell,size:vegetationCellSize};mesh.userData.palmIds=local.map(item=>item.id);
   for(let i=0;i<local.length;i++){
    const item=local[i];matrix.compose(item.position,item.rotation||identity,item.scale);mesh.setMatrixAt(i,matrix);
    if(item.color)mesh.setColorAt(i,new T.Color(item.color));
   }
   mesh.computeBoundingBox();mesh.computeBoundingSphere();root.add(mesh);
  }
 }
 // Twelve alternating ribs retain the tiered bark silhouette while reserving
 // the geometry budget for the fuller, individually folded fan crowns.
 const stem=new T.CylinderGeometry(.78,1,1,9,12);
 const stemPos=stem.attributes.position;
 for(let i=0;i<stemPos.count;i++){
  const y=stemPos.getY(i),ring=Math.round((y+.5)*12),factor=ring%2?1:.94;
  stemPos.setX(i,stemPos.getX(i)*factor);stemPos.setZ(i,stemPos.getZ(i)*factor);
 }stem.computeVertexNormals();
 const foliage={fan:[],feather:[],date:[]},trunks=[],skirts=[];
 for(const p of palms){
  trunks.push({id:p.id,position:at(p.p,p.height/2),scale:new T.Vector3(p.radius,p.height,p.radius)});
  foliage[p.style].push({id:p.id,position:at(p.p,p.height),rotation:new T.Quaternion().setFromAxisAngle(up,p.yaw),
   scale:new T.Vector3(p.crown,1+(p.height%2)*.1,p.crown),
   color:(p.style==='fan'?[0xffffff,0xf0fae8,0xd9ead6,0xf7eed7]:[0x477044,0x587d49,0x6c8c50,0x43663f])[p.tint]});
  if(p.style==='fan')skirts.push({id:p.id,position:at(p.p,p.height-.45),scale:new T.Vector3(.49,1.05,.49)});
 }
 batch('trunks',stem,bark,trunks);
 batch('hanging fan skirts',new T.CylinderGeometry(.74,1,1,10,1,true),skirt,skirts);
 function crown(style){
  const positions=[],colors=[],indices=[];
  const tri=(a,b,c,shade=1)=>{
   const i=positions.length/3;positions.push(...a,...b,...c);indices.push(i,i+1,i+2);
   const rgb=typeof shade==='number'?[shade,shade,shade]:[shade.r,shade.g,shade.b];
   for(let j=0;j<3;j++)colors.push(...rgb);
  };
  if(style==='fan'){
   // The 23-frond crown follows the palms at Gelson's: pleated seven-rib
   // fans, upright new growth, drooping outer leaves and four dry lower fans.
   // Bake the four leaf greens and thatch into one shared instanced geometry.
   const green=[0x537947,0x689147,0x386344,0x749951].map(c=>new T.Color(c));
   const dry=new T.Color(0x8d7859),normalized=p=>[p[0]/2.2,p[1],p[2]/2.2];
   const face=(a,b,c,color)=>tri(normalized(a),normalized(b),normalized(c),color);
   for(let j=0;j<23;j++){
    const angle=j*2.39996,rx=Math.cos(angle),rz=Math.sin(angle),tx=-rz,tz=rx,lower=j>=19;
    const tilt=lower?-.87:j>=14?-.55+(j%3)*.12:.18+1.05*((j%5)/4);
    const radius=lower?.76:1.14+(j%4)*.15,reach=lower?.41:.69+(j%3)*.14,rootY=-.19+(j%3)*.095;
    const hub=[rx*reach,rootY+tilt*.62,rz*reach],width=lower?.026:.032,color=lower?dry:green[j%4];
    const rootLeft=[-tx*width,rootY,-tz*width],rootRight=[tx*width,rootY,tz*width];
    const hubLeft=[hub[0]-tx*width,hub[1],hub[2]-tz*width],hubRight=[hub[0]+tx*width,hub[1],hub[2]+tz*width];
    face(rootLeft,hubLeft,hubRight,color);face(rootLeft,hubRight,rootRight,color);
    const blade=(k,r,fold)=>{
     const theta=(k/7-.5)*2.35,side=Math.sin(theta)*radius*r,away=Math.cos(theta)*radius*r;
     return [hub[0]+tx*side+rx*away*.86,hub[1]+away*tilt-(lower?.68:.31)*r*r+fold,hub[2]+tz*side+rz*away*.86];
    };
    for(let k=0;k<7;k++){
     const left=blade(k,.76,0),mid=blade(k+.5,.99+(k+j)%3*.045,.075),right=blade(k+1,.76,0);
     face(hub,left,mid,color);face(hub,mid,right,lower?dry:green[(j+1)%4]);
    }
   }
  }
  const n=style==='date'?18:style==='feather'?14:0;
  for(let f=0;f<n;f++){
   const angle=f*2.399963,dx=Math.cos(angle),dz=Math.sin(angle),length=.80+(f%5)*.05;
   const point=(t,across=0,crease=0)=>{
    const r=t*length,y=(style==='fan'?1.05:1.23)*Math.sin(t*Math.PI)-t*t*(style==='date'?1.2:.9)+(f%4)*.10;
    return [dx*r-dz*across,y-crease,dz*r+dx*across];
   };
   // Folded, separated leaflets retain the arching feather/date silhouettes.
   for(let j=1;j<=7;j++){
    const t=j/8,wide=Math.sin(Math.PI*t)*.18;
    for(const side of [-1,1]){
     tri(point(t-.075),point(t+.16,side*wide,.10),point(t+.045),j%2?.91:1.08);
     tri(point(t-.075),point(t-.035,side*wide*.96,.06),point(t+.16,side*wide,.10),j%2?1.04:.86);
    }
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();return g;
 }
 leaf.vertexColors=true;
 for(const style of ['fan','feather','date'])batch(style+' crowns',crown(style),leaf,foliage[style]);
 return root;
}
