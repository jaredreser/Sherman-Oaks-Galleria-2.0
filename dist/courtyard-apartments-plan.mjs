import {collisionParts} from './vehicle-scenery-policy.mjs';
// The supplied apartment photographs, fitted to the clear parcel north of the
// college approach. Horizontal coordinates are .31 m units; +z faces south.
// The same hard parts supply the renderer, walking, driving and roof support.
const M=.31,F=Object.freeze,P=p=>F([...p]),B=b=>F([...b]);
const inside=(x,z,b,m=0)=>x>=b[0]-m&&x<=b[2]+m&&z>=b[1]-m&&z<=b[3]+m;
const rect=b=>F([[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]].map(P));
const solids=[],beams=[],roofs=[],walls=[],steps=[],gallerySlabs=[],railRuns=[];
function solid(id,b,base,top,finish='stucco',support=false){const s=F({id,bounds:B(b),base,top,finish,support});solids.push(s);return s;}
function wall(id,b,base=.64,top=6.98,finish='stucco'){const s=solid(id,b,base,top,finish);walls.push(s);return s;}
function line(id,a,ay,b,by,radius=.024,finish='iron'){const s=F({id,a:P(a),ay,b:P(b),by,radius,finish});beams.push(s);return s;}
function rail(id,a,b,base,height=1.02){
 const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),count=Math.max(1,Math.ceil(length*M/.28));
 line(id+'-top',a,base+height,b,base+height,.026);line(id+'-bottom',a,base+.12,b,base+.12,.018);
 for(let i=0;i<=count;i++){const p=[a[0]+dx*i/count,a[1]+dz*i/count];line(id+'-bar-'+i,p,base+.12,p,base+height,.012);}
 railRuns.push(F({id,a:P(a),b:P(b),base,height}));
}
function flatRoof(id,b){const s=solid(id,b,6.98,7.14,'roof',true);const r=F({...s,kind:'flat',eave:7.14,thickness:.16});roofs.push(r);return r;}
function hip(id,b,top){const r=F({id,bounds:B(b),kind:'hip',eave:7.14,top,thickness:.16});roofs.push(r);return r;}

wall('west-long-wing',[628,-1182,674,-1091]);wall('east-long-wing',[710,-1182,758,-1091]);
wall('rear-crossbar',[674,-1182,710,-1163]);
wall('front-west-end',[628,-1091,643,-1085],.64,6.98,'siding');
wall('front-east-end',[743,-1091,758,-1085],.64,6.98,'siding');
wall('entrance-west-pier',[674,-1101,687,-1085]);wall('entrance-east-pier',[697,-1101,710,-1085]);
wall('entrance-upper-bay',[674,-1101,710,-1085],3.62,6.98);
// A visible plinth supports the slightly raised first residential floor.
for(const w of [...walls])if(w.base===.64)solid(w.id+'-plinth',w.bounds,0,.64,'plinth');

const court=B([674,-1163,710,-1101]),entranceBounds=B([687,-1101,697,-1078]),entryPath=B([687,-1070,697,-1052]);
solid('court-floor',court,0,.64,'paving',true);solid('entry-floor',entranceBounds,0,.64,'paving',true);
for(let i=0;i<4;i++){
 const s=-1070-i*2,n=s-2;
 steps.push(solid('front-entry-step-'+i,[687,n,697,s],0,(i+1)*.16,'step',true));
}
// Solid white fronts, side returns and recessed dark windows are the facade's
// most recognizable details. Both stacks are actual slabs and parapets.
const balconies=[];
for(const floor of [.64,3.84])for(const [side,w,e] of [['west',644,672],['east',712,741]]){
 const id=side+'-front-balcony-'+floor,b=B([w,-1091,e,-1082]);
 balconies.push(F({id,bounds:b,floor}));
 gallerySlabs.push(solid(id+'-floor',b,floor-.18,floor,'balcony',true));
 solid(id+'-front',[w,-1082.5,e,-1081.9],floor,floor+1.0,'balcony');
 solid(id+'-west',[w,-1091,w+.55,-1082],floor,floor+1.0,'balcony');
 solid(id+'-east',[e-.55,-1091,e,-1082],floor,floor+1.0,'balcony');
}
for(const [id,b] of [['west',[674,-1163,680,-1101]],['east',[704,-1163,710,-1101]],['rear',[674,-1163,710,-1157]],['front',[674,-1107,710,-1101]]])
 gallerySlabs.push(solid('upper-'+id+'-gallery',b,3.62,3.84,'gallery',true));
rail('upper-west-rail',[680,-1157],[680,-1107],3.84);
rail('upper-east-rail',[704,-1157],[704,-1107],3.84);
rail('upper-front-rail',[680,-1107],[704,-1107],3.84);
rail('upper-rear-west-rail',[680,-1157],[682,-1157],3.84);
rail('upper-rear-east-rail',[687,-1157],[704,-1157],3.84);

// A straight twenty-tread stair reaches the rear gallery through a real gap.
// The visible .20 m tread undersides allow height-aware passage below it.
const stairFlight=F({bounds:B([682,-1153,687,-1131]),start:P([684.5,-1131]),end:P([684.5,-1153]),base:.64,top:3.84,count:20});
for(let i=0;i<20;i++){
 const s=-1131-i*1.1,n=s-1.1,top=.64+(i+1)*.16;
 steps.push(solid('gallery-step-'+i,[682,n,687,s],top-.20,top,'step',true));
 for(const x of [682,687])line('gallery-stair-post-'+i+'-'+x,[x,(n+s)/2],top,[x,(n+s)/2],top+.94,.018);
}
for(const x of [682,687])line('gallery-stair-hand-'+x,[x,-1131],1.64,[x,-1153],4.84,.026);
gallerySlabs.push(solid('gallery-stair-landing',[682,-1157,687,-1153],3.62,3.84,'gallery',true));
rail('stair-landing-west',[682,-1157],[682,-1153],3.84);rail('stair-landing-east',[687,-1157],[687,-1153],3.84);

flatRoof('west-flat-roof',[626,-1184,681,-1105]);flatRoof('east-flat-roof',[703,-1184,760,-1105]);
flatRoof('rear-flat-roof',[674,-1184,710,-1157]);flatRoof('front-flat-roof',[626,-1107,760,-1080]);
// About 22.5 degrees keeps the photographed stepped tile silhouette visible
// from walking height while retaining the original eaves and flat roof decks.
hip('front-west-low-cap',[626,-1107,644,-1080],8.30);
hip('front-west-high-cap',[644,-1110,675,-1079],9.14);
hip('front-central-cap',[675,-1104,709,-1080],8.68);
hip('front-east-high-cap',[709,-1110,742,-1079],9.14);
hip('front-east-low-cap',[742,-1107,760,-1080],8.30);
hip('rear-central-cap',[680,-1185,704,-1169],8.03);
// The two small tiled inward projections seen in the aerial remain above
// the open ground court, with shared upper slabs, posts and edge railings.
for(const [side,w,e,edge] of [['west',674,686,686],['east',698,710,698]]){
 const b=[w,-1129,e,-1115];
 gallerySlabs.push(solid(side+'-court-balcony',b,3.62,3.84,'gallery',true));
 hip(side+'-court-canopy',[w-1,-1130,e+1,-1114],7.75);
 for(const z of [-1128,-1116])solid(side+'-canopy-post-'+z,[edge-.26,z-.26,edge+.26,z+.26],3.84,7.14,'trim');
 rail(side+'-court-balcony-rail',[edge,-1129],[edge,-1115],3.84);
 rail(side+'-court-balcony-north',[Math.min(edge,side==='west'?680:704),-1129],[Math.max(edge,side==='west'?680:704),-1129],3.84);
 rail(side+'-court-balcony-south',[Math.min(edge,side==='west'?680:704),-1115],[Math.max(edge,side==='west'?680:704),-1115],3.84);
}
for(const [id,b] of [['west',[626,-1184,627,-1107]],['east',[759,-1184,760,-1107]],['rear',[627,-1184,759,-1183]]])
 solid('flat-roof-parapet-'+id,b,7.14,7.34,'trim');
for(const [i,p] of [[640,-1169],[657,-1156],[640,-1137],[652,-1120],[731,-1169],[746,-1154],[730,-1139],[745,-1121]].entries())
 solid('roof-hvac-'+i,[p[0]-2.3,p[1]-2.0,p[0]+2.3,p[1]+2.0],7.14,7.70,'hvac');
// Slim folded gates stay to the sides, leaving the entrance genuinely open.
for(const x of [687.35,696.65])rail('folded-entry-'+x,[x,-1085],[x,-1090],.64,2.30);
for(const x of [686.6,697.4]){
 line('entry-step-hand-'+x,[x,-1069.7],.96,[x,-1078],1.60,.026);
 for(const [z,y] of [[-1070,.16],[-1074,.48],[-1078,.64]])line('entry-step-post-'+x+'-'+z,[x,z],y,[x,z],y+.92,.024);
}
const trees=F([
 {id:'front-west-tree',p:P([642,-1069]),radius:.20,stemHeight:4.65,height:8.15,crown:2.60,yaw:.3},
 {id:'front-middle-tree',p:P([716,-1069]),radius:.18,stemHeight:4.10,height:7.25,crown:2.45,yaw:1.1},
 {id:'front-east-tree',p:P([748,-1068]),radius:.16,stemHeight:3.65,height:6.55,crown:2.10,yaw:2.5},
 {id:'courtyard-tree',p:P([697,-1144]),radius:.13,stemHeight:3.4,height:5.75,crown:1.65,yaw:1.9,base:.64}
].map(F));
const hedges=F([B([630,-1077,684,-1073]),B([700,-1077,756,-1073])]);
const gardenBeds=F([B([694,-1150,701,-1138]),B([675,-1130,679,-1117]),B([705,-1130,709,-1117])]);
export const courtyardApartments=F({
 id:'courtyard-apartments',name:'Courtyard apartments',bounds:B([621,-1192,766,-1058]),building:B([628,-1182,758,-1082]),
 outline:rect([628,-1182,758,-1082]),floors:F([.64,3.84]),stories:2,roofTop:Math.max(...roofs.map(r=>r.top)),
 walls:F(walls),solids:F(solids),beams:F(beams),roofs:F(roofs),steps:F(steps),gallerySlabs:F(gallerySlabs),railRuns:F(railRuns),balconies:F(balconies),stairFlight,trees,hedges,gardenBeds,
 court,entranceBounds,entryPath,entrance:P([692,-1085]),entranceClearHeight:2.98,
 northeastDoorLabel:F({door:P([700.8,-1162.94]),p:P([700.8,-1162.76]),floor:.64,heading:0,
  lines:F([F({text:'THE OLD PLACE',y:2.34,width:.74}),F({text:'On that mug',y:2.15,width:.50})])}),
 visitorStop:F({id:'courtyard-apartments',name:'Courtyard apartments',p:P([693,-990]),target:P([693,-1120]),height:0,level:0,pitch:.08,fov:56,outdoor:true,regional:true,shared:true,description:'The south-facing terracotta-roof apartments east of Sepulveda, south of Costco.'}),
 courtyardStop:F({id:'courtyard-apartments-court',name:'Apartment garden courtyard',p:P([692,-1106]),target:P([692,-1156]),height:.64,level:0,pitch:.12,fov:68,outdoor:true,regional:true,shared:true,description:'The narrow shared garden court behind the tiled apartment frontage.'}),
 discovery:F({p:P([692,-1080]),height:.64}),
 walkRoute:F([[692,-1051],[692,-1065],[692,-1071],[692,-1073],[692,-1075],[692,-1077],[692,-1080],[692,-1095],[692,-1110],[692,-1158]].map(P))
});
export const courtyardReservedAt=(x,z,m=0)=>inside(x,z,courtyardApartments.bounds,m);
const ownedAt=(x,z,m=0)=>courtyardReservedAt(x,z,m)||inside(x,z,entryPath,m);
export function courtyardRoofPlaneHeight(r,x,z){
 if(r.kind==='flat')return r.top;
 const [w,n,e,s]=r.bounds,half=Math.min(e-w,s-n)/2,inset=Math.max(0,Math.min(x-w,e-x,z-n,s-z));
 return r.eave+(r.top-r.eave)*Math.min(1,inset/half);
}
// Vertex order faces downward; the renderer reverses it for the upper skin.
export function courtyardRoofFaces(r){
 const [w,n,e,s]=r.bounds,h=r.eave,t=r.top;
 if(r.kind==='flat')return [[[w,t,n],[e,t,n],[e,t,s],[w,t,s]]];
 if(e-w>=s-n){const z=(n+s)/2,a=w+(s-n)/2,b=e-(s-n)/2;
  return [[[w,h,n],[e,h,n],[b,t,z],[a,t,z]],[[e,h,n],[e,h,s],[b,t,z]],[[e,h,s],[w,h,s],[a,t,z],[b,t,z]],[[w,h,s],[w,h,n],[a,t,z]]];}
 const x=(w+e)/2,a=n+(e-w)/2,b=s-(e-w)/2;
 return [[[w,h,n],[e,h,n],[x,t,a]],[[e,h,n],[e,h,s],[x,t,b],[x,t,a]],[[e,h,s],[w,h,s],[x,t,b]],[[w,h,s],[w,h,n],[x,t,a],[x,t,b]]];
}
function segmentDistance(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/l)):0;return{distance:Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)*M,t};}
function partsAt(x,z,margin=0,vehicle=false){const parts=[],m=margin/M;
 for(const s of collisionParts(solids,vehicle))if(inside(x,z,s.bounds,m))parts.push(s);
 for(const r of roofs)if(r.kind==='hip'&&inside(x,z,r.bounds)){const top=courtyardRoofPlaneHeight(r,x,z);parts.push({base:top-r.thickness,top});}
 for(const b of collisionParts(beams,vehicle)){const d=segmentDistance(x,z,b.a,b.b);if(d.distance>b.radius+margin)continue;
  if(b.a[0]===b.b[0]&&b.a[1]===b.b[1])parts.push({base:Math.min(b.ay,b.by),top:Math.max(b.ay,b.by)});
  else{const y=b.ay+(b.by-b.ay)*d.t;parts.push({base:y-b.radius,top:y+b.radius});}
 }return parts;
}
export function courtyardGroundHeight(x,z){return inside(x,z,court)||inside(x,z,entranceBounds)?.64:inside(x,z,entryPath)?.02:0;}
export function courtyardTreeBlocked(x,z,y=0,bodyHeight=1.64,margin=.12){return trees.some(t=>Math.hypot(x-t.p[0],z-t.p[1])*M<t.radius+margin&&y<t.stemHeight+(t.base||0)&&y+bodyHeight>(t.base||0));}
export function courtyardGroundBlocked(x,z,y=0,bodyHeight=1.64,margin=.12,vehicle=false){return ownedAt(x,z,margin/M)&&(partsAt(x,z,margin,vehicle).some(s=>y<s.top-.035&&y+bodyHeight>s.base+.015)||!vehicle&&courtyardTreeBlocked(x,z,y,bodyHeight,margin));}
export function courtyardHeight(x,z,previous,{vehicle=false,bodyHeight=1.64,margin=.12,step=.34}={}){
 if(!ownedAt(x,z,margin/M))return undefined;
 const candidates=[courtyardGroundHeight(x,z),...collisionParts(solids,vehicle).filter(s=>s.support&&inside(x,z,s.bounds,s.finish==='step'?margin/M:0)).map(s=>s.top),...roofs.filter(r=>r.kind==='hip'&&inside(x,z,r.bounds)).map(r=>courtyardRoofPlaneHeight(r,x,z))]
  .filter(h=>Math.abs(previous-h)<=step).sort((a,b)=>b-a);
 for(const h of candidates)if(!courtyardGroundBlocked(x,z,h,bodyHeight,margin,vehicle))return h;
 return courtyardGroundBlocked(x,z,previous,bodyHeight,margin,vehicle)?null:undefined;
}
export function courtyardRoofHeight(x,z){const a=roofs.filter(r=>inside(x,z,r.bounds));return a.length?Math.max(...a.map(r=>courtyardRoofPlaneHeight(r,x,z))):undefined;}
export function courtyardFlightHeight(x,z,{ignoreTrees=false,vehicle=false}={}){
 if(!ownedAt(x,z))return undefined;let h=Math.max(courtyardGroundHeight(x,z),...partsAt(x,z,0,vehicle).map(s=>s.top));
 if(!ignoreTrees&&!vehicle)for(const t of trees)if(Math.hypot(x-t.p[0],z-t.p[1])*M<t.radius)h=Math.max(h,t.stemHeight+(t.base||0));return h;
}
export function courtyardCeiling(x,z,floor=0,{vehicle=false}={}){return !ownedAt(x,z)?Infinity:Math.min(Infinity,...partsAt(x,z,0,vehicle).filter(s=>s.top>floor+.05).map(s=>s.base));}
