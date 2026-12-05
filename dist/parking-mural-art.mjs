// Reusable painted garage artwork, reconstructed from the supplied film stills.
// One opaque atlas is shared by every wall placement. Logical design coordinates
// compensate for each panel's display aspect, keeping the lettering and leaves
// proportionate even though both regions occupy square texture cells.
export const parkingPaint=Object.freeze({
 white:'#e9eee1',mint:'#c8d9bc',light:'#adc79a',sage:'#6f9b6f',
 green:'#2d664c',forest:'#204638',silhouette:'#204638',logoGround:'#87ab7c',leaf:'#4c8158'
});

export const parkingAtlasRegions=Object.freeze({
 logo:Object.freeze({x:0,y:0,w:512,h:512,aspect:1.5}),
 botanical:Object.freeze({x:512,y:0,w:512,h:512,aspect:2.8})
});

function paintLogo(g,w,h){
 const p=parkingPaint;
 g.fillStyle=p.logoGround;g.fillRect(0,0,w,h);
 // The reference uses broad, curved paint bands around the stacked wordmark.
 g.fillStyle=p.light;g.beginPath();g.moveTo(0,285);
 g.bezierCurveTo(w*.27,415,w*.48,479,w,330);
 g.lineTo(w,h);g.lineTo(0,h);g.closePath();g.fill();
 g.fillStyle=p.sage;g.beginPath();g.moveTo(0,344);
 g.bezierCurveTo(w*.30,462,w*.55,515,w,381);
 g.lineTo(w,h);g.lineTo(0,h);g.closePath();g.fill();
 g.fillStyle=p.green;g.beginPath();g.moveTo(0,412);
 g.bezierCurveTo(w*.32,510,w*.64,526,w,437);
 g.lineTo(w,h);g.lineTo(0,h);g.closePath();g.fill();
 // A wide, heavy sans face follows the painted original, without a border,
 // shadow, glowing edge, or extra wording that was not present in the image.
 g.textBaseline='middle';g.textAlign='center';
 g.font='900 134px Arial, Helvetica, sans-serif';
 for(const [y,color] of [[72,p.white],[180,p.mint],[288,p.leaf],[396,p.forest]]){
  g.fillStyle=color;g.fillText('GALLERIA',w*.5,y,w*.91);
 }
}

function paintBotanical(g,w,h){
 const p=parkingPaint;
 g.fillStyle=p.white;g.fillRect(0,0,w,h);
 // Soft green fields echo the wall paint rather than a separate framed poster.
 g.fillStyle=p.mint;g.beginPath();g.moveTo(0,h*.77);
 g.bezierCurveTo(w*.27,h*.53,w*.55,h*.96,w,h*.61);
 g.lineTo(w,h);g.lineTo(0,h);g.closePath();g.fill();
 g.fillStyle=p.light;g.beginPath();g.moveTo(0,h*.94);
 g.bezierCurveTo(w*.40,h*.72,w*.64,h*1.04,w,h*.83);
 g.lineTo(w,h);g.lineTo(0,h);g.closePath();g.fill();
 function leaf(x,y,length,angle,width,color){
  g.save();g.translate(x,y);g.rotate(angle);g.fillStyle=color;
  g.strokeStyle=color;g.lineWidth=5.5;g.lineCap='round';
  g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-4,-length*.29,5,-length*.54,0,-length*.88);g.stroke();
  g.beginPath();g.moveTo(0,-length*.28);
  g.bezierCurveTo(-width*.43,-length*.39,-width*.59,-length*.72,-width*.21,-length*.91);
  g.quadraticCurveTo(-width*.08,-length*.98,0,-length);
  g.bezierCurveTo(width*.35,-length*.90,width*.62,-length*.60,width*.29,-length*.40);
  g.quadraticCurveTo(width*.13,-length*.30,0,-length*.28);g.fill();
  // A quiet vein makes the large paddle leaves legible without a busy texture.
  g.strokeStyle=p.sage;g.globalAlpha=.43;g.lineWidth=1.7;
  g.beginPath();g.moveTo(0,-length*.31);g.quadraticCurveTo(5,-length*.65,0,-length*.94);g.stroke();
  g.restore();
 }
 function bloom(x,y,length,lean,mirror=1){
  const tipX=x+lean,tipY=y-length;
  g.strokeStyle=p.green;g.lineWidth=6;g.lineCap='round';g.beginPath();
  g.moveTo(x,y);g.bezierCurveTo(x+lean*.20,y-length*.45,tipX,tipY+35,tipX,tipY);g.stroke();
  g.save();g.translate(tipX,tipY);g.scale(mirror,1);
  // Narrow horizontal bract and small upright blades suggest the birdlike
  // bloom while retaining the reference's monochrome green silhouette.
  g.fillStyle=p.forest;g.beginPath();g.moveTo(-16,7);g.lineTo(69,-8);
  g.quadraticCurveTo(38,20,-5,17);g.closePath();g.fill();
  g.fillStyle=p.green;g.beginPath();g.moveTo(12,5);g.lineTo(-16,-47);
  g.lineTo(20,-10);g.lineTo(22,-58);g.lineTo(34,-7);g.lineTo(46,-38);
  g.lineTo(44,5);g.closePath();g.fill();g.restore();
 }
 const base=h+10;
 // Separate clumps, varied in height and lean, leave white breathing room.
 for(const [x,scale,lean,mirror] of [[w*.07,.84,-.10,1],[w*.28,1,.04,1],[w*.50,.87,-.03,-1],[w*.72,1.03,.10,1],[w*.93,.92,-.13,-1]]){
  leaf(x,base,325*scale,-.43+lean,88*scale,p.green);
  leaf(x+8,base,403*scale,-.08+lean*.6,93*scale,p.forest);
  leaf(x+16,base,338*scale,.40+lean,84*scale,p.green);
  leaf(x-8,base,212*scale,-.87+lean,78*scale,p.forest);
  leaf(x+20,base,242*scale,.88+lean,88*scale,p.forest);
  bloom(x+11,base,340*scale,75*scale,mirror);
 }
 // Stems continue to the lower edge, with no planters or new obstacles.
}

export function createParkingMuralCanvas(){
 const c=document.createElement('canvas');c.width=1024;c.height=512;
 const g=c.getContext('2d');
 for(const [key,paint] of [['logo',paintLogo],['botanical',paintBotanical]]){
  const r=parkingAtlasRegions[key],w=r.h*r.aspect;
  g.save();g.translate(r.x,r.y);g.beginPath();g.rect(0,0,r.w,r.h);g.clip();
  g.scale(r.w/w,1);paint(g,w,r.h);g.restore();
 }
 // Very light deterministic grain reads as paint without baking the source
 // still's television noise, lighting cast, people, or vehicles into the art.
 for(let i=0;i<7600;i++){
  const x=(i*73+Math.floor(i/97)*19)%1024,y=(i*151+Math.floor(i/113)*31)%512;
  g.fillStyle=i%3?'rgba(255,255,239,.045)':'rgba(20,51,31,.035)';
  g.fillRect(x,y,1,1);
 }
 return c;
}
