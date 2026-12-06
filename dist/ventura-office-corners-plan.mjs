// The five-story 15300 Ventura and thirteen-story 15233 Ventura office buildings
// date to the 1960s. Both survive the redevelopment of the mall across the street.
// SurveyLA, Valley Center Freeway Building (2019); USGS/CSMIP, OSMS 87-05.
const inset=([w,n,e,s],d)=>[w+d,n+d,e-d,s-d];
const contains=([w,n,e,s],x,z,r)=>x>=w-r&&x<=e+r&&z>=n-r&&z<=s+r;
export const valleyWings=[[296,636,372,703],[381,654,448,724]];
export const valleyLink=[372,680,381,703];
export const valleyOutline=[[296,636],[372,636],[372,680],[381,680],[381,654],[448,654],
 [448,724],[381,724],[381,703],[296,703]];
export const unionBounds=[583,382,709,467];
export const valleyPalms=[[447,645,11.1],[438,640,12.7]];
const roofHeights={valley:18.5,'valley-garage':11.8,union:42.9};
export const cornerOfficeRoofHeight=id=>roofHeights[id];

// The garage turns a rounded corner onto Sepulveda. The front screen follows
// this same arc in the model, map and both vehicle collision systems.
const arc=Array.from({length:9},(_,i)=>{
 const a=-Math.PI/2+i*Math.PI/16;
 return [431+15*Math.cos(a),750+15*Math.sin(a)];
});
export const valleyGarageOutline=[[337,735],...arc,[446,765],[413,795],[337,795]];
export const valleyLobbyBounds=valleyWings.map(b=>inset(b,5.6));
export const unionLobbyBounds=inset(unionBounds,8.2);
export function officePiers(bounds,nx,nz,insetBy=0){
 const [w,n,e,s]=inset(bounds,insetBy),result=[];
 for(let i=0;i<=nx;i++)for(const z of [n,s])result.push([w+(e-w)*i/nx,z]);
 for(let i=1;i<nz;i++)for(const x of [w,e])result.push([x,n+(s-n)*i/nz]);
 return result;
}
export const valleyPiers=valleyWings.flatMap(b=>officePiers(b,3,3,2.3));
export const unionPiers=officePiers(unionBounds,4,2,1.15);
const valleyGround=[...valleyLobbyBounds,valleyLink];
export function cornerOfficeGroundBlocked(id,x,z,margin=0){
 // Garage and other district footprints use the normal closed-outline path.
 if(id==='union')return contains(unionLobbyBounds,x,z,margin)||
  unionPiers.some(([px,pz])=>Math.abs(x-px)<1.35+margin&&Math.abs(z-pz)<1.35+margin);
 if(id==='valley')return valleyGround.some(b=>contains(b,x,z,margin))||
  valleyPiers.some(([px,pz])=>Math.abs(x-px)<.95+margin&&Math.abs(z-pz)<.95+margin)||
  valleyPalms.some(([px,pz])=>Math.hypot(x-px,z-pz)<1.05+margin);
}
