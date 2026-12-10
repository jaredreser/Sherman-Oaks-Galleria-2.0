import * as T from './vendor/three.module.min.js';
import {towerRecordsInterior as room} from './tower-records-plan.mjs';
import {classicVinylAlbums} from './stock-music.mjs';
import {onRetailImageReady} from './retail-image-atlas.mjs';

// One small print atlas supplies all the repeated CD / DVD cases and posters.
// No audio, animation, extra lights or independent model loads are required.
export function buildTowerRecords({box,panel,floor,mat,sign,add,at,makeCanvas}){
 const base=room.floor,scale=.31;
 const yellow=mat('Tower Records yellow fixtures',0xe5be37),red=mat('Tower Records red trim',0xa62b26);
 const dark=mat('Tower Records dark shelving',0x292d2a),paper=mat('Tower Records warm interior',0xe4d9bc,{emissive:0xe4d9bc,emissiveIntensity:.11,side:T.DoubleSide});
 const wood=mat('Tower Records maple bins',0xb99964),floorMat=mat('Tower Records shop floor',0xb5b5a9,{roughness:.9});
 const light=mat('Tower Records ceiling diffusers',0xf4edd6,{emissive:0xf4edd6,emissiveIntensity:.65});
 const atlas=makeCanvas();atlas.width=1024;atlas.height=512;const ctx=atlas.getContext('2d');
 const covers=[
  ['ROCK','VOLUME ONE','#b6382e','#f6e8bd'],['HIP-HOP','IN STEREO','#253742','#d4bd59'],
  ['SOUL','AFTER HOURS','#694d76','#f0c894'],['ELECTRONIC','NIGHT DRIVE','#204b58','#7fcbd0'],
  ['JAZZ','SESSIONS','#d1b84f','#232d3a'],['MOVIES','DVD VIDEO','#3a555d','#f1d3ad']
 ];
 ctx.textAlign='center';ctx.textBaseline='middle';
 for(let i=0;i<8;i++){
  const x=i%4*256,y=Math.floor(i/4)*256;ctx.save();ctx.translate(x,y);
  if(i<classicVinylAlbums.length){
   classicVinylAlbums[i].art(ctx,256,256);
  }else if(i<6){
   const [title,sub,bg,fg]=covers[i];ctx.fillStyle=bg;ctx.fillRect(0,0,256,256);
   ctx.strokeStyle=fg;ctx.lineWidth=5;
   for(let r=24;r<=78;r+=18){ctx.beginPath();ctx.arc(128,123,r,0,Math.PI*2);ctx.stroke()}
   ctx.fillStyle=fg;ctx.fillRect(117,42,22,156);ctx.fillRect(48,111,160,24);
   ctx.fillStyle=bg;ctx.fillRect(0,0,256,45);ctx.fillRect(0,207,256,49);
   ctx.fillStyle=fg;ctx.font='bold 28px Arial';ctx.fillText(title,128,25,242);
   ctx.font='bold 19px Arial';ctx.fillText(sub,128,232,238);
  }else{
   ctx.fillStyle='#e5be37';ctx.fillRect(0,0,256,256);ctx.fillStyle='#a62b26';
   ctx.font='bold 35px Arial';ctx.fillText(i===6?'LISTEN LOCAL':'TOWER',128,35,238);
   ctx.font='bold 26px Arial';ctx.fillText(i===6?'THE VALLEY’S':'RECORDS',128,77,238);
   ctx.fillText(i===6?'SOUND':'MUSIC • MOVIES',128,110,238);
   ctx.fillStyle='#30332e';ctx.font='22px Arial';
   const lines=i===6?['Browse the racks.','Find your next','favorite record.']:['CDs • Vinyl • DVDs','New releases','Staff picks'];
   lines.forEach((s,j)=>ctx.fillText(s,128,161+j*30,232));
  }
  ctx.restore();
 }
 const map=new T.CanvasTexture(atlas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 map.userData.featuredVinyl=classicVinylAlbums;map.userData.atlasColumns=4;
 // The two classic LPs share Licorice Pizza's original cover source. Refresh
 // only their existing cells when that source arrives; keep the same texture.
 const sources=new Set(classicVinylAlbums.map(item=>item.coverArt?.atlas).filter(Boolean));
 for(const source of sources)onRetailImageReady(source,()=>{
  classicVinylAlbums.forEach((item,i)=>{
   if(item.coverArt?.atlas!==source)return;
   ctx.save();ctx.translate(i%4*256,Math.floor(i/4)*256);
   item.art(ctx,256,256);ctx.restore();
  });
  map.needsUpdate=true;
 });
 const prints=mat('Tower Records shared album atlas',0xffffff,{map,roughness:.8,emissive:0xffffff,emissiveIntensity:.15,side:T.DoubleSide});
 function art(a,b,y,h,index){
  const a3=at(a,y),b3=at(b,y),g=new T.PlaneGeometry(a3.distanceTo(b3),h),uv=g.attributes.uv;
  const col=index%4,row=Math.floor(index/4);
  for(let i=0;i<uv.count;i++)uv.setXY(i,(col*256+2+uv.getX(i)*252)/1024,1-(row*256+2+(1-uv.getY(i))*252)/512);
  const yaw=-Math.atan2(b[1]-a[1],b[0]-a[0]);
  add(g,prints,a3.add(b3).multiplyScalar(.5),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw));g.dispose();
 }
 floor(room.poly,[],base+.022,floorMat);
 floor(room.poly,[],room.ceiling,paper);
 // The rear partition limits this modest shop to the southern retail bay.
 const back=room.walls.find(([a,b])=>Math.abs(a[1]-394)<.001&&Math.abs(b[1]-394)<.001);
 panel(back[0],back[1],(base+room.ceiling)/2,room.ceiling-base,.14,paper);
 sign([390,394.3],[414,394.3],4.25,.95,'TOWER RECORDS','tower',{offset:0});
 sign([392,394.3],[412,394.3],3.42,.60,'CDs / VINYL / DVDs','tower',{offset:0});
 // A clearly open frame, with the existing rounded frontage above it.
 const d=room.door,hw=d.width/(2*scale);
 for(const x of [d.x-hw,d.x+hw])box([x,d.z],base+d.height/2,.09,d.height,.16,dark);
 box([d.x,d.z],base+d.height,d.width+.12,.10,.16,dark);
 panel([d.x-hw,d.z],[d.x+hw,d.z],(base+d.height+5.02)/2,5.02-base-d.height,.13,paper);
 sign([d.x-hw,d.z+.32],[d.x+hw,d.z+.32],4.58,.35,'COME INSIDE','tower',{offset:0});
 sign([d.x+hw,d.z-.35],[d.x-hw,d.z-.35],4.58,.35,'FOUNTAIN PLAZA / EXIT','tower',{offset:0});
 for(const p of [[394,403],[413,403],[399,419],[414,436]])box(p,room.ceiling-.05,2.1,.08,.48,light);
 for(const f of room.fixtures){
  const [x,z]=f.p;
  if(f.id==='media-wall'){
   box(f.p,base+f.height/2,f.width,f.height,f.depth,dark);
   for(let row=0;row<4;row++){
    const y=base+.30+row*.60;
    box([x-1.0,z],y,.58,.045,f.depth,yellow);
    for(let col=0;col<13;col++){
     const zz=z-8.3+col*1.35;
     art([x-1.96,zz],[x-1.96,zz+1.14],y+.24,.43,2+(col+row)%4);
    }
   }
   sign([x-1.97,z-7.5],[x-1.97,z+7.5],base+f.height+.23,.30,f.label,'tower',{offset:0});
   continue;
  }
  if(f.id==='checkout'){
   box(f.p,base+.52,f.width,1.04,f.depth,yellow);box(f.p,base+1.10,f.width+.10,.08,f.depth+.12,dark);
   box([x+2,z],base+1.25,.38,.25,.30,dark);box([x+2,z-.40],base+1.45,.34,.24,.10,dark);
   sign([x-4,z+1.82],[x+4,z+1.82],base+.65,.33,'CHECKOUT','tower',{offset:0});
   continue;
  }
  box(f.p,base+.40,f.width,.80,f.depth,wood);
  for(const side of [-1,1])box([x,z+side*(f.depth/2-.025)/scale],base+.89,f.width,.18,.05,red);
  for(const side of [-1,1])box([x+side*(f.width/2-.03)/scale,z],base+.89,.06,.18,f.depth,red);
  const count=Math.floor(f.width/.23);
  const vinyl=f.id==='rock'||f.id==='staff-picks';
  for(let row=0;row<3;row++)for(let col=0;col<count;col++){
   // Keep two full-size LP sleeves face-out on the existing front bin wall.
   // Their top stays at the same height as the previous CD display.
   if(vinyl&&row===0&&Math.abs((col-(count-1)/2)*.23)<.47)continue;
   const xx=x+(col-(count-1)/2)*.23/scale,zz=z+(.30-row*.28)/scale;
   box([xx,zz-.035],base+1.005,.21,.21,.055,dark);
   art([xx-.105/scale,zz+.06],[xx+.105/scale,zz+.06],base+1.005,.21,2+(col+row+(f.id==='hip-hop'?1:0))%4);
  }
  if(vinyl){
   const zz=z+(f.depth/2+.021)/scale;
   classicVinylAlbums.forEach((item,i)=>{
    const xx=x+(i-.5)*.43/scale,[w,h,d]=item.size,y=base+.80+h/2;
    box([xx,zz],y,w,h,d,dark);
    art([xx-w/(2*scale),zz+(d/2+.002)/scale],[xx+w/(2*scale),zz+(d/2+.002)/scale],y,h,i);
   });
   sign([x-2.65,z+(f.depth/2+.014)/scale],[x+2.65,z+(f.depth/2+.014)/scale],base+.62,.17,
    'ZAPPA / TOM PETTY  ·  VINYL','tower',{offset:0});
  }
  const poleZ=z-(f.depth/2+.035)/scale;
  box([x,poleZ],base+1.21,.035,.42,.035,dark);
  panel([x-3,poleZ],[x+3,poleZ],base+1.49,.34,.04,yellow);
  sign([x-3,poleZ+.10],[x+3,poleZ+.10],base+1.49,.30,f.label,'tower',{offset:0});
 }
 art([371.25,405],[371.25,398],3.03,1.55,6);
 art([426.60,399],[426.60,406],4.17,1.0,7);
}
