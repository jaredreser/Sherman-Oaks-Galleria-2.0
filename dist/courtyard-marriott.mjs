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

 // From the west the hotel has a mostly blank cream endwall, a narrow
 // charcoal spine and a separate, lower gray paneled podium (IMG_9828).
 const cream=material('Courtyard warm ivory concrete',0xe4d9c6);
 const gray=material('Courtyard inset endwall',0x777776);
 const rail=material('Courtyard dark balcony iron',0x464947,{side:T.DoubleSide});
 const glazing=material('Courtyard guest room glass',0x58646a,{metalness:.17,roughness:.34});
 const panels=[0xa6a39c,0x92918d,0xb9b6ad,0x807f7d].map((color,i)=>material('Courtyard podium panel '+i,color));
 const podiumWest=w+4.3;
 slab([podiumWest,n,e,s],podiumHeight,podiumHeight,panels[1]);
 slab(tower,roof,roof,cream);
 slab([podiumWest-.3,n-.25,e+.25,s+.25],podiumHeight+.09,.16,panels[0]);
 slab([tw-.66,tn-.56,te+.56,ts+.56],roof+.13,.25,cream);

 // Large matte rectangles and deeply shaded doors rather than curtain wall on
 // the podium. Keep the two street approaches and the porte cochère open.
 const westFace=podiumWest-.13;
 for(let row=0;row<3;row++){
  const low=row*3.38+.04,y=low+1.66;
  for(let bay=0;bay<12;bay++){
   const span=(e-podiumWest)/12,x=podiumWest+(bay+.5)*span;
   if(row===0&&x>-278&&x<-210)continue;
   box([x,s+.09],y,span*SCALE-.035,3.31,.055,panels[(bay*7+row*5+Math.floor(bay/3))%4]);
  }
  for(let bay=0;bay<7;bay++){
   const span=(s-n)/7,z=n+(bay+.5)*span;
   for(const x of [westFace,e+.13])box([x,z],y,.055,3.31,span*SCALE-.035,panels[(bay*7+row*11+2)%4]);
  }
 }
 panel([-278,s+.20],[-210,s+.20],1.61,3.12,.11,dark);
 for(const x of [-273,-260,-247,-234,-221,-212])box([x,s+.46],1.55,.085,3.02,.065,bronze);
 for(const z of [n+11,n+17,s-17,s-10])box([e+.25,z],1.44,.08,2.65,1.55,glazing);

 // The dark spine projects above the roof. A recessed arch and a vertical
 // glass-block strip are visible on its near end from the Ventura approach.
 const midZ=(tn+ts)/2;
 slab([tw-1.25,midZ-6.2,tw+1.00,midZ+6.2],roof+.77,roof+.77,gray);
 for(let row=1;row<12;row++)panel([tw-.13,tn],[tw-.13,ts],row*3.5,.025,.07,buff);
 for(const z of [midZ-5.31,midZ+5.31])box([tw-1.33,z],roof*.535,.03,roof*.84,.038,panels[1]);
 const arcV=[],arcI=[];
 for(let i=0;i<=16;i++){
  const angle=Math.PI*i/16;
  for(const r of [.95,1.005]){
   const vertex=at([tw-1.35,midZ+Math.cos(angle)*r/SCALE],roof-1.66+Math.sin(angle)*r);
   arcV.push(vertex.x,vertex.y,vertex.z);
  }
  if(i){const j=2*i;arcI.push(j-2,j-1,j,j-1,j+1,j);}
 }
 const arch=new T.BufferGeometry();arch.setAttribute('position',new T.Float32BufferAttribute(arcV,3));
 arch.setIndex(arcI);arch.computeVertexNormals();add(arch,panels[1],new T.Vector3());arch.dispose();
 for(const z of [midZ-.62,midZ+.62])
  for(let y=5.30;y<10.4;y+=.41)box([tw-1.42,z],y,.08,.36,.33,glazing);
 // Dark lettering sits directly on the cream west wall in the supplied
 // street photo. A transparent face keeps the concrete visible around it.
 const westNameMap=canvasMap(768,192,(g,w,h)=>{
  g.clearRect(0,0,w,h);g.fillStyle='#293236';g.textAlign='center';g.textBaseline='middle';
  g.font='bold 103px Arial';g.fillText('COURTYARD',w/2,70,w-22);
  g.font='bold 31px Arial';g.fillText('BY MARRIOTT',w*.64,145,w*.55);
 });
 const westName=material('Courtyard west mounted dark lettering',0xffffff,
  {map:westNameMap,transparent:true,alphaTest:.05,roughness:.78});
 const westNameFace=new T.PlaneGeometry(5.05,1.263);
 add(westNameFace,westName,at([tw-.25,ts-10.25],roof-1.92),
  new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-Math.PI/2));
 westNameFace.dispose();

 // The horizontal balcony slabs sit forward of the guest-room windows.
 // Full-depth party walls distinguish individual loggias in the raking view.
 const rooms=7,span=(te-tw-4)/rooms,picketVertices=[],picketIndices=[];
 for(let row=0;row<guestRows;row++){
  const base=guestBase+row*guestRise;
  for(const side of [-1,1]){
   const z=side>0?ts:tn,front=z+side*3.5;
   panel([tw+2,z+side*.14],[te-2,z+side*.14],base+1.14,2.17,.08,glazing);
   panel([tw+1,z+side*1.8],[te-1,z+side*1.8],base+.035,.20,1.12,cream);
   panel([tw+2,front],[te-2,front],base+.95,.052,.055,rail);
   panel([tw+2,front],[te-2,front],base+.24,.038,.045,rail);
   for(let bay=0;bay<rooms;bay++){
    const x=tw+2+bay*span;
    box([x+span*.60,z+side*.37],base+1.12,.070,2.14,.08,bronze);
    for(let j=0;j<8;j++){
     const center=at([x+(j+.5)*span/8,front],base+.59),i=picketVertices.length/3;
     for(const [dx,dy] of [[-.023,-.34],[.023,-.34],[.023,.34],[-.023,.34]])
      picketVertices.push(center.x+dx,center.y+dy,center.z);
     picketIndices.push(i,i+1,i+2,i,i+2,i+3);
    }
   }
  }
  for(const z of [tn+13,ts-13])box([te+.17,z],base+1.1,.08,1.95,1.46,glazing);
 }
 const balusters=new T.BufferGeometry();
 balusters.setAttribute('position',new T.Float32BufferAttribute(picketVertices,3));balusters.setIndex(picketIndices);
 balusters.computeVertexNormals();add(balusters,rail,new T.Vector3());balusters.dispose();
 for(let bay=0;bay<=rooms;bay++){
  const x=tw+2+bay*span;
  for(const [z,side] of [[tn,-1],[ts,1]])box([x,z+side*1.70],(roof+podiumHeight)/2,.29,roof-podiumHeight,1.06,cream);
 }
 for(const [lo,hi] of [[tn+1,midZ-7.2],[midZ+7.2,ts-1]])slab([w+.16,lo,tw+.1,hi],.35,.35,buff);
 // Two palms rise out of the recessed planting strip at the west endwall.
 // Both trunks are within the podium's original solid footprint.
 const leaves=material('Courtyard palm foliage',0x547453,{side:T.DoubleSide});
 const trunk=material('Courtyard palm trunks',0x817862);
 const leafShape=new T.BufferGeometry(),leafRows=[],leafIndices=[];
 for(let frond=0;frond<16;frond++){
  const angle=frond*2.4,dx=Math.cos(angle),dz=Math.sin(angle),length=2.05+(frond%5)*.12;
  const start=leafRows.length/3;
  for(let j=0;j<=8;j++){
   const t=j/8,radial=t*length,wide=.40*Math.sin(Math.PI*t);
   const h=.63*Math.sin(t*Math.PI)-t*t*(1.25+(frond%4)*.31);
   for(const k of [-1,0,1])leafRows.push(dx*radial-dz*k*wide,h-Math.abs(k)*wide*.58,dz*radial+dx*k*wide);
   if(j){const i=start+j*3;for(const k of [0,1])leafIndices.push(i-3+k,i+k,i-2+k,i-2+k,i+k,i+1+k);}
  }
 }
 leafShape.setAttribute('position',new T.Float32BufferAttribute(leafRows,3));leafShape.setIndex(leafIndices);leafShape.computeVertexNormals();
 for(const [z,h] of [[tn+9,15.3],[ts-6,19.2]]){
  const foot=[w+2.2,z],stem=new T.CylinderGeometry(.17,.27,h,8);
  add(stem,trunk,at(foot,h/2));stem.dispose();add(leafShape,leaves,at(foot,h));
 }
 leafShape.dispose();

 // A supported-by-the-building canopy has no posts in the walkable forecourt.
 slab(canopy,3.55,.28,white);
 panel([-274,471.7],[-214,471.7],3.35,.25,.10,bronze);
 panel([-250,s+.3],[-238,s+.3],1.56,2.88,.08,bronze);
 panel([-249.3,s+.48],[-244.4,s+.48],1.56,2.7,.045,dark);
 panel([-243.6,s+.48],[-238.7,s+.48],1.56,2.7,.045,dark);

 // Courtyard reads first on the ivory plaques. The original Marriott vector
 // remains legible as the signature below it. The plaques clear the balconies.
 const logoMap=canvasMap(1024,256,g=>{
  g.fillStyle='#f1ede2';g.fillRect(0,0,1024,256);
  g.fillStyle='#323838';g.font='bold 126px Arial';g.textAlign='center';g.textBaseline='middle';
  g.fillText('COURTYARD',512,87,940);paintMarriottWordmark(g,323,148,378,99);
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
 logoFace('Ventura tower',[tw+15,ts],41.85,6.24,1.56,0,.50,.23);
 logoFace('Freeway tower',[te,(tn+ts)/2],41.85,6.24,1.56,Math.PI/2,.16,.065);
 logoFace('Ventura podium',[w+32,s],7.82,7.84,1.96,0,.10,.04);
 // The entrance retains the full Courtyard identity used by the real hotel.
 sign([-274,471.9],[-214,471.9],3.35,.25,'Courtyard Marriott',7);

 // A few roof volumes read clearly from the Executive Tower observation deck.
 slab([-297,365,-262,389],roof+1.55,1.55,buff);
 slab([-230,368,-205,388],roof+.68,.68,bronze);
 if(snowCaps){
  shape(rect([podiumWest-.3,n-.25,e+.25,s+.25]),[rect(tower)],podiumHeight+.105,snowCaps);
  shape(rect([tw-.7,tn-.7,te+.7,ts+.7]),[],roof+.155,snowCaps);
  shape(rect(canopy),[],3.565,snowCaps);
  shape(rect([-297,365,-262,389]),[],roof+1.565,snowCaps);
 }
 return {logoFaces,logoMap};
}
