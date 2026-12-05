// Original historical text for the third-floor reader. Sources stay beside the
// claims they support; the short in-world wall remains a separate texture.
export const galleriaHistory = {
  title: 'The Sherman Oaks Galleria',
  subtitle: 'A history of the mall, the movies, and the place people remember',
  readingTime: 'About 10 minutes',
  timeline: [
    { date: 'October 30, 1980', text: 'The original enclosed Galleria opens.', sources: ['la-architect'] },
    { date: 'December 1980', text: 'Pacific opens the original Galleria cinema.', sources: ['pacific-court'] },
    { date: '1982', text: 'Fast Times at Ridgemont High reaches theaters; Frank and Moon Zappa’s Valley Girl reaches radio audiences.', sources: ['afi-fast-times', 'zappa'] },
    { date: '1992', text: 'Major renovation plans are announced.', sources: ['lat-renovation'] },
    { date: 'January 17, 1994', text: 'The Northridge earthquake strikes the region.', sources: ['usgs'] },
    { date: '1997', text: 'Douglas Emmett acquires the property.', sources: ['sec'] },
    { date: '1999', text: 'The enclosed shopping mall closes.', sources: ['valley-2002'] },
    { date: '2001–2002', text: 'The rebuilt Galleria begins reopening in 2001; the owner records redevelopment completion in 2002.', sources: ['valley-2002', 'sec'] },
    { date: '2007', text: 'The modern cinema becomes an ArcLight location.', sources: ['arclight'] },
    { date: 'July 2021', text: 'Regal begins operating the modern cinema.', sources: ['regal'] },
  ],
  sections: [
    {
      id: 'opening', title: '1. A new landmark at Ventura and Sepulveda',
      paragraphs: [
        { text: 'The Sherman Oaks Galleria opened on October 30, 1980, where Ventura Boulevard meets Sepulveda Boulevard. Developed by Kendall International, it combined a three-level shopping center with office development. Robinson’s and May Company anchored the retail complex, while the smaller stores and the central interior gave visitors reasons to explore between them.', sources: ['la-architect'] },
        { text: 'Its design was a collaboration. A. C. Martin and Associates handled executive architectural duties, planning, exterior design, and structural engineering; Charles Kober Associates designed the retail spaces. A contemporary architectural account described the skylit upper eating area, red carpeting, and tubular railings with a nautical character. Those details help explain the original mall’s distinctive combination of daylight, bright surfaces, and stacked interior views.', sources: ['la-architect'] },
      ],
    },
    {
      id: 'stores', title: '2. Three floors of everyday discoveries',
      paragraphs: [
        { text: 'An early directory preserved by the Los Angeles Public Library reveals the mall’s shopfronts, corners, and destinations. Robinson’s stood at the southern end and May Company at the northern end. Between them were clothing stores, books, records, shoes, food, and entertainment. The upper level brought together the Food Park, cinema, and arcade.', sources: ['directory'] },
        { text: 'Names on that directory include B. Dalton Bookseller, Licorice Pizza, The Gap, Foot Locker, Miller’s Outpost, Orange Julius, Perry’s Pizza, and Time-Out. A visit could combine buying a record, browsing a bookshop, meeting someone over food, and spending quarters at the arcade. The directory is one snapshot; familiar names from later years belong to a changing tenant history.', sources: ['directory'] },
      ],
    },
    {
      id: 'social-place', title: '3. More than a place to shop',
      paragraphs: [
        { text: 'For teenagers, the mall offered a setting where shopping, friendship, work, and free time could overlap. Historian Ryan Reft’s discussion of Fast Times at Ridgemont High and Valley Girl describes the mall as an important social landscape in the films. Their characters navigate jobs, tastes, relationships, and social groups in spaces that many viewers recognized from their own lives. The stores mattered, but so did the opportunity to be around other people.', sources: ['pbs'] },
        { text: 'Personal memories preserve another scale of that history. In his reconstruction notes, Jared Reser recalls riding his bicycle to the Galleria in the 1990s and playing at Time-Out. Such recollections bring back the routes and rituals that a tenant list cannot capture. They also explain why an ordinary storefront, a particular arcade game, or a familiar view across the atrium can become the starting point for rebuilding an entire place.', sources: ['jared'] },
      ],
    },
    {
      id: 'valley-girl', title: '4. Valley Girl and the mall’s cultural afterlife',
      paragraphs: [
        { text: 'In 1982, Frank Zappa and his daughter Moon Unit turned a stylized version of Valley teenage speech into the song Valley Girl. Zappa’s official history identifies Moon as a co-writer and performer and records the single’s rise to number 32 on the American chart. The Galleria belonged to the suburban shopping world evoked by the song. Its exaggerated voice became widely recognizable, although satire should not be mistaken for a complete portrait of the Valley or the people who lived there.', sources: ['zappa'] },
        { text: 'The 1983 film Valley Girl, directed by Martha Coolidge and starring Deborah Foreman and Nicolas Cage, placed a romance across social boundaries in that same cultural landscape. The American Film Institute’s synopsis introduces Julie and her friends shopping at the Sherman Oaks Galleria. A location named in a story and the physical locations used to film it are separate questions: a movie can assemble its fictional mall from more than one real place.', sources: ['afi-valley-girl'] },
      ],
    },
    {
      id: 'movies', title: '5. After closing, the cameras arrived',
      paragraphs: [
        { text: 'Fast Times at Ridgemont High, released in 1982, made the mall part of a much larger shared memory. Directed by Amy Heckerling from Cameron Crowe’s screenplay, the film used the Galleria after normal shopping hours. AFI’s production history describes overnight work, large groups of extras, and crews using the food concessions. Jennifer Jason Leigh prepared for her role by working at Perry’s Pizza for three weeks. The production later returned to capture the mall dressed for Christmas. These details reveal a working shopping center temporarily becoming a film set, with the ordinary routines of retail continuing around the production.', sources: ['afi-fast-times'] },
        { text: 'The setting could also support a very different kind of movie. For Commando, released in 1985, AFI records six nights of filming at the Galleria, with work beginning after the stores closed at 9 p.m. The familiar mall became an action environment. Its public walkways and commercial spaces offered filmmakers a recognizable everyday world in which to stage something extraordinary.', sources: ['afi-commando'] },
        { text: 'Chopping Mall, released in 1986, pushed that transformation into science-fiction horror. AFI identifies the Galleria as the location for the mall interiors and the Beverly Center for exterior material. The film’s dangerous security robots belonged to its fictional premise. This distinction matters when exploring the reconstruction: movie props celebrate the Galleria’s screen associations, while playful crossovers such as the DeLorean add a separate layer of make-believe.', sources: ['afi-chopping-mall'] },
      ],
    },
    {
      id: 'cinema', title: '6. The cinema on the third floor',
      paragraphs: [
        { text: 'The original Pacific cinema began operating in December 1980, shortly after the shopping center opened. A later federal court opinion records its opening and describes a first-run theater equipped with new projection and sound systems. The early mall directory identifies Pacific Four Theatres upstairs. The cinema was therefore part of the original Galleria experience, but its own opening date should be distinguished from the mall’s October debut.', sources: ['pacific-court', 'directory'] },
        { text: 'In this walkthrough, the theater, food court, arcade, and history wall occupy the upper-floor world visitors can explore together. Stopping here to read also offers a useful change of perspective. The reconstructed storefronts show a place at a chosen moment; the history follows what happened before and after that moment, including the rebuilding that eventually replaced the enclosed mall.', sources: [] },
      ],
    },
    {
      id: 'nineties', title: '7. Renovation, competition, and the earthquake',
      paragraphs: [
        { text: 'Plans for a 1992 renovation included marble flooring and seasonal planting to attract older shoppers.', sources: ['lat-renovation'] },
        { text: 'Renovation took place amid wider commercial pressures. Reporting on the later redevelopment described the old center’s difficulty competing with larger shopping destinations. The Galleria’s cultural fame did not automatically translate into lasting retail strength. Its valuable location could support a different business model even as the enclosed shopping center struggled.', sources: ['labj-2001'] },
        { text: 'On January 17, 1994, the magnitude 6.7 Northridge earthquake struck the Los Angeles region.', sources: ['usgs'] },
        { text: 'The mall reopened eleven days later, although recovery at its department stores took longer.', sources: ['lat-quake'] },
        { text: 'A later landlord lawsuit alleged that delayed reopening at Robinsons-May had harmed the center; the dispute settled in 1999.', sources: ['lat-dispute'] },
        { text: 'The chronology is important: the Galleria continued operating after the earthquake, and its commercial difficulties had more than one cause. It would be misleading to describe the old mall as having vanished in the disaster. Changes in shopping competition, the condition of the property, and plans for its future all belong in the story.', sources: ['labj-2001'] },
      ],
    },
    {
      id: 'closing', title: '8. The end of the enclosed mall',
      paragraphs: [
        { text: 'Douglas Emmett acquired the Galleria in 1997 for $51 million, according to the company’s later securities filing. The enclosed mall closed in 1999. Together, these events mark the transition from attempting to sustain the original shopping center to making a different kind of development on the site.', sources: ['sec', 'valley-2002'] },
        { text: 'Contemporary reporting on the redevelopment emphasized a shift toward offices, dining, and entertainment. The question was no longer simply which shops could fill the old mall. The property’s owners were reconsidering how people would use the site throughout the day, with office workers and restaurant or cinema visitors becoming central to its future.', sources: ['labj-2001'] },
      ],
    },
    {
      id: 'rebuilding', title: '9. A new Galleria, 2001–2002',
      paragraphs: [
        { text: 'The new Galleria began reopening in the fall of 2001. A February 2002 account described a development dominated by offices, with retail, dining, and cinema space arranged around a different public environment. This explains why both 2001 and 2002 appear in histories of the rebuilding: reopening had begun before the entire redevelopment was recorded as complete.', sources: ['valley-2002'] },
        { text: 'The owner’s filing dates completion to 2002 and describes the scale of the transformation. A large part of the old mall was demolished; a new retail building and promenade were created; other former retail areas became offices. The work changed the organization and use of the property, rather than merely replacing storefront signs or interior finishes.', sources: ['sec'] },
        { text: 'Gensler was the architect for the rebuilt complex. Project documentation from Clark Pacific also records the 2002 completion. The architecture seen in the modern-era reconstruction, including cream-colored walls, dark framing, glass, and an outdoor pedestrian passage, belongs to this second Galleria. Its public spaces have a different relationship to daylight and the street from the old enclosed atrium.', sources: ['clark'] },
      ],
    },
    {
      id: 'modern-tenants', title: '10. The businesses of the early 2000s',
      paragraphs: [
        { text: 'A December 2002 report helps recover the early tenant mix without relying on today’s signs. It identifies Pacific Galleria 16, Tower Records, The Cheesecake Factory, P.F. Chang’s, Burke Williams, 24 Hour Fitness, Ben & Jerry’s, and Robeks among the businesses associated with the new center. The combination of a multiplex, restaurants, fitness, and personal services shows how far the program had moved from the original department-store mall.', sources: ['labj-tenants'] },
        { text: 'This matters when selecting the 2000s button in the walkthrough. A photograph taken much later can be an excellent reference for a facade while showing businesses that were absent in the early 2000s. The modern scene uses an approximate 2004–2006 setting, with Pacific cinema branding. As with the earlier model, the aim is a coherent period to explore, while the history makes room for the changes that followed.', sources: [] },
      ],
    },
    {
      id: 'later-cinema', title: '11. Pacific, ArcLight, and Regal',
      paragraphs: [
        { text: 'The modern multiplex subsequently changed identity. By late 2007 it had become ArcLight Sherman Oaks. Contemporary reporting described reserved seating and the cinema’s expanded food-and-drink offering, features associated with the ArcLight experience. This was a later chapter in the rebuilt Galleria, separate from the Pacific Four theater that had opened with the original mall.', sources: ['arclight'] },
        { text: 'Regal began operating the modern Galleria cinema in July 2021, a date stated in the company’s 2023 lease announcement. The names Pacific, ArcLight, and Regal can therefore appear in photographs of the same general destination while referring to different periods. Keeping those dates in view helps prevent a reconstruction of the 2000s from quietly becoming a mixture of several decades.', sources: ['regal'] },
      ],
    },
    {
      id: 'remembering', title: '12. Rebuilding a place in memory',
      paragraphs: [
        { text: 'The original Galleria survives through different kinds of evidence: architectural reporting, directories, photographs, film, business records, and the memories of people who knew it. Each answers different questions. A directory locates a shop; a photograph records a surface or sightline; a film preserves movement but may rearrange geography; a recollection explains what made a place personally meaningful.', sources: [] },
        { text: 'This model brings those materials together as an explorable interpretation. Some dimensions and finishes are approximate, and some scenes combine details remembered from different years. The time buttons let visitors compare distinct versions of the site, while the movie props and travel shortcuts add a playful layer. The purpose of the history wall is to keep the documented story available beside that experience, so visitors can enjoy the reconstruction and also understand how the real Galleria changed.', sources: [] },
      ],
    },
  ],
  sources: [
    { id: 'la-architect', label: 'LA Architect, February 1981', url: 'https://www.usmodernist.org/AIALAX/AIALAX-1981-02.pdf#page=6', note: 'Contemporary architectural account, opening date, and design credits. See the Galleria feature on PDF page 6.' },
    { id: 'directory', label: 'Los Angeles Public Library: early Galleria directory', url: 'https://dbase1.lapl.org/webpics/calindex/documents/08/518842.pdf#page=4', note: 'Floor diagrams, store names, and the original cinema. See PDF page 4.' },
    { id: 'pbs', label: 'Ryan Reft, PBS SoCal, February 15, 2013', url: 'https://www.pbssocal.org/history-society/fast-times-with-valley-girls-30-years-later-what-do-two-socal-classics-tell-us-about-america', note: 'Historical interpretation of the social worlds depicted in Fast Times and Valley Girl.' },
    { id: 'jared', label: 'Jared Reser: Let’s Digitally Recreate the Original Sherman Oaks Galleria', url: 'https://www.observedimpulse.com/2025/05/lets-digitally-recreate-original.html', note: 'Personal recollections, photographs, annotated plans, and reconstruction notes. Recollections are identified as such in this history.' },
    { id: 'zappa', label: 'Frank Zappa official site: Valley Girl at 40', url: 'https://www.zappa.com/frank-zappas-satirical-acid-tongued-valley-girl-like-totally-turns-40-watch-now/', note: 'Song credits, release context, and chart history.' },
    { id: 'afi-valley-girl', label: 'AFI Catalog: Valley Girl (1983)', url: 'https://catalog.afi.com/Film/67726-VALLEY-GIRL', note: 'Film credits and synopsis. A story setting does not by itself establish the filming location of every scene.' },
    { id: 'afi-fast-times', label: 'AFI Catalog: Fast Times at Ridgemont High (1982)', url: 'https://catalog.afi.com/Film/56776-FAST-TIMESATRIDGEMONTHIGH', note: 'Production history, overnight Galleria filming, and Jennifer Jason Leigh’s preparation.' },
    { id: 'afi-commando', label: 'AFI Catalog: Commando (1985)', url: 'https://catalog.afi.com/Film/57535-COMMANDO', note: 'Production notes documenting the Galleria night shoots.' },
    { id: 'afi-chopping-mall', label: 'AFI Catalog: Chopping Mall (1986)', url: 'https://catalog.afi.com/Film/57584-CHOPPING-MALL', note: 'Production locations and the film’s fictional premise.' },
    { id: 'pacific-court', label: 'Three Movies of Tarzana v. Pacific Theatres, 828 F.2d 1395 (1987)', url: 'https://law.resource.org/pub/us/case/reporter/F2/828/828.F2d.1395.86-6211.html', note: 'The court’s factual history records the Galleria cinema opening in December 1980.' },
    { id: 'lat-renovation', label: 'Los Angeles Times, June 8, 1992', url: 'https://www.latimes.com/archives/la-xpm-1992-06-08-me-77-story.html', note: 'Renovation reporting.' },
    { id: 'labj-2001', label: 'Los Angeles Business Journal, July 22, 2001', url: 'https://labusinessjournal.com/news/sherman-oaks-once-avalley-girl-shrine-tired-mall/', note: 'Commercial pressures and redevelopment strategy.' },
    { id: 'usgs', label: 'U.S. Geological Survey: the Northridge earthquake', url: 'https://www.usgs.gov/publications/magnitude-67-northridge-california-earthquake-17-january-1994', note: 'Date and magnitude of the 1994 earthquake.' },
    { id: 'lat-quake', label: 'Los Angeles Times, September 1, 1994', url: 'https://www.latimes.com/archives/la-xpm-1994-09-01-me-33729-story.html', note: 'Post-earthquake reopening.' },
    { id: 'lat-dispute', label: 'Los Angeles Times, January 28, 1999', url: 'https://www.latimes.com/archives/la-xpm-1999-jan-28-fi-2431-story.html', note: 'Settlement reporting.' },
    { id: 'sec', label: 'Douglas Emmett SEC registration statement, 2006', url: 'https://www.sec.gov/Archives/edgar/data/1364250/000104746906012519/a2172135zs-11a.htm', note: 'Owner’s account of acquisition and redevelopment, under Sherman Oaks Galleria.' },
    { id: 'valley-2002', label: 'San Fernando Valley Business Journal, February 17, 2002', url: 'https://valley.labusinessjournal.com/news/galleria-empire-center-introduce-new-era-in-malls/', note: '1999 closure, fall 2001 reopening, and the new office-and-entertainment mix.' },
    { id: 'clark', label: 'Clark Pacific: Sherman Oaks Galleria project', url: 'https://www.clarkpacific.com/project/sherman-oaks-galleria/', note: 'Project credits, Gensler’s architectural role, and 2002 completion.' },
    { id: 'labj-tenants', label: 'Los Angeles Business Journal, December 15, 2002', url: 'https://labusinessjournal.com/news/for-whom-the-registers-toll-tale-of-two-malls-at/', note: 'Contemporary reporting on the rebuilt center’s businesses.' },
    { id: 'arclight', label: 'San Fernando Valley Business Journal, December 23, 2007', url: 'https://valley.labusinessjournal.com/news/showing-now-reserved-seating-real-butter/', note: 'The ArcLight conversion and cinema experience.' },
    { id: 'regal', label: 'Regal lease announcement, May 22, 2023', url: 'https://www.prnewswire.com/news-releases/regal-announces-new-lease-agreement-at-sherman-oaks-galleria-301831268.html', note: 'Company statement identifying July 2021 as the start of Regal’s operation.' },
  ],
};
