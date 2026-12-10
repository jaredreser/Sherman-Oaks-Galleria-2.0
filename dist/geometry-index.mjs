import {BufferAttribute} from './vendor/three.module.min.js';

// Share only bit-identical Float32 vertices. Triangle order, seams, normals
// and colors remain exact. A bounded typed hash table avoids a string/Map
// allocation per vertex, and one material batch is processed at a time.
export function indexExactGeometry(geometry){
 const attributes=Object.entries(geometry.attributes),count=geometry.attributes.position?.count||0;
 const beforeBytes=attributes.reduce((sum,[,a])=>sum+a.array.byteLength,0);
 if(geometry.index||count<96||Object.keys(geometry.morphAttributes).length||
  attributes.some(([,a])=>a.isInterleavedBufferAttribute||!(a.array instanceof Float32Array)||a.count!==count))return {indexed:false,beforeBytes,afterBytes:beforeBytes,vertices:count};
 const fields=attributes.map(([name,a])=>({name,attribute:a,size:a.itemSize,words:new Uint32Array(a.array.buffer,a.array.byteOffset,a.array.length)}));
 let capacity=1;while(capacity<count*1.5)capacity*=2;
 const table=new Uint32Array(capacity),mask=capacity-1,indices=new Uint32Array(count);
 let unique=0;
 for(let vertex=0;vertex<count;vertex++){
  let hash=2166136261;
  for(const f of fields)for(let c=0;c<f.size;c++)hash=Math.imul(hash^f.words[vertex*f.size+c],16777619);
  hash=Math.imul(hash^(hash>>>16),0x7feb352d);hash=Math.imul(hash^(hash>>>15),0x846ca68b);hash^=hash>>>16;
  let slot=hash&mask;
  for(;;){
   const stored=table[slot];
   if(!stored){table[slot]=vertex+1;indices[vertex]=unique++;break}
   const prior=stored-1;let equal=true;
   for(const f of fields){
    for(let c=0;c<f.size;c++)if(f.words[vertex*f.size+c]!==f.words[prior*f.size+c]){equal=false;break}
    if(!equal)break;
   }
   if(equal){indices[vertex]=indices[prior];break}
   slot=(slot+1)&mask;
  }
 }
 const indexBytes=count*(unique<=65535?2:4),afterBytes=beforeBytes/count*unique+indexBytes;
 if(afterBytes>=beforeBytes)return {indexed:false,beforeBytes,afterBytes:beforeBytes,vertices:count};
 // Keep first appearances in their original order, copying in place only
 // after the complete lookup pass. Unread vertices are never overwritten.
 let next=0;
 for(let vertex=0;vertex<count;vertex++)if(indices[vertex]===next){
  for(const f of fields)for(let c=0;c<f.size;c++)f.words[next*f.size+c]=f.words[vertex*f.size+c];
  next++;
 }
 for(const f of fields){
  const compact=new Float32Array(f.words.slice(0,unique*f.size).buffer);
  const attribute=new BufferAttribute(compact,f.size,f.attribute.normalized);
  attribute.name=f.attribute.name;attribute.setUsage(f.attribute.usage);
  geometry.setAttribute(f.name,attribute);
 }
 geometry.setIndex(new BufferAttribute(unique<=65535?new Uint16Array(indices):indices,1));
 return {indexed:true,beforeBytes,afterBytes,vertices:unique};
}
