---
name: DaniVex
description: Free Fire tool platform played as a game brand; ink ground, red and blue team light, condensed uppercase type, corner-cut forms.
colors:
  ink: "#06070a"
  ink-raised: "#0b0d13"
  ink-panel: "#12151d"
  danivex-red: "#ff3b3b"
  danivex-red-hover: "#ff5252"
  danivex-red-deep: "#c4161f"
  community-red-start: "#d81f27"
  community-red-end: "#ff5a3b"
  scanner-blue: "#3d7bff"
  daid-crimson: "#ff3d5a"
  redmagic-gold: "#ffb020"
  white: "#ffffff"
  wordmark-white: "#f4f5f8"
  soft-steel: "#c3c8d2"
  hairline: "rgba(255, 255, 255, 0.09)"
  hairline-strong: "rgba(255, 255, 255, 0.2)"
typography:
  display:
    fontFamily: "Big Shoulders Display, Arial Narrow, sans-serif"
    fontSize: "clamp(76px, 14.5vw, 208px)"
    fontWeight: 900
    lineHeight: 0.8
    letterSpacing: "0.005em"
  headline:
    fontFamily: "Big Shoulders Display, Arial Narrow, sans-serif"
    fontSize: "clamp(46px, 6.4vw, 92px)"
    fontWeight: 900
    lineHeight: 0.88
    letterSpacing: "0.005em"
  title:
    fontFamily: "Big Shoulders Display, Arial Narrow, sans-serif"
    fontSize: "clamp(36px, 3.6vw, 54px)"
    fontWeight: 900
    lineHeight: 0.9
  title-small:
    fontFamily: "Big Shoulders Display, Arial Narrow, sans-serif"
    fontSize: "22px"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "0.04em"
  body-lead:
    fontFamily: "Manrope, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(16px, 1.5vw, 20px)"
    fontWeight: 400
    lineHeight: 1.6
  body:
    fontFamily: "Manrope, Segoe UI, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Big Shoulders Display, Arial Narrow, sans-serif"
    fontSize: "18px"
    fontWeight: 800
    letterSpacing: "0.05em"
  nav:
    fontFamily: "Big Shoulders Display, Arial Narrow, sans-serif"
    fontSize: "16px"
    fontWeight: 700
    letterSpacing: "0.06em"
rounded:
  none: "0px"
spacing:
  gutter: "40px"
  gutter-mobile: "16px"
  tile-gap: "16px"
  rail-gap: "12px"
  panel: "30px"
  section: "110px"
  section-compact: "90px"
components:
  button-primary:
    backgroundColor: "{colors.danivex-red}"
    textColor: "{colors.white}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "14px 28px"
    height: "54px"
  button-primary-hover:
    backgroundColor: "{colors.danivex-red-hover}"
  button-ghost:
    backgroundColor: "rgba(255, 255, 255, 0.07)"
    textColor: "{colors.white}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "14px 28px"
    height: "54px"
  button-ghost-hover:
    backgroundColor: "rgba(255, 255, 255, 0.14)"
  button-light:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "14px 28px"
    height: "54px"
  button-light-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
  nav-cta:
    backgroundColor: "{colors.danivex-red}"
    textColor: "{colors.white}"
    rounded: "{rounded.none}"
    padding: "10px 16px"
  nav-cta-hover:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
  tool-tile:
    backgroundColor: "{colors.ink-raised}"
    textColor: "{colors.white}"
    typography: "{typography.title}"
    rounded: "{rounded.none}"
    padding: "30px"
    height: "340px"
  hero-shortcut:
    backgroundColor: "rgba(11, 13, 19, 0.82)"
    textColor: "{colors.white}"
    typography: "{typography.title-small}"
    rounded: "{rounded.none}"
    padding: "18px 20px"
    height: "88px"
  community-link:
    backgroundColor: "rgba(6, 7, 10, 0.88)"
    textColor: "{colors.white}"
    typography: "{typography.title-small}"
    rounded: "{rounded.none}"
    padding: "0 22px"
    height: "66px"
  input-field:
    backgroundColor: "rgba(6, 7, 10, 0.75)"
    textColor: "{colors.white}"
    rounded: "{rounded.none}"
    height: "46px"
---

# Design System: DaniVex

## Overview

**Creative North Star: "The Arena Marquee"**

DaniVex is a game brand, and the home page is played straight at publisher craft: a near-black arena lit from the sides by team light, condensed uppercase type set huge, and every surface cut on the diagonal like a match HUD. Red owns the left of the stage and every global action; blue owns the right and the Player Scanner; each tool carries its own team color so a visitor reads four products at a glance. Motion is at maximum and authored, never ambient noise: letters slam in, sections are wiped open on the angle of the cut, tiles tilt toward the pointer, a red band of text runs between hero and tools.

Density is cinematic rather than tabular. Display type does the structural work (hero wordmark up to 208px, section heads up to 92px at 0.88 leading), body copy stays short in Manrope on a soft steel tone, and real product art (DAiD screenshots, the RedMagic fastboot shot, rank emblems, the sensitivity readout) fills the tool tiles instead of illustration. The standing visual preference recorded in PRODUCT.md (2026-12-08) binds the system: category standard, effects at maximum, red/blue/black/white brand.

The previous charcoal "game library desk" world (Space Grotesk headings, 6px corners, quiet hover, flat divider rows) is superseded and must not be reintroduced on surfaces that use this world.

**Key Characteristics:**
- Ink-black ground with red-left / blue-right team light, never a flat grey field.
- Big Shoulders Display, uppercase, weight 800 to 900, for every display, title, button and nav label; Manrope only for reading text.
- Corner-cut silhouettes (18px or 12px chamfer on opposite corners) instead of radius, everywhere.
- Hairline borders drawn as inset shadows that light up in the element's team color on hover.
- Diagonal polygon reveal wipes, pointer tilt, letter slam-in, sweeping light on buttons, a rotated marquee band.
- Real product art inside tool showcases; no invented illustration.

## Colors

A three-team palette on ink: red for DaniVex and action, blue for scanning, crimson and gold for the two installable tools, white type over everything.

### Primary
- **DaniVex Red** (danivex-red): the brand and global action color. Primary buttons, the nav CTA, the active and hover underline in the menu, the hero wordmark's final dot, the sensitivity tool's team color, active device tabs, the first (headline) result figure and its meter glow, the marquee band, selection highlight. Hover lifts to **Hot Red** (danivex-red-hover).
- **Deep Red** (danivex-red-deep): only the dark end of the red meter gradient.
- **Community Red Sweep** (community-red-start to community-red-end through DaniVex Red, 115deg): the full-bleed community band, overlaid with dark diagonal stripes.

### Secondary
- **Scanner Blue** (scanner-blue): the Player Scanner's team color and the right half of the stage: blue light shafts and embers in the hero canvas, the right radial glow, the companion stage pool, the scanner shortcut and tile, and the blue end of the scroll-progress and scrollbar gradients.

### Tertiary
- **DAiD Crimson** (daid-crimson): DAiD's team color. The DAiD shortcut and tile, the DAiD section glow, spec chips, the release row's leading gradient and the glow under the tilted DAiD screenshot.
- **RedMagic Gold** (redmagic-gold): the Root RedMagic team color; shortcut icon, tile hover border, spotlight and CTA.

### Neutral
- **Ink** (ink): the page ground, scrollbar track, text on light and red surfaces, the marquee lettering.
- **Ink Raised** (ink-raised): tool tiles, install steps, the bottom fade of tile art.
- **Ink Panel** (ink-panel): top of the sensitivity panel's vertical gradient (into Ink Raised).
- **White** (white): all headline and button type; the light button; focus outline.
- **Wordmark White** (wordmark-white): only the giant footer wordmark.
- **Soft Steel** (soft-steel): body copy, captions, nav links at rest, platform labels, the scroll cue.
- **Hairline** (hairline) and **Hairline Strong** (hairline-strong): inset 1px borders on panels, tiles and shortcuts; Strong on form fields.

### Named Rules
**The Team Color Rule.** Every tool owns one color and uses it everywhere it appears: sensitivity is red, Player Scanner is blue, DAiD is crimson, Root RedMagic is gold. Shortcut icon, tile hover border, pointer spotlight and tile CTA all read from that one team value; a tool never borrows another's color.

**The Red-Left, Blue-Right Rule.** Stage lighting is split: red radial glow, shafts and embers on the left half, blue on the right. Gradients that span both (scroll progress, scrollbar thumb) run red to blue, left to right or top to bottom.

**The Action Is Red Rule.** The primary call to action on any surface is a DaniVex Red cut button. White and ghost cut buttons are the only secondaries.

## Typography

**Display Font:** Big Shoulders Display (self-hosted variable 100 to 900, fallback Arial Narrow, sans-serif)
**Body Font:** Manrope (self-hosted 400 to 800, fallback Segoe UI, system-ui, sans-serif)

**Character:** A tall, tight condensed grotesque shouting in caps over a calm, open humanist sans. The condensed face carries the brand voice; Manrope carries information and never goes uppercase.

### Hierarchy
- **Display** (display): the hero wordmark DANIVEX only, letters individually animated, a red period, soft red text glow. Mobile clamps to 64px to 96px (19vw). The footer wordmark repeats it at 23vw in Wordmark White at 0.78 leading.
- **Headline** (headline): section headings, uppercase, max 14ch. The community heading runs larger (clamp 54px to 112px, 0.86, max 9ch), DAiD showcase heading clamp 48px to 72px.
- **Title** (title): tool tile names, uppercase.
- **Title Small** (title-small): panel heads, shortcut names, community channel names, uppercase, 0.03em to 0.04em tracking. Install step titles 26px, release version 30px, DAiD wordmark 56px with 0.06em tracking.
- **Result figure** (Big Shoulders 900, clamp 46px to 64px): sensitivity readout numbers.
- **Body Lead** (body-lead): the hero purpose line, max 560px. Section intro paragraphs 15px, max 460px; community copy 16px at 1.7.
- **Body** (body): tile descriptions and captions in Soft Steel.
- **Label** (label): cut buttons, uppercase, 0.05em. Tab and tile CTA labels 15px to 16px at 0.05em to 0.08em. Nav links (nav) uppercase at 0.06em.

### Named Rules
**The Lowercase i Rule.** "DAiD" always keeps its lowercase i, even inside uppercase-transformed type. Inside buttons and headings it is wrapped so that text-transform is cancelled for the brand name only; the marquee, the DAiD menu item, the DAiD shortcut and tile name are exempted the same way. Never render "DAID".

**The Condensed Voice Rule.** Anything that names, labels or commands (headings, buttons, nav, tabs, channel names, figures) is Big Shoulders Display uppercase at weight 700 to 900. Anything that explains is Manrope in sentence case.

## Layout

Content sits in a centered column of min(1240px, 100% minus 80px), dropping to 100% minus 32px at 700px and below. Full-bleed bands (hero, marquee, DAiD section, community, footer wordmark) break out of that column to the viewport edge.

- **Hero:** full height, min(100svh + 72px, 1050px), pulled up under the transparent nav by 72px. Wordmark, purpose line and two cut buttons sit bottom-left; the companion anchor sits right; a rail of four tool shortcuts runs along the bottom (4 columns, 2 at 1100px and below, 12px gap, 8px on mobile).
- **Marquee:** a full-bleed red band rotated -1.6deg and scaled 1.03, overlapping the hero edge by 18px.
- **Tool bento:** equal 2x2 grid, 340px rows, 16px gap; single column with 300px minimum tiles on mobile.
- **Sensitivity panel:** three columns (tool, profile, result) inside one cut panel with 30px padding; the result column bleeds to the panel's right edge. Stacks at 980px.
- **Rhythm:** section padding 110px (90px for tools and downloads, 80px on mobile); section heading to content 40px; community copy to channels 64px.

## Elevation & Depth

Depth comes from light, not lift. Surfaces are flat ink layers outlined by inset hairlines; depth is added by radial team-color glows, the hero canvas (light shafts, perspective floor, embers), a scanline-and-vignette overlay, and colored glow shadows that appear on hover. There is no neutral drop-shadow elevation scale.

### Shadow Vocabulary
- **Hairline** (`box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.09)`): the resting edge of every cut panel, tile and shortcut. Clip-path cuts the outer border, so the edge is always an inset shadow.
- **Team Hairline** (`box-shadow: inset 0 0 0 1px color-mix(in srgb, <team> 60% to 70%, transparent)`): hover edge of tiles and shortcuts.
- **Team Drop Glow** (`box-shadow: inset 0 0 0 1px color-mix(in srgb, <team> 60%, transparent), 0 18px 40px -20px <team>`): hover state of hero shortcuts.
- **Marquee Glow** (`box-shadow: 0 20px 50px -20px rgba(255, 59, 59, 0.6)`): beneath the red band.
- **Showcase Screen** (`box-shadow: 0 50px 90px -40px rgba(0, 0, 0, 0.9), 0 0 0 1px rgba(255, 61, 90, 0.3), 0 30px 120px -40px rgba(255, 61, 90, 0.7)`): the tilted DAiD screenshot only.
- **Companion Stage** (`box-shadow: 0 0 0 1px rgba(120, 160, 255, 0.35), 0 0 60px 10px rgba(61, 123, 255, 0.35)`, pulsing): the blue floor pool under the 3D companion.

### Named Rules
**The Light Not Lift Rule.** Hover never adds a grey drop shadow. It lights the hairline in the team color, raises a radial spotlight, and moves the element 2px to 8px.

## Shapes

The form language is the chamfer. Buttons, panels, tiles, shortcuts, chips, tabs, channel links, install steps, FAQ items and the release row are clipped to an octagon-like silhouette cut on the top-right and bottom-left corners: 18px on large panels and tiles, 12px on buttons, tabs, chips and small cards (the large panel drops to 12px on mobile). Corner radius is zero everywhere in the world. Secondary diagonals echo the cut: result meters skewed -20deg, install step numbers skewed -12deg, marquee separators as 45deg diamonds, community stripes at -55deg, and reveal wipes that travel along the same angle.

The only round shapes are the companion's elliptical stage pool and the scrollbar thumb.

### Named Rules
**The Cut Not Curve Rule.** New containers and controls take a 12px or 18px corner cut and zero radius. If the cut would clip a focus ring, the ring is a 2px white outline with 3px offset on the unclipped element.

## Components

### Buttons
Heavy, cut, and alive: a slab of color with a light sweep.
- **Shape:** 12px corner cut, no radius, 54px minimum height, 20px leading icon.
- **Primary:** DaniVex Red with white condensed label (button-primary).
- **Hover / Focus:** lifts 2px over 260ms on the expo-out curve; a white diagonal sheen (105deg, 35% white at center) sweeps across in 700ms; primary brightens to Hot Red. Focus is a 2px white outline offset 3px.
- **Ghost:** 7% white fill with an inset 30% white hairline; fill doubles on hover. Used as the secondary beside a primary.
- **Light:** white with ink label, inverting to ink with white label on hover. Used on red grounds (community band) and as the copy button.

### Chips
- **Style:** 12px cut, no border; DAiD spec chips on a 14% crimson tint, the product meta chip on 6% white with Soft Steel text.

### Cards / Containers
- **Corner Style:** 18px cut (panels, tiles, release row), 12px cut (shortcuts, install steps, links).
- **Background:** Ink Raised, Ink Panel to Ink Raised gradient for the sensitivity panel, translucent ink (82% to 88%) over color.
- **Shadow Strategy:** Hairline at rest, team hairline and glow on hover (see Elevation & Depth).
- **Internal Padding:** 30px panels and tiles (22px and 18px on mobile), 18px by 20px shortcuts, 28px release row.

### Inputs / Fields
- **Style:** 46px tall, square, 75% ink fill, Hairline Strong border.
- **Focus:** border turns DaniVex Red with a 2px 35%-red outline. Active autocomplete suggestions take a 16% red tint and a 55% red inset hairline.
- **Tabs:** device-type tabs are 12px cut condensed labels on 5% white; the active tab is solid red.

### Navigation
- **Style:** transparent over the hero; after 24px of scroll it becomes 90% ink with a 14px backdrop blur and a 6% hairline bottom edge. A 2px red-to-blue progress bar along the bottom fills with page scroll where scroll timelines are supported.
- **Links:** condensed uppercase, Soft Steel; a 2px red underline wipes in from the left on hover and stays on the active section. The DaniVex brand name is 26px weight 900.
- **CTA:** red 12px-cut download button that inverts to white on hover.

### Hero Stage (signature)
A 2D canvas behind the hero: rising embers (red on the left 55%, blue on the right 55%, 40 to 140 depending on area), four diagonal light shafts that sway and breathe, and a perspective floor grid whose rails tint red left and blue right and whose cross lines scroll toward the viewer. Everything parallaxes gently with the pointer. Device pixel ratio is capped at 1.5; the loop pauses off screen and in hidden tabs. Over it sit a 3px scanline texture and a bottom vignette into Ink. The wordmark letters slam in (rise 42%, skew -14deg, blur 10px to sharp, 900ms, 70ms stagger), then the purpose line, the buttons and the shortcut rail rise in sequence.

### Tool Bento (signature)
Four equal tiles, one per tool, each filled with its real product art under an ink fade: DAiD's home screenshot and the sensitivity readout masked in from the right, the RedMagic fastboot screenshot, three floating rank emblems for the scanner. Hover scales the art (1.03 to 1.09), brightens it, raises a 420px team-color spotlight at the pointer, lights the hairline, and nudges the arrow up-right. Tiles tilt up to 7deg toward a mouse or pen pointer (never touch).

### Marquee Band (signature)
Giant condensed uppercase phrases on DaniVex Red, alternating solid ink and 2px ink outline, separated by ink diamonds, looping every 40s and pausing on hover. Decorative and hidden from assistive technology.

### Reveal Wipes
Headings, copy blocks, previews and the footer wordmark open with a slanted polygon sweep left to right; tiles, the sensitivity panel and the release row unfold from the top-left corner into their own cut shape. 1100ms clip and 700ms fade on the expo-out curve, 110ms stagger. Content is visible by default and only hidden once the script marks the page ready.

### 3D Companion
One transparent, lazily loaded Three.js renderer showing the DaniVex chibi (black cap with yellow D, black/red jacket, violet cargo pants) built from the DaniVex concept art. It stands on a pulsing blue stage pool at the hero anchor, uses sections' declared sides and obstacles to keep clear of content, docks in a reserved nav slot when no safe space remains, and hides when there is too little room. Motion and minimize preferences persist locally. Reduced motion pauses it; the render loop runs only while visible.

### Reduced Motion
With reduced motion: the hero canvas draws a single still frame; the letter slam, rise-ins, marquee, scroll nudge and stage pulse stop; tilt is ignored and tile and screenshot transforms reset; reveal wipes never hide content.

## Do's and Don'ts

### Do:
- **Do** set every name, heading, button, tab and nav label in Big Shoulders Display uppercase at weight 700 to 900, and reading text in Manrope.
- **Do** cut containers and controls with the 12px or 18px chamfer and keep corner radius at zero.
- **Do** give each tool its team color (red sensitivity, blue scanner, crimson DAiD, gold RedMagic) and use it consistently for icon, hover edge, spotlight and CTA.
- **Do** light the stage red on the left and blue on the right.
- **Do** use real product screenshots and assets inside showcases.
- **Do** keep "DAiD" with a lowercase i inside uppercase type.
- **Do** draw edges as inset 1px hairlines that light up in the team color on hover.
- **Do** give every animated element a reduced-motion state that is still and fully visible.

### Don't:
- **Don't** reintroduce the superseded world: Space Grotesk headings, 6px rounded controls, a charcoal ground, quiet divider rows.
- **Don't** round corners on panels, buttons or tiles.
- **Don't** use grey drop shadows for elevation; depth is team light and glow.
- **Don't** write "DAID" in caps.
- **Don't** put a small tracked uppercase label above headings; the hierarchy is carried by the condensed headings themselves.
- **Don't** tilt on touch input or hide content behind a reveal that requires script.
