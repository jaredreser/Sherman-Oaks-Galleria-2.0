// Preserve the complete compact airport layout and translate it into the
// western parcel at Costco's latitude. Horizontal coordinates use the tracing
// grid (0.31 m/unit); heights and aircraft dimensions remain in metres.
const M=.31,freeze=Object.freeze;
export const airportOffset=freeze([-2055,-535]);
export const airportPoint=(x,z)=>[x+airportOffset[0],z+airportOffset[1]];
const rect=([w,n,e,s])=>freeze([[w,n],[e,n],[e,s],[w,s]].map(freeze));
const inside=(x,z,[w,n,e,s],m=0)=>x>=w-m&&x<=e+m&&z>=n-m&&z<=s+m;
const bounds=freeze([675,-1480,1435,-930]);
const collisionBounds=freeze([650,-1480,1445,-930]),noSolids=freeze([]);
const runway=freeze({bounds:freeze([1100-11/M,-1435,1100+11/M,-1005]),center:1100,north:-1435,south:-1005,width:22});
const apron=freeze([817,-1440,1028,-969]),taxiway=freeze([976,-1440,1018,-1000]);
const access=freeze([[501,-1030],[625,-1030],[680,-1030],[750,-1030],[825,-1015],[965,-1015],[997,-1070],[1100,-1070],[1100,-1395]].map(freeze));
const accessOutline=freeze([[539,-1043],[750,-1043],[800,-1028],[838,-1028],[838,-1002],[800,-1002],[750,-1017],[539,-1017]].map(freeze));
// A separate paved taxi route passes north of the occupied helicopter pad.
const driveRoute=freeze([[501,-1030],[625,-1030],[730,-1030],[780,-1070],[997,-1070],[1100,-1070],[1100,-1395]].map(freeze));
const taxiAccessOutline=freeze([[731,-1037],[772,-1083],[976,-1083],[976,-1057],[783,-1057],[750,-1020]].map(freeze));
const airwolfPad=freeze([825,-1015]),helipadRadius=12;
const hangars=freeze([
 freeze({id:'hangar-one',name:'HANGAR 1',bounds:freeze([710,-1440,792,-1368]),height:6.8,ridge:8.0}),
 freeze({id:'hangar-two',name:'HANGAR 2',bounds:freeze([710,-1285,792,-1213]),height:6.8,ridge:8.0})
]);
const terminal=freeze({bounds:freeze([706,-1152,776,-1104]),height:3.65,canopy:freeze([715,-1104,769,-1098]),canopyBottom:2.95,canopyTop:3.17});
const tower=freeze({base:freeze([691,-1150,710,-1131]),stemHeight:8.8,cabin:freeze([686,-1155,715,-1126]),cabinBottom:8.8,cabinTop:11.45,roof:freeze([683,-1158,718,-1123]),roofTop:11.64});
const windsock=freeze({p:freeze([1250,-1025]),height:7.6,radius:.09,baseRadius:.28,direction:freeze([1,0]),length:2.8});
const entranceSign=freeze({bounds:freeze([658,-1068,708,-1065]),bottom:1.35,top:3.05,posts:freeze([[667,-1066.5],[699,-1066.5]].map(freeze))});
export const airportPlanePoint=(plane,u,v)=>{const c=Math.cos(plane.yaw),s=Math.sin(plane.yaw);return [plane.p[0]+(c*u+s*v)/M,plane.p[1]+(-s*u+c*v)/M]};
export const airportPlaneLocal=(plane,x,z)=>{const dx=(x-plane.p[0])*M,dz=(z-plane.p[1])*M,c=Math.cos(plane.yaw),s=Math.sin(plane.yaw);return [c*dx-s*dz,s*dx+c*dz]};
// Bounding solids match the deliberately simple fixed-aircraft pieces. Their
// thin wings and tailplanes block only when the visitor's body overlaps them.
const plane=(id,p,yaw,twin=false)=>freeze({id,p:freeze(p),yaw,twin,name:twin?'Valley twin-engine propeller plane':'Blue-and-white light aircraft',
 fuselage:freeze({w:twin?.85:.72,n:twin?-4.4:-3.65,s:twin?4.15:3.45,bottom:.88,top:twin?2.65:2.50}),
 wing:freeze({w:twin?6.15:5.55,n:twin?-.45:-.95,s:twin?1.0:.45,bottom:twin?1.55:2.52,top:twin?1.78:2.72}),
 tail:freeze({w:twin?2.35:2.1,n:twin?2.85:2.50,s:twin?3.85:3.30,bottom:twin?1.91:1.78,top:twin?2.10:1.96}),
 fin:freeze({w:.09,n:twin?2.60:2.35,s:twin?3.80:3.25,bottom:1.78,top:twin?4.0:3.55})});
const planes=freeze([plane('airport-light-plane',[929,-1180],-Math.PI/2),plane('airport-twin-plane',[929,-1350],-Math.PI/2,true)]);
const lights=freeze([runway.bounds[0]-3,runway.bounds[2]+3].flatMap(x=>Array.from({length:10},(_,i)=>freeze([x,runway.north+12+i*(runway.south-runway.north-24)/9]))));
const visitorStop=freeze({id:'van-nuys-airport',name:'Van Nuys Airport',directoryName:'Van Nuys Airport · runway and Airwolf',p:freeze([1170,-988]),target:freeze([845,-1230]),height:0,level:0,pitch:.035,fov:72,outdoor:true,regional:true,shared:true});
const runwayStop=freeze({id:'airport-runway',name:'Van Nuys Airport · runway',p:freeze([1060,-989]),target:freeze([1100,-1390]),height:0,level:0,pitch:.035,fov:62,outdoor:true,regional:true,shared:true});
export const airportLocalLayout=freeze({id:'van-nuys-airport',name:'Van Nuys Airport',bounds,collisionBounds,outline:rect(bounds),runway,runwayOutline:rect(runway.bounds),apron,apronOutline:rect(apron),taxiway,access,accessOutline,driveRoute,taxiAccessOutline,airwolfPad,helipadRadius,hangars,terminal,tower,windsock,entranceSign,planes,lights,visitorStop,runwayStop,
 discovery:freeze({p:freeze([884,-1040]),height:0,radius:130}),stops:freeze([visitorStop,runwayStop]),buildings:freeze([...hangars.map(h=>({...h,outline:rect(h.bounds)})),{id:'airport-terminal',...terminal,outline:rect(terminal.bounds)},{id:'airport-control-tower',bounds:tower.roof,outline:rect(tower.roof),height:tower.roofTop}]),buildingOutlines:freeze([...hangars.map(b=>rect(b.bounds)),rect(terminal.bounds),rect(tower.roof)]),
 planeFootprints:freeze(planes.map(p=>rect([-p.wing.w,p.fuselage.n,p.wing.w,p.fuselage.s]).map(a=>airportPlanePoint(p,...a))))});
const worldPoint=p=>freeze(airportPoint(...p)),worldPoints=ps=>freeze(ps.map(worldPoint));
const worldBounds=([w,n,e,s])=>freeze([...airportPoint(w,n),...airportPoint(e,s)]);
const worldStop=s=>freeze({...s,p:worldPoint(s.p),target:worldPoint(s.target)});
const worldVisitorStop=worldStop(visitorStop),worldRunwayStop=worldStop(runwayStop);
export const vanNuysAirport=freeze({...airportLocalLayout,offset:airportOffset,
 bounds:worldBounds(bounds),collisionBounds:worldBounds(collisionBounds),outline:worldPoints(airportLocalLayout.outline),
 runway:freeze({...runway,bounds:worldBounds(runway.bounds),center:runway.center+airportOffset[0],north:runway.north+airportOffset[1],south:runway.south+airportOffset[1]}),
 runwayOutline:worldPoints(airportLocalLayout.runwayOutline),apron:worldBounds(apron),apronOutline:worldPoints(airportLocalLayout.apronOutline),taxiway:worldBounds(taxiway),
 access:worldPoints(access),accessOutline:worldPoints(accessOutline),driveRoute:worldPoints(driveRoute),taxiAccessOutline:worldPoints(taxiAccessOutline),airwolfPad:worldPoint(airwolfPad),
 hangars:freeze(hangars.map(h=>freeze({...h,bounds:worldBounds(h.bounds)}))),
 terminal:freeze({...terminal,bounds:worldBounds(terminal.bounds),canopy:worldBounds(terminal.canopy)}),
 tower:freeze({...tower,base:worldBounds(tower.base),cabin:worldBounds(tower.cabin),roof:worldBounds(tower.roof)}),
 windsock:freeze({...windsock,p:worldPoint(windsock.p)}),entranceSign:freeze({...entranceSign,bounds:worldBounds(entranceSign.bounds),posts:worldPoints(entranceSign.posts)}),
 planes:freeze(planes.map(p=>freeze({...p,p:worldPoint(p.p)}))),lights:worldPoints(lights),visitorStop:worldVisitorStop,runwayStop:worldRunwayStop,
 discovery:freeze({...airportLocalLayout.discovery,p:worldPoint(airportLocalLayout.discovery.p)}),stops:freeze([worldVisitorStop,worldRunwayStop]),
 buildings:freeze(airportLocalLayout.buildings.map(b=>freeze({...b,bounds:worldBounds(b.bounds),outline:worldPoints(b.outline),...(b.canopy?{canopy:worldBounds(b.canopy)}:{})}))),
 buildingOutlines:freeze(airportLocalLayout.buildingOutlines.map(worldPoints)),planeFootprints:freeze(airportLocalLayout.planeFootprints.map(worldPoints))});
export const airportStops=vanNuysAirport.stops;
const overlaps=(h,height,bottom,top)=>h<top&&h+height>bottom;
export function airportSolidsAt(x,z,{vehicle=false}={}){
 x-=airportOffset[0];z-=airportOffset[1];
 // Most walking and vehicle probes are elsewhere in the Valley. Return one
 // immutable empty value before allocating or transforming aircraft points.
 if(!inside(x,z,collisionBounds))return noSolids;
 const result=[],solid=(bottom,top)=>result.push([bottom,top]);
 for(const hangar of hangars)if(inside(x,z,hangar.bounds,.2/M)){
  const [,n,,s]=hangar.bounds,t=Math.abs(z-(n+s)/2)/((s-n)/2);
  solid(0,hangar.height+(hangar.ridge-hangar.height)*(1-Math.min(1,t))+.06);
 }
 if(inside(x,z,terminal.bounds,.20/M))solid(0,terminal.height+.16);
 if(inside(x,z,terminal.canopy))solid(terminal.canopyBottom,terminal.canopyTop);
 if(inside(x,z,tower.base))solid(0,tower.stemHeight);
 if(inside(x,z,tower.cabin,.045/M))solid(tower.cabinBottom,tower.cabinTop);
 if(inside(x,z,tower.roof))solid(tower.cabinTop,tower.roofTop);
 if(!vehicle){
 if(inside(x,z,entranceSign.bounds,.04/M))solid(entranceSign.bottom,entranceSign.top);
 for(const p of entranceSign.posts)if(Math.hypot(x-p[0],z-p[1])*M<.09)solid(0,entranceSign.bottom+.02);
 const sock=Math.hypot(x-windsock.p[0],z-windsock.p[1])*M;
 if(sock<windsock.baseRadius)solid(0,.16);
 if(sock<windsock.radius+.025)solid(0,windsock.height);
 const su=(x-windsock.p[0])*M,sv=(z-windsock.p[1])*M;
 if(su>=-.05&&su<=windsock.length+.05&&Math.abs(sv)<.34)solid(windsock.height-.45,windsock.height+.35);
 for(const p of lights)if(Math.hypot(x-p[0],z-p[1])*M<.12)solid(0,.18);
 }
 for(const p of planes){
  const [u,v]=airportPlaneLocal(p,x,z);
  for(const part of [p.fuselage,p.wing,p.tail,p.fin])if(Math.abs(u)<part.w+.035&&v>part.n-.035&&v<part.s+.035)solid(part.bottom,part.top+.01);
  // Tricycle landing gear, propeller disks and twin-engine nacelles.
  for(const [a,b] of [[-1.08,1.13],[1.08,1.13],[0,p.twin?-3.05:-2.45]])if(Math.abs(u-a)<(a===0?.16:.41)&&Math.abs(v-b)<.32)solid(0,1.22);
  if(p.twin)for(const u0 of [-2.05,2.05]){
   if(Math.abs(u-u0)<.42&&v>-1.90&&v<.90)solid(1.26,2.20);
   if(Math.abs(u-u0)<.10&&Math.abs(v+1.98)<.12)solid(.48,2.98);
  }else if(Math.abs(u)<.10&&Math.abs(v+3.84)<.12)solid(.52,2.78);
 }
 return result;
}
export function airportGroundBlocked(x,z,h=0,bodyHeight=1.64,vehicle=false){return airportSolidsAt(x,z,{vehicle}).some(([a,b])=>overlaps(h,bodyHeight,a,b))}
export function airportFlightHeight(x,z,{vehicle=false}={}){const solids=airportSolidsAt(x,z,{vehicle});return solids.length?Math.max(...solids.map(s=>s[1])):undefined}
export function airportCeiling(x,z,h=0,{vehicle=false}={}){return Math.min(Infinity,...airportSolidsAt(x,z,{vehicle}).filter(([,b])=>b>h+.05).map(([a])=>a))}
