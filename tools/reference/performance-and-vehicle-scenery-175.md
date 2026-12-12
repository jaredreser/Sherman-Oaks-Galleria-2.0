# Release 175: Performance and vehicle scenery

This release responds to turning stutter and cars becoming awkward to reverse after touching small obstacles. It preserves the existing public Site at https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/ and synchronizes its source with `jaredreser/Sherman-Oaks-Galleria-2.0` on GitHub main.

## Driving behavior

Small scenery is now pass-through for vehicles. This includes streetlights, traffic poles, trees and palms, telephone fixtures, mailboxes, fences and guardrails, picnic furniture, fountains, lakes, creeks and the Los Angeles River. The objects remain visible. The change applies to ground vehicles, flying vehicles, landing checks and their chase cameras in the relevant eras, including wilderness driving.

Buildings remain solid. Their walls, structural columns, canopies, floors and roofs keep their support and clearance rules. Other available cars, static display cars and parked aircraft also remain solid. Roads, garage decks, ramps, low ceilings, the outer world boundary and existing vehicle abilities retain their roles. Ecto-1's ghost ability and Optimus's demolition ability remain their established exceptions.

The implementation uses opt-in vehicle queries in shared plan modules. Default pedestrian calls retain their original scenery behavior. A cached structural-parts filter avoids repeating the classification for every body probe. `vehicleGroundHeight` and `vehicleSolidHeight` provide common support and clearance for physics and camera checks. The live controller's external vehicle query adds other cars, while `otherObstacle` remains the independent pedestrian query.

A car passing through scenery can briefly overlap a tree or pole. Exiting first tries the existing clear pedestrian paths. If those fail, it tries the same short exit destinations with structural and vehicle checks along the transition, then requires a fully clear pedestrian destination. It cannot extend the exit distance, place a person inside a building or another car, or place them on invalid walking terrain. If no destination is safe, the driver must move to a clear place.

Era changes now validate car positions with vehicle support. A parked car above a lake or through a pole remains at its valid vehicle position when switching developed eras. Walking arrival validation remains independent.

## Reverse behavior

A fresh reverse input now treats positive speeds of at most **0.08 m/s** as stopped. This addresses the case where a tiny residual speed after a scrape incorrectly activated the forward-brake latch. At meaningful forward speed, S/Down still brakes and holds the car stopped. Releasing and pressing again still starts reverse. B remains the general brake, and flight direction controls keep their existing behavior.

Removing small-obstacle collision also reduces contact-resolution work. A warmed production-integrator comparison used identical fixed poses and 400 measured samples per case:

| Collision scenario | Previous median | New median | Support callbacks per frame |
| --- | ---: | ---: | ---: |
| Clear ground | 0.184 ms | 0.091 ms | 30 to 30 |
| Head-on streetlight | 0.387 ms | 0.081 ms | 78 to 30 |
| Steering into a streetlight | 1.157 ms | 0.082 ms | 240 to 30 |

These are collision CPU timings, excluding rendering and UI. They do not represent the time for a complete game frame.

## Story visibility CPU work

The old picker could repeatedly raycast across large citywide batches while the player turned near a story marker. The new picker separates distance, facing and screen projection from camera-to-target occlusion. In-place turns reuse an identical ray while continuing to update whether the target is on screen.

Before reusing a result, it checks visible scene state, transforms, hierarchy, materials, instance and geometry versions, damage revision, scene identity and own-car exclusion. Moving cars or lifts, hidden objects, material changes and demolition openings therefore cannot leave stale through-wall prompts. Custom raycasts and deformed meshes use conservative live fallbacks.

For changed rays, conservative world bounds and contiguous triangle-range bounds discard unrelated work. Remaining hits still use stock Three.js with the original buffers, face indices and UVs through a query-only geometry view. Render geometry and draw ranges are untouched.

The comparison uses one frozen scene snapshot for both algorithms, so vegetation batching cannot explain the difference:

| CPU measurement across 93 viewpoint cases | Previous picker | New picker |
| --- | ---: | ---: |
| Median of case medians | 9.20 ms | 2.52 ms |
| 95th percentile of case medians | 16.04 ms | 3.19 ms |
| Largest case median | 21.56 ms | 3.55 ms |
| Correct target returned | 93 / 93 | 93 / 93 |

The median-case reduction is **72.63%**. Across 398 visibility comparisons, exact triangle tests fell from **41,880,527 to 1,744,629**, a **95.83% reduction**. All 93 tested in-place turns required zero new triangle tests. Another 111 comparisons preserve complete raw hit records, object identity, faces and UVs.

The optimization has a preparation cost. A cold first query measured 55.05 ms without preparation. Building the metadata during loading measured 158 to 208 ms, and a fresh prepared query measured 14.55 ms. The production era controller now prepares the data after updating scene matrices during initialization and changed eras. It skips repeat preparation for an unchanged era. Warm stationary queries measured 2.05 ms median and 2.82 ms at the 95th percentile; facing-away checks measured 0.010 ms median. The 230 ms sampling interval remains.

These are Node CPU measurements using actual production scene geometry and adapted Canvas support. They do not measure browser rendering, GPU time or FPS on a player's device. Maximum samples can include shared-host scheduling and garbage collection.

## Vegetation rendering

Palms and street trees now use coarse **256 m spatial instance groups**. Each group retains its original shared geometry and material. Bounds include crown overhang and update after existing era growth. There is no distance-based removal or detail switch.

All **7,800 authored instances** retain exact shape, placement, color, material and shadow signatures across the 1980s, 1990s, modern and repeated era states. Complete scene triangle, instance, geometry, material, texture and backing-buffer totals remain identical. Classic scenes gain 108 mesh objects and modern gains 103, allowing the renderer to reject smaller off-screen vegetation groups.

Four fixed views at the Ventura/Sepulveda intersection, using the production 69-degree field of view and 16:9 aspect, illustrate the tradeoff:

| Direction | Admitted triangles before | After | Reduction | Mesh draw units before | After |
| --- | ---: | ---: | ---: | ---: | ---: |
| 0 degrees | 1,812,333 | 1,748,059 | 3.5% | 1,688 | 1,768 |
| 90 degrees | 905,604 | 717,066 | 20.8% | 605 | 631 |
| 180 degrees | 592,318 | 430,616 | 27.3% | 269 | 283 |
| 270 degrees | 820,304 | 735,588 | 10.3% | 542 | 575 |

These are conservative scene-frustum estimates, not measured GPU draw timings. A smaller 128 m group size added substantially more submission overhead, so the coarser version was retained. Three near, park and distant native before/after views were pixel-identical. Native material lighting is approximate; separate geometry tests verify every palm vertex against its culling bounds and verify street-tree bounds after growth.

## Preservation and verification

The initial Site and GitHub comparison matched all **1,156 shared files**. The Site-only hosting manifest remains attached to the existing project. All **374 media files**, totaling **60,894,962 bytes**, remain byte-identical. Album covers, store posters, music, still images and other artwork have not been reduced or removed. The wayfinding atlas was examined but could not safely be reduced to a smaller power-of-two size, so it remains unchanged.

Saved exploration uses the same origin, `galleria-exploration-v1` key, schema version 2 and stable discovery identities. This release never clears saved progress. The first reward remains at 10%, later rewards remain five percentage points apart, and all sixteen reward milestones, landmark homes and location clues remain unchanged. The DeLorean retains the Galleria entrance location and Truck 88 retains Fire Station 88.

The accompanying JSON receipt records focused driving, flight, landing, structures, fleet, camera, reverse, exit, era transition, visibility, rendering and persistence checks with source hashes. The production physics check passes 68 ground traversals, six flight traversals, three water landings, six building stops, three car stops, 24 structural/static-vehicle samples, nine pedestrian checks, four reverse cases and two exit recovery cases. Coverage includes river travel beneath the 405 while retaining bridge underside clearance. Existing checks pass all 58 cars, the driving HUD, vehicle powers, ramps, 36 Monarch jumps, Airwolf flight and Imperial roof landing/departure.

The actual-controller test covers another 36 small-scenery/water routes and corresponding chase-camera paths in all three developed eras. It separately verifies building and canopy stops, another available car, unavailable rewards, both reverse modes, safe exits, valid parked positions across eras, and loading-time query preparation. The existing unlock controller, new-game, progress migration and Space interaction checks also pass.

Browser review loads the current interface, guide and complete driving controls. The review environment disables WebGL, so browser driving and GPU FPS are not claimed. CPU geometry/controller checks and native scene comparisons supply the behavior and preservation evidence.

Two old test fixtures have unrelated baseline failures: `check-district-palms.mjs` stops at an unchanged protected-site assertion for district-palm-18; the full legacy `check-optimus-prime.mjs` uses object identity to find an old vehicle home, which no longer matches the relocated release-174 home. Focused replacement coverage verifies all authored palm instances and the current Costco Optimus camera/model at 4:3 and 16:9. The original unrelated routes and thresholds were not weakened.
