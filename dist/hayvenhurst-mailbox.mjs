import * as T from './vendor/three.module.min.js';
import {hayvenhurstMailbox as site} from './hayvenhurst-reveal.mjs';

// A curbside rural mailbox remains visible while its three houses are hidden.
// All dimensions are local metres; this joins the existing exterior batches.
export function buildHayvenhurstMailbox({material,box,add,at,canvasMap}){
 const p=(dx=0,dz=0)=>[site.p[0]+dx/.31,site.p[1]+dz/.31];
 const steel=material('Hayvenhurst mailbox sage enamel',0x587064,{roughness:.48,metalness:.24});
 const dark=material('Hayvenhurst mailbox dark seams',0x263b32,{roughness:.66});
 const wood=material('Hayvenhurst mailbox cedar post',0x8e7654);
 const red=material('Hayvenhurst mailbox raised red flag',0xd14835,{roughness:.47});
 const brass=material('Hayvenhurst mailbox brass handle',0xb59b63,{metalness:.48,roughness:.4});
 box(p(),.525,.16,1.05,.16,wood);
 box(p(0,.025),.84,.48,.10,.64,wood);
 box(p(),.96,.58,.20,.80,steel);
 const arch=new T.Shape();arch.moveTo(-.29,1.06);arch.absarc(0,1.06,.29,Math.PI,0,true);arch.lineTo(-.29,1.06);
 const roundedTop=new T.ExtrudeGeometry(arch,{depth:.8,bevelEnabled:false,curveSegments:14,steps:1});
 add(roundedTop,steel,at(p(0,-.4),0));roundedTop.dispose();
 // The front panel faces north and carries a small brass pull and mail slot.
 box(p(0,-.406),1.03,.55,.30,.012,dark);
 box(p(0,-.416),1.055,.51,.24,.015,steel);
 box(p(0,-.431),1.12,.24,.024,.021,dark);
 box(p(0,-.447),.99,.12,.035,.037,brass);
 box(p(.325,.015),1.29,.065,.40,.07,red);
 box(p(.325,.08),1.48,.065,.10,.17,red);
 box(p(.325,.015),1.14,.075,.04,.075,brass);
 box(p(0,-.43),.60,1.18,.18,.045,wood);
 const label=canvasMap(1024,256,g=>{
  g.fillStyle='#f5eed7';g.fillRect(0,0,1024,256);
  g.strokeStyle='#587064';g.lineWidth=16;g.strokeRect(9,9,1006,238);
  g.fillStyle='#234c3c';g.textAlign='center';g.textBaseline='middle';
  g.font='bold 94px Arial';g.fillText('HAYVENHURST',512,130,960);
 });
 const lettering=material('Hayvenhurst mailbox nameplate',0xffffff,{map:label,roughness:.82});
 const face=new T.PlaneGeometry(1.15,.16);
 add(face,lettering,at(p(0,-.456),.60),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI));face.dispose();
 return {p:site.p,parts:site.parts.length,front:'north',textures:1};
}
