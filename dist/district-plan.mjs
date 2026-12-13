import {junctionSolidHeight} from './ventura-junction-plan.mjs';
import {valleyOutline,valleyGarageOutline,unionBounds,cornerOfficeGroundBlocked} from './ventura-office-corners-plan.mjs';
import {rubinsBounds,rubinsView,rubinsFixture} from './ventura-frontage.mjs';
import {modernSiteHeight} from './modern-galleria-plan.mjs';
import {executiveTower,executiveTowerHeight,towerEntranceStop,towerLobbyStop,towerRoofStop} from './executive-tower-plan.mjs';
import {movieVehicleStops} from './movie-vehicles-plan.mjs';
import {courtyardHotel,courtyardHotelStop} from './courtyard-marriott-plan.mjs';
import {pioneerChicken} from './pioneer-chicken-plan.mjs';
import {liberaceHouse,liberaceSurfaceHeight} from './liberace-house-plan.mjs';
import {hayvenhurstEstate,hayvenhurstSurfaceHeight} from './hayvenhurst-estate-plan.mjs';
import {sevenEleven,sevenElevenFixture} from './seven-eleven-plan.mjs';
import {castlePark,castleParkHeight,castleParkStops} from './castle-park-plan.mjs';
import {laReinaPlan,laReinaHeight} from './la-reina-plan.mjs';
import {hayvenhurstCorners,cornersGroundBlocked} from './hayvenhurst-corners-plan.mjs';
import {venturaDiningStop} from './ventura-dining-plan.mjs';
import {encinoIhop,ihopGroundBlocked} from './encino-ihop-plan.mjs';
import {encinoMcdonalds,mcdonaldsGroundBlocked} from './encino-mcdonalds-plan.mjs';
import {montanaBank,montanaBankGroundBlocked} from './montana-bank-plan.mjs';
import {executiveParkingHeight,executiveParkingStops} from './executive-parking-plan.mjs';
import {neighborhoodGroundBlocked,neighborhoodStop,neighborhoodRetailStops} from './neighborhood-infill-plan.mjs';
import {northRetailHeight,northRetailStops} from './north-retail-plan.mjs';
import {twentyVideo,twentyVideoHeight} from './twenty-video-plan.mjs';
import {losEncinosPark,losEncinosParkContains,losEncinosParkHeight} from './los-encinos-plan.mjs';
import {valleyCollegeHeight,valleyCollegeStops} from './valley-college-plan.mjs';
import {fashionSquareHeight,fashionSquareStops} from './fashion-square-plan.mjs';
import {districtPalmGroundBlocked} from './district-palms-plan.mjs';
import {scatteredHouseHeight} from './scattered-houses-plan.mjs';
import {airportGroundBlocked,airportStops} from './van-nuys-airport-plan.mjs';
import {airwolfStop} from './airwolf-plan.mjs';
import {ventura76,station76GroundBlocked} from './ventura-76-plan.mjs';
import {stCyril,churchHeightAt} from './st-cyril-plan.mjs';
import {mcgeesStorage,mcgeesGroundBlocked} from './mcgees-storage-plan.mjs';
import {houseOfBilliards,billiardsHeight} from './house-of-billiards-plan.mjs';
import {blockbusterVideo,blockbusterHeight} from './blockbuster-video-plan.mjs';
import {mulberryPizza,mulberryGroundBlocked} from './mulberry-pizza-plan.mjs';
import {casaDeCadillac,cadillacGroundBlocked} from './casa-de-cadillac-plan.mjs';
import {gelsonsMarket,gelsonsGroundBlocked} from './gelsons-market-plan.mjs';
import {encinoCarWash,carWashGroundBlocked} from './encino-car-wash-plan.mjs';
import {mobilStation,mobilGroundBlocked} from './mobil-station-plan.mjs';
import {fireStationPlan,fireStationHeight} from './fire-station-plan.mjs';
import {sepulvedaApartments,apartmentHeight} from './sepulveda-apartments-plan.mjs';
import {hayvenhurstHouse,southernHouseHeight} from './hayvenhurst-house-plan.mjs';
import {hayvenhurstRanch,ranchHeight} from './hayvenhurst-ranch-plan.mjs';
import {hayvenhurstEndHouse,endHouseHeight} from './hayvenhurst-end-house-plan.mjs';
import {isHayvenhurstRevealed,hayvenhurstHouseIds,hayvenhurstMailboxBlocked} from './hayvenhurst-reveal.mjs';
import {easternHouse,easternHouseHeight} from './eastern-house-plan.mjs';
import {airportHouse,airportHouseHeight} from './airport-house-plan.mjs';
import {collettHouse,collettHouseHeight} from './collett-house-plan.mjs';
import {barrysCarBlocked} from './barrys-cars-plan.mjs';
import {newcastleTowers,newcastleHeight} from './newcastle-towers-plan.mjs';
import {courtyardApartments,courtyardHeight} from './courtyard-apartments-plan.mjs';
// Shared plan-grid measurements for the street scene and pedestrian collision.
// The block arrangement comes from the 1981 site plan. Distances are estimated.
import {busStopObstacle} from './bus-stops.mjs';
import {billboardObstacle} from './billboards.mjs';
import {motorInnBounds,motorInnWing,motorInnFixture} from './motor-inn.mjs';
import {freewayHeight,freewayDeck,westPoint,serviceStreet,camarillo} from './freeway-plan.mjs';
import {streetGrid,onBoulevard,hayvenhurstPostBlocks,onSepulveda,venturaPoint} from './road-grid.mjs';
import {regionalBounds,regionalRoadHeight,pointNearRiver} from './regional-roads-plan.mjs';
import {basinHeightAt,basinDamRaisedHeight,basinStops} from './sepulveda-basin-plan.mjs';
import {regionalAccessHeight,regionalAccessStops} from './regional-access-plan.mjs';
import {genestaPark,genestaParkGroundBlocked} from './genesta-park-plan.mjs';
import {encinoOakGroundBlocked} from './encino-oak-plan.mjs';
import {sceneryBuildingBounds} from './district-scenery.mjs';
import {animationStudioHeight,animationStudioStop} from './animation-studio-plan.mjs';
import {imperialRooftopHeight,imperialRooftopStop,imperialGloveStop} from './imperial-rooftop-plan.mjs';
import {cornerOfficeHeight} from './corner-office-plan.mjs';
import {intersectionFurnitureBlocked} from './intersection-furniture-plan.mjs';
import {mayBounds,northGarageBounds,northParkedCars,northParkingPlaces,northArrivalBlocked} from './north-parking.mjs';
export const gridMetres=.31;
export const boulevard = streetGrid;
export const districtBounds = [-300,-245,805,795];
export const anchorBounds = [55,425,301,501];
// Width and depth of each sales island are in metres. The main route stays at x=200.
export const robinsonsIslands = [
 {p:[184,477],dept:'watches'}, {p:[216,477],dept:'perfume'},
 {p:[184,455],dept:'jewelry'}, {p:[216,455],dept:'cologne'},
 {p:[121,469],dept:'jewelry'}, {p:[263,469],dept:'cologne'}
];
function wallBay(p,yaw,type){
 const dx=(yaw===0?3.70:.45)/gridMetres,dz=(yaw===0?.45:3.70)/gridMetres;
 return {p,yaw,type,bounds:[p[0]-dx,p[1]-dz,p[0]+dx,p[1]+dz]};
}
const electronicsCenter=[276,425.57];
export const electronicsStop={id:'robinsons-electronics',name:'Robinson’s electronics',level:0,p:[276,441],target:electronicsCenter,pitch:.015};
export const robinsonsWallBays=[
 ...[87,126,163,239,276].map((x,i)=>wallBay([x,425.57],0,x===electronicsCenter[0]?'electronics':i)),
 ...[442,476].flatMap((z,i)=>[wallBay([55.57,z],Math.PI/2,i),wallBay([300.43,z],-Math.PI/2,i+1)])
];
export const robinsonsCaseSize=[4.0,1.05];
export const robinsonsRackBounds=[172,504.3,183.2,509.5];
export const plazaBounds = [305,176,340,462];
export const plazaLink = [272,196,309,212];
export const plazaStairs = [309,462,334,501];
// The rear flight opens the office-side promenade onto the ground-level route
// beside Imperial Bank and into the north garage's east entrance.
export const plazaNorthStairs = {bounds:[309,137,334,176],steps:30};
// Tower perimeter in metres east and south of the Ventura/Sepulveda centerlines.
// LARIAC building 420790878546 and OpenStreetMap way 340025430 distinguish the
// faceted high-rise from its much lower rear garage.
const executiveOutline=executiveTower.outline,executiveGarage=executiveTower.garage;
function officeFootprint(id,label,outline,floors){
 const xs=outline.map(p=>p[0]),zs=outline.map(p=>p[1]);
 return {id,label,outline,floors,bounds:[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)]};
}
export const districtBuildings = [
 {id:'courtyard-marriott',label:'Courtyard Marriott',bounds:courtyardHotel.bounds,floors:14},
 {id:'pioneer-chicken',label:'Pioneer Chicken',bounds:pioneerChicken.bounds,floors:1},
 {id:liberaceHouse.id,label:'Liberace house',bounds:liberaceHouse.bounds,outline:liberaceHouse.outline,floors:1},
 {id:hayvenhurstEstate.id,label:'Jackson family Hayvenhurst estate',bounds:hayvenhurstEstate.bounds,outline:hayvenhurstEstate.outline,floors:2},
 {id:'seven-eleven',label:'7-Eleven',bounds:sevenEleven.bounds,floors:1},
 {id:collettHouse.id,label:collettHouse.name,bounds:collettHouse.building,outline:collettHouse.outline,floors:2},
 {id:'castle-park',label:'Castle Park',bounds:castlePark.castle,floors:1},
 {id:fireStationPlan.id,label:fireStationPlan.name,bounds:fireStationPlan.building,floors:3},
 {id:sepulvedaApartments.id,label:sepulvedaApartments.name,bounds:sepulvedaApartments.building,outline:sepulvedaApartments.outline,floors:2},
 {id:hayvenhurstHouse.id,label:hayvenhurstHouse.name,bounds:hayvenhurstHouse.building,outline:hayvenhurstHouse.outline,floors:2},
 {id:hayvenhurstRanch.id,label:hayvenhurstRanch.name,bounds:hayvenhurstRanch.building,outline:hayvenhurstRanch.outline,floors:1},
 {id:hayvenhurstEndHouse.id,label:hayvenhurstEndHouse.name,bounds:hayvenhurstEndHouse.building,outline:hayvenhurstEndHouse.outline,floors:1},
 {id:twentyVideo.id,label:twentyVideo.name,bounds:twentyVideo.building,outline:twentyVideo.buildingOutline,floors:1},
 {id:easternHouse.id,label:easternHouse.name,bounds:easternHouse.building,outline:easternHouse.outline,floors:2},
 ...airportHouse.buildings.map(b=>({id:b.id,label:b.name,bounds:b.bounds,outline:b.outline,floors:1})),
 {id:newcastleTowers.id,label:newcastleTowers.name,bounds:newcastleTowers.building,outline:newcastleTowers.outline,floors:3},
 {id:courtyardApartments.id,label:courtyardApartments.name,bounds:courtyardApartments.building,outline:courtyardApartments.outline,floors:2},
 officeFootprint('valley-executive','Valley Executive Tower',executiveOutline,21),
 officeFootprint('executive-garage','Tower parking',executiveGarage,5),
 {id:'corner',label:'Corner offices',bounds:[341,320,447,495],floors:3},
 {id:'middle',bounds:[341,215,448,316],floors:4},
 {id:'north-office',bounds:[342,111,448,211],floors:5},
 {id:'motor-inn-777',label:'777 Motor Inn',bounds:motorInnBounds,floors:2},
 {id:'motor-inn-wing',bounds:motorInnWing,floors:2},
 {id:'imperial',label:'Imperial Bank',bounds:[324,3,445,98],floors:16},
 officeFootprint('valley','Valley Center',valleyOutline,5),
 officeFootprint('valley-garage','Valley Center parking',valleyGarageOutline,4),
 {id:'ventura-commercial',label:'Ventura commercial building',bounds:[125,640,284,726],floors:3},
 {id:'rubins',label:'Rubin’s Red Hot',bounds:rubinsBounds,floors:1},
 {id:'union',label:'Union Bank Plaza',bounds:unionBounds,floors:13},
 {id:'may',bounds:mayBounds,floors:3},
 {id:'north-garage',bounds:northGarageBounds,floors:5}
];
export const streetCars = [
 ...northParkedCars,
 {p:[390,-102.5],angle:Math.PI/2,tint:2},{p:[420,-102.5],angle:Math.PI/2,tint:0},
 {p:[255,544],angle:0,tint:0},{p:[82,545],angle:0,tint:1},{p:[348,594],angle:Math.PI,tint:2},
 {p:[566,548],angle:0,tint:3},{p:[516,387],angle:Math.PI/2,tint:1},{p:[479,240],angle:-Math.PI/2,tint:2},
 {p:[518,656],angle:Math.PI/2,tint:0},{p:[63,595],angle:Math.PI,tint:3}
].map(car=>car.p[1]>=529&&car.p[1]<=609?{...car,p:venturaPoint(car.p),angle:car.angle-Math.atan(.06)}:car);
export const streetTrees = [
 [82,516],[124,516],[264,516],[295,516],[357,516],[407,516],
 [451,458],[451,397],[451,335],[451,244],[451,218],[451,159],
 [94,620],[180,621],[267,620],[326,621],[402,621],[553,441],[554,366],
 [559,268],[559,169],[615,618],[681,618]
].map(p=>p[1]>=500?venturaPoint(p):p).filter(([x,z])=>!(x>=55&&x<=301&&z>=425&&z<502));
export const imperialTowerStop={id:'imperial-tower',name:'Imperial Bank · original tower',directoryName:'Imperial Bank · Warner Bros. tower',
 p:[550,210],target:[386,46],height:0,level:0,pitch:.29,fov:60,outdoor:true,regional:true,shared:true};
export const regionalPlaces=[
 imperialTowerStop,
 ...castleParkStops,
 {...laReinaPlan.visitorStop,outdoor:true,regional:true},
 hayvenhurstCorners.visitorStop,
 gelsonsMarket.visitorStop,gelsonsMarket.interiorStop,
 encinoCarWash.visitorStop,venturaDiningStop,encinoIhop.visitorStop,encinoMcdonalds.visitorStop,
 montanaBank.visitorStop,montanaBank.interiorStop,
 ...executiveParkingStops,neighborhoodStop,
 ...northRetailStops,...neighborhoodRetailStops,...valleyCollegeStops,...fashionSquareStops,
 ...airportStops,airwolfStop,...basinStops,...regionalAccessStops,genestaPark.visitorStop,
 stCyril.visitorStop,ventura76.visitorStop,mcgeesStorage.visitorStop,casaDeCadillac.visitorStop,
 houseOfBilliards.visitorStop,houseOfBilliards.interiorStop,mulberryPizza.visitorStop,
 blockbusterVideo.visitorStop,blockbusterVideo.interiorStop,
 {...mobilStation.visitorStop,outdoor:true,regional:true},
 {...fireStationPlan.visitorStop,height:0,outdoor:true,regional:true},
 sepulvedaApartments.visitorStop,
 hayvenhurstHouse.visitorStop,
 hayvenhurstRanch.visitorStop,twentyVideo.visitorStop,losEncinosPark.visitorStop,
 hayvenhurstEndHouse.visitorStop,
 easternHouse.visitorStop,
 airportHouse.visitorStop,
 newcastleTowers.visitorStop,newcastleTowers.courtyardStop,
 courtyardApartments.visitorStop,courtyardApartments.courtyardStop,
 {id:'interchange-overlook',name:'101 / 405 interchange',directoryName:'101 / 405 interchange · north view',level:0,p:[449,-387],target:[-230,-650],pitch:.075,fov:70,outdoor:true,regional:true},
 {id:'los-angeles-river',name:'Los Angeles River',directoryName:'Los Angeles River · Sepulveda bridge',level:0,height:-.11,p:[530,-785],target:[260,-840],pitch:-.13,fov:70,outdoor:true,regional:true}
];
// The 1990s ride starts on the mall side of the sealed Camarillo passage.
const bikeStartPoint=westPoint([serviceStreet.east-5,camarillo.center+14]);
export const bikeTripStart=Object.freeze({x:bikeStartPoint[0],z:bikeStartPoint[1],h:0,yaw:Math.PI});
// An optional camera bookmark on the existing roadway, shared by all built
// eras. The normal walking eye adds 1.64 m to its ground-level height.
export const retrowaveHorizon={id:'retrowave-horizon',name:'Northern horizon',level:0,height:0,
 p:[501,665],target:[501,-14.03],pitch:Math.atan(8.36/210.7),fov:66,outdoor:true,shared:true};
export const streetPlaces = [
 animationStudioStop,
 imperialRooftopStop,imperialGloveStop,
 ...movieVehicleStops,courtyardHotelStop,
 {id:'bike-trip',name:'Red bike · Galleria Lane',directoryName:'Ride the red bike · 1990s Galleria Lane',finish:'photo',level:0,p:[bikeTripStart.x+5,bikeTripStart.z-3],target:bikeStartPoint,pitch:-.36,fov:72,outdoor:true},
 {id:'drive',name:'Galleria Lane · coupe pickup',directoryName:'Drive a coupe · Galleria Lane',level:0,p:westPoint([-57,437.1]),target:westPoint([-64,431]),pitch:-.32,fov:83,outdoor:true},
 {id:'north-coupe',name:'East apron · teal coupe',level:0,p:[280,-90.2],target:[274,-98],pitch:-.32,fov:82,outdoor:true},
 ...northParkingPlaces,
 {id:'motor-inn-777',name:'777 Motor Inn',directoryName:'777 Motor Inn · Camarillo & Sepulveda',level:0,p:[456,-68],target:[420,-140],pitch:.089,fov:51,outdoor:true},
 {id:'camarillo-tunnel',name:'Camarillo pedestrian tunnel',level:0,p:[freewayDeck.east+26,-170],target:[freewayDeck.east-30,-168],pitch:.07,fov:66,outdoor:true},
 {id:'freeway-ramps',name:'Ventura Boulevard · I-405 ramps',level:0,p:westPoint([-47,517]),target:westPoint([-100,481]),pitch:.08,outdoor:true},
 {id:'west-parking-drive',name:'West drive · underground parking',level:0,p:[43,427],target:[61,382],pitch:-.12,fov:64,outdoor:true},
 rubinsView,
 {id:'ventura-view',name:'Across Ventura Boulevard',level:0,p:[344,625],target:[300,480],pitch:.16,outdoor:true},
 {id:'robinsons-sign',name:'Robinson’s on Ventura',level:0,p:[241,616],target:[263,502],pitch:.31,outdoor:true},
 {id:'corner-sign',name:'Galleria corner sign',level:0,p:[452,527],target:[438,503],pitch:.46,outdoor:true},
 {id:'intersection',name:'Ventura & Sepulveda',level:0,p:[568,631],target:[427,470],pitch:.20,fov:66,outdoor:true},
 {id:'valley-executive-tower',name:'Valley Executive Tower',directoryName:'Valley Executive Tower · southeast corner',level:0,p:[406,525],target:[673,676],pitch:.405,fov:68,outdoor:true},
 towerEntranceStop,towerLobbyStop,towerRoofStop,
 {id:'valley-center',name:'Valley Center Freeway Building',level:0,p:[547,512],target:[376,667],pitch:.109,fov:37,outdoor:true},
 {id:'valley-office-plaza',name:'Valley Office Plaza · 15233 Ventura',level:0,p:[455,632],target:[633,440],pitch:.22,fov:56,outdoor:true},
 {id:'promenade',name:'Raised promenade',directoryName:'Raised promenade · Ventura to north parking',level:1,p:[319,432],target:[321,263],pitch:.045,outdoor:true},
 {id:'robinsons-bikes',name:'Bicycles at the Ventura entrance',finish:'photo',level:0,p:[184,517],target:[177.5,507],pitch:-.26,outdoor:true},
 electronicsStop,
 {id:'robinsons-counters',name:'Robinson’s watch & fragrance counters',level:0,p:[204,485],target:[216,477],pitch:-.18},
 {id:'doors',name:'Robinson’s street entrance',level:0,p:[200,511],target:[200,458],pitch:.13,outdoor:true},
 ...regionalPlaces
].map(place=>place.level===0&&place.height===undefined&&onBoulevard(...place.p)?{...place,height:-.11}:place);
export const inRect=(x,z,[x0,z0,x1,z1])=>x>=x0&&x<=x1&&z>=z0&&z<=z1;
export const rectOutline=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];
export function pointInOutline(x,z,path) {
 let odd=false;
 for(let i=0,j=path.length-1;i<path.length;j=i++){
  const [ax,az]=path[i],[bx,bz]=path[j];
  if((az>z)!==(bz>z) && x<(bx-ax)*(z-az)/(bz-az)+ax) odd=!odd;
 }
 return odd;
}
export function nearSegment(x,z,[a,b],r=1.0) {
 const dx=b[0]-a[0],dz=b[1]-a[1],d=dx*dx+dz*dz;
 const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/d));
 return (x-a[0]-dx*t)**2+(z-a[1]-dz*t)**2<r*r;
}
export const anchorWalls=[
 [[55,425],[187,425]],[[213,425],[301,425]],[[55,425],[55,501]],[[301,425],[301,501]],
 [[55,501],[193,501]],[[207,501],[301,501]]
];
export function districtHeight(x,z,previous,rise,openTunnel=false,modern=false){
 if(!inRect(x,z,regionalBounds))return null;
 if(barrysCarBlocked(x,z,previous))return null;
 if(encinoOakGroundBlocked(x,z,previous,1.64,modern?'modern':'brick'))return null;
 if(losEncinosParkContains(x,z)){
  if(districtPalmGroundBlocked(x,z,previous))return null;
  return losEncinosParkHeight(x,z,previous)??null;
 }
 if(intersectionFurnitureBlocked(x,z,previous))return null;
 if(hayvenhurstMailboxBlocked(x,z,previous))return null;
 if(airportGroundBlocked(x,z,previous))return null;
 if(districtPalmGroundBlocked(x,z,previous))return null;
 if(genestaParkGroundBlocked(x,z,previous))return null;
 const house=scatteredHouseHeight(x,z,previous);
 if(house!==undefined)return house;
 const retail=northRetailHeight(x,z,previous);
 if(retail!==undefined)return retail;
 const video=twentyVideoHeight(x,z,previous);
 if(video!==undefined)return video;
 const college=valleyCollegeHeight(x,z,previous);
 if(college!==undefined)return college;
 const fashion=fashionSquareHeight(x,z,previous);
 if(fashion!==undefined)return fashion;
 const apartments=apartmentHeight(x,z,previous);
 if(apartments!==undefined)return apartments;
 if(isHayvenhurstRevealed()){
  const southernHouse=southernHouseHeight(x,z,previous);
  if(southernHouse!==undefined)return southernHouse;
  const ranch=ranchHeight(x,z,previous);
  if(ranch!==undefined)return ranch;
  const endHouse=endHouseHeight(x,z,previous);
  if(endHouse!==undefined)return endHouse;
 }
 const easternHome=easternHouseHeight(x,z,previous);
 if(easternHome!==undefined)return easternHome;
 const airportHome=airportHouseHeight(x,z,previous);
 if(airportHome!==undefined)return airportHome;
 const collettHome=collettHouseHeight(x,z,previous);
 if(collettHome!==undefined)return collettHome;
 const newcastle=newcastleHeight(x,z,previous);
 if(newcastle!==undefined)return newcastle;
 const courtyard=courtyardHeight(x,z,previous);
 if(courtyard!==undefined)return courtyard;
 // The open roof shares this footprint with the ground-floor studio. Resolve
 // its elevation first so landing and exiting never snap down into the suite.
 const imperialRoof=imperialRooftopHeight(x,z,previous);
 if(imperialRoof!==undefined)return imperialRoof;
 const studio=animationStudioHeight(x,z,previous);
 if(studio!==undefined)return studio;
 const parking=executiveParkingHeight(x,z,previous);
 if(parking!==undefined)return parking;
 const tower=executiveTowerHeight(x,z,previous);
 if(tower!==undefined)return tower;
 // The east dam ramp crosses above the 405. Its upper deck only takes
 // precedence when the walker is already at that elevation.
 const raisedDam=basinDamRaisedHeight(x,z,previous);
 if(raisedDam!==undefined)return raisedDam;
 const regional=regionalRoadHeight(x,z,previous);
 if(regional!==undefined)return regional;
 const highway=freewayHeight(x,z,previous,openTunnel);
 if(highway!==undefined)return highway;
 const access=regionalAccessHeight(x,z,previous);
 if(access!==undefined)return access;
 const basin=basinHeightAt(x,z,previous);
 if(basin!==undefined)return basin;
 if(pointNearRiver(x,z)&&!onSepulveda(x,z))return null;
 const castle=castleParkHeight(x,z,previous);
 if(castle!==undefined)return castle;
 if(cornersGroundBlocked(x,z,previous)||hayvenhurstPostBlocks(x,z,previous)||previous<(junctionSolidHeight(x,z,true)??-Infinity))return null;
 const church=churchHeightAt(x,z,previous);
 if(church!==undefined)return church;
 if(mcgeesGroundBlocked(x,z,previous)||cadillacGroundBlocked(x,z,previous))return null;
 if(mulberryGroundBlocked(x,z,previous))return null;
 const billiards=billiardsHeight(x,z,previous);
 if(billiards!==undefined)return billiards;
 const blockbuster=blockbusterHeight(x,z,previous);
 if(blockbuster!==undefined)return blockbuster;
 if(station76GroundBlocked(x,z,previous)||ihopGroundBlocked(x,z,previous)||mcdonaldsGroundBlocked(x,z,previous))return null;
 if(gelsonsGroundBlocked(x,z,previous)||montanaBankGroundBlocked(x,z,previous)||neighborhoodGroundBlocked(x,z,previous))return null;
 if(mobilGroundBlocked(x,z,previous)||carWashGroundBlocked(x,z,previous))return null;
 const theatre=laReinaHeight(x,z,previous);
 if(theatre!==undefined)return theatre;
 const station=fireStationHeight(x,z,previous);
 if(station!==undefined)return station;
 const liberace=liberaceSurfaceHeight(x,z,previous);
 if(liberace!==undefined)return liberace;
 const hayvenhurst=hayvenhurstSurfaceHeight(x,z,previous);
 if(hayvenhurst!==undefined)return hayvenhurst;
 if(Math.abs(previous)<=.34&&((!modern&&busStopObstacle(x,z))||billboardObstacle(x,z,!openTunnel,modern)))return null;
 if(modern&&!onBoulevard(x,z)){
  const rebuilt=modernSiteHeight(x,z,previous);
  if(rebuilt!==undefined)return rebuilt;
 }
 if(!modern&&inRect(x,z,plazaStairs)){
  const h=(501-z)/(501-462)*rise;return Math.abs(h-previous)<.34?h:null;
 }
 if(!modern&&inRect(x,z,plazaNorthStairs.bounds)){
  const {bounds:[,north,,south],steps}=plazaNorthStairs;
  const tread=Math.max(1,Math.min(steps,Math.ceil((z-north)/(south-north)*steps)));
  const h=tread/steps*rise;return Math.abs(h-previous)<.34?h:null;
 }
 if(!modern&&(inRect(x,z,plazaBounds)||inRect(x,z,plazaLink)))return Math.abs(previous-rise)<.34?rise:null;
 if(Math.abs(previous)>.34 || !modern&&anchorWalls.some(edge=>nearSegment(x,z,edge)))return null;
 if(!modern){
  const corner=cornerOfficeHeight(x,z,previous);
  if(corner!==undefined)return corner;
 }
 if(!modern&&inRect(x,z,robinsonsRackBounds))return null;
 if(!modern&&inRect(x,z,anchorBounds)){
  if(robinsonsIslands.some(({p})=>Math.abs(x-p[0])*gridMetres<robinsonsCaseSize[0]/2+.18 &&
    Math.abs(z-p[1])*gridMetres<robinsonsCaseSize[1]/2+.18))return null;
  if(robinsonsWallBays.some(b=>inRect(x,z,b.bounds)))return null;
 }
 // The garage apron bollards and lights remain, but the May Co. walls and
 // display islands, and Rubin's building and fixtures, belong to the old eras.
 if(motorInnFixture(x,z)||sevenElevenFixture(x,z)||!modern&&rubinsFixture(x,z)||
   (!modern||z< -50.1)&&northArrivalBlocked(x,z,nearSegment))return null;
 for(const {id,bounds,outline} of districtBuildings){
  if(!isHayvenhurstRevealed()&&hayvenhurstHouseIds.includes(id))continue;
  if(id==='may'||id==='north-garage'||id==='executive-garage'||modern&&['corner','middle','north-office','rubins'].includes(id))continue;
  if(!inRect(x,z,bounds))continue;
  const cornerBlocked=cornerOfficeGroundBlocked(id,x,z,.45);
  if(cornerBlocked!==undefined){if(cornerBlocked)return null;continue}
  if(!outline||pointInOutline(x,z,outline))return null;
  if(outline.some((p,i)=>nearSegment(x,z,p,outline[(i+1)%outline.length],.5)))return null;
 }
 if(streetTrees.some(p=>(p[0]-x)**2+(p[1]-z)**2<1.6**2))return null;
 if(sceneryBuildingBounds.some(bounds=>inRect(x,z,bounds)))return null;
 return onBoulevard(x,z)?-.11:0;
}
