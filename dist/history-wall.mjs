import * as T from './vendor/three.module.min.js';
import {galleriaBrandColors,paintGalleriaHeritageMark} from './galleria-branding.mjs';

// The west end of the pretzel shop's block spans z=215–240 at x=201.
// The Gap begins at z=241. The sign faces the public gallery on level three.
// In the remodeled court the east edge carries full-size food stores. Mount
// a proportionally smaller copy on the west end of the south restaurant bank.
// Its footprint follows that real wall instead of floating across the room.
export const historyWallStop={
 id:'galleria-history',name:'Sherman Oaks Galleria history wall',level:2,
 p:[193.9,227.5],target:[201,227.5],pitch:.14,fov:95,
 eraOverrides:{photo:{p:[176,138],target:[186.75,138],fov:78}}
};
export const historyEvents=[
 {date:'October 1980',lines:['The Galleria opened at Ventura and','Sepulveda. Charles Kober & Associates','designed its three-level, skylit atrium.']},
 {date:'1982',lines:['The food court appeared in Fast Times at','Ridgemont High. Frank and Moon Zappa','sang about the Galleria in “Valley Girl.”']},
 {date:'1992',lines:['The enclosed mall began its first','major renovation. Plans called for','marble floors and seasonal flower boxes.']}
];


export function buildHistoryWall({base,panel,add,at,trim,variant}){
 const board=document.createElement('canvas');board.width=1536;board.height=512;
 const g=board.getContext('2d'),{interiorGreen:green,orange,paper}=galleriaBrandColors;
 const w=board.width;g.fillStyle=green;g.fillRect(0,0,w,287);
 g.fillStyle=orange;paintGalleriaHeritageMark(g,78,37,210);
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
 const face=new T.PlaneGeometry(6.45,2.15),photoFace=new T.PlaneGeometry(4.20,1.40),y=base+1.99;
 const mat=new T.MeshBasicMaterial({map:texture,toneMapped:false});
 for(const era of ['brick','photo'])variant(era,()=>{
  const original=era==='brick';
  panel(original?[200.68,216.97]:[186.43,131.23],original?[200.68,238.03]:[186.43,144.77],y,original?2.20:1.45,.07,trim);
  add(original?face:photoFace,mat,at(original?[200.54,227.5]:[186.29,138],y),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-Math.PI/2));
 });
 face.dispose();photoFace.dispose();
}
