// Early directory names and later recollections share the same modeled bays.
// The later associations below come from Jared Reser's "At or Near" research
// table, not a lease history proving exact replacements. Footnotes (1986) and
// Victoria's Secret (1989) were already observed in the late 1980s; selecting
// them for the later scene does not claim they opened in the 1990s.
// Source: https://www.observedimpulse.com/2025/05/lets-digitally-recreate-original.html
// Early directory: https://dbase1.lapl.org/webpics/calindex/documents/08/518842.pdf
import {foodCourtTenantNames90} from './food-court-tenants-1990s.mjs';

const earlyTenants=Object.freeze({
 144:'',
 106:'Kay-Bee Toys',
 279:'Laury’s',
 238:'Orofino Fine Jewelers',
 375:'The Chipyard',
 // Presentation-only identity on the original face vacated by Amir's.
 390:'Belgian Waffle',
 352:''
});

const laterTenants=Object.freeze({
 125:'',
 259:'Cartoon Junction',
 154:'Victoria’s Secret',
 142:'Footnotes',
 113:'Circle Gallery',
 242:'Essex',
 233:'Hudson Goodman Jewelry',
 141:'Swiss Jewelers',
 390:'',
 ...foodCourtTenantNames90
});

// Empty names intentionally preserve unidentified bays without inventing a
// historical tenant. Laury's exact early suite is an interpretive placement;
// Comic City, Sam Goody and Software Etc. retain the approved later model bays.
// Kay-Bee's presence by December 1989 is independently documented, so it stays
// in both decade scenes with the early spelling used on its earlier sign.
const changedIds=new Set([...Object.keys(earlyTenants),...Object.keys(laterTenants)].map(Number));

export function retailTenantName(id,defaultName,finish='photo'){
 const tenants=finish==='brick'?earlyTenants:laterTenants;
 const suite=Number(id);
 return Object.hasOwn(tenants,suite)?tenants[suite]:defaultName;
}

export function hasTenantEraChange(id){
 return changedIds.has(Number(id));
}
