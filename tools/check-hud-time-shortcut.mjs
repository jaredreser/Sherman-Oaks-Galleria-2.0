// Exercise the production logo click and era buttons through the established
// controller harness, without running its unrelated driving/route scenarios.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createTimeTravelState,requestEraChange,unlockTimeTravel,refreshTimeTravelAllowance,
 DELOREAN_MESSAGE,WILDERNESS_LOCKED_MESSAGE} from '../dist/time-travel.mjs';

const flowURL=new URL('./check-time-travel-flow.mjs',import.meta.url);
const flowSource=await readFile(flowURL,'utf8');
const boundary='const {ctx,get,calls,flow}=harness();';
assert.equal(flowSource.split(boundary).length,2,'The bounded controller harness has one entry point');
const foundation=flowSource.slice(0,flowSource.indexOf(boundary))
 .replace(/from\s*(['"])\.\.\/dist\//g,(_,quote)=>'from '+quote+new URL('../dist/',import.meta.url).href)
 .replaceAll('import.meta.url',JSON.stringify(flowURL.href));
const exercise=`
const test=harness();
const logoBinding=source.match(/^\\$\\('galleria-logo'\\)\\.onclick=[^\\n]+/m)?.[0];
assert(logoBinding,'The production logo click binding must exist');
vm.runInContext(controller('unlockLogoTimeTravel')+'\\n'+logoBinding,test.ctx);
export {test};
`;
const {test}=await import('data:text/javascript;base64,'+Buffer.from(foundation+exercise).toString('base64'));
const {ctx:e,flow:f,get}=test;
const choose=era=>e.eraButtons.find(button=>button.dataset.finish===era).onclick();

// Start through the actual bookmarked-era load, then consume the ordinary
// allowance through the same controls used by visitors.
assert(f.changeFinish('brick'));
e.ready=true;
for(const era of ['photo','brick','photo','brick','photo'])choose(era);
assert.equal(e.timeTravel.switches,5);
choose('modern');
assert.equal(e.timeTravel.era,'photo','The normal forward restriction still applies before the secret click');
assert.equal(get('time-travel-notice').hidden,false);
assert.equal(get('time-travel-message').textContent,DELOREAN_MESSAGE);
assert.equal(e.timeTravel.unlocked,false);

const originalState=e.timeTravel;
const sceneBefore={x:e.x,y:e.y,z:e.z,yaw:e.yaw,pitch:e.pitch,driving:e.driving,viewId:e.viewId};
const carsBefore=JSON.stringify(e.cars),journalBefore=JSON.stringify(e.progress.snapshot());
const cleared=[],focus=[];e.clearTimeout=id=>cleared.push(id);e.canvas.focus=options=>focus.push(options);
const pendingNotice=e.noticeTimer;
get('galleria-logo').onclick();
assert.equal(e.timeTravel.unlimitedSwitches,true);
assert.equal(e.timeTravel.unlocked,false,'Logo activation must not claim the DeLorean was entered');
assert.equal(originalState.unlimitedSwitches,undefined,'Activation is immutable');
assert.equal(e.noticeTimer,null);
assert(cleared.includes(pendingNotice),'Cancel the pending blocked-notice timer');
assert.equal(get('time-travel-notice').hidden,true);
assert.equal(get('time-travel-message').textContent,'');
assert.equal(get('time-travel-detail').textContent,'');
assert.equal(focus.length,1,'Return keyboard movement to the walkthrough');
assert.equal(focus[0].preventScroll,true);
assert.deepEqual({x:e.x,y:e.y,z:e.z,yaw:e.yaw,pitch:e.pitch,driving:e.driving,viewId:e.viewId},sceneBefore);
assert.equal(JSON.stringify(e.cars),carsBefore,'The secret click leaves every vehicle untouched');
assert.equal(JSON.stringify(e.progress.snapshot()),journalBefore,'The secret click adds no discoveries or achievements');

for(let i=0;i<30;i++){
 const era=['brick','photo','modern'][i%3];choose(era);
 assert.equal(e.timeTravel.era,era,'Every later normal-era request succeeds');
 assert.equal(e.timeTravel.unlimitedSwitches,true);
 assert.equal(e.timeTravel.unlocked,false);
 assert.equal(get('time-travel-notice').hidden,true);
}
assert(e.timeTravel.switches>30,'The shortcut removes the limit instead of adding another five-switch allowance');
const current=e.timeTravel;get('galleria-logo').onclick();
assert.strictEqual(e.timeTravel,current,'Repeated clicks keep unlimited switching active');
assert.strictEqual(refreshTimeTravelAllowance(e.timeTravel),e.timeTravel,'Lighting changes retain the session shortcut');
f.syncTimeControls();
assert.equal(e.eraButtons.find(button=>button.dataset.finish==='wilderness').hidden,true);
assert.equal(e.finishChoice.querySelector('[value="wilderness"]').disabled,true);
const wilderness=requestEraChange(e.timeTravel,'wilderness');
assert.equal(wilderness.allowed,false);
assert.equal(wilderness.message,WILDERNESS_LOCKED_MESSAGE);
assert(requestEraChange(unlockTimeTravel(e.timeTravel),'wilderness').allowed,'Entering the DeLorean still grants the full unlock');
assert.equal(createTimeTravelState().unlimitedSwitches,undefined,'A fresh visit restores the ordinary rules');

const html=await readFile(new URL('../dist/index.html',import.meta.url),'utf8');
assert.match(html,/<button\b[^>]*id="galleria-logo"[^>]*type="button"[^>]*aria-label="Sherman Oaks Galleria"/,
 'The full logo is a native button with its existing accessible name, supporting mouse, touch, Enter and Space');
console.log('HUD time shortcut passed: normal five-switch gate, actual logo dismissal, thirty unrestricted era-button changes, unchanged scene/vehicles/discoveries, repeat activation, lighting persistence, new-visit reset, and separate DeLorean/1880s unlock.');
