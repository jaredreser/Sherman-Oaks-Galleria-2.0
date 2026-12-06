import * as T from './vendor/three.module.min.js';

// The three-leaf artwork and orange come from the third-floor history sign
// near Perry's Pizza. The new wordmark uses a lighter version of that green
// hue, as requested; the existing interior board retains its original palette.
export const galleriaBrandColors=Object.freeze({
 green:'#317c66',orange:'#ed863b',interiorGreen:'#174b3d',paper:'#fff2d4'
});

export function paintGalleriaHeritageMark(g,x,y,size){
 g.save();g.translate(x,y);g.scale(size/34,size/34);g.beginPath();
 // The shared diagonal stem forks into three nested, square-tipped leaves.
 g.moveTo(.3,7.35);g.bezierCurveTo(.3,5.47,1.22,3.69,2.8,2.28);g.lineTo(2.8,13);g.lineTo(13.95,13);
 g.bezierCurveTo(12.39,14.97,10.27,15.93,8.35,15.93);g.lineTo(2.8,15.93);g.lineTo(2.8,28.37);
 g.lineTo(17.48,13.69);g.lineTo(17.48,7.12);g.bezierCurveTo(17.48,5.23,18.58,3.47,20.4,2.1);
 g.lineTo(20.4,13);g.lineTo(31.03,13);g.bezierCurveTo(29.63,14.93,27.7,15.93,25.58,15.93);
 g.lineTo(19.28,15.93);g.lineTo(5.02,30.19);g.lineTo(17.48,30.19);g.lineTo(17.48,24.28);
 g.bezierCurveTo(17.48,22.39,18.58,20.63,20.4,19.26);g.lineTo(20.4,30.19);g.lineTo(31.03,30.19);
 g.bezierCurveTo(29.64,32.08,27.71,33.11,25.58,33.11);g.lineTo(.3,33.11);g.closePath();g.fill();
 for(const [lx,ly] of [[4.51,.14],[21.71,0],[21.71,17.19]]){
  g.save();g.translate(lx,ly);g.beginPath();g.moveTo(0,1.45);g.quadraticCurveTo(.7,.2,2.92,0);
  g.lineTo(2.92,8.48);g.lineTo(11.42,8.48);g.quadraticCurveTo(11.20,10.45,9.62,11.4);
  g.lineTo(0,11.4);g.closePath();g.fill();g.fillRect(4.47,0,2.77,7.02);g.fillRect(7.22,4.12,4.21,2.9);
  g.fillRect(8.73,0,2.70,2.77);g.restore();
 }
 g.restore();
}


export function buildGalleriaWestSign({canvasMap,add,at,wall,rise}){
 // Align the face to the actual third-floor western perimeter, between the
 // department stores. North-to-south reading order makes the front face west.
 const a=at(wall[0],0),b=at(wall[1],0);
 const direction=b.clone().sub(a).normalize();
 const normal=new T.Vector3(-direction.z,0,direction.x);
 const center=a.clone().lerp(b,.55),width=24,height=3.9,y=2*rise+2.50;
 // The wall is 0.16 m thick. The print lies just beyond its outer surface.
 center.addScaledVector(normal,.094);center.y=y;
 const angle=-Math.atan2(direction.z,direction.x);
 const map=canvasMap(2560,416,(g,w,h)=>{
  const scale=h/416;g.save();g.scale(scale,scale);
  g.fillStyle=galleriaBrandColors.orange;paintGalleriaHeritageMark(g,24,22,366);
  g.fillStyle=galleriaBrandColors.green;g.textAlign='left';g.textBaseline='alphabetic';
  g.font='bold 103px Arial, sans-serif';g.fillText('S H E R M A N   O A K S',449,141,2055);
  g.font='bold 239px Arial, sans-serif';g.fillText('G A L L E R I A',438,360,2092);
  g.restore();
 });
 map.name='Sherman Oaks Galleria west facade wordmark';
 const material=new T.MeshBasicMaterial({map,transparent:true,alphaTest:.08,
  side:T.FrontSide,depthWrite:false,toneMapped:false});
 material.name='Galleria west facade heritage sign';
 const geometry=new T.PlaneGeometry(width,height);
 add(geometry,material,center,new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),angle));
 geometry.dispose();
 return {map,material,center,normal,direction,width,height,y};
}
