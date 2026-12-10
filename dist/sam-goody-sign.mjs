// Jared's supplied storefront photograph: white brush-script lettering over a
// rose fascia with two pink neon rails. The tubes, glow and raised letter edges
// are painted once into the existing sign atlas; they need no lights or timers.
const scriptFace='"Court Script", Georgia, serif';

function polygon(g,points,color){
 g.fillStyle=color;g.beginPath();g.moveTo(...points[0]);
 for(const p of points.slice(1))g.lineTo(...p);
 g.closePath();g.fill();
}

function tube(g,w,y,bevel){
 g.save();g.lineCap='round';g.lineJoin='round';g.beginPath();
 g.moveTo(5,y+16);g.lineTo(bevel,y);g.lineTo(w-bevel,y);g.lineTo(w-5,y+16);
 for(const [width,blur,color]of[[13,13,'#ec28bc'],[7,8,'#ff39d7'],[3.5,3,'#ff9cf0'],[1.25,0,'#fff1ff']]){
  g.strokeStyle=color;g.lineWidth=width;g.shadowBlur=blur;g.shadowColor='#ff22d1';g.stroke();
 }
 g.restore();
}

export function paintSamGoody(g,w){
 const h=128,bevel=Math.min(45,w*.075);
 g.save();
 const fascia=g.createLinearGradient(0,0,0,h);
 fascia.addColorStop(0,'#60404c');fascia.addColorStop(.12,'#a05d70');
 fascia.addColorStop(.38,'#8c3d62');fascia.addColorStop(.70,'#9f4b6c');fascia.addColorStop(1,'#613b49');
 g.fillStyle=fascia;g.fillRect(0,0,w,h);
 // Faceted upper and lower ledges, with shorter diagonal returns at the ends.
 polygon(g,[[0,20],[bevel,5],[w-bevel,5],[w,20],[w-6,29],[w-bevel,15],[bevel,15],[6,29]],'#b47988');
 polygon(g,[[0,108],[bevel,118],[w-bevel,118],[w,108],[w,123],[w-bevel,128],[bevel,128],[0,123]],'#744251');
 polygon(g,[[0,27],[bevel,15],[bevel,109],[0,122]],'#9b6171');
 polygon(g,[[w-bevel,15],[w,27],[w,122],[w-bevel,109]],'#704353');
 for(const y of[35,85]){
  g.fillStyle='rgba(68,22,49,.30)';g.fillRect(bevel,y-8,w-2*bevel,23);
  g.fillStyle='rgba(255,165,206,.25)';g.fillRect(bevel,y+10,w-2*bevel,3);
  tube(g,w,y,bevel);
 }

 // Keep the photographed flowing wordmark's proportions on the longer merged
 // storefront. The bundled script face is redrawn by the usual font loader.
 g.font='112px '+scriptFace;g.textAlign='center';g.textBaseline='alphabetic';
 const label='Sam Goody',metrics=g.measureText(label);
 const ascent=metrics.actualBoundingBoxAscent||82,descent=metrics.actualBoundingBoxDescent||23;
 const fit=Math.min(w*.68/Math.max(1,metrics.width),99/(ascent+descent));
 g.translate(w/2,63);g.scale(fit,fit);
 const baseline=(ascent-descent)/2;
 g.lineJoin='round';g.shadowColor='rgba(59,20,45,.65)';g.shadowBlur=3;g.shadowOffsetY=3;
 g.fillStyle='#6c4459';g.fillText(label,3,baseline+7);
 g.shadowBlur=0;g.shadowOffsetY=0;
 g.fillStyle='#c5c4b6';g.fillText(label,1,baseline+4);
 g.strokeStyle='#fffdf3';g.lineWidth=1.3;g.strokeText(label,0,baseline);
 g.fillStyle='#fffef8';g.fillText(label,0,baseline);
 g.restore();
}
