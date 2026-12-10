import * as T from './vendor/three.module.min.js';
import {cinemaPrograms,drawCinemaPoster,drawCinemaListings} from './cinema-programs.mjs';
import {onCinemaPosterReady} from './cinema-poster-art.mjs';
import {cinemaBooth} from './plan.mjs';

// The 1985 entrance photograph shows vermilion paneling, amber fanlights,
// blue lettering on opal glass, and a freestanding circular box office.
export function buildPacificTheater({point,w,base,windows,panel,box,cylinder,at,add,mountedLettering,trim,black,material}){
 const lacquer=material('cinema vermilion enamel',0xb13424,{roughness:.45});
 const reveal=material('cinema red panel reveals',0x742d24);
 const amber=material('box office amber diffuser',0xffcf65,{emissive:0xffba35,emissiveIntensity:.62});
 const opal=material('box office ivory diffuser',0xffe6ac,{emissive:0xffd27c,emissiveIntensity:.43});
 const glass=material('box office curved glass',0xc3d3cc,{transparent:true,opacity:.18,depthWrite:false,roughness:.22,side:T.DoubleSide});
 const railGold=material('cinema champagne trim',0xc7a567,{metalness:.53,roughness:.30});
 const a=at(point(0),base),b=at(point(1),base);
 const yaw=-Math.atan2(b.z-a.z,b.x-a.x),rot=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw);
 const slab=(lo,hi,offset,y,height,depth,mat)=>panel(point(lo,offset),point(hi,offset),base+y,height,depth,mat);
 function billboard(u,offset,y,width,height,mat){
  const geo=new T.PlaneGeometry(width,height);add(geo,mat,at(point(u,offset),base+y),rot);geo.dispose();
 }
 function print(width,height,paint,cutout=false){
  const c=document.createElement('canvas');c.width=width;c.height=height;paint(c.getContext('2d'),width,height);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
  return new T.MeshBasicMaterial({map:tex,toneMapped:false,alphaTest:cutout ? .35 : 0});
 }
 function fanlight(g,width,height){
  // Lead lines and concentric rings follow the glass sections in the photograph.
  const x=width/2,y=height-4,r=height-8;
  const colors=[['#ec8238','#f99539','#e67e35','#e57037','#df6334'],['#ffc449','#ffb340','#fbae40','#ffc149','#f6a442']];
  g.save();g.translate(x,y);g.scale((width-8)/(2*r),1);g.lineJoin='round';
  for(const [j,[inner,outer]] of [[.58,1],[.29,.58]].entries()){
   const n=j===0?9:7;
   for(let i=0;i<n;i++){
    const a0=Math.PI+i*Math.PI/n,a1=a0+Math.PI/n;
    g.beginPath();g.arc(0,0,r*outer,a0,a1);g.arc(0,0,r*inner,a1,a0,true);g.closePath();
    g.fillStyle=colors[j][i%5];g.fill();g.strokeStyle='#9c643c';g.lineWidth=1.7;g.stroke();
   }
  }
  g.beginPath();g.arc(0,0,r*.292,Math.PI,Math.PI*2);g.closePath();g.fillStyle='#ffdb73';g.fill();
  g.beginPath();g.arc(0,0,r,Math.PI,Math.PI*2);g.lineTo(-r,0);g.closePath();g.strokeStyle='#6d4c38';g.lineWidth=4;g.stroke();g.restore();
 }
 const fan=print(280,144,fanlight,true);
 // The brick lobby continues out under the kiosk. The grout grid follows the
 // actual dimensions so the pavers stay the same size across the apron.
 function floorFinish(name,draw){
  const c=document.createElement('canvas');c.width=c.height=256;draw(c.getContext('2d'));
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=8;
  return material(name,0xffffff,{map:tex,roughness:.83});
 }
 function floorSurface(width,from,to,y,mat,repeatSize,diagonal=false){
  const face=new T.PlaneGeometry(width,to-from);face.rotateX(-Math.PI/2);
  const pos=face.attributes.position,uv=face.attributes.uv;
  const theta=diagonal?Math.PI/4:0,cs=Math.cos(theta),sn=Math.sin(theta);
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),z=pos.getZ(i)+(from+to)/2;
   uv.setXY(i,(x*cs-z*sn)/repeatSize,(x*sn+z*cs)/repeatSize);
  }
  add(face,mat,at(point(.5,(from+to)/2),base+y),rot);face.dispose();
 }
 const brick=floorFinish('cinema herringbone pavers',g=>{
  g.fillStyle='#ae8b70';g.fillRect(0,0,256,256);
  const tones=['#99583f','#a46749','#93533e','#a16a4b','#a76042','#925a42'];
  for(let r=-1;r<9;r++)for(let c=-1;c<9;c++){
   const phase=((r+c)%4+4)%4;if(phase!==0&&phase!==2)continue;
   const tall=phase===2,ww=tall?32:64,hh=tall?64:32,x=c*32,y=r*32;
   g.fillStyle=tones[((r*13+c*11)%6+6)%6];g.fillRect(x+1,y+1,ww-2,hh-2);
   g.fillStyle='rgba(234,196,149,.30)';g.fillRect(x+2,y+2,ww-4,1);g.fillRect(x+2,y+2,1,hh-4);
  }
 });
 const carpet=floorFinish('cinema oxblood foyer carpet',g=>{
  g.fillStyle='#713a38';g.fillRect(0,0,256,256);
  for(let i=0;i<2200;i++){
   const x=(i*119+Math.floor(i/27)*17)%256,y=(i*37+Math.floor(i/11)*9)%256;
   g.fillStyle=i%3?'#854d42':'#60332e';g.fillRect(x,y,2,1);
  }
 });
 const border=material('cinema tile edging',0xc59e75);
 floorSurface(w+.08,-.55,3.26,.027,border,1);
 floorSurface(w-.16,-.40,3.12,.032,brick,1.17,true);
 floorSurface(w-.13,-5.68,-.26,.034,carpet,1.2);
 const ceiling=material('cinema foyer ceiling',0xa68a72,{roughness:.9});
 slab(.025,.975,-2.99,3.13,.13,5.50,ceiling);
 for(const u of [.20,.50,.80])for(const d of [-1.4,-3.3,-5.1]){
  const fixture=point(u,d);cylinder(fixture,base+3.056,.115,.024,railGold,true);
  cylinder(fixture,base+3.04,.086,.016,opal,true);
 }
 const left=windows[0][1],right=windows[1][0];
 // Wall backs follow the same planes as the concourse collision mesh.
 for(const [lo,hi] of windows){
  slab(lo,hi,-.45,2.47,4.94,.76,lacquer);
  const count=Math.max(1,Math.round((hi-lo)*w/.69));
  for(let k=1;k<count;k++){const u=lo+(hi-lo)*k/count;box(point(u,-.064),base+2.47,.014,4.92,.014,reveal,yaw)}
  slab(lo,hi,-.035,.098,.19,.080,black);
 }
 slab(left,right,-.45,3.93,2.02,.76,lacquer);
 for(const [u,side] of [[left,-1],[right,1]]){
  box(point(u+side*.037/w,-.43),base+1.46,.073,2.92,.80,railGold,yaw);
  box(point(u+side*.070/w,-.74),base+1.34,.11,2.67,.24,black,yaw);
 }
 slab(left,right,-.22,2.93,.07,.52,railGold);
 const labelWidth=Math.min(5.45,w*.60),l=.5-labelWidth/(2*w),r=.5+labelWidth/(2*w),midY=3.43;
 billboard(.5,.055,4.06,1.62,.82,fan);
 slab(l-.013,r+.013,.098,midY,.88,.19,black);
 slab(l-.008,r+.008,.174,midY,.855,.069,railGold);
 mountedLettering(point(l,.214),point(r,.214),base+midY,.81,350,'Pacific Four Theaters');
 const posterMaps=[];
 const initial=cinemaPrograms.photo;
 for(const [index,u] of [.145,.855].entries()){
  const h=1.82,width=Math.min(1.49,w*.23);
  const lo=u-width/(2*w),hi=u+width/(2*w),centerY=1.63;
  slab(lo-.006,hi+.006,.012,centerY,h+.12,.15,black);
  slab(lo,hi,.088,centerY,h+.04,.052,railGold);
  // Match the case plane's aspect so original poster artwork is not widened.
  const art=print(index===0?540:Math.round(648*(width-.06)/(h-.08)),648,(g,x,y)=>{
   if(index===0)drawCinemaListings(g,x,y,initial);
   else drawCinemaPoster(g,x,y,initial.films[0]);
  });
  posterMaps.push(art.map);
  billboard(u,.122,centerY,width-.06,h-.08,art);
  billboard(u,.088,2.91,width+.09,.71,fan);
  slab(lo-.004,hi+.004,.086,2.566,.051,.084,railGold);
 }
 // The radius of the counter and canopy is also used for the walker's collision boundary.
 const {u:boothU,offset:boothOffset,radius:boothR}=cinemaBooth;
 const center=point(boothU,boothOffset),drum=(y,r,h,mat)=>cylinder(center,base+y,r,h,mat,true);
 drum(.09,.72,.18,black);drum(.57,.73,.96,lacquer);drum(1.02,.755,.065,railGold);drum(1.075,boothR,.070,opal);
 drum(1.13,.78,.045,railGold);drum(1.64,.65,1.00,glass);drum(2.18,.78,.13,lacquer);
 drum(2.30,boothR,.145,amber);drum(2.393,.78,.050,railGold);drum(2.429,.75,.025,black);
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4+Math.PI/8,post=point(boothU+.65*Math.cos(a)/w,boothOffset+.65*Math.sin(a));
  cylinder(post,base+1.63,.022,1.02,railGold,true);
 }
 box(point(boothU,boothOffset+.07),base+1.176,.37,.09,.24,black,yaw);
 box(point(boothU,boothOffset+.04),base+1.266,.30,.095,.14,trim,yaw);
 const tickets=print(280,55,(g,W,H)=>{g.fillStyle='#582d29';g.fillRect(0,0,W,H);g.strokeStyle='#edd19a';g.lineWidth=2;g.strokeRect(4,4,W-8,H-8);g.textAlign='center';g.textBaseline='middle';g.font='bold 27px Georgia';g.fillStyle='#ffe6ab';g.fillText('T I C K E T S',W/2,H/2)});
 billboard(boothU,boothOffset+.735,.69,.60,.12,tickets);
 let displayedProgram=initial,displayedFilm=initial.films[0];
 function redrawCase(texture,paint,item){
  const c=texture.image;paint(c.getContext('2d'),c.width,c.height,item);texture.needsUpdate=true;
 }
 // Read the current selection when the shared image arrives, including after
 // an era change during loading. The existing texture is repainted only once.
 onCinemaPosterReady(()=>redrawCase(posterMaps[1],drawCinemaPoster,displayedFilm));
 return (program,film)=>{
  if(program!==displayedProgram)redrawCase(posterMaps[0],drawCinemaListings,program);
  if(film!==displayedFilm)redrawCase(posterMaps[1],drawCinemaPoster,film);
  displayedProgram=program;displayedFilm=film;
 };
}
