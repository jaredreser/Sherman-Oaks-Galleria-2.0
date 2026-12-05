import * as T from './vendor/three.module.min.js';
import {fireStationPlan as station} from './fire-station-plan.mjs';

// Exterior reference: LAFD Station 88, 5101 N. Sepulveda Boulevard. The 2012 and
// 2014 Commons photographs show red-brown brick, a flat roof, dark apparatus
// doors and the high window ribbon. This is a compact interpretation of that
// facade, with one 128px brick map and one 512px sign/flag atlas. No new lights.
export function buildFireStation({material,box,panel,beam,cylinder,shape,add,at,canvasMap,
 asphalt,paint,curb,black,trim,glow,snowCaps}){
 const M=.31,up=new T.Vector3(0,1,0),yawQ=yaw=>new T.Quaternion().setFromAxisAngle(up,yaw);
 const rectangle=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];
 const slab=(bounds,top,thickness,mat)=>{
  const [w,n,e,s]=bounds;
  box([(w+e)/2,(n+s)/2],top-thickness/2,(e-w)*M,thickness,(s-n)*M,mat);
 };
 const brickMap=canvasMap(128,128,g=>{
  g.fillStyle='#a0957e';g.fillRect(0,0,128,128);
  const colors=['#8b5842','#87553e','#935f45','#80503c','#996249'];
  for(let row=0;row<16;row++)for(let col=-1;col<4;col++){
   const x=col*32+(row%2)*16,y=row*8;
   g.fillStyle=colors[(row*7+col+10)%colors.length];g.fillRect(x+1,y+1,31,7);
   g.fillStyle='rgba(44,25,17,.15)';g.fillRect(x+1,y+7,31,1);
  }
 });
 brickMap.name='Station 88 shared brick';brickMap.wrapS=brickMap.wrapT=T.RepeatWrapping;brickMap.anisotropy=4;
 const brick=material('Station 88 red-brown masonry',0xffffff,{map:brickMap,roughness:.96});
 const doors=material('Station 88 dark apparatus doors',0x3f3031,{roughness:.64});
 const glass=material('Station 88 high window glass',0x354b50,{roughness:.31,metalness:.12});
 const silver=material('Station 88 metal coping',0xb8bbb4,{roughness:.60,metalness:.25});
 const roof=material('Station 88 flat roof',0x72766f,{roughness:.96});
 const red=material('Station 88 red details',0x9f352e,{roughness:.68});
 const grass=material('Station 88 forecourt grass',0x657e47,{roughness:1});
 const water=material('Station 88 still fountain',0x427d83,{roughness:.42});
 function masonry(p,y,w,h,d){
  const g=new T.BoxGeometry(w,h,d),pos=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
  for(let i=0;i<pos.count;i++){
   const a=Math.abs(n.getY(i))>.5?pos.getX(i):Math.abs(n.getX(i))>.5?pos.getZ(i):pos.getX(i);
   const b=Math.abs(n.getY(i))>.5?pos.getZ(i):pos.getY(i);
   uv.setXY(i,a/1.28,b/1.28);
  }
  add(g,brick,at(p,y));g.dispose();
 }
 const atlas=canvasMap(512,512,g=>{
  g.clearRect(0,0,512,512);g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='#e9e5d6';g.font='bold 22px Arial';g.fillText('LOS ANGELES FIRE DEPARTMENT',256,26,496);
  g.font='bold 44px Arial';g.fillText('FIRE STATION No. 88',256,83,502);
  g.font='bold 88px Arial';g.fillText('88',71,179,135);
  g.font='bold 32px Arial';g.fillText('LAFD',71,249,138);
  g.font='bold 32px Arial';g.fillText('88',220,158,100);
  g.font='bold 20px Arial';g.fillText('5101',360,160,120);
  // The flag is static and shares the lettering atlas.
  const x=0,y=298,w=338,h=178;
  for(let stripe=0;stripe<13;stripe++){
   g.fillStyle=stripe%2?'#f1efe4':'#a2363b';g.fillRect(x,y+stripe*h/13,w,h/13+1);
  }
  g.fillStyle='#263f63';g.fillRect(x,y,w*.4,h*7/13);
  g.fillStyle='#f1efe4';
  for(let row=0;row<9;row++)for(let col=0;col<(row%2?5:6);col++){
   g.beginPath();g.arc(x+11+col*22+(row%2?11:0),y+7+row*10.3,2.0,0,Math.PI*2);g.fill();
  }
 });
 atlas.name='Station 88 shared lettering and flag';
 const signs=material('Station 88 sign atlas',0xffffff,{map:atlas,alphaTest:.45,roughness:.66});
 const regions={main:[0,0,512,124],number:[0,128,145,148],bay:[160,128,120,60],address:[294,128,132,60],flag:[0,298,338,178]};
 function face(region,a,b,y,h,double=false){
  const [x,v,w,hh]=regions[region],g=new T.PlaneGeometry(1,1),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(x+1+uv.getX(i)*(w-2))/512,1-(v+hh-1-uv.getY(i)*(hh-2))/512);
  const p=at(a,y),q=at(b,y),width=p.distanceTo(q),center=p.add(q).multiplyScalar(.5),angle=-Math.atan2(q.z-p.z,q.x-p.x);
  add(g,signs,center,yawQ(angle),new T.Vector3(width,h,1));
  if(double)add(g,signs,center,yawQ(angle+Math.PI),new T.Vector3(-width,h,1));
  g.dispose();
 }

 // The driveway is flush. The entire width between the apron and Sepulveda is
 // clear, so the long truck can exit, turn either way, and return without curbs.
 shape(station.outline,[],.006,asphalt);
 shape(station.apronOutline,[],.014,curb);
 shape(rectangle(station.forecourt),[],.016,curb);
 shape([[358,-1110],[440,-1110],[440,-1068],[358,-1068]],[],.022,grass);
 for(const z of [-1057,-950])panel([358,z],[461,z],.027,.016,.12,paint);
 for(const x of [244,263,282,301,320,339,358,377,396,415]){
  panel([x,-1145],[x,-1127],.024,.014,.08,paint);
 }
 panel([244,-1145],[415,-1145],.024,.014,.08,paint);
 // Front parking apron concrete joints are painted surface detail only.
 for(const x of [374,394,414,434,454])panel([x,-1055],[x,-953],.025,.009,.024,silver);
 for(const z of [-1038,-1016,-994,-972])panel([356,z],[461,z],.025,.009,.024,silver);

 const [w,n,e,s]=station.building;
 const {bounds:[back,bayNorth,,baySouth],height:clearance}=station.dayroom;
 const wing=(x0,z0,x1,z1,low,high)=>masonry([(x0+x1)/2,(z0+z1)/2],(low+high)/2,(x1-x0)*M,high-low,(z1-z0)*M);
 wing(w,n,back,s,0,station.wallHeight);
 wing(back,n,e,bayNorth,0,station.wallHeight);
 wing(back,baySouth,e,s,0,station.wallHeight);
 wing(back,bayNorth,e,baySouth,clearance,station.wallHeight);
 slab(station.dayroom.bounds,.015,.035,curb);
 slab(station.building,station.roofTop,.16,roof);
 for(const [a,b] of [[[w,n],[e,n]],[[e,n],[e,s]],[[e,s],[w,s]],[[w,s],[w,n]]])panel(a,b,8.73,.14,.15,silver);
 const fx=e+.022/M;
 // The office wing's long window band reproduces the real east facade.
 panel([fx,-1106],[fx,-1058],6.28,.91,.045,black);
 panel([fx+.04/M,-1105.5],[fx+.04/M,-1058.5],6.28,.76,.035,glass);
 for(let z=-1106;z<=-1058;z+=8)box([fx+.05/M,z],6.28,.06,.91,.045,silver);
 panel([fx+.05/M,-1106],[fx+.05/M,-1058],5.79,.07,.08,silver);
 face('main',[fx+.07/M,-1059],[fx+.07/M,-1107],3.36,2.05);
 face('address',[fx+.07/M,-1092],[fx+.07/M,-1101],1.64,.49);

 for(const [index,bay] of station.bays.entries()){
  const z=bay.p[1],half=bay.width/M/2;
  for(const side of [-1,1])box([fx+.07/M,z+side*(half-.10)],bay.height/2,.11,bay.height,.09,silver);
  if(index!==station.dayroom.index){
   box([fx,z],bay.height/2,.05,bay.height,bay.width,black);
   box([fx+.04/M,z],bay.height/2,.05,bay.height-.13,bay.width-.13,doors);
   for(let i=1;i<8;i++)panel([fx+.08/M,z-half+.13],[fx+.08/M,z+half-.13],i*bay.height/8,.035,.035,black);
   for(const side of [-1,1]){
    const cz=z+side*bay.width*.245/M;
    box([fx+.10/M,cz],3.59,.035,.69,bay.width*.42,glass);
    box([fx+.12/M,cz],3.59,.04,.72,.065,silver);
   }
   box([fx+.10/M,z],bay.height/2,.08,bay.height,.09,black);
   box([fx+.12/M,z],1.20,.045,.08,.52,silver);
  }else{
   // Raised section and horizontal track, leaving the opening clear beneath.
   for(let j=0;j<6;j++)box([fx-(.08+j*.16)/M,z],bay.height-.13,.156,.095,bay.width-.12,doors);
   for(const side of [-1,1])box([fx-1.09/M,z+side*(half-.18)],bay.height-.20,2.24,.08,.07,silver);
  }
  face('bay',[fx+.13/M,z+3.7],[fx+.13/M,z-3.7],5.91,.80);
  box([fx+.14/M,z],5.37,.23,.12,.70,black);
  box([fx+.27/M,z],5.35,.035,.06,.50,glow);
 }
 // A clear number on the southern end is visible when approaching from the
 // river and Castle Park. It is mounted directly on the masonry.
 face('number',[w+28,s+.035/M],[w+47,s+.035/M],4.52,5.1);
 for(const unit of station.roofUnits){
  slab(unit.bounds,unit.height,unit.height-station.roofTop,silver);
  const [uw,un,ue,us]=unit.bounds;
  for(let z=un+1;z<us;z+=2)panel([uw+1,z],[ue-1,z],unit.height+.006,.012,.05,black);
 }

 const flag=station.flag;
 cylinder(flag.p,.11,flag.baseRadius,.22,curb);
 cylinder(flag.p,flag.height/2,flag.radius,flag.height,silver);
 cylinder(flag.p,flag.height-.04,.11,.13,silver,true);
 const flagX=flag.p[0]+.075/M;
 face('flag',[flagX,flag.p[1]],[flagX,flag.p[1]-6.55],9.63,1.07,true);

 // A still two-tier fountain and angular red feature echo the photographed
 // forecourt without particles, animated water, or extra light sources.
 const f=station.fountain;
 cylinder(f.p,.20,f.radius,.40,curb,true);
 cylinder(f.p,.43,f.radius-.14,.10,water,true);
 const ring=new T.TorusGeometry(f.radius-.15,.15,6,32);ring.rotateX(Math.PI/2);
 add(ring,curb,at(f.p,.50));ring.dispose();
 cylinder(f.p,.66,.94,.65,curb,true);
 cylinder(f.p,1.015,.85,.065,water,true);
 box(f.p,1.14,.46,.25,.46,silver);
 beam([f.p[0]-.70/M,f.p[1]],1.28,[f.p[0]-.25/M,f.p[1]],2.60,.14,red,true);
 beam([f.p[0]+.10/M,f.p[1]],1.28,[f.p[0]-.12/M,f.p[1]],2.48,.17,red,true);
 beam([f.p[0]+.67/M,f.p[1]],1.28,[f.p[0]+.22/M,f.p[1]],2.58,.12,red,true);

 const h=station.hydrant;
 cylinder(h.p,.09,.23,.18,red);cylinder(h.p,.43,.13,.66,red);
 cylinder(h.p,.77,.17,.14,red,true);cylinder(h.p,.85,.075,.06,silver);
 box(h.p,.48,.62,.16,.16,red);
 for(const side of [-1,1])box([h.p[0]+side*.31/M,h.p[1]],.48,.035,.18,.18,silver);
 if(snowCaps){
  shape(rectangle(station.building),[],station.roofTop+.012,snowCaps);
  for(const unit of station.roofUnits)shape(rectangle(unit.bounds),[],unit.height+.012,snowCaps);
 }
 return {bayCount:station.bays.length,atlasSize:512,brickSize:128,roofTop:station.roofTop};
}
