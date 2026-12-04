import * as T from './vendor/three.module.min.js';

// All dimensions below are metres measured along or inward from the ticket
// frontage. When the public entrance moves, the room and its collision move with it.
export function makeAuditoriumPlan(front,scale){
 const point=(x,depth)=>front.point(.5+x/front.w,-depth);
 const origin=point(0,0),east=point(1,0),inward=point(0,1);
 const local=(x,z)=>{
  const dx=(x-origin[0])*scale*scale,dz=(z-origin[1])*scale*scale;
  return [dx*(east[0]-origin[0])+dz*(east[1]-origin[1]),dx*(inward[0]-origin[0])+dz*(inward[1]-origin[1])];
 };
 const left=-5.25,right=6.15,middle=(left+right)/2,rear=5.70,frontWall=20.60;
 const walls=[
  [-4.16,.70,-4.16,rear],[4.16,.70,4.16,rear],
  [left,rear,-1.26,rear],[1.26,rear,right,rear],
  [left,rear,left,frontWall],[right,rear,right,frontWall],[left,frontWall,right,frontWall]
 ];
 const seats=[];
 for(let row=0;row<6;row++)for(const side of [-1,1])for(let column=0;column<5;column++){
  seats.push([middle+side*(1.30+column*.77),8.1+row*1.35]);
 }
 const view={id:'cinema-screen',name:'Pacific Four screening room',directoryName:'Pacific Four · inside the auditorium',
  level:2,p:point(middle,10.6),target:point(middle,frontWall),pitch:.058,fov:53};
 const bounds=[point(left,0),point(right,0),point(left,frontWall),point(right,frontWall)];
 const xmin=Math.min(...bounds.map(p=>p[0]))-1,xmax=Math.max(...bounds.map(p=>p[0]))+1;
 const zmin=Math.min(...bounds.map(p=>p[1]))-1,zmax=Math.max(...bounds.map(p=>p[1]))+1;
 // The screen's collision begins .53 m from the front wall. Catch the walker
 // just ahead of it, within the projected picture and clear of both curtains.
 // Sweep across this plane so a long frame cannot skip the entry region.
 const portal={depth:frontWall-.72,halfWidth:4.34};
 portal.p=point(middle,portal.depth);
 function portalEntered(fromX,fromZ,toX,toZ){
  const [x0,d0]=local(fromX,fromZ),[x1,d1]=local(toX,toZ),travel=d1-d0;
  if(travel<=1e-8||d1<portal.depth||d0<rear+.20||d0>frontWall-.53)return false;
  if(x0<=left+.20||x0>=right-.20)return false;
  const t=Math.max(0,(portal.depth-d0)/travel);
  return Math.abs(x0+(x1-x0)*t-middle)<=portal.halfWidth;
 }
 function blocked(gx,gz){
  if(gx<xmin||gx>xmax||gz<zmin||gz>zmax)return false;
  const [x,z]=local(gx,gz),pad=.20;
  for(const [a,b,c,d] of walls){
   if(x>=Math.min(a,c)-pad&&x<=Math.max(a,c)+pad&&z>=Math.min(b,d)-pad&&z<=Math.max(b,d)+pad)return true;
  }
  if(z>frontWall-.53&&z<=frontWall&&x>=left&&x<=right)return true;
  return seats.some(([sx,sz])=>Math.abs(x-sx)<.39&&Math.abs(z-sz)<.45);
 }
 return {point,left,right,middle,rear,frontWall,walls,seats,view,blocked,portal,portalEntered};
}

export function buildAuditorium({room,base,box,panel,at,add}){
 const {point,left,right,middle,rear,frontWall,walls,seats}=room;
 const a=at(point(0,0),base),b=at(point(1,0),base);
 const yaw=-Math.atan2(b.z-a.z,b.x-a.x),rotation=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw);
 const paint=(color,roughness=.85)=>new T.MeshStandardMaterial({color,roughness});
 const ink=color=>new T.MeshBasicMaterial({color,toneMapped:false});
 const wall=paint(0x281c29),curtain=paint(0x6c1c32),carpet=paint(0x441c28),charcoal=paint(0x191921);
 const seatFabric=paint(0x893447),piping=paint(0x5a2839,.64),gold=paint(0xab855c,.35);
 const lamp=ink(0xffdb98),aisleLight=ink(0xe8a762);
 const block=(x,d,y,w,h,l,m)=>box(point(x,d),base+y,w,h,l,m,yaw);
 const spread=(x1,d1,x2,d2,y,h,thickness,m)=>panel(point(x1,d1),point(x2,d2),base+y,h,thickness,m);
 const height=4.64,width=right-left;
 for(const [x1,z1,x2,z2] of walls)spread(x1,z1,x2,z2,height/2,height,.14,wall);
 block(0,rear,3.61,2.53,2.02,.16,wall);
 block(0,rear-.09,2.61,2.67,.07,.12,gold);
 const panelTexture=(w,h,draw)=>{
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return new T.MeshBasicMaterial({map,toneMapped:false});
 };
 const entrySign=panelTexture(520,74,(g,w,h)=>{
  g.fillStyle='#34232a';g.fillRect(0,0,w,h);g.strokeStyle='#bb956a';g.lineWidth=3;g.strokeRect(3,3,w-6,h-6);
  g.fillStyle='#fff1c8';g.font='bold 34px Georgia';g.textAlign='center';g.textBaseline='middle';g.fillText('A U D I T O R I U M',w/2,h/2+2);
 });
 const sign=new T.PlaneGeometry(2.09,.30);add(sign,entrySign,at(point(0,rear-.091),base+2.82),rotation);sign.dispose();
 block(0,rear+.12,3.78,.90,.36,.14,charcoal);block(0,rear+.20,3.78,.31,.15,.022,aisleLight);
 for(const x of [-1.26,1.26])block(x,rear-.06,1.56,.06,3.1,.14,gold);
 block(middle,(frontWall+rear)/2,height+.03,width,.10,frontWall-rear,charcoal);
 block(middle,(frontWall+rear)/2,.029,width,.038,frontWall-rear,carpet);
 for(const x of [middle-.79,middle+.79])spread(x,rear+.35,x,frontWall-.36,.052,.014,.035,piping);
 // Amber aisle guides and low-profile acoustic panels are static and batched.
 const acoustic=panelTexture(226,310,(g,w,h)=>{
  g.fillStyle='#1c1c28';g.fillRect(0,0,w,h);
  g.save();g.scale(1,1.4);
  const y=(h*.42)/1.4,light=g.createRadialGradient(w/2,y,2,w/2,y,w*.49);
  light.addColorStop(0,'#915c38');light.addColorStop(.22,'#664533');
  light.addColorStop(.54,'#372b2d');light.addColorStop(1,'#1c1c28');
  g.fillStyle=light;g.fillRect(0,0,w,h/1.4);g.restore();
  g.fillStyle='rgba(6,5,12,.1)';for(let j=1;j<w;j+=3)g.fillRect(j,0,1,h);
 });
 const cloth=new T.PlaneGeometry(2.39,3.31);
 for(const [x,sign] of [[left,1],[right,-1]]){
  const sideRotation=rotation.clone().multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),sign*Math.PI/2));
  for(let bay=0;bay<5;bay++){
   const d=rear+1.50+bay*2.98;
   block(x+sign*.080,d,2.46,.08,3.34,2.42,charcoal);
   add(cloth,acoustic,at(point(x+sign*.123,d),base+2.46),sideRotation);
   block(x+sign*.137,d,2.72,.105,.62,.36,gold);
   block(x+sign*.198,d,2.69,.035,.40,.255,lamp);
   block(x+sign*.13,d,.28,.09,.10,.47,aisleLight);
  }
 }
 cloth.dispose();
 const chairShape=new T.Shape();
 chairShape.moveTo(-.30,-.29);chairShape.lineTo(.30,-.29);chairShape.lineTo(.30,.17);
 chairShape.quadraticCurveTo(.30,.30,.16,.31);chairShape.quadraticCurveTo(0,.345,-.16,.31);
 chairShape.quadraticCurveTo(-.30,.30,-.30,.17);chairShape.closePath();
 const seatBack=new T.ExtrudeGeometry(chairShape,{depth:.10,bevelEnabled:true,bevelThickness:.018,bevelSize:.022,bevelSegments:1,curveSegments:3});
 seatBack.rotateX(-.10);
 for(const [x,d] of seats){
  block(x,d,.217,.25,.36,.30,charcoal);
  block(x,d+.03,.446,.59,.13,.54,seatFabric);
  add(seatBack,seatFabric,at(point(x,d-.20),base+.73),rotation);
  for(const side of [-1,1]){
   block(x+side*.326,d-.035,.44,.042,.39,.075,charcoal);
   block(x+side*.326,d+.04,.65,.077,.074,.45,piping);
  }
 }
 seatBack.dispose();
 // Pleated curtains flank a fixed matte. They use one mesh per curtain and
 // share a single material with the box valance.
 function drape(x,w){
  const geometry=new T.PlaneGeometry(w,4.55,42,2),position=geometry.attributes.position;
  for(let i=0;i<position.count;i++)position.setZ(i,.105*Math.cos(16*Math.PI*(position.getX(i)/w+.5)));
  geometry.computeVertexNormals();add(geometry,curtain,at(point(x,frontWall-.18),base+2.34),rotation);geometry.dispose();
 }
 const screenW=9.06,screenH=3.45,screenY=2.35,screenD=frontWall-.23;
 const drapeWidth=(width-screenW)/2-.07;
 drape(left+drapeWidth/2,drapeWidth);drape(right-drapeWidth/2,drapeWidth);
 block(middle,screenD-.015,4.42,width,.40,.23,curtain);
 block(middle,screenD-.095,4.213,width,.026,.045,gold);
 block(middle,screenD,screenY,screenW+.17,screenH+.17,.12,charcoal);
 block(middle,frontWall-.24,.13,width,.21,.45,charcoal);
 const canvas=document.createElement('canvas');canvas.width=1280;canvas.height=Math.round(canvas.width*screenH/screenW);
 const ctx=canvas.getContext('2d');
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8;
 const projection=new T.MeshBasicMaterial({map:texture,toneMapped:false,fog:false});
 const plane=new T.PlaneGeometry(screenW,screenH);add(plane,projection,at(point(middle,screenD-.073),base+screenY),rotation);plane.dispose();
 function showProjection(image){
  const w=canvas.width,h=canvas.height;
  const glow=ctx.createRadialGradient(w*.5,h*.48,0,w*.5,h*.5,w*.59);
  glow.addColorStop(0,'#252033');glow.addColorStop(.70,'#191728');glow.addColorStop(1,'#10101b');
  ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
  if(image){
   const iw=image.naturalWidth||image.width,ih=image.naturalHeight||image.height;
   const scale=Math.min(w*.956/iw,h*.91/ih),dw=iw*scale,dh=ih*scale;
   ctx.drawImage(image,(w-dw)/2,(h-dh)/2,dw,dh);
  }
  texture.needsUpdate=true;
 }
 showProjection();
 return showProjection;
}
