// Verify actual LP faces and their clear browsing sightlines, rather than only
// checking the stock data. check-retail-eras checks all legacy shelf UVs as well.
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {classicVinylAlbums} from '../dist/stock-music.mjs';
import {stockFor} from '../dist/store-stock.mjs';
import {buildTowerRecords} from '../dist/tower-records.mjs';
import {towerRecordsInterior as room} from '../dist/tower-records-plan.mjs';

assert.deepEqual(classicVinylAlbums.map(item=>[item.artist,item.name,item.year]),[
 ['Frank Zappa','Hot Rats',1969],
 ['Tom Petty & the Heartbreakers','Damn the Torpedoes',1979]
]);
// Sam Goody now has Jared's separate photographed selections, with CDs only
// in the later decade. The legacy albums remain at Licorice Pizza and Tower.
for(const [id,era] of [[125,'brick']])for(const item of classicVinylAlbums){
 const stock=stockFor(id,era),index=stock.items.indexOf(item);
 assert(index>=0,`${era} record store must retain ${item.name}`);
 assert(stock.groups.some(group=>group.includes(index)),`${item.name} must have a shelf section`);
 assert.equal(item.format,'vinyl LP');assert.deepEqual(item.size,[.315,.315,.009]);
}

const texts=[],canvases=[],draws=[],requested=[],scene=new T.Group(),scale=.31;
globalThis.Image=class{set src(value){this.url=value;requested.push(this)}};
function makeCanvas(){
 const canvas={width:0,height:0},noop=()=>{};
 const ctx=new Proxy({canvas,fillText:text=>texts.push(String(text)),drawImage:(...args)=>draws.push(args),
  createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>k in o?o[k]:noop});
 canvas.getContext=()=>ctx;canvases.push(canvas);return canvas;
}
const at=([x,z],y)=>new T.Vector3(x*scale,y,z*scale);
const add=(geometry,material,p=new T.Vector3(),q=new T.Quaternion())=>{
 const mesh=new T.Mesh(geometry.clone(),material);mesh.position.copy(p);mesh.quaternion.copy(q);scene.add(mesh);return mesh;
};
const box=(p,y,w,h,d,m)=>add(new T.BoxGeometry(w,h,d),m,at(p,y));
const panel=(a,b,y,h,d,m)=>add(new T.BoxGeometry(Math.hypot(b[0]-a[0],b[1]-a[1])*scale,h,d),m,
 at([(a[0]+b[0])/2,(a[1]+b[1])/2],y),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-Math.atan2(b[1]-a[1],b[0]-a[0])));
buildTowerRecords({at,add,box,panel,floor(){},sign:(a,b,y,h,text)=>texts.push(text),makeCanvas,
 mat:(name,color,options={})=>{const m=new T.MeshStandardMaterial({color,...options});m.name=name;return m}});
scene.updateMatrixWorld(true);
const prints=scene.children.filter(n=>n.material.name==='Tower Records shared album atlas');
const textures=new Set(prints.map(n=>n.material.map));assert.equal(textures.size,1,'All Tower covers share one atlas');
const [texture]=textures;assert.equal(texture.image.width,1024);assert.equal(texture.image.height,512);
assert.strictEqual(texture.userData.featuredVinyl,classicVinylAlbums);
for(const text of ['FRANK ZAPPA','HOT RATS','TOM PETTY','Damn the Torpedoes'])assert(texts.includes(text),'Missing drawn sleeve title '+text);
// The same two catalogue objects now have original fronts. Their delayed
// source must repaint Tower's existing print atlas, not remain on fallback.
const sourceAtlas=classicVinylAlbums[0].coverArt.atlas;
assert(classicVinylAlbums.every(item=>item.coverArt.atlas===sourceAtlas));
assert.equal(requested.length,1,'Both LPs reuse one shared source request');
assert.equal(requested[0].url,sourceAtlas.source);
assert.equal(draws.length,0,'Illustrated fallback remains available before image completion');
const version=texture.version,source=requested[0];
source.width=sourceAtlas.width;source.height=sourceAtlas.height;source.onload();
assert.equal(draws.length,2,'Only the two existing LP cells redraw on image completion');
assert.equal(texture.version,version+1,'The existing Tower texture uploads once after the source arrives');
for(const [index,call] of draws.entries()){
 assert.strictEqual(call[0],source);
 assert.deepEqual(call.slice(1,5),classicVinylAlbums[index].coverArt.rect);
 assert.deepEqual(call.slice(5),[0,0,256,256]);
}

let faces=0,sightlines=0;
const ray=new T.Raycaster();
for(let index=0;index<classicVinylAlbums.length;index++){
 const item=classicVinylAlbums[index],selected=prints.filter(mesh=>{
  const uv=mesh.geometry.attributes.uv;
  let u=0,v=0;for(let i=0;i<uv.count;i++){u+=uv.getX(i)/uv.count;v+=uv.getY(i)/uv.count}
  return Math.floor(u*4)===index&&Math.floor((1-v)*2)===0;
 });
 assert.equal(selected.length,2,`${item.name} must be face-out in rock and staff-picks bins`);
 for(const mesh of selected){
  const bounds=new T.Box3().setFromObject(mesh),size=bounds.getSize(new T.Vector3()),target=bounds.getCenter(new T.Vector3());
  assert(Math.abs(size.x-.315)<1e-5&&Math.abs(size.y-.315)<1e-5,`${item.name} must be LP sized`);
  assert(Math.abs(bounds.max.y-(room.floor+1.115))<1e-5,'LP display must retain previous fixture clearance');
  // Stand in front of the bin at normal eye height. The actual cover must be
  // the first rendered surface, not hidden by the wooden bin lip or CD cases.
  // An interior point avoids an exact ray through the two-triangle diagonal.
  target.x+=.035;target.y+=.02;
  const origin=target.clone().add(new T.Vector3(0,room.floor+1.65-target.y,1.25));
  ray.set(origin,target.clone().sub(origin).normalize());ray.near=.01;ray.far=origin.distanceTo(target)+.01;
  const first=ray.intersectObjects(scene.children,false)[0];
  assert(first?.object===mesh,`${item.name} is hidden from its browsing aisle: ${first?.object.material.name} at ${first?.point.toArray()} ahead of cover ${target.toArray()}`);
  faces++;sightlines++;
 }
}
console.log(`Record vinyl passed: both albums in the preserved legacy shelf group, ${faces} actual full-size Tower LP faces, ${sightlines} unobstructed eye-height sightlines, two delayed source-cell refreshes, and one unchanged-size atlas.`);
