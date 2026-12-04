import * as T from './vendor/three.module.min.js';
import {gridMetres} from './district-plan.mjs';
import {protectorCenter,protectorYaw,protectorWall} from './protector-display.mjs';
import {buildSecurityBot} from './security-bot.mjs';

function enamelFace(){
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=384;
 const ink=canvas.getContext('2d'),wash=ink.createLinearGradient(0,0,0,384);
 wash.addColorStop(0,'#395d60');wash.addColorStop(.51,'#253e42');wash.addColorStop(1,'#182c32');
 ink.fillStyle=wash;ink.fillRect(0,0,768,384);
 ink.fillStyle='#c6d6cd';ink.font='bold 13px monospace';
 ink.fillText('INCREDIBLE MACHINE   /   SYSTEMS DIVISION',25,31);
 ink.fillStyle='#f5ead5';ink.font='bold italic 53px Arial';ink.fillText('PROTECTOR',23,88);
 ink.fillStyle='#f39b64';ink.font='bold 47px monospace';ink.fillText('101',366,86);
 ink.fillRect(25,104,718,3);
 ink.fillStyle='#829e99';ink.font='13px monospace';ink.fillText('AUTOMATED SECURITY DEMONSTRATION',25,134);
 ink.fillText('SERVICE BAY 01',613,134);
 for(let i=0;i<33;i++){
  const y=157+6*i,w=i%4===0?12:5;
  ink.fillRect(25,y,w,1);ink.fillRect(743-w,y,w,1);
 }
 ink.strokeStyle='#446064';ink.lineWidth=1;
 for(const x of [138,315,492,669]){
  ink.beginPath();ink.moveTo(x,183);ink.lineTo(x,343);ink.stroke();
 }
 for(const y of [183,223,263,303,343]){
  ink.beginPath();ink.moveTo(83,y);ink.lineTo(713,y);ink.stroke();
 }
 for(const x of [9,759])for(const y of [9,375]){
  ink.fillStyle='#113035';ink.fillRect(x-3,y-2,6,5);
  ink.fillStyle='#bac5be';ink.fillRect(x-2,y-2,4,2);
 }
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
 return texture;
}

export function buildSecurityShowroom({add,at,material,panel,box,pot,trim,black,wood,glow,reflections}){
 const bay=protectorWall,edge=bay.width/(2*gridMetres);
 const rail=(y,h,depth,mat,inset=0)=>panel([bay.x-inset,bay.z-edge],[bay.x-inset,bay.z+edge],y,h,depth,mat);
 // The display walls meet the backs of the shop windows on either side of its doorway.
 const lining=material('Incredible Machine display lining',0x52696a,{roughness:.75});
 const left=bay.z-bay.halfRoom,right=bay.z+bay.halfRoom;
 panel([bay.x+.18,left],[bay.x+.18,right],2.05,4.1,.10,lining);
 for(const side of [left,right]){
  const a=[bay.front,side],b=[bay.x,side],inward=side===left?.22:-.22;
  panel(a,b,2.05,4.1,.10,lining);
  panel([a[0],side+inward],[b[0],side+inward],.39,.76,.06,wood);
  panel([a[0],side+inward],[b[0],side+inward],.79,.04,.09,trim);
  for(let x=bay.front+.4;x<bay.x;x+=2.4)box([x,side+inward],2.4,.022,3.2,.035,trim);
 }
 rail(1.42,2.84,.12,pot);
 rail(.11,.13,.14,black);
 rail(2.8,.06,.17,trim,.05);
 rail(2.75,.025,.045,glow,.27);
 const face=new T.PlaneGeometry(bay.width-.08,2.48);
 face.rotateY(-Math.PI/2);
 add(face,material('security bay enamel',0xffffff,{map:enamelFace(),roughness:.63}),at([bay.x-.23,bay.z],1.45));face.dispose();

 // A thin rubber demonstration mat grounds the tracks on either concourse finish.
 box(protectorCenter,.020,1.81,.026,1.48,black,protectorYaw);
 return buildSecurityBot({add,at,material,reflections},protectorCenter,protectorYaw);
}
