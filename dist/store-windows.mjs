import * as T from './vendor/three.module.min.js';
import {SCALE} from './plan.mjs';
import {createCameraWindow} from './camera-window.mjs';
import {storeStock} from './store-stock.mjs';

// Window merchandise, shelf fronts and close-up browsing share the same original artwork.
export function createFavoriteDisplays({add,at,box,material,panel,sign,shape,cylinder}){
 const colors=new Map();
 function paint(color){
  if(!colors.has(color))colors.set(color,material('Retail '+color,color));
  return colors.get(color);
 }
 const up=new T.Vector3(0,1,0),ball=new T.SphereGeometry(1,12,8);
 const rotation=angle=>new T.Quaternion().setFromAxisAngle(up,angle);
 const blank='#e3d9c4',edge='#484541';
 const items=Object.values(storeStock).flatMap(store=>store.items);
 const atlas=document.createElement('canvas');atlas.width=2048;atlas.height=Math.ceil(items.length/8)*256;
 const g=atlas.getContext('2d'),tiles=new Map();
 function faceGeometry(x,y,w,h){
  const face=new T.PlaneGeometry(1,1),uv=face.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(x+.5+uv.getX(i)*(w-1))/atlas.width,1-(y+.5+(1-uv.getY(i))*(h-1))/atlas.height);
  return face;
 }
 items.forEach((item,index)=>{
  const x=index%8*256+2,y=Math.floor(index/8)*256+2;
  g.save();g.translate(x,y);g.beginPath();g.rect(0,0,252,196);g.clip();g.fillStyle='#f4ecd6';g.fillRect(0,0,252,196);
  item.art(g,252,196);g.restore();
  g.fillStyle='#fff6df';g.fillRect(x,y+199,252,52);
  g.fillStyle='#322f30';g.textAlign='center';g.textBaseline='middle';g.font='bold 21px Arial';g.fillText(item.name,x+126,y+214,244);
  g.fillStyle='#544c49';g.font='15px Arial';g.fillText(item.detail,x+126,y+238,242);
  tiles.set(item,{art:faceGeometry(x,y,252,196),tag:faceGeometry(x,y+199,252,52)});
 });
 const tex=new T.CanvasTexture(atlas);tex.name='Shop merchandise and shelf labels';tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
 const print=new T.MeshBasicMaterial({map:tex,toneMapped:false,side:T.DoubleSide});
 function card(item,type,p,y,yaw,w,h){
  add(tiles.get(item)[type],print,at(p,y),rotation(yaw),new T.Vector3(w,h,1));
 }
 function sample(item,rack,u,depth,y){
  const pos=(x,z)=>rack.point(u+x/rack.length,depth+z),angle=rack.yaw;
  if(item.model){
   item.model({
    box:(x,h,z,w,ht,d,c,a=0)=>box(pos(x,z),y+h,w,ht,d,paint(c),angle+a),
    cylinder:(x,h,z,r,ht,c)=>cylinder(pos(x,z),y+h,r,ht,paint(c),true),
    oval:(x,h,z,rx,ry,rz,c)=>add(ball,paint(c),at(pos(x,z),y+h),rotation(angle),new T.Vector3(rx,ry,rz)),
    mesh:(geo,x,h,z,c,a=0)=>add(geo,paint(c),at(pos(x,z),y+h),rotation(angle+a))
   });
  }else{
   const [w,h,d]=item.size;
   box(pos(0,0),y+h/2,w,h,d,paint(edge),angle);
   card(item,'art',pos(0,d/2+.002),y+h/2,angle,w,h);
  }
 }
 let dressCameraWindow;
 function windowDisplay(id,point,length,spans,yaw,base,side){
  if(id===149){
   dressCameraWindow??=createCameraWindow({add,at,box,paint});
   dressCameraWindow(point,length,yaw,base,side);return true;
  }
  const stock=storeStock[id];if(!stock)return false;
  const rack={point,length,yaw};
  const start=Math.round(Math.abs(point(0)[0]))%stock.items.length;
  for(let i=0;i<spans;i++){
   const count=length/spans>1.55?2:1;
   for(let j=0;j<count;j++)sample(stock.items[(start+i*count+j)%stock.items.length],rack,(i+(j+.5)/count)/spans,-.49,base+.822);
  }
  return true;
 }
 const light=material('Retail strip lights',0xffe5b5,{emissive:0xffe8c6,emissiveIntensity:.88});
 // Stock below the eye-level shelves gives each shop its own display furniture.
 function bins(id,item,rack,u,y,k){
  const {point,yaw}=rack,p=(x,z)=>point(u+x/rack.length,z);
  const block=(x,h,z,w,ht,d,color)=>box(p(x,z),y+h,w,ht,d,paint(color),yaw);
  if(id===144||id===375){
   const record=id===375,w=record?.48:.38,h=record?.25:.20,color=record?'#9f7356':'#e7dfc9';
   block(0,.035,.26,w,.07,.36,color);block(0,h/2,.43,w,h,.028,color);
   for(const x of [-w/2,w/2])block(x,h/2,.26,.026,h,.36,color);
   for(let j=0;j<9;j++)block(0,h*.86,.10+j*.031,w-.045,h+.042-j*.002,.02,
    ['#d9cbb2','#baaa8c','#e4d9c0','#716b79'][j%4]);
   const ih=record?.32:.28;
   block(0,ih/2+.06,.39,w-.067,ih,.016,edge);
   card(item,'art',p(0,.402),y+ih/2+.06,yaw,w-.07,ih);
   block(0,h*.58,.45,.11,.027,.006,edge);
  }else if(id===114){
   const body=['#aa392b','#354c69','#a85a32'][k%3];
   for(let n=0;n<3;n++){
    const x=(n%2)*.023,z=.26+(n%2)*.014,h=n*.115;
    block(x,h+.05,z,.36,.10,.23,body);block(x,h+.108,z,.37,.019,.24,'#e8dfce');
    block(x-.09,h+.053,z+.117,.088,.038,.008,'#f6e9cf');
   }
  }else if(id===106){
   for(const x of [-.13,.13]){
    block(x,.155,.25,.24,.31,.13,'#c99c73');
    card(item,'art',p(x,.318),y+.155,yaw,.235,.306);
   }
  }else if(id===279||id===133){
   for(let i=0;i<4;i++){
    block(i%2*.012,i*.052+.025,.26,.34,.05,.24,['#385071','#54758e','#627983','#425772'][i]);
    block(.09,i*.052+.033,.385,.075,.029,.008,'#bc9c70');
   }
  }else{
   for(let i=0;i<3;i++){
    const x=(i-1)*.155;
    block(x,.12,.25,.145,.24,.1,edge);
    card(item,'art',p(x,.303),y+.12,yaw,.141,.235);
   }
  }
 }
 function interior(room,base){
  const {id,poly,racks,pos}=room,stock=storeStock[id],{items,wall,trim,floor,headers}=stock;
  const wood=id===133||id===375,slat=wood?'#7b563f':'#9c9a93';
  shape(poly,[],base+.028,paint(floor));
  const floorEdge=(point,t)=>[point[0]+(room.view.p[0]-point[0])*t,point[1]+(room.view.p[1]-point[1])*t];
  const border=poly.map(p=>floorEdge(p,.07));
  shape(poly,[border],base+.033,paint(wood?'#715d4d':'#666665'));
  // Uprights, slatwall and lit cornices define each section even from the concourse.
  racks.forEach((rack,side)=>{
   const {length,point,yaw}=rack,indices=stock.groups?.[side]||items.map((_,i)=>i);
   const span=(y,h,d,depth,mat,lo=0,hi=1)=>panel(point(lo,depth),point(hi,depth),base+y,h,d,mat);
   span(2.30,4.60,.11,0,paint(wall));
   for(let k=0;k<10;k++)span(.45+k*.23,.014,.012,.064,paint(slat));
   for(let k=0;k<=Math.floor(length);k++)box(point(k/Math.floor(length),.089),base+1.42,.027,2.40,.025,paint(slat),yaw);
   span(.22,.39,.43,.22,paint(wood?'#664731':'#44454a'));
   span(.44,.07,.47,.24,paint(blank));
   const binsAcross=Math.max(2,Math.floor((length-.65)/.58));
   for(let i=0;i<binsAcross;i++){
    const u=.5+((i+.5)/binsAcross-.5)*(1-1.02/length);
    bins(id,items[indices[i%indices.length]],rack,u,base+.477,i);
   }
   span(2.80,.34,.16,.09,paint(trim));
   const headerHalf=Math.min(.43,1.58/length);
   sign(point(.5-headerHalf,.185),point(.5+headerHalf,.185),base+2.80,.252,headers[side],wood?0:1);
   span(2.60,.026,.048,.16,light,.035,.965);
   span(3.27,.11,.29,.15,paint(blank));
   const rows=2,columns=Math.max(Math.ceil(indices.length/rows),Math.floor((length-1.04)/.84),2);
   const inset=.48/length,step=(1-2*inset)/columns,tagWidth=Math.min(.60,step*length*.82);
   for(let row=0;row<rows;row++){
    const shelf=.96+row*.68;
    span(shelf-.045,.09,.46,.25,paint(wood?'#aa8060':'#e7dfcc'),inset*.54,1-inset*.54);
    span(shelf-.071,.047,.026,.48,paint(trim),inset*.54,1-inset*.54);
    for(let col=0;col<columns;col++){
     const item=items[indices[(row*columns+col)%indices.length]],u=inset+step*(col+.5);
     sample(item,rack,u,.246,base+shelf);
     if(id===106){
      const w=Math.min(.32,step*length*.63),h=.39;
      box(point(u,.10),base+shelf+h/2,w,h,.075,paint(trim),yaw);
      card(item,'art',point(u,.14),base+shelf+h/2,yaw,w-.01,h-.01);
     }
     card(item,'tag',point(u,.497),base+shelf-.062,yaw,tagWidth,.115);
     if(!item.model && (id===144||id===238||id===375)){
      // A second facing and copies behind the featured cover fill out each bay.
      const [w,h,d]=item.size,additional=u+(w+.035)/length;
      if((w*2+.08)<step*length){
       box(point(additional,.19),base+shelf+h/2,w,h,Math.max(.09,d),paint(edge),yaw);
       card(item,'art',point(additional,.19+Math.max(.09,d)/2+.002),base+shelf+h/2,yaw,w,h);
      }
     }
    }
   }
   if(side===1){
    // Backlit promotional panels above the merchandise use the same cover art as the racks.
    const count=Math.min(3,indices.length);
    for(let i=0;i<count;i++){
     const item=items[indices[Math.floor(i*indices.length/count)]],u=.5+(i-(count-1)/2)*.84/length;
     if(id===238||id===380){
      // CRT demo monitors sit on steel wall brackets above the hardware.
      box(point(u,.18),base+2.06,.51,.05,.35,paint(slat),yaw);
      box(point(u,.22),base+2.30,.59,.45,.31,paint('#46464b'),yaw);
      box(point(u,.381),base+2.31,.51,.352,.02,paint('#161b25'),yaw);
      const screen=id===238?items[[1,5,9][i]]:item;
      card(screen,'art',point(u,.394),base+2.32,yaw,.447,.29);
      box(point(u+.225/length,.395),base+2.13,.023,.012,.013,light,yaw);
     }else{
      box(point(u,.093),base+2.29,.62,.51,.056,paint(trim),yaw);
      card(item,'art',point(u,.124),base+2.29,yaw,.58,.47);
     }
    }
   }
  });
  // Slim suspended battens light the open sales floor without obstructing the entrance.
  const front=pos(0,-1.28),rear=racks[1].point(.5,.76);
  for(const t of [.26,.78]){
   const p=[front[0]+(rear[0]-front[0])*t,front[1]+(rear[1]-front[1])*t];
   for(const dx of [-.64,.64]){
    const a=racks[1].yaw,post=[p[0]+dx*Math.cos(a)/SCALE,p[1]-dx*Math.sin(a)/SCALE];
    cylinder(post,base+4.175,.014,1.45,paint(slat));
   }
   box(p,base+3.42,1.85,.08,.18,paint(edge),racks[1].yaw);
   box(p,base+3.37,1.78,.025,.14,light,racks[1].yaw);
  }
 }
 return {window:windowDisplay,interior};
}
