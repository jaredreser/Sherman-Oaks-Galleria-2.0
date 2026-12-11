// Execute the current time controls with the bounded vehicle-flow adapters.
// Usage: node tools/check-time-travel-reminder.mjs [OUTPUT_RECEIPT]
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import vm from 'node:vm';
import {createTimeTravelState,DELOREAN_MESSAGE,WILDERNESS_LOCKED_MESSAGE} from '../dist/time-travel.mjs';
import {deloreanStop} from '../dist/delorean.mjs';
import {christmasCourt} from '../dist/holiday-court.mjs';
import {modernChristmasCourt,modernNorthernCourt} from '../dist/modern-holiday-court-plan.mjs';

const expected='If you want to keep traveling through time, you’ll need to find your DeLorean. Can you remember where you parked it?';
assert.equal(DELOREAN_MESSAGE,expected);
const files=['dist/time-travel.mjs','dist/walk.mjs','dist/index.html','dist/delorean.mjs',
 'dist/vehicle-curb-plan.mjs','dist/driving.mjs','tools/check-vehicle-unlock-flow.mjs'];
const hashes=async()=>Object.fromEntries(await Promise.all(files.map(async file=>[file,
 createHash('sha256').update(await readFile(new URL('../'+file,import.meta.url))).digest('hex')])));
const before=await hashes();
const helperURL=new URL('./check-vehicle-unlock-flow.mjs',import.meta.url),helper=await readFile(helperURL,'utf8');
const boundary='const {fleetHomes}=driving,rewardSlots=';
assert.equal(helper.split(boundary).length,2,'The focused vehicle harness has one scenario boundary');
const foundation=helper.slice(0,helper.indexOf(boundary))
 .replace(/from\s*(['"])\.\.\/dist\//g,(_,quote)=>'from '+quote+new URL('../dist/',import.meta.url).href)
 .replaceAll('import.meta.url',JSON.stringify(helperURL.href));
const {harness,extract,oldDocument}=await import('data:text/javascript;base64,'+Buffer.from(
 foundation+'\nexport {harness,extract,oldDocument};').toString('base64'));
const checks=[];
function controls(){
 const h=harness(),e=h.ctx,pending=new Map(),scheduled=[],focused=[];let nextTimer=0;
 Object.assign(e,{noticeTimer:null,christmasCourt,modernChristmasCourt,modernNorthernCourt,
  setTimeout(callback,delay){const id=++nextTimer;pending.set(id,callback);scheduled.push({id,delay});return id},
  clearTimeout(id){pending.delete(id)}});
 e.root.dataset.light='day';e.canvas.focus=options=>focused.push(options);
 e.$('time-travel-notice').hidden=true;
 e.eraButtons=['wilderness','brick','photo','modern'].map(era=>Object.assign(e.$('era-'+era),{dataset:{finish:era}}));
 const extra=['travelNotice','unlockLogoTimeTravel','changeTime','toggleCar'];
 vm.runInContext(extra.map(name=>extract('function '+name+'(')).join('\n')+
  '\nObject.assign(flow,{'+extra.join(',')+'});',e,{filename:'actual-time-reminder-controllers.mjs'});
 h.flow.syncTimeControls();
 const expire=()=>{
  const id=e.noticeTimer,callback=pending.get(id);assert(callback,'A visible notice has a pending dismissal');
  pending.delete(id);callback();assert.equal(e.$('time-travel-notice').hidden,true);
 };
 const notice=()=>({text:e.$('time-travel-message').textContent,detail:e.$('time-travel-detail').textContent,
  hidden:e.$('time-travel-notice').hidden});
 return {...h,scheduled,pending,focused,expire,notice};
}
const h=controls(),e=h.ctx,f=h.flow;
const pose=()=>JSON.stringify({x:e.x,y:e.y,z:e.z,yaw:e.yaw,pitch:e.pitch,driving:e.driving,viewId:e.viewId});
e.ready=false;
assert(f.changeFinish('photo'));assert(f.changeFinish('brick'));assert(f.changeFinish('brick'));
assert.equal(e.timeTravel.switches,0);assert.equal(h.scheduled.length,0);
e.ready=true;assert(f.changeFinish('brick'));assert.equal(e.timeTravel.switches,0);
checks.push('Initial bookmarked loads and same-era selections consume no changes and show no reminder');

const sceneBefore=pose(),carsBefore=JSON.stringify(e.cars),journalBefore=JSON.stringify(h.progress.snapshot());
for(const [index,era] of ['photo','brick','photo','brick','photo'].entries()){
 assert(f.changeFinish(era,true),'Every one of the five counted changes succeeds');
 assert.equal(e.timeTravel.era,era);assert.equal(e.timeTravel.switches,index+1);
 assert.equal(h.scheduled.length,index===4?1:0,'Only the completed fifth change opens the reminder');
}
assert.deepEqual(h.notice(),{text:expected,detail:'',hidden:false});
assert.equal(h.scheduled[0].delay,14000);assert.equal(h.pending.size,1);
assert.equal(pose(),sceneBefore,'The reminder itself must not move or enter the player');
assert.equal(JSON.stringify(e.cars),carsBefore,'The reminder does not reset parked vehicles');
assert.equal(JSON.stringify(h.progress.snapshot()),journalBefore,'The reminder grants no discovery credit');
checks.push('The fifth successful change shows the exact requested text for 14 seconds without moving the player, vehicles or progress');

const spent=e.timeTravel;assert.equal(f.changeFinish('modern'),false);
assert.strictEqual(e.timeTravel,spent);assert.equal(e.timeTravel.era,'photo');
assert.equal(pose(),sceneBefore);assert.equal(JSON.stringify(e.cars),carsBefore);
assert.equal(JSON.stringify(h.progress.snapshot()),journalBefore);
assert.deepEqual(h.notice(),{text:expected,detail:'',hidden:false});assert.equal(h.pending.size,1);
h.expire();const timerCount=h.scheduled.length;
assert(f.changeFinish('photo'));assert.strictEqual(e.timeTravel,spent);assert.equal(h.scheduled.length,timerCount);
assert(f.changeFinish('brick'));assert.equal(e.timeTravel.switches,6);assert.equal(h.scheduled.length,timerCount);
assert.equal(f.changeFinish('photo'),false);assert.equal(h.notice().text,expected);
checks.push('Later forward trips remain blocked with the same text, while same-era and backward selections neither repeat the proactive cue nor move cars');

f.changeTime('day',true);assert.equal(e.timeTravel.switches,6,'Selecting the current lighting does not refill');
f.changeTime('night',false);assert.equal(e.timeTravel.switches,6,'Automatic lighting does not refill');
f.changeTime('night',true);assert.equal(e.timeTravel.switches,6,'Selecting the applied lighting still does not refill');
f.changeTime('cloudy',true);assert.equal(e.timeTravel.switches,0);assert.equal(h.notice().hidden,true);assert.equal(h.pending.size,0);
const beforeRefill=h.scheduled.length;
for(const era of ['photo','brick','photo','brick','photo'])assert(f.changeFinish(era));
assert.equal(e.timeTravel.switches,5);assert.equal(h.scheduled.length,beforeRefill+1);assert.equal(h.notice().text,expected);
checks.push('A genuinely different explicit lighting choice restores the existing allowance and produces one reminder after its next fifth change');

assert(f.go(deloreanStop,false),'The actual time-machine bookmark reaches the front-entrance car');
f.toggleCar();assert.equal(e.driving,e.deloreanSlot);assert.equal(e.timeTravel.unlocked,true);
assert.equal(h.notice().text,'Time circuits unlocked.');
assert.equal(e.finishChoice.querySelector('[value="wilderness"]').disabled,false);
h.expire();const afterEntry=h.scheduled.length;
for(let index=0;index<12;index++)assert(f.changeFinish(e.timeTravel.era==='photo'?'brick':'photo'));
assert.equal(h.scheduled.length,afterEntry,'Entering the DeLorean suppresses every later five-change reminder');
assert(f.changeFinish('wilderness'));assert.equal(e.timeTravel.era,'wilderness');
assert.equal(h.scheduled.length,afterEntry+1);assert.equal(h.notice().text,'Welcome to the 1880s.','Preserve the separate wilderness arrival notice');
checks.push('Actual DeLorean entry unlocks the 1880s and suppresses later reminders without changing the established travel behavior');

const backward=controls(),b=backward.ctx,q=backward.flow;
b.ready=false;assert(q.changeFinish('photo'));b.ready=true;
for(const era of ['brick','photo','brick','photo','brick'])assert(q.changeFinish(era));
assert.equal(b.timeTravel.switches,5);assert.equal(b.timeTravel.era,'brick');
assert.equal(backward.scheduled.length,1);assert.equal(backward.notice().text,expected);
checks.push('A fifth successful backward trip also completes before showing the single discovery reminder');

const logo=controls(),l=logo.ctx,g=logo.flow;
for(const era of ['photo','brick','photo','brick'])assert(g.changeFinish(era));
const logoPose=JSON.stringify([l.x,l.y,l.z,l.driving]),logoCars=JSON.stringify(l.cars),logoJournal=JSON.stringify(logo.progress.snapshot());
g.unlockLogoTimeTravel();assert.equal(l.timeTravel.unlimitedSwitches,true);assert.equal(l.timeTravel.unlocked,false);
assert.equal(JSON.stringify([l.x,l.y,l.z,l.driving]),logoPose);assert.equal(JSON.stringify(l.cars),logoCars);
assert.equal(JSON.stringify(logo.progress.snapshot()),logoJournal);assert.equal(logo.focused.length,1);
for(let index=0;index<12;index++)assert(g.changeFinish(l.timeTravel.era==='photo'?'brick':'photo'));
assert.equal(logo.scheduled.length,0,'The logo shortcut suppresses the fifth-change reminder as well as later forward locks');
assert.equal(g.changeFinish('wilderness'),false);assert.equal(logo.notice().text,WILDERNESS_LOCKED_MESSAGE);
assert.equal(l.finishChoice.querySelector('[value="wilderness"]').disabled,true);
assert.deepEqual(createTimeTravelState(),{era:'brick',switches:0,unlocked:false});
checks.push('The existing logo shortcut remains unlimited within the visit, suppresses the reminder and still requires the DeLorean for the 1880s');

const html=await readFile(new URL('../dist/index.html',import.meta.url),'utf8');
const noticeMarkup=html.match(/<aside\b[^>]*id="time-travel-notice"[^>]*>[\s\S]*?<\/aside>/)?.[0];
assert(noticeMarkup,'The time notice remains in the production page');
assert.match(noticeMarkup,/role="status"/);assert.match(noticeMarkup,/aria-live="polite"/);
assert.equal([...noticeMarkup.matchAll(/<button\b/g)].length,1);assert.match(noticeMarkup,/id="time-travel-dismiss"/);
assert(!/<a\b|data-(?:vehicle|place|finish)=/.test(noticeMarkup),'The reminder has no teleport or era-change CTA');
checks.push('The accessible notice retains only its dismissal control, with no shortcut that bypasses the outdoor search');
assert.deepEqual(await hashes(),before,'Time controls or their fixture changed during verification');
globalThis.document=oldDocument;
const result={release:164,status:'PASS',sourceFiles:before,checks:checks.length,details:checks,
 text:expected,successfulAllowance:5,noticeMilliseconds:14000,
 actualControllers:['changeFinish','travelNotice','changeTime','toggleCar','unlockLogoTimeTravel','syncTimeControls','go'],
 limitations:['Uses the real controllers, progress and vehicle physics with minimal DOM/render adapters; no browser layout or frame-rate claim.']};
if(process.argv[2]){const output=path.resolve(process.argv[2]);await mkdir(path.dirname(output),{recursive:true});await writeFile(output,JSON.stringify(result,null,2)+'\n')}
console.log(JSON.stringify(result));
