// Lightweight neighborhood blocks share their visible and collision footprints.
export const portalHouses=[
 // Preserve the small neighborhood homes south of the relocated dam.
 [-510,25,3.1,38],[-430,25,4.4,47],[-510,130,3.5,41],[-430,130,3.2,48]
].map(([x,z,height,width])=>({x,z,height,width,bounds:[x-width/2,z-12,x+width/2,z+12]}));

export const backgroundBuildings=[
 // The first block backs the 76 forecourt. The second ends at St. Cyril’s west garden.
 [-355,708,64,36,6],[-535,665,98,96,6],
 // Restore the original north-Ventura frontage in front of Fashion Square.
 [875,446,120,81,9],[1035,411,140,80,8],[910,688,65,50,6],
 // Leave separate frontage for Mulberry and Blockbuster, directly south of
 // Angelyne and Optimus. The eastern block starts beyond the video store lot.
 [1095,688.5,130,51,11],[305,873,124,88,8],
 // Mobil's swapped east-side forecourt now occupies the original block.
 [720,1040,130,77,6]
].map(([x,z,width,depth,height])=>({height,bounds:[x-width/2,z-depth/2,x+width/2,z+depth/2]}));

export const sceneryBuildingBounds=[...portalHouses,...backgroundBuildings].map(b=>b.bounds);
