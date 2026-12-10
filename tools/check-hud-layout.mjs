// Generate a temporary browser review from the exact production HTML/CSS and
// actual-controller HUD fixtures. The page checks six viewports in four states.
// Open it through the supported browser tools, read the visible JSON receipt,
// then remove the temporary page before publishing. No browser is launched here.
// Usage: node tools/check-hud-layout.mjs FIXTURES_JSON OUTPUT_HTML [BASE_URL]
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const [fixturePath,outputPath,base='http://127.0.0.1:4173/']=process.argv.slice(2);
assert(fixturePath&&outputPath,'Provide controller fixtures and a temporary HTML path');
const fixtures=JSON.parse(await readFile(fixturePath,'utf8'));
const files=Object.fromEntries(await Promise.all(['index.html','style.css','progress.css','graphics.css'].map(async name=>[name,await readFile(new URL('../dist/'+name,import.meta.url),'utf8')])));
const hashes=Object.fromEntries(Object.entries(files).map(([name,text])=>[name,createHash('sha256').update(text).digest('hex')]));
const body=files['index.html'].slice(files['index.html'].indexOf('<main'),files['index.html'].indexOf('<dialog'))+'</main>';
const documentHTML='<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><base href="'+base+'"><link rel="stylesheet" href="./style.css"><link rel="stylesheet" href="./progress.css"><link rel="stylesheet" href="./graphics.css"></head><body>'+body+'</body></html>';
const sizes=[{width:1366,height:768},{width:1024,height:768},{width:768,height:1024},{width:390,height:844,narrow:true},{width:320,height:640,narrow:true},{width:844,height:390}];
function runReview(fixtures,sizes,documentHTML,hashes){
 const state=document.getElementById('state'),viewport=document.getElementById('viewport'),stage=document.getElementById('stage'),results=document.getElementById('results');
 state.replaceChildren(...fixtures.map(f=>new Option(f.id,f.id)));viewport.replaceChildren(...sizes.map((s,i)=>new Option(s.width+' × '+s.height,String(i))));
 const frames=sizes.map((size,i)=>{const wrap=document.createElement('div'),frame=document.createElement('iframe');wrap.className='sample';frame.title='Production HUD '+size.width+' × '+size.height;frame.width=size.width;frame.height=size.height;frame.srcdoc=documentHTML;wrap.append(frame);stage.append(wrap);return {frame,wrap,size}});
 const rect=n=>{const r=n.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}};
 const visible=n=>n.getClientRects().length>0&&getComputedStyle(n).visibility!=='hidden';
 function apply(doc,f){const root=doc.getElementById('galleria-window');root.className=f.classes.join(' ');doc.getElementById('loading').hidden=true;doc.getElementById('car-controls').hidden=true;doc.getElementById('gym-rope-controls').hidden=true;for(const [id,values] of Object.entries(f.nodes)){const n=doc.getElementById(id);for(const [key,value] of Object.entries(values))if(key!=='textContent'||!n.children.length)n[key]=value}for(const [move,values] of Object.entries(f.moves||{})){const n=doc.querySelector('[data-move='+move+']');n.hidden=values.hidden;n.setAttribute('aria-label',values.label)}}
 function measure(doc,size,f){
  const root=doc.getElementById('galleria-window'),car=doc.getElementById('car-controls'),rope=doc.getElementById('gym-rope-controls'),panel=visible(car)?car:rope,kind=panel===car?'car':'rope',footer=rect(root.querySelector('footer')),view=rect(root.querySelector('.view')),hud=visible(panel)?rect(panel):null;
  const leaves=['car-status','car-action','flight-toggle','flight-rise','flight-lower','flight-status','vehicle-power-action','vehicle-power-status','car-song-next','gym-rope-status','gym-rope-action','gym-rope-hint'].map(id=>doc.getElementById(id)).filter(visible).map(n=>({id:n.id,...rect(n),text:n.textContent,button:n.tagName==='BUTTON'}));
  const keys=[...root.querySelectorAll('.movement-keys kbd,.tap-speed-hint kbd')].filter(visible).map(n=>({text:n.textContent,...rect(n)})),errors=[];
  const check=(ok,message)=>{if(!ok)errors.push(message)};
  check(doc.documentElement.scrollWidth<=size.width+1,'page horizontal overflow');check(root.querySelector('footer').scrollWidth<=size.width+1,'footer horizontal overflow');check(view.height>=120,'scene too short');
  if(f.id==='on-foot'&&size.width>=768){check(keys.length===3,'three keyboard rectangles');for(const k of keys)check(k.y>=footer.y&&k.bottom<=footer.bottom+1,'keyboard graphic outside footer')}
  if(hud){
   check(hud.x>=0&&hud.right<=size.width,'HUD outside viewport');check(hud.bottom<=view.bottom+1,'HUD outside scene');check(hud.height<=(size.narrow?170:100),'HUD too tall');
   for(const n of leaves){check(n.x>=hud.x-1&&n.right<=hud.right+1&&n.y>=hud.y-1&&n.bottom<=hud.bottom+1,n.id+' outside panel');if(size.narrow&&n.button)check(n.height>=44,n.id+' touch target below44px')}
   for(let a=0;a<leaves.length;a++)for(let b=a+1;b<leaves.length;b++){const p=leaves[a],q=leaves[b];check(Math.min(p.right,q.right)-Math.max(p.x,q.x)<=1||Math.min(p.bottom,q.bottom)-Math.max(p.y,q.y)<=1,p.id+' overlaps '+q.id)}
   if(kind==='car'){check(leaves.some(n=>n.id==='car-status'&&n.text.includes('mph')),'mph missing');check(leaves.some(n=>n.id==='car-action'),'exit missing');if(f.id==='ferrari')check(leaves.some(n=>n.id==='vehicle-power-action'),'power missing');if(f.id==='airwolf')for(const id of ['flight-toggle','flight-rise','flight-lower'])check(leaves.some(n=>n.id===id),id+' missing')}
   else{check(leaves.some(n=>n.id==='gym-rope-action'),'rope action missing');check(leaves.some(n=>n.id==='gym-rope-hint'&&n.text.includes('descend')),'rope instructions missing')}
   if(f.nodes['car-song-next']?.hidden===false)check(leaves.some(n=>n.id==='car-song-next'&&n.text.includes(f.nodes['car-song-index'].textContent)),'unlocked music selector missing');
  }
  return {state:f.id,width:size.width,height:size.height,hudHeight:hud?.height??0,hudWidth:hud?.width??0,footerHeight:footer.height,sceneHeight:view.height,keyGraphics:keys.length,errors};
 }
 function show(){const f=fixtures.find(f=>f.id===state.value);for(const [i,s] of frames.entries()){s.wrap.hidden=i!==Number(viewport.value);apply(s.frame.contentDocument,f);const scale=Math.min(1,(innerWidth-32)/s.size.width);s.frame.style.transform='scale('+scale+')';s.wrap.style.width=s.size.width*scale+'px';s.wrap.style.height=s.size.height*scale+'px'}}
 Promise.all(frames.map(({frame})=>new Promise(resolve=>frame.onload=resolve))).then(async()=>{
  const rows=[];for(const f of fixtures){for(const {frame} of frames)apply(frame.contentDocument,f);await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));for(const {frame,size} of frames)rows.push(measure(frame.contentDocument,size,f))}
  const receipt={status:rows.some(r=>r.errors.length)?'FAIL':'PASS',cases:rows.length,productionHashes:hashes,pointer:'Fine pointer; narrow viewport rules verify44px touch actions',rows};results.textContent=JSON.stringify(receipt,null,2);document.getElementById('summary').textContent=receipt.status+' · '+rows.length+' responsive HUD cases';show();state.onchange=show;viewport.onchange=show;window.addEventListener('resize',show);
 });
}
const script='('+runReview.toString()+')('+[fixtures,sizes,documentHTML,hashes].map(JSON.stringify).join(',')+');';
const page='<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Galleria HUD review</title><style>body{margin:16px;font:14px Arial;background:#dfe5df;color:#174b3d}header{display:flex;align-items:center;gap:16px;flex-wrap:wrap;margin-bottom:12px}h1{font-size:20px;margin:0}select{padding:6px;font:inherit}iframe{border:0;transform-origin:top left}.sample{overflow:hidden;margin-bottom:16px}[hidden]{display:none!important}pre{white-space:pre-wrap;font-size:12px}summary{cursor:pointer}#stage{display:grid;gap:16px}</style></head><body><header><h1 id="summary">Checking responsive HUD…</h1><label>HUD state <select id="state"></select></label><label>Viewport <select id="viewport"></select></label></header><div id="stage"></div><details><summary>Layout check receipt</summary><pre id="results">Running</pre></details><script>'+script+'</script></body></html>';
await writeFile(outputPath,page);
console.log(JSON.stringify({status:'READY_FOR_BROWSER',file:outputPath,cases:fixtures.length*sizes.length,productionHashes:hashes}));
