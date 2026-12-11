import * as T from './vendor/three.module.min.js';
import {addVehicleBadges} from './vehicle-badges.mjs';

// Small, static film tributes. Local -Z is the front bumper; the origin is at
// ground level. Colored body parts are baked into one mesh. Original badges
// and plates use one separate static mesh sharing the small vehicle atlas.
export function metalwork(material){
 const positions=[],colors=[],swatches=new Map();
 const up=new T.Vector3(0,1,0);
 function tri(a,b,c,ink){
  if(!swatches.has(ink)){const col=new T.Color(ink);swatches.set(ink,[col.r,col.g,col.b].map(v=>Math.round(v*255)))}
  const rgb=swatches.get(ink);
  for(const p of [a,b,c]){positions.push(...p);colors.push(...rgb)}
 }
 function quad(a,b,c,d,ink){tri(a,b,c,ink);tri(a,c,d,ink)}
 function box(x,y,z,w,h,l,ink){
  const a=x-w/2,b=x+w/2,lo=y-h/2,hi=y+h/2,n=z-l/2,s=z+l/2;
  quad([a,lo,n],[a,hi,n],[b,hi,n],[b,lo,n],ink);
  quad([b,lo,s],[b,hi,s],[a,hi,s],[a,lo,s],ink);
  quad([a,lo,s],[a,hi,s],[a,hi,n],[a,lo,n],ink);
  quad([b,lo,n],[b,hi,n],[b,hi,s],[b,lo,s],ink);
  quad([a,hi,n],[a,hi,s],[b,hi,s],[b,hi,n],ink);
  quad([a,lo,s],[a,lo,n],[b,lo,n],[b,lo,s],ink);
 }
 function polygon(points,ink,normal){
  const axis=new T.Vector3().fromArray(normal),u=Math.abs(axis.x)>.5?new T.Vector3(0,0,1):new T.Vector3(1,0,0);
  const v=axis.clone().cross(u),vectors=points.map(p=>new T.Vector3().fromArray(p));
  const flat=vectors.map(p=>new T.Vector2(p.dot(u),p.dot(v)));
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(flat,[])){
   const cross=vectors[b].clone().sub(vectors[a]).cross(vectors[c].clone().sub(vectors[a]));
   if(cross.dot(axis)<0)tri(points[a],points[c],points[b],ink);else tri(points[a],points[b],points[c],ink);
  }
 }
 function rod(a,b,r,ink,sides=8,endRadius=r){
  const start=new T.Vector3().fromArray(a),end=new T.Vector3().fromArray(b),axis=end.clone().sub(start).normalize();
  const u=axis.clone().cross(Math.abs(axis.y)<.85?up:new T.Vector3(1,0,0)).normalize(),v=axis.clone().cross(u);
  const rim=(p,r,i)=>p.clone().addScaledVector(u,Math.cos(i*2*Math.PI/sides)*r).addScaledVector(v,Math.sin(i*2*Math.PI/sides)*r).toArray();
  for(let i=0;i<sides;i++){
   const aa=rim(start,r,i),ab=rim(start,r,i+1),ba=rim(end,endRadius,i),bb=rim(end,endRadius,i+1);
   quad(aa,ab,bb,ba,ink);tri(a,ab,aa,ink);tri(b,ba,bb,ink);
  }
 }
 function line(path,r,ink,sides=6){for(let i=1;i<path.length;i++)rod(path[i-1],path[i],r,ink,sides)}
 function side(side,points,ink,x=1.035){polygon(points.map(([z,y])=>[side*x,y,z]),ink,[side,0,0])}
 function disk(center,normal,r,ink,n=20){
  const axis=new T.Vector3().fromArray(normal),u=axis.clone().cross(Math.abs(axis.y)<.85?up:new T.Vector3(1,0,0)).normalize(),v=axis.clone().cross(u);
  const p=new T.Vector3().fromArray(center);
  polygon(Array.from({length:n},(_,i)=>p.clone().addScaledVector(u,Math.cos(i*2*Math.PI/n)*r).addScaledVector(v,Math.sin(i*2*Math.PI/n)*r).toArray()),ink,normal);
 }
 function finish(root){
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true));geometry.computeVertexNormals();geometry.computeBoundingBox();geometry.computeBoundingSphere();
  const mesh=new T.Mesh(geometry,material);mesh.name=root.name+' body and equipment';root.add(mesh);
  root.userData.stats={meshes:1,triangles:positions.length/9,geometryBytes:Object.values(geometry.attributes).reduce((n,a)=>n+a.array.byteLength,0),textures:0};
  return root;
 }
 return {tri,quad,box,polygon,rod,line,side,disk,finish};
}

const glyphs={
 A:['010','101','111','101','101'],C:['111','100','100','100','111'],E:['111','100','110','100','111'],
 G:['111','100','101','101','111'],M:['101','111','111','101','101'],O:['111','101','101','101','111'],
 T:['111','010','010','010','010'],'1':['010','110','010','010','111'],'-':['000','000','111','000','000']
};
function plate(b,text,z,y,width,front,background=0xf2e4c3,ink=0x263653){
 b.box(0,y,z,width+.04,.20,.035,0xadb7bb);b.box(0,y,z+(front?-.023:.023),width,.17,.012,background);
 const step=width/(text.length*4+1),pixel=step*.82,h=.022;
 for(const [letter,ch] of [...text].entries())for(const [row,pattern] of (glyphs[ch]||glyphs['-']).entries())for(let col=0;col<3;col++)if(pattern[col]==='1'){
  const x=-width/2+step*(letter*4+col+1),top=y+.062-row*h,zz=z+(front?-.031:.031);
  const direction=front?-1:1;
  b.polygon([[direction*x,top,zz],[direction*(x+pixel),top,zz],[direction*(x+pixel),top-h*.82,zz],[direction*x,top-h*.82,zz]],ink,[0,0,front?-1:1]);
 }
}

export function wheels(b,{halfTrack,front,rear,radius,whitewall=false,hub=0xbcc2c5}){
 for(const side of [-1,1])for(const z of [front,rear]){
  const cy=radius,outer=halfTrack+.115,inner=halfTrack-.115;
  b.rod([side*inner,cy,z],[side*outer,cy,z],radius,0x191f23,20);
  if(whitewall)b.disk([side*(outer+.003),cy,z],[side,0,0],radius*.83,0xe3e3d9);
  b.disk([side*(outer+.006),cy,z],[side,0,0],radius*(whitewall?.66:.72),0x30363a);
  b.disk([side*(outer+.009),cy,z],[side,0,0],radius*.54,hub);
  for(let j=0;j<14;j++){
   const angle=j*Math.PI/7,rr=radius*.42,a=[z+Math.cos(angle)*rr,cy+Math.sin(angle)*rr],q=angle+.19;
   b.side(side,[[z,cy],[a[0],a[1]],[z+Math.cos(q)*rr,cy+Math.sin(q)*rr]],whitewall?0x778b91:0x24282c,outer+.012);
  }
  b.disk([side*(outer+.015),cy,z],[side,0,0],radius*.20,whitewall?0xd8dcda:hub);
 }
}

function ghostBadge(b,sign,z,y,size=1,rear=false){
 const x=1.048,red=0xd5232e,white=0xf8f6e9,black=0x20282c;
 const normal=rear?[0,0,1]:[sign,0,0];
 const point=(u,v,offset)=>rear?[u*size,y+v*size,z+offset]:[sign*(x+offset),y+v*size,z+u*size];
 const face=(points,color,offset)=>b.polygon(points.map(([u,v])=>point(u,v,offset)),color,normal);
 const circle=(r,color,offset)=>b.disk(point(0,0,offset),normal,r*size,color,28);
 circle(.325,black,0);circle(.304,red,.002);circle(.226,white,.004);
 // A simple raised-arms ghost silhouette, then the diagonal prohibition bar.
 const outline=[[-.13,-.21],[-.18,-.10],[-.29,-.06],[-.32,.01],[-.27,.04],[-.19,.02],[-.14,.08],[-.11,.18],
  [-.04,.235],[.05,.23],[.13,.17],[.16,.07],[.22,.04],[.30,.10],[.33,.05],[.27,-.04],[.18,-.05],[.15,-.18],[.05,-.14],[.00,-.23],[-.065,-.16]];
 face(outline,black,.007);
 face(outline.map(([u,v])=>[u*.88,v*.88]),white,.009);
 for(const u of [-.051,.047])b.disk(point(u,.085,.012),normal,.019*size,black,10);
 face([[-.26,.205],[-.205,.26],[.26,-.205],[.205,-.26]],red,.015);
}

function ecto(b,badges=b){
 const white=0xeeeae1,chrome=0xb8c5c9,dark=0x263339,black=0x19232a,red=0xc52632,glass=0x567a8a,blue=0x2a8ec9;
 // The stretched ambulance body has real cut-ups around the four whitewalls.
 const rows=[[-3.16,.43,1.03,.95],[-2.82,.38,1.08,1.015],[-2.45,.34,1.12,1.025],
  [-2.32,.57,1.12,1.025],[-2.16,.78,1.12,1.035],[-1.94,.82,1.13,1.035],[-1.72,.76,1.13,1.035],[-1.55,.53,1.13,1.035],
  [-1.48,.33,1.13,1.035],[1.41,.33,1.14,1.035],[1.49,.54,1.14,1.035],[1.66,.77,1.14,1.035],
  [1.92,.82,1.14,1.035],[2.17,.76,1.15,1.035],[2.34,.54,1.17,1.03],[2.42,.34,1.18,1.02],[3.12,.44,1.12,.99]];
 const rings=rows.map(([z,base,top,w])=>[[-w+.09,base,z],[w-.09,base,z],[w,base+.04,z],[w,top-.10,z],[w-.055,top,z],[-w+.055,top,z],[-w,top-.10,z],[-w,base+.04,z]]);
 for(let row=1;row<rings.length;row++)for(let i=0;i<8;i++){const j=(i+1)%8;b.quad(rings[row-1][i],rings[row-1][j],rings[row][j],rings[row][i],i===0?black:white)}
 b.polygon(rings[0],white,[0,0,-1]);b.polygon(rings.at(-1),white,[0,0,1]);
 const lowerN=-1.72,topN=-1.22,lowerS=2.80,topS=2.61,sill=1.12,roof=1.97;
 b.quad([-.97,sill,lowerN],[-.88,roof,topN],[.88,roof,topN],[.97,sill,lowerN],white);
 b.quad([.97,sill,lowerS],[.88,roof,topS],[-.88,roof,topS],[-.97,sill,lowerS],white);
 b.quad([-.88,roof,topN],[-.88,roof,topS],[.88,roof,topS],[.88,roof,topN],white);
 for(const side of [-1,1]){
  b.polygon([[side*.97,sill,lowerN],[side*.88,roof,topN],[side*.88,roof,topS],[side*.97,sill,lowerS]],white,[side,0,0]);
  const pane=(z0,z1,y0=1.245,y1=1.86)=>b.side(side,[[z0,y0],[z0+.07,y1],[z1-.04,y1],[z1,y0]],glass,.984);
  pane(-1.53,-.27);pane(-.14,1.09);pane(1.22,2.62);
  for(const [z0,z1] of [[-1.53,-.27],[-.14,1.09],[1.22,2.62]]){
   b.line([[side*.989,1.22,z0],[side*.989,1.22,z1]],.016,chrome);
   b.line([[side*.99,1.87,z0+.07],[side*.99,1.87,z1-.04]],.014,chrome);
  }
  for(const z of [-1.56,-.21,1.15,2.67])b.line([[side*.991,1.18,z],[side*.991,1.91,z+.01]],.018,white);
  b.box(side*1.039,.95,-.38,.025,.042,.20,chrome);
  b.box(side*1.035,.94,1.0,.025,.042,.18,chrome);
  // The door emblem occupies this strip; brightwork stops at its edges.
  for(const [from,to] of [[-1.43,-1.19],[-.45,2.75]])b.line([[side*1.043,.87,from],[side*1.043,.87,to]],.014,chrome);
  b.line([[side*.995,1.11,-2.9],[side*1.041,1.115,1.45],[side*1.025,1.14,3.08]],.022,red);
  b.line([[side*1.041,.40,-1.46],[side*1.041,.40,1.43]],.026,chrome);
  // The Cadillac's rising rear fins and paired bullet tail lamps.
  b.side(side,[[1.55,1.10],[2.19,1.25],[3.11,1.68],[3.14,1.06]],red,1.036);
  b.line([[side*1.039,1.12,1.55],[side*1.039,1.27,2.19],[side*1.039,1.68,3.11]],.024,chrome);
  for(const y of [1.24,1.48])b.rod([side*.91,y,3.09],[side*.91,y,3.20],.072,red,12,.047);
  b.box(side*1.09,1.14,-1.40,.12,.12,.18,chrome);
  ghostBadge(badges,side,-.82,.80,.94);
 }
 b.polygon([[-.87,1.23,-1.67],[-.81,1.85,-1.305],[.81,1.85,-1.305],[.87,1.23,-1.67]],glass,[0,.4,-1]);
 b.line([[0,1.23,-1.684],[0,1.85,-1.319]],.012,chrome);
 b.polygon([[-.85,1.28,2.782],[.85,1.28,2.782],[.80,1.84,2.653],[-.80,1.84,2.653]],glass,[0,.15,1]);
 b.box(0,.73,-3.17,1.83,.37,.065,black);
 for(let j=0;j<14;j++)b.box(-.79+j*.122,.73,-3.211,.022,.31,.015,chrome);
 for(let j=0;j<4;j++)b.box(0,.60+j*.088,-3.223,1.72,.013,.015,chrome);
 for(const side of [-1,1])for(const x of [.54,.81]){
  b.rod([side*x,.98,-3.18],[side*x,.98,-3.245],.118,chrome,16);
  b.disk([side*x,.98,-3.251],[0,0,-1],.093,0xfff0cf,16);
 }
 b.box(0,.43,-3.18,1.99,.15,.18,chrome);b.box(0,.44,3.13,2.02,.14,.16,chrome);
 for(const side of [-1,1])b.box(side*.62,.40,-3.245,.17,.26,.10,chrome);
 // Original Ecto plates are yellow; the rear plate sits below the hatch logo.
 plate(b,'ECTO-1',-3.286,.63,.45,true,0xf2cd35);plate(b,'ECTO-1',3.222,.48,.45,false,0xf2cd35);
 ghostBadge(badges,1,3.13,.87,.48/.65,true);
 wheels(b,{halfTrack:.953,front:-1.94,rear:1.92,radius:.39,whitewall:true});
 // Rack, rails, blue beacons, drums and hoses read at a distance without lights.
 for(const x of [-.76,.76]){
  b.line([[x,2.08,-1.10],[x,2.08,2.48]],.035,dark);
  for(const z of [-.95,.68,2.31])b.rod([x,1.97,z],[x,2.12,z],.031,chrome);
 }
 for(const z of [-1.10,-.55,.0,.55,1.10,1.65,2.25,2.48])b.rod([-.76,2.09,z],[.76,2.09,z],.025,dark);
 b.box(-.04,2.30,.12,1.05,.39,1.23,0xb7b49b);
 for(let i=0;i<7;i++)b.box(-.04,2.51,-.34+i*.145,.86,.019,.042,dark);
 b.box(.42,2.37,.98,.39,.53,.62,0x568c83);
 b.rod([-.33,2.50,.74],[-.33,2.50,1.83],.22,0xc0c6bf,12);
 for(const z of [.78,1.77])b.rod([-.33,2.50,z-.025],[-.33,2.50,z+.025],.245,chrome,12);
 b.rod([.43,2.12,1.98],[.43,2.78,1.98],.20,red,12);
 b.rod([.43,2.78,1.98],[.43,2.83,1.98],.13,chrome,12);
 for(const z of [-.88,2.29])for(const x of [-.63,.63]){
  b.box(x,2.14,z,.37,.065,.37,chrome);b.rod([x,2.18,z],[x,2.43,z],.142,blue,12,.12);
  b.disk([x,2.438,z],[0,1,0],.12,0x68c2e2,12);
 }
 b.line([[.67,2.3,-.40],[.84,2.34,-.15],[.81,2.56,.48],[.67,2.51,1.15]],.045,0xe2bc56,8);
 b.line([[-.68,2.31,-.40],[-.77,2.54,.20],[-.76,2.43,1.78],[-.63,2.50,2.04]],.033,0x5f737f);
 b.rod([.12,2.50,-.33],[.12,3.04,-.21],.017,dark,6);
 b.rod([-.55,2.13,2.0],[-.55,2.78,2.04],.016,chrome,6);
 for(const z of [1.61,1.99])b.line([[-1.066,.61,z],[-1.066,1.91,z],[-.82,2.13,z]],.023,chrome);
 for(let y=.65;y<2.02;y+=.19)b.rod([-1.079,y,1.61],[-1.079,y,1.99],.019,chrome);
}

function van(b){
 const black=0x1c242a,upper=0x4a5054,red=0xc62b36,chrome=0x9fa9ac,glass=0x436573,trim=0x303c43;
 const rows=[[-2.48,.39,1.09,1.01],[-2.14,.35,1.18,1.035],[-1.98,.62,1.19,1.035],[-1.77,.81,1.19,1.035],
  [-1.55,.83,1.19,1.035],[-1.30,.76,1.19,1.035],[-1.14,.52,1.19,1.035],[-1.08,.34,1.19,1.035],
  [1.05,.34,1.19,1.035],[1.10,.55,1.19,1.035],[1.32,.79,1.19,1.035],[1.55,.83,1.19,1.035],
  [1.78,.76,1.19,1.035],[1.97,.52,1.19,1.035],[2.04,.35,1.19,1.035],[2.46,.39,1.19,1.01]];
 const rings=rows.map(([z,lo,hi,w])=>[[-w+.04,lo,z],[w-.04,lo,z],[w,lo+.04,z],[w,hi,z],[-w,hi,z],[-w,lo+.04,z]]);
 for(let k=1;k<rings.length;k++)for(let i=0;i<6;i++){const j=(i+1)%6;b.quad(rings[k-1][i],rings[k-1][j],rings[k][j],rings[k][i],black)}
 b.polygon(rings[0],black,[0,0,-1]);b.polygon(rings.at(-1),black,[0,0,1]);
 // Flat cargo roof and short sloping cab are separate from the low bonnet.
 const nose=-1.82,roofN=-1.29,back=2.42,y0=1.13,y1=2.15;
 b.quad([-.99,y0,nose],[-.93,y1,roofN],[.93,y1,roofN],[.99,y0,nose],upper);
 b.quad([-.93,y1,roofN],[-.93,y1,back],[.93,y1,back],[.93,y1,roofN],upper);
 b.quad([1.015,y0,back],[.93,y1,back],[-.93,y1,back],[-1.015,y0,back],upper);
 for(const side of [-1,1]){
  b.polygon([[side*1.015,y0,nose],[side*.93,y1,roofN],[side*.93,y1,back],[side*1.015,y0,back]],upper,[side,0,0]);
  // Driver's window, small rear cargo window, and door seams.
  b.side(side,[[-1.67,1.28],[-1.20,2.01],[-.36,2.01],[-.36,1.28]],glass,1.022);
  b.side(side,[[1.10,1.45],[1.10,1.97],[2.18,1.97],[2.18,1.45]],black,1.024);
  b.side(side,[[1.17,1.52],[1.17,1.91],[2.11,1.91],[2.11,1.52]],glass,1.027);
  for(const z of [-.28,.96])b.line([[side*1.043,.45,z],[side*1.043,1.19,z],[side*1.026,2.04,z]],.008,black);
  b.box(side*1.049,1.12,-.41,.02,.047,.18,chrome);b.box(side*1.049,1.12,.82,.02,.047,.18,chrome);
  // Iconic stripe: low at the nose, sweeping up to the rear roof.
  b.side(side,[[-2.45,.99],[-2.45,1.13],[.53,1.13],[1.60,2.14],[2.43,2.14],[2.43,1.99],[1.68,1.99],[.61,.99]],red,1.052);
  b.line([[side*1.053,.39,-1.06],[side*1.053,.39,1.03]],.026,trim);
  b.rod([side*1.02,1.34,-1.53],[side*1.14,1.40,-1.53],.025,chrome);
  b.box(side*1.16,1.42,-1.53,.10,.22,.16,black);
  // Side exhausts are short, static brightwork under the rear quarters.
  for(const z of [.56,.74])b.rod([side*.98,.22,z],[side*1.11,.22,z],.036,chrome);
 }
 b.polygon([[-.86,1.28,-1.77],[-.84,2.02,-1.375],[.84,2.02,-1.375],[.86,1.28,-1.77]],glass,[0,.4,-1]);
 b.line([[0,1.28,-1.787],[0,2.02,-1.392]],.018,black);
 for(const side of [-1,1])b.polygon([[side*.08,1.46,2.434],[side*.82,1.46,2.434],[side*.81,2.02,2.434],[side*.08,2.02,2.434]],glass,[0,0,1]);
 b.line([[0,.49,2.469],[0,2.12,2.442]],.011,black);
 b.box(0,.80,-2.498,1.11,.37,.035,trim);
 for(let j=0;j<4;j++)b.box(0,.67+j*.085,-2.52,1.02,.018,.02,chrome);
 // The period red GMC letters sit on a small grille mounting field.
 b.box(0,.845,-2.537,.43,.155,.018,black);
 for(const side of [-1,1]){
  b.box(side*.78,.86,-2.50,.40,.30,.04,chrome);
  for(const y of [.78,.94])b.box(side*.78,y,-2.532,.31,.115,.018,0xf2e4c6);
  b.box(side*.82,.58,-2.535,.22,.055,.02,0xdd943a);
  b.box(side*.87,.86,2.486,.14,.43,.027,red);
  b.box(side*.87,.77,2.503,.12,.07,.012,0xd4d5c7);
 }
 b.box(0,.39,-2.53,2.08,.20,.16,black);b.box(0,.40,2.49,2.10,.16,.15,black);
 // A padded front brush guard and a low rear roof spoiler complete the van.
 for(const side of [-1,1])b.line([[side*.59,.42,-2.64],[side*.59,1.12,-2.64]],.043,black,8);
 b.rod([-.63,.57,-2.65],[.63,.57,-2.65],.045,black,8);
 b.rod([-.63,1.10,-2.65],[.63,1.10,-2.65],.041,black,8);
 for(const x of [-.73,.73])b.box(x,2.22,2.18,.085,.18,.14,black);
 b.box(0,2.33,2.25,2.09,.085,.46,black);b.box(0,2.367,2.39,2.10,.02,.11,red);
 b.rod([-.70,2.15,-.42],[-.70,2.54,-.35],.010,black,6);
 wheels(b,{halfTrack:.985,front:-1.55,rear:1.55,radius:.39,hub:red});
 // Original production and licensed-model references show S967238 plates,
 // not an A-TEAM vanity legend. Source pixels supply the actual lettering.
 b.box(0,.39,-2.625,.50,.25,.020,chrome);b.box(0,.39,-2.637,.46,.23,.008,0x172c47);
 b.box(0,.77,2.591,.50,.25,.035,chrome);b.box(0,.77,2.614,.46,.23,.012,0x172c47);
}

export function createMovieVehicle(profile,material){
 if(profile!=='Ecto-1'&&profile!=='A-Team van')throw new RangeError('Unknown movie vehicle: '+profile);
 const root=new T.Group();root.name=profile;root.rotation.order='YXZ';
 const builder=metalwork(material);
 if(profile==='Ecto-1'){
  const fallback=new T.Group(),badges=metalwork(material);
  ecto(builder,badges);builder.finish(root);badges.finish(fallback);
  addVehicleBadges(root,[
   ...[-1,1].map(side=>({badge:'ghostbusters',part:side<0?'driver door':'passenger door',position:[side*1.070,.80,-.82],normal:[side,0,0],maxWidth:.70,maxHeight:.67})),
   {badge:'ghostbusters',part:'rear hatch',position:[0,.87,3.149],normal:[0,0,1],maxWidth:.50,maxHeight:.48}
  ],fallback);
  return root;
 }
 van(builder);builder.finish(root);
 addVehicleBadges(root,[
  {badge:'gmc',part:'front grille GMC',position:[0,.845,-2.551],normal:[0,0,-1],maxWidth:.39,maxHeight:.13},
  {badge:'ateam-plate',part:'front plate',position:[0,.39,-2.643],normal:[0,0,-1],maxWidth:.46,maxHeight:.23},
  {badge:'ateam-plate',part:'rear plate',position:[0,.77,2.633],normal:[0,0,1],maxWidth:.46,maxHeight:.23}
 ]);
 return root;
}
