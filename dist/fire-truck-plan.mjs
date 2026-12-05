// Vehicle-local measurements are metres. The truck faces local -Z, with y=0
// at tire contact. The raised aerial is a playful viewpoint, not a road-clearance
// obstacle; ground collision uses the conventional cab/equipment body below.
export const fireTruckSpec=Object.freeze({
 id:'lafd-truck-88',profile:'Ladder Truck 88',name:'LAFD Truck 88 · extended ladder',
 body:Object.freeze({halfLength:4.75,halfWidth:1.48,height:3.35,wheelbase:4.45,doorAlong:3.05,driverEye:2.5}),
 handling:Object.freeze({forwardSpeed:13,reverseSpeed:3.7,acceleration:3.6,reverseAcceleration:2.4,brake:9.5}),
 ladder:Object.freeze({pivot:Object.freeze([0,2.4,1.05]),tip:Object.freeze([0,22.8,3.7]),
  basketDeck:Object.freeze([0,22.95,4.02]),basketWidth:1.64,basketDepth:1.60}),
 // Stand near the basket's forward inside edge so its rails stay low in view.
 camera:Object.freeze({type:'ladder',eye:Object.freeze([0,24.5,3.45]),pitch:-.36}),
 wheelCenters:Object.freeze([-3.05,1.38,2.65].flatMap(z=>[-1,1].map(side=>Object.freeze([side*1.15,.49,z]))))
});
