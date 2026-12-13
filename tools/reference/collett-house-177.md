# Collett Avenue house north of 7-Eleven

Release 177, December 12, 2026.

## Requested appearance and placement

Adds an exterior interpretation of the house in the user-supplied street-view
photo labelled 4838 Collett Ave. Its placement is adapted to the game's
compressed neighborhood; it does not assert that the real home is beside this
7-Eleven.

The garage front is at plan coordinate `[-385, 305]`, with east along increasing
x and north along decreasing z. The reserved lot is `[-430, 268, -356, 342]`.
The house sits immediately north of 7-Eleven's parcel, with a grass gap between
the properties. Its front, garage doors and broad driveway face east. The
driveway can be approached from the open corridor beside 7-Eleven. Los Encinos
Park, the Marriott apron, existing district palms and vehicle homes retain
their original positions.

The photo guides the two-story pale stucco exterior, paired upper gables and
white trim, gray-brown roofs, chimney, double-width and single-width garage
doors, pale stone surround, curved entry walk, lawn, mailbox and landscaping.
The Google interface and passerby are omitted. This is an exterior addition;
the building and closed garage doors remain solid.

## Integration and preservation

`collett-house-plan.mjs` supplies the shared rendering and collision geometry.
`collett-house.mjs` builds static opaque exterior batches. The house appears in
the 1980s, 1990s and 2000s, and is absent from the 1880s landscape. The map shows
its footprint and driveway; the location HUD names the property.

Walking, driving, flight, roof support, clearance and chase-camera queries use
the same plan. Vehicles retain the release-175 scenery policy: decorative
trees, mailbox and boundary scenery are passable while the building remains
solid. Existing world-damage behavior applies through the normal exterior
material pipeline. No new animation loop, lights, image downloads or texture
assets are needed.

The exploration catalogue, save keys and schemas, discovery IDs, vehicle
identities, reward thresholds, parked homes, music and controls are unchanged.
No progress is cleared, and the new exterior does not change the completion
denominator. Publication retains the same Site project, public audience and URL.

## Verification

The focused production checks and native review are recorded in
`collett-house-177-checks.json`. Native renders use the actual production
geometry and approximate lighting; they are not physical-device browser FPS
measurements. The supplementary camera script is
`tools/native-review/collett-house-177-cameras.mjs`.
