// A small, walk-in reconstruction inside the existing traced Tower footprint.
// Its doorway faces the fountain. The basement ramp is much farther north.
import {tracedModernBuildings} from './modern-footprints.mjs';
const source=tracedModernBuildings.find(b=>b.id==='tower-records');
const north=394,scale=.31;
function southOf(poly,z){
 const out=[];
 for(let i=0;i<poly.length;i++){
  const a=poly[(i+poly.length-1)%poly.length],b=poly[i],ai=a[1]>=z,bi=b[1]>=z;
  if(ai!==bi){const t=(z-a[1])/(b[1]-a[1]);out.push([a[0]+(b[0]-a[0])*t,z])}
  if(bi)out.push(b);
 }
 return out;
}
const poly=southOf(source.poly,north),door={x:402.36,z:452.7335,width:2.64,height:2.92};
const halfDoor=door.width/(2*scale);
export const towerDoorContains=(x,z,pad=0)=>Math.abs(x-door.x)<=halfDoor-pad/scale&&Math.abs(z-door.z)<1.3+pad/scale;
export function towerDoorSpans(a,b){
 if(Math.abs(a[1]-door.z)>.0001||Math.abs(b[1]-door.z)>.0001)return [[a,b]];
 const dx=b[0]-a[0],cuts=[0,1];
 for(const x of [door.x-halfDoor,door.x+halfDoor]){const t=(x-a[0])/dx;if(t>0&&t<1)cuts.push(t)}
 cuts.sort((x,y)=>x-y);const result=[];
 for(let i=1;i<cuts.length;i++){
  const x=a[0]+dx*(cuts[i]+cuts[i-1])/2;
  if(Math.abs(x-door.x)<halfDoor-.00001)continue;
  result.push([[a[0]+dx*cuts[i-1],a[1]],[a[0]+dx*cuts[i],a[1]]]);
 }
 return result;
}
const fixture=(id,p,w,d,h,label)=>({id,p,width:w,depth:d,height:h,label,
 bounds:[p[0]-w/(2*scale),p[1]-d/(2*scale),p[0]+w/(2*scale),p[1]+d/(2*scale)]});
export const towerRecordsInterior={
 id:'tower-records-interior',poly,floor:1.2,ceiling:5.45,door,
 walls:poly.flatMap((a,i)=>towerDoorSpans(a,poly[(i+1)%poly.length])),
 fixtures:[
  fixture('rock',[389,411],3.0,1.12,1.02,'ROCK / POP'),
  fixture('hip-hop',[414,411],3.0,1.12,1.02,'HIP-HOP / R&B'),
  fixture('new-releases',[394,430],2.40,1.12,1.02,'NEW RELEASES'),
  fixture('staff-picks',[414,430],2.40,1.12,1.02,'STAFF PICKS'),
  fixture('checkout',[383,398],3.85,1.10,1.12,'CHECKOUT'),
  fixture('media-wall',[424.8,410],.58,5.8,2.55,'MOVIES / BOOKS')
 ],
 bookmark:{id:'modern-tower-records-interior',name:'Inside Tower Records',p:[402.36,445],target:[402.36,402],
  level:0,height:1.2,finish:'modern',modern:true,outdoor:false,pitch:.01,fov:74}
};
function contains(x,z,points){
 let inside=false;
 for(let i=0,j=points.length-1;i<points.length;j=i++){
  const a=points[j],b=points[i];
  if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])inside=!inside;
 }
 return inside;
}
export const insideTowerRecords=(x,z,y=1.2)=>y>=towerRecordsInterior.floor-.25&&y<towerRecordsInterior.ceiling-.1&&contains(x,z,poly);
