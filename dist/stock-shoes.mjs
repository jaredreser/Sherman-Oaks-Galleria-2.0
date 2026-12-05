import * as T from './vendor/three.module.min.js';

// Profiles run heel to toe in shoemaking order. The same lateral panels
// supply the physical display samples and the illustrated window cards.
const shoePatterns=[
 ['Air Jordan 1','Nike · 1985','jordan','#212020','#d62c33','#f1e8d9','#19191a','#d62c33',[37,50,49,47,50,39,29,21,17,14,11]],
 ['adidas Forum High','adidas · 1984','forum','#f6efe0','#2f5392','#eee8d6','#3c5992','#31589c',[36,47,49,43,47,38,28,20,15,13,11]],
 ['Converse Weapon','Converse · 1986','weapon','#f4e7c8','#623d83','#f3e9d1','#5d3981','#e9ae39',[34,45,45,41,44,37,28,22,16,14,11]],
 ['Nike Air Max 1','Nike · 1987','max1','#e0ddd1','#c53039','#f5efe3','#3c3836','#b82e33',[19,28,29,24,31,27,22,16,13,12,10]],
 ['Reebok Pump Omni Zone II','Reebok · 1991','pump','#26282c','#e9772e','#fcf3e2','#302f30','#f28b29',[34,49,52,47,55,42,29,23,17,14,11]],
 ['Nike Air Max 95','Nike · 1995','max95','#969895','#c6e52c','#272a29','#222523','#bce926',[19,31,30,26,33,29,23,19,15,14,11]]
];
const shoeX=[0,3,13,22,30,39,49,63,79,93,100];
const shoeWidth=[2,10,13,14,13,12,13,16,16.4,11.7,2.5];
const shoeUnit=.0031;
function sneakerArtwork([name,detail,type,upper,accent,midsole,tread,highlight,heights]){
 const panels=[];
 const patch=(color,...points)=>panels.push({color,points});
 const swoosh=(color)=>patch(color,[13,25],[28,20],[43,17],[53,19],[57,23],[54,16],[49,13],[43,13],[28,18]);
 if(type==='jordan'){
  patch(accent,[2,11],[20,9],[24,21],[18,33],[2,30]);
  patch(accent,[6,41],[25,33],[35,36],[30,43],[16,46],[5,45]);
  patch(accent,[33,38],[38,34],[62,19],[67,17],[63,14],[55,17],[30,33]);
  patch(accent,[72,12],[80,15],[94,13],[98,10],[92,8],[73,8]);
  swoosh(accent);
  patch('#252428',[8,37],[14,39],[21,37],[17,36],[22,34],[12,34]);
 }else if(type==='forum'){
  patch(accent,[2,13],[17,10],[27,29],[29,37],[23,39],[17,28],[8,27]);
  for(let i=0;i<3;i++){const x=28+8*i;patch(accent,[x,13],[x+4.7,13],[x+14,27-i*2],[x+10,29-i*2])}
  patch('#d5cdbb',[8,38],[31,36],[40,32],[38,29],[10,33]);
  patch('#fff8e8',[8,40],[30,38],[40,34],[38,31],[10,35]);
  patch(accent,[11,39],[16,38.6],[16,34],[11,34.7]);
 }else if(type==='weapon'){
  patch(accent,[1,11],[15,9],[24,23],[26,31],[30,36],[25,41],[18,33],[12,30],[4,40],[2,36],[9,25]);
  patch(highlight,[3,29],[12,23],[22,31],[21,33],[12,28],[4,32]);
  patch(accent,[31,27],[38,24],[32,18],[40,19],[49,26],[41,30]);
  const star=Array.from({length:10},(_,i)=>{const a=i*Math.PI/5-Math.PI/2,r=i%2?2.2:5;return [27+Math.cos(a)*r,23+Math.sin(a)*r]});patch(accent,...star);
  patch(highlight,[70,12],[79,14],[92,12],[94,10],[72,9]);
 }else if(type==='max1'){
  patch('#a9aaa7',[2,11],[18,10],[27,17],[39,16],[53,21],[48,24],[31,22],[12,27],[3,23]);
  patch(accent,[1,11],[12,15],[26,14],[39,12],[56,13],[71,16],[83,14],[96,11],[98,8],[2,8]);
  patch(accent,[12,23],[27,20],[43,16],[55,20],[49,15],[44,13.5],[36,15.5]);
 }else if(type==='pump'){
  patch('#595955',[1,11],[15,10],[23,17],[33,33],[29,37],[15,21],[5,21]);
  patch('#eee8d9',[8,25],[16,24],[39,28],[53,21],[40,23],[19,21]);
  patch('#eee8d9',[29,24],[42,17],[51,15],[44,19],[37,24]);
  patch('#101318',[36,32],[42,30],[54,21],[64,19],[62,15],[52,17],[39,26]);
  patch(accent,[3,11],[14,9],[22,13],[22,15],[14,12],[5,14]);
 }else{
  for(let i=0;i<4;i++){const y=i*3.2;patch(['#464a49','#646663','#82847f','#a5a6a0'][i],[2,10+y],[13,10+y],[28,11+y*.9],[47,12+y*.8],[65,11+y*.55],[79,10+y*.35],[93,9+y*.2],[80,8+y*.35],[62,8+y*.55],[44,9+y*.8],[20,8+y],[3,7+y]);}
  for(let i=0;i<5;i++){const x=31+i*7,y=heights[4]-i*2.6;patch(highlight,[x,y-2],[x+2.5,y-1.3],[x+5,y-5],[x+2.7,y-5.6]);}
  patch(highlight,[7,22],[12,21],[16,22.5],[14,20],[11,19.8]);
 }
 const interpolate=(arr,x)=>{
  const i=shoeX.findIndex((v,k)=>k>0&&v>=x);
  if(i<1)return arr[arr.length-1];const t=(x-shoeX[i-1])/(shoeX[i]-shoeX[i-1]);return arr[i-1]*(1-t)+arr[i]*t;
 };
 const air=type==='max95'?[[9,20],[36,11],[61,10]]:type==='max1'?[[9,21]]:[];
 function model(d){
  const mesh=(geometry,color)=>{d.mesh(geometry,0,0,0,color);geometry.dispose()};
  function shell(bottom,top,color,sole=false){
   const positions=[],indices=[];
   for(let i=0;i<shoeX.length;i++){
    const lo=bottom[i],hi=top[i],width=shoeWidth[i]+(sole?.8:0),sx=(shoeX[i]-50)*shoeUnit;
    const ring=[[-.78,0],[-1,.14],[-1,.66],[-.82,.91],[-.50,1],[.50,1],[.82,.91],[1,.66],[1,.14],[.78,0]];
    for(const [z,y] of ring)positions.push(sx,(lo+(hi-lo)*y)*shoeUnit,z*width*shoeUnit);
    if(i>0)for(let j=0;j<10;j++){const a=(i-1)*10+j,b=(i-1)*10+(j+1)%10;indices.push(a,b+10,a+10,a,b,b+10)}
   }
   const last=(shoeX.length-1)*10;
   for(let j=1;j<9;j++)indices.push(0,j+1,j,last,last+j,last+j+1);
   const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.setIndex(indices);geometry.computeVertexNormals();mesh(geometry,color);
  }
  const lift=shoeX.map(x=>Math.max(0,x-85)*.16);
  shell(lift,lift.map(y=>y+2.2),tread,true);
  shell(lift.map(y=>y+2.15),lift.map(y=>y+7.3),midsole,true);
  shell(lift.map(y=>y+7),heights,upper);
  function face(poly,color,side,layer){
   const outline=poly.map(([x,y])=>new T.Vector2(x,y)),faces=T.ShapeUtils.triangulateShape(outline,[]);
   const xyz=[];for(const tri of faces){for(const k of (side===1?tri:[...tri].reverse())){
    const [x,y]=poly[k],fraction=(y-7)/Math.max(1,interpolate(heights,x)-7);
    const bevel=Math.max(0,fraction-.66)*.88;
    const z=(interpolate(shoeWidth,x)*(1-bevel)+layer)*side*shoeUnit;xyz.push((x-50)*shoeUnit,y*shoeUnit,z);
   }}
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.computeVertexNormals();mesh(geo,color);
  }
  for(const side of [-1,1]){
   for(const [i,{points,color}] of panels.entries())face(points,color,side,1.35+i*.12);
   for(const [x,len]of air){
    const w=interpolate(shoeWidth,x+len/2)*shoeUnit;
    d.oval((x+len/2-50)*shoeUnit,.015,side*(w+.003),len*.5*shoeUnit,.006,.0025,'#4b5354');
    d.oval((x+len/2-50)*shoeUnit,.015,side*(w+.005),len*.43*shoeUnit,.0034,.0016,type==='max95'?highlight:'#abc8c6');
   }
  }
  const ankleHeight=heights[2]*shoeUnit;
  d.oval(-.108,ankleHeight+.0003,0,.023,.003,.022,'#383735');
  const lace=type==='jordan'||type==='pump'?'#444348':'#eee9dc';
  for(const x of [34,40,46,52,58,64]){
   const y=interpolate(heights,x)*shoeUnit+.0008,z=interpolate(shoeWidth,x)*shoeUnit*.64;
   d.box((x-50)*shoeUnit,y,0,.0045,.0038,z*2,lace,x%8<4?.16:-.16);
  }
  if(type==='pump')d.oval(-.058,heights[4]*shoeUnit+.006,0,.012,.007,.012,accent);
 }
 function art(g,w,h){
  g.save();g.scale(w/240,h/180);g.fillStyle='#ece7da';g.fillRect(0,0,240,180);
  g.fillStyle='#292c30';g.fillRect(0,0,240,24);g.fillStyle='#faf5e7';g.font='bold 12px sans-serif';g.fillText(detail,10,16);
  g.save();g.translate(11,132);g.scale(2.17,-2.17);
  const shape=(points,color)=>{g.fillStyle=color;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};
  const profile=shoeX.map((x,i)=>[x,heights[i]]);
  shape([...profile,[100,5],[89,1],[6,0],[0,2]],upper);
  shape([[0,8],[42,7],[81,7],[100,10],[100,4],[80,1],[21,0],[0,1]],midsole);
  shape([[0,2],[75,2],[98,5],[99,3],[80,0],[9,0],[0,1]],tread);
  panels.forEach(({points,color})=>shape(points,color));
  for(const [x,len]of air){g.fillStyle='#536065';g.fillRect(x,3,len,3);g.fillStyle=type==='max95'?highlight:'#c4d8d7';g.fillRect(x+1,4,len-2,1.4)}
  for(const x of [34,40,46,52,58,64]){g.fillStyle=type==='jordan'||type==='pump'?'#777':'#f8f5e9';g.fillRect(x,interpolate(heights,x)-3,3,2)}
  if(type==='pump'){g.fillStyle=accent;g.beginPath();g.arc(30,52,4,0,Math.PI*2);g.fill()}
  g.restore();g.fillStyle='#26292b';g.font='bold 15px sans-serif';g.fillText(name,9,157,222);g.fillStyle=accent;g.fillRect(9,165,54,3);g.restore();
 }
 return {name,detail,year:Number(detail.match(/\d{4}/)[0]),size:[.316,(Math.max(...heights)+4.5)*shoeUnit,.128],art,model};
}
export const shoeStock=shoePatterns.map(sneakerArtwork);
