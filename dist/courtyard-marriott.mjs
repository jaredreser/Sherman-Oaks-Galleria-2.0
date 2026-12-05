import * as T from './vendor/three.module.min.js';
import {SCALE} from './plan.mjs';
import {courtyardHotel} from './courtyard-marriott-plan.mjs';
import {paintMarriottWordmark} from './marriott-logo.mjs';

// The tower, its low podium, and the repeated balcony bands supply the hotel's
// silhouette. All primitives are batched into existing exterior materials.
// The Marriott wordmark uses one small map shared by all three facade signs.
export function buildCourtyardMarriott({box,panel,shape,sign,white,buff,curb,dark,bronze,asphalt,snowCaps,canvasMap,material,add,at}){
 const {bounds,tower,apron,roof,podiumHeight,guestRows,guestBase,guestRise,canopy}=courtyardHotel;
 const [w,n,e,s]=bounds,[tw,tn,te,ts]=tower;
 const rect=([a,b,c,d])=>[[a,b],[c,b],[c,d],[a,d]];
 const slab=(b,top,h,mat)=>{
  const [a,bn,c,d]=b;
  box([(a+c)/2,(bn+d)/2],top-h/2,(c-a)*SCALE,h,(d-bn)*SCALE,mat);
 };

 // Flat, unobstructed paving joins Ventura directly. There are no curbs or
 // decorative columns across the approach and no invisible entrance barrier.
 shape(apron,[],-.017,curb);
 shape([[-150,330],[-132,330],apron[2],[-150,apron[2][1]-1.08]],[],-.012,asphalt);
 shape([[-354,330],[-336,330],[-336,apron[3][1]+1.08],apron[3]],[],-.012,asphalt);

 slab(bounds,podiumHeight,podiumHeight,buff);
 slab(tower,roof,roof,white);
 slab([w-.5,n-.5,e+.5,s+.5],podiumHeight+.12,.24,white);
 slab([tw-.7,tn-.7,te+.7,ts+.7],roof+.14,.25,buff);

 // Broad ground-floor glazing beneath the otherwise solid podium.
 panel([w+4,s+.13],[e-4,s+.13],1.75,2.95,.07,dark);
 panel([e+.13,n+5],[e+.13,s-5],1.75,2.95,.07,dark);
 for(let x=w+3;x<e;x+=22.4){
  box([x,s+.28],1.75,.58,3.5,.45,white);
  box([x,s+.14],6.75,.025,6.1,.025,white);
 }
 for(let z=n+4;z<s;z+=20)box([e+.28,z],1.75,.45,3.5,.58,white);
 for(const y of [3.55,6.7]){
  panel([w,s+.14],[e,s+.14],y,.10,.08,white);
  panel([e+.14,n],[e+.14,s],y,.10,.08,white);
 }

 // The repeated dark windows, ledges, and bronze rails evoke the surviving
 // hotel's balcony facade without room interiors or separate window textures.
 for(let row=0;row<guestRows;row++){
  const base=guestBase+row*guestRise,cy=base+1.16;
  for(const side of [-1,1]){
   const z=side>0?ts:tn;
   panel([tw+3,z+side*.16],[te-3,z+side*.16],cy,2.18,.08,dark);
   panel([tw+2.4,z+side*.8],[te-2.4,z+side*.8],base+.06,.22,.58,buff);
   panel([tw+3,z+side*1.65],[te-3,z+side*1.65],base+.61,.38,.07,bronze);
   panel([tw+3,z+side*1.65],[te-3,z+side*1.65],base+.89,.055,.085,bronze);
   for(let x=tw+13;x<te-4;x+=22.1)box([x,z+side*.32],cy,.065,2.18,.07,white);
  }
  // Narrow windows on the freeway-facing end keep the blank side readable.
  for(const z of [tn+13,ts-13])box([te+.16,z],cy,.08,1.95,1.46,dark);
 }
 for(let x=tw+1.3;x<te;x+=22.3){
  for(const z of [tn-.40,ts+.40])box([x,z],(roof+podiumHeight)/2,.52,roof-podiumHeight,.62,white);
 }
 for(const x of [tw+.7,te-.7]){
  for(const z of [tn,ts])box([x,z],(roof+podiumHeight)/2,.48,roof-podiumHeight,.85,buff);
 }

 // A supported-by-the-building canopy has no posts in the walkable forecourt.
 slab(canopy,3.55,.28,white);
 panel([-274,471.7],[-214,471.7],3.35,.25,.10,bronze);
 panel([-250,s+.3],[-238,s+.3],1.56,2.88,.08,bronze);
 panel([-249.3,s+.48],[-244.4,s+.48],1.56,2.7,.045,dark);
 panel([-243.6,s+.48],[-238.7,s+.48],1.56,2.7,.045,dark);

 // The large red wordmark is mounted to solid facade panels, with smaller
 // copies in the high blank band above the guest-room windows. The thick upper
 // Ventura backboard joins the wall behind its projecting balcony columns.
 const logoMap=canvasMap(1024,256,g=>{
  g.fillStyle='#f1ede2';g.fillRect(0,0,1024,256);
  paintMarriottWordmark(g,48,6,928,243);
 });
 logoMap.name='Shared Marriott facade wordmark';
 const logo=material('Courtyard Marriott red wordmark',0xffffff,{map:logoMap,roughness:.73,emissiveMap:logoMap,emissive:0xffffff,emissiveIntensity:.09});
 const logoFaces=[];
 function logoFace(id,p,y,width,height,angle,depth,offset){
  const normal=[Math.sin(angle),Math.cos(angle)],back=[p[0]+normal[0]*offset/SCALE,p[1]+normal[1]*offset/SCALE];
  box(back,y,width,height,depth,white,angle);
  const location=[p[0]+normal[0]*(offset+depth/2+.012)/SCALE,p[1]+normal[1]*(offset+depth/2+.012)/SCALE];
  const geometry=new T.PlaneGeometry(width,height);
  add(geometry,logo,at(location,y),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),angle));geometry.dispose();
  logoFaces.push({id,p:location,y,width,height,angle,back,depth});
 }
 logoFace('Ventura tower',[(tw+te)/2,ts],41.85,8.32,2.08,0,.50,.23);
 logoFace('Freeway tower',[te,(tn+ts)/2],41.85,8.32,2.08,Math.PI/2,.16,.065);
 logoFace('Ventura podium',[(w+e)/2,s],6.8,20.8,5.2,0,.10,.04);
 // The entrance retains the full Courtyard identity used by the real hotel.
 sign([-274,471.9],[-214,471.9],3.35,.25,'Courtyard Marriott',7);

 // A few roof volumes read clearly from the Executive Tower observation deck.
 slab([-297,365,-262,389],roof+1.55,1.55,buff);
 slab([-230,368,-205,388],roof+.68,.68,bronze);
 if(snowCaps){
  shape(rect([w-.5,n-.5,e+.5,s+.5]),[rect(tower)],podiumHeight+.135,snowCaps);
  shape(rect([tw-.7,tn-.7,te+.7,ts+.7]),[],roof+.155,snowCaps);
  shape(rect(canopy),[],3.565,snowCaps);
  shape(rect([-297,365,-262,389]),[],roof+1.565,snowCaps);
 }
 return {logoFaces,logoMap};
}
