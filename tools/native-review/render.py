#!/usr/bin/env python3
"""Render frozen Galleria scene exports without browser automation.

Usage:
  python tools/native-review/render.py /tmp/scene-photo --cameras /tmp/cameras.json \
    --lighting /tmp/lighting.json --output-dir /tmp/review --prefix compact-photo airport stadium
  python tools/native-review/render.py /tmp/scene-photo --cameras /tmp/cameras.json \
    --lighting /tmp/lighting.json --output-dir /tmp/masks --mask-regex '^Scattered homes ' \
    --width 480 --height 288 --output-width 480 --output-height 288

The geometry is already transformed into world metres. scene.bin has twelve
little-endian float32 values per vertex: position3, normal3, UV2 and RGBA4.
scene.json contains stride=12 and material records with first/count vertex
ranges, name, color, emissive, alpha, cut, side, basic, transparent and tex.
An optional scene.cam supplies camera defaults. Cameras JSON maps IDs to eye,
look and fov, with optional near/far/area/mode. Lighting JSON maps keys such as
outdoor-day to fragment, uniforms, exposure, three lights (hemisphere/key/fill)
and fog. Captured Three.js colors are linear; sky uniforms retain their original
values. Texture descriptors contain file, repeat, offset and wrap.
The exporter manifest is required. Source module/asset hashes and every frozen
scene output, including texture pixels, are verified before a context is opened.

The production sky fragment is retained. Material lighting uses approximate
Lambert illumination and ACES; local shadows are deliberately omitted. Separate
float32 view and projection transforms preserve thin signs at the production
near plane. The same texture alpha, culling, blending and 24-bit depth are used
for the optional geometric visibility mask. This is not browser GPU validation.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import os
from pathlib import Path
import re
import sys

import numpy as np
from PIL import Image

sys.dont_write_bytecode = True
from gl import *

HEAD = '#version 300 es\nprecision highp float;\n'
VERTEX = HEAD + '''
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 texcoord;
layout(location=3) in vec4 paint;
uniform mat4 view,projection;
out vec3 N,pos;
out vec2 uv;
out vec4 vertexColor;
out float cameraDepth;
void main(){
 N=normal;pos=position;uv=texcoord;vertexColor=paint;
 vec4 viewPosition=view*vec4(position,1.);
 cameraDepth=-viewPosition.z;
 gl_Position=projection*viewPosition;
}
'''
FRAGMENT = HEAD + '''
in vec3 N,pos;
in vec2 uv;
in vec4 vertexColor;
in float cameraDepth;
out vec4 frag;
uniform sampler2D atlas;
uniform vec2 rep,off;
uniform vec3 base,emit,keyDirection,fillDirection,hemiSky,hemiGround,keyColor,fillColor,fogColor;
uniform float alpha,cut,hasMap,mapSrgb,basic,emitTex,exposure,fogNear,fogFar,fogDensity,hasFog;
uniform float maskMode,selected,retroGround,retroMaxHeight;
// RETROWAVE_SHADER
vec3 srgb(vec3 v){
 return mix(v*12.92,1.055*pow(max(v,vec3(.00001)),vec3(1./2.4))-.055,step(vec3(.0031308),v));
}
vec3 linearColor(vec3 c){
 return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(vec3(.04045),c));
}
vec3 RRTAndODTFit(vec3 v){
 vec3 a=v*(v+.0245786)-.000090537;
 vec3 b=v*(.983729*v+.4329510)+.238081;
 return a/b;
}
vec3 aces(vec3 color){
 const mat3 inputMatrix=mat3(
  vec3(.59719,.07600,.02840),vec3(.35458,.90834,.13383),vec3(.04823,.01566,.83777));
 const mat3 outputMatrix=mat3(
  vec3(1.60475,-.10208,-.00327),vec3(-.53108,1.10813,-.07276),vec3(-.07367,-.00605,1.07602));
 color*=exposure/.6;
 color=inputMatrix*color;
 color=RRTAndODTFit(color);
 return clamp(outputMatrix*color,0.,1.);
}
void main(){
 vec4 t=hasMap>.5?texture(atlas,uv*rep+off):vec4(1.);
 float a=t.a*alpha*vertexColor.a;
 if(a<cut)discard;
 if(maskMode>.5){frag=vec4(vec3(selected),a);return;}
 vec3 n=normalize(gl_FrontFacing?N:-N);
 vec3 sampled=mapSrgb>.5?linearColor(t.rgb):t.rgb;
 vec3 albedo=base*vertexColor.rgb*(hasMap>.5?sampled:vec3(1.));
 vec3 color;
 if(basic>.5){
  if(retroGround>.5)color=srgb(aces(mix(albedo,retrowaveGround(pos),retrowaveGroundMask(pos,retroMaxHeight))));
  else color=srgb(albedo);
 }
 else{
  vec3 ambient=mix(hemiGround,hemiSky,clamp(n.y*.5+.5,0.,1.));
  vec3 diffuse=ambient+keyColor*max(dot(n,keyDirection),0.)+fillColor*max(dot(n,fillDirection),0.);
  vec3 radiance=albedo*diffuse+emit*(emitTex>.5?sampled:vec3(1.));
  if(retroGround>.5)radiance=mix(radiance,retrowaveGround(pos),retrowaveGroundMask(pos,retroMaxHeight));
  color=srgb(aces(radiance));
 }
 float fogAmount=fogDensity>0.?1.-exp(-fogDensity*fogDensity*cameraDepth*cameraDepth):smoothstep(fogNear,fogFar,cameraDepth);
 color=mix(color,srgb(fogColor),fogAmount*hasFog);
 frag=vec4(clamp(color,0.,1.),a);
}
'''
SKY_VERTEX = HEAD + '''
out vec3 ray;
uniform mat4 inverseProjection,cameraOrientation;
void main(){
 vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2))*2.-1.;
 vec4 viewRay=inverseProjection*vec4(p,1.,1.);
 ray=(cameraOrientation*vec4(viewRay.xyz,0.)).xyz;
 gl_Position=vec4(p,.9999999,1.);
}
'''


def floats(value):
    return np.asarray(value, dtype=np.float32)


def unit(value):
    value = np.asarray(value, dtype=np.float64)
    length = np.linalg.norm(value)
    if not math.isfinite(length) or length < 1e-10:
        raise ValueError('Expected a nonzero finite direction')
    return value / length


def look_at(eye, look):
    eye, look = np.asarray(eye, np.float64), np.asarray(look, np.float64)
    forward = unit(look - eye)
    right = unit(np.cross(forward, [0., 1., 0.]))
    up = np.cross(right, forward)
    return floats([[*right, -right @ eye], [*up, -up @ eye], [*-forward, forward @ eye], [0, 0, 0, 1]])


def perspective(fov, aspect, near=.065, far=2250.):
    if not all(math.isfinite(v) for v in [fov, aspect, near, far]) or not 0 < fov < 180 or aspect <= 0 or not 0 < near < far:
        raise ValueError('Invalid perspective camera')
    t = 1 / math.tan(math.radians(fov) / 2)
    return floats([[t / aspect, 0, 0, 0], [0, t, 0, 0],
                   [0, 0, (far + near) / (near - far), 2 * far * near / (near - far)], [0, 0, -1, 0]])


class Uniforms:
    def __init__(self, program):
        self.program, self.locations = program, {}

    def location(self, name):
        if name not in self.locations:
            self.locations[name] = glGetUniformLocation(self.program, name.encode())
        return self.locations[name]

    def value(self, name, value):
        if isinstance(value, dict) and 'value' in value:
            value = value['value']
        location = self.location(name)
        if location < 0:
            return
        if isinstance(value, (list, tuple, np.ndarray)):
            data = np.ascontiguousarray(value, dtype=np.float32)
            if data.size not in [2, 3, 4]:
                raise ValueError(f'Unsupported vector uniform {name}: {value}')
            {2: glUniform2fv, 3: glUniform3fv, 4: glUniform4fv}[data.size](location, 1, data.ctypes.data)
        else:
            glUniform1f(location, float(value))

    def matrix(self, name, value):
        data = np.ascontiguousarray(np.asarray(value, np.float32).T)
        glUniformMatrix4fv(self.location(name), 1, 0, data.ctypes.data)


def wrap_enum(value):
    if value is True or value == 1000:
        return 0x2901  # GL_REPEAT
    if value == 1002:
        return 0x8370  # GL_MIRRORED_REPEAT
    return 0x812F  # GL_CLAMP_TO_EDGE


def sha256_file(path):
    digest = hashlib.sha256()
    with path.open('rb') as source:
        for block in iter(lambda: source.read(1024 * 1024), b''):
            digest.update(block)
    return digest.hexdigest()


def contained_file(root, relative):
    path = (root / relative).resolve()
    if not path.is_relative_to(root) or not path.is_file():
        raise ValueError('Missing file or path outside its frozen root: ' + str(path))
    return path


def verify_manifest(scene_path, lighting_path):
    """Reject stale source, geometry, lighting or texture exports before GPU work."""
    manifest_path = scene_path / 'manifest.json'
    manifest = json.loads(manifest_path.read_text())
    if manifest.get('version') != 1:
        raise ValueError('Unsupported scene export manifest version')
    source_root = Path(manifest['distRoot']).resolve()
    groups = {'modules': source_root, 'assets': source_root, 'outputs': scene_path}
    counts = {}
    for group, root in groups.items():
        entries = manifest[group]
        if not isinstance(entries, dict) or (group != 'assets' and not entries):
            raise ValueError('Empty or invalid manifest hash group: ' + group)
        for relative, expected in entries.items():
            if not re.fullmatch(r'[0-9a-f]{64}', expected):
                raise ValueError('Invalid SHA256 for ' + relative)
            actual = sha256_file(contained_file(root, relative))
            if actual != expected:
                raise ValueError(f'Stale export: {group}/{relative} hash mismatch')
        counts[group] = len(entries)
    scene = json.loads((scene_path / 'scene.json').read_text())
    required = {'scene.bin', 'scene.json', 'lighting.json'}
    required.update(record['tex']['file'] for record in scene['records'] if record.get('tex'))
    if missing := required.difference(manifest['outputs']):
        raise ValueError('Unhashed scene outputs: ' + ', '.join(sorted(missing)))
    if sha256_file(lighting_path) != manifest['outputs']['lighting.json']:
        raise ValueError('Requested lighting differs from the captured scene lighting')
    return {'verified': True, 'manifestSha256': sha256_file(manifest_path),
            'distRoot': str(source_root), 'era': manifest.get('era'), 'files': counts}


def texture_key(desc):
    return desc['file'], bool(desc.get('flipY', True))


class SceneRenderer:
    def __init__(self, scene_path, lighting, width, height, mask_regex=None):
        self.path, self.width, self.height = scene_path, width, height
        self.scene = json.loads((scene_path / 'scene.json').read_text())
        self.records, self.lighting = self.scene['records'], lighting
        self.mask = re.compile(mask_regex) if mask_regex is not None else None
        self.selected = [bool(self.mask and self.mask.search(r.get('name', ''))) for r in self.records]
        if self.mask is not None and not any(self.selected):
            raise ValueError('The material mask did not match any scene records')
        if self.scene.get('stride') != 12:
            raise ValueError('Expected scene stride12: position3,normal3,UV2,RGBA4')
        raw = np.fromfile(scene_path / 'scene.bin', dtype='<f4')
        if not raw.size or raw.size % 12 or not np.isfinite(raw).all():
            raise ValueError('Invalid, empty or nonfinite vertex buffer')
        vertices = raw.reshape(-1, 12)
        self.centres = []
        for r in self.records:
            if not isinstance(r['first'], int) or not isinstance(r['count'], int) or r['first'] < 0 or r['count'] < 0 or r['first'] + r['count'] > len(vertices):
                raise ValueError('Invalid record vertex range: ' + str(r.get('name')))
            primitive = r.get('primitive', 'triangles')
            if primitive not in ['triangles', 'lines'] or r['count'] % (2 if primitive == 'lines' else 3):
                raise ValueError('Invalid record primitive/count: ' + str(r.get('name')))
            points = vertices[r['first']:r['first'] + r['count'], :3]
            self.centres.append((points.min(axis=0) + points.max(axis=0)) * .5 if len(points) else floats([0, 0, 0]))
        bounds = [vertices[:, :3].min(axis=0).tolist(), vertices[:, :3].max(axis=0).tolist()]
        self.diagnostics = {
            'records': len(self.records), 'vertices': len(vertices),
            'triangles': sum(r['count'] // 3 for r in self.records if r.get('primitive') != 'lines'),
            'lineSegments': sum(r['count'] // 2 for r in self.records if r.get('primitive') == 'lines'),
            'validBounds': True, 'boundsMetres': bounds,
            'geometrySha256': hashlib.sha256(memoryview(raw)).hexdigest(),
            'sceneJsonSha256': hashlib.sha256((scene_path / 'scene.json').read_bytes()).hexdigest(),
        }
        if self.mask:
            self.diagnostics['selectedRecords'] = [r['name'] for r, selected in zip(self.records, self.selected) if selected]
            self.diagnostics['selectedTriangles'] = sum(r['count'] // 3 for r, selected in zip(self.records, self.selected) if selected and r.get('primitive') != 'lines')
        self.vao, self.buffer = gen(glGenVertexArrays), gen(glGenBuffers)
        glBindVertexArray(self.vao)
        glBindBuffer(0x8892, self.buffer)
        glBufferData(0x8892, raw.nbytes, raw.ctypes.data, 0x88E4)
        for index, size, offset in [(0, 3, 0), (1, 3, 12), (2, 2, 24), (3, 4, 32)]:
            glEnableVertexAttribArray(index)
            glVertexAttribPointer(index, size, 0x1406, 0, 48, offset)
        grid_shader = self.scene.get('retrowaveShader') or 'vec3 retrowaveGround(vec3 p){return vec3(0.);}\nfloat retrowaveGroundMask(vec3 p,float h){return 0.;}'
        if any(r.get('retrowaveGround') for r in self.records) and not self.scene.get('retrowaveShader'):
            raise ValueError('Retrowave ground requires its captured production shader')
        self.program = prog(VERTEX, FRAGMENT.replace('// RETROWAVE_SHADER', grid_shader))
        self.uniforms = Uniforms(self.program)
        self.skies, self.textures, self.texture_wrap = {}, {}, {}
        glPixelStorei(0x0CF5, 1)  # GL_UNPACK_ALIGNMENT
        for record in self.records:
            desc = record.get('tex')
            if not desc or texture_key(desc) in self.textures:
                continue
            texture_path = (scene_path / desc['file']).resolve()
            if not texture_path.is_relative_to(scene_path):
                raise ValueError('Texture must belong to the frozen scene: ' + desc['file'])
            with Image.open(texture_path) as source:
                pixels = np.asarray(source.convert('RGBA'))
                if desc.get('flipY', True):
                    pixels = np.flip(pixels, 0)
                pixels = np.ascontiguousarray(pixels)
            height_px, width_px = pixels.shape[:2]
            texture = gen(glGenTextures)
            self.textures[texture_key(desc)] = texture
            glBindTexture(0x0DE1, texture)
            glTexImage2D(0x0DE1, 0, 0x1908, width_px, height_px, 0, 0x1908, 0x1401, pixels.ctypes.data)
            glGenerateMipmap(0x0DE1)
            glTexParameteri(0x0DE1, 0x2801, 0x2703)
            glTexParameteri(0x0DE1, 0x2800, 0x2601)
        self.diagnostics['textures'] = len(self.textures)
        glDisable(0x0BD0)  # GL_DITHER; masks must have exact zero backgrounds.
        glEnable(0x0B71)
        glDepthFunc(0x0203)
        check_gl('Scene upload')

    def sky(self, config, projection, view):
        fragment = config['fragment']
        if fragment not in self.skies:
            adapted = re.sub(r'\bvarying\s+vec3\s+ray\s*;', 'in vec3 ray;\nout vec4 nativeSkyColor;', fragment)
            if adapted == fragment:
                raise ValueError('The production sky fragment must declare varying vec3 ray')
            adapted = adapted.replace('gl_FragColor', 'nativeSkyColor').replace('texture2D(', 'texture(')
            program = prog(SKY_VERTEX, HEAD + adapted)
            self.skies[fragment] = (program, Uniforms(program))
        program, uniforms = self.skies[fragment]
        glUseProgram(program)
        orientation = np.eye(4, dtype=np.float32)
        orientation[:3, :3] = view[:3, :3].T
        uniforms.matrix('inverseProjection', np.linalg.inv(projection))
        uniforms.matrix('cameraOrientation', orientation)
        for name, value in config['uniforms'].items():
            uniforms.value(name, value)
        glDisable(0x0B71)
        glDisable(0x0B44)
        glDepthMask(0)
        glDrawArrays(0x0004, 0, 3)

    def render(self, camera, lighting_key):
        cam = {**self.scene.get('cam', {}), **camera}
        if len(cam.get('eye', [])) != 3 or len(cam.get('look', [])) != 3:
            raise ValueError('Each camera needs eye/look world-space vectors')
        view = look_at(cam['eye'], cam['look'])
        projection = perspective(cam['fov'], self.width / self.height, cam.get('near', .065), cam.get('far', 2250.))
        projection[1, 2] += float(cam.get('lensShift', 0))
        config = self.lighting[lighting_key]
        glBindVertexArray(self.vao)
        glViewport(0, 0, self.width, self.height)
        glDepthMask(1)
        glDisable(0x0BE2)
        glClearColor(0, 0, 0, 1)
        glClear(0x4000 | 0x0100)
        if self.mask is None:
            self.sky(config, projection, view)
        glDepthMask(1)
        glEnable(0x0B71)
        glUseProgram(self.program)
        uniform = self.uniforms
        uniform.matrix('view', view)
        uniform.matrix('projection', projection)
        glUniform1i(uniform.location('atlas'), 0)
        glActiveTexture(0x84C0)
        hemi, key, fill = config['lights'][:3]
        irradiance_scale = 1 / math.pi
        for name, value in {
            'hemiSky': floats(hemi['color']) * hemi['intensity'] * irradiance_scale,
            'hemiGround': floats(hemi['groundColor']) * hemi['intensity'] * irradiance_scale,
            'keyColor': floats(key['color']) * key['intensity'] * irradiance_scale,
            'fillColor': floats(fill['color']) * fill['intensity'] * irradiance_scale,
            'keyDirection': unit(floats(key['position']) - floats(key.get('target', [0, 0, 0]))),
            'fillDirection': unit(floats(fill.get('position', [14, 12, 25])) - floats(fill.get('target', [0, 0, 0]))),
            'exposure': config.get('exposure', 1), 'maskMode': int(self.mask is not None),
        }.items():
            uniform.value(name, value)
        fog = config.get('fog') or {}
        for name, value in {'fogColor': fog.get('color', [0, 0, 0]), 'fogNear': fog.get('near', 140),
                            'fogFar': fog.get('far', 1500), 'fogDensity': fog.get('density', 0)}.items():
            uniform.value(name, value)
        for transparent in [False, True]:
            if transparent:
                glEnable(0x0BE2)
                glBlendFunc(0x0302, 0x0303)
            else:
                glDisable(0x0BE2)
            indices = [index for index, record in enumerate(self.records) if bool(record.get('transparent')) == transparent]
            if transparent:
                indices.sort(key=lambda index: (self.records[index].get('renderOrder', 0), float(view[2, :3] @ self.centres[index])))
            for index in indices:
                record = self.records[index]
                side = record.get('side', 0)
                if side == 2:
                    glDisable(0x0B44)
                else:
                    glEnable(0x0B44)
                    glCullFace(0x0405 if side == 0 else 0x0404)
                glDepthMask(int(record.get('depthWrite', not transparent)))
                (glEnable if record.get('depthTest', True) else glDisable)(0x0B71)
                if record.get('polygonOffset', False):
                    glEnable(0x8037)
                    glPolygonOffset(record.get('polygonOffsetFactor', 0), record.get('polygonOffsetUnits', 0))
                else:
                    glDisable(0x8037)
                desc = record.get('tex')
                texture = self.textures[texture_key(desc)] if desc else 0
                glBindTexture(0x0DE1, texture)
                if desc:
                    wrapping = tuple(wrap_enum(v) for v in desc.get('wrap', [False, False]))
                    if self.texture_wrap.get(texture) != wrapping:
                        glTexParameteri(0x0DE1, 0x2802, wrapping[0])
                        glTexParameteri(0x0DE1, 0x2803, wrapping[1])
                        self.texture_wrap[texture] = wrapping
                for name, value in {
                    'rep': desc.get('repeat', [1, 1]) if desc else [1, 1],
                    'off': desc.get('offset', [0, 0]) if desc else [0, 0],
                    'base': record.get('color', [1, 1, 1]), 'emit': record.get('emissive', [0, 0, 0]),
                    'alpha': record.get('alpha', 1), 'cut': record.get('cut', 0),
                    'hasMap': int(bool(desc)), 'basic': int(record.get('basic', False)),
                    'mapSrgb': int(bool(desc) and desc.get('colorSpace', 'srgb') in ['srgb', 3001]),
                    'emitTex': int(record.get('emissiveMap', record.get('emmapped', False))),
                    'hasFog': int(bool(fog) and record.get('fog', True)),
                    'selected': int(self.selected[index]),
                    'retroGround': int(record.get('retrowaveGround', False)),
                    'retroMaxHeight': record.get('retrowaveGroundMaxHeight', 0),
                }.items():
                    uniform.value(name, value)
                glDrawArrays(0x0001 if record.get('primitive') == 'lines' else 0x0004, record['first'], record['count'])
        glDepthMask(1)
        glFinish()
        pixels = np.zeros((self.height, self.width, 4), dtype=np.uint8)
        glReadPixels(0, 0, self.width, self.height, 0x1908, 0x1401, pixels.ctypes.data)
        check_gl('Camera draw/readback')
        return np.flip(pixels, 0).copy()


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('scene', type=Path)
    parser.add_argument('ids', nargs='*', help='Camera IDs, or all cameras when omitted')
    parser.add_argument('--cameras', required=True, type=Path)
    parser.add_argument('--lighting', required=True, type=Path)
    parser.add_argument('--output-dir', required=True, type=Path)
    parser.add_argument('--prefix', help='Output filename prefix, default: scene folder name')
    parser.add_argument('--mode', help='Override each camera lighting mode')
    parser.add_argument('--area', help='Override each camera lighting area')
    parser.add_argument('--width', type=int, default=1920)
    parser.add_argument('--height', type=int, default=1152)
    parser.add_argument('--output-width', type=int, default=960)
    parser.add_argument('--output-height', type=int, default=576)
    parser.add_argument('--mask-regex', help='White selected materials, black remaining geometry/sky; no fog')
    parser.add_argument('--receipt', type=Path, help='Optional receipt filename')
    args = parser.parse_intermixed_args()
    args.scene = args.scene.resolve()
    cameras = json.loads(args.cameras.read_text())
    lighting = json.loads(args.lighting.read_text())
    ids = args.ids or list(cameras)
    prefix = (args.prefix or args.scene.name).rstrip('-')
    if not ids or any(name not in cameras for name in ids):
        parser.error('Unknown or empty camera selection')
    if any(not re.fullmatch(r'[A-Za-z0-9_.-]+', name) for name in [prefix, *ids]):
        parser.error('Camera IDs and prefix must be safe filename components')
    if min(args.width, args.height, args.output_width, args.output_height) <= 0 or abs(args.width / args.height - args.output_width / args.output_height) > 1e-8:
        parser.error('Render and output dimensions must have the same positive aspect ratio')
    verified_manifest = verify_manifest(args.scene, args.lighting.resolve())
    args.output_dir.mkdir(parents=True, exist_ok=True)
    frames = []
    with GLContext(args.width, args.height) as context:
        renderer = SceneRenderer(args.scene, lighting, args.width, args.height, args.mask_regex)
        print(json.dumps({'renderer': context.renderer, 'version': context.version, 'depthBits': context.depth_bits,
                          **renderer.diagnostics}), flush=True)
        for name in ids:
            camera = cameras[name]
            mode = args.mode or camera.get('mode', os.getenv('SKY_MODE', 'day'))
            if not re.fullmatch(r'[A-Za-z0-9_.-]+', mode):
                raise ValueError('Unsafe lighting mode filename component')
            key = (args.area or camera.get('area', os.getenv('SKY_AREA', 'outdoor'))) + '-' + mode
            if key not in lighting:
                raise ValueError('Missing captured lighting configuration: ' + key)
            pixels = renderer.render(camera, key)
            output = args.output_dir / f'{prefix}-{name}-{mode}.png'
            record = {'id': name, 'file': str(output.resolve()), 'lighting': key, 'camera': camera}
            if args.mask_regex is not None:
                mask = pixels[:, :, 0]
                ys, xs = np.nonzero(mask)
                record.update({'pixels': len(xs), 'brightPixels': int(np.count_nonzero(mask >= 128)),
                               'coverage': len(xs) / mask.size,
                               'boundsPixels': [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if len(xs) else None})
                result = Image.fromarray(mask)
            else:
                result = Image.fromarray(pixels[:, :, :3])
            result.resize((args.output_width, args.output_height), Image.Resampling.LANCZOS).save(output)
            record['sha256'] = hashlib.sha256(output.read_bytes()).hexdigest()
            frames.append(record)
            print(f'Rendered {output.name}' + (f' ({record["pixels"]} mask pixels)' if args.mask_regex is not None else ''), flush=True)
        receipt = {
            'schema': 1, 'scene': str(args.scene), 'nativeRenderer': context.renderer, 'glesVersion': context.version,
            'depthBits': context.depth_bits, 'renderSize': [args.width, args.height],
            'outputSize': [args.output_width, args.output_height], 'diagnostics': renderer.diagnostics,
            'manifest': verified_manifest,
            'frames': frames, 'maskRegex': args.mask_regex,
            'rendererSha256': hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),
            'bindingsSha256': hashlib.sha256(Path(__file__).with_name('gl.py').read_bytes()).hexdigest(),
            'lightingSha256': hashlib.sha256(args.lighting.read_bytes()).hexdigest(),
            'projection': 'Separate float32 view/projection; production .065m near and2250m far unless camera overrides.',
            'limits': 'Software GLES, approximate Lambert/ACES material lighting, no local shadows. Masks measure geometric visibility without fog. Not browser GPU validation.',
        }
    destination = args.receipt or args.output_dir / f'{prefix}-render-receipt.json'
    destination.write_text(json.dumps(receipt, indent=2) + '\n')
    print('Receipt: ' + str(destination.resolve()), flush=True)


if __name__ == '__main__':
    main()
