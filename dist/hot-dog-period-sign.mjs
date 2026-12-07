import { HOT_DOG_PERIOD_TRACE } from './hot-dog-period-traces.mjs';

// Period drawing plus surviving mall neon construction. This is a referenced
// reconstruction of the 1987 identity, not a photo-exact Sherman Oaks fascia.
function compoundPath(g, paths) {
  g.beginPath();
  for (const pts of paths) {
    if (pts.length < 6) continue;
    g.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
    g.closePath();
  }
}

const FACE = { red: '#8b1427', yellow: '#9b7210', blue: '#103b91' };
const TUBE = { red: '#ff414c', yellow: '#ffe230', blue: '#2c77ff' };
const CORE = { red: '#ffd5bc', yellow: '#fff6ba', blue: '#a8ddff' };

/** Paint a Canvas2D sign atlas cell, with a default 128-pixel height.
 * Geometry has a 6.10:1 ratio, which is preserved at every frontage width.
 * The source mark contains the ON/A oval; no generic font is used anywhere.
 */
export function paintHotDogPeriodSign(g, w, h = 128) {
  const trace = HOT_DOG_PERIOD_TRACE;
  g.save();
  const backdrop = g.createLinearGradient(0, 0, 0, h);
  backdrop.addColorStop(0, '#182335');
  backdrop.addColorStop(0.5, '#101520');
  backdrop.addColorStop(1, '#242233');
  g.fillStyle = backdrop;
  g.fillRect(0, 0, w, h);

  // Thin fascia trim echoes the brand's colors without crowding the wordmark.
  g.fillStyle = '#384153';
  g.fillRect(0, 1, w, 2);
  g.fillStyle = '#e72d37';
  g.fillRect(8, h - 10, Math.max(0, w - 16), 2);
  g.fillStyle = '#f1cf29';
  g.fillRect(8, h - 7, Math.max(0, w - 16), 2);
  g.fillStyle = '#1855c4';
  g.fillRect(8, h - 4, Math.max(0, w - 16), 2);

  const [bx, by, bw, bh] = trace.box;
  const scale = Math.min((w - 24) / bw, (h - 29) / bh);
  const x = (w - bw * scale) / 2;
  const y = (h - 15 - bh * scale) / 2;
  g.translate(x - bx * scale, y - by * scale);
  g.scale(scale, scale);
  g.lineJoin = 'round';
  g.lineCap = 'round';

  // Channel-letter depth and colored metal face.
  for (const glyph of trace.glyphs) {
    g.save();
    g.translate(-2, 3);
    compoundPath(g, glyph.paths);
    g.fillStyle = '#05050a';
    g.lineWidth = 3.2;
    g.strokeStyle = '#05050a';
    g.stroke();
    g.fill('evenodd');
    g.restore();
    compoundPath(g, glyph.paths);
    g.fillStyle = FACE[glyph.color];
    g.fill('evenodd');
  }

  // Tubing is inset into the actual contours rather than a stock text stroke.
  for (const glyph of trace.glyphs) {
    if (glyph.id === 'oval') continue;
    compoundPath(g, glyph.tubePaths);
    g.strokeStyle = TUBE[glyph.color];
    g.lineWidth = 4.8;
    g.shadowColor = TUBE[glyph.color];
    g.shadowBlur = 7.5;
    g.stroke();
    g.shadowBlur = 0;
    g.strokeStyle = CORE[glyph.color];
    g.lineWidth = 1.6;
    g.stroke();
  }

  // The physical-sign variant has white ON/A tubes on a red oval plaque.
  // The old registration drawing uses color hatching, not literal grid art.
  g.beginPath();
  for (const pts of trace.smallStrokes) {
    g.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  }
  g.strokeStyle = '#ff9a71';
  g.shadowColor = '#ff4242';
  g.shadowBlur = 7;
  g.lineWidth = trace.smallStrokeWidth + 2;
  g.stroke();
  g.shadowBlur = 0;
  g.strokeStyle = '#fff0c8';
  g.lineWidth = trace.smallStrokeWidth;
  g.stroke();
  g.restore();
}

export default paintHotDogPeriodSign;
