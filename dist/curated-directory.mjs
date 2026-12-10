// The public directory lists landmarks only. Hidden discoveries and vehicle
// bookmarks remain in their own catalogs and never become directory links.
import {places,placeName,placeForEra} from './plan.mjs';
import {modernPlaces} from './modern-galleria-plan.mjs';

const classicEntries=[
 ['elevator-court','Central atrium','Level 1 · Glass elevator court'],
 ['robinsons-counters','Robinson’s','Level 1 · Ventura end'],
 ['food','Food court','Level 3 · Above the atrium'],
 ['arcade','Time-Out arcade','Level 3 · Games from each era'],
 ['theatre','Pacific Four Theaters','Level 3 · Cinema entrance'],
 ['lower-plaza','Lower Plaza','Below atrium · Two parking entrances'],
 ['mall-roof-access','Galleria roof','North parking stairs'],
 ['north-parking','North parking structure','North side · Camarillo'],
 ['castle-park','Sherman Oaks Castle Park','North of the 101 · Mini golf & retro arcade'],
 ['los-encinos','Los Encinos State Historic Park','North of Ventura · Adobe, pond & history trail'],
 ['tower-overlook','Bird’s-eye view','Executive Tower rooftop']
];
const modernEntries=[
 ['modern-corner','Fountain plaza','Main entrance · Ventura'],
 ['modern-tower-records','Tower Records','Walk in from the fountain plaza'],
 ['modern-cheesecake','The Cheesecake Factory','Opposite Tower Records'],
 ['modern-promenade','Glass-covered promenade','Central shopping walkway'],
 ['modern-rotunda','Circular retail court','Glass elevator and galleries'],
 ['modern-pacific-16','ArcLight Cinemas','Upper rotunda · Cinema'],
 ['modern-lower-parking','Underground parking','Galleria Lane and Sepulveda entrances'],
 ['modern-north-parking','North parking structure','North garage connection'],
 ['castle-park','Sherman Oaks Castle Park','North of the 101 · Mini golf & retro arcade'],
 ['los-encinos','Los Encinos State Historic Park','North of Ventura · Adobe, pond & history trail'],
 ['tower-overlook','Bird’s-eye view','Executive Tower rooftop']
];
const catalog=new Map([...places,...modernPlaces].map(place=>[place.id,place]));
const resolve=(entries,era)=>Object.freeze(entries.map(([id,directoryName,directoryHint])=>{
 const source=catalog.get(id);
 if(!source)throw new Error('Missing directory destination: '+id);
 // Keep the production coordinates, floor, explicit height and arrival lens.
 return Object.freeze({...placeForEra(source,era),name:placeName(source,era),directoryName,directoryHint});
}));
const empty=Object.freeze([]);
const eras=Object.freeze({
 brick:resolve(classicEntries,'brick'),
 photo:resolve(classicEntries,'photo'),
 modern:resolve(modernEntries,'modern'),
 wilderness:empty
});
const modernExterior=new Set(['modern-corner','modern-lower-parking','modern-north-parking']);
const modernParking=new Set(['modern-lower-parking','modern-north-parking']);

// Stable objects let the UI number a floor's markers against the full list.
export function getDirectoryPlaces(era){return Object.hasOwn(eras,era)?eras[era]:empty}

export function directoryMapPlaces(era,floor){
 const entries=getDirectoryPlaces(era),f=Number(floor);
 if(era==='modern'){
  if(f>=0)return entries.filter(place=>place.modern&&place.level===f&&!modernParking.has(place.id));
  if(f===-2)return entries.filter(place=>modernExterior.has(place.id)||(!place.modern&&place.outdoor&&!place.regional));
  if(f===-5)return entries.filter(place=>place.regional);
  // The modern parking destination is its ground-level entrance, not a point
  // on the separate underground plan. The full list stays available there.
  return empty;
 }
 if(f===-3)return entries.filter(place=>place.id==='mall-roof-access');
 if(f===-2)return entries.filter(place=>place.outdoor&&place.id!=='mall-roof-access'&&!place.regional);
 if(f===-5)return entries.filter(place=>place.regional);
 return entries.filter(place=>!place.outdoor&&place.level===f);
}
