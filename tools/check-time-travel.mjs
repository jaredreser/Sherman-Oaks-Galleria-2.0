// Run with node tools/check-time-travel.mjs. These checks use the same era
// decisions and screen entry geometry as the walking controls.
import assert from 'node:assert/strict';
import {createTimeTravelState,requestEraChange,unlockTimeTravel,unlockEraSwitching,refreshTimeTravelAllowance,DELOREAN_MESSAGE,TIME_TRAVEL_LIMIT} from '../dist/time-travel.mjs';
import {makeAuditoriumPlan} from '../dist/auditorium.mjs';
import {pacificAuditorium,heightAt,RISE} from '../dist/plan.mjs';

assert.equal(DELOREAN_MESSAGE,'If you want to keep traveling through time, you’ll need to find your DeLorean. Can you remember where you parked it?','The requested reminder text must remain exact');
assert.equal(TIME_TRAVEL_LIMIT,5,'The first five counted era changes remain available');
let state=createTimeTravelState();
const loaded=requestEraChange(state,'photo',{count:false});
assert(loaded.allowed&&loaded.changed);
assert.equal(loaded.state.switches,0,'Loading a bookmarked era must not consume a trip');
assert.deepEqual(state,{era:'brick',switches:0,unlocked:false},'New visits start in the 1980s and decisions must not mutate their input');
assert.strictEqual(requestEraChange(state,state.era).state,state);
assert.equal(requestEraChange(state,state.era).changed,false);
assert.equal(requestEraChange(state,'wilderness',{count:false}).allowed,false,'A bookmark cannot bypass the 1800s unlock');
for(const switches of [1,5,8]){
 const spent={era:'brick',switches,unlocked:false},refilled=refreshTimeTravelAllowance(spent);
 assert.deepEqual(refilled,{era:'brick',switches:0,unlocked:false});
 assert.equal(spent.switches,switches,'Refreshing the allowance must not mutate its input');
 assert(requestEraChange(refilled,'photo').allowed);
 assert.equal(requestEraChange(refilled,'wilderness').allowed,false,'A refill cannot unlock the 1800s');
 const unlimited=unlockTimeTravel(spent);
 assert.strictEqual(refreshTimeTravelAllowance(unlimited),unlimited,'Unlimited travel needs no refill');
 const shortcut=unlockEraSwitching(spent);
 assert.strictEqual(refreshTimeTravelAllowance(shortcut),shortcut,'Lighting preserves the established logo shortcut');
 assert(requestEraChange(shortcut,'modern').allowed,'The logo shortcut preserves unlimited developed-era travel');
 assert.equal(requestEraChange(shortcut,'wilderness').allowed,false,'The logo shortcut does not grant the separate DeLorean unlock');
}

for(const initialEra of ['photo','brick','modern']){
 state=createTimeTravelState(initialEra);
 for(let trip=1;trip<=TIME_TRAVEL_LIMIT;trip++){
  const result=requestEraChange(state,state.era==='photo'?'brick':'photo');
  assert(result.allowed,'All five initial trips must succeed');
  state=result.state;assert.equal(state.switches,trip);
 }
 if(state.era==='photo'){
  const backward=requestEraChange(state,'brick');
  assert(backward.allowed,'Backward travel remains available after five trips');
  state=backward.state;assert.equal(state.switches,6);
 }
 const blocked=requestEraChange(state,'photo');
 assert.equal(blocked.allowed,false);
 assert.equal(blocked.changed,false);
 assert.equal(blocked.message,DELOREAN_MESSAGE);
 assert.strictEqual(blocked.state,state,'A rejected trip must preserve era and counter');
 assert.equal(requestEraChange(state,'photo',{count:false}).allowed,false,'Loading exemption must not bypass the forward restriction');
 assert.equal(requestEraChange(state,'wilderness').allowed,false);
 assert.equal(requestEraChange(state,'brick').changed,false,'Repeatedly selecting the current era consumes no trips');

 const unlocked=unlockTimeTravel(state);
 assert.equal(state.unlocked,false,'Unlock is immutable');
 assert.equal(unlocked.unlocked,true);
 assert.strictEqual(unlockTimeTravel(unlocked),unlocked,'Reentering the car does not reset progress');
 state=unlocked;
 for(let trip=0;trip<60;trip++){
  const era=['wilderness','brick','photo','modern'][trip%4];
  const result=requestEraChange(state,era);
  assert(result.allowed&&result.changed,'Every era remains available after entering the DeLorean');
  state=result.state;assert(state.unlocked);
 }
}
// The rebuilt mall is a normal initial era, and ordering remains chronological.
const initialModern=createTimeTravelState('modern');
assert.deepEqual(initialModern,{era:'modern',switches:0,unlocked:false});
const intoModern=requestEraChange(createTimeTravelState(),'modern',{count:false});
assert(intoModern.allowed&&intoModern.changed);assert.equal(intoModern.state.switches,0);
assert.equal(requestEraChange({...initialModern,switches:5},'photo').allowed,true);
assert.equal(requestEraChange({era:'photo',switches:5,unlocked:false},'modern').allowed,false);
assert.equal(requestEraChange({era:'brick',switches:5,unlocked:false},'modern').message,DELOREAN_MESSAGE);
assert.equal(requestEraChange({era:'photo',switches:4,unlocked:false},'modern').allowed,true);
assert.throws(()=>requestEraChange(state,'night'),RangeError,'Lighting settings are not eras');
assert.throws(()=>createTimeTravelState('wilderness'),RangeError,'The initial state cannot grant the car unlock');

function testPortal(room){
 const at=(x,d)=>room.point(x,d),enter=(a,b)=>room.portalEntered(...a,...b);
 const center=room.middle,depth=room.portal.depth;
 assert(enter(at(center,depth-.06),at(center,depth+.04)),'A normal forward step must enter the portal');
 assert(enter(at(center,depth-1.8),at(center,room.frontWall+.8)),'A long step across the screen must not miss the portal');
 assert(enter(at(center,depth+.02),at(center,depth+.05)),'A walker already in the entry strip can still approach the screen');
 assert(!enter(at(center,depth+.04),at(center,depth-.06)),'Walking away must not trigger the screen');
 assert(!enter(at(center,depth+.02),at(center,depth+.02)),'Standing still must not trigger the screen');
 assert(!enter(at(center-.2,depth+.02),at(center+.2,depth+.02)),'Moving parallel must not trigger the screen');
 assert(!enter(at(center,depth-1),at(center,depth-.1)),'The portal must not activate early');
 assert(!enter(at(room.left-.5,depth-.5),at(center,depth+.5)),'An approach through the left wall must not trigger');
 assert(!enter(at(room.right+.5,depth-.5),at(center,depth+.5)),'An approach through the right wall must not trigger');
 assert(!enter(at(center,room.frontWall+.1),at(center,room.frontWall+.2)),'The screen cannot be entered from outside the auditorium');
 for(const side of [-1,1]){
  const edge=center+side*(room.portal.halfWidth+.18);
  assert(!enter(at(edge,depth-.15),at(edge,depth+.12)),'The curtain outside the graphic is not a portal');
 }
 assert(!room.blocked(...room.portal.p),'The portal must be reached before the screen collision');
 assert(room.blocked(...at(center,room.frontWall-.40)),'The screen keeps its existing collision');
}
testPortal(pacificAuditorium);
// The projection is attached to a rotated, scaled frontage. Keep portal tests
// independent of its current location and orientation in the overall plan.
for(const angle of [.38,Math.PI/2,-1.19]){
 const scale=.37,w=12.5,origin=[134,-42];
 const front={w,point:(u,offset)=>[
  origin[0]+((u-.5)*w*Math.cos(angle)-offset*Math.sin(angle))/scale,
  origin[1]+((u-.5)*w*Math.sin(angle)+offset*Math.cos(angle))/scale
 ]};
 testPortal(makeAuditoriumPlan(front,scale));
}

// Follow the playable center aisle from the existing cinema viewpoint right up
// to the trigger. This catches integration failures with the mall's real floor.
const room=pacificAuditorium;
let previous=room.point(room.middle,10.6),triggered=false;
for(let depth=10.64;depth<=room.portal.depth+.10;depth+=.04){
 const next=room.point(room.middle,depth);
 assert.equal(heightAt(...next,2*RISE),2*RISE,'The route from the viewpoint to the portal must remain walkable');
 if(room.portalEntered(...previous,...next))triggered=true;
 previous=next;
}
assert(triggered,'Walking the actual center aisle must reach the portal');
console.log('Time travel passed: five trips, fresh allowances, forward restriction, immutable decisions, permanent run unlock and 1800s gating.');
console.log('Cinema portal passed: reachable aisle, rotated coordinates, swept entry, no side-wall or reverse triggers, preserved collision.');
