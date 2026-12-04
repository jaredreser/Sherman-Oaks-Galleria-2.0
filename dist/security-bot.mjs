import * as T from './vendor/three.module.min.js';

const up = new T.Vector3(0, 1, 0);
const identity = new T.Quaternion();
const unit = new T.Vector3(1, 1, 1);

// The stamping dies on the body, head and instrument bezel share an octagonal profile.
function stampRing(y, w, d, cut, cx = 0, cz = 0) {
  return [
    [-w + cut, d], [w - cut, d], [w, d - cut], [w, -d + cut],
    [w - cut, -d], [-w + cut, -d], [-w, -d + cut], [-w, d - cut]
  ].map(([x, z]) => [x + cx, y, z + cz]);
}

function shell(rings) {
  const vertices = [];
  const triangle = (a, b, c) => vertices.push(...a, ...b, ...c);
  const last = rings.length - 1;
  const n = rings[0].length;
  for (let i = 1; i < n - 1; i++) {
    triangle(rings[0][0], rings[0][i + 1], rings[0][i]);
    triangle(rings[last][0], rings[last][i], rings[last][i + 1]);
  }
  for (let k = 0; k < last; k++) {
    const lower = rings[k], upper = rings[k + 1];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      triangle(lower[i], lower[j], upper[j]);
      triangle(lower[i], upper[j], upper[i]);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geometry.computeVertexNormals();
  return geometry;
}

// A single immutable luminance map models the convex glass highlight and dark gasket.
function visorGlass() {
  const w = 64, h = 32, pixels = new Uint8Array(w*h*4);
  for (let y=0; y<h; y++) for (let x=0; x<w; x++) {
    const v = (y+.5)/h, u = (x+.5)/w;
    const glow = Math.exp(-((v-.50)**2)/.12);
    const crown = Math.exp(-((v-.84)**2)/.006);
    const reflectedBar = Math.max(0,1-Math.abs(u-.12-v*.34)*17);
    const tone = Math.min(255,61+130*glow+110*crown+26*reflectedBar);
    pixels.set([tone,tone,tone,255], 4*(y*w+x));
  }
  const map = new T.DataTexture(pixels,w,h);
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}

export function buildSecurityBot({add, at, material, reflections = null}, center, yaw = 0) {
  const origin = at(center, 0);
  const heading = new T.Quaternion().setFromAxisAngle(up, yaw);
  const box = new T.BoxGeometry();
  const drum = new T.CylinderGeometry(1, 1, 1, 10);
  const steel = material('protector brushed aluminum', 0xa7adb4, {metalness: .35, roughness: .43, envMap: reflections, envMapIntensity: .52});
  const silver = material('protector polished edges', 0xd3d8d9, {metalness: .42, roughness: .28, envMap: reflections, envMapIntensity: .62});
  const dark = material('protector blued steel', 0x48515a, {metalness: .32, roughness: .46});
  const rubber = material('protector vulcanized rubber', 0x23262b, {roughness: .91});
  const amber = material('protector beacon', 0xffba34, {emissive: 0xff7e0c, emissiveIntensity: .72});
  const lamp = material('protector sealed beam', 0xffefd3, {emissive: 0xffe8ba, emissiveIntensity: .78});
  const glass = visorGlass();
  const lenses = ['left','middle','right'].map(side => material('protector lens ' + side, 0x9a0c19,
    {map: glass, emissiveMap: glass, emissive: 0xff1227, emissiveIntensity: .33, roughness: .25, metalness: .15}));
  function place(geometry, mat, x, y, z, rotation = identity, scale = unit) {
    add(geometry, mat, new T.Vector3(x,y,z).applyQuaternion(heading).add(origin),
      heading.clone().multiply(rotation), scale);
  }
  function block(mat, x, y, z, w, h, d, rotation) {
    place(box, mat, x, y, z, rotation, new T.Vector3(w,h,d));
  }
  function rod(mat, a, b, radius, square = false) {
    const start = new T.Vector3(...a), end = new T.Vector3(...b);
    const delta = end.clone().sub(start), length = delta.length();
    const midpoint = start.lerp(end, .5);
    place(square ? box : drum, mat, midpoint.x, midpoint.y, midpoint.z,
      new T.Quaternion().setFromUnitVectors(up, delta.normalize()), new T.Vector3(radius, length, radius));
  }
  function pressing(mat, ...levels) {
    place(shell(levels.map(level => stampRing(...level))), mat, 0,0,0);
  }
  const axle = new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1), Math.PI / 2);
  const xAxis = new T.Vector3(1,0,0);
  function axleCap(mat, x, y, z, r, width) {
    place(drum, mat, x,y,z, axle, new T.Vector3(r,width,r));
  }

  // An inclined prow and flat contact patch give the tank belts their silhouette.
  // The cross section goes around the track in the YZ plane, normal toward +X.
  const belt = [[.0155,.32],[.105,.425],[.24,.461],[.46,.337],[.505,.238],
    [.505,-.272],[.416,-.392],[.233,-.442],[.105,-.406],[.0155,-.306]].reverse();
  for (const s of [-1,1]) {
    const x = s * .494;
    const ring = (wall) => belt.map(([y,z]) => [x + wall, y, z]);
    place(shell([ring(-.116), ring(.116)]), rubber, 0,0,0);
    const out = x + s * .119;
    for (const [y,z,r] of [[.25,.30,.132],[.205,.086,.119],[.205,-.12,.119],[.275,-.291,.118]]) {
      axleCap(dark, out,y,z,r,.017);
      axleCap(steel, out + s*.012,y,z,r*.46,.018);
      axleCap(dark, out + s*.025,y,z,r*.22,.011);
    }
    const edges = belt.map(([y,z], i) => {
      const [nextY,nextZ] = belt[(i+1) % belt.length];
      return {y,z, dy:nextY-y, dz:nextZ-z, length:Math.hypot(nextY-y,nextZ-z)};
    });
    const perimeter = edges.reduce((sum, e) => sum+e.length, 0);
    const count = Math.round(perimeter / .090);
    let pathAt = 0, index = 0;
    for (let i = 0; i < count; i++) {
      const dist = perimeter * (i+.5) / count;
      while (dist > pathAt + edges[index].length) pathAt += edges[index++].length;
      const edge = edges[index], t = (dist-pathAt)/edge.length;
      const angle = -Math.atan2(edge.dy, edge.dz);
      block(dark, x,edge.y+edge.dy*t,edge.z+edge.dz*t,.256,.031,.048,
        new T.Quaternion().setFromAxisAngle(xAxis, angle));
    }
  }

  pressing(dark, [.16,.30,.31,.065], [.22,.356,.37,.08], [.45,.356,.37,.08]);
  pressing(steel, [.24,.326,.372,.052], [.29,.354,.394,.064], [.44,.35,.38,.064], [.54,.30,.322,.055]);
  block(dark,0,.315,.395,.46,.035,.012);
  for (let i=0; i<3; i++) block(dark,.19,.435+i*.024,.38-i*.013,.155,.009,.015);
  pressing(dark, [.48,.254,.20,.06], [.56,.254,.20,.06]);
  pressing(steel, [.51,.30,.259,.065], [.57,.379,.301,.075], [.735,.382,.303,.076]);
  for (const s of [-1,1]) {
    block(dark,s*.164,.628,.31,.267,.126,.027);
    block(silver,s*.164,.628,.327,.249,.111,.011);
    block(lamp,s*.164,.628,.334,.221,.086,.008);
  }

  // The black waist reveal separates the flared upper tooling from the lamp chassis.
  pressing(dark, [.718,.369,.298,.074], [.755,.388,.312,.078]);
  pressing(steel, [.751,.392,.315,.081], [.794,.405,.33,.082],
    [1.209,.296,.226,.059], [1.259,.284,.212,.058]);
  // These panels and grilles lie flush with the sloping faceplate.
  const faceTilt = new T.Quaternion().setFromAxisAngle(xAxis,-.245);
  const faceZ = y => .330 - (y-.794)*.250;
  function panel(mat,x,y,w,h,depth=.008,offset=0) {
    block(mat,x,y,faceZ(y)+depth*.5+offset,w,h,depth,faceTilt);
  }
  panel(dark,0,.986,.074,.398,.012);
  panel(silver,-.137,1.024,.169,.320,.010);
  panel(dark,-.137,.943,.113,.085,.008,.011);
  for (let n=0; n<4; n++) panel(steel,-.137,.915+n*.018,.097,.005,.008,.018);
  panel(dark,.143,1.144,.147,.089,.009);
  for (let n=0; n<4; n++) panel(steel,.143,1.118+n*.017,.128,.005,.009,.009);
  for (let n=0; n<3; n++) panel(silver,.148,.867+n*.018,.079,.006,.01);
  panel(lamp,-.024,1.166,.014,.021,.008,.014);
  panel(amber,.001,1.166,.014,.021,.008,.014);

  for (const s of [-1,1]) {
    // The elbow folds LOW. The polished forearm pistons return to an upright pincer.
    const elbow = [s*.509,.768,.117], wrist = [s*.559,1.203,.196];
    const hose = [[s*.20,1.21,-.101], [s*.239,1.293,-.102], [s*.277,1.31,-.099],
      [s*.315,1.296,-.09], [s*.347,1.225,-.077]];
    for (let i=1; i<hose.length; i++) rod(rubber,hose[i-1],hose[i],.019);
    axleCap(dark,s*.352,1.166,-.061,.102,.145);
    axleCap(silver,s*.418,1.166,-.061,.068,.033);
    rod(dark,[s*.391,1.155,-.05],elbow,.115,true);
    rod(steel,[s*.415,1.12,-.022],[s*.5,.827,.102],.082,true);
    axleCap(dark,...elbow,.083,.115);
    axleCap(silver,s*.566,.768,.117,.042,.019);
    rod(dark,elbow,wrist,.039);
    for (const dz of [-.052,.052]) {
      rod(silver,[s*.505,.80,.117+dz],[s*.559,1.181,.195+dz],.016);
      rod(steel,[s*.509,.809,.117+dz],[s*.53,.977,.150+dz],.026);
    }
    block(dark,s*.555,1.195,.195,.111,.063,.147);
    rod(silver,[s*.555,1.218,.195],[s*.56,1.279,.202],.039);
    block(steel,s*.56,1.287,.204,.132,.067,.098);
    for (const finger of [-1,1]) {
      const f = finger*.063, upper = finger*.084;
      rod(dark,[s*.56+f,1.303,.203],[s*.56+upper,1.367,.211],.039,true);
      rod(steel,[s*.56+upper,1.364,.211],[s*.56+upper-finger*.013,1.413,.238],.040,true);
      block(silver,s*.56+upper-finger*.025,1.412,.238,.046,.023,.042);
    }
  }

  pressing(dark,[1.242,.224,.163,.059],[1.278,.225,.166,.061]);
  pressing(steel,[1.269,.201,.157,.059],[1.434,.126,.113,.044]);
  pressing(dark,[1.420,.134,.113,.038],[1.482,.136,.113,.039]);
  // Saucer head: a silver lower bowl, deep gasket and three wraparound scanner panes.
  pressing(steel,[1.448,.205,.162,.084],[1.49,.294,.235,.107],[1.566,.455,.313,.13]);
  const chin = new T.Quaternion().setFromAxisAngle(xAxis,.84);
  block(dark,0,1.525,.273,.123,.066,.012,chin);
  block(silver,0,1.525,.280,.10,.048,.011,chin);
  pressing(silver,[1.563,.456,.315,.133],[1.584,.469,.321,.135]);
  pressing(dark,[1.583,.468,.320,.135],[1.674,.468,.320,.135]);
  const outer = stampRing(0,.469,.322,.136);
  function visor(mat,a,b,first,last) {
    const [ax,,az] = a, [bx,,bz] = b;
    const t = (first+last)*.5, dx = bx-ax, dz = bz-az;
    const orientation = new T.Quaternion().setFromAxisAngle(up,-Math.atan2(dz,dx));
    block(mat,ax+dx*t,1.630,az+dz*t,Math.hypot(dx,dz)*(last-first),.067,.010,orientation);
  }
  visor(lenses[0],outer[7],outer[0],.035,.985);
  visor(lenses[2],outer[1],outer[2],.015,.965);
  for(let i=0; i<3; i++) visor(lenses[i],outer[0],outer[1],i/3+.008,(i+1)/3-.008);
  pressing(silver,[1.672,.469,.321,.135],[1.688,.464,.317,.133]);
  pressing(steel,[1.688,.463,.316,.134],[1.762,.371,.25,.112],[1.79,.275,.184,.081]);
  for (const s of [-1,1]) {
    // Long seams on the stamped hood catch the light from either aisle direction.
    rod(silver,[s*.239,1.696,.304],[s*.181,1.767,.233],.008);
    for (let j=0;j<4;j++) block(rubber,s*.468,1.628,-.006-j*.032,.008,.037,.013);
  }
  pressing(dark,[1.786,.081,.068,.023,0,-.016],[1.808,.085,.073,.024,0,-.016]);
  pressing(amber,[1.806,.067,.057,.018,0,-.016],[1.863,.060,.050,.018,0,-.016],
    [1.878,.043,.036,.012,0,-.016]);

  return function setScan(phase) {
    const spot = phase*4-.5;
    lenses.forEach((lens,i) => {
      const peak = phase < 1 ? Math.max(0,1-Math.abs(spot-i)) : 0;
      lens.emissiveIntensity = .33 + 1.48*peak;
    });
  };
}
