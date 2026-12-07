import {roundStreetPath,streetStroke,combineStreetRegions,streetShapes,clipStreetLine,streetDashes} from './street-geometry.mjs';
import {surfaceStreetNetwork} from './surface-streets-plan.mjs';

// Parking access roads use the same joined outlines as the regional streets.
// Existing paths, parcel limits and entrance coordinates remain the source.
export function prepareLocalStreets(paths){
 return paths.map(path=>{
  const points=roundStreetPath(path.points,path.width/2);
  return {...path,points,surface:streetStroke(points,path.width/2),shoulder:streetStroke(points,path.width/2+2.5),clearance:streetStroke(points,path.width/2+2)};
 });
}
export function buildLocalStreets({roads,shape,panel,asphalt,paving,paint,parking=[]}){
 const publicRoads=surfaceStreetNetwork(),connections=[publicRoads.principal,publicRoads.pavement];
 const surfaces=roads.map(r=>r.surface),shoulders=roads.map(r=>r.shoulder);
 const draw=(rings,y,m)=>{for(const {outline,holes} of streetShapes(rings))shape(outline,holes,y,m)};
 draw(combineStreetRegions(surfaces,connections),.025,asphalt);
 draw(combineStreetRegions(shoulders,[...surfaces,...connections,...parking]),.019,paving);
 for(const road of roads){
  const exclude=[...connections,...roads.filter(r=>r!==road).map(r=>r.clearance)];
  for(const [a,b] of streetDashes(road.points,{spacing:29,length:12,phase:14}))
   for(const [p,q] of clipStreetLine(a,b,exclude))panel(p,q,.039,.009,.085,paint);
 }
}
export function buildJoinedWalks(paths,shape,y,material){
 const rings=combineStreetRegions(paths.map(path=>streetStroke(path.points,path.width/2)));
 for(const {outline,holes} of streetShapes(rings))shape(outline,holes,y,material);
}
