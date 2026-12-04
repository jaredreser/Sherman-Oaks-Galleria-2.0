// Original shelf sculptures and illustrated package vignettes. The same piece
// list supplies the physical toy and the three-quarter drawing on its package.
function toyPrime({box:b,oval:o}){
 const red='#c74539',blue='#294b80',steel='#acb8c1',dark='#354351';
 for(const s of [-1,1]){
  b(s*.026,.011,.008,.042,.022,.054,blue);b(s*.026,.052,-.002,.036,.061,.032,blue);
  b(s*.026,.088,0,.030,.021,.028,steel);b(s*.026,.104,0,.034,.016,.031,steel);
  for(const y of [.034,.041,.048])b(s*.026,y,.016,.025,.002,.002,steel);
  b(s*.057,.149,0,.028,.040,.035,red);b(s*.059,.117,.005,.023,.032,.031,red);
  b(s*.059,.095,.007,.022,.015,.026,blue);b(s*.064,.175,-.012,.006,.032,.007,steel);
  o(s*.050,.135,-.015,.014,.015,.014,dark);
 }
 b(0,.116,0,.069,.023,.040,dark);b(0,.145,.001,.088,.042,.044,red);
 b(0,.130,.025,.065,.015,.007,steel);
 for(let k=0;k<5;k++)b((k-2)*.010,.130,.029,.004,.013,.0015,dark);
 for(const s of [-1,1]){
  b(s*.021,.153,.025,.034,.020,.006,steel);b(s*.021,.153,.029,.029,.015,.003,'#81bac8');
  b(s*.014,.187,0,.006,.026,.015,blue);
 }
 b(0,.178,.002,.031,.030,.025,blue);b(0,.181,.016,.026,.004,.003,'#a3e7fa');
 b(0,.174,.017,.019,.011,.005,steel);
}
function toyTurtle({oval:o,box:b}){
 const green='#446d40',blue='#347eac',leather='#825232',yellow='#d29b49';
 o(0,.064,-.010,.033,.038,.023,'#6c5836');o(0,.063,.006,.027,.033,.021,green);
 o(0,.064,.021,.022,.027,.008,yellow);b(0,.048,.023,.050,.008,.011,leather);
 o(0,.103,0,.023,.020,.019,green);o(0,.098,.014,.021,.012,.016,green);
 o(0,.107,.006,.024,.006,.019,blue);
 for(const s of [-1,1]){
  o(s*.010,.108,.023,.005,.003,.002,'#eee5c6');o(s*.010,.108,.025,.002,.002,.001,'#282c28');
  o(s*.015,.031,.001,.011,.016,.011,green);o(s*.018,.021,.005,.011,.008,.010,blue);
  o(s*.019,.008,.009,.013,.008,.016,green);o(s*.031,.073,.002,.011,.014,.012,green);
  o(s*.037,.062,.012,.010,.008,.011,blue);o(s*.038,.056,.024,.010,.009,.013,green);
  b(s*.039,.089,.029,.004,.059,.003,'#a96b34');b(s*.039,.065,.029,.013,.003,.008,leather);
 }
}
function toyHeMan({oval:o,box:b}){
 const skin='#d99c68',hair='#dfaf48',fur='#9b512e',iron='#818884';
 o(0,.090,0,.025,.031,.015,skin);o(0,.064,.001,.020,.012,.016,fur);
 for(const s of [-1,1]){
  o(s*.014,.041,.001,.010,.019,.010,skin);o(s*.016,.019,.001,.011,.017,.012,fur);
  o(s*.016,.007,.006,.012,.007,.015,fur);o(s*.024,.099,.001,.014,.016,.014,skin);
  o(s*.031,.084,.006,.011,.015,.010,skin);o(s*.035,.065,.010,.010,.010,.010,skin);
  o(s*.010,.100,.012,.015,.012,.008,skin);
  for(let k=0;k<6;k++)b(s*(.020-k*.0037),.111-k*.0037,.019,.007,.007,.003,iron);
 }
 b(0,.089,.020,.013,.010,.004,'#af4c35');o(0,.128,0,.016,.019,.014,skin);o(0,.140,-.003,.018,.012,.016,hair);
 for(const s of [-1,1]){
  o(s*.014,.133,-.002,.005,.010,.010,hair);b(s*.006,.131,.015,.004,.002,.001,'#48403a');
 }
 b(.035,.091,.014,.005,.051,.003,iron);b(.035,.074,.014,.019,.004,.005,iron);
 o(-.038,.076,.020,.021,.024,.005,'#aa673d');o(-.038,.076,.026,.013,.016,.003,'#d5a15a');
}
function toyPony({oval:o}){
 const pink='#eaa3b6',mane='#de779c';
 o(-.006,.050,0,.037,.022,.019,pink);o(.020,.071,.001,.017,.027,.017,pink);
 o(.029,.092,.001,.021,.020,.017,pink);o(.044,.083,.003,.015,.012,.014,pink);
 o(.022,.110,-.002,.006,.012,.005,pink);o(.034,.110,.005,.005,.011,.004,pink);
 for(const side of [-1,1])for(const dx of [-.024,.014]){
  o(dx,.025,side*.010,.008,.025,.007,pink);o(dx+.003,.006,side*.010,.011,.006,.008,pink);
 }
 for(let k=0;k<6;k++){
  o(.014-k*.0021,.094-k*.004,-.006,.009,.013,.011,mane);
  o(-.040-k*.002,.053-k*.005,0,.009,.012,.010,mane);
 }
 o(.035,.094,.015,.006,.007,.003,'#f9f1db');o(.036,.094,.018,.004,.005,.002,'#4c73a1');
 for(const [x,y] of [[-.026,.055],[-.020,.059],[-.016,.052],[-.024,.048]])o(x,y,.017,.002,.002,.001,'#fff3d8');
}
function toyTeddy({oval:o}){
 const fur='#b98354',cream='#e0bc91',tunic='#a56849';
 o(0,.133,-.010,.075,.088,.058,tunic);
 for(const s of [-1,1]){
  o(s*.054,.048,.024,.039,.048,.054,fur);o(s*.054,.037,.059,.028,.029,.019,cream);
  o(s*.074,.151,-.001,.028,.050,.029,cream);o(s*.083,.126,.007,.029,.035,.028,fur);
  o(s*.055,.291,-.010,.022,.025,.018,fur);o(s*.055,.294,.004,.013,.014,.007,cream);
 }
 o(0,.237,0,.069,.068,.054,fur);o(0,.218,.044,.042,.028,.023,cream);
 o(0,.232,.064,.018,.012,.008,'#5b4134');
 for(const s of [-1,1]){
  o(s*.024,.252,.048,.009,.010,.006,'#f6edce');o(s*.023,.251,.053,.004,.006,.003,'#443f37');
  o(s*.026,.183,.046,.025,.012,.008,cream);
 }
}
const toyCubeColors=['#bc312a','#267247','#e3bb33','#2d5490','#eadfc7','#dd772d'];
function toyCube({box:b}){
 const side=.057,cell=side/3,lift=.0006;
 b(0,lift+side/2,0,side,side,side,'#191919');
 for(const s of [-1,1])for(let i=0;i<3;i++)for(let j=0;j<3;j++){
  const x=(i-1)*cell,y=lift+(j+.5)*cell,z=(j-1)*cell,edge=s*(side/2+.0002);
  b(x,y,edge,.0168,.0168,.0008,toyCubeColors[s>0?0:5]);
  b(edge,y,(i-1)*cell,.0008,.0168,.0168,toyCubeColors[s>0?1:3]);
  b(x,lift+side/2+edge,z,.0168,.0008,.0168,toyCubeColors[s>0?2:4]);
 }
}
function toyPackage(model,boxSize,bg,accent,headline,footer,publisher,theme){
 // Project the modeled figure onto its own card. Depth ordering keeps opaque pieces legible at every atlas size.
 return (g,w,h)=>{
  g.save();g.scale(w/192,h/240);g.fillStyle=bg;g.fillRect(0,0,192,240);
  if(theme==='grid'){
   g.strokeStyle=accent;g.globalAlpha=.35;g.lineWidth=.9;g.beginPath();
   for(let i=0;i<=240;i+=13){g.moveTo(i,0);g.lineTo(i,240);g.moveTo(0,i);g.lineTo(192,i)}g.stroke();
  }else if(theme==='rainbow'){
   ['#f4b3b4','#f5d581','#c6e7be','#a7d4e8'].forEach((color,i)=>{
    g.strokeStyle=color;g.lineWidth=8;g.beginPath();g.arc(18,182,104+i*8,-Math.PI/2,0);g.stroke();
   });
  }else{
   g.fillStyle=accent;g.globalAlpha=.38;
   for(let i=0;i<24;i++){
    const x=(i*47)%199,y=44+(i*61)%146;
    if(theme==='stars'){g.fillRect(x-3,y,7,1.3);g.fillRect(x,y-3,1.3,7)}
    else {g.beginPath();g.moveTo(x,y);g.lineTo(x+12,y-6);g.lineTo(x+4,y+4);g.fill()}
   }
  }
  g.globalAlpha=1;
  g.fillStyle='rgba(255,252,238,.94)';g.beginPath();g.ellipse(96,126,72,67,0,0,Math.PI*2);g.fill();
  const shapes=[],unit=Math.min(113/boxSize[1],114/(boxSize[0]*.93+boxSize[2]*.35));
  const project=(x,y,z)=>[96+(x*.93+z*.35)*unit,185-y*unit+(z*.91-x*.35)*unit*.24];
  const drawPoly=(verts,c)=>{g.beginPath();verts.forEach(([x,y,z],i)=>{const p=project(x,y,z);i?g.lineTo(...p):g.moveTo(...p)});g.closePath();g.fillStyle=c;g.fill()};
  const shade=(c,n)=>'#'+c.slice(1).match(/../g).map(v=>Math.min(255,Math.round(parseInt(v,16)*n)).toString(16).padStart(2,'0')).join('');
  const box=(x,y,z,w,h,d,c)=>{
   shapes.push([z*.91-x*.35+y*.24,()=>{const l=x-w/2,r=x+w/2,t=y+h/2,b=y-h/2,f=z+d/2,k=z-d/2;
    drawPoly([[l,b,k],[l,b,f],[l,t,f],[l,t,k]],shade(c,.70));
    drawPoly([[l,t,k],[l,t,f],[r,t,f],[r,t,k]],shade(c,1.13));
    drawPoly([[l,b,f],[r,b,f],[r,t,f],[l,t,f]],c);
   }]);
  };
  const oval=(x,y,z,rx,ry,rz,c)=>{
   shapes.push([z*.91-x*.35+y*.24,()=>{const p=project(x,y,z);g.fillStyle=c;g.beginPath();
    g.ellipse(...p,Math.hypot(.93*rx,.35*rz)*unit,Math.hypot(ry,.24*rz)*unit,0,0,Math.PI*2);g.fill()}]);
  };
  model({box,oval});shapes.sort((a,b)=>a[0]-b[0]).forEach(s=>s[1]());
  const word=(s,y,sz,col,font)=>{g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.font='bold '+sz+'px '+font;g.fillText(s,96,y,178)};
  g.fillStyle=accent;g.fillRect(5,7,182,42);g.fillStyle=bg;g.fillRect(8,10,176,36);
  word(headline,29,23,'#fff5da',theme==='stars'?'Georgia':'sans-serif');
  g.fillStyle=bg;g.fillRect(0,198,192,42);word(footer,209,18,'#fff2cd','sans-serif');
  word(publisher,229,10,accent,'sans-serif');g.restore();
 };
}
function toyProduct(name,detail,size,model,style){
 return {name,detail,size,model,art:toyPackage(model,size,...style)};
}
function toyMuckman({oval:o,box:b}){
 const olive='#74763a',slime='#9faa4e',dark='#373a31',eye='#f4dcb8';
 for(const side of [-1,1]){
  o(side*.019,.035,0,.016,.028,.014,olive);o(side*.020,.011,.009,.019,.011,.024,dark);
  o(side*.045,.083,.002,.015,.031,.015,olive);o(side*.048,.062,.009,.012,.015,.013,slime);
 }
 o(0,.084,0,.037,.039,.025,olive);o(0,.132,0,.023,.024,.019,slime);
 for(const [x,y] of [[-.022,.087],[.008,.071],[.018,.097],[-.016,.137]])b(x,y,.023,.010,.009,.004,'#bd9768');
 for(const x of [-.008,.009]){o(x,.137,.017,.006,.006,.003,eye);o(x,.137,.020,.003,.003,.002,dark)}
 b(0,.12,.017,.019,.004,.002,dark);o(-.007,.154,-.001,.027,.008,.023,'#3f5055');
 // Joe peeks from the ribbed trash barrel above the figure's shoulder.
 b(.030,.098,-.017,.034,.047,.032,'#53706b');
 for(const y of [.082,.101,.118])b(.030,y,-.016,.037,.004,.035,'#84938a');
 o(.032,.132,-.014,.013,.013,.012,'#deaa7d');o(.033,.136,-.003,.009,.009,.006,eye);o(.034,.136,.003,.004,.004,.002,'#452c28');
}
export const toyStock=[
 toyProduct('Optimus Prime','Hasbro · 1984',[.19,.202,.08],toyPrime,['#882d39','#efab76','TRANSFORMERS','OPTIMUS PRIME','AUTOBOT COMMANDER','grid']),
 toyProduct('Leonardo','Playmates · 1988',[.13,.126,.09],toyTurtle,['#374d31','#e7c746','NINJA TURTLES','LEONARDO','PLAYMATES TOYS','slash']),
 toyProduct('He-Man','Mattel · 1982',[.12,.153,.07],toyHeMan,['#833e38','#b2d9e0','MASTERS OF THE UNIVERSE','HE-MAN','MATTEL','slash']),
 toyProduct('Cotton Candy','My Little Pony · Hasbro · 1983',[.132,.123,.054],toyPony,['#805887','#eac5dd','MY LITTLE PONY','COTTON CANDY','HASBRO','rainbow']),
 toyProduct('Teddy Ruxpin','Worlds of Wonder · 1985',[.24,.32,.17],toyTeddy,['#585c72','#e5bd77','TEDDY RUXPIN','STORYTELLING BEAR','WORLDS OF WONDER','stars']),
 toyProduct('Rubik’s Cube','Ideal · 1980 U.S. release',[.062,.062,.062],toyCube,['#323138','#ebbc4b','RUBIK’S CUBE','THE 3 × 3 CUBE','IDEAL','grid']),
 toyProduct('Muckman & Joe Eyeball','Playmates · 1990 · The slime-covered TMNT figure Jared chose at Kay-Bee with his father.',[.13,.164,.08],toyMuckman,['#4e552a','#e9ca47','NINJA TURTLES','MUCKMAN','WITH JOE EYEBALL','slash'])
];
