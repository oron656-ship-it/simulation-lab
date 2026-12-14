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

## Current implementation baseline
- Three.js is loaded from jsDelivr CDN in index.html.
- scene.js creates a basic cube, camera, lights, renderer, resize handler, and rotation toggle.
- ui.js controls the selected state of the bottom navigation; navigation destinations are not implemented yet.
- manifest.json declares orientation: landscape.

## Backup and working branches
- Backup branch: backup/before-next-stage-2026-12-14
- Working branch: feature/3d-workspace-controls
- The default main branch is being preserved while the next stage is developed and tested.

## Next stage
Build the first usable 3D workspace controls in small increments:
1. Add touch/mouse drag to orbit the camera around the model.
2. Add pinch / wheel zoom with safe minimum and maximum distances.
3. Preserve the existing rotation toggle, landscape preference, and current layout.
4. Test on iPhone Safari/PWA before merging anything into main.

## Change log
- 2026-12-14: Created backup branch before the next development stage.
- 2026-12-14: Created working branch for 3D workspace controls.
- 2026-12-14: Added this progress log so decisions, code changes, and user tests can be tracked in the repository.
