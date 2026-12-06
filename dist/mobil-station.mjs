import * as T from './vendor/three.module.min.js';
import {mobilStation,mobilWorldPoint,mobilWorldBounds} from './mobil-station-plan.mjs';

// The red o, round island canopies and cylindrical dispensers belong to the
// same Noyes / Chermayeff & Geismar design program: https://cghnyc.com/work/project/mobil
const M=.31,blueInk='#17438b',redInk='#d52c39',warmWhite='#ffffff';
const atlasCells={
 mark:[0,0,600,236],meter:[608,0,206,216],service:[0,240,525,75],
 shop:[0,322,525,184],bay:[530,322,489,184],self:[611,221,364,76],
 pumpBand:[820,0,196,102],bayNumbers:[822,112,194,99]
};
function wordmark(g,W,H){
 g.fillStyle=warmWhite;g.fillRect(0,0,W,H);
 const sx=W/600,sy=H/236;g.scale(sx,sy);
 const disc=(x,y,r,color)=>{g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill()};
 // Draw the contemporary geometric letterforms in a fixed layout so the
 // red o keeps its proper shape and position without a network font.
 g.fillStyle=blueInk;g.beginPath();g.moveTo(40,189);g.lineTo(40,44);g.lineTo(73,44);
 g.lineTo(111,129);g.lineTo(149,44);g.lineTo(183,44);g.lineTo(183,189);g.lineTo(153,189);
 g.lineTo(153,97);g.lineTo(121,169);g.lineTo(101,169);g.lineTo(70,98);g.lineTo(70,189);g.closePath();g.fill();
 disc(251,135,56,redInk);disc(251,135,29,warmWhite);
 g.fillStyle=blueInk;g.fillRect(325,42,28,147);
 disc(378,135,56,blueInk);disc(378,135,29,warmWhite);
 g.fillStyle=blueInk;g.fillRect(455,81,28,108);g.fillRect(455,42,28,27);g.fillRect(509,42,28,147);
}
function stationAtlas(canvasMap){
 return canvasMap(1024,512,g=>{
  g.fillStyle=warmWhite;g.fillRect(0,0,1024,512);
  function cell(key,draw){
   const [x,y,w,h]=atlasCells[key];
   g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();draw(g,w,h);g.restore();
  }
  function line(s,x,y,size,color,weight=700){
   g.fillStyle=color;g.font=weight+' '+size+'px Arial, sans-serif';g.fillText(s,x,y);
  }
  cell('mark',wordmark);
  cell('meter',(_g,w,h)=>{
   g.fillStyle='#c0c4be';g.fillRect(0,0,w,h);g.fillStyle='#eee9d7';g.fillRect(4,4,w-8,h-8);
   g.textBaseline='middle';g.textAlign='center';
   line('SALE',w/2,17,16,'#303a39');line('GALLONS',w/2,108,16,'#303a39');
   for(const [y,digits] of [[33,'0976'],[124,'0723']]){
    g.fillStyle='#727974';g.fillRect(20,y,166,51);
    for(let i=0;i<4;i++){
     g.fillStyle=i===3?'#a53336':'#272f31';g.fillRect(24+i*39,y+4,35,43);
     g.fillStyle='#f2edcc';g.font='bold 33px monospace';g.fillText(digits[i],41+i*39,y+26);
    }
   }
   g.fillStyle=blueInk;g.fillRect(12,187,w-24,18);line('UNLEADED',w/2,197,12,'#fffaf0');
  });
  cell('service',(_g,w,h)=>{
   g.fillStyle=warmWhite;g.fillRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle';
   line('SERVICE & LUBRICATION',w/2,h*.52,34,blueInk);
  });
  cell('shop',(_g,w,h)=>{
   const glow=g.createLinearGradient(0,0,0,h);glow.addColorStop(0,'#8e9e91');glow.addColorStop(.32,'#475c57');glow.addColorStop(1,'#787365');
   g.fillStyle=glow;g.fillRect(0,0,w,h);
   for(let y=53;y<=142;y+=41){
    for(let i=0;i<11;i++){
     const x=18+i*28;g.fillStyle=['#eee2b8','#b66343','#849b9b','#9baf77'][(i+y)%4];g.fillRect(x,y,17,24);
     g.fillStyle='#dad7bc';g.fillRect(x+2,y+8,13,6);
    }
    g.fillStyle='#a09986';g.fillRect(11,y+24,323,5);
   }
   g.fillStyle='#4e5552';g.fillRect(350,41,140,116);g.fillStyle='#caad83';g.fillRect(344,116,168,14);
   g.fillStyle='#e5d6aa';g.fillRect(44,17,137,5);g.fillRect(300,17,149,5);
  });
  cell('bay',(_g,w,h)=>{
   g.fillStyle='#b6b9af';g.fillRect(0,0,w,h);
   for(let j=0;j<6;j++){
    const y=j*30;g.fillStyle='#cecec1';g.fillRect(0,y+1,w,3);g.fillStyle='#858e86';g.fillRect(0,y+27,w,3);
   }
   const sky=g.createLinearGradient(0,44,0,81);sky.addColorStop(0,'#304b5b');sky.addColorStop(1,'#8da0a1');
   for(let i=0;i<5;i++){
    const x=15+i*94;g.fillStyle='#6e786e';g.fillRect(x,46,82,36);g.fillStyle=sky;g.fillRect(x+3,49,76,30);
   }
   g.fillStyle='#646d66';g.fillRect(w*.5-10,h-24,20,4);
  });
  cell('self',(_g,w,h)=>{g.fillStyle=blueInk;g.fillRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle';line('SELF SERVICE',w/2,h*.52,35,warmWhite)});
  cell('pumpBand',(_g,w,h)=>{g.fillStyle=redInk;g.fillRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle';line('Regular',w/2,h*.52,36,warmWhite)});
  cell('bayNumbers',(_g,w,h)=>{g.fillStyle=blueInk;g.fillRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle';line('Auto Care',w/2,h*.52,33,warmWhite)});
 });
}
export function buildMobilStation(kit){
 const {canvasMap,material,white,curb,metal,dark,asphalt,paint,snowCaps}=kit;
 const point=mobilWorldPoint,turn=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI);
 const slab=(bounds,...args)=>kit.slab(mobilWorldBounds(bounds),...args);
 const box=(p,y,w,h,d,m,yaw=0)=>kit.box(point(p),y,w,h,d,m,yaw+Math.PI);
 const beam=(a,ay,b,by,...args)=>kit.beam(point(a),ay,point(b),by,...args);
 const cylinder=(p,...args)=>kit.cylinder(point(p),...args);
 const shape=(outline,holes,...args)=>kit.shape(outline.map(point),holes.map(hole=>hole.map(point)),...args);
 const at=(p,y)=>kit.at(point(p),y);
 const add=(geometry,m,p,q=new T.Quaternion(),scale)=>kit.add(geometry,m,p,turn.clone().multiply(q),scale);
 const station=mobilStation.model,[w,n,e,s]=station.bounds;
 const porcelain=material('Mobil porcelain enamel',0xf1efe6,{roughness:.49});
 const blue=material('Mobil cobalt blue',0x17438b,{roughness:.48});
 const scarlet=material('Mobil vermilion enamel',0xce2737,{roughness:.43});
 const steel=material('Mobil brushed aluminum',0xa5afab,{metalness:.54,roughness:.42});
 const rubber=material('Mobil pump hoses',0x282e30,{roughness:.87});
 const light=material('Mobil canopy lamp lenses',0xe7e3cb,{emissive:0xe6cfa8,emissiveIntensity:.34});
 const map=stationAtlas(canvasMap);map.name='Mobil wordmark, fuel dispensers and service windows';
 const signs=material('Mobil printed station graphics',0xffffff,{map,roughness:.51,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.13});
 const up=new T.Vector3(0,1,0),unit=new T.Vector3(1,1,1),orientation=new T.Quaternion();
 const cells={};
 for(const [key,[x,y,W,H]] of Object.entries(atlasCells)){
  const geo=new T.PlaneGeometry(1,1),uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(x+1+uv.getX(i)*(W-2))/1024,1-(y+H-1-uv.getY(i)*(H-2))/512);
  cells[key]=geo;
 }
 function face(key,p,y,width,height,yaw=0){
  add(cells[key],signs,at(p,y),orientation.setFromAxisAngle(up,yaw),new T.Vector3(width,height,1));
 }
 function offset(p,x,z,yaw=0){
  return [p[0]+(Math.cos(yaw)*x+Math.sin(yaw)*z)/M,p[1]+(-Math.sin(yaw)*x+Math.cos(yaw)*z)/M];
 }
 function twoFaces(key,p,center,width,height,depth,yaw=0){
  face(key,offset(p,0,depth/2+.01,yaw),center,width,height,yaw);
  face(key,offset(p,0,-depth/2-.01,yaw),center,width,height,yaw+Math.PI);
 }
 const rectangle=([a,b,c,d])=>[[a,b],[c,b],[c,d],[a,d]];
 // A flush apron and two separate drive mouths leave a continuous pedestrian
 // strip on Sepulveda and generous approaches on either side of the pole.
 const [back,north,,south]=station.lot;
 shape(station.lotOutline,[],.006,asphalt);
 // The sidewalk bends with the road. Two curb cuts meet the actual turns
 // of the driving route, leaving the middle stretch a continuous footway.
 const walk=(a,b)=>[...station.edgeLine(a,b),...station.edgeLine(a,b,5.6).reverse()];
 shape(walk(north,south),[],.022,curb);
 shape([[back+1,north+2],...station.edgeLine(north+2,south-2,5.6),[back+1,south-2]],[],.013,curb);
 for(const [a,b] of [[842,938],[957,south]]){
  const edge=station.edgeLine(a,b,.3);
  for(let i=1;i<edge.length;i++){
   const p=edge[i-1],q=edge[i],dx=q[0]-p[0],dz=q[1]-p[1];
   box([(q[0]+p[0])/2,(q[1]+p[1])/2],.063,.17,.12,Math.hypot(dx,dz)*M,curb,Math.atan2(dx,dz));
  }
 }
 const joint=material('Mobil concrete score lines',0x999e92);
 for(const z of [846,891,940]){
  const x0=e+2,x1=station.westCurb(z)-5.7;
  box([(x0+x1)/2,z],.017,(x1-x0)*M,.008,.025,joint);
 }
 box([406,(north+south)/2],.017,.025,.008,(south-north-6)*M,joint);

 slab(station.bounds,station.shopRoof-.22,station.shopRoof-.22,porcelain);
 slab(station.shopCoping,station.shopRoof,.23,porcelain);
 box([e+.48,(n+s)/2],3.91,.18,.12,(s-n)*M,blue);
 box([e+.52,(n+s)/2],.34,.20,.48,(s-n)*M,blue);
 slab([w-1,n-2,e+4.30,s+2],.12,.11,curb);
 // The service bays, shop windows and door face east toward Sepulveda.
 const streetYaw=Math.PI/2;
 for(const z of [n+18,n+42]){
  box([e+.32,z],1.73,.165,3.08,6.49,steel);
  face('bay',[e+.64,z],1.73,6.25,2.89,streetYaw);
 }
 face('mark',[e+.99,n+7],3.57,3.76,1.28,streetYaw);
 face('service',[e+.93,n+33],3.58,8.83,.67,streetYaw);
 for(const [z,yaw] of [[n-.12,Math.PI],[s+.12,0]])
  face('mark',[(w+e)/2,z],2.66,4.8,1.84,yaw);
 const shopZ=s-23,doorZ=station.entrance[1];
 box([e+.48,shopZ],1.94,.17,2.28,5.08,dark);
 face('shop',[e+.82,shopZ],1.94,4.93,2.12,streetYaw);
 for(const offsetZ of [-7.55,0,7.55])box([e+.92,shopZ+offsetZ],1.94,.13,2.22,.045,steel);
 box([e+.42,doorZ],1.43,.17,2.56,1.37,steel);
 box([e+.76,doorZ],1.53,.073,2.05,1.08,dark);
 box([e+.99,doorZ-1.35],1.16,.12,.045,.33,white);
 face('bayNumbers',[e+.87,s-16],3.36,3.16,.64,streetYaw);
 // Roof curves are actual geometry, so the mushroom silhouettes read from
 // across the road, from the region map viewpoints and from the DeLorean.
 const canopyR=station.canopyRadius;
 const lip=new T.CylinderGeometry(canopyR,canopyR,.15,48);
 const soffit=new T.CylinderGeometry(canopyR,canopyR*.90,.25,48);
 for(const p of station.canopies){
  const [cx,cz]=p,r=station.islandHalfWidth,straight=station.islandHalfLength-r;
  box(p,.095,2*r,.19,2*straight,curb);
  for(const d of [-straight,straight])cylinder(offset(p,0,d),.095,r,.19,curb,true);
  cylinder(p,2.55,.207,4.82,porcelain,true);cylinder(p,.37,.225,.37,steel,true);
  cylinder(p,4.79,.51,.18,steel,true);
  add(soffit,white,at(p,station.canopyBottom+.125),new T.Quaternion(),unit);
  add(lip,porcelain,at(p,station.canopyTop-.075),new T.Quaternion(),unit);
  for(const sx of [-1,1])for(const sz of [-1,1])
   box(offset(p,sx*2.38,sz*2.25),station.canopyBottom-.006,.44,.048,.44,light);
  for(const f of [-1,1]){
   const pump=offset(p,0,f*2.1);
   cylinder(pump,.69,.395,.99,scarlet,true);
   cylinder(pump,.36,.409,.12,steel,true);cylinder(pump,1.33,.405,.54,porcelain,true);
   cylinder(pump,1.63,.413,.086,steel,true);cylinder(pump,1.79,.345,.27,porcelain,true);
   for(const side of [-1,1]){
    const yaw=side*Math.PI/2;
    const meter=offset(pump,0,.381,yaw);
    box(meter,1.39,.423,.42,.068,steel,yaw);
    face('meter',offset(pump,0,.424,yaw),1.39,.396,.397,yaw);
    face('pumpBand',offset(pump,0,.399,yaw),.842,.400,.22,yaw);
    face('mark',offset(pump,0,.349,yaw),1.795,.44,.17,yaw);
   }
   // A real hose loop is readable even when viewed from along the island.
   const path=[[.14,1.55,.21],[.50,1.38,.29],[.56,.60,.30],[.48,.37,.29],[.31,.34,.29],[.21,.51,.30],[.24,1.12,.29]];
   for(let j=1;j<path.length;j++){
    const a=path[j-1],b=path[j];beam(offset(pump,a[0],a[2]),a[1],offset(pump,b[0],b[2]),b[1],.024,rubber);
   }
   beam(offset(pump,.24,.29),1.12,offset(pump,.25,.20),1.31,.043,dark);
   beam(offset(pump,.25,.20),1.31,offset(pump,.22,.07),1.37,.020,steel);
  }
  if(snowCaps){
   const ring=Array.from({length:48},(_,i)=>offset(p,canopyR*.987*Math.cos(i*Math.PI/24),canopyR*.987*Math.sin(i*Math.PI/24)));
   shape(ring,[],station.canopyTop+.013,snowCaps);
  }
 }
 // Two upright, correctly reading faces serve northbound and southbound
 // drivers. Separate panels retain crisp letters even against a bright sky.
 const sign=station.sign;
 box(sign.p,.15,.96,.30,.96,curb);
 const poleTop=sign.y-sign.height/2;
 box(sign.p,poleTop/2,.42,poleTop,.40,steel,sign.yaw);
 box(sign.p,sign.y,sign.width,sign.height,sign.depth,porcelain,sign.yaw);
 twoFaces('mark',sign.p,sign.y,sign.width-.07,sign.height-.06,sign.depth,sign.yaw);
 const subY=sign.y-sign.height/2-.48;
 box(sign.p,subY,3.42,.63,.56,blue,sign.yaw);
 twoFaces('self',sign.p,subY,3.38,.59,.56,sign.yaw);
 if(snowCaps)shape(rectangle(station.shopCoping),[],station.shopRoof+.014,snowCaps);
 lip.dispose();soffit.dispose();
 for(const f of Object.values(cells))f.dispose();
}
