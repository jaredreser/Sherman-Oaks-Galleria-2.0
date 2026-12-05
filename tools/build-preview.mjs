// Bundle the pinned, local ES modules into one offline HTML file, or an
// embeddable fragment. Run with Node.js; no package installation is needed.
import {readFile,writeFile} from 'node:fs/promises';
const dist=new URL('../dist/',import.meta.url);
const read=name=>readFile(new URL(name,dist),'utf8');
const [html,css,three]=await Promise.all(['index.html','style.css','vendor/three.module.min.js'].map(read));
// Keep the offline export in dependency order as the walkthrough grows.
const sources=new Map();
async function collect(name){
 if(sources.has(name))return;
 const source=await read(name);
 for(const [,dependency] of source.matchAll(/^import [^;]+? from ['"]\.\/([^'"]+\.mjs)['"];/gm))await collect(dependency);
 sources.set(name,source);
}
await collect('walk.mjs');
const names=[...sources.keys()],modules=[...sources.values()];
const declaration=/export\s*\{([^}]+)\};?\s*$/;
const exported=three.match(declaration);
if(!exported)throw Error('Unexpected Three.js module export format');
const members=exported[1].split(',').map(alias=>{
 const [internal,external]=alias.trim().split(/\s+as\s+/);
 return external?external+':'+internal:internal;
});
const lib=three.slice(0,exported.index)+'return {'+members.join(',')+'};';
const local=source=>source.replace(/^import .*?;\s*$/gm,'').replace(/^export (?=const|function)/gm,'');
const script=process.argv.find(arg=>arg.startsWith('--script='));
// Preserve each module's local scope. Only names that another module imports
// need to cross the boundary in the single-file build.
const imports=new Map();
for(const source of modules){
 for(const match of source.matchAll(/^import \{([^}]+)\} from '\.\/([^']+)';/gm)){
  const names=imports.get(match[2])||new Set();
  for(const name of match[1].split(','))names.add(name.trim());
  imports.set(match[2],names);
 }
}
// Keep the uploaded billboard images in the one-file offline export, too.
const billboardNames=['angelyne','power-106','universal','karate','cadillac','secession'];
const embeddedBillboards=Object.fromEntries(await Promise.all(billboardNames.map(async name=>[
 name,'data:image/webp;base64,'+(await readFile(new URL('billboard-images/'+name+'.webp',dist))).toString('base64')
])));
const billboardPrelude='globalThis.__galleriaBillboardImages='+JSON.stringify(embeddedBillboards)+';';
const code=script?await readFile(script.slice(9),'utf8'):'(()=>{'+billboardPrelude+'const T=(()=>{'+lib+'})();\n'+modules.map((source,i)=>{
 const namesUsed=[...(imports.get(names[i])||[])].join(',');
 if(!namesUsed)return '(()=>{'+local(source)+'})();';
 return 'const {'+namesUsed+'}=(()=>{'+local(source)+';return {'+namesUsed+'}})();';
}).join('\n')+'\n})();';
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
const contents='<style>'+style+'</style>\n'+body+'\n<script>'+code.replace(/<\/script/gi,'<\\/script')+'</script>';
const out=process.argv.slice(2).find(x=>!x.startsWith('--'));
if(!out)throw Error('Supply an output HTML path');
await writeFile(out,fragment?contents:'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sherman Oaks Galleria</title></head><body>'+contents+'</body></html>');
