import {collisionParts} from './vehicle-scenery-policy.mjs';
// An unnamed apartment exterior interpreted from the user's supplied photo.
// Plan coordinates use 0.31 m units. The west-facing frontage is south of the
// college access street, opposite Station 88 and entirely north of the river.
const M=.31,F=Object.freeze;
const point=p=>F([...p]),bounds=b=>F([...b]);
const rect=([w,n,e,s])=>F([[w,n],[e,n],[e,s],[w,s]].map(point));
const inside=(x,z,b,margin=0)=>x>=b[0]-margin&&x<=b[2]+margin&&z>=b[1]-margin&&z<=b[3]+margin;
const wall=(id,b,base=0,top=6.4)=>F({id,bounds:bounds(b),base,top});
const roofs=F([
 F({id:'long-roof',bounds:bounds([583,-998,636,-882]),axis:'x',ridge:609.5,eave:6.55,top:7.95,thickness:.14}),
 F({id:'entrance-gable',bounds:bounds([577,-953,611,-927]),axis:'z',ridge:-940,eave:6.55,top:8.2,thickness:.14})
]);
const walls=F([
 wall('north-wing',[586,-995,633,-950]),wall('south-wing',[586,-930,633,-885]),
 wall('middle-back',[590,-950,633,-930]),
 wall('entrance-north',[580,-950,590,-945]),wall('entrance-south',[580,-935,590,-930]),
 wall('entrance-upper',[580,-945,590,-935],2.55)
]);
const palms=F([
 [[562,-982],13.9,3.6,.22],[[570,-961],12.8,3.35,.21],
 [[566,-919],14.4,3.7,.23],[[559,-894],13.5,3.5,.22],
 [[579,-975],3.15,1.6,.14],[[577,-909],3.6,1.8,.15],
 [[580,-955],2.5,1.45,.12],[[578,-925],2.8,1.5,.13]
].map(([p,height,crown,radius],i)=>F({id:'apartment-palm-'+i,p:point(p),height,crown,radius,
 style:'feather',zone:'sepulveda-apartments',yaw:i*2.399963,tint:i%4})));
export const sepulvedaApartments=F({
 id:'sepulveda-apartments',name:'Sepulveda apartments',
 bounds:bounds([545,-1003,653,-877]),building:bounds([580,-995,633,-885]),
 outline:F([[586,-995],[633,-995],[633,-885],[586,-885],[586,-930],[580,-930],[580,-950],[586,-950]].map(point)),
 walls,roofs,palms,wallHeight:6.4,roofTop:8.2,
 lawn:bounds([545,-1003,586,-877]),path:bounds([539,-943.5,590,-936.5]),
 entrance:point([589.5,-940]),entranceClearHeight:2.55,
 northDoor:F({p:point([609.5,-995.17]),width:1.20,height:2.40,label:'MNOP',
  labelPoint:point([609.5,-995.30]),labelHeight:1.66,labelWidth:.79,
  approach:bounds([607.1,-1002.4,611.9,-995])}),
 hedges:F([bounds([552,-949,574,-944.5]),bounds([552,-935.5,574,-931])]),
 broadleafClumps:F([[-991,581],[-982,580],[-970,581],[-958,578],[-922,578],[-911,580],[-900,581],[-889,580]]
  .map(([z,x],i)=>F({p:point([x,z]),height:3.2+(i%3)*.45,yaw:i*1.39}))),
 visitorStop:F({id:'sepulveda-apartments',name:'Sepulveda apartments',
  p:point([455,-940]),target:point([586,-940]),height:0,level:0,pitch:.10,fov:38,
  outdoor:true,regional:true,shared:true,
  description:'The tan, palm-lined apartment complex across from Station 88.'}),
 discovery:F({p:point([565,-940]),height:0}),
 walkRoute:F([[539,-940],[565,-940],[578,-940],[588,-940]].map(point))
});
export const apartmentReservedAt=(x,z,margin=0)=>inside(x,z,sepulvedaApartments.bounds,margin);
export function apartmentRoofPlaneHeight(roof,x,z){
 const axis=roof.axis==='x'?0:1,value=axis===0?x:z;
 const half=(roof.bounds[axis+2]-roof.bounds[axis])/2;
 return roof.eave+(roof.top-roof.eave)*(1-Math.min(1,Math.abs(value-roof.ridge)/half));
}
export function apartmentRoofHeight(x,z){
 let height;
 for(const roof of roofs)if(inside(x,z,roof.bounds))height=Math.max(height??-Infinity,apartmentRoofPlaneHeight(roof,x,z));
 return height;
}
function partsAt(x,z,margin=0,vehicle=false){
 const parts=[],gridMargin=margin/M;
 for(const wall of walls)if(inside(x,z,wall.bounds,gridMargin))
  parts.push([wall.base,Math.max(wall.top,apartmentRoofHeight(x,z)??wall.top)]);
 for(const roof of roofs)if(inside(x,z,roof.bounds)){
  const top=apartmentRoofPlaneHeight(roof,x,z);parts.push([top-roof.thickness,top]);
 }
 return parts;
}
export function apartmentGroundBlocked(x,z,y=0,bodyHeight=1.64,margin=.12,vehicle=false){
 if(!apartmentReservedAt(x,z,margin/M))return false;
 return partsAt(x,z,margin,vehicle).some(([base,top])=>y<top-.035&&y+bodyHeight>base+.015)||
  !vehicle&&palms.some(p=>Math.hypot(x-p.p[0],z-p.p[1])*M<p.radius+margin&&y<p.height&&y+bodyHeight>0);
}
export function apartmentHeight(x,z,previous,{vehicle=false,bodyHeight=1.64,margin=.12,step=.34}={}){
 if(!apartmentReservedAt(x,z,margin/M))return undefined;
 const parts=partsAt(x,z,margin);
 const roofsHere=parts.map(p=>p[1]).filter(top=>Math.abs(previous-top)<=step).sort((a,b)=>b-a);
 for(const top of roofsHere)if(!apartmentGroundBlocked(x,z,top,bodyHeight,margin,vehicle))return top;
 if(apartmentGroundBlocked(x,z,previous,bodyHeight,margin,vehicle))return null;
 return Math.abs(previous)<=step?0:undefined;
}
export function apartmentFlightHeight(x,z,{vehicle=false}={}){
 if(!apartmentReservedAt(x,z))return undefined;
 return Math.max(0,...partsAt(x,z,0,vehicle).map(part=>part[1]));
}
export function apartmentCeiling(x,z,floor=0,{vehicle=false}={}){
 if(!apartmentReservedAt(x,z))return Infinity;
 return Math.min(Infinity,...partsAt(x,z,0,vehicle).filter(([,top])=>top>floor+.05).map(([base])=>base));
}
