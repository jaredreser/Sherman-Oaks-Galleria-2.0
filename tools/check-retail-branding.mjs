import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {drawRetailBrand, retailBrandSpecs} from '../dist/retail-branding.mjs';

// Record real painter output in a small Canvas-compatible vector sink. Curves
// are sampled only for independent ink probes; production keeps cubic curves.
function canvasSink() {
  const paints = [], points = [], stack = [];
  let tx = 0, ty = 0, sx = 1, sy = 1, paths = [], current = [];
  const point = (x, y) => {
    const p = [tx + sx * x, ty + sy * y];
    assert(p.every(Number.isFinite), 'all artwork coordinates must be finite');
    points.push(p);
    return p;
  };
  const ctx = {
    fillStyle: '#123456',
    save() { stack.push([tx, ty, sx, sy, this.fillStyle]); },
    restore() { [tx, ty, sx, sy, this.fillStyle] = stack.pop(); },
    translate(x, y) { tx += sx * x; ty += sy * y; },
    scale(x, y) { sx *= x; sy *= y; },
    beginPath() { paths = []; current = []; },
    moveTo(x, y) { current = [point(x, y)]; paths.push(current); },
    lineTo(x, y) { current.push(point(x, y)); },
    bezierCurveTo(a, b, c, d, e, f) {
      const p0 = current.at(-1), p1 = point(a, b), p2 = point(c, d), p3 = point(e, f);
      for (let k = 1; k <= 32; k++) {
        const t = k / 32, u = 1 - t;
        current.push([0, 1].map(i => u ** 3 * p0[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t ** 3 * p3[i]));
      }
    },
    closePath() { if (current.length) current.push(current[0]); },
    fill(rule) { paints.push({paths, rule, color: this.fillStyle}); },
  };
  const winding = (path, [x, y]) => {
    let count = 0;
    for (let i = 0; i < path.length; i++) {
      const a = path[i], b = path[(i + 1) % path.length];
      const side = (b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1]);
      if (a[1] <= y && b[1] > y && side > 0) count++;
      if (a[1] > y && b[1] <= y && side < 0) count--;
    }
    return count;
  };
  const inkAt = p => {
    let color = '#ffffff';
    for (const paint of paints) {
      const count = paint.paths.reduce((n, path) => n + winding(path, p), 0);
      if (paint.rule === 'evenodd' ? Math.abs(count) % 2 : count !== 0) color = paint.color;
    }
    return color;
  };
  return {ctx, paints, points, inkAt, stack};
}

assert.deepEqual(Object.keys(retailBrandSpecs), ['target', 'wendys', 'costco', 'cvs', 'fedex', 'marshalls']);
let layouts = 0;
for (const [id, spec] of Object.entries(retailBrandSpecs)) {
  const svg = await readFile(new URL(`../dist/retail-branding/${id}.svg`, import.meta.url), 'utf8');
  assert(!/<(?:text|image|script)\b|href=|url\(/i.test(svg), `${id}: local vector-only asset`);
  for (const [x, y, width, height] of [[4, 4, 508, 60], [18, 27, 160, 230], [0, 0, spec.aspect * 100, 100]]) {
    const sink = canvasSink();
    assert.equal(drawRetailBrand(sink.ctx, id, x, y, width, height), true);
    assert.equal(sink.ctx.fillStyle, '#123456', `${id}: caller ink restored`);
    assert.equal(sink.stack.length, 0, `${id}: caller transform restored`);
    assert(sink.paints.length > 0, `${id}: paints synchronously`);
    assert.deepEqual([...new Set(sink.paints.map(p => p.color))].sort(), [...spec.colors].sort());
    for (const [px, py] of sink.points) {
      assert(px >= x - .002 && px <= x + width + .002 && py >= y - .002 && py <= y + height + .002, `${id}: remains within its atlas cell`);
    }
    layouts++;
  }
}

// Specific brand details that generic text or an incorrectly closed path loses.
const target = canvasSink();
drawRetailBrand(target.ctx, 'target', 0, 0, 159.7, 45.4);
assert.equal(target.inkAt([22.8, 22.7]), '#cc0000', 'Target central disc');
assert.equal(target.inkAt([34, 22.7]), '#ffffff', 'Target open white ring');
assert.equal(target.inkAt([42, 22.7]), '#cc0000', 'Target outer ring');
const fedex = canvasSink();
drawRetailBrand(fedex.ctx, 'fedex', 0, 0, 2300, 704);
assert.equal(fedex.inkAt([1750, 460]), '#ffffff', 'FedEx arrow shaft stays open');
assert.equal(fedex.inkAt([1875, 460]), '#ffffff', 'FedEx arrow tip stays open');
assert.equal(fedex.inkAt([1940, 460]), '#ff6600', 'FedEx orange x surrounds the arrow');
assert.equal(fedex.inkAt([100, 400]), '#4d148c', 'FedEx purple F');
const wendys = canvasSink();
drawRetailBrand(wendys.ctx, 'wendys', 0, 0, 344, 290.471);
assert.equal(wendys.inkAt([168, 24]), '#cf202e', 'Wendy red hair');
assert.equal(wendys.inkAt([170, 90]), '#f4d3d6', 'Wendy illustrated portrait');
assert(wendys.paints.some(p => p.color === '#00a0dd'), 'Wendy blue ribbons are retained');
console.log(`Retail branding passed: six retained SVGs, ${layouts} aspect-preserving atlas layouts, caller-state isolation, Target rings, Wendy portrait and FedEx arrow.`);
