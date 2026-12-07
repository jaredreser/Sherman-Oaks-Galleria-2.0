import * as T from './vendor/three.module.min.js';

// The same print goes on the pocket cassette and the larger inspectable keepsake.
export function drawRoofTape(g,width,height,side){
 const reverse=side==='B',shell='#282d2c',edge='#525953',paper='#e7dfbd',ink='#273234';
 g.save();
 const w=Math.min(width,height*1.62),h=w/1.62;
 g.translate((width-w)/2,(height-h)/2);g.scale(w/324,h/200);
 function plate(x,y,w,h,r,color){
  g.fillStyle=color;g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.quadraticCurveTo(x+w,y,x+w,y+r);
  g.lineTo(x+w,y+h-r);g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);g.lineTo(x+r,y+h);
  g.quadraticCurveTo(x,y+h,x,y+h-r);g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.fill();
 }
 function disc(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
 function band(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function write(words,x,y,font,c){g.fillStyle=c;g.font=font;g.textAlign='left';g.fillText(words,x,y)}
 plate(0,0,324,200,10,edge);plate(2,3,320,195,9,shell);plate(13,10,298,137,8,'#101d20');plate(15,11,294,133,7,paper);
 band(21,18,282,30,reverse?'#934b46':'#397a77');
 write(side,27,41,'bold 23px sans-serif','#fbecce');
 write('C-60',252,40,'bold 17px sans-serif','#fbecce');
 for(const [i,c] of ['#c75b47','#d49648','#688f83'].entries())band(21,50+3*i,282,3,c);
 plate(27,67,270,51,13,'#59605a');plate(30,70,264,45,12,'#322d2a');
 // The dark brown tape winds at opposite ends on each side of the cassette.
 band(125,77,74,31,'#aaaca1');band(127,91,70,3,'#6a7470');
 for(const [i,x] of [65,259].entries()){
  disc(x,93,20,reverse===(i===1)?'#75533e':'#9a6c49');disc(x,93,13,'#e2dac1');disc(x,93,8,ink);
  for(let j=0;j<6;j++){const a=j*Math.PI/3;disc(x+8*Math.cos(a),93+8*Math.sin(a),2.3,'#e2dac1')}
 }
 write(reverse?'The Signal':'After Hours',60,41,'italic bold 23px serif','#fff2d1');
 write('GALLERIA  /  8.16.86',30,135,'10px monospace','#37524e');
 write('NORMAL BIAS',237,135,'8px sans-serif','#464f48');
 g.beginPath();g.moveTo(38,196);g.lineTo(56,157);g.lineTo(268,157);g.lineTo(286,196);g.closePath();g.fillStyle=edge;g.fill();
 g.beginPath();g.moveTo(42,196);g.lineTo(58,160);g.lineTo(265,160);g.lineTo(282,196);g.closePath();g.fillStyle=shell;g.fill();
 for(const x of [70,118,207,254])disc(x,186,x===118||x===207?4:6,'#121918');
 for(const [x,y] of [[8,9],[315,9],[10,185],[314,185],[162,151]]){
  disc(x,y,2.8,'#aaa68d');g.strokeStyle='#4e5851';g.lineWidth=.85;g.beginPath();g.moveTo(x-1.4,y+1.2);g.lineTo(x+1.4,y-1.2);g.stroke();
 }
 g.restore();
}

// Local +Z faces the visitor. Both the cabinet and pocket contents share one
// small painted sheet so the entire keepsake is batched with a single material.
export function buildRoofKeepsake({add,at,material},origin,yaw=0,floorHeight=0){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;
 const g=canvas.getContext('2d'),ink='#262c31',paper='#f6e3b8',wine='#773b3a';
 const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
 function line(x,y,xx,yy,color,width=1){
  g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(xx,yy);g.stroke();
 }
 function circle(x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill()}
 function type(text,x,y,font,color,align='left'){
  g.font=font;g.textAlign=align;g.fillStyle=color;g.fillText(text,x,y);
 }
 // The inside cover holds a ruled, hand-lettered J-card behind leather corners.
 rect(0,0,512,256,'#302a2b');rect(0,0,250,112,wine);rect(6,6,238,100,'#58343a');
 g.strokeStyle='#da985d';g.setLineDash([3,3]);g.strokeRect(4,4,242,104);g.setLineDash([]);
 rect(18,11,213,86,paper);rect(20,12,5,84,'#e26b51');rect(26,12,4,84,'#daae55');rect(31,12,4,84,'#498685');
 type('SIDE A',43,38,'bold 10px sans-serif','#9b4c3e');type('After Hours',88,39,'italic 19px serif',ink);line(41,46,216,46,'#9fa9a0');
 type('SIDE B',43,68,'bold 10px sans-serif','#9b4c3e');type('The Signal',88,70,'italic 20px serif',ink);line(41,76,216,76,'#9fa9a0');
 type('8 / 16 / 86',222,91,'italic 12px serif','#485c60','right');
 // Fit the native 1.62:1 cassette face into its atlas cell. The prop restores that aspect.
 g.save();g.translate(256,0);g.scale(252/324,117/200);drawRoofTape(g,324,200,'A');g.restore();
 // The roof-service cabinet front and a brass arcade token.
 rect(0,119,246,106,'#82918b');rect(4,123,238,98,'#9eaaa0');rect(12,129,222,84,'#74877e');rect(14,131,218,80,'#9da99e');
 for(let i=0;i<5;i++){rect(28,143+i*10,118,3,'#56665e');rect(28,142+i*10,118,1,'#c8cdba')}
 rect(174,139,43,24,'#46594f');type('AHU 03',195,154,'bold 9px sans-serif','#e5dfba','center');
 rect(206,175,6,21,'#677168');rect(205,175,3,17,'#dfd9bd');
 const coinX=300,coinY=168;
 circle(coinX,coinY,44,'#ba8133');circle(coinX,coinY,42,'#ffe09a');circle(coinX,coinY,38,'#be873b');
 for(let i=0;i<36;i++){const a=i*Math.PI/18;circle(coinX+35*Math.cos(a),coinY+35*Math.sin(a),1.1,'#ffdf94')}
 type('TIME-OUT',coinX,163,'bold 12px sans-serif','#64421f','center');
 type('1',coinX,188,'bold 29px serif','#ffe3a0','center');type('PLAY',coinX,198,'bold 8px sans-serif','#654822','center');
 const solid={metal:'#a6afa4',lip:'#cad0bb',rubber:'#333634',oxblood:wine,brass:'#cc9d55',pencil:'#edb34d',wood:'#c19468'};
 const swatches={};
 for(const [i,[key,color]] of Object.entries(solid).entries()){
  const x=i*18;rect(x,233,15,15,color);swatches[key]=[x+3,236,8,8];
 }
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
 const mat=material('Rooftop mixtape and cabinet',0xffffff,{map:texture,roughness:.77,emissive:0xffffff,emissiveMap:texture,emissiveIntensity:.1});
 const anchor=at(origin,floorHeight),turn=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw);
 function paint(geo,[x,y,w,h]){
  const uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(x+.5+(w-1)*uv.getX(i))/512,1-(y+.5+(h-1)*(1-uv.getY(i)))/256);
 }
 function part(geometry,area,x,y,z,scale,rx=0,ry=0,rz=0){
  paint(geometry,area);
  const pos=new T.Vector3(x,y,z).applyQuaternion(turn).add(anchor);
  const rotation=turn.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')));
  add(geometry,mat,pos,rotation,new T.Vector3(...scale));geometry.dispose();
 }
 const box=(x,y,z,w,h,d,color,rx=0,ry=0,rz=0)=>part(new T.BoxGeometry(),swatches[color],x,y,z,[w,h,d],rx,ry,rz);
 const print=(area,x,y,z,w,h,rx=0,ry=0)=>part(new T.PlaneGeometry(),area,x,y,z,[w,h,1],rx,ry);
 box(0,.045,0,.64,.09,.36,'rubber');
 box(0,.437,0,.72,.76,.41,'metal');box(0,.83,0,.77,.032,.45,'lip');
 print([0,119,246,106],0,.45,.206,.66,.62);
 box(-.025,.861,.018,.40,.029,.23,'oxblood');
 box(-.025,.878,.018,.386,.008,.215,'rubber');
 const tilt=-.26;
 box(-.025,.963,-.103,.40,.197,.028,'oxblood',tilt);
 print([0,0,250,112],-.025,.967,-.088,.389,.183,tilt);
 for(const x of [-.19,.14])box(x,.875,-.078,.038,.02,.025,'brass');
 box(-.065,.893,.020,.209,.020,.130,'rubber',0,-.08);
 print([256,0,252,117],-.065,.904,.020,.207,.128,-Math.PI/2,-.08);
 part(new T.CylinderGeometry(1,1,1,20),swatches.brass,.110,.886,.039,[.031,.007,.031]);
 part(new T.CircleGeometry(1,20),[256,124,88,88],.110,.890,.039,[.030,.030,1],-Math.PI/2);
 const pencil=(geometry,swatch,x,z,r,length)=>part(geometry,swatches[swatch],x,.852,z,[r,length,r],0,-.33,-Math.PI/2);
 pencil(new T.CylinderGeometry(1,1,1,6),'pencil',.252,.103,.006,.129);
 pencil(new T.CylinderGeometry(0,1,1,6),'wood',.320,.126,.006,.015);
 pencil(new T.CylinderGeometry(0,1,1,6),'rubber',.327,.129,.0024,.006);
 pencil(new T.CylinderGeometry(1,1,1,6),'brass',.186,.080,.0065,.010);
 pencil(new T.CylinderGeometry(1,1,1,6),'oxblood',.178,.077,.006,.009);
}
