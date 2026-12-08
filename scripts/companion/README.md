# Companion Art Pipeline

The Companion is the DaniVex chibi built from the DaniVex concept art
(`assets/companion/concepts/danivex-chibi-2026-09-16.png`, kept out of the bundle).
The previous Snow-based character and its build pipeline were removed.

## Chibi pipeline (`scripts/companion/chibi/`)

Run each step with Blender 5.2 (`blender -b -P <script>`), except the two plain
Python steps. Work files live outside the repo (`D:/DaniVexChibi/work`).

1. `a1_import_silhouette.py`: import the TripoSG shape, ground it, render a front silhouette.
2. `a2_align.py` (Python): fit the concept art onto that silhouette (scale + offset, IoU).
3. `b2_visibility.py`: per-vertex visibility from the front.
4. `b3_diffuse.py` (Python + SciPy): visible surfaces take the drawing; hidden surfaces get
   region colors (cap, hair, skin, jacket, pants, red, white) by label propagation with zone rules.
5. `b4_apply_colors.py`: put colors and the front-projection blend on the high-res sculpt.
6. `b5_lowpoly_bake.py`: decimate to 70k triangles, unwrap, bake a 4096 color atlas.
7. `c1_rig.py`: 21-bone skeleton; heat weights computed on a voxel proxy, then transferred.
8. `c2_anim.py`: first-pass clips (superseded by step 11).
9. `c3_lids.py`: eyelid meshes fitted to the painted eyes, with Blink, Sleepy, Relaxed,
   Curious and Smile shape keys.
10. `c5_cartoon.py`: the shipped clips in a classic cartoon style: natural rest pose
    (arms down), anticipation, overshoot, squash & stretch on the Root/Head bones,
    snappy timing and held poses. 16 clips, including `Intro` (pop-in) and `Curious`.
11. `c6_rebake.py`: re-bake the atlas from the concept with the painted mouth and brows
    inpainted out (`concept_clean_dilated.png`).
12. `c7_face_parts.py`: movable mouth (cavity + lip line: MouthOpen, MouthO, MouthWide, MouthE,
    MouthFrown, MouthSmirk, MouthSmallO) and eyebrows (BrowUp, BrowSad, BrowAngry, BrowSkeptic).
13. `c4_export.py`: GLB with Draco geometry and WebP textures (`CHIBI_BLEND` selects the source blend,
    `c7_face.blend` for the shipped asset).

`render_views.py`, `render_head.py`, `pose_test.py`, `lid_test.py` and `face_test.py` render review sheets.

## Browser QA

`qa-asset.mjs`, `qa-motion.mjs` and `qa-viewer.*` render the shipped GLB in a browser.
