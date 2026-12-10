// Period retail identities. The lettering is locally traced from the source
// artifacts listed in tools/reference/classic-retail-signs-123.md. These are
// fascia adaptations, not claims about an exact Galleria branch installation.
import {radioClassic,software80,software90Word,software90Etc,kaybee80,kb90} from './classic-retail-sign-traces.mjs';

// Separate the existing left signature block from the word shapes across its
// original clear gap. Both parts retain their source outlines and proportions.
const software80Dalton={box:[23,13,240,234],paths:software80.paths.filter(p=>p.every((v,i)=>i%2||v<=240))};
const software80Lettering={box:[259,13,1041,234],paths:software80.paths.filter(p=>p.every((v,i)=>i%2||v>=259))};

const styles={
 radio:{ground:'#c9252b',ink:'#fff9eb',edge:'#8e171e',finish:'brand-lightbox'},
 software80:{ground:'#faf6e9',ink:'#202225',edge:'#a43834',finish:'brand-lightbox'},
 software90:{ground:'#faf7ed',ink:'#843d82',edge:'#4b2b58',finish:'brand-lightbox'},
 kaybee:{ground:'#fff9e9',ink:'#171a22',edge:'#c9322d',finish:'brand-lightbox'},
 kb:{ground:'#fffbed',ink:'#ee2324',edge:'#264d8d',finish:'brand-lightbox'}
};

export function classicRetailStyle(id,era='photo'){
 return id===380?styles.radio:id===238?styles[era==='brick'?'software80':'software90']:
  id===106?styles[era==='brick'?'kaybee':'kb']:null;
}

function path(g,paths){
 g.beginPath();
 for(const p of paths){g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath()}
}
function draw(g,art,x,y,w,h,color){
 const [x0,y0,x1,y1]=art.box,s=Math.min(w/(x1-x0),h/(y1-y0));
 g.save();g.translate(x+(w-(x1-x0)*s)/2-x0*s,y+(h-(y1-y0)*s)/2-y0*s);g.scale(s,s);
 if(art.layers){
  for(const layer of art.layers){path(g,layer.paths);g.fillStyle=layer.color;g.fill('evenodd')}
 }else{path(g,art.paths);g.fillStyle=color;g.fill('evenodd')}
 g.restore();
}
function panel(g,w,style){
 g.fillStyle=style.ground;g.fillRect(0,0,w,128);
 g.fillStyle=style.edge;g.fillRect(0,0,w,3);g.fillRect(0,125,w,3);
}
function softwareFloppy(g,x,y,size,style){
 // Adapt the original signature square into one 5.25-inch disk, keeping its
 // traced B. Dalton script as the label. The open hub, index hole, read slot
 // and notch are a requested adaptation, not a recovered storefront logo.
 g.save();g.translate(x,y);g.scale(size/100,size/100);
 draw(g,software80Dalton,0,0,100,100,style.ink);
 g.fillStyle=style.ground;g.fillRect(94,30,6,11);
 g.fillStyle='#bdb9ae';g.fillRect(7,33,80,1.4);
 g.strokeStyle='#747572';g.lineWidth=2;g.beginPath();g.arc(50,58,20,0,Math.PI*2);g.stroke();
 g.fillStyle=style.ground;g.beginPath();g.arc(50,58,15.5,0,Math.PI*2);g.fill();
 g.beginPath();g.arc(75,73,3.5,0,Math.PI*2);g.fill();
 g.beginPath();g.arc(50,84,5.5,Math.PI,0);g.lineTo(55.5,91);
 g.arc(50,91,5.5,0,Math.PI);g.closePath();g.fill();g.restore();
}

export function paintClassicRetail(g,w,id,era='photo'){
 const style=classicRetailStyle(id,era);if(!style)return false;
 panel(g,w,style);
 if(id===380){
  // The same cut-counter wordmark appears on the actual 1988 and 1993 catalogs.
  draw(g,radioClassic,20,21,w-40,86,style.ink);
 }else if(id===238&&era==='brick'){
  const [x0,y0,x1,y1]=software80Lettering.box,wordWidth=106*(x1-x0)/(y1-y0);
  const total=106+22+wordWidth,s=Math.min(1,(w-38)/total),left=(w-total*s)/2,top=(128-106*s)/2;
  softwareFloppy(g,left,top,106*s,style);
  draw(g,software80Lettering,left+128*s,top,wordWidth*s,106*s,style.ink);
 }else if(id===238){
  // Preserve the relative word/circle proportions of the dated 1993 ad.
  const s=Math.min((w-32)/650,110/170),left=(w-650*s)/2,top=(128-170*s)/2;
  draw(g,software90Word,left,top+66*s,476*s,69*s,style.ink);
  draw(g,software90Etc,left+480*s,top,170*s,170*s,style.ink);
  g.beginPath();g.arc(left+565*s,top+85*s,82*s,0,Math.PI*2);
  g.strokeStyle=style.ink;g.lineWidth=2.5*s;g.stroke();
 }else{
  // Kay-Bee's soldier and late-1990s K·B/spiral-o identities replace the
  // previously invented locomotive. Brand artwork remains undistorted.
  draw(g,era==='brick'?kaybee80:kb90,18,9,w-36,110);
 }
 return true;
}
