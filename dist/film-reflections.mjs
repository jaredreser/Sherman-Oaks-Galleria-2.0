import * as T from './vendor/three.module.min.js';
import {roofSurfaceHeight} from './roof-walk.mjs';
import {mallFloorRise} from './north-garage-stairs.mjs';

// Keep the complete prop well beyond the glazing and its beveled sill.
// The opaque roof beneath it hides the raised face from the atrium balconies.
const puddle=Object.freeze([250,253]),roofCamera=Object.freeze([257,253]);
const fluidYaw=Math.atan2(roofCamera[0]-puddle[0],roofCamera[1]-puddle[1]);
export const liquidMetalLocation=Object.freeze({
 p:puddle,height:roofSurfaceHeight(...puddle),eras:Object.freeze(['brick','photo']),radius:1.05,
 view:Object.freeze({p:roofCamera,target:puddle,height:roofSurfaceHeight(...roofCamera),yaw:fluidYaw})
});
const mirrorOrigin=[87.9,167],mirrorYaw=Math.PI/2;
const insideShop=(x,z)=>[mirrorOrigin[0]+z/.31,mirrorOrigin[1]-x/.31];

export const reflectionStops=[
 {id:'liquid-metal',name:'T-1000 · Liquid metal on the roof',film:'Terminator 2',where:'Solid roof east of the skylight',roof:true,outdoor:true,
  p:roofCamera,target:puddle,height:liquidMetalLocation.height,level:2,pitch:-.59,fov:42},
 {id:'missing-reflection',name:'The missing reflection',film:'Buffy the Vampire Slayer',where:'Cherokee · Level 2',finish:'photo',
  p:insideShop(-.67,3.61),target:insideShop(.02,.20),level:1,pitch:-.133,fov:53}
];
export const reflectionSolids=[
 {p:insideShop(0,-.45),y:mallFloorRise,w:3.48,d:1.36,yaw:mirrorYaw,finish:'photo'},
 {p:insideShop(.68,1.00),y:mallFloorRise,w:.53,d:.46,yaw:mirrorYaw,finish:'photo'},
 {p:insideShop(-1.12,.82),y:mallFloorRise,w:.79,d:.42,yaw:mirrorYaw,finish:'photo'}
];

function surface(columns,rows,sample){
 const vertices=[],uv=[],indices=[];
 for(let row=0;row<=rows;row++)for(let column=0;column<=columns;column++){
  vertices.push(...sample(column/columns,row/rows));uv.push(column/columns,row/rows);
  if(row===rows||column===columns)continue;
  const a=row*(columns+1)+column,b=a+columns+1;
  indices.push(a,b,a+1,b,b+1,a+1);
 }
 const mesh=new T.BufferGeometry();
 mesh.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 mesh.setIndex(indices);mesh.computeVertexNormals();return mesh;
}
function tube(prop,points,width,mat){
 const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));
 prop.mesh(new T.TubeGeometry(curve,Math.max(7,points.length*2),width,6),mat,0,0,0);
}
const tau=2*Math.PI;
// A tiny, stationary panorama bakes the skylight ribs and roofline into the chrome.
function roofChromeMap(){
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=128;
 const g=canvas.getContext('2d'),sky=g.createLinearGradient(0,0,0,128);
 for(const [y,c] of [[0,'#639fc0'],[.30,'#a3c9da'],[.46,'#edf1e8'],[.48,'#475c62'],
  [.54,'#768382'],[.57,'#172e38'],[.62,'#44606b'],[.67,'#b7c6c5'],[.82,'#e1e9e6'],[1,'#8b9ca3']])sky.addColorStop(y,c);
 g.fillStyle=sky;g.fillRect(0,0,256,128);
 for(let k=-2;k<12;k++){
  const x=30*k;
  for(const [n,c] of [[0,'#8499a0'],[2,'#edf5ed']]){
   g.strokeStyle=c;g.lineWidth=2;g.beginPath();g.moveTo(x+n,14);g.lineTo(x+30+n,60);g.lineTo(x+9+n,97);g.stroke();
  }
  g.fillStyle='#35474c';g.fillRect(x+2,53,2,26);
 }
 const env=new T.CanvasTexture(canvas);env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace;return env;
}
function liquidMetal(kit){
 const prop=kit.prop(puddle,liquidMetalLocation.height,fluidYaw);
 const env=roofChromeMap();
 const silver=kit.mat('T-1000 optical silver',0xd3e0e6,{metalness:.97,roughness:.078,envMap:env,envMapIntensity:1.15,side:T.DoubleSide});
 const steel=kit.mat('T-1000 recessed steel',0x596779,{metalness:.79,roughness:.20,envMap:kit.reflections,envMapIntensity:1.1});
 // At the rim the liquid turns down to meet the solid roof.
 const perimeter=a=>1+.10*Math.sin(3*a+.2)+.064*Math.cos(5*a-.5)+.052*Math.sin(7*a+1.0);
 prop.mesh(surface(64,13,(u,v)=>{
  const a=tau*u,r=perimeter(a)*v;
  const lip=.035*Math.exp(-((v-.89)**2)/.0025);
  const depth=.073*(1-v)**.65+.004+lip;
  return [.77*r*Math.cos(a)+.05*Math.sin(5*a)*v,depth+.013*(1-v)*Math.sin(3*a+8*v),.40*r*Math.sin(a)];
 }),silver,0,0,0);
 for(const [x,z,r] of [[-.78,.28,.057],[-.87,.22,.028],[.65,.25,.044],[.63,.30,.018],[-.24,-.45,.032]]){
  prop.ball(x,.012,z,r,.016,r*.74,silver);
 }

 // A continuous cranial surface carries the brow, nose, philtrum and lips.
 // Roll and pitch it into the pool. Only the upper temple and one ear break the surface.
 const skull=[[-.175,.017,.026,.000],[-.154,.063,.062,.013],[-.116,.095,.093,.003],[-.08,.119,.109,-.003],
  [-.03,.132,.128,-.008],[.027,.131,.135,-.012],[.080,.139,.150,-.021],[.128,.129,.133,-.022],
  [.166,.100,.103,-.023],[.190,.052,.057,-.022],[.199,.002,.008,-.022]];
 const roll=-.84,tilt=-.63,cr=Math.cos(roll),sr=Math.sin(roll),ct=Math.cos(tilt),st=Math.sin(tilt);
 const transform=([x,y,z])=>{
  const across=x*cr-y*sr,vertical=x*sr+y*cr;
  return [.30+1.42*across,Math.max(.017,.041+1.42*(vertical*ct-z*st)),-.10+1.42*(vertical*st+z*ct)];
 };
 function profile(y){
  const i=Math.max(0,skull.findIndex(s=>s[0]>=y)-1),a=skull[i],b=skull[i+1];
  const t=Math.min(1,Math.max(0,(y-a[0])/(b[0]-a[0])));
  return a.slice(1).map((n,j)=>n+(b[j+1]-n)*t);
 }
 const gauss=(n,w)=>Math.exp(-(n*n)/(w*w));
 function relief(x,y){
  const eye=Math.abs(x)-.054;
  return -.017*gauss(eye,.027)*gauss(y-.027,.016)
    +.016*gauss(eye,.038)*gauss(y-.047+.12*Math.abs(x),.012)
    +.023*gauss(x,.020)*gauss(y-.006,.045)+.054*gauss(x,.021)*gauss(y+.023,.021)
    +.014*gauss(Math.abs(x)-.021,.013)*gauss(y+.035,.010)
    +.016*gauss(Math.abs(x)-.082,.037)*gauss(y+.027,.027)
    +.010*gauss(x,.041)*gauss(y+.078,.014)+.018*gauss(x,.054)*gauss(y+.131,.027);
 }
 function front(x,y,offset=0){
  const [w,d,center]=profile(y);
  return transform([x,y,center+d*Math.sqrt(Math.max(0,1-(x/w)**2))+relief(x,y)+offset]);
 }
 prop.mesh(surface(72,48,(u,v)=>{
  const y=skull[0][0]+(skull.at(-1)[0]-skull[0][0])*v,[w,d,center]=profile(y),a=tau*u;
  const x=Math.sin(a)*w,n=Math.cos(a);
  return transform([x,y,center+d*n+Math.max(0,n)**3*relief(x,y)]);
 }),silver,0,0,0);
 // The socket and parted lips are fine, darker folds in the same silver.
 for(const side of [-1,1]){
  const eyelid=[];
  for(let i=0;i<=10;i++){
   const u=i/10,x=side*(.024+.055*u),y=.019+.010*Math.sin(Math.PI*u)+.004*u;
   eyelid.push(front(x,y,.001));
  }
  tube(prop,eyelid,.0028,steel);
  tube(prop,eyelid.map(([x,y,z])=>[x,y+.005,z+.001]),.0033,silver);
  tube(prop,[[.012,-.042],[.019,-.043],[.024,-.039]].map(([x,y])=>front(side*x,y,.002)),.0029,steel);
 }
 const lip=[];
 for(let i=0;i<=14;i++){
  const x=(i/14-.5)*.089;lip.push(front(x,-.081+.004*Math.cos(x*120)-Math.abs(x)*.055,.0017));
 }
 tube(prop,lip,.0023,steel);
 // Uneven helix rim, antihelix and tragus, protruding from the exposed temple.
 prop.mesh(surface(24,12,(u,v)=>{
  const a=tau*u,b=(v-.5)*Math.PI;
  return transform([-.132-.022*Math.cos(a)*Math.cos(b),-.016+.044*Math.sin(b),-.015+.022*Math.sin(a)*Math.cos(b)]);
 }),silver,0,0,0);
 const earLoop=[];
 for(let i=0;i<=20;i++){
  const a=tau*i/20;
  earLoop.push(transform([-.149-.003*Math.cos(a),-.011+.037*Math.sin(a),-.014+.019*Math.cos(a)+.006*Math.sin(a)]));
 }
 tube(prop,earLoop,.0051,silver);
 tube(prop,[[ -.152,.014,-.007],[-.153,.011,-.023],[-.153,-.010,-.028],[-.151,-.020,-.018],[-.151,-.021,-.005]].map(transform),.004,steel);
 tube(prop,[[-.153,.004,-.012],[-.154,-.002,-.018],[-.153,-.014,-.018]].map(transform),.004,silver);
}

function reflectedGallery(g,w,h){
 const sky=g.createLinearGradient(0,0,0,h);
 for(const [n,c] of [[0,'#b1cdd2'],[.24,'#def0ec'],[.46,'#ccd5cf'],[.68,'#9baea7'],[1,'#9b9e96']])sky.addColorStop(n,c);
 g.fillStyle=sky;g.fillRect(0,0,w,h);
 const line=(x,y,x2,y2,c,t)=>{g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.lineWidth=t;g.strokeStyle=c;g.stroke()};
 const poly=(c,...points)=>{g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill()};
 for(let x=-w;x<w*2;x+=41){
  line(x,0,x+99,h*.29,'#f5f6e5',3.7);line(x+4,0,x+104,h*.29,'#839d9e',1.2);
 }
 // The glass catches the opposite curved gallery, balustrades and skylight ribs.
 for(let store=0;store<5;store++){
  const x=store*.22*w-10,y=.35*h-4*store,sw=.19*w;
  g.fillStyle=['#6f7274','#8a7d72','#63888a'][store%3];g.fillRect(x,y,sw,.21*h);
  g.fillStyle='#d6cbab';g.fillRect(x+3,y+5,sw-5,4);
  for(let pane=0;pane<3;pane++)line(x+sw*pane/3,y+15,x+sw*pane/3,y+.21*h,'#c3c8bc',2);
 }
 poly('#deded0',[0,.57*h],[w,.46*h],[w,.55*h],[0,.67*h]);
 for(const t of [.47,.49,.51,.54])line(0,h*t,w,h*(t-.10),'#768b8a',2);
 for(let x=0;x<w;x+=27)line(x,.47*h-.10*h*x/w,x,.555*h-.10*h*x/w,'#718689',2);
 for(const x of [38,206,352]){
  const y=h*.37-.04*x;
  poly('#d5d9cf',[x,y-60],[x+12,y-60],[x+8,y+73],[x+2,y+73]);
 }
 for(let i=-3;i<6;i++)line(.45*w,.58*h,w*.45+i*85,h,'#878f89',1.2);
 for(let i=0;i<5;i++){
  const y=h*(.63+.016*i*i);
  line(0,y,w,y-5,'#7f928f',1.3);
 }
 const sheen=g.createLinearGradient(0,h,w,0);
 sheen.addColorStop(0,'rgba(220,241,235,.11)');sheen.addColorStop(.38,'rgba(255,255,255,.18)');
 sheen.addColorStop(.61,'rgba(225,239,242,.05)');sheen.addColorStop(1,'rgba(242,255,249,.16)');
 g.fillStyle=sheen;g.fillRect(0,0,w,h);
}
function volume(prop,mat,rings,x=0,z=0){
 const geometry=surface(24,rings.length-1,(u,v)=>{
  const [y,wx,dz,cz=0]=rings[Math.round(v*(rings.length-1))],a=-tau*u;
  return [x+wx*Math.sin(a),y,z+cz+dz*Math.cos(a)];
 });
 prop.mesh(geometry,mat,0,0,0);
}
function missingReflection(kit){
 const p=kit.prop(mirrorOrigin,mallFloorRise,mirrorYaw);
 const brass=kit.mat('Cherokee antique brass',0xb5a087,{metalness:.53,roughness:.30});
 const edge=kit.mat('Cherokee frame',0x504746),sand=kit.mat('Cherokee carpet',0xb6aa9c);
 const wall=kit.mat('Cherokee cabinet',0x86706b);
 const glass=kit.print('Cherokee reflected gallery',384,256,reflectedGallery);
 const glints=kit.print('Cherokee mirror glints',256,256,(g,w,h)=>{
  const glow=g.createLinearGradient(0,0,w,h*.7);
  for(const [k,a] of [[0,0],[.10,.09],[.22,0],[.50,0],[.56,.10],[.58,.045],[.61,0],[.82,0],[1,.11]])glow.addColorStop(k,'rgba(233,251,255,'+a+')');
  g.fillStyle=glow;g.fillRect(0,0,w,h);
 });
 glints.transparent=true;glints.depthWrite=false;glints.alphaTest=.001;
 // An open‐back optical display gives the duplicated garment stand real parallax.
 p.box(0,1.35,-1.15,3.37,2.7,.10,wall);
 p.box(-1.65,1.36,-.53,.11,2.68,1.28,wall);
 p.box(1.65,1.36,-.53,.11,2.68,1.28,wall);
 p.box(0,2.66,-.53,3.37,.12,1.28,wall);
 p.box(0,.047,-.03,3.45,.09,2.31,sand);
 p.art(0,1.37,-1.09,3.26,2.52,glass);
 p.art(0,1.36,.005,3.15,2.41,glints);
 for(const x of [-1.61,1.61]){
  p.box(x,1.33,0,.115,2.67,.14,edge);p.box(x,1.33,.08,.032,2.56,.016,brass);
 }
 for(const y of [.12,2.60]){
  p.box(0,y,0,3.30,.14,.14,edge);p.box(0,y,.08,3.20,.028,.016,brass);
 }

 const cloth=[0x5f3842,0x70827a,0x9f805c,0x455368].map((c,i)=>kit.mat('Cherokee garment '+i,c,{side:T.DoubleSide,roughness:.95}));
 // Slim shop rack and its virtual counterpart sit equally far from the silvered plane.
 for(const s of [-1,1]){
  const z=.82*s,x=-1.10;
  for(const off of [-.36,.36]){
   p.rod([x+off,.16,z],[x+off,1.46,z],.021,brass);
   p.box(x+off,.129,z,.065,.065,.41,edge);
  }
  p.rod([x-.41,1.46,z],[x+.41,1.46,z],.025,brass);
  for(let i=0;i<4;i++){
   const cx=x-.26+i*.168;
   p.rod([cx,1.45,z],[cx,1.38,z],.008,edge);
   p.rod([cx,1.38,z],[cx-.15,1.29,z+.036*s],.012,brass);
   p.rod([cx,1.38,z],[cx+.12,1.29,z-.036*s],.012,brass);
   const dx=(i%2)*.013;
   volume(p,cloth[i],[[.64,.102,.061], [.66,.119,.065], [1.09,.089,.054], [1.28,.167,.077],[1.33,.058,.045]],cx,z+dx*s);
  }
 }

 // Lyle's weathered western silhouette: turned-up brim, pinched crown, yoke and boot heels.
 const figure=kit.prop(insideShop(.68,1.00),mallFloorRise+.025,mirrorYaw-.39);
 const boot=kit.mat('Gorch boot leather',0x382a25),denim=kit.mat('Gorch indigo',0x434b51);
 const shirt=kit.mat('Gorch oxblood shirt',0x773f40,{side:T.DoubleSide}),vest=kit.mat('Gorch waistcoat',0x523d34,{side:T.DoubleSide});
 const skin=kit.mat('Gorch face',0xb89178),shadow=kit.mat('Gorch face shadow',0x735c51);
 const felt=kit.mat('Gorch felt',0x6e594b,{side:T.DoubleSide,roughness:.96});
 for(const side of [-1,1]){
  const x=side*.115,z=side*.058;
  figure.box(x,.066,z-.041,.15,.105,.11,boot);
  figure.ball(x,.13,z+.077,.083,.094,.178,boot);
  figure.rod([x,.17,z],[side*.125,.53,z-.007],.083,denim);
  figure.rod([side*.125,.53,z-.007],[side*.10,.90,0],.097,denim);
 }
 volume(figure,denim,[[.77,.17,.12],[.83,.185,.13],[.94,.173,.124]]);
 volume(figure,shirt,[[.89,.17,.12],[1.15,.196,.128],[1.34,.239,.122],[1.39,.171,.103],[1.405,.078,.074]]);
 // A front opening reveals the wine shirt and narrow bolo tie.
 for(const side of [-1,1]){
  figure.mesh(surface(16,6,(u,v)=>{
   const inside=.08+.49*v*v,outside=Math.PI;
   const a=side*(inside+(outside-inside)*u);
   return [( .178+.042*v)*Math.sin(a),.915+.443*v-.025*(1-v)*Math.cos(a),(.127+.012*Math.sin(Math.PI*v))*Math.cos(a)+.001];
  }),vest,0,0,0);
 }
 for(const side of [-1,1]){
  figure.rod([side*.205,1.335,.006],[side*(side===1?.268:.255),1.065,.04],.071,shirt);
 }
 figure.rod([-.255,1.065,.04],[-.219,.836,.105],.058,shirt);
 figure.ball(-.219,.803,.11,.052,.075,.040,skin);
 figure.rod([.268,1.065,.04],[.11,.957,.143],.062,shirt);
 figure.ball(.088,.951,.148,.063,.044,.034,skin);
 volume(figure,boot,[[.89,.177,.125],[.94,.18,.129]]);
 figure.box(-.011,.92,.129,.076,.045,.012,brass);
 figure.rod([-.035,1.397,.08],[.006,1.267,.145],.009,boot);
 figure.rod([.043,1.396,.08],[.006,1.267,.145],.009,boot);
 figure.ball(.006,1.262,.147,.020,.025,.008,brass);
 for(const s of [-1,1]){
  const stitch=[[s*.052,1.385,.098],[s*.110,1.284,.118],[s*.174,1.325,.081],[s*.207,1.312,.041]];
  tube(figure,stitch,.004,brass);
  figure.rod([s*.090,1.101,.127],[s*.158,1.115,.086],.006,boot);
 }
 for(const y of [1.19,1.13,1.073,1.019])figure.ball(.003,y,.130,.007,.007,.006,brass);
 figure.cyl(0,1.433,0,.072,.081,.105,skin);
 volume(figure,skin,[[1.459,.050,.052,.010],[1.476,.076,.076,.013],[1.526,.098,.091,.005],
  [1.579,.106,.102],[1.63,.105,.102],[1.684,.081,.076]]);
 figure.ball(.005,1.555,.098,.024,.038,.023,skin);
 for(const side of [-1,1]){
  figure.ball(side*.105,1.555,-.004,.018,.035,.017,skin);
  figure.rod([side*.027,1.591,.103],[side*.068,1.594,.085],.006,shadow);
 }
 figure.rod([-.031,1.507,.092],[.036,1.505,.091],.004,shadow);
 const brim=surface(40,5,(u,v)=>{
  const a=tau*u,r=.48+.52*v,side=Math.sin(a);
  return [.241*r*side,1.638+.062*v*v*side**4+.013*Math.cos(a)*v,.190*r*Math.cos(a)];
 });
 figure.mesh(brim,felt,0,0,0);
 figure.mesh(surface(36,8,(u,v)=>{
  const a=tau*u,r=1-.26*v,crease=.025*(Math.sin(a)**2-.5)*v*v;
  return [.119*r*Math.sin(a),1.638+.139*v+crease,.123*r*Math.cos(a)-.01*v];
 }),felt,0,0,0);
 figure.mesh(surface(32,4,(u,v)=>{
  const r=v,a=tau*u,crease=.025*(Math.sin(a)**2-.5)*r;
  return [.088*r*Math.sin(a),1.777+crease-.018*(1-r),.091*r*Math.cos(a)-.01];
 }),felt,0,0,0);
 volume(figure,boot,[[1.651,.119,.123],[1.677,.113,.117]]);
 figure.box(-.112,1.664,.035,.012,.022,.032,brass);
}

export function buildFilmReflections(kit){
 // The time-travel visitor belongs to both enclosed-mall decades.
 liquidMetal(kit);
 kit.mode('photo',()=>missingReflection(kit));
}
