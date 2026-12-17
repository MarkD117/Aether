# AETHER
Build a local, cinematic WebGL2 universe sandbox. Prioritize direct 3D interaction, credible motion, readable small interfaces and a striking first frame. Keep assets local, with attribution. Support static hosts.
 
* Use strict TypeScript and small modules. All physical positions use km, velocities km/s, mass kg and elapsed time seconds. Keep double precision until subtracting the camera origin. Never feed projected sizes into the solver.
* Use the same Newtonian solver for editing forecasts and advancement. Editing is transactional. Freeze physics during a gesture and support cancellation, undo and redo. Rewind restores snapshots.
* Keep render-only particles separate from masses. Identify stylized physics and visual approximations. Clean up GPU resources.
* Run npm test and npm run build. Inspect real browser frames after material or layout changes. Update PROGRESS.md with checks, limitations and failures. Do not mark an unverified target as achieved.
