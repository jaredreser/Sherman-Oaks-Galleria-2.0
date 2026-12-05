// The raised viewpoint is fixed to the basket, not the driver's look direction.
// Model rotation matches motorcars.mjs: YXZ with x=pitch and y=-heading.
// Return an offset in metres so the controller can keep the player on the road.
export function ladderCameraPose(car,lookYaw=0,lookPitch=car.camera.pitch){
 const [u,h,v]=car.camera.eye,cp=Math.cos(car.pitch||0),sp=Math.sin(car.pitch||0);
 const cy=Math.cos(car.yaw),sy=Math.sin(car.yaw),pz=h*sp+v*cp;
 return {
  offset:[u*cy-pz*sy,h*cp-v*sp,u*sy+pz*cy],
  pitch:lookPitch,yaw:-(car.yaw+lookYaw)
 };
}
