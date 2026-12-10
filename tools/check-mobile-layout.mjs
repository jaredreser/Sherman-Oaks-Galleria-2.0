// Generate a temporary sequential browser review. No browser is launched.
// Usage: node tools/check-mobile-layout.mjs OUTPUT_HTML BASE_URL DRIVING_JSON ROPE_JSON
// The JSON inputs are emitted by check-driving-hud and check-gym-rope-controls.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {explorationCatalog,explorationRegions} from '../dist/exploration-catalog.mjs';
const [outputPath,base='./',drivingPath,ropePath]=process.argv.slice(2);
assert(outputPath&&drivingPath&&ropePath,'Provide output, base URL, driving fixture and rope fixture paths');
const html=await readFile(new URL('../dist/index.html',import.meta.url),'utf8');
const styles=[...html.matchAll(/<link\s+rel="stylesheet"\s+href="\.\/([^"]+)"/g)].map(m=>m[1]);
assert(styles.includes('mobile-controls.css')&&styles.includes('graphics-recovery.css'),'Review all current production styles');
const paths=['index.html','walk.mjs','graphics-settings.mjs','touch-look-settings.mjs','touch-controls.mjs','controls-guide.mjs','compass.mjs','hud-updates.mjs','discovery-reward.mjs','progress-ui.mjs','exploration-progress.mjs','exploration-catalog.mjs',...styles];
const files=Object.fromEntries(await Promise.all(paths.map(async name=>[name,await readFile(new URL('../dist/'+name,import.meta.url),'utf8')])));
const drivingText=await readFile(drivingPath,'utf8'),ropeText=await readFile(ropePath,'utf8');
const fixtures={driving:JSON.parse(drivingText),rope:JSON.parse(ropeText)};
const samples=Object.entries(explorationCatalog).filter(([group])=>['areas','props','eggs','interactions'].includes(group)).flatMap(([group,entries])=>entries.map(item=>({group,id:item.id,label:item.label})));
fixtures.catalog=explorationCatalog;fixtures.regions=explorationRegions;
fixtures.discovery={single:samples.find(item=>item.id==='classic-atrium'),long:[...samples].sort((a,b)=>b.label.length-a.label.length).slice(0,2),burst:['classic-atrium','food-court','van-nuys-airport'].map(id=>samples.find(item=>item.id===id))};
const hashes=Object.fromEntries(Object.entries({...files,'fixture:driving':drivingText,'fixture:rope':ropeText}).map(([name,text])=>[name,createHash('sha256').update(text).digest('hex')]));
function controller(name){
 const source=files['walk.mjs'],start=source.indexOf('function '+name+'(');assert(start>=0,'Missing '+name);
 const opening=source.indexOf('{',source.indexOf(')',start)+1);let depth=0,quote=null,comment=null;
 for(let i=opening;i<source.length;i++){
  const ch=source[i],next=source[i+1];
  if(comment==='line'){if(ch==='\n')comment=null;continue}
  if(comment==='block'){if(ch==='*'&&next==='/'){comment=null;i++}continue}
  if(quote){if(ch==='\\'){i++;continue}if(ch===quote)quote=null;continue}
  if(ch==='/'&&next==='/'){comment='line';i++;continue}
  if(ch==='/'&&next==='*'){comment='block';i++;continue}
  if(ch==='\''||ch==='"'||ch==='`'){quote=ch;continue}
  if(ch==='{')depth++;
  if(ch==='}'&&--depth===0)return source.slice(start,i+1);
 }
 assert.fail('Missing controller terminator '+name);
}
const settingBinding=files['walk.mjs'].match(/^const touchLookSettings=[^\n]+/m)?.[0];
const guardBinding=files['walk.mjs'].match(/^installGameplayTouchGuards\(root\);/m)?.[0];
const closeBinding=files['walk.mjs'].match(/^panel\.addEventListener\('close',[^\n]+/m)?.[0];
assert(settingBinding&&guardBinding&&closeBinding);
const production={openPanel:controller('openPanel'),recovery:controller('showGraphicsRecovery'),settingBinding,guardBinding,closeBinding};
const body=html.slice(html.indexOf('<main'),html.indexOf('</main>')+7);assert(body.endsWith('</main>'));
const css=styles.map(name=>files[name]).join('\n');
const sizes=[{width:1366,height:768,touch:false},{width:390,height:844,touch:true},{width:320,height:640,touch:true},{width:768,height:1024,touch:true},{width:844,height:390,touch:true},{width:932,height:430,touch:true}];
const states=['ordinary','drive','flight','gym','discovery','discovery-long','graphics','controls','recovery'];

async function frameBoot(hashes,production,fixtures){
 try{
  const loaded={};
  for(const name of ['graphics-settings.mjs','touch-look-settings.mjs','touch-controls.mjs','controls-guide.mjs','compass.mjs','discovery-reward.mjs','progress-ui.mjs','exploration-progress.mjs']){
   const url=new URL('./'+name,document.baseURI).href,response=await fetch(url);if(!response.ok)throw Error(name+' returned '+response.status);
   const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await response.arrayBuffer())),n=>n.toString(16).padStart(2,'0')).join('');
   if(digest!==hashes[name])throw Error(name+' changed after fixture generation');loaded[name]=await import(url);
  }
  const root=document.getElementById('galleria-window'),$=id=>root.querySelector('#'+id),panel=$('panel'),canvas=$('walk');
  const compass=loaded['compass.mjs'].createCompass({element:$('compass'),direction:$('compass-direction'),bearing:$('compass-bearing')});
  const journal=loaded['exploration-progress.mjs'].createExplorationProgress({catalog:fixtures.catalog,storage:null});
  const progressUI=loaded['progress-ui.mjs'].createProgressUI({button:$('progress-meter'),content:$('progress-content'),catalog:fixtures.catalog,regions:fixtures.regions});
  progressUI.render(journal.snapshot());
  const discover=entries=>{for(const item of entries){journal.discover(item.group,item.id);progressUI.render(journal.snapshot())}};
  const saved=new Map(),storage={getItem:key=>saved.get(key)??null,setItem:(key,value)=>saved.set(key,value)};
  const graphicsSettings=loaded['graphics-settings.mjs'].createGraphicsSettings({content:$('graphics-content'),button:$('graphics'),storage,onChange(){}});
  const createTouchLookSettings=options=>loaded['touch-look-settings.mjs'].createTouchLookSettings({...options,storage});
  let releases=0;
  const api=new Function('env','const {root,$,panel,canvas,graphicsSettings,createTouchLookSettings,installGameplayTouchGuards,renderControlsGuide,releaseMovement}=env;let ready=true,usingStillViews=false;const inWilderness=()=>false,atCastleArcade=()=>false,setFilming=()=>{},closeArcadeGames=()=>{},visits={reset(){}};'+production.settingBinding+'\n'+production.guardBinding+'\n'+production.openPanel+'\n'+production.recovery+'\n'+production.closeBinding+'\nreturn {openPanel,showGraphicsRecovery,touchLookSettings};')({root,$,panel,canvas,graphicsSettings,createTouchLookSettings,installGameplayTouchGuards:loaded['touch-controls.mjs'].installGameplayTouchGuards,renderControlsGuide:loaded['controls-guide.mjs'].renderControlsGuide,releaseMovement:()=>{releases++}});
  $('close').onclick=()=>panel.close();$('graphics').onclick=()=>api.openPanel('graphics');
  const initialProperties=new Map();
  for(const fixture of [...fixtures.driving,...fixtures.rope])for(const [id,props] of Object.entries(fixture.nodes||{})){
   if(!initialProperties.has(id))initialProperties.set(id,{});
   for(const key of Object.keys(props))initialProperties.get(id)[key]=$(id)[key];
  }
  const initialMoves=[...root.querySelectorAll('[data-move]')].map(node=>({node,hidden:node.hidden,label:node.getAttribute('aria-label'),title:node.title,text:node.textContent}));
  const reset=()=>{
   journal.reset();progressUI.render(journal.snapshot());compass.update(0);
   for(const name of ['driving','driving-flight','climbing','graphics-paused'])root.classList.remove(name);
   for(const [id,props] of initialProperties)for(const [key,value] of Object.entries(props))$(id)[key]=value;
   for(const id of ['loading','graphics-recovery','car-controls','flight-controls','vehicle-power-controls','gym-rope-controls','bike-controls','tower-controls','lift-controls'])$(id).hidden=true;
   for(const {node,hidden,label,title,text} of initialMoves){node.hidden=hidden;node.setAttribute('aria-label',label);node.title=title;node.textContent=text}
  };
  const apply=fixture=>{
   for(const name of fixture.classes||[])root.classList.add(name);
   for(const [id,props] of Object.entries(fixture.nodes||{})){const node=$(id);for(const [key,value] of Object.entries(props))node[key]=value}
   for(const [action,props] of Object.entries(fixture.moves||{})){const node=root.querySelector('[data-move="'+action+'"]');node.hidden=props.hidden;if(props.label)node.setAttribute('aria-label',props.label)}
  };
  function state(name){
   reset();
   if(name==='drive'||name==='flight')apply(fixtures.driving.find(row=>row.id===(name==='flight'?'airwolf':'ferrari')));
   if(name==='gym')apply(fixtures.rope.find(row=>row.id==='rope-climbing'));
   if(name==='drive')compass.update(Math.PI/2);
   if(name==='flight')compass.update(Math.PI*1.25);
   if(name==='discovery')discover([fixtures.discovery.single]);
   if(name==='discovery-long')discover(fixtures.discovery.long);
   if(name==='graphics')api.openPanel('graphics');
   if(name==='controls')api.openPanel('controls');
   if(name==='recovery')api.showGraphicsRecovery({phase:'unavailable'});
  }
  reset();window.mobileReview={...api,root,$,panel,canvas,graphicsSettings,state,saved,compass,discover,discoverySamples:fixtures.discovery,rewardDuration:loaded['discovery-reward.mjs'].DISCOVERY_REWARD_MS,releases:()=>releases,reloadTouchChoice:()=>createTouchLookSettings({select:$('touch-look-mode').cloneNode(true),status:document.createElement('p'),defaultMode:'camera'}).mode()};
  await document.fonts.ready;parent.postMessage({type:'mobile-review-ready',modules:Object.keys(loaded)},'*');
 }catch(error){parent.postMessage({type:'mobile-review-ready',error:String(error.stack||error)},'*')}
}

function runReview(sizes,states,body,css,base,hashes,production,fixtures,bootSource,styles){
 const summary=document.getElementById('summary'),results=document.getElementById('results'),stage=document.getElementById('stage'),viewport=document.getElementById('viewport'),stateSelect=document.getElementById('state');
 viewport.replaceChildren(...sizes.map((size,i)=>new Option(size.width+' × '+size.height+(size.touch?' · touch':' · desktop'),String(i))));
 stateSelect.replaceChildren(...states.map(name=>new Option(name,name)));
 const started=performance.now();let phase='Loading production modules',ready=false,finished=false,completed=0;
 const frame=document.createElement('iframe'),wrap=document.createElement('div');frame.title='Production mobile HUD review';frame.width=sizes[0].width;frame.height=sizes[0].height;wrap.className='sample';wrap.append(frame);stage.append(wrap);
 const settle=()=>new Promise(resolve=>setTimeout(resolve,40));
 const running=next=>{phase=next;summary.textContent='Checking '+next;results.textContent=JSON.stringify({status:'RUNNING',phase,completed,elapsedMs:Math.round(performance.now()-started),sourceHashes:hashes},null,2)};
 const rect=node=>{const r=node.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}};
 const visible=node=>!!node&&node.getClientRects().length>0&&node.ownerDocument.defaultView.getComputedStyle(node).visibility!=='hidden';
 const overlap=(a,b)=>Math.min(a.right,b.right)-Math.max(a.x,b.x)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)>1;
 const contains=(a,b)=>b.x>=a.x-1&&b.right<=a.right+1&&b.y>=a.y-1&&b.bottom<=a.bottom+1;
 const label=node=>node.id||node.dataset.move||node.dataset.finish||node.className;
 async function closePanel(){
  const panel=frame.contentWindow.mobileReview.panel;if(!panel.open)return;
  await new Promise((resolve,reject)=>{const done=()=>{clearTimeout(limit);resolve()},limit=setTimeout(()=>{panel.removeEventListener('close',done);reject(Error('Close event timed out during '+phase))},2000);panel.addEventListener('close',done,{once:true});panel.close()});await settle();
 }
 function resize(size){
  frame.width=size.width;frame.height=size.height;
  // A desktop iframe cannot acquire a coarse pointer by resizing. Change only
  // media conditions; every production selector/declaration remains exact.
  const style=frame.contentDocument.getElementById('production-css');style.textContent=size.touch?css.replace(/\(pointer\s*:\s*coarse\)/g,'(min-width:0px)').replace(/\(pointer\s*:\s*fine\)/g,'(min-width:100000px)'):css;
  const scale=Math.min(1,(innerWidth-32)/size.width);frame.style.transform='scale('+scale+')';wrap.style.width=size.width*scale+'px';wrap.style.height=size.height*scale+'px';
 }
 function measure(size,state){
  const doc=frame.contentDocument,api=frame.contentWindow.mobileReview,root=api.root,$=api.$,errors=[],check=(ok,message)=>{if(!ok)errors.push(message)};
  const win={x:0,y:0,right:size.width,bottom:size.height},mast=root.querySelector('.mast'),view=root.querySelector('.view'),viewRect=rect(view),pad=root.querySelector('.touchpad');
  check(doc.documentElement.scrollWidth<=size.width+1,'Page horizontal overflow');check(contains(win,rect(root)),'App extends outside viewport');
  check(mast.scrollWidth<=mast.clientWidth+1,'Header horizontal overflow');
  check(viewRect.height>=(size.touch?size.width>size.height?180:220:300),'Scene is too short');
  // Measure the clickable logo itself as its intrinsic text can overflow a
  // narrower grid wrapper without changing that wrapper's bounding rectangle.
  const headerNodes=[$('galleria-logo'),root.querySelector('.era-switch'),...['street-switch','time-choice','directory','graphics','help'].map($)];
  for(let i=0;i<headerNodes.length;i++){
   const node=headerNodes[i];check(visible(node),label(node)+' is hidden');check(contains(rect(mast),rect(node)),label(node)+' is outside header');
   for(let j=i+1;j<headerNodes.length;j++)check(!overlap(rect(node),rect(headerNodes[j])),label(node)+' overlaps '+label(headerNodes[j]));
  }
  const modal=api.panel.open;
  const compass=$('compass');
  if(!modal){
   check(visible(compass),'Facing compass is hidden');check(contains(viewRect,rect(compass)),'Facing compass outside scene');
   check($('compass-direction').scrollWidth<=$('compass-direction').clientWidth+1,'Compass direction clips');
   check(compass.getAttribute('role')==='img'&&!compass.hasAttribute('aria-live'),'Heading must have a readable, non-live accessible label');
   for(const id of ['car-controls','gym-rope-controls','touch-look-hint'])if(visible($(id)))check(!overlap(rect(compass),rect($(id))),'Facing compass overlaps '+id);
  }
  if(state.startsWith('discovery')){
   const badge=root.querySelector('.discovery-reward'),expected=state==='discovery-long'?api.discoverySamples.long:[api.discoverySamples.single];
   check(visible(badge),'Named discovery badge hidden');check(contains(win,rect(badge)),'Named discovery outside viewport');
   check(badge.scrollWidth<=badge.clientWidth+1,'Named discovery horizontal overflow');
   const names=[...badge.querySelectorAll('.discovery-names>span')].map(node=>node.textContent);
   check(JSON.stringify(names)===JSON.stringify(expected.map(item=>item.label)),'Badge does not show the exact earned catalog names');
   check(badge.getAttribute('aria-hidden')==='true'&&root.querySelector('.discovery-announcement').getAttribute('role')==='status','Discovery has one accessible announcement');
   if(visible(pad))check(!overlap(rect(pad),rect(badge)),'Named discovery overlaps movement buttons');
  }
  const targetNodes=modal?[...api.panel.querySelectorAll('button,select,summary,.graphics-option')].filter(visible):[...mast.querySelectorAll('button,select'),...root.querySelectorAll('footer button'),...view.querySelectorAll('button')].filter(visible);
  const targets=targetNodes.map(node=>({id:label(node),...rect(node)}));
  for(const target of targets){
   if(size.touch||modal)check(target.width>=44&&target.height>=44,target.id+' target is '+target.width.toFixed(1)+' × '+target.height.toFixed(1)+' (minimum 44)');
   // A scrollable reader can place targets below its visible scrollport.
   if(!modal)check(contains(win,target),target.id+' target is outside viewport');
  }
  if(size.touch&&!modal&&state!=='recovery'){
   check(visible(pad),'Movement pad hidden on touch layout');check(contains(viewRect,rect(pad)),'Movement pad outside scene');
   const arrows=[...pad.querySelectorAll('button')].filter(visible);
   for(const arrow of arrows)check(rect(arrow).width>=48&&rect(arrow).height>=48,label(arrow)+' below 48px movement target');
   const actions=[...view.querySelectorAll('button')].filter(node=>visible(node)&&!pad.contains(node));
   for(const arrow of arrows)for(const action of actions)check(!overlap(rect(arrow),rect(action)),label(arrow)+' overlaps '+label(action));
  }
  if(modal){
   const bounds=rect(api.panel);check(contains(win,bounds),'Dialog outside viewport');check(api.panel.scrollWidth<=api.panel.clientWidth+1,'Dialog horizontal overflow');
   const content=$(state==='graphics'?'graphics-content':'controls-content');check(content.scrollWidth<=content.clientWidth+1,'Dialog content horizontal overflow');
   if(state==='controls'&&size.touch){check(visible($('touch-look-settings')),'Touch setting missing');check(rect($('touch-look-mode')).width>=44,'Touch select too narrow')}
   if(state==='graphics')for(const card of content.querySelectorAll('.graphics-option'))check(rect(card).right<=bounds.right+1&&rect(card).x>=bounds.x-1,'Graphics card extends beyond dialog');
  }
  if(state==='recovery'){
   const recovery=$('graphics-recovery');check(visible(recovery),'Recovery message missing');check(contains(viewRect,rect(recovery)),'Recovery panel extends outside scene');check(recovery.scrollWidth<=recovery.clientWidth+1,'Recovery horizontal overflow');
   check(visible($('graphics-recovery-settings'))&&visible($('graphics-recovery-still')),'Recovery actions missing');
  }
  return {state,...size,headerHeight:rect(mast).height,sceneHeight:viewRect.height,modal,pad:visible(pad)?rect(pad):null,targets,errors};
 }
 async function review(){
  const rows=[],interactions=[];frame.focus();frame.contentWindow.focus();
  for(const size of sizes){
   await closePanel();resize(size);await settle();
   for(const state of states){
    running(size.width+' × '+size.height+' · '+state);await closePanel();frame.contentWindow.mobileReview.state(state);await settle();rows.push(measure(size,state));completed++;
    if(state==='controls'&&size.touch){
     const api=frame.contentWindow.mobileReview,select=api.$('touch-look-mode'),errors=[];
     select.focus();if(frame.contentDocument.activeElement!==select)errors.push('Native touch select cannot receive focus');
     select.value='camera';select.dispatchEvent(new frame.contentWindow.Event('change',{bubbles:true}));
     if(api.touchLookSettings.invertTouch())errors.push('Camera mode did not restore');
     select.value='drag';select.dispatchEvent(new frame.contentWindow.Event('change',{bubbles:true}));
     if(api.touchLookSettings.mode()!=='drag'||!api.touchLookSettings.invertTouch())errors.push('Native select does not set both-axis preference');
     if(api.saved.get('galleria-touch-look-v1')!=='drag')errors.push('Preference was not saved');
     if(api.reloadTouchChoice()!=='drag')errors.push('Saved preference did not survive module reload');
     for(const id of ['walk'])for(const type of ['contextmenu','selectstart','touchstart']){const event=new frame.contentWindow.Event(type,{cancelable:true});api.$(id).dispatchEvent(event);if(!event.defaultPrevented)errors.push('Gameplay '+type+' not cancelled')}
     for(const id of ['touch-look-mode','controls-intro']){const event=new frame.contentWindow.Event('selectstart',{cancelable:true});api.$(id).dispatchEvent(event);if(event.defaultPrevented)errors.push(id+' selection incorrectly cancelled')}
     interactions.push({...size,state:'native-preference-and-scoped-guards',errors});completed++;
    }
   }
  }
  await closePanel();
  resize(sizes[1]);
  const api=frame.contentWindow.mobileReview,errors=[];api.state('ordinary');
  const directions=['N','NE','E','SE','S','SW','W','NW'];
  for(let i=0;i<directions.length;i++){api.compass.update(i*Math.PI/4);if(api.$('compass-direction').textContent!==directions[i])errors.push('Live heading '+directions[i]+' missing')}
  api.discover(api.discoverySamples.burst.slice(0,2));await settle();
  const shown=()=>[...api.root.querySelectorAll('.discovery-names>span')].map(node=>node.textContent);
  const first=shown();api.discover(api.discoverySamples.burst.slice(2));await settle();
  if(JSON.stringify(shown())!==JSON.stringify(first))errors.push('A new discovery replaced a still-readable badge');
  await new Promise(resolve=>setTimeout(resolve,api.rewardDuration+80));
  if(JSON.stringify(shown())!==JSON.stringify(api.discoverySamples.burst.slice(2).map(item=>item.label)))errors.push('Queued discovery name did not appear after the first badge');
  if(!api.root.querySelector('.discovery-announcement').textContent.includes(api.discoverySamples.burst[2].label))errors.push('Queued discovery was not announced');
  interactions.push({...sizes[1],state:'live-compass-and-queued-discoveries',errors});completed++;
  const receipt={status:[...rows,...interactions].some(row=>row.errors.length)?'FAIL':'PASS',scope:'Production HTML, all linked stylesheets, real Graphics/Controls/touch settings, compass, exploration progress UI and discovery reward modules, actual openPanel/recovery/guard bindings and production-controller HUD fixtures. Exact discovered catalog labels, named completion and queued-burst logic are also checked by check-discovery-reward.mjs. One sequential native iframe. Coarse-pointer media conditions explicitly simulated for phone sizes; production CSS declarations unchanged. No WebGL, native iPhone menus, device safe-area inset or performance measurement.',stylesheets:styles,viewports:sizes.length,layoutCases:rows.length,interactionCases:interactions.length,sourceHashes:hashes,rows,interactions};
  clearTimeout(deadline);clearTimeout(startup);finished=true;results.textContent=JSON.stringify(receipt,null,2);summary.textContent=receipt.status+' · '+rows.length+' layouts · '+interactions.length+' native input checks';
  const show=async()=>{await closePanel();resize(sizes[Number(viewport.value)]);frame.contentWindow.mobileReview.state(stateSelect.value)};
  viewport.onchange=()=>show().catch(fail);stateSelect.onchange=()=>show().catch(fail);window.addEventListener('resize',()=>resize(sizes[Number(viewport.value)]));
  viewport.value='1';stateSelect.value='discovery-long';await show();
 }
 function fail(error){clearTimeout(deadline);clearTimeout(startup);finished=true;summary.textContent='FAIL · '+phase;results.textContent=JSON.stringify({status:'FAIL',phase,error:String(error.stack||error),completed,sourceHashes:hashes},null,2)}
 window.addEventListener('message',event=>{if(event.source!==frame.contentWindow||event.data?.type!=='mobile-review-ready'||ready)return;ready=true;if(event.data.error)fail(event.data.error);else review().catch(fail)});
 const startup=setTimeout(()=>{if(!ready)fail(Error('Module initialization exceeded 10 seconds'))},10000);
 const deadline=setTimeout(()=>{if(!finished)fail(Error('Review exceeded 30 seconds'))},30000);
 const boot='('+bootSource+')('+[hashes,production,fixtures].map(JSON.stringify).join(',')+');';
 frame.srcdoc='<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"><base href="'+new URL(base,location.href).href+'"><style id="production-css">'+css+'</style></head><body>'+body+'<script>'+boot+'</'+'script></body></html>';
}
const script='('+runReview.toString()+')('+[sizes,states,body,css,base,hashes,production,fixtures,frameBoot.toString(),styles].map(JSON.stringify).join(',')+');';
const page='<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Galleria mobile layout review</title><style>body{margin:16px;font:15px Arial,sans-serif;color:#174b3d;background:#dfe5df}header{display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-bottom:14px}h1{margin:0;font-size:21px}label{display:flex;gap:8px;align-items:center}select{font:inherit;padding:7px}iframe{border:0;transform-origin:top left}.sample{overflow:hidden;margin-bottom:16px}pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px;line-height:1.4;padding:14px;background:#faf8ef;border:1px solid #adbba7}p{max-width:95ch;line-height:1.5}</style></head><body><header><h1 id="summary">Checking mobile controls…</h1><label>Viewport <select id="viewport"></select></label><label>State <select id="state"></select></label></header><p>Production markup and all linked stylesheets with native dialogs and saved preferences. Touch media conditions are explicitly simulated for phone sizes. Contextual HUD text comes from the real controller regression fixtures. This page does not render the 3D world or emulate native Safari menus.</p><div id="stage"></div><h2>Visible verification receipt</h2><pre id="results">Waiting for one production fixture.</pre><script>'+script.replaceAll('</script','<\\/script')+'</script></body></html>';
await writeFile(outputPath,page);console.log(JSON.stringify({status:'READY_FOR_BROWSER',file:outputPath,viewports:sizes.length,layoutCases:sizes.length*states.length,stylesheets:styles,sourceHashes:hashes},null,2));
