# Detailed KB window figures, release 157

## Scope and display treatment

`dist/toy-window-figures.mjs` supplies four dedicated sculptures for the enlarged Kay-Bee and KB Toys window presentations. The 1980s pair is Optimus Prime and Luke Skywalker; the 1990s pair is Dino Megazord and Iron Man. Their shapes are authored for the large window scale, where faces, hands, armor and characteristic silhouettes need substantially more detail than the original small shelf props.

These are Jared's requested display adaptations of the existing toy selections. The project does not claim that life-size figures of these characters were installed at the historical Galleria shops. Their proportions and fixed poses are chosen for recognizable, readable window sculptures rather than a mechanical simulation of the original toys' joints or transformation mechanisms.

`getToyWindowFigure(item)` returns the original object for unhandled names. For one of the four heroes, it caches a shallow clone with an enhanced `model`, `windowFigure: true`, and a small `windowMaterials` palette. All catalogue metadata, original shelf dimensions, package photographs, artwork callbacks and the original item objects remain intact. Only KB's window selection passes through the new helper. Shelf and Browse presentations continue to use the original catalogue objects.

## Original toy references and implemented features

The four original package photographs were already downloaded and reviewed for release 154. Their exact download URLs, edition notes, source hashes and crop records remain in [toy-artwork-154-sources.json](toy-artwork-154-sources.json) and [toy-artwork-154.json](toy-artwork-154.json). The existing images remain the visual reference for the selected editions.

| Figure | Original package source | Details carried into the display sculpture |
| --- | --- | --- |
| Optimus Prime, 1984 Hasbro Generation 1 | [LCG Auctions original Generation 1 lot](https://auction.lcgauctions.com/bids/bidplace?itemid=613), manifest entry `optimus-prime` | Two framed cab windshields, center post and reflection strips; horizontal silver grille and headlights; broad red shoulder housings; chrome exhaust stacks and dark openings; blue fists with separate fingers; silver waist pistons and thigh plates; blue shins with visible outside truck wheels; tall blue helmet fins, narrow cyan eyes and a faceted silver faceplate. |
| Luke Skywalker, 1983 Kenner Jedi Knight Outfit | [4th Moon Toys original 65C card](https://4thmoontoys.com/products/luke-jedi-65c-back-mint-on-card), manifest entry `luke-skywalker` | Slim human proportions, tapered black tunic and trousers, raised black collar, belt and sculpted boots; continuous brown cape with folds and finished edges; swept blond hair, ears, cheek and jaw planes, nose, brows, blue eyes and lips; shaped hands with a black glove on the saber hand; detailed hilt and thin green blade. |
| Dino Megazord, 1993 Bandai Deluxe Set | [The Toy Collectors Guide original MMPR packaging archive](https://thetoycollectorsguide.com/1993-1995-mighty-morphin-power-rangers/), manifest entry `dino-megazord` | A separate five-zord design: red Tyrannosaurus core and broad Pterodactyl breastplate with silver-bordered triangular insets; black Mastodon shoulders, badges and arm assemblies; elephant-head shield with trunk and curved tusks; white/silver pelvis, red upper-leg panels, yellow saber-tooth and blue Triceratops lower legs with different animal heads and horns; red horned helmet, yellow central crest and silver face; long ridged power sword. |
| Iron Man, 1994 Toy Biz animated series | [Collectible Entertainment original Plasma Cannon Missile Launcher package](https://collectibleentertainment.com/product/iron-man-w-plasma-canon-missile-launcher-action-figure/), manifest entry `iron-man` | The base figure's red/yellow palette and round yellow chest center; tapered muscular torso and separate red chest/shoulder plates; ribbed gold abdomen, gold upper arms and thighs, red gauntlets and boots with knee details; angular yellow faceplate within a red helmet, small slit eyes and simple mouth; one open display palm with separate fingers and one closed fist. |

### Additional loose-figure comparisons

The original Megazord package crops its lowest foot details. The [Angel Grove Toys photograph of the original 1993 Deluxe Megazord](https://www.angelgrovecollectables.com/products/bandai-1993-mighty-morphin-power-rangers-deluxe-megazord-3) supplies a clear view of the yellow saber-tooth head, blue Triceratops head and frill, shin machinery, Mastodon shield and helmet. The exact image reviewed is [IMG_0470](https://www.angelgrovecollectables.com/cdn/shop/products/IMG_0470_1024x1024%402x.JPG?v=1563173064). This particular specimen is missing its Triceratops horns; the sculpture restores the character's recognizable three-horn arrangement as a modeled detail.

A [loose 1994 Toy Biz Iron Man comparison photograph](https://www.ebay.com/itm/204371958764), [exact image](https://i.ebayimg.com/images/g/ufcAAOSwR5Fkj97R/s-l1200.jpg), was also inspected for helmet and red/yellow armor construction. That specimen wears different accessory armor and has a square chest detail. The selected original package's exposed figure remains the reference for this sculpture's round yellow chest center and gold abdomen.

No reference image is imported into the figure geometry or downloaded at runtime. The existing original package artwork is unchanged.

## Static geometry and materials

The sculpture recipes use beveled extruded plates, tapered elliptical sections, short curved surfaces and the existing shared 12-by-8 oval primitive. Mechanical silhouettes use purposeful hard edges; human limbs, hair and clothing use tapered or curved surfaces. All generated `BufferGeometry` objects are cached once per character. Item clones are cached by original object identity. Repeated fitting, construction or era changes reuse the recipes and geometries.

| Figure | Approximate triangles | Recipe parts |
| --- | ---: | ---: |
| Optimus Prime | 5,612 | 140 |
| Luke Skywalker | 10,716 | 107 |
| Dino Megazord | 6,180 | 151 |
| Iron Man | 6,036 | 85 |
| Total | 28,544 | 483 |

Triangle counts include the production box and oval primitives as well as custom meshes. Recipe parts describe authored components, not final production draw calls. Each hero remains below 15,000 triangles. The final Luke count includes his raised collar, and the cape has outward-facing front, back, side and hem surfaces.

The existing window fitter measures the complete geometry, including helmet fins, horns, sword and lightsaber. It scales uniformly within the existing pane limits of 2.16 metres high and 0.56 metres deep, with side margins retained. No shelf model is enlarged or replaced as part of this helper.

`windowMaterials` adds restrained roughness/metalness to chrome and armor, plus gentle emission on Optimus's eyes, Luke's blade and Iron Man's yellow details. A window-only material cache applies those options; the ordinary shelf material cache is unchanged. There are no new textures, lights, animations or per-frame geometry updates. Production integration checks and the final native visual review are recorded in the release 157 receipt; native lighting remains approximate and does not measure physical-device frame rate.
