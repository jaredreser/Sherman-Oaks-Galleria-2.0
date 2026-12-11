import assert from 'node:assert/strict';
import {readFile,writeFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
// Check the actual batched brand faces, period visibility and clear floor-level
// views. Record the actual Comic City painter commands in its allocated tile.
// Canvas is mocked; this does not establish GPU rendering performance.
// Usage: node tools/check-interior-store-signs.mjs [RECEIPT_JSON] [CAMERA_DIRECTORY]
const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),dist=path.join(repo,'dist');
const [receiptArg,camerasArg]=process.argv.slice(2);
if(process.argv.length>4)throw new Error('Expected optional receipt path and camera directory');
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
async function snapshot(){
 const names=(await readdir(dist,{recursive:true})).filter(name=>name.endsWith('.mjs')).sort();
 return Object.fromEntries(await Promise.all(names.map(async name=>[name,digest(await readFile(path.join(dist,name)))])));
}
const before=await snapshot();
const T=await import(pathToFileURL(path.join(dist,'vendor/three.module.min.js')));
const noop=()=>{},canvases=[];
function canvas(){
 const value={width:0,height:0,signTiles:new Map()},stack=[];let tile;
 const state={canvas:value,font:'16px Arial',fillStyle:'#000000',strokeStyle:'#000000',
  createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),
  createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
  measureText:text=>({width:String(text).length*(parseFloat(String(state.font).match(/([\d.]+)px/)?.[1])||16)*.55,
   actualBoundingBoxAscent:73,actualBoundingBoxDescent:0})};
 state.save=()=>stack.push({tile,font:state.font,fillStyle:state.fillStyle,strokeStyle:state.strokeStyle});
 state.restore=()=>{const saved=stack.pop();if(saved){tile=saved.tile;for(const key of ['font','fillStyle','strokeStyle'])state[key]=saved[key]}};
 state.rect=(x,y,w,h)=>{if(value.width===2048&&w===512&&h===128){tile=[];value.signTiles.set(x+','+y,tile)}};
 for(const method of ['arc','moveTo','lineTo','closePath','fill','fillRect','fillText','strokeText'])
  state[method]=(...args)=>{if(tile)tile.push({method,args,fill:state.fillStyle,stroke:state.strokeStyle,font:state.font})};
 value.getContext=()=>new Proxy(state,{get:(object,key)=>key in object?object[key]:noop});canvases.push(value);return value;
}
globalThis.document={createElement:tag=>{assert.equal(tag,'canvas');return canvas()},
 createElementNS:(_ns,tag)=>{assert.equal(tag,'img');return {addEventListener:noop,removeEventListener:noop}}};
const {buildMall}=await import(pathToFileURL(path.join(dist,'architecture.mjs')));
const {retailRooms,inside,world,grid,RISE,SCALE,heightAt,suiteName}=await import(pathToFileURL(path.join(dist,'plan.mjs')));
const {stockFor}=await import(pathToFileURL(path.join(dist,'store-stock.mjs')));
const root=new T.Group(),model=buildMall(root);root.updateMatrixWorld(true);
const visible=node=>{for(let p=node;p;p=p.parent)if(!p.visible)return false;return true};
const meshes=[];root.traverse(node=>{if(node.isMesh)meshes.push(node)});
const signTextures=[...new Set(meshes.map(node=>node.material?.map).filter(map=>map?.name==='Storefront lettering'))];
const atlasReport=signTextures.map(map=>({dimensions:[map.image.width,map.image.height],cells:map.image.signTiles.size}));
assert.deepEqual(atlasReport,[{dimensions:[2048,2048],cells:64},{dimensions:[2048,2048],cells:64},{dimensions:[2048,512],cells:16}],
 'The shared Comic City exterior cell makes room for its interior artwork without growing the three existing atlas sheets');
const rounded=value=>Math.round(value*1e6)/1e6;
const groups=new Map();
for(const node of meshes.filter(mesh=>mesh.material?.map?.name==='Storefront lettering')){
 const geometry=node.geometry,positions=geometry.attributes.position,uv=geometry.attributes.uv,index=geometry.index;
 const count=index?index.count:positions.count;
 for(let offset=0;offset<count;offset+=3){
  const ids=[0,1,2].map(k=>index?index.getX(offset+k):offset+k);
  const points=ids.map(i=>new T.Vector3().fromBufferAttribute(positions,i).applyMatrix4(node.matrixWorld));
  const uvs=ids.map(i=>[uv.getX(i),uv.getY(i)]);
  const normal=points[1].clone().sub(points[0]).cross(points[2].clone().sub(points[0])).normalize();
  const ranges=[Math.min(...uvs.map(p=>p[0])),Math.max(...uvs.map(p=>p[0])),Math.min(...uvs.map(p=>p[1])),Math.max(...uvs.map(p=>p[1]))];
  const key=[node.id,...ranges,...normal.toArray(),normal.dot(points[0])].map(rounded).join(':');
  if(!groups.has(key))groups.set(key,{node,material:node.material,normal,ranges,vertices:new Map(),triangles:[]});
  const group=groups.get(key);group.triangles.push(...points);
  points.forEach((p,i)=>group.vertices.set(p.toArray().map(rounded).join(','),{p,uv:uvs[i]}));
 }
}
const quads=[...groups.values()].filter(group=>group.vertices.size===4&&group.triangles.length===6);
for(const quad of quads){
 quad.corners=[...quad.vertices.values()];quad.bounds=new T.Box3().setFromPoints(quad.corners.map(v=>v.p));
 quad.center=quad.bounds.getCenter(new T.Vector3());quad.height=quad.bounds.max.y-quad.bounds.min.y;
 quad.width=Math.max(...quad.corners.flatMap(a=>quad.corners.filter(b=>Math.abs(a.p.y-b.p.y)<1e-4).map(b=>a.p.distanceTo(b.p))));
 quad.uvKey=quad.ranges.map(rounded).join(',');
}
const cases=[];for(const era of ['brick','photo'])for(const room of retailRooms){
 if(['music','comics','games','toys'].includes(stockFor(room.id,era)?.kind))cases.push({era,room});
}
assert.equal(cases.length,9,'Five early and four later favorite shops need interior signs');
const reports=[],missing=[],cameraSets={brick:{},photo:{}},comicFaces=[];let rays=0;
for(const {era,room} of cases){
 model.setFinish(era==='photo');root.updateMatrixWorld(true);
 const base=room.level*RISE;
 const inRoom=point=>inside(...grid([point.x,point.z]),room.poly);
 const candidates=quads.filter(quad=>visible(quad.node)&&inRoom(quad.center)&&quad.center.y>base+2.6&&quad.center.y<base+4.4);
 if(candidates.length!==1){missing.push({era,room:room.slug,candidates:candidates.length});continue;}
 const face=candidates[0];
 const comic=room.id===144;
 // Comic City's alternate interior face belongs to the same atlas pool,
 // while its established white exterior remains at the public frontage.
 const frontage=world(room.front.point(.5,.182));
 const exterior=quads.filter(quad=>quad!==face&&visible(quad.node)&&!inRoom(quad.center)&&
  (comic?signTextures.includes(quad.material.map)&&Math.hypot(quad.center.x-frontage[0],quad.center.z-frontage[1])<.002&&Math.abs(quad.center.y-base-3.84)<.002:
   quad.material===face.material&&quad.uvKey===face.uvKey));
 assert.equal(exterior.length,1,`${era} ${room.slug}: one established exterior face in the shared material pool`);
 const outer=exterior[0];
 if(comic){assert.notEqual(face.uvKey,outer.uvKey,'Comic City uses its alternate interior masthead');comicFaces.push({era,face,outer})}
 else assert.equal(face.uvKey,outer.uvKey,`${room.slug}: reuse the exact exterior artwork`);
 assert(Math.abs(face.width/face.height-outer.width/outer.height)<1e-4,`${room.slug}: preserve exterior fascia aspect`);
 assert(face.corners.every(c=>inRoom(c.p)),`${room.slug}: full face remains inside room footprint`);
 assert(face.bounds.min.y>base+2.55,`${room.slug}: sign clears featured artwork and CRT tops`);
 assert(face.bounds.max.y<base+3.215,`${room.slug}: full face clears the shelf cornice`);
 const rack=room.racks[1];
 const [ax,az]=world(rack.a),[bx,bz]=world(rack.b),tangent=new T.Vector3(bx-ax,0,bz-az).normalize();
 const along=face.corners.map(c=>c.p.clone().sub(new T.Vector3(ax,c.p.y,az)).dot(tangent));
 assert(Math.min(...along)>.20&&Math.max(...along)<rack.length-.20,`${room.slug}: full face clears rear-wall sides`);
 const origins=[room.view.p,room.pos(-.5,-1.6),room.pos(.5,-1.6),
  [0,1].map(axis=>room.poly.reduce((sum,p)=>sum+p[axis]/room.poly.length,0))];
 for(const p of origins){assert(inside(...p,room.poly));assert.equal(heightAt(...p,base,0,era==='brick'),base,`${room.slug}: review eye is on reachable floor`)}
 const eyes=origins.map(p=>{const [x,z]=world(p);return new T.Vector3(x,base+1.64,z)});
 const region=new T.Box3().setFromPoints([...eyes,...face.corners.map(c=>c.p)]).expandByScalar(.12);
 // Extract only actual opaque production triangles overlapping the bounded
 // approach-to-sign region. Long wall/soffit triangles remain included.
 const obstacles=[];
 for(const node of meshes){
  if(!visible(node)||node.material?.transparent||!node.geometry?.attributes.position)continue;
  const mat=node.material;if(Array.isArray(mat))throw new Error('Unexpected material groups in bounded sign review');
  const g=node.geometry,p=g.attributes.position,idx=g.index,count=idx?idx.count:p.count,triangles=[];
  if(g.boundingBox&&!g.boundingBox.clone().applyMatrix4(node.matrixWorld).intersectsBox(region))continue;
  for(let k=0;k<count;k+=3){
   const tri=[0,1,2].map(i=>new T.Vector3().fromBufferAttribute(p,idx?idx.getX(k+i):k+i).applyMatrix4(node.matrixWorld));
   if(!new T.Box3().setFromPoints(tri).intersectsBox(region))continue;
   for(const point of tri)triangles.push(...point.toArray());
  }
  if(triangles.length){
   const local=new T.BufferGeometry();local.setAttribute('position',new T.Float32BufferAttribute(triangles,3));
   const mesh=new T.Mesh(local,mat);mesh.userData.source=node;obstacles.push(mesh);
  }
 }
 const corner=(u,v)=>face.corners.find(c=>Math.abs(c.uv[0]-(u?face.ranges[1]:face.ranges[0]))<1e-6&&Math.abs(c.uv[1]-(v?face.ranges[3]:face.ranges[2]))<1e-6).p;
 const p00=corner(0,0),horizontal=corner(1,0).clone().sub(p00),vertical=corner(0,1).clone().sub(p00);
 const ray=new T.Raycaster(),failures=[];
 // A subpixel offset keeps the central ray off the exact two-triangle seam.
 for(const [i,eye] of eyes.entries())for(const u of [.08,.5007,.92])for(const v of [.12,.4991,.88]){
  const target=p00.clone().addScaledVector(horizontal,u).addScaledVector(vertical,v),direction=target.clone().sub(eye),distance=direction.length();
  assert(face.normal.dot(eye.clone().sub(target))>0,`${room.slug}: sign faces the sales floor`);
  ray.set(eye,direction.normalize());ray.near=.04;ray.far=distance+.02;
  const hits=ray.intersectObjects(obstacles,false),matching=hits.find(hit=>hit.object.userData.source===face.node&&Math.abs(hit.distance-distance)<.006);
  const blocker=hits.find(hit=>hit.distance<distance-.006);
  if(!matching||blocker)failures.push({origin:i,u,v,target:target.toArray(),matching:!!matching,blocker:blocker?{material:blocker.object.material.name,distance:blocker.distance,gap:distance-blocker.distance,point:blocker.point.toArray()}:null});
  rays++;
 }
 for(const mesh of obstacles)mesh.geometry.dispose();
 const eye=eyes[0],target2=world(room.view.target),flatDistance=Math.hypot(target2[0]-eye.x,target2[1]-eye.z);
 const publicTarget=new T.Vector3(target2[0],eye.y+flatDistance*Math.tan(room.view.pitch||0),target2[1]);
 const camera=new T.PerspectiveCamera(room.view.fov||69,16/9,.04,500);camera.position.copy(eye);camera.lookAt(publicTarget);camera.updateMatrixWorld(true);camera.updateProjectionMatrix();
 const projected=face.corners.map(c=>c.p.clone().project(camera)),clip={x:projected.map(p=>p.x),y:projected.map(p=>p.y)};
 const inView=projected.every(p=>Math.abs(p.x)<1&&Math.abs(p.y)<1&&p.z>-1&&p.z<1);
 cameraSets[era]['interior-logo-'+room.slug]={eye:eye.toArray(),look:face.center.toArray(),fov:room.view.fov||69,near:.04,far:500,area:'indoor',mode:'day',lensShift:0};
 reports.push({era,suite:room.id,name:suiteName(room.id,era),room:room.slug,dimensions:[face.width,face.height],center:face.center.toArray(),
  rearSideClearance:[Math.min(...along),rack.length-Math.max(...along)],exteriorAspect:outer.width/outer.height,
  materialPoolReused:true,materialReused:face.material===outer.material,uvReused:!comic,artwork:comic?'alternate comic masthead':'exterior brand face',normalViewFits:inView,projectedBounds:clip,approaches:eyes.length,rays:eyes.length*9,failures});
}
assert.equal(comicFaces.length,2,'Both classic Comic City interiors need the alternate masthead');
assert.strictEqual(comicFaces[0].face.material,comicFaces[1].face.material,'Both Comic City eras reuse one material');
assert.equal(comicFaces[0].face.uvKey,comicFaces[1].face.uvKey,'Both Comic City eras reuse one atlas cell');
assert.strictEqual(comicFaces[0].outer.material,comicFaces[1].outer.material,'Identical Comic City exteriors share their existing material');
assert.equal(comicFaces[0].outer.uvKey,comicFaces[1].outer.uvKey,'Identical Comic City exteriors share one cell to retain the atlas budget');
const commandsFor=face=>face.material.map.image.signTiles.get(
 Math.round(face.ranges[0]*2048-1)+','+Math.round((1-face.ranges[3])*2048-1));
const interiorCommands=commandsFor(comicFaces[0].face),outsideCommands=commandsFor(comicFaces[0].outer);
assert(interiorCommands&&outsideCommands,'The inspected geometry must address allocated painter tiles');
const textCommand=(commands,ink)=>commands.some(c=>c.method==='fillText'&&c.args[0]==='COMIC CITY'&&c.fill===ink);
assert(textCommand(interiorCommands,'#ffdf46'),'Interior masthead needs its yellow Comic City lettering');
assert(interiorCommands.some(c=>c.method==='fill'&&c.fill==='#d94541')&&
 interiorCommands.filter(c=>c.method==='lineTo'&&c.fill==='#d94541').length>=17,'Interior masthead needs the red burst path');
const halftoneDots=interiorCommands.filter(c=>c.method==='arc'&&c.fill==='#37617c'&&c.args[2]===2.1).length;
assert(halftoneDots>100,'Interior masthead needs the blue halftone field');
assert(textCommand(outsideCommands,'#ffffff'),'Established exterior keeps its white lettering');
assert(!textCommand(outsideCommands,'#ffdf46'),'Alternate yellow masthead must remain inside');
const comicArtwork={sharedEraCell:true,sharedExteriorCell:true,distinctExteriorCell:true,materialPoolReused:true,yellowTitle:true,redBurst:true,halftoneDots,exteriorWhiteTitle:true};
// Each chosen interior sign must belong to its own era group, not remain
// visible after switching periods, including the early-only Licorice shop.
let eraVisibilityChecks=0;
for(const {era,room} of cases){
 model.setFinish(era==='photo');const base=room.level*RISE;
 const face=quads.find(quad=>visible(quad.node)&&inside(...grid([quad.center.x,quad.center.z]),room.poly)&&quad.center.y>base+2.6&&quad.center.y<base+4.4);
 if(!face)continue;
 model.setFinish(era!=='photo');assert(!visible(face.node),`${room.slug}: opposite-era sign must hide`);eraVisibilityChecks++;
}
const after=await snapshot(),changedSources=[...new Set([...Object.keys(before),...Object.keys(after)])].filter(name=>before[name]!==after[name]);
const report={status:missing.length||reports.some(r=>r.failures.length||!r.normalViewFits)?'failed':'passed',review:'Actual production mesh/material/UV and opaque-triangle sightlines; does not measure browser GPU readability or frame rate',
 sourceDigest:digest(JSON.stringify(before)),sourceFiles:before,changedDuringReview:changedSources,signs:reports.length,rays,eraVisibilityChecks,storefrontAtlases:atlasReport,comicArtwork,missing,reports};
if(receiptArg)await writeFile(path.resolve(receiptArg),JSON.stringify(report,null,2)+'\n');
if(camerasArg)for(const era of ['brick','photo'])await writeFile(path.join(path.resolve(camerasArg),'interior-sign-'+era+'-cameras.json'),JSON.stringify(cameraSets[era],null,2)+'\n');
console.log(JSON.stringify({status:report.status,sourceDigest:report.sourceDigest,changedSources,signs:report.signs,rays,eraVisibilityChecks,storefrontAtlases:atlasReport,comicArtwork,
 missing,reports:reports.map(({era,room,dimensions,normalViewFits,failures})=>({era,room,dimensions,normalViewFits,failures}))},null,2));
assert.equal(changedSources.length,0,'Production source changed during review; rerun after edits settle');
assert.equal(report.status,'passed','A brand face is missing, obstructed, or clipped from its public arrival view; see receipt');
