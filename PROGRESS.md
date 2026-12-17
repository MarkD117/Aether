# Development log
Initialized a new TypeScript / Vite repository. Selected Three.js and browser-native interface controls. Obtained Earth surface and night maps from NASA. See ROADMAP.md for scope.

Build the WebGL2 scene, camera and cinematic launcher. TypeScript production build passed. Rendered menu and Earth in headless Edge on RTX 3060 Ti. Fixed an overdrawn atmosphere and noise seams after actual screenshot review.

Implement adaptive 3D gravity, prediction worker, transform tools and flight. Five numerical tests and production build passed. Playwright exercised all four modes with axis locks, precise input and undo/redo. Fixed the camera-relative aim, coordinate input overflow, absent play icon and overlapping labels. Remaining menu modules will be connected in subsequent milestones.
