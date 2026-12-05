import {cabinetGames} from './arcade-art.mjs';

// Castle Park is a deliberately mixed retro arcade. The objects are the same
// cached game definitions used by both Time-Out eras, so art can be shared.
export const castleArcadeGames=cabinetGames;
export const castleArcadeBounds=Object.freeze([238,-732,325,-648]);
export const castleArcadeDoor=Object.freeze({side:'east',center:Object.freeze([325,-690]),halfWidth:4.2/.31/2});
export const castleArcadeFloor=.025;
const unit=.31;
const widthFor=game=>[.87,1.12,1.37,1.59][(game.players||1)-1];
const wide=castleArcadeGames.filter(game=>(game.players||1)>2);
const islandGames=[...wide,...castleArcadeGames.filter(game=>game.players===2),
 ...castleArcadeGames.filter(game=>(game.players||1)===1).reverse()].slice(0,10);
const islandSet=new Set(islandGames),wallGames=castleArcadeGames.filter(game=>!islandSet.has(game));
const perimeter=[
 ...Array.from({length:10},(_,i)=>({p:[248+i*7.1,-726],yaw:0})),
 ...Array.from({length:10},(_,i)=>({p:[248+i*7.1,-654],yaw:Math.PI})),
 ...[-719,-712,-705,-698,-682,-675,-668,-661].map(z=>({p:[244,z],yaw:Math.PI/2}))
];
const island=[
 ...Array.from({length:5},(_,i)=>({p:[263+i*11.5,-710],yaw:Math.PI})),
 ...Array.from({length:5},(_,i)=>({p:[263+i*11.5,-706],yaw:0}))
];
if(wallGames.length!==perimeter.length||islandGames.length!==island.length)
 throw new RangeError('Castle Park expects the shared 38-game upright catalog.');
const fit=(slot,game)=>Object.freeze({...slot,p:Object.freeze(slot.p),game,width:widthFor(game),base:castleArcadeFloor});
export const castleArcadeCabinets=Object.freeze([
 ...perimeter.map((slot,i)=>fit(slot,wallGames[i])),...island.map((slot,i)=>fit(slot,islandGames[i]))
]);
function feature(id,name,game,p,width,depth){
 const approach=[p[0],p[1]-7];
 return Object.freeze({id,name,game,p:Object.freeze(p),yaw:Math.PI,base:castleArcadeFloor,width,depth,
  approach:Object.freeze(approach),
  stop:Object.freeze({id,name,level:0,height:0,p:Object.freeze(approach),target:Object.freeze(p),pitch:-.16,fov:64,outdoor:true,regional:true})});
}
export const castleArcadeFeatures=Object.freeze({
 felix:feature('castle-felix-pinball','Castle Park · Felix pinball','pinball',[275,-672],1.44,2.20),
 thunderBlade:feature('castle-thunder-blade','Castle Park · Thunder Blade','canyon',[297,-672],1.40,2.30)
});
export const castleFeaturedGames=Object.freeze(Object.values(castleArcadeFeatures));
export const castleArcadeStop=Object.freeze({id:'castle-arcade',name:'Castle Park · Retro arcade',
 level:0,height:0,p:Object.freeze([313,-690]),target:Object.freeze([277,-708]),pitch:.035,fov:75,outdoor:true,regional:true});
export const castleArcadeStops=Object.freeze([castleArcadeStop,...Object.values(castleArcadeFeatures).map(item=>item.stop)]);

export function insideCastleArcade(x,z,height=0){
 const [w,n,e,s]=castleArcadeBounds;
 return x>w+.8&&x<e-.8&&z>n+.8&&z<s-.8&&Math.abs(height)<.35;
}
function inBody(x,z,item,halfWidth,back,front,padding=.16){
 const dx=(x-item.p[0])*unit,dz=(z-item.p[1])*unit,c=Math.cos(item.yaw),s=Math.sin(item.yaw);
 const u=dx*c-dz*s,v=dx*s+dz*c;
 return Math.abs(u)<halfWidth+padding&&v>back-padding&&v<front+padding;
}
export function castleArcadeBlocked(x,z,height=0){
 if(!insideCastleArcade(x,z,height))return false;
 return castleArcadeCabinets.some(item=>inBody(x,z,item,item.width/2,-.40,.57))||
  Object.values(castleArcadeFeatures).some(item=>inBody(x,z,item,item.width/2,-item.depth/2,item.depth/2));
}
export function nearbyCastleArcadeFeature(x,z,height=0){
 if(!insideCastleArcade(x,z,height))return null;
 return Object.values(castleArcadeFeatures).find(item=>Math.hypot(x-item.approach[0],z-item.approach[1])*unit<2.3)??null;
}
