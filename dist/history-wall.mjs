import * as T from './vendor/three.module.min.js';

// The west end of the pretzel shop's block spans z=215–240 at x=201.
// The Gap begins at z=241. The sign faces the public gallery on level three.
export const historyWallStop={
 id:'galleria-history',name:'Sherman Oaks Galleria history wall',level:2,
 p:[193.9,227.5],target:[201,227.5],pitch:.14,fov:95
};
export const historyEvents=[
 {date:'October 1980',lines:['The Galleria opened at Ventura and','Sepulveda. Charles Kober & Associates','designed its three-level, skylit atrium.']},
 {date:'1982',lines:['The food court appeared in Fast Times at','Ridgemont High. Frank and Moon Zappa','sang about the Galleria in “Valley Girl.”']},
 {date:'1992',lines:['The enclosed mall began its first','major renovation. Plans called for','marble floors and seasonal flower boxes.']}
];

function heritageMark(g,x,y,size){
 g.save();g.translate(x,y);g.scale(size/34,size/34);g.beginPath();
 // The shared diagonal stem forks into three nested, square-tipped leaves.
 g.moveTo(.3,7.35);g.bezierCurveTo(.3,5.47,1.22,3.69,2.8,2.28);g.lineTo(2.8,13);g.lineTo(13.95,13);
 g.bezierCurveTo(12.39,14.97,10.27,15.93,8.35,15.93);g.lineTo(2.8,15.93);g.lineTo(2.8,28.37);
 g.lineTo(17.48,13.69);g.lineTo(17.48,7.12);g.bezierCurveTo(17.48,5.23,18.58,3.47,20.4,2.1);
 g.lineTo(20.4,13);g.lineTo(31.03,13);g.bezierCurveTo(29.63,14.93,27.7,15.93,25.58,15.93);
 g.lineTo(19.28,15.93);g.lineTo(5.02,30.19);g.lineTo(17.48,30.19);g.lineTo(17.48,24.28);
 g.bezierCurveTo(17.48,22.39,18.58,20.63,20.4,19.26);g.lineTo(20.4,30.19);g.lineTo(31.03,30.19);
 g.bezierCurveTo(29.64,32.08,27.71,33.11,25.58,33.11);g.lineTo(.3,33.11);g.closePath();g.fill();
 for(const [lx,ly] of [[4.51,.14],[21.71,0],[21.71,17.19]]){
  g.save();g.translate(lx,ly);g.beginPath();g.moveTo(0,1.45);g.quadraticCurveTo(.7,.2,2.92,0);
  g.lineTo(2.92,8.48);g.lineTo(11.42,8.48);g.quadraticCurveTo(11.20,10.45,9.62,11.4);
  g.lineTo(0,11.4);g.closePath();g.fill();g.fillRect(4.47,0,2.77,7.02);g.fillRect(7.22,4.12,4.21,2.9);
  g.fillRect(8.73,0,2.70,2.77);g.restore();
 }
 g.restore();
}

export function buildHistoryWall({base,panel,add,at,trim}){
 const board=document.createElement('canvas');board.width=1536;board.height=512;
 const g=board.getContext('2d'),green='#174b3d',orange='#ed863b',paper='#fff2d4';
 const w=board.width;g.fillStyle=green;g.fillRect(0,0,w,287);
 g.fillStyle=orange;heritageMark(g,78,37,210);
 // Lettering follows the wide all-capital wordmark seen on the printed directory.
 g.fillStyle=paper;g.font='bold 61px Arial, sans-serif';g.fillText('S H E R M A N   O A K S',345,112,1050);
 g.font='bold 135px Arial, sans-serif';g.fillText('G A L L E R I A',336,238,1095);
 g.fillStyle=orange;g.fillRect(0,277,w,12);
 g.fillStyle=paper;g.fillRect(0,289,w,223);
 const margin=43,step=(w-2*margin)/3;
 historyEvents.forEach(({date,lines},i)=>{
  const x=margin+i*step;
  if(i){g.fillStyle='#cab995';g.fillRect(x-20,319,2,153)}
  g.fillStyle='#aa4827';g.font='bold 38px Georgia, serif';g.fillText(date,x,356,step-32);
  g.fillStyle='#173d32';g.font='24px Arial, sans-serif';
  lines.forEach((line,j)=>g.fillText(line,x,399+32*j,step-36));
 });
 const texture=new T.CanvasTexture(board);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8;
 texture.name='Galleria history wall lettering';
 const face=new T.PlaneGeometry(6.45,2.15),y=base+1.99;
 panel([200.68,216.97],[200.68,238.03],y,2.20,.07,trim);
 const mat=new T.MeshBasicMaterial({map:texture,toneMapped:false});
 add(face,mat,at([200.54,227.5],y),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-Math.PI/2));
 face.dispose();
}
