import {scatteredHouses,scatteredHousePoint,scatteredHouseRoofAt} from './scattered-houses-plan.mjs';

// Small, closed homes are merged into the existing static scenery batches.
// Windows are opaque paint/glass, so this adds no interiors, alpha sorting,
// texture downloads, animation loop or lights to the larger district.
export function buildScatteredHouses({material,box,panel,beam,shape,quad,at,snowCaps}){
 const mat=(name,color,extra={})=>material('Scattered homes '+name,color,extra);
 const walls=[0xdac9b0,0xd6d5c8,0xb0beb0,0xc7b7a5,0xabbcc1,0xd8c7b8].map((c,i)=>mat('stucco '+i,c,{roughness:.96,side:2}));
 const roofs=[0x6f726f,0x916d53,0x687473].map((c,i)=>mat('shingles '+i,c,{roughness:.97,side:2}));
 const tile=mat('terracotta tiles',0xb87955,{roughness:.98,side:2});
 const trim=mat('cream trim',0xe8e0ca,{roughness:.83}),timber=mat('porch timber',0x83634d,{roughness:.93});
 const dark=mat('window frames',0x4f625c,{roughness:.74}),glass=mat('window glass',0x688c95,{roughness:.32,metalness:.14});
 const door=[0x4d6f66,0x935447,0xb18c4e].map((c,i)=>mat('front door '+i,c,{roughness:.84}));
 const paving=mat('forecourt concrete',0xc0b9a7,{roughness:1}),brick=mat('chimney brick',0x9f745f,{roughness:1});
 const metal=mat('hardware',0xb8b5a2,{roughness:.46,metalness:.5});
 for(const h of scatteredHouses){
  const p=(u,v)=>scatteredHousePoint(h,u,v),w=h.width/2,d=h.depth/2,wall=walls[h.palette];
  const roof=h.style==='spanish'?tile:roofs[h.roofPalette];
  const block=(u,v,y,bw,bh,bd,m)=>box(p(u,v),y,bw,bh,bd,m,h.yaw);
  const surface=(b,y,m)=>shape([[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]].map(a=>p(...a)),[],y,m);
  const poly=(points,m)=>quad(points.map(([u,v,y])=>at(p(u,v),y)),m);
  // A short open apron and pedestrian strip leave the broad grass between
  // homes fully traversable. No boundary wall, hedge or fence closes a lot.
  surface([w-5.5,-d-6.9,w-.35,-d+.01],.018,paving);
  surface([-w+2.7,-d-6.9,-w+3.7,-d+.01],.02,paving);
  surface(h.porch,.028,paving);
  block(0,0,.045,h.width+.10,.09,h.depth+.10,paving);
  block(0,0,h.height/2,h.width,h.height,h.depth,wall);

  // Fill the pitched wall ends to the exact lower roof plane. Side eaves
  // and the two roof faces retain their real slopes for aircraft landings.
  const cuts=h.style==='midcentury'?[-w,w]:[-w,0,w];
  for(const side of [-1,1])for(let j=1;j<cuts.length;j++){
   const a=cuts[j-1],b=cuts[j];
   poly([[a,side*d,h.height],[b,side*d,h.height],[b,side*d,scatteredHouseRoofAt(h,b)-.14],[a,side*d,scatteredHouseRoofAt(h,a)-.14]],wall);
  }
  const [rw,rn,re,rs]=h.roof,roofCuts=h.style==='midcentury'?[rw,re]:[rw,0,re];
  for(let j=1;j<roofCuts.length;j++){
   const a=roofCuts[j-1],b=roofCuts[j],ha=scatteredHouseRoofAt(h,a),hb=scatteredHouseRoofAt(h,b);
   poly([[a,rn,ha],[a,rs,ha],[b,rs,hb],[b,rn,hb]],roof);
   poly([[a,rs,ha-.14],[a,rn,ha-.14],[b,rn,hb-.14],[b,rs,hb-.14]],trim);
   for(const v of [rn,rs])poly([[a,v,ha-.14],[a,v,ha],[b,v,hb],[b,v,hb-.14]],trim);
   if(snowCaps)poly([[a,rn,ha+.025],[a,rs,ha+.025],[b,rs,hb+.025],[b,rn,hb+.025]],snowCaps);
  }
  for(const u of [rw,re]){
   const y=scatteredHouseRoofAt(h,u);
   poly([[u,rn,y-.14],[u,rs,y-.14],[u,rs,y],[u,rn,y]],trim);
  }
  // Tile ridges are shallow detail, not extra collision obstacles.
  if(h.style==='spanish')for(let u=rw+.25;u<re;u+=.48)
   beam(p(u,rn+.02),scatteredHouseRoofAt(h,u)+.01,p(u,rs-.02),scatteredHouseRoofAt(h,u)+.01,.026,tile,true);

  // Window mullions, sill trim and a contrasting front door make the four
  // related California styles legible even from a passing car.
  const window=(u,v,y,ww,hh,side=false)=>{
   const face=v>0?1:-1;
   block(u,v,y,side?.055:ww+.12,hh+.12,side?ww+.12:.055,trim);
   block(u+(side?.035:0),v+(side?0:face*.035),y,side?.018:ww,hh,side?ww:.018,glass);
   block(u+(side?.05:0),v+(side?0:face*.05),y,side?.022:.045,hh,side?.045:.022,dark);
   if(side)block(u+.05,v,y,.022,.043,ww,dark);else block(u,v+face*.05,y,ww,.043,.022,dark);
  };
  const doorU=-w+3.2;
  block(doorU,-d-.025,1.08,1.15,2.16,.06,trim);
  block(doorU,-d-.062,1.075,.96,2.03,.022,door[h.palette%3]);
  block(doorU+.35,-d-.08,1.03,.045,.11,.025,metal);
  window(w-2.9,-d-.025,1.65,h.style==='midcentury'?3.4:2.65,1.28);
  for(const u of [-w*.46,w*.45])window(u,d+.055,1.65,1.8,1.12);
  for(const v of [-d*.42,d*.42]){
   window(w+.025,v,1.65,1.55,1.13,true);
   // Reflect the side module so the outer glass stays on the exterior.
   block(-w-.045,v,1.65,.055,1.25,1.67,trim);
   block(-w-.081,v,1.65,.018,1.13,1.55,glass);
   block(-w-.095,v,1.65,.022,1.13,.045,dark);
  }
  // Low porch canopy and slender supports are explicit plan solids, with
  // enough height for walking underneath. The doors themselves are closed.
  const [pw,pn,pe,ps]=h.porch;
  block((pw+pe)/2,(pn+ps)/2,h.porchTop-.07,pe-pw,.14,ps-pn,roof);
  for(const [u,v] of h.posts)block(u,v,h.porchTop/2,.20,h.porchTop,.20,h.style==='craftsman'?timber:trim);
  if(snowCaps)surface(h.porch,h.porchTop+.025,snowCaps);
  if(h.style==='craftsman'){
   for(const v of [-d-.43,-d-1.2])panel(p(pw+.06,v),p(pe-.06,v),2.67,.13,.11,timber);
  }
  if(h.style==='midcentury'){
   for(const u of [-w+.23,-w+.55,-w+.87])block(u,-d-.04,1.52,.10,2.82,.10,timber);
  }
  if(h.chimney){
   const [cw,cn,ce,cs]=h.chimney,cy=h.chimneyTop;
   block((cw+ce)/2,(cn+cs)/2,(h.height+cy)/2,ce-cw,cy-h.height,cs-cn,brick);
   // The lid remains within the same collision footprint and top height.
   block((cw+ce)/2,(cn+cs)/2,cy-.055,ce-cw,.11,cs-cn,dark);
   if(snowCaps)surface(h.chimney,cy+.025,snowCaps);
  }
 }
 return Object.freeze({houses:scatteredHouses.length,textures:0,lights:0,styles:4});
}
