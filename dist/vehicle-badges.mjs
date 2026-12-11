import * as T from './vendor/three.module.min.js';
import {vehicleBadgeAtlas,vehicleBadgeArt} from './vehicle-badge-data.mjs';

// One local image and one material serve every film-vehicle badge. The
// original small geometric emblems, where present, remain visible until ready.
let shared;
function resources(){
 if(!shared){
  const texture=new T.Texture();texture.name='Original special-vehicle badges';
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8;
  texture.userData={vehicleBadgeAtlas:true,atlas:vehicleBadgeAtlas,status:'idle'};
  const material=new T.MeshStandardMaterial({map:texture,color:0xffffff,roughness:.78,metalness:0,
   alphaTest:.04,side:T.FrontSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  material.name='Original special-vehicle badge artwork';material.userData={vehicleBadgeAtlas:true};
  shared={texture,material,status:'idle',listeners:new Set()};
 }
 const state=shared;
 if(state.status==='idle'&&typeof Image==='function'){
  state.status='pending';state.texture.userData.status='pending';
  const image=new Image();image.decoding='async';
  const finish=ready=>{
   if(state.status!=='pending')return;
   image.onload=null;image.onerror=null;
   state.status=ready?'ready':'failed';state.texture.userData.status=state.status;
   if(ready){state.texture.image=image;state.texture.needsUpdate=true}
   const listeners=[...state.listeners];state.listeners.clear();for(const listener of listeners)listener(ready);
   if(ready)globalThis.window?.dispatchEvent?.(new Event('galleria:vehicle-artwork'));
  };
  image.onload=()=>finish((image.naturalWidth||image.width)===vehicleBadgeAtlas.width&&(image.naturalHeight||image.height)===vehicleBadgeAtlas.height);
  image.onerror=()=>finish(false);
  try{image.src=vehicleBadgeAtlas.source}catch{finish(false)}
 }
 return state;
}

export function addVehicleBadges(root,placements,fallback){
 if(!placements.length)return null;
 const state=resources(),positions=[],uvs=[],faces=[];
 for(const placement of placements){
  const {badge,part,position,normal,maxWidth,maxHeight}=placement,spec=vehicleBadgeArt[badge];
  if(!spec)throw new Error('Missing original vehicle badge: '+badge);
  const aspect=spec.aspect||spec.rect[2]/spec.rect[3],width=Math.min(maxWidth,maxHeight*aspect),height=width/aspect;
  const center=new T.Vector3(...position),out=new T.Vector3(...normal).normalize();
  const preferredUp=new T.Vector3(...(placement.up||(Math.abs(out.y)>.96?[0,0,-1]:[0,1,0])));
  const right=preferredUp.clone().cross(out).normalize(),up=out.clone().cross(right).normalize();
  if(right.lengthSq()<.99||up.lengthSq()<.99)throw new Error('Degenerate vehicle badge orientation: '+badge);
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>center.clone().addScaledVector(right,x*width/2).addScaledVector(up,y*height/2).toArray());
  const [x,y,w,h]=spec.rect,coords=[[x+.5,y+h-.5],[x+w-.5,y+h-.5],[x+w-.5,y+.5],[x+.5,y+.5]];
  for(const i of [0,1,2,0,2,3]){positions.push(...corners[i]);uvs.push(coords[i][0]/vehicleBadgeAtlas.width,1-coords[i][1]/vehicleBadgeAtlas.height)}
  faces.push({badge,part,position:[...position],normal:out.toArray(),up:up.toArray(),size:[width,height],rect:[...spec.rect],corners});
 }
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));geometry.computeVertexNormals();geometry.computeBoundingBox();geometry.computeBoundingSphere();
 geometry.userData.vehicleBadges=faces;
 const mesh=new T.Mesh(geometry,state.material);mesh.name=root.name+' original badges';mesh.userData.vehicleBadgeDecal=true;
 mesh.userData.vehicleBadges=faces;mesh.visible=false;
 if(fallback){
  fallback.name=root.name+' badge loading fallback';fallback.userData.vehicleBadgeFallback=true;
  fallback.traverse(node=>{if(node.isMesh)node.userData.vehicleBadgeFallback=true});
  root.add(fallback);
 }
 root.add(mesh);root.userData.vehicleBadges=faces;
 const bodyStats=root.userData.stats,fallbackStats=fallback?.userData.stats||{meshes:0,triangles:0,geometryBytes:0};
 root.userData.stats={...bodyStats,meshes:bodyStats.meshes+fallbackStats.meshes+1,textures:1,
  triangles:bodyStats.triangles+fallbackStats.triangles+positions.length/9,
  geometryBytes:bodyStats.geometryBytes+fallbackStats.geometryBytes+Object.values(geometry.attributes).reduce((sum,a)=>sum+a.array.byteLength,0),
  badgeFaces:faces.length,visibleMeshes:bodyStats.meshes+1};
 const show=ready=>{
  mesh.visible=ready;if(fallback)fallback.visible=!ready;root.userData.stats.badgeState=state.status;
  root.userData.stats.visibleMeshes=bodyStats.meshes+(ready?1:fallbackStats.meshes);
 };
 if(state.status==='ready'||state.status==='failed')show(state.status==='ready');
 else{show(false);state.listeners.add(show)}
 return mesh;
}
