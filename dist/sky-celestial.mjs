// Distant celestial detail is shaded in the existing sky pass. The lunar disc
// is deliberately a little larger than life so its landscape reads from the
// pavement, while clouds can still pass in front of it in the sky shader.
export const celestialShader=/* glsl */`
float moonHash(vec2 p){
 return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);
}
float moonNoise(vec2 p){
 vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(moonHash(i),moonHash(i+vec2(1.,0.)),u.x),
            mix(moonHash(i+vec2(0.,1.)),moonHash(i+1.),u.x),u.y);
}
float moonBasin(vec2 p,vec2 center,vec2 extent,float turn,float coast){
 vec2 q=p-center;
 float c=cos(turn),s=sin(turn);
 q=mat2(c,-s,s,c)*q;
 return 1.-smoothstep(.68,1.03,length(q/extent)+coast);
}
float moonCrater(vec2 p,vec2 center,float radius){
 vec2 q=(p-center)/radius;
 float r=length(q);
 float wall=exp(-pow((r-.82)*9.,2.));
 float floor=1.-smoothstep(.48,.77,r);
 // The lit upper-right rim and darker floor give the same light direction
 // to every crater, rather than drawing flat circles over the surface.
 return wall*(.06+.12*dot(normalize(q+vec2(.0001)),vec2(-.77,.64)))-floor*.11;
}
vec3 nightCelestials(vec3 sky,vec3 d,vec3 lightDir){
 float aboveHorizon=smoothstep(.025,.15,d.y);
 float facing=dot(d,lightDir);
 float moonDistance=max(0.,2.-2.*facing);
 float halo=exp(-moonDistance/.0064)*.016+exp(-moonDistance/.00135)*.035;
 sky+=vec3(.60,.72,.94)*halo*aboveHorizon;

 // Sparse pinpoint stars. A spherical grid avoids a visible seam through the
 // zenith; their size, colour and brightness stay stable as the player moves.
 vec2 starGrid=vec2(atan(d.z,d.x)*.159154943,asin(clamp(d.y,-1.,1.))*.318309886)*vec2(640.,320.);
 vec2 starCell=floor(starGrid),starLocal=fract(starGrid);
 float starSeed=moonHash(starCell+vec2(51.7,113.9));
 vec2 starCenter=vec2(moonHash(starCell+7.3),moonHash(starCell+29.8))*.60+.20;
 float starRadius=mix(.055,.12,moonHash(starCell+73.1));
 float star=(1.-smoothstep(starRadius*.18,starRadius,length(starLocal-starCenter)))*step(.995,starSeed);
 float starLight=mix(.23,.73,moonHash(starCell+17.2));
 sky+=mix(vec3(.66,.78,1.),vec3(1.,.91,.76),moonHash(starCell+81.3))*star*starLight*aboveHorizon*(1.-min(1.,halo*8.));

 // Only pixels close to the moon evaluate its small landscape shader.
 if(facing>.99962&&aboveHorizon>0.){
  vec3 right=normalize(cross(vec3(0.,1.,0.),lightDir));
  vec3 up=normalize(cross(lightDir,right));
  vec2 p=vec2(dot(d,right),dot(d,up))/.022;
  float r2=dot(p,p);
  if(r2<1.015){
   float edge=1.-smoothstep(.982,1.007,sqrt(r2));
   float z=sqrt(max(0.,1.-r2));
   vec3 normal=vec3(p,z);
   float coast=(moonNoise(p*10.7+4.2)-.5)*.21;
   float mare=0.;
   mare=max(mare,moonBasin(p,vec2(-.39,.19),vec2(.42,.58),-.28,coast));
   mare=max(mare,moonBasin(p,vec2(-.02,.34),vec2(.36,.29),.24,coast));
   mare=max(mare,moonBasin(p,vec2(.30,.23),vec2(.26,.30),-.18,coast));
   mare=max(mare,moonBasin(p,vec2(.48,-.04),vec2(.23,.26),.34,coast));
   mare=max(mare,moonBasin(p,vec2(-.26,-.30),vec2(.32,.23),-.36,coast));
   float stone=(moonNoise(p*23.7)*.52+moonNoise(p*51.3)*.30+moonNoise(p*113.1)*.18-.5)*.16;
   float crater=0.;
   crater+=moonCrater(p,vec2(.17,-.52),.112);
   crater+=moonCrater(p,vec2(-.19,-.63),.084);
   crater+=moonCrater(p,vec2(.41,-.41),.072);
   crater+=moonCrater(p,vec2(-.50,-.31),.074);
   crater+=moonCrater(p,vec2(-.62,.46),.058);
   crater+=moonCrater(p,vec2(.10,.64),.059);
   crater+=moonCrater(p,vec2(.58,.34),.064);
   crater+=moonCrater(p,vec2(-.06,.03),.052);
   crater+=moonCrater(p,vec2(-.39,.64),.049);
   crater+=moonCrater(p,vec2(.28,-.73),.047);
   float rays=pow(max(0.,sin(atan(p.y+.52,p.x-.17)*13.+moonNoise(p*17.)*.7)),11.);
   rays*=exp(-length(p-vec2(.17,-.52))*4.7)*.045;
   float albedo=.83-mare*.24+stone+crater+rays;
   float incident=dot(normal,normalize(vec3(-.28,.20,.94)));
   float light=.10+.90*pow(max(0.,incident),.48);
   vec3 moon=vec3(.99,.98,.91)*albedo*light;
   // A thin, pale limb softens the silhouette without washing away the maria.
   moon+=vec3(.51,.60,.72)*pow(1.-z,4.)*.027;
   sky=mix(sky,moon,edge*aboveHorizon);
  }
 }
 return sky;
}
`;
