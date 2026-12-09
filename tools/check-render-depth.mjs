import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import * as T from '../dist/vendor/three.module.min.js';
import {cameraNear,cameraFar,overlayDepth} from '../dist/render-depth.mjs';
import {SCALE} from '../dist/plan.mjs';
import {westPoint} from '../dist/freeway-plan.mjs';
import {createShopSigns,storefrontTreatment} from '../dist/shop-signs.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const files=['dist/render-depth.mjs','dist/walk.mjs','dist/architecture.mjs','dist/exterior.mjs','dist/shop-signs.mjs','dist/surface-streets.mjs','tools/native-review/cameras.mjs','tools/native-review/render.py'];
const hashes=()=>Object.fromEntries(files.map(p=>[p,createHash('sha256').update(readFileSync(resolve(root,p))).digest('hex')]));
const before=hashes(),arch=readFileSync(resolve(root,'dist/architecture.mjs'),'utf8'),exterior=readFileSync(resolve(root,'dist/exterior.mjs'),'utf8');
const extract=(text,name,next)=>text.slice(text.indexOf(' function '+name+'('),text.indexOf(' function '+next+'(')).trim();
const panels=[],faces=[],material=(name,color,extra={})=>new T.MeshStandardMaterial({name,color,...extra});
const stubs={SCALE,panel:(a,b,y,h,thick)=>panels.push({a,b,y,h,thick}),mountedLettering:(a,b,y,h)=>faces.push({a,b,y,h}),
 storefrontTreatment,material,cream:0,wood:0,brass:0,trim:0,black:0,beam:()=>{},box:()=>{}};
const storefrontSign=new Function(...Object.keys(stubs),extract(arch,'storefrontSign','glassGuard')+';return storefrontSign;')(...Object.values(stubs));
const pairs=[];
for(const [id,label]of [[144,'Comic City sign'],[114,'Foot Locker storefront sign']]){
 panels.length=faces.length=0;storefrontSign((u,v=0)=>[u*5/SCALE,v/SCALE],5,0,id,label,'brick');
 const backing=panels.at(-1),face=faces[0];
 const gap=(face.a[1]-backing.a[1])*SCALE-backing.thick/2;
 assert(gap>0&&gap<.007);pairs.push({label,gap,backingThickness:backing.thick});
}
panels.length=faces.length=0;
const signboard=new Function('SCALE','panel','sign','iron',extract(exterior,'signboard','canvasMap')+';return signboard;')(SCALE,stubs.panel,(a,b,y,h)=>faces.push({a,b,y,h}),0);
signboard(westPoint([-92,-148]),westPoint([-74,-148]),2.58,.45,'GALLERIA LANE');
const backing=panels[0],face=faces[0],dx=backing.b[0]-backing.a[0],dz=backing.b[1]-backing.a[1],len=Math.hypot(dx,dz);
const gap=Math.abs((-(face.a[0]-backing.a[0])*dz+(face.a[1]-backing.a[1])*dx)/len)*SCALE-backing.thick/2;
assert(Math.abs(gap-.004)<1e-10);pairs.splice(1,0,{label:'Galleria Lane printed face',gap,backingThickness:backing.thick});

// Read actual created overlay materials, preserving their existing opacity and
// depth-test behavior. This is not a blanket change to white walls or props.
const require=createRequire(resolve(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules','depth-check.cjs'));
const {createCanvas}=require('@napi-rs/canvas');globalThis.document={createElement:()=>createCanvas(1,1)};
const shop=createShopSigns().allocate(144,'Comic City',5,'front','brick').mat;
const signLine=arch.match(/const signMat=new T\.MeshBasicMaterial\([^\n]+/)[0];
const sign=new Function('T','atlasTex','overlayDepth',signLine+'return signMat;')(T,new T.Texture(),overlayDepth);
const letterLine=exterior.match(/const mat=new T\.MeshBasicMaterial\([^\n]+/)[0];
const letter=new Function('T','tex','overlayDepth',letterLine+'return mat;')(T,new T.Texture(),overlayDepth);
const streets=readFileSync(resolve(root,'dist/surface-streets.mjs'),'utf8'),line=streets.match(/const edgePaint=material\([^\n]+/)[0];
const roadPaint=new Function('material','paint','overlayDepth',line+'return edgePaint;')(material,material('base',0xe7e0cb),overlayDepth);
for(const m of [shop,sign,letter,roadPaint]){
 assert(m.depthTest);assert(m.polygonOffset);assert.equal(m.polygonOffsetFactor,overlayDepth.polygonOffsetFactor);assert.equal(m.polygonOffsetUnits,overlayDepth.polygonOffsetUnits);
}
assert(!letter.depthWrite&&letter.transparent&&letter.alphaTest===.08);
assert(shop.depthWrite&&sign.depthWrite&&roadPaint.depthWrite);
assert(cameraNear<.55*SCALE,'Near plane stays inside normal shop-wall walking clearance');
const native=JSON.parse(execFileSync('python',[resolve(root,'tools/native-review/depth-probe.py')],{
 input:JSON.stringify({near:cameraNear,far:cameraFar,pairs,overlay:{factor:overlayDepth.polygonOffsetFactor,units:overlayDepth.polygonOffsetUnits}}),encoding:'utf8'}));
assert.deepEqual(hashes(),before,'Source remains unchanged during the check');
const report={release:136,status:'PASS',camera:{near:cameraNear,far:cameraFar,previousNear:.065,distantPrecisionRatio:cameraNear/.065,normalShopWallClearance:.55*SCALE},
 overlay:overlayDepth,actualProductionLayers:pairs,actualOverlayMaterials:4,native,
 sourceHashes:before,limitations:['Native GLES regression is not browser GPU verification.','Unspecified flashing elsewhere may have other causes.','No change to intentional animation or global depth-buffer mode.'],
 primaryReferences:['https://threejs.org/manual/pages/cameras.html','https://threejs.org/docs/pages/Material.html','https://threejs.org/docs/pages/WebGLRenderer']};
const out=process.argv.find(arg=>arg.startsWith('--out='))?.slice(6);if(out)writeFileSync(resolve(out),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report));
