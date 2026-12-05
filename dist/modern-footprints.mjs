// Rebuilt Galleria footprints traced from the first-floor architectural plan,
// page 4 of the Sherman Oaks Galleria marketing package:
// https://mayrealtyadvisors.com/wp-content/uploads/2016/08/Sherman-Oaks-Galleria-Marketing-Package.pdf
// Source coordinates are pixels in the 1584 x 1224 page rendering. North is
// right on that sheet. The transform registers its streets and parking edge
// to the established game map without moving the shared roads or garages.
export const sourceToModernGrid=([u,v])=>[.6*v-159.6,558.2-.575*u];
const rect=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];
const bounds=poly=>[
 Math.min(...poly.map(p=>p[0])),Math.min(...poly.map(p=>p[1])),
 Math.max(...poly.map(p=>p[0])),Math.max(...poly.map(p=>p[1]))
];
function building(id,name,sourcePoly,height,style='glass',sourceHoles=[],floors=3){
 const poly=sourcePoly.map(sourceToModernGrid),holes=sourceHoles.map(h=>h.map(sourceToModernGrid));
 return {id,name,poly,holes,bounds:bounds(poly),base:1.2,height,floors,style};
}

// The visible western building bends around the actual retail rotunda.
// Use the same circular clearance in metres as the circulation plan. The
// small allowance prevents facade thickness from intruding on its outer ring.
const rotundaSource=[344,713],rotundaClearance=12.25;
const rotundaWestCut=Array.from({length:25},(_,i)=>{
 const angle=-Math.PI*i/24;
 return [rotundaSource[0]+Math.cos(angle)*rotundaClearance/(.31*.575),
  rotundaSource[1]+Math.sin(angle)*rotundaClearance/(.31*.6)];
});
// South-to-north order keeps the sign faces pointed into the circular court.
// The signs and facade use the identical faceted curve.
export const modernRotundaFacade=rotundaWestCut.map(sourceToModernGrid).reverse();

export const tracedModernBuildings=[
 building('tower-records','Tower Records',[
  [263.75,884.18],[443.43,884.18],[443.43,928.72],[442.63,955.74],
  [452.38,955.74],[452.38,977.24],[460.28,977.24],[460.28,992.90],
  [407.83,992.90],[407.83,977.65],[260.36,977.65],[238.42,975.37],
  [215.18,967.76],[203.13,961.35],[185.58,948.23],[183.42,945.90],
  [183.42,927.30],[193.87,918.13],[215.16,905.45],[238.42,897.83],
  [263.75,896.32]
 ],15.6),
 // P.F. Chang's and the shared office lobby occupy the northern continuation
 // of the same Sepulveda frontage, directly beyond Tower Records.
 building('pf-changs',"P.F. Chang’s and office lobby",[
  [443.43,884.80],[584.69,884.80],[584.69,947.28],[576.77,955.19],
  [576.77,992.75],[460.28,992.90],[460.28,977.24],[452.38,977.24],
  [452.38,955.74],[442.63,955.74]
 ],15.6),
 building('comerica','Comerica Bank',[
  [694.12,828.85],[785.39,829.06],[785.39,834.87],[815.70,834.87],
  [815.70,865.02],[840.80,865.12],[840.80,995.97],[776.67,995.97],
  [776.67,1002.32],[680.58,1002.19],[689.61,971.50],[694.12,955.84]
 ],49.6,'bank',[],16),
 building('cheesecake','The Cheesecake Factory',[
  [147.35,698.63],[194.73,698.63],[194.73,728.27],[275,728.27],
  [280,751],[200.80,842.21],[186.90,848],[147.35,848]
 ],17.7,'cinema'),
 building('retail-rotunda-west','ArcLight Cinemas / western retail',[
  [147.35,585.98],[292,585.98],[292,574.17],[470.54,533.19],
  [470.54,528.44],[499.21,527.53],[523.65,527.53],[523.65,556.54],
  [544.57,556.54],[544.57,724.15],[414,724.15],[414,713],
  ...rotundaWestCut,[274,713],[274,706.26],[194.73,706.26],
  [194.73,698.63],[147.35,698.63]
 ],17.7,'cinema'),
 // The angled southern edge leaves the real diagonal approach from the
 // corner plaza into the rotunda. The eastern edge faces the promenade.
 building('promenade-retail','El Torito / promenade shops',[
  [413,734.47],[544.01,734.47],[544.01,832.90],[321.95,832.90],
  [310.56,830.65],[295.96,823.24],[285.43,813.87],[314.59,779.32],
  [369.70,779.32],[393,765],[408,745]
 ],17.7,'cinema'),
 building('north-offices','Courtyard and Atrium office buildings',[
  [513.87,470.09],[811.88,375.22],[811.88,385.58],[838.87,385.58],
  [838.87,365.78],[1023.09,365.78],[1023.09,697.77],
  [839.06,697.77],[839.06,671.35],[555.31,671.35],
  [555.31,526.15],[513.87,514.71]
 ],16.4,'office',[
  rect([624.15,552.81,694.40,611.12]),
  rect([805.15,479.21,838.98,587.21])
 ]),
 // This curved storefront line defines the northern plaza. It is not a
 // rectangular barrier across the route from the promenade to the garage.
 building('north-food-front','Northern cafes and restaurants',[
  [562.66,670.75],[839.06,670.75],[839.06,729.48],[824,735.5],
  [805,743.0],[782.81,750.48],[759,755.3],[734.75,759.18],
  [708.05,759.18],[685.52,764.89],[660.32,777.55],[646.92,787.63],
  [626.05,807.90],[610.22,832.90],[562.66,832.90]
 ],16.4,'office')
];
