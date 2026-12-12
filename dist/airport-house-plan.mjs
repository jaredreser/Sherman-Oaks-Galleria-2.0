import {collisionParts} from './vehicle-scenery-policy.mjs';
// Photo-based bungalow and detached back house east of the airport. The
// supplied photos guide the architecture, not an exact geographic address.
// Local u is east and v is south, in metres; the shared world grid is .31 m.
const M=.31,F=Object.freeze,point=p=>F([...p]),bounds=b=>F([...b]);
const origin=point([-459,-1960]);
export const airportHousePoint=(u,v)=>[origin[0]+u/M,origin[1]+v/M];
export const airportHouseLocal=(x,z)=>[(x-origin[0])*M,(z-origin[1])*M];
const localBounds=([w,n,e,s])=>bounds([...airportHousePoint(w,n),...airportHousePoint(e,s)]);
const outline=b=>F([[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]].map(point));
const localPath=ps=>F(ps.map(p=>point(airportHousePoint(...p))));
const inside=(x,z,b,m=0)=>x>=b[0]-m&&x<=b[2]+m&&z>=b[1]-m&&z<=b[3]+m;
const roof=(id,b,axis,eave,top)=>F({id,bounds:localBounds(b),axis,eave,top,thickness:.12});
const roofs=F([
 roof('main-gray-gable',[-.48,-6.9,8.88,6.88],'z',2.79,4.24),
 roof('west-projecting-gable',[-1.65,1.9,3.8,6.8],'x',2.62,3.86),
 roof('back-house-gray-gable',[14.6,4.7,25.7,10.3],'x',2.60,3.40)
]);
export function airportHouseRoofPlaneHeight(r,x,z){
 const [w,n,e,s]=r.bounds,half=r.axis==='z'?(e-w)/2:(s-n)/2;
 const inset=r.axis==='z'?Math.min(x-w,e-x):Math.min(z-n,s-z);
 return r.eave+(r.top-r.eave)*Math.max(0,Math.min(1,inset/half));
}
// All top faces are wound upward, with a matching sloped underside.
export function airportHouseRoofFaces(r){
 const [w,n,e,s]=r.bounds,h=r.eave,t=r.top;
 if(r.axis==='z'){const x=(w+e)/2;return [[[w,h,n],[w,h,s],[x,t,s],[x,t,n]],[[x,t,n],[x,t,s],[e,h,s],[e,h,n]]];}
 const z=(n+s)/2;return [[[w,h,n],[w,t,z],[e,t,z],[e,h,n]],[[w,t,z],[w,h,s],[e,h,s],[e,t,z]]];
}
const wall=(id,b,roofIndex)=>F({id,bounds:localBounds(b),base:.14,roof:roofs[roofIndex]});
const walls=F([
 wall('main-bungalow',[.85,-6.4,8.4,6.4],0),
 wall('north-picture-window-wing',[0,-6.4,2.2,-1.2],0),
 wall('south-front-gable',[-1.15,2.25,3.8,6.4],1),
 wall('detached-back-house',[15,5.1,25.3,9.9],2)
]);
const solid=(id,b,base,top,finish)=>F({id,bounds:localBounds(b),base,top,finish});
const fixtures=F([
 solid('main-foundation',[.85,-6.4,8.4,6.4],-.03,.14,'foundation'),
 solid('north-wing-foundation',[0,-6.4,2.2,-1.2],-.03,.14,'foundation'),
 solid('front-gable-foundation',[-1.15,2.25,3.8,6.4],-.03,.14,'foundation'),
 solid('back-house-foundation',[15,5.1,25.3,9.9],-.03,.14,'foundation'),
 solid('entry-step',[-.55,-.85,-.20,1.45],0,.07,'concrete'),
 solid('entry-porch',[-.20,-1.0,.85,1.6],0,.14,'concrete'),
 solid('brick-chimney',[1.5,-5.9,2.35,-5.05],2.75,5.0,'brick'),
 solid('chimney-cap',[1.43,-5.97,2.42,-4.98],5.0,5.12,'cap'),
 solid('north-boundary-fence',[-10.15,-14.85,28.15,-14.75],0,1.45,'wood'),
 solid('east-boundary-fence',[28.10,-14.85,28.20,12.0],0,1.6,'wood'),
 solid('south-boundary-fence',[-3,11.95,28.20,12.05],0,1.5,'wood'),
 solid('north-side-garden-fence',[-9.7,-7.9,0,-7.8],0,1.25,'wood')
]);
const trees=F([3.8,8.2,12.5,17.2,21.7,26.1].map((u,i)=>F({id:'south-cypress-'+i,p:point(airportHousePoint(u,11.15)),radius:.13,base:0,stemHeight:3.7,height:5.0+(i%3)*.32,crown:.77,style:'cypress'})));
const mainOutline=localPath([[0,-6.4],[8.4,-6.4],[8.4,6.4],[-1.15,6.4],[-1.15,2.25],[.85,2.25],[.85,-1.2],[0,-1.2]]);
const buildings=F([
 F({id:'airport-house',name:'Airport neighborhood house',bounds:localBounds([-1.15,-6.4,8.4,6.4]),outline:mainOutline,floors:1}),
 F({id:'airport-back-house',name:'Airport back house',bounds:localBounds([15,5.1,25.3,9.9]),outline:outline(localBounds([15,5.1,25.3,9.9])),floors:1})
]);
const driveway=F({bounds:bounds([-498,...airportHousePoint(0,7.15).slice(1),...airportHousePoint(15,10.85)]),height:.012});
const driveOutline=outline(driveway.bounds);
const walk=F({bounds:bounds([-498,...airportHousePoint(0,-.38).slice(1),...airportHousePoint(-.55,1.12)]),height:.012});
const court=F({bounds:localBounds([8.4,3.2,15,10.85]),height:.012});
const surfaces=F([F({...driveway,outline:driveOutline}),F({...walk,outline:outline(walk.bounds)}),F({...court,outline:outline(court.bounds)})]);
const hedges=F([
 F({bounds:localBounds([-9.8,-6.9,-9.15,-.75]),height:.62}),
 F({bounds:localBounds([-9.8,1.5,-9.15,6.7]),height:.62}),
 F({bounds:localBounds([-7.8,6.1,-2.4,6.65]),height:.58}),
 F({bounds:localBounds([9.4,-12.8,26.7,-12.15]),height:.70})
]);
export const airportHouse=F({
 id:'airport-house',name:'Airport neighborhood house',facing:'west',origin,bounds:bounds([-492,-2010,-365,-1918]),
 building:buildings[0].bounds,outline:mainOutline,buildings,walls,roofs,fixtures,trees,hedges,surfaces,
 driveway:F({...driveway,outline:driveOutline}),walk:F({...walk,outline:outline(walk.bounds)}),courtyard:F({...court,outline:outline(court.bounds)}),roofTop:5.12,
 lawns:F([localBounds([-10,-12.0,-.6,-1.8]),localBounds([-8.8,1.55,-2.0,6.7]),localBounds([8.9,-12.0,27.4,2.8])]),
 visitorStop:F({id:'airport-house',name:'Airport neighborhood house',directoryName:'Airport neighborhood house',p:point([-531,-1960]),target:point(airportHousePoint(2,.25)),height:0,level:0,pitch:.045,fov:58,outdoor:true,regional:true,shared:true,description:'The gray-green bungalow facing west just east of Van Nuys Airport, with a separate gray-roofed back house.'}),
 discovery:F({p:point(airportHousePoint(-.35,.35)),height:.07}),
 walkRoute:localPath([[-18.6,.35],[-12.1,.35],[-7,.35],[-2,.35],[-.4,.35],[.35,.35]]),
 driveRoute:localPath([[-18.6,9],[-12.1,9],[-4,9],[5,9],[11.6,9]]),
 gardenRoute:localPath([[-6,.35],[-3,.35],[-3,8.1],[12,8.1],[12,-10]]),
});
export const airportHouseReservedAt=(x,z,margin=0)=>inside(x,z,airportHouse.bounds,margin)||surfaces.some(p=>inside(x,z,p.bounds,margin));
export function airportHouseGroundHeight(x,z){
 if(surfaces.some(p=>inside(x,z,p.bounds)))return .012;
 return inside(x,z,airportHouse.bounds)?0:undefined;
}
function partsAt(x,z,margin=0,vehicle=false){
 const result=[],m=margin/M;
 for(const w of walls)if(inside(x,z,w.bounds,m)){
  const px=Math.max(w.bounds[0],Math.min(w.bounds[2],x)),pz=Math.max(w.bounds[1],Math.min(w.bounds[3],z));
  result.push([w.base,airportHouseRoofPlaneHeight(w.roof,px,pz)-w.roof.thickness]);
 }
 for(const p of collisionParts(fixtures,vehicle))if(inside(x,z,p.bounds,m))result.push([p.base,p.top]);
 for(const r of roofs)if(inside(x,z,r.bounds)){const top=airportHouseRoofPlaneHeight(r,x,z);result.push([top-r.thickness,top]);}
 return result;
}
export const airportHouseTreeBlocked=(x,z,y=0,bodyHeight=1.64,margin=.12)=>trees.some(t=>Math.hypot(x-t.p[0],z-t.p[1])*M<t.radius+margin&&y<t.stemHeight&&y+bodyHeight>t.base);
export function airportHouseGroundBlocked(x,z,y=0,bodyHeight=1.64,margin=.12,vehicle=false){
 return airportHouseReservedAt(x,z,margin/M)&&(partsAt(x,z,margin,vehicle).some(([base,top])=>y<top-.035&&y+bodyHeight>base+.015)||!vehicle&&airportHouseTreeBlocked(x,z,y,bodyHeight,margin));
}
export function airportHouseHeight(x,z,previous,{vehicle=false,bodyHeight=1.64,margin=.12,step=.34}={}){
 if(!airportHouseReservedAt(x,z,margin/M)||!Number.isFinite(previous))return undefined;
 const candidates=[airportHouseGroundHeight(x,z),...partsAt(x,z,margin,vehicle).map(p=>p[1])].filter(h=>Number.isFinite(h)&&Math.abs(previous-h)<=step).sort((a,b)=>b-a);
 for(const top of candidates)if(!airportHouseGroundBlocked(x,z,top,bodyHeight,margin,vehicle))return top;
 return airportHouseGroundBlocked(x,z,previous,bodyHeight,margin,vehicle)?null:undefined;
}
export function airportHouseRoofHeight(x,z){
 let height;
 for(const r of roofs)if(inside(x,z,r.bounds))height=Math.max(height??-Infinity,airportHouseRoofPlaneHeight(r,x,z));
 for(const f of fixtures)if(f.id.includes('chimney')&&inside(x,z,f.bounds))height=Math.max(height??-Infinity,f.top);
 return height;
}
export function airportHouseFlightHeight(x,z,{ignoreTrees=false,vehicle=false}={}){
 if(!airportHouseReservedAt(x,z))return undefined;
 let top=Math.max(airportHouseGroundHeight(x,z)??0,...partsAt(x,z,0,vehicle).map(p=>p[1]));
 if(!ignoreTrees&&!vehicle)for(const t of trees)if(Math.hypot(x-t.p[0],z-t.p[1])*M<t.radius)top=Math.max(top,t.stemHeight);
 return top;
}
export function airportHouseCeiling(x,z,floor=0,{vehicle=false}={}){return !airportHouseReservedAt(x,z)?Infinity:Math.min(Infinity,...partsAt(x,z,0,vehicle).filter(([,top])=>top>floor+.05).map(([base])=>base));}
