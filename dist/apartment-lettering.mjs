import * as T from './vendor/three.module.min.js';
import {apartmentLetteringTraces} from './apartment-lettering-traces.mjs';

// Tiny attached letter meshes avoid adding texture atlases or runtime fonts.
// Width is physical metres; heading follows a normal PlaneGeometry yaw.
export function addApartmentLettering({add,at},text,p,y,width,material,heading=0){
 const trace=apartmentLetteringTraces[text];
 if(!trace)throw new RangeError('Unknown apartment label: '+text);
 const path=new T.ShapePath();
 for(const [command,...v] of trace.commands){
  if(command==='M')path.moveTo(...v);
  else if(command==='L')path.lineTo(...v);
  else if(command==='Q')path.quadraticCurveTo(...v);
  else if(command==='C')path.bezierCurveTo(...v);
  else path.currentPath.closePath();
 }
 const [left,bottom,right,top]=trace.box,scale=width/(right-left);
 const geometry=new T.ShapeGeometry(path.toShapes(),6);
 geometry.translate(-(left+right)/2,-(bottom+top)/2,0);
 geometry.scale(scale,scale,scale);
 geometry.name='Apartment lettering: '+text;
 add(geometry,material,at(p,y),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),heading));
 geometry.dispose();
 return {text,width,height:(top-bottom)*scale};
}
