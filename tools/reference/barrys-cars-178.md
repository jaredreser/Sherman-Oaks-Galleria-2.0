# Barry’s two parked cars

Release 178, December 12, 2026.

## Appearance and placement

The photo-based house immediately north of 7-Eleven is now labelled
**Barry’s house**. Its existing east-facing position, exterior geometry,
driveway and entry walk remain. Two cars face east in the driveway:

| Fixed car | House-local center, metres | Conservative collision envelope, metres |
| --- | --- | --- |
| Black 1997 Mercedes-Benz S-Class | `[4.3, 3.45]` | 5.24 long × 2.18 wide × 1.53 high |
| White 1997 Toyota Land Cruiser | `[4.3, -1.55]` | 5.02 long × 2.20 wide × 2.04 high |

The sedan sits before the southern double garage and the SUV before the
northern single garage. Their mirror-inclusive footprints leave a 2.81 m
aisle between them and keep the curved front-door path clear. Both cars fit
inside the existing paved apron. Coordinates use the shared house origin
`[-385,305]` and the game’s 0.31 m tracing grid.

The user’s two photos guide the visual models. The Mercedes has a low, long
black four-door body, upright chrome grille, hood star, rectangular headlights
with amber outer corners, dark lower trim and silver five-spoke wheels.
The Land Cruiser has a tall white body, large black-framed windows, a broad
dark grille with Toyota oval, gray bumpers, white wheel flares, amber corner
and lower lamps, and large tires with silver wheels. These are lightweight
game interpretations, not dimensionally certified vehicle replicas.

## Interaction and preservation

Both models are fixed neighborhood props. They never enter `fleetHomes`,
`cars`, the unlock catalogue or the exploration catalogue. On foot, within
two metres of a footprint, the normal car control becomes **Locked · Space**.
Clicking that control or using the existing keyboard interaction displays:

> Barry always wanted to take his parents’ cars out, but he wasn’t allowed. Both cars stay parked here.

The action does not seat the player, move a car, unlock a reward, grant
discovery credit or modify saved progress. A nearby available playable car
retains its normal entry action. The locked-car prompt is absent while
driving, cycling, climbing a gym rope, before startup, or in the wilderness.
There is no automatic notification on startup or approach.

The cars share the neighborhood’s three developed eras and disappear with
it in the 1880s. The map draws their footprints and the location HUD names
Barry’s house. All 58 existing drivable vehicles keep their identities,
homes and control paths. The sixteen reward thresholds still run from 10%
to 85%; the 267 exploration goals and `galleria-exploration-v1` schema 2
remain. No deployment-triggered reset is introduced.

## Geometry, collision and cost

`barrys-cars-plan.mjs` owns immutable placements, footprints, heights and
proximity. `barrys-cars.mjs` creates the two models using the existing
metalwork builder. Architecture attaches them separately to the shared
neighborhood and caches their static transforms. Their group and meshes
carry `noWorldDamage` so the parents’ cars remain parked and visible.

Pedestrian support, vehicle support, explicit obstacle queries, flight
clearance and chase-camera queries use the fixed-car plan. Collision guards
run before world-damage passage overrides; camera guards also retain the
cars inside a clearing. Buildings and other cars remain solid, while the
existing vehicle policy for trees, poles, mailboxes and water remains.

The two cars add 4,676 triangles: 2,088 for the Mercedes and 2,588 for the
Land Cruiser. Their buffers use 378,756 bytes. They use two meshes and one
shared opaque vertex-color material, with no image textures, added lights,
animation callbacks or new timers. Queries reject points outside the small
combined driveway bounds before allocating local coordinates.

## Verification

`tools/check-barrys-cars.mjs` records the focused production geometry,
placement, collision, controller, fleet and saved-progress checks in
`barrys-cars-178-checks.json`. The earlier house check now uses the clear
central aisle when it tests the garage and driveway. Its historical release
177 receipt remains unchanged.

The existing startup, exploration-progress, vehicle-unlock,
vehicle-scenery-controller, streetlight-camera and movie-camera checks cover
the preserved game behavior. `tools/native-review/barrys-cars-178-cameras.mjs`
reproduces production-scene frontage, southeast, entry and closer car views.
Native renders use approximate lighting. The review browser has no WebGL,
so these checks do not claim a physical-device GPU frame-rate measurement.

Publish matching shared source files to GitHub main and the existing public
Site at `https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/`.
Retain the same Site project, audience and URL.
