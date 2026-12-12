# Promotional window sizing update

- KB Toys: unchanged full safe fit for large figures.
- Comic City, Radio Shack and Software Etc.: selected printed covers/advertisements use 80% of the original full safe linear fit within each pane.
- Sam Goody: both eras use a square full-safe-fit poster made from the original album cover. No cassette or jewel-case graphic, or separate artist/title label is added. The original catalogue objects, physical packaging and shelf presentation are preserved.
- Other stores, current comic choices and vehicle placements are unchanged.

## Verification on December 11, 2026

The update from GitHub commit `f1e36be22984cf1601d15da9acfe88986277b6a5` has now been exercised in the full Site checkout. Only the expected five files differed from the prior Site source; all other shared files matched.

| Check | Result |
| --- | --- |
| `node tools/check-window-displays.mjs` | Passed: 215 store/era pairs, 536 sections, 665 panes, 259 doorways and 2,331 doorway rays. |
| `node tools/check-music-windows.mjs` | Passed: 267 catalogue items preserved, 18 panes, four render orders and 72 printed fronts. |
| `node tools/check-window-artwork.mjs` | Passed: 33 faces/tiles, three atlas pages within 2048 pixels, 81 viewing rays, 27 clear-strip rays, 12 source completions and 12 era flips. |
| `node tools/check-exploration-progress.mjs` | Passed: reload persistence, legacy migration, retained cassette/house/mailbox discoveries, catalogue growth, storage failures and future-version protection. |

The original artwork test placed several rays exactly on the shared diagonal of a printed page's two triangles. After enlargement, floating-point rounding made one Spider-Man probe miss both triangles although the complete page rendered correctly. The test now offsets its vertical sample fractions by 0.001 from those seams. It retains nine probes per feature, all visibility thresholds and every original assertion. No game rendering code changed during this correction.

Native visual review inspected 16 production-scene views across both classic eras: all four affected stores, all three Sam Goody frontages and a Comic City close-up. Album art is square and free of added package/footer graphics; other enlarged posters remain inside the glazing with clear entrances. The Spider-Man and other current comic covers render complete and unobscured.

The review browser loaded the game interface, switched eras and opened the exploration journal. Its WebGL vendor/renderer is disabled, so browser walking/driving and GPU performance could not be verified there. The separate native GLES3 captures use actual scene geometry, canvas artwork and textures, with approximate material lighting and no local shadows.

## Saved progress and publishing destinations

The exploration module and catalogue are unchanged. Storage remains `galleria-exploration-v1`, schema 2, on the same Site origin; tests use isolated storage and no player save is cleared. Existing vehicle rewards, discoveries, reset flow and all unrelated game features are retained.

Publish to the existing public project `appgprj_6b1104647400819196f1069b31626e84` at https://sherman-oaks-galleria-walkthrough.scalykiwi8.chatgpt.site. Preserve `.openai/hosting.json`; GitHub intentionally has no Site hosting manifest. Continue synchronizing playable files, checks and documentation with `jaredreser/Sherman-Oaks-Galleria-2.0` main for future requested releases, as required by `AGENTS.md`.
