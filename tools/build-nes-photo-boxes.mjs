// Deterministic extraction of the fifteen supplied NES box fronts.
// Run with the original photograph; the full-size source is not deployed.
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
const require=createRequire(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES
 ?path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES,'index.js'):import.meta.url);
const sharp=require('sharp');
const source=process.argv[2];
if(!source)throw new Error('Usage: node tools/build-nes-photo-boxes.mjs <original-photo.jpeg> [atlas.webp]');
const output=path.resolve(process.argv[3]||'dist/game-art/nes-boxes.webp');
const width=192,height=272,gutter=2,columns=5,rows=3,cellWidth=width+2*gutter,cellHeight=height+2*gutter;
// Clockwise: top left, top right, bottom right, bottom left, in source pixels.
const boxes=[
 ['tetris','Tetris',1989,[[138,40],[359,35],[346,368],[116,366]]],
 ['donkey-kong-classics','Donkey Kong Classics',1988,[[363,36],[592,30],[588,370],[349,368]]],
 ['hogans-alley',"Hogan's Alley",1985,[[598,26],[839,24],[833,374],[592,368]]],
 ['blades-of-steel','Blades of Steel',1988,[[845,27],[1088,29],[1089,377],[838,376]]],
 ['back-to-the-future','Back to the Future',1989,[[1095,38],[1346,37],[1352,387],[1093,387]]],
 ['life-force','Life Force',1988,[[114,370],[343,373],[330,712],[98,709]]],
 ['castlevania','Castlevania',1987,[[348,374],[587,375],[577,721],[336,715]]],
 ['super-mario-bros-duck-hunt','Super Mario Bros. / Duck Hunt',1988,[[592,374],[833,377],[828,726],[584,720]]],
 ['tmnt-ii-the-arcade-game','Teenage Mutant Ninja Turtles II: The Arcade Game',1990,[[840,381],[1089,381],[1089,739],[835,731]]],
 ['dr-mario','Dr. Mario',1990,[[1094,393],[1354,394],[1357,759],[1093,750]]],
 ['super-mario-bros-3','Super Mario Bros. 3',1990,[[96,714],[330,718],[321,1075],[84,1061]]],
 ['contra','Contra',1988,[[336,722],[577,725],[571,1087],[328,1079]]],
 ['bubble-bobble','Bubble Bobble',1988,[[583,730],[828,731],[826,1095],[575,1088]]],
 ['kirbys-adventure',"Kirby's Adventure",1993,[[834,742],[1089,747],[1088,1116],[829,1104]]],
 ['batman-the-video-game','Batman: The Video Game',1990,[[1094,768],[1355,770],[1359,1129],[1094,1124]]]
];
const bytes=await fs.readFile(source),metadata=await sharp(bytes).metadata();
if(metadata.width!==1536||metadata.height!==1152)throw new Error('This crop map requires the supplied 1536 by 1152 photograph.');
const {data,info}=await sharp(bytes).rotate().removeAlpha().raw().toBuffer({resolveWithObject:true});
const hash=b=>createHash('sha256').update(b).digest('hex');
// Solve a unit-square-to-photograph homography. Sampling copies source pixels;
// it does not invent, repaint, or replace the printed cover artwork.
function projective(quad){
 const matrix=[];
 for(const [[u,v],[x,y]] of [[0,0],[1,0],[1,1],[0,1]].map((uv,i)=>[uv,quad[i]])){
  matrix.push([u,v,1,0,0,0,-u*x,-v*x,x],[0,0,0,u,v,1,-u*y,-v*y,y]);
 }
 for(let col=0;col<8;col++){
  let pivot=col;for(let r=col+1;r<8;r++)if(Math.abs(matrix[r][col])>Math.abs(matrix[pivot][col]))pivot=r;
  [matrix[col],matrix[pivot]]=[matrix[pivot],matrix[col]];
  const divisor=matrix[col][col];if(Math.abs(divisor)<1e-12)throw new Error('Degenerate crop');
  for(let c=col;c<=8;c++)matrix[col][c]/=divisor;
  for(let r=0;r<8;r++)if(r!==col){const factor=matrix[r][col];for(let c=col;c<=8;c++)matrix[r][c]-=factor*matrix[col][c];}
 }
 return matrix.map(row=>row[8]);
}
function sample(x,y,channel){
 x=Math.max(0,Math.min(info.width-1.001,x));y=Math.max(0,Math.min(info.height-1.001,y));
 const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,at=(xx,yy)=>data[(yy*info.width+xx)*info.channels+channel];
 return Math.round((at(ix,iy)*(1-fx)+at(ix+1,iy)*fx)*(1-fy)+(at(ix,iy+1)*(1-fx)+at(ix+1,iy+1)*fx)*fy);
}
const atlas=Buffer.alloc(cellWidth*columns*cellHeight*rows*3),entries=[];
const atlasWidth=cellWidth*columns,atlasHeight=cellHeight*rows;
for(let index=0;index<boxes.length;index++){
 const [id,title,year,quad]=boxes[index],h=projective(quad),w2=width*2,h2=height*2,warped=Buffer.alloc(w2*h2*3);
 for(let y=0;y<h2;y++)for(let x=0;x<w2;x++){
  const u=(x+.5)/w2,v=(y+.5)/h2,den=h[6]*u+h[7]*v+1,sx=(h[0]*u+h[1]*v+h[2])/den,sy=(h[3]*u+h[4]*v+h[5])/den;
  for(let c=0;c<3;c++)warped[(y*w2+x)*3+c]=sample(sx,sy,c);
 }
 const crop=await sharp(warped,{raw:{width:w2,height:h2,channels:3}}).resize(width,height,{kernel:'lanczos3'}).raw().toBuffer();
 const x0=(index%columns)*cellWidth,y0=Math.floor(index/columns)*cellHeight;
 for(let y=0;y<cellHeight;y++)for(let x=0;x<cellWidth;x++){
  const sx=Math.max(0,Math.min(width-1,x-gutter)),sy=Math.max(0,Math.min(height-1,y-gutter));
  crop.copy(atlas,((y0+y)*atlasWidth+x0+x)*3,(sy*width+sx)*3,(sy*width+sx)*3+3);
 }
 if(process.env.NES_CROP_REVIEW){await fs.mkdir(process.env.NES_CROP_REVIEW,{recursive:true});await sharp(crop,{raw:{width,height,channels:3}}).png().toFile(path.join(process.env.NES_CROP_REVIEW,id+'.png'));}
 entries.push({index,id,title,releaseYear:year,sourceQuad:quad,rect:[x0+gutter,y0+gutter,width,height],rawCropSha256:hash(crop)});
}
await fs.mkdir(path.dirname(output),{recursive:true});
await sharp(atlas,{raw:{width:atlasWidth,height:atlasHeight,channels:3}}).webp({quality:80,effort:6,smartSubsample:true}).toFile(output);
const asset=await fs.readFile(output),receipt={source:{name:path.basename(source),width:info.width,height:info.height,bytes:bytes.length,sha256:hash(bytes)},
 asset:{path:'dist/game-art/nes-boxes.webp',width:atlasWidth,height:atlasHeight,bytes:asset.length,sha256:hash(asset),quality:80,columns,rows,gutter},entries,
 method:'Source-pixel projective crops, 2x bilinear sampling, Lanczos3 downsample, edge-extruded gutters, WebP compression. No generated cover art.',
 releaseSource:{publisher:'Nintendo of America',original:'https://www.nintendo.com/consumer/downloads/nes_games.pdf',reproduction:'https://manuals.plus/m/d62202a4929c66dea73b90bfb2edc671cccc520797a777fdf7443b176675f27b.pdf'}};
await fs.mkdir('tools/reference',{recursive:true});await fs.writeFile('tools/reference/nes-photo-boxes-147.json',JSON.stringify(receipt,null,2)+'\n');
console.log(JSON.stringify({output,boxes:boxes.length,width:atlasWidth,height:atlasHeight,bytes:asset.length,sourceBytes:bytes.length,sourceSha256:hash(bytes)}));
