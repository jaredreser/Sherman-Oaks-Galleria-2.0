import {sepulvedaParking as parking} from './sepulveda-parking-plan.mjs';
// Raised plaza and the five entry flights share one boundary. The lower
// seven treads are cut out; full-width top landings meet the eighth at1.2m.
// Small landing wedges join stair heads to the existing property outline.
// Route and rendered-triangle checks include the broad front entrance edges.
export const modernPlazaOutline=[[417.6,207.45],[447.6,207.45],[447.6,205.3],[426.525,205.3],[426.525,184.3],[447.6,184.3],[447.6,181.575],[417.0,181.575],[417.6,170.65],[445.2,169.5],[448.8,160.875],[444.6,66.575],[325.2,50.475],[325.2,72.325],[311.4,52.2],[287.4,18.275],[274.8,-6.45],[274.531129,-25.517415],[277.154483,-40.24255],[274.316359,-40.748176],[255.495517,-44.1012],[256.368262,-49.0],[59.4,-49.0],[59.4,76.925],[69.6,76.925],[68.4,92.45],[123.6,264.375],[149.4,264.375],[190.2,396.05],[190.2,474.825],[205.2,482.3],[280.8,482.3],[314.8,487.591311],[314.8,483.88125],[372.8,483.88125],[372.8,502.350622],[382.4,505.783458],[382.4,502.28125],[430.4,502.28125],[430.4,503.684524],[433.314446,497.5],[434.275,497.5],[434.275,495.461682],[434.275,454.0],[436.847333,454.0],[441.0,325.325],[449.4,320.725],[449.4,parking.south],[parking.cover,parking.south],[parking.cover,parking.north],[449.4,parking.north],[449.4,217.225],[417.0,217.225]];

// Three raised edges protect the new driveway notch; the street mouth is open.
export const sepulvedaPlazaEdges=[
 [[449.4,parking.south],[parking.cover,parking.south]],
 [[parking.cover,parking.south],[parking.cover,parking.north]],
 [[parking.cover,parking.north],[449.4,parking.north]]
];
