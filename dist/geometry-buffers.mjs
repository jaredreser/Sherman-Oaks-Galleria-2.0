// Construction data already becomes Float32 at the mesh boundary. Store that
// exact final precision in small typed chunks while building, instead of
// retaining growable double-precision JavaScript arrays for the whole world.
export class Float32Builder{
 constructor(){this.chunks=[];this.tail=null;this.used=0;this.length=0;this.nextCapacity=64}
 append(value){
  if(!this.tail||this.used===this.tail.length){
   this.tail=new Float32Array(this.nextCapacity);this.chunks.push(this.tail);this.used=0;
   this.nextCapacity=Math.min(16384,this.nextCapacity*2);
  }
  this.tail[this.used++]=value;this.length++;
 }
 push(a,b,c){
  if(arguments.length)this.append(a);if(arguments.length>1)this.append(b);if(arguments.length>2)this.append(c);
  for(let i=3;i<arguments.length;i++)this.append(arguments[i]);
  return this.length;
 }
 *[Symbol.iterator](){
  let remaining=this.length;
  for(const chunk of this.chunks){const count=Math.min(remaining,chunk.length);for(let i=0;i<count;i++)yield chunk[i];remaining-=count}
 }
 drain(){
  const result=new Float32Array(this.length);let offset=0;
  for(const chunk of this.chunks){const count=Math.min(this.length-offset,chunk.length);result.set(chunk.subarray(0,count),offset);offset+=count}
  this.chunks.length=0;this.tail=null;this.used=0;this.length=0;this.nextCapacity=64;
  return result;
 }
}

export function consumeFloat32(values){
 return values instanceof Float32Builder?values.drain():new Float32Array(values);
}
