import * as T from './vendor/three.module.min.js';
import {world} from './plan.mjs';
import {northernSceneryExpansion} from './distant-ridge-plan.mjs';

// This is scene radiance, before the existing exposure, ACES and fog stages.
// The same function is exported for native reviews of the production grid.
export const retrowaveGroundGLSL=/* glsl */`
float retrowaveGridLine(vec2 coordinates,float width){
 vec2 pixel=max(fwidth(coordinates),vec2(.00001));
 vec2 distanceToLine=abs(fract(coordinates+.5)-.5);
 vec2 edge=smoothstep(vec2(width)-pixel,vec2(width)+pixel,distanceToLine);
 float line=1.-min(edge.x,edge.y);
 return line*(1.-smoothstep(.28,.85,max(pixel.x,pixel.y)));
}
vec3 retrowaveGround(vec3 position){
 vec2 cell=position.xz/3.;
 float fine=retrowaveGridLine(cell,.008);
 float major=retrowaveGridLine(cell/5.,.0028);
 float halo=retrowaveGridLine(cell,.034)*.13;
 float majorHalo=retrowaveGridLine(cell/5.,.012)*.17;
 vec3 blackPurple=vec3(.006,.0016,.016);
 vec3 violet=vec3(.30,.025,.72);
 vec3 pink=vec3(.92,.075,.55);
 return blackPurple+violet*(fine*.66+halo)+pink*(major*.66+majorHalo);
}
float retrowaveGroundMask(vec3 position,float maxHeight){
 vec3 face=cross(dFdx(position),dFdy(position));
 // Screen-space derivatives face the camera. Only their upward-facing
 // side is ground, including slabs whose underside is an indoor ceiling.
 float horizontal=max(0.,face.y)/max(.000001,length(face));
 return smoothstep(.70,.93,horizontal)*(1.-smoothstep(maxHeight,maxHeight+.08,position.y));
}
`;

const explicitGround=new Set([
 'planted strips','carpet','original rust carpet','arcade carpet','terrazzo edging',
 '2000s checkerboard stone','2000s paving border','2000s entrance concrete',
 'P.F. Chang’s pale entrance limestone','St Cyril grounds','plaza acoustic ceiling',
 'Castle Park planted gardens','Station 88 forecourt grass','Gelsons corner grass','Genesta Park oak lawn grass',
 'Hayvenhurst brick courtyard','Hayvenhurst corners jointed concrete',
 'Casa de Cadillac motor court','Encino wash forecourt',
 'garage painted concrete','Executive garage deck','Los Angeles River concrete',
 'Sepulveda Basin recreation grass','Sepulveda Basin dry meadow',
 'Sepulveda Basin wetland ground','Sepulveda Basin dam earth embankment',
 'Sepulveda Basin dam concrete','Sepulveda Basin dam weathered concrete'
]);
const naturalGround=new Set(['Open grassland','Approximate Ventura dirt path',
 'Sandy natural riverbanks','Shallow trail ford and store approach']);
const groundName=/(?:asphalt|sidewalk|pavement|paving|pavers|paved lane|concrete footway|forecourt concrete|churchyard paving|motor ?court|(?:^| )floor$|course [123]$)/i;
const paintOrWater=/(?:crosswalk paint|traffic paint|lane markings|lane paint|road paint|court line paint|water|low flow)/i;
const box=new T.Box3();

function exempt(node){
 for(let parent=node;parent;parent=parent.parent)if(parent.userData?.noWorldDamage||parent.userData?.retrowaveEnvironment)return true;
 return false;
}
function groundLimit(mesh,material){
 if(!material||material.isShaderMaterial||material.transparent||paintOrWater.test(material.name))return null;
 if(material.name==='Distant neighborhood roofs and ground')return .52;
 if(explicitGround.has(material.name)||groundName.test(material.name)||naturalGround.has(mesh.name))return 10000;
 // Small builders sometimes use an unnamed material for a separate ground
 // slab. Accept a broad, thin ground-level plane, never a facade or a car.
 if(mesh.isInstancedMesh)return null;
 if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();
 box.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld);
 if(box.min.y>=-.8&&box.max.y<=.7&&box.max.y-box.min.y<.28&&
  (box.max.x-box.min.x)*(box.max.z-box.min.z)>24)return .75;
 return null;
}

const mountainCenter=world([360,385]);
const hash=n=>{const value=Math.sin(n*127.1+311.7)*43758.5453;return value-Math.floor(value)};
const smooth=(a,b,x)=>{const t=T.MathUtils.clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};

function buildMountainBand(layer){
 const segments=96,radius=[1270,1110,970][layer],spread=[85,90,85][layer];
 const positions=[],colors=[],points=[];
 const violet=new T.Color([0x32215b,0x3a1965,0x291149][layer]);
 const rose=new T.Color([0x63498e,0x7952a6,0x62318d][layer]);
 for(let row=0;row<3;row++){
  const ring=[];
  for(let index=0;index<=segments;index++){
   const i=index%segments,angle=(i+(hash(i+layer*137)-.5)*.42)/segments*Math.PI*2;
   const r=radius+(row-1)*spread+northernSceneryExpansion(Math.sin(angle),-Math.cos(angle))*.31;
   // North is -z. The low center frames the half-set northern sun; the
   // surrounding shoulders rise sharply into the purple mountain ranges.
   const northDistance=Math.acos(Math.cos(angle));
   const opening=smooth(.29,.61,northDistance);
   const peak=([240,350,260][layer])*(.52+.48*hash(i*7.3+layer*91));
   const teeth=i%2===0?1:.44+.27*hash(i+43);
   const height=row===1?12+(peak*teeth-12)*opening:-8;
   ring.push([mountainCenter[0]+Math.sin(angle)*r,height,mountainCenter[1]-Math.cos(angle)*r]);
  }
  points.push(ring);
 }
 function triangle(a,b,c,index){
  const average=(a[1]+b[1]+c[1])/3;
  const faceColor=violet.clone().lerp(rose,.15+.57*hash(index*17+layer*13));
  faceColor.multiplyScalar(.75+.25*smooth(0,120,average));
  positions.push(...a,...b,...c);for(let i=0;i<3;i++)colors.push(faceColor.r,faceColor.g,faceColor.b);
 }
 for(let row=0;row<2;row++)for(let i=0;i<segments;i++){
  const a=points[row][i],b=points[row][i+1],c=points[row+1][i+1],d=points[row+1][i];
  if((i+row)%2){triangle(a,b,d,i+row*segments);triangle(b,c,d,i+row*segments+151)}
  else{triangle(a,b,c,i+row*segments);triangle(a,c,d,i+row*segments+151)}
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geometry.computeVertexNormals();geometry.computeBoundingSphere();
 const material=new T.MeshBasicMaterial({color:0xffffff,vertexColors:true,side:T.DoubleSide,toneMapped:false,fog:false});
 material.name='Retrowave purple mountain facets '+layer;
 const mesh=new T.Mesh(geometry,material);mesh.name='Retrowave mountain facets '+layer;
 mesh.userData.retrowaveMountain=true;
 const wireGeometry=new T.WireframeGeometry(geometry),wireColors=[];
 const low=new T.Color(0x6b369a),high=new T.Color(layer===0?0x9b77cb:0xc182f0),color=new T.Color();
 for(let i=0;i<wireGeometry.attributes.position.count;i++){
  color.copy(low).lerp(high,smooth(-8,130,wireGeometry.attributes.position.getY(i)));
  wireColors.push(color.r,color.g,color.b);
 }
 wireGeometry.setAttribute('color',new T.Float32BufferAttribute(wireColors,3));
 const wireMaterial=new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.54,toneMapped:false,fog:false,depthWrite:false});
 wireMaterial.name='Retrowave lavender mountain lattice '+layer;
 const wires=new T.LineSegments(wireGeometry,wireMaterial);wires.name='Retrowave mountain lattice '+layer;
 wires.userData.retrowaveMountain=true;wires.userData.retrowaveLines=true;
 return [mesh,wires];
}

export function createRetrowaveEnvironment(scene){
 const group=new T.Group();group.name='Retrowave landscape';group.visible=false;
 group.userData.noWorldDamage=true;group.userData.retrowaveEnvironment=true;scene.add(group);
 const records=new Map(),ridges=new Map(),clones=new Map();
 let enabled=false,built=false;
 function gridMaterial(original,maxHeight){
  let variants=clones.get(original);if(!variants){variants=new Map();clones.set(original,variants)}
  let record=variants.get(maxHeight);
  if(!record){record={material:original.clone(),height:{value:maxHeight}};variants.set(maxHeight,record)}
  const material=record.material;
  material.copy(original);material.name='Retrowave grid · '+(original.name||'natural ground');
  material.userData={...original.userData,retrowaveGround:true,retrowaveGroundMaxHeight:maxHeight};
  const callback=original.onBeforeCompile,sourceKey=original.customProgramCacheKey.call(original);
  material.onBeforeCompile=function(shader,renderer){
   callback.call(this,shader,renderer);
   shader.uniforms.retrowaveMaxHeight=record.height;
   shader.vertexShader='varying vec3 vRetrowavePosition;\n'+shader.vertexShader;
   shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    vec4 retrowavePosition=vec4(transformed,1.);
    #ifdef USE_INSTANCING
     retrowavePosition=instanceMatrix*retrowavePosition;
    #endif
    vRetrowavePosition=(modelMatrix*retrowavePosition).xyz;
   `);
   shader.fragmentShader='varying vec3 vRetrowavePosition;\nuniform float retrowaveMaxHeight;\n'+retrowaveGroundGLSL+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    outgoingLight=mix(outgoingLight,retrowaveGround(vRetrowavePosition),retrowaveGroundMask(vRetrowavePosition,retrowaveMaxHeight));
    #include <opaque_fragment>
   `);
  };
  material.customProgramCacheKey=()=>sourceKey+'|galleria-retrowave-ground-v1';
  material.extensions={...original.extensions,derivatives:true};material.needsUpdate=true;
  return material;
 }
 function refresh(){
  if(!enabled)return;
  scene.updateMatrixWorld(true);
  scene.traverse(mesh=>{
   if(!mesh.isMesh||exempt(mesh))return;
   const materials=Array.isArray(mesh.material)?mesh.material:[mesh.material];
   if(/^Distant ridgeline \d$/i.test(mesh.name)||materials.some(m=>/^distant ridgeline \d$/i.test(m?.name))){
    if(!ridges.has(mesh))ridges.set(mesh,mesh.visible);
    mesh.visible=false;return;
   }
   if(records.has(mesh)&&mesh.material===records.get(mesh).retro)return;
   const limits=materials.map(material=>groundLimit(mesh,material));
   if(limits.every(limit=>limit===null))return;
   const original=mesh.material,changed=materials.map((material,i)=>limits[i]===null?material:gridMaterial(material,limits[i]));
   const retro=Array.isArray(original)?changed:changed[0];
   records.set(mesh,{original,retro});mesh.material=retro;
  });
 }
 function setEnabled(value){
  const next=!!value;if(next===enabled)return;
  enabled=next;
  if(enabled){
   if(!built){for(let layer=0;layer<3;layer++)group.add(...buildMountainBand(layer));built=true}
   refresh();group.visible=true;
  }else{
   for(const [mesh,{original,retro}] of records)if(mesh.material===retro)mesh.material=original;
   for(const [ridge,visible] of ridges)ridge.visible=visible;
   ridges.clear();group.visible=false;
  }
 }
 return {group,setEnabled,refresh,get enabled(){return enabled},get stats(){
  return {groundMeshes:records.size,gridMaterials:[...clones.values()].reduce((n,variants)=>n+variants.size,0),
   mountainMeshes:built?3:0,mountainLineBatches:built?3:0,mountainTriangles:built?1152:0};
 }};
}
