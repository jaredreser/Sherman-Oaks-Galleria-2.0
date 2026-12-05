import * as T from './vendor/three.module.min.js';

// The two outdoor cabinet styles share working hardware. The open hood and every
// printed face point along local +Z. Dimensions are metres from the pedestal.
const keys=['1','2','3','4','5','6','7','8','9','✱','0','#'];
const letters=['','ABC','DEF','GHI','JKL','MNO','PRS','TUV','WXY','','OPER',''];
const keyX=i=>.016+(i%3)*.069;
const keyY=i=>1.49-Math.floor(i/3)*.069;
const keyW=.059,keyH=.055,keyFront=.148;

export function paintOutdoorKeys(g,w,h){
 const cw=w/3,ch=h/4;
 g.fillStyle='#f6f3e5';g.fillRect(0,0,w,h);
 g.textAlign='center';g.textBaseline='middle';g.fillStyle='#13222e';
 keys.forEach((key,i)=>{
  const x=(i%3+.5)*cw,y=Math.floor(i/3)*ch;
  g.font='bold '+Math.round(ch*.55)+'px Arial';g.fillText(key,x,y+ch*.39);
  g.font='bold '+Math.round(ch*.23)+'px Arial';g.fillText(letters[i],x,y+ch*.80);
 });
}

// Each legend sits on its own projecting button with a gap between neighbors.
// UVs address either the intersection atlas or the Robinson's dial texture.
export function outdoorKeyFaces(textureWidth,textureHeight,[left,top,width,height]){
 const positions=[],uv=[],indices=[];
 keys.forEach((_,i)=>{
  const x=keyX(i),y=keyY(i),a=keyW/2-.002,b=keyH/2-.002;
  const u=left+i%3*width/3,v=top+Math.floor(i/3)*height/4;
  const u0=(u+.5)/textureWidth,u1=(u+width/3-.5)/textureWidth;
  const v0=1-(v+height/4-.5)/textureHeight,v1=1-(v+.5)/textureHeight;
  positions.push(x-a,y-b,keyFront, x+a,y-b,keyFront, x+a,y+b,keyFront, x-a,y+b,keyFront);
  uv.push(u0,v0,u1,v0,u1,v1,u0,v1);
  indices.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3);
 });
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setIndex(indices);geo.computeVertexNormals();return geo;
}

export function buildOutdoorPhoneFixtures(p,{metal,dark,pages},face,placeKeys){
 // Bring the telephone forward of its back panel, within the hood's side rails.
 p.box(0,1.37,-.006,.45,.75,.15,dark);
 face('dial',0,1.37,.072,.43,.715);
 p.box(.060,1.357,.098,.299,.355,.045,dark);
 keys.forEach((_,i)=>p.box(keyX(i),keyY(i),.131,keyW,keyH,.029,metal));
 placeKeys();

 // In profile the earpiece and mouthpiece project farther than the curved grip.
 p.box(-.159,1.616,.115,.092,.048,.104,metal);
 const receiver=[[-.164,1.294,.153],[-.145,1.353,.193],[-.125,1.482,.193],[-.148,1.57,.148]];
 for(let i=1;i<receiver.length;i++)p.rod(receiver[i-1],receiver[i],.029,dark);
 p.ball(-.164,1.292,.163,.067,.055,.065,dark);
 p.ball(-.148,1.573,.158,.067,.055,.066,dark);
 const cord=[[-.164,1.265,.157],[-.18,1.09,.173],[-.155,1.008,.187],[-.101,.996,.183],[-.069,1.044,.162],[-.052,1.18,.103]];
 for(let i=1;i<cord.length;i++)p.rod(cord[i-1],cord[i],.012,metal);

 // A bound, upright directory in a metal cradle, with exposed page edges.
 p.box(.096,.883,.025,.338,.255,.078,dark);
 p.box(.098,.884,.077,.325,.244,.073,pages);
 for(const y of [.804,.832,.861,.89,.918,.948])p.box(.264,y,.077,.004,.003,.056,dark);
 p.box(.096,.885,.121,.342,.254,.014,dark);
 face('directory',.096,.885,.132,.327,.24);
 p.box(-.066,.885,.136,.014,.254,.012,metal);
 p.box(.096,.75,.107,.365,.027,.108,metal);
}
