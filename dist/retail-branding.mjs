import {retailBrandVectors} from './retail-branding-data.mjs';

// Original logo curves are retained locally in retail-branding/*.svg. The
// storefront lockups omit corporate captions and contain no substituted fonts.
// Target combines its official bullseye and lowercase wordmark horizontally.
// Wendy's retains the red-haired portrait and the exact red script wordmark.
const definitions = {
  target: {
    name: 'Target', primary: '#cc0000', accent: '#ffffff',
    source: 'https://corporate.target.com/media/collection/b-roll-and-press-materials/target-logos',
    vectorSource: 'https://corporate.target.com/assets/images/svg/logo-target-empl.svg',
  },
  wendys: {
    name: "Wendy's", primary: '#cf202e', accent: '#00a0dd',
    source: 'https://www.wendys.com/logos',
    vectorSource: 'https://upload.wikimedia.org/wikipedia/en/3/32/Wendy%27s_full_logo_2012.svg',
    reference: 'https://www.wendys.com/themes/custom/wendys_main/wendys-logo.svg',
  },
  costco: {
    name: 'Costco Wholesale', primary: '#e51937', accent: '#005dab',
    source: 'https://www.costco.com/',
    vectorSource: 'https://upload.wikimedia.org/wikipedia/commons/5/59/Costco_Wholesale_logo_2010-10-26.svg',
    reference: 'https://gdx-assets.costco.com/adobe/assets/urn:aaid:aem:700b4244-1830-4bb4-8c15-89ec75777531/as/Costco-logo-HEX.avif',
  },
  cvs: {
    name: 'CVS', primary: '#cc0000', accent: '#ffffff',
    source: 'https://www.cvs.com/',
    vectorSource: 'https://www.cvs.com/content/dam/enterprise/headless/retail/nav/en/assets/logos/cvs-logo.svg',
  },
  fedex: {
    name: 'FedEx', primary: '#4d148c', accent: '#ff6600',
    source: 'https://www.fedex.com/en-us/home.html',
    vectorSource: 'https://upload.wikimedia.org/wikipedia/commons/b/b9/FedEx_Corporation_-_2016_Logo.svg',
    reference: 'https://www.fedex.com/content/dam/fedex-com/logos/logo.png',
  },
  marshalls: {
    name: 'Marshalls', primary: '#133c60', accent: '#ffffff',
    source: 'https://www.marshalls.com/us/store/index.jsp',
    vectorSource: 'https://upload.wikimedia.org/wikipedia/commons/8/8b/Marshalls_Logo.svg',
    reference: 'https://www.tjx.com/docs/default-source/investor-docs/presentations-and-marketing/company-background.pdf',
  },
};

export const retailBrandSpecs = Object.freeze(Object.fromEntries(
  Object.entries(definitions).map(([id, definition]) => {
    const vector = retailBrandVectors[id];
    return [id, Object.freeze({
      ...definition,
      aspect: vector.width / vector.height,
      colors: Object.freeze([...new Set(vector.paths.map(path => path.color))]),
    })];
  }),
));

/** Paint a centered, proportionally contained mark into an existing sign atlas.
 * The caller supplies the background. All work is synchronous at scene build;
 * there are no remote requests, image decoding, font dependencies or Path2D.
 */
export function drawRetailBrand(context, id, x, y, width, height) {
  const vector = retailBrandVectors[id];
  if (!vector) throw new Error(`Unknown retail brand: ${id}`);
  if (![x, y, width, height].every(Number.isFinite) || width <= 0 || height <= 0) return false;
  const scale = Math.min(width / vector.width, height / vector.height);
  context.save();
  context.translate(x + (width - vector.width * scale) / 2, y + (height - vector.height * scale) / 2);
  context.scale(scale, scale);
  for (const path of vector.paths) {
    context.beginPath();
    for (const command of path.commands) {
      if (command[0] === 'M') context.moveTo(command[1], command[2]);
      else if (command[0] === 'L') context.lineTo(command[1], command[2]);
      else if (command[0] === 'C') context.bezierCurveTo(...command.slice(1));
      else if (command[0] === 'Z') context.closePath();
    }
    context.fillStyle = path.color;
    context.fill(path.rule);
  }
  context.restore();
  return true;
}
