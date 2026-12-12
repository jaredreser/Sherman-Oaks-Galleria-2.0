import {venturaCenterZ} from './road-grid.mjs';

// South-Ventura frontage directly south of the hidden Optimus Prime truck.
// The local axes are metres: u to the visitor's right, v south through the entrance.
const scale=.31,slope=.06,c=1/Math.hypot(1,slope),s=slope*c;
const anchor=[1000,venturaCenterZ(1000)+40];
export function blockbusterPoint(u,v){return [anchor[0]-(c*u+s*v)/scale,anchor[1]+(c*v-s*u)/scale]}
export function blockbusterLocal(x,z){const dx=(x-anchor[0])*scale,dz=(z-anchor[1])*scale;return [-c*dx-s*dz,-s*dx+c*dz]}
const point=blockbusterPoint,local=blockbusterLocal;
const rectangle=([w,n,e,b])=>[[w,n],[e,n],[e,b],[w,b]].map(p=>point(...p));
const inRect=(u,v,[w,n,e,b],pad=0)=>u>=w-pad&&u<=e+pad&&v>=n-pad&&v<=b+pad;
const shell=[-5.8,4.1,5.8,20.5],lotLocal=[-6.45,0,6.45,21.5],doorHalf=1.17;
const lotOutline=rectangle(lotLocal),xs=lotOutline.map(p=>p[0]),zs=lotOutline.map(p=>p[1]);
const racks=[-2.75,2.75].map(u=>({u,v:12.2,width:.84,depth:7.6,height:1.60}));
const counter=[3.3,5.55,5.48,6.65],backShelf=[-5.55,19.84,5.55,20.32];
const ceiling=3.85,roof=4.50,hvac=[2.9,16.8,4.65,18.4],hvacTop=5.15;
const awning=[-5.87,2.85,5.87,4.28],awningLow=3.02,awningTop=3.57;
const sign={u:0,v:3.78,width:7.35,height:2.68,bottom:3.94,top:6.62,depth:.23};
const visitorStop={id:'blockbuster-video',name:'Blockbuster Video',directoryName:'Blockbuster Video · Ventura Boulevard',
 p:point(-1.6,-17.2),target:point(0,5.2),level:0,height:-.11,pitch:.13,fov:55,outdoor:true,regional:true};
const interiorStop={id:'inside-blockbuster-video',name:'Blockbuster Video · VHS aisles',directoryName:'Blockbuster Video · VHS aisles',
 p:point(0,7.0),target:point(-.35,18.7),level:0,height:0,pitch:.01,fov:65,outdoor:false,regional:true,shared:true};
export const blockbusterVideo=Object.freeze({id:visitorStop.id,name:visitorStop.name,point,local,anchor,shell,lotLocal,lotOutline,
 lot:[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)],buildingOutline:rectangle(shell),
 doorHalf,racks,counter,backShelf,ceiling,roof,hvac,hvacTop,awning,awningLow,awningTop,sign,visitorStop,interiorStop,
 sidewalkRoute:[point(-6.3,1.35),point(6.3,1.35)],
 walkRoute:[point(0,.20),point(0,2),point(0,5.1),point(0,8.0),point(0,13),point(0,18.6)],
 aisleRoute:[point(0,7.65),point(-4.35,7.65),point(-4.35,18.5),point(4.35,18.5),point(4.35,7.65),point(0,7.65)]});
const potential=(x,z,pad=0)=>inRect(x,z,blockbusterVideo.lot,pad/scale);
export function insideBlockbusterVideo(x,z,h=0){
 if(!potential(x,z)||h<-.25||h>=ceiling-.1)return false;
 return inRect(...local(x,z),[-5.65,4.1,5.65,20.35]);
}
function blocked(x,z,h,body,pad,vehicle=false){
 if(!potential(x,z,pad)||h<-.35)return false;
 const [u,v]=local(x,z),[w,n,e,b]=shell;
 if(inRect(u,v,awning,pad)&&h<awningTop&&h+body>awningLow)return true;
 if(!vehicle&&inRect(u,v,[-sign.width/2,sign.v-sign.depth,sign.width/2,sign.v+.03],pad)&&h<sign.top&&h+body>sign.bottom)return true;
 if(!inRect(u,v,shell,pad))return false;
 if(h<roof&&h+body>ceiling)return true;
 if(h>=roof)return !vehicle&&inRect(u,v,hvac,pad)&&h<hvacTop;
 if(u<=w+.13+pad||u>=e-.13-pad||v>=b-.13-pad)return true;
 if(v<=n+.14+pad&&Math.abs(u)>=doorHalf-pad)return true;
 if(v<n-.14-pad)return false;
 if(vehicle)return false;
 if(h<1.19&&inRect(u,v,counter,pad)||h<2.25&&inRect(u,v,backShelf,pad))return true;
 return racks.some(r=>h<r.height+.035&&Math.abs(u-r.u)<r.width/2+pad&&Math.abs(v-r.v)<r.depth/2+pad);
}
export const blockbusterGroundBlocked=(x,z,h=0,margin=.14)=>blocked(x,z,h,1.64,margin);
export const blockbusterVehicleBlocked=(x,z,h=0,body=1.55)=>blocked(x,z,h,body,.04,true);
export function blockbusterHeight(x,z,previous=0){
 if(!potential(x,z)||!inRect(...local(x,z),lotLocal))return undefined;
 return Math.abs(previous)>.34||blockbusterGroundBlocked(x,z,previous)?null:0;
}
export function blockbusterFlightHeight(x,z,{vehicle=false}={}){
 if(!potential(x,z))return undefined;
 const [u,v]=local(x,z);
 if(vehicle)return inRect(u,v,shell)?roof:inRect(u,v,awning)?awningTop:undefined;
 if(inRect(u,v,[-sign.width/2,sign.v-sign.depth,sign.width/2,sign.v+.03]))return sign.top;
 if(inRect(u,v,hvac))return hvacTop;
 if(inRect(u,v,shell))return roof;
 if(inRect(u,v,awning))return awningTop;
 return undefined;
}
