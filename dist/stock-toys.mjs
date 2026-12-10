import {TOY_ART_ATLAS,TOY_PACKAGE_COVERS} from './toy-art-data.mjs';
import {drawRetailImage} from './retail-image-atlas.mjs';

// Original shelf sculptures stay unchanged. Their illustrations remain a
// loading fallback for the photographed, era-specific package fronts below.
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
function toyTurtle({oval:o,box:b},blue='#347eac',weapon='katana'){
 const green='#446d40',leather='#825232',yellow='#d29b49';
 o(0,.064,-.010,.033,.038,.023,'#6c5836');o(0,.063,.006,.027,.033,.021,green);
 o(0,.064,.021,.022,.027,.008,yellow);b(0,.048,.023,.050,.008,.011,leather);
 o(0,.103,0,.023,.020,.019,green);o(0,.098,.014,.021,.012,.016,green);
 o(0,.107,.006,.024,.006,.019,blue);
 for(const s of [-1,1]){
  o(s*.010,.108,.023,.005,.003,.002,'#eee5c6');o(s*.010,.108,.025,.002,.002,.001,'#282c28');
  o(s*.015,.031,.001,.011,.016,.011,green);o(s*.018,.021,.005,.011,.008,.010,blue);
  o(s*.019,.008,.009,.013,.008,.016,green);o(s*.031,.073,.002,.011,.014,.012,green);
  o(s*.037,.062,.012,.010,.008,.011,blue);o(s*.038,.056,.024,.010,.009,.013,green);
  if(weapon==='katana'){b(s*.039,.089,.029,.004,.059,.003,'#acb8c1');b(s*.039,.065,.029,.013,.003,.008,leather)}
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
function toyProduct(name,year,maker,description,size,model,style){
 // Year describes the original U.S. toy, not a later retro reissue.
 return {name,year,era:year<1990?'1980s':'1990s',detail:maker+' · '+year+' original release. '+description,size,model,art:toyPackage(model,size,...style)};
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
// Palette changes reuse the same primitive geometry; no imported meshes or images.
function variant(model,palette={},sx=1,sy=1,sz=1){
 return ({box,oval})=>model({
  box:(x,y,z,w,h,d,c)=>box(x*sx,y*sy,z*sz,w*sx,h*sy,d*sz,palette[c]||c),
  oval:(x,y,z,rx,ry,rz,c)=>oval(x*sx,y*sy,z*sz,rx*sx,ry*sy,rz*sz,palette[c]||c)
 });
}
function figure({skin='#d99c68',shirt='#354351',pants=shirt,boots='#354351',gloves=skin,hair,mask,cape,belt='#825232',extra}){
 return p=>{
  const {box:b,oval:o}=p;
  if(cape)b(0,.085,-.018,.087,.115,.006,cape);
  for(const s of [-1,1]){
   o(s*.013,.039,0,.011,.028,.010,pants);o(s*.014,.013,.004,.012,.013,.017,boots);
   o(s*.028,.098,0,.011,.017,.011,shirt);o(s*.033,.077,.002,.010,.016,.010,shirt);
   o(s*.034,.061,.006,.009,.009,.010,gloves);
  }
  o(0,.091,0,.024,.031,.015,shirt);b(0,.063,.001,.039,.010,.030,belt);
  o(0,.135,0,.015,.020,.013,skin);
  if(hair){o(0,.148,-.003,.017,.010,.014,hair);for(const s of [-1,1])o(s*.013,.139,-.003,.005,.010,.010,hair)}
  if(mask)b(0,.140,.012,.029,.009,.004,mask);
  for(const s of [-1,1])b(s*.006,.139,.014,.003,.002,.001,'#f4ecd6');
  extra?.(p);
 };
}
const toySnakeEyes=figure({skin:'#354351',shirt:'#354351',belt:'#535b65',mask:'#acb8c1',gloves:'#354351',extra:({box:b})=>{
 b(-.009,.097,.016,.008,.044,.005,'#535b65');b(.038,.076,.008,.005,.059,.005,'#354351');b(.038,.080,.010,.014,.009,.009,'#535b65');
}});
const toyDuke=figure({shirt:'#baa779',pants:'#62764c',boots:'#825232',hair:'#dfaf48',extra:({box:b})=>{
 for(const s of [-1,1])b(s*.010,.099,.016,.013,.012,.003,'#8f805b');b(.034,.086,.011,.006,.065,.006,'#354351');b(-.014,.097,.020,.005,.047,.004,'#62764c');
}});
const toyCobra=figure({skin:'#347eac',shirt:'#347eac',pants:'#347eac',mask:'#acb8c1',belt:'#354351',gloves:'#354351',extra:({box:b,oval:o})=>{
 o(0,.149,-.001,.018,.012,.017,'#347eac');b(0,.136,.014,.021,.019,.003,'#acb8c1');o(0,.098,.017,.009,.011,.002,'#c74539');b(0,.093,.020,.003,.014,.002,'#347eac');
}});
const toySkeletor=figure({skin:'#b6ae62',shirt:'#71a9bb',pants:'#71a9bb',boots:'#694c88',gloves:'#71a9bb',hair:'#694c88',belt:'#694c88',extra:({box:b,oval:o})=>{
 for(const s of [-1,1]){o(s*.006,.140,.013,.005,.005,.002,'#354351');b(s*.016,.101,.016,.007,.038,.004,'#694c88')}
 b(0,.127,.012,.018,.006,.003,'#b6ae62');for(const x of [-.006,-.002,.002,.006])b(x,.126,.014,.001,.006,.001,'#354351');
 b(.039,.100,.008,.004,.130,.004,'#694c88');o(.039,.162,.008,.012,.011,.008,'#acb8c1');for(const s of [-1,1])o(.039+s*.010,.168,.008,.005,.007,.004,'#acb8c1');
}});
const toySheRa=figure({shirt:'#f4ecd6',pants:'#d99c68',boots:'#dfaf48',hair:'#dfaf48',cape:'#c74539',belt:'#dfaf48',extra:({box:b,oval:o})=>{
 b(0,.071,.002,.047,.020,.029,'#f4ecd6');b(0,.149,.014,.029,.006,.003,'#dfaf48');o(0,.149,.017,.004,.005,.002,'#c74539');
 b(.035,.102,.010,.004,.077,.003,'#acb8c1');b(.035,.074,.010,.019,.004,.004,'#dfaf48');o(0,.103,.016,.008,.010,.003,'#dfaf48');
}});
const toyLionO=figure({skin:'#d99c68',shirt:'#347eac',pants:'#d99c68',boots:'#347eac',hair:'#c74539',belt:'#354351',extra:({box:b,oval:o})=>{
 for(let i=0;i<5;i++)o((i-2)*.010,.147+Math.sin(i*.8)*.010,-.005,.009,.014,.014,'#c74539');
 o(0,.091,.018,.010,.010,.003,'#354351');o(0,.091,.021,.006,.006,.002,'#c74539');
 b(.035,.103,.010,.004,.076,.003,'#acb8c1');b(.035,.076,.010,.020,.004,.004,'#dfaf48');o(-.034,.064,.009,.015,.014,.014,'#dfaf48');
}});
const toyLuke=figure({shirt:'#354351',pants:'#354351',hair:'#825232',cape:'#825232',belt:'#354351',extra:({box:b})=>{
 b(.035,.104,.008,.003,.085,.003,'#7dcc74');b(.035,.061,.008,.005,.014,.005,'#acb8c1');b(.005,.108,.016,.009,.011,.002,'#f4ecd6');
}});
const toyEgon=figure({shirt:'#baa779',boots:'#354351',hair:'#825232',belt:'#354351',extra:({box:b,oval:o})=>{
 b(0,.097,-.021,.041,.042,.019,'#354351');o(-.011,.093,-.032,.010,.010,.005,'#c74539');b(.034,.084,.012,.008,.047,.008,'#354351');
 for(const s of [-1,1])b(s*.007,.139,.015,.011,.008,.002,'#354351');b(0,.139,.015,.006,.002,.002,'#354351');b(.012,.102,.016,.011,.006,.002,'#c74539');
}});
function toyBumblebee({box:b,oval:o}){
 const yellow='#e3bb33',black='#354351',steel='#acb8c1';
 for(const s of [-1,1]){
  b(s*.018,.011,.010,.030,.022,.044,yellow);b(s*.018,.040,0,.023,.038,.023,black);
  b(s*.037,.081,0,.019,.032,.022,yellow);b(s*.040,.059,.007,.016,.018,.016,black);o(s*.030,.058,-.008,.011,.011,.008,black);
 }
 b(0,.074,0,.051,.038,.031,yellow);b(0,.083,.017,.040,.018,.004,'#81bac8');b(0,.102,0,.030,.010,.026,black);
 b(0,.116,0,.024,.021,.021,yellow);b(0,.113,.012,.018,.012,.003,steel);b(0,.120,.013,.020,.003,.002,'#81bac8');
 for(const s of [-1,1])b(s*.013,.128,-.001,.005,.012,.006,yellow);
}
const toyStarscream=p=>{
 const {box:b}=p;variant(toyPrime,{'#c74539':'#acb8c1','#acb8c1':'#d5d9dc','#294b80':'#294b80'},1,.95,1)(p);
 for(const s of [-1,1]){b(s*.065,.149,-.033,.072,.007,.085,'#acb8c1');b(s*.085,.150,-.033,.010,.009,.067,'#c74539');b(s*.076,.092,.005,.009,.071,.009,'#294b80')}
 b(0,.144,.028,.027,.052,.009,'#c74539');b(0,.150,.035,.016,.037,.006,'#e3bb33');
};
const toyStorageDon=p=>{
 toyTurtle(p,'#694c88','bo');const {box:b}=p;
 b(0,.066,-.031,.037,.038,.007,'#825232');b(0,.052,-.036,.015,.004,.003,'#dfaf48');b(.041,.083,.026,.004,.102,.004,'#a96b34');
};
const toyRedRanger=figure({skin:'#c74539',shirt:'#c74539',boots:'#f4ecd6',gloves:'#f4ecd6',mask:'#354351',belt:'#f4ecd6',extra:({box:b,oval:o})=>{
 for(const s of [-1,1]){b(s*.011,.101,.016,.015,.014,.003,'#f4ecd6');b(s*.013,.106,.019,.008,.006,.002,'#c74539')}
 o(0,.064,.017,.006,.006,.002,'#dfaf48');b(0,.129,.012,.017,.005,.004,'#acb8c1');
}});
const toyMegazord=p=>{
 const {box:b}=p;variant(toyPrime,{'#c74539':'#354351','#294b80':'#acb8c1','#acb8c1':'#c74539'},1.05,1.1,1.1)(p);
 b(-.028,.035,.025,.042,.055,.038,'#e3bb33');b(.028,.035,.025,.042,.055,.038,'#294b80');
 b(0,.165,.030,.063,.041,.014,'#c74539');b(0,.169,.038,.050,.009,.003,'#e3bb33');
 for(const s of [-1,1])b(s*.020,.209,0,.010,.029,.009,'#e3bb33');b(0,.197,.021,.024,.015,.004,'#acb8c1');
};
function toyRex({box:b,oval:o}){
 const hide='#a65d3b',belly='#d5ab72',dark='#593a2c';
 o(-.013,.088,0,.068,.041,.028,hide);o(.044,.108,0,.035,.047,.025,hide);o(.072,.143,.001,.044,.026,.026,hide);
 o(.084,.131,.003,.033,.012,.024,belly);b(.091,.139,.024,.045,.003,.002,dark);
 for(const s of [-1,1]){
  o(-.020,.056,s*.025,.026,.037,.020,hide);o(.001,.019,s*.027,.012,.025,.013,hide);o(.019,.009,s*.027,.028,.009,.017,hide);
  o(.037,.089,s*.028,.016,.006,.006,hide);o(.048,.087,s*.028,.010,.005,.005,hide);
  o(.060,.151,s*.024,.004,.004,.002,'#e3bb33');o(.060,.151,s*.026,.002,.003,.001,dark);
 }
 for(let i=0;i<5;i++)o(-.065-i*.019,.092-i*.006,0,.025-i*.003,.019-i*.003,.018-i*.003,hide);
 for(const x of [.072,.085,.098,.108])b(x,.134,.023,.002,.006,.001,'#f4ecd6');
 for(let i=0;i<6;i++)b(-.048+i*.018,.111+i*.005,.022,.008,.012,.003,dark);
}
const toyBatman=figure({skin:'#354351',shirt:'#354351',cape:'#354351',belt:'#dfaf48',extra:({box:b,oval:o})=>{
 for(const s of [-1,1])b(s*.011,.158,-.003,.005,.016,.005,'#354351');b(0,.128,.012,.017,.009,.003,'#d99c68');
 o(0,.105,.016,.013,.007,.002,'#dfaf48');b(0,.105,.019,.017,.004,.001,'#354351');b(0,.104,.020,.004,.008,.001,'#354351');
}});
const toyWolverine=figure({skin:'#e3bb33',shirt:'#e3bb33',pants:'#825232',boots:'#825232',gloves:'#825232',belt:'#c74539',extra:({box:b})=>{
 for(const s of [-1,1]){
  b(s*.013,.149,.003,.009,.025,.010,'#825232');b(s*.020,.100,.014,.010,.040,.004,'#825232');
  for(const x of [-.004,0,.004])b(s*.034+x,.060,.031,.0015,.003,.038,'#acb8c1');
 }
 b(0,.127,.012,.015,.010,.003,'#d99c68');
}});
const toyCyclops=figure({shirt:'#294b80',pants:'#294b80',boots:'#e3bb33',gloves:'#e3bb33',hair:'#825232',mask:'#e3bb33',belt:'#e3bb33',extra:({box:b})=>{
 b(0,.140,.015,.024,.003,.002,'#c74539');b(-.012,.096,.017,.008,.043,.003,'#e3bb33');
}});
const toySpiderMan=figure({skin:'#c74539',shirt:'#c74539',pants:'#294b80',boots:'#c74539',gloves:'#c74539',belt:'#c74539',extra:({box:b,oval:o})=>{
 for(const s of [-1,1]){o(s*.007,.140,.012,.005,.007,.002,'#f4ecd6');b(s*.020,.088,.014,.007,.035,.004,'#294b80')}
 o(0,.101,.016,.004,.007,.002,'#354351');for(const s of [-1,1])for(let i=0;i<3;i++)b(s*.006,.096+i*.004,.017,.009,.0015,.001,'#354351');
 for(const y of [.130,.134,.146])b(0,y,.013,.024,.001,.001,'#354351');
}});
const toyPrimal=figure({skin:'#294b80',shirt:'#354351',pants:'#354351',boots:'#acb8c1',gloves:'#354351',mask:'#acb8c1',belt:'#c74539',extra:({box:b,oval:o})=>{
 for(const s of [-1,1]){o(s*.032,.101,-.006,.019,.023,.017,'#354351');b(s*.022,.089,.014,.024,.041,.010,'#acb8c1');b(s*.017,.039,.013,.017,.023,.007,'#c74539')}
 b(0,.105,.017,.019,.026,.006,'#294b80');b(0,.132,.016,.020,.012,.004,'#acb8c1');
}});
const toyGoliath=figure({skin:'#8b79a7',shirt:'#8b79a7',pants:'#8b79a7',boots:'#8b79a7',hair:'#354351',belt:'#825232',extra:({box:b,oval:o})=>{
 b(0,.063,.003,.047,.024,.033,'#825232');
 for(const s of [-1,1])for(let i=0;i<4;i++){b(s*(.031+i*.019),.127-i*.010,-.020,.022,.050-i*.008,.005,'#694c88');b(s*(.031+i*.019),.153-i*.014,-.022,.023,.005,.008,'#8b79a7')}
 for(let i=0;i<4;i++)o(-.007-i*.011,.056-i*.009,-.021-i*.010,.010-i*.001,.009-i*.001,.014,'#8b79a7');
}});
const toyBuzz=figure({skin:'#d99c68',shirt:'#f4ecd6',pants:'#f4ecd6',boots:'#71a348',gloves:'#f4ecd6',hair:'#694c88',belt:'#694c88',extra:({box:b,oval:o})=>{
 o(0,.113,0,.029,.009,.024,'#71a348');b(0,.100,.017,.039,.024,.009,'#71a348');b(0,.092,.023,.024,.007,.003,'#f4ecd6');
 for(const s of [-1,1]){b(s*.049,.105,-.012,.050,.014,.006,'#f4ecd6');for(let i=0;i<3;i++)b(s*(.035+i*.014),.106,-.007,.006,.010,.002,'#c74539')}
 for(const [x,c] of [[-.010,'#294b80'],[0,'#e3bb33'],[.010,'#c74539']])b(x,.104,.023,.005,.005,.003,c);
}});
const toyWoody=figure({shirt:'#e3bb33',pants:'#294b80',boots:'#825232',hair:'#825232',belt:'#825232',extra:({box:b,oval:o})=>{
 o(0,.153,0,.031,.005,.024,'#825232');o(0,.161,-.002,.019,.010,.016,'#825232');
 for(const s of [-1,1]){b(s*.015,.094,.017,.011,.039,.004,'#f4ecd6');for(let i=0;i<3;i++)b(s*.015,.082+i*.011,.020,.006,.007,.002,'#354351')}
 b(0,.118,.010,.021,.007,.014,'#c74539');o(-.014,.104,.021,.005,.005,.002,'#dfaf48');
}});
const toySpawn=figure({skin:'#354351',shirt:'#354351',pants:'#354351',boots:'#c74539',gloves:'#c74539',cape:'#c74539',belt:'#acb8c1',extra:({box:b,oval:o})=>{
 for(const s of [-1,1]){b(s*.008,.136,.013,.005,.028,.003,'#f4ecd6');b(s*.017,.102,.016,.007,.035,.004,'#f4ecd6');b(s*.007,.141,.016,.006,.003,.002,'#7dcc74')}
 for(let i=0;i<5;i++)o((i-2)*.008,.067,.019,.005,.004,.002,'#acb8c1');
}});
const toyIronMan=figure({skin:'#c74539',shirt:'#c74539',pants:'#dfaf48',boots:'#c74539',gloves:'#c74539',belt:'#dfaf48',extra:({box:b,oval:o})=>{
 // Red modular armor, gold faceplate and round chest light identify the 1994 figure.
 b(0,.137,.013,.022,.025,.004,'#dfaf48');
 for(const s of [-1,1]){
  b(s*.006,.142,.017,.007,.0025,.002,'#354351');o(s*.028,.104,.003,.013,.013,.013,'#c74539');
  o(s*.034,.061,.015,.004,.004,.002,'#dfaf48');b(s*.020,.093,.015,.007,.032,.004,'#dfaf48');
 }
 b(0,.129,.017,.011,.002,.002,'#354351');o(0,.103,.016,.010,.010,.003,'#dfaf48');o(0,.103,.020,.006,.006,.002,'#f4ecd6');
 for(const y of [.077,.083])b(0,y,.015,.028,.003,.002,'#dfaf48');
}});

// Representative period stock, not a claim that every figure was stocked at this branch.
// Primary chronology: Hasbro's 1984 Transformers anniversary history; Mattel's
// original MOTU history; original Hasbro/Kenner and Toy Biz dealer catalogs;
// McFarlane's Spawn brand history (first toys, 1994).
export const toyStock80=[
 toyProduct('Optimus Prime',1984,'Hasbro','Original Generation 1 Autobot commander.',[.19,.202,.08],toyPrime,['#882d39','#efab76','TRANSFORMERS','OPTIMUS PRIME','1984 · GENERATION 1','grid']),
 toyProduct('Bumblebee',1984,'Hasbro','The original yellow Generation 1 Mini Vehicle.',[.10,.139,.07],toyBumblebee,['#882d39','#efab76','TRANSFORMERS','BUMBLEBEE','1984 · GENERATION 1','grid']),
 toyProduct('Starscream',1984,'Hasbro','Generation 1 Decepticon jet in robot form.',[.22,.195,.14],toyStarscream,['#533c6d','#acb8c1','TRANSFORMERS','STARSCREAM','1984 · GENERATION 1','grid']),
 toyProduct('Snake Eyes',1982,'Hasbro','First 3¾-inch G.I. Joe commando figure.',[.11,.159,.06],toySnakeEyes,['#415748','#dfaf48','G.I. JOE','SNAKE EYES','1982 · A REAL AMERICAN HERO','slash']),
 toyProduct('Duke',1983,'Hasbro','Original first-sergeant figure, introduced as a 1983 mail-away.',[.11,.159,.06],toyDuke,['#415748','#dfaf48','G.I. JOE','DUKE','1983 · FIRST SERGEANT','slash']),
 toyProduct('Cobra Commander',1982,'Hasbro','The original battle-helmet version, first offered by mail.',[.11,.166,.06],toyCobra,['#294b80','#c74539','G.I. JOE','COBRA COMMANDER','1982 · COBRA ENEMY','slash']),
 toyProduct('He-Man',1982,'Mattel','Original Masters of the Universe figure with sword and shield.',[.12,.153,.07],toyHeMan,['#833e38','#b2d9e0','MASTERS OF THE UNIVERSE','HE-MAN','1982 · MATTEL','slash']),
 toyProduct('Skeletor',1982,'Mattel','Original blue-bodied villain with ram-headed Havoc Staff.',[.12,.180,.07],toySkeletor,['#694c88','#b2d9e0','MASTERS OF THE UNIVERSE','SKELETOR','1982 · MATTEL','slash']),
 toyProduct('She-Ra',1985,'Mattel','The original Princess of Power figure with golden crown.',[.12,.159,.07],toySheRa,['#805887','#eac5dd','PRINCESS OF POWER','SHE-RA','1985 · MATTEL','stars']),
 toyProduct('Lion-O',1985,'LJN','ThunderCats leader with the Sword of Omens and claw shield.',[.13,.178,.07],toyLionO,['#294b80','#e3bb33','THUNDERCATS','LION-O','1985 · LJN','slash']),
 toyProduct('Luke Skywalker',1983,'Kenner','Return of the Jedi, Jedi Knight outfit and green lightsaber.',[.12,.159,.07],toyLuke,['#354351','#acb8c1','RETURN OF THE JEDI','LUKE SKYWALKER','1983 · JEDI KNIGHT','stars']),
 toyProduct('Egon Spengler',1986,'Kenner','Original Real Ghostbusters figure with proton pack.',[.12,.159,.09],toyEgon,['#294b80','#c74539','REAL GHOSTBUSTERS','EGON SPENGLER','1986 · KENNER','slash']),
 toyProduct('Leonardo',1988,'Playmates','Original Teenage Mutant Ninja Turtles action figure.',[.13,.126,.09],toyTurtle,['#374d31','#e7c746','NINJA TURTLES','LEONARDO','1988 · PLAYMATES','slash']),
 toyProduct('Cotton Candy',1983,'Hasbro','First-generation My Little Pony with pink mane.',[.132,.123,.054],toyPony,['#805887','#eac5dd','MY LITTLE PONY','COTTON CANDY','1983 · HASBRO','rainbow'])
];
export const toyStock90=[
 toyProduct('Muckman & Joe Eyeball',1990,'Playmates','The slime-covered TMNT figure Jared chose at Kay-Bee with his father.',[.13,.164,.08],toyMuckman,['#4e552a','#e9ca47','NINJA TURTLES','MUCKMAN','1990 · WITH JOE EYEBALL','slash']),
 toyProduct('Storage Shell Donatello',1990,'Playmates','The purple-masked turtle with an opening accessory shell.',[.13,.138,.10],toyStorageDon,['#374d31','#e7c746','NINJA TURTLES','STORAGE SHELL DON','1990 · PLAYMATES','slash']),
 toyProduct('Red Ranger',1993,'Bandai','Original Mighty Morphin Power Rangers action figure.',[.12,.159,.07],toyRedRanger,['#c74539','#e3bb33','POWER RANGERS','RED RANGER','1993 · BANDAI','slash']),
 toyProduct('Dino Megazord',1993,'Bandai','Original Mighty Morphin transforming robot toy.',[.20,.229,.10],toyMegazord,['#354351','#c74539','POWER RANGERS','DINO MEGAZORD','1993 · BANDAI','grid']),
 toyProduct('Tyrannosaurus Rex',1993,'Kenner','The original red Jurassic Park T. rex, represented in miniature.',[.30,.175,.11],toyRex,['#354351','#c74539','JURASSIC PARK','TYRANNOSAURUS REX','1993 · KENNER','slash']),
 toyProduct('Batman Returns Batman',1992,'Kenner','Movie-era black-suited Batman with a yellow chest emblem.',[.12,.172,.07],toyBatman,['#354351','#e3bb33','BATMAN RETURNS','BATMAN','1992 · KENNER','stars']),
 toyProduct('Wolverine',1991,'Toy Biz','Original Uncanny X-Men figure in his brown and yellow costume.',[.12,.165,.10],toyWolverine,['#294b80','#e3bb33','UNCANNY X-MEN','WOLVERINE','1991 · TOY BIZ','slash']),
 toyProduct('Cyclops',1991,'Toy Biz','Original Uncanny X-Men figure with a red optic visor.',[.12,.159,.07],toyCyclops,['#294b80','#e3bb33','UNCANNY X-MEN','CYCLOPS','1991 · TOY BIZ','slash']),
 toyProduct('Spider-Man',1994,'Toy Biz','Spider-Man: The Animated Series toy line.',[.12,.159,.07],toySpiderMan,['#c74539','#294b80','SPIDER-MAN','SPIDER-MAN','1994 · ANIMATED SERIES','grid']),
 toyProduct('Optimus Primal',1996,'Kenner / Hasbro','Original Beast Wars gorilla-based Ultra figure in robot form.',[.14,.159,.08],toyPrimal,['#354351','#c74539','BEAST WARS','OPTIMUS PRIMAL','1996 · TRANSFORMERS','grid']),
 toyProduct('Goliath',1995,'Kenner','Original Gargoyles figure with broad purple wings.',[.24,.170,.12],toyGoliath,['#533c6d','#acb8c1','GARGOYLES','GOLIATH','1995 · KENNER','stars']),
 toyProduct('Buzz Lightyear',1995,'Thinkway','Toy Story space ranger with green trim and striped wings.',[.18,.163,.07],toyBuzz,['#694c88','#71a348','TOY STORY','BUZZ LIGHTYEAR','1995 · THINKWAY','stars']),
 toyProduct('Woody',1995,'Thinkway','Toy Story cowboy with hat, checked shirt and cow-print vest.',[.12,.176,.07],toyWoody,['#294b80','#e3bb33','TOY STORY','WOODY','1995 · THINKWAY','stars']),
 toyProduct('Spawn',1994,'Todd Toys','First-series Spawn action figure with a red cape.',[.13,.159,.07],toySpawn,['#354351','#c74539','SPAWN','SPAWN','1994 · TODD TOYS','slash']),
 toyProduct('Iron Man',1994,'Toy Biz','Jared remembers being amazed by the detailed Iron Man figures from the new animated series at Kay-Bee in 1994.',[.12,.159,.07],toyIronMan,['#882d39','#dfaf48','IRON MAN','IRON MAN','1994 · ANIMATED SERIES','grid'])
];
// Existing consumers default to the later mall; era-aware consumers select explicitly.
export const toyStock=toyStock90;

function attachToyPackageArtwork(item,id){
 const spec=TOY_PACKAGE_COVERS[id];
 if(!spec)throw new Error('Missing original toy package artwork: '+id);
 const fallback=item.art;
 item.toyPackage={...spec,id,atlas:TOY_ART_ATLAS,aspect:spec.rect[2]/spec.rect[3]};
 item.art=(g,w,h)=>{
  if(drawRetailImage(TOY_ART_ATLAS,spec.rect,g,w,h))return;
  // The old portrait illustration remains proportionate while loading, even
  // when the selected original package is a wide vehicle or dinosaur box.
  const fw=Math.min(w,h*.8),fh=fw/.8;
  g.save();g.fillStyle='#f4ecd6';g.fillRect(0,0,w,h);
  g.translate((w-fw)/2,(h-fh)/2);fallback(g,fw,fh);g.restore();
 };
}

const packageIds80=['optimus-prime','bumblebee','starscream','snake-eyes','duke','cobra-commander',
 'he-man','skeletor','she-ra','lion-o','luke-skywalker','egon-spengler','leonardo','cotton-candy'];
const packageIds90=['muckman-joe-eyeball','storage-shell-donatello','red-ranger','dino-megazord',
 'tyrannosaurus-rex','batman-returns-batman','wolverine','cyclops','spider-man','optimus-primal',
 'goliath','buzz-lightyear','woody','spawn','iron-man'];
toyStock80.forEach((item,index)=>attachToyPackageArtwork(item,packageIds80[index]));
toyStock90.forEach((item,index)=>attachToyPackageArtwork(item,packageIds90[index]));
