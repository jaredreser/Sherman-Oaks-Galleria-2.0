import {collisionParts} from './vehicle-scenery-policy.mjs';
import {genestaParkPoint} from './genesta-park-plan.mjs';
// Photo-based, east-facing Newcastle Towers at the western green edge.
// Horizontal coordinates use .31 m grid units; elevations and radii use metres.
// Visible boxes, rails, stair treads and tree stems are the shared hard geometry.
const M=.31,F=Object.freeze;
export const newcastleOffset=F([-6,191]);
export const newcastlePoint=([x,z])=>[x+newcastleOffset[0],z+newcastleOffset[1]];
const P=p=>F(newcastlePoint(p)),B=b=>F([b[0]+newcastleOffset[0],b[1]+newcastleOffset[1],b[2]+newcastleOffset[0],b[3]+newcastleOffset[1]]);
const inside=(x,z,b,m=0)=>x>=b[0]-m&&x<=b[2]+m&&z>=b[1]-m&&z<=b[3]+m;
const rect=b=>F([[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]].map(F));
const solids=[],beams=[],roofs=[],gallerySlabs=[],steps=[],railRuns=[];
function solid(id,b,base,top,finish='stucco',support=false){const s=F({id,bounds:B(b),base,top,finish,support});solids.push(s);return s;}
function line(id,a,ay,b,by,radius=.024,finish='iron'){const q=F({id,a:P(a),ay,b:P(b),by,radius,finish});beams.push(q);return q;}
function rail(id,a,b,base,height=1.04,ornamental=false){
 const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),width=.034/M;
 const box=(key,p,q,y,h)=>solid(id+'-'+key,[Math.min(p[0],q[0])-width/2,Math.min(p[1],q[1])-width/2,Math.max(p[0],q[0])+width/2,Math.max(p[1],q[1])+width/2],y,y+h,'iron');
 box('lower',a,b,base+.10,.035);box('hand',a,b,base+height-.04,.04);
 const count=Math.max(1,Math.ceil(length*M/.29));
 for(let i=0;i<=count;i++){
  const p=[a[0]+dx*i/count,a[1]+dz*i/count];
  box('bar-'+i,p,p,base+.10,height-.10);
 }
 railRuns.push(F({id,a:P(a),b:P(b),base,height,ornamental}));
}
const building=B([-1642,65,-1512,180]);
const walls=F([
 solid('rear-wing',[-1642,65,-1620,180],0,9.38),
 solid('north-wing',[-1620,65,-1533,86],0,9.38),
 solid('south-wing',[-1620,159,-1533,180],0,9.38),
 solid('front-north',[-1533,65,-1512,117],0,9.38),
 solid('front-south',[-1533,130,-1512,180],0,9.38),
 solid('entrance-upper',[-1533,117,-1512,130],2.98,9.38)
]);
for(const [id,b] of [['rear',[-1644,63,-1613,182]],['north',[-1620,63,-1533,93]],['south',[-1620,152,-1533,182]],['front',[-1540,63,-1505,182]]])
 roofs.push(solid(id+'-roof',b,9.38,9.58,'roof',true));
// Upper galleries surround the courtyard. Their inner rails stop at the
// actual stair connection, rather than covering an invisible slab opening.
for(const floor of [3.2,6.4]){
 for(const [id,b] of [['north',[-1620,86,-1533,93]],['south',[-1620,152,-1533,159]],['rear',[-1620,86,-1613,159]],['front',[-1540,86,-1533,159]]])
  gallerySlabs.push(solid(id+'-gallery-'+floor,b,floor-.22,floor,'gallery',true));
 for(const [id,a,b] of [
  ['north-west',[-1613,93],[-1593,93]],['north-east',[-1587,93],[-1540,93]],
  ['south',[-1613,152],[-1540,152]],['rear',[-1613,93],[-1613,152]],['front',[-1540,93],[-1540,152]]])rail(id+'-gallery-rail-'+floor,a,b,floor);
 for(const [i,[n,s]] of [[70,103],[108,139],[144,175]].entries()){
  gallerySlabs.push(solid('front-balcony-'+floor+'-'+i,[-1512,n,-1505,s],floor-.22,floor,'balcony',true));
  rail('front-balcony-edge-'+floor+'-'+i,[-1505,n],[-1505,s],floor,1.04,true);
  rail('front-balcony-north-'+floor+'-'+i,[-1512,n],[-1505,n],floor);
  rail('front-balcony-south-'+floor+'-'+i,[-1512,s],[-1505,s],floor);
 }
}
// Two stacked switchbacks rise in ten .16 m treads per half-flight. Each
// tread has a visible .20 m underside, so passage below is height-aware.
const stairFlights=[];
for(const floor of [0,3.2]){
 const mid=solid('stair-middle-'+floor,[-1613,96,-1607,110],floor+1.38,floor+1.6,'gallery',true);
 const landing=solid('stair-landing-'+floor,[-1593,93,-1587,110],floor+2.98,floor+3.2,'gallery',true);
 gallerySlabs.push(mid,landing);
 for(const [run,n,s,direction] of [['out',96,101,-1],['back',105,110,1]]){
  const start=direction<0?-1593:-1607,offset=direction<0?0:1.6;
  const end=start+direction*14;
  const flight={id:'stair-'+floor+'-'+run,floor:floor+offset,n:n+newcastleOffset[1],s:s+newcastleOffset[1],start:start+newcastleOffset[0],end:end+newcastleOffset[0],direction,steps:10};
  stairFlights.push(F(flight));
  for(let i=0;i<10;i++){
   const a=start+direction*i*1.4,b=start+direction*(i+1)*1.4,top=floor+offset+(i+1)*.16;
   steps.push(solid(flight.id+'-tread-'+i,[Math.min(a,b),n,Math.max(a,b),s],top-.20,top,'step',true));
   for(const z of [n,s])line(flight.id+'-post-'+i+'-'+z,[(a+b)/2,z],top,[(a+b)/2,z],top+.96,.022);
  }
  for(const z of [n,s])line(flight.id+'-hand-'+z,[start,z],floor+offset+1.04,[end,z],floor+offset+2.64,.028);
 }
 rail('middle-west-'+floor,[-1613,96],[-1613,110],floor+1.6);
 rail('middle-north-'+floor,[-1613,96],[-1607,96],floor+1.6);
 rail('middle-south-'+floor,[-1613,110],[-1607,110],floor+1.6);
 rail('landing-east-'+floor,[-1587,93],[-1587,110],floor+3.2);
 rail('landing-south-'+floor,[-1593,110],[-1587,110],floor+3.2);
 // The west opening joins the first run, and the north opening joins gallery.
 rail('landing-west-end-'+floor,[-1593,101],[-1593,105],floor+3.2);
}
// Exposed square supports stay out of the central stair and garden routes.
for(const [i,p] of [[-1612.6,96.4],[-1612.6,109.6],[-1587.4,93.4],[-1587.4,109.6]].entries())
 solid('stair-column-'+i,[p[0]-.33,p[1]-.33,p[0]+.33,p[1]+.33],0,i<2?4.8:6.4,'column');
for(const [i,p] of [[-1619.35,89],[-1533.5,89],[-1619.35,156],[-1533.5,156]].entries())
 solid('gallery-column-'+i,[p[0]-.38,p[1]-.38,p[0]+.38,p[1]+.38],0,6.18,'column');
// Only the photographed roof-level railing sections are repeated; these do
// not imply an extra occupied floor or a new roof access mechanism.
for(const [i,[n,s]] of [[71,94],[110,136],[152,175]].entries())rail('roof-front-'+i,[-1506,n],[-1506,s],9.58,1.0,true);
for(const [id,b] of [['rear',[-1644,63,-1643,182]],['north',[-1643,63,-1510,64]],['south',[-1643,181,-1510,182]]])solid('roof-parapet-'+id,b,9.58,9.98,'trim');
// The folded entrance leaves a genuine four-metre passage below the front
// apartments. Both folded leaves have visible rails and matching solids.
for(const z of [117.35,129.65])rail('folded-entrance-'+z,[-1512,z],[-1518,z],.02,2.58,true);
const poolOutline=F([[-1584,116],[-1555,116],[-1552,119],[-1552,136],[-1555,139],[-1584,139],[-1587,136],[-1587,119]].map(P));
const poolCoping=F([[-1584.3,115.35],[-1554.7,115.35],[-1551.35,118.7],[-1551.35,136.3],[-1554.7,139.65],[-1584.3,139.65],[-1587.65,136.3],[-1587.65,118.7]].map(P));
const pool=F({outline:poolOutline,coping:poolCoping,deck:B([-1592,111,-1547,144]),floorHeight:-.14,waterHeight:-.015,copingHeight:.06,deckHeight:.02});
for(const [id,a,b] of [['north',[-1592,111],[-1547,111]],['south',[-1592,144],[-1547,144]],['west',[-1592,111],[-1592,144]],['east-north',[-1547,111],[-1547,121]],['east-south',[-1547,128],[-1547,144]]])rail('pool-fence-'+id,a,b,.02,1.1);
// An open pool gate folds along the existing northern fence line.
rail('pool-folded-gate',[-1547,121],[-1552,121],.02,1.1);
const trees=F([
 ...[74,90,106,141,157,173].map((z,i)=>({id:'front-palm-'+i,p:P([-1501,z]),radius:.20+(i%2)*.02,stemHeight:11.6+(i%3)*.8,height:13.5+(i%3)*.8,crown:2.45,style:'palm',yaw:i*.91})),
 ...[[80,-1497],[100,-1497],[146,-1497],[168,-1497]].map(([z,x],i)=>({id:'front-small-palm-'+i,p:P([x,z]),radius:.12,stemHeight:2.7+(i%2)*.4,height:4+(i%2)*.4,crown:1.65,style:'palm',yaw:i*1.12})),
 {id:'garden-tree-north',p:P([-1605,122]),radius:.22,stemHeight:5.4,height:8.7,crown:2.2,style:'pale',yaw:.5},
 {id:'garden-tree-south',p:P([-1605,145]),radius:.24,stemHeight:5.1,height:8.2,crown:2.3,style:'pale',yaw:1.2},
 {id:'garden-small-palm-north',p:P([-1598,117]),radius:.11,stemHeight:2.2,height:3.4,crown:1.4,style:'palm',yaw:2.4},
 {id:'garden-small-palm-south',p:P([-1609,137]),radius:.12,stemHeight:2.6,height:3.8,crown:1.5,style:'palm',yaw:.8}
].map(F));
// The photographed portrait plaque hangs from a slim right-hand iron post.
const sign=solid('name-sign',[-1499.10,112.0,-1498.90,115.6],.94,2.38,'sign');
solid('name-sign-post',[-1499.10,111.40,-1498.90,111.60],0,2.68,'iron');
line('name-sign-arm',[-1499,111.50],2.56,[-1499,116.05],2.56,.022);
for(const z of [112.45,115.15])line('name-sign-hanger-'+z,[-1499,z],2.38,[-1499,z],2.56,.008);
// Connect the relocated entrance to the western end of the moved park's
// actual cross-path, rather than carrying the former northern connection.
const entryPath=F([F(genestaParkPoint(-24,33.8)),P([-1491,123.5]),P([-1533,123.5])]);
const pathWidth=2.6;
const pathMargin=pathWidth/(2*M),pathBounds=F([Math.min(...entryPath.map(p=>p[0]))-pathMargin,Math.min(...entryPath.map(p=>p[1]))-pathMargin,Math.max(...entryPath.map(p=>p[0]))+pathMargin,Math.max(...entryPath.map(p=>p[1]))+pathMargin]);
export function newcastleInPolygon(x,z,poly){let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])hit=!hit;}return hit;}
function segmentDistance(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],length2=dx*dx+dz*dz,t=length2?Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/length2)):0;return {distance:Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)*M,t};}
const onPath=(x,z)=>entryPath.slice(1).some((b,i)=>segmentDistance(x,z,entryPath[i],b).distance<=pathWidth/2);
const court=B([-1620,86,-1533,159]);
const entranceBounds=B([-1533,117,-1512,130]);
// The rear roof meets the unchanged border. Clip only the former 0.93 m
// strip of decorative lawn beyond it; the complete building retains its size.
const translatedParcel=B([-1647,55,-1490,190]),parcel=F([Math.max(-1650,translatedParcel[0]),translatedParcel[1],translatedParcel[2],translatedParcel[3]]);
export const newcastleTowers=F({
 id:'newcastle-towers',name:'Newcastle Towers',bounds:parcel,building,outline:rect(building),walls,roofs:F(roofs),
 solids:F(solids),beams:F(beams),gallerySlabs:F(gallerySlabs),steps:F(steps),stairFlights:F(stairFlights),railRuns:F(railRuns),trees,pool,sign,court,entranceBounds,entryPath,pathWidth,
 floors:F([.02,3.2,6.4]),roofTop:10.58,entrance:P([-1512,123.5]),entranceClearHeight:2.98,
 visitorStop:F({id:'newcastle-towers',name:'Newcastle Towers',p:P([-1415,130]),target:P([-1535,122]),height:0,level:0,pitch:.10,fov:48,outdoor:true,regional:true,shared:true,description:'The palm-lined apartment courtyard at the western border, directly west of Genesta Park.'}),
 courtyardStop:F({id:'newcastle-courtyard',name:'Newcastle Towers courtyard',p:P([-1536.5,124]),target:P([-1593,127]),height:3.2,level:0,pitch:-.14,fov:68,outdoor:true,regional:true,shared:true,description:'The shared pool and garden court viewed from the first upper gallery.'}),
 discovery:F({p:P([-1538,123.5]),height:.02}),
 gardenBeds:F([F([[-1611,114],[-1603,112],[-1597,117],[-1597,125],[-1601,129],[-1610,127]].map(P)),F([[-1611,135],[-1605,132],[-1597,138],[-1597,147],[-1603,150],[-1611,146]].map(P))]),
 walkRoute:F([entryPath[1],...[[-1510,123.5],[-1538,123.5],[-1543,123.5],[-1543,149],[-1600,149],[-1616.5,149],[-1616.5,89],[-1590,89],[-1590,98.5],[-1593,98.5]].map(P)])
});
export const newcastleReservedAt=(x,z,m=0)=>inside(x,z,newcastleTowers.bounds,m);
const ownedAt=(x,z,m=0)=>newcastleReservedAt(x,z,m)||inside(x,z,pathBounds,m)&&onPath(x,z);
export function newcastleGroundHeight(x,z,vehicle=false){
 if(!vehicle&&newcastleInPolygon(x,z,pool.outline))return pool.floorHeight;
 if(!vehicle&&newcastleInPolygon(x,z,pool.coping))return pool.copingHeight;
 return (inside(x,z,court)||inside(x,z,entranceBounds)||onPath(x,z))?.02:0;
}
function partsAt(x,z,margin=0,vehicle=false){const parts=[],m=margin/M;
 for(const s of collisionParts(solids,vehicle))if(inside(x,z,s.bounds,m))parts.push(s);
 for(const b of collisionParts(beams,vehicle)){const d=segmentDistance(x,z,b.a,b.b);if(d.distance>b.radius+margin)continue;
  // Vertical posts use their exact circular section. Sloping handrails use
  // the same endpoints and radius that render the beam.
  if(b.a[0]===b.b[0]&&b.a[1]===b.b[1]){if(Math.hypot(x-b.a[0],z-b.a[1])*M<=b.radius+margin)parts.push({base:Math.min(b.ay,b.by),top:Math.max(b.ay,b.by)});}
  else {const y=b.ay+(b.by-b.ay)*d.t;parts.push({base:y-b.radius,top:y+b.radius});}
 }
 return parts;
}
export function newcastleTreeBlocked(x,z,y=0,bodyHeight=1.64,margin=.12){return trees.some(t=>Math.hypot(x-t.p[0],z-t.p[1])*M<t.radius+margin&&y<t.stemHeight&&y+bodyHeight>0);}
export function newcastleGroundBlocked(x,z,y=0,bodyHeight=1.64,margin=.12,vehicle=false){
 return ownedAt(x,z,margin/M)&&(partsAt(x,z,margin,vehicle).some(s=>y<s.top-.035&&y+bodyHeight>s.base+.015)||!vehicle&&newcastleTreeBlocked(x,z,y,bodyHeight,margin));
}
export function newcastleHeight(x,z,previous,{vehicle=false,bodyHeight=1.64,margin=.12,step=.34}={}){
 if(!ownedAt(x,z,margin/M))return undefined;
 // A foot/body radius reaches the next visible riser before its centre does.
 // Admit that same radius on stair treads, keeping slab and roof edges exact.
 const candidates=[newcastleGroundHeight(x,z,vehicle),...collisionParts(solids,vehicle).filter(s=>s.support&&inside(x,z,s.bounds,s.finish==='step'?margin/M:0)).map(s=>s.top)].filter(h=>Math.abs(previous-h)<=step).sort((a,b)=>b-a);
 for(const h of candidates)if(!newcastleGroundBlocked(x,z,h,bodyHeight,margin,vehicle))return h;
 return newcastleGroundBlocked(x,z,previous,bodyHeight,margin,vehicle)?null:undefined;
}
export function newcastleRoofHeight(x,z){const r=roofs.filter(s=>inside(x,z,s.bounds));return r.length?Math.max(...r.map(s=>s.top)):undefined;}
export function newcastleFlightHeight(x,z,{ignoreTrees=false,vehicle=false}={}){
 if(!ownedAt(x,z))return undefined;let h=Math.max(newcastleGroundHeight(x,z,vehicle),...partsAt(x,z,0,vehicle).map(s=>s.top));
 if(!ignoreTrees&&!vehicle)for(const t of trees)if(Math.hypot(x-t.p[0],z-t.p[1])*M<t.radius)h=Math.max(h,t.stemHeight);return h;
}
export function newcastleCeiling(x,z,floor=0,{vehicle=false}={}){return !ownedAt(x,z)?Infinity:Math.min(Infinity,...partsAt(x,z,0,vehicle).filter(s=>s.top>floor+.05).map(s=>s.base));}
