# AETHER

Create worlds. Bend time. Become infinity.

![AETHER, Earth at sunrise](screenshots/menu.png)

AETHER is a desktop universe sandbox with a WebGL2 scene, keyboard and mouse controls, real three-dimensional gravity, and local saves. It runs in a browser without an API key or application server.

## Run locally

Use Node.js 22.12 or newer and npm. From this directory run

```sh
npm install
npm run dev
```

Open the URL Vite prints. The default development address is [localhost on port 5173](http://localhost:5173/). For a clean production build and a local preview run

```sh
npm run build
npm run preview
```

Publish the contents of `dist/` on a static HTTP server. The build uses relative asset URLs. ES modules and the trajectory worker need HTTP or HTTPS. For remote hosting, use HTTPS for the browser's secure-context APIs. Textures, fonts and previews ship locally. See [asset credits](public/CREDITS.md) and [third-party licenses](public/LICENSES.txt).

## Try a first edit

1. Choose **Enter Sandbox**. Click Earth and press **G**. Time holds while you manipulate the selection.
2. Drag the red, green or blue arrow for X, Y or Z. Drag a translucent square to move within its plane. The center handle follows a plane facing the camera. Press an axis key to lock it or press the same key again to release it.
3. Switch between **World** and **Local**. Move and velocity coordinates use the visible basis. Local position is measured from the universe origin in the selected body's rotating basis. Rotation uses degrees, with intrinsic XYZ in Local and extrinsic XYZ in World. Scale fields are projected half-extents in units of the original radius. Scaling preserves mass.
4. Press **R** for rotation rings, **S** for scale or **V** for velocity. Drag the cyan velocity tip or an axis. The dashed path is an inertial-space prediction. Orange indicates a forecast contact in the system. The computed duration appears in Transform.
5. Type an exact coordinate and press **Enter** to commit. **Escape** cancels an active edit. Release a drag to restore the previous playback state. Use **Ctrl Z** and **Ctrl Y** to undo or redo whole edits.

![Earth in the transform workspace](screenshots/transform.png)

## Explore

| Input | Effect |
| --- | --- |
| Click, double click, F | Select, focus, follow |
| Left drag outside the gizmo | Orbit a target or turn during free flight |
| Right drag, middle drag | Free look, pan |
| W A S D, Q E | Fly and strafe, descend and ascend. Hold right mouse for backward flight when an object is selected |
| [ and ] | Roll in either direction |
| Shift | Flight boost or fine manipulation |
| Wheel, Alt + wheel | Dolly, adjust flight speed |
| Space, H, Escape | Play or pause, toggle the interface, cancel or open the pause menu |
| Delete | Remove the selection. Ctrl Z restores the edit |

- Use the top-right object list to find distant bodies. In the inspector choose **Orbit** for a circular insertion around a parent, with radius, inclination and phase. The placement is a two-body estimate. Every mass participates in subsequent motion.
- Use **Add object** for placement and **Launch object** for drag-to-launch. The preview plane passes through the camera pivot. Adjust depth with G and velocity with V. Overlapping placement pauses before an impact.
- With a body selected, **Add object → Paint asteroid belt** creates individually simulated rocks on the camera-facing plane. Drag around the parent. Use **Properties** for material, mass, climate, rotation, ring and preset controls.
- Choose **View overlays** for reference planes, grid, force and velocity vectors, history, forecasts, habitable-zone guides and the barycentre. Enhanced visibility enlarges distant bodies on screen. Switch it off for true-scale rendering.
- Use the timeline to seek through recorded snapshots. Rewinding restores past states. Resuming from one creates a branch. Bookmarks and undo history are session-local. **Events** can replay a recent encounter.
- Use **Save universe** for a browser-local slot or JSON export. **Load universe** accepts validated JSON. Autosaves use a separate slot. Saves are scoped to the browser origin, so export JSON to transfer between development and preview ports.
- In **Photography** set exposure, grading, FOV, roll and speed. Add a keyframe, close the panel, fly to a new position, and add another to play the path. H restores the interface. PNG exports omit the HUD.
- Sound is synthesized after the first input. Enable **Scientific silence** in Settings to mute it. For weaker GPUs start on Low and reduce resolution or star density.

## Simulation and limits

| System | Model |
| --- | --- |
| Motion | Pairwise Newtonian acceleration with a kick-drift-kick leapfrog integrator. Coordinates are km, velocities km/s, mass kg and time seconds. A pairwise timestep limit bounds gravitational and crossing times. Work per displayed frame is capped. Very high requested rates can fall behind. |
| Precision | CPU calculations use JavaScript double precision. The view subtracts the camera position before GPU upload and uses logarithmic depth. Renderer detail and projected size never enter the gravity calculation. |
| Shape | A quaternion and linear deformation matrix preserve stretches across changes of basis. Ellipsoid contact uses a scalar contact-function search after a conservative bound. Gravity is evaluated at centers. Spin and deformation do not simulate internal stress. |
| Forecast | A Web Worker runs the same integrator on a copied state. The prediction stops at first system contact or its work limit. It excludes later climate, tidal and stellar changes. At high speed, under large accelerations or with many bodies the finite-step estimate can drift. |
| Collisions | Energy, incidence, density and material heuristics choose grazing, merger or fragmentation behavior. Paired physical fragments carry mass and momentum. Expanding light, hot dust, decorative rings and sparks are graphical. Supernova and tidal disruption are simplified. |
| Solar system | Approximate masses, radii, orbital distances and inclinations. Initial phases are illustrative and most placements start circular. The faint reference rings are guides, while trajectories and positions come from the numerical solver. |
| Black holes | The physical radius defaults to 2GM/c². The largest apparent black hole receives screen-space lensing, animated disc and optional jets. Apparent bending, color shifts and the photon ring are artistic approximations. The force law remains Newtonian. |
| Climate | A radiative equilibrium estimate uses stellar flux, albedo, greenhouse warming and pressure, with a relaxation time. The water proxy checks 273–373 K, water and pressure above 0.006 atm. It cannot predict life or real habitability. |
| Time | Recorded snapshots, checkpoints and undo are bounded. The date begins at a reference epoch of 1 Jan 2026. Scenario-specific stellar clocks are deliberately accelerated. |

See [progress and known limitations](PROGRESS.md) and the [roadmap](ROADMAP.md). The [gallery](screenshots/) includes all scenario and editor captures.

## Development

- `npm test` runs the deterministic TypeScript checks.
- With the development server running, `npm run check:browser` runs the editor, handles, workflow, flight, tools and detail scripts. Run a single check with a command like `node tests/tools.mjs`. Playwright defaults to installed Microsoft Edge. Set the URL environment variable to target a different local port.
- `node tests/gallery.mjs` recaptures scenario previews and screenshots. Run against the production preview to avoid Vite live reload while writing assets. `node tests/hole.mjs` and `node tests/impact.mjs` capture special effects. `node tests/bench.mjs` measures browser animation callbacks.
- For Firefox install its Playwright binary with `npx playwright install firefox` and set FIREFOX to 1. Browser automation rewrites capture files in the project.
- From a Git checkout on Windows, `tests/package.ps1` packages the tracked working files and production build. It checks each ZIP entry against the original file using SHA-256 and leaves existing archives untouched.
- Rendering lives in `view.ts`, `shaders.ts` and `hole.ts`. Physics, history and forecasts are in `physics.ts` and `forecast.worker.ts`. Interaction lives in `camera.ts`, `editor.ts` and `main.ts`. The remaining modules handle generation, effects, panels, storage and audio.
