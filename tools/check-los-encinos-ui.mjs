// Generate a temporary browser review page. No browser is launched here.
// Usage: node tools/check-los-encinos-ui.mjs OUTPUT_HTML [ASSET_BASE_URL]
// Serve the output temporarily beside dist/index.html, then remove it before release.
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {dirname} from 'node:path';
import {createHash} from 'node:crypto';

const [outputPath,base='./']=process.argv.slice(2);
assert(outputPath,'Provide a temporary output HTML path');
const styles=['style.css','progress.css','graphics.css','mobile-controls.css','graphics-recovery.css'];
const modules=['tribute-reader.mjs','los-encinos-history.mjs','los-encinos-reader.mjs','los-encinos-plan.mjs',
 'progress-ui.mjs','discovery-reward.mjs','exploration-progress.mjs','exploration-catalog.mjs'];
const names=['index.html','walk.mjs',...styles,...modules];
const files=Object.fromEntries(await Promise.all(names.map(async name=>[name,await readFile(new URL('../dist/'+name,import.meta.url),'utf8')])));
const hashes=Object.fromEntries(names.map(name=>[name,createHash('sha256').update(files[name]).digest('hex')]));
const body=files['index.html'].slice(files['index.html'].indexOf('<main'),files['index.html'].indexOf('</main>')+7);
assert(body.startsWith('<main')&&body.endsWith('</main>')&&body.includes('id="tribute-extra-sources"'));
function controller(name){
 const source=files['walk.mjs'],start=source.indexOf('function '+name+'(');assert(start>=0,'Missing production '+name);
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
 assert.fail('Missing end of production '+name);
}
const sizes=[{width:320,height:640},{width:390,height:844},{width:932,height:430},{width:1366,height:768}];

async function bootFrame(config){
 try{
  const actualHashes={};
  await Promise.all(config.modules.map(async name=>{
   const response=await fetch(new URL(name,document.baseURI));if(!response.ok)throw Error(name+' returned '+response.status);
   const digest=await crypto.subtle.digest('SHA-256',await response.arrayBuffer());
   const actual=Array.from(new Uint8Array(digest),value=>value.toString(16).padStart(2,'0')).join('');
   if(actual!==config.hashes[name])throw Error(name+' changed after fixture generation');actualHashes[name]=actual;
  }));
  const [{createTributeReader},{losEncinosStory:story},{nearbyLosEncinosStory},{losEncinosPark:park},
   {createProgressUI},{createExplorationProgress},{explorationCatalog,explorationRegions}]=await Promise.all([
   import(new URL('tribute-reader.mjs',document.baseURI)),import(new URL('los-encinos-history.mjs',document.baseURI)),
   import(new URL('los-encinos-reader.mjs',document.baseURI)),import(new URL('los-encinos-plan.mjs',document.baseURI)),
   import(new URL('progress-ui.mjs',document.baseURI)),import(new URL('exploration-progress.mjs',document.baseURI)),
   import(new URL('exploration-catalog.mjs',document.baseURI))
  ]);
  const root=document.getElementById('galleria-window'),$=id=>root.querySelector('#'+id),panel=$('panel');
  $('loading').hidden=true;$('location-name').textContent=park.name;$('level').textContent='STREET & PLAZA';
  $('street-switch').replaceChildren(new Option(park.name,park.id));
  root.querySelector('[data-finish="wilderness"]').hidden=false;
  const progress=createExplorationProgress({catalog:explorationCatalog,storage:null});
  const progressUI=createProgressUI({button:$('progress-meter'),content:$('progress-content'),catalog:explorationCatalog,regions:explorationRegions});
  progressUI.render(progress.snapshot());
  let controls,releases=0,readCount=0;
  const reader=createTributeReader($,progress,type=>controls.openPanel(type),item=>{
   if(item.id===story.id){progress.discover('interactions','read-los-encinos');readCount++}
  });
  const makeController=new Function('root','$','panel','inWilderness','atCastleArcade','setFilming','releaseMovement','closeArcadeGames','tributeReader',
   config.openPanel+';return {openPanel};');
  controls=makeController(root,$,panel,()=>false,()=>false,()=>{},()=>{releases++},()=>{},reader);
  $('tribute-action').onclick=()=>reader.openNearby();$('close').onclick=()=>panel.close();
  panel.addEventListener('close',()=>$('walk').focus({preventScroll:true}));
  function prompt(){reader.updatePrompt(nearbyLosEncinosStory(...park.readerPoint,0),false)}
  async function reward(){
   progress.reset();progressUI.render(progress.snapshot());await Promise.resolve();
   progress.discover('areas',park.id);progressUI.render(progress.snapshot());await Promise.resolve();
  }
  window.losEncinosReview={story,park,reader,progress,progressUI,panel,prompt,reward,
   open:()=>$('tribute-action').click(),close:()=>$('close').click(),releases:()=>releases,reads:()=>readCount};
  prompt();await document.fonts.ready;
  parent.postMessage({type:'los-encinos-ui-ready',actualHashes},'*');
 }catch(error){parent.postMessage({type:'los-encinos-ui-ready',error:String(error.stack||error)},'*')}
}

function runReview(config,bootSource){
 const stage=document.getElementById('stage'),summary=document.getElementById('summary'),results=document.getElementById('results');
 const sizeSelect=document.getElementById('viewport'),stateSelect=document.getElementById('state'),replay=document.getElementById('replay'),previewStatus=document.getElementById('preview-status');
 sizeSelect.replaceChildren(...config.sizes.map((size,index)=>new Option(size.width+' × '+size.height,String(index))));
 const wrap=document.createElement('div'),frame=document.createElement('iframe');wrap.className='sample';
 frame.title='Production Los Encinos prompt, reader and discovery';frame.width=config.sizes[0].width;frame.height=config.sizes[0].height;
 wrap.append(frame);stage.append(wrap);
 const baseURL=new URL(config.base,location.href).href;
 const payload={modules:config.modules,hashes:config.hashes,openPanel:config.openPanel};
 const boot='('+bootSource+')('+JSON.stringify(payload)+');';
 let initialized=false,phase='Initializing production components',receipt=null,previewVersion=0,previewQueue=Promise.resolve();
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 // Native dialog close is a queued event, and iframe animation frames can
 // begin after layout reads. Wait for those browser transitions explicitly.
 const paint=doc=>new Promise(resolve=>{
  let done=false;const finish=()=>{if(done)return;done=true;clearTimeout(limit);resolve()};
  const limit=setTimeout(finish,350);
  doc.defaultView.requestAnimationFrame(()=>doc.defaultView.requestAnimationFrame(finish));
 });
 const rect=node=>{const r=node.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}};
 const visible=node=>Boolean(node?.getClientRects().length)&&node.ownerDocument.defaultView.getComputedStyle(node).visibility!=='hidden';
 const contained=(r,b,tolerance=1)=>r.x>=b.x-tolerance&&r.right<=b.right+tolerance&&r.y>=b.y-tolerance&&r.bottom<=b.bottom+tolerance;
 const overlap=(a,b)=>Math.min(a.right,b.right)-Math.max(a.x,b.x)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)>1;
 const hit=(doc,node)=>{
  const r=[...node.getClientRects()].find(r=>r.width>0&&r.height>0);if(!r)return false;
  const target=doc.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return target===node||node.contains(target);
 };
 const newRow=(kind,size)=>({kind,...size,errors:[]});
 const check=(row,ok,label)=>{if(!ok)row.errors.push(label)};
 const resize=size=>{frame.width=size.width;frame.height=size.height;wrap.style.width=size.width+'px';wrap.style.height=size.height+'px';frame.style.transform='none'};
 const pageBounds=(doc,size)=>({x:0,y:0,right:size.width,bottom:size.height});
 const noOverflow=(row,doc,nodes)=>{
  check(row,doc.documentElement.scrollWidth<=row.width+1,'Page horizontal overflow');
  for(const node of nodes)check(row,node.scrollWidth<=node.clientWidth+1,(node.id||node.className)+' horizontal overflow');
 };
 function promptMeasurement(doc,size){
  const row=newRow('prompt',size),prompt=doc.getElementById('tribute-action'),title=doc.getElementById('location-name'),view=doc.querySelector('.view');
  row.prompt=rect(prompt);row.locationTitle=rect(title);row.scene=rect(view);row.promptText=prompt.textContent;
  row.nativeCoarsePointer=doc.defaultView.matchMedia('(pointer:coarse)').matches;
  check(row,visible(prompt),'Read prompt is hidden');check(row,row.prompt.width>=44&&row.prompt.height>=44,'Read prompt is smaller than 44 px');
  check(row,contained(row.prompt,row.scene),'Read prompt leaves the scene viewport');
  check(row,contained(row.locationTitle,row.scene),'Park location title leaves the scene viewport');
  check(row,hit(doc,prompt),'Read prompt centre is covered or cannot be hit');
  check(row,prompt.textContent.includes('Los Encinos State Historic Park'),'Read prompt lost the park name');
  for(const node of [...doc.querySelectorAll('.touchpad button')].filter(visible))check(row,!overlap(row.prompt,rect(node)),'Read prompt overlaps a movement control');
  noOverflow(row,doc,[prompt,title,doc.querySelector('.location')]);return row;
 }
 async function readerMeasurement(doc,size,api){
  const row=newRow('reader',size),panel=api.panel,title=doc.getElementById('panel-title'),story=doc.getElementById('tribute-story');
  row.dialog=rect(panel);row.title=rect(title);row.body=rect(story);row.scrollHeight=panel.scrollHeight;row.clientHeight=panel.clientHeight;
  row.closeTarget=rect(doc.getElementById('close'));row.scrollable=panel.scrollHeight>panel.clientHeight+1;
  check(row,panel.open,'Reader dialog failed to open');check(row,contained(row.dialog,pageBounds(doc,size)),'Reader dialog leaves viewport');
  check(row,contained(row.title,row.dialog),'Reader title is clipped on opening');
  check(row,!overlap(row.title,row.closeTarget),'Reader title overlaps Close');
  check(row,title.textContent===api.story.title,'Reader title differs from source');check(row,story.textContent===api.story.body,'Reader body differs from source');
  check(row,Number.parseFloat(doc.defaultView.getComputedStyle(story).fontSize)>=15,'Reader text is below 15 px');
  noOverflow(row,doc,[panel,doc.getElementById('tribute-content'),title,story]);
  const links=[doc.getElementById('tribute-source'),...doc.querySelectorAll('#tribute-extra-sources a')];
  check(row,links.length===3,'Reader does not render all three sources');row.sources=[];
  for(const [index,link] of links.entries()){
   link.scrollIntoView({block:'center',inline:'nearest'});await wait(25);link.focus({preventScroll:true});
   const source={text:link.textContent,url:link.href,...rect(link),focused:doc.activeElement===link,hit:hit(doc,link)};
   let activated=false;const capture=event=>{event.preventDefault();activated=true};link.addEventListener('click',capture,{once:true});link.click();source.activated=activated;
   check(row,source.url===api.story.sources[index]?.url,'Source '+index+' URL differs');
   check(row,link.target==='_blank'&&link.rel.includes('noopener'),'Source '+index+' lacks safe new-tab attributes');
   check(row,contained(source,row.dialog)&&contained(source,pageBounds(doc,size)),'Source '+index+' cannot scroll fully into view');
   check(row,source.focused&&source.hit&&source.activated,'Source '+index+' cannot be focused or activated');
   row.sources.push(source);
  }
  panel.scrollTop=panel.scrollHeight;await wait(25);row.bottomScrollTop=panel.scrollTop;
  check(row,!row.scrollable||panel.scrollTop>0,'Scrollable reader cannot reach its lower content');
  panel.scrollTop=0;await wait(25);check(row,panel.scrollTop===0,'Reader cannot return to its title');return row;
 }
 function rewardMeasurement(doc,size,api){
  const row=newRow('discovery',size),badge=doc.querySelector('.discovery-reward'),name=badge.querySelector('.discovery-names'),announcement=doc.querySelector('.discovery-announcement');
  row.badge=rect(badge);row.name=rect(name);row.label=name.textContent;row.announcement=announcement.textContent;
  row.opacity=Number.parseFloat(doc.defaultView.getComputedStyle(badge).opacity);
  check(row,visible(badge)&&!badge.hidden&&row.opacity>.5,'Discovery badge is not visibly displayed');
  check(row,row.label===api.park.name,'Discovery badge does not show the real park name');
  check(row,row.announcement.includes(api.park.name),'Accessible discovery announcement omits the park name');
  check(row,contained(row.badge,pageBounds(doc,size)),'Discovery badge leaves the viewport');
  check(row,contained(row.name,row.badge),'Discovery name leaves its badge');
  noOverflow(row,doc,[badge,name]);return row;
 }
 const close=async api=>{
  const doc=api.panel.ownerDocument,started=performance.now();
  if(!api.panel.open){await paint(doc);return {closeEvent:false,waitMs:Math.round(performance.now()-started),active:doc.activeElement?.id}}
  frame.scrollIntoView({block:'nearest',inline:'nearest'});frame.focus();frame.contentWindow.focus();
  await new Promise((resolve,reject)=>{
   const closed=()=>{clearTimeout(limit);resolve()};
   const limit=setTimeout(()=>{
    api.panel.removeEventListener('close',closed);
    reject(Error('Native close event did not arrive within 2 seconds during '+phase+'; open='+api.panel.open+'; active='+doc.activeElement?.id+'; visibility='+doc.visibilityState));
   },2000);
   api.panel.addEventListener('close',closed,{once:true});api.close();
  });
  await paint(doc);
  return {closeEvent:true,waitMs:Math.round(performance.now()-started),active:doc.activeElement?.id};
 };
 const waitForReward=async doc=>{
  const started=performance.now(),badge=doc.querySelector('.discovery-reward');let opacity=0,animationTimes=[];
  while(performance.now()-started<2200){
   await paint(doc);opacity=Number.parseFloat(doc.defaultView.getComputedStyle(badge).opacity);
   animationTimes=badge.getAnimations().map(animation=>Number(animation.currentTime)||0);
   if(!badge.hidden&&opacity>.7&&animationTimes.every(time=>time>=420))break;
   await wait(20);
  }
  return {waitMs:Math.round(performance.now()-started),animationTimes,visibility:doc.visibilityState,hidden:badge.hidden,opacity};
 };
 async function review(){
  const rows=[],interactions=[],api=frame.contentWindow.losEncinosReview,doc=frame.contentDocument;
  for(const size of config.sizes){
   resize(size);frame.scrollIntoView({block:'nearest',inline:'nearest'});frame.focus();frame.contentWindow.focus();await close(api);api.prompt();await paint(doc);
   phase='Prompt '+size.width+' × '+size.height;summary.textContent='Checking '+phase;rows.push(promptMeasurement(doc,size));
   const releases=api.releases(),reads=api.reads();api.open();await paint(doc);
   phase='Reader '+size.width+' × '+size.height;summary.textContent='Checking '+phase;
   rows.push(await readerMeasurement(doc,size,api));
   interactions.push({kind:'read-button',...size,errors:[...(api.releases()===releases+1?[]:['Production openPanel did not release movement once']),...(api.reads()===reads+1?[]:['Reader callback did not run once'])]});
   const closed=await close(api);interactions.push({kind:'close-focus',...size,...closed,errors:doc.activeElement?.id==='walk'?[]:['Close did not return focus to the game canvas']});
   phase='Discovery '+size.width+' × '+size.height;summary.textContent='Checking '+phase;
   await api.reward();const animation=await waitForReward(doc);rows.push({...rewardMeasurement(doc,size,api),animation});
  }
  const all=[...rows,...interactions];
  receipt={status:all.some(row=>row.errors.length)?'FAIL':'PASS',scope:'Production HTML, five unchanged stylesheets, actual prompt/reader/progress components and openPanel; unrelated game helpers adapted. Native browser layout and dialogs, without WebGL.',
   viewports:config.sizes,layoutCases:rows.length,interactionCases:interactions.length,sourceLinkCases:rows.filter(r=>r.kind==='reader').reduce((sum,r)=>sum+r.sources.length,0),
   sourceHashes:config.hashes,rows,interactions,
   limitations:['Iframe dimensions exercise responsive CSS with the browser native pointer media; this is not a physical-phone or safe-area simulation.',
    'Source links are focus/click-tested with navigation prevented; their destinations are not opened by this fixture.',
    'Proximity, keyboard activation, collision and saved discovery are covered by the separate production integration check.',
    'No renderer, GPU, frame-rate or mobile operating-system behavior is measured.']};
  results.textContent=JSON.stringify(receipt,null,2);summary.textContent=receipt.status+' · '+rows.length+' layouts · '+interactions.length+' interactions · 12 source links';
  clearTimeout(deadline);sizeSelect.value='1';stateSelect.value='reader';await show();sizeSelect.disabled=stateSelect.disabled=replay.disabled=false;
 }
 function show(){
  const version=++previewVersion,size=config.sizes[Number(sizeSelect.value)],state=stateSelect.value;
  previewStatus.textContent='Updating preview…';previewStatus.dataset.ready='false';
  previewQueue=previewQueue.then(async()=>{
   if(version!==previewVersion)return;
   const api=frame.contentWindow.losEncinosReview,doc=frame.contentDocument;if(!api)return;
   resize(size);await close(api);if(version!==previewVersion)return;
   api.prompt();await paint(doc);
   if(state==='reader'){api.open();await paint(doc)}
   if(state==='discovery'){await api.reward();await waitForReward(doc)}
   if(version!==previewVersion)return;
   const scale=Math.min(1,(innerWidth-36)/size.width);frame.style.transform='scale('+scale+')';
   wrap.style.width=size.width*scale+'px';wrap.style.height=size.height*scale+'px';await paint(doc);
   previewStatus.textContent='Preview ready: '+size.width+' × '+size.height+' · '+({prompt:'Read prompt',reader:'History reader',discovery:'Discovery reward'})[state];
   previewStatus.dataset.ready='true';previewStatus.dataset.state=state;previewStatus.dataset.width=String(size.width);
  }).catch(error=>{previewStatus.textContent='Preview failed: '+String(error);throw error});
  return previewQueue;
 }
 sizeSelect.onchange=show;stateSelect.onchange=show;replay.onclick=async()=>{stateSelect.value='discovery';await show()};
 window.addEventListener('resize',()=>{if(receipt)show()});
 const fail=error=>{clearTimeout(deadline);summary.textContent='FAIL · '+phase;results.textContent=JSON.stringify({status:'FAIL',phase,error:String(error.stack||error),sourceHashes:config.hashes},null,2)};
 const deadline=setTimeout(()=>fail(Error('Review exceeded 30 seconds')),30000);
 window.addEventListener('message',event=>{
  if(event.source!==frame.contentWindow||event.data?.type!=='los-encinos-ui-ready'||initialized)return;
  initialized=true;if(event.data.error){fail(event.data.error);return}review().catch(fail);
 });
 frame.srcdoc='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="'+baseURL+'"><style>'+config.css+'</style></head><body>'+config.body+'<script type="module">'+boot+'</'+'script></body></html>';
}

const config={sizes,body,css:styles.map(name=>files[name]).join('\n'),base,hashes,modules,openPanel:controller('openPanel')};
const script='('+runReview.toString()+')('+JSON.stringify(config)+','+JSON.stringify(bootFrame.toString())+');';
const page='<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Los Encinos UI review</title><style>body{margin:16px;font:15px Arial,sans-serif;color:#174b3d;background:#dfe5df}header{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-bottom:12px}h1{font-size:21px;margin:0}label{display:flex;align-items:center;gap:7px}select,button{font:inherit;padding:7px}iframe{border:0;transform-origin:top left}.sample{overflow:hidden;margin-bottom:16px}p{max-width:100ch;line-height:1.5}pre{font:12px/1.4 monospace;white-space:pre-wrap;overflow-wrap:anywhere;padding:14px;background:#fcf8ec;border:1px solid #adbba7}</style></head><body><header><h1 id="summary">Checking Los Encinos UI…</h1><label for="viewport">Viewport</label><select id="viewport" aria-label="Viewport" disabled></select><label for="state">Preview</label><select id="state" aria-label="Preview" disabled><option value="prompt">Read prompt</option><option value="reader">History reader</option><option value="discovery">Discovery reward</option></select><button id="replay" disabled>Replay discovery</button></header><p>This focused fixture uses the production markup, all five stylesheets, actual history and discovery components, and the production panel-opening function. Measurements run at 320 × 640, 390 × 844, 932 × 430 and 1366 × 768. The preview is scaled only after measurement. Discovery retains its production 3.6-second lifetime; use Replay discovery to inspect it again. Source activation tests prevent navigation. Wait for Preview ready after changing the viewport or state.</p><p id="preview-status" role="status" data-ready="false">Waiting for automatic review.</p><div id="stage"></div><h2>Visible verification receipt</h2><pre id="results">Waiting for production components.</pre><script>'+script.replaceAll('</script','<\\/script')+'</script></body></html>';
await mkdir(dirname(outputPath),{recursive:true});await writeFile(outputPath,page);
console.log(JSON.stringify({status:'READY_FOR_BROWSER',file:outputPath,assetBase:base,viewports:sizes,sourceHashes:hashes,
 instructions:'Serve this temporary file beside dist/index.html. Open it once; read the visible receipt and inspect viewport/state controls. Remove the served fixture before packaging.'},null,2));
