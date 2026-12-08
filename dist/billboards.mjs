// Roadside billboard faces using the artwork supplied by
// the project author. Grid positions are deliberately schematic.
// The frame, cross-bracing and hardware are shared across every sign.
import * as T from './vendor/three.module.min.js';
import {sepulvedaPoint,venturaPoint,venturaYaw} from './road-grid.mjs';
import {encinoIhop} from './encino-ihop-plan.mjs';
import {roadsideDisplays} from './tribute-residential-and-roadside.mjs';

const GRID_METRES=.31;
const FACE_WIDTH=13.3,FRAME_WIDTH=14.0,FRAME_HEIGHT=6.8;
const FACE_Y=9.15;
const cleaners=roadsideDisplays.find(site=>site.id==='eastwood');
export const billboardSites=Object.freeze([
  {id:'karate',name:'All Valley Karate Championship',image:'karate',pixels:[1536,704],
   // Beside the east edge of IHOP's lot, with its frame behind the curb palms.
   p:encinoIhop.point(29,12),yaw:venturaYaw,onlyRenovated:false,
   plantingP:sepulvedaPoint([438,799])},
  {id:'angelyne',name:'Angelyne',image:'angelyne',pixels:[1536,668],
   p:[560,-650],yaw:-Math.PI/2,onlyRenovated:false},
  {id:'power-106',name:'Power 106 FM',image:'power-106',pixels:[1536,704],
   p:[735,40],yaw:-Math.PI/2+.30,onlyRenovated:false},
  {id:'universal',name:'Universal Studios Hollywood',image:'universal',pixels:[1536,705],
   p:[392,-365],yaw:Math.PI/2+.30,onlyRenovated:false},
  {id:'cadillac',name:'Casa de Cadillac',image:'cadillac',pixels:[1536,640],
   // West of the Valley Cleaners window, clear of the frontage building.
   p:[cleaners.p[0]-46,cleaners.p[1]+7],yaw:venturaYaw,onlyRenovated:false,
   plantingP:venturaPoint([1175,508])},
  {id:'secession',name:'Valley secession campaign, 2002',image:'secession',pixels:[1536,640],
   p:[425,930],yaw:Math.PI/2,onlyRenovated:false,shared:true},
  {id:'gta-sherman-oaks',name:'Grand Theft Auto: Sherman Oaks',image:'gta-sherman-oaks',pixels:[1536,640],
   p:[550,-277],yaw:-Math.PI/2,onlyRenovated:false,shared:true}
].map(s=>Object.freeze(s)));

export const billboardVisible=(site,renovated,modern=false)=>
  (!modern||site.shared===true)&&(!site.onlyRenovated||renovated);

export function billboardObstacle(x,z,renovated,modern=false){
  for(const site of billboardSites){
    if(!billboardVisible(site,renovated,modern))continue;
    const dx=(x-site.p[0])*GRID_METRES,dz=(z-site.p[1])*GRID_METRES;
    const c=Math.cos(site.yaw),s=Math.sin(site.yaw);
    const u=c*dx-s*dz,v=s*dx+c*dz;
    for(const a of [-4.35,4.35]){
      if((u-a)**2+(v+.70)**2<.28**2)return true;
    }
  }
  return false;
}

export function buildBillboards(scene,world,{sharedParent=scene}={}){
  const collection=new T.Group();
  collection.name='Roadside billboard collection';
  scene.add(collection);
  // These two requested signs belong to the neighborhood, so changing the
  // Galleria's architecture cannot hide them with the enclosed-mall group.
  const sharedCollection=new T.Group();
  sharedCollection.name='Shared roadside billboard collection';
  sharedParent.add(sharedCollection);
  const steel=new T.MeshStandardMaterial({color:0x69716e,metalness:.72,roughness:.52});
  const dark=new T.MeshStandardMaterial({color:0x292d2f,metalness:.38,roughness:.71});
  const painted=new T.MeshStandardMaterial({color:0x9a9b95,metalness:.34,roughness:.73});
  const foot=new T.MeshStandardMaterial({color:0x99968b,roughness:1});
  const lampGlass=new T.MeshBasicMaterial({color:0xffe1aa});
  const boardShape=new T.BoxGeometry(FRAME_WIDTH,FRAME_HEIGHT,.28);
  const topRailShape=new T.BoxGeometry(FRAME_WIDTH+.16,.10,.35);
  const sideRailShape=new T.BoxGeometry(.12,FRAME_HEIGHT+.14,.35);
  const postShape=new T.CylinderGeometry(.16,.19,9.6,9);
  const footingShape=new T.BoxGeometry(.66,.35,.66);
  const crossShape=new T.BoxGeometry(9.1,.11,.12);
  const lampShape=new T.BoxGeometry(.5,.16,.36);
  const loader=new T.TextureLoader();
  const gate=[];
  const steelBeam=(parent,a,b,r,mat=steel)=>{
    const direction=new T.Vector3().subVectors(b,a),length=direction.length();
    const geom=new T.CylinderGeometry(r,r,length,7);
    const mesh=new T.Mesh(geom,mat);
    mesh.position.copy(a).add(b).multiplyScalar(.5);
    mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),direction.normalize());
    parent.add(mesh);
    return mesh;
  };
  const element=(parent,geo,mat,x,y,z)=>{
    const mesh=new T.Mesh(geo,mat);
    mesh.position.set(x,y,z);
    mesh.castShadow=true;mesh.receiveShadow=true;
    parent.add(mesh);return mesh;
  };
  for(const site of billboardSites){
    const unit=new T.Group();
    unit.name='Billboard: '+site.name;
    const [x,z]=world(site.p);
    unit.position.set(x,0,z);
    unit.rotation.y=site.yaw;
    (site.shared?sharedCollection:collection).add(unit);
    if(site.onlyRenovated)gate.push(unit);

    for(const u of [-4.35,4.35]){
      element(unit,footingShape,foot,u,.19,-.7);
      element(unit,postShape,steel,u,4.8,-.7);
      // The offset rear triangular struts leave the street-facing side clear.
      steelBeam(unit,new T.Vector3(u,.65,-1.75),new T.Vector3(u,6.15,-.67),.095);
    }
    element(unit,crossShape,steel,0,6.3,-.63);
    element(unit,crossShape,steel,0,9.5,-.63);
    element(unit,boardShape,dark,0,FACE_Y,0);
    element(unit,topRailShape,painted,0,FACE_Y+FRAME_HEIGHT/2,0);
    element(unit,topRailShape,painted,0,FACE_Y-FRAME_HEIGHT/2,0);
    for(const u of [-FRAME_WIDTH/2,FRAME_WIDTH/2])
      element(unit,sideRailShape,painted,u,FACE_Y,0);

    // Fit each supplied picture inside the same 14 m frame without cropping
    // or altering its original aspect ratio.
    const [px,py]=site.pixels,faceHeight=FACE_WIDTH*py/px;
    const geometry=new T.PlaneGeometry(FACE_WIDTH,faceHeight);
    const source=globalThis.__galleriaBillboardImages?.[site.image]||
      './billboard-images/'+site.image+'.webp';
    const texture=loader.load(source,
      ()=>window.dispatchEvent(new Event('galleria:billboard-texture')),
      undefined,()=>console.warn('Could not load billboard artwork:',site.image));
    texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8;
    const picture=new T.Mesh(geometry,new T.MeshBasicMaterial({
      map:texture,color:0xffffff,toneMapped:false,side:T.FrontSide
    }));
    picture.name=site.name+' artwork';
    picture.position.set(0,FACE_Y,.156);
    picture.castShadow=false;picture.receiveShadow=false;unit.add(picture);

    // Under-rim fixtures suggest old floodlights without expensive scene lights.
    for(const u of [-4.6,0,4.6]){
      element(unit,lampShape,steel,u,FACE_Y-FRAME_HEIGHT/2-.24,.33);
      const globe=element(unit,lampShape,lampGlass,u,FACE_Y-FRAME_HEIGHT/2-.31,.50);
      globe.scale.set(.65,.25,.46);globe.castShadow=false;
    }
  }
  function setFinish(photo){for(const unit of gate)unit.visible=photo;}
  setFinish(false);
  return {root:collection,sharedRoot:sharedCollection,setFinish,sites:billboardSites};
}
