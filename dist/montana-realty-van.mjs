import * as T from './vendor/three.module.min.js';
import {metalwork,wheels} from './movie-vehicles.mjs';

const letters={
 A:['01110','10001','10001','11111','10001','10001','10001'],
 C:['01111','10000','10000','10000','10000','10000','01111'],
 E:['11111','10000','10000','11110','10000','10000','11111'],
 L:['10000','10000','10000','10000','10000','10000','11111'],
 M:['10001','11011','10101','10101','10001','10001','10001'],
 N:['10001','11001','10101','10011','10001','10001','10001'],
 O:['01110','10001','10001','10001','10001','10001','01110'],
 R:['11110','10001','10001','11110','10100','10010','10001'],
 T:['11111','00100','00100','00100','00100','00100','00100'],
 Y:['10001','10001','01010','00100','00100','00100','00100'],
 '.':['00000','00000','00000','00000','00000','00110','00110']
};
function sideText(b,side,text,z,y,width,height,color,x=1.048){
 const sx=width/(text.length*6-1),sy=height/7;
 for(const [i,ch] of [...text].entries()){
  const rows=letters[ch];if(!rows)continue;
  for(let row=0;row<7;row++)for(let col=0;col<5;col++)if(rows[row][col]==='1'){
   const left=-width/2+(i*6+col)*sx,right=left+sx*.91,top=y+height/2-row*sy,bottom=top-sy*.92;
   b.side(side,[[z-side*left,bottom],[z-side*right,bottom],[z-side*right,top],[z-side*left,top]],color,x);
  }
 }
}
function fallbackBadge(b,side){
 const z=.88,y=1.52;
 const oval=(rx,ry,ink,x)=>b.side(side,Array.from({length:48},(_,i)=>{
  const a=i*Math.PI/24;return [z-side*Math.cos(a)*rx,y+Math.sin(a)*ry];
 }),ink,x);
 oval(.92,.50,0xc7212b,1.041);oval(.90,.48,0xfffdf5,1.043);
 const half=Array.from({length:25},(_,i)=>{const a=Math.PI*.5+i*Math.PI/24;return[z-side*Math.cos(a)*.895,y+Math.sin(a)*.477]});
 b.side(side,half,0x181b1c,1.044);
 sideText(b,side,'MONTANA',z,y+.15,1.43,.23,0xcf202a,1.046);
 sideText(b,side,'REALTY',z,y-.18,1.15,.22,0xcf202a,1.046);
}

// Compact 1980s cargo van. The body reuses the fleet's colored material; only
// the two photographic side badges share a small additional image texture.
export function createMontanaRealtyVan(material){
 const root=new T.Group();root.name='Montana Realty Co. van';root.rotation.order='YXZ';
 const canImage=typeof document!=='undefined'&&typeof document.createElementNS==='function';
 const b=metalwork(material),white=0xf1eee3,cream=0xe7e3d7,red=0xb62731,dark=0x27343a,
  glass=0x537584,bright=0x9dafb4,chrome=0xb9c3c6;
 const rows=[[-2.51,.40,1.06,.99],[-2.10,.34,1.14,1.03],[-1.97,.57,1.17,1.035],[-1.77,.76,1.18,1.035],
  [-1.55,.79,1.18,1.035],[-1.32,.73,1.18,1.035],[-1.14,.49,1.18,1.035],[-1.07,.33,1.18,1.035],
  [1.04,.33,1.18,1.035],[1.12,.55,1.18,1.035],[1.32,.75,1.18,1.035],[1.55,.79,1.18,1.035],
  [1.77,.72,1.18,1.035],[1.98,.49,1.18,1.035],[2.06,.35,1.18,1.03],[2.47,.41,1.17,1.01]];
 const rings=rows.map(([z,lo,hi,w])=>[[-w+.04,lo,z],[w-.04,lo,z],[w,lo+.04,z],[w,hi,z],[-w,hi,z],[-w,lo+.04,z]]);
 for(let k=1;k<rings.length;k++)for(let i=0;i<6;i++){
  const j=(i+1)%6;b.quad(rings[k-1][i],rings[k-1][j],rings[k][j],rings[k][i],i===0?dark:white);
 }
 b.polygon(rings[0],white,[0,0,-1]);b.polygon(rings.at(-1),white,[0,0,1]);
 const nose=-1.82,roofN=-1.24,back=2.43,sill=1.13,roof=2.20;
 b.quad([-.99,sill,nose],[-.96,roof,roofN],[.96,roof,roofN],[.99,sill,nose],cream);
 b.quad([-.96,roof,roofN],[-.96,roof,back],[.96,roof,back],[.96,roof,roofN],white);
 b.polygon([[-1.01,sill,back],[1.01,sill,back],[.96,roof,back],[-.96,roof,back]],white,[0,0,1]);
 for(const side of [-1,1]){
  b.polygon([[side*.99,sill,nose],[side*.96,roof,roofN],[side*.96,roof,back],[side*1.01,sill,back]],white,[side,0,0]);
  b.side(side,[[-1.71,1.27],[-1.17,2.04],[-.49,2.04],[-.49,1.27]],glass,1.037);
  b.side(side,[[-1.63,1.30],[-1.18,1.96],[-1.09,1.96],[-1.54,1.30]],bright,1.039);
  b.line([[side*1.041,1.21,-.43],[side*1.041,.49,-.43]],.008,dark,4);
  b.box(side*1.046,1.12,-.66,.020,.042,.21,chrome);
  b.box(side*1.048,1.10,1.95,.023,.042,.19,chrome);
  b.line([[side*1.043,.92,-2.30],[side*1.044,.92,2.43]],.018,red,5);
  b.line([[side*1.043,.43,-1.06],[side*1.043,.43,1.05]],.022,dark,5);
  b.line([[side*1.031,2.14,-1.20],[side*1.031,2.14,2.42]],.018,chrome,5);
  b.rod([side*1.026,1.29,-1.38],[side*1.123,1.30,-1.40],.022,chrome,6);
  b.box(side*1.134,1.34,-1.40,.12,.23,.22,dark);
  b.box(side*1.198,1.34,-1.40,.006,.17,.16,bright);
  if(!canImage)fallbackBadge(b,side);
  sideText(b,side,'MONTANA REALTY CO.',.88,.843,2.35,.145,red,1.052);
 }
 b.polygon([[-.88,1.27,-1.79],[-.85,2.05,-1.32],[.85,2.05,-1.32],[.88,1.27,-1.79]],glass,[0,.4,-1]);
 b.line([[0,1.28,-1.804],[0,2.05,-1.335]],.013,dark,6);
 for(const x of [-.66,.14])b.line([[x,1.28,-1.813],[x+.47,1.30,-1.800]],.010,dark,5);
 b.line([[0,.46,2.48],[0,2.17,2.44]],.010,dark,5);
 for(const side of [-1,1]){
  b.polygon([[side*.08,1.48,2.437],[side*.82,1.48,2.437],[side*.81,2.04,2.437],[side*.08,2.04,2.437]],glass,[0,0,1]);
  b.box(side*.86,.85,2.485,.15,.44,.028,red);b.box(side*.86,.72,2.501,.12,.075,.012,cream);
  b.box(side*.77,.83,-2.54,.40,.27,.040,chrome);b.box(side*.77,.84,-2.565,.31,.17,.015,0xffe3ac);
  b.box(side*.80,.58,-2.565,.22,.06,.020,0xe79b45);
 }
 b.box(0,.80,-2.54,1.08,.31,.035,dark);
 for(let j=0;j<4;j++)b.box(0,.685+j*.072,-2.564,1.01,.016,.018,chrome);
 b.box(0,.39,-2.59,2.11,.19,.16,chrome);b.box(0,.39,2.54,2.11,.17,.16,chrome);
 b.box(0,.66,2.583,.49,.22,.020,cream);
 b.box(0,.65,-2.674,.49,.21,.018,cream);
 wheels(b,{halfTrack:.985,front:-1.55,rear:1.55,radius:.365,hub:chrome});
 b.finish(root);
 // Keep the supplied reference file unchanged. Its white margin blends into
 // the white body panel, and each outward face has its own upright UVs.
 if(canImage){
  const signs=[],map=new T.TextureLoader().load(new URL('./vehicle-art/montana-realty.jpeg',import.meta.url).href,
   undefined,undefined,()=>signs.forEach(mesh=>{mesh.visible=false}));
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.name='Supplied Montana Realty Company oval';
  const badgeMat=new T.MeshStandardMaterial({map,color:0xffffff,roughness:.83,metalness:0,side:T.FrontSide});
  badgeMat.name='Montana Realty original image';
  const geometry=new T.PlaneGeometry(1.67,1.15);
  for(const side of [-1,1]){
   const badge=new T.Mesh(geometry,badgeMat);badge.position.set(side*1.056,1.52,.88);badge.rotation.y=side*Math.PI/2;
   badge.name='Montana Realty supplied badge '+(side<0?'driver':'passenger');signs.push(badge);root.add(badge);
  }
  root.userData.stats={...root.userData.stats,meshes:3,textures:1,triangles:root.userData.stats.triangles+4};
 }
 root.userData.montanaRealty=true;
 return root;
}
