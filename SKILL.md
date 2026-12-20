---
name: ricks-studio
description: "Create, revise, check and render original stickman shorts or documentary sequences in this Remotion and Three.js project. Use for 2.5D animation, shot direction, story-specific props, script timing, Kokoro narration, camera fixes and GPU exports. يدعم طلبات إنتاج مقاطع ستيكمان وتحريك الكاميرا ومزامنة التعليق الصوتي."
---

# Ricks Studio

Work from the folder containing this file, Studio.ps1 and package.json. Keep stories separate under src/videos and public. Start with 04_noon for a complete mechanism story. Read [the action example](references/action.md) before choosing a set or camera moves. Use 01_example as a silent rig study and 02_clock as a fictional four-beat demonstration. Study 03_letter for a custom interior, target-driven gaze, moving envelope and prop insert. Read [the Arabic start guide](START-AR.md) for the operator commands. Keep demo assets out of unrelated timelines. Never borrow its narration for a new topic.

## Start with the request

- Preserve the requested topic, narration language, aspect, duration and output. Answer in the user's language. When the user wants a blank template, use New with a fresh ID and leave script.txt empty. When they request a finished film, complete the story, assets, checks and render.
- For a short, start vertical. For a horizontal documentary use wide. Keep the animation clock at 30 fps. Use full character lighting, clean focus, fixed mouths and no captions unless requested. In a fixed-mouth shot, act through gaze, eyelids, brows, posture and hands.
- Verify factual claims for a documentary. Separate dramatic reconstruction from evidence. Use original characters and assets that the user can use. Carry props, costumes, scale, light direction and geography across cuts.
- Write a shot list before implementation. Give each beat a named subject, one visible action, a camera purpose, a sound cue if useful, and a frame the viewer needs time to read. Introduce an object, show what changes it, and show the consequence. Let the action set the pace. Try 1.5–3 seconds for quick inserts and longer holds for explanation or reaction.

## Build a story

Run the commands from the extracted project in PowerShell. Pick a fresh ID and use it consistently.

```powershell
.\Studio.ps1 -Mode New -Video 03_story
# Fill src/videos/03_story/script.txt with the user's narration.
.\Studio.ps1 -Mode Draft -Video 03_story
.\Studio.ps1 -Mode Check -Video 03_story -Layout vertical
```

- To import a marked UTF-8 script on creation add -ScriptPath .\narration.txt to New. Place an ASCII marker such as [hook] before the first spoken word of each beat. Use unique names. Omit instructions and sound cues from the spoken text.
- Open [Direction and engine reference](references/directing.md) before staging. Edit plan.ts for a rough pass. For a finished scene customize stage.ts, set.tsx, look.ts, solids.ts and takes.ts. Treat the automatic poses and downtown setting as placeholders. Build relevant sets and animate the actual object that explains the idea. Use the template as a starting point for custom action, not a substitute for design.
- Read [Timing and audio](references/timing.md) before generating or importing audio. Make the final narration before setting detailed visual cues. Render only after the voice process exits. Regenerate timings after text or recording changes. Use word cues only at the precision the data supports.
- Keep the supplied original public/voice.wav unassigned. Each story uses its own voice.ts. Reuse local models and runtimes. Leave installed packages unchanged. If a required GPU mode fails, give the actual error and keep a working draft.

## Test and deliver

```powershell
.\Studio.ps1 -Mode Still -Video 03_story -Frame 20
.\Studio.ps1 -Mode Preview -Video 03_story -Layout vertical
.\Studio.ps1 -Mode HD -Video 03_story -Layout vertical -Encoder nvenc
```

Use -Layout wide consistently on checks, stills and exports for landscape. Use -Mode 4K only when requested or appropriate. Use -Captions to turn on text, -Image cinema for atmospheric blur and grain, or -Look lite for the simpler rig. Keep -Mouth fixed by default. Set -Workers explicitly only after considering free VRAM. Workers count simultaneous frames, not encoders or model instances.

- Run Check for the selected project and aspect. Fix missing subjects, invalid timing, camera clipping, collisions and asset errors at the source. Inspect warnings. Record any intentional exception in solids.ts with a clear reason.
- Inspect the opening, cut boundaries, visual reveal and ending at actual output aspect. Check motion in order. Confirm that eyes, hands and the hero prop stay readable. Check shadows against the floor, subject continuity and the absence of unintended mouth motion. Play the mix or check it for silence, peaks and cut-off words. Use ffprobe to verify stream count, size, duration and frame count.
- Keep the latest successful output. Deliver the requested media or source package and state what was tested. Distinguish a preview from a final render and measured shot timing from estimated word positions. Do not claim all tasks ran on the GPU.

## Drawing quality floor (v3.3 — binding, every story, both rigs)

Full system, techniques and sources: [references/drawing.md](references/drawing.md). v3.3 adds: rounder head + torso at 62–68% of head width, thicker jointed limbs and ball hands, clothing detail pass (pockets/watch chain/badge/sash), hair highlight stripes + fedora pinch/bow, target-eye pupil ≈40%, soft radial contact shadow, new world painters (screen/poster/rug/curtain/books/checker/panels/stone), PCFSoft shadows, anisotropy-8 canvas textures, named camera moves + presets + minimum drift, opt-in cross-dissolve (`dissolve: N`), captions centred ~68% FH, and actions run/type/fall/shock/sit with GSAP-style easing (backOut/power3Out/settle).

Proof before delivery: render a full-size clean still of the hero at the output aspect and compare it against this floor. A passing Check is not proof of drawing quality.

- **Head:** clean matte white (`FACE #ffffff`), no pink/grey mud, no blush wash. Face light is a faint neutral rim only (day/indoor rim ≈ 0.88, form/dir/chin ≤ 0.4). If the head reads cream or lilac in a day/indoor shot, fix the light/tint — do not accept it.
- **Outline:** one uniform thick neutral ink (`#1f1a1e`, OUT 14.5 mm) on head, torso, hat and limbs. No heavy "drop" side, no wobble ring, no magenta/olive cast. Inner lines thinner than the silhouette, never heavier.
- **Face:** bold slab brows, tall black oval eyes with catchlight (wide eyes: small white, big pupil, lid line — never googly), small fixed asymmetric mouth. Mouth stays fixed unless `-Mouth speech` is explicitly requested; act with gaze, lids, brows, posture and hands.
- **Torso:** capsule sack at 62–68% of head width (rounded shoulders and hem) with soft side shading — dark flanks, lit centre, hem AO and stitch — plus real clothing detail (flap pockets, watch chain, lapels/tie/buttons, belt+buckle, badge/sash where the role calls for it, panels on hats/hair). A flat-sided, flat-filled torso fails the floor.
- **Limbs:** tapered, jointed, near-black sticks (~30% thicker than v3.1; widths match at knee/elbow), bent knees and elbows at rest and in idle (weight shifts leg to leg), L-shaped feet with flat sole, dark sole band and toe shine. Straight stilt legs or blob feet fail.
- **Walk:** knee folds through swing and locks at heel-plant, sole flat in stance, toe-off at push, arms counter-swing against the legs with elbow bend, body bob dips in stance and rises at passing, hat lags the bob. Feet never skate: root speed must match cadence, and the world must pass behind a travelling character.
- **Contact shadow:** two radial-gradient layers — soft pool plus a tight dark core under the feet — anchored at the feet in every shot. Hard-edged shadow discs fail.
- **World:** low-poly diorama with three readable layers (foreground framing at the edges, midground action, background depth), patterned floors (inlaid tile / bevelled slabs / checker, never plain tiles), wall panels/wainscot/stone, code-drawn canvas textures at anisotropy 8 (signs with pinstripe+rivets, screens, posters, rugs, curtains, books), props at the frame edges that never invade the hero area, sunny key with PCFSoft shadows, one saturated coherent palette (warm dominant + one cool family + red accents). No flicker, no plant sway, lamp posts fixed.
- **Clean image:** `-Image clean` (default) has **zero grain**, no DOF blur, no light shafts. Grain/blur/shafts exist only in `-Image cinema`. Texture speckle and macro mottling stay faint; pattern carries the detail.
- **Both rigs together:** `src/engine/chars` (lite) and `src/engine/chars_full` (full) share cast, expressions, actions and this floor. Any drawing/motion change lands in both in the same edit; APIs (`PersonP`, `ActName`, `seq`, texture exports) stay compatible.
