import * as T from './vendor/three.module.min.js';

// A continuous 20-storey elevation above the lobby. Facets share rows of glass
// and granite, while every change of direction catches the sun independently.
export function buildExecutiveTower(building,{material,canvasMap,add,at,shape,panel,box,lettering,trim,dark}){
 const {outline,floors}=building;
 const base=4.7,crown=88.6,roof=91.8,upperFloors=floors-1;
 const stone=material('Valley Executive rose granite',0x878085,{roughness:.64});
 const elevation=canvasMap(512,2048,(g,w,h)=>{
  const row=h/upperFloors,pane=w/12;
  for(let f=0;f<upperFloors;f++){
   const top=Math.round(f*row),bottom=Math.round((f+1)*row),skyTop=top+Math.round(row*.43);
   g.fillStyle='#94868a';g.fillRect(0,top,w,bottom-top);
   g.fillStyle='#ac9b9c';g.fillRect(0,top,w,2);
   for(let j=0;j<12;j++){
    const x=Math.round(j*pane),end=Math.round((j+1)*pane);
    const v=Math.sin(j*13.7+f*3.7)*7;
    g.fillStyle='rgba(63,47,59,'+(j%4===0?.27:.12)+')';g.fillRect(x,top,1,skyTop-top);
    const gradient=g.createLinearGradient(0,skyTop,0,bottom);
    const level=1-f/upperFloors;
    const lit=(r,green,b)=>'rgb('+[r,green,b].map(n=>Math.round(n+v)).join(',')+')';
    gradient.addColorStop(0,lit(42+level*24,70+level*30,84+level*43));
    gradient.addColorStop(.8,lit(55+level*34,88+level*32,100+level*45));
    gradient.addColorStop(1,lit(49,80,90));g.fillStyle=gradient;g.fillRect(x,skyTop,end-x,bottom-skyTop);
    // Reflections of neighboring office ribbons fall across the lower glazing.
    const reflectedRoof=14+Math.floor(2*Math.sin(j*.53));
    if(f>=reflectedRoof){
     g.fillStyle='rgba(117,135,118,.30)';g.fillRect(x,skyTop+4,end-x,Math.round(row*.19));
     g.fillStyle='rgba(165,170,155,.42)';g.fillRect(x,skyTop+row*.18,end-x,3);
    }
    if((j*13+f*7)%23<2){
     g.fillStyle='rgba(211,209,163,.23)';g.fillRect(x+4,skyTop+6,end-x-8,Math.round(row*.085));
    }
    g.fillStyle='rgba(23,40,43,.72)';g.fillRect(x,skyTop,2,bottom-skyTop);
   }
   g.fillStyle='#374752';g.fillRect(0,skyTop,w,2);g.fillRect(0,bottom-2,w,2);
  }
 });
 elevation.wrapS=T.RepeatWrapping;
 const skin=material('Valley Executive ribbon windows',0xffffff,{map:elevation,metalness:.06,roughness:.64});
 const center=[(building.bounds[0]+building.bounds[2])/2,(building.bounds[1]+building.bounds[3])/2];
 const lobby=outline.map(p=>[center[0]+(p[0]-center[0])*.965,center[1]+(p[1]-center[1])*.965]);
 const lobbyGlass=material('Executive tower foyer glass',0x46616a,{roughness:.54,metalness:.13});
 let paneIndex=0;
 outline.forEach((a,i)=>{
  const next=(i+1)%outline.length,b=outline[next];
  const a0=at(a,base),b0=at(b,base),a1=at(a,crown),b1=at(b,crown);
  const span=a0.distanceTo(b0),bays=Math.max(1,Math.round(span/1.55));
  const u=paneIndex/12,v=(paneIndex+bays)/12;paneIndex+=bays;
  const face=new T.BufferGeometry();
  face.setAttribute('position',new T.Float32BufferAttribute([a0,a1,b1,b0].flatMap(p=>p.toArray()),3));
  face.setAttribute('uv',new T.Float32BufferAttribute([u,0,u,1,v,1,v,0],2));
  face.setIndex([0,1,2,0,2,3]);face.computeVertexNormals();add(face,skin);face.dispose();
  panel(a,b,(roof+crown)/2,roof-crown,.14,stone);
  panel(a,b,base-.16,.32,.20,stone);
  panel(lobby[i],lobby[next],base/2,base,.15,lobbyGlass);
  if(span>2){
   for(let j=0;j<bays;j++){
    const f=j/bays,p=[lobby[i][0]*(1-f)+lobby[next][0]*f,lobby[i][1]*(1-f)+lobby[next][1]*f];
    box(p,base/2,.076,base,.076,trim);
   }
   panel(lobby[i],lobby[next],2.78,.10,.17,trim);
  }
 });
 // Bronze-framed double doors on the north lobby face.
 const left=lobby[0],right=lobby[1],doorX=(left[0]+right[0])/2,doorZ=left[1]-.36;
 box([doorX,doorZ],1.33,2.9,2.66,.08,dark);
 for(const offset of [-1.45,0,1.45]){
  const direction=(right[0]-left[0])/at(left,0).distanceTo(at(right,0));
  box([doorX+offset*direction,doorZ-.19],1.33,.065,2.66,.065,trim);
 }
 box([doorX,doorZ-.19],2.68,3.03,.08,.12,trim);
 shape(outline,[],roof,stone);
 // The street number sits on the Ventura-facing front of the actual footprint.
 const a=outline[0],b=outline[1],middle=(a[0]+b[0])/2;
 lettering([middle+9,a[1]-.44],[middle-9,a[1]-.44],base-.24,.64,'15260',
  {ink:'#fff5d9',paper:'#4c4241',face:'64px Georgia'});
}
