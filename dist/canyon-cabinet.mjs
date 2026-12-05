import * as T from './vendor/three.module.min.js';
import {SCALE,RISE,canyonCabinet,canyonCabinetYaw} from './plan.mjs';
import {canyonPicture,newFlight} from './canyon-flight.mjs';

export function buildCanyonCabinet({scene,box,at,add,black,trim,material,placement={},shared}){
 const floor=placement.base??2*RISE,yaw=placement.yaw??canyonCabinetYaw,origin=placement.p??canyonCabinet,cs=Math.cos(yaw),sn=Math.sin(yaw);
 const resources=shared||{};
 const p=(u,v)=>[origin[0]+(cs*u+sn*v)/SCALE,origin[1]+(cs*v-sn*u)/SCALE];
 const turn=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw);
 const signal=resources.signal??=material('Thunder Blade rescue orange',0xe7813d),hull=resources.hull??=material('Thunder Blade marine enamel',0x274c54);
 const part=(u,y,v,w,h,d,mat)=>box(p(u,v),floor+y,w,h,d,mat,yaw);
 part(0,.105,0,1.33,.20,2.12,black);
 part(0,.25,-.48,1.23,.28,1.04,hull);
 part(0,1.10,-.73,1.2,1.54,.49,hull);
 part(0,1.51,-.46,1.08,.79,.09,black);
 part(0,2.0,-.64,1.32,.30,.66,black);
 part(0,1.06,-.39,1.13,.12,.35,signal);
 for(const side of [-1,1]){
  part(side*.616,.77,-.66,.075,1.22,.60,signal);
  part(side*.616,.57,.30,.085,.09,1.11,trim);
  for(const z of [-.24,.83])part(side*.616,.39,z,.055,.34,.055,trim);
  part(side*.611,1.57,-.74,.09,.45,.50,hull);
 }
 // Printed marquee and a separate still CRT share the same game art as the playable view.
 function art(canvas,name){
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
  texture.magFilter=T.NearestFilter;const m=new T.MeshBasicMaterial({map:texture,toneMapped:false});
  m.name=name;return m;
 }
 function display(width,height,y,v,m){
  const geo=new T.PlaneGeometry(width,height);add(geo,m,at(p(0,v),floor+y),turn);geo.dispose();
 }
 if(!resources.marquee){
  const marquee=document.createElement('canvas');marquee.width=448;marquee.height=82;
  const g=marquee.getContext('2d');g.fillStyle='#213f48';g.fillRect(0,0,448,82);
  g.fillStyle='#dd713f';g.fillRect(0,5,448,4);g.fillStyle='#efbc78';g.fillRect(0,73,448,3);
  // Rotor flash and aircraft silhouette read from either end of the aisle.
  g.fillStyle='#efb755';g.beginPath();g.moveTo(46,12);g.lineTo(24,43);g.lineTo(42,40);g.lineTo(32,68);g.lineTo(66,30);g.lineTo(48,34);g.closePath();g.fill();
  g.strokeStyle='#fff0c8';g.lineWidth=3;g.beginPath();g.moveTo(12,30);g.lineTo(84,25);g.moveTo(49,29);g.lineTo(49,38);g.stroke();
  g.fillStyle='#111f30';g.beginPath();g.moveTo(12,43);g.lineTo(34,46);g.lineTo(42,38);g.lineTo(61,37);g.quadraticCurveTo(78,40,80,50);g.lineTo(64,56);g.lineTo(40,53);g.lineTo(12,48);g.closePath();g.fill();
  g.fillStyle='#a9d9d9';g.beginPath();g.moveTo(60,39);g.lineTo(68,41);g.lineTo(74,46);g.lineTo(60,46);g.fill();
  g.fillStyle='#ffe5ba';g.font='italic bold 47px Arial';g.textAlign='center';g.fillText('THUNDER BLADE',266,57,349);
  resources.marquee=art(marquee,'Thunder Blade marquee');
  const crt=document.createElement('canvas');crt.width=420;crt.height=242;canyonPicture(crt,newFlight(),true);
  resources.screen=art(crt,'Thunder Blade screen');
 }
 display(1.25,.225,2,-.304,resources.marquee);
 display(.99,.57,1.53,-.408,resources.screen);
 part(0,.27,.12,.45,.24,1.1,black);
 // One vertex-colored mesh banks around the simulator's central gimbal.
 if(!resources.seatGeometry){
  const pos=[],colors=[],unit=new T.BoxGeometry(),position=unit.attributes.position,index=unit.index;
  function seatPart(x,y,z,w,h,d,color,angle=0){
   const ink=new T.Color(color),cs=Math.cos(angle),sn=Math.sin(angle);
   for(const i of index.array){
    const ly=position.getY(i)*h,lz=position.getZ(i)*d;
    pos.push(x+w*position.getX(i),y+ly*cs-lz*sn,z+ly*sn+lz*cs);colors.push(ink.r,ink.g,ink.b);
   }
  }
  seatPart(0,.03,.10,.87,.16,1.41,0x385661);
  seatPart(0,.20,.37,.57,.17,.50,0x2a3034);
  seatPart(0,.54,.63,.59,.69,.14,0x292f35,-.15);
  seatPart(0,.84,.71,.47,.16,.15,0x352f30,-.15);
  for(const side of [-1,1]){
   seatPart(side*.35,.46,.52,.11,.44,.31,0xc46238,-.20);
   seatPart(side*.358,.256,.18,.13,.19,.63,0xcb6a3e);
   seatPart(side*.362,.37,.16,.13,.07,.47,0x313a3c);
   seatPart(side*.19,.09,-.51,.24,.06,.23,0xa4a49a,-.12);
  }
  seatPart(0,.35,-.24,.047,.42,.06,0x424548,-.20);
  seatPart(0,.56,-.20,.10,.16,.12,0x252b31,-.20);
  seatPart(0,.65,-.19,.07,.02,.07,0xd97d48);
  unit.dispose();
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
  resources.seatGeometry=geo;resources.seatMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.68});
 }
 const seat=new T.Mesh(resources.seatGeometry,resources.seatMaterial);
 seat.position.copy(at(p(0,.02),floor+.39));seat.name='Thunder Blade motion seat';scene.add(seat);
 seat.rotation.order='YXZ';seat.rotation.y=yaw;
 const bank=amount=>{seat.rotation.z=-.15*amount};
 bank.root=seat;bank.resources=resources;
 return bank;
}
