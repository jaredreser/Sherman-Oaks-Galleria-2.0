import * as T from './vendor/three.module.min.js';
import {neighborhoodBuildings,infillPoint} from './neighborhood-infill-plan.mjs';
import {drawRetailBrand,retailBrandSpecs} from './retail-branding.mjs';
import {addApartmentLettering} from './apartment-lettering.mjs';

export function buildNeighborhoodInfill({material,box,panel,beam,shape,quad,add,at,canvasMap,snowCaps}){
 const mat=(name,color,opts={})=>material('Neighborhood '+name,color,opts);
 const walls=[0xb9c5b5,0xd8c4b2,0xbfcbd0,0xe1d5b6,0xc6b5aa,0xc2c0b3].map((c,i)=>mat('wall finish '+i,c,{roughness:.9}));
 const accents=[0x456f69,0x9c5f4c,0x506a7e,0x8b7350,0x825c71,0x4c6564].map((c,i)=>mat('trim '+i,c,{roughness:.75}));
 const brick=mat('red brick',0xa6725c,{roughness:.95}),mortar=mat('brick joints',0xc2a18b,{roughness:.98});
 const tile=mat('terracotta roof tile',0x9e634b,{side:T.DoubleSide,roughness:.94}),tileEdge=mat('tile ridges',0xc18b62,{roughness:.92});
 const glass=mat('small storefront glazing',0x547983,{roughness:.30,metalness:.16});
 const frame=mat('dark window frames',0x394545,{roughness:.65}),ivory=mat('ivory coping',0xe2dbc8,{roughness:.86});
 const roof=mat('roof membrane',0x8c9086,{side:T.DoubleSide,roughness:1}),paving=mat('concrete sidewalk',0xc5bfb0,{roughness:.95});
 const joint=mat('paving joints',0xaaa595),roll=mat('roller door steel',0xaab2af,{roughness:.6,metalness:.13});
 const lamp=mat('porch lamps',0xffedbe,{emissive:0xffcc86,emissiveIntensity:.36});
 const retailWall=mat('retail pale plaster',0xe3e2db,{roughness:.91}),retailStone=mat('retail stone base',0xbeb9aa,{roughness:.95});
 const retailAccents=Object.fromEntries(['cvs','fedex','marshalls'].map(id=>[id,mat('retail '+id+' trim',retailBrandSpecs[id].primary,{roughness:.74})]));
 const atlas=canvasMap(2048,512,(g,W,H)=>{
  neighborhoodBuildings.forEach((b,i)=>{
   if(b.residential)return; // The Madison uses physical letters, preserving all 32 atlas cells.
   const x=(i%4)*512,y=Math.floor(i/4)*64;
   if(b.brand){
    g.fillStyle='#ffffff';g.fillRect(x,y,512,64);
    drawRetailBrand(g,b.brand,x+2,y+2,508,60);return;
   }
   g.fillStyle=['#254740','#673e32','#344d64','#6d593e','#573c52','#2e4545'][b.palette];g.fillRect(x,y,512,64);
   g.strokeStyle='#d7cda9';g.lineWidth=2;g.strokeRect(x+6,y+5,500,54);
   g.textAlign='center';g.textBaseline='middle';g.fillStyle='#faf0d7';
   g.font='bold 35px Georgia, serif';g.fillText(b.name,x+256,y+33,478);
  });
 });
 atlas.name='Compact neighborhood storefront names';
 const ink=mat('storefront sign atlas',0xffffff,{map:atlas,roughness:.7,emissive:0xffffff,emissiveIntensity:.08});
 const brandInk=new T.MeshBasicMaterial({color:0xffffff,map:atlas,toneMapped:false});brandInk.name='Neighborhood exact retail wordmarks';
 function art(b,u,v,y,width,height){
  const a=at(infillPoint(b,u+width/2,v),y),c=at(infillPoint(b,u-width/2,v),y),g=new T.PlaneGeometry(width,height),uv=g.attributes.uv;
  const row=Math.floor(b.index/4),column=b.index%4;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(column*512+2+uv.getX(i)*508)/2048,1-(row*64+2+(1-uv.getY(i))*60)/512);
  add(g,b.brand?brandInk:ink,a.clone().add(c).multiplyScalar(.5),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-Math.atan2(c.z-a.z,c.x-a.x)));g.dispose();
 }
 for(const b of neighborhoodBuildings){
  const {width:w,depth:d,height:h,style}=b,front=-d/2,back=d/2,left=-w/2,right=w/2;
  const point=(u,v)=>infillPoint(b,u,v),block=(u,v,y,ww,hh,dd,m)=>box(point(u,v),y,ww,hh,dd,m,b.yaw);
  const surface=(points,y,m)=>shape(points.map(([u,v])=>point(u,v)),[],y,m);
  const edge=(a,c,y,hh,dd,m)=>panel(point(...a),point(...c),y,hh,dd,m);
  const face=walls[b.palette],accent=accents[b.palette],body=style==='brick-shop'?brick:face;
  shape(b.lotOutline,[],.002,paving);
  for(let u=left-0.5;u<right+.5;u+=2.4)edge([u,front-(b.frontageDepth??3.6)+.1],[u,front],.009,.008,.018,joint);
  if(b.brand){
   const trim=retailAccents[b.brand],doorWidth=b.brand==='marshalls'?3.2:b.brand==='cvs'?2.8:2.2;
   // Closed retail shells: glass, automatic-door seams and service doors are
   // opaque surface details. No opening or enterable room is introduced.
   block(0,0,h/2,w,h,d,retailWall);block(0,0,.18,w+.08,.36,d+.08,retailStone);
   block(0,front-.065,3.14,w-.45,.16,.12,trim);
   for(const side of [-1,1]){
    const u=side*w*.28,ww=w*.32;
    block(u,front-.055,1.65,ww,2.70,.065,glass);
    for(const dx of [-ww/2,0,ww/2])block(u+dx,front-.105,1.65,.065,2.78,.065,frame);
    for(const y of [.28,3.02])block(u,front-.105,y,ww+.12,.065,.065,frame);
    block(side*(w/2-.28),front-.075,1.78,.38,3.56,.15,retailStone);
   }
   block(0,front-.065,1.39,doorWidth,2.76,.07,glass);
   for(const u of [-doorWidth/2,0,doorWidth/2])block(u,front-.12,1.40,.07,2.80,.07,frame);
   block(0,front-.12,2.80,doorWidth+.14,.08,.07,frame);
   for(const u of [-.18,.18])block(u,front-.17,1.08,.035,.45,.04,ivory);
   const signY=h-.35-b.signHeight/2;
   block(0,front-.065,signY,b.signWidth+.28,b.signHeight+.20,.12,retailWall);
   art(b,0,front-.135,signY,b.signWidth,b.signHeight);
   for(const u of [left-.035,right+.035])for(const v of [-d*.22,0,d*.22]){
    block(u,v,1.70,.055,1.45,1.8,glass);block(u,v,1.70,.075,1.53,.065,frame);
   }
   block(w*.28,back+.045,1.15,1.18,2.25,.055,roll);
   surface([[left-.10,front-.10],[right+.10,front-.10],[right+.10,back+.10],[left-.10,back+.10]],h+.10,roof);
   for(const [a,c] of [[[left,front],[right,front]],[[right,front],[right,back]],[[right,back],[left,back]],[[left,back],[left,front]]])edge(a,c,h+.24,.30,.20,retailWall);
   if(snowCaps)surface([[left,front],[right,front],[right,back],[left,back]],h+.115,snowCaps);
   continue;
  }
  block(0,0,h/2,w,h,d,body);
  block(0,0,.16,w+.08,.32,d+.08,accent);
  // A continuous opaque shell makes these decorative infill facades solid.
  // Door and glazing details sit proud of it; no invisible enterable rooms.
  if(style==='workshop'){
   for(const u of [-w*.24,w*.24]){
    block(u,front-.065,1.65,w*.38,2.8,.055,roll);
    for(let y=.34;y<3.03;y+=.23)block(u,front-.10,y,w*.38,.025,.026,frame);
    block(u,front-.11,2.60,w*.30,.34,.03,glass);
   }
   block(0,front-.1,3.55,w*.87,.68,.18,accent);art(b,0,front-.20,3.55,w*.72,.53);
  }else{
   const doorU=b.residential||style==='deco-office'?0:w*.21,doorWidth=b.residential?1.35:1.05;
   block(doorU,front-.06,1.25,doorWidth,2.45,.05,glass);
   for(const u of [doorU-doorWidth/2-.055,doorU+doorWidth/2+.055])block(u,front-.1,1.26,.08,2.55,.08,frame);
   block(doorU+.29,front-.16,1.04,.055,.36,.045,ivory);
   const windows=b.residential?[-w*.34,-w*.17,w*.17,w*.34]:style==='spanish-office'?[-w*.29,w*.28]:[-w*.30,-w*.02];
   for(const u of windows){
    if(Math.abs(u-doorU)<1.2)continue;
    const ww=b.residential?1.65:style==='spanish-office'?1.45:w*.22;
    block(u,front-.06,1.65,ww,1.63,.06,glass);
    for(const dx of [-ww/2,0,ww/2])block(u+dx,front-.11,1.65,.055,1.71,.07,frame);
    block(u,front-.12,.80,ww+.14,.11,.16,ivory);
    if(style==='spanish-office'){
     const arch=new T.Shape();arch.moveTo(-ww/2,0);arch.absarc(0,0,ww/2,Math.PI,0,true);arch.lineTo(ww/2,0);arch.closePath();
     const g=new T.ShapeGeometry(arch,10),p=at(point(u,front-.071),2.46);
     add(g,glass,p,new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),b.yaw+Math.PI));g.dispose();
    }
   }
   if(b.residential){
    block(0,front-.075,3.18,4.30,.72,.14,accent);
    addApartmentLettering({add,at},'The Madison',point(0,front-.153),3.18,3.86,ivory,b.yaw+Math.PI);
   }else if(style!=='spanish-office'){
    block(0,front-.075,3.20,w*.86,.69,.14,accent);art(b,0,front-.16,3.20,w*.72,.55);
   }else{block(0,front-.07,3.24,w*.70,.48,.09,accent);art(b,0,front-.12,3.24,w*.64,.40)}
   for(const u of [-w*.44,w*.44]){block(u,front-.10,2.52,.18,.32,.18,frame);block(u,front-.20,2.52,.13,.23,.08,lamp)}
  }
  if(b.floors===2){
   if(b.residential)for(const u of [-4.85,0,4.85]){
    // Three upper residential bays open visually onto the shallow balcony.
    block(u,front-.06,4.98,1.45,2.08,.07,glass);
    for(const dx of [-.75,0,.75])block(u+dx,front-.11,4.98,.055,2.18,.08,ivory);
    for(const y of [3.91,6.05])block(u,front-.11,y,1.55,.06,.08,ivory);
   }
   else for(let u=left+1.25;u<right-.5;u+=2.2){
    block(u,front-.06,4.96,1.24,1.65,.07,glass);
    for(const dx of [-.64,0,.64])block(u+dx,front-.11,4.96,.055,1.73,.08,ivory);
    block(u,front-.12,4.11,1.42,.10,.17,ivory);
   }
   edge([left,front-.04],[right,front-.04],3.83,.13,.13,ivory);
   if(style==='walkup'){
    // Narrow upper balconies, wooden siding and shallow overhanging eaves.
    for(let y=.65;y<h-.1;y+=.32)for(const v of [front-.018,back+.018])block(0,v,y,w,.014,.016,ivory);
    block(0,front-.43,3.92,w-.9,.16,.8,accent);
    for(let u=left+.5;u<right-.4;u+=.43)block(u,front-.80,4.45,.035,1,.035,frame);
    edge([left+.45,front-.8],[right-.45,front-.8],4.94,.05,.05,frame);
   }
  }
  if(style==='brick-shop'){
   for(let y=.43;y<h;y+=.30){
    edge([left,front-.012],[right,front-.012],y,.017,.014,mortar);
    for(let u=left+(Math.round(y/.3)%2)*.35;u<right;u+=.70)block(u,front-.019,y+.15,.015,.28,.012,mortar);
   }
   block(0,front-.05,h+.12,w+.25,.24,.34,ivory);
  }
  if(b.awning){
   quad([at(point(left+.45,front-.88),2.72),at(point(right-.45,front-.88),2.72),at(point(right-.45,front-.02),2.96),at(point(left+.45,front-.02),2.96)],accent);
   block(0,front-.88,2.72,w-.9,.20,.06,accent);
  }
  if(style==='deco-office'){
   for(const u of [-w*.44,-w*.40,w*.40,w*.44])block(u,front-.12,h*.55,.12,h*.93,.18,accent);
   block(0,front+.18,h+.27,w*.47,.54,.65,ivory);
   block(0,front+.18,h+.51,w*.26,.22,.63,accent);
  }
  if(style==='spanish-office'||style==='midcentury'){
   const y=u=>style==='spanish-office'?h+1.3*(1-Math.abs(u)/(w/2)):h+.20+.85*Math.abs(u)/(w/2);
   for(const [a,c] of [[left,0],[0,right]]){
    const points=[at(point(a,front-.12),y(a)),at(point(a,back+.12),y(a)),at(point(c,back+.12),y(c)),at(point(c,front-.12),y(c))];
    quad(points,style==='spanish-office'?tile:ivory);
    if(snowCaps)quad(points.map(v=>v.clone().add(new T.Vector3(0,.015,0))),snowCaps);
   }
   if(style==='spanish-office')for(let u=left+.1;u<right;u+=.50)beam(point(u,front-.14),y(u)+.03,point(u,back+.14),y(u)+.03,.045,tileEdge,true);
   for(const v of [front,back]){
    const pts=[at(point(left,v),h),at(point(right,v),h),at(point(right,v),y(right)),at(point(0,v),y(0)),at(point(left,v),y(left))];
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts.flatMap(p=>p.toArray()),3));g.setIndex([0,1,3,1,2,3,0,3,4]);g.computeVertexNormals();add(g,face);g.dispose();
   }
  }else{
   surface([[left-.10,front-.10],[right+.10,front-.10],[right+.10,back+.10],[left-.10,back+.10]],h+.10,roof);
   for(const [a,c] of [[[left,front],[right,front]],[[right,front],[right,back]],[[right,back],[left,back]],[[left,back],[left,front]]])edge(a,c,h+.24,.30,.20,ivory);
   if(snowCaps)surface([[left,front],[right,front],[right,back],[left,back]],h+.115,snowCaps);
  }
  // Separate side windows give each narrow volume depth in walking views.
  for(const u of [left-.035,right+.035])for(const v of [-d*.20,d*.22])for(let floor=0;floor<b.floors;floor++){
   block(u,v,1.8+floor*3.25,.045,1.25,1.45,glass);
   block(u,v,1.8+floor*3.25,.075,1.33,.055,frame);
  }
 }
 return {buildings:neighborhoodBuildings.length,styles:7,textures:1,retailStores:3};
}
