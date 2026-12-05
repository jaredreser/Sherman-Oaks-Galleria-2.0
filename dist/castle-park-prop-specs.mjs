// Local metres. Fronts face +Z before the placement's yaw is applied.
// Solid bounds follow low bodies; visual bounds also include overhead rotors,
// roof eaves and dragon details. Keep this data free of rendering dependencies.
export const castleParkPropSpecs=Object.freeze({
 'windmill':Object.freeze({bounds:[-1.6,-1.5,1.6,1.5],airBounds:[-2.85,-1.65,2.85,1.95],height:6.5}),
 'dragon-castle':Object.freeze({bounds:[-2.8,-2.5,2.8,2.5],airBounds:[-2.8,-2.5,2.8,2.5],height:5.6}),
 'red-barn':Object.freeze({bounds:[-2.2,-1.6,2.2,1.82],airBounds:[-2.38,-1.75,2.38,1.82],height:3.9}),
 'lighthouse':Object.freeze({bounds:[-1,-1,1,1],airBounds:[-1.1,-1.1,1.1,1.1],height:5.9}),
 'candy-house':Object.freeze({bounds:[-2.45,-1.8,2.45,1.8],airBounds:[-2.45,-1.8,2.45,1.8],height:4.6}),
 'haunted-house':Object.freeze({bounds:[-2.2,-2.2,2.2,1.85],airBounds:[-2.3,-2.24,2.3,1.95],height:5.1})
});
export {castleParkPropSpecs as castlePropSpecs,castleParkPropSpecs as propSpecs};
