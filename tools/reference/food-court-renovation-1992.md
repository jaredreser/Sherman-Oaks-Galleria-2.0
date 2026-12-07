# Early-1990s food-court reconstruction brief

## Source and scope

This implementation brief records the research synthesis Jared supplied in the
Galleria conversation on December 6, 2026. It is an interpretation of that
supplied document, not a newly recovered construction drawing. The document's
cross-conversation search IDs are not permanent archival links and are not
presented here as independent source verification.

The original 1980s reference drawing remains in `food-court-layout.png`.
That drawing guides the original mode, not the renovated food-court geometry.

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
| Circulation | One dominant east-west aisle | Linear aisle documented; orientation inferred |
| Tenant banks | Straight north and south frontages | Restaurants on both sides documented; bay divisions estimated |
| Public area | Former stall footprints become circulation and dining space | Expansion documented; exact historical area unknown |
| Atrium seating | Open tables beside the retained balcony | Supported by the described renovation photograph |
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

The north frontage runs along z142 from x140 to x236. The south frontage runs
along z176 from x172 to x245. The corridor has a continuous clear center band
between z153 and z164, from x150 to x242. Wider storefront spacing accommodates
tables and service approaches beside that band. The shell and atrium are not
enlarged or filled in.

`blocksForEra`, `shopWallsForEra`, `foodCourtFace`, and `placeForEra` connect the
same selected layout to meshes, collision, public arrivals, the map and film
displays. Original arrays remain the 1980s source of truth. The remodeled
Sam Goody shell preserves its existing room and public faces, and Time-Out's
footprint and cabinets remain intact.

The east-end setting accepts `open-bright` (default), `opaque`, or `glazed`.
The optional glass is an internal screen within the unchanged exterior shell.
Finding definitive evidence of an exterior window would require a later,
explicit revision of the wall itself.

Tenant names remain separate from geometric breakpoints. No invented rosters
are assigned to 1992 or 1993 simply to populate a preset. New archival leasing
evidence can update the identities without rebuilding the corridor.

## Verification boundaries

The production walking functions, storefront openings, movie display collision,
directory and era switching are checked directly in Node. Native GLES reviews
use actual scene geometry, textures and camera positions, with approximate
material lighting and no local shadows. They are visual reconstruction checks,
not browser GPU performance benchmarks or proof of historical dimensions.
