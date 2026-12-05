// The Ventura-facing corner office keeps a modest, unbranded walk-in lobby.
// Ground support and its rendered doorway share these tracing-grid bounds.
const SCALE=.31;
const rect=(x,z,b,pad=0)=>x>=b[0]-pad&&x<=b[2]+pad&&z>=b[1]-pad&&z<=b[3]+pad;
export const cornerOffice=Object.freeze({
 bounds:Object.freeze([341,320,447,495]),
 interior:Object.freeze([343.7,440.7,444.3,493.7]),
 backZ:439.5,frontZ:494.35,
 door:Object.freeze([388.5,394.5]),doorHeight:2.45,
 entrance:Object.freeze([391.5,500]),entry:Object.freeze([391.5,488]),
 walls:Object.freeze([
  Object.freeze([341,320,447,440.7]),
  Object.freeze([341,439.5,343.7,495]),
  Object.freeze([444.3,439.5,447,495]),
  Object.freeze([341,493.7,388.5,495]),
  Object.freeze([394.5,493.7,447,495])
 ])
});
export function insideCornerOffice(x,z){
 return rect(x,z,cornerOffice.interior)||rect(x,z,[cornerOffice.door[0],493.7,cornerOffice.door[1],495]);
}
// undefined delegates to the surrounding district; null is a solid obstacle.
export function cornerOfficeHeight(x,z,previous=0,margin=0){
 if(!rect(x,z,cornerOffice.bounds))return undefined;
 const pad=Math.max(0,margin)/SCALE;
 if(Math.abs(previous)>.34||cornerOffice.walls.some(b=>rect(x,z,b,pad)))return null;
 return 0;
}
