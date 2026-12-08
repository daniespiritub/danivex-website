# DaniVex Companion

## Asset and Rights

`public/companion/DaniVexChibi.glb` is the DaniVex chibi, built from the DaniVex
concept art (black cap with yellow D, black/red jacket, violet cargo pants). It
replaces the earlier Snow-based character, which was removed with its credits.
The base shape was generated with TripoSG (MIT) from the concept art; the face and
clothes are the concept art projected from the front, hidden surfaces use clean
region colors, and the eyelids, skeleton and clips were made for DaniVex.
`public/companion/CREDITS.txt` (linked from the footer) lists the Three.js and Draco notices.

## Art Pipeline

`scripts/companion/README.md` documents the Blender 5.2 scripts in
`scripts/companion/chibi/`. The web asset has 21 bones, 16 named clips and an
eyelid mesh with five shape keys: Blink, Sleepy, Relaxed, Curious and Smile.
Eyes are painted, so gaze uses the head bone only. Clips follow classic cartoon
principles (anticipation, overshoot, squash & stretch, held poses) from a natural
arms-down rest pose; `Intro` pops in and the machine follows it with `Wave`.
The hero framing shows the whole character on the stage with headroom for jumps,
and clip crossfades are 0.16 s to keep the timing snappy.

The face acts: the painted mouth and brows were removed from the atlas and replaced
by movable parts. `characterRuntime.js` maps each action to an expression (`faces`)
and moves the lips for `talkTime[action]` seconds while `DaniVexCompanion.jsx` shows a
short line in a speech bubble (es/pt/en, decorative, `aria-hidden`). Eyebrow meshes
draw over the fringe (`depthTest` off), the usual anime convention.

## Guide mode

`guide.js` holds the section summaries (es/pt/en), reaction lines, the readable-text
selector and the Web Speech helper. On desktop (>= 900 px) the character roams:
`chooseRoamingSpot` picks the free spot nearest to the active section title or to the
text being read (150x230, then smaller sizes for narrow gutters), the root travels with a
distance-based transition, the model turns toward the run (`facing`) and lands with `HOP`.
Each section is summarized once; clicking text highlights it (`.companion-reading`), the
character points at it and reads it aloud (only after a user gesture; a speaker button
mutes it and the choice persists). Small screens skip automatic summaries. If the voice
is missing or fails at once, the bubble stays up long enough to read.

Fixed lines play pre-generated clips (`public/companion/voice`, see
`scripts/companion/voice/README.md`); the mouth follows the clip loudness through a Web
Audio analyser. Clicked text uses the browser voice: `languageChunks()` reads each sentence
with a voice of its own language and `spokenForm()` says English names the gamer way. Draco geometry and an embedded
4096 WebP atlas keep the asset near 2 MB (about 70k triangles, 2 draw calls).

## Runtime Responsibilities

- `DaniVexCompanion.jsx`: isolated error boundary, delayed renderer and translated controls.
- `CompanionRenderer.jsx`: transparent canvas, camera, resize and frame budget.
- `lighting.js`: soft studio environment, key/fill/rim and faint contact shadow.
- `loadCharacter.js`: lazy GLTF/Draco loading, one decoder worker and failure cleanup.
- `characterRuntime.js`: normalization, clip transitions, facial morphs, gaze and disposal.
- `machine.js`: pure state transitions; greeting starts only after the asset is ready.
- `useCompanionController.js`: events, inactivity, reduced motion and persistent preferences.
- `useCompanionPosition.js` / `placement.js`: reserved anchor, gutters and collision avoidance.
- `config.js`: model URL, dimensions, clip aliases and frontend event interface.

The renderer is deferred 650 ms and stays outside the initial application chunk.
No model loads when minimized. The device catalog remains independently lazy.
Animation is capped at 30 fps desktop / 20 fps mobile and DPR at 1.5 / 1.25.
Hidden tabs, docked/hidden state, pause and reduced motion stop continuous rendering.
Textures, ImageBitmaps, skeletons, geometries, materials, decoder workers, environment
maps, animation actions and WebGL contexts are explicitly released.

Sections declare `data-companion-section`, `data-companion-side` and protected
`data-companion-obstacle` areas. Focused mobile fields, the keyboard and dialogs
hide the overlay. A dense layout uses the small navigation dock. Animated travel
is allowed only when its entire swept rectangle is clear; it cannot cross controls.
The existing controller and positioning are independent of the replaceable asset.
There is no audio, advertising, telemetry or new access to backend data.

## Replace or Rebuild

Use a self-contained GLB with licensed textures, skinning and matching clips:
Idle, Wave, Look, PointLeft, PointRight, Happy, Celebrate, Thinking, Surprised,
Walk, Hop, Bored, Sleepy and Return. Update `config.js` aliases for other names.
Height/grounding is normalized; `rotationY` adjusts forward direction. Failed
model loads use the existing accessible dock, never the rejected geometry.

## Verification and Limits

`tests/characterRuntime.test.js` checks the shipped GLB structure/license/budget,
clip aliases, Intro-to-Idle looping, expressions, gaze bounds, pause and disposal.
`tests/companion.test.js` covers states, safe placement and unchanged sensitivity.
`scripts/companion/qa-asset.mjs` renders 28 multi-angle/pose frames from the actual
GLB, verifies foot/hip/wrist motion and captures a local browser timing sample.
`qa-motion.mjs` records nine clips playing in real time and their joint trajectories.
`scripts/qa-platform.mjs` checks eight viewport sizes, canvas pixels/motion,
controls, reduced motion, WebGL failure, sensitivity/catalog/languages and scanner.

Local platform QA confines API fixtures to its isolated browser. Production QA
uses real endpoints: `$env:DANIVEX_QA_URL='https://danivex.com'; npm run test:platform`.
Evidence is written under `.qa/`, not deployed. Browser mobile emulation does
not substitute for testing every physical low-end phone. The model favors visual
quality (179,362 triangles, 18 draw calls) over an ultra-low-poly budget; its download
is deferred but still matters on slow connections. Check actual load and frame
timings before increasing texture/geometry budgets.
