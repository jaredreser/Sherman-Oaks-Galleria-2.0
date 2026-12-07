// Reusable 1980s Los Angeles roadside stops. Positions are in the model's
// .31-metre tracing grid; all drawn dimensions below are metres.
// Signs and benches are period-inspired interpretations, not surveyed fixtures.
import * as T from './vendor/three.module.min.js';
import {venturaPoint,venturaYaw} from './road-grid.mjs';

export const busStops = Object.freeze([
  {id:'ventura-robinsons',p:venturaPoint([164,524]),yaw:venturaYaw,street:'Ventura Boulevard'},
  {id:'ventura-plaza',p:venturaPoint([345,519]),yaw:venturaYaw,street:'Ventura Boulevard'},
  {id:'ventura-valley-center',p:venturaPoint([221,623]),yaw:Math.PI+venturaYaw,street:'Ventura Boulevard'},
  {id:'ventura-east',p:venturaPoint([735,617]),yaw:Math.PI+venturaYaw,street:'Ventura Boulevard'},
  {id:'sepulveda-north-west',p:[456,303],yaw:Math.PI/2,street:'Sepulveda Boulevard'},
  {id:'sepulveda-north-east',p:[550,303],yaw:-Math.PI/2,street:'Sepulveda Boulevard'},
  {id:'sepulveda-south-west',p:[456,730],yaw:Math.PI/2,street:'Sepulveda Boulevard'},
  {id:'sepulveda-south-east',p:[551,730],yaw:-Math.PI/2,street:'Sepulveda Boulevard'}
].map(stop=>Object.freeze(stop)));

export function busStopPoint(stop,u=0,v=0,scale=.31){
  const c=Math.cos(stop.yaw),s=Math.sin(stop.yaw);
  return [stop.p[0]+(c*u+s*v)/scale,stop.p[1]+(-s*u+c*v)/scale];
}

// Keep the seats, ad backs and metal posts solid without walling off
// the sidewalk. Other outdoor collisions use the same tracing grid.
export function busStopObstacle(x,z,scale=.31){
  for(const stop of busStops){
    const dx=(x-stop.p[0])*scale,dz=(z-stop.p[1])*scale;
    const c=Math.cos(stop.yaw),s=Math.sin(stop.yaw);
    const u=c*dx-s*dz,v=s*dx+c*dz;
    if(Math.abs(u)<1.4 && v>-.37 && v<.48)return true;
    if((u-1.91)**2+(v+.12)**2<.14**2)return true;
    if((u+1.82)**2+(v+.10)**2<.24**2)return true;
  }
  return false;
}

function canvasTexture(w,h,draw){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  draw(canvas.getContext('2d'),w,h);
  const tex=new T.CanvasTexture(canvas);
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  return tex;
}

function advertisement(g,w,h){
  g.fillStyle='#ece7d9';g.fillRect(0,0,w,h);
  g.strokeStyle='#52616b';g.lineWidth=14;g.strokeRect(7,7,w-14,h-14);
  g.fillStyle='#c75045';g.fillRect(24,23,45,h-46);
  g.fillStyle='#26536c';g.font='bold 52px Arial, sans-serif';
  g.fillText('MEET ME AT THE',106,74,w-143);
  g.font='bold 130px Georgia, serif';g.fillText('GALLERIA',100,194,w-145);
  g.fillStyle='#ad5a42';g.fillRect(98,211,w-133,5);
  g.fillStyle='#3e5960';g.font='bold 38px Arial, sans-serif';
  g.fillText('SHERMAN OAKS  •  SHOP  •  EAT',106,258,w-150);
}

function backGraffiti(g,w,h){
  g.fillStyle='#b9b5a9';g.fillRect(0,0,w,h);
  for(let i=0;i<90;i++){
    const x=(i*109)%w,y=(i*43)%h;
    g.fillStyle=i%3?'rgba(72,70,65,.07)':'rgba(240,231,211,.17)';
    g.fillRect(x,y,(i%5)+1,(i%4)+1);
  }
  g.save();g.translate(w*.26,h*.59);g.rotate(-.075);
  g.fillStyle='rgba(58,75,100,.78)';g.font='italic bold 120px cursive';
  g.fillText('S.O. 86',0,0,w*.68);
  g.strokeStyle='rgba(159,65,61,.7)';g.lineWidth=10;g.lineCap='round';
  g.beginPath();g.moveTo(22,32);g.quadraticCurveTo(240,70,495,24);g.stroke();
  g.restore();
}

function rtdSign(g,w,h){
  g.fillStyle='#f7f5e9';g.fillRect(0,0,w,h);
  g.strokeStyle='#273238';g.lineWidth=12;g.strokeRect(7,7,w-14,h-14);
  g.fillStyle='#232b31';g.font='bold 102px Arial, sans-serif';
  g.textAlign='center';g.fillText('RTD',w/2,128,w-32);
  for(const [i,color] of ['#c53e3b','#dc793e','#d9ae4b'].entries()){
    g.fillStyle=color;g.fillRect(17,162+i*24,w-34,17);
  }
  g.fillStyle='#24323a';g.font='bold 79px Arial, sans-serif';
  g.fillText('BUS',w/2,339,w-35);g.fillText('STOP',w/2,426,w-35);
  g.font='bold 25px Arial, sans-serif';g.fillText('LOCAL SERVICE',w/2,475,w-30);
}

export function buildBusStops({material,box,beam,add,at,SCALE}){
  const concrete=material('bus bench concrete',0xb9b2a6,{roughness:1});
  const seat=material('bus bench worn oak slats',0x8e6f53,{roughness:.94});
  const edge=material('bus bench metal edging',0x6b7070,{metalness:.36,roughness:.7});
  const iron=material('bus stop sign pole',0x717d7c,{metalness:.58,roughness:.48});
  const bin=material('bus stop wastebasket',0x4a615d,{roughness:.8});
  const front=material('bus bench advertisement',0xffffff,{map:canvasTexture(1024,288,advertisement),roughness:.91});
  const rear=material('bus bench graffiti',0xffffff,{map:canvasTexture(1024,288,backGraffiti),roughness:1});
  const face=material('RTD period-style bus stop sign',0xffffff,{map:canvasTexture(256,512,rtdSign),roughness:.62});
  const plane=new T.PlaneGeometry(1,1),up=new T.Vector3(0,1,0);
  function printed(stop,u,v,y,w,h,mat,reverse=false){
    const rotation=new T.Quaternion().setFromAxisAngle(up,stop.yaw+(reverse?Math.PI:0));
    add(plane,mat,at(busStopPoint(stop,u,v,SCALE),y),rotation,new T.Vector3(w,h,1));
  }
  for(const stop of busStops){
    const pt=(u,v)=>busStopPoint(stop,u,v,SCALE),yaw=stop.yaw;
    // Two cast-concrete feet, a wood seat and the long advert-backed bench.
    for(const u of [-1.05,1.05])box(pt(u,.10),.30,.24,.59,.65,concrete,yaw);
    box(pt(0,.17),.50,2.72,.12,.56,seat,yaw);
    for(const u of [-.86,-.43,0,.43,.86])
      box(pt(u,.17),.566,.024,.017,.54,edge,yaw);
    box(pt(0,-.20),.995,2.72,.83,.15,concrete,yaw);
    box(pt(0,-.20),1.435,2.76,.05,.19,edge,yaw);
    printed(stop,0,-.117,1.01,2.56,.70,front);
    printed(stop,0,-.283,1.01,2.56,.70,rear,true);
    // Reflective white 1984-style RTD sign, with the trademark stripe colors.
    // Route numbers are deliberately omitted rather than inventing historical service.
    const post=pt(1.91,-.12);
    // Keep the pole entirely behind both printed faces. The former radius
    // protruded through the sign panel and drew a line over its lettering.
    beam(post,.02,post,3.28,.028,iron);
    box(post,2.64,.57,1.03,.07,edge,yaw);
    printed(stop,1.91,-.077,2.64,.50,.96,face);
    printed(stop,1.91,-.163,2.64,.50,.96,face,true);
    // A small utilitarian litter bin completes each stop.
    box(pt(-1.82,-.10),.31,.38,.62,.38,bin,yaw);
    box(pt(-1.82,-.10),.64,.41,.035,.41,edge,yaw);
  }
  plane.dispose();
}
