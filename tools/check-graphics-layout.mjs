// Emit a temporary, inspectable browser QA page. This does not launch a browser.
// It uses production markup/styles, the actual Graphics module and openPanel().
// Non-Graphics game helpers are stubbed; renderer integration is checked separately.
// Usage: node tools/check-graphics-layout.mjs OUTPUT_HTML [BASE_URL]
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const [outputPath,base='./']=process.argv.slice(2);
assert(outputPath,'Provide a temporary output HTML path');
const paths=['index.html','style.css','progress.css','graphics.css','graphics-settings.mjs','walk.mjs'];
const files=Object.fromEntries(await Promise.all(paths.map(async name=>[name,await readFile(new URL('../dist/'+name,import.meta.url),'utf8')])));
const hashes=Object.fromEntries(Object.entries(files).map(([name,text])=>[name,createHash('sha256').update(text).digest('hex')]));
function controller(name){
 const start=files['walk.mjs'].indexOf('function '+name+'(');assert(start>=0,'Missing '+name);
 const opening=files['walk.mjs'].indexOf('{',start);let depth=0,quote=null,comment=null;
 for(let i=opening;i<files['walk.mjs'].length;i++){
  const ch=files['walk.mjs'][i],next=files['walk.mjs'][i+1];
  if(comment==='line'){if(ch==='\n')comment=null;continue}
  if(comment==='block'){if(ch==='*'&&next==='/'){comment=null;i++}continue}
  if(quote){if(ch==='\\'){i++;continue}if(ch===quote)quote=null;continue}
  if(ch==='/'&&next==='/'){comment='line';i++;continue}
  if(ch==='/'&&next==='*'){comment='block';i++;continue}
  if(ch==='\''||ch==='"'||ch==='`'){quote=ch;continue}
  if(ch==='{')depth++;
  if(ch==='}'&&--depth===0)return files['walk.mjs'].slice(start,i+1);
 }
 assert.fail('Missing controller terminator '+name);
}
const body=files['index.html'].slice(files['index.html'].indexOf('<main'),files['index.html'].indexOf('</main>')+7);
assert(body.includes('id="graphics-content"')&&body.endsWith('</main>'));
const css=['style.css','progress.css','graphics.css'].map(name=>files[name]).join('\n');
const sizes=[{width:1366,height:768},{width:1024,height:768},{width:768,height:1024},{width:390,height:844},{width:320,height:640},{width:844,height:390}];

async function frameBoot(id,moduleHash,openPanelSource){
 try{
  const moduleURL=new URL('./graphics-settings.mjs',document.baseURI).href;
  const response=await fetch(moduleURL);if(!response.ok)throw Error('Graphics module returned '+response.status);
  const actual=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await response.arrayBuffer())),value=>value.toString(16).padStart(2,'0')).join('');
  if(actual!==moduleHash)throw Error('Graphics module changed after fixture generation');
  const {createGraphicsSettings}=await import(moduleURL);
  const root=document.getElementById('galleria-window'),$=id=>root.querySelector('#'+id),panel=$('panel');
  $('loading').hidden=true;
  const saved=new Map(),calls=[];let releases=0;
  const settings=createGraphicsSettings({content:$('graphics-content'),button:$('graphics'),storage:{getItem:key=>saved.get(key)??null,setItem:(key,value)=>saved.set(key,value)},onChange:(next,previous)=>calls.push({next:next.id,previous:previous.id})});
  const makeController=new Function('root','$','panel','inWilderness','atCastleArcade','setFilming','releaseMovement','closeArcadeGames','ready','usingStillViews','graphicsSettings',openPanelSource+';return {openPanel,setReady(value){ready=value;usingStillViews=!value}};');
  const controls=makeController(root,$,panel,()=>false,()=>false,()=>{},()=>{releases++},()=>{},true,false,settings);
  $('graphics').onclick=()=>controls.openPanel('graphics');$('close').onclick=()=>panel.close();
  panel.addEventListener('close',()=>{$('walk').focus({preventScroll:true})});
  window.graphicsReview={settings,calls,saved,panel,open:()=>{$('graphics').focus();$('graphics').click()},close:()=>$('close').click(),setReady:controls.setReady,releases:()=>releases};
  await document.fonts.ready;
  parent.postMessage({type:'graphics-review-ready',id,moduleHash:actual},'*');
 }catch(error){parent.postMessage({type:'graphics-review-ready',id,error:String(error.stack||error)},'*')}
}

function runReview(sizes,body,css,base,hashes,openPanelSource,bootSource){
 const stage=document.getElementById('stage'),results=document.getElementById('results'),summary=document.getElementById('summary'),viewport=document.getElementById('viewport'),state=document.getElementById('state');
 viewport.replaceChildren(...sizes.map((size,i)=>new Option(size.width+' × '+size.height,String(i))));
 const frames=[],ready=new Map(),started=performance.now();let reviewStarted=false,phase='Loading production fixture';
 // Static layout reads below force style/layout. A short task delay allows
 // native dialog events to settle without relying on background iframe RAF.
 const settle=()=>new Promise(resolve=>setTimeout(resolve,40));
 const running=(next,size,completed)=>{
  phase=next;summary.textContent='Checking '+(size?size.width+' × '+size.height+' · ':'')+next;
  results.textContent=JSON.stringify({status:'RUNNING',phase,viewport:size||null,readyFrames:ready.size,completedCases:completed||0,elapsedMs:Math.round(performance.now()-started),sourceHashes:hashes},null,2);
 };
 const rect=node=>{const r=node.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}};
 const visible=node=>node.getClientRects().length>0&&node.ownerDocument.defaultView.getComputedStyle(node).visibility!=='hidden';
 const overlap=(a,b)=>Math.min(a.right,b.right)-Math.max(a.x,b.x)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)>1;
 function measureHUD(doc,size){
  const errors=[],check=(ok,message)=>{if(!ok)errors.push(message)},root=doc.getElementById('galleria-window'),mast=root.querySelector('.mast'),view=rect(root.querySelector('.view'));
  const nodes=[root.querySelector('.identity'),root.querySelector('.era-switch'),...['street-switch','time-choice','directory','graphics','help'].map(id=>doc.getElementById(id))];
  const bounds=rect(mast),controls=nodes.map(node=>({id:node.id||node.className,...rect(node)}));
  check(doc.documentElement.scrollWidth<=size.width+1,'Page horizontal overflow');check(mast.scrollWidth<=mast.clientWidth+1,'Header horizontal overflow');
  check(view.height>=120,'Scene is less than120px high');
  for(let i=0;i<nodes.length;i++){
   const n=controls[i];check(visible(nodes[i]),n.id+' is not visible');
   check(n.x>=bounds.x-1&&n.right<=bounds.right+1&&n.y>=bounds.y-1&&n.bottom<=bounds.bottom+1,n.id+' is outside header');
   for(let j=i+1;j<controls.length;j++)check(!overlap(n,controls[j]),n.id+' overlaps '+controls[j].id);
  }
  const button=controls.find(n=>n.id==='graphics');check(button.width>=44,'Graphics target narrower than44px');check(button.height>=(size.width<=535?44:40),'Graphics target too short');
  return {state:'hud',...size,headerHeight:bounds.height,sceneHeight:view.height,graphics:button,errors};
 }
 function measureDialog(doc,size,id){
  const errors=[],check=(ok,message)=>{if(!ok)errors.push(message)},panel=doc.getElementById('panel'),bounds=rect(panel),content=doc.getElementById('graphics-content'),close=rect(doc.getElementById('close'));
  const cards=[...content.querySelectorAll('.graphics-option')].map(node=>({id:node.querySelector('input').id,...rect(node),scrollWidth:node.scrollWidth,clientWidth:node.clientWidth}));
  check(panel.open,'Graphics dialog is closed');check(bounds.x>=-1&&bounds.right<=size.width+1&&bounds.y>=-1&&bounds.bottom<=size.height+1,'Dialog is outside viewport');
  check(panel.scrollWidth<=panel.clientWidth+1,'Dialog horizontal overflow');check(content.scrollWidth<=content.clientWidth+1,'Graphics content horizontal overflow');
  check(close.width>=44&&close.height>=44,'Close target below44px');check(close.x>=bounds.x&&close.right<=bounds.right+1,'Close is outside dialog');
  for(const card of cards){check(card.x>=bounds.x&&card.right<=bounds.right+1,card.id+' outside dialog width');check(card.width>=44&&card.height>=44,card.id+' target below44px');check(card.scrollWidth<=card.clientWidth+1,card.id+' content overflow')}
  return {state:id,...size,dialog:bounds,scrollable:panel.scrollHeight>panel.clientHeight,cards,errors};
 }
 function show(){
  const size=sizes[Number(viewport.value)],kind=state.value;
  for(const entry of frames){
   entry.size=size;entry.frame.width=size.width;entry.frame.height=size.height;
   const api=entry.frame.contentWindow.graphicsReview;if(!api)continue;
   const scale=Math.min(1,(innerWidth-32)/size.width);entry.frame.style.transform='scale('+scale+')';entry.wrap.style.width=size.width*scale+'px';entry.wrap.style.height=size.height*scale+'px';
   if(kind==='hud'){if(api.panel.open)api.close()}
   else{api.setReady(kind!=='still');if(!api.panel.open)api.open();api.settings.refresh({available:kind!=='still'});api.settings.select(kind==='still'?'original':kind);api.settings.focus()}
  }
 }
 async function review(){
  const rows=[],interactionRows=[];
  // Reuse one focused browsing context across viewport sizes. Multiple modal
  // iframes compete for focus and inactive iframe rendering may be suspended.
  const closePanel=async api=>{
   if(!api.panel.open)throw Error('Close requested for an already closed dialog during '+phase);
   await new Promise((resolve,reject)=>{
    const closed=()=>{clearTimeout(limit);resolve()};
    const limit=setTimeout(()=>{
     api.panel.removeEventListener('close',closed);
     reject(Error('Native dialog close event timed out during '+phase+'; open='+api.panel.open+'; active='+api.panel.ownerDocument.activeElement?.id+'; visibility='+api.panel.ownerDocument.visibilityState));
    },2000);
    api.panel.addEventListener('close',closed,{once:true});api.close();
   });
   await settle();
  };
  const {frame}=frames[0];
  for(const size of sizes){
   frame.width=size.width;frame.height=size.height;frame.focus();frame.contentWindow.focus();
   running('HUD bounds',size,rows.length+interactionRows.length);await settle();
   const doc=frame.contentDocument,api=frame.contentWindow.graphicsReview,errors=[];
   api.settings.select('original');api.settings.refresh({available:true});
   const beforeCallbacks=api.calls.length,beforeReleases=api.releases();
   rows.push(measureHUD(doc,size));running('Opening and selected focus',size,rows.length+interactionRows.length);api.open();await settle();
   if(doc.activeElement?.id!=='graphics-original')errors.push('Opening does not focus selected Original radio');
   if(api.releases()!==beforeReleases+1)errors.push('Actual openPanel did not release movement once');
   interactionRows.push({state:'initial-focus',...size,active:doc.activeElement?.id,errors});rows.push(measureDialog(doc,size,'original'));
   for(const mode of ['balanced','performance','original','balanced']){
    running('Selecting '+mode,size,rows.length+interactionRows.length);doc.getElementById('graphics-'+mode).click();await settle();
    const selectionErrors=[],selected=[...doc.querySelectorAll('input[name="graphics-mode"]:checked')];
    if(selected.length!==1||selected[0].value!==mode)selectionErrors.push('Native radio selection mismatch');
    if(api.settings.profile().id!==mode)selectionErrors.push('Module profile mismatch');
    if(api.calls.at(-1)?.next!==mode)selectionErrors.push('Change callback mismatch');
    if(!doc.getElementById('graphics-status').textContent.includes('Saved on this device'))selectionErrors.push('Save status missing');
    interactionRows.push({state:'select-'+mode,...size,selected:selected.map(n=>n.value),callbacks:api.calls.length,errors:selectionErrors});
   }
   running('Native close and canvas focus',size,rows.length+interactionRows.length);await closePanel(api);
   const closeErrors=[];if(doc.activeElement?.id!=='walk')closeErrors.push('Closing did not restore game-canvas focus');
   interactionRows.push({state:'close-focus',...size,active:doc.activeElement?.id,errors:closeErrors});
   running('Reopening saved selection',size,rows.length+interactionRows.length);api.open();await settle();
   const reopenErrors=[];
   if(doc.activeElement?.id!=='graphics-balanced')reopenErrors.push('Reopening did not focus saved Balanced radio');
   if(api.calls.length!==beforeCallbacks+4)reopenErrors.push('Opening/closing should not reapply graphics');
   interactionRows.push({state:'reopen-focus',...size,active:doc.activeElement?.id,callbacks:api.calls.length,errors:reopenErrors});
   running('Still-view notice',size,rows.length+interactionRows.length);api.settings.refresh({available:false});await settle();
   const notice=doc.getElementById('graphics-availability'),row=measureDialog(doc,size,'still-notice');
   if(!visible(notice))row.errors.push('Still-view notice missing');
   if(api.settings.profile().id!=='balanced')row.errors.push('Still notice changed preference');
   rows.push(row);running('Closing viewport fixture',size,rows.length+interactionRows.length);await closePanel(api);
  }
  const all=[...rows,...interactionRows],receipt={status:all.some(row=>row.errors.length)?'FAIL':'PASS',scope:'Exact production HTML/CSS, native dialog/radios and Graphics module; actual openPanel with unrelated game helpers stubbed. No renderer, GPU, mobile-device or frame-rate benchmark.',viewports:sizes.length,layoutCases:rows.length,interactionCases:interactionRows.length,readyFrames:ready.size,moduleHashes:[...ready.values()].map(value=>value.moduleHash),sourceHashes:hashes,rows,interactionRows};
  clearTimeout(reviewDeadline);results.textContent=JSON.stringify(receipt,null,2);summary.textContent=receipt.status+' · '+rows.length+' layout checks · '+interactionRows.length+' interaction checks';
  viewport.onchange=show;state.onchange=show;window.addEventListener('resize',show);show();
 }
 window.addEventListener('message',event=>{
  const entry=frames.find(entry=>entry.frame.contentWindow===event.source);if(!entry||event.data?.type!=='graphics-review-ready')return;
  ready.set(event.data.id,event.data);
  if(ready.size===1&&!reviewStarted){
   reviewStarted=true;
   clearTimeout(timeout);
   const failures=[...ready.values()].filter(value=>value.error);
   if(failures.length){summary.textContent='FAIL · fixture could not initialize';results.textContent=JSON.stringify({status:'FAIL',failures,sourceHashes:hashes},null,2)}
   else review().catch(error=>{clearTimeout(reviewDeadline);summary.textContent='FAIL · review error';results.textContent=JSON.stringify({status:'FAIL',phase,error:String(error.stack||error),sourceHashes:hashes},null,2)});
  }
 });
 const timeout=setTimeout(()=>{if(ready.size===1)return;summary.textContent='FAIL · fixture initialization timed out';results.textContent=JSON.stringify({status:'FAIL',phase,readyFrames:ready.size,expected:1,elapsedMs:performance.now()-started,sourceHashes:hashes},null,2)},10000);
 const reviewDeadline=setTimeout(()=>{summary.textContent='FAIL · review deadline';results.textContent=JSON.stringify({status:'FAIL',phase,readyFrames:ready.size,elapsedMs:performance.now()-started,sourceHashes:hashes},null,2)},25000);
 for(const [i,size] of sizes.slice(0,1).entries()){
  const wrap=document.createElement('div'),frame=document.createElement('iframe');wrap.className='sample';frame.title='Production Graphics HUD';frame.width=size.width;frame.height=size.height;
  const boot='('+bootSource+')('+JSON.stringify(i)+','+JSON.stringify(hashes['graphics-settings.mjs'])+','+JSON.stringify(openPanelSource)+');';
  frame.srcdoc='<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"><base href="'+new URL(base,location.href).href+'"><style>'+css+'</style></head><body>'+body+'<script>'+boot+'</'+'script></body></html>';
  wrap.append(frame);stage.append(wrap);frames.push({frame,wrap,size});
 }
}
const script='('+runReview.toString()+')('+[sizes,body,css,base,hashes,controller('openPanel'),frameBoot.toString()].map(JSON.stringify).join(',')+');';
const page='<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Galleria Graphics review</title><style>body{margin:16px;font:15px Arial,sans-serif;color:#174b3d;background:#dfe5df}header{display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-bottom:14px}h1{margin:0;font-size:21px}label{display:flex;gap:8px;align-items:center}select{font:inherit;padding:7px}iframe{border:0;transform-origin:top left}.sample{overflow:hidden;margin-bottom:16px}[hidden]{display:none!important}pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px;line-height:1.4;padding:14px;background:#faf8ef;border:1px solid #adbba7}p{max-width:90ch;line-height:1.5}</style></head><body><header><h1 id="summary">Checking Graphics settings…</h1><label>Viewport <select id="viewport"></select></label><label>Preview <select id="state"><option value="original">Original dialog</option><option value="balanced">Balanced dialog</option><option value="performance">Performance dialog</option><option value="still">Still-view notice</option><option value="hud">HUD</option></select></label></header><p>This review uses the production markup, all three stylesheets, native dialog and radio controls, actual Graphics preferences module, and the game’s panel-opening function with unrelated game helpers stubbed. It does not run the 3D renderer.</p><div id="stage"></div><h2>Visible verification receipt</h2><pre id="results">Waiting for the production fixture.</pre><script>'+script.replaceAll('</script','<\\/script')+'</script></body></html>';
await writeFile(outputPath,page);
console.log(JSON.stringify({status:'READY_FOR_BROWSER',file:outputPath,viewports:sizes.length,sourceHashes:hashes},null,2));
