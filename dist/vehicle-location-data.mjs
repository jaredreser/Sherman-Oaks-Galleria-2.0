// Shared player-facing location clues. Keep this pure so menus and unlock
// messages do not load the world or depend on vehicle/render initialization.
const freeze=Object.freeze;
export const vehicleLocations=freeze([
 ['delorean','Galleria entrance','Look across Ventura from the Galleria entrance steps.','central'],
 ['lafd-truck-88','Fire Station 88','Look in front of Fire Station 88 on Sepulveda.','north'],
 ['ecto-1','Castle Park / Malibu Castle parking','Look in the Castle Park / Malibu Castle parking lot, north of the Galleria on Sepulveda.','north'],
 ['a-team-van','LAVC south parking','Look in the south parking lot at Los Angeles Valley College.','east'],
 ['tmnt-van','Lake Balboa picnic parking','Look in the picnic parking area beside Lake Balboa.','west'],
 ['ferris-ferrari','Fashion Square parking','Look in the parking lot along the south side of Fashion Square.','east'],
 ['kitt','Courtyard Marriott driveway','Look beside the Courtyard Marriott driveway, west of the 405.','central-west'],
 ['batmobile-1989','Executive Tower on Sepulveda','Look along Sepulveda beside the Executive Tower parking garage, south of Ventura.','south'],
 ['optimus-prime','Costco parking','Look in the Costco parking lot, across Sepulveda from Wendy’s.','north'],
 ['angelyne-corvette','Valley Cleaners on Ventura','Look on Ventura beside Valley Cleaners, across from Mulberry Street Pizza.','central-east'],
 ['montana-realty-van','Valley Bank forecourt','Look at Valley Bank, between Encino Car Wash and McDonald’s.','west'],
 ['airwolf','Van Nuys Airport helipad','Look on the helipad at Van Nuys Airport, west of Costco.','northwest'],
 ['jurassic-explorer','Wildlife Reserve entrance','Look beside the Wildlife Reserve entrance, east of Lake Balboa.','west'],
 ['thundertank','Monarch Stadium west parking','Look in the parking row along the west side of Monarch Stadium.','northeast'],
 ['benny-cab','La Reina Theatre on Ventura','Look on Ventura in front of La Reina Theatre.','east'],
 ['mystery-machine','Genesta Park on Ventura','Look along Ventura beside Genesta Park, at the west end of the neighborhood.','west'],
 ['simpsons-sedan','South Hayvenhurst turnaround','Look near the turnaround at the south end of Hayvenhurst Avenue.','southwest'],
 ['inspectormobile','Encino Car Wash on Ventura','Look along Ventura in front of Encino Car Wash.','west'],
 ['kaneda-bike','LAVC gymnastics on East Valley Road','Look along East Valley Road beside the Los Angeles Valley College gymnastics center.','east'],
 ['cobra-hiss','20/20 Video parking','Look in the parking lot at 20/20 Video, just north of Costco.','north'],
 ['flintstones-car','North parking garage roof','Look on the highest deck of the Galleria’s north parking garage.','central'],
 ['jetsons-car','North parking garage roof','Look on the highest deck of the Galleria’s north parking garage.','central']
].map(([id,label,hint,region])=>freeze({id,label,hint,region})));
const locations=new Map(vehicleLocations.map(location=>[location.id,location]));
export const vehicleLocationHint=id=>locations.get(id)?.hint||'';
export const vehicleLocationLabel=id=>locations.get(id)?.label||'';
