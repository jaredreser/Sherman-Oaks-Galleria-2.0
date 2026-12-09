// Small color shifts give the shared roads a different age in each decade.
// Keep the original 1990s colors and reuse the same materials and textures.
export const roadEraBrightness=Object.freeze({brick:1.24,photo:1,modern:.78});
const roadSurfaceName=/\basphalt\b|\bpaved lane\b|\bmotor court\b/i;

export function createRoadEraFinish(makeMaterial){
 const surfaces=[];
 return {
  material(name,color,extra={}){
   const material=makeMaterial(name,color,extra);
   if(roadSurfaceName.test(name))surfaces.push({material,normal:material.color.clone()});
   return material;
  },
  setEra(era){
   const brightness=roadEraBrightness[era]??1;
   for(const {material,normal} of surfaces)material.color.copy(normal).multiplyScalar(brightness);
  }
 };
}
