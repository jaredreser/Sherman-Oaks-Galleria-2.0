// A compressed Station 88 parcel north of the Los Angeles River. Plan x/z are
// 0.31-metre units; vertical dimensions and fixture radii are metres. The actual
// station's broad brick facade faces east toward Sepulveda Boulevard.
const M=.31,freeze=value=>Object.freeze(value);
const rect=([w,n,e,s])=>freeze([[w,n],[e,n],[e,s],[w,s]].map(freeze));
const inside=(x,z,[w,n,e,s])=>x>=w&&x<=e&&z>=n&&z<=s;
const bounds=freeze([216,-1154,463,-895]);
const building=freeze([237,-1114,354,-966]);
const apron=freeze([354,-1060,463,-948]);
// The southern apparatus door is raised over a shallow dayroom display bay.
const dayroom=freeze({index:2,bounds:freeze([346.4,-982-3.05/M,354,-982+3.05/M]),height:5.15});
const roofUnits=freeze([
 freeze({bounds:freeze([255,-1100,272,-1086]),height:9.55}),
 freeze({bounds:freeze([260,-994,278,-981]),height:9.35})
]);

export const fireStationPlan=freeze({
 id:'fire-station-88',name:'LAFD Fire Station 88',bounds,outline:rect(bounds),
 building,dayroom,wallHeight:8.64,roofTop:8.80,roofUnits,
 apron,apronOutline:rect(apron),driveway:freeze([463,-1030]),
 truckHome:freeze({p:freeze([409,-1030]),yaw:Math.PI/2}),
 bays:freeze([-1030,-1006,-982].map(z=>freeze({p:freeze([354,z]),width:6.1,height:5.15}))),
 forecourt:freeze([354,-1114,453,-1060]),
 flag:freeze({p:freeze([378,-1101]),height:10.8,radius:.065,baseRadius:.24}),
 fountain:freeze({p:freeze([416,-1090]),radius:2.5,rimHeight:.65,centerRadius:1.0,centerHeight:2.65}),
 hydrant:freeze({p:freeze([450,-1125]),radius:.31,height:.88}),
 visitorStop:freeze({id:'fire-station-88',name:'LAFD Fire Station 88',
  p:freeze([441,-1002]),y:0,yaw:-Math.PI/2,level:0,
  target:freeze([350,-1030]),pitch:.025,fov:72,
  description:'The brick station north of the river, with a ladder truck waiting on its Sepulveda apron.'})
});

const distance=(x,z,p)=>Math.hypot(x-p[0],z-p[1])*M;
function fixtureAt(x,z,margin=0){
 const {flag,fountain,hydrant}=fireStationPlan;
 return distance(x,z,flag.p)<flag.baseRadius+margin||
  distance(x,z,fountain.p)<fountain.radius+margin||
  distance(x,z,hydrant.p)<hydrant.radius+margin;
}

export function fireStationVehicleBlocked(x,z){
 return inside(x,z,building);
}

export function fireStationHeight(x,z,previous){
 if(!inside(x,z,bounds))return undefined;
 if(inside(x,z,building)){
  const [back,north,,south]=dayroom.bounds;
  // Keep the back wall, guitar and chair solid while allowing pedestrians
  // to enter past the rolled door and read the clipping from the room.
  if(x<back+1.15/M||z<north+.22/M||z>south-.22/M)return null;
 }
 if(fixtureAt(x,z,.16))return null;
 if(Math.abs(previous)>.34)return null;
 return x>=463?-.11:0;
}

export function fireStationSolidHeight(x,z,{vehicle=false}={}){
 if(!inside(x,z,bounds))return undefined;
 let height=0;
 if(inside(x,z,building))height=fireStationPlan.roofTop;
 if(vehicle)return height;
 for(const unit of roofUnits)if(inside(x,z,unit.bounds))height=Math.max(height,unit.height);
 const {flag,fountain,hydrant}=fireStationPlan;
 const flagDistance=distance(x,z,flag.p);
 if(flagDistance<flag.radius+.03)height=Math.max(height,flag.height);
 else if(flagDistance<flag.baseRadius)height=Math.max(height,.22);
 const fountainDistance=distance(x,z,fountain.p);
 if(fountainDistance<fountain.radius)height=Math.max(height,fountain.rimHeight);
 if(fountainDistance<fountain.centerRadius)height=Math.max(height,fountain.centerHeight);
 if(distance(x,z,hydrant.p)<hydrant.radius)height=Math.max(height,hydrant.height);
 return height;
}
