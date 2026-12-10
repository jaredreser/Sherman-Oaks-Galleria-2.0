import * as T from './vendor/three.module.min.js';
import {twentyVideo as site} from './twenty-video-plan.mjs';

// One modest atlas serves the four outward-facing names and the closed-window
// posters. The scenery shop has no internal room or interaction controller.
export function buildTwentyVideo({material,box,panel,shape,add,at,canvasMap,snowCaps}){
 const M=.31,up=new T.Vector3(0,1,0),q=yaw=>new T.Quaternion().setFromAxisAngle(up,yaw);
 const mat=(name,color,options={})=>material('20 / 20 Video '+name,color,options);
 const wall=mat('warm white stucco',0xe0dfd1,{roughness:.95});
 const navy=mat('navy fascia and frames',0x153f68,{roughness:.72});
 const coral=mat('coral accent stripe',0xcf6557,{roughness:.8});
 const roof=mat('flat roof membrane',0x8c9694,{roughness:1});
 const metal=mat('brushed metal fixtures',0x929e9e,{roughness:.48,metalness:.3});
 const glass=mat('closed storefront glass',0x345d6c,{roughness:.30,metalness:.22});
 const asphalt=mat('parking asphalt',0x626868,{roughness:1});
 const paving=mat('flush concrete paving',0xc0beb3,{roughness:1});
 const paint=mat('parking paint',0xe8e1c8,{roughness:1});
 for(const m of [asphalt,paving,paint])m.userData.worldDamageSupportSurface=true;
 const atlas=canvasMap(1024,512,(g,w,h)=>{
  g.fillStyle='#143f68';g.fillRect(0,0,w,h);
  g.fillStyle='#d52e33';g.fillRect(0,0,w,6);g.fillRect(0,138,w,6);
  g.textAlign='center';g.textBaseline='alphabetic';
  // Paint the red outline first so each letter retains a crisp white center.
  // All four outward-facing signs use this same printed atlas cell.
  g.font='bold 94px Arial';g.lineJoin='round';g.lineWidth=12;g.strokeStyle='#d52e33';
  g.strokeText('20 / 20 Video',w/2,103,w-46);
  g.fillStyle='#ffffff';g.fillText('20 / 20 Video',w/2,103,w-46);
  g.fillStyle='#fff8e8';
  g.font='bold 18px Arial';g.fillText('VIDEO RENTALS  ·  MOVIES & GAMES',w/2,128,w-64);
  const colors=['#c06b45','#496c9c','#bf9e45','#62896a'];
  const names=['NEW RELEASES','ACTION','COMEDY','FAMILY'];
  for(let i=0;i<4;i++){
   const x=i*256;g.fillStyle=colors[i];g.fillRect(x+7,154,242,347);
   g.fillStyle='#f0d19a';g.beginPath();g.arc(x+128,269,72,0,Math.PI*2);g.fill();
   g.fillStyle='#17364c';g.beginPath();g.moveTo(x+12,428);g.lineTo(x+84,274);g.lineTo(x+140,356);g.lineTo(x+206,240);g.lineTo(x+246,428);g.closePath();g.fill();
   g.fillStyle='#fff8e8';g.font='bold 22px Arial';g.fillText(names[i],x+128,193,224);
   g.font='bold 16px Arial';g.fillText('TAKE HOME A MOVIE',x+128,466,220);
   g.fillStyle='#fff8e8';g.fillRect(x+36,479,184,3);
  }
 });
 atlas.name='20 / 20 Video four-sided name and window poster atlas';
 const ink=new T.MeshBasicMaterial({name:'20 / 20 Video shared printed artwork',map:atlas,toneMapped:false});
 const rectangle=b=>[[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]];
 const slab=(bounds,top,height,m)=>box([(bounds[0]+bounds[2])/2,(bounds[1]+bounds[3])/2],top-height/2,(bounds[2]-bounds[0])*M,height,(bounds[3]-bounds[1])*M,m);
 const solidBox=(s,m)=>slab(s.bounds,s.top,s.top-s.bottom,m);
 function art(p,y,width,height,yaw,uv){
  const g=new T.PlaneGeometry(width,height),a=g.getAttribute('uv');
  for(let i=0;i<a.count;i++)a.setXY(i,uv[0]+a.getX(i)*(uv[2]-uv[0]),uv[1]+a.getY(i)*(uv[3]-uv[1]));
  add(g,ink,at(p,y),q(yaw));g.dispose();
 }
 shape(site.lotOutline,[],.008,asphalt);
 shape(rectangle(site.connection),[],.008,asphalt);
 shape(rectangle(site.apron),[],.023,paving);
 // The parking row faces the clear cross-aisle; the entrance remains flush.
 const parking=site.parking.bounds,spacing=(parking[2]-parking[0])/site.parking.spaces;
 for(let i=0;i<=site.parking.spaces;i++){
  const x=parking[0]+i*spacing;panel([x,parking[1]],[x,parking[3]],.031,.01,.07,paint);
 }
 panel([parking[0],parking[1]],[parking[2],parking[1]],.031,.01,.07,paint);
 for(let x=764;x<784;x+=4.5)slab([x,-1954,x+1.9,-1946],.035,.008,paint);
 for(const physical of site.solids){
  if(physical.kind==='building'){
   // Keep the top cap in a separate material without overlapping coplanar
   // faces: split one box into its roof triangles and its remaining shell.
   const b=physical.bounds,g=new T.BoxGeometry((b[2]-b[0])*M,physical.top-physical.bottom,(b[3]-b[1])*M);
   const indices=Array.from(g.index.array),normal=g.attributes.normal,top=[],rest=[];
   for(let i=0;i<indices.length;i+=3)(normal.getY(indices[i])>.5?top:rest).push(...indices.slice(i,i+3));
   const cap=g.clone();cap.setIndex(top);cap.clearGroups();g.setIndex(rest);g.clearGroups();
   const p=at([(b[0]+b[2])/2,(b[1]+b[3])/2],(physical.top+physical.bottom)/2);
   add(g,wall,p);add(cap,roof,p);g.dispose();cap.dispose();
  }else solidBox(physical,physical.kind==='hvac'?metal:physical.kind==='canopy'?coral:navy);
 }
 const [w,n,e,s]=site.building,cx=(w+e)/2,cz=(n+s)/2;
 // Low color bands and simple panel seams give the other three faces a
 // finished exterior, while retaining a clear wall behind every sign.
 for(const x of [w-.021/M,e+.021/M]){
  box([x,cz],.53,.035,.32,(s-n)*M,coral);
  box([x,cz],3.82,.035,.13,(s-n)*M,navy);
 }
 for(const z of [n-.021/M,s+.021/M]){
  box([cx,z],.53,(e-w)*M,.32,.035,coral);
  box([cx,z],3.82,(e-w)*M,.13,.035,navy);
 }
 for(const sign of site.signs){
  const offset=(sign.depth/2+.007)/M,p=[sign.p[0]+sign.normal[0]*offset,sign.p[1]+sign.normal[1]*offset];
  art(p,sign.bottom+sign.height/2,sign.width-.035,sign.height-.005,sign.yaw,[0,1-144/512,1,1]);
 }
 const front=(v,y,width,height,depth,m,offset=.04)=>box([w-offset/M,cz+v/M],y,depth,height,width,m);
 for(const [a,b] of [[-9.5,-2],[2,9.5]])front((a+b)/2,2.04,b-a,2.96,.035,glass);
 front(0,1.51,2.6,2.94,.035,glass);
 for(const v of [-9.5,-7,-4.5,-2,-1.3,0,1.3,2,4.5,7,9.5])front(v,2.04,.065,3.04,.055,navy,.065);
 for(const y of [.54,3.54])front(0,y,19,.065,.055,navy,.065);
 for(const v of [-.35,.35])front(v,1.19,.045,.36,.065,metal,.10);
 for(const [i,v] of [-7.3,-4.6,4.6,7.3].entries())art([w-.084/M,cz+v/M],2.05,1.25,1.8,-Math.PI/2,[i/4,0,(i+1)/4,1-144/512]);
 // A closed return slot beside the closed doors adds a recognizable video
 // rental detail without suggesting a playable interior or new action.
 front(1.63,1.16,.48,.34,.11,metal,.07);
 front(1.63,1.18,.38,.075,.025,navy,.14);
 const unit=site.hvac.bounds;
 for(let x=unit[0]+1.2;x<unit[2]-1;x+=1.4)panel([x,unit[1]+.7],[x,unit[3]-.7],site.hvac.top+.004,.008,.08,navy);
 if(snowCaps){
  shape(site.buildingOutline,[],site.roof+.018,snowCaps);
  shape(rectangle(site.canopy.bounds),[],site.canopy.top+.018,snowCaps);
  shape(rectangle(site.hvac.bounds),[],site.hvac.top+.018,snowCaps);
 }
 return {id:site.id,closed:true,signFaces:site.signs.length,artworkMaps:1};
}
