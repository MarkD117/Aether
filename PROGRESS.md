# Development log
Initialized a new TypeScript / Vite repository. Selected Three.js and browser-native interface controls. Obtained Earth surface and night maps from NASA. See ROADMAP.md for scope.

Build the WebGL2 scene, camera and cinematic launcher. TypeScript production build passed. Rendered menu and Earth in headless Edge on RTX 3060 Ti. Fixed an overdrawn atmosphere and noise seams after actual screenshot review.

Implement adaptive 3D gravity, prediction worker, transform tools and flight. Five numerical tests and production build passed. Playwright exercised all four modes with axis locks, precise input and undo/redo. Fixed the camera-relative aim, coordinate input overflow, absent play icon and overlapping labels. Remaining menu modules will be connected in subsequent milestones.

Render Event Horizon with an animated disc, lens and camera-dependent jets. Inspected the Event Horizon screenshot in Edge and reduced high frequency aliasing. Build and six tests passed. Lensing is a screen-space approximation for the largest apparent hole. Tidal break-up follows with fragmentation.

Add collision outcomes, tidal disruption, luminous ejecta and encounter replay. Captured Impact in Edge. Reduced regularity of fragment shapes, sizes and heat and corrected tracking after merger. Seven tests passed, including mass and 3D momentum conservation after fragmentation. Outcomes use heuristic thresholds. The GPU dust has no mass.

Add twelve scenario starts, ring systems, climate and stellar evolution. Launched all 12 starts in Edge and captured local previews. Fixed bloom clipping on the stellar photospheres, then removed a hard halo boundary. Production build and 11 tests passed including generation, finite state, climate response and the new storage codec. The scenario clocks for stellar events are compressed.

Finish transform transactions, camera tools, photography, sound and persistence. 12 tests and a strict production build passed. Edge workflow, editor, direct handle, camera, gallery, black hole and impact checks passed. Firefox passed the editor check. Fixed XY and YZ drags that matched single axis names, numeric Escape triggering change, the position of the velocity handle, and early collisions with stretched bodies. Added oriented ellipsoid contact and full matrix transforms. Inspected 720p and 900p captures. See README for the feature guide.

## Release checks · 18 December 2026

- Windows, Node 22.21.0, npm 10.9.4. TypeScript strict mode and unused-code checks passed. Vite built a relative-path bundle under `dist/`.
- **15/15 numerical and data tests passed.** The ten-year integration check uses 10,000 steps. Its tolerances are 0.0001 for relative orbital radius error, 1e-8 for relative energy error and 1e-14 km/s for center-of-mass velocity drift. Other checks cover 3D gravity, inclination, prediction, conservation after fragmentation, coincident collisions, valid and invalid saves, seeds, all 12 starts, climate, ellipsoid contact, timeline restoration and worker transport.
- **Edge with Playwright** exercised the opening, scene browser, transform shortcuts and direct pointer handles, local settings, numeric entry and cancellation, axis locks, undo/redo, object addition and removal, orbit insertion, camera modes, roll, painting and duplication, time controls, saves, JSON import/export and 2560-pixel PNG export. Quality preset changes and camera controls passed in the flight test. The additional detail test exercised a frozen attractor, a supernova, nearby rings, ice and a comet.
- **Additional Edge checks** found duplicate grid controls behind the overlays dialog. Suppressed the background inspector while a dialog is open and made the HUD inert. Retested successfully with a selected planet. The tools script also passed fullscreen, measurement, overlays, events, timeline, keyframes and invalid import. Fixed stale transform handles when switching to measurement or deletion. The velocity tip now uses its own depth for pointer motion. Extended and passed direct drag checks for the rotation ring, scale handle and velocity arrow, including undo during a gesture.
- **Firefox with Playwright** passed the editor script including G/R/S/V, constraints, numerical editing and undo/redo. Firefox warned about the automation probe for WEBGL_debug_renderer_info. The full gallery and timing runs used Edge.
- **Visual review** covered the opening, planetary sunrise, Earth, ringed planet, black hole, collision, full solar view, inspector, gizmos and HUD-free binary scene. Captures are under `screenshots/`. Added a closer terrain pass, procedural comet tails and 7,500 instanced ring samples at full particle density. An initial close-up test pointed into the moon when Follow automatically re-aimed the camera. Switched two horizon scenarios to body-relative tracking and adjusted lunar viewing height after inspecting the actual frame.
- Edge reported ANGLE, NVIDIA GeForce RTX 3060 Ti and D3D11. The following measurements came from the production preview at 2560 × 1440 at the default High preset with the HUD visible. Each sample followed a 1.4 second warm-up.

| Scene | Browser callbacks | Elapsed | Callbacks/s | 95th percentile interval |
| --- | ---: | ---: | ---: | ---: |
| Earth orbit | 1,133 | 5,001.8 ms | 226.5 | 5.7 ms |
| Solar System | 693 | 5,005.5 ms | 138.4 | 13.0 ms |

The benchmark uses requestAnimationFrame timestamps in headless Edge. It measures browser callback timing. It does not measure displayed frames, scanout or sustained performance in a foreground window. Timing varies by scene and load.

The final TypeScript and Vite build passed after the editor fixes. Reran the flight, workflow, handle, tools and editor checks in Edge, then the editor check in Firefox. All passed. A trial release archive verified 113 files against the working files by SHA-256, including 20 PNG captures and 30 production files. The packaging script excludes installed dependencies, browser binaries, temporary files and Git metadata.

## Known limitations and outstanding validation

- All-pairs gravity runs on the main thread. A separate worker predicts trajectories. Dense 512-body scenes and extreme close approaches can reduce achieved simulation speed. The default cap is 128. No long-duration memory soak or exhaustive hardware/browser matrix was run.
- The screenshots are sampled views. No quantitative audio measurements or assessment of speaker playback was made. Procedural sound, dust, rock samples in decorative rings, atmosphere and lensing are artistic effects. Material, stellar and climate rules are deliberately approximate.
- Extreme deformation can exceed the accuracy of sampled collision times. Gravity treats each body as a point mass. The visual terrain mesh can depart slightly from the collider. Black hole lensing is a single screen-space effect. Very small bodies are enlarged by default.
- Universe files preserve an instantaneous state, camera, speed and body properties. Undo, timeline, keyframes, FX and UI preferences stay outside the file. Browser storage depends on origin and browser policy. WebGL2 and an HTTP origin are required.
- The detailed backlog in ROADMAP.md keeps remaining specialist rendering, simulation and testing goals open. Local Git commits used a command-scoped safe-directory exception for this sandbox-created repository. Global Git trust settings were left untouched.
