import * as T from './vendor/three.module.min.js';

// Fixtures are in the same metre coordinates as the market shell. The front
// door is on the west wall. The cross aisle at v=17.45 runs to the far wall.
const produceTables=[
 {u:14.6,v:13.4,items:['apples','oranges','lemons']},
 {u:20.1,v:13.4,items:['tomatoes','lettuce','melons']}
];
const shelfRuns=[
 {u:21.5,v:8.1,bays:6,section:'breakfast'},
 {u:28.7,v:13.25,bays:4,section:'pantry'},
 {u:26.25,v:21.55,bays:5,section:'pantry'},
 {u:25.0,v:25.7,bays:6,section:'breakfast'}
];
const checkouts=[{u:12.0,v:22.3},{u:15.35,v:22.3}];
const coolerCenters=[8.25,12.5,22.05,26.3];
const tableWidth=4.35,tableDepth=1.85,bayWidth=2.16,shelfDepth=1.04;
const footprints=[];
function fixture(u,v,width,depth,height){footprints.push({u,v,w:width/2,d:depth/2,height})}
for(const t of produceTables)fixture(t.u,t.v,tableWidth,tableDepth,1.24);
for(const s of shelfRuns)fixture(s.u,s.v,s.bays*bayWidth+.12,shelfDepth,1.7);
for(const c of checkouts)fixture(c.u,c.v,1.06,3.34,1.59);
for(const v of coolerCenters)fixture(35.97,v,1.09,3.95,2.42);

export function gelsonsFixtureBlocked(u,v,height=0){
 if(height<-.32||height>2.42||u<10.9||u>36.87||v<5.9||v>28.45)return false;
 return footprints.some(f=>height<f.height&&Math.abs(u-f.u)<=f.w+.13&&Math.abs(v-f.v)<=f.d+.13);
}

const fruit={
 apples:{name:'GREEN APPLES',color:0x8ba444,size:[.12,.11,.12]},
 oranges:{name:'NAVEL ORANGES',color:0xe58930,size:[.12,.115,.12]},
 lemons:{name:'LEMONS',color:0xe9c548,size:[.137,.091,.098]},
 tomatoes:{name:'TOMATOES',color:0xc84b33,size:[.127,.093,.122]},
 lettuce:{name:'HEAD LETTUCE',color:0x759659,size:[.155,.15,.145]},
 melons:{name:'CANTALOUPE',color:0xbe9766,size:[.152,.138,.149]}
};
// All printed packages and labels share one atlas. Its stocked strips repeat
// in short bays so individual tins and boxes stay crisp at arm's length.
const regions={
 breakfast:[2,2,768,220],pantry:[2,226,768,220],cooler:[2,450,768,321],
 produce:[774,2,247,76],grocery:[774,82,247,76],dairy:[774,162,247,76],
 one:[774,242,120,90],two:[900,242,120,90],receipt:[774,338,247,116],bag:[774,458,247,154]
};
Object.keys(fruit).forEach((k,i)=>{regions[k]=[3+(i%3)*246,778+Math.floor(i/3)*106,240,94]});
function groceryGraphics(g){
 const cell=(name,paint)=>{
  const [x,y,w,h]=regions[name];g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();paint(w,h);g.restore();
 };
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 function words(s,x,y,size,c,maxWidth,font='bold',family='Arial'){
  g.fillStyle=c;g.font=font+' '+size+'px '+family;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y,maxWidth);
 }
 function circle(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
 function leaf(x,y,len,col){
  g.fillStyle=col;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+len*.98,y-len*.07,x+len,y-len*.75);
  g.quadraticCurveTo(x+len*.17,y-len*.76,x,y);g.fill();
 }
 const stock={
  breakfast:[['OATS','#e3c483','#7a4027'],['BRAN','#a45035','#fff5ca'],['CORN FLAKES','#efd89d','#5b5037'],
   ['GRANOLA','#729485','#fff1ce'],['WAFFLE MIX','#bd9348','#502e24'],['FLOUR','#ece1c4','#6c5643']],
  pantry:[['TOMATOES','#b84431','#fff1ce'],['SWEET PEAS','#78954c','#f3e6b4'],['COFFEE','#644c3e','#f2ddb2'],
   ['PEACHES','#d39850','#63392c'],['TEA','#587c6d','#f5ecd0'],['PASTA','#caa45c','#4d4331']]
 };
 for(const kind of Object.keys(stock))cell(kind,(w,h)=>{
  rect(0,0,w,h,'#4d4a3c');
  for(let i=0;i<9;i++){
   const [name,col,ink]=stock[kind][Math.floor(i/2)%6],x=i*85+2,
    can=kind==='pantry'&&Math.floor(i/2)%3!==2,top=can?52:16+(Math.floor(i/2)%3)*9,bottom=h-6;
   rect(x+3,top,80,bottom-top,col);rect(x+73,top,8,bottom-top,'rgba(40,36,24,.26)');
   rect(x+4,top,70,can?7:5,can?'#bdc3ad':'#eee1c2');
   rect(x+4,bottom-5,70,5,can?'#b3b8aa':'#a49573');
   rect(x+5,top+15,66,7,ink);words(name,x+38,top+49,16,ink,65,'bold','Georgia');
   const cx=x+35,cy=bottom-49;
   if(kind==='pantry'){
    circle(cx,cy,16,name==='SWEET PEAS'?'#536c3c':name==='PEACHES'?'#e9b067':'#bc583e');
    circle(cx+11,cy+6,12,name==='SWEET PEAS'?'#a1b56b':name==='PEACHES'?'#d59a56':'#d66f4d');
    leaf(cx,cy-13,13,'#42563f');
   }else{
    g.strokeStyle=ink;g.lineWidth=2.2;g.beginPath();g.moveTo(cx-11,cy+15);g.lineTo(cx+9,cy-17);g.stroke();
    for(let j=0;j<4;j++)leaf(cx-8+j*3.5,cy+9-j*5,8,ink);
   }
   rect(x+7,bottom-19,59,2,ink);rect(x+14,bottom-13,45,2,ink);
  }
 });
 cell('cooler',(w,h)=>{
  rect(0,0,w,h,'#4c6868');
  for(let row=0;row<4;row++){
   for(let j=0;j<11;j++){
    const x=j*70+4,y=row*77+11;
    if(row===3){
     rect(x+2,y+29,58,27,'#afad82');rect(x+3,y+23,57,12,'#dedbc1');
     for(let k=0;k<5;k++)circle(x+9+k*10,y+26,5,'#ccc9ac');
     rect(x+14,y+33,26,10,'#68816c');
    }else{
     const col=['#628483','#a75a54','#6489a1'][(Math.floor(j/3)+row)%3];rect(x+6,y+12,40,49,'#e9ead7');
     g.fillStyle='#dddcc9';g.beginPath();g.moveTo(x+6,y+12);g.lineTo(x+14,y+2);g.lineTo(x+39,y+2);g.lineTo(x+46,y+12);g.fill();
     rect(x+14,y,26,3,'#c2bb9f');rect(x+7,y+19,38,15,col);words('MILK',x+26,y+27,10,'#eff6e6',34);
     rect(x+12,y+42,25,2,col);rect(x+12,y+47,18,2,col);
    }
   }
   rect(0,row*77+74,w,6,'#a7afa1');rect(0,row*77+74,w,2,'#e9e9cf');
  }
  for(const x of [76,338,621]){
   g.fillStyle='rgba(236,250,230,.09)';g.beginPath();g.moveTo(x,0);g.lineTo(x+50,0);g.lineTo(x-35,h);g.lineTo(x-74,h);g.fill();
  }
 });
 for(const [key,title] of [['produce','Farm Fresh Produce'],['grocery','Groceries'],['dairy','Milk & Eggs']])cell(key,(w,h)=>{
  rect(0,0,w,h,'#265344');rect(4,4,w-8,2,'#bea879');rect(4,h-6,w-8,2,'#bea879');
  words(title,w/2,h*.52,32,'#fff4cf',w*.92,'italic bold','Georgia');
 });
 for(const [id,spec] of Object.entries(fruit))cell(id,(w,h)=>{
  rect(0,0,w,h,'#e7debd');rect(3,3,w-6,h-6,'#283d32');
  words('FRESH PRODUCE',w/2,h*.27,16,'#d8c6a1',w*.85);
  words(spec.name,w/2,h*.65,27,'#fff6d5',w*.9,'bold','Georgia');
 });
 for(const [key,digit] of [['one','1'],['two','2']])cell(key,(w,h)=>{
  rect(0,0,w,h,'#2e5649');words('CHECKOUT',w/2,18,14,'#f4eed5',w*.92);
  words(digit,w/2,59,57,'#fff2ca',w*.9);
 });
 cell('receipt',(w,h)=>{
  rect(0,0,w,h,'#414943');rect(13,8,108,35,'#26372d');words('TOTAL',66,25,17,'#b9c98f',85);
  for(let y=0;y<4;y++)for(let x=0;x<8;x++)rect(12+x*27,50+y*15,19,10,x>5?'#bc8868':'#c7c4ae');
 });
 cell('bag',(w,h)=>{
  rect(0,0,w,h,'#b99466');rect(11,10,w-22,2,'#9c7c57');rect(8,h-13,w-16,2,'#9c7c57');
  words('Fresh Market',w/2,h*.49,40,'#526348',w*.83,'italic bold','Georgia');
 });
}

export function buildGelsonsGroceries({material,box,add,at,canvasMap},point,yaw){
 const mat=(name,color,options={})=>material('Gelson’s grocery '+name,color,{roughness:.74,...options});
 const pine=mat('fruit crate',0xa47b4f),ivory=mat('enamel',0xdad7be),sage=mat('green trim',0x476c56),
  shade=mat('shelf shadow',0x5c5b48),black=mat('register belt',0x353c37),kraft=mat('kraft paper',0xba986f),
  chrome=mat('metal rails',0xafb6a8,{metalness:.36,roughness:.41});
 const colors=Object.fromEntries(Object.entries(fruit).map(([id,{color}])=>[id,mat(id,color,{emissive:color,emissiveIntensity:.09})]));
 const map=canvasMap(1024,1024,groceryGraphics);
 const printed=mat('stock and signs',0xffffff,{map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.24});
 const up=new T.Vector3(0,1,0),rotation=new T.Quaternion(),scale=new T.Vector3();
 const sphere=new T.SphereGeometry(1,8,4),planes={};
 for(const [key,[x,y,w,h]] of Object.entries(regions)){
  const geo=new T.PlaneGeometry(1,1),uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(x+1+(w-2)*uv.getX(i))/1024,1-(y+h-1-(h-2)*uv.getY(i))/1024);
  planes[key]=geo;
 }
 const block=(u,v,y,w,h,d,m)=>box(point(u,v),y,w,h,d,m,yaw);
 function face(key,u,v,y,w,h,angle=0){
  add(planes[key],printed,at(point(u,v),y),rotation.setFromAxisAngle(up,yaw+angle),scale.set(w,h,1));
 }
 function oval(u,v,y,radii,m,angle=0){
  add(sphere,m,at(point(u,v),y),rotation.setFromAxisAngle(up,yaw+angle),scale.fromArray(radii));
 }
 // A crate margin outlines each pile. Small raised stalks/lobes distinguish
 // the apples, lemons, tomatoes, lettuce and melons at walking height.
 for(const table of produceTables){
  const {u,v}=table;
  block(u,v,.44,4.02,.75,1.48,sage);block(u,v,.84,tableWidth,.16,tableDepth,pine);
  block(u,v,.932,4.20,.035,1.71,shade);
  for(const side of [-1,1]){
   block(u,v+side*.89,.99,4.35,.145,.065,pine);
   block(u+side*2.14,v,.99,.065,.145,1.8,pine);
  }
  for(const s of [-.71,.71])block(u+s,v,.997,.05,.155,1.72,pine);
  for(const [i,id] of table.items.entries()){
   const center=u+(i-1)*1.405,r=fruit[id].size,c=colors[id];
   for(let layer=0;layer<2;layer++){
    const nx=4-layer,nz=4-layer;
    for(let j=0;j<nx;j++)for(let k=0;k<nz;k++){
     const wobble=Math.sin((j+1)*(k+2)*7+i)*.024,pu=center+(j-(nx-1)/2)*.275+wobble,
      pv=v+(k-(nz-1)/2)*.315-wobble,py=.925+r[1]+layer*r[1]*1.42;
     oval(pu,pv,py,r,c,(k-j)*.72);
     if(layer===1&&id==='apples'&&(j+k)%2===0)block(pu,pv,py+r[1],.016,.046,.016,shade);
     if(layer===1&&id==='lettuce')oval(pu-.065,pv+.045,py+.027,[.105,.125,.095],c,.65);
    }
   }
   for(const s of [-1,1]){
    block(center,v+s*.922,.976,.46,.195,.027,sage);
    face(id,center,v+s*.939,.978,.436,.169,s>0?0:Math.PI);
   }
  }
 }
 // Gondolas have four recessed rows, proud lip strips, two stocked sides
 // and a closed end panel that can be seen looking down the cross aisle.
 for(const {u,v,bays,section} of shelfRuns){
  const w=bayWidth*bays;
  block(u,v,.165,w-.22,.24,.82,shade);block(u,v,.267,w,.108,shelfDepth,ivory);
  block(u,v,.995,w-.06,1.38,.13,shade);
  for(const side of [-1,1])block(u+side*(w/2-.025),v,.96,.07,1.36,shelfDepth-.02,sage);
  for(let j=0;j<=4;j++){
   const y=.284+j*.342;
   block(u,v,y,w+.07,.045,shelfDepth,ivory);
   for(const side of [-1,1])block(u,v+side*.516,y-.004,w+.07,.033,.024,sage);
  }
  for(let b=0;b<bays;b++){
   const x=u+(b-(bays-1)/2)*bayWidth;
   for(let row=0;row<4;row++){
    const skin=(b+row)%4===1?(section==='pantry'?'breakfast':'pantry'):section;
    for(const side of [-1,1])face(skin,x,v+side*(.386+((b+row)%3)*.021),.453+row*.342,bayWidth-.035,.312,side>0?0:Math.PI);
   }
  }
 }
 for(const v of coolerCenters){
  block(35.97,v,1.23,1.09,2.38,3.95,sage);
  face('cooler',35.413,v,1.11,3.84,1.85,-Math.PI/2);
  for(let j=0;j<=3;j++){
   const z=v-1.92+j*1.28;block(35.397,z,1.11,.056,1.87,.043,chrome);
   if(j<3)block(35.351,z+.14,1.12,.075,.39,.031,chrome);
  }
  block(35.405,v,2.17,.056,.25,3.9,ivory);
  face('dairy',35.373,v,2.19,1.29,.22,-Math.PI/2);
 }
 for(const [i,{u,v}] of checkouts.entries()){
  block(u,v,.46,.9,.81,3.13,sage);block(u,v,.91,1.06,.112,3.34,ivory);
  block(u,v-.48,.98,.845,.036,1.94,black);
  for(const s of [-1,1])block(u+s*.47,v-.48,1,.044,.077,2.01,chrome);
  block(u-.19,v+.76,1.10,.55,.235,.45,ivory);
  face('receipt',u-.19,v+.527,1.11,.50,.197,Math.PI);
  block(u-.37,v+1.19,1.22,.039,.55,.039,chrome);block(u-.37,v+1.18,1.46,.38,.15,.105,black);
  block(u+.31,v+1.23,1.145,.28,.337,.215,kraft);face('bag',u+.31,v+1.119,1.145,.25,.284,Math.PI);
  block(u+.48,v+1.46,1.78,.041,1.67,.041,chrome);
  block(u+.48,v+1.46,2.58,.39,.32,.27,sage);
  face(i?'two':'one',u+.48,v+1.319,2.58,.35,.285,Math.PI);
  face(i?'two':'one',u+.48,v+1.6,2.58,.35,.285);
 }
 // Signs are attached to end posts rather than floating at eye height.
 for(const [key,u,v] of [['produce',14.6,13.4],['grocery',28.7,13.25]]){
  const isProduce=key==='produce',base=isProduce ? .88 : 1.60,top=isProduce ? 2.12 : 2.23;
  for(const side of [-1,1])block(u+side*.66,v,(base+top)/2,.036,top-base,.036,chrome);
  block(u,v,top,1.78,.43,.065,sage);
  face(key,u,v+.036,top,1.72,.395);face(key,u,v-.036,top,1.72,.395,Math.PI);
 }
 sphere.dispose();for(const p of Object.values(planes))p.dispose();
}
