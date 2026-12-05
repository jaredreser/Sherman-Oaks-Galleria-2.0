// Hayvenhurst is a photo-inspired interpretation of the Jackson family home.
// The City of Los Angeles dates the Tudor reconstruction to 1983. Its parcel
// is compressed toward Sepulveda for the game, not a surveyed site plan.
// https://planning.lacity.gov/odocument/be29d7f6-c3f4-4ff5-91dc-151b2ba7d827/HPOZ_Newsletter_October_2013.pdf
const M=.31;
const inRect=(x,z,[w,n,e,s])=>x>=w&&x<=e&&z>=n&&z<=s;
export const hayvenhurstRect=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];
export function insideHayvenhurstOutline(x,z,points){
 let odd=false;
 for(let i=0,j=points.length-1;i<points.length;j=i++){
  const [ax,az]=points[i],[bx,bz]=points[j];
  if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)odd=!odd;
 }
 return odd;
}
const main=[-1002,820,-958,950],northWing=[-958,820,-914,852],southWing=[-958,920,-914,975];
const outline=[[-1002,820],[-914,820],[-914,852],[-958,852],[-958,920],[-914,920],[-914,975],[-958,975],[-958,950],[-1002,950]];
const gallery={bounds:[-939,935,-914,967],ceiling:3.30,backX:-939,openX:-914,
 display:{backX:-938.8,centerZ:951,width:8.4},plinth:[-938.8,937.45,-936.38,964.55]};
const roofs=[
 {bounds:[-1004,818,-956,952],axis:'z',eave:6.80,ridge:10.70},
 {bounds:[-960,818,-912,854],axis:'x',eave:6.80,ridge:9.90},
 {bounds:[-960,918,-912,977],axis:'x',eave:6.80,ridge:10.40},
 {bounds:[-976,879,-950,903],axis:'x',eave:6.80,ridge:9.45}
];
const turrets=[
 {id:'grand-turret',p:[-953,916],radius:10,bottom:0,eave:9.10,peak:13.40},
 {id:'entry-turret',p:[-957,865],radius:5.8,bottom:0,eave:7.10,peak:10.50},
 {id:'clock-turret',p:[-934,854],radius:5.8,bottom:5.20,eave:9.00,peak:12.50,clock:true}
];
const fences=[
 {a:[-1076,765],b:[-1076,1111],height:1.65},
 {a:[-1076,765],b:[-727,765],height:1.65},
 {a:[-1076,1111],b:[-727,1111],height:1.65},
 {a:[-727,765],b:[-727,875],height:1.85,iron:true},
 {a:[-727,915],b:[-727,1111],height:1.85,iron:true}
];
const gatePosts=[[-724,875],[-724,915]];
export const hayvenhurstEstate=Object.freeze({
 id:'hayvenhurst-estate',name:'Jackson family Hayvenhurst estate',
 lot:[-1080,760,-724,1115],bounds:[-1002,820,-914,975],outline,main,northWing,southWing,
 gallery,roofs,turrets,fences,gatePosts,wallTop:6.80,roofTop:13.45,
 gate:{p:[-724,895],north:875,south:915},
 driveway:[[-702,875],[-760,875],[-806,863],[-908,863],[-908,1010],[-781,1010],[-761,915],[-702,915]],
 courtyard:[-914,853,-787,1010],fountain:{p:[-887,895],radius:4.0,rimHeight:.54,top:3.65},
 chimneys:[{bounds:[-997,836,-991,842],top:12.3},{bounds:[-944,925,-938,931],top:12.1}],
 oriel:{p:[-953,891],radius:6.9,bottom:3.30,top:6.80},
 awning:{bounds:[-914,934,-904,968],bottom:3.34,top:4.15},
 discovery:{id:'hayvenhurst-memorabilia',name:'Michael Jackson memorabilia',p:[-921,951],target:[-938,951],height:0}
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
export function hayvenhurstSurfaceHeight(x,z,previous=0,{vehicleHeight=0}={}){
 const [w,n,e,s]=hayvenhurstEstate.lot;
 // Gate pillars straddle the parcel edge; their visible eastern halves remain
 // solid without extending the parcel support onto Hayvenhurst's roadway.
 if(!inRect(x,z,[w,n,e+3,s]))return undefined;
 if(x>e)return gatePosts.some(p=>distance(x,z,p)<.68)?null:undefined;
 if(!Number.isFinite(previous)||Math.abs(previous)>.34)return null;
 if(solidBuilding(x,z)||hayvenhurstFixtureBlocked(x,z))return null;
 if(insideHayvenhurstGallery(x,z)&&vehicleHeight>gallery.ceiling-.08)return null;
 return 0;
}
function gableHeight(x,z,roof){
 if(!inRect(x,z,roof.bounds))return -Infinity;
 const [w,n,e,s]=roof.bounds,cross=roof.axis==='z'?x:z,lo=roof.axis==='z'?w:n,hi=roof.axis==='z'?e:s;
 return roof.eave+(roof.ridge-roof.eave)*(1-Math.abs(cross-(lo+hi)/2)/((hi-lo)/2))+.06;
}
export function hayvenhurstSolidHeight(x,z){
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
 const f=hayvenhurstEstate.fountain,d=distance(x,z,f.p);
 if(d<f.radius)top=Math.max(top,f.rimHeight);
 if(d<1.25)top=Math.max(top,f.top);
 for(const fence of fences)if(nearLine(x,z,fence))top=Math.max(top,fence.height+.06);
 for(const p of gatePosts)if(Math.abs(x-p[0])*M<.56&&Math.abs(z-p[1])*M<.56)top=Math.max(top,2.42);
 if(inRect(x,z,hayvenhurstEstate.awning.bounds))top=Math.max(top,hayvenhurstEstate.awning.top+.04);
 if(inRect(x,z,gallery.plinth))top=Math.max(top,.18);
 return Number.isFinite(top)?top:undefined;
}
