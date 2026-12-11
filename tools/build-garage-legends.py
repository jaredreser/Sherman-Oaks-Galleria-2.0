#!/usr/bin/env python3
"""Build the release161 vehicle decal atlas from pinned downloaded source artwork.

Usage: python tools/build-garage-legends.py SOURCE_DIRECTORY [--download]
Requires Pillow, NumPy and Node with @napi-rs/canvas (for the one official SVG).
Original downloads stay in SOURCE_DIRECTORY, outside the repository.
"""
from __future__ import annotations
import argparse
import hashlib
import io
import json
import math
import os
from pathlib import Path
import subprocess
import urllib.request

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = ROOT / 'tools/reference/garage-legends-161-sources.json'
SHA = lambda data: hashlib.sha256(data).hexdigest()


def svg_png(path: Path) -> bytes:
    # Rasterize the actual official paths. No font substitution or tracing.
    script = r"""
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const runtime=process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules';
const req=Module.createRequire(path.resolve(runtime,'garage-legends-builder.cjs'));
const {createCanvas,loadImage}=req('@napi-rs/canvas');
(async()=>{const im=await loadImage(fs.readFileSync(process.argv[1]));
const c=createCanvas(666,124);c.getContext('2d').drawImage(im,0,0,666,124);
process.stdout.write(c.toBuffer('image/png'));})().catch(e=>{console.error(e);process.exit(1)});
"""
    return subprocess.check_output(['node', '-e', script, str(path)])


def warp_quad(im: Image.Image, quad, size) -> Image.Image:
    """Map the four recorded source-plane corners to one flat rectangle."""
    w, h = size
    destination = [(0, 0), (w, 0), (w, h), (0, h)]
    rows, values = [], []
    for (x, y), (sx, sy) in zip(destination, quad):
        rows += [[x,y,1,0,0,0,-sx*x,-sx*y], [0,0,0,x,y,1,-sy*x,-sy*y]]
        values += [sx, sy]
    coeffs = np.linalg.solve(np.array(rows, dtype=float), np.array(values, dtype=float))
    return im.transform(size, Image.Transform.PERSPECTIVE, coeffs,
                        resample=Image.Resampling.BICUBIC)


def set_mask(im: Image.Image, mask) -> Image.Image:
    out = im.copy()
    out.putalpha(Image.fromarray(np.asarray(mask, dtype=np.uint8) * 255, 'L'))
    return out


def trim(im: Image.Image):
    bounds = im.getchannel('A').getbbox()
    if not bounds:
        raise ValueError('Empty source mark')
    return im.crop(bounds), list(bounds)


def prepare(spec, originals):
    im = originals[spec['source']].copy()
    source_size = list(im.size)
    operation = spec['operation']
    crop = spec.get('crop')
    if crop:
        x,y,w,h = crop
        im = im.crop((x,y,x+w,y+h))
    details = {'sourceRasterDimensions': source_size, 'sourceCrop': crop,
               'operation': operation}
    if operation == 'green-exterior-key':
        a = np.asarray(im).astype(np.float32)
        exterior = (a[:,:,1] > 80) & (a[:,:,1] > a[:,:,0]*1.3) & (a[:,:,1] > a[:,:,2]*1.3)
        im = set_mask(im, ~exterior)
        details['mask'] = 'Only green exterior: G>80, G>1.3R, G>1.3B. Source RGB and white keyline retained.'
    elif operation == 'existing-alpha':
        pass
    elif operation == 'photographed-medallion':
        # Top view is already orthogonal. The source's silver circular rim stays.
        w,h=im.size
        mask=Image.new('L',(w*4,h*4));ImageDraw.Draw(mask).ellipse((1,1,w*4-2,h*4-2),fill=255)
        im.putalpha(mask.resize((w,h),Image.Resampling.LANCZOS))
        im=im.transpose(Image.Transpose.ROTATE_90)
        details['mask']='Circular exterior alpha only, including original silver rim; source paint/shading unchanged.'
        details['rotationDegreesCounterclockwise']=90
    elif operation == 'orange-printed-mark':
        if spec.get('sourceQuad'):
            im=warp_quad(originals[spec['source']],spec['sourceQuad'],tuple(spec['rectifiedSize']))
            x,y,w,h=spec['rectifiedCrop'];im=im.crop((x,y,x+w,y+h))
            details.update(sourceQuad=spec['sourceQuad'],rectifiedSize=spec['rectifiedSize'],rectifiedCrop=spec['rectifiedCrop'])
        a=np.asarray(im).astype(np.float32)
        orange=(a[:,:,0]>a[:,:,1]*1.20)&(a[:,:,0]>a[:,:,2]*1.45)
        dark=(a[:,:,:3].max(axis=2)<105)
        im=set_mask(im,orange|dark)
        details['mask']='Retain actual orange ink (R>1.20G and R>1.45B) and dark printed outline (maxRGB<105); remove van paint only.'
    elif operation == 'red-printed-mark':
        a=np.asarray(im).astype(np.float32)
        red=(a[:,:,0]>110)&(a[:,:,0]>a[:,:,1]*1.6)&(a[:,:,0]>a[:,:,2]*1.35)
        im=set_mask(im,red)
        details['mask']='Retain actual red ink: R>110, R>1.6G, R>1.35B. Printed source RGB retained.'
    elif operation == 'canon-on-white-sticker':
        im,bounds=trim(im);details['originalAlphaBounds']=bounds
        canvas=Image.new('RGBA',(im.width+24,im.height+24),'white');canvas.alpha_composite(im,(12,12));im=canvas
        details['backing']='White rectangular sticker backing, matching the visible 1988 film cel; actual official red paths unchanged.'
    elif operation == 'citizen-on-black-sticker':
        im,bounds=trim(im);details['originalAlphaBounds']=bounds
        # The film has the verified wordmark in white on a black decal.
        white=Image.new('RGBA',im.size,'white');white.putalpha(im.getchannel('A'))
        canvas=Image.new('RGBA',(im.width+32,im.height+16),'black');canvas.alpha_composite(white,(16,8));im=canvas
        details['paletteAdaptation']='Official wordmark alpha paths rendered white on black to match the original 1988 cel; no letter redrawing.'
    elif operation == 'photographed-plate':
        im=warp_quad(originals[spec['source']],spec['sourceQuad'],tuple(spec['rectifiedSize']))
        details.update(sourceQuad=spec['sourceQuad'],rectifiedSize=spec['rectifiedSize'])
    else:
        raise ValueError(operation)
    im,bounds=trim(im);details['postMaskBounds']=bounds
    details['nativeProcessedDimensions']=list(im.size)
    im.thumbnail((spec['maxEdge'],spec['maxEdge']),Image.Resampling.LANCZOS)
    # Transparent source-photo backgrounds have no visible contribution. Clear
    # only those invisible RGB samples so lossless WebP does not store van paint.
    pixels=np.array(im);pixels[pixels[:,:,3]==0,:3]=0;im=Image.fromarray(pixels,'RGBA')
    details['transparentRGB']='Fully transparent pixels normalized to zero RGB; visible colors unchanged.'
    details['outputDimensions']=list(im.size)
    details['rgbaSha256']=SHA(im.tobytes())
    return im, details


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source_directory',type=Path)
    parser.add_argument('--download',action='store_true')
    args=parser.parse_args();source_dir=args.source_directory.resolve()
    if source_dir==ROOT or ROOT in source_dir.parents:
        raise SystemExit('Keep original downloads outside the repository')
    source_dir.mkdir(parents=True,exist_ok=True)
    manifest=json.loads(MANIFEST.read_text())
    sources={item['id']:item for item in manifest['sources']}
    originals={}
    for key,source in sources.items():
        path=source_dir/source['file']
        if not path.exists() and args.download:
            request=urllib.request.Request(source['url'],headers={'User-Agent':'Mozilla/5.0'})
            with urllib.request.urlopen(request,timeout=30) as response:path.write_bytes(response.read())
        data=path.read_bytes()
        if SHA(data)!=source['sha256'] or len(data)!=source['bytes']:
            raise ValueError('Source bytes differ from pinned receipt: '+source['file'])
        raster=svg_png(path) if path.suffix=='.svg' else data
        originals[key]=Image.open(io.BytesIO(raster)).convert('RGBA')
        if list(originals[key].size)!=source['rasterDimensions']:
            raise ValueError('Source dimensions differ: '+source['file'])
    sprites=[]
    for spec in manifest['sprites']:
        im,steps=prepare(spec,originals);sprites.append((spec,im,steps))
    # One modest shared atlas. Four-pixel transparent gutters surround each mark.
    max_width=1024;gutter=4;x=y=gutter;row_h=0;used_width=0;placements={}
    for spec,im,steps in sorted(sprites,key=lambda item:(-item[1].height,item[0]['id'])):
        if x+im.width+gutter>max_width:x=gutter;y+=row_h+2*gutter;row_h=0
        placements[spec['id']]=[x,y,im.width,im.height]
        used_width=max(used_width,x+im.width+gutter);row_h=max(row_h,im.height);x+=im.width+2*gutter
    atlas=Image.new('RGBA',(used_width,y+row_h+gutter),(0,0,0,0))
    entries={};receipts=[]
    for spec,im,steps in sprites:
        rect=placements[spec['id']];atlas.paste(im,tuple(rect[:2]))
        source=sources[spec['source']]
        entries[spec['id']]={'title':spec['title'],'rect':rect,'aspect':im.width/im.height,
            'sourcePage':source['sourcePage'],'credit':source['credit']}
        receipts.append({'id':spec['id'],'sourceId':spec['source'],'rect':rect,
                         'aspect':im.width/im.height,'steps':steps})
    if atlas.width*atlas.height>2_000_000:raise ValueError('Atlas exceeds pixel budget')
    out=ROOT/'dist/vehicle-art/garage-legends.webp';out.parent.mkdir(parents=True,exist_ok=True)
    atlas.save(out,format='WEBP',lossless=True,quality=100,method=6,exact=True)
    if out.stat().st_size>500_000:raise ValueError('Atlas exceeds compact file budget')
    code=['// Generated by tools/build-garage-legends.py from recorded downloaded source artwork.',
          '// Source/crop/rights notes: tools/reference/garage-legends-161-sources.json.',
          "export const garageLegendAtlas=Object.freeze({source:new URL('./vehicle-art/garage-legends.webp',import.meta.url).href,width:"+str(atlas.width)+',height:'+str(atlas.height)+'});',
          'export const garageLegendArt=Object.freeze({']
    for key,entry in entries.items():
        code.append(json.dumps(key)+':Object.freeze({...'+json.dumps(entry,separators=(',',':'))+',rect:Object.freeze('+json.dumps(entry['rect'])+')}),')
    code.append('});')
    data_path=ROOT/'dist/garage-legend-art-data.mjs';data_path.write_text('\n'.join(code)+'\n')
    receipt={'release':161,'sourceManifestSha256':SHA(MANIFEST.read_bytes()),
      'asset':{'file':'dist/vehicle-art/garage-legends.webp','width':atlas.width,'height':atlas.height,
      'bytes':out.stat().st_size,'sha256':SHA(out.read_bytes()),'decodedRGBABytes':atlas.width*atlas.height*4,
      'format':'lossless WebP RGBA','transparentGutterPixels':gutter,'spriteCount':len(sprites)},
      'dataModuleSha256':SHA(data_path.read_bytes()),'sprites':receipts,
      'method':'Downloaded source pixels or official SVG paths only, recorded crop/rectification/alpha masks. No generative imagery, tracing or font substitution. Citizen palette/backing is adapted to the verified film sticker.'}
    receipt_path=ROOT/'tools/reference/garage-legends-161.json';receipt_path.write_text(json.dumps(receipt,indent=2)+'\n')
    # Scratch review of the exact production pixels, with labels outside each cell.
    columns=3;cell_w=350;cell_h=260
    sheet=Image.new('RGB',(columns*cell_w,math.ceil(len(sprites)/columns)*cell_h),'#e3e5e5')
    draw=ImageDraw.Draw(sheet)
    for index,(spec,im,steps) in enumerate(sprites):
        col=index%columns;row=index//columns;preview=im.copy();preview.thumbnail((330,218),Image.Resampling.LANCZOS)
        px=col*cell_w+(cell_w-preview.width)//2;py=row*cell_h+32+(218-preview.height)//2
        sheet.paste(preview,(px,py),preview);draw.text((col*cell_w+10,row*cell_h+10),spec['id'],fill='black')
    sheet.save(source_dir.parent/'garage-legends-atlas-preview.jpg',quality=92)
    print(json.dumps(receipt['asset'],indent=2))


if __name__=='__main__':main()
