import * as T from './vendor/three.module.min.js';
import {valleyWings,valleyLink,valleyGarageOutline,valleyPalms,valleyPiers,valleyLobbyBounds,
 unionBounds,unionLobbyBounds,unionPiers,cornerOfficeRoofHeight} from './ventura-office-corners-plan.mjs';

const ring=([w,n,e,s])=>[[w,n],[w,s],[e,s],[e,n]];
const eachSide=(vertices,draw)=>vertices.forEach((a,i)=>draw(a,vertices[(i+1)%vertices.length],i));
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];

// A single continuous reflection spans all four upper stories. The dark
// opaque spandrels are printed separately from the mirrored window bands.
function valleyCurtain(g,w,h){
 const sky=g.createLinearGradient(0,0,0,h);
 for(const [y,c] of [[0,'#a2c1ce'],[.43,'#b7c9c9'],[.67,'#ccd3c6'],[.82,'#81918b'],[1,'#425a62']])sky.addColorStop(y,c);
 g.fillStyle=sky;g.fillRect(0,0,w,h);
 const fill=(x,y,width,height,color)=>{g.fillStyle=color;g.fillRect(x*w,y*h,width*w,height*h)};
 for(const [x,y,width] of [[0,.71,.19],[.18,.65,.23],[.41,.75,.26],[.67,.59,.20],[.86,.67,.18]]){
  fill(x,y,width,1-y,'#a79e89');fill(x,y,width,.013,'#d4cbbb');
  for(let line=y+.045;line<1;line+=.072)fill(x,line,width,.035,'#556b74');
 }
 for(const [x,y] of [[.12,.60],[.52,.52],[.79,.65]]){
  fill(x,y,.006,1-y,'#43585a');
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,dx=Math.cos(a)*.041;
   g.beginPath();g.moveTo(x*w,y*h);
   g.quadraticCurveTo((x+dx*.5)*w,(y-.083+Math.sin(a)*.045)*h,(x+dx)*w,(y-.015+Math.sin(a)*.07)*h);
   g.quadraticCurveTo((x+dx*.55)*w,(y-.050+Math.sin(a)*.05)*h,x*w,y*h);
   g.fillStyle='#4d6364';g.fill();
  }
 }
 const panels=18;
 for(let i=0;i<panels;i++){
  const p=i/panels,d=1/panels;
  fill(p,0,d,1,i%5===2?'rgba(216,231,231,.16)':'rgba(39,60,79,'+((i*5%7)*.023)+')');
  for(let level=0;level<4;level++){
   const base=level/4,oxide=(i+level*7)%23===3;
   fill(p,base,d,.113,oxide?'#583a40':['#263242','#344151','#2b3848','#303f4a'][(i+level)%4]);
   fill(p,base+.11,d,.006,'#172833');fill(p,base+.247,d,.003,'#394c57');
  }
 }
}
function glazedFace(a,b,low,high,mat,{add,at}){
 const start=at(a,0),end=at(b,0),middle=start.clone().lerp(end,.5);middle.y=(low+high)/2;
 const geometry=new T.PlaneGeometry(start.distanceTo(end),high-low);
 const yaw=-Math.atan2(end.z-start.z,end.x-start.x);
 add(geometry,mat,middle,new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw));geometry.dispose();
}
function buildValleyCenter(k){
 const {material,canvasMap,slab,panel,box,beam,cylinder,lettering,shape,at,add,snowCaps}=k;
 const glass=material('15300 Ventura mirror glass and dark spandrels',0xffffff,{map:canvasMap(768,384,valleyCurtain),roughness:.47,metalness:.10});
 const aluminum=material('15300 brushed aluminum fins',0xbac5c5,{metalness:.22,roughness:.48});
 const shadow=material('15300 recessed storefronts',0x263642,{roughness:.38});
 const brick=material('15300 brick ends',0x865949);
 const concrete=material('15300 exposed concrete',0xc6c4b8);
 const roof=cornerOfficeRoofHeight('valley'),raised=3.65;
 // The narrow inset joining the wings is deliberately lower and darker,
 // so the stepped volumes remain legible from the far curb of Ventura.
 slab(valleyLink,roof-.74,roof-.74,shadow);
 valleyLobbyBounds.forEach(b=>{
  slab(b,raised,raised,shadow);
  eachSide(ring(b),(a,c)=>{
   for(let i=1;i<8;i++)box(mix(a,c,i/8),raised*.49,.07,raised*.94,.07,aluminum);
   panel(a,c,.68,.08,.07,aluminum);
  });
 });
 for(const p of valleyPiers)box(p,raised/2,.58,raised,.58,concrete);
 for(const [i,b] of valleyWings.entries()){
  const [w,n,e,s]=b;
  slab(b,raised+.15,.27,concrete);
  eachSide(ring(b),(a,c,side)=>{
   if(side===1){
    panel(a,c,(raised+roof)/2,roof-raised,.11,brick);
    for(let y=raised+1.2;y<roof;y+=2.5)panel(a,c,y,.10,.13,aluminum);
    return;
   }
   glazedFace(a,c,raised+.13,roof-.18,glass,k);
   const divisions=Math.ceil(Math.hypot(c[0]-a[0],c[1]-a[1])/5.1);
   for(let j=0;j<=divisions;j++){
    const p=mix(a,c,j/divisions),end=j===0||j===divisions;
    box(p,(raised+roof)/2,side===3?(end?.18:.077):.16,roof-raised,side===3?.16:(end?.18:.077),aluminum);
   }
  });
  slab(b,roof,.21,aluminum);
  if(snowCaps)shape(ring(b),[],roof+.013,snowCaps);
  if(i===1){
   lettering([e-7,n+5.36],[w+8,n+5.36],2.73,.82,'15300  VENTURA',{ink:'#e4e5df',face:'76px Arial'});
   for(const x of [w+20,w+27,w+34])box([x,n+5.40],1.3,.09,2.6,.10,aluminum);
  }
 }
 // The two tall palms in the photograph have arching, folded fronds rather
 // than flat triangular fans. Batch both crowns into the same material.
 const bark=material('15300 palm trunks',0x807364),leaf=material('15300 fan palms',0x506c49,{side:T.DoubleSide});
 const crownVertices=[],crownIndices=[];
 for(const [x,z,h] of valleyPalms){
  const tip=[x+.75,z-.40];beam([x,z],0,tip,h,.225,bark);cylinder(tip,h-.46,.34,1.15,bark);
  for(let i=0;i<18;i++){
   const a=i*2.40+h,dx=Math.cos(a),dz=Math.sin(a),reach=7.0+(i%4)*.8;
   const first=crownVertices.length/3;
   for(let j=0;j<=7;j++){
    const t=j/7,spread=1.25*Math.sin(Math.PI*t)*(j%2?.88:1);
    const rise=(.85+(i%3)*.17)*Math.sin(Math.PI*t)-t*t*(1.05+(i%4)*.26);
    for(const side of [-1,0,1]){
     const p=at([tip[0]+dx*reach*t-dz*side*spread,tip[1]+dz*reach*t+dx*side*spread],
      h+rise-Math.abs(side)*spread*.15);
     crownVertices.push(p.x,p.y,p.z);
    }
    if(j){const b=first+j*3;for(const k of [0,1])
     crownIndices.push(b-3+k,b+k,b-2+k,b-2+k,b+k,b+1+k);
    }
   }
  }
 }
 const crowns=new T.BufferGeometry();
 crowns.setAttribute('position',new T.Float32BufferAttribute(crownVertices,3));crowns.setIndex(crownIndices);
 crowns.computeVertexNormals();add(crowns,leaf,new T.Vector3());crowns.dispose();
}
function buildValleyGarage({material,shape,panel,box,snowCaps}){
 const deck=material('15300 rear garage concrete',0x9a998f),dark=material('15300 rear garage interior',0x2d3434);
 const slats=material('15300 vertical timber screen',0x645b4d);
 const top=cornerOfficeRoofHeight('valley-garage'),outline=valleyGarageOutline;
 // A deep shadow wall behind the slats leaves an actual cavity between
 // levels. The curved street frontage has a continuous screen.
 for(let floor=0;floor<=4;floor++){
  const y=floor===0?.025:floor*top/4;
  shape(outline,[],y,deck);
  if(floor>0)eachSide(outline,(a,b)=>panel(a,b,y-.13,.26,.17,deck));
 }
 for(const [a,b] of [[[342,741],[428,741]],[[440,750],[440,762]],[[440,762],[410,789]],[[342,789],[410,789]],[[342,741],[342,789]]])
  panel(a,b,top*.5,top-.08,.23,dark);
 eachSide(outline,(a,b)=>{
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]),count=Math.ceil(length/1.8),angle=-Math.atan2(b[1]-a[1],b[0]-a[0]);
  for(let i=0;i<count;i++)box(mix(a,b,i/count),top*.51,.16,top*.98,.29,slats,angle);
 });
 if(snowCaps)shape(outline,[],top+.012,snowCaps);
}
function buildUnionPlaza({material,slab,panel,box,beam,shape,lettering,snowCaps}){
 const concrete=material('15233 ivory concrete frame',0xe0d9c6),soffit=material('15233 sheltered galleries',0x9b988a);
 const dark=material('15233 recessed office windows',0x253540,{roughness:.52});
 const metal=material('15233 painted steel braces',0xc9c8b6,{roughness:.56});
 const bronze=material('15233 balcony rails',0x5d6461);
 const b=unionBounds,[w,n,e,s]=b,base=4.28,roof=cornerOfficeRoofHeight('union'),pitch=(roof-base)/12;
 const inside=[w+6.7,n+6.7,e-6.7,s-6.7];
 slab(unionLobbyBounds,base,base,dark);
 for(const p of unionPiers)box(p,roof/2,.81,roof,.81,concrete);
 // Open galleries are in front of the glazing. Each chevron sits inside
 // its bay, rising from two low outer feet to one high central ridge.
 slab(inside,roof-.58,roof-base-.58,dark);
 for(let level=0;level<=12;level++){
  const y=base+level*pitch;
  slab(b,y,.24,soffit);
  eachSide(ring(b),(a,c,i)=>{
   const bays=i===0||i===2?2:4;
   const fascia=level===12?1.36:.86;
   panel(a,c,y-fascia/2,fascia,.48,concrete);
   if(level===12)return;
   const towardCenter=p=>[p[0]+(w+e-2*p[0])*.005,p[1]+(n+s-2*p[1])*.006];
   const start=towardCenter(a),end=towardCenter(c);
   panel(start,end,y+.43,.26,.14,concrete);panel(start,end,y+.77,.065,.07,bronze);
   for(let j=0;j<bays;j++){
    const left=mix(start,end,(j+.035)/bays),center=mix(start,end,(j+.5)/bays),right=mix(start,end,(j+.965)/bays);
    const apex=y+pitch-(level===11?1.31:.81);
    beam(left,y+.46,center,apex,.115,metal,true);
    beam(center,apex,right,y+.46,.115,metal,true);
    for(let post=1;post<4;post++)box(mix(left,right,post/4),y+.57,.055,.41,.055,bronze);
   }
  });
 }
 eachSide(ring(inside),(a,c,i)=>{
  for(let j=1;j<(i%2?22:14);j++)box(mix(a,c,j/(i%2?22:14)),(roof+base)/2,.065,roof-base-.20,.065,bronze);
 });
 lettering([w+8,s-7.96],[e-8,s-7.96],3.1,.97,'15233  VENTURA',{ink:'#e8e3ce',face:'bold 78px Arial'});
 if(snowCaps)shape(ring(b),[],roof+.014,snowCaps);
}
export function buildVenturaOfficeCorner(id,kit){
 if(id==='valley')buildValleyCenter(kit);
 else if(id==='valley-garage')buildValleyGarage(kit);
 else buildUnionPlaza(kit);
}
