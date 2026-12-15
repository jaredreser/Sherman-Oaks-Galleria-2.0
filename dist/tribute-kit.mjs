import {compact} from './mobile-graphics.mjs';
// Local object coordinates are metres. +Z is the face nearest the visitor.
import * as T from './vendor/three.module.min.js';

const cube=new T.BoxGeometry(1,1,1),sphere=new T.SphereGeometry(1,12,9);
const plane=new T.PlaneGeometry(1,1),axis=new T.Vector3(0,1,0);
const shafts=new Map(),rings=new Map(),finishes=new Map();
function solid(color,options){
 const {roughness=.76,metalness=0,emissive=0}=options;
 const key=[color,roughness,metalness,emissive].join('|');
 if(!finishes.has(key))finishes.set(key,new T.MeshStandardMaterial({color,roughness,metalness,emissive}));
 return finishes.get(key);
}
function shaft(rt,rb,h){
 const r=Math.max(rt,rb),key=[rt/r,rb/r].join('/');
 if(!shafts.has(key))shafts.set(key,new T.CylinderGeometry(rt/r,rb/r,1,16));
 return [shafts.get(key),r,h];
}
export function createTributeKit(root){
 function put(geometry,material,x,y,z,options={}){
  const part=new T.Mesh(geometry,material);
  part.position.set(x,y,z);part.rotation.set(options.rx||0,options.ry||0,options.rz||0);
  root.add(part);return part;
 }
 function mesh(geometry,x,y,z,color,opts={}){
  return put(geometry,solid(color,opts),x,y,z,opts);
 }
 function box(x,y,z,w,h,d,color,opts={}){
  const part=mesh(cube,x,y,z,color,opts);part.scale.set(w,h,d);return part;
 }
 function ellipsoid(x,y,z,rx,ry,rz,color,opts={}){
  const part=mesh(sphere,x,y,z,color,opts);part.scale.set(rx,ry,rz);return part;
 }
 function cylinder(x,y,z,rt,rb,h,color,opts={}){
  const [g,r]=shaft(rt,rb,h),part=mesh(g,x,y,z,color,opts);part.scale.set(r,h,r);return part;
 }
 function rod(a,b,r,color,opts={}){
  const v=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
  const part=cylinder((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,r,v.length(),color,opts);
  part.quaternion.setFromUnitVectors(axis,v.normalize());return part;
 }
 function torus(x,y,z,r,tube,color,opts={}){
  const ratio=tube/r;
  if(!rings.has(ratio))rings.set(ratio,new T.TorusGeometry(1,ratio,7,26));
  const part=mesh(rings.get(ratio),x,y,z,color,opts);part.scale.setScalar(r);return part;
 }
 function art(x,y,z,w,h,paint,opts={}){
  const canvas=document.createElement('canvas');
  const density=(compact?384:768)/Math.max(w,h);
  canvas.width=Math.max(32,Math.round(w*density));canvas.height=Math.max(32,Math.round(h*density));
  const ctx=canvas.getContext('2d');paint(ctx,canvas.width,canvas.height);
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const surface=new T.MeshBasicMaterial({map:tex,toneMapped:false,transparent:true,alphaTest:.12,side:T.DoubleSide});
  const part=put(plane,surface,x,y,z,opts);part.scale.set(w,h,1);
  return part;
 }
 function label(x,y,z,w,h,lines,opts={}){
  if(typeof lines==='string')lines=[lines];
  const part=art(x,y,z,w,h,(ctx,W,H)=>{
   const bg=opts.bg??'#f4e6c9';
   if(bg!=='transparent'){ctx.fillStyle=bg;ctx.fillRect(0,0,W,H)}
   if(opts.border){ctx.strokeStyle=opts.border;ctx.lineWidth=Math.max(2,H*.025);ctx.strokeRect(W*.018,H*.04,W*.964,H*.92)}
   ctx.fillStyle=opts.ink??'#271e19';ctx.textAlign='center';ctx.textBaseline='middle';
   const lh=H*.82/lines.length,face=opts.font||'bold sans-serif';
   const family=face.replace(/[\d.]+px\s*/g,'');
   const font=size=>{
    const style=family.match(/^(?:(?:bold|italic|normal|[1-9]00)\s+)*/)[0];
    return style+size+'px '+(family.slice(style.length)||'sans-serif');
   };
   for(const [i,line] of lines.entries()){
    let size=Math.max(7,Math.floor(lh*.86));ctx.font=font(size);
    const measured=ctx.measureText(line).width;
    if(measured>W*.93){size=Math.max(4,Math.floor(size*W*.93/measured));ctx.font=font(size)}
    ctx.fillText(line,W/2,H*.09+(i+.52)*lh,W*.93);
   }
  },opts);
  part.name=lines.join(' · ');part.userData.inscription=lines.join(' ');return part;
 }
 return {T,root,box,ellipsoid,cylinder,rod,torus,mesh,label,art};
}
