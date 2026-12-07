// Historic anchor-store lettering. Contours are drawn from the source artwork
// documented in tools/reference/anchor-store-signs-124.md, without web fonts.
import {mayCalifornia,robinsonsOriginal} from './anchor-store-sign-traces.mjs';

const artwork={may:mayCalifornia,robinsons:robinsonsOriginal};

function drawMark(g,art,x,y,w,h,ink){
 const [x0,y0,x1,y1]=art.box,scale=Math.min(w/(x1-x0),h/(y1-y0));
 g.save();g.translate(x+(w-(x1-x0)*scale)/2-x0*scale,y+(h-(y1-y0)*scale)/2-y0*scale);g.scale(scale,scale);
 g.beginPath();
 for(const p of art.paths){g.moveTo(p[0],p[1]);for(let k=2;k<p.length;k+=2)g.lineTo(p[k],p[k+1]);g.closePath()}
 g.fillStyle=ink;g.fill('evenodd');g.restore();
}

// The atlas cell and physical fascia have different proportions. Paint in
// fascia coordinates first, then pack: circles and original letter shapes
// retain their real proportions once the tile is mounted in the world.
export function paintAnchorStoreSign(g,pixelWidth,pixelHeight,brand,{aspect=pixelWidth/pixelHeight,caption='',background='#f3e8d2',ink='#302d29'}={}){
 const art=artwork[brand];if(!art)return false;
 const h=128,w=h*aspect,pad=12;
 g.save();g.beginPath();g.rect(0,0,pixelWidth,pixelHeight);g.clip();g.scale(pixelWidth/w,pixelHeight/h);
 g.fillStyle=background;g.fillRect(0,0,w,h);
 if(caption){
  // Keep the full-height California logo beside a separately readable
  // direction. Parking wording is wayfinding, not part of the brand mark.
  const markHeight=106,markWidth=markHeight*(art.box[2]-art.box[0])/(art.box[3]-art.box[1]);
  g.font='bold 29px Arial, sans-serif';g.textAlign='left';g.textBaseline='middle';
  const captionWidth=g.measureText(caption).width,gap=48,total=markWidth+gap+captionWidth;
  const scale=Math.min(1,(w-pad*2)/total);
  g.translate((w-total*scale)/2,(h-h*scale)/2);g.scale(scale,scale);
  drawMark(g,art,0,11,markWidth,markHeight,ink);
  g.fillStyle=ink;g.fillText(caption,markWidth+gap,65);
 }else drawMark(g,art,pad,9,w-pad*2,h-18,ink);
 g.restore();return true;
}
