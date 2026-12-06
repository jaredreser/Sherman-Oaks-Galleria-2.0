// Photo reference: the northern open court, with P.F. Chang's at the north
// end of the smaller eastern retail building. +v points out into the court.
import {sourceToModernGrid as P} from './modern-footprints.mjs';
const metre=.31,base=1.2;
const origin=P([584.69,914]);
export const pfChangsPoint=(u,v)=>[origin[0]+u/metre,origin[1]-v/metre];
const local=(x,z)=>[(x-origin[0])*metre,(origin[1]-z)*metre];
const rectangle=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]];
const horse={u:-2.25,v:1.92,scale:.86,plinth:.64,width:1.72,depth:2.70};
export const pfChangsSignCurve=u=>.12+1.18*Math.max(0,1-(u/5.1)**2);
export const pfChangsCourt=Object.freeze({origin,base,point:pfChangsPoint,horse,
 doorCanopy:{u:1.62,v:.35,width:4.15,depth:.73,bottom:2.71,top:2.89},
 sign:{halfWidth:5.1,bottom:3.55,top:5.55,curve:pfChangsSignCurve,braceU:[-3.80,3.80]},
 visitorStop:{id:'modern-pf-changs',name:'P.F. Chang’s · Horse statue',p:pfChangsPoint(-7.3,8.0),target:pfChangsPoint(-.8,1.0),level:0,height:base,finish:'modern',outdoor:true,modern:true,pitch:.23,fov:64},
 // The wide east side of the court remains clear even with the display up.
 walkRoute:[P([536,859]),P([587,858]),P([611,883]),pfChangsPoint(-7.3,8.0)]
});
// Component envelopes follow the rendered sculpture, all in statue metres.
export const pfHorseEllipsoids=[
 {p:[0,1.98,-.32],s:[.56,.62,1.01]},
 {p:[0,1.94,.39],s:[.53,.66,.52]},
 {p:[0,1.94,-.91],s:[.56,.61,.55]},
 {p:[0,2.57,.43],s:[.36,.68,.40]},
 {p:[0,3.11,.63],s:[.26,.44,.36]},
 {p:[0,2.93,.92],s:[.23,.24,.32]},
 ...[-1,1].flatMap(side=>[
  {p:[side*.34,.94,.57],s:[.14,.86,.17]},
  {p:[side*.36,.94,-.91],s:[.17,.86,.18]},
  {p:[side*.35,.105,.61],s:[.19,.105,.24]},
  {p:[side*.36,.105,-.86],s:[.20,.105,.25]},
  {p:[side*.18,3.54,.49],s:[.095,.20,.13]}
 ])
];
const horsePoint=(p)=>[horse.u+p[0]*horse.scale,horse.v+p[2]*horse.scale];
const horseY=y=>base+horse.plinth+y*horse.scale;
function ellipsoidInterval(u,v,part,pad=0){
 const p=horsePoint(part.p),rx=part.s[0]*horse.scale+pad,rz=part.s[2]*horse.scale+pad;
 const d=((u-p[0])/rx)**2+((v-p[1])/rz)**2;
 if(d>1)return null;
 const dy=part.s[1]*horse.scale*Math.sqrt(1-d),cy=horseY(part.p[1]);
 return [cy-dy,cy+dy];
}
const overlap=(h,body,a,b)=>h<b+.035&&h+body>a-.035;
const rectHit=(u,v,cx,cz,w,d,pad=0)=>Math.abs(u-cx)<=w/2+pad&&Math.abs(v-cz)<=d/2+pad;
const inPlinth=(u,v,pad=0)=>rectHit(u,v,horse.u,horse.v,horse.width,horse.depth,pad);
function onSign(u,v,pad=0){return Math.abs(u)<=5.15+pad&&Math.abs(v-pfChangsSignCurve(u))<.14+pad;}
function onBrace(u,v,pad=0){return pfChangsCourt.sign.braceU.some(x=>Math.abs(u-x)<.08+pad&&v>=-.04-pad&&v<=pfChangsSignCurve(x)+pad);}
export function modernCourtObstacle(x,z,h=base,margin=0,body=1.64){
 const [u,v]=local(x,z),pad=Math.max(0,margin);
 if(Math.abs(u)>5.3+pad||v<-.2-pad||v>3.6+pad||h>base+5.7)return false;
 if(inPlinth(u,v,pad)&&overlap(h,body,base,base+horse.plinth))return true;
 const canopy=pfChangsCourt.doorCanopy;
 if(rectHit(u,v,canopy.u,canopy.v,canopy.width,canopy.depth,pad)&&overlap(h,body,base+canopy.bottom,base+canopy.top))return true;
 if(pfHorseEllipsoids.some(p=>{const span=ellipsoidInterval(u,v,p,pad);return span&&overlap(h,body,...span)}))return true;
 if(onSign(u,v,pad)&&overlap(h,body,base+3.55,base+5.55))return true;
 return onBrace(u,v,pad)&&overlap(h,body,base+3.8,base+4.9);
}
export function modernCourtSolidHeight(x,z){
 const [u,v]=local(x,z);
 if(Math.abs(u)>5.3||v<-.2||v>3.6)return undefined;
 let y;
 if(inPlinth(u,v))y=base+horse.plinth;
 const canopy=pfChangsCourt.doorCanopy;
 if(rectHit(u,v,canopy.u,canopy.v,canopy.width,canopy.depth))y=Math.max(y??-Infinity,base+canopy.top);
 for(const part of pfHorseEllipsoids){const span=ellipsoidInterval(u,v,part,.035);if(span)y=Math.max(y??-Infinity,span[1]);}
 if(onSign(u,v))y=Math.max(y??-Infinity,base+5.55);
 if(onBrace(u,v))y=Math.max(y??-Infinity,base+4.9);
 return y;
}
const tree=P([637,850]);
const treePoint=(u,v)=>[tree[0]+u/metre,tree[1]+v/metre];
const treeLocal=(x,z)=>[(x-tree[0])*metre,(z-tree[1])*metre];
export const modernChristmasLayers=Array.from({length:18},(_,i)=>({y:.82+i*.475,radius:3.00*Math.pow(1-i/18.7,.87),count:32-i}));
const gifts=[[-2.7,.75,.67,.64,.68],[-2.45,1.62,.78,.86,.73],[-1.74,2.35,.62,.55,.62],[1.83,2.44,.76,.72,.72],[2.62,1.78,.62,.93,.65],[3.15,2.60,.52,.57,.62],[2.75,-1.35,.72,.73,.68],[-2.67,-.85,.62,.61,.58]];
export const modernChristmasDisplay=Object.freeze({p:tree,point:treePoint,base,treeHeight:10.32,radius:3.05,gifts,
 sleigh:{u:2.98,v:.38,width:2.10,depth:1.06,height:1.28,yaw:Math.PI/2},
 visitorStop:{id:'modern-christmas-court',name:'Christmas in the northern Galleria court',p:P([616,895]),target:tree,level:0,height:base,finish:'modern',modern:true,outdoor:true,pitch:.30,fov:68},
 walkRoute:[P([536,859]),P([587,858]),P([611,883]),P([616,895])],
 footprint:rectangle(tree[0],tree[1],7.1/metre,7.1/metre)
});
export const modernChristmasCourt=modernChristmasDisplay.visitorStop;
export const modernNorthernCourt={...modernChristmasCourt,id:'modern-northern-court',name:'Northern Galleria court'};
function treeSpan(u,v,pad=0){
 const r=Math.hypot(u,v);let bottom=Infinity,top=-Infinity;
 if(r<.22+pad){bottom=0;top=9.58;}
 for(const layer of modernChristmasLayers)if(r<layer.radius+pad){bottom=Math.min(bottom,layer.y-.04);top=Math.max(top,layer.y+.61);}
 // The wire starburst reaches wider than the leader, but only near its top.
 if(r<.68+pad){bottom=Math.min(bottom,9.1);top=Math.max(top,10.32);}
 return top>bottom?[base+bottom,base+top]:null;
}
function wreathHit(x,z,h,margin,body){
 const [u,v]=local(x,z),du=u-horse.u,dv=v-(horse.v+.62);
 // The wreath is an upright ellipse on the horse's chest, not a floor obstacle.
 return Math.abs(dv)<.27+margin&&Math.abs(du)<.94+margin&&overlap(h,body,horseY(.70),horseY(3.12));
}
export function modernHolidayObstacle(x,z,h=base,margin=0,body=1.64){
 const pad=Math.max(0,margin);
 if(wreathHit(x,z,h,pad,body))return true;
 const [u,v]=treeLocal(x,z);
 if(Math.abs(u)>3.7+pad||Math.abs(v)>3.7+pad||h>base+10.4)return false;
 const span=treeSpan(u,v,pad);if(span&&overlap(h,body,...span))return true;
 if(gifts.some(([x,z,w,y,d])=>rectHit(u,v,x,z,w,d,pad)&&overlap(h,body,base,base+y+.13)))return true;
 const s=modernChristmasDisplay.sleigh;
 return rectHit(u,v,s.u,s.v,s.depth,s.width,pad)&&overlap(h,body,base,base+s.height);
}
export function modernHolidaySolidHeight(x,z){
 const [u,v]=treeLocal(x,z);let h;
 const span=treeSpan(u,v);if(span)h=span[1];
 for(const [x,z,w,y,d] of gifts)if(rectHit(u,v,x,z,w,d))h=Math.max(h??-Infinity,base+y+.13);
 const s=modernChristmasDisplay.sleigh;
 if(rectHit(u,v,s.u,s.v,s.depth,s.width))h=Math.max(h??-Infinity,base+s.height);
 const [pu,pv]=local(x,z);
 if(Math.abs(pu-horse.u)<.94&&Math.abs(pv-horse.v-.62)<.27)h=Math.max(h??-Infinity,horseY(3.12));
 return h;
}
