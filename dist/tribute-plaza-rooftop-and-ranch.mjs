import {hayvenhurstX} from './road-grid.mjs';
import {roofPlan} from './roof-walk.mjs';
import {skylightOutline} from './skylight-plan.mjs';

export const plazaDisplays=[
 {id:'dwayne',p:[254,330],y:1.2,yaw:1.28,aim:[.36,.74,.31],eras:['modern'],clue:'Someone has left a very particular outfit on a bench below the fitness sign in the open-air rotunda.'},
 {id:'cube',p:[0,-32],y:roofPlan.levels.may,yaw:Math.PI/2,aim:[.56,.979,.263],eras:['brick','photo'],clue:'From the north roof access stairs, head west across the May Co. roof to the little field office, well away from the skylight.'},
 {id:'jordan',p:[530.7,1040],y:0,yaw:-Math.PI/2,aim:[.02,1.36,.69],eras:['modern'],clue:'Look for the screen that is still glowing in the TV repair window south of the tower on Sepulveda.'},
 {id:'gable',p:[hayvenhurstX(-37),1220],y:0,yaw:Math.PI/2,aim:[.05,1.222,.176],eras:['brick','photo','modern'],clue:'Follow Hayvenhurst past the estate and look for riding boots on an old ranch gate.'}
];

function gymBench(k){
 const {box,ellipsoid,torus,label,rod}=k;
 for(const x of [-1.09,1.09]){
  box(x,.31,0,.12,.59,.58,'#3b4b49',{metalness:.48});
  box(x,.055,0,.30,.09,.70,'#65716a',{metalness:.45});
  rod([x,.5,-.22],[x,1.06,-.29],.034,'#4e5d58');
 }
 for(let n=0;n<4;n++)box(0,.56,-.25+n*.16,2.62,.095,.14,'#ad8255');
 for(let n=0;n<2;n++)box(0,.84+n*.15,-.29,2.62,.12,.059,'#966d49',{rx:-.08});
 // Folded sleeves surround a standing ribbed roll-neck; the chain sits on top.
 box(-.47,.69,.00,.70,.13,.50,'#20242c',{ry:.05});
 box(-.47,.76,.01,.62,.071,.44,'#272d35',{ry:.06});
 box(-.70,.806,.04,.33,.065,.16,'#343a43',{ry:-.49});
 box(-.23,.806,.05,.31,.065,.16,'#323842',{ry:.45});
 ellipsoid(-.47,.86,-.12,.17,.095,.105,'#3a414b');
 ellipsoid(-.47,.915,-.12,.12,.034,.073,'#121720');
 for(let n=0;n<13;n++){
  const a=n*Math.PI/12,x=-.47+.23*Math.cos(a),z=-.14+.29*Math.sin(a);
  const ring=torus(x,.86-.035*Math.sin(a),z,.035,.008,'#d8e3e9',{rx:-1.18,metalness:.78,roughness:.22});
  ring.scale.x*=.77;
 }
 // The pouch has a curved body, arched webbing belt and metal zipper pull.
 ellipsoid(.36,.73,.17,.36,.155,.135,'#171d25');
 ellipsoid(.36,.734,.251,.285,.095,.068,'#383e47');
 for(const side of [-1,1]){
  const x=.36+side*.31;
  rod([x,.76,.14],[x+side*.10,.75,-.10],.023,'#272d33');
  rod([x+side*.10,.75,-.10],[.36,.73,-.16],.022,'#333942');
 }
 box(.36,.812,.297,.38,.015,.014,'#aebcc3');
 rod([.52,.81,.309],[.545,.75,.321],.009,'#d0d9d9');
 box(.35,.76,-.16,.091,.053,.024,'#9aa3a6');
 // The embossed name is on the street-facing side of the hanging gym bag.
 const bag=ellipsoid(1.21,.515,.09,.43,.24,.23,'#253643');
 bag.scale.y*=1.15;
 box(1.21,.27,.09,.64,.065,.32,'#263239');
 for(const side of [-1,1]){
  const x=1.21+side*.24;
  box(x,.53,.293,.038,.32,.022,'#747d76');
  rod([x,.71,.12],[1.21+side*.11,.97,-.02],.024,'#323b41');
 }
 rod([1.10,.97,-.02],[1.32,.97,-.02],.025,'#333c43');
 label(1.21,.528,.326,.75,.345,['DWAYNE','“THE ROCK”','JOHNSON'],{bg:'#233540',ink:'#f6e6b7',font:'bold sans-serif'});
}

function blueprint(g,w,h){
 const X=x=>x*w/860,Y=y=>y*h/472;
 g.fillStyle='#204666';g.fillRect(0,0,w,h);
 g.strokeStyle='#41677e';g.lineWidth=w/800;
 for(let x=16;x<845;x+=20){g.beginPath();g.moveTo(X(x),Y(12));g.lineTo(X(x),Y(456));g.stroke()}
 for(let y=16;y<459;y+=20){g.beginPath();g.moveTo(X(12),Y(y));g.lineTo(X(846),Y(y));g.stroke()}
 g.strokeStyle='#bbd5da';g.lineWidth=w/410;g.strokeRect(X(12),Y(12),X(836),Y(446));
 // North is left on this landscape sheet. All plan polylines use the actual
 // game outlines, including the two steps and pitched tip of the skylight.
 const map=([x,z])=>[X(50+(z+50)*1.13),Y(322-x*.86)];
 function line(points,ink,width,close=false){
  g.beginPath();for(const [i,p] of points.entries()){const v=map(p);if(i)g.lineTo(...v);else g.moveTo(...v)}
  if(close)g.closePath();g.strokeStyle=ink;g.lineWidth=X(width);g.stroke();
 }
 for(const outline of roofPlan.outlines)line(outline,'#d7edf1',2.0,true);
 line(skylightOutline,'#ffffff',3.3,true);
 g.save();g.clip();
 for(let z=103;z<=286;z+=12)line([[98,z],[208,z]],'#92c5d9',1.4);
 for(let x=100;x<=206;x+=15)line([[x,102],[x,286]],'#92c5d9',1.3);
 g.restore();
 g.textAlign='left';g.fillStyle='#f6f3d6';g.font='bold '+Y(27)+'px monospace';g.fillText('SHERMAN OAKS GALLERIA',X(36),Y(55));
 g.font=Y(16)+'px monospace';g.fillText('EXISTING ROOF PLAN',X(38),Y(81));
 g.fillStyle='#cfdee4';g.font=Y(16)+'px monospace';g.fillText('N',X(76),Y(376));
 g.strokeStyle='#cfe1e5';g.beginPath();g.moveTo(X(136),Y(382));g.lineTo(X(80),Y(382));g.lineTo(X(94),Y(376));g.stroke();
 g.fillText('FIELD SURVEY',X(651),Y(375));g.fillText('ROOF / GLASS',X(651),Y(401));g.fillText('SHEET  A-03',X(651),Y(426));
}

function drawingTrailer(k){
 const {box,cylinder,ellipsoid,torus,rod,art,label}=k;
 const sage='#b1b4a1',trim='#607566',iron='#374953';
 // Keep the body and drawing board together on the northwest May Co. roof.
 // The wide roof buffer hides the whole office from the atrium below.
 box(-2.60,.48,-.14,2.10,.18,4.03,iron);
 box(-2.60,1.53,-.14,2.00,1.99,3.88,sage);
 box(-2.60,2.56,-.14,2.15,.15,4.02,'#cfcaad');
 for(const side of [-1,1]){
  const x=-2.60+side*1.03;
  cylinder(x,.36,-.75,.335,.335,.136,'#262e31',{rz:Math.PI/2});
  cylinder(x+side*.074,.36,-.75,.16,.16,.018,'#9faaa1',{rz:Math.PI/2,metalness:.5});
  box(x,1.02,-.15,.045,.105,3.86,trim);
  for(let n=0;n<8;n++)box(x,1.19+n*.14,-.12,.022,.022,3.78,'#8d9d90');
 }
 box(-2.62,1.65,1.816,1.43,.70,.04,'#536766');
 box(-2.62,1.67,1.848,1.32,.58,.03,'#8ca5a6');
 box(-2.62,1.66,1.875,.05,.66,.028,'#40534c');
 label(-2.60,1.085,1.853,1.51,.31,['GALLERIA FIELD OFFICE'],{bg:'#465f53',ink:'#f2eacc',font:'bold sans-serif'});
 box(-.12,2.62,-.08,2.96,.085,2.37,'#c6b88b',{rz:-.045});
 box(-.12,2.54,1.104,2.97,.14,.065,'#8e483b');
 for(const z of [-1.14,1.03])rod([1.33,.03,z],[1.33,2.54,z],.027,'#c7cac0');
 for(const x of [-.72,.72])for(const z of [-.38,.38])rod([x,.03,z],[x*.88,.92,z*.74],.036,'#566662');
 rod([-.72,.36,-.38],[.72,.36,-.38],.036,'#546259');
 const tilt=-1.02,s=Math.sin(tilt),c=Math.cos(tilt);
 const toBoard=(u,v,n)=>[u,1.01+c*v-s*n,-.07+s*v+c*n];
 const panel=(u,v,n,w,h,depth,color)=>box(...toBoard(u,v,n),w,h,depth,color,{rx:tilt});
 panel(0,0,0,1.84,1.16,.095,'#ab8155');
 art(...toBoard(.01,.00,.053),1.71,1.065,blueprint,{rx:tilt});
 // One edge still curls around the cardboard core. The opposite corner is
 // held down by a translucent-shell, two-spool cassette.
 const rollCenter=toBoard(-.75,0,.099);
 cylinder(...rollCenter,.063,.063,.92,'#87a6b6',{rx:tilt});
 panel(.56,-.33,.102,.52,.30,.084,'#20282a');
 label(...toBoard(.56,-.30,.148),.486,.19,['ICE CUBE'],{bg:'#e7d5a9',ink:'#362f2e',rx:tilt,font:'bold sans-serif'});
 for(const dx of [-.15,.15]){
  const ring=torus(...toBoard(.56+dx,-.421,.152),.034,.007,'#dde2d5',{rx:tilt});
  ring.scale.y*=.85;
 }
 // A three-sided engineer's scale rests across the edge of the sheet.
 const length=.77;
 const section=new k.T.Shape();
 section.moveTo(-.039,0);section.lineTo(.039,0);section.lineTo(.013,.056);section.closePath();
 const scaleGeo=new k.T.ExtrudeGeometry(section,{depth:length,bevelEnabled:false});
 scaleGeo.translate(0,0,-length/2);scaleGeo.rotateY(Math.PI/2);scaleGeo.rotateZ(.12);
 k.mesh(scaleGeo,...toBoard(-.23,-.31,.11),'#f1e8c6',{rx:tilt});
 for(let i=0;i<14;i++){
  const u=-.58+i*.053;
  panel(u,-.313+(u+.23)*.12,.161,.009,i%3?.024:.043,.007,'#544a3e');
 }
}

function tvPicture(g,w,h){
 const X=n=>n*w/480,Y=n=>n*h/360;
 const poly=(pts,color)=>{g.fillStyle=color;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.closePath();g.fill()};
 g.fillStyle='#667b80';g.fillRect(0,0,w,h);
 // An original, still, low-resolution Baltimore street scene in CRT phosphor colours.
 for(let i=0;i<6;i++){
  let x=i*86-16,y=80+(i%3)*11;
  g.fillStyle=['#775956','#835f52','#6b5353'][i%3];g.fillRect(X(x),Y(y),X(88),Y(238));
  g.fillStyle='#363b42';g.fillRect(X(x-2),Y(y-4),X(92),Y(10));
  for(let row=0;row<2;row++)for(let col=0;col<3;col++){
   g.fillStyle='#42464b';g.fillRect(X(x+11+col*26),Y(y+25+row*60),X(15),Y(31));
   g.fillStyle='#b9a59b';g.fillRect(X(x+10+col*26),Y(y+24+row*60),X(17),Y(3));
  }
 }
 g.fillStyle='#42494a';g.fillRect(0,Y(288),w,Y(72));
 poly([[60,360],[81,288],[127,250],[167,243],[204,266],[238,360]],'#334854');
 poly([[114,268],[129,236],[123,207],[130,178],[166,172],[189,189],[187,213],[179,238],[165,252],[165,266],[143,277]],'#94684f');
 poly([[122,206],[117,193],[121,173],[139,161],[160,161],[181,167],[190,179],[191,194],[180,189],[167,184],[143,184],[132,191],[130,208]],'#282a2b');
 poly([[80,302],[113,260],[128,244],[148,270],[167,249],[184,244],[215,277],[182,273],[155,296],[122,273]],'#63787e');
 g.strokeStyle='#413e3c';g.lineWidth=X(2);
 g.beginPath();g.moveTo(X(139),Y(201));g.lineTo(X(149),Y(200));g.moveTo(X(164),Y(200));g.lineTo(X(177),Y(200));g.moveTo(X(155),Y(205));g.lineTo(X(153),Y(218));g.lineTo(X(158),Y(219));g.moveTo(X(149),Y(230));g.lineTo(X(164),Y(229));g.stroke();
 for(let n=0;n<72;n++){g.fillStyle=n%2?'rgba(16,29,35,.15)':'rgba(176,208,193,.06)';g.fillRect(0,n*h/72,w,h/160)}
}
function televisionShop(k){
 const {box,art,label,cylinder,rod}=k;
 const wood='#776149',frame='#a7aa97',black='#272e31';
 // A projecting shop window on the west wall of an existing commercial block.
 // The clear opening has bevels and a few edge glints, never a pane over the text.
 box(0,1.33,.135,3.64,2.44,.24,'#44524d');
 box(0,1.28,.284,3.38,2.12,.09,'#313e3b');
 for(const x of [-1.76,1.76])box(x,1.30,.55,.10,2.48,.63,frame);
 box(0,.25,.55,3.66,.22,.69,wood);
 box(0,2.48,.55,3.67,.14,.72,frame);
 label(0,2.75,.38,3.57,.42,['VALLEY TELEVISION REPAIR'],{bg:'#224d4a',ink:'#f9e7c0',font:'bold sans-serif'});
 for(const x of [-1.69,1.69])rod([x,.43,.87],[x,2.37,.87],.014,'#d7e4d8');
 box(0,.66,.64,3.38,.10,.60,'#987957');
 box(-.57,1.23,.603,1.35,1.05,.54,black);
 box(-.64,1.27,.885,1.075,.817,.083,'#56605d');
 art(-.64,1.27,.931,.96,.717,tvPicture);
 box(-.04,1.26,.896,.107,.69,.058,'#424b47');
 for(let i=0;i<9;i++)box(-.037,1.07+i*.048,.934,.087,.014,.014,'#222d2a');
 cylinder(-.015,.942,.937,.021,.021,.012,'#bcb49d',{rx:Math.PI/2});
 box(-.55,.731,.63,.84,.105,.44,'#363e3e');
 // Standing film case, with a second copy horizontal on the shelf.
 box(.43,1.05,.685,.42,.69,.08,'#222b2c',{ry:-.06});
 label(.43,1.05,.731,.39,.62,['THE','WIRE','SEASON ONE'],{bg:'#263e46',ink:'#eeece1',font:'bold sans-serif'});
 box(.46,.748,.62,.50,.066,.37,'#364e53');
 box(1.13,1.30,.523,.90,1.08,.045,'#9c825b',{rz:.035});
 label(1.13,1.30,.554,.83,.98,['STAFF PICK','MICHAEL B.','JORDAN','AS WALLACE','THE WIRE · 2002'],{bg:'#f4e4b6',ink:'#253937',font:'bold sans-serif',rz:.035});
}

function ranchPostcard(g,w,h){
 const X=x=>w*x/640,Y=y=>h*y/390;
 g.fillStyle='#e9ddbb';g.fillRect(0,0,w,h);
 g.save();g.beginPath();g.rect(X(14),Y(13),X(612),Y(303));g.clip();
 g.fillStyle='#b6c8c0';g.fillRect(0,0,w,Y(224));
 const poly=(pts,color)=>{g.fillStyle=color;g.beginPath();for(const [i,[x,y]] of pts.entries()){if(i)g.lineTo(X(x),Y(y));else g.moveTo(X(x),Y(y))}g.closePath();g.fill()};
 poly([[0,151],[75,153],[122,133],[202,118],[270,127],[315,108],[399,112],[456,91],[578,110],[640,97],[640,238],[0,238]],'#859888');
 poly([[0,195],[112,167],[193,156],[285,164],[373,153],[453,132],[553,148],[640,134],[640,255],[0,255]],'#708277');
 g.fillStyle='#92976a';g.fillRect(0,Y(219),w,Y(97));
 // A new postcard drawing based on the Brookwell composition in the
 // Huntington's Ernest Marquez Collection, photCL_555_06_2130.
 const house=(x,y,width,height,roof)=>{
  g.fillStyle='#ded9b8';g.fillRect(X(x),Y(y),X(width),Y(height));
  poly([[x-4,y+1],[x+12,y-roof],[x+width-13,y-roof],[x+width+5,y+1]],'#63675b');
  for(let n=1;n<=Math.floor(width/22);n++){
   g.fillStyle='#52625c';g.fillRect(X(x+n*18-6),Y(y+5),X(7),Y(11));
  }
 };
 house(182,204,116,23,13);house(281,192,90,37,23);house(362,207,83,21,12);
 g.fillStyle='#b9ad91';g.fillRect(X(337),Y(162),X(8),Y(13));
 g.strokeStyle='#e6ddbe';g.lineWidth=X(3);
 for(let m=0;m<6;m++){const x=449+m*18;g.beginPath();g.moveTo(X(x),Y(213));g.lineTo(X(x),Y(231));g.stroke()}
 for(const y of [218,224]){g.beginPath();g.moveTo(X(448),Y(y));g.lineTo(X(545),Y(y-1));g.stroke()}
 const tree=(x,y,s)=>{
  g.fillStyle='#4c574c';g.fillRect(X(x-2*s),Y(y-17*s),X(4*s),Y(21*s));
  for(const [a,b,r] of [[0,-21,14],[-9,-15,11],[10,-17,12],[1,-10,12]]){
   g.fillStyle=b===-21?'#556c57':'#64775b';g.beginPath();g.ellipse(X(x+a*s),Y(y+b*s),X(r*s),Y(r*s),0,0,Math.PI*2);g.fill();
  }
 };
 for(const [x,y,s] of [[86,213,1.6],[149,215,1.1],[461,218,.85],[562,214,1.55],[96,264,.93],[196,249,.72],[291,262,.63],[500,256,.82],[384,254,.45]])tree(x,y,s);
 g.strokeStyle='#424f46';g.lineWidth=X(15);g.beginPath();g.moveTo(X(-12),Y(-15));g.bezierCurveTo(X(102),Y(105),X(198),Y(79),X(309),Y(48));g.stroke();
 g.lineWidth=X(6);g.beginPath();g.moveTo(X(156),Y(76));g.bezierCurveTo(X(293),Y(62),X(360),Y(109),X(513),Y(82));g.stroke();
 for(let i=0;i<109;i++){
  const x=(i*197)%555,y=27+((i*71)%61)+13*Math.sin(x*.014);
  g.fillStyle=['#485e4f','#4e6451','#607057'][i%3];g.beginPath();g.ellipse(X(x),Y(y),X(9+(i%8)),Y(4+i%4),-.4,0,Math.PI*2);g.fill();
 }
 g.restore();g.strokeStyle='#a89a78';g.lineWidth=X(2);g.strokeRect(X(14),Y(13),X(612),Y(303));
 g.fillStyle='#443c30';g.textAlign='center';g.font='italic '+Y(28)+'px Georgia, serif';g.fillText('Encino ranch of',w/2,Y(344));
 g.font='bold '+Y(29)+'px Georgia, serif';g.fillText('Clark Gable and Carole Lombard',w/2,Y(377),X(597));
}

function ranchGate(k){
 const {box,cylinder,rod,ellipsoid,art,label}=k;
 const paint='#ceccab',wood='#867861',iron='#54554a';
 // The rails run down the verge of Hayvenhurst. A little side drive, not
 // the public road, lies on the other side of the closed gate.
 box(0,.005,-2.05,3.52,.043,4.35,'#b4a383');
 for(const x of [-4.05,-1.87,1.87,4.05]){
  box(x,.76,0,.18,1.55,.20,paint);
  box(x,1.555,0,.22,.09,.24,'#edf0d8');
 }
 for(const side of [-1,1]){
  for(const y of [.62,1.14])box(side*2.98,y,-.018,2.16,.105,.105,paint);
 }
 for(const y of [.38,.89,1.17])box(0,y,-.013,3.54,.13,.09,wood);
 rod([-1.73,.31,-.014],[1.67,1.20,-.014],.060,wood);
 for(let i=0;i<17;i++){
  const x=-1.62+i*.203,h=1.45+.16*Math.cos(x*1.62);
  box(x,h/2+.04,.056,.112,h,.074,paint);
  const cap=new k.T.ConeGeometry(.094,.13,4);
  k.mesh(cap,x,h+.101,.056,paint,{ry:Math.PI/4});
 }
 for(const y of [.43,1.12])box(-1.50,y,.12,.61,.056,.034,iron);
 box(.05,1.22,.141,1.53,.37,.056,'#7a6847',{metalness:.52});
 label(.05,1.222,.175,1.45,.31,['GABLE & LOMBARD'],{bg:'#968153',ink:'#241e16',border:'#ddc897',font:'bold sans-serif'});
 for(const side of [-1,1])for(const y of [1.10,1.34])cylinder(.05+side*.676,y,.191,.014,.014,.02,'#675537',{rx:Math.PI/2,metalness:.7});
 // A pair of tall riding boots drapes over the fence rail, toes turned out.
 for(let n=0;n<2;n++){
  const x=-2.68+.31*n;
  const brown=n?'#523c2c':'#604536',z=.14+.075*n;
  cylinder(x,1.01,z,.105,.070,.57,brown,{rz:n?.075:-.09});
  cylinder(x,1.303,z,.105,.100,.055,'#76523a');
  ellipsoid(x,1.331,z,.077,.012,.081,'#332b26');
  ellipsoid(x,.70,z+.10,.098,.087,.186,brown,{ry:n?.18:-.15});
  box(x,.644,z+.085,.17,.038,.294,'#392e28',{ry:n?.18:-.15});
  box(x,.619,z-.015,.143,.062,.11,'#342b24');
 }
 rod([2.35,.04,.03],[2.35,1.72,.03],.057,'#81745c');
 box(2.35,1.36,.095,1.03,.753,.074,wood);
 art(2.35,1.36,.137,.989,.705,ranchPostcard);
}

export function buildPlazaDisplay(id,k){
 switch(id){
  case 'dwayne':return gymBench(k);
  case 'cube':return drawingTrailer(k);
  case 'jordan':return televisionShop(k);
  case 'gable':return ranchGate(k);
 }
}
