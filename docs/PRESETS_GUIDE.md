# TypeDeck Preset & Effect Controls Guide

## Live 60fps Preview, SVG Speed Graph & Reset Bar

- **Live 60fps HTML5 Preview Stage:** Displays `"Rakha Ganteng"` in **Poppins** (loading local user/system Poppins `.ttf` fonts automatically with system fallback) using the exact same easing, stagger, direction, opacity lead-in, tint, glow, 3D flip, mask clipping, and loop math as After Effects. Use `Play / Pause`, `IN / OUT`, or drag the scrubber to inspect any frame.
- **SVG Ease Speed-Graph:** Displays velocity `v(t)` in solid blue alongside the eased progression `e(t)` in dashed gold, with a live playhead dot synced at 60fps.
- **Pinned Front Reset Animation Bar (`Auto-Reset ALL on Apply`):**
  - Always visible below the active tab: **`Reset IN`**, **`Reset LOOP`**, **`Reset OUT`**, and **`Reset ALL`**.
  - When **`Auto-Reset ALL on Apply`** is checked (default), applying a new preset automatically cleans old `IN`/`LOOP`/`OUT` animators, `[TD-MATTE]` boxes, and `Per-Character 3D` before applying. Uncheck it whenever you want to stack `IN + LOOP + OUT` across separate presets.

---

## Tabs Overview (24 Presets)

### 1. Apple (10 Presets)
1. **Keynote Optical Focus** — Signature Apple focus pull: subtle `94%` Z-depth scale, fast opacity (`38%` lead), `20px` optical blur, and `+16` tracking settle (`Apple Decel 25/100`).
2. **Portal Luminous Reveal** — Creatoroly-style random accent-blue ignition (`Fill Color`) + native AE `Glow` fading cleanly to zero (`Apple Decel 25/100`).
3. **Creatoroly Tint Pop** — Tight word micro-stagger glide with snappy `Apple UI (40/80)` curve & brief accent-color tint flash.
4. **Apple Whip Slide** — High-contrast `85/85` center-spike directional glide (`-65px`) with `-2.5 deg` tilt & velocity blur.
5. **Masked Baseline Reveal** — Razor-sharp line emergence out of a dynamic `sourceRectAtTime()` Alpha Matte box with instant opacity snap (`15%` lead).
6. **Apple Spring Rise** — Restrained vertical rise (`+30px`), `96% -> 100%` scale, subtle `6px` optical blur, and calibrated `Apple Spring` settle.
7. **Liquid Glass Float** — Floating UI & headline reveal: `94%` depth scale, `-2 deg` organic tilt, `+26px` rise & `14px` optical blur (ideal for both Text & UI Cards).
8. **Pro Keynote Impact** — Controlled hardware headline slam (`128% -> 100%`) with fast-clearing `24px` optical blur & tracking tighten.
9. **Kinetic Cut Pop** — Ultra-snappy `0.28s` rhythmic word pop calibrated for fast Apple commercial music cuts.
10. **Apple Ambient Sheen [LOOP]** — Subtle seamless micro-breath (`+5px`, `2.5%` scale) + sweeping `Fill Brightness` light sheen.

### 2. IN / OUT (8 Presets)
11. **Slide Up & Fade** — Clean upward glide with `Smooth Cubic` deceleration and early opacity lead-in.
12. **Overshoot Pop** — Scale `0% -> 100%` punchy pop with calibrated back overshoot and upward lift.
13. **Elastic Drop & Tilt** — Drop from above (`-68px`) with alternating elastic rotation tilt.
14. **Tracking Expand & Blur** — Cinematic wide letter-spacing pull-in (`+35`) paired with Gaussian optical blur (`18px`).
15. **3D Flip Cascade** — Enables `Per-Character 3D` and flips characters cleanly around the X-axis (`-95 deg`).
16. **Decode / Scramble Matrix** — Random glyph offset scramble locking sequentially into the crisp final text.
17. **Typewriter Crisp** — Zero-fade sharp character-by-character typing reveal including spaces.
18. **Scale & Skew Whip** — High-velocity horizontal whip (`-90px`) with italic skew (`22`) and motion blur (`14px`).

### 3. LOOP (6 Seamless Presets)
19. **Golden Wave Float** — Smooth sinusoidal vertical wave + slope-aligned rotation + subtle squash.
20. **Bouncy Squash & Stretch** — Baseline-anchored elastic hop with volume-preserving squash & rest beat.
21. **Rhythm Pulse** — Alternating rhythmic pulse per word or unit for maximum legibility.
22. **Luxury Shimmer & Breath** — Slow warm line breathing paired with a sweeping `Fill Brightness` light shimmer.
23. **Retro Rubber Sway** — Playful orbital sway combining skew, rotation, and 90-deg offset vertical bob.
24. **Organic Wiggle Drift** — Multi-harmonic (`1x`, `2x`, `3x`) organic jitter that loops 100% seamlessly.

---

## Effect Controls & Post-Apply Adjustment

- **IN / OUT Controls (`TD IN - ...` / `TD OUT - ...`)**
  - `Duration (s)`: Total duration of the animation from first to last unit.
  - `Ease Curve` *(Dropdown Menu)*: Select any of the 10 easing curves directly in Effect Controls.
  - `Ease Tension (%)`: Shapes curve sharpness/damping (`25%..150%`, default `100%`).
  - `Stagger (%)`: Overlap spread (`0%` = all together, `95%` = highly sequential).
  - `Direction` *(Dropdown Menu)*: `Forward`, `Reverse`, `Center Out`, `Edges In`, `Random`, `All Together`.
  - `Power (%)`: Live intensity multiplier for motion, blur, glow, and rotation (`100%` default).
  - `Accent Color` *(Color Control, tint/glow presets)*: Customize luminous highlight color anytime.
  - `Random Seed`: Changes shuffle order when `Direction = Random`.
- **Panel Sync (`Read Layer` & `Update Selected`):** Select any TypeDeck-animated layer and click **Read Layer** to pull its parameters into the panel sliders and Speed Graph, tweak as desired, then click **Update Selected** to push live adjustments onto selected layer(s).
- **LOOP Controls (`TD LOOP - ...`):** `Sync to Comp`, `Cycles per Loop`, `Manual Dur (s)`, `Power (%)`, `Height / Move`, `Tilt / Twist`, `Scale / Squash`, `Direction` *(Dropdown)*, `Wave Spread`, `Phase Offset`, `Pulse Width`.
