# Sherman-Oaks-Galleria-2.0
Intended as a faithful recreation / simulation of the 1980s Sherman Oaks Galleria Mall

## Explore the model

A first-person Three.js reconstruction of the original three-level mall. The floor plan follows the early-1980s directory. The default view faces the elevator court in its later white-tile finish. Use **1981 Original** and **1990s Restored** at the top of the walkthrough to switch finishes in place. The 1981 version has white tubular rails, rust-red carpet, and brick paving edged with pale tile. Open `?finish=1981#court-overlook` for the third-floor view across the elevator court. The north staircase turns around a central column. Four short flights connect the three concourses, with rounded lookouts between floors and bridges at Levels 2 and 3. Open `#north-stairs` for the ground-floor approach. Time-Out in suite 337 has a walk-in arcade interior.

Serve the app from the repository root:

```sh
python -m http.server 8000 --directory dist
```

Open <http://localhost:8000>. Use **WASD** to move and drag to look. The up and down arrows walk, the left and right arrows turn, and Shift increases walking speed. Touch devices have directional controls. The directory opens with **M** and includes indoor and outdoor starting points. Select **Street view** to look back at the mall from across Ventura or append `#ventura-view` to the URL. WebGL is required for the 3D view. The floor directory also works without WebGL.

### Walk outside

From the atrium, follow the ground-floor concourse south to Robinson’s. Walk under its sign and through the department store to the glass doors on Ventura Boulevard. Turn left along the sidewalk to reach the signalized intersection at Sepulveda. You can cross either boulevard on foot. From the mall side of Ventura, climb the exterior steps beside the corner office, follow the raised plaza north, then turn left at the opening into the second-floor concourse. The same route works in reverse.

Across Ventura is the five-story Valley Center Freeway Building and its slatted parking garage. Union Bank Plaza stands across Sepulveda. The corner office, Galleria pylon and Imperial Bank tower are on the mall side. The outdoor map in the directory shows the sidewalks, building footprints, and viewpoints. Open `#corner-sign` to see the double-sided Sherman Oaks Galleria sign from the corner sidewalk.

For a standalone HTML file that opens directly from disk, use Node.js:

```sh
node tools/build-preview.mjs galleria.html
```

The app and the exported preview use the same geometry and navigation code. Three.js r160 and its MIT license are in `dist/vendor`. No CDN or package install is needed.

## Reconstruction sources and limits

- [Los Angeles Public Library directory scan, page 4](https://dbase1.lapl.org/webpics/calindex/documents/08/518842.pdf). The three diagrams guide the concourse footprint, retail frontage, tenant numbering and upper-floor openings. The tracing is schematic, with an estimated scale and floor-to-floor height.
- [Jared Reser’s illustrated reconstruction notes](https://www.observedimpulse.com/2025/05/lets-digitally-recreate-original.html). The north stairs, south glass elevator, white rails, store locations and early finishes draw on the annotated plans and archival research in this post.
- [Earlier prototype and reference photographs](https://github.com/jaredreser/ShermanOaksGalleria1980s-recreation). The 1981 courtyard photograph informs the lookouts, white columns, brick pavers, benches, planting and skylight.

- The February 1981 *LA Architect* documents the street entrance through Robinson’s, the raised public plaza, and the stepped office development. [Contemporary site plan and exterior photograph, page 6](https://www.usmodernist.org/AIALAX/AIALAX-1981-02.pdf#page=6)
- SurveyLA identifies the Valley Center Freeway Building and its garage at 15300–15310 Ventura and describes their ribbon windows, recessed ground story and curved slatted garage corner. [District survey, page 181](https://planning.lacity.org/odocument/ed0eb1e3-a214-4523-aeba-8477de036266/SO-SC-TL-CP_Districts.pdf#page=181)
- SurveyLA places the exposed-concrete Union Bank tower east of Sepulveda on the north side of Ventura. [High-rise office building survey](https://planning.lacity.gov/odocument/2d44c916-ff01-4080-9349-80f05b873590/High-RiseCorporateOfficeBuildings_1945-1975.pdf#page=40)

The outdoor model reconstructs the arrangement of these landmarks. Exact setbacks, doorway positions, building dimensions, landscaping, vehicle placement and surrounding background buildings are schematic.

Landmark suites include Time-Out (337) and Pacific Four Theatres (350). Facade subdivisions, elevations, the shape of the vault, stairs and most storefront finishes are approximate. The 1981 atrium photograph and alternate views in the reconstruction notes guide the central column, short entry flight, stacked lookouts and crossbridges. Hidden flight angles and dimensions are estimates. The nine cabinet titles date to 1980 and 1981. Their marquees and animated screen illustrations were drawn for the reconstruction. The walkthrough covers the three retail floors, the raised promenade and the boulevard intersection. Visitors can walk the stairs and escalators or call the glass elevator and ride it to any floor. Recessed shop windows flank open doorways. Time-Out features Pac-Man, Donkey Kong, Galaga, Defender, Space Invaders Deluxe, Frogger, Centipede, Tempest, and Missile Command. The lineup is a period selection. Jared’s notes identify Pac-Man, Defender, and the Space Invaders series in photographs. The photographs do not establish the exact model or placement of every cabinet. Visit the striped marquee from the food court with `#arcade`, or start among the games with `#arcade-floor`. The striped entrance and bulbs draw on the representative Time-Out storefront photos in Jared’s notes. The sunset mural, attendant window, and high scores are period-inspired additions.

Open `?finish=1981#food-court-signs` to face Kaboby, Mexican Dan’s, and Perry’s Pizza on the third floor. Their blue script, multicolored lettering, gold capitals, and ribbed sign band draw on the food-court photograph supplied by Jared. Elsewhere, storefronts carry period-inspired lettering and trade emblems, including a record for Licorice Pizza, an open book for B. Dalton, and piano keys for Baldwin. The menu boards and undocumented wordmarks are interpretations. Visit `#robinsons-sign` to see the raised department-store lettering from across Ventura Boulevard.

The later elevator-court photograph guides the polished ivory floor, charcoal and burgundy inlays, graphite lift tower, silver escalator sides, dark-framed glass and balcony planters. The layout and arcade selection stay anchored to the early directory in both finishes.

Game references include the [Museum of the Moving Image arcade collection](https://movingimage.org/archived-events/arcade-classics-video-games-from-the-collection/), [Midway’s 1980 Space Invaders Deluxe flyer](https://flyers.arcade-museum.com/videogames/show/982), and [Atari’s Missile Command history](https://atari.com/pages/missilecommand).

## Working on the model

- `dist/plan.mjs` contains individual floor outlines, atrium openings, frontage and suite assignments, the stair alignment, and navigation geometry. Coordinates increase east and south and share a common normalized tracing grid.
- `dist/architecture.mjs` builds the Three.js scene and batches static meshes by material.
- `dist/district-plan.mjs` shares the street network, pedestrian boundaries and landmarks between the 3D model and directory.
- `dist/exterior.mjs` builds the façades, public plaza, intersection and neighborhood.
- `dist/walk.mjs` handles movement, viewpoints and the interactive directory.
- `node tools/check-route.mjs` checks the two stair climbs and descents, connectivity from the stairs to every viewpoint, the atrium void, storefront thresholds, escalator treads, elevator landings, access to the arcade interior, both boulevard crossings, the street-level doors and the exterior stairs in both directions.
