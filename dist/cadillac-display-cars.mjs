import * as T from './vendor/three.module.min.js';
import {metalwork,wheels} from './movie-vehicles.mjs';

const chrome=0xc4cdd0,bright=0xe6e8df,black=0x22292c,grille=0x32393b,glass=0x365662;
const lamp=0xf2eedc,amber=0xe4a44b,red=0xaf323a;
const inventory={
 brick:[
  [0xe6d1a5,0x784644], [0x738e9b,0x394b5a], [0xa44749,0xf4e7c9],
  [0xf2ebd8,0x586e66], [0x59746d,0xebe4d7]
 ],
 photo:[
  [0x32685c,0x32685c], [0xf1e8d3,0xf1e8d3], [0xb76b69,0xb76b69],
  [0x8aabb4,0x8aabb4], [0x535967,0x535967]
 ],
 modern:[
  [0x9bbac6,0x9bbac6], [0x41484c,0x41484c], [0xb8494e,0xb8494e],
  [0xf1eee6,0xf1eee6], [0x546e81,0x546e81]
 ]
};

// -Z is the grille. The first display in each era is a lower two-door coupe.
function automobile(era,index){
 const classic=era==='brick',rounded=era==='photo',angular=era==='modern',coupe=index===0;
 const [paint,roofPaint]=inventory[era][index];
 const halfLength=classic?(coupe?2.54:2.70):angular?(coupe?2.26:2.43):2.55;
 const width=classic?.956:angular?.905:.94;
 const frontAxle=-halfLength*.57,rearAxle=halfLength*.54,tireRadius=angular?.335:.325;
 const b=metalwork(null);
 const nose=-halfLength,tail=halfLength,low=.28;
 const deck=angular?.95:classic?.92:.9;
 // Cross-sections include the underside of each wheel arch. A little extra
 // crown over the hood picks up the showroom light on the center crease.
 const topAt=z=>{
  if(z<nose+.4)return deck-(angular?.14:classic?.04:.11)*(1-(z-nose)/.4);
  if(z>tail-.56)return deck+(angular?.075:classic?.025:.004)*(z-tail+.56)/.56;
  return deck;
 };
 const rows=[[nose,low+.10,width*(angular?.82:classic?.92:.79)],
  [nose+.15,low+.04,width*(rounded?.913:.95)],[nose+.33,low,width*.985]];
 for(const z of [frontAxle,rearAxle]){
  rows.push([z-.42,low,width],[z-.39,.43,width],[z-.25,.61,width],
   [z,.685,width],[z+.25,.61,width],[z+.39,.43,width],[z+.42,low,width]);
 }
 rows.push([tail-.32,low,width*.985],[tail-.13,low+.03,width*(rounded?.935:.962)],[tail,low+.09,width*(angular?.85:rounded?.84:.94)]);
 const rings=rows.map(([z,base,w])=>{
  const y=topAt(z),shoulder=rounded?.132:.055,crease=rounded?.15:.10;
  return [[-w+.10,base,z],[w-.10,base,z],[w,base+.035,z],[w,y-crease,z],
   [w-shoulder,y,z],[0,y+(angular?.067:rounded?.072:.026),z],[-w+shoulder,y,z],[-w,y-crease,z],[-w,base+.035,z]];
 });
 for(let k=1;k<rings.length;k++)for(let side=0;side<9;side++){
  const next=(side+1)%9;
  b.quad(rings[k-1][side],rings[k-1][next],rings[k][next],rings[k][side],side===0?black:paint);
 }
 b.polygon(rings[0],paint,[0,0,-1]);b.polygon(rings.at(-1),paint,[0,0,1]);
 const top=coupe?(angular?1.29:1.36):classic?1.46:1.47;
 const windshield=classic?-.74:angular?-.99:-1.04,roofFront=coupe?-.17:classic?-.47:-.40;
 const roofRear=coupe?.60:classic?.94:.78,backlight=coupe?1.13:classic?1.39:1.50;
 const belt=deck+.018,lowerWidth=width-.075,upperWidth=lowerWidth-(angular?.18:.13);
 const lower=(side,z)=>[side*lowerWidth,belt,z],upper=(side,z)=>[side*upperWidth,top,z];
 b.quad(upper(-1,roofFront),upper(-1,roofRear),upper(1,roofRear),upper(1,roofFront),roofPaint);
 for(const [direction,z0,z1] of [[-1,windshield,roofFront],[1,backlight,roofRear]]){
  const base=[lower(-1,z0),upper(-1,z1),upper(1,z1),lower(1,z0)];
  b.polygon(base,classic?chrome:paint,[0,.6,direction]);
  const screen=(x,t)=>[x*(lowerWidth+(upperWidth-lowerWidth)*t-.043),belt+(top-belt)*t,z0+(z1-z0)*t+direction*.009];
  b.polygon([screen(-1,.075),screen(-1,.94),screen(1,.94),screen(1,.075)],glass,[0,.6,direction]);
  // Broad, muted reflection near the top edge leaves the forward rake readable.
  const glint=(x,t)=>{const p=screen(x,t);p[2]+=direction*.002;return p};
  b.polygon([glint(-.99,.78),glint(-.99,.93),glint(.99,.93),glint(.99,.68)],0x66818b,[0,.6,direction]);
 }
 for(const side of [-1,1]){
  const outward=[side,0,0];
  b.polygon([lower(side,windshield),upper(side,roofFront),upper(side,roofRear),lower(side,backlight)],roofPaint,outward);
  const at=(z,t)=>[side*(lowerWidth+(upperWidth-lowerWidth)*t+.008),belt+(top-belt)*t,z];
  const mullion=coupe?.50:.18;
  for(const [z0,z1,z2,z3] of [[windshield+.115,roofFront+.055,mullion-.038,mullion-.04],
   [mullion+.04,mullion+.032,roofRear-(classic?.075:.035),backlight-(classic?.19:.105)]]){
   b.polygon([at(z0,.06),at(z1,.92),at(z2,.92),at(z3,.06)],glass,outward);
  }
  b.line([at(windshield+.08,.035),at(backlight-.12,.035)],.012,chrome,4);
  b.box(side*(width-.006),deck+.014,windshield+.24,.142,.10,.20,classic?chrome:paint);
  for(const z of coupe?[.41]:[.10,1.00])b.box(side*(width+.004),deck-.147,z,.02,.029,.152,chrome);
  b.side(side,[[-.71,.47],[-.71,.50],[.72,.50],[.72,.47]],classic?chrome:grille,width+.009);
  if(classic){
   b.line([[side*(width-.045),deck-.043,nose+.24],[side*(width-.039),deck-.043,tail-.30]],.012,chrome,4);
   b.box(side*(width-.02),deck-.13,tail-.18,.052,.19,.21,red);
  }
 }
 const z=nose-.024;
 // Cadillac's three generations have different front ends: paired sealed
 // beams, horizontal composite lamps, then tall blades beside a shield grille.
 const face=(points,plane,ink)=>b.polygon(points.map(([x,y])=>[x,y,plane]),ink,[0,0,-1]);
 if(angular){
  const shield=[[-.48,.806],[0,.849],[.48,.806],[.38,.51],[0,.435],[-.38,.51]];
  face(shield,z,chrome);
  face(shield.map(([x,y])=>[x*.92,.663+(y-.663)*.85]),z-.005,grille);
  for(const [y,w] of [[.57,.72],[.655,.80],[.74,.843]])b.box(0,y,z-.009,w,.017,.009,chrome);
  for(const side of [-1,1]){
   const blade=[[.56,.795],[.73,.863],[.761,.824],[.673,.502],[.602,.492]];
   face(blade.map(([x,y])=>[side*x,y]),z-.004,lamp);
   face([[side*.654,.511],[side*.700,.671],[side*.731,.689],[side*.690,.503]],z-.007,amber);
  }
  b.box(0,.368,z,1.36,.071,.016,grille);
 }else{
  const gw=classic?.79:.70;
  b.box(0,.693,z,gw,.313,.027,chrome);
  b.box(0,.694,z-.016,gw-.039,.275,.013,grille);
  for(let j=-4;j<=4;j++)b.box(j*(gw-.089)/9,.695,z-.027,.013,.267,.012,chrome);
  const rows=classic?5:3;
  for(let j=0;j<rows;j++)b.box(0,.581+j*.224/(rows-1),z-.032,gw-.044,.014,.011,bright);
  for(const side of [-1,1]){
   if(classic){
    b.box(side*.657,.686,z,.412,.205,.027,bright);
    for(const offset of [-.091,.091])b.box(side*(.645+offset),.695,z-.02,.156,.135,.013,lamp);
    b.box(side*.837,.682,z-.021,.043,.14,.015,amber);
   }else{
    // The composite lamps bend around the curved fender nose.
    const flare=(x,y)=>[side*x,y,z+Math.max(0,x-.71)*1.80];
    b.polygon([flare(.37,.75),flare(.69,.773),flare(.887,.713),flare(.875,.615),flare(.376,.638)],lamp,[side*.3,0,-1]);
    b.polygon([flare(.849,.711),flare(.897,.69),flare(.887,.622),flare(.849,.618)],amber,[side*.7,0,-1]);
   }
  }
  b.box(0,.447,z,classic?1.80:1.46,.111,.108,classic?chrome:paint);
  b.box(0,.456,z-.06,classic?1.73:1.27,.027,.012,classic?black:grille);
  if(classic){
   b.rod([0,deck+.022,nose+.215],[0,deck+.132,nose+.215],.014,chrome,6);
   b.disk([0,deck+.122,nose+.188],[0,0,-1],.034,bright,8);
  }
 }
 const badgeY=angular?.721:.736;
 face([[-.061,badgeY+.028],[.061,badgeY+.028],[.048,badgeY-.018],[0,badgeY-.043],[-.048,badgeY-.018]],z-.047,0xcda05b);
 for(const [dx,ink] of [[-.03,red],[.002,0x2b5477],[.032,red]])b.box(dx,badgeY+.004,z-.05,.019,.026,.007,ink);
 b.box(0,.418,tail+.025,classic?1.84:1.62,.105,.087,classic?chrome:paint);
 for(const side of [-1,1])b.box(side*width*.854,angular?.746:.705,tail+.012,
  angular?.117:classic?.114:.34,angular?.421:classic?.343:.17,.042,red);
 b.box(0,.599,tail+.025,.32,.14,.026,0xe5ddc0);
 wheels(b,{halfTrack:width-.097,front:frontAxle,rear:rearAxle,radius:tireRadius,whitewall:classic,hub:chrome});
 const group=b.finish(new T.Group());
 return group.children[0].geometry;
}

// The neighborhood batcher preserves UVs but has no vertex-color channel.
// Convert the existing metalwork meshes' flat colors to a single swatch map
// so all five cars cost one draw per era, including glass, chrome and tires.
export function buildCadillacDisplayCars(kit,site){
 const palette=new Map(),eras=[];
 for(const [era,draw] of [['brick',kit.originalHistoric],['photo',kit.renovatedHistoric],['modern',kit.modernOnly]]){
  const cars=site.displayCars.map((placement,index)=>{
   const geometry=automobile(era,index),color=geometry.attributes.color;
   const uv=new Float32Array(color.count*2);
   for(let i=0;i<color.count;i++){
    const offset=i*3,key=color.array[offset]*65536+color.array[offset+1]*256+color.array[offset+2];
    if(!palette.has(key))palette.set(key,palette.size);
    const cell=palette.get(key);
    uv[2*i]=(cell%8+.5)/8;uv[2*i+1]=1-(Math.floor(cell/8)+.5)/8;
   }
   geometry.deleteAttribute('color');geometry.setAttribute('uv',new T.BufferAttribute(uv,2));
   return {placement,geometry};
  });
  eras.push({draw,cars});
 }
 const atlas=kit.canvasMap(64,64,ctx=>{
  const color=new T.Color();
  for(const [key,i] of palette){
   color.setRGB((key>>16)/255,((key>>8)&255)/255,(key&255)/255);
   ctx.fillStyle=color.getStyle();ctx.fillRect(i%8*8,Math.floor(i/8)*8,8,8);
  }
 });
 atlas.magFilter=T.NearestFilter;atlas.minFilter=T.NearestFilter;atlas.generateMipmaps=false;
 const enamel=kit.material('Casa de Cadillac showroom automobiles',0xffffff,{map:atlas,roughness:.40,metalness:.13});
 const up=new T.Vector3(0,1,0);
 for(const {draw,cars} of eras)draw(()=>{
  for(const [index,{placement:[u,v,angle],geometry}] of cars.entries()){
   const position=kit.at(site.point(u,v),index<3?.06:.04);
   const front=kit.at(site.point(u+Math.sin(angle),v-Math.cos(angle)),position.y).sub(position);
   const turn=new T.Quaternion().setFromAxisAngle(up,Math.atan2(-front.x,-front.z));
   kit.add(geometry,enamel,position,turn);geometry.dispose();
  }
 });
}
