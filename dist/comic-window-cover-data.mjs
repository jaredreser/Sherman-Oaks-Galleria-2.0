// Generated from original source pixels by tools/build-window-covers.mjs.
// Full sources, rights-holder links and crops: tools/reference/comic-window-covers-172-sources.json.
const atlases=[Object.freeze({width:1006,height:512,source:new URL('./window-art/comic-features-172-1.webp',import.meta.url).href})];
export const comicWindowCoverArt=Object.freeze(Object.fromEntries(Object.entries({
  "cover-spider-man-1-1990": {
    "id": "cover-spider-man-1-1990",
    "name": "Spider-Man #1",
    "atlasIndex": 0,
    "rect": [
      2,
      2,
      335,
      508
    ],
    "sourceCropDimensions": [
      989,
      1500
    ]
  },
  "cover-x-men-1-1991": {
    "id": "cover-x-men-1-1991",
    "name": "X-Men #1",
    "atlasIndex": 0,
    "rect": [
      341,
      2,
      330,
      508
    ],
    "sourceCropDimensions": [
      1040,
      1600
    ]
  },
  "cover-new-mutants-98-1991": {
    "id": "cover-new-mutants-98-1991",
    "name": "New Mutants #98",
    "atlasIndex": 0,
    "rect": [
      675,
      2,
      329,
      508
    ],
    "sourceCropDimensions": [
      1400,
      2164
    ]
  }
}).map(([id,spec])=>[id,Object.freeze({...spec,atlas:atlases[spec.atlasIndex],rect:Object.freeze(spec.rect),sourceCropDimensions:Object.freeze(spec.sourceCropDimensions)})])));
