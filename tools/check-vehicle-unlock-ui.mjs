// Bounded real-DOM check and layout fixture. This is not the live 3D game.
// node tools/check-vehicle-unlock-ui.mjs OUTPUT_DIRECTORY [BACKGROUND_PNG]
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import {vehicleUnlockData,vehicleUnlockMessage} from '../dist/vehicle-unlock-data.mjs';
const require=createRequire(import.meta.url),{chromium}=require('playwright');
const repository=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const output=resolve(process.argv[2]||'/tmp/galleria-unlock-ui-163');
const background=process.argv[3]?resolve(process.argv[3]):null;
const rewards=['ecto-1','a-team-van','tmnt-van','kitt','jurassic-explorer','mystery-machine',
 'simpsons-sedan','inspectormobile','kaneda-bike','batmobile-1989','optimus-prime','airwolf',
 'ferris-ferrari','cobra-hiss','benny-cab','thundertank'];
const sources=JSON.parse(readFileSync(resolve(repository,'tools/reference/vehicle-unlock-years-163.json')));
assert.equal(Object.keys(vehicleUnlockData).length,20);
assert.deepEqual(Object.keys(vehicleUnlockData).filter(id=>!vehicleUnlockData[id].starter).sort(),[...rewards].sort());
for(const entry of sources.entries){
 assert.equal(entry.year,vehicleUnlockData[entry.id].year);
 assert.equal(entry.name,vehicleUnlockData[entry.id].name);
 assert(entry.sources.length&&entry.sources.every(source=>source.url.startsWith('https://')));
}
for(const id of rewards)assert.match(vehicleUnlockMessage(id),/^You unlocked the .+ \(\d{4}\)$/);
for(const id of ['delorean','lafd-truck-88','angelyne-corvette','montana-realty-van','constructor','__proto__','missing'])
 assert.equal(vehicleUnlockMessage(id),'');
mkdirSync(output,{recursive:true});
const fixture=[
 '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
 '<title>Vehicle unlock UI layout fixture</title><link rel="stylesheet" href="/dist/vehicle-unlocks.css">',
 '<style>html,body{margin:0;width:100%;height:100%;font-family:Arial,sans-serif}#galleria-window{display:flex;flex-direction:column;height:100%;background:#d9e0cc}header,footer{box-sizing:border-box;padding:12px 16px;color:#173c31;background:#f4efdf;font-size:13px}header{font-weight:700}footer{font-size:12px}.view{position:relative;flex:1;min-height:0;overflow:hidden;background:#648e89}#walk{position:absolute;inset:0;width:100%;height:100%;background:',
 background?'url(/background.png) center / cover':'linear-gradient(135deg,#769b86,#273e4a)',
 '}.fixture-button{position:absolute;right:12px;bottom:12px;padding:12px;background:#fff;border:1px solid #244b3d}</style>',
 '<main id="galleria-window"><header>Sherman Oaks Galleria · Unlock notice layout fixture</header>',
 '<section class="view"><canvas id="walk" tabindex="0" aria-label="Movement surface"></canvas>',
 '<aside id="graphics-recovery" hidden>Recovery placeholder</aside>',
 '<button class="fixture-button">Movement control</button></section><footer>Isolated UI fixture over a still image. No live 3D scene.</footer>',
 '<dialog id="panel">Reader placeholder</dialog></main>',
 '<script type="module">import {createVehicleUnlockUI} from "/dist/vehicle-unlock-ui.mjs";',
 'window.fixtureBlocked=false;window.fixtureHidden=false;window.canvasClicks=0;',
 'Object.defineProperty(document,"hidden",{get:()=>window.fixtureHidden,configurable:true});',
 'window.resetUnlockUI=()=>{window.unlockUI?.destroy();window.fixtureBlocked=false;window.fixtureHidden=false;',
 'document.querySelector("#galleria-window").classList.remove("filming");document.querySelector("#panel").open=false;',
 'document.querySelector("#graphics-recovery").hidden=true;',
 'window.unlockUI=createVehicleUnlockUI({root:document.querySelector("#galleria-window"),view:document.querySelector(".view"),isBlocked:()=>window.fixtureBlocked});};',
 'document.querySelector("#walk").addEventListener("click",()=>window.canvasClicks++);',
 'window.resetUnlockUI();window.fixtureReady=true;</script>'
].join('');
const server=createServer((request,response)=>{
 const route=new URL(request.url,'http://localhost').pathname;
 if(route==='/'){response.setHeader('Content-Type','text/html');response.end(fixture);return}
 if(route==='/background.png'&&background){response.setHeader('Content-Type','image/png');response.end(readFileSync(background));return}
 if(['/dist/vehicle-unlocks.css','/dist/vehicle-unlock-ui.mjs','/dist/vehicle-unlock-data.mjs'].includes(route)){
  response.setHeader('Content-Type',route.endsWith('.css')?'text/css':'text/javascript');
  response.end(readFileSync(resolve(repository,'.'+route)));return;
 }
 response.statusCode=404;response.end();
});
await new Promise(ready=>server.listen(0,'127.0.0.1',ready));
let browser;
try{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||'/usr/bin/chromium',args:['--no-sandbox','--disable-gpu']});
 const page=await browser.newPage({viewport:{width:1200,height:720}});
 await page.goto('http://127.0.0.1:'+server.address().port+'/');
 await page.waitForFunction(()=>window.fixtureReady);
 const behavior=await page.evaluate(({rewards})=>{
  const check=(condition,message)=>{if(!condition)throw new Error(message)};
  const root=document.querySelector('#galleria-window'),canvas=document.querySelector('#walk');
  const panel=document.querySelector('#panel'),recovery=document.querySelector('#graphics-recovery');
  const notice=()=>document.querySelector('#vehicle-unlock-notice');
  const live=()=>document.querySelector('#vehicle-unlock-announcement');
  canvas.focus();const focused=document.activeElement;
  check(window.unlockUI.enqueue([{id:'ecto-1',percent:5},{id:'ecto-1',percent:5},{id:'a-team-van',percent:10},{id:'delorean'},{id:'constructor'}])===2,'Queue accepts only unique rewards');
  check(notice().hidden&&live().textContent==='','Enqueue waits for a playable frame');
  window.unlockUI.advance(0);
  check(notice().dataset.vehicleId==='ecto-1'&&!notice().hidden,'First earned vehicle is displayed');
  check(live().textContent===notice().textContent,'Visible and accessible copy match');
  check(live().getAttribute('role')==='status'&&live().getAttribute('aria-live')==='polite'&&live().getAttribute('aria-atomic')==='true','Polite atomic announcement');
  check(notice().getAttribute('aria-hidden')==='true','Visible copy does not duplicate the live region');
  window.unlockUI.advance(1);
  const blockers=[
   [()=>panel.open=true,()=>panel.open=false,'dialog'],
   [()=>recovery.hidden=false,()=>recovery.hidden=true,'recovery'],
   [()=>root.classList.add('filming'),()=>root.classList.remove('filming'),'filming'],
   [()=>window.fixtureHidden=true,()=>window.fixtureHidden=false,'hidden document'],
   [()=>window.fixtureBlocked=true,()=>window.fixtureBlocked=false,'supplied blocker']
  ];
  for(const [block,unblock,label] of blockers){
   block();window.unlockUI.advance(60);check(notice().hidden,label+' hides the message');
   unblock();window.unlockUI.advance(0);check(!notice().hidden&&notice().dataset.vehicleId==='ecto-1',label+' preserves current item and dwell time');
  }
  window.unlockUI.advance(3.15);check(notice().dataset.phase==='show','Full readable interval survives pauses');
  window.unlockUI.advance(.1);check(notice().dataset.phase==='fade','Short fade begins near the end');
  window.unlockUI.advance(.26);check(notice().hidden,'First message expires after active dwell');
  window.unlockUI.advance(.2);check(notice().dataset.vehicleId==='a-team-van'&&!notice().hidden,'Next earned vehicle follows');
  check(document.activeElement===focused,'Messages never move focus');
  window.unlockUI.clear();check(notice().hidden&&live().textContent==='','Clear removes current and pending copy');
  const burst=rewards.map((id,index)=>({id,percent:(index+1)*5}));
  check(window.unlockUI.enqueue(burst.concat(burst))===16,'Catch-up burst is bounded to sixteen unique rewards');
  const shown=[];
  for(const expected of rewards){
   window.unlockUI.advance(.2);check(notice().dataset.vehicleId===expected&&!notice().hidden,'Catch-up preserves milestone order');
   shown.push(notice().textContent);window.unlockUI.advance(4.51);
  }
  window.unlockUI.advance(10);check(notice().hidden,'Queue ends after the final reward');
  check(window.unlockUI.enqueue(burst)===0,'Repeated snapshots cannot replay shown rewards');
  check(!root.querySelector('#vehicle-unlock-notice button,#vehicle-unlock-notice a,#vehicle-unlock-notice input'),'No interactive popup controls');
  window.unlockUI.destroy();
  check(!notice()&&!live(),'Destroy removes only the notice nodes');
  check(window.unlockUI.enqueue(burst)===0&&!window.unlockUI.advance(10),'Destroyed queue is inert');
  window.resetUnlockUI();
  return {status:'pass',catchUpMessages:shown,blockers:blockers.map(item=>item[2]),focusPreserved:true};
 },{rewards});
 const screenshots=[];
 for(const [name,viewport,reducedMotion] of [
  ['desktop',{width:1200,height:720},'no-preference'],
  ['mobile',{width:320,height:568},'reduce']
 ]){
  await page.setViewportSize(viewport);await page.emulateMedia({reducedMotion});
  await page.evaluate(()=>{window.resetUnlockUI();window.unlockUI.enqueue([{id:'tmnt-van',percent:15}]);window.unlockUI.advance(0)});
  const layout=await page.evaluate(()=>{
   const node=document.querySelector('#vehicle-unlock-notice'),text=node.querySelector('span');
   const n=node.getBoundingClientRect(),v=document.querySelector('.view').getBoundingClientRect(),t=text.getBoundingClientRect(),css=getComputedStyle(node);
   return {color:css.color,pointerEvents:css.pointerEvents,textAlign:css.textAlign,transition:css.transitionDuration,
    centerError:[Math.abs((n.left+n.width/2)-(v.left+v.width/2)),Math.abs((n.top+n.height/2)-(v.top+v.height/2))],
    textWithinView:t.left>=v.left&&t.right<=v.right&&t.top>=v.top&&t.bottom<=v.bottom,
    horizontalOverflow:document.documentElement.scrollWidth>innerWidth,
    centerElement:document.elementFromPoint(v.left+v.width/2,v.top+v.height/2)?.id};
  });
  assert.equal(layout.color,'rgb(255, 255, 255)');assert.equal(layout.pointerEvents,'none');
  assert.equal(layout.textAlign,'center');assert(layout.centerError.every(error=>error<1));
  assert(layout.textWithinView&&!layout.horizontalOverflow);assert.equal(layout.centerElement,'walk');
  if(reducedMotion==='reduce')assert.equal(layout.transition,'0s');
  const file=resolve(output,'unlock-'+name+'.png');await page.screenshot({path:file});
  screenshots.push({name,file,viewport,reducedMotion,layout,sha256:createHash('sha256').update(readFileSync(file)).digest('hex')});
 }
 const receipt={release:163,status:'pass',kind:'Isolated Chromium UI fixture',behavior,screenshots,
  metadata:{total:20,rewards:16,starters:4,sourceReceipt:'tools/reference/vehicle-unlock-years-163.json'},
  limitations:['The actual production UI module, metadata and CSS are exercised in a small document, not the complete walkthrough.','The optional background is a native still image. These screenshots do not establish live 3D integration, driving or frame rate.']};
 writeFileSync(resolve(output,'vehicle-unlock-ui-163.json'),JSON.stringify(receipt,null,2)+'\n');
 console.log(JSON.stringify({status:'pass',rewards:16,blockingCases:5,screenshots:screenshots.map(item=>item.file),receipt:resolve(output,'vehicle-unlock-ui-163.json')},null,2));
}finally{await browser?.close();await new Promise(done=>server.close(done))}
