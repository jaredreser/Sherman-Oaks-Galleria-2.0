# La Reina: three films per decade

Release 127 replaces the preceding single-film program with three popular,
playful selections for each developed era. Jared requested separate choices
from every film playing inside the Galleria. These are curated decade programs,
not recovered La Reina bookings, a simultaneous original-release schedule, or
a claim that the historical cinema continued operating into the 2000s.

## Programs and primary sources

The release years are supported by the studio or preservation sources below.
“Fun” is a curatorial judgment based on the films' comedy, adventure, music,
fantasy and family appeal. Popularity includes enduring audience affection as
well as original commercial success; this is not a ranking by box-office gross.
Sources were reviewed on December 7, 2026.

| Era | Film | Year | Source and selection rationale |
| --- | --- | --- | --- |
| 1980s | Ghostbusters | 1984 | The [Library of Congress's 2015 registry announcement](https://www.loc.gov/item/prn-15-216/) identifies the year and describes its lasting popularity and comic treatment of ghosts. |
| 1980s | The Goonies | 1985 | [Amblin's official film page](https://amblin.com/movie/the-goonies/) identifies the 1985 film and describes its treasure-hunt adventure and multigenerational following. |
| 1980s | The Princess Bride | 1987 | The [Library of Congress's registry description](https://www.loc.gov/programs/national-film-preservation-board/film-registry/descriptions-and-essays/?loclr=fbafc) identifies the year and discusses its enduring affection, fairy-tale humor and memorable characters. |
| 1990s | Home Alone | 1990 | [20th Century Studios](https://family.20thcenturystudios.com/movies/home-alone) supplies November 16, 1990 and comedy/family classification. The [Library of Congress's 2023 registry announcement](https://www.loc.gov/item/prn-23-101/) describes its major success and continuing holiday popularity. |
| 1990s | Men in Black | 1997 | The [Sony Pictures Museum](https://www.sonypicturesmuseum.com/collection/film/692/men-in-black.html) identifies 1997, its science-fiction/comedy blend, and its position as Columbia's highest-grossing release at that time. |
| 1990s | The Mummy | 1999 | [Universal's film page](https://www.universalpicturesathome.com/movies/the-mummy-1999) identifies the 1999 action adventure. [Universal Pictures' official anniversary-trailer description](https://www.youtube.com/watch?v=BOh3mbolnfA) discusses the first film's commercial success and cultural following while introducing its sequel's anniversary. |
| 2000s | Shrek | 2001 | [DreamWorks' official film page](https://www.dreamworks.com/movies/shrek) identifies 2001 and describes the film's wide impact and comic fairy-tale quest. |
| 2000s | School of Rock | 2003 | [Paramount's film page](https://www.paramount.com/movies/school-of-rock) identifies 2003 and comedy. The studio's [August 2014 television-adaptation announcement](https://ir.paramount.com/news-releases/news-release-details/nickelodeon-and-paramount-television-team-new-live-action) identifies the original as a successful film; its ensemble music-comedy premise supplies the playful choice. |
| 2000s | Finding Nemo | 2003 | [Disney's film page](https://movies.disney.com/finding-nemo) supplies May 30, 2003 and adventure/animation/comedy/family classifications. [Disney D23's anniversary entry](https://d23.com/this-day/finding-nemo-premieres/) documents its box-office impact and animation Oscar. |

The corresponding program data live in `dist/la-reina-plan.mjs`. Each era has
an immutable three-film array, complete titles, years and source links. An
unrecognized era retains the established `photo` fallback.

## Exact in-mall exclusions

The inventory comes directly from `dist/cinema-programs.mjs`, which supplies
Pacific Four's selection interface, ticket details, listings and physical
posters. The focused check imports that production object rather than keeping
a separately maintained exclusion list. It also exercises the actual poster
painter for every film and includes the poster's line-broken title in the
normalized comparison.

| In-mall program | All active titles |
| --- | --- |
| 1980s Pacific Four | The Empire Strikes Back; The Shining; Raiders of the Lost Ark; Back to the Future; Ferris Bueller's Day Off; Stand by Me |
| 1990s Pacific Four | Groundhog Day; Jurassic Park; Pulp Fiction; Toy Story; Fargo; Good Will Hunting |
| 2000s ArcLight | The current model has cinema branding but no active movie program or film-title posters. |

The audit inspected `pacific-theater.mjs`, `auditorium.mjs`, the modern builder,
its plan and sign painter. The focused check builds the actual modern scene
and records all 51 Canvas text calls, including adjoining display atlases. None
contains any of the nine La Reina film titles. References to films on unrelated
vehicles, toys or merchandise are outside the user's theater-program constraint.

All nine La Reina choices are distinct across eras and disjoint from all
twelve active in-mall films. Future additions to the shared `cinemaPrograms`
object are included automatically in the exclusion check.

## Marquee and poster treatment

Every existing marquee face advertises all three films in three equal-height
rows. Cream titles use bold 43 px Arial in the 640 by 148 atlas cell. Release
years occupy a separate right column in muted gold. Actual native Canvas
measurements leave at least 97.77 px between a title and its year. The long
Princess Bride title fits without horizontal compression or a smaller font.

Each of the two existing three-case foyer banks now displays one poster for
each film. Both original and renovated visibility groups use the same ordering.
The separate outer cases retain their mounts and their existing atlas slots.
`dist/la-reina-program-art.mjs` draws nine original illustrations with recognizable
film settings and motifs: a comic ghost, treasure map and ship, fairy-tale
castle and swords, a snowy house, suited agents, Egyptian adventure, a green
ogre, a stage guitar, and tropical fish. These are local display illustrations,
not reproductions of studio posters. Their heading reads the decade's
“FAVORITES,” reinforcing the curated selection.

The building's footprint, collision, public bookmark, canopy, booth, neon
script, period blade and all 519 physical meshes are retained. Position,
normal, index and transform data match the release-126 baseline exactly.
Only six existing 1.66 m foyer-poster faces change their UV assignment so
each bank can show all three films. No additional canvas, texture, material,
runtime image request or external font is introduced.

## Focused verification

Run from the project root with the native Canvas dependency available:

```sh
node tools/check-la-reina-programs.mjs <output-directory> <release-126-dist-directory>
node tools/check-neighborhood-identities.mjs
```

The first command checks the production film inventory, all twelve Pacific
poster renders, nine distinct decade-correct selections, modern Canvas text,
six complete marquee cells, twelve mounted foyer posters, title/year spacing,
all three poster titles per bank, and twelve era transitions. Era changes
retain the same canvas, texture, mesh/material identities, geometry and UVs;
returning to an era reproduces its exact atlas pixels. The optional baseline
comparison restricts changed UVs to the six existing foyer-poster faces.

The second check retains the release-126 apartment and label assertions while
accepting the new three-film program contract. Its older optional baseline
mode describes release-126's additions and should not be supplied the
release-126 baseline for this update; the dedicated release-127 check owns
the appropriate geometry comparison.

`la-reina-programs-127-checks.json` records the focused evidence, exact module
hashes, exclusion inventory and native camera poses. The adjacent
`la-reina-programs-127-gallery.jpg` was visually inspected for all nine posters
and all three marquee programs. That gallery is an atlas review, not a scene
render. The release's combined native receipt supplies final mounted views.

The three QA camera IDs are `la-reina-program` (unchanged public arrival),
`la-reina-three-films` (closer frontal reading view), and
`la-reina-poster-bank` (the existing left foyer bank). Each applies in all
three eras. Native scene lighting is approximate; these checks do not measure
browser GPU performance.
