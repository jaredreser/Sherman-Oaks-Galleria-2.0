# Robinson's and May Company corridor signs

Release 124 replaces the generic department-store lettering at the enclosed mall's corridor ends. Robinson's receives its compact period title-case identity; May Company receives the California chain's distinctive lowercase `may` and smaller `company`. Both classic eras use these original, separate store identities as requested.

## Reference artwork

| Brand | Selected reference | Interpretation |
| --- | --- | --- |
| Robinson's | The retailer's advertisement in the [Orange Coast Daily Pilot, May 4, 1983, page A5](https://archive.newportbeachlibrary.org/NBPL/0/edoc/1326783/1983-05-04%20-%20Orange%20Coast%20Pilot.pdf), also available through the [City of Newport Beach archive](https://ecms.newportbeachca.gov/Web/ElectronicFile.aspx?dbid=0&docid=1326783). | Directly traced compact title-case wordmark, with circular counters, narrow strokes and the angled apostrophe. The advertisement's anniversary slogan is excluded. |
| Robinson's, branch comparison | [LA Architect, February 1981](https://www.usmodernist.org/AIALAX/AIALAX-1981-02.pdf), page 6, showing the newly opened Sherman Oaks Galleria. | The branch photograph supports the compact title-case silhouette. It does not resolve every letter contour or establish the exact corridor plaque's color and mounting. |
| May Company California | [The Department Store Museum's Los Angeles May Company collection](https://departmentstoremuseum.blogspot.com/2010/06/may-company-los-angeles-california.html), the lowercase 1970s-style identity and Sherman Oaks branch illustration. | The California logo has very thin geometric lowercase `may`, with `company` below the a. The contours come from this historical-logo reference. The source image's red hue does not establish this particular interior sign's color. |

The earlier Robinson's handwritten large-R signature and its later all-capital serif identity were compared and rejected for these original-style corridor signs. The chosen 1983 outline more closely resembles the 1981 branch photograph. This update preserves the existing separate Robinson's and May Company naming across the two decade modes; it does not introduce the later merged Robinsons-May identity.

## Local artwork and placement

`dist/anchor-store-sign-traces.mjs` stores both original outlines as closed point contours. Robinson's has twelve contours and May Company fourteen. `dist/anchor-store-signs.mjs` paints them synchronously into the existing sign textures. No network image request or additional font is needed. The renderer fits each mark in physical fascia coordinates before packing, preserving the logo's natural proportions.

The six affected faces are:

- Robinson's at the south end on levels one, two and three.
- May Company's north corridor signs on levels two and three.
- May Company's ground-floor south entrance, facing the mall corridor.

The signs use dark lettering on a warm ivory fascia to suit their existing interior mounting. May Company's parking directions remain separately readable beside the brand. Other exit directions retain their existing text. Exact fascia color and placement are reconstruction choices based on the existing model, rather than a claim to have recovered a measured interior signage drawing.

## Review

The native scene review compares all six mounted faces in both classic eras. It checks the existing geometry, UV coordinates, scene records, lighting and texture counts against release 123, and permits artwork changes only in the three affected shared-atlas cells and the single ground-floor May texture. The selected public still views are refreshed with their existing dimensions and era ordering. Native scene rendering uses approximate lighting and is not a browser GPU performance measurement.

All twelve mounted reviews passed. Both era exports preserved exact geometry and UV buffers, lighting, scene records apart from content-addressed texture filenames, and all unrelated artwork pixels. The target-face visibility audit selected four still-image sheets: north-stairs-model, elevator-court-model, escalator-landing and court-overlook. Their eight existing WebP/AVIF files were refreshed. The archive-model views keep their original aspect ratios, and north-stairs retains its camera lens shift. The existing sky/fallback controller check passed after installation.

See [the mounted preview](anchor-store-signs-124-preview.jpg) and [the portable verification receipt](anchor-store-signs-124-checks.json).
