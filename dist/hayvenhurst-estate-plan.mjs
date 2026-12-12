import {hayvenhurstX as streetX} from './road-grid.mjs';
// Hayvenhurst is a photo-inspired interpretation of the Jackson family home.
// The City of Los Angeles dates the Tudor reconstruction to 1983. Its parcel
// is compressed toward Sepulveda for the game, not a surveyed site plan.
// https://planning.lacity.gov/odocument/be29d7f6-c3f4-4ff5-91dc-151b2ba7d827/HPOZ_Newsletter_October_2013.pdf
const M=.31;
const inRect=(x,z,[w,n,e,s])=>x>=w&&x<=e&&z>=n&&z<=s;
// X offsets increase eastward from the avenue. Z uses the district grid.
export const estatePoint=(east,z)=>[streetX(east),z];
export const estateBounds=(west,north,east,south)=>[streetX(west),north,streetX(east),south];
export const hayvenhurstRect=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];
export function insideHayvenhurstOutline(x,z,points){
 let odd=false;
 for(let i=0,j=points.length-1;i<points.length;j=i++){
  const [ax,az]=points[i],[bx,bz]=points[j];
  if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)odd=!odd;
 }
 return odd;
}
const main=estateBounds(-322,820,-278,950),northWing=estateBounds(-278,820,-234,852),southWing=estateBounds(-278,920,-234,975);
const outline=[estatePoint(-322,820),estatePoint(-234,820),estatePoint(-234,852),estatePoint(-278,852),estatePoint(-278,920),estatePoint(-234,920),estatePoint(-234,975),estatePoint(-278,975),estatePoint(-278,950),estatePoint(-322,950)];
const gallery={bounds:estateBounds(-259,935,-234,967),ceiling:3.30,backX:streetX(-259),openX:streetX(-234),
 display:{backX:streetX(-258.8),centerZ:951,width:8.4},plinth:estateBounds(-258.8,937.45,-256.38,964.55)};
const roofs=[
 {bounds:estateBounds(-324,818,-276,952),axis:'z',eave:6.80,ridge:10.70},
 {bounds:estateBounds(-280,818,-232,854),axis:'x',eave:6.80,ridge:9.90},
 {bounds:estateBounds(-280,918,-232,977),axis:'x',eave:6.80,ridge:10.40},
 {bounds:estateBounds(-296,879,-270,903),axis:'x',eave:6.80,ridge:9.45}
];
const turrets=[
 {id:'grand-turret',p:estatePoint(-273,916),radius:10,bottom:0,eave:9.10,peak:13.40},
 {id:'entry-turret',p:estatePoint(-277,865),radius:5.8,bottom:0,eave:7.10,peak:10.50},
 {id:'clock-turret',p:estatePoint(-254,854),radius:5.8,bottom:5.20,eave:9.00,peak:12.50,clock:true}
];
// Two broad openings keep the green strip behind the mansion connected in
// both directions. The rear wall, house and remaining boundaries stay solid.
const rearPassage=Object.freeze({
 centerX:streetX(-366),west:streetX(-388),east:streetX(-344),north:765,south:1111,
 route:Object.freeze([[streetX(0),725],[streetX(-366),725],[streetX(-366),1185],[streetX(0),1185]].map(Object.freeze))
});
const fences=[
 {a:estatePoint(-396,765),b:estatePoint(-396,1111),height:1.65},
 {a:estatePoint(-396,765),b:[rearPassage.west,765],height:1.65},
 {a:[rearPassage.east,765],b:estatePoint(-47,765),height:1.65},
 {a:estatePoint(-396,1111),b:[rearPassage.west,1111],height:1.65},
 {a:[rearPassage.east,1111],b:estatePoint(-47,1111),height:1.65},
 {a:estatePoint(-47,765),b:estatePoint(-47,875),height:1.85,iron:true},
 {a:estatePoint(-47,915),b:estatePoint(-47,1111),height:1.85,iron:true}
];
const gatePosts=[estatePoint(-44,875),estatePoint(-44,915)];
export const hayvenhurstEstate=Object.freeze({
 id:'hayvenhurst-estate',name:'Jackson family Hayvenhurst estate',
 lot:estateBounds(-400,760,-44,1115),bounds:estateBounds(-322,820,-234,975),outline,main,northWing,southWing,
 gallery,roofs,turrets,fences,gatePosts,rearPassage,wallTop:6.80,roofTop:13.45,
 gate:{p:estatePoint(-44,895),north:875,south:915},
 driveway:[estatePoint(-22,875),estatePoint(-80,875),estatePoint(-126,863),estatePoint(-228,863),estatePoint(-228,1010),estatePoint(-101,1010),estatePoint(-81,915),estatePoint(-22,915)],
 courtyard:estateBounds(-234,853,-107,1010),fountain:{p:estatePoint(-207,895),radius:4.0,rimHeight:.54,top:3.65},
 chimneys:[{bounds:estateBounds(-317,836,-311,842),top:12.3},{bounds:estateBounds(-264,925,-258,931),top:12.1}],
 oriel:{p:estatePoint(-273,891),radius:6.9,bottom:3.30,top:6.80},
 awning:{bounds:estateBounds(-234,934,-224,968),bottom:3.34,top:4.15},
 discovery:{id:'hayvenhurst-memorabilia',name:'Michael Jackson memorabilia',p:estatePoint(-241,951),target:estatePoint(-258,951),height:0}
});
function nearLine(x,z,{a,b},margin=.19/M){
 const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));
 return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)<=margin;
}
const distance=(x,z,p)=>Math.hypot(x-p[0],z-p[1])*M;
export function insideHayvenhurstGallery(x,z){
 return x>gallery.bounds[0]+.7&&x<=gallery.openX+.3&&z>gallery.bounds[1]+.6&&z<gallery.bounds[3]-.6;
}
function solidBuilding(x,z){
 if(insideHayvenhurstOutline(x,z,outline)&&!insideHayvenhurstGallery(x,z))return true;
 return turrets.some(t=>t.bottom<.1&&Math.hypot(x-t.p[0],z-t.p[1])<=t.radius);
}
export function hayvenhurstFixtureBlocked(x,z){
 const f=hayvenhurstEstate.fountain;
 return fences.some(f=>nearLine(x,z,f))||gatePosts.some(p=>distance(x,z,p)<.68)||
  distance(x,z,f.p)<f.radius+.12||inRect(x,z,gallery.plinth);
}
export function hayvenhurstSurfaceHeight(x,z,previous=0,{vehicleHeight=0,vehicle=false}={}){
 const [w,n,e,s]=hayvenhurstEstate.lot;
 // Gate pillars straddle the parcel edge; their visible eastern halves remain
 // solid without extending the parcel support onto Hayvenhurst's roadway.
 if(!inRect(x,z,[w,n,e+3,s]))return undefined;
 if(x>e)return !vehicle&&gatePosts.some(p=>distance(x,z,p)<.68)?null:undefined;
 if(!Number.isFinite(previous)||Math.abs(previous)>.34)return null;
 if(solidBuilding(x,z)||!vehicle&&hayvenhurstFixtureBlocked(x,z))return null;
 if(insideHayvenhurstGallery(x,z)&&vehicleHeight>gallery.ceiling-.08)return null;
 return 0;
}
function gableHeight(x,z,roof){
 if(!inRect(x,z,roof.bounds))return -Infinity;
 const [w,n,e,s]=roof.bounds,cross=roof.axis==='z'?x:z,lo=roof.axis==='z'?w:n,hi=roof.axis==='z'?e:s;
 return roof.eave+(roof.ridge-roof.eave)*(1-Math.abs(cross-(lo+hi)/2)/((hi-lo)/2))+.06;
}
// Every roof and fixture is within the parcel, except the eastern halves of
// the gate pillars. Include those before rejecting distant flight probes.
const solidBounds=[hayvenhurstEstate.lot[0],hayvenhurstEstate.lot[1],hayvenhurstEstate.lot[2]+3,hayvenhurstEstate.lot[3]];
export function hayvenhurstSolidHeight(x,z,{vehicle=false}={}){
 if(!inRect(x,z,solidBounds))return undefined;
 let top=-Infinity;
 for(const r of roofs)top=Math.max(top,gableHeight(x,z,r));
 for(const t of turrets){
  const d=Math.hypot(x-t.p[0],z-t.p[1]);
  if(d<=t.radius+1.0)top=Math.max(top,t.eave+(t.peak-t.eave)*Math.max(0,1-d/(t.radius+1.0))+.06);
 }
 for(const c of hayvenhurstEstate.chimneys){
  const [w,n,e,s]=c.bounds;
  if(inRect(x,z,[w-.3,n-.3,e+.3,s+.3]))top=Math.max(top,c.top+.15);
  for(const px of [w+1.5,e-1.5])if(Math.hypot(x-px,z-(n+s)/2)*M<.22)top=Math.max(top,c.top+.52);
 }
 if(vehicle){if(inRect(x,z,hayvenhurstEstate.awning.bounds))top=Math.max(top,hayvenhurstEstate.awning.top+.04);return Number.isFinite(top)?top:undefined;}
 const f=hayvenhurstEstate.fountain,d=distance(x,z,f.p);
 if(d<f.radius)top=Math.max(top,f.rimHeight);
 if(d<1.25)top=Math.max(top,f.top);
 for(const fence of fences)if(nearLine(x,z,fence))top=Math.max(top,fence.height+.06);
 for(const p of gatePosts)if(Math.abs(x-p[0])*M<.56&&Math.abs(z-p[1])*M<.56)top=Math.max(top,2.42);
 if(inRect(x,z,hayvenhurstEstate.awning.bounds))top=Math.max(top,hayvenhurstEstate.awning.top+.04);
 if(inRect(x,z,gallery.plinth))top=Math.max(top,.18);
 return Number.isFinite(top)?top:undefined;
}
