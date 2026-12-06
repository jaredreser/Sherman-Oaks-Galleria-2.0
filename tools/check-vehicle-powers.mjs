// Real fleet identities, production terrain, swept driving and persistent
// damage queries exercise the approved abilities together.
import assert from 'node:assert/strict';
import {createDriveState,advanceCar,activateCarPower,carBody,carExitPoint,fleetHomes} from '../dist/driving.mjs';
import {abilityFor,handlingFor} from '../dist/vehicle-powers.mjs';
import {worldDamage} from '../dist/world-damage.mjs';
import {vehicleRamp} from '../dist/vehicle-ramp-plan.mjs';
import {flightSolidHeight} from '../dist/delorean-flight.mjs';
import {SCALE} from '../dist/plan.mjs';
import {regionalBounds} from '../dist/regional-roads-plan.mjs';
import {garageDeckRise} from '../dist/north-garage-stairs.mjs';
import {northGarageHeight} from '../dist/north-parking.mjs';

const dt=1/60,clear=()=>false;
const home=id=>fleetHomes.find(h=>h.id===id);
const at=(id,x=500,z=1100,yaw=Math.PI/2,y=0)=>createDriveState({...home(id),p:[x,z],yaw,y});
const run=(car,seconds,controls={},blocked=clear,modern=false)=>{
 for(let i=0;i<Math.round(seconds/dt);i++)advanceCar(car,controls,dt,true,blocked,false,modern);
 return car;
};
const close=(a,b,message,tolerance=1e-5)=>assert(Math.abs(a-b)<=tolerance,`${message}: ${a} vs ${b}`);

const expected={'ecto-1':'ghost','optimus-prime':'smash','ferris-ferrari':'race',kitt:'jump','a-team-van':'ramp'};
for(const [id,kind] of Object.entries(expected)){
 assert.equal(abilityFor(id).kind,kind);
 assert.equal(abilityFor(home(id)).kind,kind);
 const state=createDriveState(home(id));
 assert.equal(state.power,kind);assert.equal(state.vehicleId,id);assert.equal(abilityFor({...state}).kind,kind);
 assert.equal(createDriveState(home(id)).raceMode,false,'Fleet resets must start a fresh power state');
}
for(const id of ['tmnt-van','batmobile-1989','lafd-truck-88','angelyne-corvette'])assert.equal(abilityFor(home(id)),null,'Unapproved abilities must not appear');
assert.deepEqual(fleetHomes.slice(33,44).map(h=>h.id||h.profile),['DeLorean','ecto-1','a-team-van','tmnt-van','ferris-ferrari','kitt','batmobile-1989','optimus-prime','lafd-truck-88','angelyne-corvette','montana-realty-van'],'Existing specialty vehicle slots must stay intact');
assert.equal(abilityFor(home('airwolf')).kind,'flight');
assert.equal(fleetHomes[47].id,'airwolf','The helicopter follows all existing vehicles');

// Ecto ignores all supplied obstacles and all real building/road/river floors.
const ghost=at('ecto-1',550,200,-Math.PI/2,8);
run(ghost,9,{forward:true},()=>true);
assert(ghost.x<180,'Ghost drive passes through the office and Galleria');
close(ghost.y,0,'Ghost ground plane');close(ghost.pitch,0,'Ghost stays level');
assert.equal(ghost.airborne,false);assert.equal(activateCarPower(ghost).ok,false,'There is no ghost toggle');
const inWall=at('ecto-1',400,205,0);
assert.equal(carExitPoint(inWall,true),null,'A ghost inside solid construction needs a safe real exit');
assert(carExitPoint(at('ecto-1'),true),'The ghost can be exited on open ground');
const edge=at('ecto-1',regionalBounds[2]-120,1100);edge.speed=54;
run(edge,1,{forward:true,forwardSpeedScale:3},()=>true);
assert(edge.x+carBody(edge).halfLength/SCALE<=regionalBounds[2],'The complete ghost body stays inside the map');
assert.equal(edge.speed,0);run(edge,1,{reverse:true});assert(edge.speed<0,'The map boundary permits reversing away');

// Racing is reversible, keeps the familiar tap tiers, and remains collidable.
for(const tier of [1,2,3]){
 const ferrari=at('ferris-ferrari');
 assert(activateCarPower(ferrari).ok);assert.equal(ferrari.raceMode,true);
 run(ferrari,3.1,{forward:true,forwardSpeedScale:tier});
 close(ferrari.speed,36*tier,'Ferrari race speed follows each tap tier');
 assert(ferrari.speed>18*tier,'Ferrari racing is faster than ordinary road cars at the same tier');
 const before=ferrari.speed;assert(activateCarPower(ferrari).ok);assert.equal(ferrari.raceMode,false);
 advanceCar(ferrari,{forward:true},dt,true);assert(ferrari.speed>before-1,'Leaving racing mode eases momentum down');
}
const braking=at('ferris-ferrari');activateCarPower(braking);braking.speed=36;run(braking,1,{brake:true});
close(braking.speed,12,'Race brakes respond more strongly');assert.equal(handlingFor(braking).acceleration,12);
const collision=at('ferris-ferrari');activateCarPower(collision);collision.speed=108;
const wall=collision.x+(carBody(collision).halfLength+10)/SCALE;
advanceCar(collision,{forward:true,forwardSpeedScale:3},.25,true,x=>x>=wall&&x<=wall+.2/SCALE);
assert(collision.x+carBody(collision).halfLength/SCALE<wall,'Fast racing cannot tunnel through a thin wall');assert.equal(collision.speed,0);

// Turbo Boost is a real arc with a forward impulse, gravity, cooldown and
// collisions. It does not become hover, teleport, or unlimited midair boost.
const kitt=at('kitt',500,1100,0);assert(activateCarPower(kitt).ok);
assert.equal(kitt.jumpKind,'turbo');assert(kitt.speed>=14);assert.equal(activateCarPower(kitt).ok,false);
let apex=0,landed=false;
for(let i=0;i<180;i++){
 advanceCar(kitt,{},dt,true);apex=Math.max(apex,kitt.y);
 if(!kitt.airborne){landed=true;break}
}
assert(apex>4&&apex<4.5,'Turbo Boost follows its specified ballistic arc');assert(landed);close(kitt.y,flightSolidHeight(kitt.x,kitt.z),'KITT lands on the actual road or ground');
assert(kitt.z<1050,'The jump carries KITT forward');assert.equal(kitt.flightMode,'drive');
assert.equal(activateCarPower(kitt).ok,false,'Landing does not skip the short recharge');
run(kitt,1,{brake:true});assert(activateCarPower(kitt).ok,'Cooldown expires while driving or braking');
const closed=at('kitt',400,205,0);assert.equal(activateCarPower(closed).ok,false,'An enclosed building cannot become a jump shortcut');
const unsupported=at('kitt',500,1100,0,3);assert.equal(activateCarPower(unsupported).ok,false,'Turbo Boost requires a real grounded start');
const ceiling=at('kitt',500,1100,0),overhead=(x,z,y)=>y>=2.4&&y<=2.52;
assert(activateCarPower(ceiling,overhead).ok,'Clear initial headroom permits takeoff');
let ceilingApex=0;
for(let i=0;i<180;i++){advanceCar(ceiling,{},dt,true,overhead);ceilingApex=Math.max(ceilingApex,ceiling.y)}
assert(ceilingApex+carBody(ceiling).height<2.4,'A real overhead obstacle stops the rising body');
assert.equal(ceiling.airborne,false,'A ceiling impact falls back onto supported ground');
const jumpWall=at('kitt',500,1100,0);activateCarPower(jumpWall);
const wallZ=jumpWall.z-8/SCALE;
run(jumpWall,2.2,{},(x,z)=>z<=wallZ&&z>=wallZ-.2/SCALE);
assert(jumpWall.z-carBody(jumpWall).halfLength/SCALE>wallZ,'A jump keeps its swept front bumper outside a tall wall');assert.equal(jumpWall.airborne,false);

// A supported roof is a landing surface rather than an invisible ground reset.
const roof=at('kitt',400,205,0);roof.y=flightSolidHeight(roof.x,roof.z)+2;
Object.assign(roof,{airborne:true,jumpKind:'turbo',verticalSpeed:-1,speed:0});
run(roof,2,{});assert.equal(roof.airborne,false);assert(roof.y>5,'Roof landing retains rooftop height');
const roofY=roof.y;run(roof,.3,{forward:true});close(roof.y,roofY,'The supported roof remains driveable after landing');

// Damage is made by real movement and opens the same passage for normal cars.
worldDamage.setEra('brick');vehicleRamp.setEra('brick');
const normal=at(null,500,205,-Math.PI/2);run(normal,4,{forward:true});
assert(normal.x>440&&normal.speed===0,'An intact office wall still stops an ordinary car');
const prime=at('optimus-prime',500,205,-Math.PI/2);
run(prime,6,{forward:true},()=>true);
assert(prime.x<340,'Optimus passes through the office despite all obstacle callbacks');
assert(prime.speed>0,'Smashing keeps momentum');assert(worldDamage.clears(400,205,0,3.9),'The complete truck-height hole remains recorded');
for(const side of [-1,1])assert(worldDamage.clears(400,205+side*1.6/SCALE,0,3.9),'The swept passage clears the trailer width on both sides');
const follower=at(null,500,205,-Math.PI/2);run(follower,5,{forward:true});
assert(follower.x<350,'An ordinary car can use the physical passage after the truck');
worldDamage.setEra('photo');assert(!worldDamage.clears(400,205,0,1.7),'Other eras retain their own buildings');
worldDamage.setEra('brick');assert(worldDamage.clears(400,205,0,1.7),'Switching eras preserves the broken wall');

// A truck below the first garage slab removes the slab above its passage.
// That removed upper face cannot remain an invisible floor for other cars.
const intactDeck=at(null,80,-118,Math.PI/2,garageDeckRise);run(intactDeck,3.5,{forward:true});
assert(intactDeck.x>150,'The intact first deck is initially a connected driving surface');
const belowDeck=at('optimus-prime',265,-118,-Math.PI/2);run(belowDeck,5,{forward:true});
assert(belowDeck.x<170&&belowDeck.y===0,'The truck cuts a passage beneath the first slab');
assert(worldDamage.surfaceRemoved(170,-118,garageDeckRise,{support:true}),'The cut removes the actual upper slab face');
assert(!worldDamage.surfaceRemoved(170,-118,0,{support:true}),'The ground passage remains supported');
const brokenDeck=at(null,80,-118,Math.PI/2,garageDeckRise);run(brokenDeck,3.5,{forward:true});
assert(brokenDeck.x<130&&brokenDeck.speed===0,'A car stops at the removed deck instead of driving on invisible support');
close(brokenDeck.y,garageDeckRise,'A high deck does not snap down through an unsafe floor-height difference');

// Near-floor upward road faces are protected by the same rule as the shader.
// Driving the long truck up a real incline must retain that incline's grade.
const inclineTruck=at('optimus-prime',-20,-98.5,Math.PI/2);run(inclineTruck,5,{forward:true});
assert(inclineTruck.x>90&&inclineTruck.y>garageDeckRise-.05,'Optimus follows the garage incline to the next deck');
const slopeHeight=northGarageHeight(45,-98.5,garageDeckRise*50/95);
assert(Number.isFinite(slopeHeight));
assert(!worldDamage.surfaceRemoved(45,-98.5,slopeHeight,{support:true}),'The inclined road remains visibly supported after the truck passes');
const inclineFollower=at(null,-20,-98.5,Math.PI/2);run(inclineFollower,4.5,{forward:true});
assert(inclineFollower.x>90&&inclineFollower.y>garageDeckRise-.05,'An ordinary car follows the preserved grade after the truck');
console.log('Vehicle powers passed: identity/reset state, automatic flat ghost with safe exits and map bounds, racing/tap tiers/braking/sweeps, ballistic KITT cooldown/collision/roof landings, and persistent truck passages used by ordinary cars.');
