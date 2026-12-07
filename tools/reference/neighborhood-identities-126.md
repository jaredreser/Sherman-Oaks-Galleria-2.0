# Neighborhood identities and La Reina programs, release 126

## User-directed placements

These are requested additions to the compressed game map. The names and door
labels are not statements about actual property ownership or historical leases.

| Addition | Modeled location and treatment |
| --- | --- |
| The Madison | New 15 m by 12 m, two-story west-facing apartment complex centered at `[604,345]`. Its footprint is `[584.645161,320.806452,623.354839,369.193548]`, between Mission Insurance's south end at `307.096774` and Union Bank Plaza's north edge at `382`. A centered front entrance, three upper residential bays, balcony railing, shallow awning and ivory name letters identify it. |
| MNOP | Closed 1.20 m by 2.40 m north-facing door centered at `[609.5,-995.17]` on the tan Sepulveda apartment building across from Fire Station 88. The existing west entrance and approach are retained. |
| on that mug | Exact lowercase lettering on the existing ground-floor sage-green, south-facing northeast courtyard door at `[703.8,-1162.94]`. No duplicate door or altered opening. |

The Madison is appended to the existing neighborhood plan. Its shared footprint
feeds the existing walking, car, flight and roof checks without changing those
controllers. All 32 earlier buildings, their stable indices, and their existing
name-atlas pixels are retained. The new apartment exposes a visitor camera in
its plan without expanding the curated location directory.

The three labels use small physical contour meshes generated from open-source
Liberation letterforms by `tools/build-apartment-lettering.py`. They use existing
materials and introduce no font download, image texture or dynamic light.

## Curated La Reina programs

The following titles are decade-themed selections requested for the recreated
scene. They are **not recovered historical bookings**, and the 1990s and 2000s
programs are not a claim that the real property continued normal cinema operation.
The marquee explicitly identifies the decade feature and film year. Matching
small poster illustrations are original simplified scene artwork.

| Era | Film | Verified release source |
| --- | --- | --- |
| 1980s (`brick`) | *Blade Runner* (1982) | [AFI Catalog](https://catalog.afi.com/Film/68260-Blade-Runner), film header gives 25 June 1982, Harrison Ford, and Ridley Scott. |
| 1990s (`photo`) | *Jurassic Park* (1993) | [Universal Pictures At Home](https://www.universalpicturesathome.com/movies/jurassic-park), details give release year 1993 and director Steven Spielberg. |
| 2000s (`modern`) | *The Dark Knight* (2008) | [Legendary](https://www.legendary.com/film/thedarkknight/), original release 18 July 2008 and director Christopher Nolan. |

Sources checked on 7 December 2026. The existing theatre body, public viewpoint,
canopy, open foyer, box office, neon script, and era-dependent tall blade are
retained. One existing 1024 by 1024 canvas atlas repaints in place when the era
changes. No theatre vertex, UV, material identity or texture identity changes.

## Focused verification

`tools/check-neighborhood-identities.mjs` builds the production meshes and real
Canvas artwork. It checks each label's orientation and physical width and casts
25 sample rays per label to confirm its letters sit visibly above the intended
panel. Six era transitions reproduce all three program canvases exactly while
retaining theatre resources. Optional baseline comparison confirms all 32 prior
infill plans, 2,753 prior infill meshes, the existing name atlas, and all 519 La
Reina meshes including UVs remain exact.

Existing production checks also passed: `check-neighborhood-infill.mjs`,
`check-sepulveda-apartments.mjs`, and `check-courtyard-apartments.mjs`. These cover
the real walking, car, roof and doorway behavior. The courtyard retained all 344
district palms and 62 scattered homes; its 24-material palette and the tan
apartment's 15-material palette remain unchanged.

Native QA cameras and generated review sheets are written outside the checkout
when an output folder is passed to the identity checker. The camera IDs are
`madison-front`, `madison-neighbors`, `mnop-north-door`, `courtyard-mug-door`, and
`la-reina-program`. La Reina requires a program view in all three eras.
