# LAVC gymnastics building: supplied-photo interpretation, release 127

## Source material

Jared supplied these two photographs during the release 127 request. They are the visual authority for this interior pass. The original upload files remain outside the repository; no runtime image request or photograph texture is added.

| Supplied filename | Pixel dimensions | SHA-256 |
|---|---:|---|
| IMG_9892.jpeg | 348 × 348 | `5e419ab5aac82b842589771dd2ee461fc68331f478fb3ed0eb789d65858e9e53` |
| IMG_9893.jpeg | 640 × 427 | `3aaea27196d4f1412a43946af18ba6e638b391cd38d8a80687574453f61333e3` |

Both images show a tall training hall with exposed black steel trusses, cream and white walls, high windows, prominent yellow overhead ventilation runs and drops, predominantly blue padded surfaces, red runway edges, tan balance beams, bars and a large blue foam-block pit. The second photograph gives a closer view of the foam cubes, beam supports, stacked mats and lower staff-room windows. The dates and exact measured building dimensions are not established by these files.

## Reconstruction decisions

The former closed Arts & Humanities block becomes **Gymnastics building**. Its footprint grows from `[1375,-1460,1430,-1265]` to `[1375,-1470,1454,-1245]`, approximately 24.49 × 69.75 m. This is 65.7343% more floor area. The 11.86 m roof, interior equipment arrangement and proportions are authored to provide an accessible interpretation of the photographs. They are not a measured building survey or a claim that the exact room arrangement existed throughout all three game decades.

The user permitted expansion to the map edge, but the larger hall fits within the current academic parcel. The existing east public street, quad, other college buildings, trees, athletics complex and original paths remain. One short paved connector joins the west door to the existing quad path. The hollow shell uses a 4.2 m structural doorway with no center mullion. Its name mounts above the west edge of the retained porch, visible from the outside public arrival. Three public destinations cover the entrance, training floor and northwest ropes.

The interior uses two rows of blue apparatus mats, three balance beams, uneven and high bars, a vault area, a large spring floor, red runway borders, 726 individually tilted foam cubes, clerestory glazing, black trusses, white/cream wall finishes and yellow ducts. Low mats participate in step support at their real heights; their support margins match the visitor collision margins. Equipment and the shell participate in the existing campus walking, vehicle, aircraft and ceiling queries. The opaque roof retains its support and seasonal snow cap.

Two climbable ropes occupy the **northwest corner**. They rise from the 0.12 m landing mat to 9.5 m anchors, with a maximum 7 m player climb above the mat and clear space above the climber's head. Holding forward climbs, holding backward descends, and the action button requests controlled lowering. The standalone rope controller holds height without input and dismounts only at the landing mat. Shared walk/UI integration belongs to `walk.mjs`; the gym controller itself does not change vehicle physics.

The physical board is explicitly labeled **GYM GAME HIGH SCORES** and permanently places **Major William Kim Goodwin** first with an authored 10,000-point game score. Alex Harper, Sam Rivera, Casey Morgan and Jamie Ellis are fictional lower entries. These are game scores, not asserted real athletic records. Rope progress never changes or reorders this authored board.

## Validation and retained scope

`tools/check-gymnastics.mjs` checks supported routes and arrivals in all three developed eras, actual doorway/sign/scoreboard geometry rays, complete rope climbs, holds and controlled lowering, head clearance, roof support, and preservation of unrelated campus data and geometry. The shared campus title sheet keeps its dimensions and all eleven unrelated rows pixel-identical; only the former Arts & Humanities row changes. The gym adds one local Canvas scoreboard texture and no new source-photo asset or dynamic light.

The existing college check is updated for the three new stops, fourth Canvas/art map and explicitly enterable gym. Its old 65,000-triangle cap described a campus with a closed rectangular arts block. The combined campus/gym cap is 85,000 triangles, accommodating the requested open structure and apparatus while retaining a bounded static-scene check. The focused gym receipt records the measured before/after triangle counts. The existing scene-and-walking mode is the relevant retained-campus gate; unrelated long-distance driving and flight sweeps are not claimed as newly run.
