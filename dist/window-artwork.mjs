import {compact} from './mobile-graphics.mjs';
import * as T from './vendor/three.module.min.js';
import {drawRetailImage,onRetailImageReady} from './retail-image-atlas.mjs';
import {windowCoverArt} from './window-cover-data.mjs';
import {windowAdSpecs} from './window-ad-data.mjs';

// These posters belong only to storefront windows, never to the shelf catalogue.
export function createWindowPosterItems(specs){return Object.freeze(specs.map(spec=>Object.freeze({
 id:spec.id,name:spec.title,size:spec.size,windowPoster:true,windowSource:spec,
 art:(g,w,h)=>{
  if(drawRetailImage(spec.atlas,spec.rect,g,w,h))return;
  g.fillStyle='#eee5d2';g.fillRect(0,0,w,h);g.fillStyle='#403b36';
  g.font='bold '+Math.max(12,h*.045)+'px Arial';g.textAlign='center';g.textBaseline='middle';
  g.fillText(spec.title,w/2,h/2,w*.9);
 }
})));}
export const windowAdItems=createWindowPosterItems(windowAdSpecs);

// Only selected flat window faces get larger textures. Variable rectangles
// keep the few package/advertisement pages below the minimum 2048px GPU limit.
export function createWindowArtwork(selected){
 const limit=compact?1024:2048,gutter=2,pages=[],tiles=new Map(),sources=new Map();
 const unique=[...new Set(selected.filter(item=>!item.model&&(item.windowAlbum||item.windowPoster||windowCoverArt[item.coverArt?.id])))];
 const entries=unique.map((item,index)=>{
  const sourceSpec=item.windowSource||windowCoverArt[item.coverArt?.id]||(item.windowAlbum?item.coverArt:null);
  // A 508px square plus its two gutters fits a 512px cell. Never upscale
  // the source for Sam Goody's square covers.
  const sourceEdge=item.windowAlbum?Math.min(508,Math.max(...sourceSpec.rect.slice(2))):item.windowPoster?Math.min(768,Math.max(...sourceSpec.rect.slice(2))):512;
  const maxEdge=compact?Math.ceil(sourceEdge/2):sourceEdge;
  const aspect=item.size[0]/item.size[1];
  const width=Math.max(1,Math.round(maxEdge*Math.min(1,aspect))),height=Math.max(1,Math.round(maxEdge*Math.min(1,1/aspect)));
  return {item,key:item.id||item.coverArt?.id||item.name,index,sourceSpec,width,height};
 }).sort((a,b)=>b.height-a.height||b.width-a.width||a.index-b.index);
 for(const tile of entries){
  const w=tile.width+gutter*2,h=tile.height+gutter*2;
  let page,shelf;
  for(const candidate of pages){
   const row=candidate.shelves.find(row=>row.height>=h&&row.x+w<=limit);
   if(row){page=candidate;shelf=row;break}
   if(candidate.height+h<=limit){page=candidate;shelf={x:0,y:candidate.height,height:h};page.shelves.push(shelf);page.height+=h;break}
  }
  if(!page){page={shelves:[],tiles:[],width:0,height:h};shelf={x:0,y:0,height:h};page.shelves.push(shelf);pages.push(page)}
  tile.rect=[shelf.x+gutter,shelf.y+gutter,tile.width,tile.height];tile.page=page;
  shelf.x+=w;page.width=Math.max(page.width,shelf.x);page.tiles.push(tile);tiles.set(tile.item,tile);
 }
 function sourceFor(item){return item.toyPackage?.atlas||item.coverArt?.atlas||item.atlas}
 function remember(atlas,tile){
  if(!atlas)return;
  let entry=sources.get(atlas.source);
  if(!entry){entry={atlas,tiles:new Set()};sources.set(atlas.source,entry)}
  entry.tiles.add(tile);
 }
 function paint(tile){
  const {item,sourceSpec,rect:[x,y,w,h],page}=tile,g=page.g;
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);
  g.fillStyle='#f4ecd6';g.fillRect(0,0,w,h);item.art(g,w,h);
  if(sourceSpec&&!item.windowPoster){
   // Ordinary packages retain their case artwork. Sam Goody's window-only
   // album posters have musicPackage=false, so the complete square cover
   // fills the tile with no additional cassette graphics or artist strip.
   const front=item.musicPackage&&item.format==='cassette'?[4/88,4/128,80/88,80/128]:
    item.musicPackage&&item.format==='CD'?[16/136,2/120,116/136,116/120]:[0,0,1,1];
   g.save();g.translate(front[0]*w,front[1]*h);
   drawRetailImage(sourceSpec.atlas,sourceSpec.rect,g,front[2]*w,front[3]*h);g.restore();
  }
  g.restore();
  // Duplicate edge pixels into gutters so filtered distant views never pick
  // up another poster. Texture allocation and UVs remain fixed on source load.
  const c=page.canvas;
  g.drawImage(c,x,y,1,h,x-gutter,y,gutter,h);g.drawImage(c,x+w-1,y,1,h,x+w,y,gutter,h);
  g.drawImage(c,x,y,w,1,x,y-gutter,w,gutter);g.drawImage(c,x,y+h-1,w,1,x,y+h,w,gutter);
  for(const dx of [-1,1])for(const dy of [-1,1])
   g.drawImage(c,dx<0?x:x+w-1,dy<0?y:y+h-1,1,1,dx<0?x-gutter:x+w,dy<0?y-gutter:y+h,gutter,gutter);
 }
 for(const [index,page] of pages.entries()){
  const canvas=document.createElement('canvas');canvas.width=page.width;canvas.height=page.height;page.canvas=canvas;page.g=canvas.getContext('2d');
  page.g.imageSmoothingEnabled=true;page.g.imageSmoothingQuality='high';
  const texture=new T.CanvasTexture(canvas);texture.name='Storefront artwork '+(index+1);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8;
  texture.userData.windowArtwork=true;texture.userData.windowTiles=page.tiles.map(({item,key,rect,sourceSpec})=>({item,key,rect,sourceSpec}));
  page.texture=texture;page.material=new T.MeshBasicMaterial({map:texture,toneMapped:false});
  for(const tile of page.tiles){
   const geometry=new T.PlaneGeometry(1,1),uv=geometry.attributes.uv,[x,y,w,h]=tile.rect;
   for(let i=0;i<uv.count;i++)uv.setXY(i,(x+.5+uv.getX(i)*(w-1))/page.width,1-(y+.5+(1-uv.getY(i))*(h-1))/page.height);
   geometry.userData.windowItem=tile.item;geometry.userData.windowArtKey=tile.key;
   tile.geometry=geometry;tile.material=page.material;paint(tile);
   remember(sourceFor(tile.item),tile);remember(tile.sourceSpec?.atlas,tile);
  }
 }
 for(const {atlas,tiles:affected} of sources.values())onRetailImageReady(atlas,()=>{
  const changed=new Set();for(const tile of affected){paint(tile);changed.add(tile.page)}
  for(const page of changed)page.texture.needsUpdate=true;
 });
 return {get:item=>tiles.get(item),textures:pages.map(page=>page.texture),pixels:pages.reduce((sum,page)=>sum+page.width*page.height,0)};
}
