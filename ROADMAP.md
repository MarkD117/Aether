# Roadmap
The full feature inventory and acceptance targets are in [REQUEST.md](REQUEST.md). Checkboxes track implemented groups. The log records partial items.
- [x] 1 · Visual foundation (sections 1–5, 7). Local WebGL2 renderer, astronomical sky, stellar lighting, Earth, opening sequence and selection.
- [x] 2 · Physics sandbox (sections 8, 13–16). N-body dynamics, time controls, spawning, launch, system view.
- [x] 2 · 3D workspace. G/R/S/V, XYZ and plane constraints, local/world, coordinates, sensitivities, transaction history, automatic pause, live paths, free camera with roll.
- [x] 3 · Black holes (section 10). Dark horizon, lens distortion, luminous disc, jets, tidal interaction and scenario.
- [x] 4 · Destruction (sections 9, 11). Impact model, fragments, slow motion, shockwaves, supernova and replay.
- [x] 5 · Universe expansion (sections 6, 7, 11, 12, 17). Materials, climate and evolution, rings, belts, presets and twelve scenarios.
- [x] 6 · Polish (sections 13–21). Inspector, timeline, audio, photo tools, quality, persistence.
- [x] Verification and delivery (sections 22–25). Automated tests, visual review, limitations, documentation and production build.
- [x] Package source, tests, screenshots, credits and static build together. Verify each archived file with SHA-256.
- [ ] Full acceptance testing on target hardware and browsers.


## Acceptance details

The checked milestones cover working feature groups. Individual goals that remain open follow each group here.

### Renderer and opening

- [x] Local assets, orbital logo, skippable fade-in, rising star, atmospheric limb, animated sky and four live menu scenes.
- [x] Solar lighting, eclipse test, procedural terrain relief, gas bands, lava, ice, illuminated rings and nearby render-only rocks.
- [ ] Volumetric cloud transport, full weather simulation, individual coronal-loop geometry, dynamic exposure adaptation and physically calibrated bloom.
- [ ] More aggressive adaptive resolution and texture streaming for low-memory graphics devices.

### Physical workspace

- [x] G moves bodies with X, Y and Z arrows in red, green and blue. Drag the squares for XY, YZ or ZX. Drag the center for camera-facing movement.
- [x] R rotates around the rings, S stretches the body and V edits its velocity with a draggable direction arrow.
- [x] X, Y and Z constraints, world and local coordinates, numerical input, adjustable sensitivity and fine control.
- [x] Freeze advancement while editing, forecast trajectories live, cancel the current gesture, undo and redo prior edits.
- [x] Six-degree-of-freedom flight with independent pitch, yaw, roll, strafe, ascent and forward motion.
- [x] Spatial gravity, orbital insertion, rotated ellipsoid contacts, adaptive substeps, reference grid, orbital plane, distance tool, center of mass, vectors and recorded trails.
- [x] Place, launch, duplicate systems, paint asteroids, freeze objects, edit gravity, change spin or tilt, add rings and save object presets.
- [ ] Swept contacts for extreme thin geometry, more accurate tidal torques and long-term stability validation across many close encounters.

### Phenomena and environments

- [x] Screen-space black hole, warped background, disc and jets. Newtonian mass, tidal break-up and computed Schwarzschild radius.
- [x] Heuristic impact classes, merger, fragment pairs, light pulse, dust, shockwave, slow motion and snapshot-based replay.
- [x] 24 object templates, 12 scenario starts, generated systems, temperature response and accelerated stellar lifecycles.
- [ ] Multiple simultaneous lens passes, independent nebula and debris-cloud placement, pulsar beams, tidal locking model and detailed material-dependent impact deformation.
- [ ] Dedicated moon coalescence and persistent terrain craters. Current fragments can orbit and merge under gravity.

### Interface and delivery

- [x] Seven camera modes, six motion presets, keyframes, roll, FOV, grading, UI-free PNG, time controls, recorded history and bookmarks.
- [x] Synthesized sound, volume controls, optional silence, render settings, body cap, statistics, IndexedDB slots, autosave, verified JSON round trips and static hosting.
- [ ] Depth of field, motion blur, miniature navigation map, per-effect shader budgets, persisted film paths and bookmarks.
- [ ] Exhaustive input combinations, long-run profiling and a sustained on-screen 1440p frame pacing test.
