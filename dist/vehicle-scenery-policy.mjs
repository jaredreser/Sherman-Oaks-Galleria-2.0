// Vehicle queries preserve buildings, their structural floors and roofs, and
// other vehicles. Walking queries keep all visible scenery solid by default.
// A building's descriptive name cannot turn its structural parts into scenery.
const structuralKinds=new Set(['building','wall','roof','canopy','column','beam','glazing','header','shopfront',
 'gym-wall','gym-window','gym-roof','bleacher']);
const scenery=/(?:^|-)(?:tree|palm|foliage|crown|hedge|shrub|pot|planter|lamp|light|pole|post|sign|caption|pylon|bench|table|ball|bollard|corral|cart|fountain|water|pond|rail|railing|parapet|fence|barrier|gate|mailbox|phone|trash|bin|hvac|scoreboard|goal|hoop|display|ornament|sculpture|statue|monument|counter|shelf|shelves|crate|hydrant|flag|lantern|picnic|spring|pier)(?:-|$)/;
const equipment=/^gym-(?:post|beam|pit|vault|stacked|duct|mat|sign|scoreboard)/;
export const vehicleStructure=part=>structuralKinds.has(part.kind)||
 /^gym-truss-|^outlet-pier-|^picnic-shelter-roof$|(?:^|-)(?:canopy|shelter|veranda|porch)-post(?:-|$)/.test(part.id||'')||
 (part.support&&['stucco','siding'].includes(part.finish))||
 (part.finish!=='iron'&&!/^gym-(?:beam|bar|rope)-/.test(part.id||'')&&!scenery.test(part.kind||'')&&!scenery.test(part.id||'')&&!equipment.test(part.kind||'')&&!/(?:^|-)roof-unit(?:-|$)/.test(part.id||''));
const filtered=new WeakMap();
export function collisionParts(parts,vehicle=false){
 if(!vehicle)return parts;
 let structural=filtered.get(parts);
 if(!structural){structural=Object.freeze(parts.filter(vehicleStructure));filtered.set(parts,structural)}
 return structural;
}
