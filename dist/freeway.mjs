import * as T from './vendor/three.module.min.js';
import {camarillo,footPassage,freewayVehiclePassages,freewayDeck,freewayEndRamps,freewayDeckHeight,freewayRamps,localRampSection,westLine,westPoint,westStrip,eastParapets,medianEnds,venturaCrossing} from './freeway-plan.mjs';
import {regional405Openings,riverUnder405} from './regional-roads-plan.mjs';

// One small print sheet supplies every freeway shield, portal name, closure
// marker and hidden keepsake. All surfaces join the existing static batches.
function freewayPrints(add,at){
 const c=document.createElement('canvas');c.width=512;c.height=256;
 const g=c.getContext('2d'),regions={};
 function text(str,x,y,size,ink='#fff7dc',font='Arial'){
  g.fillStyle=ink;g.font='bold '+size+'px '+font;g.textAlign='center';g.textBaseline='middle';g.fillText(str,x,y);
 }
 function tile(key,x,y,w,h,color,draw){
  regions[key]=[x,y,w,h];g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();
  g.fillStyle=color;g.fillRect(0,0,w,h);draw(w,h);g.restore();
 }
 function greenBorder(w,h){g.strokeStyle='#e2e3cb';g.lineWidth=2;g.strokeRect(4,4,w-8,h-8)}
 function shield(x,y){
  g.save();g.translate(x,y);g.fillStyle='#eeeace';
  g.beginPath();g.moveTo(0,4);g.quadraticCurveTo(13,9,29,2);g.quadraticCurveTo(45,9,58,4);g.quadraticCurveTo(58,48,29,58);g.quadraticCurveTo(0,48,0,4);g.fill();
  g.clip();g.fillStyle='#243d73';g.fillRect(2,15,54,39);
  g.fillStyle='#a8413a';g.fillRect(2,5,54,12);text('INTERSTATE',29,11,7);text('405',29,33,24);g.restore();
 }
 tile('entry',0,0,256,74,'#315e4e',(w,h)=>{greenBorder(w,h);shield(12,7);text('NORTH',158,22,21);text('FREEWAY',159,49,28)});
 regions.shield=[12,7,58,59];
 tile('exit',256,0,256,38,'#315e4e',(w,h)=>{greenBorder(w,h);text('VENTURA BLVD  ↗',128,20,25)});
 tile('parking',256,38,256,36,'#315e4e',(w,h)=>{greenBorder(w,h);text('GALLERIA PARKING  ↗',128,19,20)});
 tile('street',0,74,256,48,'#294f45',(w,h)=>{greenBorder(w,h);text('CAMARILLO ST',128,18,23);text('PEDESTRIAN PASSAGE',128,36,12)});
 tile('closed',256,74,256,48,'#f0deaf',(w,h)=>{g.strokeStyle='#444740';g.strokeRect(4,4,w-8,h-8);text('PASSAGE CLOSED',128,26,25,'#393d36')});
 tile('arcade',0,123,192,130,'#293b40',()=>{
  g.strokeStyle='#405458';g.lineWidth=1;
  for(let x=0;x<192;x+=8){g.beginPath();g.moveTo(x,0);g.lineTo(x,130);g.stroke()}
  for(let y=0;y<130;y+=8){g.beginPath();g.moveTo(0,y);g.lineTo(192,y);g.stroke()}
  const sprite=['00100000100','00010001000','00111111100','01101110110','11111111111','10111111101','10100000101','00011011000'];
  sprite.forEach((row,r)=>[...row].forEach((v,k)=>{if(v==='1'){g.fillStyle=r<4?'#edbf76':'#d98c67';g.fillRect(52+k*8,16+r*8,7,7)}}));
  text('HI-SCORE',96,94,15,'#9ebbad','monospace');text('001981',96,115,20,'#e8cd99','monospace');
 });
 tile('ticket',194,127,310,112,'#cfa66c',(w,h)=>{
  g.fillStyle='#eed7a4';g.fillRect(4,4,w-8,h-8);
  g.strokeStyle='#96563e';g.lineWidth=2;g.strokeRect(10,10,290,92);
  text('PACIFIC FOUR',146,35,27,'#794633','Georgia');text('A D M I T    O N E',145,68,20,'#794633');
  text('SHERMAN OAKS  •  1981',145,88,10,'#794633');g.setLineDash([3,4]);g.beginPath();g.moveTo(263,8);g.lineTo(263,103);g.stroke();
  g.rotate(-Math.PI/2);text('00405',-56,283,14,'#794633','monospace');
 });
 tile('ground',194,239,310,17,'#315e4e',()=>{
  text('GROUND ACCESS  •  KEEP EXPLORING',155,9,14);
 });
 const tex=new T.CanvasTexture(c);tex.name='Freeway signs and tunnel keepsakes';tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const mat=new T.MeshBasicMaterial({map:tex});
 const axis=new T.Vector3(0,1,0);
 return function print(id,a,b,y,h){
  const [x,v,w,d]=regions[id],p=at(a,y),q=at(b,y);
  const plane=new T.PlaneGeometry(p.distanceTo(q),h),uv=plane.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(x+.8+uv.getX(i)*(w-1.6))/512,1-(v+.8+(1-uv.getY(i))*(d-1.6))/256);
  const angle=-Math.atan2(q.z-p.z,q.x-p.x);
  add(plane,mat,p.add(q).multiplyScalar(.5),new T.Quaternion().setFromAxisAngle(axis,angle));plane.dispose();
 };
}
// Baked portal falloff and small pools of amber light on one 256 × 128 sheet.
// The four quads use the same longitudinal coordinate and respond to the
// existing daylight settings. No extra scene lights or shadow maps are used.
function linePassage(add,at,passage,deck){
 const c=document.createElement('canvas');c.width=256;c.height=128;
 const ctx=c.getContext('2d'),img=ctx.createImageData(c.width,c.height);
 for(let y=0;y<128;y++)for(let x=0;x<256;x++){
  const u=x/255,dist=Math.min(u,1-u);
  const edge=Math.max(0,1-dist/.32),sky=.24+.76*edge*edge;
  const floor=y<40,ceiling=y>=100;
  const wallH=(y-40)/59;
  const cone=Math.max(0,Math.cos((x-22)*Math.PI/20))**5;
  const lamp=cone*(floor?.06:ceiling?.11:.26*(1-wallH*.72));
  const grain=((x*1597+y*2369+(x*y%11)*251)%19-9)*.31;
  let base=floor?[91,94,93]:ceiling?[139,134,125]:wallH>.79?[124,120,108]:[179,170,151];
  if(floor&&x%35===14)base=[65,69,68];
  if(!floor&&!ceiling&&(x%37===15||y===78))base=base.map(v=>v*.88);
  const i=4*(y*256+x);
  for(let k=0;k<3;k++)img.data[i+k]=base[k]*sky+lamp*[88,57,24][k]+grain;
  img.data[i+3]=255;
 }
 ctx.putImageData(img,0,0);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const mat=new T.MeshStandardMaterial({map:tex,roughness:.92});
 function face(points,uv){
  const geo=new T.BufferGeometry(),vertices=points.map(([x,y,z])=>at([x,z],y));
  geo.setFromPoints(vertices);geo.setIndex([0,1,2,0,2,3]);geo.setAttribute('uv',new T.Float32BufferAttribute(uv.flatMap(([x,y])=>[(.5+x*255)/256,1-(y+.5)/128]),2));geo.computeVertexNormals();add(geo,mat);geo.dispose();
 }
 const {west:w,east:e}=deck,n=passage.north+.025,s=passage.south-.025,roof=passage.height-.012;
 face([[w,.044,n],[w,.044,s],[e,.044,s],[e,.044,n]],[[0,0],[0,39],[1,39],[1,0]]);
 face([[w,roof,n],[e,roof,n],[e,roof,s],[w,roof,s]],[[0,100],[1,100],[1,127],[0,127]]);
 face([[w,0,n],[e,0,n],[e,roof,n],[w,roof,n]],[[0,99],[1,99],[1,40],[0,40]]);
 face([[e,0,s],[w,0,s],[w,roof,s],[e,roof,s]],[[1,99],[0,99],[0,40],[1,40]]);
}
export function buildFreeway(api){
 const {add,quad,asphalt,curb,buff,joint,iron,metal,gold,paint,glow,clay,original,renovated}=api;
 const at=(p,y)=>api.at(westPoint(p),y),box=(p,...rest)=>api.box(westPoint(p),...rest);
 function panel(a,b,...rest){
  const pts=westLine(a,b);for(let i=1;i<pts.length;i++)api.panel(pts[i-1],pts[i],...rest);
 }
 const beam=(a,ay,b,by,...rest)=>api.beam(westPoint(a),ay,westPoint(b),by,...rest);
 function slab([w,n,e,s],top,h,mat){
  const ring=westStrip(w,n,e,s);
  api.shape(ring,[],top,mat);
  for(let i=0;i<ring.length;i++){
   const a=ring[i],b=ring[(i+1)%ring.length];
   quad([api.at(a,top-h),api.at(b,top-h),api.at(b,top),api.at(a,top)],mat);
  }
  // Ventura passes under this deck.
  const side=westLine([w,n],[w,s]);
  for(let i=1;i<side.length;i++){
   const [x1,z1]=side[i-1],[x2,z2]=side[i],width=e-w;
   quad([[x1,z1],[x1+width,z1],[x2+width,z2],[x2,z2]].map(p=>api.at(p,top-h)),mat);
  }
 }
 // Every flat filled polygon in this assembly is an axis-aligned road surface.
 const shape=(points,holes,y,mat)=>api.shape(westStrip(points[0][0],points[0][1],points[2][0],points[2][1]),holes,y,mat);
 const {west,east,north,south,height}=freewayDeck;
 const crossing=venturaCrossing;
 function subtract(runs,gaps){
  for(const [lo,hi] of gaps)runs=runs.flatMap(([a,b])=>hi<=a||lo>=b?[[a,b]]:[[a,Math.max(a,lo)],[Math.min(b,hi),b]].filter(([p,q])=>q>p));
  return runs;
 }
 const westWalls=subtract([[medianEnds.north,medianEnds.south]],regional405Openings.filter(o=>o.side==='west').map(o=>[o.from,o.to]));
 const eastWalls=subtract(eastParapets,regional405Openings.filter(o=>o.side==='east').map(o=>[o.from,o.to]));
 const road=camarillo,clear=height-.91,center=(west+east)/2;
 const print=freewayPrints(add,at);
 const rect=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];
 const stripe=(a,b,y,width,mat)=>panel(a,b,y,.01,width,mat);
 // Add exact grade boundaries to modestly spaced cross-sections, keeping both
 // the eased crest and the level toe aligned with the physical road surface.
 function deckStations(a,b){
  const count=Math.max(1,Math.ceil((b-a)/12));
  const values=Array.from({length:count+1},(_,i)=>a+(b-a)*i/count);
  for(const r of Object.values(freewayEndRamps))for(const z of[r.crest,r.foot])if(z>a&&z<b)values.push(z);
  return [...new Set(values)].sort((x,y)=>x-y);
 }
 function deckStripe(x,a,b,width,mat,dy=.015){
  const zs=deckStations(a,b),half=width/.31/2;
  for(let i=1;i<zs.length;i++){
   const n=zs[i-1],s=zs[i],nh=freewayDeckHeight(n)+dy,sh=freewayDeckHeight(s)+dy;
   quad([at([x-half,n],nh),at([x-half,s],sh),at([x+half,s],sh),at([x+half,n],nh)],mat);
  }
 }
 function deckRail(x,a,b,low,high,width,mat){
  const zs=deckStations(a,b),half=width/.31/2;
  const taper=z=>Math.max(0,Math.min(1,(z-medianEnds.north)/16,(medianEnds.south-z)/16));
  for(let i=1;i<zs.length;i++){
   const n=zs[i-1],s=zs[i],nh=freewayDeckHeight(n),sh=freewayDeckHeight(s),nt=taper(n),st=taper(s);
   const p=[at([x-half,n],nh+low*nt),at([x+half,n],nh+low*nt),at([x+half,s],sh+low*st),at([x-half,s],sh+low*st),
    at([x-half,n],nh+high*nt),at([x+half,n],nh+high*nt),at([x+half,s],sh+high*st),at([x-half,s],sh+high*st)];
   for(const face of[[4,7,6,5],[3,0,1,2],[0,3,7,4],[2,1,5,6],[1,0,4,5],[3,2,6,7]])quad(face.map(k=>p[k]),mat);
  }
 }
 function endRoad(a,b){
  const zs=deckStations(a,b),positions=[],uv=[],indices=[];
  for(let i=0;i<zs.length;i++){
   const z=zs[i],h=freewayDeckHeight(z);
   for(const x of[west,east]){const p=at([x,z],h);positions.push(p.x,p.y,p.z);uv.push(p.x,p.z)}
   if(i){const k=(i-1)*2;indices.push(k,k+2,k+3,k,k+3,k+1)}
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geometry.setIndex(indices);geometry.computeVertexNormals();add(geometry,asphalt);geometry.dispose();
  for(let i=1;i<zs.length;i++){
   const n=zs[i-1],s=zs[i],nh=freewayDeckHeight(n),sh=freewayDeckHeight(s);
   for(const [x,flip]of[[west,false],[east,true]]){
    const side=[at([x,n],nh-.888),at([x,s],sh-.888),at([x,s],sh-.018),at([x,n],nh-.018)];
    quad(flip?side.reverse():side,curb);
    // Tapered retaining fill ends below the ground surface at each toe.
    const fill=[at([x,n],-.24),at([x,s],-.24),at([x,s],Math.max(-.24,sh-.20)),at([x,n],Math.max(-.24,nh-.20))];
    quad(flip?fill.reverse():fill,buff);
   }
  }
 }
 const foot=footPassage;
 // Camarillo ends on each side at a curb with a flush cut into the footway.
 // Approach striping and the full-width road stop short of the concrete apron.
 const approaches=[[road.west,west-foot.apron],[east+foot.apron,road.east]];
 for(const [a,b] of approaches)shape(rect([a,road.north,b,road.south]),[],.018,asphalt);
 for(const [a,b] of [[road.west,west],[east,road.east]])
  slab([a,road.north-3,b,road.north+.9],.11,.13,curb);
 for(const [a,b] of [[road.west,west],[east,-78],[-52,road.east]])
  slab([a,road.south-.9,b,road.south+3],.11,.13,curb);
 for(const [a,b] of [[road.west,west-foot.apron-4],[east+foot.apron+2,-79],[-51,road.east-6]]){
  for(const z of [road.center-.36,road.center+.36])stripe([a,z],[b,z],.032,.082,gold);
 }
 for(const [x,dir] of [[west,-1],[east,1]]){
  const approach=x+dir*foot.apron;
  const bounds=[Math.min(x,approach),Math.max(x,approach)];
  slab([bounds[0],road.north,bounds[1],road.south],.024,.07,curb);
  for(const [a,b] of [[road.north,foot.north],[foot.south,road.south]]){
   panel([approach,a],[approach,b],.085,.12,.16,buff);
   // Paired cast concrete bollards frame a clear, step-free pedestrian entry.
   const z=a===road.north?foot.north-1.25:foot.south+1.25;
   box([approach-dir*1.7,z],.405,.27,.78,.27,buff);
   box([approach-dir*1.7,z],.62,.278,.065,.278,gold);
  }
 }
 // Keep the historical foot passage, Ventura and the river opening, and
 // cut three separate wide vehicle portals through the existing retaining fill.
 const flatNorth=freewayEndRamps.north.crest,flatSouth=freewayEndRamps.south.crest;
 for(const [a,b] of subtract([[flatNorth,foot.north],[foot.south,crossing.north],[crossing.south,flatSouth]],[riverUnder405,...freewayVehiclePassages.map(p=>[p.z-p.halfWidth,p.z+p.halfWidth])])){
  slab([west,a,east,b],height-.20,height+.04,buff);
  for(const x of [west,east])for(let z=a+10;z<b-1;z+=25){
   box([x,z],(height-1)/2,.052,height-.93,.059,joint);
  }
 }
 slab([west,foot.north,east,foot.south],height-.20,height-.20-foot.height,buff);
 slab([west,flatNorth,east,flatSouth],height-.018,.87,curb);
 shape(rect([west,flatNorth,east,flatSouth]),[],height,asphalt);
 endRoad(north,flatNorth);endRoad(flatSouth,south);
 for(const x of [west+3,center-2.8,center+2.8,east-2.4]){
  if(x===east-2.4){
   for(const [a,b] of eastWalls)deckStripe(x,a,b,.11,paint);
  }else if(x===west+3){for(const [a,b] of westWalls)deckStripe(x,a,b,.11,paint)}
  else deckStripe(x,medianEnds.north,medianEnds.south,.11,gold);
 }
 for(const x of [west+16,west+30,center+15,center+29]){
  for(let z=medianEnds.north+5;z<medianEnds.south-11;z+=31)deckStripe(x,z,z+11,.10,paint,.014);
 }
 // A low concrete median and outside parapets, with breaks for the ramp merges.
 for(const [x,a,b] of [[center,medianEnds.north,medianEnds.south],...westWalls.map(([a,b])=>[west,a,b]),...eastWalls.map(([a,b])=>[east,a,b])]){
  deckRail(x,a,b,0,.5,.47,curb);
  deckRail(x,a,b,.46,.68,.25,buff);
 }
 // Small shoulder signs identify the descents without closing a traffic lane.
 for(const [crest,dir]of[[flatNorth,1],[flatSouth,-1]]){
  const sx=dir>0?east+12:west-12,z=crest+dir*8,front=z+dir*.88;
  for(const dx of[-6,6])box([sx+dx,z],(height+2.44)/2,.095,height+2.44,.095,metal);
  box([sx,z],height+2.02,5.14,.52,.16,iron);
  print('ground',[sx-8.12*dir,front],[sx+8.12*dir,front],height+2.02,.44);
 }
 for(const x of [west+.6,east-.6]){
  box([x,(crossing.north+crossing.south)/2],clear+.12,.48,.36,(crossing.south-crossing.north)*.31+.50,buff);
  for(const z of [crossing.north,crossing.south])box([x,z],clear*.5,.63,clear,.41,curb);
 }
 linePassage(add,at,foot,freewayDeck);
 // Small amber bulkheads are fixed to the ceiling, above the walking envelope.
 for(let x=west+8;x<east-2;x+=14){
  box([x,road.center],foot.height-.062,.42,.07,.20,iron);
  box([x,road.center],foot.height-.110,.34,.035,.14,glow);
 }
 for(const [x,dir] of [[east,1],[west,-1]]){
  const frame=x+dir*.48;
  const front=frame+dir*.25;
  for(const z of [foot.north-.36,foot.south+.36]){
   box([frame,z],foot.height/2,.25,foot.height,.21,curb);
  }
  box([frame,road.center],foot.height+.10,.27,.20,2.13,curb);
  box([frame,road.center],foot.height+.48,.12,.56,2.54,iron);
  print('street',[front,road.center+3.85*dir],[front,road.center-3.85*dir],foot.height+.48,.46);
 }
 renovated(()=>{
  for(const [x,dir] of [[east,1],[west,-1]]){
   slab([x-.30,foot.north,x+.30,foot.south],foot.height,foot.height+.04,curb);
   const face=x+dir*.41;
   for(let y=.37;y<foot.height;y+=.4)panel([face,foot.north],[face,foot.south],y,.015,.015,joint);
   for(let i=0;i<5;i++){
    for(let z=foot.north+(i%2?.55:1.15);z<foot.south;z+=1.38){
     box([face,z],.18+i*.40,.016,.38,.014,joint);
    }
   }
   print('closed',[face+dir*.11,road.center+2.0*dir],[face+dir*.11,road.center-2.0*dir],1.39,.27);
  }
 });
 original(()=>{
  // Both keepsakes sit at eye level, facing into the original foot passage.
  const nz=foot.north+.10,sz=foot.south-.10;
  box([center+1,nz],1.50,.74,.51,.035,clay);
  print('arcade',[center-.12,nz+.10],[center+2.12,nz+.10],1.50,.46);
  box([center-1.8,sz],1.39,.55,.23,.035,iron);
  print('ticket',[center-.98,sz-.10],[center-2.62,sz-.10],1.39,.19);
 });
 // Warm red aggregate panels at the bridge ends echo the poured, scored
 // concrete around the district. Keep all relief tight to its retaining face.
 for(const [x,dir] of [[west,-1],[east,1]])for(const [start,end] of [[foot.north-6,foot.north-1.1],[foot.south+1.1,foot.south+6]]){
  const cx=x+.10*dir,mid=(start+end)/2;
  box([cx,mid],clear*.5,.067,clear,(end-start)*.31,clay);
  for(let z=start+.4;z<end;z+=.78)box([cx+.14*dir,z],clear*.5,.045,clear,.035,buff);
 }
 // The ramps join the outside northbound lane. Shared
 // cross sections provide the same grade to the mesh and the walker.
 const rampSegments=32;
 for(const [index,ramp] of freewayRamps.entries()){
  const paving=[],uv=[],triangles=[];
  for(let i=0;i<=rampSegments;i++){
   const cross=localRampSection(ramp,i/rampSegments);
   for(const side of [-1,1]){
    const point=at([cross.x+side*cross.halfWidth,cross.z],cross.height+.033);
    paving.push(point.x,point.y,point.z);uv.push(point.x,point.z);
   }
   if(i<rampSegments){
    const k=i*2;
    if(ramp.end<ramp.start)triangles.push(k,k+1,k+3,k,k+3,k+2);
    else triangles.push(k,k+3,k+1,k,k+2,k+3);
   }
  }
  const ribbon=new T.BufferGeometry();
  ribbon.setAttribute('position',new T.Float32BufferAttribute(paving,3));
  ribbon.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  ribbon.setIndex(triangles);ribbon.computeVertexNormals();add(ribbon,asphalt);ribbon.dispose();
  for(let i=0;i<rampSegments;i++){
   const a=localRampSection(ramp,i/rampSegments),b=localRampSection(ramp,(i+1)/rampSegments);
   for(const side of [-1,1]){
    const p=[a.x+side*a.halfWidth,a.z],q=[b.x+side*b.halfWidth,b.z];
    if((p[0]+q[0])*.5<east-.2)continue;
    const wall=[at(p,-.02),at(q,-.02),at(q,b.height+.03),at(p,a.height+.03)];
    quad((side===1)===(ramp.end<ramp.start)?wall:wall.reverse(),buff);
    if(i>2)beam(p,a.height+.20,q,b.height+.20,.25,curb,true);
    const inset=side*1.05;
    beam([p[0]-inset,p[1]],a.height+.048,[q[0]-inset,q[1]],b.height+.048,.076,side<0?gold:paint,true);
   }
  }
  const isEntry=ramp.id==='ventura-on', s=localRampSection(ramp,isEntry ? .13 : .96);
  const x=Math.max(east+1.75,s.x+s.halfWidth+(isEntry?16:4)),z=s.z;
  // Mount the exit blades above deck level before the traffic diverges.
  const base=isEntry?0:height;
  box([x,z],(base+3)/2,.10,base+3,.10,metal);
  box([x,z],base+2.74,3.44,.87,.12,iron);
  print(isEntry?'entry':index===1?'exit':'parking',[x-5.20,z+.24],[x+5.20,z+.24],base+2.74,.78);
 }
 // Simple concrete portal frames make the driveable openings unmistakable.
 // Their heads sit above the slab underside, preserving 4.76 m of clearance.
 // Wall-mounted amber strips add depth without introducing new GPU lights.
 for(const passage of freewayVehiclePassages){
  const roof=height-.888,n=passage.z-passage.halfWidth,s=passage.z+passage.halfWidth;
  for(const [edge,dir] of [[west,-1],[east,1]]){
   const frame=edge+dir*.55;
   for(const z of [n-.65,s+.65])box([frame,z],roof/2,.42,roof,.40,curb);
   box([frame,passage.z],roof+.14,.42,.28,(s-n)*.31+.80,curb);
   const front=frame+dir*.75;
   api.sign(westPoint([front,passage.z+12*dir]),westPoint([front,passage.z-12*dir]),roof+.48,.43,
    passage.name.toUpperCase()+'  •  THROUGH ROAD',7);
  }
  for(let x=west+10;x<east-7;x+=24)for(const z of [n+.12,s-.12]){
   box([x,z],3.9,.74,.18,.035,iron);
   box([x,z+(z<passage.z?.08:-.08)],3.9,.64,.10,.025,glow);
  }
 }
 // Two girders frame the long opening over Ventura, preserving the boulevard below.
 for(const x of [west+14,east-14])panel([x,crossing.north],[x,crossing.south],clear-.13,.44,.44,joint);
}
