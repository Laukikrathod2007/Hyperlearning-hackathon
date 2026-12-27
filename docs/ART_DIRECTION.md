# TalentIQ art direction and scene architecture

## Reference study

On [Active Theory](https://activetheory.net/), the mark remains the center of attention while particles, illumination and depth change with scrolling. The compact work and contact navigation stays available throughout the opening movement. I followed the homepage into Work, the [Sustainable Horizons case study](https://activetheory.net/work/sustainable-horizons) and the Contact overlay in Edge. The interface changes scale with the task. The gallery emphasizes motion, the project has room for reading, and Contact puts navigation on top of the environment.

The studio describes its earlier environment-based WebGL work and its in-house Hydra framework in [The Webby Awards interview](https://www.webbyawards.com/crafted-with-code/active-theory/). In [Communication Arts](https://www.commarts.com/webpicks/active-theory-2), the founders discuss a later iteration with velocity-responsive navigation and shared pointer trails. These interviews describe different releases. They do not establish the current site's exact shaders or renderer.

## Direction

A portfolio can ask visitors to explore. A hiring platform also needs to support people who came back to finish a specific task. Two persistent entry points lead directly to the profile and recruiter workspaces. Scrolling takes the longer route through a candidate's work. The skill matcher is available from the first screen.

| Stop | Visual decision | User action |
| --- | --- | --- |
| Entrance | Two woven streams of gold filaments leave a central opening for the camera. | Jump to matching or choose a workspace. |
| Archive | Warm layers separate like the pages of a dossier. | Add a résumé or project history. |
| Crossing | A pair of particle streams spirals toward a common center. | Test the ticketing API example and identify the missing skill. |
| Echo | An oscillating field of bars previews the rhythm of a timed response. | Rehearse a concurrency question. |
| Network | Several paths converge around an illuminated aperture. | Review candidates and event teams. |

## Implementation

- Experience.jsx keeps controls, text, links and scroll positions in the document. Native scroll, chapter buttons and the reduced-motion preference share one progress value.
- world.js loads on demand. Five sets occupy a single scene at 15-unit intervals. A perspective camera banks between them and reacts to the pointer. The current gate and nearby structures are visible during travel.
- Instanced blocks share procedurally generated stone and bump detail. A neighborhood estimate darkens crowded areas during construction. A filtered spotlight shadow map and local ground shading give the sets weight. This is approximate occlusion. Floor highlights are shaded procedurally.
- A fragment shader integrates light through a noisy volume in 14 steps. Two GPU point fields cover distant dust and flowing trails. Pixel count is capped and the renderer sleeps outside the viewport.
- The interior uses MotionCanvas.jsx and scenes.js for skill terrain, the rehearsal waveform and the five-agent replay. Tables, interview controls, application forms and other text remain native HTML for accessibility.
- Keep the sample paths clearly labeled. A local demo application never submits information to an employer. Career reports, source ingestion and live interview processing depend on separately configured services.

## From tour to tool

The sixth stop is the actual skill matcher. The ivory and amber rails carry through the gallery and resolve into the two strands of a helix. Each of its four bands is bound to one requirement in the current listing. Text controls and projected labels update the same selection. On narrow screens the helix turns horizontally above the controls. The comparison sheet ranks the full sample catalog without unmounting the scene.

Two references informed the handoff. [B-Reel’s LVMH Prize showroom](https://www.webbyawards.com/crafted-with-code/lvmh-prize-phygital-experience/) joined a 360-degree overview with individual designer records. [Resn’s VanMoof launch](https://assets.awwwards.com/awards/gallery/2020/10/resn-vanmoof.pdf#page=11) connected its launch presentation to product exploration and shopping. TalentIQ uses the same continuity principle for skill selection and role comparison.

## The workspace

Stage owns the camera, renderer and selection. Opening a role rotates the same helix into a second pose. Skill edits light the corresponding group of crossbars in either view. The menu previews camera positions on pointer or keyboard focus. The mobile job header moves with the document so the helix never overlaps the reading area.

The split-wing mark is original. [HISTORY’s title artwork](https://images.history.com/images/media/pdf/VikingsSeason2.pdf#page=1) guided the angular silhouette. Cinzel is a substitute for the Vikings lettering. Manrope keeps longer descriptions and form fields legible. Both are bundled locally.

## Camera and interaction pass

The previous workspace reused half-way views of the gallery and covered them with a dark layer. The small chapter targets were tied to the outer ribs of the sculptures. They now project from the local origin of the corresponding chapter. The full target is centered over its opening and carries its own contrast treatment.

The public tour ends at the helix. Each interior destination then has a distinct coordinate along the extended gallery. A change of route starts a timed camera move from the current position. The camera banks, passes between the rails and approaches the destination. The renderer retains the outgoing exhibit briefly and releases its geometry on departure. A reduced-motion preference or the pause control skips the flight.

MotionCanvas supplies a DOM measurement and interaction state to rooms.js. The main renderer draws the gallery, the subject's particle field and a local perspective view into one WebGL canvas. The chapter menu previews these same scene builders using illustrative values. Drag to turn an exhibit. Taps and keyboard activation change the selection where applicable. The ordinary text controls remain available.

| Destination | Interaction |
| --- | --- |
| Profile | Change sources to lift a layer of the document archive. |
| Career | Choose a role and skills to redraw the terrain and move the trail marker. |
| Jobs | Toggle requirements on the same helix that appears in the matcher. |
| Applications | Move the light along the arc to inspect each stage. |
| Interview | Advance the prompt or start the practice timer to change the wave. |
| Code lab | Edit the sample or preview its output to change the lattice. |
| Job cloud | Change companies to rotate the globe and its routes. |
| Candidates | Compare individual knots driven by the sample metrics. |
| Pitch review | Step through slides to open and close the aperture. |
| Integrity | Scrub the contours or use the day slider to inspect sample activity. |
| Hackathon | Select a team to highlight its race path. |
| Agent replay | Step through the five particle clusters or play the event sequence. |
