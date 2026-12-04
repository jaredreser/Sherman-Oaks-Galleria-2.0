import * as T from './vendor/three.module.min.js';

// This bay follows the straight east facade of suite 251. Positions use the
// mall directory grid. The booth and menu are period-inspired furnishings.
const center=[243,177.5],scale=.31;
const point=(x,z)=>[center[0]+x/scale,center[1]+z/scale];
export const boothSeat=point(-1.02,-.18);
export const boothApproach=point(-1.4,1.47);
export const boothView={id:'window-booth',name:'McDonald’s window booth',level:1,p:boothApproach,target:point(.46,-.4),pitch:-.19};
export function atWindowBooth(x,z){
 return Math.hypot(x-boothApproach[0],z-boothApproach[1])*scale<1.55;
}
export function boothFurniture(x,z){
 const a=(x-center[0])*scale,b=(z-center[1])*scale;
 if(Math.abs(b)<.94&&(Math.abs(a+.98)<.37||Math.abs(a-.98)<.37||Math.abs(a)<.49))return true;
 return Math.abs(x-215)<2.45&&Math.abs(z-174)<7.05;
}
export function isBoothWindow(a,b){
 return a[0]===251&&b[0]===251&&a[1]===167&&b[1]===188;
}
function cartonMesh(red,gold){
 // The tapered flat-sided carton and its loose fries move as one mesh.
 const vertices=[],colors=[];
 const tri=(a,b,c,ink)=>{vertices.push(...a,...b,...c);for(let i=0;i<3;i++)colors.push(ink.r,ink.g,ink.b)};
 const quad=(a,b,c,d,ink)=>{tri(a,b,d,ink);tri(b,c,d,ink)};
 const wrap=new T.Color(0xeee2c3);
 for(const dir of [-1,1]){
  const x=.036*dir;
  const loA=[x*.72,0,-.045],loB=[x*.72,0,.045],hiA=[x,.125,-.063],hiB=[x,.125,.063],mid=[x,.085,0];
  tri(loA,loB,mid,red);tri(loA,mid,hiA,red);tri(mid,loB,hiB,red);
  const z=.063*dir;
  quad([-.026,0,z*.72],[.026,0,z*.72],[.036,.125,z],[-.036,.125,z],red);
  for(const side of [-1,1]){
   // Two fine golden arches on the front and reverse.
   let prev=null;
   for(let i=0;i<=8;i++){
    const t=i/8,cz=side*.014+(t-.5)*.028,cy=.026+.043*Math.sin(t*Math.PI);
    const v=[dir*(.027+cy*.08+.0016),cy,cz];
    if(prev)quad(prev,v,[v[0],v[1]-.006,v[2]],[prev[0],prev[1]-.006,prev[2]],gold);
    prev=v;
   }
  }
 }
 for(let i=0;i<14;i++){
  const dx=-.018+.018*(i%3),dz=-.048+(i*7%13)*.008,top=.133+.037*(i*5%9)/8;
  const p=(x,z,y)=>[dx+x+(y-.082)*.08*(i%3-1),y,dz+z+(y-.082)*.15*(i%4-1.5)];
  const w=.004;
  for(const [[x,z],[u,v]] of [[[-w,-w],[w,-w]],[[w,-w],[w,w]],[[w,w],[-w,w]],[[-w,w],[-w,-w]]])quad(p(x,z,.082),p(u,v,.082),p(u,v,top),p(x,z,top),gold);
  quad(p(-w,-w,top),p(w,-w,top),p(w,w,top),p(-w,w,top),wrap);
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();
 return new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.85}));
}
export function buildWindowBooth({scene,base,box,panel,cylinder,shape,material,add,cream,trim,wood,black,glow,shopGlass,sign,at}){
 const vinyl=material('restaurant oxblood vinyl',0xae342b,{roughness:.41});
 const gold=material('restaurant ochre',0xf5ba44),laminate=material('restaurant almond laminate',0xe7d3ac);
 const pos=(a,b,c,w,h,d,m)=>box(point(a,c),base+b,w,h,d,m);
 // Replace the uninterrupted spandrel with a glazed opening at seated eye height.
 const side=(y,h,t,m)=>panel([251,167],[251,188],base+y,h,t,m);
 side(.345,.69,.21,cream);side(4.20,1.90,.21,cream);side(1.975,2.55,.024,shopGlass);
 for(const h of [.7,2.77,3.24])side(h,.065,.15,black);
 for(const z of [167.2,173.2,181.6,187.8])box([251,z],base+1.98,.145,2.58,.074,trim);
 // Small reverse-printed decal on the inside face of the window, clear of the view.
 const decal=document.createElement('canvas');decal.width=512;decal.height=232;
 const g=decal.getContext('2d');
 g.strokeStyle='#ffca32';g.lineWidth=18;g.lineCap='round';g.beginPath();g.moveTo(159,132);
 g.bezierCurveTo(168,4,238,-29,253,129);g.bezierCurveTo(266,-28,336,5,350,132);g.stroke();
 g.fillStyle='#a52b22';g.fillRect(38,129,436,73);
 g.fillStyle='#fff4ce';g.textAlign='center';g.font='bold 57px Arial';g.fillText('McDonald’s',256,184);
 const decalMap=new T.CanvasTexture(decal);decalMap.colorSpace=T.SRGBColorSpace;
 const decalMat=new T.MeshBasicMaterial({map:decalMap,alphaTest:.36,toneMapped:false});
 const decalPlane=new T.PlaneGeometry(1.32,.60);
 const turn=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-Math.PI/2);
 add(decalPlane,decalMat,at([250.9,171.9],base+1.87),turn);decalPlane.dispose();
 const floor=[[219,189],[220,155],[238,155],[249,170],[249,188],[238,198],[219,198]];
 shape(floor,[],base+.019,laminate);
 for(const dx of [-.98,.98]){
  const back=dx+Math.sign(dx)*.24;
  pos(dx,.19,0,.55,.33,1.62,wood);pos(dx,.43,0,.62,.17,1.70,vinyl);
  pos(back,.67,0,.13,.76,1.70,wood);pos(back-Math.sign(dx)*.088,.75,0,.090,.52,1.61,vinyl);
  pos(back-Math.sign(dx)*.14,.88,0,.022,.024,1.60,gold);
  for(const dz of [-.55,-.28,0,.28,.55])pos(back-Math.sign(dx)*.14,.73,dz,.014,.37,.014,wood);
 }
 pos(0,.40,0,.12,.70,.56,trim);pos(0,.064,0,.55,.075,1.08,black);
 pos(0,.755,0,.84,.080,1.47,wood);pos(0,.801,0,.83,.016,1.46,laminate);
 pos(.03,.826,.07,.37,.035,.48,vinyl);pos(.03,.847,.07,.34,.007,.45,cream);
 pos(.18,.878,.58,.15,.15,.10,trim);pos(.18,.953,.57,.14,.012,.071,cream);
 pos(.18,.955,.58,.105,.009,.045,black);pos(.18,.970,.58,.092,.027,.021,cream);
 for(const dz of [-.132,-.12,.27,.282])pos(.03,.852,dz,.33,.004,.003,vinyl);
 // A folded, striped sandwich wrapper rests at the edge of the tray.
 pos(.13,.875,.19,.105,.04,.085,cream);
 for(let i=0;i<3;i++)pos(.088+i*.036,.896,.19,.012,.004,.079,gold);
 const drink=point(.14,-.15);
 cylinder(drink,base+.935,.043,.174,cream,true);cylinder(drink,base+.949,.045,.042,vinyl,true);
 cylinder(drink,base+1.025,.050,.012,cream,true);cylinder(drink,base+1.064,.0035,.07,vinyl);
 const fries=cartonMesh(vinyl.color,gold.color),friesAt=at(point(-.10,.07),base+.851);
 fries.position.copy(friesAt);fries.name='Cesar’s fries';scene.add(fries);
 // A wood-fronted counter and three backlit menu panels dress the service wall.
 box([215,174],base+.54,1.1,1.05,4.1,wood);box([215,174],base+1.09,1.22,.10,4.2,laminate);
 box([215,174],base+.92,1.12,.08,4.10,vinyl);
 for(const z of [170,176]){box([215,z],base+1.23,.27,.23,.37,black);box([215.33,z],base+1.30,.09,.08,.26,trim);}
 for(const [i,title] of ['BIG MAC','FRENCH FRIES','SHAKES'].entries()){
  const z=167.5+i*4.7;
  panel([206.6,z],[206.6,z+4.5],base+2.47,.63,.09,glow);
  sign([206.8,z+4.35],[206.8,z+.15],base+2.47,.5,title,6);
 }
 // A shallow pendant over the table uses the same incandescent material as the shop lights.
 cylinder(point(0,.04),base+3.51,.017,2.75,trim);cylinder(point(0,.04),base+2.14,.21,.15,vinyl,true);
 cylinder(point(0,.04),base+2.06,.18,.012,glow,true);
 const raycaster=new T.Raycaster(),pointer=new T.Vector2();let elapsed=1;
 return {
  hitFries(camera,nx,ny){pointer.set(nx,ny);raycaster.setFromCamera(pointer,camera);return raycaster.intersectObject(fries,false).length>0},
  pop(){elapsed=0},
  advance(dt){
   if(elapsed>=1)return false;elapsed=Math.min(1,elapsed+dt/.60);
   const bounce=4*elapsed*(1-elapsed);
   fries.position.y=friesAt.y+.39*bounce;fries.rotation.x=.45*Math.sin(2*Math.PI*elapsed)*bounce;
   return true;
  }
 };
}
