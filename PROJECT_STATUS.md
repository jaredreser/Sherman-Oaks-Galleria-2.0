# Galleria project handoff

## Project and release workflow

- Existing public Site: https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site
- Site project ID: `appgprj_6b1104647400819196f1069b31626e84`.
- GitHub: `jaredreser/Sherman-Oaks-Galleria-2.0`, branch `main`.
- Buildless Three.js application in `dist/`; deploy configuration in `.openai/hosting.json`.
- Follow `AGENTS.md`: compare both sources, preserve unique work, run checks relevant to the change, publish the same playable files to GitHub and the existing Site, then verify both destinations. GitHub and Sites use separate commit histories, so compare file hashes rather than requiring identical commit IDs.
- Read the affected modules and this short handoff before the long README. Do not replace the project from an old conversation's commit.

## Current update: parking, retained tower, and neighborhood

- `executive-parking*.mjs` replaces the unfinished mass immediately south of Executive Tower with a blue-gray, five-deck garage using the rear Galleria garage's open-deck character. Decks rise by 2.91 m, with four connected ramp flights, an open west entrance, parking markings, guards, columns and lights. Walking, full vehicle-body headroom and flight heights use the same plan. Three drivable parked cars are appended after the Montana van, preserving every earlier fleet index and bringing the fleet to 47.
- Imperial Bank and the Warner Bros. animation studio now retain their original architecture through all three developed eras. The shifted modern Comerica replacement and sign are removed. A ground-level forecourt and eight-tread staircase connect the retained south entrance to the modern plaza without filling the studio with its raised paving. Studio bookmarks, labels, lighting, discoveries, map outlines and roof clearance remain available in the 2000s; the Animaniacs overlay remains specific to the 1990s.
- `neighborhood-infill*.mjs` adds 32 narrow, one- and two-story scenery buildings in six styles: brick shops, Art Deco offices, Spanish offices, walkups, midcentury buildings and workshops. Their names are fictional scenery, not historical tenant claims. Solid shells, awnings, balcony decks/guards and projecting trim have walking, driving and flight coverage. All three developed eras share the geometry; the natural landscape has no infill buildings or phantom flight solids.
- `montana-bank*.mjs` adds the enterable Valley Bank immediately west of McDonald's while preserving the nearby car-wash route. Its parked Montana Realty Co. van is drivable. `montana-realty-van.mjs` uses Jared's original JPEG, `vehicle-art/montana-realty.jpeg`, on both outward-facing sides without altering the supplied logo.
- Shared bookmarks: `#executive-parking`, `#executive-parking-roof`, `#imperial-tower`, `#animation-studio`, `#neighborhood-street`, `#ventura-bank`, `#ventura-bank-interior`.
- Verification: `check-imperial-preservation` confirms 2,976 identical tower triangles across three eras, roof clearance, 3,136 movement samples and 296 floor/headroom probes. `check-neighborhood-infill` covers 2,272 protected-parcel comparisons, 13,407 road samples, 27,816 walking samples, 3,480 actual roof/overhang rays and 96 controlled car stops. `check-new-interiors`, `check-modern-galleria`, `check-exploration-observer`, `check-hidden-vehicles` and `check-movie-vehicles` also passed during integration. Garage and bank behavior have dedicated `check-executive-parking` and `check-montana-bank` checks.
- Current model views: seven shared viewpoints have three-era still strips; the modern sky and Retrowave anchors show the retained tower and current neighborhood. The offline builder also embeds the original van JPEG. Native geometry/material reviews and 21 new fallback era crops passed. Follow the release workflow above to verify matching files on GitHub and the existing Site.

## Retrowave atmosphere

- The existing lighting selector has a sixth **Retrowave** setting, including `?time=retrowave` bookmarks and the normal five-switch time-travel refill. Selecting it keeps the player's position and direction. The optional **Northern horizon** viewpoint, `#retrowave-horizon`, looks due north from Sepulveda south of Ventura.
- `retrowave-sky.mjs` supplies faceted cobalt, violet and magenta sky regions, sparse stars, and a huge gold-to-pink sun centered on the northern horizon. Six straight horizontal cutouts show the actual geometric sky. Its graphic sun is fixed at `[0,0,-1]`; the elevated pink scene light is intentionally separate so buildings remain readable.
- `retrowave-environment.mjs` applies an aligned black/purple grid to ground surfaces, with 3 m cells and brighter lines every 15 m. Road paint, vehicles, façades and ceiling undersides retain their materials. Three tall jagged purple mountain bands with lavender wire edges replace the ordinary ridges, leaving a low northern opening for the sun. The scenery adds 1,152 triangles and six draw batches outside the road bounds.
- Ground clones retain the existing damage shader callback and are cached by source material and height limit. `walk.mjs` disables the effect before finish, modern-era, snow or damage-binding changes, then reapplies it if selected. This restores exact original materials in the other modes and discovers the lazily built modern paving. Mountain geometry builds once; no per-frame scene scan is added.
- `photo-views/retrowave-*.webp` and `.avif` are separate one-column era strips covering 12 views: intersection, across Ventura and northern horizon in all three built eras, classic elevator court in two eras, and the modern fountain plaza. They do not replace the regular or Christmas stills.
- Checks: `check-retrowave-environment` covers real scene ground selection, damage composition, road/vehicle material isolation, mountain clearance and 18 exact-restoration/resource cycles. `check-retrowave-sky` covers 45 exact regular-mode round trips and 32 stable six-mode cycles. The expanded `check-sky-fallback` and `check-time-travel-flow` cover the UI and bookmarking. Native GLES3 reviews use the actual production sky and grid GLSL with actual scene geometry; full-scene material shading is approximate, and browser GPU performance is not measured.

## Skies, sun, and moon

- `atmosphere-sky.mjs` supplies Day, Cloudy, Sunset and Night palettes and one procedural sky pass. Rounded cloud clusters have eroded edges, bright crowns and shaded undersides. Sunset uses an apricot horizon beneath lavender and blue; the scene lighting is warm without the previous all-orange sky.
- `sky-celestial.mjs` adds the near-full moon, darker lunar plains, crater relief, a restrained halo and sparse stars. The sun and moon align with the actual directional light. Their composed positions are artistic rather than a date/location ephemeris. Sunset and moon bearings have clear views above the Galleria from the intersection and Ventura camera stops.
- `mall-lighting.mjs` retains the exact original Christmas shader, palette, fog, exposure and light values in a separate material. Do not merge the new atmosphere into Xmas without Jared requesting it. New sky projection ignores camera translation, sits at the far plane and stays behind buildings; daytime direction now agrees indoors and outside.
- `photo-views/sky-*.webp` and `.avif` contain 36 current era/time frames: intersection and across-Ventura views in all three built eras, the classic elevator court in two eras, and the modern fountain plaza. `walk.mjs` selects the correct row/column, preserves the full composition on small screens, and bypasses old CSS tint filters. Other outdoor non-day stills direct WebGL-less visitors to the current anchors instead of showing stale skies. Christmas fallback assets are unchanged.
- Checks: `check-sky-lighting` (36 configurations, eight exact Christmas snapshots, 24 stable resource cycles), `check-sky-fallback` (36 crops, stale-view and holiday routing), `check-snow-environment` and `check-time-travel-flow`. The actual production GLSL also compiled and rendered in native GLES3, with identical origin/distant-camera pixels and correct foreground depth occlusion. Native scene previews use actual geometry/textures and sky shaders with approximate material shading. Browser WebGL remains unavailable in the review environment, so browser GPU performance is not measured.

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
