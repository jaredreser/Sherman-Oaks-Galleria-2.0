# Promotional window sizing update

- KB Toys: unchanged full safe fit for large figures.
- Comic City, Radio Shack and Software Etc.: selected printed covers/advertisements use 80% of the original full safe linear fit within each pane.
- Sam Goody: both eras use a square full-safe-fit poster made from the original album cover. No cassette or jewel-case graphic, or separate artist/title label is added. The original catalogue objects, physical packaging and shelf presentation are preserved.
- Other stores, current comic choices and vehicle placements are unchanged.

The geometry and artwork check scripts were updated for the new expected presentation. Run `node tools/check-window-artwork.mjs`, `node tools/check-window-displays.mjs` and `node tools/check-music-windows.mjs` in a full checkout with dependencies installed. These end-to-end checks and live rendering were not run in the connector-only session.
