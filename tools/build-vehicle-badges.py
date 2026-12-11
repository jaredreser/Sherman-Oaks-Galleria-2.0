#!/usr/bin/env python3
"""Build the shared vehicle badge atlas from recorded source artwork.

Usage: python tools/build-vehicle-badges.py SOURCE_DIRECTORY [SOURCE_MANIFEST ...]
Default: vehicle-decals-162-sources.json, which extends the original160 manifest.
Passing160 alone or160 followed by162 is also supported. Requires Pillow,
NumPy and Ghostscript. Original downloads remain outside the Git checkout.
"""
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
if len(sys.argv) < 2:
    raise SystemExit(__doc__)
SOURCE = Path(sys.argv[1]).resolve()
if SOURCE == ROOT or ROOT in SOURCE.parents:
    raise SystemExit('Raw source downloads must remain outside the Git checkout.')
MANIFESTS = [Path(value) for value in sys.argv[2:]] or [ROOT / 'tools/reference/vehicle-decals-162-sources.json']


def sha(data):
    return hashlib.sha256(data).hexdigest()


documents, loaded = [], set()


def load_manifest(path):
    path = path.resolve()
    if path in loaded:
        return
    loaded.add(path)
    value = json.loads(path.read_text())
    if value.get('extends'):
        load_manifest(path.parent / value['extends'])
    documents.append((path, value))


for manifest_path in MANIFESTS:
    load_manifest(manifest_path)
latest_path, latest = documents[-1]
release = latest['release']
limits = latest.get('atlasLimits', {'maxWidth':1040, 'maxHeight':2048,
                                   'maxPixels':2000000, 'maxBytes':500000, 'gutter':4})
expected_preserved = {}
if latest.get('preserveSpriteReceipt'):
    previous = json.loads((latest_path.parent / latest['preserveSpriteReceipt']).read_text())
    expected_preserved = {entry['id']:entry for entry in previous['entries']}


def crop_checked(image, crop, identifier):
    x, y, width, height = crop
    if min(x, y) < 0 or min(width, height) <= 0 or x+width > image.width or y+height > image.height:
        raise ValueError(identifier + ': invalid recorded crop')
    return image.crop((x, y, x+width, y+height))


def row_spans(foreground):
    mask = np.zeros(foreground.shape, dtype=np.uint8)
    for y, row in enumerate(foreground):
        positions = np.flatnonzero(row)
        if len(positions):
            mask[y, positions[0]:positions[-1]+1] = 255
    return Image.fromarray(mask)


sprites, entries, ids = [], [], set()
preserved = {}
with tempfile.TemporaryDirectory(prefix='galleria-vehicle-badges-') as temporary:
    for path, manifest in documents:
        for entry in manifest['entries']:
            identifier = entry['id']
            if not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*', identifier) or identifier in ids:
                raise ValueError('Invalid or duplicate badge id: ' + identifier)
            ids.add(identifier)
            source = SOURCE / entry['filename']
            data = source.read_bytes()
            if sha(data) != entry['sha256'] or len(data) != entry['sourceBytes']:
                raise ValueError(identifier + ': recorded source bytes changed')
            if 'render' in entry:
                rendered = Path(temporary) / (identifier + '.png')
                subprocess.run(['gs', '-q', '-dSAFER', '-dBATCH', '-dNOPAUSE', '-dEPSCrop',
                                '-sDEVICE=pngalpha', '-r'+str(entry['render']['dpi']),
                                '-sOutputFile='+str(rendered), str(source)], check=True)
                with Image.open(rendered) as original:
                    image = original.convert('RGBA')
                if list(image.size) != entry['render']['dimensions']:
                    raise ValueError(identifier + ': EPS render dimensions changed')
            else:
                with Image.open(source) as original:
                    image = original.convert('RGBA')
                if list(image.size) != entry['sourceDimensions']:
                    raise ValueError(identifier + ': source dimensions changed')
            rgba_source_sha = sha(image.tobytes())
            if identifier == 'autobot':
                # Keep the exact160 transformation and opaque pale separators.
                spec = entry['alpha']
                rgb = np.asarray(image)[:, :, :3].astype(np.int16)
                red = ((rgb[:, :, 0] > spec['redMinimum']) &
                       (rgb[:, :, 0] > rgb[:, :, 1]*spec['redToOtherChannelRatio']) &
                       (rgb[:, :, 0] > rgb[:, :, 2]*spec['redToOtherChannelRatio']))
                alpha = row_spans(red).filter(ImageFilter.MaxFilter(2*spec['keylineSourcePixels']+1))
                image.putalpha(alpha)
                x, y, width, height = entry['crop']
                if alpha.getbbox() != (x, y, x+width, y+height):
                    raise ValueError(identifier + ': derived outer alpha crop changed')
            image = crop_checked(image, entry['crop'], identifier)
            spec = entry.get('alpha', {})
            mode = spec.get('mode', 'native')
            if mode == 'ellipse':
                scale = spec['antialiasScale']
                mask = Image.new('L', (image.width*scale, image.height*scale))
                inset = spec.get('insetSourcePixels', 0)*scale
                ImageDraw.Draw(mask).ellipse((inset, inset, mask.width-1-inset, mask.height-1-inset), fill=255)
                image.putalpha(mask.resize(image.size, Image.Resampling.LANCZOS))
            elif mode == 'dark-row-spans':
                rgb = np.asarray(image)[:, :, :3]
                foreground = rgb.max(axis=2) < spec['darkMaximum']
                mask = row_spans(foreground).filter(ImageFilter.MaxFilter(2*spec['keylineSourcePixels']+1))
                image.putalpha(mask)
            elif mode == 'white-key':
                rgb = np.asarray(image)[:, :, :3]
                foreground = ~np.all(rgb >= spec['whiteMinimum'], axis=2)
                image.putalpha(Image.fromarray(np.where(foreground, 255, 0).astype(np.uint8)))
            elif mode != 'native':
                raise ValueError(identifier + ': unsupported alpha mode')
            image.thumbnail((entry['maxEdge'], entry['maxEdge']), Image.Resampling.LANCZOS)
            if identifier not in expected_preserved and manifest['release'] > 160:
                # Clear only invisible new-sprite RGB, never original160 pixels.
                rgba = np.array(image)
                rgba[rgba[:, :, 3] == 0, :3] = 0
                image = Image.fromarray(rgba)
            sprite_hash = sha(image.tobytes())
            if identifier in expected_preserved:
                old = expected_preserved[identifier]
                if (image.size != (old['outputWidth'], old['outputHeight']) or
                        sprite_hash != old['spriteRgbaSha256']):
                    raise ValueError(identifier + ': original160 sprite pixels changed')
                preserved[identifier] = {'expectedRgbaSha256':old['spriteRgbaSha256'],
                                         'actualRgbaSha256':sprite_hash, 'verified':True}
            sprites.append(image)
            entries.append({**entry, 'sourceManifest':path.name,
                            'decodedSourceRgbaSha256':rgba_source_sha,
                            'outputWidth':image.width, 'outputHeight':image.height,
                            'spriteRgbaSha256':sprite_hash})

if set(preserved) != set(expected_preserved):
    raise ValueError('A required original160 sprite is missing.')
gutter = limits['gutter']
x = y = row_height = atlas_width = 0
for entry, image in zip(entries, sprites):
    width, height = image.width+2*gutter, image.height+2*gutter
    if width > limits['maxWidth']:
        raise ValueError(entry['id'] + ': sprite exceeds bounded row width')
    if x and x+width > limits['maxWidth']:
        y += row_height
        x = row_height = 0
    entry['atlasRect'] = [x+gutter, y+gutter, image.width, image.height]
    x += width
    atlas_width = max(atlas_width, x)
    row_height = max(row_height, height)
atlas_height = y+row_height
if atlas_height > limits['maxHeight'] or atlas_width*atlas_height > limits['maxPixels']:
    raise ValueError('Atlas exceeds the recorded dimension/pixel budget.')
atlas = Image.new('RGBA', (atlas_width, atlas_height), (0, 0, 0, 0))
records = []
for entry, image in zip(entries, sprites):
    x, y, width, height = entry['atlasRect']
    atlas.paste(image, (x, y))
    fields = {'title':entry['title'], 'rect':entry['atlasRect'], 'aspect':width/height,
              'sourcePage':entry['sourcePage'], 'credit':entry['credit']}
    record = json.dumps(fields, indent=2, ensure_ascii=False)
    records.append(json.dumps(entry['id'])+':Object.freeze({...'+record+',rect:Object.freeze('+json.dumps(entry['atlasRect'])+')})')
target = ROOT / 'dist/vehicle-art/vehicle-badges.webp'
target.parent.mkdir(parents=True, exist_ok=True)
with tempfile.TemporaryDirectory(prefix='galleria-badge-encode-') as temporary:
    staged = Path(temporary) / target.name
    atlas.save(staged, 'WEBP', lossless=True, quality=100, method=6, exact=True)
    encoded = staged.read_bytes()
    if len(encoded) > limits['maxBytes']:
        raise ValueError('Atlas encoded bytes '+str(len(encoded))+' exceed the recorded '+str(limits['maxBytes'])+'-byte budget.')
    with Image.open(staged) as decoded:
        decoded = decoded.convert('RGBA')
        for entry in entries:
            x, y, width, height = entry['atlasRect']
            if sha(decoded.crop((x, y, x+width, y+height)).tobytes()) != entry['spriteRgbaSha256']:
                raise ValueError(entry['id'] + ': lossless WebP changed source sprite pixels')
    target.write_bytes(encoded)
runtime = """// Generated by tools/build-vehicle-badges.py from recorded source artwork.
// Source/crop/rights history: tools/reference/vehicle-badges-160-sources.json
// and tools/reference/vehicle-decals-162-sources.json. Original160 pixels retained.
export const vehicleBadgeAtlas=Object.freeze({source:new URL('./vehicle-art/vehicle-badges.webp',import.meta.url).href,width:%d,height:%d});
export const vehicleBadgeArt=Object.freeze({
%s
});
""" % (atlas_width, atlas_height, ',\n'.join(records))
(ROOT / 'dist/vehicle-badge-data.mjs').write_text(runtime)
receipt = {'release':release, 'sourceManifest':latest_path.name,
           'sourceManifests':[{'file':str(path.relative_to(ROOT)), 'sha256':sha(path.read_bytes())}
                              for path, manifest in documents],
           'entries':entries, 'preservedSprites':preserved,
           'atlas':{'file':str(target.relative_to(ROOT)), 'width':atlas_width, 'height':atlas_height,
                    'gutter':gutter, 'gutterMode':'transparent', 'encoding':'lossless WebP quality100, exact alpha',
                    'bytes':len(encoded), 'sha256':sha(encoded),
                    'decodedRgbaBytes':atlas_width*atlas_height*4},
           'builderSha256':sha(Path(__file__).read_bytes()),
           'ghostscriptVersion':subprocess.check_output(['gs', '--version'], text=True).strip()}
receipt_path = ROOT / ('tools/reference/vehicle-decals-162.json' if release == 162 else 'tools/reference/vehicle-badges-160.json')
if release == 160 and receipt_path.exists():
    # Leave the historical receipt untouched when reproducing the old pixels.
    old = json.loads(receipt_path.read_text())
    if old['atlas']['sha256'] != receipt['atlas']['sha256']:
        raise ValueError('Reproduced160 atlas differs from its immutable historical receipt.')
else:
    receipt_path.write_text(json.dumps(receipt, indent=2, ensure_ascii=False)+'\n')
print(json.dumps({'release':release, 'entries':len(entries), 'atlas':receipt['atlas'],
                  'preservedSprites':preserved,
                  'rects':{entry['id']:entry['atlasRect'] for entry in entries}}))
