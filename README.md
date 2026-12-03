# Sherman-Oaks-Galleria-2.0
Intended as a faithful recreation / simulation of the 1980s Sherman Oaks Galleria Mall

## Explore the model

A first-person Three.js reconstruction of the original three-level mall. The first release uses the early-1980s directory and the atrium's white metal railings. The north switchback connects all three concourses. Time-Out in suite 337 has a walk-in arcade interior.

Serve the app from the repository root:

```sh
python -m http.server 8000 --directory dist
```

Open <http://localhost:8000>. Use **WASD** to move and drag to look. The up and down arrows walk, the left and right arrows turn, and Shift increases walking speed. Touch devices have directional controls. The directory opens with **M** and includes six starting points. WebGL is required for the 3D view. The floor directory also works without WebGL.

For a standalone HTML file that opens directly from disk, use Node.js:

```sh
node tools/build-preview.mjs galleria.html
```

The app and the exported preview use the same geometry and navigation code. Three.js r160 and its MIT license are in `dist/vendor`. No CDN or package install is needed.

## Reconstruction sources and limits

- [Los Angeles Public Library directory scan, page 4](https://dbase1.lapl.org/webpics/calindex/documents/08/518842.pdf). The three diagrams guide the concourse footprint, retail frontage, tenant numbering and upper-floor openings. The tracing is schematic, with an estimated scale and floor-to-floor height.
- [Jared Reser’s illustrated reconstruction notes](https://www.observedimpulse.com/2025/05/lets-digitally-recreate-original.html). The north stairs, south glass elevator, white rails, store locations and early finishes draw on the annotated plans and archival research in this post.
- [Earlier prototype and reference photographs](https://github.com/jaredreser/ShermanOaksGalleria1980s-recreation). The 1981 courtyard photograph informs the lookouts, white columns, brick pavers, benches, planting and skylight.

Landmark suites include Time-Out (337) and Pacific Four Theatres (350). Facade subdivisions, elevations, the shape of the vault, stairs and most storefront finishes are approximate. The arcade cabinets are original period-inspired props. The current walkthrough covers the three retail floors. The glass lift and escalators are architectural features. Visitors can change floors on the north stairs or through the directory.

## Working on the model

- `dist/plan.mjs` contains individual floor outlines, atrium openings, frontage and suite assignments, the stair alignment, and navigation geometry. Coordinates increase east and south and share a common normalized tracing grid.
- `dist/architecture.mjs` builds the Three.js scene and batches static meshes by material.
- `dist/walk.mjs` handles movement, viewpoints and the interactive directory.
- `node tools/check-route.mjs` checks the two stair climbs and descents, connectivity from the stairs to every viewpoint, the atrium void, and access to the arcade interior.
