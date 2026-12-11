import * as T from './vendor/three.module.min.js';
import {fitWindowBounds} from './window-display-fit.mjs';

// Featured object and companion pieces for the two sides of a storefront.
const assortments={
 tailoring:[['suit','shirt','case'],[154,169,250,314]],
 dresses:[['dress','handbag','blouse'],[101,104,122,130,201,205,206,226,230,283,310,372]],
 casual:[['shirt','jeans','blouse'],[118,127,138,145,207,258,295,312,329]],
 leather:[['case','handbag','suit'],[162,214]],
 sports:[['racket','sneaker','shirt'],[129,215]],
 athletic:[['sneaker','runner'],[110,325,379]],
 heels:[['pump','handbag','shoe'],[137,219,222,229,234,246,264,267,275,317]],
 cobbler:[['shoe','runner','pump'],[142,170,210,263]],
 jeweler:[['bust','watch','earrings'],[126,150,233,322,360]],
 gifts:[['vase','clock','cards'],[109,113,153,202,270,308,354,384]],
 decor:[['lamp','chair','urn'],[117,165,178,376]],
 galleries:[['print','urn','vase'],[182,218,306]],
 kitchen:[['pot','urn','bottles'],[211,223]],
 scent:[['perfume','bottles','vase'],[157,225,237]],
 tonics:[['bottles','jar'],[254,259]],
 music:[['piano'],[146,242]], records:[['record','album'],[125]], books:[['books','cards'],[121]],
 timepieces:[['clock','urn'],[356]], video:[['television','tapes'],[313]], optical:[['glasses','case'],[368]],
 toys:[['train','teddy'],[383]], pets:[['aquarium','cage'],[364]], tobacconist:[['jar','pipe'],[309]],
 confection:[['bonbons','jar'],[141,271]], cookies:[['cookie','cup'],[352]], drinks:[['sundae','cup'],[353]],
 hotdogs:[['hotdog','cup'],[335,369]], deli:[['sandwich','cup'],[341,367]], pretzels:[['pretzel','cup'],[331]],
 bowls:[['bowl','pot'],[287,333,359,361,363,365,371]], grill:[['platter','goblet'],[245,357]],
};
const bySuite=new Map();
for(const [pieces,ids] of Object.values(assortments))for(const id of ids)bySuite.set(id,pieces);

// Generic silhouettes complement the detailed browsable merchandise. Tenant
// changes also change these objects, so a jeweler never inherits software and
// a later clothing store never inherits Baldwin's piano display.
const eraAssortments={
 brick:{
  106:['train','teddy'],144:['books','cards'],238:['gamebox','cassette'],
  279:['dress','handbag','blouse'],352:[],375:['cookie','cup'],
  125:['record','album','cassette'],380:['television','cassette','gamebox']
 },
 photo:{
  106:['train','teddy'],144:['books','cards'],125:[],
  238:['gamebox','cd'],279:['shirt','jeans'],375:['cd','cassette','album'],
  259:['print','books','teddy'],154:['blouse','dress','perfume'],
  142:['shoe','pump','handbag'],113:['print','urn','vase'],242:['suit','shirt','case'],
  233:['bust','watch','earrings'],141:['bust','watch','earrings'],
  371:['waffle','cup'],363:['bowl','sandwich','cup'],352:['cookie','cup'],
  313:['videodeck','tapes'],380:['videodeck','cd','gamebox']
 }
};

export function createWindowMerchandise({scene,at,wood,black,cream,brass,trim,goods}){
 const solids={
  block:new T.BoxGeometry(1,1,1),oval:new T.SphereGeometry(1,7,4),post:new T.CylinderGeometry(1,1,1,7),
  taper:new T.CylinderGeometry(.72,1,1,8),cup:new T.CylinderGeometry(1,.68,1,8),
  ring:new T.TorusGeometry(1,.075,3,14),
  necklace:new T.TorusGeometry(1,.038,3,10,Math.PI)
 };
 solids.necklace.rotateZ(Math.PI);
 const outline=(name,points)=>{
  const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
  const geo=new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false});geo.translate(0,0,-.5);solids[name]=geo;
 };
 // These profiles extrude into the display, leaving actual shoulders, hems, heels and toes in silhouette.
 outline('jacket',[[-.26,.02],[-.06,.005],[0,.09],[.10,.01],[.26,.03],[.23,.57],[.35,.28],[.48,.31],[.37,.84],[.17,.94],[.1,1],[-.1,1],[-.17,.94],[-.37,.84],[-.48,.31],[-.35,.28],[-.23,.57]]);
 outline('dress',[[-.45,.025],[-.19,.55],[-.23,.79],[-.33,.76],[-.39,.82],[-.23,.97],[-.1,1],[0,.93],[.1,1],[.23,.97],[.39,.82],[.33,.76],[.23,.79],[.19,.55],[.45,.025],[.17,0],[-.08,.02]]);
 outline('slacks',[[-.4,0],[-.36,.96],[-.29,1],[.31,1],[.37,.93],[.42,.01],[.07,0],[0,.61],[-.09,.015]]);
 outline('oxford',[[-.49,.02],[-.48,.72],[-.35,.87],[-.27,.61],[-.13,.64],[-.03,.84],[.10,.66],[.23,.46],[.42,.37],[.5,.24],[.47,.055],[.18,.015],[-.27,.05]]);
 outline('heel',[[-.47,0],[-.48,.91],[-.38,1],[-.23,.65],[.02,.24],[.25,.32],[.46,.20],[.5,.08],[.44,.03],[.02,.015],[-.24,.36],[-.34,.46],[-.37,0]]);
 outline('velvet',[[-.40,.01],[-.48,.19],[-.24,.61],[-.14,.75],[-.13,1],[.13,1],[.14,.75],[.24,.61],[.48,.19],[.40,.01]]);
 const up=new T.Vector3(0,1,0),front=new T.Vector3(0,0,1),rot=new T.Quaternion(),roll=new T.Quaternion(),scale=new T.Vector3();
 // Keep one copy of each solid on the GPU. Transform and dye are the only
 // per-piece data, including tiny details such as piano keys and necklace chains.
 const instances=new Map();
 function add(geometry,mat,position,rotation,size,finish='shared'){
  const era=finish==='brick'||finish==='photo'?finish:'shared';
  if(!instances.has(era))instances.set(era,new Map());
  const batch=instances.get(era);
  if(!batch.has(geometry))batch.set(geometry,[]);
  batch.get(geometry).push({matrix:new T.Matrix4().compose(position,rotation,size),color:mat.color});
 }
 function finish(destinations={}){
  if(!instances.size)return;
  const finishMaterial=new T.MeshStandardMaterial({roughness:.68,metalness:.12});
  for(const [era,batch] of instances){
   const target=era==='shared'?scene:destinations[era]||scene;
   for(const [geometry,parts] of batch){
    const mesh=new T.InstancedMesh(geometry,finishMaterial,parts.length);
    for(const [i,part] of parts.entries()){mesh.setMatrixAt(i,part.matrix);mesh.setColorAt(i,part.color);}
    mesh.name='Window merchandise';mesh.userData.retailFinish=era;
    mesh.castShadow=true;mesh.receiveShadow=true;
    mesh.computeBoundingSphere();target.add(mesh);
   }
  }
  instances.clear();
 }
 function dress(id,point,length,bay,spans,yaw,base,section,variation,finish='shared'){
  id=Number(id);
  if(id===399||id===350)return;
  const pieces=eraAssortments[finish]?.[id]||bySuite.get(id)||['vase','lamp','print'];
  if(!pieces.length)return;
  const phase=bay+section;
  const pick=(a,i=0)=>a[((phase+i)%a.length+a.length)%a.length];
  const hero=pick(pieces),bayWidth=length/spans;
  const paired=bayWidth>1.85&&!['piano','chair','aquarium','train','dress','shirt','suit','jeans','blouse'].includes(hero);
  const middle=(bay+.5)/spans;
  const ink=goods[(id+Math.floor(variation[0]*3))%goods.length],accent=goods[(id+3+Math.floor(variation[1]*3))%goods.length];
  function place(kind,u,maxScale=1,elevation=0,slotWidth=bayWidth){
   const parts=[];
   const build=(form,x,y,z,w,h,d,mat,tilt=0)=>{
    parts.push({geometry:solids[form],x,y,z,w,h,d,mat,tilt});
   };
   const b=(x,y,z,w,h,d,m,tilt=0)=>build('block',x,y,z,w,h,d,m,tilt);
   const o=(x,y,z,w,h,d,m)=>build('oval',x,y,z,w,h,d,m);
   const cyl=(x,y,z,r,h,m)=>build('post',x,y,z,r,h,r,m);
   const line=(x1,y1,x2,y2,z,thickness,m)=>{
    b((x1+x2)/2,(y1+y2)/2,z,thickness,Math.hypot(x2-x1,y2-y1),thickness,m,-Math.atan2(x2-x1,y2-y1));
   };
   const hoop=(x,y,z,rx,ry,metal)=>build('ring',x,y,z,rx,ry,.055,metal);
   const plinth=()=>{b(0,.035,0,.46,.07,.29,wood);cyl(0,.20,0,.022,.27,brass)};
   const bottle=(x,bottom,r,height,body,lid)=>{
    build('taper',x,bottom+height*.43,0,r,height*.86,r,body);
    cyl(x,bottom+height*.91,0,r*.46,height*.12,lid);cyl(x,bottom+height*.98,0,r*.58,height*.06,lid);
    b(x,bottom+height*.42,r*.80,r*1.22,height*.27,.016,cream);
   };
   switch(kind){
   case 'suit':case 'shirt':case 'blouse':case 'dress':{
    const gown=kind==='dress', tailored=kind==='suit', height=gown?.95:.69, hem=gown?.14:.42;
    const fabric=id===201?cream:tailored?black:ink;
    plinth();cyl(0,hem+.12,0,.025,hem*1.45,brass);
    build(gown?'dress':'jacket',0,hem,0,.68,height,.17,fabric);
    o(0,hem+height+.07,0,.075,.095,.060,wood);
    const top=hem+height;
    line(-.064,top-.021,0,top-.137,.093,.027,cream);line(0,top-.137,.064,top-.021,.093,.027,cream);
    if(gown||kind==='blouse')b(0,hem+.51*height,.092,.265,.034,.022,brass);
    else{
     line(0,top-.145,0,hem+.081,.095,.010,trim);
     b(.085,top-.202,.097,.08,.025,.016,cream);
     if(tailored)line(0,top-.116,.014,top-.29,.104,.031,ink);
    }break;
   }
   case 'jeans':
    plinth();build('slacks',0,.18,0,.50,.79,.14,goods[6]);b(0,.94,.074,.33,.047,.02,wood);
    b(0,.944,.091,.044,.029,.014,brass);line(-.17,.88,-.08,.81,.078,.012,cream);break;
   case 'shoe':case 'pump':case 'runner':case 'sneaker':{
    b(0,.046,0,.54,.092,.25,cream);
    const high=kind==='pump',sport=kind==='sneaker'||kind==='runner',col=high?ink:sport?cream:wood;
    build(high?'heel':'oxford',0,.09,0,.47,high?.31:.23,.15,col);
    if(!high){b(0,.106,.003,.445,.032,.158,black);line(-.04,.21,.10,.17,.080,.016,sport?ink:brass);}
    if(sport){line(-.14,.20,-.07,.24,.083,.036,ink);line(-.07,.24,.08,.18,.083,.034,ink);}
    break;
   }
   case 'case':case 'handbag':
    hoop(0,.33,-.01,.115,.11,wood);b(0,.16,0,.46,.31,.18,kind==='case'?wood:ink);
    b(0,.246,.098,.44,.065,.020,accent);b(0,.207,.113,.054,.036,.020,brass);break;
   case 'bust':
    b(0,.035,0,.45,.07,.31,wood);build('velvet',0,.067,0,.53,.54,.19,black);
    build('necklace',0,.47,.103,.134,.205,.075,brass);o(0,.253,.112,.033,.046,.012,cream);break;
   case 'earrings':
    plinth();b(0,.435,0,.41,.030,.035,brass);
    for(const x of [-.105,.105]){hoop(x,.348,.015,.048,.078,brass);o(x,.267,.014,.022,.033,.013,ink)}break;
   case 'watch':
    b(0,.055,0,.30,.11,.21,wood);build('velvet',0,.09,0,.29,.33,.17,ink);
    b(0,.268,.094,.070,.23,.020,wood);o(0,.27,.105,.070,.074,.019,brass);o(0,.27,.124,.055,.056,.009,cream);
    line(0,.273,-.021,.291,.136,.007,black);line(0,.273,.030,.286,.136,.007,black);break;
   case 'piano':
    for(const x of [-.37,.37])b(x,.15,0,.096,.30,.23,wood);
    b(0,.50,-.09,.90,.71,.15,wood);b(0,.87,-.07,.95,.054,.19,black);
    b(0,.448,.007,.87,.11,.29,black);b(0,.507,.059,.81,.032,.175,cream);
    for(let j=0;j<15;j++)if(j%7!==2&&j%7!==6)b((j-7)*.051,.529,.035,.023,.020,.10,black);
    b(0,.70,.001,.36,.13,.026,accent);break;
   case 'racket':
    line(-.21,.014,.053,.433,0,.055,wood);hoop(.094,.518,0,.14,.19,cream);
    for(const x of [-.07,0,.07])line(.094+x,.38,.094+x,.656,.011,.009,trim);
    for(const y of [.42,.50,.58])line(-.006,y,.19,y,.014,.009,trim);break;
   case 'glasses':
    b(0,.024,0,.57,.048,.21,wood);cyl(0,.117,0,.017,.144,brass);
    for(const x of [-.104,.104])hoop(x,.223,0,.09,.057,brass);
    line(-.025,.231,.025,.231,.005,.014,brass);break;
   case 'books':case 'cards':case 'album':case 'tapes':case 'cd':case 'gamebox':{
    const colors=[ink,accent,goods[2],goods[3],goods[6]],book=kind==='books';
    const w=book?.16:kind==='album'?.31:kind==='cd'?.25:.19,h=book?.35:kind==='album'?.31:kind==='cd'?.25:kind==='gamebox'?.33:.27;
    for(const j of [-1,0,1]){
     const x=j*.126,y=h/2+.015*(1-Math.abs(j)),z=.079*(1-Math.abs(j));
     b(x,y,z,w,h,.042,colors[j+1]);b(x,y+h*.24,z+.023,w*.71,.020,.007,cream);
     b(x,y-h*.060,z+.024,w*.43,.07,.007,colors[j+3]);
    }break;
   }
   case 'cassette':
    b(0,.107,0,.36,.21,.047,black);b(0,.118,.027,.31,.12,.012,cream);
    for(const x of [-.088,.088]){o(x,.119,.039,.033,.033,.009,wood);o(x,.119,.048,.014,.014,.007,black);}
    b(0,.036,.027,.21,.032,.014,trim);b(0,.182,.038,.26,.018,.008,ink);break;
   case 'record':
    b(-.08,.176,0,.35,.35,.043,ink);o(.082,.213,-.029,.175,.175,.012,black);
    o(.082,.213,-.015,.059,.059,.012,accent);o(.082,.213,0,.011,.011,.009,cream);
    b(-.084,.22,.029,.25,.045,.012,cream);break;
   case 'television':{
    b(0,.23,0,.58,.44,.28,wood);b(-.038,.232,.149,.438,.330,.023,black);o(-.041,.234,.163,.197,.145,.021,goods[1]);
    for(const y of [.26,.32])o(.234,y,.151,.024,.024,.015,brass);
    line(-.03,.452,-.20,.65,-.09,.013,trim);line(-.03,.452,.15,.64,-.09,.013,trim);break;
   }
   case 'videodeck':
    b(0,.11,0,.61,.20,.31,black);b(-.075,.13,.165,.32,.058,.014,trim);
    b(.213,.138,.166,.078,.049,.016,goods[1]);
    for(const x of [-.21,-.14,-.07,.04,.105])b(x,.064,.165,.036,.020,.014,cream);
    b(0,.225,0,.31,.025,.16,black);b(0,.241,.012,.19,.008,.08,cream);break;
   case 'perfume':case 'bottles':case 'jar':
    if(kind==='jar'){cyl(0,.17,0,.136,.33,ink);cyl(0,.342,0,.143,.037,brass);b(0,.173,.119,.166,.104,.026,cream);}
    else{b(-.13,.037,0,.23,.074,.22,wood);bottle(-.13,.074,.082,.39,ink,brass);bottle(.12,0,.075,.26,accent,black);}
    break;
   case 'vase':case 'urn':case 'goblet':
    cyl(0,.020,0,.11,.04,trim);build('cup',0,.078,0,.068,.10,.068,brass);
    o(0,.244,0,.14,.17,.14,kind==='goblet'?brass:ink);
    build('taper',0,.38,0,.090,.13,.09,kind==='goblet'?brass:ink);cyl(0,.447,0,.071,.028,brass);break;
   case 'lamp':
    cyl(0,.029,0,.14,.052,wood);o(0,.175,0,.095,.12,.092,ink);cyl(0,.325,0,.018,.14,brass);
    build('taper',0,.482,0,.22,.234,.165,cream);o(0,.615,0,.024,.027,.024,brass);break;
   case 'chair':
    for(const x of [-.16,.16])for(const z of [-.10,.10])b(x,.126,z,.033,.252,.033,wood);
    b(0,.254,0,.40,.083,.29,ink);b(0,.466,-.106,.38,.37,.075,ink);break;
   case 'clock':
    b(0,.036,0,.43,.07,.22,wood);b(0,.202,0,.30,.31,.18,wood);o(0,.347,0,.15,.13,.09,wood);
    o(0,.29,.095,.125,.125,.014,brass);o(0,.29,.11,.108,.108,.009,cream);
    line(0,.29,-.046,.323,.124,.014,black);line(0,.29,.061,.335,.124,.011,black);break;
   case 'print':
    b(0,.281,0,.63,.56,.05,wood);b(0,.282,.028,.565,.50,.018,cream);b(0,.282,.042,.48,.41,.008,goods[6]);
    o(.082,.375,.049,.061,.061,.008,goods[2]);o(-.058,.192,.056,.172,.068,.010,ink);break;
   case 'cup':case 'sundae':
    build('cup',0,.154,0,.121,.30,.121,kind==='cup'?goods[3]:cream);
    if(kind==='cup'){cyl(0,.311,0,.131,.022,cream);line(.017,.32,.055,.477,0,.016,accent);}
    else{o(0,.318,0,.134,.095,.134,goods[2]);o(.018,.388,0,.09,.079,.093,cream);o(.034,.459,0,.031,.031,.031,goods[3]);}break;
   case 'hotdog':case 'sandwich':case 'platter':case 'bonbons':{
    o(0,.032,0,.26,.031,.144,cream);
    if(kind==='hotdog'){
     for(const z of [-.058,.056])o(0,.090,z,.206,.065,.058,goods[2]);
     o(.002,.123,0,.23,.049,.051,goods[3]);
     for(let j=0;j<5;j++)b((j-2)*.065,.162,.01,.076,.014,.014,brass,(j%2?1:-1)*.2);
    }else if(kind==='bonbons'){
     for(const x of [-.124,0,.124])for(const z of [-.055,.055])o(x,.095,z,.051,.048,.044,(x===0)?cream:wood);
    }else{
     o(0,.104,0,.184,.060,.104,goods[0]);o(0,.147,0,.198,.036,.116,goods[5]);
     o(0,.187,0,.184,.052,.104,goods[2]);}
    break;
   }
   case 'cookie':
    o(0,.034,0,.25,.032,.17,cream);
    for(const [x,z] of [[-.096,-.045],[.085,-.025],[.012,.073]]){
     cyl(x,.082,z,.086,.041,goods[0]);
     for(const [dx,dz] of [[-.025,-.025],[.030,-.015],[.002,.030]])o(x+dx,.108,z+dz,.013,.009,.013,wood);
    }break;
   case 'waffle':
    o(0,.032,0,.25,.030,.19,cream);b(0,.077,0,.34,.065,.25,goods[0]);
    for(const x of [-.115,-.038,.038,.115])b(x,.112,0,.012,.008,.23,wood);
    for(const z of [-.08,0,.08])b(0,.112,z,.32,.008,.012,wood);
    b(.033,.126,-.020,.063,.026,.049,cream);break;
   case 'pretzel':
    for(const x of [-.078,.078])hoop(x,.226,0,.086,.111,goods[0]);
    line(-.122,.225,.11,.036,.013,.035,goods[0]);line(.122,.225,-.11,.036,.020,.035,goods[0]);break;
   case 'pot':case 'bowl':
    build('cup',0,.113,0,.190,.219,.174,kind==='pot'?trim:cream);
    o(0,.213,0,.173,.039,.161,kind==='pot'?trim:goods[0]);
    if(kind==='pot'){cyl(0,.26,0,.031,.041,black);b(.219,.179,0,.10,.033,.062,wood);}
    else{for(const x of [-.015,.040])line(x,.225,x+.15,.39,0,.013,wood);}break;
   case 'aquarium':case 'cage':
    b(0,.039,0,.50,.08,.26,wood);b(0,.239,-.10,.47,.35,.026,kind==='aquarium'?goods[1]:goods[2]);
    b(0,.431,0,.51,.036,.25,brass);
    for(const x of [-.226,.226])b(x,.249,.105,.014,.36,.014,trim);
    if(kind==='cage')for(const x of [-.14,0,.14])b(x,.249,.10,.012,.36,.012,trim);
    o(-.045,.227,0,.084,.045,.040,goods[0]);o(.071,.258,.002,.039,.033,.031,accent);break;
   case 'train':
    for(const x of [-.16,.16])o(x,.083,.071,.073,.071,.032,black);
    b(0,.17,0,.49,.077,.155,ink);o(.088,.264,0,.153,.084,.089,goods[3]);
    b(-.134,.294,0,.161,.182,.16,accent);b(-.129,.401,0,.19,.044,.19,black);cyl(.136,.365,0,.033,.07,black);break;
   case 'teddy':
    o(0,.183,0,.114,.156,.086,goods[0]);o(0,.40,0,.116,.111,.093,goods[0]);
    for(const x of [-.09,.09]){o(x,.49,0,.054,.049,.039,wood);o(x,.202,0,.052,.087,.049,goods[0]);}
    o(0,.383,.071,.060,.043,.044,cream);o(0,.397,.104,.024,.017,.015,black);break;
   case 'pipe':
    o(-.115,.083,0,.08,.08,.077,wood);line(-.07,.074,.20,.122,0,.033,black);break;
   }
   // Ordinary goods keep their normal dimensions. Bound each complete object
   // to its own part of the pane; only KB uses the enlarged hero presentation.
   const bounds=new T.Box3(),matrix=new T.Matrix4(),position=new T.Vector3();
   for(const part of parts){
    if(!part.geometry.boundingBox)part.geometry.computeBoundingBox();
    matrix.compose(position.set(part.x,part.y,part.z),roll.setFromAxisAngle(front,part.tilt),scale.set(part.w,part.h,part.d));
    bounds.union(part.geometry.boundingBox.clone().applyMatrix4(matrix));
   }
   if(bounds.isEmpty())return;
   const min=bounds.min.toArray(),max=bounds.max.toArray();
   // The legacy shoe silhouette was 47 cm long. Bring the shoe itself to
   // roughly 30 cm, matching the life-size footwear in the browsable shop.
   const nominalScale=['shoe','pump','runner','sneaker'].includes(kind)?.30/.47:1;
   const fit=fitWindowBounds({min,max,size:max.map((n,i)=>n-min[i]),center:max.map((n,i)=>(n+min[i])/2)},slotWidth,Math.min(maxScale,nominalScale));
   for(const part of parts){
    rot.setFromAxisAngle(up,yaw);
    if(part.tilt)rot.multiply(roll.setFromAxisAngle(front,part.tilt));
    const p=point(u+(fit.xOffset+part.x*fit.scale)/length,fit.depth+part.z*fit.scale);
    add(part.geometry,part.mat,at(p,base+fit.lift+elevation+part.y*fit.scale),rot,
     scale.set(part.w*fit.scale,part.h*fit.scale,part.d*fit.scale),finish);
   }
  }
  // Restore the original small paired displays and shallow upper shelves.
  // No ordinary product is scaled up to fill an entire shop window.
  if(paired){
   place(hero,middle-.14/spans,1,0,bayWidth*.36);
   place(pick(pieces,1),middle+.16/spans,.81,0,bayWidth*.36);
  }else place(hero,middle);
  if(pieces.includes('books')||pieces.includes('record')||pieces.includes('glasses')||
     pieces.includes('bust')||pieces.includes('pump')||pieces.includes('bottles')||
     pieces.includes('bonbons')||pieces.includes('sneaker')||pieces.includes('pretzel')||pieces.includes('cd')||pieces.includes('cookie')){
   const upper=pieces.includes('glasses')?'glasses':pick(pieces,1),height=.73+variation[2]*.15;
   const upperWidth=Math.min(1.15,bayWidth*.70),bracketOffset=upperWidth*.32/length;
   rot.setFromAxisAngle(up,yaw);
   for(const u of [middle-bracketOffset,middle+bracketOffset])
    add(solids.block,trim,at(point(u,-.63),base+.75+height),rot,scale.set(.025,.12,.14),finish);
   add(solids.block,cream,at(point(middle,-.52),base+.801+height),rot,scale.set(upperWidth,.042,.29),finish);
   place(upper,middle,1,height,upperWidth);
  }
 }
 return {dress,finish};
}
