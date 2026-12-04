// Painted department-store figures. One indexed, vertex-colored mesh for the whole display.
export function buildSanta(T){
 const positions=[], normals=[], colors=[], indices=[];
 const sphere=new T.SphereGeometry(1,12,8), detail=new T.SphereGeometry(1,8,5), cube=new T.BoxGeometry(1,1,1);
 const stock=new Map(), palette=new Map();
 const up=new T.Vector3(0,1,0), v=new T.Vector3(), normalMatrix=new T.Matrix3(), m=new T.Matrix4();
 const identity=new T.Quaternion();
 function paint(name){
  if(!palette.has(name))palette.set(name,new T.Color(name));
  return palette.get(name);
 }
 function stamp(geometry,color,center,scale,orientation=identity){
  const offset=positions.length/3,c=paint(color);
  m.compose(new T.Vector3(...center),orientation,new T.Vector3(...scale));
  normalMatrix.getNormalMatrix(m);
  for(let i=0;i<geometry.attributes.position.count;i++){
   v.fromBufferAttribute(geometry.attributes.position,i).applyMatrix4(m);
   positions.push(v.x,v.y,v.z);
   v.fromBufferAttribute(geometry.attributes.normal,i).applyNormalMatrix(normalMatrix);
   normals.push(v.x,v.y,v.z);colors.push(c.r,c.g,c.b);
  }
  for(const idx of geometry.index.array)indices.push(idx+offset);
 }
 function ell(color,p,s,tilt){
  stamp(Math.max(...s)<.15?detail:sphere,color,p,s,tilt?new T.Quaternion().setFromEuler(new T.Euler(...tilt)):identity);
 }
 function box(color,p,s){stamp(cube,color,p,s)}
 function cylinder(top,bottom){
  const key=[top,bottom].join('/');
  if(!stock.has(key))stock.set(key,new T.CylinderGeometry(top,bottom,1,10));
  return stock.get(key);
 }
 function stem(color,a,b,r1,r2=r1){
  const start=new T.Vector3(...a),end=new T.Vector3(...b);
  const delta=end.clone().sub(start);
  stamp(cylinder(r2,r1),color,start.add(end).multiplyScalar(.5).toArray(),[1,delta.length(),1],new T.Quaternion().setFromUnitVectors(up,delta.normalize()));
 }
 function turned(color,center,depth,profile){
  const g=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),18);
  stamp(g,color,center,[1,1,depth]);g.dispose();
 }
 const red='#aa2431',scarlet='#c33940',cream='#fff1d7',fur='#ead9b9',boot='#30292d',brass='#d39c42',skin='#eba781';
 const x=-.38,z=.06;
 // Rounded boots with cuffs and a belted coat finished in folded lapels.
 for(const sign of [-1,1]){
  const leg=x+sign*.155;
  ell(boot,[leg,.115,z+.08],[.145,.11,.235]);
  stem(boot,[leg,.12,z],[leg,.43,z-.015],.113,.12);
  stem('#49363a',[leg,.32,z],[leg,.40,z],.135,.135);
  ell(red,[leg,.46,z-.015],[.14,.18,.135]);
 }
 turned(red,[x,0,z],.83,[[.02,.42],[.31,.42],[.375,.49],[.39,.69],[.355,.92],[.28,1.13],[.25,1.23],[.13,1.28]]);
 turned(fur,[x,0,z],.84,[[.32,.415],[.385,.44],[.393,.485],[.377,.505]]);
 turned(boot,[x,0,z],.855,[[.386,.785],[.386,.81],[.369,.88],[.365,.89]]);
 box(brass,[x,.838,z+.322],[.116,.084,.034]);
 box(boot,[x,.838,z+.344],[.068,.044,.014]);
 for(const y of [.56,.66,1.00,1.10]){
  const depth=y<.7?.321:.269;
  ell(brass,[x,y,z+depth],[.019,.019,.014]);
 }
 // One mitten waves; the other rests against the front of the coat.
 stem(red,[x-.223,1.186,z],[x-.425,1.06,z+.02],.136,.114);
 ell(red,[x-.422,1.064,z+.035],[.115,.114,.118]);
 stem(scarlet,[x-.425,1.065,z+.035],[x-.533,1.32,z+.15],.108,.084);
 stem(cream,[x-.506,1.264,z+.125],[x-.552,1.352,z+.166],.103,.099);
 ell('#476348',[x-.57,1.417,z+.182],[.081,.123,.067],[.04,0,.22]);
 ell('#476348',[x-.51,1.39,z+.21],[.043,.062,.042]);
 stem(red,[x+.225,1.19,z],[x+.412,.97,z+.045],.133,.108);
 ell(red,[x+.4,.972,z+.062],[.116,.115,.108]);
 stem(scarlet,[x+.40,.97,z+.07],[x+.28,.874,z+.23],.11,.084);
 stem(cream,[x+.318,.905,z+.187],[x+.26,.867,z+.255],.103,.098);
 ell('#476348',[x+.224,.85,z+.283],[.103,.073,.065],[-.2,-.17,-.15]);
 // Face, carved beard and a soft stocking cap that tips to his right.
 ell(skin,[x,1.456,z+.022],[.212,.24,.194]);
 for(const sign of [-1,1]){
  ell(skin,[x+sign*.201,1.45,z+.026],[.045,.066,.035]);
  ell(fur,[x+sign*.158,1.383,z+.115],[.071,.105,.067]);
  ell('#df8b75',[x+sign*.112,1.437,z+.18],[.066,.043,.026]);
 }
 ell(fur,[x,1.281,z+.169],[.193,.178,.083]);
 for(const [dx,dy,rx,ry] of [[-.141,1.32,.072,.094],[-.082,1.274,.084,.11],[.014,1.256,.085,.134],[.101,1.286,.083,.104],[.158,1.332,.061,.079]]){
  ell(cream,[x+dx,dy,z+.184],[rx,ry,.072]);
 }
 ell('#8a4c44',[x,1.361,z+.249],[.056,.026,.019]);
 for(const sign of [-1,1]){
  ell(cream,[x+sign*.061,1.398,z+.232],[.078,.037,.048],[0,0,sign*.19]);
  ell('#432d32',[x+sign*.075,1.501,z+.201],[.02,.024,.015]);
  ell('#fff7e9',[x+sign*.075-.004,1.51,z+.215],[.006,.006,.003]);
  ell(cream,[x+sign*.077,1.539,z+.194],[.055,.015,.015],[0,0,sign*.09]);
 }
 ell(skin,[x,1.452,z+.225],[.057,.049,.058]);
 turned(scarlet,[x,0,z-.005],.96,[[.209,1.57],[.216,1.65],[.175,1.739],[.11,1.794],[.06,1.817]]);
 stem(scarlet,[x+.008,1.76,z-.014],[x+.151,1.822,z-.01],.093,.059);
 stem(scarlet,[x+.147,1.813,z-.013],[x+.248,1.732,z+.007],.064,.022);
 ell(cream,[x+.251,1.705,z+.012],[.063,.067,.062]);
 turned(cream,[x,0,z],.965,[[.204,1.56],[.225,1.58],[.223,1.625],[.207,1.642]]);
 // Linen toy sack: drawn neck, ribbon and a small bear peeking over the folds.
 const bx=-1.08,bz=-.045;
 ell('#874552',[bx,.365,bz],[.291,.36,.255],[-.06,0,-.12]);
 turned('#96515a',[bx-.03,0,bz],.88,[[.14,.46],[.147,.52],[.087,.59],[.129,.65],[.145,.70]]);
 stem(brass,[bx-.03,.563,bz],[bx-.03,.602,bz],.107,.095);
 stem(brass,[bx+.04,.59,bz+.061],[bx+.17,.425,bz+.163],.014,.01);
 ell('#ba875a',[bx-.056,.707,bz+.015],[.092,.092,.075]);
 for(const sign of [-1,1])ell('#996942',[bx-.058+sign*.066,.77,bz+.005],[.04,.039,.029]);
 ell('#e5bd84',[bx-.055,.685,bz+.08],[.046,.034,.021]);
 ell(boot,[bx-.055,.70,bz+.10],[.017,.011,.01]);
 for(const sign of [-1,1])ell(boot,[bx-.055+sign*.034,.731,bz+.079],[.009,.009,.008]);
 // A reindeer turns three-quarters toward Santa. Model coordinates follow its spine,
 // with the muzzle at the positive end and the far legs set into a second plane.
 const cx=.89,cz=-.11,angle=-.89,cos=Math.cos(angle),sin=Math.sin(angle);
 function point(u,y,w){return [cx+cos*u+sin*w,y,cz-sin*u+cos*w]}
 function deerEll(c,u,y,w,rx,ry,rz,tilt=0){
  const orientation=new T.Quaternion().setFromEuler(new T.Euler(0,angle,0))
   .multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),tilt));
  stamp(Math.max(rx,ry,rz)<.15?detail:sphere,c,point(u,y,w),[rx,ry,rz],orientation);
 }
 function limb(color,a,b,ra,rb=ra){stem(color,point(...a),point(...b),ra,rb)}
 const chest='#996b48',flank='#b07d50',hoof='#49382c',amber='#b69161';
 deerEll(flank,0,.79,0,.213,.253,.488,-.07);
 deerEll(chest,0,.848,.268,.202,.259,.241,.04);
 deerEll('#e2c69b',0,.945,.36,.135,.263,.127,.33);
 deerEll(chest,0,1.077,.391,.14,.276,.15,.37);
 deerEll('#f2e1c0',0,.944,.467,.077,.138,.042,.36);
 deerEll('#dfbf8c',0,.917,-.482,.073,.112,.079,-.7);
 for(const s of [-1,1]){
  for(const front of [false,true]){
   const u=s*(front?.124:.136),off=s*.047;
   const w=(front?.286:-.279)+off,knee=w+(front?-.019:.08),ankle=w+(front?.013:-.045);
   limb(flank,[u,.704,w],[u,.483,knee],front?.074:.093,front?.046:.056);
   limb(chest,[u,.50,knee],[u,.31,ankle-.024],.047,.034);
   limb(chest,[u,.32,ankle-.024],[u,.087,ankle+.027],.035,.026);
   deerEll(hoof,u,.063,ankle+.047,.043,.057,.067,-.1);
  }
 }
 deerEll(chest,0,1.287,.522,.155,.147,.212,.12);
 deerEll(flank,0,1.25,.68,.106,.092,.142,.06);
 deerEll(hoof,0,1.257,.789,.085,.06,.052,.04);
 for(const s of [-1,1]){
  limb(chest,[s*.105,1.332,.48],[s*.254,1.427,.394],.072,.009);
  limb('#c99e79',[s*.127,1.348,.503],[s*.225,1.412,.422],.04,.004);
  deerEll('#342b26',s*.139,1.31,.573,.021,.025,.025);
  deerEll('#f5e6c5',s*.157,1.318,.582,.006,.007,.007);
  // Each antler sweeps outward and back, with branches of decreasing diameter.
  const branch=(a,b,r1,r2)=>limb(amber,[s*a[0],a[1],a[2]],[s*b[0],b[1],b[2]],r1,r2);
  branch([.076,1.377,.51],[.127,1.52,.44],.038,.03);
  branch([.127,1.52,.44],[.205,1.665,.338],.03,.023);
  branch([.205,1.665,.338],[.249,1.762,.19],.023,.017);
  branch([.249,1.762,.19],[.213,1.853,.142],.017,.003);
  branch([.131,1.524,.448],[.172,1.608,.569],.022,.013);
  branch([.172,1.608,.569],[.19,1.694,.59],.013,.003);
  branch([.202,1.661,.34],[.255,1.752,.395],.018,.01);
  branch([.255,1.752,.395],[.284,1.811,.387],.01,.003);
  branch([.241,1.744,.224],[.307,1.844,.253],.015,.003);
 }
 // A burgundy harness and three brass sleigh bells along the visible breast.
 for(const s of [-1,1]){
  limb('#793640',[s*.123,1.123,.343],[s*.115,1.06,.495],.021);
  limb('#793640',[s*.115,1.06,.495],[0,1.022,.518],.021);
  deerEll(brass,s*.087,1.047,.505,.027,.029,.026);
 }
 deerEll(brass,0,.994,.533,.039,.041,.036);
 const geom=new T.BufferGeometry();
 geom.setIndex(indices);
 for(const [key,values] of [['position',positions],['normal',normals],['color',colors]])geom.setAttribute(key,new T.Float32BufferAttribute(values,3));
 geom.computeBoundingSphere();
 sphere.dispose();detail.dispose();cube.dispose();for(const g of stock.values())g.dispose();
 const group=new T.Group();group.name='Santa and the department-store reindeer';
 const model=new T.Mesh(geom,new T.MeshStandardMaterial({vertexColors:true,roughness:.81,metalness:.045}));
 group.add(model);return group;
}
