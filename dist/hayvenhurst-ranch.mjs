import * as T from './vendor/three.module.min.js';
import {hayvenhurstRanch as site,ranchPoint,ranchRoofFaces,ranchRoofPlaneHeight} from './hayvenhurst-ranch-plan.mjs';

// A modest photo-based ranch exterior. Soft drought planting uses shared low
// polygon geometry; every wall, roof, entry step and trunk follows the plan.
export function buildHayvenhurstRanch({material,box,panel,beam,shape,add,at,quad,snowCaps}){
 const M=.31,identity=new T.Quaternion();
 const siding=material('Hayvenhurst ranch gray green siding',0x858d80,{roughness:1,side:T.DoubleSide});
 const battens=material('Hayvenhurst ranch siding battens',0x737c70,{roughness:1});
 const trim=material('Hayvenhurst ranch white trim',0xe5e2d6,{roughness:.88});
 const roof=material('Hayvenhurst ranch weathered shingles',0x655d50,{roughness:1,side:T.DoubleSide});
 const shingle=material('Hayvenhurst ranch shingle seams',0x514b40,{roughness:1,side:T.DoubleSide});
 const glass=material('Hayvenhurst ranch dark window glass',0x53625c,{roughness:.35,metalness:.13});
 const glassShade=material('Hayvenhurst ranch reflected shade',0x6d7c74,{roughness:.49});
 const brick=material('Hayvenhurst ranch red brick',0x986d59,{roughness:1});
 const mortar=material('Hayvenhurst ranch brick mortar',0x776d5d,{roughness:1});
 const door=material('Hayvenhurst ranch dark timber door',0x473f35,{roughness:.85});
 const brass=material('Hayvenhurst ranch entry brass',0xa89970,{roughness:.5,metalness:.35});
 const concrete=material('Hayvenhurst ranch pale concrete',0xbfbdb0,{roughness:1});
 const stone=material('Hayvenhurst ranch stepping stones',0xc6c8bd,{roughness:1});
 const mulch=material('Hayvenhurst ranch mulch',0x79684f,{roughness:1});
 const bark=material('Hayvenhurst ranch mature tree bark',0x6c5641,{roughness:1});
 const foliage=material('Hayvenhurst ranch pine foliage',0x405d38,{roughness:1});
 const shrubs=material('Hayvenhurst ranch sage foliage',0x738667,{roughness:1});
 const olive=material('Hayvenhurst ranch olive foliage',0x567046,{roughness:1});
 const lavender=material('Hayvenhurst ranch muted lavender',0x99939c,{roughness:1});
 const leaf=material('Hayvenhurst ranch agave leaves',0x708969,{roughness:1,side:T.DoubleSide});
 const rect=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];
 const slab=(b,base,top,mat)=>box([(b[0]+b[2])/2,(b[1]+b[3])/2],(base+top)/2,(b[2]-b[0])*M,top-base,(b[3]-b[1])*M,mat);
 const localBox=(u,v,y,w,h,d,mat)=>box(ranchPoint(u,v),y,d,h,w,mat);
 const lp=(u,y,v)=>at(ranchPoint(u,v),y);
 function face(points,mat){
  const vertices=[];for(let i=1;i<points.length-1;i++)vertices.push(...points[0].toArray(),...points[i].toArray(),...points[i+1].toArray());
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.computeVertexNormals();add(g,mat);g.dispose();
 }
 const worldFace=(points,mat)=>face(points.map(([x,y,z])=>at([x,z],y)),mat);
 // The driveway joins the west curb. Only its visible slope affects support.
 const d=site.driveway,[dw,dn,de,ds]=d.bounds;
 worldFace([[dw,d.westHeight,dn],[dw,d.westHeight,ds],[de,d.eastHeight,ds],[de,d.eastHeight,dn]],concrete);
 for(let x=dw+10;x<de;x+=12){const y=d.westHeight+(d.eastHeight-d.westHeight)*(x-dw)/(de-dw)+.003;panel([x,dn],[x,ds],y,.006,.018,mortar);}
 const a=site.approach,[aw,an,ae,as]=a.bounds;
 worldFace([[a.curbX,0,an],[a.curbX,0,as],[ae,-.11,as],[ae,-.11,an]],concrete);
 shape(rect(site.garden),[],.006,mulch);
 const circle=new T.CylinderGeometry(1,1,1,10),round=new T.IcosahedronGeometry(1,1),coarse=new T.IcosahedronGeometry(1,0);
 for(const s of site.steppingStones)add(circle,stone,at(s.p,(s.base+s.top)/2),identity,new T.Vector3(s.radiusV,s.top-s.base,s.radiusU));
 for(const w of site.walls){
  const [u0,v0,u1,v1]=w.local;
  const corners=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];
  for(let j=0;j<4;j++){
   const p=corners[j],q=corners[(j+1)%4],top=[q,p];
   const axis=w.roof.axis==='v'?0:1,mid=(w.roof.local[axis]+w.roof.local[axis+2])/2;
   if((q[axis]-mid)*(p[axis]-mid)<0){const t=(mid-q[axis])/(p[axis]-q[axis]);top.splice(1,0,[q[0]+(p[0]-q[0])*t,q[1]+(p[1]-q[1])*t]);}
   face([lp(...[p[0],w.base,p[1]]),lp(q[0],w.base,q[1]),...top.map(([u,v])=>lp(u,ranchRoofPlaneHeight(w.roof,...ranchPoint(u,v))-w.roof.thickness,v))],siding);
  }
  // Thin base plinth closes the low raised floor without an interior volume.
  slab(w.bounds,-.03,.14,concrete);
  // The photographed vertical siding stays visible on both front gables.
  for(let u=u0+.35;u<u1-.18;u+=.54){
   const p=ranchPoint(u,v0-.023),top=ranchRoofPlaneHeight(w.roof,...p)-w.roof.thickness-.05;
   localBox(u,v0-.025,(.18+top)/2,.026,top-.18,.025,battens);
  }
 }
 for(const f of site.fixtures)slab(f.bounds,f.base,f.top,f.finish==='stone'?stone:f.finish==='brick-cap'?mortar:brick);
 // Small mortar courses follow the visible front and sides of the brick stack.
 for(const f of site.fixtures.filter(f=>f.finish==='brick')){
  const [u0,v0,u1,v1]=f.local;
  for(let y=f.base+.19;y<f.top;y+=.22){
   panel(ranchPoint(u0,v0-.012),ranchPoint(u1,v0-.012),y,.012,.012,mortar);
   panel(ranchPoint(u0-.012,v0),ranchPoint(u0-.012,v1),y,.012,.012,mortar);
   panel(ranchPoint(u1+.012,v0),ranchPoint(u1+.012,v1),y,.012,.012,mortar);
   const shift=Math.round(y/.22)%2?.13:0;
   for(let u=u0+.27+shift;u<u1-.1;u+=.38)localBox(u,v0-.018,y-.10,.012,.19,.012,mortar);
  }
 }
 for(const r of site.roofs){
  for(const points of ranchRoofFaces(r)){
   worldFace(points,roof);worldFace(points.map(([x,y,z])=>[x,y-r.thickness,z]),trim);
   if(snowCaps)worldFace(points.map(([x,y,z])=>[x,y+.016,z]),snowCaps);
  }
  const [u0,v0,u1,v1]=r.local;
  const corners=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];
  for(let j=0;j<4;j++){
   const p=corners[j],q=corners[(j+1)%4],axis=r.axis==='v'?0:1,mid=(r.local[axis]+r.local[axis+2])/2;
   const ends=[p,q];if((p[axis]-mid)*(q[axis]-mid)<0){const t=(mid-p[axis])/(q[axis]-p[axis]);ends.splice(1,0,[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);}
   for(let k=1;k<ends.length;k++){const a=ends[k-1],b=ends[k];beam(ranchPoint(...a),ranchRoofPlaneHeight(r,...ranchPoint(...a))-.055,ranchPoint(...b),ranchRoofPlaneHeight(r,...ranchPoint(...b))-.055,.115,trim,true);}
  }
  // Fine shallow strips give shingle courses without a new runtime texture.
  const cross0=r.axis==='v'?u0:v0,cross1=r.axis==='v'?u1:v1;
  for(let c=cross0+.29;c<cross1-.15;c+=.29){
   const pts=r.axis==='v'?[[c,v0],[c,v1],[c+.014,v1],[c+.014,v0]]:[[u0,c],[u1,c],[u1,c+.014],[u0,c+.014]];
   face(pts.map(([u,v])=>lp(u,ranchRoofPlaneHeight(r,...ranchPoint(u,v))+.003,v)),shingle);
  }
 }
 function frontWindow(u,v,bottom,width,height,panes){
  localBox(u,v-.055,bottom+height/2,width+.16,height+.16,.10,trim);
  localBox(u,v-.116,bottom+height/2,width,height,.028,glass);
  localBox(u+.18,v-.134,bottom+height*.68,width-.44,.10,.015,glassShade);
  for(let i=1;i<panes;i++)localBox(u-width/2+width*i/panes,v-.145,bottom+height/2,.045,height,.022,trim);
  localBox(u,v-.15,bottom-.04,width+.24,.08,.22,trim);
 }
 frontWindow(8.15,-.22,.76,7.55,1.82,3);
 frontWindow(-1.65,.5,.91,2.45,1.50,3);
 // Dark recessed entry and a narrow pair of raised timber door panels.
 localBox(1.20,.43,1.405,1.26,2.40,.12,trim);
 localBox(1.20,.35,1.405,1.06,2.25,.06,door);
 for(const u of [.92,1.48])for(const y of [.83,1.85])localBox(u,.31,y,.37,.73,.015,battens);
 localBox(1.58,.275,1.29,.035,.18,.055,brass);
 // Four arched-looking dark panes above the garage's white sectional panels.
 localBox(-9.60,-.065,1.20,5.35,2.18,.12,trim);
 for(const y of [.35,.72,1.09,1.46,1.83])localBox(-9.60,-.135,y,5.23,.015,.012,concrete);
 for(const u of [-11.63,-10.28,-8.93,-7.58]){
  localBox(u,-.14,2.03,1.05,.22,.025,glass);
  localBox(u,-.16,2.12,.82,.10,.018,glass);
  for(const offset of [-.25,0,.25])localBox(u+offset,-.18,2.045,.025,.23,.015,trim);
 }
 // The shallow decorative gable lattice is a characteristic of the reference.
 for(const [u,v,levels] of [[-9.60,-.012,[[2.95,3.3],[3.21,2.4],[3.47,1.25]]],[8.225,-.235,[[3.20,5.3],[3.50,3.8],[3.79,2.0]]]]){
  for(const [y,w] of levels){
   localBox(u,v-.08,y,w,.055,.055,trim);
   for(const offset of [-w*.32,w*.32])localBox(u+offset,v-.08,y+.10,.055,.25,.055,trim);
  }
 }
 // Rear and side glazing keeps the closed house complete when walking around.
 for(const [u,v,w] of [[-9.6,9.46,2.1],[-1.6,9.46,2.4],[7.9,9.46,3.4]]){
  localBox(u,v,1.66,w+.12,1.35,.10,trim);localBox(u,v+.065,1.66,w,1.22,.03,glass);
 }
 for(const u of [-13.07,13.07])for(const v of [3.4,6.7]){
  localBox(u,v,1.63,.10,1.25,1.9,trim);localBox(u+Math.sign(u)*.067,v,1.63,.035,1.12,1.76,glass);
 }
 // Deterministic, low drought planting leaves the curved stone path unobstructed.
 const bush=(p,y,s,mat=shrubs)=>add(round,mat,at(p,y),identity,new T.Vector3(...s));
 let plants=0;
 for(let row=0;row<4;row++)for(let col=0;col<13;col++){
  const u=-5.5+col*1.38+.18*Math.sin(col*3+row),v=-9.9+row*2.25+.22*Math.cos(col+row*2);
  if(Math.abs(u-1.15)<1.2||u>11.8&&v< -6)continue;
  const p=ranchPoint(u,v),r=.40+((col*3+row)%4)*.09,h=.38+((col+row*2)%3)*.15;
  bush(p,h,[r,h,r*.86],(col+row)%4===0?olive:shrubs);plants++;
  if((row+col)%4===0)for(let k=0;k<4;k++)bush(ranchPoint(u+(k-1.5)*.12,v-.14),h*2+.11,[.055,.19,.055],lavender);
 }
 for(const [u,v] of [[-4.9,-8.7],[-2.5,-6.7],[3.8,-8.9],[8.8,-8.3],[9.4,-3.1],[5.4,-4.8]]){
  for(let j=0;j<7;j++){
   const angle=j*2.39996,du=Math.cos(angle),dv=Math.sin(angle),len=.70+(j%3)*.14;
   face([lp(u,.03,v),lp(u+du*len*.5-dv*.09,.40,v+dv*len*.5+du*.09),lp(u+du*len,.24+(j%2)*.13,v+dv*len),lp(u+du*len*.5+dv*.09,.40,v+dv*len*.5-du*.09)],leaf);
  }
 }
 for(const t of site.trees){
  beam(t.p,0,t.p,t.stemHeight,t.radius,bark);
  const pine=t.style==='pine',levels=pine?5:3;
  for(let k=0;k<levels;k++){
   const y=pine?6.8+k*1.65:4.7+k*1.15,r=pine?Math.max(1.25,4.15-k*.65):2.3;
   for(let j=0;j<(pine?4:3);j++){
    const angle=j*Math.PI*2/(pine?4:3)+k*.75,dx=Math.cos(angle),dz=Math.sin(angle),tip=[t.p[0]+dx*r*.70/M,t.p[1]+dz*r*.70/M];
    beam(t.p,y-.15,tip,y+.6,pine?.075:.052,bark);
    add(coarse,pine?foliage:olive,at(tip,y+.8),identity,new T.Vector3(r*.62,pine?.84:1.3,r*.62));
   }
  }
 }
 // A few small stones and path lights finish the front garden without solids.
 for(const [u,v] of [[-.1,-9.8],[2.6,-7.1],[-.05,-4.7],[2.7,-2.0]]){
  const p=ranchPoint(u,v);beam(p,.02,p,.38,.025,door);box(p,.39,.16,.06,.16,brass);
 }
 for(let i=0;i<16;i++){const u=-5.4+(i*2.17)%16.7,v=-10+(i*1.71)%8.4;if(Math.abs(u-1.15)<.9)continue;add(coarse,stone,lp(u,.11,v),identity,new T.Vector3(.21,.12,.18));}
 circle.dispose();round.dispose();coarse.dispose();
 return {wallParts:site.walls.length,roofParts:site.roofs.length,entrySteps:2,steppingStones:site.steppingStones.length,trees:site.trees.length,gardenPlants:plants,roofTop:site.roofTop,enterable:false};
}
