// Original package illustration for the electronics endcap and the close-up browser.
export const ramboBox={
 name:'Rambo',year:1987,releaseYear:1987,platform:'Nintendo Entertainment System',format:'Cartridge box',size:[.17,.23,.04],
 detail:'Nintendo Entertainment System · 1987 · Jared remembers spotting this cartridge in Robinson’s electronics with his mother.',
 art(g,w,h){
  g.save();g.scale(w/180,h/245);
  const gradient=g.createLinearGradient(0,25,0,211);gradient.addColorStop(0,'#ffa053');gradient.addColorStop(.6,'#d83d36');gradient.addColorStop(1,'#653247');
  g.fillStyle=gradient;g.fillRect(0,0,180,245);
  function polygon(col,pts){g.beginPath();for(let i=0;i<pts.length;i++)i?g.lineTo(...pts[i]):g.moveTo(...pts[i]);g.closePath();g.fillStyle=col;g.fill()}
  g.fillStyle='#ffe298';g.beginPath();g.arc(112,102,43,0,2*Math.PI);g.fill();
  for(let i=0;i<12;i++){const x=i*17-5;polygon('#4d454a',[[x-16,167],[x+4,133-(i*19%35)],[x+27,167]]);}
  for(let i=0;i<7;i++){
   const x=i*29-3,y=107+i*13%47;polygon('#332d3d',[[x,180],[x+2,y],[x+5,180]]);
   for(const side of [-1,1])polygon('#332d3d',[[x+2,y],[x+side*12,y-4],[x+side*23,y+4],[x+side*14,y+1],[x+2,y+3]]);
  }
  polygon('#181e28',[[43,192],[51,169],[73,154],[76,139],[66,137],[70,119],[69,98],[79,80],[96,76],[115,84],[120,101],[116,116],[123,126],[117,128],[116,141],[104,148],[111,157],[134,171],[143,195]]);
  polygon('#de513e',[[71,99],[118,95],[119,101],[71,107],[56,123],[59,110],[47,115],[58,106]]);
  g.fillStyle='#20212b';g.fillRect(0,0,180,24);g.fillRect(0,192,180,53);
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff6cd';g.font='bold 11px sans-serif';g.fillText('NINTENDO ENTERTAINMENT SYSTEM',90,13,169);
  g.font='italic 900 43px sans-serif';g.fillText('RAMBO',90,213,169);g.font='bold 9px sans-serif';g.fillText('GAME PAK  •  ACCLAIM',90,236);g.restore();
 }
};
