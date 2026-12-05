import * as T from './vendor/three.module.min.js';
import {hayvenhurstEstate} from './hayvenhurst-estate-plan.mjs';

// An imagined, compact tribute display in the open courtyard gallery. These
// are original stylized replicas, not a claim about the estate's real contents.
// Album dates: https://www.michaeljackson.com/music/
// Fedora: https://nmaahc.si.edu/object/nmaahc_2009.42.2
// House: SurveyLA, Office of Historic Resources newsletter, October 2013.
// All objects are static and batched. One small atlas supplies every caption.
const M=.31;
const atlasSize=512;
export const hayvenhurstMemorabiliaRegions=Object.freeze({
 header:{x:0,y:0,w:512,h:72},
 jacket:{x:0,y:80,w:256,h:68},glove:{x:256,y:80,w:256,h:68},
 style:{x:0,y:152,w:256,h:68},replicas:{x:256,y:152,w:256,h:68},
 offTheWall:{x:0,y:230,w:170,h:80},thriller:{x:171,y:230,w:170,h:80},bad:{x:342,y:230,w:170,h:80},
 history:{x:0,y:320,w:512,h:192}
});

export function buildHayvenhurstMemorabilia({canvasMap,material,box,panel,beam,cylinder,add,at}){
 const {gallery}=hayvenhurstEstate;
 const {backX,centerZ}=gallery.display;
 const up=new T.Vector3(0,1,0),turn=new T.Quaternion().setFromAxisAngle(up,Math.PI/2);
 // Local u runs along the back wall; v projects east into the gallery. The
 // transformation keeps the thin display objects inside the shared plinth.
 const point=(u,v=0)=>[backX+v/M,centerZ-u/M];
 const localAt=(u,y,v=0)=>at(point(u,v),y);
 const red=material('Hayvenhurst memorabilia Thriller red',0xbd292f,{roughness:.62});
 const dark=material('Hayvenhurst memorabilia charcoal',0x191d22,{roughness:.7});
 const lining=material('Hayvenhurst memorabilia pale backing',0xe5dfcd,{roughness:.9});
 const white=material('Hayvenhurst memorabilia white glove',0xf2f1e5,{roughness:.45,metalness:.06});
 const silver=material('Hayvenhurst memorabilia silver sequins',0xa9c0c9,{roughness:.28,metalness:.65});
 const gold=material('Hayvenhurst memorabilia gold records',0xc6a355,{roughness:.38,metalness:.56});
 const wood=material('Hayvenhurst memorabilia walnut cases',0x45332b,{roughness:.77});
 const atlas=canvasMap(atlasSize,atlasSize,(g,W,H)=>{
  g.fillStyle='#14252a';g.fillRect(0,0,W,H);
  function tile(key,title,line){
   const r=hayvenhurstMemorabiliaRegions[key];
   g.fillStyle='#14252a';g.fillRect(r.x,r.y,r.w,r.h);
   g.strokeStyle='#cbb175';g.lineWidth=1.5;g.strokeRect(r.x+3,r.y+3,r.w-6,r.h-6);
   g.fillStyle='#fff3d6';g.textAlign='center';g.textBaseline='middle';
   g.font=key==='header'?'bold 34px Georgia':'bold 22px Arial';
   g.fillText(title,r.x+r.w/2,r.y+r.h*.34,r.w-16);
   g.font=key==='header'?'17px Arial':'15px Arial';
   g.fillStyle='#dfd0ad';g.fillText(line,r.x+r.w/2,r.y+r.h*.73,r.w-14);
  }
  tile('header','MICHAEL JACKSON','HAYVENHURST TRIBUTE DISPLAY');
  tile('jacket','THRILLER','Red-and-black jacket · 1983');
  tile('glove','THE WHITE GLOVE','Sequined stage style');
  tile('style','STAGE ICONS','Fedora · loafers · white socks');
  tile('replicas','A MUSICAL FAMILY','Stylized commemorative replicas');
  tile('offTheWall','OFF THE WALL','1979');tile('thriller','THRILLER','1982');tile('bad','BAD','1987');
  const r=hayvenhurstMemorabiliaRegions.history;
  g.fillStyle='#14252a';g.fillRect(r.x,r.y,r.w,r.h);
  g.strokeStyle='#cbb175';g.lineWidth=2;g.strokeRect(4,r.y+4,W-8,r.h-8);
  g.fillStyle='#fff3d6';g.textAlign='center';g.textBaseline='middle';g.font='bold 25px Georgia';
  g.fillText('THE JACKSON FAMILY',256,r.y+28,480);
  g.fillStyle='#e6d9b9';g.font='20px Arial';
  for(const [i,line] of [
   'An Encino home since 1971.',
   'Michael rebuilt the residence',
   'in Tudor style in the early 1980s.',
   'A musical family landmark in the Valley.'
  ].entries())g.fillText(line,256,r.y+63+i*25,480);
  g.font='14px Arial';g.fillStyle='#cbb175';g.fillText('Commemorative display · stylized replicas',256,r.y+174,480);
 });
 atlas.name='Hayvenhurst memorabilia shared caption atlas';
 const ink=new T.MeshBasicMaterial({map:atlas,side:T.FrontSide,toneMapped:false});
 ink.name='Hayvenhurst memorabilia captions';

 function localBox(u,y,v,w,h,d,mat){box(point(u,v),y,w,h,d,mat,Math.PI/2)}
 function localGeometry(g,mat,u,y,v,scale=new T.Vector3(1,1,1),rotation=turn){
  add(g,mat,localAt(u,y,v),rotation,scale);g.dispose();
 }
 function polygon(points,mat,u,y,v,depth=.045){
  const s=new T.Shape(points.map(p=>new T.Vector2(...p)));s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,steps:1,curveSegments:1});
  localGeometry(g,mat,u,y,v);
 }
 function artwork(a,b,y,height,key){
  const r=hayvenhurstMemorabiliaRegions[key],p=at(a,y),q=at(b,y),g=new T.PlaneGeometry(p.distanceTo(q),height);
  const uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(r.x+uv.getX(i)*r.w)/atlasSize,1-(r.y+(1-uv.getY(i))*r.h)/atlasSize);
  const rotation=new T.Quaternion().setFromAxisAngle(up,-Math.atan2(q.z-p.z,q.x-p.x));
  add(g,ink,p.add(q).multiplyScalar(.5),rotation);g.dispose();
 }
 function localArt(key,u,y,v,width,height){
  artwork(point(u-width/2,v),point(u+width/2,v),y,height,key);
 }
 function caseAt(u,label){
  localBox(u,1.49,.075,2.28,2.10,.10,wood);
  localBox(u,1.49,.135,2.12,1.94,.035,lining);
  for(const side of [-1,1])localBox(u+side*1.10,1.49,.16,.032,2.04,.028,gold);
  for(const y of [.47,2.51])localBox(u,y,.16,2.22,.032,.028,gold);
  // The case caption is fixed to its lower wooden band, never left floating.
  localBox(u,.65,.19,2.08,.38,.07,wood);
  localArt(label,u,.65,.23,2.01,.34);
 }
 // This visible plinth matches the pure plan's blocked first 0.75 metres.
 localBox(0,.075,.375,gallery.display.width,.15,.75,wood);
 localBox(0,2.93,.085,6.9,.58,.10,wood);
 localArt('header',0,2.93,.143,6.8,.55);
 for(const [u,label] of [[-2.6,'jacket'],[0,'glove'],[2.6,'style']])caseAt(u,label);

 // The bold V-shaped contrast, raised collar and sleeve cuffs make the red
 // jacket recognizable even when the visitor is still crossing the court.
 const jacket=[[-.31,.55],[-.16,.64],[.16,.64],[.31,.55],[.61,.41],[.86,-.15],[.67,-.28],[.46,.12],[.44,-.60],[-.44,-.60],[-.46,.12],[-.67,-.28],[-.86,-.15],[-.61,.41]];
 polygon(jacket,red,-2.6,1.57,.20,.11);
 polygon([[-.32,.55],[-.12,.60],[0,.25],[-.09,.17]],dark,-2.6,1.57,.315,.018);
 polygon([[.32,.55],[.12,.60],[0,.25],[.09,.17]],dark,-2.6,1.57,.315,.018);
 polygon([[-.47,.37],[-.40,.45],[0,-.02],[.40,.45],[.47,.37],[0,-.18]],dark,-2.6,1.57,.315,.018);
 polygon([[-.86,-.15],[-.67,-.28],[-.62,-.18],[-.81,-.05]],dark,-2.6,1.57,.315,.018);
 polygon([[.86,-.15],[.67,-.28],[.62,-.18],[.81,-.05]],dark,-2.6,1.57,.315,.018);
 localBox(-2.6,1.40,.35,.018,.92,.014,silver);
 localBox(-2.6,1.82,.37,.035,.065,.025,silver);
 localBox(-2.6,.99,.33,.85,.052,.016,dark);
 for(const side of [-1,1])localBox(-2.6+side*.29,1.23,.34,.18,.018,.018,dark);

 // A raised five-finger silhouette and fixed silver diamonds suggest sequins
 // without animation, particles, or alpha layers.
 const glove=[[-.18,-.28],[.18,-.28],[.20,-.04],[.40,.10],[.46,.28],[.39,.36],[.30,.29],[.22,.18],
  [.19,.55],[.15,.71],[.08,.70],[.06,.56],[.04,.25],[.02,.76],[-.05,.80],[-.12,.74],[-.12,.26],
  [-.17,.69],[-.24,.71],[-.30,.65],[-.26,.20],[-.31,.50],[-.38,.51],[-.42,.45],[-.35,.02],[-.30,-.13],[-.24,-.28]];
 polygon(glove,white,0,1.44,.25,.065);
 localBox(-.02,1.18,.30,.45,.17,.08,silver);
 for(const [x,y,r] of [[-.20,-.09,.028],[.03,-.08,.024],[-.10,.06,.028],[.11,.10,.022],[-.20,.24,.023],
  [-.07,.29,.026],[-.08,.48,.019],[-.07,.66,.021],[.13,.50,.021],[-.23,.53,.023],[-.34,.37,.018],
  [.32,.22,.023],[-.15,-.19,.020],[.11,-.20,.026],[-.26,.09,.021]]){
  polygon([[x-r,y],[x,y-r],[x+r,y],[x,y+r]],silver,0,1.44,.321,.008);
 }

 // A dark felt fedora, pale socks and rounded loafers form the third display.
 localBox(2.6,.91,.40,1.72,.075,.70,wood);
 localGeometry(new T.CylinderGeometry(.43,.43,.035,20),dark,2.6,1.98,.38,new T.Vector3(1.18,1,.82));
 localGeometry(new T.CylinderGeometry(.25,.30,.31,16),dark,2.6,2.14,.38,new T.Vector3(1.2,1,.72));
 localGeometry(new T.CylinderGeometry(.302,.307,.065,16),wood,2.6,2.033,.38,new T.Vector3(1.2,1,.72));
 localBox(2.6,2.298,.38,.045,.012,.25,wood);
 localBox(2.61,2.037,.601,.071,.055,.018,gold);
 for(const side of [-1,1]){
  const u=2.6+side*.25;
  localBox(u,1.02,.36,.29,.15,.47,dark);
  localGeometry(new T.SphereGeometry(.16,10,6),dark,u,1.03,.55,new T.Vector3(.92,.48,.89));
  localBox(u,.965,.40,.30,.045,.57,dark);
  localBox(u,1.117,.40,.24,.032,.065,wood);
  localGeometry(new T.CylinderGeometry(.085,.085,.31,12),white,u,1.255,.235);
  for(const y of [1.35,1.385])localGeometry(new T.CylinderGeometry(.087,.087,.016,12),silver,u,y,.235);
 }

 // Three small gold-record tributes hang on the side wall. They use the same
 // caption atlas as the larger sculptures and leave the gallery floor clear.
 const [gw,gn,ge,gs]=gallery.bounds,recordZ=gn+.20;
 const south=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2);
 for(const [i,key] of ['offTheWall','thriller','bad'].entries()){
  const x=gw+4.4+i*8.0;
  box([x,recordZ],1.62,1.74,2.18,.075,wood);
  box([x,recordZ+.15],1.62,1.58,2.02,.035,dark);
  const disc=new T.CylinderGeometry(.53,.53,.035,32);
  add(disc,gold,at([x,recordZ+.29],1.91),south);disc.dispose();
  const label=new T.CylinderGeometry(.17,.17,.043,24);
  add(label,dark,at([x,recordZ+.35],1.91),south);label.dispose();
  for(const radius of [.31,.40,.49]){
   const groove=new T.TorusGeometry(radius,.008,3,32);
   add(groove,wood,at([x,recordZ+.40],1.91));groove.dispose();
  }
  artwork([x-2.35,recordZ+.41],[x+2.35,recordZ+.41],.98,.69,key);
 }
 // Family context is easy to read from the open entrance; the wording does
 // not imply that these representative costumes are original estate objects.
 const historyX=gw+13.0,historyZ=gs-.20;
 panel([historyX-5.3,historyZ],[historyX+5.3,historyZ],1.66,1.31,.08,wood);
 artwork([historyX+5.1,historyZ-.15],[historyX-5.1,historyZ-.15],1.66,1.23,'history');
 return {atlas,displays:['Thriller jacket','White glove','Fedora and loafers','Off the Wall','Thriller','Bad']};
}
