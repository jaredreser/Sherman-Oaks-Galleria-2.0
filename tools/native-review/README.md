# Native scene review

These tools render the actual production geometry, Canvas artwork, texture
assets, fleet positions and sky shader through native GLES 3 when the review
browser cannot provide WebGL. Material lighting is approximate and omits local
shadows. This supports visual review and fallback-image maintenance; it is not
a browser GPU benchmark or a replacement for the production driving checks.

## Dependencies

The exporter uses the installed `@napi-rs/canvas` package through
`CODEX_PRIMARY_RUNTIME_NODE_MODULES`, Liberation Sans and Serif fonts, and the
three bundled Court display fonts. The bundled fonts are included in the source
manifest so sign reviews use the same faces as the production application.
The renderer uses Python, NumPy, Pillow and the system EGL/GLES libraries.
It creates a surfaceless pbuffer with a verified 24-bit depth buffer. It does
not launch or automate a browser. Keep generated scene exports and frames
outside the repository.

## Export and render

From the project root:

```sh
node tools/native-review/export.mjs /tmp/galleria-photo photo
node tools/native-review/cameras.mjs /tmp/galleria-cameras.json
python tools/native-review/render.py /tmp/galleria-photo \
  --cameras /tmp/galleria-cameras.json \
  --lighting /tmp/galleria-photo/lighting.json \
  --output-dir /tmp/galleria-frames --prefix photo \
  van-nuys-airport airport-runway airwolf monarch-stadium
```

Use `brick` and `modern` for the other developed eras. Both Node tools accept
an optional argument pointing to another frozen `dist` directory. The exporter
also accepts an environment after that directory: `ordinary` (the default),
`retrowave`, or `xmas`. For example:

```sh
node tools/native-review/export.mjs /tmp/galleria-retrowave brick /tmp/frozen-dist retrowave
node tools/native-review/export.mjs /tmp/galleria-christmas modern /tmp/frozen-dist xmas
```

Capture these environments separately before refreshing their fallback cells.
Retrowave captures the production ground-grid shader, classified materials,
mountains and hidden distant scenery. Christmas captures the production holiday
and snow geometry. Select the matching lighting mode when rendering each one.
An ordinary capture cannot stand in for either environment.

Use `wilderness` to capture the actual 1880s landscape with its arrival DeLorean
and wilderness lighting. This era accepts only `ordinary` and `locked`; the
developed mall, other cars and mailbox houses are absent. The public bookmark
extractor covers developed eras, so supply separate QA camera poses from the
wilderness plan for this scene.

The optional argument after the environment selects the actual Hayvenhurst mailbox state:
`locked` (the default) or `revealed`. The exporter calls the production model's
reveal setter and records the selected state in both `scene.json` and
`manifest.json`. Use separate output directories when reviewing before and
after the mailbox interaction:

```sh
node tools/native-review/export.mjs /tmp/galleria-locked photo /tmp/frozen-dist ordinary locked
node tools/native-review/export.mjs /tmp/galleria-revealed photo /tmp/frozen-dist ordinary revealed
```

Frozen sources predating the mailbox feature retain their original scene and
are labelled `legacy-visible`; they cannot accept the explicit `revealed`
argument. A locked capture must not replace a fallback intended for a revealed
house. Suppress those house fallbacks in the controller until the mailbox has
been used.

An optional final argument selects the Pacific Four screen image in a classic
era. Index `0` (the default) keeps the original Back to the Sherman Oaks
Galleria title. Indices `1` onward follow `cinema-slides-data.mjs`. The exporter
loads that exact image and calls the production `showProjection` painter,
retaining the screen geometry and its aspect-contained matte. Both scene and
manifest record the chosen image. Use the opening title for static public
fallbacks; other indices are QA captures of individual slideshow frames.

```sh
node tools/native-review/export.mjs /tmp/galleria-slide-one photo /tmp/frozen-dist ordinary locked 1
```

The export contains `scene.bin`, `scene.json`, `lighting.json`, the complete
set of used texture PNGs and `manifest.json`. The lighting export records both
production indoor and outdoor configurations; select the indoor configuration
for mall-interior views. The manifest records production
module and source-artwork hashes plus every exported output hash. A source
change during export fails capture; a change before rendering fails its
verification. Freeze production source before capturing all required eras.

Frames use names such as `photo-airwolf-day.png`. The default render size is
1920 by 1152, downsampled to 960 by 576. View and projection matrices stay
separate to preserve the production depth behavior of thin sign artwork.
An optional `lensShift` uses the production projection offset.
Transparent textures, alpha cutouts, vertex and instance colors, material
sides and primitive types come from the scene. `--mask-regex` provides a
depth-tested white-on-black material-name mask and a visible-pixel count.
Each run writes a receipt with source verification, geometry statistics,
camera settings and output hashes. Use `--receipt` to retain separate
receipts when rendering additional batches of the same era.

The camera utility reads public bookmark positions, eye heights, pitches and
lenses directly from the production plans. It also writes a neighboring
`.layouts.json` file with the HTML fallback metadata. Additional QA overview
poses belong in a separate camera JSON file. Do not replace bookmark cameras
with those poses.

Use `--era brick`, `--era photo` (the default), or `--era modern` to resolve
each bookmark in the same era as the exported scene. This matters for the
1990s food-court remodel, whose counters and film displays have different
positions. Generate a separate camera file for each era while retaining the
same public view IDs. Indoor bookmarks automatically select indoor lighting.

## Refresh selected fallbacks

After reviewing the frames, pack only the selected affected views:

```sh
python tools/native-review/pack.py dist /tmp/galleria-cameras.layouts.json \
  /tmp/galleria-frames van-nuys-airport airport-runway airwolf
node tools/check-sky-fallback.mjs
```

Render every era and lighting cell required by each selected view first.
The packer preserves each existing WebP and AVIF file's own dimensions,
including smaller AVIF alternatives. It retains horizontal three-era strips,
historic/modern pairs, vertical photo/brick pairs and two-by-two weather
sheets. It decodes every result and checks image dimensions and compression
error. Sky, Retrowave, holiday and combined atlas files require their own
explicit layout and are excluded from automatic bookmark packing.
