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
character points at it and shows it in the speech bubble. There is no audio: the lips move
briefly while a bubble pops up. Small screens skip automatic summaries.
