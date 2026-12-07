# Early-1990s food-court reconstruction brief

## Source and scope

This implementation brief records the research synthesis Jared supplied in the
Galleria conversation on December 6, 2026. It is an interpretation of that
supplied document, not a newly recovered construction drawing. The document's
cross-conversation search IDs are not permanent archival links and are not
presented here as independent source verification.

The original 1980s reference drawing remains in `food-court-layout.png`.
That drawing guides the original mode, not the renovated food-court geometry.

Jared's subsequent correction supersedes release 117's narrow-corridor
interpretation. He recalls the main seating area in the middle, food stores
on the north and south sides, and Time-Out on the north side east of Sam Goody
with a couple of storefronts between them. The accompanying full photograph
and dining-area crop are preserved as `food-court-renovation-1993-full.jpg`
and `food-court-renovation-1993-dining.jpg`. They show broad open dining by the
atrium, the retained skylight and columns, transparent dark-framed rails with
metallic top rails, and light public floors. The filenames identify their
role as the supplied early-1990s references; the exact date and photographer
have not been independently established here.

For release 120 Jared identified the missing east-side restaurant row and
requested full-size stores along all three adjoining sides. This correction
superseded release 118's north/south-only frontage. That revision distributed
fifteen serving fronts around the north, east and south sides.

For release 122 Jared identified the inner return and projecting restaurants
as an obstruction in front of Time-Out. His correction calls for one open
dining area, perimeter stores, Sbarro immediately to the right of the arcade,
and removal of Perry's Pizza and Swensen's Ice Cream from the renovated era.
The current model removes the inner return, puts Sbarro in the first east-wall
bay beside the arcade's right wing, and fits thirteen full-size restaurants
along the perimeter. The adjacent Chipyard remains a fourteenth food identity.
The Galleria history display returns to an open end wall near the Gap.

## Documentary findings supplied by Jared

- June 8, 1992 Los Angeles Times reporting described the food court under
  demolition during the Galleria's first extensive renovation since opening.
  Management described replacing the earlier corners and alleys with one main
  corridor and restaurants on either side.
- July 1993 reporting described a freshly renovated and expanded food court.
  The mall-wide finish changes included cream marble with green and terra-cotta
  accents, seasonal flower boxes, and removal of four little-used stair flights.
- A June 25, 1993 guide reported continuing tenant fit-outs, with eight new food
  businesses scheduled to open. A precise final tenant list was not recovered.
- The food court continued to receive light from its existing large skylight.
  The renovation preceded the January 1994 Northridge earthquake.
- The $35 million enclosure/remodel around 1990 belongs to Sherman Oaks Fashion
  Square, the separate Riverside Drive mall. It should not be used to date this
  Galleria interior reconstruction.

## Modeling decisions

| Element | Implemented treatment | Evidence status in the supplied synthesis |
| --- | --- | --- |
| Circulation | One open dining area, a clear cross-court route and multiple direct arcade approaches | Reported main corridor interpreted with the later photographs and Jared's release 122 obstruction correction |
| Tenant banks | Thirteen food-service fronts against the north, east and south perimeter; adjacent Chipyard retained | Three-sided placement follows Jared's correction; the inner return is removed and bay divisions remain estimated |
| Public area | Former stall footprints become circulation and dining space | Expansion documented; exact historical area unknown |
| Atrium seating | Central tables extending onto the open atrium terrace | Supported by the supplied photographs and Jared's recollection |
| Time-Out | North side, east of Sam Goody, with two intervening food storefronts | Jared's explicit correction; exact dimensions reconstructed |
| Sbarro | First east-wall bay immediately beside Time-Out's right wing | Jared's recollection of adjacency; the west-facing opening fits the retained room and shell |
| Perry's and Swensen's | Present in the 1980s, absent from the renovated selection | Jared's release 122 request; no exact historical closing dates asserted |
| History sign | South-bank west end wall near the Gap | Jared's requested location; existing artwork retained |
| Finishes | Cream marble, green and terra-cotta insets, flower boxes | Contemporary reporting summarized in the supplied document |
| Railings | Transparent panels, dark framing, brass-toned top rails | Based on the supplied photograph interpretation |
| Structural shell | Retained skylight, trusses, columns, void, lift and main escalators | Supported by before/after interpretation |
| Stairs | No speculative deletions | Four removals reported, but individual flights not identified |
| East terminus | High light cove above the eastern restaurant fronts | Exterior window and any new wall opening unresolved |
| Tenants | Decade-wide sign options from the supplied logo PDF plus continuing model businesses | Exact 1992, 1993 and later lease assignments unresolved; see food-signs-1990s.md |

## Shared geometry contract

`renovated-food-court-plan.mjs` contains the reconstructed banks, seating,
planters, camera overrides and historical uncertainty notes. Its coordinates
are estimates in the game's normalized tracing grid, not surveyed dimensions.
North is decreasing z, east is increasing x, and the existing scale is retained.

The western north bank runs along z115 from x153 to x181, with a divider at
x166. California Crisp and Orange Julius occupy its two storefronts between
Sam Goody and Time-Out. The former second north bank at z145 is removed,
opening the space in front of the arcade.

The eight eastern fronts follow the actual shell with a 0.35-grid-unit rear
setback and 4.2 metres of interior depth. Their inner face runs vertically
from approximately `[225.1016,124]` to `[225.1016,153.6635]`, diagonally to
`[268.1016,197.6635]`, and then south to `[268.1016,224]`. Sbarro and Cinnabon
occupy the upper vertical section; Hot Dog on a Stick, Paradise Bakery,
El Pollo Loco and China Inn occupy the diagonal; Amir's and Yanagi occupy the
lower return. Sbarro faces west so its complete frontage opens into dining;
a south-facing corner bay would have been hidden behind the next shop's end.

The south bank runs along z224 from x201 to approximately x268.1016 and backs
onto the Gap's northern partition at z241. Panda Express, Mrs. Fields and
Dairy Queen each have a frontage about 6.9338 metres wide. All thirteen
restaurant fronts range from 4.03 to 6.9338 metres, with unscaled fittings and
at least 3.65 metres of checked working depth behind their serving faces.
The later Chipyard elsewhere in suite 352 remains in place. These are
reconstructed model dimensions, not recovered historical measurements.

Twenty-nine four-seat tables occupy the central dining area and atrium terrace.
Full 1.05-metre
chair footprints clear the structural shell, void, shops, columns and stair
landings, with at least 0.65 metres between neighboring occupied footprints.
The cross-court route between z164 and z172 remains clear up to the public
approach to the eastern fronts, without parallel
floor stripes or close restaurant walls. These counts and spacings are model
choices, not recovered historical measurements. The shell and atrium are
not enlarged or filled in.

`blocksForEra`, `shopWallsForEra`, `foodCourtFace`, and `placeForEra` connect the
same selected layout to meshes, collision, public arrivals, the map and film
displays. Original arrays remain the 1980s source of truth. The remodeled
Sam Goody shell preserves its existing room and public faces. Time-Out's room
moves through one rigid transform: its entrance midpoint moves from
`[246,194.5]` to `[198.2,118]` and rotates approximately 133.45 degrees in the
negative grid x/z direction, making the main entrance face south. The complete
room, cabinets, featured game, fixed fittings, carpet and ceiling follow this
transform. The old room is absent from the renovated mode. Its original
position remains the 1980s source of truth.

`arcadeForEra` shares the same forward and inverse transform with game prompts,
cabinet collision, sound position, map geometry and era switching. Public
arcade bookmark resolution always starts from the canonical catalog entry,
so resolving an already-resolved bookmark cannot move it twice. The remaining
north retail strip ends at x173, and relocated restrooms occupy x175 to x191,
z65 to z87 with a south-facing entrance.

The east-end setting accepts `open-bright` (default), `opaque`, or `glazed`.
Its light cove is above the eastern stores; the former full-height blank
screen no longer hides their signs. Optional glass is a high internal transom
within the unchanged exterior shell.
Finding definitive evidence of an exterior window would require a later,
explicit revision of the wall itself.

The history display mounts on the west end of the south food bank near the
Gap, centered at `[200.54,232.5]`, with its public reading position at
`[193.9,232.5]`. The 4.2 by 1.4 metre board follows that real end wall.
Its original-era location and artwork remain unchanged.

Tenant names remain separate from geometric breakpoints in
`food-court-tenants-1990s.mjs`. The selected artwork draws from across the
decade, including later 1990s references, rather than asserting one exact
1992 or 1993 roster. New archival leasing evidence can update the identities
without rebuilding the dining room. Less certain logos and installation
dates are documented in `food-signs-1990s.md`.

Perry's and Swensen's have no renovated frontage, sign or film-display
fixture. Their associated film stops and Perry's shop bookmark are original
era destinations. Switching to the renovated era from one of those stops
arrives in the open food court, and ordinary circulation through that space
does not encounter a leftover display or counter collision.

## Verification boundaries

The production walking functions, storefront openings, movie display collision,
directory and era switching are checked directly in Node. Native GLES reviews
use actual scene geometry, textures and camera positions, with approximate
material lighting and no local shadows. They are visual reconstruction checks,
not browser GPU performance benchmarks or proof of historical dimensions.
