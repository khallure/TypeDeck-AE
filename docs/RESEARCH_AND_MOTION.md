# Research & Motion Architecture

TypeDeck combines open-source community ExtendScript engineering patterns with calibrated Apple commercial motion curves and expression-driven retiming.

## 1. Community & Open-Source Inspiration

- **Calibrated Apple Motion Physics (`IskakovDamir/apple-motion`)**:
  - Forensic frame analysis of official Apple / WWDC recap typography reveals snappy settle durations (~8 frames for fast kinetic beats) and spring dynamics centered near `damping = 15.35`, `stiffness = 115.0`, `mass = 1` (`wn = 10.7238 rad/s`, `zeta = 0.7157`, `wd = 7.4907 rad/s`).
  - TypeDeck encodes this directly as an endpoint-normalized analytical spring (`Apple Spring`) inside expressions so `f(0) = 0`, subtle ~4% tactile overshoot appears mid-curve, and `f(1) = 1` with zero keyframe clutter.
- **Native AE Text Animator Rigging (`KyleSullivan321/AE-Text-Animator`)**:
  - Uses native `ADBE Text Animators` + `ADBE Text Expressible Selector` (`ADBE Text Range Type2` for Characters / Words / Lines) wrapped in clean `app.beginUndoGroup()` blocks.
  - Keeps text 100% editable after applying presets, compatible with both AE's JavaScript and Legacy ExtendScript expression engines.
- **Stackable Workflow & Marker Retiming (Mister Horse Animation Composer Model)**:
  - Splits animation into **3 independent slots** (`[TD-IN]`, `[TD-LOOP]`, `[TD-OUT]`) so any IN preset, continuous LOOP, and OUT preset can stack on the same layer and be swapped or removed individually.
  - Supports Layer Marker overrides (`IN` and `OUT` markers) so editors can re-time animations directly on the Timeline without opening Effect Controls.

## 2. Universal Text-Length Adaptivity

Standard expression rigs often break when applied to both a 2-character badge (`"M4"`) and a 120-character paragraph:

1. **Smart Unit Resolution (`Auto (Smart)`)**:
   - Inspects the `Source Text` document at apply time (`lines`, `words`, `nonSpaceChars`) and combines it with each preset's `unitHint` (`line`, `word`, `char`, `charAll`, `auto`) so long copy automatically steps cleanly per Word or Line instead of jittering across 150 individual characters.
2. **Bounded Total-Duration Stagger**:
   - Computes `effStag = (n <= 1) ? 0 : staggerFrac * Math.min(1, (n - 1) / 3)` and clamps `span <= dur - minUnit`, guaranteeing every unit completes strictly within `Duration (s)` for `textTotal = 1`, `3`, `22`, or `200`.
3. **Adaptive Loop Wavelength**:
   - Wave loops normalize per-unit phase step using `denom = Math.max(5, Math.min(n, 28))`, ensuring short titles still form a clear wave while long sentences never collapse into noisy static.

## 3. After Effects Render Order & Auto Track Matte

In After Effects, a layer's **Masks** evaluate *before* **Text Animators**. Drawing a mask directly on a text layer clips animated characters relative to their resting layout.

TypeDeck solves this in `Masked Line Slide (Auto Matte)` and `Add / Remove Auto Matte` by:
- Generating a shape layer (`[TD-MATTE] <layer>`) parented to the text layer.
- Driving rectangle size & position from `targetLayer.sourceRectAtTime(time, false)` (which ignores Text Animators and tracks resting text bounds dynamically even if you edit the text later).
- Assigning Alpha Track Matte using AE 2023+ `setTrackMatte(matte, TrackMatteType.ALPHA)` with fallback to legacy `trackMatteType`.

## 4. Clamped Visual Reveal vs. Overshoot Motion

When easing with `Apple Spring`, `Overshoot (Back)`, or `Elastic Pop`, the motion curve legitimately exceeds `1.0` (`amount < 0%`) or dips below `0.0`. TypeDeck separates each IN/OUT preset into:
- **`Motion` Animator** (Position, Scale, Rotation, Skew, Tracking): receives unclamped easing for authentic spring overshoot.
- **`Reveal` Animator** (Opacity, Blur, Character Offset): receives clamped `[0, 1]` easing so Blur never goes negative and Opacity never clips past `0–100%`.
