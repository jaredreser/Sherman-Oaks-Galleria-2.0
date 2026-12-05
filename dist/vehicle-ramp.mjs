import * as T from './vendor/three.module.min.js';
import {metalwork} from './movie-vehicles.mjs';
import {vehicleRamp,vehicleRampSpec} from './vehicle-ramp-plan.mjs';

// One merged, texture-free model is reused after every deployment. The deck's
// low edge is exactly at ground level and every structural panel follows the
// same linear surface used by walking and vehicle physics.
export function createRampModel(scene,state=vehicleRamp){
 const root=new T.Group();root.name='A-Team field ramp';root.visible=false;
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:.52});
 const b=metalwork(material),{width,length,height}=vehicleRampSpec,w=width/2;
 const h=along=>height*along/length;
 const deck=(start,end,left,right,color,lift=0)=>b.quad(
  [left,h(start)+lift,-start],[right,h(start)+lift,-start],
  [right,h(end)+lift,-end],[left,h(end)+lift,-end],color);
 // Broad metal sheets, a closed underframe, and visible triangular bracing.
 for(let panel=0;panel<6;panel++)deck(panel*length/6,(panel+1)*length/6,-w,w,panel%2?0x7f8990:0x929ba1);
 b.tri([-w,0,0],[-w,height,-length],[-w,0,-length],0x343e46);
 b.tri([w,0,0],[w,0,-length],[w,height,-length],0x343e46);
 b.quad([-w,0,-length],[-w,height,-length],[w,height,-length],[w,0,-length],0x48535c);
 b.quad([-w,0,0],[-w,0,-length],[w,0,-length],[w,0,0],0x30393f);
 for(const side of [-1,1]){
  const x=side*(w+.025);
  for(let bay=0;bay<3;bay++){
   const start=bay*3+.3,end=(bay+1)*3-.13;
   b.rod([x,.035,-start],[x,h(end)-.05,-end],.035,0xb3b9bc,5);
   b.rod([x,.035,-end],[x,h(end)-.05,-end],.035,0x9ca7ac,5);
  }
  // Flush edge markings are visible from a driver's seat, with no raised lip.
  for(let stripe=0;stripe<18;stripe++)deck(stripe*.5,(stripe+1)*.5,
   side<0?-w+.07:w-.25,side<0?-w+.25:w-.07,stripe%2?0x252c30:0xe7b747,.003);
 }
 for(let seam=1;seam<12;seam++)deck(seam*.75-.018,seam*.75+.018,-w+.32,w-.32,0x566169,.003);
 b.rod([-w+.1,.12,-length-.015],[w-.1,height-.12,-length-.015],.045,0xabb4ba,5);
 b.rod([w-.1,.12,-length-.015],[-w+.1,height-.12,-length-.015],.045,0xabb4ba,5);
 b.finish(root);
 root.userData.rampSpecification={length,width,height};
 root.userData.temporaryVehicleRamp=true;
 scene?.add(root);
 let lastRevision=-1,disposed=false;
 function sync(){
  if(disposed||lastRevision===state.revision)return root;
  lastRevision=state.revision;
  const ramp=state.current;
  root.visible=!!ramp;
  if(ramp){
   root.position.set((ramp.x-150)*vehicleRampSpec.scale,ramp.y,(ramp.z-195)*vehicleRampSpec.scale);
   root.rotation.set(0,-ramp.yaw,0);
   root.updateMatrixWorld(true);
  }
  return root;
 }
 function dispose(){
  if(disposed)return;
  disposed=true;root.removeFromParent();
  root.traverse(child=>{if(child.isMesh)child.geometry.dispose()});
  material.dispose();
 }
 sync();
 return {root,sync,dispose};
}
