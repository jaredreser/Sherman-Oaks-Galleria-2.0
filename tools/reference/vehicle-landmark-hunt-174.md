# Landmark vehicle hunt, release 174

## Player experience

The first special vehicle unlocks at **10% explored**, with another every five percentage points through **85%**. The same sixteen rewards retain their previous order. Players first explore the Galleria, then use nearby-landmark clues to search the wider map.

Each white notification displays the vehicle name, year and a specific location clue. It remains visible for six active seconds and keeps the existing pause behavior for panels, graphics recovery, time-travel reminders, filming, hidden documents and supplied game blockers. A reward whose parking space is occupied waits until it can safely appear before its invitation is shown.

The exploration journal includes a collapsed **Unlocked vehicle clues** section. It appears only after a reward has been earned and contains only earned vehicle names, years and clues. Existing open/focus state survives normal journal updates. Reloading restores earned clues without replaying announcements. This adds no teleport shortcut.

## Milestones and homes

| Explored | Reward | Home / clue landmark |
| --- | --- | --- |
| 10% | Ghostbusters Ecto-1 | Castle Park / Malibu Castle parking, north of the Galleria on Sepulveda |
| 15% | A-Team van | Los Angeles Valley College south parking |
| 20% | TMNT Party Wagon | Lake Balboa picnic parking |
| 25% | KITT | Courtyard Marriott driveway, west of the 405 |
| 30% | Jurassic Park Explorer | Wildlife Reserve entrance, east of Lake Balboa |
| 35% | Mystery Machine | Ventura beside Genesta Park |
| 40% | Simpsons family sedan | South Hayvenhurst turnaround |
| 45% | Inspectormobile | Ventura in front of Encino Car Wash |
| 50% | Kaneda bike | East Valley Road beside the LAVC gymnastics center |
| 55% | 1989 Batmobile | Sepulveda beside Executive Tower's parking garage, south of Ventura |
| 60% | Optimus Prime | Costco parking |
| 65% | Airwolf | Van Nuys Airport helipad |
| 70% | Ferris Bueller Ferrari | Fashion Square south parking |
| 75% | Cobra H.I.S.S. | 20/20 Video parking, north of Costco |
| 80% | Benny the Cab | Ventura in front of La Reina Theatre |
| 85% | ThunderCats Thundertank | Monarch Stadium west parking row |

The DeLorean remains available from the start across Ventura from the Galleria entrance steps. Truck 88 remains available from the start and now uses Fire Station 88's apparatus apron. These are their initial homes; ordinary driving and parking still work.

Angelyne's Corvette returns to Ventura beside Valley Cleaners, across from Mulberry Street Pizza. The Montana Realty van returns to the Valley Bank forecourt between Encino Car Wash and McDonald's. The Flintstones and Jetsons pair remain on the highest north-garage deck. All 36 ordinary cars keep their existing homes.

The twenty ground specials span approximately x = -1420 to 1475 and z = -2240 to 1280 in map coordinates. Parking uses existing landmark geometry, with small neighborhood clusters rather than a single collection.

## Progress and compatibility

The update preserves the same Site origin, exploration key `galleria-exploration-v1`, schema version 2, catalogue identities, all 58 fleet slots and sixteen reward IDs. Previously earned rewards remain earned even if the new milestone is above the player's current percentage. Reloading does not repeat their notices. No migration clears player storage.

A fresh game has 42 available vehicles and 16 locked rewards. The production progress calculation was tested at every displayed percentage from zero through nine, with no unlock; Ecto-1 first unlocks at exactly ten. All sixteen rewards remain reachable: the actual full catalogue reaches **93%** with zero ordinary-car discoveries, zero specialty finds/drives and no car-music interaction credit.

Release 173's large album-cover displays and enlarged store posters remain unchanged. Time travel, the theater portal, rooftop vehicles, ordinary driving, flying, reset-view and explicit new-game behavior remain supported.

## Verification

The machine-readable receipt is `vehicle-landmark-hunt-174-checks.json`.

- Unlock rules: 48 below/at/above threshold checks; ordered catch-up; quiet reload; old schema-2 earned reward retention; storage failure/future-version protection; reset; non-vehicle reachability.
- Actual production notice module through a bounded Node DOM adapter: all 16 unique location clues, unchanged dwell and pause behavior, focus preservation and no announcement replay.
- Actual journal module: zero-progress clues hidden and empty, only earned clues present, disclosure/focus preservation, quiet restoration and explicit reset clearing.
- Actual controller integration: 15 scenarios covering fresh start, all milestones, all 22 specialty bookmarks, moved cars, occupied parking, era changes, wilderness, reset-view and DeLorean portal occupancy/failure.
- Three developed eras: 1,500 parked body/support samples, 2,460 walking-approach samples, 60 selectable doors, 57 actual parking departures or curb-to-lane maneuvers, three Airwolf takeoff/landing cycles and 48 locked-state checks.
- Driving and entry/exit regressions pass for all 58 vehicles, plus existing P1, freeway, garage ramp, rooftop jump and pedestrian routes.
- North retail regression passes: 25 Optimus footprint probes inside Costco's lot, 1,302 walking samples, 75 driving routes, nine closed-door stops, nine tall-vehicle canopy stops, 27 roof landings and 535 geometry rays. Only the intentional Optimus/Costco pair is exempted from the former blanket vehicle exclusion; all other retail guards remain intact.
- DeLorean entrance: 150 body probes, 363 walking samples and 900 sightline samples. Its retained home still uses the previously verified 2.45 m reverse clearance and wide departure around an unchanged ordinary sedan.
- Existing exploration persistence and explicit new-game transaction regressions pass. Changed JavaScript files pass syntax checks; temporary browser fixture pages are excluded from publication.
- Native review inspected all twenty classic-era ground homes and the DeLorean, Truck 88 and Airwolf in both later developed eras, 26 views total. Production exported geometry and textures show clear landmark placement, ladder/rotor clearance, no visible building intersections and supported parking.
- The managed preview browser displayed actual production notices at 360 × 640 and 960 × 640 for first, long-clue and final rewards, without clipping. It also displayed the fresh game's zero-progress journal with the next reward at 10% and no earned-clue section.
- A bounded audit of 21 existing landmark fallback image assets found no exposed wrong-location special vehicle or stale Ventura lineup. The bank/Car Wash images' Montana van matches its restored bank forecourt. Other affected stills are suppressed, show ordinary traffic, or omit the newly parked reward. Existing fallback images are retained.

## Test boundaries

The browser environment has WebGL disabled. Browser checks therefore cover interface layout and interaction, while production-controller/geometry checks and native scene renders cover parking and movement. Native lighting/materials are approximate and local shadow maps are absent. These results do not measure browser GPU performance or device frame rate. The repository's older standalone Playwright notification fixture was updated and syntax-checked but was not executed; the supported browser session and Node UI checks above provide the recorded evidence.
