// CPU-only benchmark of the actual flight integrator and walk.mjs callback.
// node tools/check-airwolf-performance.mjs
// node tools/check-airwolf-performance.mjs --baseline /path/to/old/dist \
//   --output tools/reference/airwolf-performance-166-checks.json
// Each tree runs in a fresh process. No browser, renderer or saved game is used.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {cpus,platform,arch} from 'node:os';
import {dirname,resolve} from 'node:path';
import {performance} from 'node:perf_hooks';
import {spawn} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {compileFunction} from 'node:vm';

const script=fileURLToPath(import.meta.url),root=resolve(dirname(script),'..');
const settings={heightsMetres:[10,40,65],frames:30,warmupFrames:15,repeats:3,
 dtSeconds:1/60,initialSpeedMetresPerSecond:24,era:'brick',time:'day',
 controls:{forward:true},allFleetAvailable:true,trajectoryTolerance:1e-9};
const poseFields=['x','z','y','yaw','speed','steer','pitch','roll','verticalSpeed',
 'hoverTarget','flightVX','flightVZ','flightYawRate','flightBlend','flightMode','flightStatus'];
const median=values=>[...values].sort((a,b)=>a-b)[Math.floor(values.length/2)];
const round=value=>Number(value.toFixed(3));

async function sourceDigest(dist){
 const hash=createHash('sha256');
 for(const file of ['driving.mjs','delorean-flight.mjs','walk.mjs','neighborhood-infill-plan.mjs',
  'district-palms-plan.mjs','hayvenhurst-estate-plan.mjs','flight-height-index.mjs','vehicle-obstacle-index.mjs']){
  let content;
  try{content=await readFile(resolve(dist,file))}
  catch(error){if(error.code==='ENOENT')continue;throw error}
  hash.update(file);hash.update(content);
 }
 return hash.digest('hex');
}

async function worker(dist){
 const load=file=>import(pathToFileURL(resolve(dist,file)).href);
 const [drive,flight,plan,movies,oak,losEncinos,holiday,modernHoliday,district,airport,modern,damage]=await Promise.all([
  'driving.mjs','delorean-flight.mjs','plan.mjs','movie-locations.mjs','encino-oak-plan.mjs',
  'los-encinos-plan.mjs','holiday-court.mjs','modern-holiday-court-plan.mjs','district-plan.mjs',
  'van-nuys-airport-plan.mjs','modern-galleria-plan.mjs','world-damage.mjs'
 ].map(load));
 const beforeDigest=await sourceDigest(dist);
 const source=await readFile(resolve(dist,'walk.mjs'),'utf8');
 const start=source.indexOf('function otherObstacle('),end=source.indexOf('\n}',start);
 assert(start>=0&&end>start,'Production otherObstacle must remain extractable');
 const callbackSource=source.slice(start,end+2),indexed=callbackSource.includes('vehicleObstacles.blocked(');
 const cars=drive.fleetHomes.map(home=>({...drive.createDriveState(home),available:true}));
 const slot=cars.findIndex(car=>car.profile==='Airwolf');
 assert(slot>=0,'Airwolf is in the actual fleet');
 const car=cars[slot],home=drive.fleetHomes[slot],body=drive.carBody(car);
 let narrowCalls=0,callbackCalls=0,blockedCalls=0;
 const countedContains=(...args)=>{narrowCalls++;return drive.carContains(...args)};
 const vehicleObstacles=indexed?(await load('vehicle-obstacle-index.mjs')).createVehicleObstacleIndex(cars,{contains:countedContains}):null;
 // Compile each tree's actual production callback so all scenery guards,
 // current-height semantics and driver exclusions remain identical to walk.
 const bindings={encinoOakGroundBlocked:oak.encinoOakGroundBlocked,
  losEncinosGroundBlocked:losEncinos.losEncinosGroundBlocked,
  timeTravel:{era:settings.era},inWilderness:()=>false,wildernessObstacle:()=>false,
  driving:slot,deloreanSlot:cars.findIndex(item=>item.profile==='DeLorean'),cars,
  carContains:countedContains,inRect:district.inRect,vanNuysAirport:airport.vanNuysAirport,
  in2000s:()=>settings.era==='modern',modernSiteObstacle:modern.modernSiteObstacle,
  timeChoice:{value:settings.time},modernHolidayObstacle:modernHoliday.modernHolidayObstacle,
  holidayObstacle:holiday.holidayObstacle,filmObstacle:movies.filmObstacle,
  finishChoice:{value:settings.era},worldDamage:damage.worldDamage,vehicleObstacles};
 const otherObstacle=compileFunction(`return (${callbackSource});`,Object.keys(bindings))(...Object.values(bindings));
 const blocked=(...args)=>{callbackCalls++;const result=otherObstacle(...args);if(result)blockedCalls++;return result};
 damage.worldDamage.setEra(settings.era);

 function run(height,frames){
  Object.assign(car,drive.createDriveState(home),{available:true,y:height,speed:settings.initialSpeedMetresPerSecond,
   flightMode:'hover',flightBlend:1,hoverTarget:height,flightTakeoff:false});
  vehicleObstacles?.update(slot);
  flight.resetFlightQueries(body);
  narrowCalls=0;callbackCalls=0;blockedCalls=0;
  const trace=[],started=performance.now();
  for(let frame=0;frame<frames;frame++){
   drive.advanceCar(car,settings.controls,settings.dtSeconds,false,blocked,false,settings.era==='modern');
   // This is the production showCar update after moving the driven vehicle.
   vehicleObstacles?.update(slot);
   trace.push(poseFields.map(field=>car[field]));
  }
  const elapsedMs=performance.now()-started;
  assert.equal(blockedCalls,0,'The timing route must remain unobstructed');
  assert.equal(car.y,height,'The timing route must stay at the requested below-cap height');
  assert.equal(car.flightMode,'hover');
  assert(car.speed>settings.initialSpeedMetresPerSecond,'Forward input must continue moving');
  for(const pose of trace)for(const value of pose)if(typeof value==='number')assert(Number.isFinite(value));
  const distanceMetres=Math.hypot(car.x-home.p[0],car.z-home.p[1])*plan.SCALE;
  assert(distanceMetres>=settings.initialSpeedMetresPerSecond*frames*settings.dtSeconds-.001);
  return {elapsedMs,callbackCalls,narrowCalls,blockedCalls,distanceMetres,trace};
 }

 const scenarios=[];
 for(const height of settings.heightsMetres){
  run(height,settings.warmupFrames);
  const repeats=Array.from({length:settings.repeats},()=>run(height,settings.frames));
  const first=repeats[0];
  for(const repeat of repeats.slice(1)){
   assert.deepEqual(repeat.trace,first.trace,'Repeated flight trajectory must be deterministic');
   assert.equal(repeat.callbackCalls,first.callbackCalls);
   assert.equal(repeat.narrowCalls,first.narrowCalls);
  }
  const medianMs=median(repeats.map(repeat=>repeat.elapsedMs));
  scenarios.push({heightMetres:height,medianFlightCpuMs:round(medianMs),
   medianCpuMsPerFrame:round(medianMs/settings.frames),samplesMs:repeats.map(repeat=>round(repeat.elapsedMs)),
   callbackCalls:first.callbackCalls,fleetNarrowChecks:first.narrowCalls,blockedCalls:first.blockedCalls,
   distanceMetres:round(first.distanceMetres),finalPose:Object.fromEntries(poseFields.map((field,i)=>[field,first.trace.at(-1)[i]])),
   trace:first.trace});
 }
 assert.equal(await sourceDigest(dist),beforeDigest,'Benchmark source must not change during timing');
 return {distPath:dist,benchmarkSourcesSHA256:beforeDigest,
  collisionImplementation:indexed?'Production spatial fleet index':'Production full-fleet scan',
  callbackSourceSHA256:createHash('sha256').update(callbackSource).digest('hex'),
  fleetSize:cars.length,airwolfSlot:slot,start:{x:home.p[0],z:home.p[1],yaw:home.yaw},scenarios};
}

function runWorker(dist){
 return new Promise((fulfill,reject)=>{
  const child=spawn(process.execPath,[script,'--worker',dist],{stdio:['ignore','pipe','pipe']});
  let output='',errors='';
  child.stdout.on('data',data=>{output+=data});child.stderr.on('data',data=>{errors+=data});
  child.on('error',reject);
  child.on('close',code=>{
   if(code!==0)return reject(new Error(`Benchmark worker failed (${code}): ${errors}`));
   try{fulfill(JSON.parse(output))}catch(error){reject(new Error(`Invalid benchmark output: ${error.message}\n${output}\n${errors}`))}
  });
 });
}

const args=process.argv.slice(2);
if(args[0]==='--worker'){
 console.log(JSON.stringify(await worker(resolve(args[1]))));
}else{
 let baselinePath=null,outputPath=null;
 for(let i=0;i<args.length;i++){
  if(args[i]==='--baseline'&&args[i+1])baselinePath=resolve(args[++i]);
  else if(args[i]==='--output'&&args[i+1])outputPath=resolve(args[++i]);
  else throw new Error(`Unknown or incomplete argument: ${args[i]}`);
 }
 // Separate processes prevent module, world-damage and query-cache state
 // from one release changing the other release's measurement.
 const baseline=baselinePath?await runWorker(baselinePath):null;
 const current=await runWorker(resolve(root,'dist'));
 const comparisons=[];
 if(baseline){
  assert.deepEqual(current.start,baseline.start,'Both releases must use the same real curb home');
  assert.equal(current.fleetSize,baseline.fleetSize);
  for(let scenario=0;scenario<current.scenarios.length;scenario++){
   const before=baseline.scenarios[scenario],after=current.scenarios[scenario];
   let maxPoseDelta=0;
   for(let frame=0;frame<settings.frames;frame++)for(let field=0;field<poseFields.length;field++){
    const a=before.trace[frame][field],b=after.trace[frame][field];
    if(typeof a==='number'){
     const delta=Math.abs(a-b);maxPoseDelta=Math.max(maxPoseDelta,delta);
     assert(delta<=settings.trajectoryTolerance,`${after.heightMetres} m frame ${frame} ${poseFields[field]} changed: ${a} versus ${b}`);
    }else assert.equal(a,b,`${after.heightMetres} m frame ${frame} ${poseFields[field]} changed`);
   }
   assert.equal(after.callbackCalls,before.callbackCalls,'Identical routes must retain all hull and rotor probes');
   comparisons.push({heightMetres:after.heightMetres,baselineMedianFlightCpuMs:before.medianFlightCpuMs,
    currentMedianFlightCpuMs:after.medianFlightCpuMs,
    speedup:round(before.medianFlightCpuMs/after.medianFlightCpuMs),
    cpuReductionPercent:round(100*(1-after.medianFlightCpuMs/before.medianFlightCpuMs)),
    fleetNarrowChecksAvoidedPercent:before.fleetNarrowChecks?round(100*(1-after.fleetNarrowChecks/before.fleetNarrowChecks)):null,
    comparedFrames:settings.frames,maxPoseDelta});
  }
 }
 for(const result of [baseline,current])if(result)for(const scenario of result.scenarios)delete scenario.trace;
 const receipt={release:166,benchmark:{status:'PASS',recordedAtUTC:new Date().toISOString(),
  environment:{node:process.version,platform:platform(),architecture:arch(),cpu:cpus()[0]?.model},
  command:['node','tools/check-airwolf-performance.mjs',...(baselinePath?['--baseline',baselinePath]:[]),
   ...(outputPath?['--output',outputPath]:[])].join(' '),settings,
  scope:'Actual advanceCar with unchanged hull/rotor probes, production otherObstacle scenery and fleet collision, and driven-vehicle index update.',
  trajectoryCheck:baseline?'All 30 sampled poses and flight states at each height match baseline within 1e-9; observed maximum delta is recorded per height.':
   'Repeated current-build trajectories match exactly; no baseline was supplied.',
  baseline,current,comparisons,
  limitations:['CPU-only Node benchmark; no browser FPS, GPU, rendering, memory-leak or crash-stability claim.',
   'Short unobstructed westbound flight from the actual Ventura curb home in the brick era during daytime, with all 56 vehicles available.',
   'Does not measure loading, takeoff, landing, turning, Christmas props, saved destruction, other eras or wilderness.',
   'Wall-clock timing includes callback counters and trajectory capture; timing varies with host load and JIT/GC. Work counts and trajectory comparisons are deterministic.',
   'The 70 m ceiling is tested separately; the benchmark remains below it at 10, 40 and 65 m.']}};
 if(outputPath)await writeFile(outputPath,JSON.stringify(receipt,null,2)+'\n');
 console.log(JSON.stringify(receipt,null,2));
}
