# Original Food Park sign artwork and placement, releases 119 and 121

## Scope and design authority

Jared requested a colorful, visually pleasing collection of 1980s food-court
signs using the supplied **Galleria_Food_Court_Logos_Expanded(1).pdf** and its
linked references. This is a decade-wide reconstruction, not an assertion
that every sign appeared together on opening day in 1981. Pages 3–12 contain
nineteen early-period options. The later-period options on pages 13–17 were
handled separately in the [release 120 artwork pass](food-signs-1990s.md).

The supplied food-court layout, retained as `food-court-layout.png`, remains
the source of the traced original shop footprints. Release 119 installed
sixteen primary food signs in the original `brick` era and prepared three
additional designs without assigning them to storefronts. Release 121
incorporates Jared's subsequent visibility corrections and installs Belgian
Waffle on the visible north frontage vacated by Amir's. The current collection
has **seventeen active primary signs and two unallocated options**, Smooth
Moves Frozen Yogurt and Fast & Natural.

The food-front changes below apply only to the 1980s. The broader release
121 also corrects retail visibility in both classic decades, including
Donna's Hallmark, Vince's Pets, Helen Grace Chocolates / Swiss Jewelers,
Miller's Outpost / Galleria Fitness Center, and Radio Shack / Judy's. Those
changes are summarized in the [project README](../../README.md).

## Current original-era presentation overrides

The current food signs use `storefront-sign-placement.mjs` to resolve the
displayed identity, facade treatment and menu separately from the traced
shop's geometric ID. Block and face indices in this table are zero-based
within `blocks[2]`; coordinates are the existing plan grid, not recovered
historical measurements.

| Displayed business | Sign identity | Current mount | Front endpoints | Placement change |
| --- | --- | --- | --- | --- |
| Sandwiches Unlimited | 341 | Block 5, face 9 | `[224,193]` to `[231,200]` | Takes the blank face beside Orange Julius; its former arcade-facing primary on face 11 is removed. |
| Mexican Dan's | 359 | Block 5, face 5 | `[192,159]` to `[201,167]` | Occupies the blank return between Kaboby and Perry's; its suspended menu moves with it. |
| Amir's Falafel | 363 | Block 5, face 3 | `[201,140]` to `[192,147]` | Replaces the former Mexican Dan's sign; the Mexican menu is removed from this face. |
| Belgian Waffle | 390, presentation only | Block 4, face 7 | `[198,124]` to `[209,114]` | Uses the prepared PDF design on the former Amir's north frontage, which is visible from central dining. |

Each active food business keeps one primary wordmark. Kaboby remains on
block 5, face 4, and Perry's remains on face 6. Their menus keep their existing
mounts and dimensions. Mexican Dan's menu retains its original 2.650907863 m
width, height and artwork while moving to the newly signed face. The
food-court polygons, geometric tenant IDs, counter fittings, and Perry's and
Swensen's film-display anchors remain unchanged.

Belgian Waffle's yellow-green lettering has a partial period-reference basis,
with obscured portions completed interpretively. Neither that reference nor
its new sign identity establishes a historical lease for this exact face.
ID 390 is a presentation identifier, not a recovered directory suite number.
Its name is active only in the original era. The 1990s food identities,
restaurant layout, signs and menus remain the separately reconstructed set.

## Evidence and reconstruction choices

“Period brand” establishes an identity that existed in the period, not
necessarily the exact physical Galleria sign. “Partial mall reference”
means lettering or color is visible in a film frame, with hidden portions
completed interpretively. “Interpretive” identifies a new design for a
documented name whose historical logo has not been recovered. The PDF
explicitly distinguishes these cases; the artwork does too.

| Business | Suite / status | PDF page | Evidence used |
| --- | --- | --- | --- |
| Perry’s Pizza | 355 | 3 | Actual Galleria gold block marquee. The later red rolling-pin logo is not substituted for that sign. |
| Orange Julius | 343 | 3 | Period rounded wordmark and orange-on-cream reference. Letter contours come from the period trademark. |
| Hot Dog on a Stick | 369 | 4 | Red, yellow and blue lettering reference from another branch, whose capture date is unresolved. The colorful treatment is a deliberate cross-reference, not a claim of an exact 1981 Galleria sign. |
| Papa’s Famous Hot Dogs | 335 | 4 | Small Galleria film reference: cream script and a red/orange neon capsule. |
| Kaboby J.W. | 357 | 5 | Period sword-and-lettering trademark, paired with the Galleria’s blue illuminated treatment. |
| Mexican Dan’s | 359 | 5 | Period Western lettering and fan emblem, colored using the Galleria’s red, yellow and green letters. |
| Amir’s Falafel | 363 | 6 | Yellow block letters on diagonally boarded timber in the restaurant’s official 1980s archive. The source page and image filename disagree on the photograph’s exact year. |
| Chinese Little Eating Place | 365 | 6 | Partly obscured red script from the early Galleria film reference. Hidden letterforms are reconstructed. |
| New York Deli | 367 | 7 | Rounded, illuminated white capitals on a dark panel, visible in the early Galleria film reference. |
| Yanagi Sushi | 361 | 7 | Documented tenant name; no authenticated logo found in the supplied research. Interpretive artwork. |
| Thai Pavilion | 371 | 8 | Partial white/cool illuminated “Thai” script from the Galleria film reference. The remainder is interpretive. |
| Potatoes, Potatoes | 333 | 8 | Orange bubble lettering and cream background from the film reference. The precise filming location of this shot is unresolved. The existing tenant identity remains unchanged. |
| Pretzels with Cheese | 331 | 9 | Documented tenant name; no authenticated logo found in the supplied research. Interpretive artwork. |
| Sandwiches Unlimited | 341 | 9 | Documented tenant name; no authenticated logo found in the supplied research. Interpretive artwork. |
| Swensen’s Ice Cream | 353 | 10 | Ornamental orange/yellow wordmark from the advertisement identified as 1982 in the PDF. The color treatment is selected over the white illuminated Galleria variant. |
| The Chipyard | 375 in original era | 10 | Original 1979 trademark drawing and its cookie mascot, with the documented trademark color palette. The later Boston ship emblem is not substituted. |
| Belgian Waffle | Active presentation 390 | 11 | Partial yellow-green lettering from the early film reference. Hidden letters are reconstructed; the current north-face placement is interpretive. |
| Smooth Moves Frozen Yogurt | Unallocated option | 11 | Historical name with no authenticated sign. Interpretive artwork; it is not identified as Chill Factory. |
| Fast & Natural | Unallocated option | 12 | Yellow script on a dark ground from the early film reference. Hidden letters are reconstructed. |

## Reference links

These are the PDF’s reference leads and the primary brand/trademark pages
used to inspect the artwork. A later web upload date is not a sign’s
historical manufacture date.

- Perry’s: [current official brand](https://www.perryspizza.net/),
  [later rolling-pin art](https://www.perryspizza.net/file/2023/10/Perrys-Logo.png).
  The separate Galleria marquee crop in PDF page 3 is the reconstruction source.
- Orange Julius: [period sign listing](https://www.ebay.com/itm/257802300133),
  [period trademark record](https://trademarks.justia.com/731/66/orange-julius-73166143.html).
- Hot Dog on a Stick: [color-lettering reference](https://www.pinterest.com/pin/hot-dog-on-a-stick-at-the-serramonte-mall-in-daly-city--446137906822741752/),
  [Santa Monica historical photograph lead](https://smmirror.com/state-approves-demolition-and-renovation-of-original-hot-dog-on-a-stick-in-santa-monica/).
- Papa’s and Thai Pavilion: [Galleria reconstruction and film frames](https://tarpreport.blogspot.com/2014/05/sherman-oaks-galleria-1980s-floor-plan.html).
- Kaboby: [trademark record and drawing](https://furm.com/trademarks/kaboby-jw-73473326).
- Mexican Dan’s: [trademark record and drawing](https://furm.com/trademarks/mexican-dans-73473301).
- Amir’s: [official history and archival storefront photograph](https://amirsfalafellosangeles.com/our-history/).
- Chinese Little, New York Deli, Belgian Waffle, and Fast & Natural:
  [Galleria film-reference collection](https://www.observedimpulse.com/2025/05/lets-digitally-recreate-original.html?m=1).
- Tenant-directory lead for unresolved names:
  [Los Angeles Public Library scan](https://dbase1.lapl.org/webpics/calindex/documents/08/518842.pdf).
- Potatoes: [film still archive](https://bluscreens.wordpress.com/2014/05/27/fast-times-at-ridgemont-high-1982/).
- Swensen’s: [advertisement listing](https://www.ebay.pl/itm/165888036296),
  [period trademark record](https://trademarks.justia.com/731/72/swensen-s-73172302.html).
- The Chipyard: [original trademark drawing](https://furm.com/trademarks/the-chipyard-73240146),
  [official history and early shop photographs](https://www.chipyard.com/about/).

## Implementation boundary

`food-signs-1980s.mjs` dispatches the original-era artwork into the existing
sign atlas. The two painter modules and their trace data contain the artwork
locally, with no remote image request at runtime. Traced outlines use
Canvas paths so the distinctive letterforms survive the sign’s actual
proportions. Bundled fonts supply the reconstructed lettering where a
complete trace is unavailable.

The `shop-signs.mjs` artwork hook runs only for `era === 'brick'`. Release
119 changed the sixteen existing paintings without changing their frames,
mounts, menus or the walking layout. Release 121 adds the separate
`resolveStorefrontPresentation(block,index,era,primarySignBoolean)` contract,
returning `{signId,facadeId,menuId,menuWidth}`. The architecture uses that
presentation for visible signs, matching facade treatment and suspended
menus while retaining geometric IDs for counter fittings. The resolver
leaves `foodCourtFace` and the food-court footprints intact.

`foodSignSuites80` now includes the seventeen active identities, including
390. That identity dispatches to the existing `belgian-waffle` optional painter.
`optionalFoodSigns80` lists the two still-unallocated designs. Belgian
Waffle's allocation is appended after the established storefronts so the
1990s food bank keeps its existing atlas positions. All artwork remains
local, and the three atlas sheets are retained.

Run `node tools/check-storefront-visibility.mjs` for the focused production
placement and visibility gate. It checks one primary per active food tenant,
era separation, matching menus, clear opaque-triangle sightlines from public
positions, and the relocated retail rooms' entrances, merchandise and walking
collision. This is a bounded geometry and interaction check, not a browser
GPU performance measurement.

