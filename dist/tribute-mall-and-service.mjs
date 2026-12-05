// Each display faces local +Z. Heights are relative to the pavement or shop floor.
export const mallDisplays=[
 {id:'michael',p:[149.7,113.25],y:10.30,yaw:0,aim:[-.20,1.63,.06],eras:['photo'],clue:'Look in the Sam Goody window from the upper mall walkway.'},
 {id:'janet',p:[61,-51.15],y:.015,yaw:Math.PI,aim:[-.34,1.10,.55],eras:['brick','photo'],clue:'Follow the loading drive between May Co. and the north garage.'},
 {id:'petty',p:[346.85,-982],y:.02,yaw:Math.PI/2,aim:[.20,2.30,.17],eras:['brick','photo','modern'],clue:'Walk along the apparatus bays at Fire Station 88, north of the river.'},
 {id:'aniston',p:[194,637.2],y:.015,yaw:Math.PI,aim:[.07,.98,.10],eras:['photo','modern'],clue:'A furniture shop on the south side of Ventura has moved some stock onto the sidewalk.'}
];

function emboss(k,shape,x,y,z,depth,color,bevel=.012){
 const geo=new k.T.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2,curveSegments:9});
 return k.mesh(geo,x,y,z,color);
}
function writing(g,text,x,y,size,color,width,font='bold Arial',align='center'){
 g.textAlign=align;g.textBaseline='middle';g.fillStyle=color;
 const split=font.lastIndexOf(' ');
 g.font=split<0?size+'px '+font:font.slice(0,split)+' '+size+'px '+font.slice(split+1);
 g.fillText(text,x,y,width);
}
function printSurface(k,x,y,z,w,h,paint,opts={}){
 const part=k.art(x,y,z,w,h,(g,W,H)=>{g.save();g.scale(W/600,H/360);paint(g);g.restore()},opts);
 if(opts.inscription){part.name=opts.inscription;part.userData.inscription=opts.inscription}
 return part;
}
function velvetGlove(k){
 const velvet='#151820',brass='#9f8562',silver='#c5d2da';
 k.box(0,1.13,-.015,1.43,.61,.52,'#24232b');
 k.box(0,1.448,-.015,1.48,.052,.55,velvet);
 k.box(0,1.416,.248,1.48,.016,.012,brass);
 k.box(-.28,1.61,-.12,.44,.32,.13,velvet,{rz:-.06});
 // A continuous gloved hand in silhouette, including the separate thumb, a cuff,
 // and four generously separated fingers. The stage glove rests on its velvet form.
 const hand=new k.T.Shape();
 hand.moveTo(-.095,.015);hand.lineTo(.097,.015);hand.lineTo(.108,.157);
 hand.bezierCurveTo(.135,.205,.178,.266,.207,.327);
 hand.bezierCurveTo(.231,.373,.216,.394,.198,.396);
 hand.bezierCurveTo(.178,.399,.150,.343,.116,.302);
 hand.lineTo(.144,.489);hand.bezierCurveTo(.151,.534,.117,.545,.109,.505);
 hand.lineTo(.077,.368);hand.lineTo(.080,.558);hand.bezierCurveTo(.08,.601,.042,.608,.039,.562);
 hand.lineTo(.028,.374);hand.lineTo(.014,.574);hand.bezierCurveTo(.012,.618,-.028,.612,-.028,.572);
 hand.lineTo(-.032,.370);hand.lineTo(-.069,.528);hand.bezierCurveTo(-.078,.573,-.115,.558,-.108,.516);
 hand.lineTo(-.099,.378);hand.bezierCurveTo(-.144,.278,-.099,.199,-.095,.153);
 hand.closePath();
 emboss(k,hand,-.28,1.45,.001,.05,silver,.009);
 // One geometry carries all the faceted sequins. Regular rows catch the light
 // from different directions without hundreds of separate meshes or lights.
 const pts=[],colors=[];
 function sequin(x,y,r,seed){
  const z=.062,shine=.012+(seed%3)*.002;
  for(let j=0;j<6;j++){
   const a=j*Math.PI/3,b=(j+1)*Math.PI/3;
   pts.push(x,y,z+shine,x+r*Math.cos(a),y+r*Math.sin(a),z,x+r*Math.cos(b),y+r*Math.sin(b),z);
   const c=new k.T.Color(['#fcfbf1','#8396a0','#eaf8ff','#aac6d0','#ffffff'][(j+seed)%5]);
   for(let v=0;v<3;v++)colors.push(c.r,c.g,c.b);
  }
 }
 const outline=hand.getPoints(24);
 function within(x,y){let on=false;for(let i=0,j=outline.length-1;i<outline.length;j=i++){
  const a=outline[i],b=outline[j];if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)on=!on;
 }return on}
 for(let row=0;row<25;row++)for(let col=0;col<15;col++){
  const x=-.135+.025*col+.010*(row%2),y=.028+row*.023;
  if(within(x,y))sequin(x,y,.0125,(row*17+col*11)%5);
 }
 const sequins=new k.T.BufferGeometry();sequins.setAttribute('position',new k.T.Float32BufferAttribute(pts,3));sequins.setAttribute('color',new k.T.Float32BufferAttribute(colors,3));sequins.computeVertexNormals();
 const gemMaterial=new k.T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.36,metalness:.30,emissive:0x272c30});
 const gems=new k.T.Mesh(sequins,gemMaterial);gems.position.set(-.28,1.45,.001);k.root.add(gems);
 k.box(.38,1.635,-.015,.57,.35,.065,'#282d32',{rx:-.26});
 printSurface(k,.38,1.643,.031,.55,.324,g=>{
  g.fillStyle='#282b30';g.fillRect(0,0,600,360);
  g.fillStyle='#eee6d5';g.fillRect(13,13,574,208);
  g.fillStyle='#a1444b';g.fillRect(13,18,574,10);
  writing(g,'Havenhurst demos',300,79,56,'#263548',555,'italic cursive');
  writing(g,'Michael Jackson',300,158,66,'#182c46',554,'italic cursive');
  g.fillStyle='#161c20';g.fillRect(91,231,418,67);
  for(const x of [171,430]){
   g.fillStyle='#dedbd0';g.beginPath();g.arc(x,263,25,0,2*Math.PI);g.fill();
   g.fillStyle='#32353b';g.beginPath();g.arc(x,263,12,0,2*Math.PI);g.fill();
  }
  g.fillStyle='#939397';g.fillRect(234,247,130,31);
  g.fillStyle='#3e4044';g.fillRect(241,254,116,18);
  for(const x of [24,576])for(const y of [21,337]){g.fillStyle='#989899';g.fillRect(x-3,y-3,6,6)}
 },{rx:-.26,inscription:'Havenhurst demos · Michael Jackson'});
}

function rhythmCase(k){
 const black='#222528',tin='#a9afb0',brass='#cab68b';
 // The May Co. north wall has a broad blank masonry bay west of the public
 // glazed doors. A receiving door faces the existing striped loading drive.
 k.box(1.31,1.16,-.44,1.29,2.32,.15,'#5e655c');k.box(1.31,1.13,-.35,1.09,2.19,.07,'#414b4a');
 k.box(1.67,1.03,-.267,.26,.045,.065,tin);
 k.label(1.31,1.75,-.299,.77,.22,['RECEIVING'],{bg:'#d4c7a1',ink:'#2e3839',font:'bold sans-serif'});
 const x=-.27;
 for(const u of [-.60,.60])for(const v of [.02,.55]){
  k.box(x+u,.16,v,.10,.20,.11,tin);k.cylinder(x+u,.09,v,.089,.089,.085,'#151719',{rz:Math.PI/2});
 }
 k.box(x,.72,.25,1.69,1.04,.88,black);
 for(const level of [.23,1.00,1.24])k.box(x,level,.25,1.71,.039,.90,tin,{metalness:.46});
 for(const side of [-1,1])for(const v of [-.19,.69])k.box(x+side*.829,.728,v,.042,1.04,.044,tin);
 printSurface(k,x,.66,.698,1.57,.59,g=>{
  g.fillStyle='#242729';g.fillRect(0,0,600,360);
  writing(g,'JANET JACKSON',300,100,76,'#e9e6d8',572,'900 sans-serif');
  writing(g,'RHYTHM NATION',300,206,69,'#deded5',552,'900 sans-serif');
  writing(g,'1814',300,293,78,'#e4e4db',244,'900 monospace');
  // Scuffed paint and vertical cuts give the letterforms a stencil finish.
  for(let j=0;j<17;j++){g.fillStyle='#292b2c';g.fillRect(30+j*34,59,1.8,188)}
  for(let j=0;j<43;j++){g.fillStyle=j%2?'#696457':'#393b3c';g.fillRect((83*j)%596,(97*j+31)%355,j%4+1,1.8)}
 },{inscription:'JANET JACKSON · RHYTHM NATION 1814'});
 for(const u of [-.63,.63]){
  k.box(x+u,1.04,.714,.131,.185,.029,tin);k.box(x+u,1.042,.736,.073,.105,.018,'#565f60');
  for(const v of [-.17,.68]){
   k.box(x+u*1.25,1.225,v,.11,.075,.075,tin);k.box(x+u*1.25,.244,v,.11,.075,.075,tin);
  }
 }
 // Officer's peaked cap with patent-leather visor, band and metal badge.
 k.ellipsoid(x+.12,1.315,.38,.277,.036,.218,'#141619',{roughness:.28});
 k.ellipsoid(x+.12,1.445,.25,.30,.148,.241,'#292d32',{rz:-.07});
 k.cylinder(x+.12,1.351,.242,.252,.233,.086,'#141820');
 k.box(x+.115,1.36,.476,.33,.028,.013,'#4c5053');
 for(const u of [-.15,.15])k.ellipsoid(x+.12+u,1.36,.471,.015,.015,.009,brass);
 k.ellipsoid(x+.12,1.44,.475,.040,.038,.011,tin,{metalness:.62});
 const keyX=x+.28;
 k.torus(keyX,1.286,.57,.056,.009,'#d7dde2',{metalness:.62});
 k.torus(keyX,1.19,.578,.048,.012,'#cfd6da',{metalness:.60});
 k.rod([keyX,1.145,.581],[keyX,1.005,.60],.015,'#e4ebef');
 k.box(keyX+.020,1.013,.60,.063,.027,.025,tin);k.box(keyX+.034,1.040,.60,.031,.026,.025,tin);
}

function stationMemory(k){
 const brick='#744c3b';
 // The room is inside the open southern apparatus bay, behind its raised door.
 // The painted rear wall and the chair sit clear of the apron and bay entrance.
 k.box(0,2.49,-.045,6.06,4.98,.12,'#373a36');
 printSurface(k,0,2.46,.021,5.98,4.87,g=>{
  g.fillStyle='#676b63';g.fillRect(0,0,600,360);
  g.fillStyle='#414949';g.fillRect(0,235,600,125);
  g.fillStyle='#393d3b';g.fillRect(0,0,600,65);
  for(let j=0;j<5;j++){g.fillStyle='#575d58';g.fillRect(0,79+j*36,600,2)}
  for(let j=0;j<7;j++){g.fillStyle='#505852';g.fillRect(91*j,72,2,165)}
  g.fillStyle='#28312d';g.fillRect(12,104,104,138);g.fillStyle='#71736a';g.fillRect(17,109,93,10);
  for(let i=0;i<4;i++){g.fillStyle='#4a504c';g.fillRect(18,124+25*i,86,10)}
  g.fillStyle='#242e2c';g.fillRect(466,82,115,159);g.fillStyle='#59635b';g.fillRect(475,90,96,145);
  g.fillStyle='#273330';g.fillRect(492,102,62,40);g.fillStyle='#dcd0ab';g.fillRect(490,167,8,4);
  for(let i=0;i<5;i++){g.fillStyle='#bbb5a2';g.fillRect(31+i*130,35,86,5)}
 });
 for(const side of [-1,1])k.box(side*3.015,2.48,1.02,.05,4.94,2.11,brick);
 k.box(0,4.90,.53,1.16,.06,.31,'#dadcc5',{emissive:'#9b9b78'});
 k.box(0,.031,.99,6.01,.029,2.03,'#787973');
 // The crew's chair and a leaning guitar sit under the clipping on the
 // currently unoccupied southern bay. No response is attributed to this crew.
 const cx=.77;
 for(const x of [-.30,.30])for(const z of [.26,.77])k.rod([cx+x,.066,z],[cx+x*.88,.54,z],.036,'#604535');
 k.box(cx,.56,.51,.77,.17,.67,'#8d7358');
 k.box(cx,.97,.27,.76,.73,.115,'#867259',{rx:-.13});
 for(const x of [-.41,.41]){
  k.rod([cx+x,.55,.70],[cx+x,.79,.67],.033,'#584332');
  k.box(cx+x,.80,.51,.077,.065,.51,'#715340');
 }
 const gx=-.27;
 const guitar=new k.T.Shape();guitar.moveTo(-.015,0);
 guitar.bezierCurveTo(-.292,-.015,-.36,.208,-.286,.337);
 guitar.bezierCurveTo(-.226,.435,-.184,.457,-.241,.535);
 guitar.bezierCurveTo(-.296,.649,-.173,.782,-.020,.762);
 guitar.bezierCurveTo(.134,.793,.252,.701,.219,.585);
 guitar.bezierCurveTo(.154,.478,.153,.449,.244,.359);
 guitar.bezierCurveTo(.384,.195,.241,-.002,-.015,0);
 guitar.closePath();
 emboss(k,guitar,gx,.09,.65,.147,'#b27a43',.014);
 k.rod([gx-.008,.66,.80],[gx+.065,1.36,.64],.041,'#513829');
 k.rod([gx+.062,1.32,.64],[gx+.087,1.52,.59],.051,'#ad7c46');
 for(let i=0;i<3;i++)for(const side of [-1,1]){
  k.rod([gx+.07,1.36+i*.053,.637-i*.015],[gx+.07+side*.073,1.36+i*.053,.637-i*.015],.009,'#a2a19a');
 }
 k.ellipsoid(gx,.61,.814,.096,.096,.011,'#c8a071');k.ellipsoid(gx,.61,.826,.078,.078,.010,'#2b201b');
 k.box(gx,.345,.813,.215,.040,.027,'#493327');
 for(let i=0;i<4;i++){
  const off=(i-1.5)*.0085;
  k.rod([gx+off,.354,.834],[gx+off,.70,.841],.002,'#d9d4bc');
  k.rod([gx+off,.70,.841],[gx+.073+off,1.42,.635],.002,'#d9d4bc');
 }
 k.box(.20,2.32,.095,1.22,1.08,.096,'#483c31');
 k.box(.20,2.32,.15,1.17,1.03,.028,'#cab999');
 printSurface(k,.20,2.32,.170,1.06,.93,g=>{
  g.fillStyle='#ddd3b5';g.fillRect(0,0,600,360);
  writing(g,'ENCINO  •  MAY 1987',300,22,15,'#3c3a30',480,'bold serif');
  g.fillStyle='#434035';g.fillRect(24,36,552,2);
  writing(g,'TOM PETTY’S',300,83,66,'#282822',552,'bold serif');
  writing(g,'ENCINO STUDIO',300,147,66,'#282822',562,'bold serif');
  writing(g,'SURVIVES FIRE',300,208,68,'#282822',561,'bold serif');
  g.fillStyle='#5d5b4d';g.fillRect(23,244,555,3);
  for(let i=0;i<3;i++)for(let j=0;j<11;j++){
   g.fillStyle=['#8d8773','#817b67','#9a9380'][(i+j)%3];
   g.fillRect(27+i*185,258+j*7.5,169-((i*11+j*13)%41),2);
  }
 },{inscription:'TOM PETTY’S ENCINO STUDIO SURVIVES FIRE'});
}

function coffeeCouch(k){
 const clay='#bd633c',cushion='#c87548',deep='#914728',piping='#ed9d66',wood='#6b4830';
 // A furnishing dealer occupies part of the existing ribbon-window facade.
 // The cantilevered striped awning leaves the route along the curb unobstructed.
 const shopW=4.02;
 k.box(0,2.89,.06,shopW,.10,1.76,'#52695e',{rx:.095});
 for(let i=0;i<11;i++)k.box(-1.84+i*.367,2.946,.045,.177,.011,1.73,'#c7c3a7',{rx:.095});
 k.box(0,2.716,.913,shopW,.25,.045,'#415e52');
 k.label(0,2.716,.94,3.58,.215,['VENTURA FURNITURE'],{bg:'#405b51',ink:'#ffedc6',font:'bold serif'});
 for(const side of [-1,1])k.rod([side*1.90,2.14,-.72],[side*1.90,2.80,.83],.032,'#746b55');
 // A rolled-arm, button-tufted camelback sofa. Warm piping and short fringe
 // are deliberately modeled so that the silhouette reads from the boulevard.
 k.box(0,.305,.31,2.60,.21,.90,deep);
 for(const x of [-1.17,1.17])for(const z of [-.02,.66]){
  k.ellipsoid(x,.164,z,.11,.11,.10,wood);k.cylinder(x,.087,z,.074,.101,.07,wood);
 }
 for(const x of [-.82,0,.82]){
  k.ellipsoid(x,.487,.37,.47,.144,.52,cushion);
  k.box(x,.465,.81,.80,.11,.10,cushion);
  k.rod([x-.37,.515,.87],[x+.37,.515,.87],.012,piping);
 }
 const back=new k.T.Shape();back.moveTo(-1.27,.44);back.lineTo(1.27,.44);back.lineTo(1.27,.94);
 back.bezierCurveTo(.99,1.00,.88,1.11,.56,1.10);back.bezierCurveTo(.30,1.10,.24,1.25,0,1.25);
 back.bezierCurveTo(-.24,1.25,-.30,1.10,-.56,1.10);back.bezierCurveTo(-.88,1.11,-.99,1.00,-1.27,.94);back.closePath();
 emboss(k,back,0,0,-.12,.19,clay,.045);
 for(let row=0;row<3;row++)for(let i=0;i<8;i++){
  const x=-.975+i*.278+(row%2)*.13,y=.64+row*.155;if(Math.abs(x)>1.11)continue;
  k.ellipsoid(x,y,.108,.022,.019,.010,deep);
  // Short diagonal seams catch warm light around the recessed tuft.
  for(const side of [-1,1])k.rod([x,y,.114],[x+side*.085,y+.075,.105],.005,'#ab5834');
 }
 for(const side of [-1,1]){
  k.box(side*1.28,.54,.32,.25,.46,.90,clay);
  k.cylinder(side*1.32,.78,.35,.177,.177,1.00,cushion,{rx:Math.PI/2});
  k.torus(side*1.32,.78,.858,.136,.016,piping);
  k.ellipsoid(side*1.32,.78,.864,.076,.076,.018,clay);
 }
 k.rod([-1.29,.331,.78],[1.29,.331,.78],.019,piping);
 for(let i=0;i<28;i++)k.rod([-1.26+i*.093,.31,.782],[-1.27+i*.093,.24,.792],.009,'#b6824b');
 // A diner mug rests on the right arm and a tied sales tag hangs at the front.
 k.cylinder(1.32,1.047,.49,.097,.080,.183,'#ebe1ca');
 k.cylinder(1.32,1.141,.49,.081,.081,.006,'#503c31');
 k.torus(1.42,1.055,.49,.056,.014,'#e2d6ba');
 k.rod([.27,.569,.67],[.27,.55,.898],.008,'#e7dbc2');k.rod([.27,.55,.898],[.255,.49,.912],.008,'#e7dbc2');
 k.box(.26,.425,.906,.84,.381,.018,'#ac956e',{rz:-.032});
 printSurface(k,.26,.425,.920,.822,.359,g=>{
  g.fillStyle='#f3e3ba';g.fillRect(0,0,600,360);
  g.strokeStyle='#977c4c';g.lineWidth=6;g.strokeRect(8,8,584,344);
  writing(g,'The Rachel Special',300,94,62,'#4e3827',555,'italic serif');
  g.fillStyle='#9e8153';g.fillRect(73,150,454,3);
  writing(g,'Jennifer Aniston',300,212,66,'#32372e',544,'bold serif');
  writing(g,'·  Friends  ·',300,290,48,'#4f5947',480,'italic serif');
 },{rz:-.032,inscription:'The Rachel Special · Jennifer Aniston · Friends'});
}

const builders={michael:velvetGlove,janet:rhythmCase,petty:stationMemory,aniston:coffeeCouch};
export function buildMallDisplay(id,k){builders[id](k)}
