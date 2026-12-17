I want you to build AETHER, a visually breathtaking, interactive
3D universe simulation sandbox that runs entirely in a web browser.

Tagline: Create worlds. Bend time. Become infinity.

You are acting as a senior graphics programmer, astrophysics
simulation developer, technical artist, game developer and UI/UX
designer.

Your objective is to create an experience that makes someone
genuinely question how something this visually impressive is
running inside a web browser.

Build the actual application directly inside the current project
directory. Install dependencies, run development servers, test the
application, inspect screenshots and iterate on the results.

Do not stop after creating a plan or basic prototype.

1. THE VISION

AETHER is a cinematic, interactive, real-time 3D universe sandbox
where the player has complete control over celestial bodies,
gravity, matter, space and time.

There are no objectives, missions or restrictions on creativity.

The player should be able to:

- Create entire solar systems.
- Spawn planets and stars.
- Destroy worlds.
- Manipulate gravity.
- Accelerate and reverse simulation time through recorded history.
- Create black holes.
- Watch planets collide.
- Observe stars evolving.
- Fly through asteroid fields.
- Explore procedurally generated worlds.
- Create physically plausible orbital systems.
- Experiment with impossible astronomical scenarios.

The experience should combine the wonder of space exploration,
the freedom of a physics sandbox and the visual quality of a
cinematic science-fiction experience.

The application should be visually impressive within the first
five seconds of opening it.

VISUAL QUALITY IS A PRIMARY REQUIREMENT.

Do not settle for basic coloured spheres floating in front of a
static starfield.

2. TECHNOLOGY

Preferred technology stack:

- TypeScript
- Vite
- Three.js
- WebGL2
- Custom GLSL shaders
- React for interface components where appropriate
- Web Workers for physics calculations
- Web Audio API
- IndexedDB for local storage

You may use WebGPU where appropriate, provided the application
has a functional WebGL2 fallback.

Use established, well-maintained libraries where they improve
the project.

The application must:

- Run locally in a modern desktop browser.
- Require no paid APIs.
- Require no external backend.
- Support static hosting.
- Support fullscreen mode.
- Work with mouse and keyboard.
- Support different screen resolutions.
- Be compatible with Chromium and Firefox where practical.

Target hardware:

- Intel Core i7-12700K
- NVIDIA RTX 3060 Ti
- 32GB RAM
- Windows
- 1440p display

Aim for smooth 60 FPS performance at high graphical settings.

Provide lower graphical settings for less powerful hardware.

3. ART DIRECTION

The aesthetic should be cinematic, photorealistic, elegant,
mysterious and slightly intimidating.

Think of the visual atmosphere of high-budget astronomical
documentaries and cinematic science fiction.

Space should feel incomprehensibly vast.

Visual palette:

- True blacks
- Deep midnight blue
- Electric cyan
- Soft white
- Muted violet
- Warm solar gold
- Fiery orange
- Deep crimson

Include:

- High dynamic range lighting
- Beautiful bloom
- Atmospheric scattering
- Volumetric-looking nebulae
- Procedural cosmic dust
- Realistic star brightness variation
- Subtle lens flares
- Cinematic exposure adaptation
- Planetary shadows
- Atmospheric rim lighting
- Detailed surface textures
- Solar illumination
- Eclipse effects
- Physically inspired material rendering

Avoid excessively saturated rainbow space colours.

Avoid overwhelming the scene with visual effects.

Space should have large areas of genuine darkness that make
illuminated objects feel powerful.

Use high-quality original procedural assets, or appropriately
licensed astronomical textures where available.

Do not depend on remote texture URLs that may stop working.

4. OPENING EXPERIENCE

The opening experience must be exceptional.

When launching AETHER:

- Begin in darkness.
- Fade in a subtle atmospheric soundscape after user interaction.
- Reveal a distant starfield.
- Slowly reveal the illuminated edge of an enormous planet.
- Show a bright star rising behind the planet.
- Reveal atmospheric scattering along its horizon.
- Introduce the AETHER logo with elegant typography.

Create an original minimalist logo using orbital geometry.

The main menu should be integrated directly into a living,
real-time 3D cinematic background.

Include:

- Enter Sandbox
- New Universe
- Solar System
- Scenarios
- Load Universe
- Settings
- Controls

The camera should slowly move around the planetary environment
while the user is in the menu.

Transition seamlessly into the simulation when possible.

Include an option to skip the introduction.

No generic landing page or website-style layout.

This should feel like launching a premium PC game.

5. CAMERA AND EXPLORATION

Implement a highly polished camera system.

Controls:

- WASD for free movement
- Q and E for vertical movement
- Mouse look
- Mouse wheel for adaptive movement speed and zoom
- Shift for acceleration
- Left click to select objects
- Double click to focus on an object
- F to follow a selected object
- Space to pause time
- H to hide the interface
- Escape to close panels or open the pause menu

Include multiple camera modes:

- Free flight
- Orbital camera
- Follow camera
- Cinematic camera
- Surface observation
- Object-relative camera
- Collision tracking camera

Camera movement should feature:

- Smooth acceleration
- Smooth deceleration
- Adaptive movement speed based on distance
- Seamless transitions between celestial bodies
- Optional cinematic camera inertia
- Configurable field of view

Implement a floating-origin or equivalent precision system to
avoid camera jitter at astronomical distances.

Use appropriate near and far clipping techniques to accommodate
the enormous scale of the simulation.

The player should be able to smoothly transition from observing
an entire solar system to inspecting a planet's surface.

Include a cinematic mode with no visible interface.

6. CELESTIAL OBJECTS

Create an extensive celestial object library.

ROCKY PLANETS

- Earth-like planets
- Mars-like planets
- Barren rocky worlds
- Volcanic planets
- Lava worlds
- Frozen planets
- Desert planets
- Ocean planets
- Tidally locked planets
- Alien terrestrial worlds

GAS GIANTS

- Jupiter-like planets
- Saturn-like planets
- Ice giants
- Hot Jupiters
- Ringed planets
- Exotic atmospheric compositions

STARS

- Red dwarfs
- Yellow dwarfs
- Blue giants
- Red giants
- White dwarfs
- Neutron stars
- Pulsars
- Binary stars

OTHER OBJECTS

- Natural satellites
- Asteroids
- Comets
- Asteroid belts
- Planetary rings
- Black holes
- Supermassive black holes
- Debris clouds
- Nebulae

Each celestial body should have meaningful properties:

- Name
- Mass
- Radius
- Density
- Temperature
- Composition
- Surface gravity
- Velocity
- Rotation speed
- Axial tilt
- Orbital information
- Age
- Luminosity where applicable

Allow players to modify these properties during simulation.

Distinguish between physically calculated values and properties
that the user has manually overridden.

7. PROCEDURAL PLANET GENERATION

Planets must look unique and detailed.

Implement procedural planetary generation using custom shaders,
noise functions and seeded generation.

Earth-like planets should feature:

- Continents
- Mountain ranges
- Oceans
- Coastlines
- Polar ice caps
- Deserts
- Forest regions
- Dynamic cloud layers
- Atmospheric scattering
- Specular ocean reflections
- Day and night transitions
- Optional city lights
- Weather systems

Gas giants should feature:

- Animated atmospheric bands
- Turbulent storms
- Rotating cloud systems
- Colour variation
- Atmospheric depth
- Large persistent storm systems

Volcanic worlds should feature:

- Glowing lava rivers
- Cracked crust
- Emissive surface materials
- Volcanic hotspots
- Heat distortion where practical

Frozen worlds should feature:

- Ice-covered surfaces
- Frozen oceans
- Glacial formations
- Cracked ice
- Reflective materials

Generate procedural planetary rings containing:

- Multiple density bands
- Natural gaps
- Dust
- Individual rocks at close distances
- Shadows cast onto the planet

Use level-of-detail techniques so planets become increasingly
detailed as the camera approaches.

At close range, implement actual terrain displacement where
practical rather than relying entirely on flat textures.

8. GRAVITY AND ORBITAL PHYSICS

Implement a functioning Newtonian N-body gravitational simulation.

Every massive celestial object should gravitationally influence
other massive objects.

Use the gravitational equation:

F = G * m1 * m2 / r²

Use an appropriate numerical integration method such as
leapfrog or velocity Verlet.

Implement:

- Stable orbital mechanics
- Elliptical orbits
- Hyperbolic trajectories
- Escape velocity
- Gravitational slingshots
- Binary star systems
- Multiple-body interactions
- Gravitational capture where physically possible
- Centre-of-mass calculations
- Orbital inclination
- Tidal effects where practical

Use consistent physical units internally.

Separate visual scaling from physical simulation.

Allow a true-scale mode and an enhanced-visibility mode.

Provide:

- Predicted trajectory lines
- Historical orbital trails
- Velocity vectors
- Gravitational force vectors
- Centre-of-mass indicators
- Orbital planes
- Habitable zone overlays
- Distance measurements

Implement a useful orbital placement tool.

The player should be able to select a parent body, choose a
distance and automatically calculate a suitable circular orbit.

Also allow manual placement with a drag-to-launch velocity vector.

Use adaptive substeps or other suitable methods to maintain
stability during high time acceleration and close encounters.

Do not silently replace simulated orbits with scripted animations.

Clearly communicate the limitations of numerical approximations.

9. PLANETARY COLLISIONS

Planetary collisions should be one of the most spectacular
features in AETHER.

When two planets collide, create a cinematic physical event.

Include:

- Initial atmospheric interaction
- Surface illumination at the impact point
- Expanding shockwaves
- Molten impact regions
- Ejected debris
- Glowing fragments
- Expanding dust clouds
- Temporary intense illumination
- Planetary deformation where practical
- Cooling material
- Formation of debris rings
- Possible formation of new moons

Calculate collision outcomes using:

- Relative velocity
- Impact angle
- Object masses
- Density
- Approximate composition
- Kinetic energy
- Gravitational binding energy

Support several possible outcomes:

- Minor surface impact
- Cratering
- Planetary merger
- Grazing collision
- Partial fragmentation
- Catastrophic destruction

Conserve mass and momentum as accurately as practical.

Use simplified physical fragments combined with graphical
particles to maintain performance.

Do not present visual particles as independently simulated
physical bodies.

Include an automatic cinematic slow-motion option immediately
before major collisions.

Allow users to replay spectacular impacts.

A collision between two Earth-sized planets should be a major
visual event, not two spheres disappearing into one another.

10. BLACK HOLES

Black holes should be the visual centrepiece of AETHER.

Implement custom black hole rendering using shaders.

Include:

- A genuinely dark event horizon
- Gravitational lensing
- Distortion of the surrounding starfield
- Distortion of background objects where practical
- Accretion discs
- Animated superheated material
- Relativistic Doppler-inspired colour variation
- Bright inner photon-ring-like features
- Optional polar jets
- Tidal disruption effects
- Material spiralling into the black hole

The accretion disc should appear gravitationally bent around
the black hole.

Viewing the black hole from different angles should produce
dramatically different visual results.

Allow users to adjust:

- Mass
- Spin
- Accretion rate
- Disc orientation
- Disc temperature
- Jet intensity

Calculate the Schwarzschild radius for non-rotating black holes.

Implement physically inspired tidal disruption when objects
approach sufficiently close.

Clearly distinguish between:

- Calculated Newtonian gravitational interactions
- Relativistic approximations
- Cinematic visual effects

Do not claim full general relativity unless it is genuinely
implemented and validated.

The black hole should look incredible even when the simulation
is paused.

11. STARS AND STELLAR EVOLUTION

Stars should feel enormous, powerful and alive.

Use animated procedural shaders for:

- Solar granulation
- Plasma movement
- Sunspots
- Solar prominences
- Solar flares
- Coronal loops
- Glowing corona
- Surface turbulence

Stars must emit light that affects nearby planets.

Support multiple light-producing stars in binary systems.

Implement a simplified mass-dependent stellar evolution system.

Possible stages include:

- Main sequence
- Red giant
- Supergiant
- White dwarf
- Neutron star
- Supernova
- Black hole formation

SUPERNOVAE

Create spectacular multi-stage supernova events:

- Core instability
- Rapid collapse
- Intense flash
- Expanding shockwave
- Ejected stellar material
- Nebula formation
- Remaining compact object

Allow nearby planets to be affected by the event.

Include the ability to manually trigger a supernova as a sandbox
experiment, even if the selected star would not naturally produce
one.

12. PLANETARY CLIMATE AND HABITABILITY

Implement a simplified planetary climate simulation.

Calculate approximate equilibrium temperatures based on:

- Distance from stars
- Stellar luminosity
- Planetary albedo
- Atmospheric greenhouse effects

Allow environmental conditions to change over time.

Examples:

- Moving Earth closer to the Sun causes oceans to evaporate.
- Moving Earth farther away causes expanding ice coverage.
- Removing the Sun causes planets to cool.
- Increasing stellar luminosity changes habitable zones.
- Large impacts temporarily heat planetary surfaces.

Where practical, reflect these changes visually in the planet
shaders.

Include a habitability indicator based on explicitly explained
simplified assumptions.

Allow players to terraform planets by adjusting:

- Atmospheric pressure
- Surface water
- Atmospheric composition
- Temperature
- Greenhouse effect
- Reflectivity

These are simplified simulation systems, not scientifically
validated predictions of real planetary habitability.

13. TIME MANIPULATION

Give the player extensive control over time.

Include:

- Pause
- Resume
- Single physics step
- Slow motion
- Real time
- Minutes per second
- Hours per second
- Days per second
- Months per second
- Years per second
- Maximum stable simulation speed

Display both requested and achieved simulation speed.

Create a timeline along the bottom of the screen.

Implement bounded historical snapshots to allow:

- Rewinding
- Replaying collisions
- Returning to previous states
- Creating alternate timelines
- Saving important moments

Rewind should restore recorded simulation states rather than
pretending that irreversible collisions can be physically reversed.

Allow players to bookmark moments in their universe.

When extreme time acceleration cannot be simulated accurately,
limit the speed and explain why.

14. USER INTERFACE

Create an extremely polished, minimalist interface.

The simulation must always remain the visual focus.

Use floating translucent panels with:

- Subtle frosted backgrounds
- Thin translucent borders
- Elegant typography
- Scientific symbols
- Monospaced numerical values
- Smooth transitions
- Restrained cyan highlights
- Carefully designed icons
- Consistent spacing

Avoid generic website components.

Avoid large colourful rectangular buttons.

Avoid permanent oversized sidebars.

TOP LEFT:

- AETHER logo
- Universe name
- Current simulation date

TOP RIGHT:

- Settings
- Save
- Load
- Screenshot
- Fullscreen
- Performance monitor

LEFT TOOLBAR:

- Select
- Add object
- Launch object
- Edit object
- Delete object
- Measure distance
- Manipulate gravity
- Trigger event

RIGHT PANEL:

Context-sensitive information about the selected celestial body.

BOTTOM CENTRE:

- Time controls
- Timeline
- Simulation speed
- Pause and play
- Rewind
- Bookmark

BOTTOM RIGHT:

- Camera mode
- Distance to target
- Camera velocity
- Optional miniature system view

Every panel should be collapsible.

Interface elements should animate smoothly and respond immediately
to user interaction.

Pressing H should remove everything from the screen for a
completely cinematic experience.

15. OBJECT INSPECTOR

Selecting any celestial body should open an attractive and
functional scientific information panel.

Display:

- Name
- Object classification
- Mass
- Radius
- Density
- Surface gravity
- Escape velocity
- Temperature
- Composition
- Orbital period
- Rotation period
- Current velocity
- Distance from selected reference body
- Axial tilt
- Eccentricity
- Estimated habitability where relevant

Allow switching between physical units and familiar comparisons
such as Earth masses, Jupiter masses and Solar masses.

Provide interactive sliders and precise numerical input fields.

Include actions:

- Focus
- Follow
- Rename
- Duplicate
- Delete
- Change orbit
- Change appearance
- Edit composition
- Save as preset
- Explode
- Convert to black hole

Changes must occur immediately within the simulation.

16. SANDBOX TOOLS

Allow players to:

- Paint asteroid belts into existence.
- Launch planets using the mouse.
- Create orbital systems automatically.
- Duplicate entire solar systems.
- Place rings around planets.
- Increase or decrease global gravity.
- Create local gravitational attractors.
- Freeze celestial bodies.
- Trigger stellar explosions.
- Stop planetary rotation.
- Change the mass of a star.
- Remove a star completely.
- Create artificial gravitational anomalies.
- Generate random planetary systems.

Provide satisfying visual feedback when placing objects.

Show a transparent placement preview and predicted trajectory
before confirming launches.

Include undo functionality for major sandbox edits where practical.

17. PREBUILT SCENARIOS

Include the following playable scenarios:

01 — OUR SOLAR SYSTEM

The Sun, eight planets, major moons, dwarf planets and an
asteroid belt, with physically plausible initial orbital data.

02 — THE LAST SUNRISE

A dying star begins expanding towards its surrounding planets.

03 — IMPACT

Two Earth-sized planets are on a collision course.
Begin shortly before impact with a cinematic camera angle.

04 — THE ABYSS

A massive black hole slowly approaches a planetary system.

05 — TWIN SUNS

A binary star system containing several orbiting planets.

06 — ROGUE PLANET

A massive wandering planet enters an otherwise stable solar
system and disrupts its orbital structure.

07 — THE DEATH OF A STAR

Observe a massive star undergoing a supernova.

08 — SATURN'S SKY

Observe a giant ringed planet from the surface of a nearby moon.

09 — CHAOS

A deliberately unstable multi-body gravitational system.

10 — GENESIS

An empty universe with complete creative freedom.

11 — PALE BLUE DOT

Begin just above the atmosphere of an Earth-like planet and
allow the player to travel outwards through its solar system.

12 — EVENT HORIZON

Begin near an enormous black hole surrounded by a detailed
accretion disc and gravitationally distorted starfield.

Each scenario should have a unique cinematic preview, short
description and carefully composed starting camera position.

18. PHOTOGRAPHY AND CINEMATIC MODE

Implement a dedicated photography mode.

Include:

- Adjustable field of view
- Exposure
- Bloom intensity
- Depth of field where practical
- Camera roll
- Colour grading
- Contrast
- Motion blur where practical
- Interface visibility
- Adjustable simulation speed
- High-resolution screenshot export

Allow users to export screenshots as PNG files.

Include cinematic camera movement presets:

- Slow orbital flyby
- Planetary sunrise
- Asteroid field traversal
- Black hole approach
- Collision tracking
- Solar system reveal

Allow users to create camera keyframes and play smooth cinematic
camera paths if practical.

19. AUDIO DESIGN

Create an immersive atmospheric audio experience.

Include:

- Deep ambient drones
- Subtle ethereal synthesizers
- Low-frequency cinematic rumbles
- Gentle interface sounds
- Dramatic collision audio
- Black hole ambience
- Stellar event sound effects
- Dynamic music intensity

Treat environmental sounds as artistic sonification because
sound does not travel through the vacuum of space.

Use original procedural audio or appropriately licensed assets.

Include separate volume controls and a scientifically silent
audio mode.

20. PERFORMANCE AND GRAPHICS SETTINGS

Implement meaningful graphics presets:

- Low
- Medium
- High
- Ultra
- Custom

Allow individual control over:

- Render resolution
- Anti-aliasing
- Bloom
- Atmospheric quality
- Shadow quality
- Star density
- Particle count
- Texture resolution
- Planetary detail
- Black hole shader quality
- Post-processing
- Maximum physical body count

Use:

- Instanced rendering
- Frustum culling
- Level of detail
- Object pooling
- Efficient GPU buffer management
- Web Workers where useful
- Appropriate resource disposal
- Dynamic resolution scaling where appropriate

Provide an optional performance statistics overlay showing:

- FPS
- Frame time
- Physics calculations per second
- Active celestial bodies
- Physical fragments
- Visual particles
- Draw calls
- Achieved simulation speed

Only display metrics that can actually be measured.

Avoid memory leaks during extended simulations.

21. SAVE AND LOAD

Implement:

- Local universe saves
- Automatic saving
- Multiple save slots
- Custom universe names
- Save thumbnails
- Export to JSON
- Import from JSON
- Shareable procedural seeds
- Saved object presets
- Restore default scenarios

Preserve physical state, positions, velocities, simulation time,
object properties, camera settings and procedural seeds.

Validate imported files before loading them.

22. DEVELOPMENT STRATEGY

IMPORTANT: Build this project in working milestones.

Create the following files:

AGENTS.md
Document coding conventions, architectural decisions, project
objectives and technical constraints.

ROADMAP.md
Document all requested features with development phases and
completion checkboxes.

PROGRESS.md
Maintain a record of completed work, outstanding tasks, known
issues and actual test results.

Use Git to commit functional development milestones.

Prioritise the project in this order:

PHASE 1 — CINEMATIC VISUAL FOUNDATION

- Rendering engine
- Camera controls
- Detailed Earth-like planet
- Realistic atmosphere
- Beautiful animated star
- Starfield
- Lighting
- Bloom
- Opening menu
- Basic object selection

PHASE 2 — PHYSICS SANDBOX

- Gravity
- Orbital mechanics
- Time controls
- Object spawning
- Launch trajectories
- Solar system

PHASE 3 — BLACK HOLES

- Custom lensing shaders
- Accretion disc
- Gravitational interactions
- Cinematic black hole scenario

PHASE 4 — DESTRUCTION

- Planetary collisions
- Fragmentation
- Shockwaves
- Supernovae
- Cinematic slow motion

PHASE 5 — UNIVERSE EXPANSION

- Procedural planet variety
- Climate systems
- Stellar evolution
- Asteroids and rings
- Scenario library

PHASE 6 — PROFESSIONAL POLISH

- Advanced interface
- Audio
- Photography mode
- Save and load
- Historical timeline
- Performance optimisation
- Cross-browser testing

Complete and verify each phase before moving forward.

Do not abandon the project after the first milestone.

Continue autonomously through the development phases without
requiring routine confirmation.

23. VISUAL QUALITY CONTROL

This is extremely important.

Use Playwright or another available browser automation tool to
launch the application and inspect actual rendered screenshots.

Capture screenshots of:

- The main menu
- Earth from orbit
- A planetary sunrise
- A gas giant and its rings
- A black hole
- A planetary collision
- The full solar system
- The object inspector
- Cinematic mode

Inspect these screenshots visually.

Critically evaluate:

- Does this look like a premium space simulation?
- Are the planets convincingly three-dimensional?
- Is the lighting believable?
- Are the atmospheres visible and attractive?
- Does the interface look professionally designed?
- Is the composition cinematic?
- Are there obvious rendering artefacts?
- Does the environment feel vast?
- Are the visual effects genuinely impressive?

If something looks basic, unfinished, flat, repetitive or
visually disappointing, improve it and inspect it again.

Do not consider the graphics complete merely because the shaders
compile and objects appear on screen.

Prioritise artistic quality and visual composition.

If the available testing environment lacks hardware acceleration,
report that limitation and avoid claiming performance measurements
for hardware that was not actually tested.

24. FUNCTIONAL TESTING

Create automated tests for:

- Gravitational acceleration
- Stable circular orbits
- Energy conservation over time
- Momentum conservation
- Orbital placement
- Collision calculations
- Object creation and deletion
- Save and load consistency
- Seeded procedural generation
- Timeline restoration

Test the application interactively.

Verify every implemented button and control.

Check for:

- Console errors
- Shader compilation errors
- Broken camera controls
- Floating-point precision problems
- Unstable orbital mechanics
- Missing assets
- Unresponsive interface elements
- Memory leaks
- Broken save files

Fix discovered problems and retest.

Never fabricate test results, screenshots or performance numbers.

25. FINAL DELIVERY

Deliver:

- A complete working browser application
- All source code
- All required local assets
- Development documentation
- A README with installation instructions
- A production build
- A downloadable project ZIP where supported
- Screenshots of the application
- A summary of actual implemented features
- Benchmark results where measurable
- Known limitations
- Scientific approximations documented honestly

The project should be ready to run using:

npm install
npm run dev

It should also support:

npm run build
npm run preview

Make it suitable for deployment to a static hosting provider.

You have full creative freedom to improve upon these requirements
where doing so makes the application more impressive, intuitive
or enjoyable.

Do not fill the application with non-functional placeholders.

Do not artificially mark unfinished features as complete.

If technical limitations prevent an advanced feature, implement
the best practical alternative and document the limitation.

Above everything else, remember the intended experience:

The player should feel insignificant when exploring the universe
and incredibly powerful when manipulating it.

Make AETHER beautiful.
Make it interactive.
Make it destructive.
Make it unforgettable.

Begin development now.
