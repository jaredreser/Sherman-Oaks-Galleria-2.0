import * as T from './vendor/three.module.min.js';

// A mid/late-1980s-inspired service counter for the original mall's suite 251.
// The menu is a reconstruction, not a claim about the original branch's prices.
// Static primitives join the mall's existing material batches. Only the printed
// menu, drink labels and numeric displays need a new, shared 1536 x 512 atlas.
const SCALE=.31,ATLAS_W=1536,ATLAS_H=512;
const printRects={menu:[0,0,1536,384],drinks:[0,392,1024,112],display:[1056,400,320,96]};

export function paintMcdonaldsCounterAtlas(canvas){
 canvas.width=ATLAS_W;canvas.height=ATLAS_H;
 const c=canvas.getContext('2d');
 c.fillStyle='#f6edcf';c.fillRect(0,0,ATLAS_W,ATLAS_H);
 c.fillStyle='#a52b23';c.fillRect(0,0,ATLAS_W,70);
 c.fillStyle='#f6c344';c.fillRect(0,70,ATLAS_W,9);
 c.textBaseline='middle';c.textAlign='center';
 c.fillStyle='#fff5d6';c.font='bold 43px Arial';
 for(const [i,title] of ['SANDWICHES','CHICKEN & SIDES','SHAKES & DRINKS'].entries())c.fillText(title,256+i*512,37);
 c.fillStyle='#d6b88e';c.fillRect(506,79,6,305);c.fillRect(1018,79,6,305);
 const line=(text,x,y,size=31)=>{c.font=`bold ${size}px Arial`;c.fillStyle='#3c291d';c.textAlign='left';c.fillText(text,x,y)};
 line('Big Mac',30,112,36);
 line('Quarter Pounder',30,162,31);line('with Cheese',30,192,24);
 line('Filet-O-Fish',30,239,31);
 line('Hamburger',30,290,31);line('Cheeseburger',30,341,31);
 line('Chicken McNuggets',544,112,32);
 line('French Fries',544,169,34);
 line('Happy Meal',544,227,34);
 line('Hot Apple Pie',544,285,32);
 c.font='italic 24px Arial';c.fillStyle='#a52b23';c.fillText('Made for a smile.',544,341);
 line('Thick Shakes',1056,112,35);
 line('Chocolate  •  Vanilla',1056,157,25);
 line('Strawberry',1056,194,25);
 line('Soft Drinks',1056,247,33);
 line('Cola  •  Lemon-Lime  •  Orange',1056,289,24);
 line('Coffee  •  Milk',1056,341,28);
 const drinkColors=['#a72722','#30845b','#df8921','#367193'];
 for(const [i,label] of ['COLA','LEMON-LIME','ORANGE','WATER'].entries()){
  const x=i*256;
  c.fillStyle='#f7eacb';c.fillRect(x,392,256,112);
  c.fillStyle=drinkColors[i];c.fillRect(x+4,396,248,104);
  c.strokeStyle='#f4ce61';c.lineWidth=3;c.strokeRect(x+13,405,230,86);
  c.fillStyle='#fff8e9';c.textAlign='center';c.font=`bold ${i===1?29:39}px Arial`;c.fillText(label,x+128,451);
 }
 c.fillStyle='#142018';c.fillRect(...printRects.display);
 c.font='bold 70px monospace';c.textAlign='right';c.fillStyle='#b9da9a';c.fillText('0.00',1353,449);
 return canvas;
}

export function buildMcdonaldsServiceCounter({base,box,panel,cylinder,material,add,at,cream,trim,wood,black,glow,vinyl,gold,laminate}){
 const blue=material('McDonald’s register main-course keys',0x7497a3);
 const pink=material('McDonald’s register dessert keys',0xc98186);
 const canvas=paintMcdonaldsCounterAtlas(document.createElement('canvas'));
 const atlas=new T.CanvasTexture(canvas);atlas.name='McDonald’s service-counter print atlas';atlas.colorSpace=T.SRGBColorSpace;
 const print=new T.MeshBasicMaterial({map:atlas,toneMapped:false});print.name='McDonald’s menu, fountain labels and numeric displays';
 const q=new T.Quaternion(),up=new T.Vector3(0,1,0);
 const face=(a,b,y,h,rect)=>{
  const pa=at(a,base+y),pb=at(b,base+y),g=new T.PlaneGeometry(pa.distanceTo(pb),h);
  const uv=g.attributes.uv,[x,v,w,d]=rect;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(x+uv.getX(i)*w)/ATLAS_W,1-(v+(1-uv.getY(i))*d)/ATLAS_H);
  q.setFromAxisAngle(up,-Math.atan2(pb.z-pa.z,pb.x-pa.x));
  add(g,print,pa.add(pb).multiplyScalar(.5),q);g.dispose();
 };
 const p=(x,z,dx=0,dz=0)=>[x+dx/SCALE,z+dz/SCALE];
 const part=(x,z,dx,y,dz,w,h,d,m)=>box(p(x,z,dx,dz),base+y,w,h,d,m);

 // Keep the old counter's footprint, and therefore its existing collision.
 box([215,174],base+.54,1.1,1.05,4.1,wood);
 box([215,174],base+1.09,1.22,.10,4.2,laminate);
 box([215,174],base+.92,1.12,.08,4.10,vinyl);
 box([216.82,174],base+.21,.022,.10,4.02,black);
 for(let i=0;i<17;i++)box([216.81,167.65+i*.79],base+.55,.025,.55,.018,vinyl);
 box([216.82,174],base+.84,.026,.035,4.02,gold);

 // The lightbox uses a static unlit surface, with no extra light sources.
 panel([206.6,166.1],[206.6,181.6],base+2.67,1.27,.14,wood);
 panel([206.86,166.3],[206.86,181.4],base+2.67,1.17,.018,glow);
 face([206.91,181.4],[206.91,166.3],2.67,1.17,printRects.menu);
 for(const z of [171.33,176.37])box([206.96,z],base+2.67,.025,1.17,.022,wood);

 const register=z=>{
  const x=215.08;
  part(x,z,0,1.225,0,.39,.17,.52,laminate);
  part(x,z,.200,1.20,0,.012,.045,.40,wood);
  part(x,z,.209,1.217,0,.012,.016,.16,trim);
  // A low sloping physical keyboard. Its 12 x 10 color-coded buttons are
  // inspired by the Smithsonian's ca. 1989 McDonald's register overlay.
  const v=[],point=(dx,y,dz)=>{const a=at(p(x,z,dx,dz),base+y);return [a.x,a.y,a.z]};
  const a=point(-.16,1.31,-.24),b=point(.16,1.31,-.24),d=point(-.16,1.31,.24),e=point(.16,1.31,.24);
  const f=point(-.16,1.34,-.24),g=point(.16,1.44,-.24),h=point(-.16,1.34,.24),j=point(.16,1.44,.24);
  const quad=(a,b,c,d)=>v.push(...a,...d,...b,...b,...d,...c);
  quad(a,d,e,b);quad(f,g,j,h);quad(a,b,g,f);quad(d,h,j,e);quad(a,f,h,d);quad(b,e,j,g);
  const deck=new T.BufferGeometry();deck.setAttribute('position',new T.Float32BufferAttribute(v,3));deck.computeVertexNormals();add(deck,laminate);deck.dispose();
  for(let row=0;row<10;row++)for(let col=0;col<12;col++){
   const dx=-.122+row*.025,dz=-.198+col*.036;
   const m=col>=10?cream:row<2?gold:row<8?blue:row===8?wood:pink;
   part(x,z,dx,1.34+(dx+.16)*.3125+.006,dz,.020,.010,.030,m);
  }
  part(x,z,.143,1.49,0,.085,.105,.35,black);
  face(p(x,z,.188,.13),p(x,z,.188,-.13),1.49,.073,printRects.display);
  face(p(x,z,.098,-.13),p(x,z,.098,.13),1.49,.073,printRects.display);
  part(x,z,.055,1.39,-.290,.20,.17,.095,laminate);
  part(x,z,.055,1.478,-.290,.135,.006,.064,black);
  part(x,z,.049,1.507,-.290,.010,.065,.054,cream);
 };
 register(174);register(178);

 // A compact fountain at the employee end of the counter. The taps face
 // along the counter toward the registers, visible from the doorway too.
 const fx=214.76,fz=168.55;
 part(fx,fz,0,1.58,0,.68,.88,.57,trim);
 part(fx,fz,0,1.72,.292,.63,.48,.026,black);
 part(fx,fz,0,1.99,0,.70,.065,.60,vinyl);
 face(p(fx,fz,-.303,.312),p(fx,fz,.303,.312),1.79,.24,printRects.drinks);
 part(fx,fz,0,1.265,.342,.65,.065,.20,black);
 part(fx,fz,0,1.30,.348,.62,.015,.175,trim);
 for(let i=0;i<9;i++)part(fx,fz,-.26+i*.065,1.31,.35,.017,.006,.14,black);
 for(let i=0;i<4;i++){
  const dx=-.225+i*.15;
  part(fx,fz,dx,1.54,.324,.052,.075,.058,black);
  cylinder(p(fx,fz,dx,.351),base+1.49,.016,.074,trim);
  part(fx,fz,dx,1.42,.368,.027,.12,.015,black);
 }
 // Small vent strips on the customer-facing side complete the dispenser.
 for(let i=0;i<5;i++)part(fx,fz,.345,1.50+i*.063,-.035,.012,.018,.29,black);

 // Counter-sized cups, trays, a napkin holder and straws, with shared colors.
 for(const [dx,z] of [[-.16,171.0],[.12,171.35]]){
  const cp=p(215,z,dx,0);
  cylinder(cp,base+1.30,.049,.31,cream,true);
  cylinder(cp,base+1.31,.050,.045,vinyl,true);
  for(let i=0;i<5;i++)cylinder(cp,base+1.38+i*.016,.053,.008,cream,true);
  cylinder(cp,base+1.453,.041,.006,black,true);
 }
 for(let i=0;i<4;i++)part(215,176.1,.15,1.155+i*.016,0,.31,.013,.40,vinyl);
 part(215,176.1,.15,1.212,0,.282,.004,.371,cream);
 part(215,179.9,.06,1.245,0,.19,.20,.14,trim);
 part(215,179.9,.16,1.245,0,.011,.135,.10,black);
 part(215,179.9,.17,1.27,0,.012,.115,.078,cream);
 const straws=p(215,172.1,-.17,0);
 cylinder(straws,base+1.225,.041,.16,trim);
 for(let i=0;i<7;i++)cylinder(p(215,172.1,-.196+(i%3)*.022,Math.floor(i/3)*.018-.019),base+1.35,.003,.20,cream);
}
