// Local cover scans, supplied photographs and gameplay stills share this loader.
// Each source decodes once; subscribers repaint their existing canvas textures.
const sources=new Map();
function stateFor(atlas){
 if(!sources.has(atlas.source))sources.set(atlas.source,{image:null,requested:false,failed:false,listeners:new Set()});
 return sources.get(atlas.source);
}
function request(atlas,state){
 if(state.image||state.requested||state.failed||typeof Image==='undefined')return;
 state.requested=true;
 const image=new Image();image.decoding='async';
 image.onload=()=>{
  if(image.width!==atlas.width||image.height!==atlas.height){
   state.failed=true;state.listeners.clear();console.warn('Unexpected retail artwork dimensions');return;
  }
  state.image=image;
  const callbacks=[...state.listeners];state.listeners.clear();
  for(const callback of callbacks)callback();
  globalThis.window?.dispatchEvent?.(new Event('galleria:stock-artwork'));
 };
 image.onerror=()=>{state.failed=true;state.listeners.clear();console.warn('Could not load a retail artwork image')};
 image.src=atlas.source;
}
export function drawRetailImage(atlas,rect,g,w,h){
 const state=stateFor(atlas);request(atlas,state);
 if(!state.image)return false;
 g.drawImage(state.image,...rect,0,0,w,h);return true;
}
export function onRetailImageReady(atlas,callback){
 const state=stateFor(atlas);
 if(state.image){callback();return()=>{}}
 if(state.failed||typeof Image==='undefined')return()=>{};
 state.listeners.add(callback);request(atlas,state);return()=>state.listeners.delete(callback);
}
export function applyCoverArtwork(item,atlas,spec,fallback=item.art){
 item.coverArt={...spec,atlas};
 // Preserve package height and depth while matching its original front aspect.
 item.size=[item.size[1]*spec.rect[2]/spec.rect[3],item.size[1],item.size[2]];
 item.art=(g,w,h)=>{if(!drawRetailImage(atlas,spec.rect,g,w,h))fallback?.(g,w,h)};
 return item;
}
