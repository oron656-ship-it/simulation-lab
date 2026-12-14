# Simulation Lab — Progress Log

Last updated: 2026-12-14

## Project rules and approved direction
- iPhone-first PWA, Hebrew RTL, dark interface.
- Temporary preferred orientation: landscape.
- Free-only: avoid paid subscriptions, APIs, and services that create ongoing charges.
- Work incrementally: preserve working behavior, make one controlled change at a time, and test on the iPhone before proceeding.
- Keep Simulation Lab and MATRIX as separate projects; future integration must preserve each system's existing data and validated formulas.
- Do not replace the existing app with a parallel rewrite.

## Confirmed working on iPhone (user-tested)
- App opens from the Home Screen.
- Three.js cube appears and rotates.
- Rotation toggle appears and stops/starts cube rotation.
- App can be used in landscape after disabling iPhone Portrait Orientation Lock.
- User reported app loading is OK.

## Current repository structure observed on 2026-12-14
- index.html
- styles.css
- manifest.json
- js/main.js
- js/scene.js
- js/ui.js
- docs/PROGRESS.md

## Current implementation baseline and changes
- Three.js is loaded from jsDelivr CDN in index.html.
- scene.js creates the cube, camera, lights, renderer, resize handler, and rotation toggle.
- New on working branch: drag with one finger/mouse orbits the camera around the model.
- New on working branch: two-finger pinch and mouse wheel zoom, with bounded camera distance.
- The existing automatic cube rotation and stop/start button are preserved in code.
- ui.js controls the selected state of the bottom navigation; navigation destinations are not implemented yet.
- manifest.json declares orientation: landscape.

## Backup and working branches
- Backup branch: backup/before-next-stage-2026-12-14
- Working branch: feature/3d-workspace-controls
- The default main branch is being preserved while the next stage is developed and tested.
- Do not merge the working branch into main until the user tests and approves it.

## Current test status
- Existing features listed above were tested by the user before this change.
- New camera drag and zoom controls: implemented on working branch, NOT YET tested by the user on iPhone.

## Next stage
1. Test camera orbit by dragging one finger across the cube.
2. Test zoom with a two-finger pinch.
3. Confirm the rotation toggle still works.
4. Only after these tests, continue to object selection and transform tools.

## Change log
- 2026-12-14: Created backup branch before the next development stage.
- 2026-12-14: Created working branch for 3D workspace controls.
- 2026-12-14: Added repository progress log to track decisions, code changes, and user tests.
- 2026-12-14: Added drag-orbit and pinch/wheel zoom to js/scene.js on feature/3d-workspace-controls. Awaiting iPhone test; main branch remains unchanged.
