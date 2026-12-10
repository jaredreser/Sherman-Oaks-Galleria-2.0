// Generate a temporary, sequential browser review without launching a browser.
// Usage: node tools/check-valley-heritage-ui.mjs OUTPUT_HTML [ASSET_BASE_URL] [heritage|culture]
// Serve beside dist/index.html and remove the generated page before publishing.
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {dirname} from 'node:path';
import {createHash} from 'node:crypto';

const [outputPath,base='./',collection='heritage']=process.argv.slice(2);
assert(outputPath,'Provide a temporary output HTML path');
assert(['heritage','culture'].includes(collection),'Choose heritage or culture');
const historyModule=collection==='culture'?'valley-culture-history.mjs':'valley-heritage-history.mjs';
const historyExport=collection==='culture'?'valleyCultureHistories':'valleyHeritageHistories';
const styles=['style.css','progress.css','graphics.css','mobile-controls.css','graphics-recovery.css'];
const modules=['tribute-reader.mjs','tribute-history.mjs','valley-heritage-history.mjs','valley-tributes.mjs',
 'tribute-valley-heritage.mjs','encino-oak-plan.mjs','exploration-progress.mjs','exploration-catalog.mjs',
 'valley-culture-history.mjs','tribute-valley-culture.mjs','tribute-valley-pioneers.mjs'];
const names=['index.html','walk.mjs',...styles,...modules];
const files=Object.fromEntries(await Promise.all(names.map(async name=>[name,await readFile(new URL('../dist/'+name,import.meta.url),'utf8')])));
const hashes=Object.fromEntries(names.map(name=>[name,createHash('sha256').update(files[name]).digest('hex')]));
const body=files['index.html'].slice(files['index.html'].indexOf('<main'),files['index.html'].indexOf('</main>')+7);
assert(body.startsWith('<main')&&body.endsWith('</main>')&&body.includes('id="tribute-extra-sources"'));
const mainHash=createHash('sha256').update(body).digest('hex');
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
  if(ch==="'"||ch==='"'||ch===String.fromCharCode(96)){quote=ch;continue}
  if(ch==='{')depth++;
  if(ch==='}'&&--depth===0)return source.slice(start,i+1);
 }
 assert.fail('Missing end of production '+name);
}
const closeHandler=files['walk.mjs'].match(/panel\.addEventListener\('close',\(\)=>\{closeArcadeGames\(\);visits\.reset\(\);releaseMovement\(\);canvas\.focus\(\{preventScroll:true\}\)\}\);/)?.[0];
const pauseGuard=files['walk.mjs'].match(/if\(panel\.open&&!\$\('tribute-content'\)\.hidden\)return;/)?.[0];
assert(closeHandler,'Production close handler changed; review the fixture binding');
assert(pauseGuard,'Production tribute pause guard changed; review the fixture binding');
const ids=collection==='culture'
 ?['sound-city','phil-hartman','wayne-gretzky','levar-burton','paula-abdul','sally-ride','haim','aviation-pioneers','the-office']
 :['encino-oak','moses-sherman','fitzgerald','burroughs','wonderful-life','jaws','forty-year-old-virgin','encino-man','pta-valley-films'];
const sizes=[{width:320,height:640},{width:390,height:844},{width:932,height:430},{width:1366,height:768}];

async function bootFrame(config){
 const actualHashes={},htmlIntegrity={scope:'Exact production <main> fragment embedded in this review',
  localDocumentSHA256:config.hashes['index.html'],expectedMainSHA256:config.mainHash};
 try{
  const hash=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),value=>value.toString(16).padStart(2,'0')).join('');
  await Promise.all(Object.keys(config.hashes).map(async name=>{
   const response=await fetch(new URL(name,document.baseURI));
   if(!response.ok)throw Error(name+' returned '+response.status);
   const bytes=await response.arrayBuffer(),actual=await hash(bytes);
   actualHashes[name]=actual;
   if(name==='index.html'){
    // The fixture uses the production main, never the outer document. Managed
    // previews may add development scripts outside it. Verify the exact bytes
    // of the used fragment and report both whole-document hashes for diagnosis.
    const html=new TextDecoder().decode(bytes),start=html.indexOf('<main'),end=html.indexOf('</main>');
    if(start<0||end<start||(html.match(/<main[\s>]/g)||[]).length!==1)throw Error('Served index.html has no unique production main');
    const main=html.slice(start,end+7),actualMain=await hash(new TextEncoder().encode(main));
    Object.assign(htmlIntegrity,{servedDocumentSHA256:actual,servedMainSHA256:actualMain,
     outerDocumentDiffers:actual!==config.hashes[name],mainMatches:actualMain===config.mainHash});
    if(actualMain!==config.mainHash)throw Error('index.html production main changed after fixture generation: expected '+config.mainHash+', received '+actualMain);
   }else if(actual!==config.hashes[name])throw Error(name+' changed after fixture generation: expected '+config.hashes[name]+', received '+actual);
  }));
  const [{createTributeReader},historyData,{valleyTributes},
   {createExplorationProgress},{explorationCatalog}]=await Promise.all([
   import(new URL('tribute-reader.mjs',document.baseURI)),import(new URL(config.historyModule,document.baseURI)),
   import(new URL('valley-tributes.mjs',document.baseURI)),import(new URL('exploration-progress.mjs',document.baseURI)),
   import(new URL('exploration-catalog.mjs',document.baseURI))
  ]);
  const histories=historyData[config.historyExport];
  const root=document.getElementById('galleria-window'),$=id=>root.querySelector('#'+id),panel=$('panel'),canvas=$('walk');
  $('loading').hidden=true;
  const stories=config.ids.map(id=>{
   const record=valleyTributes.find(item=>item.id===id);
   if(!record||record.body!==histories[id]?.body)throw Error('Integrated tribute differs for '+id);
   if(!['brick','photo','modern'].every(era=>record.eras.includes(era)))throw Error(id+' is missing a developed era');
   return record;
  });
  const journal=new Map(),storage={getItem:key=>journal.get(key)??null,setItem:(key,value)=>journal.set(key,value)};
  const prior=createExplorationProgress({catalog:explorationCatalog,storage,storageKey:'heritage-ui-review'});
  for(const item of valleyTributes)prior.discover('eggs',item.discovery);
  prior.flush();
  const progress=createExplorationProgress({catalog:explorationCatalog,storage,storageKey:'heritage-ui-review'});
  let controls,releases=0,reads=0,resets=0,current=stories[0];
  const reader=createTributeReader($,progress,type=>controls.openPanel(type),()=>{
   progress.discover('interactions','read-valley-story');reads++;
  });
  const makeController=new Function('root','$','panel','canvas','inWilderness','atCastleArcade','setFilming','releaseMovement','closeArcadeGames','tributeReader','visits',
   config.openPanel+'\n'+config.closeHandler+'\nreturn {openPanel};');
  controls=makeController(root,$,panel,canvas,()=>false,()=>false,()=>{},()=>{releases++},()=>{},reader,{reset:()=>{resets++}});
  const productionAdvanceGuard=new Function('panel','$',config.pauseGuard+'\nreturn true;');
  $('tribute-action').onclick=()=>reader.openNearby();$('close').onclick=()=>panel.close();
  function select(id){
   current=stories.find(item=>item.id===id);if(!current)throw Error('Unknown review subject '+id);
   // The live game labels the physical place, not the nearby tribute. Preserve
   // the production Central atrium HUD context while exercising every actual
   // story title through updatePrompt and the history reader.
   reader.updatePrompt(current,false);
  }
  window.valleyHeritageReview={
   stories,reader,progress,panel,select,story:()=>current,
   open:()=>$('tribute-action').click(),close:()=>$('close').click(),
   releases:()=>releases,reads:()=>reads,resets:()=>resets,
   paused:()=>productionAdvanceGuard(panel,$)!==true,
   guide:()=>{
    reader.renderGuide();
    return {total:valleyTributes.length,rows:$('tribute-list').children.length,label:$('tribute-count').textContent,
     restored:valleyTributes.filter(item=>progress.has('eggs',item.discovery)).length};
   }
  };
  select(current.id);await document.fonts.ready;
  parent.postMessage({type:'valley-heritage-ui-ready',actualHashes,htmlIntegrity,titles:stories.map(item=>({id:item.id,title:item.title}))},'*');
 }catch(error){parent.postMessage({type:'valley-heritage-ui-ready',error:String(error.stack||error),actualHashes,htmlIntegrity},'*')}
}

function runReview(config,bootSource){
 const stage=document.getElementById('stage'),summary=document.getElementById('summary'),results=document.getElementById('results');
 const viewport=document.getElementById('viewport'),subject=document.getElementById('subject'),state=document.getElementById('state'),previewStatus=document.getElementById('preview-status');
 viewport.replaceChildren(...config.sizes.map((size,index)=>new Option(size.width+' × '+size.height,String(index))));
 const wrap=document.createElement('div'),frame=document.createElement('iframe');wrap.className='sample';
 frame.title='Production Valley heritage prompt and history reader';wrap.append(frame);stage.append(wrap);
 const baseURL=new URL(config.base,location.href).href;
 const payload={ids:config.ids,hashes:config.hashes,mainHash:config.mainHash,openPanel:config.openPanel,closeHandler:config.closeHandler,pauseGuard:config.pauseGuard,
  historyModule:config.historyModule,historyExport:config.historyExport};
 const boot='('+bootSource+')('+JSON.stringify(payload)+');';
 let initialized=false,phase='Initializing production components',receipt=null,sourceVerification=null,previewVersion=0,previewQueue=Promise.resolve();
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 const paint=doc=>new Promise(resolve=>{
  let done=false;const finish=()=>{if(done)return;done=true;clearTimeout(limit);resolve()};
  const limit=setTimeout(finish,100);
  doc.defaultView.requestAnimationFrame(()=>doc.defaultView.requestAnimationFrame(finish));
 });
 const rect=node=>{const r=node.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}};
 const visible=node=>Boolean(node?.getClientRects().length)&&node.ownerDocument.defaultView.getComputedStyle(node).visibility!=='hidden';
 const contained=(r,b,tolerance=1)=>r.x>=b.x-tolerance&&r.right<=b.right+tolerance&&r.y>=b.y-tolerance&&r.bottom<=b.bottom+tolerance;
 const overlap=(a,b)=>Math.min(a.right,b.right)-Math.max(a.x,b.x)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)>1;
 const hit=(doc,node)=>{
  const r=[...node.getClientRects()].find(item=>item.width>0&&item.height>0);if(!r)return false;
  const target=doc.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return target===node||node.contains(target);
 };
 const newRow=(kind,size,story)=>({kind,subject:story.id,title:story.title,...size,errors:[]});
 const check=(row,ok,label)=>{if(!ok)row.errors.push(label)};
 const resize=size=>{frame.width=size.width;frame.height=size.height;wrap.style.width=size.width+'px';wrap.style.height=size.height+'px';frame.style.transform='none'};
 const pageBounds=size=>({x:0,y:0,right:size.width,bottom:size.height});
 const noOverflow=(row,doc,nodes)=>{
  check(row,doc.documentElement.scrollWidth<=row.width+1,'Page horizontal overflow');
  for(const node of nodes)check(row,node.scrollWidth<=node.clientWidth+1,(node.id||node.className)+' horizontal overflow');
 };
 function promptMeasurement(doc,size,story){
  const row=newRow('prompt',size,story),prompt=doc.getElementById('tribute-action'),title=doc.getElementById('location-name'),view=doc.querySelector('.view');
  row.prompt=rect(prompt);row.locationTitle=rect(title);row.locationText=title.textContent;row.scene=rect(view);row.promptText=prompt.textContent;
  row.nativeCoarsePointer=doc.defaultView.matchMedia('(pointer:coarse)').matches;
  check(row,visible(prompt),'Read prompt is hidden');
  check(row,row.prompt.width>=44&&row.prompt.height>=44,'Read prompt is smaller than 44 px');
  check(row,contained(row.prompt,row.scene),'Read prompt leaves scene viewport');
  check(row,contained(row.locationTitle,row.scene),'Location title leaves scene viewport');
  check(row,hit(doc,prompt),'Read prompt centre is covered');
  check(row,prompt.textContent.includes(story.title),'Read prompt lost the subject name');
  for(const node of [...doc.querySelectorAll('.touchpad button')].filter(visible))check(row,!overlap(row.prompt,rect(node)),'Read prompt overlaps a movement control');
  noOverflow(row,doc,[prompt,title,doc.querySelector('.location')]);return row;
 }
 async function readerMeasurement(doc,size,api,story){
  const row=newRow('reader',size,story),panel=api.panel,title=doc.getElementById('panel-title'),text=doc.getElementById('tribute-story');
  row.dialog=rect(panel);row.heading=rect(title);row.body=rect(text);row.closeTarget=rect(doc.getElementById('close'));
  row.scrollable=panel.scrollHeight>panel.clientHeight+1;row.scrollHeight=panel.scrollHeight;row.clientHeight=panel.clientHeight;
  check(row,panel.open,'Reader failed to open');
  check(row,contained(row.dialog,pageBounds(size)),'Reader leaves viewport');
  check(row,contained(row.heading,row.dialog),'Title is clipped on opening');
  check(row,!overlap(row.heading,row.closeTarget),'Title overlaps Close');
  check(row,title.textContent===story.title,'Reader title differs from source');
  check(row,text.textContent===story.body,'Reader body differs from source');
  check(row,Number.parseFloat(doc.defaultView.getComputedStyle(text).fontSize)>=15,'Reader text is below 15 px');
  check(row,row.closeTarget.width>=44&&row.closeTarget.height>=44,'Close target is smaller than 44 px');
  noOverflow(row,doc,[panel,doc.getElementById('tribute-content'),title,text]);
  const links=[doc.getElementById('tribute-source'),...doc.querySelectorAll('#tribute-extra-sources a')];
  row.sources=[];check(row,links.length===story.sources.length,'Wrong source-link count');
  for(const [index,link] of links.entries()){
   link.scrollIntoView({block:'center',inline:'nearest'});await wait(12);link.focus({preventScroll:true});
   const source={text:link.textContent,url:link.href,...rect(link),focused:doc.activeElement===link,hit:hit(doc,link)};
   let activated=false;
   link.addEventListener('click',event=>{event.preventDefault();activated=true},{once:true});link.click();source.activated=activated;
   check(row,source.url===story.sources[index]?.url,'Source '+index+' URL differs');
   check(row,link.target==='_blank'&&link.rel.includes('noopener'),'Source '+index+' lacks new-tab protection');
   check(row,contained(source,row.dialog)&&contained(source,pageBounds(size)),'Source '+index+' cannot scroll into view');
   check(row,source.focused&&source.hit&&source.activated,'Source '+index+' cannot be focused or clicked');
   check(row,source.width>=44&&source.height>=44,'Source '+index+' target is smaller than 44 px');
   check(row,link.scrollWidth<=link.clientWidth+1||link.clientWidth===0,'Source '+index+' horizontal overflow');
   row.sources.push(source);
  }
  panel.scrollTop=panel.scrollHeight;await wait(12);row.bottomScrollTop=panel.scrollTop;
  check(row,!row.scrollable||panel.scrollTop>0,'Reader cannot reach lower content');
  panel.scrollTop=0;await wait(12);check(row,panel.scrollTop===0,'Reader cannot return to title');
  return row;
 }
 const close=async api=>{
  const doc=api.panel.ownerDocument;
  if(!api.panel.open)return {closeEvent:false,active:doc.activeElement?.id};
  await new Promise((resolve,reject)=>{
   const closed=()=>{clearTimeout(limit);resolve()};
   const limit=setTimeout(()=>{api.panel.removeEventListener('close',closed);reject(Error('Native close event timed out during '+phase))},1500);
   api.panel.addEventListener('close',closed,{once:true});api.close();
  });
  return {closeEvent:true,active:doc.activeElement?.id};
 };
 async function review(){
  const rows=[],interactions=[],api=frame.contentWindow.valleyHeritageReview,doc=frame.contentDocument;
  for(const size of config.sizes){
   resize(size);frame.scrollIntoView({block:'nearest',inline:'nearest'});frame.focus();frame.contentWindow.focus();await paint(doc);
   for(const id of config.ids){
    await close(api);api.select(id);await paint(doc);const story=api.story();
    phase=story.title+' at '+size.width+' × '+size.height;summary.textContent='Checking '+phase;
    rows.push(promptMeasurement(doc,size,story));
    const releases=api.releases(),reads=api.reads(),resets=api.resets();
    api.open();await paint(doc);
    const interaction=newRow('open-close',size,story);
    check(interaction,api.releases()===releases+1,'Production openPanel did not release movement once');
    check(interaction,api.reads()===reads+1,'Reader callback did not run once');
    check(interaction,api.paused(),'Production tribute pause guard did not stop advancement');
    check(interaction,doc.activeElement?.id==='close','Opening did not focus Close');
    rows.push(await readerMeasurement(doc,size,api,story));
    Object.assign(interaction,await close(api));
    check(interaction,doc.activeElement?.id==='walk','Close did not return focus to game canvas');
    check(interaction,api.releases()===releases+2,'Production close handler did not release movement once');
    check(interaction,api.resets()===resets+1,'Production close handler did not reset visits');
    check(interaction,!api.paused(),'Tribute pause guard remained active after closing');
    interactions.push(interaction);
   }
  }
  const guide={kind:'saved-guide',...api.guide(),errors:[]};
  check(guide,guide.total===34&&guide.rows===34,'Guide does not contain 34 integrated Valley tributes');
  check(guide,guide.restored===34&&guide.label==='34 of 34 found','Restored guide did not preserve all 34 discoveries');
  const firstTitle=api.stories[0].title,button=[...doc.querySelectorAll('#tribute-list button')].find(item=>item.textContent===firstTitle);
  check(guide,Boolean(button),'First discovered story lacks a reopen button');
  if(button){button.click();check(guide,api.panel.open&&doc.getElementById('panel-title').textContent===firstTitle,'Guide could not reopen the saved story');await close(api)}
  interactions.push(guide);
  const all=[...rows,...interactions];
  receipt={status:all.some(row=>row.errors.length)?'FAIL':'PASS',
   scope:'Production HTML/CSS and tribute reader, nine integrated cards, production openPanel/close handler/pause guard, and restored exploration data. One sequential iframe; no WebGL.',
   viewports:config.sizes,subjects:config.ids,promptCases:rows.filter(row=>row.kind==='prompt').length,
   readerCases:rows.filter(row=>row.kind==='reader').length,interactionCases:interactions.length,
   sourceLinkCases:rows.filter(row=>row.kind==='reader').reduce((sum,row)=>sum+row.sources.length,0),
   sourceHashes:config.hashes,sourceVerification,rows,interactions,
   limitations:[
    'The location HUD retains the production Central atrium context. Each heritage subject title is tested in its actual nearby-read prompt and history reader.',
    'Iframe sizes exercise responsive CSS with the native browser pointer media. They do not emulate an iPhone, safe-area insets, or a physical touchscreen.',
    'Source links are focused and click-tested with navigation prevented. Their destinations are not opened by this fixture.',
    'A memory-backed storage adapter exercises production journal save/restore without changing the user’s real saved game.',
    'Unrelated game helpers are adapted; movement release is observed through callbacks. The actual tribute pause guard is exercised without running a renderer or physics simulation.',
    'Proximity, keyboard input, geometry, collision, frame rate, GPU memory and mobile browser stability require separate checks.'
   ]};
  results.textContent=JSON.stringify(receipt,null,2);
  summary.textContent=receipt.status+' · 36 prompts · 36 readers · '+receipt.sourceLinkCases+' source links';
  clearTimeout(deadline);viewport.value='1';subject.value=config.ids[0];state.value='reader';
  await show();viewport.disabled=subject.disabled=state.disabled=false;
 }
 function show(){
  const version=++previewVersion,size=config.sizes[Number(viewport.value)],id=subject.value,view=state.value;
  previewStatus.textContent='Updating preview…';previewStatus.dataset.ready='false';
  previewQueue=previewQueue.then(async()=>{
   if(version!==previewVersion)return;
   const api=frame.contentWindow.valleyHeritageReview,doc=frame.contentDocument;if(!api)return;
   resize(size);await close(api);if(version!==previewVersion)return;
   api.select(id);await paint(doc);if(view==='reader'){api.open();await paint(doc)}
   if(version!==previewVersion)return;
   const scale=Math.min(1,(innerWidth-36)/size.width);frame.style.transform='scale('+scale+')';
   wrap.style.width=size.width*scale+'px';wrap.style.height=size.height*scale+'px';
   previewStatus.textContent='Preview ready: '+api.story().title+' · '+size.width+' × '+size.height+' · '+view;
   previewStatus.dataset.ready='true';previewStatus.dataset.state=view;previewStatus.dataset.subject=id;previewStatus.dataset.width=String(size.width);
  }).catch(error=>{previewStatus.textContent='Preview failed: '+String(error);throw error});
  return previewQueue;
 }
 viewport.onchange=subject.onchange=state.onchange=show;
 window.addEventListener('resize',()=>{if(receipt)show()});
 const fail=error=>{clearTimeout(deadline);summary.textContent='FAIL · '+phase;results.textContent=JSON.stringify({status:'FAIL',phase,error:String(error.stack||error),sourceHashes:config.hashes,sourceVerification},null,2)};
 const deadline=setTimeout(()=>fail(Error('Review exceeded 30 seconds')),30000);
 window.addEventListener('message',event=>{
  if(event.source!==frame.contentWindow||event.data?.type!=='valley-heritage-ui-ready'||initialized)return;
  initialized=true;sourceVerification={servedHashes:event.data.actualHashes,htmlIntegrity:event.data.htmlIntegrity};
  if(event.data.error){fail(event.data.error);return}
  subject.replaceChildren(...event.data.titles.map(item=>new Option(item.title,item.id)));
  review().catch(fail);
 });
 resize(config.sizes[0]);
 frame.srcdoc='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="'+baseURL+'"><style>'+config.css+'</style></head><body>'+config.body+'<script type="module">'+boot+'</'+'script></body></html>';
}

const config={sizes,ids,body,css:styles.map(name=>files[name]).join('\n'),base,hashes,mainHash,openPanel:controller('openPanel'),closeHandler,pauseGuard,historyModule,historyExport};
const script='('+runReview.toString()+')('+JSON.stringify(config)+','+JSON.stringify(bootFrame.toString())+');';
const page='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Valley heritage UI review</title><style>body{margin:16px;font:15px Arial,sans-serif;color:#174b3d;background:#dfe5df}header{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-bottom:12px}h1{font-size:21px;margin:0}label{display:flex;align-items:center;gap:7px}select,button{font:inherit;padding:7px;max-width:100%}iframe{border:0;transform-origin:top left}.sample{overflow:hidden;margin-bottom:16px}p{max-width:100ch;line-height:1.5}pre{font:12px/1.4 monospace;white-space:pre-wrap;overflow-wrap:anywhere;padding:14px;background:#fcf8ec;border:1px solid #adbba7}</style></head><body><header><h1 id="summary">Checking Valley heritage UI…</h1><label for="viewport">Viewport</label><select id="viewport" aria-label="Viewport" disabled></select><label for="subject">Subject</label><select id="subject" aria-label="Subject" disabled></select><label for="state">Preview</label><select id="state" aria-label="Preview" disabled><option value="prompt">Read prompt</option><option value="reader">History reader</option></select></header><p>This focused review uses production markup, all five stylesheets, the actual tribute reader and integrated history data, and the production panel-opening and close handlers. One iframe checks all nine subjects at four sizes, with 36 prompts and 36 readers. Source clicks prevent navigation. Wait for Preview ready after changing a selector. The preview is scaled only after measurement.</p><p id="preview-status" role="status" data-ready="false">Waiting for automatic review.</p><div id="stage"></div><h2>Visible verification receipt</h2><pre id="results">Waiting for production components.</pre><script>'+script.replaceAll('</script','<\\/script')+'</script></body></html>';
await mkdir(dirname(outputPath),{recursive:true});await writeFile(outputPath,page);
console.log(JSON.stringify({status:'READY_FOR_BROWSER',file:outputPath,assetBase:base,viewports:sizes,subjects:ids,
 plannedPromptCases:36,plannedReaderCases:36,sourceFiles:names.length,
 instructions:'Open this temporary page once, read its visible receipt, and inspect viewport/subject/state controls. Regenerate after source edits and remove the served page before packaging.'},null,2));
