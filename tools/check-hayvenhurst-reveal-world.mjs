// Exercise actual world geometry and mobility with the three houses locked
// and revealed. Canvas is stubbed only for procedural lettering artwork.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import * as T from '../dist/vendor/three.module.min.js';
import {world,SCALE,heightAt} from '../dist/plan.mjs';
import {hayvenhurstHouse,southernHouseRoofHeight} from '../dist/hayvenhurst-house-plan.mjs';
import {hayvenhurstRanch,ranchRoofHeight} from '../dist/hayvenhurst-ranch-plan.mjs';
import {hayvenhurstEndHouse,endHouseRoofHeight} from '../dist/hayvenhurst-end-house-plan.mjs';
import {hayvenhurstEstate} from '../dist/hayvenhurst-estate-plan.mjs';
import {easternHouse} from '../dist/eastern-house-plan.mjs';
import {districtPalms,districtPalmGroundBlocked,districtPalmSolidHeight} from '../dist/district-palms-plan.mjs';
import {baseFlightSolidHeight} from '../dist/delorean-flight.mjs';
import {groundCameraSolidHeight,cameraStreetFixture} from '../dist/car-camera-clearance.mjs';
import {createDriveState,advanceCar,carExitPoint,fleetHomes,toggleVehicleFlight} from '../dist/driving.mjs';
import {worldDamage} from '../dist/world-damage.mjs';
import {hayvenhurstHouseIds,hayvenhurstMailbox,isHayvenhurstRevealed,setHayvenhurstRevealed,hayvenhurstMailboxBlocked} from '../dist/hayvenhurst-reveal.mjs';

assert.equal(isHayvenhurstRevealed(),false,'Fresh world starts with the three houses hidden');
class Element{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.attributes={};this.textContent='';this.hidden=false;this.className=''}
 append(...children){this.children.push(...children)}
 replaceChildren(...children){this.children=[...children]}
 setAttribute(name,value){this.attributes[name]=value}
}
function makeCanvas(){
 const canvas=new Element('canvas');canvas.width=canvas.height=0;
 const no=()=>{},gradient=()=>({addColorStop:no}),state={canvas,
  createLinearGradient:gradient,createRadialGradient:gradient,
  createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
  measureText:text=>({width:String(text).length*(parseFloat(String(state.font).match(/([\d.]+)px/)?.[1])||16)*.55,actualBoundingBoxAscent:73,actualBoundingBoxDescent:0})
 };
 canvas.getContext=()=>new Proxy(state,{get:(o,k)=>k in o?o[k]:no,set:(o,k,v)=>(o[k]=v,true)});return canvas;
}
globalThis.document={createElement:tag=>tag==='canvas'?makeCanvas():new Element(tag),createElementNS:()=>({addEventListener(){},removeEventListener(){}})};
const {buildMall}=await import('../dist/architecture.mjs');
const scene=new T.Group(),model=buildMall(scene);
const houses=scene.getObjectByName('Hidden Hayvenhurst houses'),mailbox=scene.getObjectByName('Hayvenhurst reveal mailbox');
assert(houses&&mailbox);assert.equal(houses.visible,false);assert.equal(mailbox.userData.noWorldDamage,true);
const beneath=(node,ancestor)=>{for(let p=node;p;p=p.parent)if(p===ancestor)return true;return false;};
const visible=node=>{for(let p=node;p;p=p.parent)if(!p.visible)return false;return true;};
const at=(p,y)=>{const [x,z]=world(p);return new T.Vector3(x,y,z);};
const near=(a,b,label,tol=.025)=>assert(Number.isFinite(a)&&Math.abs(a-b)<=tol,label+': '+a+' versus '+b);
const center=b=>[(b[0]+b[2])/2,(b[1]+b[3])/2];
const sites=[hayvenhurstHouse,hayvenhurstRanch,hayvenhurstEndHouse];
assert.deepEqual(sites.map(s=>s.id),hayvenhurstHouseIds);
let houseMeshes=0,houseVertices=0;
const resourceSet=new Set(),authoredNames=new Set();
scene.traverse(node=>{
 if(node.geometry)resourceSet.add(node.geometry);
 if(node.material)resourceSet.add(node.material);
 if(!node.isMesh)return;
 const materials=Array.isArray(node.material)?node.material:[node.material];
 for(const material of materials)if(/^Hayvenhurst (?:house |ranch |end house )/.test(material.name)){
  assert(beneath(node,houses),'House geometry leaked outside the reveal group: '+material.name);authoredNames.add(material.name);
 }
 if(beneath(node,houses)){houseMeshes++;houseVertices+=node.geometry.attributes.position.count*(node.count??1);assert(!visible(node));}
});
assert(houseMeshes>30&&houseVertices>20000,'Complete authored houses and gardens are built once');
assert([...authoredNames].some(n=>n.startsWith('Hayvenhurst house ')));
assert([...authoredNames].some(n=>n.startsWith('Hayvenhurst ranch ')));
assert([...authoredNames].some(n=>n.startsWith('Hayvenhurst end house ')));
const palmGroups=[];scene.traverse(node=>{if(node.name==='District palms')palmGroups.push(node)});
assert.equal(palmGroups.length,2);assert.equal(palmGroups.find(g=>beneath(g,houses)).userData.palmCount,4);
assert.equal(palmGroups.find(g=>!beneath(g,houses)).userData.palmCount,339);
assert.equal(districtPalms.length,343);

const adjacentPoints=[center(hayvenhurstEstate.roofs[0].bounds),center(easternHouse.roofs[0].bounds)];
const adjacentBaseline=adjacentPoints.map(p=>[heightAt(...p,0),baseFlightSolidHeight(...p)]);
assert(adjacentBaseline.every(([,h])=>h>2),'Neighbor controls probe actual buildings');
let walkingProbes=0,roofProbes=0,stemProbes=0,driveFrames=0,carTrips=0,landings=0,mailboxRays=0;
for(const era of ['brick','photo','modern']){
 worldDamage.setEra(era);worldDamage.restoreCurrentEra();const modern=era==='modern',open=era==='brick';
 model.setFinish(era!=='brick');model.setModern(modern);
 for(const revealed of [false,true]){
  model.setHayvenhurstRevealed(revealed);assert.equal(isHayvenhurstRevealed(),revealed);assert.equal(houses.visible,revealed);
  assert(visible(mailbox),'Mailbox remains visible in every developed era and reveal state');
  for(const site of sites){
   for(const wall of site.walls){
    const p=center(wall.bounds),walk=heightAt(...p,0,0,open,modern),flight=baseFlightSolidHeight(...p,modern),camera=groundCameraSolidHeight(...p,modern);
    if(revealed){assert.equal(walk,null,site.id+' solid walls restore');assert(flight>2);near(camera,flight,'Roof clearance restores');}
    else{near(walk,0,site.id+' hidden walls leave open ground');near(flight,0,'Hidden roof leaves open air');near(camera,0,'Hidden house cannot retract chase camera');}
    walkingProbes++;roofProbes++;
   }
   for(const step of [...(site.stairs||[]),...(site.gardens||[])]){
    const p=center(step.bounds),h=heightAt(...p,revealed?step.top:0,0,open,modern);
    near(h,revealed?step.top:0,'Raised authored grounds follow reveal state');walkingProbes++;
   }
   for(const tree of site.trees||[]){
    const h=heightAt(...tree.p,revealed?(tree.base??0):0,0,open,modern);
    if(revealed)assert.equal(h,null);else near(h,0,'Hidden tree leaves no trunk');
    assert.equal(cameraStreetFixture(...tree.p),revealed,'Tree camera exemption follows visible stem');stemProbes++;
   }
  }
  for(const palm of districtPalms){
   const active=palm.zone!=='hayvenhurst-house'||revealed;
   assert.equal(districtPalmGroundBlocked(...palm.p),active,palm.id+' stem state');
   assert.equal(districtPalmSolidHeight(...palm.p),active?palm.height:undefined,palm.id+' flight state');stemProbes++;
  }
  for(let i=0;i<adjacentPoints.length;i++)assert.deepEqual([heightAt(...adjacentPoints[i],0),baseFlightSolidHeight(...adjacentPoints[i])],adjacentBaseline[i],'Neighboring estate and eastern house remain intact');
  assert.equal(heightAt(...hayvenhurstMailbox.p,0,0,open,modern),null,'Mailbox matches its visible solid');
  near(heightAt(...hayvenhurstMailbox.approach,-.11,0,open,modern),-.11,'Road approach stays walkable');
  assert(!hayvenhurstMailboxBlocked(...hayvenhurstMailbox.approach,-.11));
  for(const [p,yaw,axis,bound,sign] of [
   [[-1018,1312],Math.PI/2,'x',-958,1],
   [[-1100,1347],-Math.PI/2,'x',-1146,-1],
   [[-1063,1365],Math.PI,'z',1415,1]
  ]){
   const car=createDriveState({p,y:heightAt(...p,0,0,open,modern)??0,yaw,profile:'coupe'});
   for(let frame=0;frame<240;frame++){advanceCar(car,{forward:true},1/60,open,()=>false,false,modern);driveFrames++;}
   assert(revealed?(car[axis]-bound)*sign<0:(car[axis]-bound)*sign>0,'Actual car obeys '+(revealed?'revealed':'hidden')+' house at '+p+': '+car[axis]);
   carTrips++;
  }
  const p=[-1065,1414],h=revealed?endHouseRoofHeight(...p):0,home=fleetHomes.find(h=>h.profile==='DeLorean');
  const car=createDriveState({...home,p,y:10,yaw:Math.PI});Object.assign(car,{flightMode:'hover',flightBlend:1,hoverTarget:10});
  assert(toggleVehicleFlight(car,()=>false,modern).ok,'Landing request accepted');
  for(let frame=0;frame<1000&&car.flightMode!=='drive';frame++){advanceCar(car,{},1/60,open,()=>false,false,modern);driveFrames++;}
  assert.equal(car.flightMode,'drive');near(car.y,h,'Landing follows actual revealed surface',.28);landings++;
 }
}

model.setHayvenhurstRevealed(false);model.setModern(false);model.setFinish(false);scene.updateMatrixWorld(true);
const ray=new T.Raycaster(at([hayvenhurstMailbox.p[0],hayvenhurstMailbox.p[1]-5],.60),new T.Vector3(0,0,1),0,3);
const plaque=ray.intersectObject(mailbox,true).find(h=>h.object.material.name==='Hayvenhurst mailbox nameplate');
assert(plaque,'Actual mailbox nameplate faces the north street approach');mailboxRays++;
ray.set(at(hayvenhurstMailbox.p,2),new T.Vector3(0,-1,0));ray.far=2;
const top=ray.intersectObject(mailbox,true)[0];assert(top);near(top.point.y,1.35,'Rounded mailbox top matches its physical envelope',.01);mailboxRays++;

// Changing modes and snow never leaks a child of the hidden group. Revealing
// reuses the compiled model and its materials, with no new geometry resources.
for(const revealed of [true,false,true,false]){
 model.setHayvenhurstRevealed(revealed);model.setSnow(true);model.setFinish(true);model.setModern(true);model.setModern(false);
 houses.traverse(node=>{if(node.isMesh)assert.equal(visible(node),revealed,'Mode and snow changes preserve the reveal parent');});
}
model.setSnow(false);const resourcesAfter=new Set();scene.traverse(node=>{if(node.geometry)resourcesAfter.add(node.geometry);if(node.material)resourcesAfter.add(node.material)});
// Modern geometry is created once lazily during the earlier three-era tests.
const houseResources=new Set();houses.traverse(node=>{if(node.geometry)houseResources.add(node.geometry);if(node.material)houseResources.add(node.material)});
assert([...houseResources].every(r=>resourceSet.has(r)),'Reveal toggles do not recreate house resources');

worldDamage.setEra('brick');worldDamage.restoreCurrentEra();worldDamage.bindScene(scene);
const body={halfLength:2,halfWidth:1,height:2},from={x:-1062,z:1410,y:0,yaw:0},to={...from,z:1420};
assert.equal(worldDamage.carveSegment(from,to,body),false,'Driving through absent houses cannot pre-damage them');
assert.equal(worldDamage.stats.activeCells,0);
model.setHayvenhurstRevealed(true);assert(worldDamage.carveSegment(from,to,body),'Revealed houses retain normal destruction');
assert(worldDamage.clears(-1062,1415,0,1.64));
const mailFrom={x:-1030,z:1349,y:0,yaw:Math.PI/2};worldDamage.carveSegment(mailFrom,{...mailFrom,x:-1020},body);
assert(!worldDamage.clears(...hayvenhurstMailbox.p,0,1.64),'The required mailbox stays solid after nearby smashing');
mailbox.traverse(node=>{if(node.isMesh)assert(!node.material.customProgramCacheKey().includes('galleria-world-damage'),'The required mailbox is not clipped by destruction shaders');});
assert(visible(mailbox));worldDamage.restoreCurrentEra();model.setHayvenhurstRevealed(false);

const hash=name=>crypto.createHash('sha256').update(fs.readFileSync(new URL('../dist/'+name,import.meta.url))).digest('hex');
const report={release:133,status:'PASS',houseMeshes,houseVertices,authoredMaterials:authoredNames.size,retainedDistrictPalms:339,revealedGardenPalms:4,walkingProbes,roofProbes,stemProbes,driveFrames,carTrips,landings,mailboxRays,
 checks:{hiddenByDefault:true,noInvisibleWalls:true,noInvisibleRoofs:true,noInvisibleHouseTrees:true,modelResourcesReused:true,neighboringHomesPreserved:true,mailboxAlwaysVisible:true,mailboxProtectedFromSmashing:true,hiddenParcelsCannotBePreDamaged:true,developedEras:3},
 sourceHashes:Object.fromEntries(['hayvenhurst-reveal.mjs','hayvenhurst-mailbox.mjs','architecture.mjs','exterior.mjs','district-plan.mjs','district-palms-plan.mjs','district-palms.mjs','driving.mjs','delorean-flight.mjs','car-camera-clearance.mjs','world-damage.mjs'].map(name=>[name,hash(name)]))};
if(process.argv[2]){fs.mkdirSync(path.dirname(process.argv[2]),{recursive:true});fs.writeFileSync(process.argv[2],JSON.stringify(report,null,2)+'\n');}
console.log(JSON.stringify(report,null,2));
