import * as T from './vendor/three.module.min.js';
import {garageLegendAtlas,garageLegendArt} from './garage-legend-art-data.mjs';

// One locally stored image serves every sourced marking on the P1 collection.
// This controller shares the existing vehicle-artwork redraw event and creates
// no animation, Canvas, timer or per-vehicle texture.
let shared;
function resources(){
 if(!shared){
  const texture=new T.Texture();texture.name='P1 film and cartoon vehicle markings';
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8;
  texture.userData={garageLegendAtlas:true,atlas:garageLegendAtlas,status:'idle'};
  const material=new T.MeshStandardMaterial({map:texture,color:0xffffff,roughness:.78,metalness:0,
   alphaTest:.04,side:T.FrontSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  material.name='P1 original vehicle markings';material.userData={garageLegendAtlas:true};
  shared={texture,material,status:'idle',listeners:new Set()};
 }
 const state=shared;
 if(state.status==='idle'&&typeof Image==='function'){
  state.status='pending';state.texture.userData.status='pending';
  const image=new Image();image.decoding='async';
  const finish=ready=>{
   if(state.status!=='pending')return;
   image.onload=null;image.onerror=null;state.status=ready?'ready':'failed';
   state.texture.userData.status=state.status;
   if(ready){state.texture.image=image;state.texture.needsUpdate=true}
   const listeners=[...state.listeners];state.listeners.clear();for(const show of listeners)show(ready);
   if(ready)globalThis.window?.dispatchEvent?.(new Event('galleria:vehicle-artwork'));
  };
  image.onload=()=>finish((image.naturalWidth||image.width)===garageLegendAtlas.width&&(image.naturalHeight||image.height)===garageLegendAtlas.height);
  image.onerror=()=>finish(false);
  try{image.src=garageLegendAtlas.source}catch{finish(false)}
 }
 return state;
}

export function addGarageLegendArt(root,placements){
 if(!placements.length)return null;
 const state=resources(),positions=[],uvs=[],faces=[];
 for(const placement of placements){
  const {badge,part,position,normal,maxWidth,maxHeight}=placement,spec=garageLegendArt[badge];
  if(!spec)throw new Error('Missing sourced garage vehicle marking: '+badge);
  const aspect=spec.aspect||spec.rect[2]/spec.rect[3],width=Math.min(maxWidth,maxHeight*aspect),height=width/aspect;
  const center=new T.Vector3(...position),out=new T.Vector3(...normal).normalize();
  const preferredUp=new T.Vector3(...(placement.up||(Math.abs(out.y)>.96?[0,0,-1]:[0,1,0])));
  const right=preferredUp.clone().cross(out).normalize(),up=out.clone().cross(right).normalize();
  if(right.lengthSq()<.99||up.lengthSq()<.99)throw new Error('Degenerate marking orientation: '+badge);
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>center.clone().addScaledVector(right,u*width/2).addScaledVector(up,v*height/2).toArray());
  const [x,y,w,h]=spec.rect,coords=[[x+.5,y+h-.5],[x+w-.5,y+h-.5],[x+w-.5,y+.5],[x+.5,y+.5]];
  for(const i of [0,1,2,0,2,3]){positions.push(...corners[i]);uvs.push(coords[i][0]/garageLegendAtlas.width,1-coords[i][1]/garageLegendAtlas.height)}
  faces.push({badge,part,position:[...position],normal:out.toArray(),size:[width,height],rect:[...spec.rect],corners});
 }
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));geometry.computeVertexNormals();geometry.computeBoundingBox();geometry.computeBoundingSphere();
 geometry.userData.garageLegendArt=faces;
 const mesh=new T.Mesh(geometry,state.material);mesh.name=root.name+' sourced markings';
 mesh.userData.garageLegendDecal=true;mesh.userData.garageLegendArt=faces;mesh.visible=false;
 root.add(mesh);root.userData.garageLegendArt=faces;
 const stats=root.userData.stats;
 root.userData.stats={...stats,meshes:stats.meshes+1,textures:1,triangles:stats.triangles+positions.length/9,
  geometryBytes:stats.geometryBytes+Object.values(geometry.attributes).reduce((n,a)=>n+a.array.byteLength,0),badgeFaces:faces.length};
 const show=ready=>{mesh.visible=ready;root.userData.stats.badgeState=state.status};
 if(state.status==='ready'||state.status==='failed')show(state.status==='ready');
 else{show(false);state.listeners.add(show)}
 return mesh;
}
