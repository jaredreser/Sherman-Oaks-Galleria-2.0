// Keep nearby walls visible while giving distant, closely layered faces more
// depth precision. The far plane still includes the complete valley and sky.
export const cameraNear=.14,cameraFar=2250;

// Painted/printed overlays need a stable depth preference over their backing.
// A small constant bias avoids the excessive pull of a slope-scaled offset on
// distant angled signs. Normal depth tests still let walls/cars hide the art.
export const overlayDepth=Object.freeze({polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-2});
