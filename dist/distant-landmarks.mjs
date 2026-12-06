import {SCALE} from './plan.mjs';
import {nikeRadarLandmark} from './distant-ridge-plan.mjs';

// A distant silhouette needs no texture, animation, light, interaction or
// collision surface. The shared neighborhood group handles its era visibility.
export function buildDistantLandmarks({material,box,cylinder,beam}){
 const site=nikeRadarLandmark,base=site.baseHeight;
 const steel=material('San Vicente distant radar tower',0x45534d,{roughness:.95});
 const point=(x,z)=>[site.p[0]+x/SCALE,site.p[1]+z/SCALE];
 box(site.p,base+.16,3.4,.68,3.4,steel);
 cylinder(site.p,base+6.9,site.postRadius,13.8,steel);
 box(site.p,base+site.platformHeight,site.platformWidth,.62,site.platformWidth,steel);
 const edge=site.platformWidth/2-.16;
 for(const x of [-edge,edge])for(const z of [-edge,edge]){
  cylinder(point(x,z),base+14.61,.085,1.1,steel);
  beam(point(0,0),base+11.7,point(x,z),base+13.53,.085,steel);
 }
 for(const x of [-edge,edge])box(point(x,0),base+15.14,.11,.11,site.platformWidth-.2,steel);
 for(const z of [-edge,edge])box(point(0,z),base+15.14,site.platformWidth-.2,.11,.11,steel);
 // A short central aerial and straight railings distinguish the broad platform.
 cylinder(site.p,base+15.15,.10,2.1,steel);
 box(site.p,base+16.13,1.35,.14,.20,steel);
 return site;
}
