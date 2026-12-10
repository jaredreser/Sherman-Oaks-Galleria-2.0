// Use only after an object's local placement is final. Visibility, materials,
// instanced data and child animations can still change. Parent movement keeps
// propagating through the normal Three.js world-matrix update path.
export function cacheStaticTransform(object){
 object.updateMatrix();
 object.matrixAutoUpdate=false;
 return object;
}
