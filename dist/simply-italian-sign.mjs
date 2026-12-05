// Hand-lettered neon, drawn into the existing shared storefront atlas.
// The reference has red block letters on a white ribbed board, crossed by a
// single-stroke cursive word. No font download, extra texture or light is used.
export function paintSimplyItalian(g,w){
 const h=128;
 g.fillStyle='#fdfdfb';g.fillRect(0,0,w,h);
 for(const y of[20,39,58,77,96,115]){
  g.strokeStyle='#d8d9d6';g.lineWidth=.75;g.beginPath();g.moveTo(13,y);g.lineTo(w-13,y);g.stroke();
  g.strokeStyle='#ffffff';g.beginPath();g.moveTo(13,y+1);g.lineTo(w-13,y+1);g.stroke();
 }
 g.strokeStyle='#a5a49d';g.lineWidth=1.2;g.strokeRect(4,4,w-8,h-8);
 g.strokeStyle='#a43b35';g.lineWidth=1.2;g.beginPath();g.moveTo(10,119);g.lineTo(w-10,119);g.stroke();
 g.save();g.translate(w/2,64);
 g.font='900 100px Arial, Helvetica, sans-serif';g.textAlign='center';g.textBaseline='alphabetic';
 const metrics=g.measureText('ITALIAN'),ascent=metrics.actualBoundingBoxAscent||73,descent=metrics.actualBoundingBoxDescent||0;
 const fit=Math.min(w*.73/Math.max(1,metrics.width),79/(ascent+descent));
 g.scale(fit,fit);g.fillStyle='#ae171c';g.fillText('ITALIAN',.7,(ascent-descent)/2+1.2);
 g.fillStyle='#c72229';g.fillText('ITALIAN',0,(ascent-descent)/2);g.restore();

 // One continuous cursive tube spells s-i-m-p-l-y. The i dot is a short
 // separate tube. A gentle rising baseline follows the photographed sign.
 g.save();g.translate(w/2,64);g.rotate(-.075);g.scale(w*.71/250,.84);g.translate(-125,-50);
 g.lineCap='round';g.lineJoin='round';g.beginPath();
 g.moveTo(0,66);g.bezierCurveTo(17,63,24,45,29,36);
 g.bezierCurveTo(38,18,46,25,37,37);g.bezierCurveTo(32,44,25,46,27,50);
 g.bezierCurveTo(29,54,45,49,42,59);g.bezierCurveTo(39,72,19,76,16,67);
 g.bezierCurveTo(15,61,34,62,52,55);
 g.bezierCurveTo(59,49,65,36,67,35);g.bezierCurveTo(70,35,66,43,63,50);
 g.bezierCurveTo(57,64,61,67,68,62);g.bezierCurveTo(74,58,78,49,82,40);
 g.bezierCurveTo(79,46,76,56,73,64);g.bezierCurveTo(77,52,86,35,92,38);
 g.bezierCurveTo(98,40,83,63,90,64);g.bezierCurveTo(97,66,103,37,111,37);
 g.bezierCurveTo(120,38,100,65,108,64);g.bezierCurveTo(114,65,120,58,124,52);
 g.bezierCurveTo(132,42,139,29,139,31);g.lineTo(124,85);
 g.bezierCurveTo(118,99,110,92,117,82);g.bezierCurveTo(128,67,136,44,146,40);
 g.bezierCurveTo(159,34,159,49,149,58);g.bezierCurveTo(144,63,136,66,137,58);
 g.bezierCurveTo(140,64,151,62,162,54);
 g.bezierCurveTo(175,36,182,10,185,7);g.bezierCurveTo(200,-2,192,31,174,50);
 g.bezierCurveTo(168,60,170,70,180,64);g.bezierCurveTo(186,60,191,53,195,47);
 g.bezierCurveTo(201,34,209,35,205,43);g.bezierCurveTo(196,62,198,69,209,62);
 g.bezierCurveTo(220,53,222,40,225,37);g.bezierCurveTo(222,50,209,78,201,88);
 g.bezierCurveTo(192,100,184,93,193,83);g.bezierCurveTo(209,72,238,64,250,58);
 g.moveTo(73,24);g.lineTo(75,20);
 for(const [width,blur,alpha,color]of[[5.8,12,.22,'#ff3598'],[3.2,6,.62,'#ff4baf'],[1.7,2.4,1,'#ff83c8'],[.58,0,1,'#fff1fc']]){
  g.lineWidth=width;g.shadowColor='#ff329b';g.shadowBlur=blur;g.globalAlpha=alpha;g.strokeStyle=color;g.stroke();
 }
 g.restore();
}
