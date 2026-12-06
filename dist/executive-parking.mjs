import * as T from './vendor/three.module.min.js';
import {executiveParking as plan,executiveParkingPoint as point} from './executive-parking-plan.mjs';

// An open, usable version of the existing south-tower garage. Its deck bands,
// exposed columns, ramp rails and parking paint echo the north Galleria lot;
// slate blue facing and cool concrete distinguish this neighboring property.
export function buildExecutiveParking({material,at,shape,panel,box,quad,beam,sign,lettering,snowCaps}){
 const {outline,ring,rise,decks,roof,thickness,ramp,rampOutline,gate,columns,lamps,apron}=plan;
 const deck=material('Executive garage deck',0x93999b,{roughness:.92,side:T.DoubleSide});
 const soffit=material('Executive parking concrete soffit',0xa9b0b1,{roughness:.91,side:T.DoubleSide});
 const facing=material('Executive parking slate blue',0x687d8b,{roughness:.84});
 const concrete=material('Executive parking cool concrete',0xb6c0c5,{roughness:.87});
 const pale=material('Executive parking pale coping',0xe1e4dc,{roughness:.81});
 const iron=material('Executive parking blue steel',0x314a5c,{metalness:.27,roughness:.56});
 const paint=material('Executive parking lane paint',0xeee9d7,{roughness:.84});
 const amber=material('Executive parking traffic paint',0xe7b259,{roughness:.88});
 const asphalt=material('Executive parking apron asphalt',0x60676c,{roughness:.97});
 const light=material('Executive parking flush lamps',0xc9e5f3,{emissive:0x8abbd1,emissiveIntensity:.55});
 const projected=points=>points.map(p=>point(...p));
 const strip=(a,b,y,mat=paint,width=.085)=>{
  const p=at(point(...a),y),q=at(point(...b),y),delta=q.clone().sub(p);
  const side=new T.Vector3(-delta.z,0,delta.x).normalize().multiplyScalar(width/2);
  quad([p.clone().sub(side),p.clone().add(side),q.clone().add(side),q.clone().sub(side)],mat);
 };
 const closeEdge=(a,b,y,depth,mat)=>panel(a,b,y-depth/2,depth,.04,mat);
 function perimeter(y,height,mat,ground=false){
  for(let i=0;i<ring.length;i++){
   const a=ring[i],b=ring[(i+1)%ring.length];
   if(ground&&i===ring.length-1){
    panel(point(...a),point(gate.west,gate.south),y+height/2,height,.28,mat);
    panel(point(gate.west,gate.north),point(...b),y+height/2,height,.28,mat);
   }else panel(point(...a),point(...b),y+height/2,height,.28,mat);
  }
 }
 function rampFlight(flight){
  const y0=flight*rise,y1=y0+rise,d=ramp.thickness;
  const a=point(ramp.west,ramp.north),b=point(ramp.west,ramp.south);
  const c=point(ramp.east,ramp.south),e=point(ramp.east,ramp.north);
  quad([at(a,y0),at(b,y1),at(c,y1),at(e,y0)],deck);
  quad([at(e,y0-d),at(c,y1-d),at(b,y1-d),at(a,y0-d)],soffit);
  for(const u of [ramp.west,ramp.east]){
   const p=point(u,ramp.north),q=point(u,ramp.south);
   quad([at(p,y0),at(p,y0-d),at(q,y1-d),at(q,y1)],concrete);
   beam(p,y0+.07,q,y1+.07,.15,amber,true);
   beam(p,y0+.64,q,y1+.64,.065,iron,true);
   for(let k=0;k<=6;k++){
    const t=k/6,v=ramp.north+(ramp.south-ramp.north)*t,h=y0+rise*t;
    box(point(u,v),h+.34,.055,.68,.055,iron);
   }
  }
  for(let v=ramp.north+3;v<ramp.south-2;v+=5.5){
   const h=y0+rise*(v-ramp.north)/(ramp.south-ramp.north)+.016;
   const end=h+rise*2.4/(ramp.south-ramp.north);
   beam(point(49,v),h,point(49,v+2.4),end,.075,paint,true);
  }
 }
 function arrow(u,v,du,dv,h){
  const tip=[u+2.2*du,v+2.2*dv];
  strip([u-2.1*du,v-2.1*dv],tip,h,amber,.16);
  for(const side of [-1,1])strip([u+.55*du+side*dv,v+.55*dv-side*du],tip,h,amber,.16);
 }
 shape(apron,[],.006,asphalt);
 for(const v of [65.25,78.75])strip([13,v],[25.7,v],.021,paint,.09);
 arrow(19,72,1,0,.025);
 for(const [u,v] of columns){
  box(point(u,v),roof/2,.62,roof,.62,concrete);
  for(let level=0;level<decks-1;level++){
   const h=level*rise;
   box(point(u,v),h+.72,.64,.36,.64,facing);
   box(point(u,v),h+.95,.645,.08,.645,amber);
  }
 }
 for(let level=0;level<decks;level++){
  const h=level*rise,top=level===decks-1,holes=level?[rampOutline]:[];
  shape(outline,holes,h,deck);
  if(level){
   shape(outline,holes,h-thickness,soffit);
   for(let i=0;i<outline.length;i++)closeEdge(outline[i],outline[(i+1)%outline.length],h,thickness,concrete);
   for(let i=0;i<rampOutline.length;i++)closeEdge(rampOutline[i],rampOutline[(i+1)%rampOutline.length],h,thickness,concrete);
  }
  const guard=top?.90:.68;
  perimeter(h,guard,facing,level===0);
  perimeter(h+guard-.075,.075,pale,level===0);
  if(level){
   for(const u of [ramp.west,ramp.east]){
    panel(point(u,ramp.north),point(u,ramp.south),h+.32,.64,.22,facing);
    panel(point(u,ramp.north),point(u,ramp.south),h+.665,.05,.24,pale);
   }
   if(top){
    panel(point(ramp.west,ramp.north),point(ramp.east,ramp.north),h+.32,.64,.22,facing);
    panel(point(ramp.west,ramp.north),point(ramp.east,ramp.north),h+.665,.05,.24,pale);
   }
  }
  // Narrow bays, clear circulation lanes, and wheel stops make every floor
  // read as a finished parking deck instead of an empty office shell.
  for(let v=54.8;v<95;v+=2.8){
   if(level===0&&v>64.5&&v<80)continue;
   strip([27.2,v],[32.5,v],h+.014);
   if(v<92)box(point(27.8,v+1.4),h+.07,.16,.14,1.70,pale);
  }
  for(let v=53.8;v<122;v+=2.8){
   strip([69.1,v],[74.4,v],h+.014);
   if(v<119)box(point(73.9,v+1.4),h+.07,.16,.14,1.70,pale);
  }
  for(let u=41.0;u<73;u+=2.8)strip([u,118.0],[u,123.5],h+.014);
  for(const [u,v,du,dv] of [[49,60,0,1],[49,102,0,1],[58,107,1,0],[63,94,0,-1],[63,72,0,-1],[57,57,-1,0]]){
   if(top&&u===49&&v===60)continue;arrow(u,v,du,dv,h+.019);
  }
  // A protected pedestrian edge keeps the west entrance visually legible.
  for(let v=55;v<94;v+=4)strip([34.3,v],[34.3,v+2.2],h+.016,amber,.08);
  if(!top){
   rampFlight(level);
   for(const [u,v] of lamps){
    box(point(u,v),h+rise-thickness-.010,1.70,.020,.26,light);
   }
  }
  if(sign){
   sign(point(25.53,58.2),point(25.53,64.6),h+.40,.52,level===0?'P1  •  ENTRY':top?'P5  •  ROOF':`P${level+1}  •  PARKING`,1);
   if(level&&!top)sign(point(44.86,69),point(44.86,74),h+.36,.42,'UP RAMP  →',1);
  }
 }
 if(lettering){
  lettering(point(25.40,67),point(25.40,77),rise+.37,.61,'EXECUTIVE PARKING',
   {ink:'#f0f2eb',paper:'#354e65',face:'bold 79px Arial'});
 }
 if(snowCaps){
  shape(outline,[rampOutline],roof+.014,snowCaps);
  const a=point(ramp.west,ramp.north),b=point(ramp.west,ramp.south),c=point(ramp.east,ramp.south),e=point(ramp.east,ramp.north);
  quad([at(a,roof-rise+.014),at(b,roof+.014),at(c,roof+.014),at(e,roof-rise+.014)],snowCaps);
 }
}
