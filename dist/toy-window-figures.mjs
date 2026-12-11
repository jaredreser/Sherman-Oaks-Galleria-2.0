import * as T from './vendor/three.module.min.js';

// Dedicated window sculptures. The original catalogue objects, package art and
// tiny shelf models are never modified. Geometry is built once per character.
const cloned=new WeakMap(),recipes=new Map();
const hex=(w,h,c=.12)=>[[-w/2+c*w,-h/2],[w/2-c*w,-h/2],[w/2,-h/2+c*h],[w/2,h/2-c*h],[w/2-c*w,h/2],[-w/2+c*w,h/2],[-w/2,h/2-c*h],[-w/2,-h/2+c*h]];
function surface(vertices,faces){
 const positions=[];for(const face of faces)for(let i=1;i<face.length-1;i++)for(const j of [face[0],face[i],face[i+1]])positions.push(...vertices[j]);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.computeVertexNormals();return g;
}
function plate(points,depth=.025,bevel=.004){
 const p=points.map(v=>[...v]),area=p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0);
 if(area<0)p.reverse();const n=p.length,z=depth/2,b=Math.min(bevel,z*.8),vertices=[],faces=[];
 for(const [shrink,zz] of [[.94,-z],[1,-z+b],[1,z-b],[.94,z]])for(const [x,y] of p)vertices.push([x*shrink,y*shrink,zz]);
 for(let ring=0;ring<3;ring++)for(let i=0;i<n;i++){const j=(i+1)%n,a=ring*n+i,c=(ring+1)*n+i;faces.push([a,ring*n+j,(ring+1)*n+j,c])}
 for(const tri of T.ShapeUtils.triangulateShape(p.map(([x,y])=>new T.Vector2(x,y)),[])){
  const [a,b,c]=tri,front=(p[b][0]-p[a][0])*(p[c][1]-p[a][1])-(p[b][1]-p[a][1])*(p[c][0]-p[a][0]);
  const order=front>=0?tri:[a,c,b];faces.push(order.map(i=>3*n+i));faces.push([...order].reverse());
 }
 return surface(vertices,faces);
}
function loft(rings,segments=12){
 const positions=[],index=[];for(const [y,rx,rz,dx=0,dz=0] of rings)for(let k=0;k<segments;k++){
  const a=k/segments*Math.PI*2;positions.push(dx+Math.sin(a)*rx,y,dz+Math.cos(a)*rz);
 }
 for(let row=0;row<rings.length-1;row++)for(let k=0;k<segments;k++){
  const a=row*segments+k,b=row*segments+(k+1)%segments,c=b+segments,d=a+segments;index.push(a,b,d,b,c,d);
 }
 for(const row of [0,rings.length-1]){
  const [y,,,x=0,z=0]=rings[row],center=positions.length/3;positions.push(x,y,z);
  for(let k=0;k<segments;k++){const a=row*segments+k,b=row*segments+(k+1)%segments;index.push(...(row?[center,a,b]:[center,b,a]))}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(index);g.computeVertexNormals();return g;
}
function createRecipe(build,windowMaterials){
 const parts=[];
 const b=(...v)=>parts.push(['box',v]),o=(...v)=>parts.push(['oval',v]),m=(...v)=>parts.push(['mesh',v]);
 const p=(x,y,z,w,h,d,color,shape=hex(w,h),angle=0)=>m(plate(shape,d),x,y,z,color,angle);
 const body=(x,y,z,rings,color,segments=12)=>m(loft(rings,segments),x,y,z,color);
 const tube=(a,bottom,rx0,rz0,rx1,rz1,color,segments=10)=>{
  const start=new T.Vector3(...a),end=new T.Vector3(...bottom),v=end.clone().sub(start),len=v.length();
  const g=loft([[0,rx0,rz0],[len*.18,rx0,rz0],[len*.82,rx1,rz1],[len,rx1*.86,rz1*.86]],segments);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));m(g,...a,color);
 };
 const rod=(a,bottom,r,color,segments=10)=>{
  const start=new T.Vector3(...a),end=new T.Vector3(...bottom),v=end.clone().sub(start),g=new T.CylinderGeometry(r,r,v.length(),segments);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));m(g,...start.add(end).multiplyScalar(.5).toArray(),color);
 };
 const disc=(x,y,z,r,depth,color,axis='z',segments=16)=>{
  const g=new T.CylinderGeometry(r,r,depth,segments);if(axis==='z')g.rotateX(Math.PI/2);else if(axis==='x')g.rotateZ(Math.PI/2);m(g,x,y,z,color);
 };
 const curve=(points,r,color)=>m(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v))),10,r,6,false),0,0,0,color);
 build({b,o,m,p,body,tube,rod,disc,curve});
 const model=callbacks=>{for(const [kind,args] of parts)callbacks[kind](...args)};
 return {model,windowMaterials,parts};
}
const metal={roughness:.42,metalness:.28},chrome={roughness:.35,metalness:.38};

function optimus(){
 const red='#bc302d',redHi='#d34737',blue='#244d83',blueHi='#35649b',steel='#b8c2ca',silver='#d3d9dc',dark='#242d39',rubber='#1b2027',glass='#5b9fb8',eye='#97e5ed';
 return createRecipe(({b,o,p,body,tube,rod,disc})=>{
  // Cab chest, paired framed glazing, headlights and six horizontal grille slats.
  p(0,1.49,0,.72,.42,.36,red);b(0,1.716,.006,.75,.035,.36,redHi);
  for(const s of [-1,1]){
   p(s*.184,1.57,.193,.316,.226,.033,steel,hex(.316,.226,.06));
   p(s*.184,1.57,.215,.273,.185,.018,dark,hex(.273,.185,.04));
   p(s*.184,1.574,.228,.25,.161,.012,glass,hex(.25,.161,.035));
   p(s*.184-.072,1.601,.236,.05,.096,.003,'#afd2da',[[-.025,-.048],[-.007,-.048],[.025,.048],[.007,.048]]);
   b(s*.184,1.505,.24,.21,.008,.008,silver);b(s*.312,1.414,.214,.06,.04,.023,'#e6d39a');
   b(s*.335,1.615,.016,.025,.21,.23,redHi);
   for(const y of [1.736,1.747])b(s*.22,y,.109,.056,.009,.014,'#e8c45f');
  }
  b(0,1.574,.24,.028,.24,.026,redHi);p(0,1.352,.203,.58,.117,.043,steel,hex(.58,.117,.04));
  for(let i=0;i<6;i++)b(0,1.311+i*.016,.23,.51,.006,.006,dark);
  b(0,1.275,.047,.57,.055,.34,steel);b(0,1.224,0,.46,.055,.30,dark);
  for(const x of [-.14,0,.14]){rod([x,1.10,.108],[x,1.242,.108],.027,steel);b(x,1.17,.14,.033,.068,.015,silver)}
  p(0,1.052,0,.47,.16,.31,blue);p(0,1.034,.171,.17,.09,.027,dark);
  for(const s of [-1,1]){
   p(s*.19,1.024,.151,.13,.11,.028,steel);p(s*.21,.89,0,.21,.21,.235,steel);
   p(s*.21,.865,.13,.145,.143,.025,silver);b(s*.21,.75,0,.18,.05,.22,dark);
   p(s*.21,.715,.134,.19,.10,.035,steel);p(s*.21,.443,0,.266,.47,.27,blue);
   p(s*.21,.473,.148,.202,.31,.027,blueHi);
   for(let k=0;k<4;k++)b(s*.21,.373+k*.051,.17,.16,.016,.014,steel);
   b(s*.21,.22,0,.20,.055,.27,dark);
   p(s*.21,.108,.064,.30,.19,.43,blue);p(s*.21,.12,.287,.24,.105,.018,blueHi);
   b(s*.21,.026,.065,.306,.033,.44,dark);
   // Truck wheels and their visible hubs remain on the outside of each shin.
   for(const y of [.35,.61]){
    disc(s*.365,y,-.03,.116,.072,rubber,'x',18);disc(s*.406,y,-.03,.075,.018,steel,'x');disc(s*.418,y,-.03,.035,.021,dark,'x');
   }
   rod([s*.30,.28,-.10],[s*.30,.69,-.10],.017,silver);
   // Shoulder housings, elbow hinge, tapered forearm and separate fingers.
   p(s*.493,1.559,0,.23,.29,.31,red);b(s*.493,1.715,0,.245,.025,.31,redHi);
   b(s*.55,1.55,.164,.055,.16,.019,redHi);disc(s*.499,1.38,0,.079,.23,steel,'x');
   tube([s*.495,1.36,.02],[s*.515,1.127,.067],.095,.112,.083,.10,red);
   p(s*.512,1.235,.163,.16,.15,.02,redHi);rod([s*.557,1.18,.09],[s*.557,1.35,.09],.014,steel);
   p(s*.517,1.046,.075,.17,.135,.18,blue);
   for(let k=0;k<4;k++)p(s*.517+(k-1.5)*.033,1.039,.174,.028,.081,.024,blueHi,hex(.028,.081,.16));
   p(s*.517-s*.085,1.07,.13,.048,.085,.07,blue);
   // Tall chrome exhausts rise just outside the shoulder, with dark open tips.
   rod([s*.574,1.43,-.071],[s*.574,1.94,-.071],.026,steel,12);
   rod([s*.574,1.88,-.071],[s*.574,1.97,-.071],.031,silver,12);disc(s*.574,1.972,-.071,.022,.006,dark,'y',12);
   for(const y of [1.49,1.59,1.69])b(s*.574,y,-.04,.061,.017,.018,dark);
  }
  // A small period-style Autobot crest belongs on the red shoulder casing.
  p(-.493,1.572,.169,.125,.124,.015,silver,hex(.125,.124,.04));
  p(-.493,1.572,.18,.10,.098,.009,red,[[-.05,.049],[-.014,.025],[0,.047],[.014,.025],[.05,.049],[.044,-.02],[.02,-.049],[-.02,-.049],[-.044,-.02]]);
  for(const s of [-1,1])b(-.493+s*.023,1.576,.187,.023,.008,.004,dark);
  // Helmet silhouette, tall ears, brow, cyan eyes and faceted silver mask.
  b(0,1.758,0,.15,.055,.16,dark);p(0,1.884,.008,.235,.249,.19,blue);
  p(0,2.006,.005,.117,.073,.18,blueHi);b(0,2.048,.004,.057,.035,.14,blue);
  for(const s of [-1,1]){
   p(s*.137,1.959,-.014,.046,.267,.09,blue);p(s*.139,1.976,.039,.025,.22,.017,blueHi);
   p(s*.079,1.854,.111,.052,.14,.035,blueHi,[[-.026,.07],[.026,.044],[.021,-.07],[-.021,-.055]]);
   p(s*.05,1.917,.112,.089,.031,.019,dark);b(s*.05,1.919,.126,.072,.013,.009,eye);
  }
  p(0,1.849,.128,.153,.119,.039,steel,[[-.076,.059],[.076,.059],[.068,-.029],[.026,-.059],[-.026,-.059],[-.068,-.029]]);
  p(0,1.851,.154,.02,.108,.018,silver,[[-.01,.054],[.01,.054],[.009,-.049],[0,-.054],[-.009,-.049]]);
 },{[red]:metal,[redHi]:metal,[blue]:metal,[blueHi]:metal,[steel]:chrome,[silver]:chrome,[glass]:{roughness:.3,metalness:.12},[eye]:{emissive:eye,emissiveIntensity:.35,roughness:.4}});
}

function luke(){
 const cloth='#292b30',fold='#3b3d43',dark='#171c23',boot='#23252b',skin='#dab08b',lightSkin='#e5bd96',skinShade='#bd896b',hair='#9d783d',hairHi='#b79555',cape='#795137',capeHi='#94694a',steel='#b8c2ca',green='#91f379';
 return createRecipe(({b,o,m,p,body,tube,rod,disc,curve})=>{
  // A continuous pleated cloth surface wraps the back and the shoulder edges.
  const verts=[],faces=[],rows=9,cols=24;
  for(let side=0;side<2;side++)for(let j=0;j<=rows;j++){
   const t=j/rows,y=.31+t*1.40,width=.405-.14*t;
   for(let i=0;i<=cols;i++){
    const u=(i/cols-.5)*2,z=-.193+.17*u*u+.018*Math.cos(u*Math.PI*6)*(1-.35*t)+side*.014;
    verts.push([u*width,y,z]);
   }
  }
  const grid=(rows+1)*(cols+1);for(let side=0;side<2;side++)for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const a=side*grid+j*(cols+1)+i,q=[a,a+1,a+cols+2,a+cols+1];faces.push(side?q:q.reverse());
  }
  for(let j=0;j<rows;j++)for(const i of [0,cols]){const a=j*(cols+1)+i,c=(j+1)*(cols+1)+i,q=[a,c,c+grid,a+grid];faces.push(i===0?q.reverse():q)}
  for(const j of [0,rows])for(let i=0;i<cols;i++){const a=j*(cols+1)+i,q=[a,a+grid,a+grid+1,a+1];faces.push(j===0?q.reverse():q)}
  m(surface(verts,faces),0,0,0,cape);
  for(const s of [-1,1])curve([[s*.26,1.69,-.026],[s*.31,1.45,-.015],[s*.365,.83,-.026],[s*.398,.32,-.018]],.014,capeHi);
  // Narrow human waist and separate tapered trouser legs, sculpted boots.
  body(0,.995,0,[[0,.175,.105],[.12,.18,.11],[.28,.205,.112],[.49,.247,.123],[.60,.216,.105]],cloth,14);
  body(0,.88,0,[[0,.18,.11],[.08,.20,.115],[.16,.178,.112]],cloth);
  for(const s of [-1,1]){
   tube([s*.105,.97,0],[s*.128,.56,.016],.095,.09,.075,.078,cloth,12);
   tube([s*.128,.58,.016],[s*.139,.36,.012],.077,.078,.059,.067,cloth,12);
   body(s*.14,.075,.018,[[0,.069,.10],[.09,.066,.082],[.28,.071,.075],[.39,.073,.073],[.41,.078,.077]],boot,12);
   p(s*.14,.061,.087,.16,.10,.285,boot,hex(.16,.10,.24));b(s*.14,.014,.087,.164,.025,.29,dark);
   p(s*.14,.126,.129,.12,.065,.087,fold,hex(.12,.065,.25));
   for(const y of [.145,.19,.415])p(s*.14,y,.09,.121,.014,.014,dark);
   // Long cloth creases follow the knee instead of adding spherical joints.
   curve([[s*.112,.89,.088],[s*.127,.74,.084],[s*.137,.61,.083]],.008,fold);
   curve([[s*.15,.91,-.074],[s*.163,.73,-.063],[s*.15,.56,-.058]],.007,dark);
  }
  // Tunic overlap, stitched collar, shoulder drape and restrained fabric folds.
  p(0,1.31,.116,.31,.44,.018,cloth,[[-.155,-.22],[.13,-.22],[.155,.17],[.055,.22],[-.05,.18],[-.145,.21]]);
  p(.055,1.484,.132,.027,.20,.013,fold,[[-.013,-.10],[.013,-.10],[.013,.10],[-.013,.07]]);
  for(const s of [-1,1]){
   tube([s*.238,1.538,.006],[s*.316,1.317,.021],.09,.095,.072,.077,cloth,12);
   const hand=s>0?[.366,1.151,.154]:[-.347,1.078,.05],elbow=[s*.316,1.319,.021];
   tube(elbow,[hand[0],hand[1]+.052,hand[2]-.012],.074,.076,.052,.052,cloth,12);
   p(s*.25,1.558,.027,.108,.15,.11,cloth,hex(.108,.15,.28));
   curve([[s*.092,1.516,.105],[s*.16,1.4,.111],[s*.17,1.25,.109]],.006,fold);
   curve([[s*.31,1.325,.086],[s*.325,1.291,.097],[s*.343,1.268,.105]],.006,fold);
   const hc=s>0?dark:skin;p(...hand,.087,.105,.062,hc,hex(.087,.105,.22));
   for(let k=0;k<4;k++){
    const x=hand[0]+(k-1.5)*.019;
    p(x,hand[1]-.014,hand[2]+.035,.016,.051,.022,hc,hex(.016,.051,.20));
    if(s>0)b(x,hand[1]-.002,hand[2]+.048,.014,.004,.004,fold);
   }
   tube([hand[0]-s*.037,hand[1]+.025,hand[2]+.01],[hand[0]-s*.032,hand[1]-.012,hand[2]+.041],.017,.016,.014,.014,hc,8);
  }
  b(0,1.047,.005,.365,.055,.231,dark);p(0,1.047,.129,.061,.045,.021,'#777b7b');p(0,1.047,.142,.041,.025,.007,dark);
  for(const s of [-1,1])p(s*.135,1.043,.128,.048,.073,.025,boot,hex(.048,.073,.15));
  // Neck, jaw and cheek planes give the face an actual profile.
  body(0,1.575,0,[[0,.066,.061],[.112,.064,.06],[.15,.077,.064]],skin,12);
  body(0,1.583,.003,[[0,.09,.077],[.025,.083,.074],[.084,.077,.071]],cloth,12);
  body(0,1.857,.009,[[-.139,.043,.05,0,.012],[-.113,.069,.063,0,.009],[-.070,.087,.075,0,.006],[.004,.097,.082],[.077,.092,.078],[.117,.073,.064],[.139,.025,.026]],skin,16);
  for(const s of [-1,1]){
   o(s*.096,1.859,.003,.017,.03,.015,skin);o(s*.105,1.86,.015,.006,.017,.005,skinShade);
   o(s*.043,1.84,.083,.032,.022,.008,lightSkin);
   o(s*.037,1.886,.088,.020,.008,.006,'#eee5cf');o(s*.036,1.886,.094,.0065,.007,.003,'#5485a1');o(s*.036,1.886,.097,.003,.0045,.0018,dark);
   p(s*.037,1.904,.095,.043,.007,.006,hair,[[-.021,-.0035],[.021,-.002],[.018,.0035],[-.013,.0045]]);
   curve([[s*.057,1.89,.092],[s*.037,1.894,.098],[s*.017,1.891,.093]],.0025,skinShade);
  }
  m(surface([[-.009,.039,.085],[.009,.039,.085],[-.013,-.002,.119],[.013,-.002,.119],[-.014,-.013,.099],[.014,-.013,.099],[0,.003,.133]],[[0,1,6],[0,6,2],[1,3,6],[2,6,3,5,4],[0,2,4],[1,5,3]]),0,1.851,0,lightSkin);
  for(const s of [-1,1])o(s*.009,1.84,.112,.0035,.002,.002,skinShade);
  p(0,1.814,.088,.039,.007,.006,'#a76d5a',[[-.0195,0],[-.008,.0035],[0,.0015],[.008,.0035],[.0195,0],[.008,-.0035],[-.008,-.0035]]);
  o(0,1.808,.089,.018,.004,.004,'#c49378');o(0,1.782,.074,.026,.013,.008,lightSkin);
  // Swept blond hair is a layered cap with separate curved locks, not a ball.
  body(0,1.944,-.006,[[-.023,.10,.082],[.006,.105,.087],[.043,.098,.08],[.068,.075,.06],[.079,.025,.025]],hair,16);
  for(let i=0;i<7;i++){
   const x=-.077+i*.024;
   curve([[x,1.998,-.018],[x-.012,1.997,.035],[x-.022,1.968,.073],[x-.022,1.935+(i%2)*.009,.083]],.0125,i%3===0?hairHi:hair);
  }
  for(const s of [-1,1]){
   curve([[s*.079,1.982,.01],[s*.103,1.93,.009],[s*.103,1.879,-.004],[s*.092,1.838,-.019]],.017,hair);
   curve([[s*.067,1.977,-.061],[s*.089,1.926,-.065],[s*.075,1.865,-.065]],.019,hairHi);
  }
  // Black gloved right hand holds the narrow green ROTJ saber upright.
  rod([.367,1.102,.197],[.367,1.276,.197],.019,steel,12);
  for(let k=0;k<5;k++)disc(.367,1.119+k*.026,.197,.021,.009,dark,'y',12);
  disc(.367,1.278,.197,.028,.018,steel,'y',12);b(.386,1.208,.197,.013,.027,.018,dark);
  rod([.367,1.287,.197],[.367,2.151,.197],.012,green,12);o(.367,2.151,.197,.012,.014,.012,green);
 },{[steel]:chrome,[boot]:{roughness:.54,metalness:.03},[green]:{roughness:.28,emissive:'#63ce48',emissiveIntensity:.52}});
}

function megazord(){
 const red='#b82d27',redHi='#cf4630',yellow='#dcad36',blue='#30519a',black='#202629',dark='#122231',silver='#b9c2c6',light='#d5d9d6',gold='#edc44a',panel='#24404f';
 return createRecipe(({b,o,m,p,body,tube,rod,disc,curve})=>{
  // Tyrannosaurus core and the wide red Pterodactyl breastplate.
  p(0,1.45,-.026,.64,.47,.37,black);p(0,1.535,.173,.78,.43,.083,red,[[-.39,.215],[.39,.215],[.37,-.06],[.25,-.17],[.09,-.215],[-.09,-.215],[-.25,-.17],[-.37,-.06]]);
  b(0,1.744,.179,.73,.044,.12,redHi);
  const chest=[[-.34,.105],[-.15,.105],[-.101,.049],[.101,.049],[.15,.105],[.34,.105],[.33,-.052],[.15,-.052],[.077,-.13],[-.077,-.13],[-.15,-.052],[-.33,-.052]];
  p(0,1.555,.227,.68,.235,.02,silver,chest);
  for(const s of [-1,1]){
   p(s*.24,1.588,.242,.17,.12,.011,panel,[[-.085,.06],[.085,.06],[s*.073,-.06]]);
   p(s*.14,1.521,.242,.18,.13,.012,dark,[[-.09,.065],[.09,.065],[s*.055,-.065]]);
   rod([s*.326,1.648,.248],[s*.157,1.53,.248],.006,light,6);
  }
  p(0,1.51,.244,.19,.105,.011,panel,[[-.095,.052],[.095,.052],[0,-.052]]);
  p(0,1.311,.211,.15,.23,.046,redHi,[[-.075,.115],[.075,.115],[.056,-.115],[-.056,-.115]]);
  b(0,1.335,.239,.079,.113,.01,black);for(let i=0;i<7;i++)for(const s of [-1,1])b(s*.022,1.287+i*.015,.247,.025,.005,.006,gold);
  // Mastodon shoulders and arms, with inset badges and mechanical forearms.
  for(const s of [-1,1]){
   p(s*.446,1.572,0,.252,.31,.31,black,hex(.252,.31,.17));
   p(s*.45,1.59,.167,.199,.218,.022,gold,[[-.099,-.084],[.099,-.084],[.099,.085],[0,.109],[-.099,.085]]);
   p(s*.45,1.59,.182,.175,.19,.016,red,[[-.087,-.073],[.087,-.073],[.087,.07],[0,.095],[-.087,.07]]);
   p(s*.45,1.586,.193,.13,.11,.009,black,[[-.065,-.055],[-.047,.055],[-.016,.055],[0,.008],[.016,.055],[.047,.055],[.065,-.055],[.029,-.055],[.019,.009],[0,-.024],[-.019,.009],[-.029,-.055]]);
   tube([s*.441,1.415,0],[s*.449,1.295,.027],.094,.10,.085,.091,silver,8);
   disc(s*.449,1.294,.025,.082,.19,black,'x',12);
   p(s*.45,1.16,.035,.22,.23,.25,black,hex(.22,.23,.16));
   b(s*.45,1.11,.17,.203,.049,.017,gold);b(s*.45,1.15,.17,.203,.01,.018,red);
   disc(s*.45,1.092,.187,.045,.02,silver);disc(s*.45,1.092,.202,.026,.012,gold);
   p(s*.45,.977,.053,.16,.15,.17,silver,hex(.16,.15,.20));
   for(let k=0;k<4;k++)p(s*.45+(k-1.5)*.03,.961,.146,.025,.071,.025,light,hex(.025,.071,.20));
   p(s*.45-s*.085,.99,.103,.044,.078,.065,silver);
  }
  // White pelvis and red upper legs join two different dinosaur lower legs.
  p(0,1.105,0,.52,.16,.30,silver);p(0,1.079,.173,.15,.13,.027,red);b(0,1.04,.191,.10,.017,.01,black);
  p(0,.94,.024,.19,.18,.26,black);
  for(const s of [-1,1]){
   p(s*.177,.917,.015,.23,.25,.265,silver);p(s*.177,.952,.16,.202,.122,.025,red);
   b(s*.177,.898,.178,.157,.017,.008,black);p(s*.177,.759,.01,.20,.078,.25,silver);
   const color=s<0?yellow:blue;
   p(s*.188,.464,.001,.29,.55,.29,color,hex(.29,.55,.08));
   p(s*.188,.5,.165,.215,.375,.021,silver,hex(.215,.375,.07));
   p(s*.188,.5,.182,.126,.348,.014,black,hex(.126,.348,.03));
   for(const x of [-.041,.041])rod([s*.188+x,.356,.196],[s*.188+x,.657,.196],.015,silver,8);
   for(let i=0;i<5;i++)b(s*.188,.398+i*.046,.213,.083,.009,.012,color);
   for(const x of [-.113,.113])p(s*.188+x,.469,.109,.037,.42,.031,color);
   p(s*.188,.12,.054,.30,.18,.39,silver);b(s*.188,.025,.055,.306,.034,.40,black);
  }
  // Yellow saber-tooth head and paired long fangs at the left foot.
  p(-.188,.174,.215,.24,.205,.15,yellow,[[-.12,.073],[-.075,.103],[.075,.103],[.12,.073],[.105,-.069],[.06,-.103],[-.06,-.103],[-.105,-.069]]);
  p(-.188,.242,.227,.145,.095,.13,yellow);p(-.188,.232,.301,.069,.054,.014,panel);b(-.188,.232,.312,.019,.041,.007,silver);
  for(const s of [-1,1]){
   p(-.188+s*.072,.18,.3,.047,.018,.014,black,[[-.024,.009],[.023,.002],[.017,-.009],[-.016,-.008]]);
   m(plate([[-.014,.067],[.016,.067],[.011,-.04],[-.006,-.067]],.019),-.188+s*.086,.092,.304,light);
   p(-.188+s*.103,.244,.211,.054,.07,.052,black,[[ -.027,-.035],[.027,-.035],[.013,.035]]);
  }
  p(-.188,.111,.307,.074,.04,.015,black,[[-.037,.02],[.037,.02],[0,-.02]]);
  // Blue Triceratops frill, long snout and three silver horns at the right foot.
  p(.188,.22,.218,.27,.245,.11,blue,[[-.135,-.055],[-.12,.078],[-.067,.122],[0,.109],[.067,.122],[.12,.078],[.135,-.055],[.063,-.122],[-.063,-.122]]);
  p(.188,.159,.295,.113,.22,.07,silver,[[-.056,.11],[.056,.11],[.043,-.072],[0,-.11],[-.043,-.072]]);
  p(.188,.163,.335,.07,.18,.012,blue,[[-.035,.09],[.035,.09],[.025,-.06],[0,-.09],[-.025,-.06]]);
  for(const s of [-1,1]){
   tube([.188+s*.081,.237,.272],[.188+s*.072,.293,.337],.018,.018,.002,.002,light,8);
   p(.188+s*.085,.175,.285,.033,.019,.01,red);
  }
  tube([.188,.15,.34],[.188,.183,.382],.018,.018,.002,.002,light,8);
  // Black helmet, tall red horns and the yellow central crest.
  body(0,1.786,-.006,[[0,.115,.09],[.10,.137,.105],[.21,.115,.095],[.25,.053,.052]],black,12);
  p(0,1.901,.103,.18,.15,.035,red);p(0,1.858,.132,.119,.085,.018,silver,[[-.059,.042],[.059,.042],[.049,-.042],[-.049,-.042]]);
  p(0,1.933,.133,.21,.035,.02,silver,[[ -.105,.017],[0,-.008],[.105,.017],[.096,-.01],[0,-.017],[-.096,-.01]]);
  for(const s of [-1,1]){
   p(s*.053,1.922,.147,.083,.023,.013,gold,[[-.041,.011],[.041,.011],[.021,-.011],[-.027,-.011]]);
   const horn=[[-.038,-.12],[.042,-.083],[.082,.04],[.07,.159],[.031,.184],[.041,.072],[.012,.009],[-.031,-.011]].map(([x,y])=>[s*x,y]);
   p(s*.132,1.957,.015,.12,.30,.08,red,horn);
   p(s*.113,1.857,.03,.09,.11,.15,black,[[-.045,-.055],[.045,-.055],[.023,.055],[-.02,.055]]);
  }
  p(0,2.064,.075,.05,.188,.046,gold,[[ -.025,-.094],[.025,-.094],[.022,.066],[0,.094],[-.022,.066]]);b(0,2.129,.105,.025,.034,.013,red);
  // Mastodon head shield on the left, with ears, trunk and white tusks.
  p(-.459,.92,.177,.29,.35,.074,black,[[-.145,.11],[-.105,.175],[0,.15],[.105,.175],[.145,.11],[.13,-.09],[.055,-.175],[-.055,-.175],[-.13,-.09]]);
  for(const s of [-1,1]){
   p(-.459+s*.087,.947,.222,.08,.19,.015,gold,hex(.08,.19,.23));p(-.459+s*.087,.947,.232,.061,.17,.009,black,hex(.061,.17,.23));
   curve([[-.459+s*.058,.859,.24],[-.459+s*.067,.788,.263],[-.459+s*.044,.751,.292],[-.459+s*.026,.77,.306]],.013,light);
  }
  p(-.459,.918,.243,.068,.236,.052,black);b(-.459,.998,.275,.036,.066,.012,'#5d9882');
  for(let i=0;i<5;i++)b(-.459,.844+i*.018,.278,.065,.005,.007,silver);
  // Long chrome power sword in the other fist, its center ridge catches light.
  rod([.465,.907,.163],[.465,1.197,.163],.019,blue,10);disc(.465,.908,.163,.029,.034,silver,'y',12);
  p(.465,1.168,.163,.208,.054,.046,silver,[[-.104,-.027],[-.104,.027],[-.034,.014],[0,.025],[.034,.014],[.104,.027],[.104,-.027]]);
  p(.465,1.664,.163,.112,.946,.027,silver,[[-.056,-.473],[.056,-.473],[.044,.365],[0,.473],[-.044,.365]]);
  p(.454,1.66,.18,.026,.89,.009,light,[[-.013,-.445],[.013,-.445],[.013,.355],[0,.445],[-.013,.355]]);
 },{[red]:metal,[redHi]:metal,[silver]:chrome,[light]:chrome,[gold]:metal,[yellow]:{roughness:.44,metalness:.1},[blue]:metal});
}

function ironman(){
 const red='#b52d2e',redHi='#cc4336',redDark='#872529',gold='#d6aa36',goldHi='#ebc752',dark='#302a25',light='#f3db72';
 return createRecipe(({b,o,m,p,body,tube,rod,disc,curve})=>{
  // Tapered human armor silhouette, with gold undersuit and red plate shells.
  body(0,1.086,0,[[0,.163,.109],[.11,.177,.119],[.24,.231,.132],[.43,.278,.139],[.53,.227,.116]],red,16);
  p(0,1.152,.119,.26,.218,.029,gold,[[-.13,-.109],[.13,-.109],[.117,.095],[0,.109],[-.117,.095]]);
  for(let k=0;k<4;k++)p(0,1.084+k*.049,.141,.238,.011,.012,'#ad8328');
  for(const s of [-1,1]){
   o(s*.119,1.456,.095,.14,.122,.065,red);p(s*.119,1.453,.15,.23,.19,.035,redHi,[[-.115,-.072],[-.071,-.095],[.09,-.078],[.115,.063],[.06,.095],[-.08,.082]]);
   p(s*.176,1.294,.118,.068,.132,.036,redDark,hex(.068,.132,.18));
  }
  disc(0,1.466,.19,.073,.023,gold,'z',24);disc(0,1.466,.207,.049,.014,light,'z',20);
  p(0,1.034,.004,.364,.089,.254,red);p(0,.931,0,.352,.165,.239,red,[[-.176,.082],[.176,.082],[.115,-.082],[-.115,-.082]]);
  disc(0,1.04,.147,.034,.019,gold);b(0,.945,.127,.02,.10,.01,redDark);
  for(const s of [-1,1]){
   const x=s*.132;
   tube([x,.91,.002],[s*.153,.617,.008],.09,.091,.074,.076,gold,12);
   p(s*.153,.601,.087,.132,.122,.035,red,hex(.132,.122,.23));o(s*.153,.611,.112,.042,.047,.014,goldHi);
   body(s*.155,.102,.012,[[0,.075,.102],[.105,.077,.096],[.265,.091,.088],[.399,.081,.08],[.447,.074,.077]],red,14);
   p(s*.155,.318,.111,.116,.30,.026,redHi,[[-.058,-.15],[.058,-.15],[.052,.118],[.025,.15],[-.025,.15],[-.052,.118]]);
   p(s*.155,.073,.087,.173,.13,.30,red,hex(.173,.13,.22));p(s*.155,.073,.243,.147,.081,.017,redHi);b(s*.155,.018,.087,.18,.027,.305,redDark);
   curve([[s*.209,.502,.08],[s*.214,.316,.083],[s*.206,.137,.099]],.0055,redDark);
   // Separate shoulder cap and gold bicep, with small dark joint gaps.
   o(s*.287,1.515,.002,.111,.112,.11,dark);
   body(s*.294,1.474,.005,[[-.053,.116,.113],[0,.124,.124],[.08,.10,.107],[.11,.055,.061]],red,12);
   p(s*.303,1.512,.112,.163,.133,.034,redHi,hex(.163,.133,.23));
   tube([s*.31,1.436,.004],[s*.361,1.235,.021],.073,.079,.063,.066,gold,12);
   disc(s*.36,1.247,.021,.063,.132,dark,'x',12);
  }
  // Left hand is raised, palm toward the glass; right hand rests in a fist.
  tube([-.36,1.237,.027],[-.37,1.103,.165],.093,.093,.071,.076,red,12);
  p(-.37,1.148,.176,.132,.17,.029,redHi,hex(.132,.17,.22));
  p(-.37,1.066,.203,.12,.124,.058,red,hex(.12,.124,.25));
  for(let i=0;i<4;i++){
   const x=-.37+(i-1.5)*.026,len=.088-Math.abs(i-1.5)*.012;
   tube([x,1.113,.217],[x+(i-1.5)*.009,1.113+len,.222],.011,.013,.009,.01,red,8);
   p(x,1.149,.237,.019,.014,.006,redDark);
  }
  tube([-.423,1.085,.212],[-.462,1.127,.216],.019,.019,.013,.014,red,8);
  disc(-.37,1.07,.239,.028,.011,gold,'z',16);disc(-.37,1.07,.247,.018,.006,light,'z',12);
  tube([.361,1.237,.022],[.391,1.04,.06],.098,.09,.076,.077,red,12);
  p(.379,1.145,.115,.142,.175,.032,redHi,hex(.142,.175,.16));
  p(.392,.986,.069,.139,.124,.13,red,hex(.139,.124,.18));
  for(let i=0;i<4;i++)p(.392+(i-1.5)*.027,.983,.145,.023,.069,.026,redHi,hex(.023,.069,.18));
  tube([.329,1.012,.079],[.329,.976,.129],.022,.023,.019,.019,red,8);
  // Distinct classic helmet and angular yellow faceplate, with small slit eyes.
  body(0,1.61,0,[[0,.076,.071],[.11,.075,.07]],gold,12);
  body(0,1.824,.002,[[-.127,.072,.073],[-.096,.108,.09],[.022,.119,.102],[.12,.103,.092],[.15,.063,.061],[.161,.015,.02]],red,16);
  p(0,1.827,.107,.184,.244,.034,gold,[[-.092,.122],[.092,.122],[.086,.034],[.07,.016],[.073,-.081],[.04,-.122],[-.04,-.122],[-.073,-.081],[-.07,.016],[-.086,.034]]);
  p(0,1.907,.129,.147,.065,.016,goldHi,[[-.0735,.0325],[.0735,.0325],[.068,-.0325],[-.068,-.0325]]);
  for(const s of [-1,1]){
   p(s*.043,1.853,.132,.067,.023,.01,dark,[[-.0335,.0115],[.0335,.003],[.026,-.0115],[-.027,-.007]]);
   p(s*.043,1.854,.14,.047,.008,.006,light,[[-.0235,.004],[.0235,0],[.018,-.004],[-.020,-.002]]);
   disc(s*.116,1.823,.001,.052,.025,redHi,'x',14);disc(s*.132,1.823,.001,.026,.013,gold,'x',12);
   p(s*.08,1.77,.1,.038,.112,.037,red,[[ -.019,.056],[.019,.056],[.015,-.048],[0,-.056],[-.015,-.039]]);
  }
  p(0,1.819,.137,.023,.063,.019,goldHi,[[-.0115,.0315],[.0115,.0315],[.009,-.0315],[-.009,-.0315]]);
  p(0,1.765,.131,.068,.007,.007,dark,[[-.034,.0035],[.034,.0035],[.029,-.0035],[-.029,-.0035]]);
  p(0,1.734,.117,.071,.027,.014,goldHi,hex(.071,.027,.18));
 },{[red]:{roughness:.4,metalness:.24},[redHi]:metal,[redDark]:metal,[gold]:{roughness:.39,metalness:.33},[goldHi]:chrome,[light]:{roughness:.38,emissive:'#d1ac34',emissiveIntensity:.12}});
}

const builders={'Optimus Prime':optimus,'Luke Skywalker':luke,'Dino Megazord':megazord,'Iron Man':ironman};
export function getToyWindowFigure(item){
 const build=Object.hasOwn(builders,item?.name)?builders[item.name]:null;if(!build||!item.model)return item;
 if(cloned.has(item))return cloned.get(item);
 if(!recipes.has(item.name))recipes.set(item.name,build());
 const {model,windowMaterials}=recipes.get(item.name),copy={...item,model,windowFigure:true,windowMaterials};
 cloned.set(item,copy);return copy;
}
