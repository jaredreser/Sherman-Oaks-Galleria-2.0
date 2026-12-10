// Early directory names and later recollections share the same modeled bays.
// The later associations below come from Jared Reser's "At or Near" research
// table, not a lease history proving exact replacements. Footnotes (1986) and
// Victoria's Secret (1989) were already observed in the late 1980s; selecting
// them for the later scene does not claim they opened in the 1990s.
// Source: https://www.observedimpulse.com/2025/05/lets-digitally-recreate-original.html
// Early directory: https://dbase1.lapl.org/webpics/calindex/documents/08/518842.pdf
import {foodCourtTenantNames90} from './food-court-tenants-1990s.mjs';

const earlyTenants=Object.freeze({
 144:'Comic City',
 106:'Kay-Bee Toys',
 279:'Laury’s',
 238:'Software Etc.',
 // Presentation-only identity on the original face vacated by Amir's.
 390:'Belgian Waffle'
});

const laterTenants=Object.freeze({
 125:'',
 // California Crisp's later bay now belongs to the enlarged Sam Goody.
 341:'',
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

// Jared's release 123 reconstruction fills the unnamed stair-side early bay
// with Comic City and extends Software Etc. into its same later-era room.
// These two early placements are creative choices, not recovered lease dates.
// Other empty names preserve unidentified bays. Laury's early suite is also
// interpretive. Sam Goody occupies the same enlarged bay in both decades;
// The Chipyard uses suite 352 beside Donna's Hallmark in both decades.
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
