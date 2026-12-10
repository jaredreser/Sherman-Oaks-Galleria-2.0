import * as T from './vendor/three.module.min.js';
import {cacheStaticTransform} from './static-transform.mjs';
import {Float32Builder} from './geometry-buffers.mjs';

// Small props share local batches. A merchandise label on another floor never needs
// its own frame update, and its room can be culled as a unit from across the mall.
export function createFilmKit({add,at,variant,material,reflections}){
 const chunks=new Map(),materials=new Map(),prints=new Map();
 const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry(),sphere=new T.SphereGeometry(1,16,10);
 const cylinders=new Map(),up=new T.Vector3(0,1,0),unit=new T.Vector3(1,1,1);
 let finish='shared',distance=32;
 const rotation=yaw=>new T.Quaternion().setFromAxisAngle(up,yaw);
 function mat(name,color,extra={}){
  if(!materials.has(name))materials.set(name,material(name,color,extra));
  return materials.get(name);
 }
 function print(name,w,h,draw){
  if(prints.has(name))return prints.get(name);
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  draw(canvas.getContext('2d'),w,h);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.name=name;
  const ink=new T.MeshBasicMaterial({map,alphaTest:.035,side:T.FrontSide,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  ink.name=name;prints.set(name,ink);return ink;
 }
 function drum(top,bottom,sides){
  const key=[top,bottom,sides].join('/');
  if(!cylinders.has(key))cylinders.set(key,new T.CylinderGeometry(top,bottom,1,sides));
  return cylinders.get(key);
 }
 function prop(p,baseY,yaw=0){
  const origin=at(p,baseY),c=Math.cos(yaw),s=Math.sin(yaw);
  const point=(x,y,z)=>new T.Vector3(origin.x+c*x+s*z,origin.y+y,origin.z-s*x+c*z);
  function place(g,m,position,q,scale=unit){
   const key=[finish,Math.floor(origin.x/6),Math.floor(origin.y/3),Math.floor(origin.z/6)].join('/');
   if(!chunks.has(key))chunks.set(key,{finish,origin,distance,batch:new Map()});
   variant(chunks.get(key).batch,()=>add(g,m,position,q,scale));
  }
  function mesh(g,m,x,y,z,angle=0,scale=unit){place(g,m,point(x,y,z),rotation(yaw+angle),scale)}
  return {
   mesh,
   box(x,y,z,w,h,d,m,angle=0){mesh(cube,m,x,y,z,angle,new T.Vector3(w,h,d))},
   cyl(x,y,z,top,bottom,h,m,sides=12){mesh(drum(top,bottom,sides),m,x,y,z,0,new T.Vector3(1,h,1))},
   ball(x,y,z,rx,ry,rz,m){mesh(sphere,m,x,y,z,0,new T.Vector3(rx,ry,rz))},
   art(x,y,z,w,h,m,angle=0){mesh(plane,m,x,y,z,angle,new T.Vector3(w,h,1))},
   rod(a,b,r,m){
    const start=point(...a),end=point(...b),v=end.clone().sub(start),h=v.length();
    if(h>.00001)place(drum(1,1,8),m,start.add(end).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(up,v.normalize()),new T.Vector3(r,h,r));
   }
  };
 }
 function mode(era,draw){const before=finish;finish=era;try{draw()}finally{finish=before}}
 // Opaque painted pieces in one shop can share a draw call, including pieces with
 // different colors. Keep the original materials on glass, decals and chrome.
 const finishes=new Map();
 function combinePaints(batch){
  const merged=new Map();
  for(const [m,src] of batch){
   if(!m.isMeshStandardMaterial||m.envMap||m.map||m.transparent||m.emissive.getHex()||m.flatShading){
    merged.set(m,src);continue;
   }
   const metal=m.metalness>=.24,key=[metal,m.side].join('/');
   if(!finishes.has(key))finishes.set(key,new T.MeshStandardMaterial({
    vertexColors:true,side:m.side,roughness:metal ? .43 : .74,metalness:metal ? .36 : .035
   }));
   const paint=finishes.get(key);
   if(!merged.has(paint))merged.set(paint,{p:new Float32Builder(),n:new Float32Builder(),uv:new Float32Builder(),colors:new Float32Builder()});
   const b=merged.get(paint);
   for(const field of ['p','n','uv'])for(const value of src[field])b[field].push(value);
   for(let i=0;i<src.p.length;i+=3)b.colors.push(m.color.r,m.color.g,m.color.b);
  }
  return merged;
 }
 function finishBuild(emit,parents){
  for(const chunk of chunks.values()){
   const near=new T.Group(),lod=new T.LOD();
   emit(combinePaints(chunk.batch),near);
   near.position.copy(chunk.origin).multiplyScalar(-1);
   lod.position.copy(chunk.origin);
   cacheStaticTransform(near);cacheStaticTransform(lod);
   lod.addLevel(near,0);lod.addLevel(cacheStaticTransform(new T.Group()),chunk.distance);
   parents[chunk.finish].add(lod);
  }
  chunks.clear();
  [cube,plane,sphere,...cylinders.values()].forEach(g=>g.dispose());
 }
 function build(draw,visibleDistance){distance=visibleDistance;draw({mat,print,reflections,mode,prop})}
 return {build,finishBuild,combinePaints};
}
