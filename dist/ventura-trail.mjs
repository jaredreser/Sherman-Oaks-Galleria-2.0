import * as T from './vendor/three.module.min.js';
import {SCALE,world} from './plan.mjs';
import {losEncinosPark} from './los-encinos-plan.mjs';
import {overlayDepth} from './render-depth.mjs';

// The tribal history of Siutcanga identifies today's Ventura Boulevard as a
// traditional trade route. The line below is an interpretation of the corridor,
// not a surveyed reconstruction of its alignment at the future Galleria site.
// https://www.tataviam-nsn.us/community/places-to-visit/los-encinos-state-historic-park/
// Siutcanga is the Encino village west of the Galleria, not an attested name
// for this entire trail. The marker names a destination and associated peoples.
// https://parks.ca.gov/?page_id=619
export const venturaTrailZ=x=>569+5.5*Math.sin(x/300)+2.5*Math.sin(x/115+.5);
export const venturaTrailHalfWidth=x=>.9+.075*Math.sin(x*.029)+.04*Math.cos(x*.063);
// The developed boulevard is wider and slightly farther north than the old
// interpreted trade route. This short branch connects the same park entrance
// to the 1880s path without placing a dirt strip over the modern road.
export const losEncinosTrailLink=Object.freeze({
 points:Object.freeze([[losEncinosPark.anchor[0],venturaTrailZ(losEncinosPark.anchor[0])],losEncinosPark.roadsideEntry].map(p=>Object.freeze([...p]))),
 width:3
});
export function losEncinosTrailReservedAt(x,z,marginMetres=0){
 const [a,b]=losEncinosTrailLink.points,dx=b[0]-a[0],dz=b[1]-a[1];
 const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));
 return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)*SCALE<=losEncinosTrailLink.width/2+marginMetres;
}

// x and z use the plan grid. Every dimension and elevation below is in metres.
export const trailSign=Object.freeze({
 x:-27,z:venturaTrailZ(-27)-3/SCALE,
 width:2.5,height:1.25,depth:.16,y:1.5,
 postHeight:1.5,postWidth:.11,postSpacing:1.9
});
// Arrive on the dirt path, three metres south of the readable marker face.
// This belongs to the natural corridor, independent of the future mall and garage.
export const trailArrival=Object.freeze({
 p:Object.freeze([trailSign.x,venturaTrailZ(trailSign.x)]),
 target:Object.freeze([trailSign.x,trailSign.z]),height:0,pitch:-.045,fov:69
});

function createLabel(makeCanvas){
 const canvas=makeCanvas();canvas.width=512;canvas.height=256;
 const g=canvas.getContext('2d');
 g.fillStyle='#443321';g.fillRect(0,0,512,256);
 g.fillStyle='#6a5036';g.fillRect(7,7,498,242);
 // Quiet grain and warm lettering replace the modern cream information plaque.
 g.fillStyle='#71573c';
 for(let row=0;row<8;row++)g.fillRect(12,18+row*30,488,2);
 g.fillStyle='#f6e7c4';g.textAlign='center';g.textBaseline='middle';
 g.font='bold 40px Georgia, serif';
 g.fillText('TO SIUTCANGA',256,48,470);
 g.font='italic 23px Georgia, serif';
 g.fillText('Place of the oaks · West',256,91,468);
 g.fillStyle='#d6bd8e';g.fillRect(42,118,428,1);
 g.fillStyle='#f6e7c4';g.font='bold 24px Arial, sans-serif';
 g.fillText('Tongva · Tataviam · Chumash',256,146,470);
 g.font='18px Arial, sans-serif';
 g.fillText('Traditional trade route',256,185,470);
 g.fillStyle='#d6bd8e';g.font='14px Arial, sans-serif';
 g.fillText('Approximate route · Interpretive marker',256,225,470);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 // One small label is the only texture added by this module.
 map.generateMipmaps=false;map.minFilter=map.magFilter=T.LinearFilter;
 return map;
}

export function createVenturaTrail(root,makeCanvas=()=>document.createElement('canvas')){
 const group=new T.Group();group.name='Ventura traditional trade route';root.add(group);
 const positions=[],colors=[],indices=[],northEdge=[],segments=80,groundY=.035;
 const edge=new T.Color(0x81613e),centre=new T.Color(0x97724b),color=new T.Color();
 for(let i=0;i<=segments;i++){
  const x=-1150+2400*i/segments,z=venturaTrailZ(x),half=venturaTrailHalfWidth(x)/SCALE;
  const variation=.98+.035*Math.sin(x*.031)+.015*Math.cos(x*.017);
  for(let j=0;j<3;j++){
   const [wx,wz]=world([x,z+(j-1)*half]);positions.push(wx,groundY,wz);
   if(j===0)northEdge.push([wx,wz]);
   color.copy(j===1?centre:edge).multiplyScalar(variation);
   colors.push(color.r,color.g,color.b);
  }
  if(i<segments)for(let j=0;j<2;j++){
   const a=i*3+j;indices.push(a,a+1,a+3,a+1,a+4,a+3);
  }
 }
 const [a,b]=losEncinosTrailLink.points.map(world),dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
 const nx=-dz/length*losEncinosTrailLink.width/2,nz=dx/length*losEncinosTrailLink.width/2,base=positions.length/3;
 // Join the branch to the rendered north edge, including its bend vertices.
 // The two paths share a boundary rather than coplanar overlapping faces.
 const cross=(p,q)=>p[0]*q[1]-p[1]*q[0],cuts=[];
 for(const side of [-1,1]){
  const start=[a[0]+side*nx,a[1]+side*nz],end=[b[0]+side*nx,b[1]+side*nz],r=[end[0]-start[0],end[1]-start[1]];
  for(let i=0;i<northEdge.length-1;i++){
   const p=northEdge[i],q=northEdge[i+1],s=[q[0]-p[0],q[1]-p[1]],delta=[p[0]-start[0],p[1]-start[1]],den=cross(r,s);
   if(Math.abs(den)<1e-9)continue;
   const t=cross(delta,s)/den,u=cross(delta,r)/den;
   if(t>=0&&t<=1&&u>=0&&u<=1){cuts.push({i,u,p:[start[0]+t*r[0],start[1]+t*r[1]],end});break;}
  }
 }
 cuts.sort((p,q)=>p.i-q.i||p.u-q.u);
 const [left,right]=cuts;
 const outline=[left.p,...northEdge.slice(left.i+1,right.i+1),right.p,right.end,left.end];
 for(const p of outline){positions.push(p[0],groundY,p[1]);colors.push(centre.r,centre.g,centre.b);}
 for(const face of T.ShapeUtils.triangulateShape(outline.map(p=>new T.Vector2(...p)),[])){
  const [p,q,r]=face.map(i=>outline[i]);
  if(cross([q[0]-p[0],q[1]-p[1]],[r[0]-p[0],r[1]-p[1]])>0)face.reverse();
  indices.push(...face.map(i=>base+i));
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geometry.setIndex(indices);geometry.computeVertexNormals();geometry.computeBoundingSphere();
 // A small real separation and the shared depth bias keep this thin surface
 // above the large wilderness grass plane at the valley camera's near/far range.
 const trail=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:1,...overlayDepth}));
 trail.name='Approximate Ventura dirt path';trail.receiveShadow=true;group.add(trail);

 const sign=new T.Group();sign.name='Interpretive trail marker';
 const [sx,sz]=world([trailSign.x,trailSign.z]);sign.position.set(sx,0,sz);group.add(sign);
 const {width,height,depth,y,postHeight,postWidth,postSpacing}=trailSign;
 const box=new T.BoxGeometry(1,1,1),wood=new T.MeshStandardMaterial({color:0x67503b,roughness:1});
 const frame=new T.InstancedMesh(box,wood,3),matrix=new T.Matrix4();
 const position=new T.Vector3(),rotation=new T.Quaternion(),scale=new T.Vector3();
 for(let i=0;i<2;i++){
  position.set((i-.5)*postSpacing,postHeight/2,0);scale.set(postWidth,postHeight,postWidth);
  matrix.compose(position,rotation,scale);frame.setMatrixAt(i,matrix);
 }
 position.set(0,y,0);scale.set(width,height,depth);
 matrix.compose(position,rotation,scale);frame.setMatrixAt(2,matrix);
 frame.name='Trail marker posts and board';frame.instanceMatrix.needsUpdate=true;
 frame.castShadow=true;frame.receiveShadow=true;frame.computeBoundingSphere();sign.add(frame);

 const labelGeometry=new T.PlaneGeometry(width-.08,height-.04);
 const labelMaterial=new T.MeshBasicMaterial({map:createLabel(makeCanvas),toneMapped:false});
 for(const side of [-1,1]){
  // Separate front-facing planes keep the shared text readable from both sides.
  const face=new T.Mesh(labelGeometry,labelMaterial);face.position.set(0,y,side*(depth/2+.004));
  if(side===-1)face.rotation.y=Math.PI;
  face.name=side===1?'Trail marker south face':'Trail marker north face';sign.add(face);
 }
 return {root:group,trail,sign};
}
