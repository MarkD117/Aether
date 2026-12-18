# Development log
Initialized a new TypeScript / Vite repository. Selected Three.js and browser-native interface controls. Obtained Earth surface and night maps from NASA. See ROADMAP.md for scope.

Build the WebGL2 scene, camera and cinematic launcher. TypeScript production build passed. Rendered menu and Earth in headless Edge on RTX 3060 Ti. Fixed an overdrawn atmosphere and noise seams after actual screenshot review.

Implement adaptive 3D gravity, prediction worker, transform tools and flight. Five numerical tests and production build passed. Playwright exercised all four modes with axis locks, precise input and undo/redo. Fixed the camera-relative aim, coordinate input overflow, absent play icon and overlapping labels. Remaining menu modules will be connected in subsequent milestones.

Render Event Horizon with an animated disc, lens and camera-dependent jets. Inspected the Event Horizon screenshot in Edge and reduced high frequency aliasing. Build and six tests passed. Lensing is a screen-space approximation for the largest apparent hole. Tidal break-up follows with fragmentation.

Add collision outcomes, tidal disruption, luminous ejecta and encounter replay. Captured Impact in Edge. Reduced regularity of fragment shapes, sizes and heat and corrected tracking after merger. Seven tests passed, including mass and 3D momentum conservation after fragmentation. Outcomes use heuristic thresholds. The GPU dust has no mass.

Add twelve scenario starts, ring systems, climate and stellar evolution. Launched all 12 starts in Edge and captured local previews. Fixed bloom clipping on the stellar photospheres, then removed a hard halo boundary. Production build and 11 tests passed including generation, finite state, climate response and the new storage codec. The scenario clocks for stellar events are compressed.

Finish transform transactions, camera tools, photography, sound and persistence. 12 tests and a strict production build passed. Edge workflow, editor, direct handle, camera, gallery, black hole and impact checks passed. Firefox passed the editor check. Fixed XY and YZ drags that matched single axis names, numeric Escape triggering change, the position of the velocity handle, and early collisions with stretched bodies. Added oriented ellipsoid contact and full matrix transforms. Inspected 720p and 900p captures. See README for the feature guide.
