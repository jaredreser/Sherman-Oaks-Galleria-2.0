import * as T from './vendor/three.module.min.js';

// One 4.8 m repeat contains eight stone flags in each direction. The small
// insets occupy only part of a flag, as in the photograph of the elevator court.
export function polishedStone(){
 const size=512,cell=size/8,c=document.createElement('canvas');c.width=c.height=size;
 const g=c.getContext('2d'),img=g.createImageData(size,size),p=img.data,tau=Math.PI*2;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=tau*x/size,v=tau*y/size,col=Math.floor(x/cell),row=Math.floor(y/cell);
  const vein=Math.sin(3*u+2*v+.67*Math.sin(2*v-u)+.44*Math.cos(4*u+v));
  const grain=((Math.imul(x+71,y+271)*23)>>>2)%13/5;
  const mottle=3*Math.sin(2*u+v)+2*Math.cos(2*v-u)+2*Math.sin(9*v+3*u)+grain;
  const variation=((col*7+row*11)%9)-4;
  const base=228+variation+mottle-7*Math.exp(-Math.abs(vein)*16);
  const i=4*(y*size+x);p[i]=base+7;p[i+1]=base+5;p[i+2]=base-2;p[i+3]=255;
 }
 g.putImageData(img,0,0);g.fillStyle='rgba(104,108,105,.23)';
 for(let i=0;i<size;i+=cell){g.fillRect(i,0,1,size);g.fillRect(0,i,size,1)}
 // The 1992 account describes cream marble with green and terra-cotta insets.
 for(const [col,row,color] of [[1,1,'#436f5c'],[5,1,'#b47a60'],[1,5,'#b47a60'],[5,5,'#436f5c']]){
  const x=(col+.5)*cell-14,y=(row+.5)*cell-14;g.fillStyle='#aaa9a4';g.fillRect(x-1,y-1,30,30);g.fillStyle=color;g.fillRect(x,y,28,28);
 }
 const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(1/4.8,1/4.8);
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;return tex;
}
// Slightly uneven loops give the rust-colored carpet a matte, heathered surface.
export function rustCarpet(){
 const size=128,c=document.createElement('canvas');c.width=c.height=size;
 const ctx=c.getContext('2d'),pixels=ctx.createImageData(size,size);
 let seed=1981;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const i=(y*size+x)*4,tuft=(seed>>>24)/9-14+((x+y%2)%3-1)*4;
  pixels.data[i]=155+tuft;pixels.data[i+1]=63+tuft*.7;pixels.data[i+2]=41+tuft*.5;pixels.data[i+3]=255;
 }
 ctx.putImageData(pixels,0,0);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.repeat.set(2,2);tex.anisotropy=8;return tex;
}

// A low-resolution panorama gives the polished finishes skylight and storefront
// highlights without a second scene render when the visitor moves.
export function courtReflection(){
 const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');
 const tone=g.createLinearGradient(0,0,0,128);
 for(const [n,color] of [[0,'#c6deed'],[.23,'#f8faf3'],[.38,'#deded6'],[.45,'#4c5058'],[.53,'#89786b'],[.56,'#45454c'],[.63,'#d2cfc6'],[1,'#b7b9ba']])tone.addColorStop(n,color);
 g.fillStyle=tone;g.fillRect(0,0,256,128);
 for(let x=0;x<256;x+=21){g.fillStyle='#ecf1f3';g.fillRect(x,9,3,44);g.fillStyle='#373f4b';g.fillRect(x+3,57,12,9)}
 for(const x of [24,87,158,222]){g.fillStyle='#ef9692';g.fillRect(x,72,10,2)}
 const tex=new T.CanvasTexture(c);tex.mapping=T.EquirectangularReflectionMapping;tex.colorSpace=T.SRGBColorSpace;return tex;
}

// Shallow undulating grain and a few long pores read as varnished hardwood
// in a close-up. One small map supplies every seat in the court.
export function benchTimber(){
 const c=document.createElement('canvas');c.width=256;c.height=64;
 const g=c.getContext('2d'),image=g.createImageData(c.width,c.height);
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
  const i=4*(y*c.width+x),wave=y+.8*Math.sin(x*.034+y*.1)+1.2*Math.sin(x*.016-y*.23);
  const grain=6*Math.sin(wave*1.8)+4*Math.sin(wave*.53)+2*Math.cos(wave*2.7+x*.019);
  image.data.set([143+grain,76+grain*.82,48+grain*.52,255],i);
 }
 g.putImageData(image,0,0);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;
}
