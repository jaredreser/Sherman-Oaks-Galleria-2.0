// Shared rooftop above the retained Imperial Bank / Warner Bros. tower.
// Plan coordinates use the district's 0.31 metre scale. Elevations are metres.
// The original roof is exactly 16 storeys x 3.10 m, not the former 50.70 m
// generic flight proxy. This module has no scene or movement dependencies.
const SCALE=.31,EMPTY=Object.freeze([]);
const point=p=>Object.freeze(p),rect=r=>Object.freeze(r);
const bounds=rect([324,3,445,98]),height=49.6,thickness=.62;
const outline=Object.freeze([[324,3],[445,3],[445,98],[324,98]].map(point));
const solid=(id,bounds,bottom,top)=>Object.freeze({id,bounds:rect(bounds),bottom,top});
const slab=solid('imperial-roof-slab',[...bounds],height-thickness,height);
// This is the original, unchanged northwest service block in exterior.mjs.
const service=solid('imperial-roof-service',[332,14,376.03,48.6],height,height+1.08);
const parapetWidth=.24,parapetTop=height+.64,q=parapetWidth/SCALE;
const parapets=Object.freeze([
 solid('imperial-roof-west',[324,3,324+q,98],height,parapetTop),
 solid('imperial-roof-north',[324,3,445,3+q],height,parapetTop),
 solid('imperial-roof-east',[445-q,3,445,98],height,parapetTop),
 solid('imperial-roof-south',[324,98-q,445,98],height,parapetTop)
]);
const center=point([410,60]);
const lights=Object.freeze(Array.from({length:8},(_,i)=>{
 const angle=(i+.5)*Math.PI/4,p=[center[0]+Math.cos(angle)*8.3/SCALE,center[1]+Math.sin(angle)*8.3/SCALE];
 return Object.freeze({p:point(p),radius:.12,top:height+.065});
}));
const pad=Object.freeze({center,radius:7.8,paintRadius:7.35,clearRadius:8,yaw:0,lights});
const gloveP=point([346,78]),gloveWidth=1.90,gloveDepth=1.15;
const glove=Object.freeze({
 p:gloveP,width:gloveWidth,depth:gloveDepth,height:2.70,face:'east',
 bounds:rect([gloveP[0]-gloveDepth/(2*SCALE),gloveP[1]-gloveWidth/(2*SCALE),
  gloveP[0]+gloveDepth/(2*SCALE),gloveP[1]+gloveWidth/(2*SCALE)]),
 bottom:height,top:height+2.70,figureY:height+1.52,plaqueY:height+.27,
 plaquePoint:point([gloveP[0]+.579/SCALE,gloveP[1]])
});
const display=solid('imperial-roof-white-glove',[...glove.bounds],height,glove.top);
const lightSolids=lights.map((light,i)=>solid('imperial-pad-light-'+i,
 [light.p[0]-light.radius/SCALE,light.p[1]-light.radius/SCALE,light.p[0]+light.radius/SCALE,light.p[1]+light.radius/SCALE],height,light.top));
const solids=Object.freeze([slab,service,...parapets,display,...lightSolids]);
const discovery=Object.freeze({
 id:'imperial-rooftop-glove',name:'Michael Jackson’s white glove',
 p:point([358,78]),target:gloveP,height,
 radius:4.25,eras:Object.freeze(['brick','photo','modern'])
});
const gloveBookmark=Object.freeze({
 id:'imperial-rooftop-glove',name:'Imperial rooftop · hidden glove',
 p:point([359,78]),target:gloveP,height,level:0,pitch:-.02,fov:62,
 outdoor:true,regional:true,shared:true,hidden:true
});
const bookmark=Object.freeze({
 id:'imperial-rooftop',name:'Imperial rooftop · helicopter pad',
 p:point([432,89]),target:point([390,40]),height,level:0,pitch:-.11,fov:72,
 outdoor:true,regional:true,shared:true,hidden:true
});
const approach=Object.freeze([[400,65],[388,74],[373,78],[358,78]].map(point));
export const imperialRooftop=Object.freeze({
 id:'imperial-rooftop',bounds,outline,height,thickness,slab,service,parapets,
 pad,glove,solids,approach,discovery,bookmark,gloveBookmark
});
export const imperialRooftopStop=bookmark;
export const imperialGloveStop=gloveBookmark;
const inside=(x,z,b,margin=0)=>x>=b[0]-margin/SCALE&&x<=b[2]+margin/SCALE&&z>=b[1]-margin/SCALE&&z<=b[3]+margin/SCALE;

export function imperialRooftopSolidsAt(x,z,margin=0,vehicle=false){
 if(!inside(x,z,bounds,margin))return EMPTY;
 return (vehicle?[slab,service]:solids).filter(s=>inside(x,z,s.bounds,margin));
}
export function imperialRooftopBlocked(x,z,floor,bodyHeight=1.64,margin=0,vehicle=false){
 // Low pedestrians and cars must never encounter a phantom roof obstacle.
 if(floor+bodyHeight<=height-thickness||floor>=glove.top)return false;
 return imperialRooftopSolidsAt(x,z,margin,vehicle).some(s=>floor<s.top-.015&&floor+bodyHeight>s.bottom+.015);
}
export function imperialRooftopHeight(x,z,previous,{vehicle=false,bodyHeight=1.64,margin=.34}={}){
 if(!inside(x,z,bounds)||previous<height-.34)return undefined;
 if(Math.abs(previous-height)>.34)return null;
 return imperialRooftopBlocked(x,z,height,bodyHeight,margin,vehicle)?null:height;
}
export function imperialRooftopSolidHeight(x,z,{vehicle=false}={}){
 const here=imperialRooftopSolidsAt(x,z,0,vehicle);
 return here.length?Math.max(...here.map(s=>s.top)):undefined;
}
export function imperialRooftopCeiling(x,z,floor,{vehicle=false}={}){
 let ceiling=Infinity;
 for(const s of imperialRooftopSolidsAt(x,z,0,vehicle))if(s.top>floor+.05)ceiling=Math.min(ceiling,s.bottom);
 return ceiling;
}
