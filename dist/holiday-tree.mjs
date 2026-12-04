// The pointed branch fans give this department-store spruce a proper silhouette
// from the upper galleries. All coordinates are metres relative to its stand.
export function buildHolidayTree(T) {
 const group = new T.Group();
 group.name = 'Atrium Christmas spruce';
 const tau = 2 * Math.PI;
 const piles = { evergreen: [], metal: [], luminous: [] };
 const color = new T.Color(), colors = new Map();
 const pos = new T.Vector3(), normal = new T.Vector3(), up = new T.Vector3(0,1,0);
 const rot = new T.Quaternion(), mat = new T.Matrix4(), normMat = new T.Matrix3();
 const sphere = new T.SphereGeometry(1,9,5);
 const bulb = new T.SphereGeometry(1,6,3);
 const wire = new T.CylinderGeometry(1,1,1,4,1,true);
 const tube = new T.CylinderGeometry(1,1,1,5);
 const box = new T.BoxGeometry(1,1,1);
 const xyz = (r,a,y) => [r*Math.cos(a), y, r*Math.sin(a)];
 const vec = (a) => new T.Vector3(...a);
 const pines = [0x1d5035,0x315d3d,0x2b6042,0x1f553c,0x3b6746];
 function tint(hex) {
  if (!colors.has(hex)) colors.set(hex,color.setHex(hex).toArray());
  return colors.get(hex);
 }
 function facet(a,b,c,hex,type='evergreen') {
  normal.subVectors(vec(b),vec(a)).cross(vec(c).sub(vec(a))).normalize();
  const rgb = tint(hex), dest = piles[type];
  for (const p of [a,b,c]) dest.push(...p,...normal.toArray(),...rgb);
 }
 function solid(shape,p,scale,hex,type,q = rot.identity()) {
  mat.compose(vec(p),q,vec(scale)); normMat.getNormalMatrix(mat);
  const {position,normal: normals} = shape.attributes, index=shape.index;
  const dest = piles[type], rgb = tint(hex);
  for(let i=0;i<index.count;i++){
   const v=index.getX(i);
   pos.fromBufferAttribute(position,v).applyMatrix4(mat);
   normal.fromBufferAttribute(normals,v).applyNormalMatrix(normMat);
   dest.push(...pos.toArray(),...normal.toArray(),...rgb);
  }
 }
 function rod(a,b,r,hex,type) {
  const axis=vec(b).sub(vec(a)), length=axis.length();
  const q = rot.setFromUnitVectors(up,axis.normalize());
  solid(wire,vec(a).lerp(vec(b),.5).toArray(),[r,length,r],hex,type,q);
 }
 // Velvet skirt. The uneven hem and gold binding show below the bottom branches.
 const velvet=[0x862b39,0x972b3b,0xa93440,0x932738];
 for(let i=0;i<40;i++){
  const a=i*tau/40,b=(i+1)*tau/40;
  const r=1.095+.035*Math.cos(a*10),s=1.095+.035*Math.cos(b*10);
  const left=xyz(r,a,.045+.024*Math.cos(a*10)),right=xyz(s,b,.045+.024*Math.cos(b*10));
  facet([0,.27,0],right,left,velvet[i%4]);
  const lower=[left[0],.014,left[2]],next=[right[0],.014,right[2]];
  facet(left,right,next,0xb79350,'metal');facet(left,next,lower,0xbd9952,'metal');
 }
 solid(tube,[0,.35,0],[.14,.65,.14],0x694a33,'evergreen');
 // Each fan has a lifted spine, pointed sprays to either side and a drooping tip.
 const layers=11;
 function radius(i) {return 1.075*Math.pow(1-i/11.45,.84);}
 function base(i) {return .58+i*.318;}
 for(let i=0;i<layers;i++){
  const r=radius(i), y=base(i), count=19-i, twist=i*2.39;
  for(let j=0;j<count;j++){
   const a=twist+j*tau/count, width=tau/count*.58;
   const sway=.026*Math.sin(j*11+i*3), shift=.025*Math.cos(i+j*5);
   const bottom=xyz(r*(.975+.025*Math.cos(5*j+3*i)),a+sway,y+shift);
   const ridge=xyz(r*.81,a,y+.24+shift);
   const root=xyz(r*.35,a,y+.44);
   const left=xyz(r*.76,a-width,y+.06+shift),right=xyz(r*.78,a+width,y+.05+shift);
   const tone=pines[(j+2*i)%pines.length];
   facet(root,left,ridge,tone);facet(root,ridge,right,tone);
   facet(ridge,left,bottom,tone);facet(ridge,bottom,right,pines[(j+i+1)%5]);
   const inner=xyz(r*.47,a,y+.065);
   facet(left,inner,bottom,0x1a4731);facet(right,bottom,inner,0x19432f);
   for(const side of [-1,1]){
    const wing=xyz(r*.94,a+side*width*.71,y+.015+shift);
    const heel=xyz(r*.67,a+side*width*.51,y+.21);
    const vein=xyz(r*.82,a+side*width*.47,y+.175+shift);
    const edge=side<0?left:right;
    facet(heel,vein,edge,tone);facet(vein,wing,edge,tone);
    facet(ridge,wing,vein,pines[(i+j+3)%5]);
   }
  }
 }
 // Slender central leader conceals gaps looking down through the sprays.
 for(let i=0;i<layers;i++){
  const n=12,r=radius(i)*.74,y=base(i)+.02;
  for(let j=0;j<n;j++)facet(xyz(r,tau*(j+1)/n,y),xyz(r,tau*j/n,y),[0,y+.65,0],0x204a32);
 }
 const treeRadius = y => {
  const i=Math.min(layers-1,Math.max(0,Math.floor((y-.58)/.318)));
  const fraction=Math.max(0,Math.min(1,(y-base(i))/.318));
  return radius(i)*(1-.205*fraction);
 };
 // Five loose turns of gilt bead cord with warm glass fairy lamps.
 let last=null;
 for(let j=0;j<=160;j++){
  const t=j/160, a=.68+tau*5.1*t, y=.65+3.30*t+.047*Math.cos(5*a);
  const p=xyz(treeRadius(y)+.035,a,y);
  if(last)rod(last,p,.009,0xad8745,'metal');
  if(j%2===0)solid(bulb,p,[.027,.033,.027],j%8===0?0xffd18b:0xffebbf,'luminous');
  last=p;
 }
 const ornaments=[0xa51934,0xe0aa50,0x73203b,0xce8c35,0xbf2c31,0xe1b86d];
 for(let i=0;i<9;i++){
  const y=.69+i*.356, count=12-i;
  for(let j=0;j<count;j++){
   const a=j*tau/count+i*2.4, h=y+.032*Math.sin(7*j+i);
   const r=.069+(8-i)*.0035, p=xyz(treeRadius(h)+r*.35,a,h);
   const paint=ornaments[(i*2+j)%ornaments.length];
   solid(sphere,p,[r,r*1.02,r],paint,'metal');
   solid(tube,[p[0],h+r+.009,p[2]],[r*.30,.024,r*.30],0xbb985b,'metal');
  }
 }
 // Two-sided folded-gilt star with a shallow central ridge on either face.
 const centerY=4.34, starRadius=.26, angle=.32;
 const starPoint=(a,r,depth)=>[Math.sin(a)*r*Math.cos(angle)+Math.sin(angle)*depth,
  centerY+r*Math.cos(a),-Math.sin(a)*r*Math.sin(angle)+Math.cos(angle)*depth];
 rod([0,3.93,0],[0,4.18,0],.022,0xc1a05a,'metal');
 const starColors=[0xffcf63,0xd69d3d,0xfbe4a2,0xc98f30];
 for(let i=0;i<10;i++){
  const a=starPoint(i*Math.PI/5,i%2?.113:starRadius,0);
  const b=starPoint((i+1)*Math.PI/5,i%2?starRadius:.113,0);
  facet(a,b,starPoint(0,0,.07),starColors[i%4],'metal');
  facet(b,a,starPoint(0,0,-.07),starColors[(i+1)%4],'metal');
 }
 // Rectangular parcels sit partly under the boughs. Ribbon wraps the sides as well.
 function gift(x,z,w,h,d,yaw,paper,ribbon) {
  const q=new T.Quaternion().setFromAxisAngle(up,yaw);
  const part=(dx,y,dz,sc,hex,type)=>{
   const local=new T.Vector3(dx,y+.055,dz).applyQuaternion(q);
   solid(box,[local.x+x,local.y,local.z+z],sc,hex,type,q);
  };
  part(0,h/2,0,[w,h,d],paper,'evergreen');
  part(0,h/2,0,[w*.14,h+.004,d+.005],ribbon,'metal');
  part(0,h/2,0,[w+.005,h+.008,d*.14],ribbon,'metal');
  for(const sign of [-1,1]){
   const p=new T.Vector3(.052*sign,h+.078,0).applyQuaternion(q);
   solid(sphere,[p.x+x,p.y,p.z+z],[.06,.032,.023],ribbon,'metal',q);
  }
 }
 gift(.56,.58,.38,.25,.29,.33,0x99374b,0xdeae57);
 gift(.21,.83,.29,.2,.21,-.22,0xdab783,0xa52c39);
 gift(-.67,.49,.37,.29,.25,-.6,0x286450,0xd8ab5c);
 gift(-.65,-.49,.43,.22,.27,.45,0x9e3743,0xd8b77e);
 gift(.57,-.56,.30,.32,.24,-.18,0xead4ad,0x26624a);
 const finishes={
  evergreen:new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.91}),
  metal:new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,metalness:.31,roughness:.32}),
  luminous:new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
 };
 for(const [name,data] of Object.entries(piles)){
  const geometry=new T.BufferGeometry(), buffer=new T.InterleavedBuffer(new Float32Array(data),9);
  for(const [attribute,offset] of [['position',0],['normal',3],['color',6]]){
   geometry.setAttribute(attribute,new T.InterleavedBufferAttribute(buffer,3,offset));
  }
  geometry.computeBoundingSphere();
  const mesh=new T.Mesh(geometry,finishes[name]);mesh.name='Spruce '+name;group.add(mesh);
 }
 sphere.dispose();bulb.dispose();wire.dispose();tube.dispose();box.dispose();
 return group;
}
