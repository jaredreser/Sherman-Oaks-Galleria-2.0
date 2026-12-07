# Hot Dog on a Stick: period sign reconstruction for release 125

Research and asset work: December 7, 2026.

## Selected identity and scope

Use the older one-line, irregular rounded HOT DOG lettering followed by a vertical ON / A oval and tall, narrow STICK. This is the brand drawing associated with U.S. serial 76531733, registration 2878790. Its record reports first use in November 1987, supporting its use for the project’s late-1980s and 1990s scenes. The mark was filed in 2003 and registered in 2004; the first-use statement should not be described as a document published in 1987.

I did not locate a sufficiently clear, dated photograph of this exact Sherman Oaks Galleria counter. The artwork is therefore a reconstruction of the period brand identity with referenced mall-neon construction, not an exact branch sign facsimile. The navy fascia and fine bottom color trim are presentation choices for this model. The red ON/A plaque and warm white tubes follow the inspected physical sign variant. The trademark's crosshatched color notation is not literal grid artwork and has been removed.

## Drawing and chronological evidence

- Official USPTO drawing endpoint: https://tsdr.uspto.gov/img/76531733/large . Downloaded and visually inspected as `1987-official-tsdr-mark.jpg` (the server actually supplies a PNG). It is a small 260-by-65 version of the same old one-line mark.
- Higher resolution copy of that drawing: https://uspto.report/TM/76531733/mark.png . Downloaded and visually inspected as `trademark-1987-mark.png`, 1214 by 303. This is the actual tracing source, not a font substitute.
- Readable registration-record copy: https://trademarks.justia.com/765/31/hot-dog-on-a-76531733.html . It reports first use anywhere and in commerce as 1987-11-00, the red/yellow/blue lining statement, filing July 23, 2003 and registration August 31, 2004. This is a secondary copy of USPTO data. The original date fields were not extracted from the primary TSDR document in this bounded research pass.
- Primary brand submission hosted by the USPTO: https://ttabvue.uspto.gov/ttabvue/ttabvue-91294286-OPP-1.pdf . The eight-page filing was downloaded and inspected. PDF page 5 reproduces the old one-line drawing beside registration 2,878,790. Page 2 identifies a newer stacked mark with first use August 26, 2007 and the wordmark with a female head at the far right with first use April 29, 2011. Those newer treatments were not used for the 1990s asset.
- Period Sherman Oaks existence: LA Weekly, August 5, 1998, https://www.laweekly.com/dog-day-afternoon-3/ , lists Sherman Oaks Galleria among the chain's food court locations. This establishes a branch, not its sign geometry.

## Inspected physical sign references

- Large close photograph labelled as Serramonte Mall, Daly City: https://www.pinterest.com/pin/hot-dog-on-a-stick-at-the-serramonte-mall-in-daly-city--446137906822741752/ .
- Full image: https://i.pinimg.com/originals/4e/e7/94/4ee7944ddd236c3dcea931647f81f8fe.jpg . Saved as `serramonte-neon.jpg` and visually inspected. It shows irregular channel letters with inset neon: H and D red, both O letters yellow, T and G blue, STICK red, and stacked white ON/A on a red oval. It is a later photo of the old style, with contemporary menus and packaging visible. No 1990s photo date is asserted.
- Another mall fascia example: https://www.pinterest.com/pin/hot-dog-on-a-stick-woodland-hills-mall-tulsa-ok--335236765993914815/ . Image https://i.pinimg.com/736x/b9/bd/58/b9bd5800d4be92490f502a15c5a79d1a.jpg , saved as `woodland-hills-neon.jpg`. It corroborates red/yellow/blue neon and the oval. It has a different swoosh fascia and no established period date, so the swoosh was not imported.
- Dated photographer page at a different Los Angeles-area mall: https://www.waymarking.com/waymarks/wm7134_Hot_Dog_on_a_Stick_Neon_Glendale_Galleria__Glendale_CA . Posted by silverquill on August 17, 2009. Its two downloaded photographs, `glendale-neon-2009-1.jpg` and `glendale-neon-2009-2.jpg`, have been visually inspected. They show the same playful red/yellow/blue letters and red ON/A plaque in a staggered physical layout. This corroborates neon construction and colors by 2009, not the exact one-line lockup or 1990s Sherman Oaks details. Direct images: https://img.geocaching.com/waymarking/landscape/ebe5f9ad-e814-400d-ae0f-16bbb8f7d4c6.jpg and https://img.geocaching.com/waymarking/landscape/115ba983-6eb4-4cbb-b88b-578583c57578.JPG .

## Official historical image inspected but not used for mall fascia

https://hotdogonastick.com/our-story/ , links an image explicitly described as an 1980s view of the original Santa Monica stand: https://hotdogonastick.com/wp-content/uploads/2016/04/80s-shot-3.jpg . Saved as `official-1980s-beach.jpg`. Its large exterior lettering says HOT DOG STICK with FRESH LEMONADE below, a distinct beach-stand treatment. It was not substituted for the mall identity.

## Production integration

`dist/hot-dog-period-sign.mjs` paints the traced contours in `dist/hot-dog-period-traces.mjs` directly into the existing mounted-lettering atlas. Both classic-era Hot Dog on a Stick branches call this painter. There is no runtime image or external font request. Other restaurant painters retain their own artwork.

The natural mark ratio is approximately 6.10:1. The painter centers it proportionally within the existing sign cell, restores the incoming Canvas state and keeps the letter counters open. The model adds restrained channel depth and luminous inset strokes for the physical neon treatment. The 1990s mounted sign follows the new straight restaurant bank; the 1980s mount retains its original location.

`hot-dog-period-drawing-125.png` preserves the high-resolution tracing source. `hot-dog-period-sign-125.png` shows the actual 640-by-128 production painter output. `shops-food-court-125-preview.jpg` includes its mounted 1990s view and the other release changes.
