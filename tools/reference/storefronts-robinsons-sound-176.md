# Storefront sizing, Robinson’s stairs and new-game sound, release 176

## Requested changes

This update enlarges RadioShack’s original printed window advertisements, matches Sam Goody’s front album covers to its larger side covers, identifies the blank storefront beside Chipyard, connects Robinson’s three classic-era floors with stairs, and restores sound when the visitor explicitly starts a new game.

The source comparison began from GitHub main `ea5090ede393ae2acd4e0dc97ec68d86fa3e0caa` and Site source `5a7ac50996a7abd316c0cab393f0bf2cab258d52`. All 1,168 shared tracked files matched exactly. The only Site-specific file was `.openai/hosting.json` for project `appgprj_6b1104647400819196f1069b31626e84`.

## Storefront artwork

- RadioShack’s three era-specific printed advertisements now use the complete safe cavity fit, instead of 80% of that fit. Their width and height increase by 25%; the full original artwork remains visible. Physical electronics and the shelf catalogue retain their existing size.
- Sam Goody’s eight front album covers, four per classic era, now measure 1.1439 m square. They match the existing Thriller/Purple Rain side covers in the 1980s and Millennium/Spice side covers in the 1990s. The previous front size was 1.66665 m square. The narrower angled frontage retains its existing 0.5881629653 m safe fit.
- `store-windows.mjs` passes the existing frontage selection metadata into its size calculation. The cap applies only to Sam Goody’s preferred front, and RadioShack’s full fit applies only to printed artwork. Comic City, Software Etc., other merchandise and all existing image files remain unchanged.
- The actual rendered-face comparison changes exactly eleven printed faces: eight Sam Goody fronts and three RadioShack advertisements. Twenty other sampled faces retain their dimensions and identities. General window checks retain 665 panes, 536 window sections and 2,331 doorway rays; music checks retain eighteen panes, seventy-two printed fronts across four render orders, and 267 catalogue items.

## The shop beside Chipyard

The blank approach belongs to **Donna’s Hallmark, suite 354**. Its theater-side primary sign already existed, as did the neighboring Sunglass Hut and Things Remembered signs. The unlabeled face was Hallmark’s short return into the west alcove.

The new secondary sign is confined to the exposed span at x = 91, z = 192.5 to 198.5 in plan coordinates. It faces the alcove, clears the perpendicular Things Remembered frame, and retains the original main sign. Both the 1980s and 1990s share this label. No tenant, shop footprint, doorway or walking route moves.

`storefront-sign-placement.mjs` supplies an explicit sign range and a distinct `return-wordmark` type. The small `architecture.mjs` integration uses that range only where requested. The focused sign check covers 108 unobstructed production-geometry rays from twelve supported views, plus 820 neighboring walking samples. Including its retained room tests, it covers 2,064 walking samples.

## Robinson’s stairs

The new staircase occupies the existing south foyer at x = 236 to 254, z = 389 to 412. It connects Levels 1, 2 and 3 at heights 0, 5.15 and 10.30 m. Two return flights per floor and intermediate landings at 2.575 and 7.725 m provide continuous walking in either direction. Upper floor slabs have matching openings; rails protect the void while keeping the connected entrances clear. Small direction signs identify the floors, and the location display reads **Robinson’s stairs**.

`robinsons-stairs-plan.mjs` owns the shared tread, landing and guard geometry and support query. `robinsons-stairs.mjs` adds the static visible parts to the mall’s existing material batches. The model adds 4,462 triangles across six existing materials, including the existing wayfinding atlas, with no new image files, lights or animation. This is a playable reconstruction in the existing foyer, not a claim about an independently verified historic staircase location.

The support query applies only to the classic mall. The 2000s site keeps its separate circulation and elevations. The stair check exercises forty production-controller routes and 16,230 walking steps across both classic eras, including both directions, three lane offsets and second-floor exits. It also checks four rail stops, eight preserved foyer/Ventura routes, sixty modern support samples, 432 tread-support rays, 756 head-clearance rays, thirty-six landing rays and four actual location-label cases. The existing north-stair regression passes 1,200 geometry rays, 720 approach rays, 8,688 walking samples and forty-eight routes after floor retessellation.

## Sound after a full reset

The Explorer journal’s **Reset game → Start new game** transaction now hands off sound enabled and music unpaused. It retains the selected soundtrack, graphics profile and touch mode. The new document writes the enabled sound preference after the successful restart, so a subsequent ordinary refresh cannot bring back the earlier mute setting.

Ordinary deliberate muting still works and survives an ordinary refresh. The initial fresh-visitor default remains on. Playback begins on a permitted click, tap or keypress under the browser’s autoplay rules. The confirmation and visitor guide explain the new behavior.

The production reset test starts with both mute and cassette pause, executes the real reset controller, consumes its one-shot preferences, initializes the real sound module, and verifies enabled/unpaused playback and the following refresh. Storage, history and reload failures still roll back the playthrough and preserve the old preferences. The existing music, cassette and journal UI checks also pass.

The preview browser independently started with **Sound off**, opened the real journal confirmation, completed a test new game, displayed **Sound on**, played the audio element after a keypress (`muted: false`, `paused: false`, `readyState: 4`), and retained **Sound on** after another refresh. This test used the isolated preview origin, not the published origin’s saved exploration data.

## Compatibility and verification boundaries

The existing Site URL and project, public audience, `galleria-exploration-v1` storage key, schema version 2, catalogue identities, fleet identities, first reward at 10%, and all sixteen reward milestones remain unchanged. This deployment does not reset player progress. Release 175’s vehicle pass-through behavior and visibility optimizations remain in place; the production vehicle regression passes its thirty-six scenery/water routes, building/fleet stops, reverse, exits, era recovery and occlusion warmup cases.

The review browser cannot provide WebGL. Browser evidence covers the real reset, sound control, media playback and interface; production controller/geometry checks and native GLES renders cover the three-dimensional changes. Native material lighting is approximate and omits local shadows. No browser GPU frame-rate result is claimed.

Twenty-three final native views cover all Sam Goody frontages, RadioShack frontage and poster details, Chipyard and its neighbors, and ground/third-floor stair approaches in both classic eras. Their manifests match all 373 current JavaScript modules and every referenced source asset. The complete deployed directory grows by 8,794 bytes, from 65,819,218 to 65,828,012 bytes. All 374 existing non-code assets, totaling 60,894,962 bytes, remain byte-identical.

The full historical storefront suite has unrelated older fixture mismatches. The obsolete later-era food count was corrected from thirteen to the already established twelve. Its Belgian Waffle view still faces the reverse side after earlier frontage changes, and `check-west-alcove-shops.mjs` still expects 169 catalogue items and thirteen atlas columns instead of the established 267 items and seventeen columns. Those unrelated assertions and thresholds were not weakened; focused neighboring-sign and walking coverage supplies this release’s relevant gate. The machine-readable receipt records those baseline findings and the completed checks.

The full historical `check-time-travel-flow.mjs` also stops at its old exact portal-arrival coordinate assertion. Running the unchanged release-175 source and test reproduces the identical actual and expected coordinates, confirming this predates the staircase and sound work. The sixteen-case `--startup-only` run passes, as do `check-time-travel.mjs` and the current fifteen-case vehicle-unlock controller suite, which covers the actual relocated DeLorean, portal, occupied destinations, era transitions and resets. The historical exact-coordinate assertion is retained rather than weakened.

## Publishing

Follow `AGENTS.md`: publish the same tested source files to GitHub main and the existing public Site at https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site/. Preserve the Site-only hosting manifest. The saved archive must match the committed Site source, and the GitHub update must use a non-forced expected-head check.
