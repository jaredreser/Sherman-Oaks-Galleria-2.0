// Local metres, with +Z toward the viewer. The three standing pieces all sit
// on level approaches. The piano is a discovery anchor for the existing pool.
export const recreationDisplays=[
 {id:'jolson',p:[1068,455],y:0,yaw:0,aim:[0,1.50,.19],eras:['brick','photo','modern'],clue:'Look for a wooden radio on the outdoor sales table of an antiques shop along eastern Ventura.'},
 {id:'levitt',p:[638,-727],y:0,yaw:-Math.PI/2,aim:[1.03,1.52,-.115],eras:['photo','modern'],clue:'Follow the south bank of the L.A. River to a little ball field east of the Sepulveda bridge.'},
 {id:'redford',p:[430,-695],y:.025,yaw:0,aim:[.97,1.284,.259],eras:['brick','photo','modern'],clue:'Look behind the attendant’s stool at the castle park batting cages.'},
 {id:'liberace',p:[-439,875],y:0,yaw:0,aim:[0,-.025,0],eras:['brick','photo','modern'],clue:'Look down into the backyard southwest of Pioneer Chicken. The pool looks remarkably musical.'}
];

function clockFace(g,w,h){
 g.save();g.scale(w/480,h/300);
 g.fillStyle='#423325';g.fillRect(0,0,480,300);
 // Wheat-colored grill cloth behind a fan of walnut ribs.
 g.fillStyle='#c5a983';g.fillRect(10,14,460,181);
 for(let v=18;v<195;v+=5){g.strokeStyle='#998369';g.lineWidth=1.3;g.beginPath();g.moveTo(12,v);g.lineTo(468,v);g.stroke();}
 for(let x=16;x<471;x+=7){g.strokeStyle='#ddc8a2';g.lineWidth=1;g.beginPath();g.moveTo(x,16);g.lineTo(x,194);g.stroke();}
 g.lineWidth=9;g.strokeStyle='#613d29';
 for(let x=-20;x<512;x+=64){g.beginPath();g.moveTo(240,245);g.lineTo(x,14);g.stroke();}
 g.fillStyle='#402c23';g.fillRect(0,192,480,108);
 g.fillStyle='#baa072';g.fillRect(43,209,394,65);
 g.fillStyle='#384442';g.fillRect(49,215,382,53);
 g.strokeStyle='#efd4a2';g.lineWidth=2;
 for(let i=0;i<=55;i++){const x=60+i*6.55;g.beginPath();g.moveTo(x,220);g.lineTo(x,i%5?226:232);g.stroke();}
 g.fillStyle='#e9d2a4';g.textAlign='center';g.font='bold 16px Georgia';
 g.fillText('55     65     80     100     120     140     160',240,254,358);
 g.fillStyle='#c05a37';g.fillRect(294,218,4,45);g.restore();
}

function radio(k){
 const {box,ellipsoid,cylinder,label,art,rod}=k;
 // A thin flush apron ties the shop window to the existing commercial frontage.
 box(0,-.065,3.05,8.2,.14,8.4,'#b2a68e');
 box(0,2.50,-.93,5.15,.54,.20,'#3d5148');
 label(0,2.51,-.814,4.90,.39,['VALLEY ANTIQUES'],{bg:'#36473f',ink:'#f0dab2',font:'Georgia'});
 box(-2.17,1.21,-.96,.92,2.23,.10,'#76553d');
 box(-2.17,1.52,-.895,.64,.95,.035,'#31444a');
 box(-1.91,.91,-.86,.045,.12,.037,'#d1aa67');
 // Polished furniture feet, turned tabletop lip, and a few other sale pieces.
 for(const x of [-.78,.78])for(const z of [-.25,.24]){
  cylinder(x,.47,z,.065,.046,.80,'#654530');
  ellipsoid(x,.12,z,.067,.075,.067,'#4d3629');
 }
 box(0,.84,0,1.96,.11,.78,'#573b2a');
 box(0,.91,0,2.03,.065,.81,'#8f6848');
 box(0,1.02,-.02,1.17,.13,.52,'#553628');
 box(0,1.36,-.043,1.10,.63,.50,'#754b33');
 box(0,1.66,-.045,1.02,.10,.45,'#936749');
 box(0,1.71,-.047,.88,.055,.38,'#a17851');
 for(const x of [-.53,.53]){box(x,1.38,.219,.045,.62,.043,'#b59468');}
 art(0,1.39,.215,.98,.51,clockFace);
 for(const x of [-.33,.33]){
  ellipsoid(x,1.095,.230,.061,.061,.035,'#c5ab74');
  ellipsoid(x,1.095,.256,.045,.045,.033,'#513a2b');
  box(x,1.098,.288,.008,.052,.009,'#a38963',{rz:-.36});
 }
 rod([.33,1.094,.285],[.51,.978,.39],.007,'#dec89b');
 rod([.51,.978,.39],[.48,.931,.428],.007,'#dec89b');
 // The tag hangs over the polished edge and is intentionally bigger than a price tag.
 label(.45,.744,.435,.75,.41,['AL JOLSON','ENCINO’S FIRST','HONORARY MAYOR · 1935'],{bg:'#f5e3b1',ink:'#32291f',font:'Georgia',border:'#967e53',rz:-.045});
 for(const [x,z,w,c] of [[-.81,.11,.32,'#69493f'],[-.77,.10,.29,'#39574c']]){
  box(x,.96+(c==='#39574c'?.055:0),z,w,.046,.23,c,{ry:.13});
 }
}

function wirePanel(k,x,y,z,width,height,spacing,thickness,color,opts={}){
 // Two crossed sets of strips, clipped to a single rectangular mesh. The open
 // diamonds leave the wings behind the fence and the cage interior visible.
 const vertices=[];
 function strip(x1,y1,x2,y2){
  const l=Math.hypot(x2-x1,y2-y1);if(l<.001)return;
  const a=(y1-y2)*thickness/(l*2),b=(x2-x1)*thickness/(l*2);
  const A=[x1+a-width/2,y1+b-height/2,0],B=[x1-a-width/2,y1-b-height/2,0];
  const C=[x2-a-width/2,y2-b-height/2,0],D=[x2+a-width/2,y2+b-height/2,0];
  vertices.push(...A,...B,...C,...A,...C,...D);
 }
 for(let t=-height;t<width;t+=spacing){
  const y0=Math.max(0,-t),y1=Math.min(height,width-t),x0=t+y0,x1=t+y1;
  strip(x0,y0,x1,y1);strip(width-x0,y0,width-x1,y1);
 }
 const geometry=new k.T.BufferGeometry();
 geometry.setAttribute('position',new k.T.Float32BufferAttribute(vertices,3));geometry.computeVertexNormals();
 const obj=k.mesh(geometry,x,y,z,color,opts);
 obj.material=obj.material.clone();obj.material.side=k.T.DoubleSide;
 return obj;
}

function wingMural(g,w,h){
 g.save();g.scale(w/800,h/430);
 g.fillStyle='#a39e90';g.fillRect(0,0,800,430);
 for(let i=0;i<780;i++){
  const x=(i*181)%800,y=(i*53)%430;
  g.fillStyle=i%3?'#999789':'#b1a99a';g.fillRect(x,y,(i%4)+1,2);
 }
 g.strokeStyle='#89877c';g.lineWidth=3;
 g.beginPath();g.moveTo(15,180);g.lineTo(50,158);g.lineTo(69,173);g.lineTo(102,146);g.stroke();
 for(const side of [-1,1]){
  g.save();g.translate(400,0);g.scale(side,1);
  // The ragged pointed silhouette and layered feather shafts are chalked,
  // including gaps in the marks, instead of being a pair of plain arcs.
  g.beginPath();g.moveTo(35,239);
  g.bezierCurveTo(55,148,129,143,210,99);g.quadraticCurveTo(281,62,351,25);
  g.quadraticCurveTo(348,60,307,91);g.quadraticCurveTo(327,86,344,75);
  g.quadraticCurveTo(329,119,277,149);g.lineTo(308,137);
  g.quadraticCurveTo(279,182,232,192);g.lineTo(250,192);
  g.quadraticCurveTo(212,227,165,230);g.lineTo(183,238);
  g.quadraticCurveTo(149,265,107,255);g.quadraticCurveTo(68,268,43,286);
  g.closePath();g.fillStyle='#d9d8c9';g.fill();
  g.strokeStyle='#f5f0dc';g.lineWidth=6;g.stroke();
  g.strokeStyle='#aeafa2';g.lineWidth=3.3;
  for(let i=0;i<7;i++){
   g.beginPath();g.moveTo(63+i*12,245-i*12);g.quadraticCurveTo(126+i*19,222-i*14,176+i*21,202-i*22);g.stroke();
  }
  g.restore();
 }
 g.restore();
}

function levitt(k){
 const {box,rod,ellipsoid,art,label,mesh,T}=k;
 // The footprint runs away from the river lip. The backstop faces the walk
 // from the Sepulveda bridge; the central gear is suspended ahead of the art.
 box(0,-.08,3.1,12,.17,9.1,'#c5a27a');
 const plate=new T.Shape();plate.moveTo(-.28,.18);plate.lineTo(.28,.18);
 plate.lineTo(.28,-.07);plate.lineTo(0,-.31);plate.lineTo(-.28,-.07);plate.closePath();
 mesh(new T.ShapeGeometry(plate),0,.014,2.03,'#efe6d1',{rx:-Math.PI/2});
 for(const s of [-1,1])rod([s*.25,.026,2.14],[s*4.4,.026,6.29],.021,'#efe7d0');
 box(0,1.26,-.67,4.34,2.52,.19,'#aaa396');
 art(0,1.27,-.559,4.29,2.44,wingMural);
 const steel='#687469';
 for(const x of [-2.31,0,2.31])rod([x,.01,-.18],[x,3.12,-.18],.044,steel);
 for(const y of [.12,3.06])rod([-2.33,y,-.18],[2.33,y,-.18],.043,steel);
 wirePanel(k,0,1.6,-.18,4.62,2.89,.28,.012,'#687366');
 for(const s of [-1,1]){
  rod([s*2.31,3.05,-.18],[s*3.16,2.63,1.05],.035,steel);
  rod([s*3.16,.01,1.05],[s*3.16,2.64,1.05],.037,steel);
  rod([s*2.31,.08,-.18],[s*3.16,.08,1.05],.032,steel);
 }
 // 1990s California Angels colors. The bill protrudes in front of the crown.
 rod([-.29,2.15,-.17],[-.30,1.92,-.01],.026,'#665338');
 ellipsoid(-.31,1.85,.003,.245,.201,.18,'#293746',{rz:.12});
 ellipsoid(-.29,1.722,.160,.245,.035,.198,'#a83b3c',{rx:.12,rz:.1});
 ellipsoid(-.32,2.035,.008,.031,.022,.028,'#933737');
 label(-.32,1.86,.178,.23,.14,['CA'],{bg:'#293746',ink:'#f2e8cf',font:'Georgia'});
 // Leather palm, individually tapered fingers, thumb and pocket lacing.
 rod([.33,2.02,-.17],[.29,1.84,-.01],.013,'#594335');
 ellipsoid(.25,1.54,.01,.255,.267,.118,'#9c603a',{rz:-.09});
 for(const [i,dx] of [-.15,-.048,.057,.145].entries()){
  const spread=(i-1.5)*.12,top=1.745+(.035-Math.abs(dx)*.15);
  ellipsoid(.25+dx,top,.043,.065,.177,.07,'#ab7147',{rz:-spread});
  rod([.25+dx-.023,top-.047,.109],[.25+dx+.004,top+.080,.099],.009,'#6e472d');
 }
 ellipsoid(.014,1.55,.070,.085,.164,.083,'#a66b41',{rz:.59});
 ellipsoid(.253,1.51,.129,.16,.113,.043,'#76462f');
 for(let i=0;i<5;i++)rod([.13+i*.05,1.395,.115],[.145+i*.05,1.425,.139],.009,'#d3aa73');
 // Laminated movie card caught in the mesh, readable from the field.
 art(1.03,1.52,-.115,.81,.93,(g,w,h)=>{
  g.save();g.scale(w/400,h/480);g.fillStyle='#f0e4bc';g.fillRect(0,0,400,480);
  g.fillStyle='#9a3b35';g.fillRect(10,10,380,460);g.fillStyle='#345347';g.fillRect(18,18,364,444);
  g.fillStyle='#8db3b2';g.fillRect(30,31,340,181);
  g.fillStyle='#577453';g.beginPath();g.moveTo(30,128);g.lineTo(370,96);g.lineTo(370,214);g.lineTo(30,214);g.closePath();g.fill();
  g.fillStyle='#d0ae77';g.beginPath();g.moveTo(111,170);g.lineTo(185,118);g.lineTo(275,159);g.lineTo(205,205);g.closePath();g.fill();
  g.fillStyle='#f2e6c6';g.beginPath();g.arc(197,98,40,0,Math.PI*2);g.fill();
  g.strokeStyle='#ae483f';g.lineWidth=4;g.beginPath();g.arc(154,94,39,-.8,.85);g.stroke();g.beginPath();g.arc(241,95,39,2.31,4.0);g.stroke();
  g.fillStyle='#f7ebca';g.textAlign='center';g.font='bold 36px Georgia';g.fillText('ANGELS IN',200,255,330);g.fillText('THE OUTFIELD',200,293,330);
  g.fillStyle='#e4bd75';g.fillRect(38,309,324,4);g.fillStyle='#fff7dc';g.font='bold 43px Arial';g.fillText('JOSEPH',200,367,330);g.fillText('GORDON-LEVITT',200,413,336);
  g.font='bold 18px Arial';g.fillText('1994',200,445);g.restore();
 });
}

function yearbook(g,w,h){
 g.save();g.scale(w/720,h/420);g.fillStyle='#6e432c';g.fillRect(0,0,720,420);
 g.fillStyle='#d8cda9';g.fillRect(8,6,704,408);
 g.fillStyle='#f4edd6';g.fillRect(15,11,330,394);g.fillStyle='#eee4c6';g.fillRect(355,11,347,394);
 g.fillStyle='#c1b48f';g.fillRect(345,12,10,390);
 g.textAlign='center';g.fillStyle='#5c382a';g.font='bold 44px Georgia';g.fillText('VAN NUYS',179,71,305);g.fillText('HIGH SCHOOL',179,119,305);
 g.strokeStyle='#9f805e';g.lineWidth=3;g.strokeRect(61,147,234,206);
 g.fillStyle='#a89b7b';g.fillRect(68,154,220,192);
 g.fillStyle='#655e49';g.fillRect(80,251,195,70);
 for(let x=90;x<269;x+=22){g.fillStyle='#dcd5b5';g.fillRect(x,264,12,30);}
 g.fillStyle='#7f735a';g.beginPath();g.moveTo(74,252);g.lineTo(178,196);g.lineTo(279,252);g.closePath();g.fill();
 g.font='italic 22px Georgia';g.fillStyle='#5c382a';g.fillText('The Yearbook',181,383);
 g.fillStyle='#b6a987';
 for(let row=0;row<3;row++)for(let col=0;col<4;col++){
  const x=378+col*79,y=36+row*102;g.fillStyle='#d0c2a3';g.fillRect(x,y,63,75);
  g.fillStyle='#7b7361';g.beginPath();g.arc(x+32,y+25,13,0,Math.PI*2);g.fill();
  g.beginPath();g.ellipse(x+32,y+60,23,19,0,0,Math.PI*2);g.fill();
 }
 // A real paper strip laid over the album explains the association.
 g.save();g.translate(523,300);g.rotate(-.075);
 g.fillStyle='#bd9239';g.fillRect(-171,-48,342,91);g.fillStyle='#fff2c5';g.fillRect(-166,-43,332,80);
 g.fillStyle='#513823';g.font='italic bold 37px Georgia';g.fillText('Robert Redford',0,9,312);
 g.restore();g.restore();
}

function redford(k){
 const {T,box,ellipsoid,cylinder,rod,mesh,label,art}=k;
 const post='#38594d',cream='#e1d6b6';
 // The lot previously advertised batting cages on the park shield; the
 // attendant counter and a single netted lane occupy its unpainted east edge.
 box(0,.039,-3.85,4.3,.075,8.35,'#a79574');
 box(0,.093,-3.50,1.75,.054,4.64,'#738773');
 for(const x of [-2.07,2.07]){
  for(const z of [-7.90,-4.08,-.26])rod([x,.08,z],[x,3.03,z],.045,post);
  rod([x,3.01,-7.90],[x,3.01,-.26],.045,post);
  wirePanel(k,x,1.56,-4.08,7.64,2.83,.32,.017,'#586e5b',{ry:Math.PI/2});
 }
 for(const z of [-7.90,-.26])rod([-2.07,3.03,z],[2.07,3.03,z],.046,post);
 wirePanel(k,0,1.56,-7.90,4.14,2.83,.32,.017,'#586e5b');
 wirePanel(k,0,3.01,-4.08,4.14,7.64,.34,.015,'#586e5b',{rx:Math.PI/2});
 box(0,2.77,-.26,2.43,.45,.095,post);
 label(0,2.78,-.204,2.27,.34,['BATTING CAGES'],{bg:'#365347',ink:'#f4eacb',font:'Arial'});
 for(const x of [.28,1.61])for(const z of [.03,.57])box(x,.53,z,.068,1.0,.068,post);
 box(.95,1.05,.30,1.60,.12,.82,'#8c6545');box(.95,.76,.59,1.50,.50,.07,'#52675b');
 label(.95,.78,.632,1.22,.265,['ATTENDANT'],{bg:'#50665a',ink:'#e8dfc5'});
 // Tilt the open book toward a standing reader.
 box(.97,1.262,.232,1.08,.67,.043,'#79503b',{rx:-.92});
 art(.97,1.284,.259,1.04,.64,yearbook,{rx:-.92});
 // The stool stands in front of the bat, slightly to one side of its name.
 cylinder(-.72,.66,.51,.295,.28,.075,'#78543a');
 for(const [x,z] of [[-.94,.36],[-.51,.37],[-.72,.73]]){
  rod([x,.075,z],[(-.72+x)/2,.625,(.51+z)/2],.033,post);
 }
 // Turned ash bat with a broad barrel and a separate small flared knob.
 const profile=[[.049,0],[.067,.018],[.063,.047],[.036,.065],[.031,.31],
  [.040,.48],[.061,.68],[.084,.88],[.089,1.1],[.085,1.19],[.069,1.22],[0,1.229]];
 const angle=.29,base=[-.95,.081,-.05],at=t=>[base[0]-Math.sin(angle)*t,base[1]+Math.cos(angle)*t,base[2]];
 mesh(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),18),...base,'#bd8a4e',{rz:angle,roughness:.58});
 const word=at(.86);
 art(word[0],word[1],base[2]+.087,.49,.085,(g,w,h)=>{
  g.fillStyle='#be8e52';g.fillRect(0,0,w,h);g.fillStyle='#3e291c';g.textAlign='center';g.textBaseline='middle';
  g.font='bold '+h*.94+'px Georgia';g.fillText('WONDERBOY',w*.50,h*.5,w*.96);
 },{rz:Math.PI/2+angle});
 const bolt=at(1.148);
 art(bolt[0],bolt[1],base[2]+.088,.102,.115,(g,w,h)=>{
  g.fillStyle='#bf9054';g.fillRect(0,0,w,h);g.fillStyle='#51341e';g.beginPath();
  g.moveTo(w*.67,0);g.lineTo(w*.20,h*.54);g.lineTo(w*.44,h*.55);g.lineTo(w*.29,h);
  g.lineTo(w*.83,h*.40);g.lineTo(w*.56,h*.40);g.closePath();g.fill();
 },{rz:angle});
 ellipsoid(.13,.14,-1.1,.106,.106,.106,cream);
}

export function buildRecreationDisplay(id,k){
 if(id==='jolson')radio(k);
 if(id==='levitt')levitt(k);
 if(id==='redford')redford(k);
 // Liberace already has a full piano-shaped basin, keyboard deck and garden.
}
