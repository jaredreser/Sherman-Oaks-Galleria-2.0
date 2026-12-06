// Lightweight neighborhood blocks share their visible and collision footprints.
export const portalHouses=[
 [-330,-207,3.1,38],[-385,-216,4.4,47],[-363,-118,3.5,41],[-440,-131,3.2,48]
].map(([x,z,height,width])=>({x,z,height,width,bounds:[x-width/2,z-12,x+width/2,z+12]}));

export const backgroundBuildings=[
 // The first block backs the 76 forecourt. The second ends at St. Cyril’s west garden.
 [-355,708,64,36,6],[-535,665,98,96,6],
 [875,446,120,81,9],[1035,411,140,80,8],[874,677,100,72,6],
 // Preserve this block's south edge while setting its north facade behind
 // Ventura's sloping sidewalk on the approach to Blockbuster and the pool hall.
 [1043,688.5,162,51,11],[305,873,124,88,8],[596,1040,130,77,6]
].map(([x,z,width,depth,height])=>({height,bounds:[x-width/2,z-depth/2,x+width/2,z+depth/2]}));

export const sceneryBuildingBounds=[...portalHouses,...backgroundBuildings].map(b=>b.bounds);
