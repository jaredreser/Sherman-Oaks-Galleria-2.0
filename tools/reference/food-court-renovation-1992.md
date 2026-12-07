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
| Circulation | Broad central dining with a clear cross-court walking route | Reported main corridor interpreted with the later photographic and recollection correction |
| Tenant banks | Food-service fronts on the north and south perimeter | Restaurants on both sides documented; cardinal placement requested by Jared; bay divisions estimated |
| Public area | Former stall footprints become circulation and dining space | Expansion documented; exact historical area unknown |
| Atrium seating | Central tables extending onto the open atrium terrace | Supported by the supplied photographs and Jared's recollection |
| Time-Out | North side, east of Sam Goody, with two intervening food storefronts | Jared's explicit correction; exact dimensions reconstructed |
| Finishes | Cream marble, green and terra-cotta insets, flower boxes | Contemporary reporting summarized in the supplied document |
| Railings | Transparent panels, dark framing, brass-toned top rails | Based on the supplied photograph interpretation |
| Structural shell | Retained skylight, trusses, columns, void, lift and main escalators | Supported by before/after interpretation |
| Stairs | No speculative deletions | Four removals reported, but individual flights not identified |
| East terminus | Open sightline toward a pale, bright interior wall | Exterior window and any new wall opening unresolved |
| Tenants | Existing game identities retained in configurable arrays | Exact 1992, 1993 and later lease assignments unresolved |

## Shared geometry contract

`renovated-food-court-plan.mjs` contains the reconstructed banks, seating,
planters, camera overrides and historical uncertainty notes. Its coordinates
are estimates in the game's normalized tracing grid, not surveyed dimensions.
North is decreasing z, east is increasing x, and the existing scale is retained.

The western north bank runs along z115 from x153 to x181, with a divider at
x163.5. Sandwiches Unlimited and Orange Julius occupy its two storefronts
between Sam Goody and Time-Out. A second north bank runs along z145 from x208
to x238. The south food bank runs along z224 from x198 to x278. All fifteen
food-service fronts face north or south. Their existing later-era identities
remain separate from the geometric divisions. The later Chipyard elsewhere
in suite 352 remains in place.

Thirty-one four-seat tables occupy the central dining area and atrium terrace;
sixteen centers lie directly under the retained skylight. Full 1.05-metre
chair footprints clear the structural shell, void, shops, columns and stair
landings, with at least 0.65 metres between neighboring occupied footprints.
The cross-court route between z164 and z172 remains clear without parallel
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
The optional glass is an internal screen within the unchanged exterior shell.
Finding definitive evidence of an exterior window would require a later,
explicit revision of the wall itself.

Tenant names remain separate from geometric breakpoints. No invented rosters
are assigned to 1992 or 1993 simply to populate a preset. New archival leasing
evidence can update the identities without rebuilding the dining room.

## Verification boundaries

The production walking functions, storefront openings, movie display collision,
directory and era switching are checked directly in Node. Native GLES reviews
use actual scene geometry, textures and camera positions, with approximate
material lighting and no local shadows. They are visual reconstruction checks,
not browser GPU performance benchmarks or proof of historical dimensions.
