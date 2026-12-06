import {venturaPoint} from './road-grid.mjs';

export const cornerRadius=12;
export function roundedCorner(outline,i){
 const corner=outline[i],previous=outline[(i+outline.length-1)%outline.length],next=outline[(i+1)%outline.length];
 const unit=p=>{const x=p[0]-corner[0],z=p[1]-corner[1],length=Math.hypot(x,z);return [x/length,z/length]};
 const a=unit(previous),b=unit(next);
 return Array.from({length:9},(_,j)=>{
  const angle=j*Math.PI/16;
  return corner.map((v,k)=>v+cornerRadius*(a[k]*(1-Math.sin(angle))+b[k]*(1-Math.cos(angle))));
 });
}

// Arms cross the near curb lanes to put the far-side signals in front of the approaching drivers.
export const junctionMasts=[
 {base:[455,520],arm:[1,0],face:[0,1],street:'Ventura',go:false},
 {base:[547,618],arm:[-1,0],face:[0,-1],street:'Ventura',go:false},
 {base:[548,521],arm:[0,1],face:[-1,0],street:'Sepulveda',go:true},
 {base:[455,616],arm:[0,-1],face:[1,0],street:'Sepulveda',go:true},
].map(m=>({...m,point:venturaPoint(m.base)}));
export const guidepost=venturaPoint([548,730]);
export const armPoint=({point,arm},t)=>[point[0]+arm[0]*t,point[1]+(arm[1]+.06*arm[0])*t];
export const crossingLegs=[
 {acrossX:false,axis:448,from:529,to:609,striped:false},
 {acrossX:false,axis:554,from:529,to:609,striped:false},
 {acrossX:true,axis:514,from:463,to:539,striped:false},
 {acrossX:true,axis:624,from:463,to:539,striped:true},
];
export function junctionSolidHeight(x,z,groundOnly=false){
 if(x<449||x>555||z<506||z>737)return undefined;
 if(Math.hypot(x-guidepost[0],z-guidepost[1])<.85)return 4.75;
 if(!groundOnly&&Math.abs(x-guidepost[0])<5.4&&Math.abs(z-guidepost[1])<.8)return 4.75;
 for(const m of junctionMasts){
  const dx=x-m.point[0],dz=z-m.point[1];if(Math.hypot(dx,dz)<.9)return 6.5;
  if(groundOnly)continue;
  const [ax,az]=m.arm,run=dx*ax+dz*az,offset=dz*ax-dx*az-.06*dx*ax;
  if(run>=0&&run<=70&&Math.abs(offset)<1.6)return 6.3;
 }
}
