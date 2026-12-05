# Sherman-Oaks-Galleria-2.0
Intended as a faithful recreation / simulation of the 1980s Sherman Oaks Galleria Mall

## Explore the model

A first-person Three.js reconstruction of the original three-level mall. The floor plan follows the early-1980s directory. The default view faces the elevator court in its later white-tile finish. Use **1980s Original** and **1990s Renovated** at the top of the walkthrough to switch finishes in place. The original version has white tubular rails, rust-red carpet, and brick paving edged with pale tile. Open `?finish=1980s#court-overlook` for the third-floor view across the elevator court. The north staircase turns around a central column. Four short flights connect the three concourses, with rounded lookouts between floors and bridges at Levels 2 and 3. Open `#north-stairs` for the ground-floor approach. Time-Out in suite 337 has a walk-in arcade interior.

For a close-up, visit `#ritz-camera` on Level 1 to see the 35 mm cameras, film and original window prints. At `#glass-lift`, the amber numerals inside the car and above each landing follow the elevator. From `#court-overlook`, the skylight trusses frame a view across the planted central court. The shop merchandise and fittings are period interpretations.

The west parking drive links Ventura Boulevard to the underground lot, the rear parking garage and Camarillo Street. Open `?finish=1980s#camarillo-tunnel` to explore the narrow east-west pedestrian passage beneath I-405, or `#freeway-ramps` for the approach from Ventura. The 1990s finish seals the passage. The open and closed configurations follow Jared’s recollection. Road widths, ramp curves and tunnel furnishings are interpretive.

### Reusable roadside billboards

Six freestanding, roughly 14-metre-wide, two-post steel billboards display the six original images provided by the project author, without redrawing or cropping them: **All Valley Karate Championship**, **Angelyne**, **Power 106**, **Universal Studios Hollywood**, **Casa de Cadillac**, and **2002 Valley secession**. The billboard frame is a shared model and each face loads a separate WebP file from `dist/billboard-images/`; editing the artwork or rearranging placements is controlled by the `billboardSites` array in `dist/billboards.mjs`. Posts are solid to pedestrians but the space below each raised sign remains passable.

The karate sign sits relatively close to the mall on the north side of Ventura Boulevard. The others are farther along Ventura or on Sepulveda, at least a modeled block from the mall. Placements are artistic rather than historic surveyed billboard locations. The 2002 secession ad is limited to the renovated-era mode as an explicitly later-period Easter egg, not a claim it appeared in the 1990s. All disappear in the 1800s landscape. The build-preview script embeds these six images in the standalone HTML export.

### Vintage RTD bus stops

Eight period-inspired Southern California Rapid Transit District bus stops sit along both sides of Ventura Boulevard and Sepulveda Boulevard. Each has a concrete-and-wood bench, a vintage-style RTD bus stop sign, a Galleria advertising panel, a graffiti-marked rear panel, and a small litter bin. The repeated fixtures use shared geometry and textures to keep rendering lightweight. They are present in the 1980s and 1990s mall versions and hidden in the 1800s landscape. Their positions and signs are interpretations, not verified historic stop locations. Benches and poles participate in pedestrian collision.

### Movie props and public phones

Open **Directory → Movie props** to visit the props by film, or start at [Sully’s telephone booth](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/?finish=1980s#commando-phone). **Next movie prop** moves between close-up views. You can also find the objects on foot. Each view has a shareable bookmark and a photographic fallback. The intact payphones are beside Robinson’s Ventura entrance.

- *Fast Times at Ridgemont High* and *Valley Girl* appear in the ticket window, Perry’s Pizza, Foot Locker, Metropolis, Sam Goody and Windsor Fashion.
- Look for the paired mannequin and service grille at Robinson’s, the magnified *Innerspace* pod at Ritz Camera and the frosted *Mother* carton at Swenson’s. The *Chopping Mall* robot still greets visitors at Incredible Machine.
- Select the 1980s for the *Commando* prop case inside the pedestrian tunnel. The *Buffy* mirror at Cherokee and the liquid-metal face on the skylight walk appear in the 1990s. Directory stops select the required era.
- The drivable DeLorean is in the westernmost painted stall on the north garage roof. Its little dashboard sign changes from Twin Pines to Lone Pine with the finish. The DeLorean, liquid-metal T-1000 and *Night of the Comet* lobby cabinet are crossovers, as distinguished in [Jared’s filming-location notes](https://www.observedimpulse.com/2025/05/lets-digitally-recreate-original.html).

### Find the DeLorean and travel to the 1800s

The first five successful changes between the **1980s** and **1990s** are free. After that, trying to travel forward displays: “If you wanna go back to the future, you have to find the DeLorean.” Traveling backward remains available. Changing the lighting, selecting the current era, and loading the page do not use a switch.

Walk up to the DeLorean and press **E** or tap **Drive DeLorean** to unlock unlimited time travel and the new **1800s** button. The unlock lasts for the current page session, including after you leave the car. Reloading starts a fresh session.

Choose **1800s** to arrive in daylight on green grass among trees, with distant mountains, sky, sun and clouds. The mall, roads, parking structures, other vehicles and decorations disappear. The DeLorean comes with you, and you can drive it or step out to explore on foot. Selecting **1980s** or **1990s** restores the modern world, your saved modern location and its lighting.

The static oaks have broad, irregular crowns and low branching, informed by the [National Park Service description of valley oak savanna](https://www.nps.gov/samo/learn/nature/valleyoaksavanna.htm). They reuse two instanced meshes. A narrow brown dirt path follows the approximate Ventura corridor; head south from the DeLorean's arrival clearing to find its small interpretive sign. The [Fernandeño Tataviam Band of Mission Indians identifies today's Ventura Boulevard as a traditional trade route](https://www.tataviam-nsn.us/community/places-to-visit/los-encinos-state-historic-park/). The path's exact alignment, width and appearance at the Galleria site are artistic interpretations. The sign is an explanatory marker, not a reconstructed historic object. The path and sign are static, with no added animation or simulation.

For a shortcut to the car, enter Pacific Four on Level 3 and walk down the auditorium’s center aisle into the screen showing *Back to the Sherman Oaks Galleria*. The screen is a portal to the parking roof, placing you beside the DeLorean and facing it. Arriving through the portal does not unlock time travel; you still need to enter the car. You can start inside the auditorium at `#cinema-screen`.

### Ride the red bike and revisit Jared’s favorite stops

- `#bike-trip` starts the red bike west of the freeway and selects **1980s Original**. Press E or tap the bike button to ride. Walk the bike through the Camarillo passage, follow the west drive south, lock it at Robinson’s, and go inside for a cologne sample.
- At `#thunder-blade` in Time-Out, choose **Play Thunder Blade** for an original eight-gate flight course. The wall-mounted marquee and banking seat recall the helicopter cabinet Jared played with Chris. The previous `#canyon-flight` bookmark and personal best scores still work. Steer with A/D, the arrow keys or the on-screen buttons.
- Visit `#window-booth` for the McDonald’s booth on Level 2. Press E to sit facing the open-air promenade. Tap the fries carton or press F to make it jump.
- Browse the Rambo NES box at `#robinsons-electronics`, Muckman at `#inside-kb-toys`, and *Uncanny X-Men* #241 from *Inferno* at `#inside-comic-city`. At `#inside-software-etc` the trade-in counter quotes illustrative store credit against a copy of *Mortal Kombat Trilogy*.
- In Incredible Machine on Level 1, visit `#chopping-mall-bot` to see the film tribute. Walk up and press E or tap **Greet the bot** to activate its red scanner.
- At `#comic-city`, white lettering marks the entrance. The original illustrated masthead hangs over the back issues inside. The later *All-Star Batman* #1 is labeled as a collector’s pick. Browse at `#inside-comic-city`.
- Browse the R&B and soul LPs by artist at `#inside-sam-goody`. At `#inside-software-etc`, the Nintendo 64 section includes *GoldenEye 007*, *Super Mario 64* and *The Legend of Zelda: Ocarina of Time*.
- Select **Sound on** in the footer for footsteps and nearby arcade sounds. The audio is synthesized on demand. The original carpet muffles footsteps, while the renovated tile produces a short reflection.
- Visit `#motor-inn-777` at Camarillo and Sepulveda. The footprint and signage are interpretations informed by the aerial in [Jared’s blog](https://www.observedimpulse.com/2025/05/lets-digitally-recreate-original.html) and [the surviving motel](https://www.777motorinn.com/).

### Drive the neighborhood

[Start beside the west drive coupe](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/#drive). The teal coupe is on the east apron of the north garage at `#north-coupe`. All 33 cars, including curbside sedans, wagons in the garage and cars on the roof, are parked until you drive them. Walk up to one and press **E** or tap its **Drive** button. Use **W/S** to accelerate, brake or reverse, **A/D** to steer, and **Space** to brake. The arrow keys and touch controls work too. Stop and press **E** to step out. The guide’s **Return to west coupe pickup** button brings the cars back to their starting places.

- The 405 passes about 15 metres from the north garage and 17 metres from Robinson’s at the closest points in the model. From the west drive, follow the **Lower Parking** arrows down the northbound ramp and turn into P1. You can drive back out the same way.
- Enter **North Parking** and follow the arrows around each deck to the roof. Take the yellow launch ramp to land on the east apron, or drive back down. The rooftop jump is a playful addition.
- From Ventura Boulevard, take the **405 North** on-ramp, follow the right lane and take the signed exit to the west parking drive. Camarillo’s narrow underpass is for pedestrians. Park outside and switch to **1980s Original** to explore it on foot.

Serve the app from the repository root:

```sh
python -m http.server 8000 --directory dist
```

Open <http://localhost:8000>. Use **WASD** to move and drag to look. The up and down arrows walk, the left and right arrows turn, and Shift increases walking speed. Scroll up over the scene to stride forward and down to step back. Scroll while holding a movement key to change your walking pace, up to 3×. Touch devices have directional controls. The directory opens with **M** and includes indoor and outdoor starting points. On the public site, selecting a starting point or changing the atrium finish updates the address so you can bookmark or share that combination. Use the selector beside **Street view** to choose Day, Night, Cloudy, Sunset, or Xmas. It changes the outdoor sky, skylight, shadow direction or intensity, and the light inside the mall. Xmas dresses both balcony levels with holly, ribbon bows and bells. Choose **Visit Christmas court** to see the illuminated tree, Santa and his reindeer. Share the Christmas display with `?time=xmas#christmas-court`. Pair the lighting with either finish, for example `?finish=1980s&time=sunset#elevator-court`. Select **Street view** to look back at the mall from across Ventura or append `#ventura-view` to the URL. WebGL is required for the 3D view. The floor directory also works without WebGL. For a clean recording, click **Hide controls** or press **H**. You can walk and pan with the controls hidden. Press **H** or **Escape**, or tap the scene, to restore them.

### Photo stops, Pacific Four and the food court

On Level 1, choose **North stairs · 1981 photograph** or **Elevator court · renovation photograph** in the directory. Select **Compare photograph**, then hold the button or the space bar to see the original. Release to see the model from the same viewpoint. The elevator and stair photographs come from [Jared’s Galleria collection](https://www.observedimpulse.com/2025/05/lets-digitally-recreate-original.html).

At Pacific Four on Level 3, select **Box office · showtimes**. The era buttons also change the theater’s program. Original brings up *The Empire Strikes Back*, *The Shining*, *Raiders of the Lost Ark*, *Back to the Future*, *Ferris Bueller’s Day Off*, and *Stand by Me*. Renovated brings up *Groundhog Day*, *Jurassic Park*, *Pulp Fiction*, *Toy Story*, *Fargo*, and *Good Will Hunting*. Choose a feature and performance to save a souvenir ticket. Walk past the ticket booth into the auditorium to see Jared’s *Back to the Sherman Oaks Galleria* graphic projected above the seats. Open `#cinema-screen` for a centered shot. These are Jared’s selections spanning each decade. The showtimes are imagined.

The Level 3 directory also opens directly at **Perry’s Pizza counter** and **Orange Julius counter**. The pizzas, menus and printed paper goods are period-inspired illustrations. The counters share one texture atlas.

### Browse the shops

Open the directory and select **Inside Comic City**, **Inside Software Etc.**, **Inside Foot Locker**, or **Inside KB Toys**. Each doorway also opens from its concourse. At the shelves, press **E** or select **Browse shelves** to inspect an item, see its name and date where known, and flip through the collection. This viewer also works through the directory in browsers without WebGL.

| Shop | On display |
| --- | --- |
| Comic City | Eight individual issues, including Batman #404, Superman #75, Justice League #1, Wolverine #1, Spawn #1, Spider-Man #1, X-Men #1, and The Avengers #273 |
| Software Etc. | Fourteen games and four consoles with controllers. PlayStation and Saturn cases include Final Fantasy VII, Tekken 3, Daytona USA, and NiGHTS into Dreams…. NES and Genesis shelves include Metroid and Streets of Rage 2. |
| Foot Locker | Six modeled shoes, from the adidas Forum High and Air Jordan 1 to the Reebok Pump Omni Zone II and Nike Air Max 95 |
| KB Toys | Optimus Prime, Leonardo, He-Man, Cotton Candy, Teddy Ruxpin, and Rubik’s Cube, with modeled samples and illustrated packaging |
| Sam Goody Records | Five illustrated LP sleeves: Prince and the Revolution’s *Purple Rain*, Daryl Hall & John Oates’ *H2O*, Luther Vandross’ *Never Too Much*, Huey Lewis and the News’ *Sports*, and René & Angela’s *Street Called Desire* |
| Radio Shack, Miller’s Outpost, Metropolis Clothing | TRS-80 computers, western denim, and colorblock sportswear |

These shops combine memories from different years. The items are representative selections and use original illustrations. The fixtures, displays, and stock arrangements are interpretations. Product references include [The Henry Ford’s boxed Saturn copy of Daytona USA](https://www.thehenryford.org/collections/explore/artifact/492302), [Nike’s Air Jordan 1 history](https://www.nike.com/jordan/air-jordan-1), [The Strong's Transformers history](https://www.museumofplay.org/toys/transformers/), and [Image Comics’ original Spawn issue](https://imagecomics.com/comics/releases/spawn-1).

On Level 3, the green and orange **Sherman Oaks Galleria** wall between The Gap and Pretzels with Cheese traces the mall’s opening, film and music appearances, and 1992 renovation. Open `#galleria-history` or press **E** at the wall to read it. Shop windows throughout the mall display merchandise matched to the tenants, from pianos and necklace busts to books and sneakers.

### Lower Plaza and north parking

On Level 1, look for the green Lower Plaza sign beside **Slavick’s Jewelers** (suite 126). A single narrow escalator descends under the concourse. Open `#slavicks-plaza` to start at the entrance. Downstairs, walk into **P. Eye McFly’s**, explore the mystery-themed dining room, and continue to the small covered parking lot. The directory lists all three viewpoints under **Lower Plaza**. The restaurant and its connection to the mall draw on Jared’s account. The lower floor plan, furnishings, and relative elevations are interpretive.

At the north end, walk through May Co. on any of the three mall levels to the exterior stairs. Landings meet the north garage at its own deck heights. The ground-floor pedestrian crossing remains accessible. Open `#north-garage-stairs` to start outside at the foot of the stairs. The garage bays, cars, and department store interior are reconstructed details.

### Look through the atrium skylight

From Level 3, follow the May Co. passage to the north garage stairs. Climb to deck N5 and take the stair marked **Mall Roof**, then follow the handrails over the glass. At the overlook, drag to look into the elevator court, or use **Page Down** and **Page Up**. You can switch eras from above and return by the same route. The roof service walk is an imagined addition for exploring the reconstruction.

[Start at the skylight](https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/#roof-skylight) or choose **Directory → Roof** for the stair entrance. Something was left up on the service landing. Walk close to inspect it. Browsers without WebGL can follow the same stops in still views.

### Walk outside

From the atrium, follow the ground-floor concourse south to Robinson’s. Walk under its sign and through the department store to the glass doors on Ventura Boulevard. A bicycle rack outside the doors holds Jared’s red bike. Inside, the watch and fragrance counters flank the aisle. Turn left along the sidewalk to reach the signalized intersection at Sepulveda. You can cross either boulevard on foot. From the mall side of Ventura, climb the exterior steps beside the corner office, follow the raised plaza north, then turn left at the opening into the second-floor concourse. The same route works in reverse.

Across Ventura, the five-story blue-gray Valley Center Freeway Building fronts the boulevard beside a finished commercial building and Rubin’s Red Hot. The restaurant’s freestanding red-lettered sign, round clock, canopy, and glass frontage follow the supplied photographs. Its placement along the block is interpretive. Visit `?time=sunset#rubins-red-hot` to see the sign against an orange sky with pink clouds. Union Bank Plaza stands across Sepulveda. The corner office, Galleria pylon and Imperial Bank tower are on the mall side. The outdoor map in the directory shows the sidewalks, building footprints, and viewpoints. Open `#corner-sign` to see the double-sided Sherman Oaks Galleria sign from the corner sidewalk.

Choose **Outside → Valley Executive Tower** or open `#valley-executive-tower` to look southeast across the intersection from the mall sidewalk. The tower at 15260 Ventura was completed in 1984 and rises 91.8 metres over 21 stories. Both atrium finishes share this exterior. The faceted outline, ribbon windows and stone bands follow the mapped footprint and street photographs. The lower garage and lobby detailing are approximate. [Building data](https://www.skyscrapercenter.com/building/valley-executive-tower/39263) · [Street photograph](https://s3.us-east-2.amazonaws.com/media.myelisting.com/listings/9/228271/15260venturablvd03-26-21-XcQ-ATI.pdf) · [Los Angeles County building footprints](https://dpw.gis.lacounty.gov/dpw/rest/services/buildingfootprints/MapServer/0) · [Tower perimeter](https://www.openstreetmap.org/way/340025430), © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).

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

Landmark suites include Time-Out (337) and Pacific Four Theatres (350). Facade subdivisions, elevations, the shape of the vault, stairs and most storefront finishes are approximate. The 1981 atrium photograph and alternate views in the reconstruction notes guide the central column, short entry flight, stacked lookouts and crossbridges. Hidden flight angles and dimensions are estimates. The nine original cabinets feature games from 1980 and 1981. The eight additions come from Jared’s memories of playing at Time-Out. Each cabinet has its own illustrated marquee and animated attract screen. The walkthrough covers the three retail floors, the raised promenade and the boulevard intersection, along with the Lower Plaza and north parking. Visitors can walk the stairs and escalators or call the glass elevator and ride it to any of the three retail floors. Recessed shop windows flank open doorways. The wall cabinets feature Pac-Man, Donkey Kong, Galaga, Defender, Space Invaders Deluxe, Frogger, Centipede, Tempest, and Missile Command. The double-sided center bank holds Alien vs. Predator, Mortal Kombat, The Punisher, Street Fighter Alpha: Warriors’ Dreams, Super Street Fighter II: The New Challengers, Teenage Mutant Ninja Turtles, X-Men, and X-Men: Children of the Atom. Open `#arcade-favorites` or `#arcade-fighters` to face the added games. Jared’s notes identify Pac-Man, Defender, and the Space Invaders series in photographs. The photographs do not establish the exact model or placement of every cabinet. Visit the striped marquee from the food court with `#arcade`, or start among the games with `#arcade-floor`. The striped entrance and bulbs draw on the representative Time-Out storefront photos in Jared’s notes. The sunset mural, attendant window, and high scores are period-inspired additions.

Open `?finish=1980s#food-court-signs` to face Kaboby, Mexican Dan’s, and Perry’s Pizza on the third floor. Their blue script, multicolored lettering, gold capitals, and ribbed sign band draw on the food-court photograph supplied by Jared. Elsewhere, storefronts carry period-inspired lettering and trade emblems, including a record for Licorice Pizza, an open book for B. Dalton, and piano keys for Baldwin. The menu boards and undocumented wordmarks are interpretations. Visit `#robinsons-sign` to see the raised department-store lettering from across Ventura Boulevard.

The later elevator-court photograph guides the polished ivory floor, charcoal and burgundy inlays, graphite lift tower, silver escalator sides, dark-framed glass and balcony planters. Both finishes share the same shops and cabinets, spanning several years of the mall’s history.

The floor directory includes direct visits to Comic City (144), Foot Locker (114), KB Toys (106), and Miller’s Outpost (133) on Level 1. On Level 2, Metropolis Clothing (279) and Software Etc. (238) follow Jared’s placements. Level 3 includes Radio Shack (380), Sam Goody Records at the former Chipyard storefront (375), and The Chipyard in the west-side bay formerly shown as a second Amir’s Falafel. The food court retains a single Amir’s. Unidentified storefronts are unlettered. These placements combine the directory with Jared’s recollections.

Open `#theatre` for the Pacific Four box office on the Level 3 atrium walk beside Kay Jewelers. The theater and Kay’s angled storefront meet at one corner. The circular booth stands in front of the theater, as shown in the [1981 upper-floor sketch](https://github.com/jaredreser/ShermanOaksGalleria1980s-recreation/blob/main/Sherman%20Oaks%20Galleria%20layout%201981%20(top%20level).jpg). Its red facade, amber fanlights, blue “PACIFIC 4 THEATRES” lettering, rounded ticket booth, draw on Gary Fimbres’s 1985 entrance photograph. [Los Angeles Theatres photo reference](https://losangelestheatres.blogspot.com/2023/12/sherman-oaks-galleria.html)

Game references include the [Museum of the Moving Image arcade collection](https://movingimage.org/archived-events/arcade-classics-video-games-from-the-collection/), [Midway’s 1980 Space Invaders Deluxe flyer](https://flyers.arcade-museum.com/videogames/show/982), and [Atari’s Missile Command history](https://atari.com/pages/missilecommand).

## Working on the model

- `dist/plan.mjs` contains individual floor outlines, atrium openings, frontage and suite assignments, the stair alignment, and navigation geometry. Coordinates increase east and south and share a common normalized tracing grid.
- `dist/architecture.mjs` builds the Three.js scene and batches static meshes by material.
- `dist/district-plan.mjs` shares the street network, pedestrian boundaries and landmarks between the 3D model and directory.
- `dist/exterior.mjs` builds the façades, public plaza, intersection and neighborhood.
- `node tools/check-driving.mjs` drives the parking and freeway routes, checks turnarounds and both Camarillo portals, and tests the rooftop landing with the full vehicle footprint.
- `dist/walk.mjs` handles movement, viewpoints and the interactive directory.
- `node tools/check-route.mjs` checks the two stair climbs and descents, connectivity from the stairs to every viewpoint, the atrium void, storefront thresholds, escalator treads, elevator landings, access to the arcade interior, both boulevard crossings, the street-level doors and the exterior stairs in both directions.
