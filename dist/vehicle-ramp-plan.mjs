import {regionalBounds} from './regional-roads-plan.mjs';

// The A-Team van's reusable ramp. Horizontal coordinates use the tracing grid;
// local dimensions and all heights are metres. There are no scene dependencies:
// callers provide the actual era's placement checks within the shared world.
export const vehicleRampSpec=Object.freeze({
 scale:.31,length:9,width:4.6,height:2.2,bumperGap:.85,
 maxDeploySpeed:.6,placementMargin:.25,sampleSpacing:.42,
 flatTolerance:.045,headroom:3.4,walkStep:.48,vehicleStep:.34
});
const builtEras=new Set(['brick','photo','modern']);
const defaultBounds=regionalBounds;
const finite=Number.isFinite;
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const fail=(code,message)=>({ok:false,code,message});

export function rampLocal(ramp,x,z){
 if(!ramp)return null;
 const dx=(x-ramp.x)*vehicleRampSpec.scale,dz=(z-ramp.z)*vehicleRampSpec.scale;
 const s=Math.sin(ramp.yaw),c=Math.cos(ramp.yaw);
 return {along:dx*s-dz*c,side:dx*c+dz*s};
}
export function rampPoint(ramp,along,side=0){
 const s=Math.sin(ramp.yaw),c=Math.cos(ramp.yaw),scale=vehicleRampSpec.scale;
 return {x:ramp.x+(s*along+c*side)/scale,z:ramp.z+(-c*along+s*side)/scale};
}
export function rampContainsPoint(ramp,x,z,margin=0){
 const p=rampLocal(ramp,x,z);
 return !!p&&p.along>=-margin&&p.along<=ramp.length+margin&&Math.abs(p.side)<=ramp.width/2+margin;
}

// A rectangle/rectangle separating-axis test, useful for both parked cars and
// people (supply a small square). Heights are left to the caller so a person on
// a bridge above the ramp does not prevent rebuilding it on the ground.
export function rampIntersectsFootprint(ramp,x,z,halfWidth,halfLength,yaw=0,margin=0){
 if(!ramp||![x,z,halfWidth,halfLength,yaw,margin].every(finite))return false;
 const p=rampLocal(ramp,x,z),da=p.along-ramp.length/2,ds=p.side;
 const angle=yaw-ramp.yaw,c=Math.cos(angle),s=Math.sin(angle);
 const rw=ramp.width/2+margin,rl=ramp.length/2+margin;
 return Math.abs(da)<=rl+halfLength*Math.abs(c)+halfWidth*Math.abs(s)&&
  Math.abs(ds)<=rw+halfLength*Math.abs(s)+halfWidth*Math.abs(c)&&
  Math.abs(da*c+ds*s)<=halfLength+rl*Math.abs(c)+rw*Math.abs(s)&&
  Math.abs(-da*s+ds*c)<=halfWidth+rl*Math.abs(s)+rw*Math.abs(c);
}

function surface(ramp,x,z){
 if(!rampContainsPoint(ramp,x,z,1e-7))return undefined;
 return ramp.y+ramp.height*clamp(rampLocal(ramp,x,z).along/ramp.length,0,1);
}
function validRamp(ramp){
 return ramp&&['x','z','y','yaw','length','width','height'].every(k=>finite(ramp[k]))&&
  ramp.length>0&&ramp.width>0&&ramp.height>0;
}

// floorAt must exclude the temporary ramp and return a real ground height or
// null. blocked tests the vertical interval [bottom,top] for built obstacles.
// occupied performs exact actor/car footprint checks, including the A-Team van.
// The margin keeps braces, open doors and the approach clear of nearby objects.
function validatePlacement(ramp,{floorAt,blocked,occupied,bounds=defaultBounds}={}){
 if(!validRamp(ramp))return fail('invalid','The ramp needs a valid ground position.');
 if(typeof floorAt!=='function'||typeof blocked!=='function'||typeof occupied!=='function')
  return fail('checks-unavailable','The ramp cannot be placed until the ground and nearby objects have been checked.');
 if(!Array.isArray(bounds)||bounds.length!==4||!bounds.every(finite)||bounds[0]>=bounds[2]||bounds[1]>=bounds[3])
  return fail('bounds','The ramp must stay inside the explored area.');
 if(ramp.y<-.25||ramp.y>.25)return fail('ground-only','Build the ramp outdoors on level ground.');
 const margin=vehicleRampSpec.placementMargin;
 const length=ramp.length+margin*2,width=ramp.width+margin*2;
 const rows=Math.ceil(length/vehicleRampSpec.sampleSpacing),columns=Math.ceil(width/vehicleRampSpec.sampleSpacing);
 for(let row=0;row<=rows;row++){
  const along=-margin+length*row/rows;
  for(let column=0;column<=columns;column++){
   const side=-width/2+width*column/columns,p=rampPoint(ramp,along,side);
   if(p.x<bounds[0]||p.x>bounds[2]||p.z<bounds[1]||p.z>bounds[3])
    return fail('bounds','There is not enough room for a ramp at the edge of the map.');
   const floor=floorAt(p.x,p.z);
   if(!finite(floor)||Math.abs(floor-ramp.y)>vehicleRampSpec.flatTolerance)
    return fail('uneven','Find a clear, flat patch of ground or road for the ramp.');
   const top=ramp.y+ramp.height*clamp(along/ramp.length,0,1)+vehicleRampSpec.headroom;
   if(blocked(p.x,p.z,ramp.y+.045,top,ramp))
    return fail('blocked','The ramp needs more room ahead. Move clear of buildings and other obstacles.');
  }
 }
 if(occupied(ramp))return fail('occupied','A person or vehicle is in the ramp area. Find a clear space ahead.');
 return {ok:true,code:'clear',message:'This space is clear for the ramp.',ramp};
}

export function createVehicleRampState(initialEra='brick'){
 let era=initialEra,stored=null,revision=0;
 const current=()=>builtEras.has(era)?stored:null;
 const state={
  get era(){return era},
  get current(){return current()},
  get stored(){return stored},
  get revision(){return revision},
  setEra(next){
   const previous=current(),changed=next!==era;
   era=next;if(changed)revision++;
   return {previous,current:current(),changed};
  },
  validate(ramp,environment){return validatePlacement(ramp,environment)},
  deploy(car,environment){
   if(!builtEras.has(era))return fail('era','Build the A-Team ramp in the 1980s, 1990s or 2000s.');
   if(!car||![car.x,car.z,car.y,car.yaw,car.speed??0].every(finite))
    return fail('invalid','Park the van on clear, level ground first.');
   if(Math.abs(car.speed??0)>vehicleRampSpec.maxDeploySpeed)
    return fail('moving','Stop the van, then press F to build a ramp.');
   if(car.airborne||Math.abs(car.pitch??0)>.12||car.flightMode&&car.flightMode!=='drive')
    return fail('airborne','Settle the van on level ground before building a ramp.');
   if(car.y<-.25||car.y>.25)return fail('ground-only','Build the ramp outdoors on level ground.');
   if(typeof environment?.floorAt!=='function')
    return fail('checks-unavailable','The ramp needs a clear-ground check before it can be built.');
   const reach=(car.body?.halfLength??2.7)+vehicleRampSpec.bumperGap;
   const x=car.x+Math.sin(car.yaw)*reach/vehicleRampSpec.scale;
   const z=car.z-Math.cos(car.yaw)*reach/vehicleRampSpec.scale;
   const y=environment.floorAt(x,z);
   if(!finite(y)||Math.abs(y-car.y)>.15)return fail('uneven','Find a clear, flat patch of ground or road for the ramp.');
   const candidate=Object.freeze({x,z,y,yaw:car.yaw,length:vehicleRampSpec.length,width:vehicleRampSpec.width,
    height:vehicleRampSpec.height,id:revision+1});
   const checked=validatePlacement(candidate,environment);
   if(!checked.ok)return checked;
   if(stored&&environment.occupied(stored))
    return fail('old-occupied','The existing ramp is occupied. Wait until everyone is off it before rebuilding.');
   stored=candidate;revision++;
   return {ok:true,code:'deployed',message:'Ramp ready. Drive forward to climb it. Press F elsewhere to rebuild.',ramp:stored};
  },
  clear({occupied,force=false}={}){
   if(!stored)return {ok:true,code:'empty',message:'There is no ramp to remove.'};
   if(!force&&typeof occupied!=='function')
    return fail('checks-unavailable','Check that the ramp is empty before removing it.');
   if(!force&&occupied(stored))return fail('old-occupied','Wait until everyone is off the ramp before removing it.');
   stored=null;revision++;
   return {ok:true,code:'cleared',message:'Ramp removed.'};
  },
  local(x,z){return rampLocal(current(),x,z)},
  point(along,side=0){return current()?rampPoint(current(),along,side):null},
  surfaceAt(x,z){return surface(current(),x,z)},
  heightAt(x,z,previous,{vehicle=false,probe=false}={}){
   const h=surface(current(),x,z);
   if(h===undefined||probe||!finite(previous))return h;
   const step=vehicle?vehicleRampSpec.vehicleStep:vehicleRampSpec.walkStep;
   return h>previous+step?null:h;
  },
  solidHeight(x,z){return surface(current(),x,z)},
  transition(from,to){
   const ramp=current();
   if(!ramp||!from||!to)return null;
   const a=rampLocal(ramp,from.x,from.z),b=rampLocal(ramp,to.x,to.z);
   if(a.along<0||a.along>ramp.length+1e-6||b.along<=ramp.length||b.along<=a.along||
    Math.abs(a.side)>ramp.width/2||Math.abs(b.side)>ramp.width/2)return null;
   // Only an actor on the actual deck can launch. Ground traffic under the
   // high lip cannot acquire altitude just by crossing its plan footprint.
   const deck=ramp.y+ramp.height*a.along/ramp.length;
   if(finite(from.y)&&Math.abs(from.y-deck)>.5)return null;
   const distance=Math.hypot(b.along-a.along,b.side-a.side);
   const grade=ramp.height/ramp.length*(b.along-a.along)/Math.max(distance,1e-8);
   return {launch:true,surfaceY:ramp.y+ramp.height,pitch:Math.atan(grade),grade};
  }
 };
 return state;
}

// The same physical ramp serves all built eras so parked vehicles retain their
// support through a time switch. The landscape hides it and retains its pose.
export const vehicleRamp=createVehicleRampState();
