# Galleria project handoff

## Project and release workflow

- Existing public Site: https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site
- Site project ID: `appgprj_6b1104647400819196f1069b31626e84`.
- GitHub: `jaredreser/Sherman-Oaks-Galleria-2.0`, branch `main`.
- Buildless Three.js application in `dist/`; deploy configuration in `.openai/hosting.json`.
- Follow `AGENTS.md`: compare both sources, preserve unique work, run checks relevant to the change, publish the same playable files to GitHub and the existing Site, then verify both destinations. GitHub and Sites use separate commit histories, so compare file hashes rather than requiring identical commit IDs.
- Read the affected modules and this short handoff before the long README. Do not replace the project from an old conversation's commit.

## Blockbuster Video and classic vinyl

- `blockbuster-video*.mjs`: compact video store immediately west of House of Billiards on the south side of Ventura, anchored at grid x1153. Blue-and-yellow torn-ticket signage, glazed frontage, return slot, and open VHS browsing aisles. Placement follows Jared’s requested compressed neighborhood layout; it is not a claim about a surveyed historical lease.
- `district-plan.mjs`, `driving.mjs`, and `delorean-flight.mjs` share the new parcel’s walking, vehicle and flight geometry. `walk.mjs` includes its map outline, exterior/interior bookmarks and location label. The store belongs to all three developed eras and disappears with the neighborhood in the natural landscape.
- `stock-music.mjs` adds illustrated vinyl editions of Frank Zappa’s *Hot Rats* (1969) and Tom Petty and the Heartbreakers’ *Damn the Torpedoes* (1979). Both appear at Sam Goody in the 1990s and its 1980s music-shop counterpart, Licorice Pizza. `tower-records.mjs` reuses the same artwork for full-size LP sleeves in the rock and staff-picks bins.
- Bookmarks: `#blockbuster-video`, `#inside-blockbuster-video`, `?finish=1990s#inside-sam-goody`, `?finish=2000s#modern-tower-records-interior`.
- Relevant checks include `check-blockbuster-video`, `check-record-vinyl`, `check-retail-eras`, `check-new-interiors`, `check-time-travel-flow`, `check-exploration-observer`, and `check-curated-directory`.

## Northern Christmas court and Ventura storefronts

- `modern-holiday-court*.mjs`: permanent curved P.F. Chang’s / China Bistro sign and white horse on a slate plinth, at the north end of the smaller eastern modern building. The adjacent northern-court Christmas tree, starburst, gifts, silver sleigh and horse wreath appear only with Xmas selected. Geometry uses Jared’s six supplied reference photographs, with estimated scale and simplified details.
- `architecture.mjs` retains Christmas state across eras; `modern-galleria.mjs` forwards it to the separate modern display. `walk.mjs` selects the correct era’s Christmas destination, walking obstruction and vehicle callbacks. Daytime leaves no seasonal collision. The modern P.F. Chang’s viewpoint replaces the former west-facing flat-sign stop.
- `house-of-billiards*.mjs`: south Ventura frontage at grid x1208, west of La Reina. The central doorway opens into six green pool tables, burgundy carpet, suspended lamps, brick columns, bar and rear lounge. The interior stop is explicitly shared by the three developed eras.
- `mulberry-pizza*.mjs`: south Ventura frontage at grid x1282, directly opposite McGee’s. Green/white awning, red/green signs, four checkered café tables, eight black chairs and a continuous curbside walking route. Its discovery target is on the patio, not the camera viewpoint in the roadway.
- `district-plan.mjs`, `driving.mjs` and `delorean-flight.mjs` use the same parcel and furniture plans for walking, vehicle and flying-car clearance. With Blockbuster, `exploration-catalog.mjs` contains 37 areas; the public Directory remains ten destinations per mall era.
- New bookmarks: `?finish=2000s&time=xmas#modern-christmas-court`, `?finish=2000s#modern-pf-changs`, `#house-of-billiards`, `#inside-house-of-billiards`, `#mulberry-pizza`.
- Relevant checks: `check-house-of-billiards`, `check-mulberry-pizza`, `check-modern-holiday-court`, `check-modern-galleria`, `check-time-travel-flow`, `check-ventura-landmarks`, `check-driving`, `check-exploration-observer`, `check-curated-directory`.

## Photo-based Ventura and Sepulveda revision

Jared supplied seven street photographs in December 2026. The Galleria is northwest, the tallest Executive Tower southeast, the five-story Valley Center southwest, and white concrete Valley Office Plaza northeast. Grid +x is east and +z is south.

- `ventura-office-corners*.mjs`: offset Valley Center wings, fine silver curtainwall, recessed ground level, rear garage screen; white concrete office frame and recessed chevron braces northeast.
- `valley-executive.mjs`: faceted tower, stone and blue-glass ribbons, crown and garage. Retains the lobby/roof elevator.
- `modern-galleria-entrance.mjs`, `modern-galleria*.mjs`: curved glazed pavilion, limestone mall name, projecting metal frames, covered passage, fountain, broad curved gray stairs and silver rails. Keep the 2000s Tower Records and ArcLight identities despite contemporary photo signage.
- `ventura-junction*.mjs`, `exterior.mjs`: rounded curbs, crosswalks, stop bars, lane arrows, curved signal masts, blue street names, turn lenses, pedestrian indicators, freeway guide and modern bus lane.
- `intersection-furniture-plan.mjs`: exactly two payphones and two mailboxes within 50 metres of the junction. Extra phones/boxes serve other blocks.
- `delorean-flight.mjs`: shared entrance canopy height now participates in flying-car clearance.
- `photo-views/`: updated model renders for intersection, three office buildings and modern fountain corner. Shared views use three-frame era strips; modern corner uses one modern frame.

## Relevant verification

Use `node tools/<check>.mjs` for `check-modern-galleria`, `check-studio-street-details`, `check-executive-tower`, `check-hidden-vehicles`, `check-distant-landmark`, `check-driving`, `check-movie-camera` and `check-vehicle-powers` when their associated systems change.

The accurate Valley Center garage occupies the former straight Batmobile approach. Use the clear route around its south side. The former radar landmark ray from the exact intersection is also naturally occluded; the existing check now verifies a reachable Sepulveda sidewalk point farther south and the tower roof.

The browser available during this revision had WebGL disabled. Production geometry and textures were reviewed through native renders with approximate lighting, with movement, actual mesh intersections and vehicle behavior checked in Node. This is not a browser frame-rate or GPU compatibility benchmark.
