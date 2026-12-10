# Valley discoveries: Batch 2 research

## Approved scope and presentation

Release 143 adds nine retrospective discoveries with stable IDs: `sound-city`, `phil-hartman`, `wayne-gretzky`, `levar-burton`, `paula-abdul`, `sally-ride`, `haim`, `aviation-pioneers`, and `the-office`.

Every display is available in the three developed eras (`brick`, `photo`, and `modern`), following the user's explicit instruction. The cards retain the real historical dates. Their locations in the game are commemorative placements within a compressed Valley map. They do not mark private residences, claim that a studio occupied a nearby shop, or imply that Sally Ride attended the college beside her display.

`dist/valley-culture-history.mjs` exports `valleyCultureHistories` in the existing reader's schema: title, local connection, body, primary source, and ordered source links. The nine bodies contain 128 to 139 words. No copyrighted lyrics, lengthy quotations, private residential addresses, or material about Hartman's death appears in the cards.

## Sources and decisions

### Sound City

- [Los Angeles City Planning, Reseda / West Van Nuys individual resources](https://planning.lacity.gov/odocument/6e6481c1-aec7-48d1-956f-ba42960bc829/Reseda_West_Van_Nuys_Individual_Resources.pdf#page=5) documents the studio's historic significance and Cabrito Road setting. The official indexed text was available; direct PDF retrieval through the research service returned an error.
- [Universal Audio's licensed Sound City product manual](https://help.uaudio.com/hc/en-us/articles/18738187503380-Sound-City-Studios-Manual) supplies the album examples and recording-room context.
- [Film at Lincoln Center's documentary page](https://www.filmlinc.org/films/sound-city/) supplies the film credit and presentation history.
- The card associates albums with the studio without asserting that every track was made there. It does not mistake Fleetwood Mac's self-titled album for an entire recording of Rumours.

### Phil Hartman

- [Hollywood Chamber of Commerce, Walk of Fame biography](https://walkoffame.com/phil-hartman/) documents his graphic arts, Groundlings, writing, television, and voice work.
- [Contemporary Los Angeles Times reporting](https://www.latimes.com/local/obituaries/la-me-phil-hartman-19980529-20160521-snap-htmlstory.html) establishes the Encino connection. Only that small factual detail is drawn from this source in the card; its tragic material is not reproduced.
- His education is described as studying graphic arts, avoiding a discrepancy between biographies about the precise degree history. The display celebrates his creative work.

### Wayne Gretzky

- [LA Kings Insider's team retrospective](https://lakingsinsider.com/2014/01/17/northridge-quake-memories-remain-fresh-for-several-former-kings/) documents the players' Valley ties and the Iceoplex practice facility.
- [Gretzky’s official biography](https://gretzky.com/bio.php) supports the career summary and the origin of his jersey number. The [Kings’ own retrospective](https://www.nhl.com/kings/news/31st-anniversary-of-the-trade-wayne-gretzky-joins-the-la-kings-299713904) independently corroborates the Kings career dates.
- [Contemporary local reporting](https://www.latimes.com/archives/la-xpm-1990-07-08-re-395-story.html) independently supports his neighborhood connection. No address or property details are used.
- The jersey display does not imply he played or trained at LAVC.

### LeVar Burton

- [Hachette's author biography](https://www.hachettebookgroup.com/contributor/levar-burton/) provides a direct publisher source for the Sherman Oaks connection.
- [PBS, To Dine For with Kate Sullivan](https://www.pbs.org/video/levar-burton-actor-and-executive-producer-2yY36G/) includes his first-person neighborhood and literacy discussion, with a public transcript. It supports the career examples and Reading Rainbow context.
- The card uses the documented residential/community connection without making a birthplace or childhood claim. It paraphrases his literacy remarks and does not quote the program's theme song.

### Paula Abdul

- [Her official biography](https://paulaabdul.com/about) supports her choreography, Laker Girls, and recording career.
- [Van Nuys Middle School's official history](https://vannuysms.lausd.org/apps/pages/index.jsp?pREC_ID=2499252&type=d&uREC_ID=4140191) names her among former students and identifies the school's earlier Junior High name.
- [CSUN Daily Sundial, April 21, 1982, page 8](https://digital-collections.csun.edu/digital/api/collection/Sundial/id/22795/download#page=8) provides a contemporary report and photograph of her teaching cheerleading routines.
- The card uses this school and university evidence instead of uncertain graduation dates found on fan sites. It makes no connection between Abdul and the game's specific gymnastics building.

### Sally Ride

- [NASA's astronaut page](https://www.nasa.gov/former-astronaut-sally-ride/) supports the mission role and spaceflight history.
- [NASA Stennis history feature](https://www.nasa.gov/centers-and-facilities/stennis/celebrate-the-role-of-women-in-nasa-history/) explicitly identifies her Encino origin.
- [NASA Science's Ride profile](https://science.nasa.gov/people/sally-ride/) supports her subsequent scientific and educational work.
- The card says first American woman in space, rather than first woman worldwide. The commemorative model represents the shuttle associated with her flight and makes no local college-attendance claim.

### HAIM

- [The band's official Want You Back video](https://www.youtube.com/watch?v=yPQfcG-eimk) provides release and production credits.
- [Under the Radar's contemporary video coverage](https://www.undertheradarmag.com/news/watch_haim_-_want_you_back_video/) identifies the boulevard, neighborhood, and movement depicted in the clip.
- A first-person [Los Angeles Times interview](https://www.latimes.com/entertainment/music/la-et-ms-haim-20170818-story.html) also corroborates the connection, but the card does not depend on its biographical detail or quotes.
- The video year remains explicit despite the user's all-era placement choice. No lyrics or video frames are reproduced.

### Van Nuys aviation pioneers

- [The airport's official history](https://www.iflyvny.com/airport-facts/history) supplies the Metropolitan Airport origins and the separate accomplishments of Elinor Smith, Bobbi Trout, and Florence "Pancho" Barnes.
- Rounded record values follow the official airport account. The vintage aircraft is illustrative; the card does not attribute the same specific airframe to all three pilots.
- The information remains one discovery with three names, as requested.

### The Office

- [Peacock's production-location guide](https://www.peacocktv.com/blog/the-paper-filming-locations-guide), under the section comparing The Office and The Paper, names the Panorama City standing sets and explains the earlier Culver City office filming.
- The card distinguishes Scranton's fictional setting from the Valley's production role. It does not claim that every scene was filmed at one location or that the game display reproduces the actual studio parcel.
- [Peacock’s series page](https://www.peacocktv.com/stream-tv/the-office) supports the cast, start year, and fictional setting. Its indexed material was available; direct research retrieval can redirect to a regional availability notice.
- The broader connection requested by the user is retained. No Scott’s Tots reference is added.

## Verification

The module parses with Node. A direct import confirms exactly nine unique expected IDs, nonempty title/connection/body fields, primary-source consistency, HTTPS links, no em dashes, and 120-180-word bodies. Official archival PDF facts were checked through indexed text where the research service could not fetch the full PDF. The supplied source links are the retrieved source URLs, not invented location references.
