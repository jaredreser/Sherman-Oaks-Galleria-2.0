// Bundle the pinned, local ES modules into one offline HTML file, or an
// embeddable fragment. Run with Node.js; no package installation is needed.
import {readFile,writeFile} from 'node:fs/promises';
import {billboardSites} from '../dist/billboards.mjs';
const dist=new URL('../dist/',import.meta.url);
const read=name=>readFile(new URL(name,dist),'utf8');
const html=await read('index.html');
// Include the same complete stylesheet set as the hosted game, including
// milestone announcements and the exploration journal.
const stylesheetNames=[...html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="\.\/([^"?#]+\.css)"[^>]*>/g)].map(match=>match[1]);
if(!stylesheetNames.includes('style.css'))throw Error('Missing main game stylesheet');
const css=(await Promise.all(stylesheetNames.map(read))).join('\n');
// The browser links the same modules as the hosted Site. Bare specifiers let
// embedded data URLs resolve named imports, aliases and re-exports offline.
const moduleUrls={};
const specifier=name=>'galleria/'+name;
async function collect(name){
 const key=specifier(name);
 if(Object.hasOwn(moduleUrls,key))return;
 moduleUrls[key]='';
 let source=await read(name);
 const references=/\bfrom\s+(['"])\.\/([^'"]+?\.(?:mjs|js))\1/g;
 for(const [, ,dependency] of source.matchAll(references))await collect(dependency);
 source=source.replace(references,(_match,_quote,dependency)=>'from '+JSON.stringify(specifier(dependency)));
 for(const [expression,path] of source.matchAll(/new URL\('\.\/((?:artwork|vehicle-art|valley-college-art|game-art|comic-art|music-art|toy-art|cinema-art|window-art|cinema-slides)\/[\w-]+\.(?:webp|jpeg|png))',\s*import\.meta\.url\)\.href/g)){
  const data=await readFile(new URL(path,dist)),mime=path.endsWith('.jpeg')?'jpeg':path.endsWith('.png')?'png':'webp';
  source=source.replace(expression,JSON.stringify('data:image/'+mime+';base64,'+data.toString('base64')));
 }
 moduleUrls[key]='data:text/javascript;base64,'+Buffer.from(source).toString('base64');
}
const script=process.argv.find(arg=>arg.startsWith('--script='));
// Keep the uploaded billboard images in the one-file offline export, too.
const billboardNames=[...new Set(billboardSites.map(site=>site.image))];
const embeddedBillboards=Object.fromEntries(await Promise.all(billboardNames.map(async name=>[
 name,'data:image/webp;base64,'+(await readFile(new URL('billboard-images/'+name+'.webp',dist))).toString('base64')
])));
const billboardPrelude='globalThis.__galleriaBillboardImages='+JSON.stringify(embeddedBillboards)+';';
let scripts;
if(script){
 const code=await readFile(script.slice(9),'utf8');
 scripts='<script>'+code.replace(/<\/script/gi,'<\\/script')+'</script>';
}else{
 await collect('walk.mjs');
 scripts='<script type="importmap">'+JSON.stringify({imports:moduleUrls})+'</script>\n'+
  '<script type="module">'+billboardPrelude+'import("galleria/walk.mjs");</script>';
}
const fragment=process.argv.includes('--fragment');
const markup=html.match(/<main[\s\S]+?<\/main>/)[0];
const imageFile=fragment?'shop-views/court-and-shops-small.avif':'shop-views/court-and-shops.webp';
const image=await readFile(new URL(imageFile,dist));
let body=markup.replace('./shop-views/court-and-shops.webp','data:image/'+(fragment?'avif':'webp')+';base64,'+image.toString('base64'));
for(const [path] of markup.matchAll(/\.\/music\/[\w-]+\.mp3/g)){
 const bytes=await readFile(new URL(path,dist));
 body=body.replace(path,'data:audio/mpeg;base64,'+bytes.toString('base64'));
}
for(const match of markup.matchAll(/\.\/photo-views\/[\w-]+\.webp/g)){
 const ext=fragment?'avif':'webp',path=match[0].replace(/webp$/,ext);
 const bytes=await readFile(new URL(path,dist));
 body=body.replace(match[0],'data:image/'+ext+';base64,'+bytes.toString('base64'));
}
let packedCss=css;
for(const face of ['court-block','court-script','court-geometric']){
 const path='./vendor/shop-type/'+face+'.woff';
 const bytes=await readFile(new URL(path,dist));
 packedCss=packedCss.replace(path,'data:font/woff;base64,'+bytes.toString('base64'));
}
const fontLicense=await read('vendor/shop-type/LICENSE.txt');
// Keep every attribution and reserved name. Share identical OFL terms in the inline copy.
const notices=fontLicense.trim().split(/\n\n\n(?=Copyright )/);
const marker='This Font Software is licensed';
const terms=notices.map(n=>n.slice(n.indexOf(marker)).trim());
const bundledLicense=notices.every(n=>n.includes(marker))&&new Set(terms).size===1?
 notices.map(n=>n.slice(0,n.indexOf(marker)).trim()).concat(terms[0]).join('\n\n'):fontLicense;
packedCss+='\n/* '+bundledLicense.replace(/\*\//g,'* /')+' */';
const style=fragment?packedCss.replace('html,body{margin:0;height:100%}','')+'\n#galleria-window{height:clamp(420px,66vw,650px)}':packedCss;
const contents='<style>'+style+'</style>\n'+body+'\n'+scripts;
const out=process.argv.slice(2).find(x=>!x.startsWith('--'));
if(!out)throw Error('Supply an output HTML path');
await writeFile(out,fragment?contents:'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sherman Oaks Galleria</title></head><body>'+contents+'</body></html>');
