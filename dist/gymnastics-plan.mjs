// Photo-guided, playable interpretation of the former Arts & Humanities block.
// Plan positions use the campus .31 m grid. Local gym dimensions and heights
// are metres; the retained street and quad remain outside this footprint.
const M=.31,F=Object.freeze,point=p=>F([...p]),rect=b=>F([...b]);
const bounds=rect([1375,-1470,1454,-1245]),width=(bounds[2]-bounds[0])*M,length=(bounds[3]-bounds[1])*M;
export const gymnasticsPoint=(u,v)=>point([bounds[0]+u/M,bounds[1]+v/M]);
export const gymnasticsLocal=(x,z)=>point([(x-bounds[0])*M,(z-bounds[1])*M]);
const localRect=b=>rect([bounds[0]+b[0]/M,bounds[1]+b[1]/M,bounds[0]+b[2]/M,bounds[1]+b[3]/M]);
const inside=(x,z,b)=>x>=b[0]&&x<=b[2]&&z>=b[1]&&z<=b[3];
const solids=[],roundSolids=[],roofs=[];
function volume(id,local,bottom,top,kind='gym-equipment',support=false){
 const s=F({id:'gym-'+id,bounds:localRect(local),bottom,top,kind});solids.push(s);
 if(support)roofs.push(F({id:s.id,bounds:s.bounds,height:top,kind}));return s;
}
function post(id,u,v,radius,bottom,top){
 const p=F({id:'gym-'+id,p:gymnasticsPoint(u,v),radius,bottom,top,kind:'gym-post'});roundSolids.push(p);return p;
}
const wall=.30,wallTop=11.6,windowBottom=7.25,windowTop=10.35,doorWidth=4.2,doorHeight=2.95;
// Both entries lead to usable circulation space: the north entry clears the
// scoreboard, and the south entry meets the aisle beside the foam pit.
const doors=F([
 F({id:'north',p:gymnasticsPoint(14,0),local:point([14,0]),normal:point([0,-1]),width:doorWidth,height:doorHeight}),
 F({id:'south',p:gymnasticsPoint(15.7,length),local:point([15.7,length]),normal:point([0,1]),width:doorWidth,height:doorHeight})
]);
const shell=[];
for(const [id,b]of [['west',[0,0,wall,length]],['east',[width-wall,0,width,length]]]){
 shell.push(volume('wall-'+id,b,0,windowBottom,'gym-wall'));
 shell.push(volume('lintel-'+id,b,windowTop,wallTop,'gym-wall'));
 shell.push(volume('clerestory-'+id,b,windowBottom,windowTop,'gym-window'));
}
for(const door of doors){
 const [u,v]=door.local,n=v===0?0:length-wall,s=n+wall,left=u-door.width/2,right=u+door.width/2;
 for(const [side,b]of [['west',[0,n,left,s]],['east',[right,n,width,s]]])shell.push(volume('wall-'+door.id+'-'+side,b,0,windowBottom,'gym-wall'));
 shell.push(volume('entrance-header-'+door.id,[left,n,right,s],door.height,windowBottom,'gym-wall'));
 shell.push(volume('lintel-'+door.id,[0,n,width,s],windowTop,wallTop,'gym-wall'));
 shell.push(volume('clerestory-'+door.id,[0,n,width,s],windowBottom,windowTop,'gym-window'));
}
const roof=volume('roof',[0,0,width,length],wallTop,11.86,'gym-roof',true);
const trusses=F([3,12.2,21.4,30.6,39.8,49,58.2,67.4].map((v,i)=>{
 const bottom=9.55,top=11.24;
 const lower=volume('truss-lower-'+i,[wall,v-.085,width-wall,v+.085],bottom,bottom+.17,'gym-steel');
 const upper=volume('truss-upper-'+i,[wall,v-.085,width-wall,v+.085],top-.17,top,'gym-steel');
 const columns=F([.46,width-.46].map((u,j)=>volume('truss-column-'+i+'-'+j,[u-.09,v-.10,u+.09,v+.10],0,bottom,'gym-steel')));
 return F({v,bottom,top,lower,upper,columns});
}));
const ducts=F([15.1,32.5,49.9,65.8].map((v,i)=>{
 const radius=.30,runY=10.72,dropU=width-.88,dropBottom=5.8;
 volume('duct-run-'+i,[.75,v-radius,dropU,v+radius],runY-radius,runY+radius,'gym-duct');
 volume('duct-drop-'+i,[dropU-radius,v-radius,dropU+radius,v+radius],dropBottom,runY,'gym-duct');
 return F({v,radius,runY,dropU,dropBottom});
}));
const mat=(id,b,top=.12)=>F({id,bounds:rect(b),solid:volume(id,b,0,top,'gym-mat',true),height:top});
const mats=F([
 // Keep both ropes in their northwest bay, with room beside the north floor.
 mat('rope-landing',[1.8,3.1,8.9,12.5]),
 mat('beam-landing-a',[2.0,19.2,9.25,27.0]),mat('beam-landing-b',[2.0,29.2,9.25,37.0]),mat('beam-landing-c',[2.0,39.2,9.25,47.0]),
 mat('bars-landing-a',[15.0,20.0,22.15,29.0]),mat('bars-landing-b',[15.0,32.0,22.15,41.0]),
 mat('vault-landing',[17.5,44.5,22.15,51.3],.22),
 mat('spring-floor',[9.1,1.0,23.7,15.6],.075),
 mat('vault-runway',[19.0,53.5,21.7,66.8],.055)
]);
const beams=F([23.1,33.1,43.1].map((v,i)=>{
 const u=5.6,height=i===2?.62:1.25;
 const surface=volume('balance-beam-'+i,[u-.055,v-2.5,u+.055,v+2.5],height-.16,height,'gym-beam');
 const feet=F([-1.8,1.8].map((d,j)=>volume('beam-foot-'+i+'-'+j,[u-.65,v+d-.18,u+.65,v+d+.18],.12,.26,'gym-steel')));
 const supports=F([-1.8,1.8].map((d,j)=>post('beam-upright-'+i+'-'+j,u,v+d,.045,.24,height-.12)));
 return F({u,v,height,length:5,surface,feet,supports});
}));
const bars=F([
 F({id:'uneven-bars',u:18.5,v:24.5,bars:F([F({cross:-1.0,height:1.7}),F({cross:1.0,height:2.55})])}),
 F({id:'high-bar',u:18.5,v:36.5,bars:F([F({cross:0,height:2.75})])})
].map((bar,i)=>{
 const posts=[],rails=[];
 for(const [j,b]of bar.bars.entries()){
  for(const side of [-1,1])posts.push(post('bar-upright-'+i+'-'+j+'-'+side,bar.u+side*1.35,bar.v+b.cross,.055,.12,b.height));
  rails.push(volume('bar-rail-'+i+'-'+j,[bar.u-1.4,bar.v+b.cross-.035,bar.u+1.4,bar.v+b.cross+.035],b.height-.035,b.height+.035,'gym-steel'));
 }
 return F({...bar,posts:F(posts),rails:F(rails)});
}));
const pit=F({bounds:rect([5.75,53.225,14.25,65.775]),depth:.9,rimHeight:.62,
 solid:volume('foam-pit',[5.75,53.225,14.25,65.775],-.9,.92,'gym-pit'),blockSize:.36});
const vault=F({u:19.85,v:48.0,height:1.34,
 pedestal:volume('vault-pedestal',[19.4,47.65,20.3,48.35],.22,1.15,'gym-vault'),
 table:volume('vault-table',[19.1,47.5,20.6,48.5],1.15,1.34,'gym-vault')});
const stacks=F([[.8,15.8,3.5,18.2],[18.9,16.8,22.1,18.7],[.8,67.8,5.8,69.1]].map((b,i)=>F({bounds:rect(b),height:i===1?1.42:1.05,solid:volume('stored-mats-'+i,b,0,i===1?1.42:1.05,'gym-stacked-mats')})));
export const gymRopePlan=F([3.8,7.7].map((u,i)=>F({id:'gym-rope-'+(i+1),p:gymnasticsPoint(u,6.5),stance:gymnasticsPoint(u,7.1),
 baseHeight:.12,maxHeight:7,anchorHeight:9.5,ropeBottom:.20,approachRadius:1.65,climbSpeed:1.65,lowerSpeed:2.0})));
const ropeAnchor=volume('rope-anchor',[2.735,6.435,8.765,6.565],9.435,9.565,'gym-steel');
const ropeHangers=F([2.8,8.7].map((u,i)=>post('rope-hanger-'+i,u,6.5,.04,9.5,wallTop)));
// A playful game board with ten celebrated artistic gymnasts. These points
// and their order are authored game details, not real competition results.
export const gymGameScores=F([
 F({rank:1,name:'Major Kim G.',score:10000}),
 F({rank:2,name:'Simone Biles',score:8650}),F({rank:3,name:'Kohei Uchimura',score:8200}),
 F({rank:4,name:'Nadia Comaneci',score:7750}),F({rank:5,name:'Nikolai Andrianov',score:7300}),
 F({rank:6,name:'Larisa Latynina',score:6850}),F({rank:7,name:'Sawao Kato',score:6400}),
 F({rank:8,name:'Vera Caslavska',score:5950}),F({rank:9,name:'Boris Shakhlin',score:5500}),
 F({rank:10,name:'Olga Korbut',score:5050}),F({rank:11,name:'Vitaly Scherbo',score:4600})
]);
const scoreboard=F({p:gymnasticsPoint(6.2,.34),normal:point([0,1]),width:9.4,height:3.7,y:3.65,
 solid:volume('scoreboard',[1.5,.30,10.9,.48],1.8,5.5,'gym-scoreboard')});
const entranceSigns=F(doors.map(door=>{
 const [u,v]=door.local,face=v+door.normal[1]*.12;
 return F({id:door.id,p:gymnasticsPoint(u,face+door.normal[1]*.065),normal:door.normal,y:3.8,width:10.8,height:.86,
  solid:volume('entrance-sign-'+door.id,[u-5.4,face-.06,u+5.4,face+.06],3.37,4.23,'gym-sign')});
}));
const entranceSign=entranceSigns[1];
export const gymnasticsStops=F([
 F({id:'gymnastics-building',name:'Gymnastics building',directoryName:'Gymnastics building · South entrance',p:gymnasticsPoint(15.7,length+8),target:doors[1].p,height:0,level:0,pitch:.16,fov:72,outdoor:true,regional:true,shared:true}),
 F({id:'gymnastics-interior',name:'Gymnastics building · Training floor',directoryName:'Gymnastics building · Training floor',p:gymnasticsPoint(11.9,50.2),target:gymnasticsPoint(13.0,18.0),height:0,level:0,pitch:.12,fov:74,outdoor:false,regional:true,shared:true}),
 F({id:'gymnastics-ropes',name:'Gymnastics building · Northwest ropes',directoryName:'Gymnastics building · Ropes and game scores',p:gymnasticsPoint(8.4,7.1),target:gymnasticsPoint(5.4,.5),height:.12,level:0,pitch:.23,fov:72,outdoor:false,regional:true,shared:true})
]);
export const insideGymnasticsBuilding=(x,z,height=0)=>inside(x,z,localRect([wall,wall,width-wall,length-wall]))&&height>=-.1&&height<wallTop-.4;
export const gymnasticsBuilding=F({id:'arts',name:'Gymnastics building',bounds,width,length,wall,wallTop,windowBottom,windowTop,
 door:doors[1],doors,
 envelope:F({id:'gym-envelope',bounds,bottom:0,top:11.86}),shell:F(shell),roof,trusses,ducts,mats,beams,bars,pit,vault,stacks,scoreboard,entranceSign,entranceSigns,ropes:gymRopePlan,ropeAnchor,ropeHangers,
 solids:F(solids),roundSolids:F(roundSolids),roofs:F(roofs),stops:gymnasticsStops,
 routes:F([
 F([[1388,-1222],[doors[1].p[0],-1222],doors[1].p,gymnasticsPoint(15.7,66.6),gymnasticsPoint(15.5,51.8),gymnasticsPoint(11.9,51.8),gymnasticsPoint(11.9,17.8),gymnasticsPoint(10.9,13.8),gymnasticsPoint(8.4,7.1)].map(point)),
 F([[1348,-1465],[1348,-1482],[doors[0].p[0],-1482],doors[0].p,gymnasticsPoint(14,13.8),gymnasticsPoint(11.9,17.8)].map(point)),
 F([gymnasticsPoint(11.9,49.6),gymnasticsPoint(11.9,51.5),gymnasticsPoint(1.1,51.5),gymnasticsPoint(1.1,18.7),gymnasticsPoint(11.9,18.7)].map(point)),
 F([gymnasticsPoint(11.9,49.6),gymnasticsPoint(14,49.6),gymnasticsPoint(14,18.3),gymnasticsPoint(11.9,18.3)].map(point)),
 F([[11.9,49.6],[11.9,51.8],[4.5,51.8],[4.5,66.6],[15.5,66.6],[15.5,51.8],[11.9,51.8]].map(p=>gymnasticsPoint(...p))),
 F([[11.9,17.8],[11.9,15.1],[22.9,15.1],[22.9,1.9],[10.0,1.9],[10.0,13.8],[8.4,7.1]].map(p=>gymnasticsPoint(...p)))
 ])});
