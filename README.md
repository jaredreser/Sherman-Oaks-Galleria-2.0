# Sherman-Oaks-Galleria-2.0
A walkable reconstruction of the Sherman Oaks Galleria across the 1980s, 1990s, and 2000s, with an unlockable 1880s landscape.

## Barry’s house and two parked cars (release 178, interaction updated in 180)

Find **Barry’s house just north of 7-Eleven**, facing east. Its driveway holds a **black 1997 Mercedes-Benz S-Class** and a **white 1997 Toyota Land Cruiser**, modeled from the supplied photos. Both cars remain parked and non-drivable. Press **Space** or tap **Locked** beside either car to see: “unfortunately, for us, this car is off-limits.”

The original **58 drivable vehicles**, vehicle hunt, reward thresholds and saved exploration progress are preserved. The two new cars are fixed scenery with collision, outside the unlock system. They share one material and add no image downloads, lights or animation loop.

See the [current project handoff](PROJECT_STATUS.md), [release details](tools/reference/barrys-cars-178.md) and [focused checks](tools/reference/barrys-cars-178-checks.json). The current vehicle hunt distributes special cars around landmarks; the older release notes below describe their historical changes.

## Previous update: Four featured comics and the south Ventura vehicle lineup (release 172)

The **1990s Comic City window** now displays **Spider-Man #1 (1990), by Todd McFarlane; X-Men #1 (1991), by Jim Lee; Uncanny X-Men #268; and New Mutants #98**, Deadpool’s first appearance. The approved Uncanny cover with Wolverine, Captain America and Black Widow stays in its existing pane. The three introduced window fronts use complete original cover artwork, reduced into one small local image. Comic posters retain their 90 cm height, and the 1980s window and shelf collection remain as before.

All **20 special vehicles in the Ventura curb collection** now park on the **south side of the road, facing east**, across from the Galleria. The DeLorean is across from the entrance steps. Airwolf sits at the western end of the large-vehicle group just east of Sepulveda, leaving the other vehicles’ eastbound pullout paths clear of its rotor. Vehicle bookmarks, reward notices, the visitor guide and the DeLorean’s portal return all follow the new homes. Exploration unlock thresholds and saved vehicle identities are unchanged. The Flintstones and Jetsons cars keep their separate top-deck parking spots in the north garage.

The [release checks](tools/reference/comics-south-curb-172-checks.json) and [visual preview](tools/reference/comics-south-curb-172-preview.jpg) record the cover, doorway, curb-access and driving review. Production scene renders use approximate native lighting; they do not measure browser GPU performance.

## Previous update: Storefront scale, square album covers and McDonald’s details (release 171)

The blanket window-display enlargement has been removed outside **KB Toys**. Foot Locker’s shoes now measure about 31 cm long instead of roughly 1.2 m, ordinary merchandise keeps its catalogue or modeled dimensions, and the generic storefronts regain their smaller paired displays and shallow upper shelves. KB’s oversized display figures remain. Comic City’s printed posters and the supplied Software Etc. and RadioShack advertisements retain poster-sized presentation.

Sam Goody’s **Sade, Diamond Life** and **Luther Vandross, Never Too Much** window displays now use the existing square LP sleeves. The cassette reel graphic and separate artist strip no longer appear beneath these two covers. The browsable music collection keeps all of its existing records, cassettes and CDs.

The McDonald’s inside the Galleria, suite 251 on Level 2, has a fuller service counter: a three-column, 1980s-inspired menu wall; two cash registers with physical color-coded buttons, numeric displays and receipt slots; a four-tap soda fountain; and small stacks of cups and trays, napkins and straws. These furnishings use the existing counter footprint. The window booth and its fries interaction remain available.

The menu is a period-inspired reconstruction with no invented historical prices. Its food choices follow [McDonald’s official product timeline](https://corporate.mcdonalds.com/corpmcd/our-company/who-we-are/our-history.html). The registers draw on the [Smithsonian’s circa-1989 McDonald’s register overlay](https://americanhistory.si.edu/it/collections/object/nmah_1121837), including its physical grid of colored keys. The new printed surfaces share one 1536 × 512 texture, and static counter details join the mall’s existing material batches.

The [visual preview](tools/reference/retail-scale-mcdonalds-171-preview.jpg) shows the actual game geometry and artwork. [Focused checks](tools/reference/retail-scale-mcdonalds-171-checks.json) cover 665 window panes, 2,331 clear doorway rays, square album fronts, preserved artwork and catalogue entries, and the booth actions. Native renders were reviewed in both classic eras. They use approximate lighting and do not measure browser GPU performance.

## Previous update: Start on clear floor in the elevator court (release 170)

New visits and elevator-court refreshes now begin farther out in the court, closer to the glass elevator. The new position leaves about 6.6 metres of clear approach before the bottom stair. Previously, the starting point was already inside the third stair tread's footprint, while the player stood at ground height.

The same corrected position serves Start new game, the Atrium viewpoint and the Directory's central-atrium destination. The Christmas court arrival also moves off the stairs. Exploration progress and other saved game state are retained.

## Previous update: Eight more movie photos on the Pacific Four screen (release 169)

Eight further supplied pictures join the Pacific Four slideshow: a striped-uniform close-up, food-court storefronts above Florsheim, the service counter, the seating area, a food-court walkway, the arcade, another wide balcony view and the **Fast Times at Ridgemont High** opening title. Screen-only framing removes the photographed television and room. These additions use the same 800-pixel maximum edge and local WebP compression as the previous movie batch.

All earlier pictures remain in place. The eight new images follow them in their supplied order, making **29 pictures including the opening Galleria title**, with **five seconds per picture** and a **145-second loop**. Both classic eras reuse the same single projection texture and existing animation clock.

The eight new files total **787,296 bytes**, reduced from 4,838,686 uploaded bytes, about 84 percent smaller. The [complete projection preview](tools/reference/cinema-slideshow-169-preview.jpg) shows all 29 pictures through the actual auditorium painter, including the taller opening-title frame. Native projection checks do not measure browser GPU frame rate.

The [source/editing record](tools/reference/cinema-slides-169-sources.json), [asset receipt](tools/reference/cinema-slides-169.json) and [slideshow checks](tools/reference/cinema-slideshow-169-checks.json) document this batch. The optimizer accepts an optional source manifest; pass `tools/reference/cinema-slides-169-sources.json` as its third argument to reproduce the new WebP files from the reviewed edit masters. The older batches and title are checked against their retained hashes. Original photographs and full-resolution edit masters are not deployed.

## Previous update: Ten more movie photos on the Pacific Four screen (release 168)

The Pacific Four slideshow now includes ten more supplied movie photographs: the mall overlook, glass elevator, food-court railings and pillar, atrium balconies, a mall close-up, the record store, a restaurant table, a mall conversation and the lower atrium floor. Their screen-only framing removes the photographed television surround and room, with mild perspective correction. The new images are reduced to an 800-pixel maximum edge and compressed as local WebP files for the in-game projection.

The existing title and ten earlier images remain first and unchanged, followed by the new pictures in their supplied order. **Twenty-one pictures at five seconds each make a 105-second loop.** Both classic eras use the same sequence, existing animation clock, screen canvas and GPU texture. The slideshow still pauses when inactive and holds the last valid picture if an image is unavailable.

The ten optimized images total **984,980 bytes**, down from 6,948,541 bytes of uploads, a reduction of about 86 percent. See the [complete screen preview](tools/reference/cinema-slideshow-168-preview.jpg), captured through the actual auditorium image painter. The preview and checks verify framing and playback, without claiming a browser GPU performance measurement.

The [source and editing record](tools/reference/cinema-slides-168-sources.json), [optimized asset receipt](tools/reference/cinema-slides-168.json) and [slideshow checks](tools/reference/cinema-slideshow-168-checks.json) document the additions. `tools/build-cinema-movie-slides.mjs` reproduces WebP compression from the reviewed crop masters; it does not regenerate the image edits. The original image builder retains the new batch through a separate data module. Full-resolution photographs and edit masters are not deployed.

## Previous update: Flintstones and Jetsons cars on the parking roof (release 167)

Find **the Flintstones family car** and **the Jetsons flying car** side by side along the northern row of the **very top deck of the parking structure north of the Galleria**. Follow the garage ramps to the roof. Both are available as soon as you find them in the 1980s, 1990s and 2000s; they do not require a vehicle-reward milestone.

The Flintstones car has two stone rollers, a red wooden frame, an open footwell, benches and a pale hide canopy. It uses the normal driving controls with a slower cruising speed. The Jetsons car has a bright green saucer body, a transparent bubble with visible seating, fins and three retractable landing supports. Press **Space** beside either car to enter. In the Jetsons car, **F** engages hover or landing, **R / C** change height, and the usual driving keys move and steer. Its ceiling is **230 feet (70 m)**.

The fleet now contains 58 vehicles. Existing discovery IDs and all sixteen milestone rewards are preserved, and entering the Jetsons car does not grant the DeLorean's time-travel ability. The two added models use four meshes in total and no textures or extra lights. See the [validation receipt](tools/reference/cartoon-vehicles-167-checks.json) and [rooftop preview](tools/reference/cartoon-vehicles-167-preview.png). The preview renders the actual scene with approximate lighting; it is not a browser performance benchmark.

## Airwolf flight performance and height limit (release 166)

Airwolf now stops climbing at **70 metres, about 230 feet**. This still leaves room to land on the Imperial rooftop helipad and collect the glove. Fly around the taller Executive Tower; the flight status explains when an obstacle is too tall to clear. The DeLorean keeps its original height limit.

Flight collision queries now check nearby scenery and vehicles first, with conservative spatial bounds and the original detailed collision calculations. This reduces repeated work from Airwolf's large rotor while keeping its wall, tail, landing and vehicle protections. The rotor sampling and physics sweep resolution are unchanged.

Focused checks and before/after CPU measurements are recorded in [the release receipt](tools/reference/airwolf-performance-166-checks.json). These measurements describe the simulation code in Node; they are not a browser frame-rate or graphics-card benchmark.

## Start a new game (release 165)

Select the **Explored %** button to open the **Exploration journal**, scroll to the bottom, choose **Reset game**, then confirm **Start new game** to begin a fresh playthrough in the 1980s, during the day, at the elevator court. **Cancel** returns to the journal without changing progress. Ordinary refreshes keep the existing saved game, and **Reset view** remains a navigation control. The visitor guide includes these instructions.

Starting over clears exploration, discoveries, collectibles, earned vehicle rewards, both arcade records and scenery damage across all three developed eras. A fresh document also resets the time-travel allowance, DeLorean discovery, moved vehicles, active abilities and other visit state. The sixteen milestone vehicles must be earned again; the four special starters and thirty-six ordinary vehicles are available immediately.

Sound enabled/muted, the current track and intentional music pause, graphics quality and touch-look preference are preserved. The confirmation identifies what will be erased, explains that starting over cannot be undone, and keeps Cancel as the initially focused action. It uses the existing scrollable journal dialog and wrapping, touch-sized buttons. Escape cancels the confirmation first, and closing or switching panels disarms it.

The reset clears only four game-owned save keys. Existing save writers pause before the clear, preventing delayed damage or unload callbacks from restoring the old playthrough. Raw values are retained for rollback if storage, history preparation or reload fails; a failure leaves the current session open with a retry message. A validated, one-use history handoff carries preferences across the explicit full reload without a destructive URL flag. Independent open tabs still have their own in-memory sessions, so this is a reset of the current game rather than a cross-tab coordination system.

The [release checks](tools/reference/new-game-165-checks.json) record reset-controller order, storage rollback, delayed and unload saves, fresh progress and vehicle/time-travel state, preference preservation, and actual desktop browser confirmation behavior. Node tests use isolated storage. The local browser preview verified Cancel, Escape, focus, and a complete restart from 2000s/night to 1980s/day with sound still muted. The preview browser does not support WebGL, so this is interface and reload verification, not a rendering or physical-device performance test.

## Previous update: Find your DeLorean at the front entrance (release 164)

The DeLorean now parks opposite the Galleria's front entrance steps. Its curb position is close to the historic promenade entrance and the modern Ventura plaza approach. It swaps spaces with the Ferrari, keeping the twenty-car collection and all five-percent reward milestones intact.

If the visitor has not entered the DeLorean, the fifth successful era change now immediately shows the reminder:

> If you want to keep traveling through time, you’ll need to find your DeLorean. Can you remember where you parked it?

The fifth trip succeeds before the notice appears. Later blocked forward-time attempts repeat the same wording. The notice reveals no exact location and does not move the player or car. Entering the DeLorean earlier enables unlimited time travel and prevents the reminder. Existing backward travel, lighting allowances, the logo shortcut and the earned 1880s gate retain their behavior.

Vehicle reward messages keep their centered white name and year and add a smaller invitation: **Head outside to the Galleria’s Ventura curb to try it.** They remain visible for six active seconds. The message waits until its earned vehicle has a clear parking space, pauses while the DeLorean reminder is visible, and waits through the 1880s landscape until the developed Galleria returns. This gives the visitor a reason to look outside and revisit the growing collection.

The [release checks](tools/reference/delorean-discovery-164-checks.json) cover the exact fifth-trip reminder, safe entry and driving at the two swapped spaces, actual controller behavior, occupied-space notification timing and desktop/mobile notice layout. The [entrance views](tools/reference/delorean-discovery-164-preview.jpg) show the actual parked location in the historic and modern scenes with approximate native lighting.

## Previous update: Exploration rewards and the Ventura vehicle collection (release 163)

Special vehicles now unlock at each **5% explored**, with all sixteen milestone rewards earned by **80%**. The DeLorean, LAFD Truck 88, Angelyne's pink Corvette and Montana Realty van are starter vehicles. Ordinary parked cars remain available, giving a new visit 40 available vehicles and an unlocked collection 56.

| Exploration | Vehicle | Depicted release year |
| --- | --- | --- |
| 5% | Ghostbusters Ecto-1 | 1984 |
| 10% | A-Team van | 1983 |
| 15% | TMNT Party Wagon | 1987 |
| 20% | KITT | 1982 |
| 25% | Jurassic Park Explorer | 1993 |
| 30% | Scooby-Doo Mystery Machine | 1969 |
| 35% | Simpsons family sedan | 1989 |
| 40% | Inspector Gadget Inspectormobile | 1983 |
| 45% | Kaneda's bike | 1988 |
| 50% | Batmobile | 1989 |
| 55% | Optimus Prime | 1984 |
| 60% | Airwolf | 1984 |
| 65% | Ferris Bueller Ferrari | 1986 |
| 70% | Cobra H.I.S.S. tank | 1983 |
| 75% | Benny the Cab | 1988 |
| 80% | ThunderCats Thundertank | 1985 |

Each new reward displays **You unlocked the [vehicle] ([year])** in white letters centered over the game view. Messages queue once for 4.5 active seconds, preserve focus and pointer control, and pause behind dialogs, graphics recovery, hidden tabs and filming mode. The exploration journal shows the next vehicle and milestone. Years refer to the represented film, television/cartoon version or original toy; the [year source record](tools/reference/vehicle-unlock-years-163.json) explains the distinctions.

All twenty special vehicles now have homes along the north Ventura curb. Fifteen fit between the 405 and Sepulveda, while five larger vehicles continue just east of the intersection. The westbound lineup preserves intersection and sidewalk access. Airwolf has a wider clear position for its rotor. Newly earned vehicles wait if their space is occupied, then appear when it clears. Locked models have no visible body or shadow, collision, entry prompt, driving, power or discovery credit. The DeLorean remains available for time travel, and the Pacific Four portal and existing vehicle bookmarks follow the relocated vehicles safely.

The underlying discovery categories and counts stay real. A bounded bonus curve, `100 * (1 - (1 - rawScore / 100) ** 1.5)`, makes the displayed exploration percentage more generous: the 80% reward becomes reachable at about 65.8 of the previous weighted points. Incomplete journals remain below 100%. Unlocks add no discovery credit. Version-1 discoveries migrate to the version-2 journal under the same storage key; previous drives count toward the score but do not bypass the new milestones. Earned version-2 rewards persist through reloads and later catalogue growth. Reset view preserves progress.

`vehicle-unlocks.mjs` owns the stable thresholds; `exploration-progress.mjs` owns scoring and persistence. `vehicle-curb-plan.mjs` supplies the relocated homes without changing the fleet's slot order. `driving.mjs`, `motorcars.mjs` and `walk.mjs` apply availability consistently to collision, rendering and interaction. The message module runs on the existing animation clock, and the offline exporter embeds the complete stylesheet set. The [release checks](tools/reference/vehicle-unlocks-163-checks.json) and [preview](tools/reference/vehicle-unlocks-163-preview.jpg) document progression, actual driving and scene/UI review. Native scene lighting is approximate; UI fixture captures are identified separately from a live 3D browser view.

## Previous update: More cartoon and vehicle markings (release 162)

Four existing special vehicles now carry clearer source artwork and more faithful markings:

- **TMNT Party Wagon:** the classic Teenage Mutant Ninja Turtles title replaces the block lettering on both side panels. The front carries the photographed shell medallion, and the rear spare cover carries the four original-cartoon turtles and Turtle Power artwork. The roof shell now has longitudinal hexagonal scutes in place of its radial seam pattern.
- **A-Team van:** the invented A-TEAM vanity plate is replaced by the blue/yellow California **S967238** plate, supported by an original production-prop reference. The grille receives period red GMC lettering from a GM-licensed reproduction. The black/charcoal body and red stripe remain.
- **1989 Batmobile:** the requested black bat in a yellow oval sits on the center hood. This is a decorative addition requested for the game, not a claim that the film car carried that hood decal.
- **Optimus Prime:** a fifth Autobot insignia is centered on the very back of the trailer, clear of the door hardware. It reuses the same original source artwork as the cab and trailer sides.

The new graphics join the existing local vehicle-badge image and shared material. The Ghostbusters and Autobot sprite pixels are preserved exactly, and the separate release161 garage collection artwork is unchanged. The badge helper supports tilted hood surfaces and optional geometric fallbacks. Successful decoding still triggers one redraw through the existing vehicle-artwork event; no additional image texture, animation loop or dynamic light is introduced.

Vehicle identities, homes, handling, wheels and collision envelopes remain fixed. The [source manifest](tools/reference/vehicle-decals-162-sources.json), [artwork receipt](tools/reference/vehicle-decals-162.json), [release checks](tools/reference/vehicle-decals-162-checks.json) and [before-and-after views](tools/reference/vehicle-decals-162-preview.jpg) record the references and verification. The native scene captures use approximate lighting and do not measure device GPU performance.

## Previous update: Eight vehicles in the lower garage (release 161)

Eight distinct, drivable film and cartoon vehicles now occupy existing **P1 / Lower Plaza parking** stalls. They are available in the 1980s, 1990s and 2000s, with the normal Space-to-enter interaction and driving controls. Their homes append to the fleet, preserving all 48 established vehicle slots and existing saved discovery identities. The ordinary parked cars remain.

| Vehicle | Model and markings |
| --- | --- |
| Jurassic Park tour SUV | Green/yellow/red Explorer, glass tour roof, brush guard and yellow wheels; separate, correctly oriented door wordmarks and hood badge. |
| ThunderCats Thundertank | Feline armor, front claws and jaw, recessed cockpit and independent tread pods; photographed ThunderCats medallion on the rear hatch. |
| Benny the Cab | Open yellow cab, whitewalls, oversized black fenders, expressive headlamp eyes, grin, taxi checkerwork and the sourced rear BENNY plate. |
| Scooby-Doo Mystery Machine | Blue/green van with the photographed orange wordmark, flowers, round lights and spare cover. |
| Simpsons family sedan | Long pink body, four-door seams, round headlights, folded front fender and bent fender antenna. |
| Inspector Gadget Inspectormobile | Classic silver/blue wedge, POLICE door panels, steep windshield, rear buttresses and blue roof beacon. |
| Kaneda's bike | Red recumbent body, covered wheels, open foot well, padded saddle and curved windshield; Canon and CITIZEN stickers verified against 1988 production artwork. |
| Cobra H.I.S.S. tank | Black sloped tread units, projecting canopy, open turret ring and static twin barrels; red Cobra insignia and 788 markings. |

The new models use one merged body mesh each and the existing fleet body material. Sourced markings share one local 932 by 1049 lossless image, **433,752 bytes**, and one additional material and texture. The original Ecto-1/Optimus artwork remains separate and unchanged. A successful image load requests one refresh through the existing vehicle-artwork event; pending or failed loads leave the complete colored vehicle bodies visible. The offline export embeds the new artwork.

`garage-legends-plan.mjs` owns the homes, body envelopes and handling; `garage-legends-a.mjs` and `garage-legends-b.mjs` own the eight detailed models. `garage-legend-art.mjs` fits source proportions to side, rear and hood planes. The tanks use slower handling, while all eight retain ordinary collision, braking, entry and exit behavior. They disappear with the other modern vehicles in the 1880s landscape.

The [source manifest](tools/reference/garage-legends-161-sources.json), [asset receipt](tools/reference/garage-legends-161.json) and `tools/build-garage-legends.py` record the actual references and reproducible artwork crops. The [release checks](tools/reference/garage-legends-161-checks.json) document full-body garage clearance, real driving routes, saved vehicle identities, source decoding, shared resources and native review. See the [vehicle photographs](tools/reference/garage-legends-161-preview.jpg). Native lighting is approximate; physical-device frame rate is unmeasured.

## Previous update: Source artwork on the special vehicles (release 160)

Offline close-up photographs exposed two simplified markings: Ecto-1's geometric ghost and Optimus Prime's angular robot face. Both are replaced with locally stored source artwork: the classic Ghostbusters emblem from Sony's production EPS and the red Autobot insignia from a licensed car-sticker reference. Source records distinguish a later production file of the classic logo from an archival 1984 scan.

- **Ecto-1:** the two front doors and rear hatch share the classic no-ghost emblem. Door brightwork stops at the logo edges, so it no longer crosses the ghost. The existing ECTO-1 plates have yellow backgrounds and dark lettering; the rear plate sits below the hatch badge.
- **Optimus Prime:** the two cab sides and two trailer sides share the red Autobot insignia. Its white interior and narrow light edge remain visible against the cab paint and trailer stripe.
- **Rendering:** all seven faces retain source proportions and outward-facing, upright UVs. One shared local image and material serve both models. Each vehicle keeps its merged body mesh and one static badge mesh. The previous geometric marks remain as a loading/error fallback and disappear after successful image decoding.

`vehicle-badges.mjs` loads the compact local artwork once and asks the existing walk renderer for one refresh when it becomes ready. It adds no animation loop, interval or dynamic light. Vehicle identities, fleet homes, body dimensions, driving powers and discovery behavior remain unchanged. The existing offline exporter embeds the artwork with the rest of the game. The one lossless 1030 by 520 source atlas is **158,702 bytes**; it is stored with the game rather than fetched from a third-party image host. The [source manifest](tools/reference/vehicle-badges-160-sources.json), [asset receipt](tools/reference/vehicle-badges-160.json) and `tools/build-vehicle-badges.py` reproduce the source crops and transparent borders.

The [release checks](tools/reference/vehicle-badges-160-checks.json) record source provenance, image readiness and failure handling, all seven placements, shared resources, full model bounds and preserved vehicle behavior. The [before-and-after photographs](tools/reference/vehicle-badges-160-preview.jpg) use the actual production geometry and matching cameras. Native lighting is approximate and physical-device frame rate is unmeasured.

## Previous update: Pacific Four screen slideshow (release 159)

The **Pacific Four movie screen now cycles through eleven pictures, holding each for five seconds**. The existing Back to the Sherman Oaks Galleria title remains the first picture, followed by the ten supplied images in their uploaded order. After 55 seconds of active playback, the sequence returns to the title. The same sequence plays in the 1980s and 1990s auditorium.

| Start time | Screen image |
| --- | --- |
| 0 seconds | Existing Back to the Sherman Oaks Galleria title |
| 5 seconds | Valley Girl |
| 10 seconds | Modern Galleria exterior |
| 15 seconds | Galleria aerial before and after |
| 20 seconds | Camarillo Tunnel collage |
| 25 seconds | Pacific 4 lobby |
| 30 seconds | First-floor plan |
| 35 seconds | 1990s food-court collage |
| 40 seconds | Full brochure floor plans |
| 45 seconds | Galleria movie collage |
| 50 seconds | Historic Galleria exterior and Imperial Bank |

The supplied images retain their complete bounds and natural proportions inside the screen's existing dark matte. None is stretched or cropped to fill the wide screen. Native source resolution is preserved; both floor-plan images use lossless WebP. The ten new files total **531,110 bytes**. The existing title file is unchanged.

`cinema-slideshow.mjs` advances from the game's existing animation loop and repaints only when the displayed picture changes. It preloads the ten added images once and reuses the existing auditorium canvas and GPU texture. Inactive playback pauses its clock. A missing or late image leaves the last valid picture visible and is considered again on its next scheduled turn. Screen geometry, seating, film selections, souvenir tickets and the DeLorean/time-travel portal remain intact.

The [source manifest](tools/reference/cinema-slides-159-sources.json), [asset receipt](tools/reference/cinema-slides-159.json) and `tools/build-cinema-slides.py` reproduce the supplied images. The offline exporter includes them. The [release checks](tools/reference/cinema-slideshow-159-checks.json) cover the complete sequence, timing, image readiness, lifecycle behavior, portal and ticket preservation, actual projection canvases and native theater views. See the [screen preview](tools/reference/cinema-slideshow-159-preview.jpg). Native scene lighting is approximate and does not measure physical-device frame rate.

## Previous update: Sharper storefront artwork and period computer/game ads (release 158)

The enlarged **Sam Goody, Licorice Pizza and Comic City window artwork now uses a separate, higher-detail display texture**. The old window faces inherited the tiny shelf cells, so increasing their physical size exposed the low pixel count. Selected window covers now use retained original album and comic scans, reduced to a maximum of 508 pixels per side. The existing cassette and CD frames, LP proportions and unique album assignments remain. The small merchandise on the interior shelves keeps its compact shared texture.

**Radio Shack and Software Etc. now display the supplied advertisements in their appropriate eras.**

| Store | 1980s windows | 1990s windows |
| --- | --- | --- |
| Radio Shack | TRS-80 Color Computer advertisement and 1980 stereo catalog cover | 1990 catalog cover |
| Software Etc. | Supplied Commodore 64 promotional photo, with the modern replica strip cropped off | 1992 Sega Superstar advertisement and Genesis Pulse Pounders catalog page |

The undated Commodore photo is presented as a display of the period hardware, not identified as a verified historical Software Etc. advertisement. The dated Software Etc. ads retain their original printed headings and offers. The supplied Radio Shack 1990 catalog photograph is corrected to its complete cover, excluding the surrounding tabletop. Advertisement sources are kept at up to 1024 pixels on their long edge, with window textures using up to 768 pixels. The smaller Commodore source is retained at its native cropped resolution. Posters fit behind the existing glass and clear the entrances; other Radio Shack windows retain their computer displays.

**Boyz II Men's Cooleyhighharmony (1991) replaces II** in Sam Goody's 1990s window, shelf and Browse collection. It uses the original archway cover, with the complete front preserved. The other album selections and the rule against repeating an album across Sam Goody's three frontages stay intact.

Only selected window artwork receives larger texture cells, and the local images repaint those cells when they load. Source/crop records are [window covers](tools/reference/window-covers-158-sources.json), [period advertisements](tools/reference/window-ad-artwork-158-sources.json) and [the updated music collection](tools/reference/music-artwork-158-sources.json). The [release checks](tools/reference/window-artwork-158-checks.json) and [production preview](tools/reference/window-artwork-158-preview.jpg) document source resolution, actual window UVs, era placement, door clearance and scene review. Native scene lighting is approximate; this is not a physical-device frame-rate measurement.

## Previous update: Detailed KB figures, alternate Comic City sign and unique window albums (release 157)

The large **Kay-Bee/KB Toys window figures now have dedicated display models**. The 1980s features Optimus Prime and Luke Skywalker; the 1990s features Dino Megazord and Iron Man. Their separate silhouettes, sculpted parts and period details are designed for close viewing at storefront scale. The existing small shelf figures, photographed packages and catalogue objects keep their established geometry, artwork and dimensions. The larger models use static geometry and window-only material finishes, without another image texture or animation.

**Comic City's interior uses the alternate yellow-lettered comic masthead**, with a red burst and blue halftone background, in both classic eras. One shared cell in the existing storefront atlas supplies both interior signs. The plain white exterior lettering stays as it was; the other favorite shops retain their matching exterior/interior logos.

**Sam Goody's outside albums are unique across all three frontages in each era.** Each physical pane gets a stable selection from the existing collection. An LP and a cassette of the same record count as one album, so package format cannot create a repeated cover. This also corrects the repeated Thriller front in Licorice Pizza's two early windows. The shelves and Browse collections retain every approved album and format.

The [release receipt](tools/reference/retail-refinements-157-checks.json) records actual printed-cover identities, display and doorway bounds, interior sign geometry, preserved catalogue behavior and reviewed production-scene views. See the [preview](tools/reference/retail-refinements-157-preview.jpg). Native scene lighting is approximate and does not measure physical-device frame rate.

## Previous update: Larger window displays and matching interior logos (release 156)

The merchandise in the storefront display bays now fills the available space. **One large presentation per glass pane** replaces miniature pairs and small upper duplicates. Existing toy models, album sleeves, CDs, game boxes, comics, footwear and the other generic window props are measured and uniformly fitted to each pane's width, height and shallow depth. Their complete shapes remain behind the glass and clear of the entrance, mullions and fascia. The merchandise on the shelves inside keeps its established size.

Kay-Bee's 1980s windows feature **Optimus Prime and Luke Skywalker**, about 1.70 and 2.11 metres tall respectively. The 1990s KB windows feature **Dino Megazord and Iron Man**, about 1.65 and 2.16 metres tall. These use the existing era-specific models, enlarged for presentation. All 267 catalogue entries and the real package/album/comic/game artwork remain.

**Licorice Pizza, Sam Goody, Comic City, Software Etc. and Kay-Bee/KB Toys now carry their exterior logo inside above the central merchandise.** Each interior sign reuses the actual exterior atlas cell and material, with uniform proportions and the correct period identity. The 2000s Tower Records interior already shares its authentic exterior logo renderer and retains that treatment. No extra logo image or GPU texture is added.

The 1980s Software Etc. mark has **one integrated 5.25-inch floppy-disk emblem**, using the early B. Dalton script as its label and preserving the traced SOFTWARE ETC lettering alongside it. This is the requested visual adaptation of the documented early wordmark, not a claim that the exact Galleria sign originally depicted a disk. The 1990s purple word-and-circle logo remains. See the [source note](tools/reference/classic-retail-signs-123.md).

The [release verification](tools/reference/retail-displays-156-checks.json) covers actual window geometry, doorway clearance, interior/exterior sign identity and sightlines, unchanged interior merchandise, era switching, native scene review and refreshed affected still views. See the [production preview](tools/reference/retail-displays-156-preview.jpg). Native review uses approximate lighting; it does not measure physical-device frame rate.

## Previous update: White Hot Dog sign, clear Sam Goody windows and original album/movie artwork (release 155)

**Hot Dog on a Stick now has a white sign background in both the 1980s and 1990s**, with the existing colored logo and lettering. **Sam Goody's windows are clear in both eras**: the full-height opaque backing panels are removed from all three frontage sections. The glass, frames, low album displays and open entrance remain, revealing the space behind the windows.

**Licorice Pizza's 16 existing records now show actual album artwork.** The shelves, lower bins, featured displays and Browse shelves reader use the original fronts, with square LP proportions:

| Artist | Album |
| --- | --- |
| Michael Jackson | Thriller |
| Prince and the Revolution | Purple Rain |
| Daryl Hall & John Oates | H2O |
| Luther Vandross | Never Too Much |
| Huey Lewis and the News | Sports |
| René & Angela | Street Called Desire |
| Whitney Houston | Whitney (1987) |
| Janet Jackson | Control |
| Lionel Richie | Can't Slow Down |
| Keith Sweat | Make It Last Forever |
| Anita Baker | Rapture |
| Sade | Diamond Life |
| Run-D.M.C. | Raising Hell |
| De La Soul | 3 Feet High and Rising |
| Frank Zappa | Hot Rats |
| Tom Petty & the Heartbreakers | Damn the Torpedoes |

Six fronts reuse the same images already used by Sam Goody. Ten newly sourced fronts are reduced to 192 by 192 pixels and packed into one **82,520-byte WebP sheet**. Their [source records](tools/reference/licorice-artwork-155-sources.json) and [crop receipt](tools/reference/licorice-artwork-155.json) document the artwork and file hashes. All existing album names, dates, stock positions and formats remain. The two classic LPs shared with Tower Records use the same updated fronts there.

**Pacific Four features real original theatrical posters**: The Empire Strikes Back (1980) in the earlier mall, and Jurassic Park (1993) in the later mall. Jurassic Park replaces Groundhog Day in the default exterior display and box-office reader. Groundhog Day remains available in the six-film selector. The original poster proportions are retained, and the reader keeps an issued ticket and selected showtime when artwork finishes loading. The [poster sources](tools/reference/cinema-artwork-155-sources.json) and [crop receipt](tools/reference/cinema-artwork-155.json) identify the original 1980 Style A artwork and the 1993 U.S. one-sheet.

The two posters share one **70,420-byte image**, so the new music and poster artwork together add **152,940 image bytes**, about 0.15 MB. Existing GPU textures are reused, full-resolution source downloads stay outside the game, and the same compact images are included in offline exports.

The [verification receipt](tools/reference/retail-art-155-checks.json) records tests of all Sam Goody window panes, original-artwork loading, stock preservation, reader and era controls, production scene views, and updated food-court/theater fallback images. The [preview](tools/reference/retail-art-155-preview.jpg) shows the updated displays. Cloud Chrome verifies the actual readers but cannot render WebGL; native scene review uses approximate lighting and does not measure physical-device frame rate.

Open [Licorice Pizza](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/?finish=1980s#inside-licorice-pizza), [1980s Pacific Four](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/?finish=1980s#theatre), or [1990s Pacific Four](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/?finish=1990s#theatre).

## Previous update: Original toy package photographs at Kay-Bee and KB Toys (release 154)

Both classic toy shops now use **real photographs of the original retail packaging** for every existing selection: **14 toys in the 1980s** and **15 in the 1990s**. Package fronts retain their titles, printed illustrations and photographed blister or window contents. The existing loose toy models stand beside their packages on the shelves.

| Era | Original packages |
| --- | --- |
| 1980s Kay-Bee | Optimus Prime, Bumblebee, Starscream, Snake Eyes, Duke, Cobra Commander, He-Man, Skeletor, She-Ra, Lion-O, Luke Skywalker, Egon Spengler, Leonardo and Cotton Candy |
| 1990s KB Toys | Muckman & Joe Eyeball, Storage Shell Donatello, Red Ranger, Dino Megazord, Tyrannosaurus Rex, Batman Returns Batman, Wolverine, Cyclops, Spider-Man, Optimus Primal, Goliath, Buzz Lightyear, Woody, Spawn and Iron Man |

Wide window boxes, tall action-figure cards and narrower doll packages keep their individual proportions on the upper shelves, lower displays, featured wall fronts and in the Browse shelves panel. Package dimensions are stored separately from the unchanged loose-model dimensions. The 1980s and 1990s inventories remain separate, and all **267 merchandise catalogue positions** are preserved, including the existing Muckman and Iron Man memories.

The [source manifest](tools/reference/toy-artwork-154-sources.json) records original-package editions, photograph URLs, source hashes and exact crops. The [crop receipt](tools/reference/toy-artwork-154.json) records the reduced images and sheet coordinates. The photographed Duke card is the 1984 retail issue following his 1983 mail-order introduction; Cobra Commander uses the 1983 retail card following his 1982 introduction. Short reader notes explain those differences without changing the original product dates.

Each package front is reduced proportionally to fit **192 by 272 pixels**, or **272 by 192 for landscape boxes**, and packed into one **1024 by 1549 WebP sheet of 447,310 bytes**, about 0.45 MB. This is approximately 98.5 percent smaller than the 29,717,636 bytes of source photographs. The existing single **2040 by 2040 merchandise GPU texture** is reused. The additional source sheet's nominal decoded RGBA pixels occupy 6,344,704 bytes, an estimate rather than a measurement of browser memory. Packaging is static, source images load once, and original full-resolution downloads are not shipped. The offline exporter embeds the same compact artwork.

The [release checks](tools/reference/toy-packages-154-checks.json) cover catalogue and model preservation, separate era stock, full-front proportions, package visibility, shared image loading, reader refresh and walking access. The [production preview](tools/reference/toy-packages-154-preview.jpg) shows the new packages in the actual shops. Native rendering approximates lighting; it is not a physical-device performance benchmark.

Open [1980s Kay-Bee Toys](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/?finish=1980s#inside-kb-toys) or [1990s KB Toys](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/?finish=1990s#inside-kb-toys).

## Previous update: Original album artwork, vinyl, cassettes and CDs at Sam Goody (release 153)

Sam Goody now displays **actual album-front artwork for 37 selected titles**. The 1980s shop carries **18 vinyl LPs and 18 oversized cassettes**, with each album available in both formats. The 1990s shop carries **19 CDs only**. Album selection, years and formats appear in the existing Browse shelves panel, whose menu distinguishes the two early editions of each title.

Vinyl sleeves remain square at 31.5 cm. The intentionally enlarged cassette displays measure 22 by 32 cm, with the complete original cover above a static artist strip and two-reel window. CD cases measure 21.8 by 19.2 cm and retain a distinct spine and jewel-case border. These are readable display models, not claims about the exact retail dimensions of every original release. Shelf and bin fronts preserve their package proportions; redundant individual title signs are omitted. The Plimsouls discovery remains on the left wall, with the selected stock arranged around its display.

| 1980s artist | Album, available on vinyl and cassette |
| --- | --- |
| Michael Jackson | Thriller |
| Prince and the Revolution | Purple Rain |
| Madonna | Like a Virgin |
| Whitney Houston | Whitney Houston |
| Guns N' Roses | Appetite for Destruction |
| Fleetwood Mac | Tango in the Night |
| Janet Jackson | Rhythm Nation 1814 |
| Sade | Diamond Life |
| Luther Vandross | Never Too Much |
| Public Enemy | It Takes a Nation of Millions to Hold Us Back |
| Tears for Fears | Songs from the Big Chair |
| Lionel Richie | Can't Slow Down |
| Paul Simon | Graceland |
| Daryl Hall & John Oates | Private Eyes |
| Huey Lewis and the News | Sports |
| Tom Petty | Full Moon Fever |
| Chaka Khan | I Feel for You |
| New Edition | Heart Break |

| 1990s artist | Album, CD only |
| --- | --- |
| No Doubt | Tragic Kingdom |
| Boyz II Men | II |
| Mary J. Blige | My Life |
| Snoop Doggy Dogg | Doggystyle |
| Mobb Deep | The Infamous |
| Usher | My Way |
| Brandy | Never Say Never |
| Jay-Z | Reasonable Doubt |
| Dr. Dre | The Chronic |
| 2Pac | All Eyez on Me |
| The Notorious B.I.G. | Ready to Die |
| Britney Spears | ...Baby One More Time |
| Backstreet Boys | Millennium |
| Spice Girls | Spice |
| Nirvana | Nevermind |
| Pearl Jam | Ten |
| Mariah Carey | Music Box |
| TLC | CrazySexyCool |
| Aaliyah | One in a Million |

The [source manifest](tools/reference/music-artwork-153-sources.json) records the original artist/label artwork pages, image URLs and hashes. The [crop receipt](tools/reference/music-artwork-153.json) records complete fronts reduced proportionally to 192-pixel squares with edge gutters. The original *Ready to Die* CD front is used without a later remaster subtitle, and *Appetite for Destruction* uses its familiar cross-and-skulls front. Original album years remain separate from digital reissue dates.

All 37 fronts occupy one **1372 by 1176 WebP source sheet of 283,124 bytes**, about 0.28 MB. Vinyl and cassette editions share the same source crop. The source pixels are approximately 6.45 MB at four bytes per pixel, an estimate rather than a browser-memory measurement. The existing **single 2040 by 2040 merchandise graphics texture remains the same size**. There is no new animation, light, remote artwork request during play, or per-album GPU texture. The offline exporter embeds the new sheet, too.

The 55 Sam Goody products append after all 212 established catalogue positions, giving 267 total. Licorice Pizza, Tower Records, other stores and saved merchandise identities remain intact. The [release receipt](tools/reference/sam-goody-music-153-checks.json) records catalogue preservation, real shelf visibility, existing discovery clearance, source reuse, reader behavior and era transitions. The [production preview](tools/reference/sam-goody-music-153-preview.jpg) shows the three formats in the actual shop. Native lighting is approximate; these checks do not measure physical-device frame rate.

Open [1980s Sam Goody](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/?finish=1980s#inside-sam-goody) or [1990s Sam Goody](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/?finish=1990s#inside-sam-goody).

## Previous update: Larger Sam Goody in both eras and repaired north stairs (release 152)

**Sam Goody now occupies the same Level 3 location in the 1980s and 1990s.** The former California Crisp bay joins its room, widening the principal frontage from 6.20 to 10.23 metres and increasing usable interior floor area from 18.40 to 33.39 square metres, approximately 81 percent. The combined shop has one central entrance, continuous windows and no dividing wall across the former boundary. Orange Julius remains next door in the later mall.

The supplied sign photograph guides a **wide rose fascia, raised white Sam Goody script and two bright pink neon bands**. It uses the existing sign atlas, with no added image download, light or animation. The two decades share the architecture while keeping separate music collections: 16 early albums and 19 later albums. Licorice Pizza remains in the 1980s, and Chipyard remains in both decades at its west food-court alcove. The complete 212-item merchandise catalogue and the other 25 store/era inventories are unchanged.

The **Level 2 north-stair opening is corrected**. Its former edge crossed the first four treads and brought a balcony rail and planter into the stair entrance. The opening now clears the flight, and rail/planter placement respects both the stairs and their approach aprons. Existing tread heights, landings and walking elevations remain intact.

The duplicate Michael Jackson glove in Sam Goody is removed. The **single glove beside the Imperial Bank tower helipad** now opens the existing Michael Jackson Valley-history panel in all three developed eras. Both previously saved glove/story discovery identities remain valid, so collected progress is retained.

The [four-view preview](tools/reference/sam-goody-stairs-152-preview.jpg) shows the new storefronts and cleared stairs. The [release receipt](tools/reference/sam-goody-stairs-152-checks.json) records actual mesh-clearance rays, walking routes, storefront and stock checks, saved discoveries, controller transitions and production-scene render hashes. The relevant tests pass, including 1,920 stair/apron rays, 48 bidirectional stair routes, 20 stable retail era changes and the actual Browse/select/previous/next controls. A broader legacy world-route check still reports its unrelated Hayvenhurst arrival-height expectation; the bounded retail controller passes. Native rendering approximates lighting and does not measure physical-device frame rate.

Open [1980s Sam Goody](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/?finish=1980s#sam-goody) or [1990s Sam Goody](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/?finish=1990s#sam-goody).

## Previous update: Mainstream comic collections and closed long boxes (release 151)

Comic City replaces **Watchmen #1** and **The Dark Knight Returns #1** with more mainstream superhero comics. **Twelve new original cover fronts** bring the shop to **20 issues in the 1980s** and **24 in the 1990s**. The existing Spider-Man and X-Men selections, Justice League #1 (1987), and the remembered Inferno back issue remain.

| Collection | Added issues |
| --- | --- |
| 1980s | Avengers #223; Fantastic Four #249; Thor #337; Justice League of America #200; The New Teen Titans #1; The Flash #323 |
| 1990s | Avengers #1 (1998); Fantastic Four #1 (1998); Captain America #444; JLA #1; The Flash #92; Green Lantern #48 |

The two 1998 Heroes Return series labels identify the editions; their reader details distinguish the 1998 cover dates from late-1997 on-sale dates. All additions belong to their respective decade collections. Exact print editions and dates are recorded in the [source manifest](tools/reference/comic-artwork-151-sources.json).

Avengers, Fantastic Four and Justice League/JLA receive prominent central displays. The lower displays now have **four closed cardboard long boxes in each era**, with fitted lids and dark handholds. These are simple static props, without individual comic contents or interaction prompts. They remain within the existing shelf strips and leave the aisle and entrances clear. Upright shelves continue to display every issue in the collection, with the original artwork proportions and no redundant individual title signs.

The twelve additions join the 32 retained fronts in one **1280 × 1932 WebP sheet of 909,202 bytes**, less than 1 MB for all 44 covers. Each cover is reduced to fit **192 × 272 pixels**. The entire sheet adds only 223,162 image bytes compared with release 150, and all 32 retained source crops remain exact. The [crop receipt](tools/reference/comic-artwork-151.json) records original image hashes and exact crop geometry. Full-resolution sources are not deployed. The shared merchandise texture is now **2040 × 2040**, still a single texture. The two explicitly replaced catalogue positions are reused, preserving the other 200 existing positions; ten additional positions bring the complete merchandise catalogue to 212.

The [four-view preview](tools/reference/comic-collection-151-preview.jpg) shows both central superhero displays, the long boxes, early favorites and the retained Spider-Man/X-Men shelves. The [verification receipt](tools/reference/comic-collection-151-checks.json) records 109 artwork crop checks, actual reader refreshes, all 44 upright issue displays, exact center-frame selections, closed-box bounds and contents checks, 3,060 walking samples, 216 shelf samples, 20 stable era changes and the self-contained offline export. Six production-scene views were reviewed. All 24 other store/era configurations, including Software Etc., are unchanged. Native lighting is approximate; no physical-device performance measurement is claimed.

Open [1980s Comic City](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/?finish=1980s#inside-comic-city) or [1990s Comic City](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/?finish=1990s#inside-comic-city).

## Previous update: Actual comic covers and an expanded Comic City collection (release 150)

Comic City now uses **actual published cover artwork for all 34 issues**. The 26 existing illustrated fronts are replaced with source scans, and eight additional issues expand the Amazing Spider-Man and Uncanny X-Men selections. The original issue identities, release dates, stories and era placements are retained, including **Uncanny X-Men #241: Inferno** in the later store's collector back issues.

| Collection | Added Amazing Spider-Man issues | Added Uncanny X-Men issues | Total comics |
| --- | --- | --- | ---: |
| 1980s Comic City | #238, #300 | #141, #213 | 16 |
| 1990s Comic City | #361, #375 | #266, #268 | 18 |

The replacements include the existing Wolverine, Secret Wars, Spider-Man, X-Men, G.I. Joe, Transformers, Batman, Watchmen, The Dark Knight Returns, Teenage Mutant Ninja Turtles, Crisis on Infinite Earths, Justice League, Spawn, Superman, Marvels, Bone, Gen 13, Sandman and collector back issues. Each scan is matched to its specific series and issue. The source records distinguish print editions and cover dates from on-sale dates when they differ.

Cover images keep their original proportions on the shelves, in the lower bins, in the framed displays and in **Browse shelves**. Redundant individual comic shelf signs are removed; category headings and the **Inferno / Back Issues** marker remain. The reader preserves the issue name, publisher and date details. A delayed image load refreshes the existing reader without changing the selected issue, and the previous illustration remains available as a loading fallback.

One **1280 × 1380 WebP sheet of 686,040 bytes (about 670 KiB)** stores the fronts, each reduced to fit **192 × 272 pixels** with small edge gutters. This is about **97.8% smaller** than the combined 31,493,296-byte source scans. It uses the existing shared merchandise GPU texture. The eight additions fit within the same **2040 × 1904** merchandise atlas dimensions used by release 149. Source scans remain outside the deployed game; the game makes no runtime image requests to publisher or retailer websites.

The [source manifest](tools/reference/comic-artwork-150-sources.json) credits the source pages and images and records the exact edition, crop and source hash. The [crop receipt](tools/reference/comic-artwork-150.json) records the reduced output and shared-sheet rectangles. Reproduce the artwork with `node tools/build-comic-artwork.mjs <source-cache-directory>`; a second argument can select another source manifest.

The [four-view preview](tools/reference/comic-collection-150-preview.jpg) shows the expanded Marvel shelves, early featured covers and later collector back issues. The [verification receipt](tools/reference/comic-collection-150-checks.json) records all 99 artwork crops, reader refreshes, correct cover proportions, 3,060 walking samples, 216 shelf samples, 20 stable era switches, the self-contained offline export and six reviewed production-scene views. All 194 existing catalogue positions and all 24 other store/era inventories are preserved. Native rendering uses approximate lighting and does not measure physical-device performance.

Open [1980s Comic City](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/?finish=1980s#inside-comic-city) or [1990s Comic City](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/?finish=1990s#inside-comic-city).

## Previous update: Separate game collections and central console displays (release 149)

Software Etc. now keeps Jared's complete **15-box photographed NES collection in the 1980s store** and removes those products from the 1990s store. The NES collection is grouped by console generation at Jared's request; the five early-1990s NES releases retain their actual dates in **Browse shelves**. The earlier store has **25 games and two consoles**. The later store has **34 games and two consoles**, replacing all fifteen photographed NES products with fifteen additional 1990s games.

| Platform | New games in the 1990s store |
| --- | --- |
| Super Nintendo | Super Metroid; The Legend of Zelda: A Link to the Past; Donkey Kong Country; Chrono Trigger; Super Mario Kart |
| Sega Genesis | Sonic the Hedgehog 3; Mortal Kombat II |
| PlayStation | Resident Evil; Tomb Raider; Metal Gear Solid; Spyro the Dragon |
| Nintendo 64 | Mario Kart 64; Star Fox 64 |
| Sega Saturn | Panzer Dragoon |
| MS-DOS | Quake |

Each era has **one clearly featured model of each console on a central counter directly beneath the televisions**: NES and Sega Genesis in the 1980s, PlayStation and Sega Saturn in the 1990s. The models and controllers are larger, raised and brought toward the front of the counter. Their name and date plates remain. Game boxes occupy the two side walls, leaving the console display open; individual game signs remain omitted. The furniture stays within the existing shelf collision footprint, and the six TV gameplay frames are unchanged.

The new fronts preserve the original package proportions, including wide SNES/N64 cartons, square PlayStation jewel cases, the Saturn longbox and the Quake PC box. The 44 Internet-sourced game fronts share one **1404 × 2044 WebP sheet of 618,226 bytes**. Adding fifteen games increases the image download by **211,914 bytes, about 207 KiB**, compared with release 148. The original photographed NES sheet and TV screenshot sheet remain byte-for-byte unchanged. All 59 distinct game covers and six TV frames still use three local image sheets and the existing shared merchandise GPU texture, with no new runtime image requests to external sites or animation task.

The [source manifest](tools/reference/software-artwork-149-sources.json) records the original artwork, immutable image URLs, platform and release-date evidence. The [crop receipt](tools/reference/software-artwork-149.json) records exact crops, dimensions and hashes. `node tools/build-software-artwork.mjs <source-cache-directory>` reproduces release 149; supply an older source manifest as a second argument to reproduce earlier artwork. Full-resolution originals are not deployed.

The [four-view preview](tools/reference/software-collection-149-preview.jpg) shows both central console counters and the new 1990s game shelves. The [verification receipt](tools/reference/software-collection-149-checks.json) records 65 source-crop checks, actual reader refresh behavior, console geometry and labels, 20 stable era switches, offline embedding and five reviewed production-scene views. All 179 previous catalogue positions and all 24 other-store/era inventories are preserved. Native review uses approximate lighting; it is not a physical-device performance benchmark.

Open [1980s Software Etc.](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/?finish=1980s#inside-software-etc) or [1990s Software Etc.](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/?finish=1990s#inside-software-etc).

## Previous update: Original game covers and television screens (release 148)

Software Etc. now has original cover artwork for every game it stocks: the fifteen NES boxes photographed by Jared, plus **29 additional covers** sourced from the [Libretro thumbnail archive](https://github.com/libretro-thumbnails/libretro-thumbnails). These include Rambo, Super Mario Bros. and its sequel, Metroid, The Legend of Zelda, Mega Man 2, Phantasy Star, King's Quest IV, Space Quest, and the remaining PlayStation, Saturn, Genesis, Nintendo 64, Super Nintendo and PC titles already in the store. Each front retains its original aspect ratio, including square CD covers, tall longboxes and wider Nintendo cartons.

Individual game shelf signs are removed so the printed covers remain unobstructed. Console displays keep their identifying names and dates. **Browse shelves** continues to show each game's name, platform and year alongside its original cover. The 1980s and 1990s inventories retain their existing game selections.

The televisions use original gameplay screenshots. In the 1980s, they show **Super Mario Bros., Mega Man 2 and Phantasy Star**; in the 1990s, they show **Crash Bandicoot, Daytona USA and Sonic the Hedgehog**. Each frame is displayed in a 4:3 area inside its CRT. The images are static, with no additional animation or recurring rendering task.

The 29 new covers and six screenshots occupy **581,156 bytes combined**, about **95% less** than the 12.54 MB of source images. Box fronts are reduced to at most 272 pixels on either side; screenshots retain up to 256 × 240 pixels. They are packed into two local WebP sheets and copied into the same shared merchandise GPU texture used by the existing store. The original fifteen-photo sheet stays unchanged.

The [source manifest](tools/reference/software-artwork-148-sources.json) credits the image archive and records immutable repository URLs and hashes for each original package front or gameplay frame. The [crop receipt](tools/reference/software-artwork-148.json) records exact rectangles, output dimensions and compression. Run `node tools/build-software-artwork.mjs <source-cache-directory>` to reproduce the compact sheets; it retrieves missing source images from their pinned URLs and verifies their hashes. Source downloads remain outside the deployed game.

The [four-view preview](tools/reference/software-artwork-148-preview.jpg) shows the updated shelves and CRTs in both eras. The [verification receipt](tools/reference/software-artwork-148-checks.json) records all 50 source crops, the actual reader's loading behavior, game/console labels, screen fit, era transitions, offline export and five reviewed native frames. Native review uses approximate lighting and does not measure physical-device performance.

## Previous update: Photographed NES boxes at Software Etc. (release 147)

Software Etc. now stocks the fifteen photographed NES boxes supplied by Jared. Their fronts are individually cropped, perspective-corrected and reduced to 192 × 272 pixels, preserving the original printed artwork. A single 980 × 828 WebP sheet holds all fifteen with small edge gutters. At 200,552 bytes, the complete image sheet is about 81% smaller than the supplied 1,044,171-byte photograph. The full source photo is not downloaded by the game.

The collection includes **Tetris, Donkey Kong Classics, Hogan's Alley, Blades of Steel, Back to the Future, Life Force, Castlevania, Super Mario Bros. / Duck Hunt, Teenage Mutant Ninja Turtles II: The Arcade Game, Dr. Mario, Super Mario Bros. 3, Contra, Bubble Bobble, Kirby's Adventure, and Batman: The Video Game**. All fifteen appear in the 1990s store and its **Browse shelves** collection. The ten North American releases before 1990 also appear in the 1980s store. The five later releases retain their correct dates; the Mario/Duck Hunt combination is the 1988 two-game package.

The photo fronts reuse the store's shared merchandise texture. Matching games retain their existing catalogue entries; the ten new titles join Software Etc. without expanding the department-store display. [Crop provenance](tools/reference/nes-photo-boxes-147.json) records the source hash, exact photo quadrilaterals, image rectangles and compression. `tools/build-nes-photo-boxes.mjs` reproduces the sheet from the original supplied photograph. Release years follow [Nintendo of America's historical NES list, reproduced here](https://manuals.plus/m/d62202a4929c66dea73b90bfb2edc671cccc520797a777fdf7443b176675f27b.pdf).

The [verification receipt](tools/reference/nes-photo-boxes-147-checks.json) records all fifteen source-pixel matches, both era inventories and shelf spacing, delayed image loading with the real browsing panel, stable shared graphics resources, offline export, and native review of the two interiors.

## Previous update: Northwest houses and 7-Eleven billboard clearance (release 146)

Eight familiar scattered-house designs return to the northwest corner in all three developed eras. The restored houses form a loose neighborhood north of Van Nuys Airport, with broad walking and driving gaps and a central strip of open grass. The existing 62 scattered homes keep their exact positions and identities. The airport, its access roads, and the recently added west-facing house with its detached back house stay in place.

The Karate Kid billboard beside 7-Eleven moves 13.02 metres west. Its complete frame now clears the store frontage while leaving the Los Encinos park entrance open. Its artwork, orientation and shared support collision follow the same placement.

The [verification receipt](tools/reference/northwest-houses-billboard-146-checks.json) records the house geometry and clearance checks, all-era movement and vehicle-power tests, saved damage behavior, airport approaches, and billboard/store/park clearance. Native scene review checks the restored neighborhood and unobstructed storefront; four nearby still-view strips refresh all three eras. Native lighting is approximate and does not measure physical-device performance.

## Previous update: Airport neighborhood house (release 145)

A small west-facing bungalow now sits just east of Van Nuys Airport, beside the existing Burbank street. It follows the supplied street and aerial photographs, with the construction finished: muted sage-gray walls, ivory trim, a broad multipane front window, paired diamond-pane windows under the projecting gable, a brick chimney and a gray shingled roof. A separate long, gray-roofed back house stands behind it. The concrete driveway runs along the south side into the rear courtyard, with lawns, low hedges, red-brown fences and slender cypress trees around the property.

Both buildings appear in the 1980s, 1990s and 2000s. The property has one saved visit in **Visitors Guide → Valley neighborhoods**, and the [house bookmark](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/?finish=1980s#airport-house) opens the west-facing front. This is an architectural interpretation placed in the compressed game map. The supplied screenshots and street addresses are not published as game assets.

The house joins the shared static exterior in 18 material batches with 16,744 triangles and no new image textures, lights or animation. The same plan owns its visible roofs, finished walls, small entry steps, fences, driveway and tree stems. Walking, full-body driving, camera clearance and DeLorean roof landings use those dimensions. The two building footprints remain separate on the map, keeping the intervening yard open. Existing airport roads, runway, Airwolf and nearby homes and palms stay in their established positions.

The [visual preview](tools/reference/airport-house-145-preview.jpg) shows the front, aerial arrangement, driveway and rear garden. The [verification receipt](tools/reference/airport-house-145-checks.json) records the actual mesh and movement checks, all-era scene review, saved-discovery checks and affected still-view updates. Checks include 75 roof/chimney rays, 1,356 walking samples, six driveway trips, six wall stops and reversals, three roof landings and the existing airport access suite. The previous arcade-animation checks also pass. Native review uses approximate lighting and is not a physical-device frame-rate test.

## Previous update: Arcade screens animate inside the arcades (release 144)

The cabinet screens cycle through their four existing illustrated frames while you are **inside the 1980s Time-Out, the relocated 1990s Time-Out, or Castle Park's arcade**. Castle Park supports this in all three developed eras. Animation stops when you leave the room; there is no activation area outside the entrance or across the surrounding food court.

| Graphics setting | Arcade cabinet screens |
| --- | --- |
| Original | Animate while you are inside the arcade |
| Balanced | Animate while you are inside the arcade |
| Performance | Hold a still image |

The update fixes an old location check that prevented the moved 1990s Time-Out from triggering its animation. The trigger now follows the same era-specific room footprint used by the model and also checks the player's floor. Switching back from Performance resumes the animation on the next eligible tick. The Graphics menu explains these choices, and the playable arcade games remain available in every graphics mode.

The existing four-frame sequences advance every 300 ms. Their artwork is generated once and reused; changing frames does not redraw the source images or request a fresh texture upload. No new textures, geometry or animation loops are added. Leaving an arcade stops animation-triggered scene redraws, and reading panels, hidden tabs and paused graphics contexts also suspend the updates.

The [verification receipt](tools/reference/arcade-animation-144-checks.json) records 124 activation/suspension scenarios through the actual game tick, four-frame resource checks, existing cabinet/era checks, graphics preference and renderer-state checks, and responsive menu review across six viewport sizes. These checks verify behavior and resource reuse; they do not measure frame rate or battery use on a physical device.

## Previous update: Valley discoveries, Batch 2 (release 143)

Nine more discoveries complete the planned expansion, bringing **Visitors Guide → Valley tributes** to **34 stories**. Every new display appears in the **1980s, 1990s, and 2000s**. Their information panels give the actual historical dates and local connections, including later productions presented as retrospective discoveries.

| Discovery | Recognizable display and game location |
| --- | --- |
| Sound City | Two silver tape reels and a mixing console outside Radio Repair on the northeast back streets |
| Phil Hartman | An open sketchbook, oversized pencil and retro television beside K's Donuts and the Encino car wash |
| Wayne Gretzky | A hanging black-and-silver 99 jersey, hockey stick and puck on the Monarch Athletic Center's west forecourt |
| LeVar Burton | An open book beneath a colorful rainbow outside Valley Books, east of the Galleria |
| Paula Abdul | A Straight Up record, dance shoes and purple-and-gold pom-poms beside the gymnastics building's south entrance |
| Sally Ride | A space shuttle on an orbit-shaped base, labeled Sally Ride · 1983, at the LAVC science colonnade |
| HAIM | An illustrated mural of three sisters walking along Ventura, beside Mulberry Street Pizza's patio |
| Van Nuys aviation pioneers | A vintage biplane with separate Elinor Smith, Bobbi Trout and Pancho Barnes nameplates south of the airport terminal |
| The Office | Dunder Mifflin paper boxes and a World's Best Boss mug in the office forecourt east of Sepulveda and north of Ventura |

Approach and look toward a display to earn its named discovery. Press **Space** on foot, **I** while in a vehicle, or tap **Read about** to open the optional history. Reading pauses movement. Collected stories reopen from the guide and remain saved through reloads. The nine new cards contain 128 to 139 words each and provide 21 source links between them. The aviation pioneers share one discovery while retaining their individual achievements in the story.

The prior 25 discoveries retain their exact metadata, locations, histories and saved identities. The Encino Oak still changes to a stump in the 2000s and remains a living tree in the 1880s. The new Batch 2 displays are hidden in the 1880s landscape.

The nine new models add 42 static material batches and 14,700 triangles across the developed eras. All their artwork shares two atlases, one 2048 by 512 and one 1024 by 512, totaling 6 MiB of base RGBA texture data or approximately 8 MiB with mipmaps. These figures describe the added resources, not total GPU memory. The displays add no animation loops, lights or audio players and reuse their geometry when eras change.

The [Batch 2 preview](tools/reference/valley-culture-143-preview.jpg) shows the nine models. The [historical source notes](tools/reference/valley-culture-143-research.md) document their real Valley connections. The [release verification receipt](tools/reference/valley-culture-143-checks.json) records production walking and discovery checks, compatibility with earlier saves, responsive reader layouts and the final visual review. Native rendering uses approximate lighting; these checks do not establish sustained physical iPhone performance.

## Previous update: Valley discoveries, Batch 1 (release 142)

Nine new discoveries join the existing **Visitors Guide → Valley tributes**, bringing the guide to **25 stories**. Every new display is available in the **1980s, 1990s, and 2000s**, including the retrospective film tributes. Actual historical and release dates remain in the sourced reading panels.

| Discovery | Recognizable display and game location |
| --- | --- |
| The Encino Oak | A huge spreading oak across Ventura from Genesta Park; a broad surviving trunk and stump in the 2000s |
| Moses Hazeltine Sherman | An old neighborhood map and miniature streetcar beside the Ventura bus stop west of the Galleria entrance |
| F. Scott Fitzgerald | A typewriter, manuscript and book in the western garden at Los Encinos |
| Edgar Rice Burroughs and Tarzana | A jungle-green Tarzan book and curling vine in the CVS forecourt on western Ventura |
| It's a Wonderful Life | A silver bell, Bedford Falls sign and RKO clapperboard in La Reina's forecourt |
| Jaws | A shark fin in a tiny blue pool outside Blockbuster Video |
| The 40-Year-Old Virgin | A red bicycle and Smart Tech electronics display beside FedEx on western Ventura |
| Encino Man | An ice block, caveman silhouette and skateboard in the Marshalls forecourt |
| Paul Thomas Anderson's Valley films | A clapperboard and three illustrated title cards on the west side of 20 / 20 Video, north of Costco |

Approach a display and look at it to earn its named discovery. Press **Space** on foot, **I** while in a vehicle, or tap **Read about** to open its short history and source links. Reading pauses movement and closing returns to the same position. Discovered stories reopen from the guide and stay saved under the existing journal key. The Anderson display counts as one discovery covering *Boogie Nights*, *Magnolia*, and *Licorice Pizza*.

The oak is approximately 21 metres high and 27 metres wide in the classic eras. Switching to the 2000s removes the canopy and tall branches, leaving a weathered stump about 1.8 metres high. Its collision changes with the visible model. The tree also remains in the 1880s landscape with its modern marker hidden. The other eight displays are hidden in the 1880s. Both tree forms share the same discovery, so changing era does not earn duplicate credit.

The additions reuse the existing reader, visibility checks, exploration feedback and static geometry batching. Eight displays share one 2048 × 512 artwork atlas; the oak marker uses one 512 × 256 atlas for both era faces. There are no new animation loops, audio players or lights, and era switching reuses existing geometry and textures. The compact displays sit in forecourts and gardens with clear approaches; the oak stands back from Ventura's road and sidewalk.

The eight displays use 22 static material batches and 9,980 triangles. The living oak uses five visible batches and 4,610 triangles, while the modern stump uses four and 1,094. Together, the two new atlases use 4.5 MiB of base RGBA texture data, approximately 6 MiB with mipmaps. One palm moves west along its existing verge to clear the oak's view; its identity and appearance remain intact, and all 342 other district palms and 289 wilderness trees stay exact.

The Close button and history source links now have at least 44 px tap targets. Browser review passes 36 prompt layouts, 36 reader layouts, 37 interaction/save cases and 44 source-link activations at four viewport sizes. Production checks cover 130 portrait discovery observations, actual walking and driving near the oak, startup and repeated era changes, and named discovery feedback. Native review includes the tree/stump and all eight displays; eight fallback sheets refresh 22 cells in 16 image files.

The [Batch 1 preview](tools/reference/valley-heritage-142-preview.jpg) shows all nine additions. The [historical source notes](tools/reference/valley-heritage-142-research.md) distinguish each documented local connection from its commemorative game placement. The real Encino Oak stood on Louise Avenue; the game places it opposite Genesta Park as requested. Later films deliberately remain discoverable in the earlier developed eras. The [release verification receipt](tools/reference/valley-heritage-142-checks.json) records the focused scene, movement, reader, save and responsive layout checks. Native scene rendering uses approximate lighting and does not establish sustained physical iPhone performance.

## Previous update: Los Encinos State Historic Park (release 141)

**Los Encinos State Historic Park** now lies north of Ventura Boulevard, between IHOP and 7-Eleven. Follow the small entrance trail or choose the park in Directory. The adobe and historic grounds remain visible in the **1880s, 1980s, 1990s, and 2000s**. A connecting path joins the park entrance to the earlier Ventura dirt trail.

The model uses Jared's three reference photographs and primary historical photographs: a long white adobe with red porch posts and trim, dark shingle roof and brick chimneys; the two-story Garnier building; an irregular spring-fed pond and stone edge; small stone service buildings; a north lawn, shade trees, benches, picnic tables, rustic entrance rails, agaves, and prickly pear. The relative arrangement follows the supplied aerial, compressed to fit the playable neighborhood. Buildings have closed doors and the grounds are open to explore.

Approach either the brown entrance sign or the history board beside the pond and press **Space** on foot, or tap the history action. The panel explains Siutcanga, the spring, and Rancho Encino, with links to the Fernandeño Tataviam Band of Mission Indians, California's Office of Historic Preservation, and California State Parks. Visiting the grounds and deliberately reading the history are separate saved exploration goals. The directory has eleven public destinations, and the regional map labels the park.

IHOP and 7-Eleven retain their positions and access. The nearby Karate Kid billboard moves about 31 metres east, one house moves north, and two palms shift aside. Other billboard, house and palm identities remain stable. The park is one shared static model across all eras, with 21 meshes, 26,358 triangles, 1,813,752 geometry-buffer bytes, one 1024 × 512 sign atlas, and no new lights or animation loops.

The [park preview](tools/reference/los-encinos-141-preview.png) shows its placement in the surrounding neighborhood. The [historical and visual source notes](tools/reference/los-encinos-141-research.md) distinguish documented history from game layout choices. The adobe, Garnier building and pond predate the 1880s; the identical present-day park presentation across all four eras is the requested interpretation, rather than a claim that its restoration, signs and landscaping never changed.

The [release verification receipt](tools/reference/los-encinos-141-checks.json) records shared geometry and collision checks, actual walking and driving, both history-sign interactions, saved exploration, responsive reader review, and native scene/fallback maintenance. Native lighting is approximate and the review browser cannot create WebGL; these checks do not measure sustained Safari performance or physical-device frame rates.

## Previous update: Clearer headings, discovery names and traditional dwellings (release 140)

The **20 / 20 Video** signs now have a red outline around each white letter on all four sides. The HUD compass plainly shows **Facing N**, **Facing SW**, or the other current direction, with a small degree bearing below it. It follows the player's view while walking, riding, driving or flying.

The discovery notification beside **Explored** now names the place, object or activity just discovered. Each notification remains readable for 3.6 seconds. Multiple discoveries appear in a short queue with at most two different names per notification. Previously saved discoveries do not replay on loading, and exploration scoring is unchanged.

Exiting a car points the player away from it, using the safe exit position actually selected. Forward movement therefore takes the player away from the vehicle without first backing up. The existing checks for an obstructed exit, a moving car or a flying vehicle remain.

The **1880s landscape** now has six rounded tule dwellings alongside four retained teepees. The new homes have broad domes, layered reed-colored thatch, visible crown vents and closed woven-mat entrances. Their willow-and-tule design draws on tribal reconstruction references and regional museum descriptions. The arrangement is an imagined game landscape. The [research notes](tools/reference/traditional-dwellings-140.md) include the Fernandeño Tataviam Band's documentation of tule houses in San Fernando during the 1880s, with the cultural names kept distinct. Primary reference links are also available in the visitor guide.

The shelters reuse one instanced geometry and the existing material, with no new texture, lighting or animation workload. The video-store signs still share one atlas. The compass writes to the HUD only when the displayed bearing changes.

The [release verification receipt](tools/reference/galleria-140-checks.json) records 345 successful car exits, 120 compass/camera cases, all 204 discovery labels, shelter geometry and collision checks, and 54 responsive HUD layouts with six browser interactions. Native scene review covers all four video-store signs and the new shelters; three fallback sheets refresh nine era cells. The review browser cannot create WebGL, and these checks are not a physical iPhone or GPU performance test.

## Previous update: Four Valley songs (release 139)

The soundtrack now contains four songs: **Northridge**, **Reseda**, **Tarzana**, and **Van Nuys**, in that order. Reseda is Jared's newly supplied `Galleria Reseda.mp3`, included without changing its audio. The other three songs retain their recordings with the new Valley names.

Inspecting the **rooftop cassette** unlocks **Next song** in vehicle controls. The cassette discovery is saved in the existing exploration journal; completing the separate hidden-note and T-1000 trail is not required. The driving button now visibly shows the selected city and song number, including on phones. The cassette player and Help → Controls use the same four names.

All four songs play through the existing single audio element and repeat in order. Selecting another song in a car preserves intentional pause and Sound off. The player keeps `preload="none"` and loads the selected recording when needed. The new asset adds 6,014,304 bytes, with no extra audio player or scene resources.

The [soundtrack verification receipt](tools/reference/valley-soundtrack-139-checks.json) records four-track playback, the saved unlock, pause/mute behavior, the exact uploaded audio, and the responsive controls review. Actual browser playback succeeded for all four songs. The existing mobile fixture passes 42 layouts and five input checks; this is not a physical iPhone test.

## Previous update: Mobile controls and lower startup memory (release 138)

Touchscreen looking defaults to **Camera look**: dragging right turns the view right while buildings move left, and dragging up looks up. This follows Jared's explicit direction clarification. **Help → Controls → Swipe direction** also offers **Drag scene**, which moves the scenery with the finger and reverses both touch axes. A valid saved choice takes precedence on later visits. Mouse and keyboard directions retain their existing behavior.

Held movement controls and the game canvas suppress text selection, touch callouts and context menus. Those protections are scoped to gameplay controls so readers, links, menus and ordinary buttons keep their usual behavior. Looking tracks one finger independently of a finger holding a movement button, and releasing or cancelling a gesture clears its held state. Phone controls have larger targets, safe-area spacing and a more compact landscape HUD. Touch instructions explain holding the arrows while dragging the scene with another finger.

The scene also uses substantially less memory while retaining its full visual detail:

| Measured resource | Release 137 | Release 138 |
| --- | ---: | ---: |
| Initial geometry and instance buffers | 186,604,948 bytes | 102,170,510 bytes |
| Isolated scene-construction peak process memory | 835,571,712 bytes | 553,709,568 bytes |
| Three storefront-atlas Canvas backings | 50,331,648 bytes | 41,943,040 bytes |

Geometry construction uses bounded typed chunks instead of large growing JavaScript number arrays. Exact vertex indexing removes duplicate complete vertices while retaining every triangle, attribute and draw order. Expanded geometry comparisons match across eight states, including repeated era changes, Christmas, Retrowave, the hidden-house reveal and actual damage carving. The geometry-buffer saving is **84.4 MB, about 45%**. The isolated construction test lowers peak process memory by **281.9 MB**. It stubs Canvas painting and is not a measurement of total Safari or GPU memory.

The third storefront atlas keeps its original pixel density in a shorter backing canvas. Every production sign cell and transformed UV sample matches the previous release, including a complete redraw with the bundled fonts. This saves **8 MiB of Canvas backing** and an estimated **10.67 MiB of RGBA GPU storage including mipmaps**. These estimates must not be added to the process-memory comparison as one measured total. Canvas source images remain available for graphics recovery.

Viewport changes now coalesce into one size-and-density allocation, and unchanged notifications do not reallocate the drawing buffer. If a recoverable WebGL interruption occurs, the game pauses movement, preserves its current scene and position, and resumes after the browser restores the context. If recovery does not arrive, a visible option lets the player switch to still views. A browser or operating-system process termination cannot be recovered by page event handlers, so the memory reduction addresses a different part of the reported mobile failure.

**Original graphics remains the default**, with the same shadows, resolution cap, artwork, geometry and draw distances. Balanced and Performance remain explicit player choices. No automatic quality downgrade, page-reload loop or removal of game content is introduced.

The [combined verification receipt](tools/reference/mobile-stability-138-checks.json) records exact scene and sign comparisons, production input and graphics-recovery checks, responsive layout review and source hashes. The review browser cannot create WebGL, and synthetic touch checks cannot establish native iPhone callout behavior or physical-device stability. A sustained Safari session on the affected phone remains the final device check.

## Previous update: Lower memory use and optional Graphics settings (release 137)

The game keeps its current appearance by default and reduces avoidable work behind the scenes. The new **Graphics** button in the HUD offers three settings, applies changes without rebuilding the world, and remembers the player's choice on that browser when local storage is available.

| Setting | Appearance and rendering |
| --- | --- |
| **Original**, default | Existing resolution cap of 1.65 device pixels per CSS pixel, with existing shadows and lighting. |
| **Balanced** | Resolution cap of 1.25, retaining shadows. This reduces extra pixel work on high-density displays. |
| **Performance** | Resolution cap of 1.0, with cast shadows disabled. All buildings, textures, signs, draw distances and activities remain. |

No automatic quality downgrade is introduced. The settings panel uses native radio controls in the existing dialog, supports keyboard and touch, and releases held movement on opening. A blocked or full local-storage area leaves the choice active for the current visit. Still-view browsers can save a preference, with an explicit note that it applies to 3D rendering rather than the fallback images.

**Consumed construction arrays are released after their data is copied into the finished meshes.** In isolated production-scene tests with explicit garbage collection, retained JavaScript heap fell from 283,134,696 to 64,642,048 bytes, approximately **218.5 MB less**. Similar savings persist after constructing the modern and Christmas scenes. These measurements stub Canvas drawing and do not represent total browser, artwork or GPU memory.

Known static batches and fixed containers cache their local transforms. Local matrix recompositions fall from 2,519 to 379 per tested scene update, approximately **85% fewer**. Moving lift cabins, vehicles, rotors, arcade seating and the jumping fries keep normal updates. The game also skips unchanged HUD writes and uses indexed element lookup while retaining the original interaction sampling cadence. Static mesh bounding boxes let existing tribute visibility raycasts reject irrelevant geometry earlier; the focused comparison performs approximately **18% fewer triangle tests** with identical discovery results.

The old and new scenes match exactly across eight tested states for geometry and instance data, material properties, visibility and world transforms. Checks include all developed eras, lazy holiday construction, mailbox reveal, damage binding, and repeated mode changes. Existing driving, Space interaction, mailbox, gymnastics-rope and car-song checks pass. These are memory, work-count and behavior measurements, not an FPS promise for every device. The [combined verification receipt](tools/reference/performance-graphics-137-checks.json) records the final source hashes, measurements, browser review and limitations.

## Previous update: Roads through the decades, steadier surfaces and smoother movement (release 136)

Street asphalt now changes with the selected era: **lighter and weathered in the 1980s**, the original finish in the **1990s**, and **darker, freshly repaved-looking pavement in the 2000s**. The treatment follows the existing asphalt across streets, freeways and outdoor paved areas, while lane markings, concrete and interior garage finishes retain their colors. These are visual era cues rather than claims about actual repaving dates.

Closely layered signs and road markings now have a consistent depth preference over their backing surfaces. The camera also reserves more depth precision for distant surfaces. This addresses a reproduced cause of white or alternating-color flashes; other unidentified flashing may have different causes. Normal occlusion remains active, so artwork is still hidden by intervening walls and vehicles.

**Walking and driving are more forgiving beside walls.** A shallow scrape can continue along a clear direction instead of repeatedly stopping. Walking also handles angled surfaces. Cars and long trucks retain their full collision footprints, direct impacts still stop, and every proposed movement uses the existing support and obstacle checks. Clear routes keep their original acceleration and speed.

Focused checks pass 19 road-state cases, 324 layered-surface cases, 324 occlusion cases and 52 movement scenarios. The native depth probe's incorrect backing-surface wins fall from 88 to zero in the tested cases. Movement checks include 5,164 actual driving frames, 800 walking steps and 4,124 independent body-clearance assertions. Existing ramp and vehicle-power checks also pass.

The still-view fallback also reflects the new pavement colors. The refresh covers 79 sheets and 233 era, lighting and mailbox-state cells; 39 existing views gain separate era images, and two parking views gain dedicated classic-era pairs. A final controller audit preserves all 708 prior availability and asset-selection cases and verifies 200 daytime crops against the actual packed image dimensions.

The main 3D runtime adds 4,309 bytes of JavaScript and no geometry, textures or draw calls. The [release preview](tools/reference/roads-depth-collisions-136-preview.jpg) and [combined verification receipt](tools/reference/roads-depth-collisions-136-checks.json) document the changes and their verification. Native scene lighting is approximate, and these checks do not establish browser GPU performance or frame rates.

## Previous update: Mailbox prompt, gym entrances and clear dam approach (release 135)

Approaching the Hayvenhurst mailbox now shows a prominent **Press Space to reveal the three homes** prompt. The same card is clickable and shows **Tap here to reveal the three homes** on touch devices. It appears only within the real interaction range and disappears after revealing the homes or stepping away. Existing saved reveals and discoveries remain valid.

The gymnastics building has working **north and south entrances**, with corresponding signs and connected campus paths. The former west doorway is closed. The public arrival now faces the south entrance. The north spring floor, south foam pit, ropes and other apparatus stay in place.

The high-score board now calls the first-place friend **Major Kim G.**, still with **10,000** fictional points. The ten other names alternate women and men through both columns: Simone Biles, Kohei Uchimura, Nadia Comaneci, Nikolai Andrianov, Larisa Latynina, Sawao Kato, Vera Caslavska, Boris Shakhlin, Olga Korbut and Vitaly Scherbo. This remains a curated tribute with fictional game scores.

Laurel Court and Oaks Cottage move west out of the **northbound Sepulveda Dam jump approach**, with one palm shifted to the side. The clear straight run is **217 m long** and follows the **16.12 m** ramp width. Actual car and long-truck runs verify the route in all three developed eras without using destruction powers. Other neighborhood homes and trees retain their positions.

Inside the courtyard apartments, the named sage-green **THE OLD PLACE / On that mug** door, frame, handle and lettering move **0.93 m left** together. The upstairs apartment door and the main open passage retain their positions.

Focused checks cover 43 mailbox interaction cases, both gym doorways and the sealed west wall, scoreboard readability, 18 completed car/truck launches across three eras, and the shifted apartment lettering. The [release preview](tools/reference/gameplay-access-135-preview.jpg) and [combined verification receipt](tools/reference/gameplay-access-135-checks.json) document the result. Ten fallback sheets refresh 27 cells in 20 image files. Six ordinary/Retrowave scene exports share the same final runtime sources. Browser WebGL is unavailable in this review environment; native material lighting is approximate, and no GPU performance claim is made. Optimization is deferred to the next step.

## Previous update: The Old Place courtyard door (release 134)

The northeast ground-floor door inside the apartment courtyard now has two white lines of lettering on its sage-green panel:

```text
THE OLD PLACE
On that mug
```

## Previous update: Hidden Hayvenhurst homes and gymnastics legends (release 133)

The three houses at the southern end of Hayvenhurst now start hidden. Walk to the sage-green mailbox beside the street apron and press **Space**, or choose **Open mailbox**, to reveal all three homes together. The mailbox has a raised red flag and a **HAYVENHURST** nameplate. The reveal is saved in the existing exploration journal and carries across the three developed eras and later visits when browser storage is available.

Hidden houses have no visible buildings, gardens, map footprints, collision walls or roof supports. Their exploration rows show **Hidden** and a mailbox hint; visiting the empty parcels cannot award house credit. Existing house discoveries remain saved, but opening the mailbox is a new activity. Old house bookmarks lead to the mailbox while it is locked. The journal now has **68 places**, **22 things to try** and **216 total goal milestones**, with no playtime requirement. The mailbox remains intact when Optimus damages nearby scenery.

Inside the Valley College gymnastics building, the high-score board retains **Major Kim G.** in the highlighted first position with **10,000** points. Below it are ten gymnastics legends: **Simone Biles, Nadia Comaneci, Larisa Latynina, Vera Caslavska, Olga Korbut, Kohei Uchimura, Nikolai Andrianov, Sawao Kato, Boris Shakhlin and Vitaly Scherbo**. Their names use two readable columns on the existing board. The displayed scores are fictional game scores, and the selection is a tribute rather than an official historical ranking. [Selection sources](tools/reference/gymnastics-legends-133.md).

Focused production checks cover mailbox inputs and guards, save migration and reloads, exploration and map visibility, walking, driving, flight landings, camera clearance, damage protection and scoreboard layout. The [release preview](tools/reference/hayvenhurst-mailbox-gym-133-preview.jpg) and [verification receipt](tools/reference/hayvenhurst-mailbox-gym-133-checks.json) document the before/after scene and final checks. Browser review uses the still-view fallback because WebGL is unavailable in the review environment; the native scene captures use actual production geometry with approximate lighting.

## Previous update: An exploration journal built around visits and activities (release 132)

The **Explored** button now opens an **Exploration journal** with regional checklists for **68 places** and **21 things to try**. Seven groups cover the Galleria through the decades, neighborhoods, shops and attractions, Valley College and Fashion Square, parks and the airport, roads and rooftops, and the early valley. The place list includes the three southern Hayvenhurst houses, 20 / 20 Video and the gymnastics center. Five existing destinations gain explicit visit goals: Valley Bank's lobby, La Reina's frontage, the Executive parking entrance and roof, and the Imperial rooftop helipad.

Activities credit the game's actual features: browse each of the thirteen shop collections, read the Galleria history wall and a discovered Valley story, greet the Protector, sit at the window booth, complete either elevator ride, climb a gymnastics rope by at least one metre, and change a car song after finding the cassette. Each checklist item carries its era and a clear status; opening and closing the journal preserves expanded sections. Movie props, hidden finds, arcade play, vehicles and time travel retain their existing discoveries.

The thirty-minute playtime objective is removed. Completion now comes entirely from visits, discoveries and successful actions, each counted once. Existing saved discoveries and cassette unlocks carry forward under the same local journal key; old elapsed time is discarded. The percentage reflects the expanded goals and gives more weight to places and activities. No account or network tracking is added.

Focused verification covers saved-progress migration, deduplication, all current place anchors and era gates, real action hooks, journal rendering and the existing audio/interaction controls. The [verification receipt](tools/reference/exploration-journal-132-checks.json) records the production action checks and browser journal review. The cloud browser uses the still-view fallback; action verification executes the production controllers. This update changes the journal and its event hooks without adding scene geometry, image assets or a new rendering loop.

## Previous update: A north-facing house at the end of Hayvenhurst (release 131)

A third photo-inspired house closes the southern end of Hayvenhurst, between the two existing homes and facing north up the street. Its cream-white walls, low hipped roof, brick base, white divided-light windows and west-side garage follow the supplied reference. A broad brick staircase rises through the planted front garden to the recessed entrance, with low retaining walls, brick piers and mature shade trees.

The walking approach joins the existing street-end apron, and a gently turning driveway reaches the garage. Shared plan geometry supplies the visible steps and slopes, walking and vehicle support, roof clearance and tree collision. A new **Hayvenhurst end house** viewpoint and discovery are available in all three developed eras.

The [release preview](tools/reference/hayvenhurst-end-house-131-preview.jpg) and [verification receipt](tools/reference/hayvenhurst-end-house-131-checks.json) record the model, neighboring-house access and updated still views. Native review lighting is approximate and does not measure browser GPU performance.

## Previous update: Roadside billboards, 20 / 20 Video and the Hayvenhurst ranch (release 130)

The All Valley Karate Championship billboard now stands **just east of IHOP**, facing Ventura traffic. This follows Jared's last placement instruction for that sign. The Casa de Cadillac billboard moves **just west of Valley Cleaners**. Both retain their existing supplied artwork, steel frames, lights and era availability.

**20 / 20 Video** is a closed exterior rental store immediately north of Costco. The exact name appears on all four sides. Its navy signs, warm-white walls, coral trim, movie posters, return slot and glazed storefront use one small shared artwork atlas. A parking connection joins Costco's existing north aisle, with an open corner around the existing palm. The store is visible in all three developed eras and has a public viewpoint and discovery entry.

A new **east-facing Hayvenhurst ranch house** stands on the west side of the road, across from the existing southern house. Jared's supplied photograph guides the gray-green vertical siding, low shingle roofs, two front gables, white garage and window trim, brick chimney, dark recessed entry, stepping-stone path, drought-tolerant garden and mature trees. This is an exterior interpretation of the visible photograph; no unseen interior is invented. The existing house remains, and the new driveway and walking path connect through openings in the west sidewalk.

Both properties share their visible geometry plans with walking, car collision, flight, roof support and camera clearance. The original map bounds and neighboring buildings remain. One existing palm in the new house's garden is replaced by the reference-inspired planting; the other 343 district palms keep their exact positions and appearances. The 1980s startup and Space interaction controls from earlier releases remain.

The [release preview](tools/reference/billboards-video-ranch-130-preview.jpg) and [verification receipt](tools/reference/billboards-video-ranch-130-checks.json) record the finished scenes, actual controller and mesh checks, and affected still-view updates. Native scene lighting is approximate and does not measure browser GPU performance.

The release binds 293 runtime files to seven complete environment exports. The visual review covers 15 location frames and 32 refreshed still-view cells across 17 image sheets. Four new image files supply the ranch and video-store arrival views; 248 existing fallback files retain their exact bytes. Focused checks cover sign orientation, billboard clearance, walkable approaches, real vehicle routes, roof support and the retained neighboring house and shops.

## Previous update: Space controls, separated rooftop discoveries and the gym layout (release 129)

**Space is now the primary Interact key**, including getting into and out of cars, riding or leaving a bicycle, using elevators, browsing shelves, inspecting objects and climbing or lowering from the gym ropes. The on-screen prompts, visitor guide and accessibility shortcuts use the same key. A held key does not repeatedly activate an action. The former E shortcut remains available as a compatibility alias.

| Action | Keyboard control |
| --- | --- |
| Interact, enter a vehicle or exit after stopping | **Space** |
| Accelerate | **W / Up** |
| Brake a ground car moving forward and hold it stopped | **S / Down** |
| Reverse after stopping | Release **S / Down**, then press it again |
| Brake in either direction, on a bicycle or in flight | **B** |

The on-screen Brake button remains available. Native buttons and menus retain their own Space behavior, and Space still launches the pinball when its panel is open. Car exits continue to require a stop, a safe landing when airborne, and room beside the vehicle.

**The gymnastics spring floor is on the north side, and the foam pit is on the south side.** The light-blue floor with red trim keeps its full 14.6 m square size, and the pit keeps its 8.5 by 12.55 m footprint. Both climbing ropes and the scoreboard remain in the northwest corner. The rope landing's unused eastern edge is shortened slightly to fit the floor; supported walking routes lead around the pit and across the northern mat.

**The T-1000 and the Ice Cube Field Office discovery occupy separate roof areas.** The complete office and drafting display move well away from the skylight, with the solid roof hiding the office from the atrium. The T-1000 remains on the east-side solid roof, matching the rooftop cassette's clue. Their existing identities and classic-era availability remain.

The [release preview](tools/reference/roof-gym-space-129-preview.jpg) and [verification receipt](tools/reference/roof-gym-space-129-checks.json) record the new layout, roof sightlines and controls checks. The input checks execute the production handlers and vehicle frame code. The browser review checks seven HUD states at six viewport sizes. Native scene lighting is approximate; these checks do not measure browser GPU performance.

## Previous update: Atrium storefronts, smoother edges and a 1980s welcome (release 128)

**New visits begin in the 1980s.** The era buttons, Directory selector and initial scene agree on the original mall, with rust carpet, a brick court and white rails. Explicit links to the 1990s and 2000s still open their requested era. Copied 1990s bookmarks now include `finish=1990s`, so they keep working when opened from the new default. Lighting choices and the existing time-travel rules remain.

**KB Toys now faces the central atrium from Foot Locker's former diagonal storefront.** Foot Locker moves one bay along into the neighboring Limited storefront, and that Limited moves into KB's former bay. Both the 1980s and 1990s use this three-way rotation.

| Store | New location |
| --- | --- |
| Kay-Bee / KB Toys | Foot Locker's former diagonal bay, visible from the central atrium |
| Foot Locker | The adjacent Limited bay toward the central court |
| Limited | KB's former east-facing bay |

The complete toy and shoe rooms move with their entrances, shelves, period merchandise and existing visits. Their familiar period signs remain attached to the same stores. Spicoli's checkerboard Vans display and its film discovery move with Foot Locker. The rooms retain their floor areas and full shelf-wall lengths; KB's tapered room is mirrored to fit its new frontage.

**The original mall's pale carpet edging follows each storefront run continuously.** Joined corners replace the separate strip ends that produced triangular gaps and overlapping wedges. The existing arcade and cinema openings stay open, and the 1990s tile treatment retains its established strips.

**Street joins and road ends now follow coherent pavement boundaries.** Artificial endpoint disks are removed from the public access roads, Hayvenhurst, Fashion Square and Valley College. Bends are rounded, pavement joins meet continuously, and lane and parking paint stops at the junction openings. Southern Hayvenhurst has a compact squared apron connected to the existing driveway and steps; its north end continues into the street. The college's Union and athletic-center walks reach their existing doors. The original palms, basin trees, buildings, gym entrance and intentionally round features such as the fountain, running track and helipads remain.

The former Valley Tailors storefront on Sepulveda now reads **Cea-Lo L.A. Soul Food**. Its restaurant identity uses the existing west-facing building, doorway and sidewalk. This is Jared's requested placement in the reconstruction; the building retains its existing closed scenery interior.

The [release preview](tools/reference/storefront-roads-startup-128-preview.jpg) and [combined verification receipt](tools/reference/storefront-roads-startup-128-checks.json) collect the startup, storefront, merchandise, carpet, road and native-scene review evidence. The focused retail check uses the actual central-atrium standing point and production geometry to verify both new signs, entrances, shelf contents and the moved film discovery.

Verification includes **thirty approved final scene views** and **fourteen additional startup/seasonal fallback samples**, all bound to the same frozen source. The focused startup run passes sixteen actual bootstrap cases, and the time-travel/portal check passes separately. The still-image refresh replaces 166 files and adds two AVIF companions across 84 sheets and 167 visible cells; the other 110 catalog files remain byte-identical. All 289 runtime files match the frozen manifest.

**Known verification limitation:** the wider controller suite stops after twenty-nine completed sections at an inherited Perry’s Pizza fixture that expects the restaurant in both classic eras. Perry’s existing bookmark is 1980s-only, and the unchanged controller sends visitors to the current food court when changing decades there. The retained release-127 source has the same bookmark and routing functions. The focused startup, time-travel and requested-change checks pass; a complete-suite pass is not claimed. Native scene lighting is approximate, and these checks do not measure browser GPU performance.

## Previous update: Gymnastics, car music and three films at La Reina (release 127)

**The college's former Arts & Humanities block becomes a larger, enterable Gymnastics building.** Jared's two interior photographs guide the open training hall: blue landing mats and spring floor, red runways, a foam pit, black roof trusses, yellow overhead ducts, balance beams, uneven bars, a high bar and a vault station. The model adapts those features to the game's campus and leaves a continuous route from the west entrance through the equipment. The training hall appears in all three developed eras.

**Two ropes in the northwest corner can be climbed individually.** Walk beside either landing mat and press **E**, or choose **Climb rope**. Hold **W / Up** to climb and **S / Down** to descend; releasing the controls holds your height. The forward and backward touch buttons do the same. Press **E / Lower to mat** for a controlled descent to the landing mat. Drag to look around, or use left and right to turn while climbing. The nearby authored game scoreboard puts **Major Kim G.** in first place with **10,000** points; it is an in-game detail, not a recovered competition record.

Use `#gymnastics-building` for the west entrance, `#gymnastics-interior` for the training floor, or `#gymnastics-ropes` for the northwest ropes and score board. **This release supersedes release 126's gymnastics deferral.** The existing campus architecture and original institutional and athletics artwork remain around the new gym.

**Finding the rooftop cassette unlocks Next song in the driving controls.** The saved `roof-mixtape` discovery keeps the selector available when you return to a vehicle. It cycles through the three existing tracks, **Galleria mix**, **Saxophone Sunshine** and **Neon Sunset Drive**, with a visible song counter and an accessible song/state announcement. Music that was deliberately paused stays paused, and Sound off stays muted when you select another track. The cassette's existing player and After Hours discovery trail continue to use the same soundtrack.

**La Reina advertises three fun films in every decade, with a different poster for each film.** All three titles appear on every marquee face, and each existing three-case foyer bank displays the complete selection.

| Era | La Reina program |
| --- | --- |
| 1980s | *Ghostbusters* (1984), *The Goonies* (1985), *The Princess Bride* (1987) |
| 1990s | *Home Alone* (1990), *Men in Black* (1997), *The Mummy* (1999) |
| 2000s | *Shrek* (2001), *School of Rock* (2003), *Finding Nemo* (2003) |

The nine selections are distinct and do not overlap any of Pacific Four's twelve active films or poster titles. The current ArcLight model has cinema branding without a movie program or film-title posters. [The film notes and primary sources](tools/reference/la-reina-programs-127.md) explain the selections and the inventory check. These are curated decade favorites with original display illustrations, not claims about La Reina's actual bookings or later operating history. The theatre retains its existing building, marquee mounts, booth and neon script.

The [release preview](tools/reference/gymnastics-car-music-cinema-127-preview.jpg) and [combined verification receipt](tools/reference/gymnastics-car-music-cinema-127-checks.json) collect **eighteen approved native scene views**, including the gym at night, and **forty-two responsive UI cases** across seven states and six viewport sizes. Focused checks exercise the actual rope, vehicle and audio controllers. The scoped still-view refresh updates twenty image files across ten sheets and fifteen visible cells; six files are new gym views, and 256 existing files remain byte-identical. All 283 production source files match the frozen source manifest. Native lighting is approximate, and these checks do not measure browser GPU performance. The [La Reina artwork gallery](tools/reference/la-reina-programs-127-gallery.jpg) shows all nine posters and all three complete marquee programs.

## Previous update: After Hours on the roof, neighborhood details and clearer controls (release 126)

**The rooftop cassette is now Galleria After Hours, a playable keepsake and a small discovery trail.** Its Play/Pause and Next controls use the existing Galleria soundtrack, which can continue while you explore. Flip to Side B to read the hidden note, then follow its directions to the solid roof east of the skylight and look down. Inspecting the cassette, reading its note and finding the T-1000 together complete the After Hours signal discovery. The fictional 1986 story is an invented nostalgic detail.

**The T-1000 appears in both the 1980s and 1990s.** The cassette cabinet remains west of the skylight, and the silver puddle with its partly emerging face remains on the east side. Choose **Galleria roof** in the Directory and use the north parking stairs, or open `#roof-service-landing` and `#liquid-metal` in either classic era. **Bird’s-eye view** still leads to the separate Executive Tower rooftop.

**The footer now shows WASD and the four arrow keys in compact key boxes.** A matching `↑ + ↑ = 2×` graphic says “tap, then hold,” matching the existing double-press speed control. The normal walking pace reads **On foot** instead of Walkthrough. The smaller driving panel retains speed in mph, special actions and Exit, with flight controls when needed. While a ground vehicle is moving forward, Down, S or the touch backward control brakes with the same strength as Space. Holding backward keeps the vehicle stopped; release and press again to reverse. Space braking, reverse speed tiers and aircraft controls retain their existing behavior.

Neighborhood additions include **The Madison**, a two-story apartment building between Mission Insurance and Union Bank Plaza; a north-facing **MNOP** door on the tan Sepulveda apartment building; and the exact lowercase lettering **on that mug** on the existing courtyard apartment door. These are user-directed placements within the compressed reconstruction. The RTD stop pole sits behind its printed sign faces, and a straight line of painted arrows follows the dam’s existing southern approach into the north launch ramp.

**Release 126 introduced one La Reina film per era:** *Blade Runner* (1982) in the 1980s, *Jurassic Park* (1993) in the 1990s and *The Dark Knight* (2008) in the 2000s. Release 127 supersedes that bill with the three-film programs above. These were curated decade selections, not claims about the theatre’s actual bookings or later operating history. [The neighborhood notes](tools/reference/neighborhood-identities-126.md) preserve the release-126 placement and artwork choices.

The proposed gymnastics and LAVC work was deferred at Jared’s request in release 126, when the college and gym source remained byte-identical. **Release 127 supersedes that deferral with the Gymnastics building and rope activity described above.** The [release-126 preview](tools/reference/rooftop-neighborhood-controls-126-preview.jpg) and [verification receipt](tools/reference/rooftop-neighborhood-controls-126-checks.json) cover sixteen approved native scene views, twenty-four responsive UI cases and focused controller checks. Thirty-two fallback image files refreshed sixteen sheets, fifty-five era/time cells and fourteen public cameras; the other 238 files in that fallback catalog remained byte-identical.

## Previous update: New shops, a straight food court and clearer signs (release 125)

**Sunglass Hut and Things Remembered now fill the empty upper-floor pocket between Vince’s Pets and Donna’s Hallmark.** Both enclosed-mall eras have furnished, browsable interiors, with sunglasses, an engraved frame and a presentation clock. These two tenant placements are reconstruction choices. The main Hallmark front and the nearby phone alcove remain accessible.

**The 1990s food court’s east storefront wall is now one straight line.** Paradise Bakery & Café is removed, and the seven remaining eastern restaurants each have about 4.81 metres of frontage. The restaurant backs absorb the irregular outer perimeter instead of exposing a zigzag public wall. All twenty-nine dining tables remain, along with the open arcade approach and the north and south food banks.

Hot Dog on a Stick uses the older playful lettering, vertical ON/A oval and red, yellow and blue neon treatment in both classic eras. [The source notes](tools/reference/hot-dog-period-sign-125.md) distinguish the period brand drawing and later physical-sign references from the adapted model fascia. The suspended Time-Out sign faces the dining room, and both sides of Mulberry Street’s projecting sign read correctly. The broken telephone booth is now tucked into the alcove between the Chipyard and Vince’s Pets, clear of the Pacific Theatres walkway.

[Preview the finished changes](tools/reference/shops-food-court-125-preview.jpg). [The verification receipt](tools/reference/shops-food-court-125-checks.json) records focused walking, storefront visibility, merchandise, sign orientation and native scene checks.

### Rooftop behavior recorded in release 125, superseded by release 126

In release 125, the **rooftop mixtape** was an invented nostalgic keepsake whose two label faces mentioned a 1986 date, Ventura, Camarillo and meeting at the glass after the last show. Inspecting and flipping it recorded a discovery, but it did not play audio or unlock another object. **Release 126 replaces that inspect-only behavior with the player and joint discovery trail described above.** The cabinet remains on the west side of the skylight. [Open its rooftop view](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/?finish=1990s#roof-service-landing).

In release 125, the **T-1000** appeared only in the 1990s. **Release 126 extends it to both classic eras.** Its small silver liquid-metal puddle and partly emerging face remain on the solid roof east of the skylight. Walk around from the cassette cabinet to the opposite side and look down. [Open the T-1000 view directly](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/?finish=1990s#liquid-metal). The Directory’s **Galleria roof** route uses the north parking stairs; **Bird’s-eye view** belongs to the separate Executive Tower rooftop.

## Original department-store signs at the corridor ends (release 124)

**Robinson's and May Company now use their recognizable original-style brand lettering.** Six existing signs cover Robinson's on all three mall levels and May Company at the ground-floor entrance and the two upper corridor ends. Robinson's uses the compact title-case outline traced from a dated 1983 advertisement; May Company uses its geometric lowercase California logo with the smaller `company` beneath it. The signs appear in both enclosed-mall eras, with the existing parking directions kept separately readable.

The logos retain their natural proportions and use the existing textures and sign mounts. [Source and design notes](tools/reference/anchor-store-signs-124.md) distinguish the period artwork from the model's adapted fascia colors and placement.

[Preview the installed corridor signs](tools/reference/anchor-store-signs-124-preview.jpg). Twelve mounted views were reviewed across both classic eras, and the four affected still-image sheets were refreshed. [The verification receipt](tools/reference/anchor-store-signs-124-checks.json) records preserved geometry and unrelated sign artwork.

## Previous update: Period stores, modern logos and a fuller Fashion Square (release 123)

**Comic City fills the unsigned 1980s storefront beside the first-floor stairs.** It occupies the same room as the 1990s comic shop and carries the existing 1980s comic collection. B. Dalton has twelve ordinary books published by 1989, with novels, classics and science titles, readable covers and author details. Software Etc. now occupies its existing second-floor room in both decades, with the complete early game and hardware collection available in the 1980s.

**Software Etc., Radio Shack and Kay-Bee / K·B use researched period logo forms.** The early Software Etc. sign includes its B. Dalton association, while the later sign uses the circular ETC mark. Both Radio Shack signs use its classic cut-counter lettering. Early Kay-Bee has the soldier identity; later K·B has the red and yellow wordmark documented in 1997. [The reference notes](tools/reference/classic-retail-signs-123.md) distinguish dated evidence, color interpretation and the requested early tenant placements. [The period sign gallery](tools/reference/classic-retail-signs-123-gallery.png) and [B. Dalton book gallery](tools/reference/b-dalton-books-123-gallery.png) show the actual production artwork.

**The OpenAir Galleria's active store signs now have individual brand artwork.** The collection includes Starbucks' green and white ring badge, the earlier red and blue 24 Hour Fitness oval, Tower Records, The Cheesecake Factory, DSW, ArcLight, El Torito, Ben & Jerry's, Robeks, Burke Williams and P.F. Chang's. Existing tenant placements and storefront dimensions remain. Reference dates span the modeled period and later appearance records; this is a recognizable reconstruction, not a newly verified opening-day tenant list.

**Fashion Square's two blind shopping arms become occupied retail wings.** Ten new glazed merchandise displays face the central court, bringing the total to twenty fronts. Books, shoes, clothing, jewelry, gifts and other displays give the former corridor ends a purpose. Both entrances, the continuous north-south walking route and the fountain remain. Six benches move onto that useful through route.

**The Galleria Lane sign no longer stands in the 405 on-ramp.** Its southern blade is mounted along the retaining wall, and the post is removed from the traffic lane. The correction applies to all three developed eras and leaves the driving surfaces unchanged.

Open [1980s Comic City](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/?finish=1980s#comic-city), [1980s Software Etc.](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/?finish=1980s#software-etc), or [the 2000s Starbucks storefront](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/?finish=2000s#modern-starbucks).

The [combined scene preview](tools/reference/retail-signs-123-preview.jpg), [mounted classic signs](tools/reference/classic-retail-signs-123-mounted-preview.jpg) and [mounted modern signs](tools/reference/modern-store-signs-123-mounted-preview.jpg) show the completed installation. The [modern source notes](tools/reference/modern-store-signs-123-sources.md) and [portable release receipt](tools/reference/retail-signs-123-checks.json) record the evidence, focused checks and image refresh. Starbucks and Burke Williams now have clear direct arrival views from the promenade. Relevant checks include `check-retail-eras.mjs`, `check-classic-retail-controller.mjs`, `check-modern-store-signs.mjs --canvas`, `check-fashion-square.mjs --scene-walk-only`, and `check-sky-fallback.mjs` in `tools/`.

## Previous update: Open 1990s food court (release 122)

**The renovated food court is one open dining room with its restaurants against the perimeter.** The projecting inner return in front of Time-Out is removed. Sbarro occupies the first east-wall bay immediately beside the arcade's right wing, followed by Cinnabon. Hot Dog on a Stick and Paradise Bakery continue along the diagonal exterior wall. The complete arcade room and Sam Goody retain their existing geometry, and several public approaches lead directly to the arcade across the open dining floor.

**Perry's Pizza and Swensen's Ice Cream now appear only in the 1980s Food Park.** Thirteen full-size restaurants surround the renovated dining room, with the adjacent Chipyard bringing the later roster to fourteen identities. Fronts range from 4.03 to 6.93 metres wide, including three wider south-side restaurants. Twenty-nine four-seat tables remain. The Galleria history sign moves to the southwest end wall near the Gap, with its original artwork and a clear reading position. The original 1980s food geometry and the release 121 storefront corrections remain intact.

## Previous update: Storefront visibility and corrected placements (release 121)

**More storefronts face the central walks in both the 1980s and 1990s.** Donna's Hallmark and Vince's Pets use their outward-facing third-floor fronts. Helen Grace Chocolates faces the central stair approach in the 1980s, with Swiss Jewelers on the same face in the 1990s. Miller's Outpost and Galleria Fitness Center exchange ground-floor fronts. Radio Shack's complete shop moves to Judy's former second-floor location, while Judy's takes the former third-floor Radio Shack frontage. Miller's and Radio Shack keep their full-size interiors, merchandise and working entrances; their exterior and interior bookmarks follow the moved rooms.

**The Food Park sign corrections apply only to the 1980s.** Sandwiches Unlimited moves beside Orange Julius, Mexican Dan's and its existing menu move between Kaboby and Perry's, and Amir's Falafel takes the former Mexican Dan's face. Belgian Waffle fills the visible north face vacated by Amir's using the artwork already prepared from the supplied PDF. The collection now has seventeen active primary signs and two optional designs. That release preserved the food-court footprints, counter fittings, film displays and then-current 1990s restaurant layout. These are interpretive presentation choices guided by Jared's corrections, not newly verified historical lease assignments.

Run the focused placement, visibility, room and circulation check with `node tools/check-storefront-visibility.mjs`. The [1980s design and placement notes](tools/reference/food-signs-1980s.md) record the exact food-front overrides and their evidence limits.

## Full-width 1990s food court and signs

**Thirteen restaurant fronts surround the open dining room along its north, east and south perimeter.** They range from 4.03 to 6.93 metres wide. The eight-bay east row follows the retained vertical wall, diagonal exterior and lower return, with 4.2 metres of interior depth. Three wider restaurants occupy the south bank against the Gap's northern partition. The former inner return no longer divides the room or conceals Time-Out. Twenty-nine four-seat tables remain in the center and atrium terrace. These are model dimensions and placements guided by Jared's corrections.

**Fourteen later-era food identities have individual sign artwork**, including the adjacent Chipyard. Period-reference designs cover Sbarro, Panda Express, Cinnabon, Mrs. Fields, Paradise Bakery, Dairy Queen and El Pollo Loco; California Crisp and China Inn have qualified reconstructions. Orange Julius, Hot Dog on a Stick, Amir's and Yanagi retain their established identities, with refreshed lightbox treatments where appropriate. Suspended Sbarro and El Pollo menus describe their active restaurants. Perry's and Swensen's remain available in the original 1980s era.

Open [the 1990s food court](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/?finish=1990s#food) or [the surrounding storefronts](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/?finish=1990s#food-court-signs). [The artwork gallery](tools/reference/food-signs-1990s-gallery.png) shows all fourteen installed signs at their current mounted proportions. [The design and source notes](tools/reference/food-signs-1990s.md) distinguish documented period identities from interpretive Galleria placements and less certain logos. The release 120 artwork pass originally installed sixteen later identities; release 122 removes Perry's and Swensen's from that selection. The release 121 original-era placement corrections are described above.

## Colorful 1980s Food Park signs

**Seventeen original-era food businesses now have individually reconstructed primary signs, with two further designs available as options.** The supplied eighteen-page logo reference guides the colors, lettering and framing: gold Perry’s marquee letters, the rounded orange Julius wordmark, Kaboby’s blue sword logo, multicolored Mexican Dan’s lettering, Swensen’s ornamental orange-and-yellow name, and the original Chipyard cookie mascot. Belgian Waffle adds yellow-green lettering and warm bulbs on the north row. The remaining fronts have their own illuminated, timber, deli or bakery treatments. Open [the 1980s food-court signs](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/?finish=1980s#food-court-signs) to see the collection in place.

The artwork favors the colorful 1980s experience Jared requested rather than an exact opening-day snapshot. [The source and design notes](tools/reference/food-signs-1980s.md) distinguish period trademark traces, partial Galleria film references, undated branch references, and interpretive designs where no clear historical logo has been identified. Smooth Moves Frozen Yogurt and Fast & Natural remain the two unallocated options. Each active business has one primary sign. The original release 119 pass supplied sixteen installed signs and three optional designs; release 121 activates Belgian Waffle and updates the selected sign and menu mounts while retaining the food-court footprints and counter fittings.

[View the complete nineteen-design artwork gallery](tools/reference/food-signs-1980s-gallery.png).

## Third-floor food court

**The 1990s food court is a broad central dining room, with food storefronts along its north, east and south sides.** The eastern restaurant frontage is one straight line, with seven enlarged bays and the retired Paradise Bakery & Café omitted. Jared's follow-up recollection and reference photographs correct the earlier narrow passage and the later missing east-side stores. Clearing the former stall islands and relocating Time-Out returns a substantial part of level three to open dining. Twenty-nine four-seat tables fill the middle and atrium terrace. Cream marble with green and terra-cotta insets, seasonal flowers, transparent balcony panels, dark framing and brass handrails complete the brighter remodeled space. The structural columns, atrium, elevator and principal escalators remain.

**Time-Out occupies the north side, east of Sam Goody, with California Crisp and Orange Julius between them. Sbarro is immediately beside its right wing.** The inner return that previously screened the arcade is removed. Its complete room, cabinets, entrance artwork, featured game, scoreboards and sound retain their shared placement. The 1980s arcade keeps its original position. Switching decades inside either arcade carries the walker to the corresponding position and heading in the other room. The Galleria history display mounts on the west end of the south bank near the Gap, clear of restaurant fronts and public walking space.

Open `?finish=1990s#food` for the central dining room and arcade view, `?finish=1990s#food-court-seating` for the atrium terrace, or `?finish=1990s#arcade` for the relocated Time-Out entrance. Restaurant displays, film props, discovery targets, the directory map and walking boundaries follow the selected era. Perry's and Swensen's associated film displays and bookmarks belong to the 1980s; switching forward from either original-only stop arrives in the open renovated food court. Public links and Directory arrivals resolve the same coordinates, including already-resolved and cross-era bookmarks.

**The 1980s Food Park retains its irregular original layout.** Its traced footprints follow Jared's supplied drawing, with the current sign mounts incorporating his subsequent visibility corrections. Each active business carries one principal storefront sign and the colorful reference-based artwork described above. The red carpet, white pipe rails, reddish chair backs, tiled planters and small indoor tree remain in the original mode. Open `?finish=1980s#food-court-signs` to compare the earlier arrangement.

The reconstruction follows [the supplied research brief and subsequent layout corrections](tools/reference/food-court-renovation-1992.md). The reported main corridor is treated as circulation through an open dining room. Jared's corrections establish the three-sided frontage and arcade adjacency; exact bay widths, table counts and lease assignments remain modeling choices. The supplied full and cropped reference photographs are preserved beside the brief. The eastern light cove sits above the stores, with no full-height blank screen concealing their fronts. `foodCourtRenovation.eastTerminus` supports `open-bright`, `opaque` and a provisional high internal `glazed` transom without asserting a newly cut exterior window. No stair is deleted without evidence identifying the flight.

## Courtyard apartments east of Sepulveda

**A photo-based two-story apartment complex faces south from the north side of the street leading toward Valley College, east of Sepulveda and south of Costco.** Its pale ivory walls, gray-green siding, dark-framed windows and stacked solid white balcony fronts follow the supplied street photograph. Stepped terracotta hip roofs cover the front bays and smaller courtyard sections; the broad side and rear roofs have the pale flat surfaces and small service units visible in the aerial reference.

Front hedges and leafy trees frame a stepped entrance into the open central courtyard. The compact property fits between the existing neighboring homes and palms, with its entrance path connected to the street. Open `#courtyard-apartments` for the south-facing frontage or `#courtyard-apartments-court` for the inner courtyard. The shared exterior appears in all three developed eras.

## Newcastle Towers at the western edge

**The photo-based Newcastle Towers apartment complex stands directly west of Genesta Park, with its back at the western border and its entrance facing east toward the park.** A broad lawn and walkway separate its frontage from the basketball court, which sits on the eastern side of the park with its baskets running north to south. Both places remain north of Ventura. The apartment's three-story frontage has warm beige stucco, olive-gray balcony bands, dark iron railings and ornamental curls, white-framed windows and tall palms. The portrait hanging sign follows the supplied close-up: a pale gray board, inset border, green 5415 oval, serif Newcastle Towers lettering, amenity lines and separate NO VACANCY insert, suspended from a slender black post with chains and ornamental curls.

The central entrance leads into shared outdoor space with a long turquoise pool, pale deck and dark pool fence, followed by a leafy garden with paths, pale stones, shrubs and light-barked trees. Switchback stairs connect both upper galleries, and the front path joins the approach from Genesta Park. The supplied photos guide the architecture and planting, with a compact courtyard arrangement fitted to the requested game location. Open `#newcastle-towers` for the front entrance or `#newcastle-courtyard` for the view from the first upper gallery. The complex appears in all three developed eras and brings the exploration catalog to 56 areas.

## Eastern neighborhood house

**A photo-based golden-yellow two-story house faces west near the far eastern edge of the green playable district, between Fashion Square and Valley College.** Its front driveway connects to East Valley street. The supplied photos guide its offset gables, warm charcoal roofs, cream trim, sage-green door and shutters, curved black balcony railing, open covered driveway, broad shade trees, terracotta flowerpots and rose-beige paving. The brighter honey-gold palette and warm porch lanterns follow the cheerful appearance of the reference photograph. A rounded rectangular pool sits in the rear garden.

The whole property fits inside the existing green boundary, with the easternmost planting about 0.85 m from its edge. Open `#eastern-house` for the west-facing facade. The shared exterior appears in all three developed eras. That release brought the exploration catalog to 55 areas. Cars and ordinary vans can enter and reverse out of the carport; taller trucks stop at its actual roof.

## Southern Hayvenhurst house

**A photo-based split-level house stands on the east side of Hayvenhurst's southern turnaround.** Follow the street all the way south from Ventura to find its tan facade, double garage, projecting upper story and large white-framed tan panel. Tall palms frame the driveway and raised stone entrance steps. Warm brown hip roofs cover the upper story and asymmetric lower wings around a curved courtyard pool, with hedges, a date palm and flowering vines completing the garden. The upper roof has a slightly higher ridge so its slope remains visible from the street above the cream fascia.

The model follows the supplied street and aerial photographs while using the requested compact game placement. It appears in the three developed eras. Open `#hayvenhurst-house` for the street-side view. Its driveway meets the turnaround, and the stone steps rise to the closed garden gate. That release brought the catalog to 54 areas, with the existing 31 Easter eggs and 48 vehicles.

## Sepulveda apartments, restored Ventura frontage and clearer map edges

**The new apartment complex stands across Sepulveda from Fire Station 88, just south of the college entrance road.** Its west-facing exterior follows Jared's supplied photograph: a broad tan two-story facade, shallow brown roof, central entrance gable, white-framed windows, green front lawn, hedge-lined path, tall feather palms and dense tropical planting. The entrance approach and front garden remain open to explore. The building appears in all three developed eras, with a neutral map label and no invented apartment name or street address. Open `#sepulveda-apartments` for its street-side viewpoint.

**The 76 station moves about three car lengths east toward the 405.** Its store, pumps, canopies, orange globe, price sign and both driveways move together, following Ventura's angled curb. The full shift is 15.5 meters east.

**The original two building blocks along Ventura's north side are restored.** Fashion Square moves 37.2 meters north, behind that frontage and closer to the freeway. Its architecture keeps the same dimensions, the Ferrari follows its front parking lot, and both the Ventura and East Valley entrances remain connected. A shorter rear parking strip and broader north junction keep the mall clear of the 101 and preserve truck access. The playable map keeps its compact dimensions.

**Green terrain now ends at the driving boundary on every side of the map.** The western and southern edges previously showed another 31 meters of green beyond the invisible movement limit. Those strips now match the gray off-map scenery. Focused production-controller checks verify car and long-truck contact with all four edges, then straight and turning reverse escapes. A perimeter scan found no remaining unexplained empty-grass collision in the checked area.

## Previous update: compact northern map, closer airport and stadium jumps

**Van Nuys Airport moves about 454 meters south, to roughly Costco's latitude.** Its runway, buildings, parked planes, signs, helipad and Airwolf keep their existing sizes and arrangement. The western river bridge connects to a shorter airport approach, while Burbank Boulevard bends around the airport's north side. The airport remains north of the recreation area and the 101.

**The northern edge moves 341 meters south**, reducing the playable map's area by about 21.5% while retaining the complete college and Monarch Stadium. The visible green terrain, movement limits and regional map meet the new edge together. The Los Angeles River still reaches the gray scenery at the unchanged eastern boundary.

The smaller district retains **62 houses, two broad open fields and 336 palms**. Remaining houses keep their original positions and IDs, with unfenced grass routes between them. The saved destruction grid also stays fixed, preserving the positions of existing holes and passages.

**Monarch Stadium's bleacher update lets cars continue off the stands into a jump.** Drive up either set of bleachers and keep moving over its open edge; departure follows the slope, then uses the existing airborne movement and landing behavior. No extra ramp or button is added. Uphill, side, reverse and slow departures pass the production driving checks, alongside the existing 48-vehicle regression.

**Angelyne's billboard moves off Ventura**, to the east side of Sepulveda opposite Castle Park, north of the 101. Its original artwork and structure are retained. Her pink Corvette remains along Ventura near the dry cleaner, opposite Mulberry Street Pizza.

## Previous update: scattered homes, helicopter glide and Corvette drift

The preceding update added **108 houses**: ranch homes, Spanish bungalows, midcentury homes and Craftsman homes, with varied stucco, roofs, windows, porches, chimneys and colored doors. An informal one-acre spacing produced centers about 64 meters apart where land was available. That layout included four larger open fields; the northern trim now retains 62 houses and two fields as described above. Wide, unfenced grass corridors remain between the homes. Parks, recreation grounds, road approaches, vehicle pickups and jump landings stay clear. The houses appear in the three developed eras and have closed interiors. Their footprints also appear on the regional map.

**Airwolf has its own helicopter handling.** It accelerates smoothly, banks into turns while its flight path catches up, and glides when the accelerator is released. The glide settles into a stationary hover. Hold **Space** or the **Brake** button for a quicker stop. Height changes ease in and out, and the existing **F**, **R/C**, direction and tap-speed controls still apply. The DeLorean keeps its direct hover-car handling.

**Angelyne's pink Corvette drifts automatically in faster powered turns.** Its nose turns ahead of its travel direction, allowing the rear to swing outward. Ease off, countersteer, or brake to regain grip. Low-speed turns, reverse and parking retain traction. The HUD displays **Drifting** while the slide is active; no extra power button is needed. Find the Corvette along Ventura near the dry cleaner, opposite Mulberry Street Pizza.

The original 108-house release added 58,896 non-snow triangles to static scenery batches, with no image textures, lights or animation loops. The retained houses use the same construction. Nearby-cell collision queries share the visible walls, sloping roofs, porch headroom and chimneys. Checks for that release covered actual off-road routes, complete vehicle clearance, helicopter coasting and landing, Corvette slide recovery and the existing vehicle abilities.

Optimus can smash passages through the houses across the full map. The house update expanded the destruction grid to cover the northern, eastern and western neighborhoods while preserving existing saved openings in exactly the same locations. The compact-map update keeps that saved grid unchanged.

## GTA billboard, corrected Ventura frontage and dam boost

Jared's supplied **Grand Theft Auto: Sherman Oaks** artwork now appears on a billboard on Sepulveda's east side, across from the Galleria's northern end. The original image is retained without cropping or redrawing. **Valley Vote** stands on Sepulveda's west side opposite Mobil. Both signs are visible in all three developed eras; the campaign billboard is no longer hidden with the enclosed mall when visiting the 2000s.

**Genesta Park is west of Encino Executive Plaza at 16501**, near the map's western edge on Ventura's north side. Its full basketball court, nine oaks, picnic tables, benches and walking paths move together. CVS and FedEx now stand along Ventura with south-facing signs and continuous paved forecourts from the north curb. Their interiors remain closed.

The large east ramp from Sepulveda Dam has been removed completely. Four yellow chevrons mark a **boost strip on the existing dam crest**. Drive east over its edge to receive an automatic forward and upward boost across the 405, then land in the clear area north of the Galleria. No button is required. The original north jump remains available.

The nearby **Recreation access** road and vehicle tunnel move about 36 meters north to line up with the existing East Valley street. The continuous road runs west across Sepulveda, under the 405, and into the recreation area. The former vehicle opening has solid retaining walls again. The historic Camarillo pedestrian tunnel keeps its separate location and era rules.

## Restored map size and compact eastern district

The playable map has its original eastern boundary again. The temporary 249.55-metre extension is removed, and the Los Angeles River reaches the gray, undrivable scenery at that edge. Walking, driving, aircraft, the natural landscape and the regional map share the restored boundary. The visible green terrain ends there too, without a green strip closing the river mouth.

**Costco is now 62 metres wide and 62 metres deep**, down from 156.55 by 82.15 metres. Its warehouse is about 2.5 times narrower east to west and occupies about 30% of its former area. The smaller parking lot keeps the Sepulveda entrance, recognizable signs, front parking aisle and rear loading access opposite Wendy's.

**Valley College now runs north to south.** The academic buildings remain east of the fire station and north of the river. The full-size ten-lane track, football field, bleachers and athletics buildings move north beside the smaller Costco, with the field rotated a quarter turn. A new campus approach connects the athletics grounds to the existing northern road. The East Valley loop and river bridge remain open.

**Fashion Square also fits inside the restored map.** Its two anchors, central concourse, fountain and parking drives occupy a narrower parcel, with the existing north and Ventura entrances retained. The Ferrari remains in the mall's front lot. Named Ventura landmarks and the complete 48-vehicle collection are retained.

## Sherman Oaks Fashion Square

**Sherman Oaks Fashion Square sits behind the restored Ventura frontage, south of the 101 and east of the 405.** Turn north from Ventura just west of Casa de Cadillac to reach its southern parking entrance. The northern entrance connects to the East Valley road. A perimeter drive links the two approaches and the parking courts.

The compressed mall has two substantial pale department-store anchors, a glazed central entrance, a walkable ground-floor concourse and a skylit center court with a circular fountain, palms and seating. The east anchor borrows the photographed arched glazing and curved blue-gray canopy; the west anchor has the broad rounded facade. Individual shop and anchor interiors are closed, while the main concourse and outdoor grounds can be explored. The building reuses the game's batched mall-construction helpers, materials and sign techniques.

Bullock's and The Broadway identify the anchors in the 1980s and early-1990s interpretations. Macy's and Bloomingdale's identify them in the 2000s. The shared skylit architecture combines photographed details from different periods; it is a compact game interpretation, not an exact reconstruction of the earlier open-air center. The developed mall disappears in the natural landscape.

**Ferris Bueller's Ferrari is parked in the front lot, west of Fashion Square's main entrance.** Walk beside it and press E to drive. Its existing movie identity, plate, racing ability and discovery are retained.

| Fashion Square viewpoint | Direct bookmark |
| --- | --- |
| Main entrance and parking court | `#fashion-square` |
| Skylit concourse and center court | `#fashion-square-court` |

The two mall discoveries brought the catalog to **52 areas**; the new apartment garden above brings it to **53 areas**, alongside **31 Easter eggs and 48 vehicles**. Both bookmarks retain the selected developed era, and the regional map shows the mall and its approaches. The Directory retains ten main starting destinations.

Architectural references include [MTRDC's photographed interior](https://www.mtrdc.com.au/nacht), the [City Planning existing-site photographic figures](https://planning.lacity.gov/eir/FashionSquare/DEIR/Figures/FashionSquareExpansionProject_EIR-Figures.htm), the [original contractor's 1996 renovation photographs](https://collections.lib.purdue.edu/pankow/Phase2/folder4.pdf#page=10), and the [official mall site](https://www.westfield.com/en/united-states/fashionsquare). Reference photographs guide the modeled forms and are not used as building textures.

## Los Angeles Valley College

**Los Angeles Valley College occupies the airport's former neighborhood, east of LAFD Station 88 and north of the Los Angeles River.** Its academic quad remains in the vacated parcel, while the athletics grounds sit to the north beside Costco. From Sepulveda, turn east directly opposite the fire station onto the college entrance road. Use the East Valley loop's northern connector to reach the stadium entrance; the road along the academic campus's eastern side remains open.

The compact campus includes a pale two-story library with a rust-red clerestory and a long shaded colonnade; classroom wings around landscaped lawns and paths; the Student Union's elevated yellow wing and shaded plaza; and Monarch Stadium with a teal running track, marked football field, bleachers and an athletics building. Those retained buildings provide exterior scenery and open outdoor circulation. Release 127 replaces the former Arts & Humanities block with the enterable Gymnastics training hall and its two climbable ropes. The campus appears in all three developed eras and disappears in the natural landscape. Its mixed-period architecture and compressed placement follow Jared's requested game layout, rather than a surveyed historical campus plan.

| Campus viewpoint | Direct bookmark |
| --- | --- |
| Los Angeles Valley College and academic quad | `#valley-college` |
| Monarch Stadium and athletics grounds | `#monarch-stadium` |

Both bookmarks retain the selected developed era and have current rendered still views for browsers without WebGL. The college update added two campus discoveries, reaching **50 areas** before the Fashion Square expansion above. The Directory retains its ten main starting points.

The college signs use Jared's supplied institutional and athletics images directly, preserved unchanged in `valley-college-art/institutional.png` and `athletics.jpeg`. Reference photographs came from the library's [structural engineer](https://www.saifulbouquet.com/portfolio/library-learning-resource-center/) and [builder](https://www.kempbros.com/projects/los-angeles-valley-college-library-and-academic-resource-center), the [Student Union architect](https://lpadesignstudios.com/projects/los-angeles-valley-college-monarch-center), the district's [Monarch Athletic Center gallery](https://www.build-laccd.org/projects/lavc-monarch-athletic-center/), and the [stadium's venue listing](https://facilities.facilitron.com/5f31d295b9a6ad00315b4eff). Those photographs guide the models; they are not pasted onto the buildings. Both supplied logo files are embedded by the one-file offline exporter.

## Target, Wendy's, Costco and the Ventura storefronts

**Target is just north of LAFD Station 88**, on the west side of Sepulveda. **Wendy's is farther north**, and a large **Costco Wholesale** warehouse stands opposite Wendy's on the east side. Their own parking aprons and driveways connect to Sepulveda, while the cross streets beside the fire station, Burbank Boulevard and the East Valley loop remain open.

Three existing neighborhood buildings have new identities: **Ventura Travel becomes a larger CVS**, **Magnolia Prints becomes FedEx**, and **Ramona Tailors becomes a larger Marshalls**. CVS and Marshalls have substantially larger footprints, with small placement adjustments to preserve Hayvenhurst, Ventura and Genesta Park. All six stores are closed exterior scenery with recognizable brand signs, facade details and decorative doors. They appear in each developed era and remain absent from the undeveloped landscape.

| Store | Location in the game | Direct bookmark |
| --- | --- | --- |
| Target | North of Station 88, west of Sepulveda | `#target` |
| Wendy's | North of Target, west of Sepulveda | `#wendys` |
| Costco Wholesale | Across Sepulveda from Wendy's | `#costco` |
| CVS | North side of Ventura, east of Hayvenhurst, facing the boulevard | `#cvs` |
| FedEx | North side of Ventura, beside CVS, facing the boulevard | `#fedex` |
| Marshalls | Enlarged former Ramona Tailors parcel near Ventura | `#marshalls` |

The regional map and location labels include the new stores. That storefront update added six exterior discoveries, reaching **48 areas** before the college expansion described above. The existing **31 Easter eggs and 48 vehicles** are retained. Direct bookmarks preserve the selected era. The public Directory remains ten starting destinations and the Viewpoint selector remains three choices.

The **Ninja Turtle Party Wagon** now parks in the Sepulveda recreation area, beside the Lake Balboa picnic access road. Its parking pad meets the road, and its door, departure path and nearby lawn stay clear. The van retains its existing model, driving behavior and discovery identity.

The signs preserve vector curves: Target's bullseye and lowercase lettering, Wendy's portrait and script, Costco's red/blue Wholesale mark, the CVS heart and lettering, FedEx's arrow and purple/orange lettering, and Marshalls' distinctive blue wordmark. Source SVGs live in `dist/retail-branding/`; `retail-branding.mjs` records each artwork source and reference. Target and CVS paths come directly from their official assets. The other four retained vector marks were compared with their brands' public artwork. Reference pages: [Target](https://corporate.target.com/media/collection/b-roll-and-press-materials/target-logos), [Wendy's](https://www.wendys.com/logos), [Costco](https://www.costco.com/), [CVS artwork](https://www.cvs.com/content/dam/enterprise/headless/retail/nav/en/assets/logos/cvs-logo.svg), [FedEx](https://www.fedex.com/en-us/home.html) and [Marshalls](https://www.marshalls.com/us/store/index.jsp).

The vector painter runs once when the scenery is built and needs no downloaded fonts, remote images or animation loop. The three converted shops reuse the existing neighborhood sign atlas. The three northern sites share each brand texture between facade and roadside signs. All brand signs are opaque and unlit so scene lighting does not wash out their colors.

## Relocated recreation area, airport and east dam jump

The existing **Sepulveda Dam recreation area now sits south of the 101**, north of the Hayvenhurst and Gelson's neighborhood. **Lake Balboa is west of Hayvenhurst; the dam and Wildlife Lake are east of it.** The compressed park reuses its lakes, island, picnic areas, baseball field, native trees, trails, boardwalk, concrete dam outlets and control house. The dam has a western ascent, a north launch ramp, and an east boost strip on the existing level crest. The east jump carries cars over the 405 without an elevated ramp extending toward the mall.

**Van Nuys Airport occupies the compact western parcel at Costco's latitude**, north of both the recreation area and the 101. Its runway, hangars, terminal, tower, parked planes, signs, helipad and Airwolf retain their existing dimensions and layout. Follow Hayvenhurst north under the 101, cross the western river bridge, and continue along the shortened paved approach to the airport's west entrance. The Recreation access road runs straight north of the dam through its relocated 405 passage.

The regional map, in-game directions, exploration locations and direct bookmarks follow the moved scenery. Use `#sepulveda-dam`, `#lake-balboa`, `#wildlife-lake`, `#van-nuys-airport`, `#airport-runway` and `#airwolf` as before. These positions follow Jared's requested game arrangement; they are not surveyed geographic coordinates.

## Faster Batmobile, more crossings and Genesta Park

The **1989 Batmobile now reaches twice the Ferrari's Racing-mode top speed** at every matching tap tier. Its normal forward limit is 72 m/s versus the racing Ferrari's 36 m/s; double and triple taps preserve the same 2:1 ratio. The extra speed is always available in the Batmobile, with stronger acceleration and braking. Reverse and the Ferrari's existing Racing toggle retain their behavior. The normal collision sweep still stops the Batmobile at walls at maximum boosted speed.

**Three new road bridges cross the Los Angeles River**, with connecting roads at both ends. The Basin connector crosses west of the 405 and continues beneath the freeway, then bends north around Fire Station 88. The Castle Park west bridge runs north to south just west of the park. The East Valley bridge joins a loop from Sepulveda through the eastern district and back to northern Sepulveda. Each span has a concrete deck, guardrails and a name plaque.

**Three additional vehicle passages run beneath the 405**: the Basin connector, Recreation access and South neighborhood routes. Their roughly 11-metre roadways connect Hayvenhurst and Sepulveda, and the 4.76-metre clearance accommodates the long truck body. Recreation access aligns with the East Valley street, about 36 meters north of its former crossing. The freeway remains continuous overhead. Driving under these decks switches to a clear forward view; traffic on top keeps its chase camera. The historic Camarillo pedestrian tunnel retains its separate era rules.

The **green strip behind the Jackson family's Hayvenhurst estate is open from both ends**. Wide gaps in the rear north and south boundary walls and a relocated palm create a continuous lawn route between the approaches from Hayvenhurst. The house, gallery, fountain and other boundary walls remain physical scenery.

**Genesta Park** is on Ventura's north side, west of Encino Executive Plaza at 16501 and close to the map's western edge. It has a green basketball court with two hoops, mature oak trees, picnic tables, benches, walking paths and a park sign. CVS and FedEx occupy the vacated eastern frontage and face Ventura. Its design draws on the [City of Los Angeles park history](https://planning.lacity.gov/odocument/71c148e5-0551-4e35-93b5-1fcc2f791f3a/Encino-Tarzana_Districts.pdf#page=112) and [Encino Park facilities](https://locator.lacounty.gov/parks/Location/3045712/encino-park); the requested game placement is not a surveyed reconstruction of the real parcel.

| New place | Direct bookmark |
| --- | --- |
| Genesta Park | `#genesta-park` |
| Basin connector bridge | `#basin-connector-bridge` |
| Castle Park west bridge | `#castle-river-bridge` |
| East Valley bridge | `#east-valley-river-bridge` |

The regional map shows the park and new roads. These shared places preserve the selected 1980s, 1990s or 2000s era and have current day fallback views. Genesta Park is one of the **52 discoverable areas**, including the six retail exteriors, College and Fashion Square. Christmas covers the park grounds with snow, and Retrowave changes the paving while retaining the basketball court stripes. The undeveloped landscape keeps its own scenery. The compact map retains **336 district palms**, with trunks cleared from roads, buildings and the rear-estate route, and crowns kept inside the playable boundary.

## Galleria identity, fuller palms and clearer landmarks

A large **Sherman Oaks Galleria** identity now marks the upper west wall between May Company and Robinson's in the two enclosed-mall eras. The existing three-leaf artwork and orange come from the third-floor sign near Perry's Pizza; the green lettering is a lighter version of that palette. The interface keeps its original logo, wording and layout, with green `#317c66` and orange `#ed863b`.

Fuller **fan palms** are scattered through the established and northern neighborhoods. They use the folded fronds, green tones and dry lower leaves seen at Gelson's. Existing feather and date varieties add contrast. The planting remains five static rendering batches, with roads, entrances, the basin, both dam landings and the relocated airport kept clear.

The distant **Nike platform is now 12.4 metres wide**, up from 5.8 metres, making its square deck and rails distinct from the palm silhouettes. The **Encino Center Car Wash sign** has moved west between Kay's Donuts & Burgers and the brush-bay building; its island, protective bollards and collision geometry move together. Both wash bays remain drivable.

## Sepulveda Basin, lakes and the dam jump

The compact **Sepulveda Basin Recreation Area** is south of the 101, with Lake Balboa west of Hayvenhurst and the dam and Wildlife Lake to the east. Lake Balboa has open lawns, a lakeside promenade, picnic tables, a shade shelter, a small dock and a baseball field. Wildlife Lake has an irregular shore, a refuge island, native trees, reeds, water birds and a boardwalk. Haskell Creek, a smaller southern pond and nature trails continue through the South Reserve.

**Sepulveda Dam** is a broad earth embankment with a concrete face, outlet bays and a control house. Drive up the western approach to its crest, then turn north onto the rising launch spur or continue east across the yellow boost chevrons on the level crest. The east boost carries cars over the 405 without the former elevated ramp; both departures use gravity and land on actual supporting surfaces. The same support plan is used by walking, vehicle wheels, long vehicle bodies and aircraft.

Basin paths and roads reconnect the compact park to Hayvenhurst. The North neighborhood connector bends around the dam before passing beneath the 405. The airport approach continues north from Hayvenhurst, under the 101 and across the existing western river bridge, then reaches the airport's western entrance near Costco's latitude. The old far-northern airport parcel lies beyond the compact map's new edge.

| Destination | Direct bookmark |
| --- | --- |
| Sepulveda Dam and concrete outlet | `#sepulveda-dam` |
| Lake Balboa promenade | `#lake-balboa` |
| Wildlife Lake birdwatching boardwalk | `#wildlife-lake` |

The regional map includes all three destinations. These three discoveries, Genesta Park and the six retail exteriors brought the area total to 48 before the college and Fashion Square additions raised it to 52. The three-choice Viewpoint selector, ten-entry curated Directory, 48 vehicles and 31 Easter eggs remain intact. Day, Cloudy, Sunset, Night, Christmas and Retrowave use the scenery; the northern ramp faces the giant Retrowave sun. The basin has native oak/willow woodland while the commercial district retains its palms.

The design uses the supplied map and the [US Army Corps of Engineers recreation overview](https://www.spl.usace.army.mil/Media/Fact-Sheets/Article/842461/sepulveda-dam-recreational-opportunities/), [dam overview](https://www.spl.usace.army.mil/Missions/Asset-Management/Sepulveda-Dam/), and [Sepulveda Basin Wildlife Reserve layout/history](https://www.sepulvedabasinwildlife.org/sbwr.html). Wildlife Lake is the separate bird lake east of the larger recreation lake. Geography is compressed for the game, and the launch spur is a playable adaptation. Park scenery is shared across the three developed eras rather than reconstructing every park opening date; the 1880s scene remains undeveloped.

## Neighborhood rearrangement and a smoother driving view

The quick Viewpoint selector now offers **Atrium/Galleria plaza, Outside, and Bird’s-eye view**. Northern horizon and Van Nuys Airport have been removed from this menu. Both places and their direct bookmarks remain available, and Airwolf remains at the airport.

The requested landmarks now occupy these locations:

| Landmark | Current location |
| --- | --- |
| Mobil station | East side of Sepulveda, in the former Valley secession sign parcel |
| Valley secession billboard | West side of Sepulveda, in Mobil’s former forecourt |
| Mulberry Street Pizza | South side of Ventura, directly south of Angelyne’s pink Corvette |
| Blockbuster Video | South side of Ventura, directly south of Optimus Prime |
| Pioneer Chicken | Former 76 frontage, west of the station |
| 76 station | Former Pioneer Chicken frontage, east of the restaurant |
| Shaq basketball tribute | Quiet east-side Sepulveda driveway, south of the 101 |

The storefronts, forecourts, signs, walkways, map footprints, collision and visits move together. Mobil turns 180 degrees to face its new road approach, with a northbound pump loop. Blockbuster’s ticket uses solid royal blue and yellow with an unlit, opaque material, retaining its colors under the scene lighting. Its VHS interior remains open. Existing vehicle homes and saved discovery IDs remain stable.

The compact district's **344 palms** spread three complementary silhouettes across Ventura, Sepulveda, Hayvenhurst, Camarillo, freeway edges and neighborhood spaces: tall fan palms, arching feather palms and shorter date palms. Fuller fan palms fill safe spaces throughout the retained neighborhoods. The Sepulveda apartment garden and southern Hayvenhurst house add photo-based planting to that shared plan. A shared planting plan keeps their stems clear of traffic lanes, entrances, parked vehicles, signs, the crossings, parks, airport and college grounds. Five static instanced batches render the planting without per-frame tree work. The developed eras share the palms; the natural landscape retains its own vegetation.

The driving chase camera now passes thin streetlight poles and overhead signal arms smoothly. It no longer mistakes those fixtures for solid walls rising from the ground. A separate camera clearance query retains building, roof, terrain and furniture protection. Aircraft continue to use physical flight collision, including palm trunks. The narrow new trunks likewise do not force a sudden driving-camera retraction.

Checks cover the actual camera controller, three-era walking and driving, store interiors, the relocated pump loop, landmark meshes, discovery state and available menu options. Palm verification checks all planting sites, 13,229 lane/access samples, rendered stem alignment and a fixed five-batch geometry budget. Native scene reviews and refreshed fallback images use the actual production geometry and sky shaders; the review browser has no WebGL, so this does not measure browser GPU frame rate.

## Dramatic skies and the Imperial rooftop

**Cloudy** now has a continuous slate-gray rain-cloud ceiling, shaded billows and silver edges, with a hazy gray horizon and veiled sunlight. It uses its own layered cloud shading, so it looks distinctly overcast. **Sunset** has a broad orange afterglow under rose-pink clouds and violet shadows. **Retrowave** keeps the purple grid, jagged mountains, geometric sky and striped northern sun, with more pink across the sky and a sun about 40% wider in projection. Day, Night and Christmas retain their previous sky output.

The original **Imperial Bank tower above the Warner Bros. studio** now has a usable rooftop helicopter pad. A white H and landing circle, amber edge marks, low green lights and perimeter guards sit on the existing roof at 49.60 m. Fly Airwolf or the DeLorean above the open eastern pad, stop over it and use **Land** or **F**. Once landed and stopped, press **E** to get out and explore the roof. The same roof is present in the 1980s, 1990s and 2000s.

Michael Jackson's **white sequined glove** has moved from Hayvenhurst to a small illuminated display beside the pad, clear of the rotor area. Finding it on foot records its own Easter egg. The public Directory has no shortcut to this hidden display. The Hayvenhurst gallery keeps its jacket, fedora, loafers and records, with a Music & Movement gold-record panel in the glove's former case. Its existing discovery and saved progress remain valid. That rooftop update brought the catalog to 31 Easter eggs, 38 exploration areas and 48 vehicles; subsequent destinations increased the exploration total to 52.

Verification uses the actual shaders, geometry, walking and aircraft movement. Both aircraft complete arrival, landing, exit, a walk to the glove, reentry and takeoff in all three developed eras. The tests reject the service block, display and roof edge as landing targets and keep the studio entrance usable below. Shared rooftop poses survive era changes and a return from the 1880s. Native sky comparisons confirm identical Day, Night and Christmas pixels, and current fallback sheets show the revised weather. The review browser has WebGL disabled; native visual checks use the production sky shaders and scene geometry with approximate material shading, so browser GPU frame rate is not measured.

Focused checks: `check-imperial-rooftop`, `check-imperial-roof-flight`, `check-imperial-preservation`, `check-hayvenhurst-estate`, `check-airwolf-flight`, `check-driving`, `check-time-travel-flow`, `check-exploration-observer`, `check-exploration-progress`, `check-sky-lighting`, `check-retrowave-sky` and `check-sky-fallback`.

## Van Nuys Airport and Airwolf

A compact **Van Nuys Airport** occupies the western parcel at roughly Costco's latitude, **north of the recreation area and the 101**, following the requested game layout. It has a marked runway, taxiway and apron, two hangars, a small terminal with a control tower, runway lights, an entrance sign and a windsock. Two parked propeller planes give the airfield a little activity. The shortened entrance road connects to the northern Hayvenhurst approach by the western river bridge, with the existing bypass around the helicopter pad.

**Airwolf is pilotable.** Its dark upper fuselage, ivory belly, sloping blue cockpit, side turbine pods, long tail and wheeled gear identify the helicopter. Both sides carry readable **AIRWOLF** lettering. Its main and tail rotors spin up while occupied and coast to a stop after you leave. The aircraft uses three shared-material meshes, and animation changes existing transforms without rebuilding geometry.

Reach the airport from Sepulveda north of the river, or open one of these shared bookmarks:

| View | Bookmark |
| --- | --- |
| Airport runway and buildings | `#van-nuys-airport` |
| Runway approach | `#airport-runway` |
| Airwolf helipad | `#airwolf` |

Walk beside the cabin and press **E** or **Pilot Airwolf**. Press **F** to lift into hover, use **W/S** to fly forward or backward, **A/D** to turn, **R/C** or **Page Up/Page Down** to rise or descend, and **Space** to brake. The existing double-tap and triple-tap speed controls work in flight. Press **F** over clear ground, the runway or a suitable parking roof to land; press it again to cancel landing. Land and stop before pressing **E** to leave. Touch users have matching direction, Rise, Lower, Brake and Land controls.

Airwolf carries horizontal momentum through smoothly banked turns. Release the accelerator to glide, or brake to settle into a hover. Its nose and flight path ease into alignment, giving it a different feel from the DeLorean. Existing rotor clearance, collision and landing rules still apply.

Airwolf appears in the **1980s, 1990s and 2000s**. It joins the existing 47 vehicles as the 48th, preserving their identities and saved discovery IDs. The DeLorean retains its time-travel unlock and its special role in the 1880s. Airport scenery and Airwolf disappear with the developed neighborhood in that landscape.

Walking and driving use the airport's actual buildings and parked-aircraft shapes. Airwolf's overhead rotor has a separate collision envelope so the cabin remains approachable while its rotating sweep and long tail clear buildings in flight. The wider chase camera keeps the whole helicopter in view. Runway markings and lights remain readable in the lighting modes, including Retrowave. The airport adds one exploration area, bringing the catalog to 38, while the public Directory retains ten starting destinations.

Relevant production checks are `check-van-nuys-airport`, `check-airwolf-model`, `check-airwolf-flight`, `check-driving`, `check-time-travel-flow`, `check-vehicle-tap-speed`, `check-vehicle-powers`, `check-exploration-observer`, `check-retrowave-environment` and `check-sky-fallback`. They cover the airport route, mesh clearance, readable lettering, rotor animation, three-era pickup/flight/landing/exit, roof landing, existing vehicle behavior, era transitions and fallback image crops. Visual review uses actual scene geometry and production sky shaders in native GLES, with approximate material shading. The review browser does not provide WebGL, so browser GPU frame rate remains unmeasured.

## Neighborhood and parking update

The unfinished building immediately south of Executive Tower is now a **blue-gray parking garage with five usable decks**, based on the open-deck character of the garage behind the Galleria. Floors are 2.91 m apart, and four ramp flights connect the ground entrance to the roof. Parking markings, guardrails, columns and lights complete the structure. Three parked cars can be driven, including one on the roof; they are appended after the Montana van so existing vehicle identities stay stable. That update brought the fleet to 47 vehicles.

The **original Imperial Bank tower and Warner Bros. animation studio remain through all three developed eras**. The 2000s replacement tower has been removed. A ground-level forecourt preserves the studio's south entrance, and a broad eight-tread staircase joins it to the modern plaza. The studio retains its classic art and discoveries in the 2000s, while the Animaniacs addition still belongs to the 1990s.

**Thirty-two compact scenery buildings** fill open neighborhood spaces. Narrow one- and two-story volumes use six architectural styles: brick storefronts, Art Deco offices, Spanish offices, walkups, midcentury buildings and workshops. Their storefront names are fictional. These are closed decorative buildings with solid walls, readable frontage and clear routes around them. Roofs, awnings, balconies and projecting trim also participate in vehicle and flight clearance. They appear in every developed era and disappear with the neighborhood in the 1880s.

**Valley Bank** stands immediately west of McDonald's, with an enterable lobby and a **Montana Realty Co. van** parked in front. The van uses Jared's supplied original JPEG on both sides, facing outward and readable from either side. It joins the ordinary driving, pickup and exploration systems. The bank's placement keeps the existing car-wash route open.

| View | Bookmark |
| --- | --- |
| Executive Tower south parking | `#executive-parking` |
| Executive parking roof deck | `#executive-parking-roof` |
| Retained Imperial Bank tower | `#imperial-tower` |
| Warner Bros. animation studio | `#animation-studio` |
| Compact neighborhood storefronts | `#neighborhood-street` |
| Valley Bank and Montana Realty van | `#ventura-bank` |
| Valley Bank lobby | `#ventura-bank-interior` |

These shared bookmarks keep the selected developed era. Seven current model viewpoints have three-era still strips. The modern sky and Retrowave anchors also show the retained tower and current neighborhood. The offline export embeds the supplied Montana Realty JPEG, so the van's logo remains available without a network connection.

Focused verification uses the production movement and vehicle code alongside actual mesh intersections. The Imperial check confirms 2,976 identical tower triangles across all three eras. The infill check covers 32 parcels, 27,816 walking samples, 3,480 roof/overhang rays and 96 controlled car stops, with protected landmark lots and roads kept clear. The interior, modern circulation, exploration, hidden-vehicle and movie-vehicle checks also passed during integration. Reproduce the focused checks with `node tools/check-imperial-preservation.mjs`, `node tools/check-neighborhood-infill.mjs`, `node tools/check-executive-parking.mjs` and `node tools/check-montana-bank.mjs`.

## Retrowave

Select **Retrowave** in the same menu as Day, Night and Xmas. Roads, sidewalks, parking and the other ground surfaces become a nearly black purple plane with a continuous neon graph-paper grid. Fine violet lines mark 3 m squares, with brighter pink lines every 15 m. Road markings remain readable. Three much taller, jagged purple mountain ranges have alternating facets and lavender wire edges.

A huge gold, orange and pink sun sits **due north, halfway below the horizon**. Its six straight horizontal cutouts reveal the geometric sky behind it. Large cobalt, violet and magenta regions, a pink horizon and sparse stars complete the sky. Pink light and a cool fill keep the Galleria and surrounding buildings readable. This is an artistic atmosphere based on Jared's supplied references, with a graphic horizon sun separate from the elevated scene light.

Changing the lighting keeps your current viewpoint. Look north along Sepulveda toward the sun, or open [`?finish=2000s&time=retrowave#retrowave-horizon`](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/?finish=2000s&time=retrowave#retrowave-horizon). Retrowave works in all developed eras and in the unlocked natural landscape. Switching back restores the selected era's original materials and regular lighting; Xmas retains its established snow, sky and decorations.

`retrowave-sky.mjs` provides the separate procedural sky on the existing shared dome. `retrowave-environment.mjs` provides cached ground materials and three scenic mountain bands, adding 1,152 triangles and six draw batches without changing collision geometry. Its material replacement preserves the existing damage shader. The controller restores materials before era or snow changes and collects newly built modern paving when needed.

Separate Retrowave stills cover twelve era/view combinations when WebGL is unavailable: intersection, across Ventura and northern horizon in all three developed eras, both classic elevator courts, and the modern fountain plaza. The ordinary and Christmas stills are unchanged. `check-retrowave-environment`, `check-retrowave-sky`, `check-sky-fallback` and `check-time-travel-flow` check ground coverage, exact restoration, shader composition, stable resource use and mode routing. Visual review uses the actual production sky/grid GLSL and scene geometry in native GLES3, with approximate material shading; browser GPU performance is not measured in this environment.

## Daylight, sunset, and moonlight

The lighting menu now gives each regular time of day a distinct sky. **Day** has clear blue sky, rounded white clouds with bright crowns and cool shaded undersides, and a pale sun. **Cloudy** adds fuller silver-white cloud cover with blue openings and softer light. **Sunset** blends a warm apricot horizon into lavender and blue, with peach-lit clouds and a visible golden sun. **Night** has a deep indigo sky, translucent moonlit clouds, sparse stars, and a near-full moon with darker lunar plains, craters and a soft halo.

The sun and moon share the direction of the scene lighting, and their bearings remain stable while walking, driving or flying. Their positions are composed for this reconstruction rather than calculated for a particular calendar date. Sunset and moonlight are framed above the Galleria from the main Ventura and Sepulveda views. **Xmas keeps its original sky, light, fog, snow and decorations.**

Try `?finish=2000s&time=sunset#intersection` and `?finish=2000s&time=night#intersection`. On devices without WebGL, updated stills cover the intersection and across-Ventura view in all three built eras, the original elevator court in both historic finishes, and the modern fountain plaza. These 36 era/time frames use the current geometry and sky; other outdoor nighttime/cloudy/sunset views point to these current anchors. Christmas stills remain unchanged.

The sky uses one shared dome and a bounded procedural shader, with no additional cloud meshes or image textures. `node tools/check-sky-lighting.mjs` checks mode transitions, celestial alignment, resource stability and exact Christmas preservation. `node tools/check-sky-fallback.mjs` checks the actual still-view controller and era/time image crops. Snow and time-travel checks also pass. The production sky shaders were compiled and visually reviewed with native GLES3, including distant-camera stability and building occlusion. Full-scene offline previews use approximate material shading; the available browser cannot run WebGL, so this review does not establish browser GPU performance.

## Northern court and neighborhood additions

Jared’s reference photographs now guide four connected additions. In the 2000s Galleria, P.F. Chang’s occupies the north end of the smaller eastern retail building. Its entrance has a curved, ribbed steel sign, red P.F. CHANG’S lettering, a CHINA BISTRO panel, and a white horse sculpture on a tiled plinth. Select **Xmas** to reveal the adjacent northern-court tree with red, gold and silver ornaments, warm lights, a wire starburst, gifts and a silver sleigh. The horse also receives its Christmas wreath. The seasonal geometry is built only on its first use and is hidden again in other lighting modes.

Use `?finish=2000s&time=xmas#modern-christmas-court` for the tree, or `?finish=2000s#modern-pf-changs` for the entrance. **Visit Christmas court** now follows the current era: the classic atrium in the 1980s/1990s and the northern courtyard in the 2000s.

On Ventura, **House of Billiards** stands west of La Reina Theatre. A weathered red-and-white pole sign with the top-hatted cue player marks an open, walk-in pool hall: six green tables, burgundy carpet, a tiled ceiling, suspended lamps, brick columns, a wood bar, jukebox and lounge. Bookmarks are `#house-of-billiards` and `#inside-house-of-billiards`; both retain the selected mall era.

**Mulberry Street Pizza** is on the south side of Ventura, directly south of Angelyne’s pink Corvette. Its compact storefront has the photographed red/green sign identity, a green-and-white scalloped awning, a projecting blade sign, glazed pizza-counter frontage, and four café tables with red-and-white checked cloths. Eight black chairs leave a continuous curbside walking route. Open `#mulberry-pizza` for the street view.

The plans feed both the rendered geometry and walking, driving and flying-car clearance. That update registered the horse, pool-hall interior and pizza patio as exploration areas, bringing the area count to 36 at the time. Later additions raised it to 52 while retaining the ten main Directory destinations. The supplied photos guide appearance and relative placement; small dimensions and architectural details remain interpretations suited to the existing game.

Validation includes actual-mesh floor/headroom and furniture-clearance probes, era-preserving bookmarks, seasonal state and collision checks, production walking routes, all 43 car pickups/driving routes, and native renders of the actual Three.js geometry. The available browser has WebGL disabled, so these renders support visual review and current fallback images; browser GPU behavior and frame rate are not verified here.

## Explore the model

A first-person Three.js reconstruction of the original three-level mall. The floor plan follows the early-1980s directory. The default view faces the elevator court in its later white-tile finish. Use **1980s Original** and **1990s Renovated** at the top of the walkthrough to switch finishes in place. The original version has white tubular rails, rust-red carpet, and brick paving edged with pale tile. Open `?finish=1980s#court-overlook` for the third-floor view across the elevator court. The north staircase turns around a central column. Four short flights connect the three concourses, with rounded lookouts between floors and bridges at Levels 2 and 3. Open `#north-stairs` for the ground-floor approach. Time-Out in suite 337 has a walk-in arcade interior.

The **Visitors Guide → Valley tributes** has clues to 25 local people, landmarks and film discoveries, with the eras when each can be found. Approach a prop and look at it to add it to your exploration journal. Tap **Read about** or press **Space** on foot and **I** in a vehicle to open its short history and historical sources. Close the card to resume in place. Once found, you can reopen a story from the guide in any era. The existing piano-pool discovery carries over from earlier saves and can also be spotted from a flying DeLorean.

For a close-up, visit `#ritz-camera` on Level 1 to see the 35 mm cameras, film and original window prints. At `#glass-lift`, the amber numerals inside the car and above each landing follow the elevator. From `#court-overlook`, the skylight trusses frame a view across the planted central court. The shop merchandise and fittings are period interpretations.

The west parking drive links Ventura Boulevard to the underground lot, the rear parking garage and Camarillo Street. A second two-way entrance from Sepulveda joins the same underground garage, midway along the Galleria and office-building frontage. Open `?finish=1980s#camarillo-tunnel` to explore the narrow east-west pedestrian passage beneath I-405, or `#freeway-ramps` for the approach from Ventura. The 1990s and 2000s seal the passage. The open and closed configurations follow Jared’s recollection. Road widths, ramp curves and tunnel furnishings are interpretive.

The outdoor promenade and street trees grow **15% larger in the 1990s**, around the same planted bases, using shared instanced geometry. The shared boulevard trees retain their mature size in the 2000s; the separate 1880s oaks are unaffected. Robinson’s exterior Ventura sign is **12% smaller** and **0.75 metres lower**, with its center aligned to the same facade.

At the Level 2 approach to the escalator up to Level 3, the southeast column and its rounded lookout have moved about **1.67 metres toward the balcony**. The support, curved guard, deck, and walking collision all follow the same plan coordinate. The full approach is clear in both original mall eras, while the escalator endpoints and floor heights remain the same.

### Explore the 2000s open-air Galleria

Select **2000s Open air** at the top of the walkthrough to arrive on foot at the clear Ventura and Sepulveda corner, facing the Galleria. The Historical era selector uses the same arrival. Pressing the 2000s button again returns you to that exterior viewpoint without counting another era change. A car parked at the anchor causes a short move to nearby clear ground. The arrival bookmark is `?finish=2000s#intersection`; `?finish=2000s#modern-corner` still visits the fountain plaza directly. Directory destinations retain their own viewpoints. **Directory → Plaza**, **Upper walk**, and **Cinema** show the actual arrangement of the public routes. The scene combines remembered tenants across the 2000s, including Tower Records and the requested ArcLight cinema identity, rather than fixing every sign to one year.

The building footprints are traced from the architectural first- and second-floor plans in the [Galleria leasing package, pages 4–5](https://mayrealtyadvisors.com/wp-content/uploads/2016/08/Sherman-Oaks-Galleria-Marketing-Package.pdf). The sheet is oriented with north to the right. Its coordinates are retained in the source and registered to the existing streets and north parking edge. The uploaded parking diagram supplies parking context; its underground-parking colors are not used as above-ground buildings. Elevations and small facade details remain estimates from photographs.

**Tower Records** occupies the separate curved building beside Sepulveda, in the space labelled Urban Home in later plans and photographs. The fountain stands in the open corner plaza, with **The Cheesecake Factory** on its western side. A narrow, glass-covered promenade runs north between the buildings to the Sepulveda court, then bends toward the north garage. The circular retail rotunda is west of this passage, reached through the diagonal opening beside Cheesecake. Its two pairs of escalators connect the annular upper walks and the **ArcLight Cinemas** level. The main promenade has one public floor. There are no invented elevated gallery rings along it.

The signs also include **P.F. Chang’s, DSW, El Torito Grill, Burke Williams, 24 Hour Fitness, Starbucks, Ben & Jerry’s, and Robeks**. Later Regal, Frida, Buffalo Wild Wings, and Urban Home branding is omitted. The larger store locations follow the plans; detailed shop interiors and an operating modern elevator remain future work. The office courtyard voids are modeled within their office buildings, while directory stops use connected public paths.

The main Tower Records sign is centered on the curved southern tip, about 18 feet from its former angled-flank position, and is slightly larger. It follows the actual facade panels on a continuous solid backing. At Ventura, the Cheesecake sign sits on the band between floors, beneath a larger Sherman Oaks Galleria crown. DSW is on the southern part of the interior rotunda, ArcLight in the middle, and 24 Hour Fitness to the north, facing the glass elevator and escalators. The fitness sign is now centered at 13.5 metres, above the upper balcony, with one-metre-tall lettering panels for longer views across the court. Floating Cinema Rotunda, North Parking, and Shops / Fountain Plaza boards have been removed; those destinations remain available in Directory. All storefront letters reuse the existing sign atlas.

In the 1980s and 1990s, the raised promenade beside the office buildings now has stairs at both ends. From the Ventura stairs, follow the walkway north, descend the new rear flight, and follow the outside path beside Imperial Bank into the garage’s east entrance. The directory lists this as **Raised promenade · Ventura to north parking**. The connection uses the existing parking entrance and does not require walking through the mall.

The street network, 405 and 101, river, neighborhood, underground parking, and north garage retain their shared geometry. Rubin’s Red Hot and the enclosed mall belong to the earlier eras. Both the west driveway and the Sepulveda ramp access the expanded underground parking; the northern entry steps meet the north garage apron. The obsolete Slavick’s escalator has a visible closure in the 2000s because its old landing would emerge inside the rebuilt office footprint. Its signs direct visitors to the parking ramps, which remain open to pedestrians and cars. Every new public stair connects two supported surfaces.

The modern model is built once, on first selection, and reused. Static geometry is batched by material, with two generated textures and one shared sign atlas. The renderer and movement use the same floor polygons, stair treads, openings and rails. Broad entrance flights have matching cuts in the raised plaza slab. WebGL is needed for the 3D view; the directory also works without it.

Reference cross-checks: [Gensler project description and contemporary photographs, October 2002](https://www.archnewsnow.com/features/Feature77.htm), [the property owner’s architectural photographs](https://www.douglasemmett.com/Sherman-Oaks-Galleria), and [Jared’s reconstruction notes](https://www.observedimpulse.com/2025/05/lets-digitally-recreate-original.html). Tenant chronology is checked against [December 2002 reporting](https://labusinessjournal.com/news/for-whom-the-registers-toll-tale-of-two-malls-at/), [DSW’s November 2003 opening report](https://valley.labusinessjournal.com/news/valley-briefs-7/), and [El Torito Grill’s planned November 2005 opening](https://valley.labusinessjournal.com/news/restaurant-vacancies-fill-up-at-sherman-oaks/).

### Visit Sherman Oaks Castle Park

Choose **Directory → Sherman Oaks Castle Park**, or drive north on Sepulveda past the 777 Motor Inn and the 101, then turn west into the parking lot. The park sits between the freeway and Los Angeles River on the shared regional grid. Start directly at [`#castle-park`](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/#castle-park). The Region map includes its castle, parking lot, paths, greens, and water features. It appears in all three mall eras and disappears in the 1880s.

The enterable castle follows the supplied photographs with beige block masonry, round corner turrets, battlements, narrow red-and-blue pointed windows, a pointed front entrance, rose-colored paths, black railings, and a tall white pylon carrying the Castle Park shield. The east entrance faces the parking lot; the west garden door opens onto a bridge and the golf grounds. Eighteen compact display holes surround six recognizable decorations: a windmill, a green dragon around a miniature castle, a red barn, a striped lighthouse, a candy house, and a haunted house. These are walkable scenery, with static flags and water, rather than a new putting simulation. The real venue has [three 18-hole courses](https://shermanoakscastlepark.com/la-area-miniature-golf); the model compresses those grounds to fit the existing regional scale.

Inside, **38 unique upright cabinets** combine the existing 1980s and 1990s Time-Out catalogs, alongside **Felix the Cat pinball** and **Thunder Blade**. Both featured activities are playable at Castle Park in each of the three built eras. Approach either machine and press **E**, or open **Arcade lineup** inside the castle. Time-Out retains its original era-specific roster and featured machine. The Castle collection is an intentional retro mix, not a verified inventory of the real arcade in a particular year.

Castle Park replaces the generic intersection link among the directory's ten main destinations. The intersection remains accessible through the viewpoint menu and its existing bookmark. Exploring the parking entrance, miniature-golf grounds, and arcade adds three place discoveries; the featured games use their existing Easter-egg IDs. Arcade ambience uses the existing synthesized sound system.

The six landmarks follow the [1981/2020 Green Course photo comparison](https://acoupleofputts.com/2020/06/18/castle-park-course-2/) and the [2019 park director interview and photo tour](https://aliveemployeesclub.com/201908_feature_castle-park/). A [2005 City of Los Angeles report](https://recreation.parks.lacity.gov/sites/default/files/pdf/commissioner/2005/jul13/05-201.pdf#page=2) documents the park's development in 1974 and City operation from 1993. The compact site arrangement, facade dimensions, and mixed-era displays are interpretations from these references and the supplied photographs.

In the 1980s, the roadside shield and castle facade read **Malibu Castle**, as requested by Jared. The 1990s and 2000s use **Castle Park**. Both regions redraw on the same 512px atlas when the era changes, including when returning from the 2000s; changing the name adds no texture or geometry allocations. The location label and Region map follow the period name.

Static park geometry joins the neighborhood's material batches. The exterior adds one 256×256 stone texture and one 512×512 shared sign atlas; the golf landmarks use solid colors. The duplicate arcade reuses all 76 existing upright screen/marquee textures and shares the featured machines' artwork and seat geometry. No new dynamic lights, water simulation, animated scenery, or downloaded audio are introduced. Pedestrian, vehicle, and flight collision use the same plan as the visible castle and grounds.

### LAFD Station 88 and the ladder view

[Start at Station 88](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/#fire-station-88), or follow Sepulveda north past Castle Park and across the Los Angeles River. The station stands on the west side of the boulevard. Its broad flat-roof brick facade, dark apparatus doors, upper window band and lettering follow the [actual 2012](https://commons.wikimedia.org/wiki/File:Sherman_Oaks_Fire_Station_%5E_88_-_panoramio.jpg) and [2014 exterior photographs](https://commons.wikimedia.org/wiki/File:Sherman_Oaks_Fire_Station_-_panoramio.jpg). The [official LAFD page](https://lafd.org/fire-stations/station-88) gives its address as 5101 North Sepulveda Boulevard. This is a compact interpretation of the exterior, with a static flag and fountain, shown in the three developed eras. The southern apparatus bay opens onto the apron, which connects flush to Sepulveda.

Walk beside the red **Ladder Truck 88** cab and press **E**. The driving eye is fixed to the top basket of its fully extended ladder, about **24.5 metres / 80 feet** above the road. Use the usual W/S or Up/Down pedals, A/D or Left/Right steering, and Space to brake. Double-tap and triple-tap speeds work in both directions. Left-drag, or drag the scene on a touchscreen, to look around while steering. The camera stays attached to the basket even on a slope; the player's physical position stays at the truck so a stopped **E** exit returns safely beside the cab. This is a playful driving viewpoint: ground collision uses the cab and equipment body, and the raised ladder is not an overhead-clearance obstacle. The truck is an LAFD-inspired model, not an exact replica of a particular historical apparatus.

The station and truck disappear in the 1880s with the other developed surroundings. Station visits, finding the truck, and driving it contribute to the existing completion meter. The public directory remains ten destinations. The truck appends to the fleet, preserving existing vehicle discovery IDs and parking slots. Its six-wheel body and open ladder use one shared-material mesh with 9,550 triangles, approximately 0.74 MiB of geometry attributes, and no new textures or lights. The station uses a 128px brick map and 512px sign/flag atlas. The Marriott's three attached red wordmarks share a single 1024×256 atlas, positioned on upper solid tower walls and the Ventura podium using the [official hotel exterior gallery](https://www.marriott.com/en-us/hotels/laxsf-courtyard-los-angeles-sherman-oaks/photos/). These three new small maps total about 2.75 MiB of uncompressed RGBA texture storage with mipmaps.

Focused checks cover actual whole-truck routes out of the station, cab access and ground exits in all built eras, parking clearances, all three speed tiers, camera attachment and look input, discovery accounting, and complete scene construction. Repeated era changes retain the warmed geometry, materials, textures and canvas count.

### Christmas snow and the distant neighborhood

Choose **Xmas** in the lighting menu for a playful snow day. Grass and all three mountain layers become pale white or gray, selected exterior rooftops gain thin snow caps, and the original mall skylight turns completely opaque white from both inside and outside. You can still walk on the skylight. In the 2000s, the overhead promenade and rotunda canopies become opaque white while the vertical elevator glass stays clear. The original mall retains its tree, Santa, and balcony decorations. Choose Day, Night, Cloudy, or Sunset to restore the selected era’s ordinary materials.

This is an imagined seasonal mode. It reuses existing roof and landscape geometry wherever possible, adds only simple batched caps to other roofs, and introduces no snow textures, falling particles, or weather simulation. Snow state survives changes between the three mall eras. The 1880s retains its daylight landscape; returning to a saved Christmas visit restores the snow. The guide’s optional atmosphere section and **? → Controls** explain the mode. WebGL is required to see the snow; the fallback offers the directory and ordinary still views instead of showing outdated clear-roof Christmas pictures.

The surrounding Valley now has **136 distant buildings**, including **46 low adjoining wings**, spread north, east, south, and west. They suggest a developed neighborhood using muted colors, simple rooflines, and narrow window bands. These background blocks are an interpretation, not surveyed parcels. They sit beyond the explorable road network and add no collision barriers. They appear in all three mall eras and disappear with the rest of the built environment in the 1880s. Use **Bird’s-eye view** and turn around to see the surrounding development.

A broad square platform marks the former **Nike radar tower at San Vicente Mountain** on a distant southwest peak. Its 12.4-metre deck, straight rails and central pole distinguish it from the nearby palm silhouettes. Its base follows the existing mountain profile beyond the playable boundary, so it serves as a skyline landmark. It appears in the three developed eras and hides in the 1880s. The simple static geometry adds no texture, light or simulation. Its compressed placement interprets the [MRCA’s description of the former radar/control site above Mulholland west of the 405](https://mrca.ca.gov/parks/park-listing/san-vicente-mountain-park/).

The distant buildings use **three instanced meshes**, **two shared geometries**, **7,672 triangles**, and **no textures**. Geometry and instance buffers total **150,444 bytes**, about **147 KiB**, excluding ordinary runtime and driver overhead. They have no animation, per-frame update loop, or shadow-map rendering. Their roof and ground colors change with the shared snow mode. Repeated seasonal changes reuse the same geometry, material, texture, and instance-buffer objects.

### Take the tower elevator or jump to the bird’s-eye view

The header viewpoint selector offers **Atrium**, **Outside**, and **Bird’s-eye view**. In the 2000s, **Galleria plaza** replaces Atrium. The bird’s-eye option goes immediately to a protected lookout on Valley Executive Tower, the tall building diagonally across Ventura and Sepulveda. Start at `#tower-overlook`, drag to look around, or walk around the roof. Changing between the 1980s and 1990s keeps the same rooftop position and viewing angle. Choosing the 2000s button takes you to the exterior arrival at Ventura and Sepulveda; use Bird’s-eye view to return to the tower roof.

For the physical route, walk through the tower’s open Ventura-facing entrance and follow the lobby signs to the elevator. Press **E** or tap **Express to roof** to ride to the roof in approximately **2.8 seconds**. Follow the roof signs back to the elevator for **Express to street**. The directory includes the lookout; `#tower-entrance` starts at the front doorway. The lift and roof are shared across all three mall eras. The 1880s hides the tower. Returning to a saved 1980s or 1990s visit restores the rooftop view; choosing the 2000s button uses the exterior arrival instead.

The model retains the existing tower footprint and 91.8-metre roof elevation. Its enterable lobby, express elevator, and observation access are interpretive additions for exploring the reconstruction, not claims of public rooftop access at the real building. Walking collision keeps visitors inside the roof rails and lift, and changing destinations during a ride returns them to a safe landing before moving them. The tower’s floors remain inaccessible to vehicles.

### Visitor guide, directory, and completion

The **?** guide opens with movement, looking, and interaction. Its only external link is **Jared’s essay on rebuilding the Sherman Oaks Galleria**. Personal recollections and long source lists are removed from this introduction. **Controls** starts with six essentials, followed by five optional expandable sections. Existing keyboard, mouse, and touch controls remain available.

The directory contains exactly ten public destinations for each built era. Changing the map layer keeps the same ten links, with matching stable marker numbers. Movie props, vehicles, and other hidden discoveries have no public shortcut links. The former Movie props tab and Next movie prop button are removed.

The footer’s **Explored N%** button opens the **Exploration journal**. Regional place checklists and activity checklists show what is complete and what remains, with era guidance. Movie props, Easter eggs, cars driven, specialty vehicles, and time travel with portals retain their own counts. Undiscovered hidden objects are not named in these aggregate categories. Discoveries are saved on the current device and browser in a small local journal. Existing saved discoveries and unlocks are preserved; earlier actions that were never recorded cannot be reconstructed.

Places supply 40% of the score, things to try 20%, movie props 10%, Easter eggs 10%, distinct cars driven 5%, specialty vehicles found and driven 10%, and eras plus the physical theater portal 5%. Every goal counts once, and no elapsed time contributes. A driven car needs two metres of actual movement. Area and prop discoveries respect era, floor, viewing position and intervening obstacles. Browsing and reading use real available content; elevator goals require completed trips, and the gym rope requires an actual ascent of at least one metre. The score reaches 100% immediately when every category is complete, with no timer or waiting period.

New discoveries briefly show the Galleria emblem with green and orange leaves beside the progress meter. The badge reads **New discovery** and fades away in 0.82 seconds. Simultaneous awards share one cue. Saved progress stays quiet on reload; discoveries made in a dialog are celebrated when it closes. Hidden controls and background tabs suppress the reward, and reduced-motion settings use a simple fade.

The tracking modules add no 3D geometry, textures, or lights. The reward uses a small DOM element and the existing inline SVG logo. Discovery checks run twice per second and text updates are batched. Browser storage failures leave the tracker usable for the current visit and display an accurate save-status message.

### Read the Galleria’s history

Visit `#galleria-history` on Level 3 and choose **Read the history**. The scrollable reader contains about 1,700 words in twelve chapters, a timeline, and 21 linked sources. It covers the October 1980 opening, architectural credits, original stores, teenage social life, film production, the Pacific Four cinema, 1990s changes, and the 2001–2002 redevelopment through later cinema operators.

**Explore the story** opens chapter navigation. Jumps stay inside the reader and preserve the map bookmark. The Close control stays accessible while scrolling, and **Back to the beginning** returns to the title. The document is ordinary text, rendered once on first opening; it adds no 3D objects or image textures. Historical claims link to sources beside the text, and personal memories and model interpretations are identified separately.

### Roadside bus stops and billboards

Eight vintage RTD stops line Ventura and Sepulveda in the 1980s and 1990s. Each has a striped bus stop sign, a wood-and-concrete bench with a Galleria ad and graffiti on the back, and a litter bin. Start [across Ventura Boulevard](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/?finish=1990s#ventura-view) and walk toward the intersection.

Seven freestanding billboards use the original artwork for All Valley Karate, Angelyne, Power 106, Universal Studios Hollywood, Casa de Cadillac, the Valley secession campaign, and Grand Theft Auto: Sherman Oaks. Valley Vote and GTA remain visible in all three developed eras. Valley Vote faces east from Mobil's former west-side forecourt; GTA faces west across Sepulveda toward the Galleria's northern end. All Valley stands on Sepulveda south of Ventura, just past the west-side bus stop. Casa de Cadillac is farther east on Ventura, Power 106 stands back from Sepulveda in the clearing, and Universal faces traffic from west of the northern approach, clear of the relocated recreation road. Angelyne stands on Sepulveda's east side opposite Castle Park, north of the 101. Placements are interpretive. The shared billboard model, artwork filenames, and positions are in `dist/billboards.mjs`. The images are in `dist/billboard-images/`, and the offline exporter reads their list directly from the shared plan.

### Ventura and Sepulveda landmarks

On Ventura, drive east past Optimus Prime and the last shops to reach [La Reina Theatre](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/?finish=1980s#la-reina-theatre) on the south side. The model follows the supplied photographs of the turquoise script marquee, central ticket booth, poster cases and patterned entry. Release 127's marquee and poster cases advertise three curated films from the selected decade, including invented later-era cinema programs. Those programs do not claim continued historical operation. The contemporary [Los Angeles Times account of the conversion](https://www.latimes.com/archives/la-xpm-1986-02-28-me-12877-story.html) describes the plan to retain the facade.

Across Ventura from the west end of the Courtyard Marriott, the [76 gas station](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/#ventura-76) has an orange globe, striped canopies and a Food Mart. Drive west one parcel to [St. Cyril of Jerusalem](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/#st-cyril). Trees frame the red brick, the tall ornamental screen and the angel doors. The parish records that this church opened at Christmas 1966. [76 station listing](https://www.phillips66fuels.com/stations/ca/sherman-oaks/76-sher-uno-inc-0014x000011uiz5aai/) · [Parish history](https://www.st-cyril.org/parish-history).

Drive east from Optimus Prime on Ventura to see [McGee’s Self Storage](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/#mcgees-storage) on the north side. Its green rooftop sign uses the tall white lettering and raised C in the reference photograph. The earlier game era depicts the later 1980s here. The city’s historic resources survey dates the change from Bekins to McGee’s to 1986. [Los Angeles historic resources survey](https://planning.lacity.gov/odocument/51125543-cb8b-4aa3-8312-32b2565ea738/SO-SC-TL-CP_Individual_Resources.pdf#page=118).

[Casa de Cadillac](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/#casa-de-cadillac) is on the north side of Ventura just east of La Reina. Walk through the front entrance to see the display Cadillacs change with the era. The low glass showroom, tall cream sign wall, and burgundy lettering are modeled from the supplied street photograph. The [Los Angeles Conservancy](https://www.laconservancy.org/learn/historic-places/casa-de-cadillac/) documents the original Sherman Oaks showroom and the preservation of its defining features.

[Drive east past IHOP and McDonald’s](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/#ventura-restaurants) on Ventura, between the Encino Center Car Wash and the James Dean service station. The blue IHOP A-frame is on the left and the double-sided golden arches are on the right. From the [IHOP entrance view](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/#encino-ihop), walk across Ventura using the marked crossing. At [McDonald’s](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/#encino-mcdonalds), use the west driveway, loop past the menu board and pickup window, and leave through the east driveway. The 1980s and 1990s versions use a period-inspired red mansard roof. The 2000s version takes its low burgundy and tan facade from the supplied photos. The A-frame uses a pre-smile IHOP sign in all three eras. [IHOP’s Encino location](https://restaurants.ihop.com/en-us/ca/encino/) · [McDonald’s Encino location](https://www.mcdonalds.com/us/en-us/location/~/~/2203.html) · [IHOP’s 2015 logo change](https://investors.dinebrands.com/news-releases/news-release-details/ihopr-restaurants-put-smiles-first-new-logo-launch).

[Look across Ventura and Hayvenhurst](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/#hayvenhurst-corners) from the sidewalk by Gelson’s. Encino Executive Plaza occupies the northwest corner, with six stories of blue glass and rose-colored stone, a stepped facade and a twin-pointed directory obelisk in the entry court. Across Ventura on the southwest corner is the four-story Encino Professional Building, with blue window bands and a recessed colonnade. The game follows the supplied street photograph and compresses the block lengths. Both offices date to 1986 and appear in the three developed eras. [Contemporary account of Executive Plaza](https://www.latimes.com/archives/la-xpm-1986-11-02-re-15370-story.html) · [Professional Building property record](https://www.loopnet.com/Listing/16500-Ventura-Blvd-Encino-CA/4109644/).

[Gelson’s in Encino](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/#gelsons-market) stands at the southeast corner of Hayvenhurst and Ventura. From the car wash, continue west to the white script corner sign. Turn south on Hayvenhurst for the parking lot and the glass entrance. Walk inside to discover the sales floor, or [start inside the market](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/#gelsons-market-interior). The facade follows the supplied photographs. The grocery aisles and checkout are an interpretation for the game. The store appears in all three developed eras. [Gelson’s dates the Encino store to 1960](https://www.gelsons.com/stores/encino).

Drive west on Ventura past the James Dean service station toward Hayvenhurst. Look on the south side for the tall red **Encino Center Car Wash** sign with its tile cap, K’s Donuts & Burgers panel and yellow $9.99 readerboard. The sign now stands between the doughnut counter and the brush-bay building. The arched bays open onto the rear apron and a return lane leads back to Ventura. [Visit the car wash](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/#encino-car-wash).

The [Mobil station](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/#mobil-station) is on the east side of Sepulveda, south of Ventura. Turn south at the Galleria and look to the left for the white pole sign with a red “o” and blue letters. Both driveways connect the boulevard to the round pump canopies.

### Movie props and public phones

Movie props are discoveries to find while walking. The public directory contains ten main destinations for each built era, with no vehicle, movie-prop, or other Easter-egg shortcuts. Existing shared bookmarks remain compatible. Two intact payphones face Ventura beside Robinson’s street entrance in the classic eras.

Two payphones and two blue USPS collection boxes serve Ventura and Sepulveda. Eight more phones face their streets at Gelson’s, Encino Center Car Wash, IHOP, the Courtyard Marriott, Fire Station 88, the 777 Motor Inn, Mobil and McGee’s. Look for the other collection boxes by the 7-Eleven near the Marriott and outside La Reina Theatre. These fixtures and the six intersection streetlights appear in all three developed eras.

- *Fast Times at Ridgemont High* and *Valley Girl* appear in the ticket window, Perry’s Pizza, Foot Locker, Laury’s in the 1980s, Sam Goody and Windsor Fashion.
- Look for the paired mannequin and service grille at Robinson’s, the magnified *Innerspace* pod at Ritz Camera and the frosted *Mother* carton at Swenson’s. The *Chopping Mall* robot still greets visitors at Incredible Machine.
- Select the 1980s for the *Commando* prop case inside the pedestrian tunnel. The *Buffy* mirror at Cherokee and the liquid-metal face on the solid roof beside the skylight appear in the 1990s. The face sits well beyond the stepped glass edge. The actual opaque roof blocks sightlines from the atrium, and its viewing position is walkable from the rooftop.
- The drivable DeLorean is in the westernmost painted stall on the north garage roof. Its little dashboard sign reads **Many Pines** in the 1880s, **Twin Pines** in the 1980s, **Lone Pine** in the 1990s, and **No Pines** in the 2000s. The pine silhouettes change with the wording. The printed face points into the cabin, with a plain opaque back facing the windshield. Its position stays fully behind the sloping glass, so the text is readable from the modeled driver’s seat and hidden from outside through the windshield. It reuses the existing instrument texture. The DeLorean, liquid-metal T-1000 and *Night of the Comet* lobby cabinet are crossovers, as distinguished in [Jared’s filming-location notes](https://www.observedimpulse.com/2025/05/lets-digitally-recreate-original.html).

### Find the DeLorean and travel to the 1880s

The first five successful changes among the **1980s**, **1990s**, and **2000s** are free. After that, trying to travel forward displays: “If you wanna go back to the future, you have to find the DeLorean.” Traveling backward remains available. Choosing a different **Day**, **Night**, **Cloudy**, **Sunset**, **Xmas**, or **Retrowave** setting restores a fresh allowance of five era changes and dismisses the old lockout notice. This can be repeated whenever needed. Reselecting the same lighting setting and automatically restoring lighting during time travel do not refill the allowance. Lighting changes do not unlock the 1880s or alter the DeLorean’s unlimited-travel unlock. The lockout notice gives no parking-roof location, directory shortcut, or theater-portal hint. Changing the lighting, selecting the current era, and loading the page do not use a switch.

Walk up to the DeLorean and press **E** or tap **Drive DeLorean** to unlock unlimited time travel and the new **1880s** button. The unlock lasts for the current page session, including after you leave the car. Reloading starts a fresh session.

Choose **1880s Landscape** to arrive on foot in daylight on the dirt trail, three metres south of its marker along the future Ventura Boulevard corridor, looking toward the general store. The DeLorean waits beside the trail and can drive and fly across the landscape. The store is now about 73 metres from arrival, half its former distance. Its entrance, porch and painted sign face the arriving player, and a short dirt path connects its porch to the trail. The mall, modern roads, parking structures, ordinary vehicles, and decorations disappear. The creek, cabins, teepees, and enterable general store remain part of the imagined scene. **Return to trail**, **M**, and **Reset view** bring both you and the DeLorean back to the clearing with the storefront ahead. Other vehicles retain their positions for return. Returning to the 1980s or 1990s restores the saved view where it remains walkable. Choosing 2000s Open air always arrives outside at Ventura and Sepulveda, facing the Galleria. Saved lighting is restored in either case. Direct directory destinations keep their own selected viewpoints.

The static oaks have broad, irregular crowns and low branching, informed by the [National Park Service description of valley oak savanna](https://www.nps.gov/samo/learn/nature/valleyoaksavanna.htm). They reuse two instanced meshes. A narrow brown dirt path follows the approximate Ventura corridor; the 1880s arrival is directly beside its small interpretive sign. The [Fernandeño Tataviam Band of Mission Indians identifies today's Ventura Boulevard as a traditional trade route](https://www.tataviam-nsn.us/community/places-to-visit/los-encinos-state-historic-park/). The wooden marker reads **To Siutcanga**, followed by **Place of the oaks · West** and **Tongva · Tataviam · Chumash**, with **Traditional trade route** in smaller lettering. Siutcanga is the documented Native name of the Encino village west of the Galleria, not a verified proper name for the entire trail. [California State Parks identifies Chumash, Tongva, and Tataviam people at the village](https://parks.ca.gov/?page_id=619). The tribe also identifies the village's people as [Siutcavitam](https://www.tataviam-nsn.us/community/lariver-encino/). No Indigenous proper name for the whole Ventura corridor has been established by these references. The path's exact alignment, width and appearance at the Galleria site are artistic interpretations. A small footnote identifies the sign as an interpretive marker. The path and sign are static, with no added animation or simulation.

For a shortcut to the car, enter Pacific Four on Level 3 and walk down the auditorium’s center aisle into the screen showing *Back to the Sherman Oaks Galleria*. The screen is a portal to the parking roof, placing you beside the DeLorean and facing it. Arriving through the portal does not unlock time travel; you still need to enter the car. You can start inside the auditorium at `#cinema-screen`.

### Ride the red bike and explore the mall

- `#bike-trip` selects **1990s Renovated** and starts the red bike on Galleria Lane beside Camarillo, east of the sealed freeway passage. Press E or tap the bike button to ride south along Galleria Lane, turn onto Ventura, lock it at Robinson’s, and go inside for a cologne sample. Both the ridable bike and the parked companion bicycle appear only in the 1990s. Leaving that era parks the bike and restores walking controls; returning restores the parked bicycle. The two bike destinations are listed only in the 1990s directory.
- In the 1990s, visit `#thunder-blade` in Time-Out and choose **Play Thunder Blade** for the eight-gate flight course. Steer with A/D, the arrow keys, or the on-screen buttons. The same bay becomes **Felix the Cat Pinball** in the 1980s. Visit `#felix-pinball`, press E, then launch with Space and operate the flippers with A/D or Left/Right. Touchscreens have separate flipper and launch buttons. The previous `#canyon-flight` bookmark opens the game belonging to the selected era.
- Visit `#window-booth` for the McDonald’s booth on Level 2. Press E to sit facing the open-air promenade. Tap the fries carton or press F to make it jump.
- Browse the Rambo NES box at `#robinsons-electronics`, Muckman at `#inside-kb-toys`, and *Uncanny X-Men* #241 from *Inferno* at `#inside-comic-city`. At `#inside-software-etc` the trade-in counter quotes illustrative store credit against a copy of *Mortal Kombat Trilogy*.
- In Incredible Machine on Level 1, visit `#chopping-mall-bot` to see the film tribute. Walk up and press E or tap **Greet the bot** to activate its red scanner.
- In the 1990s, white lettering marks the `#comic-city` entrance and an illustrated masthead hangs above the back issues inside. Browse at `#inside-comic-city`. In the 1980s, visit `#inside-b-dalton` for the comic selection; the later Comic City interior is inactive.
- Browse 1980s vinyl records at `?finish=1980s#inside-licorice-pizza`, or 1990s music at `#inside-sam-goody`. At the later `#inside-software-etc`, the Nintendo 64 section includes *GoldenEye 007*, *Super Mario 64* and *The Legend of Zelda: Ocarina of Time*.
- The first click, tap or keypress starts the soundtrack at low volume. **Northridge**, **Reseda**, **Tarzana**, and **Van Nuys** play in order and repeat while walking, driving or changing eras. The footer Sound button mutes both the music and nearby arcade sounds and remembers your choice.
- Visit `#motor-inn-777` at Camarillo and Sepulveda. A red crown with dark red trim sits above the 777 numerals. The footprint and signage are interpretations informed by the aerial in [Jared’s blog](https://www.observedimpulse.com/2025/05/lets-digitally-recreate-original.html) and [the surviving motel](https://www.777motorinn.com/).

### Tap twice or three times to move faster

**W / Up** moves forward and **S / Down** moves backward. Hold once for normal speed, quickly tap and release before holding the second press for **2×**, or make two quick taps before holding the third press for **3×**. The sequence allows 330 milliseconds between presses and caps at 3×. It works while walking, cycling, driving, and flying. The DeLorean uses the same sequence with **R / Page Up** to rise and **C / Page Down** to descend; **F** still engages hover or automatic landing. Touch direction and Rise / Lower buttons support the same sequence, as do Enter / Space on a focused movement button.

Keyboard auto-repeat and overlapping aliases do not add taps. Release ends the active boost, and an opposite direction starts at normal speed. Menus, era changes, vehicle changes, teleports, hidden tabs and lost focus clear the sequence. Walking uses the strongest selected tap, Shift or mouse-wheel pace, without multiplying boosts. The footer displays the active pace. Cars and flight increase directional acceleration and speed limits while retaining their ordinary braking and landing behavior. Adaptive movement substeps preserve collision checks at boosted speeds.

### Drive the neighborhood

The three mall eras share a map-informed street layout: Ventura runs gently southeast, Sepulveda continues north toward the freeway and bends west farther south, Camarillo forms the north edge of the block, and the 405 and **Galleria Lane** follow a longer west-side curve. Street signs mark Galleria Lane at both ends. The existing garage entrances and the two era-specific Camarillo passage states remain connected to the revised streets.

**Directory → Region** shows the wider road network, including the **101 / 405 interchange** and **Los Angeles River**. Drive north on the 405 to reach four simple freeway connections and the 101. The river is a static, shallow concrete channel with a narrow blue water strip north of the 101, passing under the 405 and Sepulveda. The added roads and river use shared static geometry and existing sign textures, with no traffic simulation or animated water. Visible end barriers and turning bays mark the limits of the freeway model.

The supplied modern maps guide the corridors and their relative positions, not exact dimensions or modern lane counts. The mall footprint is still based on the old directory. The interchange predates both modeled eras: [LAPL's April 4, 1960 photograph](https://tessa2.lapl.org/digital/collection/photos/id/126858/) shows the 405 and newly opened Ventura Freeway link. The [USACE Sepulveda Dam Water Control Manual](https://water.usace.army.mil/cda/documents/wc/3258/Sepulveda%20Dam%20-%20WCM%20051989%20better%20graphics.pdf) documents the downstream concrete river channel and its earlier improvements. **West Galleria Gateway is omitted**: a [City of Los Angeles document identifies Galleria Gateway as a private street in 2013](https://cityclerk.lacity.org/onlinedocs/2013/13-0877-S1_MISC_07-12-73-FEIRS.pdf#page=165), but its current alignment in the 1980s or 1990s was not established. Ramp shapes, elevations, lane widths and regional distances remain simplified interpretations.

Cars can cross low curbs and travel over sidewalks, grass, and unobstructed ground throughout the modeled region. Solid buildings, river banks, exposed underground shafts, and elevated edges still stop the car. The 405 extends about 205 metres farther south to a signed turnaround. Local on/off ramps have broad entrances and approximately 7–8 metre pavement widths; the 101/405 connectors are also wider. These changes apply to the 1980s, 1990s, and 2000s.

[Start beside the Galleria Lane coupe](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/#drive). The teal coupe is on the east apron of the north garage at `#north-coupe`. All 43 vehicles, including curbside sedans, wagons in the garage, cars on the roof, the DeLorean and the other specialty vehicles, are parked until you drive them. Walk up to one and press **E** or tap its **Drive** button. Use **W/S** to accelerate, brake or reverse, **A/D** to steer, and **Space** to brake. The arrow keys and touch controls work too. Stop and press **E** to step out. The guide’s **Reset parked cars** button brings the cars back to their starting places.

The **Ghostbusters Ecto-1** waits in a small parking apron immediately west of the 405 pedestrian tunnel, clear of its walking route. Select the 1980s to walk through the open passage. The **A-Team van** is behind Valley Executive Tower, diagonally across Ventura and Sepulveda from the Galleria, beside the eastern edge of its rear garage. Both vehicles are discoveries, with no directory entries. Their bookmarks are `#ghostbusters-car` and `#a-team-van`.

Both vehicles are nostalgic crossovers shared across the three mall eras. Their larger bodies have matching collision bounds, exit offsets and steering wheelbases. Ecto-1’s roof equipment exceeds the existing north garage and underground parking entrance clearances, so it stops before those overhead structures. The A-Team van fits the main vehicle lanes; low pedestrian headers and ramp undersides remain solid. The Ecto-1 has white bodywork, red fins and trim, blue rooftop beacons, static equipment and drawn no-ghost badges. The van has black and charcoal bodywork, a rising red stripe, red wheels and a roof spoiler. Silhouette references include the [Hollywood Star Cars Museum’s Ecto-1](https://www.starcarstn.com/cars/ghostbusters-ecto-1/) and an [A-Team van replica owner’s photographs](https://ateamvan.com/). Each vehicle uses one merged mesh and the existing shared material, with no new textures or animated lighting. Combined geometry buffers are 545,778 bytes, about 0.52 MiB. The 1880s hides these vehicles while keeping the DeLorean available beside the trail.

Five additional drivable crossovers are hidden around the neighborhood in all three mall eras: the **Teenage Mutant Ninja Turtles Party Wagon**, **Ferris Bueller’s Ferrari**, **Knight Rider’s KITT**, the **1989 Batmobile**, and a **cartoon Optimus Prime truck**. Their locations have no directory destinations. Each uses one merged mesh and the shared fleet material, without downloaded textures, animated lights or extra simulation. The Ferrari is red with a tan interior; its front and rear **NRVOUS** plates use blue lettering, a white Illinois background, and December 1986 registration details, based on the [production prop documented by Propstore](https://propstoreauction.com/lot-details/index/catalog/397/lot/138079/113-Morris-Frye-s-Ferrari-License-Plate-FERRIS-BUELLER-S-DAY-OFF-1986) and the [Hagerty Drivers Foundation’s film-car register](https://www.driversfoundation.org/registry/1985-modena-spyder-california). Other hiding locations are intentionally omitted from this visitor overview.

Damage is saved separately for each era in this browser. When the current era has damage, **Repair scenery** appears beside **Reset view**. It restores the scenery and keeps your discoveries. You can also open **?**, expand **Atmosphere and helpful options**, and select **Restore damaged scenery**.

Optimus Prime has a red cab, blue chassis, silver striped trailer, and sixteen tires. The fixed rig is approximately thirteen metres long and does not transform. Approach the cab to enter, use the normal driving controls, and stop to exit beside the cab. Its acceleration, wheelbase, full trailer collision, overhead clearance, and raised forward camera suit the larger vehicle. Finding and driving it contribute to the completion journal. The model adds one shared-material mesh, about 429 KB of geometry, and no textures or lights. It is available in the three developed eras and disappears in the 1880s.

A bright pink **Angelyne Corvette** adds another Los Angeles discovery at the north curb of Ventura, about a block east of Sepulveda near the dry cleaner. The compact C4-inspired sports car has a low wedge hood, dark glass, silver wheels, four round rear lamps, and front and rear plates spelling **ANGELYNE**, exactly as requested. It uses the normal driving controls and all three tap-speed levels. Finding and driving it contribute to the existing vehicle completion categories. It is shared across the 1980s, 1990s and 2000s, and hidden in the 1880s. A single merged mesh uses the existing fleet material, including geometric plate lettering. No textures or animated effects are added. Appending its stable discovery ID preserves the earlier fleet's saved progress and vehicle slots.

Its automatic drift begins during powered turns above about 16 mph. The body turns ahead of the actual travel direction, with a controlled slide capped near 24 degrees. Releasing the accelerator, countersteering or braking restores grip. Higher tap speeds ease the steering lock for manageable turns, while the existing top speed and acceleration remain intact.

**Courtyard Marriott** stands farther south, west of the 405 on the north side of Ventura Boulevard. Its existing `#courtyard-marriott` bookmark remains available. Its beige tower, repeated window and balcony rows, broad podium and entrance canopy draw on [Marriott’s property information](https://www.marriott.com/en-us/hotels/laxsf-courtyard-los-angeles-sherman-oaks/overview/) and [official exterior photographs](https://www.marriott.com/en-us/hotels/laxsf-courtyard-los-angeles-sherman-oaks/photos/). The footprint and 43-metre height are estimates. Three mounted Courtyard Marriott signs reuse one atlas entry. The exterior landmark has a clear driveway and forecourt; hotel interiors are not modeled. The requested name appears in all three mall eras without claiming the same historical branding for each decade. Roofs share the existing Christmas snow treatment.

A **7-Eleven convenience store** stands just west of the Marriott, with orange, green and red fascia bands, colorful facade and roadside logos, illustrated stocked windows, and a clear forecourt connecting to Ventura. This requested location is a nostalgic addition, not a claim about a documented tenant at that exact parcel. The exterior appears in all three developed eras, uses one small shared atlas, and follows the existing walking, driving and flight collision rules. It has no added dynamic lights or animation.

On the original mall’s west-facing walls, large black **May Company** lettering marks the north department store and **Robinson’s** marks the south department store. Both signs sit directly against their facade and appear in the 1980s and 1990s.

- The 405 passes about 15 metres from the north garage and 17 metres from Robinson’s at the closest points in the model. From the west drive, follow the **Lower Parking** arrows down the northbound ramp and turn into P1. Alternatively, turn west beneath **GALLERIA PARKING** from Sepulveda, midway along the frontage, and descend the broad two-way ramp. Both entrances meet the same central aisle, so you can drive through the garage and leave on the other side.
- Enter **North Parking** and follow the arrows around each deck to the roof. Take the yellow launch ramp to land on the east apron, or drive back down. The rooftop jump is a playful addition.
- From Ventura Boulevard, take the **405 North** on-ramp, follow the right lane and take the signed exit to the west parking drive. Camarillo’s narrow underpass is for pedestrians. Park outside and switch to **1980s Original** to explore it on foot.

Serve the app from the repository root:

```sh
python -m http.server 8000 --directory dist
```

Open **? → Controls** for the complete keyboard, mouse, touch, vehicle, elevator, time-travel, and interaction reference. Six essentials appear first. Optional movement, driving, activities, time travel, and screen controls sit in five collapsed sections. The reader has a persistent close button, a Back button to the visitor guide, keyboard navigation, and a narrow-screen layout.

The visitor guide ends with **Created by Jared Reser and GPT 6.2 Astra.** It preserves Jared’s Galleria reconstruction essay and links to [Jared’s research](https://jared-research.com/), [Observed Impulse](https://www.observedimpulse.com/), [AI Thought](https://aithought.com/), and [Iterated Insights](https://iteratedinsights.com/).

Open <http://localhost:8000>. Use **WASD** to move and drag to look. The up and down arrows walk, the left and right arrows turn, and Shift increases walking speed. Hold the **right mouse button** over the scene with **Left Arrow / Right Arrow** to strafe without turning; release it to restore arrow turning. **A/D** also strafe. Left-button dragging still looks around, and car/bike arrow steering is unchanged. The modifier clears on release, cancelled capture, loss of focus, or opening a dialog. Scroll up over the scene to stride forward and down to step back. Scroll while holding a movement key to change your walking pace, up to 3×. Touch devices have directional controls. The directory opens with **M** and includes indoor and outdoor starting points. On the public site, selecting a starting point or changing the atrium finish updates the address so you can bookmark or share that combination. Use the lighting selector beside the viewpoint menu to choose Day, Night, Cloudy, Sunset, Xmas, or Retrowave. It changes the outdoor sky, skylight, shadow direction or intensity, and the light inside the mall. Xmas adds snow to the outdoor landscape and roofs, covers the skylight with opaque white snow, and dresses both balcony levels with holly, ribbon bows and bells. Choose **Visit Christmas court** to see the illuminated tree, Santa and his reindeer. Share the Christmas display with `?time=xmas#christmas-court`. Pair the lighting with either finish, for example `?finish=1980s&time=sunset#elevator-court`. Select **Outside** in the viewpoint menu to look back at the mall from across Ventura or append `#ventura-view` to the URL. WebGL is required for the 3D view. The floor directory also works without WebGL. For a clean recording, click **Hide controls** or press **H**. You can walk and pan with the controls hidden. Press **H** or **Escape**, or tap the scene, to restore them.

### Photo stops, Pacific Four and the food court

On Level 1, walk to the **North stairs · 1981 photograph** or **Elevator court · renovation photograph** viewpoint. Select **Compare photograph**, then hold the button or the space bar to see the original. Release to see the model from the same viewpoint. The elevator and stair photographs come from [Jared’s Galleria collection](https://www.observedimpulse.com/2025/05/lets-digitally-recreate-original.html).

At Pacific Four on Level 3, select **Box office · showtimes**. The era buttons also change the theater’s program. Original brings up *The Empire Strikes Back*, *The Shining*, *Raiders of the Lost Ark*, *Back to the Future*, *Ferris Bueller’s Day Off*, and *Stand by Me*. Renovated brings up *Groundhog Day*, *Jurassic Park*, *Pulp Fiction*, *Toy Story*, *Fargo*, and *Good Will Hunting*. Choose a feature and performance to save a souvenir ticket. Walk past the ticket booth into the auditorium to see Jared’s *Back to the Sherman Oaks Galleria* graphic projected above the seats. Open `#cinema-screen` for a centered shot. These are Jared’s selections spanning each decade. The showtimes are imagined.

The Food court directory destination leads to **Perry’s Pizza counter** and **Orange Julius counter**. The pizzas, menus and printed paper goods are period-inspired illustrations. The counters share one texture atlas.

### Browse the shops across time

The directory, storefront names, window displays, interior shelves, and **Browse shelves** collection follow the selected decade. At a shelf, press **E** or select **Browse shelves** to inspect an item and its release information. The browser also works through the directory without WebGL.

The 1980s add two small walk-in rooms at the documented early store locations: **B. Dalton, suite 121** (`?finish=1980s#inside-b-dalton`) and **Licorice Pizza, suite 125** (`?finish=1980s#inside-licorice-pizza`). Their detailed interiors are interpretations. **Comic City 144**, **Software Etc. 238**, and **Sam Goody 375** have their browsable interiors in the 1990s. An inactive room's shelves and interior collisions disappear together. The 1980s games are available at **Robinson’s electronics**, including the NES *Rambo* release from 1987 that Jared remembers seeing there. Kay-Bee/KB Toys remains browsable in both decades.

| Category | 1980s examples and destination | 1990s examples and destination |
| --- | --- | --- |
| Music | Licorice Pizza: Michael Jackson’s *Thriller*, Prince and the Revolution’s *Purple Rain*, Janet Jackson’s *Control*, and Run-DMC’s *Raising Hell* | Sam Goody: K-Ci & JoJo’s *Love Always*, MC Eiht’s *We Come Strapped*, Nirvana’s *Nevermind*, and TLC’s *CrazySexyCool*, plus labeled older back catalog |
| Comics | B. Dalton: *Wolverine* #1, *Watchmen* #1, *The Dark Knight Returns* #1, *G.I. Joe* #1, and *The Transformers* #1 | Comic City: *X-Men* #1, *Spawn* #1, *Superman* #75, and *Batman* #497, with a separate collector back-issue selection including Jared’s remembered *Inferno* issue |
| Action figures | Kay-Bee: Generation 1 Transformers, G.I. Joe, He-Man, Skeletor, She-Ra, ThunderCats, and the original Leonardo | KB Toys: Muckman, Power Rangers, Jurassic Park, Toy Biz X-Men, Beast Wars, Toy Story, and Spawn |
| Video games | Robinson’s electronics: NES *Rambo*, *Super Mario Bros.*, *The Legend of Zelda*, *Mega Man 2*, and period home-computer games | Software Etc.: PlayStation and Saturn games such as *Mortal Kombat Trilogy*, *Final Fantasy VII*, and *NiGHTS into Dreams…*, alongside SNES, Genesis, Nintendo 64, and PC selections |

The selections represent each decade rather than a single shopping date or a recovered stock inventory. The early dated collections contain no releases after 1989. Older music and comics can remain in the 1990s as explicitly labeled back catalog or collector back issues. Game dates refer to the displayed platform’s North American release, so *Super Mario Bros. 3* belongs to the later collection despite its earlier Japanese debut. Comic on-sale dates and cover dates are distinguished where they differ. The covers, packaging, figures, fixtures, and arrangements use original illustrations and simplified modeled interpretations.

Jared’s [reconstruction notes](https://www.observedimpulse.com/2025/05/lets-digitally-recreate-original.html) inform the remembered Rambo, Muckman, Inferno, Mortal Kombat Trilogy, and K-Ci & JoJo stops. The specific MC Eiht album is a representative selection because the blog does not identify its title. Product references include [The Henry Ford’s boxed Saturn copy of Daytona USA](https://www.thehenryford.org/collections/explore/artifact/492302), [The Strong’s Transformers history](https://www.museumofplay.org/toys/transformers/), and [Image Comics’ original Spawn issue](https://imagecomics.com/comics/releases/spawn-1).

Foot Locker also filters its footwear by decade, keeping [Air Jordan 1](https://www.nike.com/jordan/air-jordan-1) and other early releases in the 1980s and adding the later shoes in the 1990s. Radio Shack’s classic computers and Miller’s Outpost’s denim remain available. The established shared neighborhood, parking, roof access, tower elevator, time-travel rules, and other era scenes retain their existing behavior.

On Level 2, suite 279 remains **Laury’s in the 1980s** and **Metropolis Clothing in the 1990s**. The early boutique displays pastel tops, a belted dress, and a cropped jacket; the later shop displays FUBU, Mecca, Echo Unlimited, Cross Colours, Karl Kani, Wu Wear, Rocawear, Ecko Unltd., Enyce, and Phat Farm T-shirts. Julie’s shopping-counter tribute belongs to Laury’s and disappears, including its collision, in the 1990s. Existing `#inside-metropolis-clothing` bookmarks continue to visit the shared bay. Outdated baked images are suppressed in the WebGL fallback while the current collection remains available through **Browse shelves**.

Metropolis’s labels span the decade: [Echo became Ecko in 1997](https://www.wipo.int/amc/en/domains/decisions/html/2007/d2007-1262.html), [Rocawear began in 1999](https://iconixbrand.com/rocawear/), and [Phat Farm began in 1992](https://www.phatfarm.com/about/). Its assortment is a nostalgic interpretation, not an inventory from one year.

Both decades use one shared merchandise atlas whose width and height are each capped at **2048 pixels**. Product objects and static geometry are reused, and generic window objects are instanced by geometry and era. Switching selects the existing groups and stock collections. `node tools/check-retail-eras.mjs` decodes the production geometry's UVs to verify visible stock and every physical shelf label, tests active and inactive shelving collisions, and confirms stable scene, geometry, buffer, material, texture, and canvas identities through twenty switches. The current atlas is 2041 × 1884 pixels for 150 catalog entries. These are construction and state checks, not a GPU frame-rate measurement.

On Level 3, the green and orange **Sherman Oaks Galleria** wall between The Gap and Pretzels with Cheese traces the mall’s opening, film and music appearances, and 1992 renovation. Open `#galleria-history` or press **E** at the wall to read it. Shop windows throughout the mall display merchandise matched to the tenants, from pianos and necklace busts to books and sneakers.

### Lower Plaza and north parking

On Level 1, look for the green Lower Plaza sign beside **Slavick’s Jewelers** (suite 126). A single narrow escalator descends under the concourse. Open `#slavicks-plaza` to start at the entrance. Downstairs, walk into **P. Eye McFly’s**, explore the mystery-themed dining room, and continue to the expanded covered parking lot. The directory’s Lower Plaza destination starts at the lower concourse. The restaurant and its connection to the mall draw on Jared’s account. The lower floor plan, furnishings, and relative elevations are interpretive.

The shared basement now extends east beneath the property to a **Sepulveda entrance**, based on Jared’s observation of the entrance in *Commando*. Its precise position, dimensions, and internal connection are interpretive. From Ventura and Sepulveda, follow the Galleria side of Sepulveda north to the mounted **GALLERIA PARKING** sign. A roughly 9.3-metre-wide two-way ramp descends 5.15 metres over 40.3 metres to the same P1 aisle used by the west entrance. Wall-mounted signs point toward each exit; the Lower Parking map shows both street connections. The entrance is shared by the 1980s, 1990s, and 2000s. Ground surfaces and low facade pieces are actually opened around the ramp, while the office and modern upper floors bridge above it. The tall specialty vans fit; Ecto-1’s rooftop equipment remains too tall for the marked 2.8-metre covered entrance. The expansion reuses existing materials and sign textures, with no new animated elements or additional cars.

The underground garage’s painted finish follows Jared’s supplied film stills: warm-white walls and upper pillars, deep-green lower sections, and pale-mint accent stripes. Seven wall paintings repeat four tightly stacked **GALLERIA** wordmarks in white and progressively darker greens, with broad curved bands. Six wider botanical paintings use bird-of-paradise leaves and restrained green flower silhouettes. They alternate along the garage walls and continue near both driveway landings. The lettering and plants share one 1024 × 512 canvas texture across all thirteen flat wall faces. The paint adds no collision, animation, lights, or downloaded assets. Exit directions and clearance warnings remain readable. The photographs guide the visual treatment; the mural locations and unobscured botanical details are reconstructed. These finishes remain with the shared underground parking in all three developed eras.

At the north end, walk through May Co. on any of the three mall levels to the exterior stairs. Landings meet the north garage at its own deck heights. The ground-floor pedestrian crossing remains accessible. Open `#north-garage-stairs` to start outside at the foot of the stairs. The garage bays, cars, and department store interior are reconstructed details.

### Look through the atrium skylight

The original mall's skylight follows the **stepped footprint in Jared's supplied 1981 aerial**: a narrow northern rectangle, two square expansions toward the east, a straight western edge, and two diagonal edges meeting at the southern point. The normalized trace is registered above the existing atrium without changing the floor plans or exterior building footprint. The interior photographs guide the straight white ribs, triangular truss bracing, and fine glazing bars. Its shallow roof pitch and registration scale are estimates; the visible steps describe the plan outline, not a stack of different roof levels.

From Level 3, follow the May Co. passage to the north garage stairs. Climb to deck N5 and take the stair marked **Mall Roof**. From there, walk freely over May Co., the main mall roof, and Robinson’s. Walk directly across the sloping skylight to look into the atrium. The access stairs end at the roof, and the old raised catwalk is removed. A shallow sill joins the glass to the flat roof; broad low steps connect Robinson’s slightly taller roof. The walking surface follows the actual glass panels, and the outside roof edge prevents stepping into empty space. This access is a playful addition to the reconstruction.

One shared lightweight mesh definition supplies the stepped glazing, its walking surface, framing, and roof map. Christmas makes the same panels opaque white, including both shoulders and the pointed end. The roof cabinet and liquid-metal discovery sit on flat opaque roof clear of the larger opening. The roof revision reuses the existing materials and adds no textures or animations.

[Start at the skylight](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/#roof-skylight) or choose **Directory → Roof** for the stair entrance. The mixtape cabinet is on the flat roof beside the glass. Walk close to inspect it. The roof map shows the complete walkable area and the retained access stairs. Devices without WebGL can use that map; obsolete catwalk stills are not displayed.

### Walk outside

From the atrium, follow the ground-floor concourse south to Robinson’s. Walk under its sign and through the department store to the glass doors on Ventura Boulevard. In the 1990s, a bicycle rack outside the doors holds Jared’s red bike. Inside, the watch and fragrance counters flank the aisle. Turn left along the sidewalk to reach the signalized intersection at Sepulveda. You can cross either boulevard on foot. From the mall side of Ventura, climb the exterior steps beside the corner office, follow the raised plaza north, then turn left at the opening into the second-floor concourse. The same route works in reverse.

The Galleria occupies the northwest corner. In the 2000s, broad curved steps, stainless rails and checkered paving lead from the sidewalk to the fountain. Look past it to see a glass rotunda on one side and a cream-colored cinema facade on the other. The street photographs guide the architecture; the 2000s scene keeps its ArcLight and Tower Records tenants.

Four marked crossings meet at the curved curbs. Blue street blades hang from swept signal arms with directional turn lenses, pedestrian indicators and crossing buttons. Stop bars, turn arrows, a modern bus-lane legend, flush iron access covers and a northbound green 101 and North 405 guide sign follow the street photographs. From the Galleria sidewalk, look across Sepulveda to the white concrete frame and recessed diagonal braces of Valley Office Plaza at 15233 Ventura. Across Ventura to the southwest, the two offset five-story wings at 15300 Ventura have dark windows, silver spandrels and narrow red accents. The garage behind them has a curved corner screened by vertical fins. The Courtyard Marriott farther west has a cream tower, rows of recessed balconies and a low gray podium.

The modern corner has continuous projecting roof edges around its glass pavilion, deeper charcoal window framing, separate steel window canopies, gray curved steps with rounded handrail ends, and an animated fountain. Its lower entrance canopy shares the same roof surface with the flying-car clearance model. These details interpret Jared’s December 2026 street photographs while retaining the game’s 2000s tenant mix. The nearby Batmobile remains reachable around the south side of the Valley Center garage; the distant ridge radar tower is visible farther south along the Sepulveda sidewalk and from the executive roof.

Open `#valley-executive-tower` to look diagonally southeast at 15260 Ventura. The 21-story tower was completed in 1984. Stone bands wrap its faceted blue-glass front, with City National lettering on its crown in the 2000s. The elevator still connects the lobby and roof. For the other street-level views, use `#intersection`, `#valley-office-plaza`, `#valley-center` and `?finish=2000s#modern-corner`. [Building data](https://www.skyscrapercenter.com/building/valley-executive-tower/39263) · [Street photograph](https://s3.us-east-2.amazonaws.com/media.myelisting.com/listings/9/228271/15260venturablvd03-26-21-XcQ-ATI.pdf) · [Los Angeles County building footprints](https://dpw.gis.lacounty.gov/dpw/rest/services/buildingfootprints/MapServer/0) · [Tower perimeter](https://www.openstreetmap.org/way/340025430), © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).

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

Landmark suites include Time-Out (337) and Pacific Four Theatres (350). Facade subdivisions, elevations, the skylight pitch, stairs, and most storefront finishes are approximate. The 1981 atrium photograph and alternate views in the reconstruction notes guide the central column, short entry flight, stacked lookouts, and crossbridges. Hidden flight angles and dimensions are estimates. Time-Out uses the separate decade lineups documented below. Jared’s notes identify Pac-Man, Defender, and the Space Invaders series in photographs; the photographs do not establish the exact model or placement of every cabinet. The striped entrance and bulbs draw on representative Time-Out storefront photographs in Jared’s notes. The sunset mural, attendant window, and high scores are period-inspired additions.

Open `?finish=1980s#food-court-signs` to face Kaboby, Mexican Dan’s, and Perry’s Pizza on the third floor. Their blue script, multicolored lettering, gold capitals, and ribbed sign band draw on the food-court photograph supplied by Jared. Elsewhere, storefronts carry period-inspired lettering and trade emblems, including a record for Licorice Pizza, an open book for B. Dalton, and piano keys for Baldwin. The menu boards and undocumented wordmarks are interpretations. Visit `#robinsons-sign` to see the raised department-store lettering from across Ventura Boulevard.

The later elevator-court photograph guides the polished ivory floor, charcoal and burgundy inlays, graphite lift tower, silver escalator sides, dark-framed glass and balcony planters. The two enclosed-mall scenes each represent a range of years. Tenant identities, browsing collections, room visibility, and the separately documented Time-Out lineups follow the selected era.

### Early directory tenants and later recollections

The [early directory scan](https://dbase1.lapl.org/webpics/calindex/documents/08/518842.pdf) supplies the original named bays. [Jared’s later-tenant table](https://www.observedimpulse.com/2025/05/lets-digitally-recreate-original.html) labels its location column **“At or Near”** and records observation years where known. Those associations guide the later scene without proving an exact replacement in every bay or establishing a business’s opening year.

| Modeled bay | 1980s name or use | 1990s name or use | Historical qualification |
| --- | --- | --- | --- |
| 121 | B. Dalton, with a browsable comics room | B. Dalton frontage | Early name and location documented; comic stock and interior interpreted |
| 125 | Licorice Pizza, with vinyl records | Unlettered | Early music-shop location documented; later tenant at this exact bay not established |
| 144 | Unlettered | Comic City | Later modeled position follows Jared’s recollection near the north end; blog says at or near Ritz Camera, documented early at 149 |
| 106 | Kay-Bee Toys | KB Toys | Mall presence by 1989 documented; exact modeled suite remains interpretive |
| 238 | Orofino Fine Jewelers frontage | Software Etc. | Original jeweler documented; later game-shop position retained as an interpretation, while the blog places it at or near GNC, originally 254 |
| 375 | The Chipyard frontage | Sam Goody Records | Original cookie shop documented; later music-shop location follows the approved model and third-floor recollection |
| 352 | Unlettered | The Chipyard frontage | Later west-side placement retained from Jared’s model direction |
| 279 | Laury’s | Metropolis Clothing | Era distinction follows Jared’s instructions; Laury’s exact historical suite is unestablished |
| 390, sign only | Belgian Waffle | No sign | Release 121 presentation on the former Amir's north face; this identifier and placement do not establish a historical suite or lease |

Contemporary reporting confirms [Kay-Bee at the Galleria by December 1989](https://www.latimes.com/archives/la-xpm-1989-12-09-vw-493-story.html), [Software Etc. by November 1992](https://www.latimes.com/archives/la-xpm-1992-11-27-va-824-story.html), and [Comic City by August 1994](https://www.latimes.com/archives/la-xpm-1994-08-05-va-33288-story.html). The blog’s association of Sam Goody with Licorice Pizza does not reconcile the early first-floor suite 125 with the later third-floor recollection, so those modeled locations are not described as a verified one-bay succession.

Before the release 120 food-court revision, nine additional bays used the following later signs and generic window assortments from the blog's vicinity associations. This table preserves those earlier modeled associations; the current 1990s food roster is documented in the [later-era food-sign notes](tools/reference/food-signs-1990s.md).

| Early directory bay and name | Earlier modeled later name | Observation year, when supplied |
| --- | --- | --- |
| 259 · Great Earth Vitamins | Cartoon Junction | 1990 |
| 154 · Richman Bros. | Victoria’s Secret | 1989 |
| 142 · Regal Shoes | Footnotes | 1986 |
| 113 · Heaven | Circle Gallery | Unspecified |
| 242 · Baldwin Piano | Essex | Unspecified |
| 233 · Weisfield’s | Hudson Goodman Jewelry | Unspecified |
| 141 · Helen Grace Chocolates | Swiss Jewelers | Unspecified |
| 371 · Thai Pavilion | Belgian Waffle | Unspecified |
| 363 · Amir’s Falafel | Fast and Natural | Unspecified |

Those earlier placements interpreted the blog’s **“at or near” locations**. In particular, the 1986 Footnotes and 1989 Victoria’s Secret observations show that some later-scene names already existed before 1990. The vicinity associations do not establish exact replacement leases. Current interpretive sign placements are distinguished from verified historical locations in the source notes.

Open `#theatre` for the Pacific Four box office on the Level 3 atrium walk beside Kay Jewelers. The theater and Kay’s angled storefront meet at one corner. The circular booth stands in front of the theater, as shown in the [1981 upper-floor sketch](https://github.com/jaredreser/ShermanOaksGalleria1980s-recreation/blob/main/Sherman%20Oaks%20Galleria%20layout%201981%20(top%20level).jpg). Its red facade, amber fanlights, blue “PACIFIC 4 THEATRES” lettering, rounded ticket booth, draw on Gary Fimbres’s 1985 entrance photograph. [Los Angeles Theatres photo reference](https://losangelestheatres.blogspot.com/2023/12/sherman-oaks-galleria.html)

Game references include the [Museum of the Moving Image arcade collection](https://movingimage.org/archived-events/arcade-classics-video-games-from-the-collection/), [Midway’s 1980 Space Invaders Deluxe flyer](https://flyers.arcade-museum.com/videogames/show/982), and [Atari’s Missile Command history](https://atari.com/pages/missilecommand).

### Time-Out arcade eras

Time-Out has **20 upright cabinets in each era**, plus a playable **Felix the Cat pinball table in the 1980s** and **Thunder Blade in the 1990s**. Open `?finish=1980s#arcade-floor` for the early room or `#arcade-floor` for the renovated room. **Arcade lineup** at the entrance and inside the arcade opens a keyboard-accessible, scrollable collection with artwork and release years. It remains available without WebGL; old mixed-era stills are suppressed.

All 1980s upright titles predate 1990. The only upright games appearing in both displayed lineups are **Pac-Man and Galaga**. Thunder Blade (1987) and the original TMNT (1989) appear exclusively in the 1990s selection as older favorites. The selections span each decade; the 1990s room includes later releases through 1998. Release dates establish era suitability, not the exact inventory of this Galleria location.

Felix pinball is an original table made for the walkthrough. Its three-ball game has a working shooter lane, independent moving flippers, bumpers, slingshots, and five FELIX letter targets. Completing the letters awards a Magic Bag bonus and raises the multiplier. High scores are saved locally, including when a player leaves mid-game. The physical table and playable panel share the same cream, teal, red, and gold artwork. The table uses two small static textures and no extra lights. Closing the panel or leaving the era stops its animation, while switching tabs pauses the ball. Felix and Thunder Blade award separate discoveries.

| 1980s upright | Arcade year | 1990s upright | Arcade year |
|---|---:|---|---:|
| Pac-Man | 1980 | Alien vs. Predator | 1994 |
| Donkey Kong | 1981 | Mortal Kombat | 1992 |
| Galaga | 1981 | The Punisher | 1993 |
| Defender | 1981 | Street Fighter Alpha: Warriors’ Dreams | 1995 |
| Space Invaders Deluxe | 1980 | Super Street Fighter II: The New Challengers | 1993 |
| Frogger | 1981 | Teenage Mutant Ninja Turtles | 1989 |
| Centipede | 1981 | X-Men | 1992 |
| Tempest | 1981 | X-Men: Children of the Atom | 1994 |
| Missile Command | 1980 | Pac-Man | 1980 |
| Ms. Pac-Man | 1982 | Galaga | 1981 |
| Dig Dug | 1982 | Mortal Kombat II | 1993 |
| Q*bert | 1982 | NBA Jam | 1993 |
| Joust | 1982 | The Simpsons | 1991 |
| Robotron: 2084 | 1982 | Teenage Mutant Ninja Turtles: Turtles in Time | 1991 |
| Gauntlet | 1985 | Virtua Fighter 2 | 1994 |
| Double Dragon | 1987 | Tekken 2 | 1995 |
| Rampage | 1986 | Marvel vs. Capcom: Clash of Super Heroes | 1998 |
| R-Type | 1987 | Metal Slug | 1996 |
| Ghosts ’n Goblins | 1985 | The King of Fighters ’94 | 1994 |
| Bubble Bobble | 1986 | Sunset Riders | 1991 |

Each upright has an original illustrated marquee and a four-frame 96 × 72 attract scene, with controls matching its one-, two-, three-, or four-player configuration. Robotron has two joysticks. Thunder Blade retains its playable eight-gate flight course. The 20 positions include the existing eight-cabinet center bank; large multiplayer machines stay in that bank, leaving both three-metre aisles and the end crossovers clear. Each era uses the actual visible cabinet widths for collision. If a wider cabinet appears around a visitor during time travel, the visitor returns to the clear arcade entrance on the same floor.

Era changes swap the complete cabinet groups, directory labels, and high scores. Shared games reuse their generated art, materials, and textures. The high-scoreboard redraws its existing canvas. Switching repeatedly does not create additional scene, geometry, material, texture, or canvas resources.

Release references: [ACMI’s Ms. Pac-Man cabinet (1982)](https://www.acmi.net.au/works/117938--ms-pac-man-mame-cabinet/), [Dig Dug (1982)](https://www.arcadearchives.com/en/title/aca-218/), [Double Dragon (1987)](https://www.arcadearchives.com/en/title/aca-015/), [Bubble Bobble (1986)](https://www.arcadearchives.com/en/title/aca-035/), [Capcom’s Ghosts ’n Goblins (1985)](https://captown.capcom.com/en/classic_games/2), [original 1982 flyers for Q*bert, Joust, and Robotron](https://flyers.arcade-museum.com/videogames/list?year=1982), [Gauntlet’s 1985 flyer](https://flyers.arcade-museum.com/videogames/show/409), [Rampage’s 1986 flyer](https://flyers.arcade-museum.com/videogames/show/2595), and [R-Type’s 1987 flyer](https://flyers.arcade-museum.com/videogames/show/874).

Later release references: [Sega’s Virtua Fighter 2 archive (1994)](https://www.sega.jp/history/arcade/product/9099/), [original US TMNT, Turtles in Time, and Tekken 2 flyers](https://flyers.arcade-museum.com/all/list/T), [SNK’s Metal Slug history (1996)](https://www.snk-corp.co.jp/us/games/acaneogeo/metalslug/), [SNK’s King of Fighters ’94 history (1994)](https://www.snk-corp.co.jp/us/games/acaneogeo/kof94/), [Sunset Riders’ 1991 flyer](https://flyers.arcade-museum.com/videogames/show/1054), [Capcom’s Street Fighter history](https://static.capcom.com/streetfighter/manuals/SFIV_TM_SE_02252009_SML.pdf), [Capcom’s collection announcement](https://prtimes.jp/main/html/rd/p/000004387.000013450.html), and [Midway’s original Mortal Kombat II manual (1993)](https://www.thegameisafootarcade.com/wp-content/uploads/2017/03/Mortal-Kombat-II-Game-Manual.pdf). [Sega dates Thunder Blade to December 1987](https://www.sega.jp/history/arcade/product/7653/). Ms. Pac-Man uses its 1982 release date rather than its 1981 copyright date. Defender uses 1981; the US Space Invaders Deluxe cabinet uses 1980.

## Liberace house and piano pool

The shared neighborhood includes a compact interpretation of Liberace's Sherman Oaks house southwest of Pioneer Chicken. Its L-shaped, single-story massing, hipped roof, dormers, tall entry, musical ironwork, and piano-shaped pool come from historical photographs. The pool has an asymmetric grand-piano outline, turquoise water, dark coping, and a full-width keyboard on the deck. The parcel and dimensions are adapted to the game's compressed map, not presented as a measured survey.

The historical basis is the City of Los Angeles [SurveyLA inventory, page 29](https://planning.lacity.gov/odocument/ec00f76d-9f9c-424f-b6d8-17cfdde67786/Encino-Tarzana_Individual_Resources.pdf#page=29), which dates the house to 1953 and identifies the musical pool and balustrade. Visual references include the five photographs in [Hal Lifson's account of the Sherman Oaks home](https://patch.com/california/shermanoaks/liberaces-onetime-home-a-local-landmark), the [1954 pool photograph](https://4.bp.blogspot.com/-dW8aeRIYQlg/TopwU-1U7MI/AAAAAAAABCE/Mm3QTSGiEQg/s1600/liberace_pool.jpg), and the Sherman Oaks appendix on printed pages 47–48 of the [Palm Springs Preservation Foundation's Liberace nomination](https://www.pspreservationfoundation.org/pdf/PiazzadiLiberaceClass1NominationFINAL7.pdf). The latter is used only for its Sherman Oaks appendix. Neither a precise ownership end date nor a later-era exterior paint color is asserted.

The property replaces a generic background block and is shared by the 1980s, 1990s, and 2000s scenes. It is absent from the 1880s landscape. Finding the garden's piano-pool view adds one Easter egg to the existing completion journal. It does not add a public directory destination. Static geometry and small procedural artwork keep the addition inexpensive; photographs are references rather than game textures.

## Working on the model

### Jackson family Hayvenhurst estate

Hayvenhurst Avenue is a shortened residential spur west of the Galleria, running south from Ventura Boulevard to a drivable turning circle. The Jackson family estate stands on the west side, reached through a broad open driveway. This placement deliberately compresses the distance from Sepulveda. The Tudor house, proportions, and courtyard are a photo-inspired interpretation, not a measured site plan.

Architectural references show red-brick lower walls, cream upper panels with dark half-timbering, steep gray gables, pointed polygonal turrets, tall chimneys, a clock turret, a striped courtyard canopy, and a tiered fountain. The three principal image references are the [main entrance](https://4.bp.blogspot.com/-qPwwHeOVNX4/V2TyEy6x0KI/AAAAAAAANQ8/DnddLVwWfF8RK0u9zyUPvW86vsoytR-1ACLcB/s1600/casa%2BHayvenhurst%2BEncino%2B11n.jpg), [courtyard](https://i0.wp.com/corujamusic.com.br/wp-content/uploads/2017/11/casa-de-michael-jackson-hayvenhurst-2.jpg), and [AP aerial reproduced by TMZ](https://ll-media.tmz.com/2015/08/03/0803-hayvenhurst-home-mj-ap-3.jpg). The [City of Los Angeles SurveyLA newsletter, page 2](https://planning.lacity.gov/odocument/be29d7f6-c3f4-4ff5-91dc-151b2ba7d827/HPOZ_Newsletter_October_2013.pdf#page=2) dates the rebuilt house to 1983 and the family's presence at the location to the early 1970s. The recognizable rebuilt form is used in the game's broad 1980s, 1990s, and 2000s periods; the street and estate are absent from the 1880s landscape.

An accessible covered courtyard alcove contains a fictional tribute display of stylized Michael Jackson memorabilia: a red-and-black Thriller jacket, black fedora, loafers and white socks, a Music & Movement gold-record panel, and framed record discs. The white glove has moved to the Imperial rooftop Easter egg display. The official album pages verify [Off the Wall (1979)](https://www.michaeljackson.com/albums/off-the-wall/), [Thriller (1982)](https://www.michaeljackson.com/albums/thriller/), and [Bad (1987)](https://www.michaeljackson.com/albums/bad/). The [Smithsonian's Victory-tour fedora](https://nmaahc.si.edu/object/nmaahc_2009.42.2) provides a 1984 costume reference. These are commemorative game props, not a claim that this exact collection or arrangement existed at the home. One new discovery records the gallery visit without adding a directory shortcut. Static batched geometry and compact procedural textures keep the addition lightweight.

### Source layout

- `dist/plan.mjs` contains individual floor outlines, atrium openings, frontage and suite assignments, the stair alignment, and navigation geometry. Coordinates increase east and south and share a common normalized tracing grid.
- `dist/architecture.mjs` builds the Three.js scene and batches static meshes by material.
- `dist/retail-tenants.mjs` selects early and later tenant names while keeping historical qualifications beside the overrides. `dist/shop-signs.mjs` paints those names and their matching treatments.
- `dist/store-stock.mjs` selects dated collections from the comic, toy, music, game, shoe, and clothing catalogs. `dist/store-windows.mjs` draws the browsable displays using the bounded shared atlas. `dist/window-merchandise.mjs` batches generic window silhouettes into shared, early, and later groups. Retail room activity in `dist/plan.mjs` controls both active interiors and their collision boundaries.
- `dist/modern-footprints.mjs` retains the architectural source coordinates and their map transform. `dist/modern-galleria-plan.mjs` defines the shared public floors, stairs, rails, furnishings and destinations. `dist/modern-circulation.mjs` resolves their movement surfaces. `dist/modern-galleria.mjs` draws the same data on first use.
- `dist/executive-tower-plan.mjs` shares the tower lobby, elevator, roof boundaries, and viewpoint coordinates. `dist/valley-executive.mjs` draws the existing tower and its new entry, roof, and small moving cabin.
- `node tools/check-executive-tower.mjs` checks continuous access through the tower entrance, elevator approaches, roof paths, perimeter containment, and vehicle exclusion in all three mall eras.
- `node tools/check-modern-galleria.mjs` checks reference-plan anchors, public routes in both directions, complete rotunda circuits, stair endpoints, directory stops, retained parking, and raycasts against the actual rendered floor and stair meshes.
- `node tools/check-time-travel.mjs` and `node tools/check-time-travel-flow.mjs` check chronological travel limits, the DeLorean unlock, modern directory links, saved views, and safe movement between era layouts.
- `dist/district-plan.mjs` shares the street network, pedestrian boundaries and landmarks between the 3D model and directory.
- `dist/exterior.mjs` builds the façades, public plaza, intersection and neighborhood.
- `node tools/check-open-ground.mjs` checks curb crossings, open-ground travel, solid building boundaries, and parking exits in all three mall eras.
- `node tools/check-freeway-access.mjs` drives the widened ramps in both directions with lateral offsets and checks the southern extension.
- `node tools/check-roof.mjs` walks the complete roof and skylight in both original mall eras.
- `node tools/check-skylight-geometry.mjs` compares the rendered roof against the supplied aerial's stepped outline, probes glass and solid roof on both sides of each shoulder, and checks that walking support matches the visible triangles.
- `node tools/check-driving.mjs` drives the parking and freeway routes, checks turnarounds and both Camarillo portals, and tests the rooftop landing with the full vehicle footprint.
- `node tools/check-sepulveda-parking.mjs` walks and drives between both underground entrances in all three developed eras, checks both east-ramp lanes, tall-vehicle roof clearance, parked-car access, side walls, and retained upper floors.
- `node tools/check-movie-vehicles.mjs` checks both movie vehicles in all three mall eras, including entry, driving, braking, safe exits, full-size collision bounds, clear pickup routes, shared materials and 1880s visibility. The time-travel flow check preserves existing vehicle bookmarks while verifying their removal from the public directory.
- `node tools/check-hidden-vehicles.mjs` checks all five discoveries without revealing their locations in the directory: road-to-door walking, entry, driving, braking, safe exits and reentry in all three built eras, complete bumper collision, mesh dimensions, shared materials, memory use, and hidden fleet visibility in the 1880s.
- `node tools/check-movie-camera.mjs` evaluates the production camera function against both meshes at their spawns, beside Ventura’s planting strip, and under parking decks. It checks that shortened chase views switch forward without obscuring the road with the vehicle body.
- `dist/walk.mjs` handles movement, viewpoints and the interactive directory.
- `dist/tap-speed.mjs` tracks released tap sequences independently for forward, reverse, rise and descend. `node tools/check-tap-speed.mjs` checks timing, repeat and alias behavior; `node tools/check-tap-speed-integration.mjs` dispatches the production keyboard/touch bindings and executes the actual walking and vehicle input branches. `node tools/check-vehicle-tap-speed.mjs` exercises boosted car, truck, bike and flight speeds, braking, landing and collision sweeps. The time-travel flow check covers movement resets during navigation and era changes.
- `node tools/check-arcade-eras.mjs` constructs the actual mall with Three.js and a recording 2D canvas adapter. It checks both visible cabinet lineups, hidden-era art, distinct attract scenes, shared resources, scoreboard changes, and stable resources over twenty era switches. It does not exercise a GPU.
- `node tools/check-route.mjs` checks the two stair climbs and descents, connectivity from the stairs to every viewpoint, the atrium void, storefront thresholds, escalator treads, elevator landings, access to the arcade interior, both boulevard crossings, the street-level doors and the exterior stairs in both directions.

Focused exploration checks: `node tools/check-curated-directory.mjs`, `node tools/check-exploration-progress.mjs`, `node tools/check-exploration-observer.mjs`, `node tools/check-exploration-actions.mjs`, `node tools/check-exploration-ui.mjs`, and `node tools/check-discovery-reward.mjs`. The former active-play module is retained as unused historical code; the game no longer imports it or records playtime.

Recent landmark checks: `node tools/check-seven-eleven.mjs` exercises storefront approaches, driving routes and flight heights. `node tools/check-delorean-pines-sign.mjs` checks inward readability, exterior occlusion, windshield clearance and all four era labels. `node tools/check-distant-landmark.mjs` traces actual tower sightlines from the intersection and rooftop and checks its distant scale and shared resource use. The wilderness checks cover the relocated, rotated general store and its updated arrival view.

## Imperial Bank animation studio and Tower Records: interpretation notes

The animation studio occupies the Imperial Bank tower behind the corner offices, reached from its south-side entrance along the passage from Sepulveda. Its reception, desks, drawings and cartoon props are an imagined fan tribute within the existing exterior shell. They do not reproduce a documented studio floor plan or identify a particular suite as the actual workplace of a named artist. The interior includes classic Looney Tunes references, an ACME anvil, and prominent Batman: The Animated Series illustrations. The corner office retains its separate small entrance.

The historical connection to the Galleria is real. In his signed September 2007 comment, [Animation Guild representative Steve Hulett recalled Warner Bros. Animation moving from the Galleria office tower into the former May Company building](https://animationguildblog.blogspot.com/2007/09/at-sherman-oaks-galleria.html). A [contemporary June 24, 1999 report](https://www.awn.com/news/warner-unites-feature-and-tv-animation-divisions) describes the proposed animation facility in the converted mall beside the existing Sherman Oaks headquarters. These sources establish the complex's animation history, not the layout or occupancy of this reconstructed studio.

Batman artwork appears in both classic mall eras as an intentional tribute, including a large poster facing the entrance and an animator’s model sheet. Animaniacs remains a 1990s addition. The programs’ historical dates and the game’s display choices are distinct:

| Reference | Historical date | Model era |
| --- | --- | --- |
| Classic Looney Tunes characters and ACME cartoon props | Earlier Warner cartoon tradition | 1980s and 1990s |
| [Batman: The Animated Series](https://www.dc.com/tv/batman-the-animated-series-1992-1995) | 1992–1995 | 1980s and 1990s, as an intentional crossover |
| [Animaniacs](https://amblin.com/tv/animaniacs/) | 1993–1998 | 1990s |

For any future displays, [Tiny Toon Adventures began in 1990](https://amblin.com/tv/tiny-toon-adventures/) and [Pinky and the Brain's standalone series began in 1995](https://amblin.com/tv/pinky-and-the-brain/), after the characters' appearances in *Animaniacs*. Those references would likewise belong only in the 1990s. Neither has a dedicated modeled display in this revision.

The Batman drawing-room treatment takes inspiration from [producer Tom Ruegger's account of Bruce Timm's character designs and Eric Radomski's black-paper backgrounds](https://www.starburstmagazine.com/features/tom-ruegger-batman-complete-animated-series/). The modeled drawings are new illustrations, not claimed surviving production artwork. **Termite Tower** is an authentic office nickname: [Paul Dini's own departure announcement, quoted by AWN in 2004](https://www.awn.com/news/warner-bros-animation-scribe-dini-departs), recalls the Tiny Toons crew using it for their Sherman Oaks offices beginning in 1989.

The 2000s Tower Records interior is also a compact reconstruction. Its browsing furniture and signs interpret a music retailer rather than a recovered shop plan. [Contemporary reporting from February 17, 2002](https://valley.labusinessjournal.com/news/galleria-empire-center-introduce-new-era-in-malls/) confirms Tower Records at the rebuilt Galleria and describes its CDs, videos and books. It does not establish the precise doorway, aisle arrangement, furnishings, stock or display positions used in the game.

`node tools/check-new-interiors.mjs` walks both entries and browsing routes in both directions, checks actual production triangles for floor support and head/body clearance, verifies the era-specific pictures, and checks resource identity across repeated era changes. It uses a recording canvas adapter and CPU raycasts, not a browser or GPU.

`node tools/check-studio-street-details.mjs` verifies visible Batman poster and model-sheet faces from walkable viewpoints, discovery credit in both classic eras, and the ten payphones, four mailboxes, and six lamps in all developed eras. It exercises the four crossing routes, nearby doors, and modern plaza stair approaches, and checks that the new static fixtures share one small atlas, add no lights, and reuse resources across era changes.


## Blockbuster Video and classic vinyl

Blockbuster Video sits directly south of Optimus Prime on the south side of Ventura, farther west of House of Billiards. Open `#blockbuster-video` for the storefront or `#inside-blockbuster-video` to browse its small VHS interior. The blue-and-yellow ticket outline, stacked BLOCKBUSTER / VIDEO lettering, and raised sign shape follow the [original illuminated sign documented by Propstore](https://propstoreauction.com/lot-details/index/catalog/525/lot/209219/538-Light-Up-Blockbuster-Video-Store-Ticket-Stub-Sign-BLOCKBUSTER). The storefront, browsing layout and placement are interpretations of Jared’s requested neighborhood, not a recovered historical store plan. It shares the three developed eras with the adjacent shops.

Frank Zappa’s [*Hot Rats* (1969)](https://www.zappa.com/releases-archive/hot-rats/) and Tom Petty and the Heartbreakers’ [*Damn the Torpedoes* (1979)](https://store.tompetty.com/products/damn-the-torpedoes-remastered) are modeled as vinyl records in both record-store settings. The legacy collection supplies Sam Goody in the 1990s and Licorice Pizza in the 1980s. Tower Records uses the same illustrated jackets on full-size LP sleeves in its rock and staff-picks bins. These small original cover illustrations follow the project’s other modeled record jackets. They add visual merchandise without recorded music.

The video store has a shared parcel plan for walking, car and flying-DeLorean clearance. Its public entrance, interior aisles, neighboring sidewalk and visitor bookmarks are checked against production geometry. The interior adds one discovery, bringing the area catalog to 37, while the Directory retains ten starting points per developed era.
