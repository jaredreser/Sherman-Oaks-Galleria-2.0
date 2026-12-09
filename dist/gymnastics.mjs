import * as T from './vendor/three.module.min.js';
import {gymnasticsBuilding as gym,gymnasticsPoint as gp,gymGameScores} from './gymnastics-plan.mjs';

// The supplied interior photographs guide the palette, structural rhythm and
// apparatus. This is an authored playable arrangement, not a measured survey.
export function buildGymnastics({material,box,panel,beam,cylinder,shape,add,at,canvasMap,snowCaps,campusNames,campusRows}){
 const up=new T.Vector3(0,1,0),quat=a=>new T.Quaternion().setFromAxisAngle(up,a),M=.31;
 const mat=(name,color,extra={})=>material('Gymnastics '+name,color,extra);
 const cream=mat('warm cream walls',0xe3e1d4,{roughness:.9,emissive:0x514d3d,emissiveIntensity:.10});
 const white=mat('white lower walls and fascia',0xf1eee1,{roughness:.83});
 const roof=mat('pale metal roof deck',0xc2c5c4,{roughness:.83});
 const steel=mat('black exposed steel trusses',0x242b30,{roughness:.63,metalness:.4});
 const aluminum=mat('silver apparatus frames',0xadbcc6,{roughness:.35,metalness:.67});
 const yellow=mat('yellow overhead ventilation ducts',0xe1b631,{roughness:.59,metalness:.15});
 const glass=mat('clerestory glass',0xc2e3eb,{transparent:true,opacity:.30,roughness:.22,metalness:.08,depthWrite:false});
 const officeGlass=mat('closed interior office windows',0x557a80,{roughness:.28,metalness:.24});
 const floor=mat('blue gym floor',0x28558e,{roughness:.98});
 const blue=mat('royal blue padded equipment',0x285cbb,{roughness:.82});
 const blueDark=mat('navy mat edges and seams',0x123c82,{roughness:.9});
 const blueLight=mat('bright blue training mats',0x397bd0,{roughness:.86});
 const red=mat('red runway borders',0xdb3c47,{roughness:.88});
 const tan=mat('suede balance beams and vault',0xbba07a,{roughness:.96});
 const railWood=mat('wooden apparatus rails',0xc1ad84,{roughness:.73});
 const ropeMat=mat('natural climbing rope',0xcfc5a5,{roughness:1});
 const ropeTwist=mat('climbing rope strand shadow',0xa99c7f,{roughness:1});
 const green=mat('green exit panels',0x519966,{roughness:.85});
 const light=mat('overhead strip light panels',0xf5f3de,{emissive:0xfff6ce,emissiveIntensity:.55,roughness:.3});
 const foam=[0x5279d8,0x6b8fea,0x3f69c7,0x7f9bef,0x5f86e1].map((c,i)=>mat('blue foam cubes '+i,c,{roughness:1}));
 for(const m of [floor,blue,blueDark,blueLight,red])m.userData.worldDamageSupportSurface=true;
 const localBox=(u,v,y,w,h,d,m,yaw=0)=>box(gp(u,v),y,w,h,d,m,yaw);
 const localFlat=(b,y,m)=>shape([[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]].map(p=>gp(...p)),[],y,m);
 const physical=(s,m)=>box([(s.bounds[0]+s.bounds[2])/2,(s.bounds[1]+s.bounds[3])/2],(s.bottom+s.top)/2,(s.bounds[2]-s.bounds[0])*M,s.top-s.bottom,(s.bounds[3]-s.bounds[1])*M,m);
 const stick=(a,ay,b,by,r,m,rect=false)=>beam(gp(...a),ay,gp(...b),by,r,m,rect);
 function plane(p,y,w,h,normal,m,row){
  const g=new T.PlaneGeometry(w,h);
  if(row!==undefined){const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,1-(row+1)/campusRows+uv.getY(i)/campusRows)}
  add(g,m,at(p,y),quat(Math.atan2(normal[0],normal[1])));g.dispose();
 }
 localFlat([.01,.01,gym.width-.01,gym.length-.01],.018,floor);
 for(const s of gym.shell)physical(s,s.kind==='gym-window'?glass:cream);
 physical(gym.roof,roof);
 if(snowCaps)localFlat([0,0,gym.width,gym.length],gym.roof.top+.017,snowCaps);
 // White dado, a dark kick line and framed clerestories make the tall volume
 // read at pedestrian scale. Windows retain transparent faces on all sides.
 for(const u of [.315,gym.width-.315]){
  localBox(u,gym.length/2,1.25,.026,2.5,gym.length-.6,white);
  localBox(u,gym.length/2,.10,.04,.20,gym.length-.6,blueDark);
  for(const y of [gym.windowBottom,gym.windowTop])localBox(u,gym.length/2,y,.085,.11,gym.length-.6,steel);
  for(let v=3;v<gym.length-1;v+=4.6)localBox(u,v,(gym.windowBottom+gym.windowTop)/2,.085,gym.windowTop-gym.windowBottom,.10,steel);
 }
 for(const door of gym.doors){
  const [u,edge]=door.local,v=edge===0?.315:gym.length-.315;
  for(const [a,b]of [[.30,u-door.width/2],[u+door.width/2,gym.width-.30]]){
   localBox((a+b)/2,v,1.25,b-a,2.5,.026,white);
   localBox((a+b)/2,v,.10,b-a,.20,.04,blueDark);
  }
  for(const y of [gym.windowBottom,gym.windowTop])localBox(gym.width/2,v,y,gym.width-.6,.11,.085,steel);
  for(let u=2.8;u<gym.width-1;u+=4.6)localBox(u,v,(gym.windowBottom+gym.windowTop)/2,.10,gym.windowTop-gym.windowBottom,.085,steel);
 }
 // Trusses use real depth, not a flat ceiling texture. Diagonal webs alternate
 // along every transverse frame and the end walls carry the photo's X braces.
 for(const truss of gym.trusses){
  physical(truss.lower,steel);physical(truss.upper,steel);for(const c of truss.columns)physical(c,steel);
  const count=8,span=gym.width-.9;
  for(let i=0;i<count;i++){
   const a=.45+span*i/count,b=.45+span*(i+1)/count;
   stick([a,truss.v],i%2?truss.top-.08:truss.bottom+.08,[b,truss.v],i%2?truss.bottom+.08:truss.top-.08,.095,steel,true);
  }
 }
 for(const v of [.52,gym.length-.52]){
  stick([.6,v],7.42,[gym.width-.6,v],10.18,.16,steel,true);
  stick([.6,v],10.18,[gym.width-.6,v],7.42,.16,steel,true);
 }
 for(const u of [3.5,9.3,15.1,20.9]){
  stick([u,.45],11.36,[u,gym.length-.45],11.36,.10,steel,true);
  for(const v of [7.5,25.8,44.2,62.6])localBox(u,v,10.98,.17,.08,3.6,light);
 }
 // Yellow high-level runs turn down beside the eastern wall. The low end
 // stays above visitors and away from the northwest climbing-rope bay.
 for(const duct of gym.ducts){
  stick([.75,duct.v],duct.runY,[duct.dropU-.65,duct.v],duct.runY,duct.radius,yellow);
  const curve=new T.CatmullRomCurve3([
   new T.Vector3(0,0,0),new T.Vector3(.4,-.08,0),new T.Vector3(.6,-.35,0),new T.Vector3(.65,-.7,0)
  ]),elbow=new T.TubeGeometry(curve,12,duct.radius,10,false);
  add(elbow,yellow,at(gp(duct.dropU-.65,duct.v),duct.runY));elbow.dispose();
  cylinder(gp(duct.dropU,duct.v),(duct.runY-.7+duct.dropBottom)/2,duct.radius,duct.runY-.7-duct.dropBottom,yellow);
  for(let y=duct.dropBottom+.1;y<duct.runY-.8;y+=.42){
   const band=new T.TorusGeometry(duct.radius+.006,.012,4,14);band.rotateX(Math.PI/2);add(band,yellow,at(gp(duct.dropU,duct.v),y));band.dispose();
  }
 }
 for(const mat of gym.mats){
  physical(mat.solid,mat.id==='spring-floor'?blueLight:blue);
  const b=mat.bounds,h=mat.height;
  for(const v of [b[1]+.06,b[3]-.06])localBox((b[0]+b[2])/2,v,h+.007,b[2]-b[0]-.06,.012,.07,blueDark);
  for(const u of [b[0]+.05,b[2]-.05])localBox(u,(b[1]+b[3])/2,h+.007,.07,.012,b[3]-b[1],blueDark);
  if(mat.id==='spring-floor'||mat.id==='vault-runway'){
   for(const u of [b[0]+.16,b[2]-.16])localBox(u,(b[1]+b[3])/2,h+.014,.30,.012,b[3]-b[1],red);
   if(mat.id==='spring-floor')for(const v of [b[1]+.16,b[3]-.16])localBox((b[0]+b[2])/2,v,h+.014,b[2]-b[0],.012,.30,red);
  }else for(let v=b[1]+1.22;v<b[3]-.4;v+=1.22)localBox((b[0]+b[2])/2,v,h+.004,b[2]-b[0]-.12,.008,.015,blueDark);
 }
 // Two parallel red strips continue the photo's tumble-runway rhythm through
 // the open central circulation aisle without adding a raised obstruction.
 for(const u of [10.55,13.05])localBox(u,33.8,.027,.17,.012,31.0,red);
 for(const b of gym.beams){
  physical(b.surface,tan);for(const foot of b.feet)physical(foot,blueDark);
  for(const support of b.supports)cylinder(support.p,(support.bottom+support.top)/2,support.radius,support.top-support.bottom,aluminum);
  for(const v of [b.v-1.8,b.v+1.8])for(const side of [-1,1])stick([b.u+side*.58,v],.24,[b.u,v],b.height-.1,.04,blueDark,true);
 }
 for(const b of gym.bars){
  for(const p of b.posts)cylinder(p.p,(p.bottom+p.top)/2,p.radius,p.top-p.bottom,aluminum);
  for(const bar of b.bars){
   stick([b.u-1.40,b.v+bar.cross],bar.height,[b.u+1.40,b.v+bar.cross],bar.height,.035,railWood);
   for(const side of [-1,1]){
    const u=b.u+side*1.35;
    localBox(u,b.v+bar.cross,.25,.24,.26,.24,blueDark);
    for(const toward of [-1,1])stick([u,b.v+bar.cross],bar.height-.14,[u+side*.75,b.v+bar.cross+toward*1.05],.16,.009,aluminum);
   }
  }
 }
 physical(gym.vault.pedestal,blueDark);physical(gym.vault.table,tan);
 const pit=gym.pit,b=pit.bounds;
 localBox((b[0]+b[2])/2,(b[1]+b[3])/2,.12,b[2]-b[0],.24,b[3]-b[1],blueDark);
 for(const u of [b[0],b[2]])localBox(u,(b[1]+b[3])/2,pit.rimHeight/2,.32,pit.rimHeight,b[3]-b[1]+.30,blue);
 for(const v of [b[1],b[3]])localBox((b[0]+b[2])/2,v,pit.rimHeight/2,b[2]-b[0],pit.rimHeight,.32,blue);
 const cube=new T.BoxGeometry(pit.blockSize,pit.blockSize,pit.blockSize),nx=22,nz=33;
 const random=n=>{const k=Math.sin(n*127.1+73.7)*43758.5453;return k-Math.floor(k)};
 for(let z=0;z<nz;z++)for(let x=0;x<nx;x++){
  const n=z*nx+x,u=b[0]+.27+(x+.25+random(n)*.45)*(b[2]-b[0]-.55)/nx,v=b[1]+.25+(z+.25+random(n+800)*.45)*(b[3]-b[1]-.5)/nz;
  const q=new T.Quaternion().setFromEuler(new T.Euler((random(n+1600)-.5)*.9,random(n+2400)*Math.PI,(random(n+3200)-.5)*.9));
  add(cube,foam[n%foam.length],at(gp(u,v),.40+random(n+4000)*.22),q);
 }
 cube.dispose();
 for(const stack of gym.stacks){
  const b=stack.bounds,height=stack.height,count=Math.ceil(height/.22);
  for(let i=0;i<count;i++)localBox((b[0]+b[2])/2,(b[1]+b[3])/2,(i+.5)*height/count,b[2]-b[0],height/count-.012,b[3]-b[1],i%2?blueDark:blue);
 }
 // Closed staff-room windows and doors echo the references along the east
 // wall without creating unexplorable corridors behind the gym interior.
 for(const v of [23.5,40.8,57.3]){
  localBox(gym.width-.327,v,1.65,.04,1.45,4.3,officeGlass);
  for(const dv of [-2.2,0,2.2])localBox(gym.width-.36,v+dv,1.65,.06,1.54,.055,white);
  for(const y of [.91,2.39])localBox(gym.width-.36,v,y,.06,.055,4.45,white);
 }
 for(const v of [29.5,46.8]){
  localBox(gym.width-.335,v,1.12,.04,2.24,1.28,white);
  localBox(gym.width-.37,v,1.61,.04,.62,.58,officeGlass);
  localBox(gym.width-.38,v,2.65,.04,.22,.62,green);
 }
 // Two clearly visible, individually climbable ropes hang in the NW corner.
 physical(gym.ropeAnchor,steel);
 for(const h of gym.ropeHangers)cylinder(h.p,(h.bottom+h.top)/2,h.radius,h.top-h.bottom,steel);
 for(const r of gym.ropes){
  cylinder(r.p,(r.anchorHeight+r.ropeBottom)/2,.029,r.anchorHeight-r.ropeBottom,ropeMat);
  const points=Array.from({length:241},(_,i)=>{const t=i/240,a=t*Math.PI*2*40;return new T.Vector3(Math.cos(a)*.028,r.ropeBottom+t*(r.anchorHeight-r.ropeBottom),Math.sin(a)*.028)});
  const strand=new T.TubeGeometry(new T.CatmullRomCurve3(points),240,.006,4,false);add(strand,ropeTwist,at(r.p,0));strand.dispose();
  for(let y=.5;y<r.anchorHeight-.25;y+=.6){const knot=new T.TorusGeometry(.033,.011,4,7);knot.rotateX(Math.PI/2);add(knot,ropeMat,at(r.p,y));knot.dispose()}
  const anchor=new T.TorusGeometry(.09,.022,5,10);add(anchor,aluminum,at(r.p,r.anchorHeight));anchor.dispose();
 }
 const scoreMap=canvasMap(1536,608,(g,w,h)=>{
  g.fillStyle='#102541';g.fillRect(0,0,w,h);g.strokeStyle='#d6b557';g.lineWidth=12;g.strokeRect(9,9,w-18,h-18);
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#f3d777';g.font='700 64px Arial, sans-serif';g.fillText('GYM GAME HIGH SCORES',w/2,59,w-95);
  g.fillStyle='#c6d8ef';g.font='600 30px Arial, sans-serif';g.fillText('ALL-TIME GYMNASTICS GREATS',w/2,116,w-120);
  g.fillStyle='#1d3b57';g.fillRect(46,151,w-92,78);
  const champion=gymGameScores[0];g.fillStyle='#ffe28b';g.font='700 46px Arial, sans-serif';
  g.textAlign='center';g.fillText(String(champion.rank),92,191);g.textAlign='left';g.fillText(champion.name,174,191,1000);g.textAlign='right';g.fillText(champion.score.toLocaleString('en-US'),1452,191,220);
  // Two generous columns retain readable names on the original wall panel.
  // Scores are fictional game points; the names celebrate the whole sport.
  g.strokeStyle='#486482';g.lineWidth=2;g.beginPath();g.moveTo(w/2,250);g.lineTo(w/2,520);g.stroke();
  for(const [index,entry]of gymGameScores.slice(1).entries()){
   const left=index<5,dx=left?0:744,y=271+(index%5)*56;
   if(index%2===0){g.fillStyle='#16314d';g.fillRect(48+dx,y-25,696,50)}
   g.fillStyle='#eff4f7';g.font='600 34px Arial, sans-serif';
   g.textAlign='center';g.fillText(String(entry.rank),85+dx,y);g.textAlign='left';g.fillText(entry.name,136+dx,y,450);g.textAlign='right';g.fillText(entry.score.toLocaleString('en-US'),713+dx,y,116);
  }
  g.textAlign='center';g.fillStyle='#b1c9e0';g.font='26px Arial, sans-serif';g.fillText('FICTIONAL GAME SCORES · A TRIBUTE TO GYMNASTICS LEGENDS',w/2,568,w-100);
 });
 scoreMap.name='Gymnastics authored game scoreboard with permanent first place';
 const scoreMaterial=new T.MeshBasicMaterial({name:'Gymnastics game high-score lettering',map:scoreMap,toneMapped:false});
 physical(gym.scoreboard.solid,steel);
 plane(gp(6.2,.492),gym.scoreboard.y,gym.scoreboard.width-.10,gym.scoreboard.height-.10,[0,1],scoreMaterial);
 // Both campus-facing entrances reuse the same title atlas. Their frames and
 // all finish layers share the real openings in the collision plan.
 for(const sign of gym.entranceSigns){
  physical(sign.solid,steel);
  if(campusNames)plane(sign.p,sign.y,sign.width-.10,sign.height-.08,sign.normal,campusNames,4);
 }
 for(const door of gym.doors){
  const [u,edge]=door.local,v=edge===0?.15:gym.length-.15;
  for(const side of [-1,1])localBox(u+side*door.width/2,v,door.height/2,.11,door.height,.32,steel);
  localBox(u,v,door.height+.06,door.width+.12,.12,.34,steel);
  localBox(u,v-door.normal[1]*.20,door.height+.34,.72,.23,.035,green);
 }
 return {foamBlocks:nx*nz,ropes:gym.ropes.length,scoreRows:gymGameScores.length,footprintMetres:[gym.width,gym.length]};
}
