import * as T from './vendor/three.module.min.js';
import {districtPalms} from './district-palms-plan.mjs';

// Reuse a few folded-leaf crowns for the entire district. Instancing keeps
// hundreds of varied palms to five draw batches, with no per-frame tree work.
export function buildDistrictPalms({parent,at}){
 const root=new T.Group();root.name='District palms';root.userData.palmCount=districtPalms.length;parent.add(root);
 const bark=new T.MeshStandardMaterial({name:'District palm warm ringed bark',color:0x8b7b62,roughness:1});
 const leaf=new T.MeshStandardMaterial({name:'District palm layered green fronds',color:0xffffff,roughness:.88,side:T.DoubleSide});
 const skirt=new T.MeshStandardMaterial({name:'District palm dry fan skirt',color:0x837055,roughness:1});
 const up=new T.Vector3(0,1,0),identity=new T.Quaternion(),matrix=new T.Matrix4();
 function batch(name,geometry,material,items){
  const mesh=new T.InstancedMesh(geometry,material,items.length);mesh.name='District palms · '+name;
  mesh.castShadow=true;mesh.receiveShadow=true;
  for(let i=0;i<items.length;i++){
   const item=items[i];matrix.compose(item.position,item.rotation||identity,item.scale);mesh.setMatrixAt(i,matrix);
   if(item.color)mesh.setColorAt(i,new T.Color(item.color));
  }
  mesh.computeBoundingBox();mesh.computeBoundingSphere();root.add(mesh);return mesh;
 }
 // Slightly ribbed trunks borrow the tiered silhouette of the existing palms.
 const stem=new T.CylinderGeometry(.78,1,1,9,16);
 const stemPos=stem.attributes.position;
 for(let i=0;i<stemPos.count;i++){
  const y=stemPos.getY(i),ring=Math.round((y+.5)*16),factor=ring%2?1:.94;
  stemPos.setX(i,stemPos.getX(i)*factor);stemPos.setZ(i,stemPos.getZ(i)*factor);
 }stem.computeVertexNormals();
 const foliage={fan:[],feather:[],date:[]},trunks=[],skirts=[];
 for(const p of districtPalms){
  trunks.push({position:at(p.p,p.height/2),scale:new T.Vector3(p.radius,p.height,p.radius)});
  foliage[p.style].push({position:at(p.p,p.height),rotation:new T.Quaternion().setFromAxisAngle(up,p.yaw),
   scale:new T.Vector3(p.crown,1+(p.height%2)*.1,p.crown),color:[0x477044,0x587d49,0x6c8c50,0x43663f][p.tint]});
  if(p.style==='fan')skirts.push({position:at(p.p,p.height-.45),scale:new T.Vector3(.49,1.05,.49)});
 }
 batch('trunks',stem,bark,trunks);
 batch('hanging fan skirts',new T.CylinderGeometry(.74,1,1,10,1,true),skirt,skirts);
 function crown(style){
  const positions=[],colors=[],indices=[];
  const tri=(a,b,c,shade=1)=>{
   const i=positions.length/3;positions.push(...a,...b,...c);indices.push(i,i+1,i+2);
   for(let j=0;j<3;j++)colors.push(shade,shade,shade);
  };
  const n=style==='date'?18:style==='feather'?14:13;
  for(let f=0;f<n;f++){
   const angle=f*2.399963,dx=Math.cos(angle),dz=Math.sin(angle),length=.80+(f%5)*.05;
   const point=(t,across=0,crease=0)=>{
    const r=t*length,y=(style==='fan'?1.05:1.23)*Math.sin(t*Math.PI)-t*t*(style==='date'?1.2:.9)+(f%4)*.10;
    return [dx*r-dz*across,y-crease,dz*r+dx*across];
   };
   if(style==='fan'){
    // Narrow petiole opens into a pleated, split fan at the tip.
    tri(point(0,-.009),point(.72,0),point(0,.009),.82);
    for(let rib=0;rib<8;rib++){
     const a=-1+rib/4,b=-1+(rib+1)/4,mid=(a+b)/2;
     const fan=t=>point(.82+Math.sqrt(Math.max(0,1-t*t))*.25,t*.28,.20*Math.abs(t));
     tri(point(.53),fan(a),fan(mid),rib%2?.88:1.08);
     tri(point(.53),fan(mid),fan(b),rib%2?1.08:.88);
    }
   }else{
    // Folded, separated leaflets produce the arcing feather/date silhouettes
    // already used around the Galleria and the Marriott.
    for(let j=1;j<=7;j++){
     const t=j/8,wide=Math.sin(Math.PI*t)*.18;
     for(const side of [-1,1]){
      tri(point(t-.075),point(t+.16,side*wide,.10),point(t+.045),j%2?.91:1.08);
      tri(point(t-.075),point(t-.035,side*wide*.96,.06),point(t+.16,side*wide,.10),j%2?1.04:.86);
     }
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
