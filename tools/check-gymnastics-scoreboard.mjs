import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import * as T from '../dist/vendor/three.module.min.js';
import {buildGymnastics} from '../dist/gymnastics.mjs';
import {gymGameScores,gymnasticsBuilding} from '../dist/gymnastics-plan.mjs';

const args=process.argv.slice(2),baseline=args.find(a=>a.startsWith('--baseline='))?.slice(11),out=args.find(a=>a.startsWith('--out='))?.slice(6);
const root=fileURLToPath(new URL('../',import.meta.url));
const runtime=process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules';
const require=createRequire(resolve(runtime,'gymnastics-scoreboard-check.cjs'));
const {createCanvas,GlobalFonts}=require('@napi-rs/canvas');
for(const style of ['Regular','Bold'])GlobalFonts.registerFromPath('/usr/share/fonts/truetype/liberation/LiberationSans-'+style+'.ttf','Arial');
const expected=['Simone Biles','Kohei Uchimura','Nadia Comaneci','Nikolai Andrianov','Larisa Latynina','Sawao Kato','Vera Caslavska','Boris Shakhlin','Olga Korbut','Vitaly Scherbo'];
const women=new Set(['Simone Biles','Nadia Comaneci','Larisa Latynina','Vera Caslavska','Olga Korbut']);
assert.deepEqual(gymGameScores[0],{rank:1,name:'Major Kim G.',score:10000});
assert.equal(gymGameScores.length,11);assert.deepEqual(gymGameScores.slice(1).map(e=>e.name),expected);
assert.equal(new Set(gymGameScores.map(e=>e.name)).size,11);
assert(Object.isFrozen(gymGameScores)&&gymGameScores.every(Object.isFrozen));
for(const [i,entry]of gymGameScores.entries()){
 assert.equal(entry.rank,i+1);assert(entry.score>0);
 if(i)assert(entry.score<gymGameScores[i-1].score,'Authored game points retain first place');
}
function build(builder){
 const geometry=createHash('sha256'),draws=[];let canvas,geometryCalls=0;
 const record=(kind,parts)=>{geometry.update(kind);geometry.update(JSON.stringify(parts));geometryCalls++};
 const add=(g,m,p=new T.Vector3(),q=new T.Quaternion())=>{
  record('add',[m.name,p.toArray(),q.toArray()]);
  for(const name of ['position','normal','uv']){const a=g.attributes[name]?.array;if(a)geometry.update(Buffer.from(a.buffer,a.byteOffset,a.byteLength))}
  const a=g.index?.array;if(a)geometry.update(Buffer.from(a.buffer,a.byteOffset,a.byteLength));
 };
 const canvasMap=(w,h,paint)=>{
  canvas=createCanvas(w,h);const g=canvas.getContext('2d');
  const proxy=new Proxy(g,{get(target,key){
   if(key==='fillText')return (text,x,y,maxWidth)=>{
    const m=target.measureText(text);draws.push({text,x,y,maxWidth,font:target.font,color:target.fillStyle,width:m.width,
     bounds:[x-m.actualBoundingBoxLeft,y-m.actualBoundingBoxAscent,x+m.actualBoundingBoxRight,y+m.actualBoundingBoxDescent]});
    target.fillText(text,x,y,maxWidth);
   };
   const v=Reflect.get(target,key,target);return typeof v==='function'?v.bind(target):v;
  },set(target,key,value){Reflect.set(target,key,value,target);return true}});
  paint(proxy,w,h);return new T.CanvasTexture(canvas);
 };
 const stats=builder({
  material:(name,color,extra={})=>new T.MeshStandardMaterial({name,color,...extra}),
  at:(p,y)=>new T.Vector3(p[0]*.31,y,p[1]*.31),add,canvasMap,
  box:(p,y,w,h,d,m,a=0)=>record('box',[p,y,w,h,d,m.name,a]),
  cylinder:(p,y,r,h,m)=>record('cylinder',[p,y,r,h,m.name]),
  beam:(a,ay,b,by,r,m,square=false)=>record('beam',[a,ay,b,by,r,m.name,square]),
  shape:(poly,holes,y,m)=>record('shape',[poly,holes,y,m.name]),panel:()=>assert.fail('Unexpected panel helper')
 });
 return {canvas,draws,stats,geometryCalls,geometryDigest:geometry.digest('hex')};
}
const built=build(buildGymnastics);
assert.equal(built.canvas.width,1536);assert.equal(built.canvas.height,608);assert.equal(built.stats.scoreRows,11);
assert(built.draws.some(d=>d.text==='GYM GAME HIGH SCORES'));
assert(built.draws.some(d=>d.text==='ALL-TIME GYMNASTICS GREATS'));
assert(built.draws.some(d=>d.text.startsWith('FICTIONAL GAME SCORES')));
for(const entry of gymGameScores){
 const found=built.draws.filter(d=>d.text===entry.name);assert.equal(found.length,1,'Every complete name is actually painted once');
 assert(Number(found[0].font.match(/([\d.]+)px/)[1])>=34,'Readable name size');
 const row=built.draws.filter(d=>d.y===found[0].y&&(entry.rank===1||Math.abs(d.x-found[0].x)<620));
 assert(row.some(d=>d.text===String(entry.rank)),'Rank painted beside '+entry.name);
 assert(row.some(d=>d.text===entry.score.toLocaleString('en-US')),'Score painted beside '+entry.name);
}
const legendColumns=[136,880].map(x=>built.draws.filter(d=>d.x===x&&expected.includes(d.text)).sort((a,b)=>a.y-b.y).map(d=>d.text));
for(const column of legendColumns){
 assert.equal(column.length,5,'Each visible column has five legends');
 assert(column.some(name=>women.has(name))&&column.some(name=>!women.has(name)),'Each visible column mixes women and men');
 for(let i=1;i<column.length;i++)assert.notEqual(women.has(column[i]),women.has(column[i-1]),'Names alternate within the actual painted column');
}
for(const d of built.draws){
 assert(d.maxWidth===undefined||d.width<=d.maxWidth,'No compressed or clipped text: '+d.text);
 const [l,t,r,b]=d.bounds;assert(l>=15&&r<=built.canvas.width-15&&t>=15&&b<=built.canvas.height-15,'Text stays inside board: '+d.text);
}
for(let i=0;i<built.draws.length;i++)for(let j=i+1;j<built.draws.length;j++){
 const a=built.draws[i],b=built.draws[j],overlap=a.bounds[0]<b.bounds[2]&&a.bounds[2]>b.bounds[0]&&a.bounds[1]<b.bounds[3]&&a.bounds[3]>b.bounds[1];
 assert(!overlap,'Text does not overlap: '+a.text+' / '+b.text);
}
let geometryUnchanged=null,retainedApparatus=null;
if(baseline){
 assert(/^[a-f0-9]{40}$/.test(baseline),'Use a full immutable baseline commit SHA');
 const oldSource=name=>execFileSync('git',['show',baseline+':dist/'+name],{cwd:root,encoding:'utf8'});
 const data=source=>'data:text/javascript;base64,'+Buffer.from(source).toString('base64');
 const oldPlanUrl=data(oldSource('gymnastics-plan.mjs')),oldPlan=await import(oldPlanUrl);
 const source=oldSource('gymnastics.mjs').replace("'./vendor/three.module.min.js'",JSON.stringify(new URL('../dist/vendor/three.module.min.js',import.meta.url).href)).replace("'./gymnastics-plan.mjs'",JSON.stringify(oldPlanUrl));
 const old=build((await import(data(source))).buildGymnastics);
 for(const key of ['bounds','width','length','wall','wallTop','windowBottom','windowTop','roof','ducts','mats','beams','bars','pit','vault','stacks','scoreboard','ropes','ropeAnchor','ropeHangers'])
  assert.deepEqual(gymnasticsBuilding[key],oldPlan.gymnasticsBuilding[key],'Retained apparatus and scoreboard geometry: '+key);
 retainedApparatus=true;geometryUnchanged=built.geometryDigest===old.geometryDigest;
}
const report={release:135,status:'PASS',scoreRows:11,legends:expected,legendColumns,champion:gymGameScores[0],actualTextDraws:built.draws.length,
 atlas:[built.canvas.width,built.canvas.height],textUncompressed:true,textInsideBoard:true,textNonoverlapping:true,
 geometryCalls:built.geometryCalls,geometryDigest:built.geometryDigest,baseline:baseline||null,geometryUnchanged,retainedApparatus,
 sourceHashes:Object.fromEntries(['gymnastics-plan.mjs','gymnastics.mjs'].map(name=>[name,createHash('sha256').update(readFileSync(new URL('../dist/'+name,import.meta.url))).digest('hex')]))};
if(out){mkdirSync(resolve(out),{recursive:true});writeFileSync(resolve(out,'scoreboard.png'),built.canvas.toBuffer('image/png'));writeFileSync(resolve(out,'scoreboard-checks.json'),JSON.stringify(report,null,2)+'\n')}
console.log(JSON.stringify(report,null,2));
