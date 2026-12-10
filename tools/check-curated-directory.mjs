import assert from 'node:assert/strict';
import {places,placeName,placeForEra} from '../dist/plan.mjs';
import {modernPlaces} from '../dist/modern-galleria-plan.mjs';
import {getDirectoryPlaces,directoryMapPlaces} from '../dist/curated-directory.mjs';

const expectedClassic=['elevator-court','robinsons-counters','food','arcade','theatre','lower-plaza','mall-roof-access','north-parking','castle-park','los-encinos','tower-overlook'];
const expectedModern=['modern-corner','modern-tower-records','modern-cheesecake','modern-promenade','modern-rotunda','modern-pacific-16','modern-lower-parking','modern-north-parking','castle-park','los-encinos','tower-overlook'];
const catalog=new Map([...places,...modernPlaces].map(place=>[place.id,place]));
const ids=entries=>entries.map(place=>place.id);
for(const era of ['brick','photo','modern']){
 const entries=getDirectoryPlaces(era),expected=era==='modern'?expectedModern:expectedClassic;
 assert.deepEqual(ids(entries),expected,'Each built era must have exactly its eleven public landmarks');
 assert.equal(new Set(ids(entries)).size,11);
 assert.strictEqual(getDirectoryPlaces(era),entries,'The complete list must retain stable references');
 for(const entry of entries){
  const source=placeForEra(catalog.get(entry.id),era);
  for(const [key,value] of Object.entries(source)){
   if(['name','directoryName'].includes(key))continue;
   assert.deepEqual(entry[key],value,era+' must preserve the arrival metadata '+entry.id+'.'+key);
  }
  assert.equal(entry.name,placeName(source,era));
  assert(entry.directoryName&&entry.directoryHint,'A landmark needs a public label and short hint');
  assert(!/DeLorean|portal|movie prop|Easter egg|vehicle|coupe|bike|keepsake/i.test(entry.directoryName+' '+entry.directoryHint),'Directory copy must not expose hidden discoveries');
 }
 for(const floor of [-5,-4,-3,-2,-1,0,1,2]){
  const markers=directoryMapPlaces(era,floor);
  assert.equal(new Set(ids(markers)).size,markers.length);
  for(const marker of markers)assert(entries.includes(marker),'Markers must be the same objects as the numbered full list');
 }
}
for(const era of ['brick','photo']){
 assert.deepEqual(ids(directoryMapPlaces(era,0)),['elevator-court','robinsons-counters']);
 assert.deepEqual(ids(directoryMapPlaces(era,1)),[]);
 assert.deepEqual(ids(directoryMapPlaces(era,2)),['food','arcade','theatre']);
 assert.deepEqual(ids(directoryMapPlaces(era,-1)),['lower-plaza']);
 assert.deepEqual(ids(directoryMapPlaces(era,-2)),['north-parking','tower-overlook']);
 assert.deepEqual(ids(directoryMapPlaces(era,-3)),['mall-roof-access']);
 assert.deepEqual(ids(directoryMapPlaces(era,-5)),['castle-park','los-encinos']);
 assert.deepEqual(ids(directoryMapPlaces(era,-4)),[],'Removed movie-prop tab must not expose discoveries');
}
assert.deepEqual(ids(directoryMapPlaces('modern',0)),expectedModern.slice(0,5));
assert.deepEqual(ids(directoryMapPlaces('modern',1)),[]);
assert.deepEqual(ids(directoryMapPlaces('modern',2)),['modern-pacific-16']);
assert.deepEqual(ids(directoryMapPlaces('modern',-2)),['modern-corner','modern-lower-parking','modern-north-parking','tower-overlook']);
assert.deepEqual(ids(directoryMapPlaces('modern',-5)),['castle-park','los-encinos']);
for(const floor of [-4,-3,-1])assert.deepEqual(ids(directoryMapPlaces('modern',floor)),[]);
assert.deepEqual(getDirectoryPlaces('wilderness'),[]);
assert.deepEqual(getDirectoryPlaces('unknown'),[]);
for(const floor of [-5,-4,-3,-2,-1,0,1,2])assert.deepEqual(directoryMapPlaces('wilderness',floor),[]);
console.log('Curated directory passed: exactly eleven public landmarks per built era, no hidden shortcuts, preserved arrival metadata, stable numbering, and correct floor markers.');
