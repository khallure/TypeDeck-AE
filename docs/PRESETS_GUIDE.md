# TypeDeck Preset & Effect Controls Guide

## Tabs Overview

### 1. Apple (7 Presets)
1. **Keynote Blur & Focus** — Blur (`20px`) + expanded tracking (`+22`) + subtle scale settle (`106%`) + opacity fade.
2. **Apple Spring Rise** — Vertical rise (`+42px`) + subtle blur (`8px`) using calibrated Apple spring physics.
3. **Masked Line Slide (Auto Matte)** — Slides lines smoothly out of a dynamic `sourceRectAtTime()` Alpha Matte shape box.
4. **Pro Product Slam** — Fast word-level scale-down (`148% -> 100%`) with heavy optical blur (`22px`).
5. **Center Split Reveal** — Symmetric center-out tracking contraction + scale settle (`92% -> 100%`) + blur.
6. **Don't Blink Kinetic Pop** — Ultra-snappy `0.30s` rhythmic pop designed for fast music cuts.
7. **Keynote Subtle Drift [LOOP]** — Gentle continuous ambient breathing (writes to the `[TD-LOOP]` slot).

### 2. IN / OUT (8 Presets)
8. **Slide Up & Fade** — Clean upward glide with smooth cubic ease.
9. **Overshoot Pop** — Scale `0% -> 100%` with back overshoot bounce + subtle lift.
10. **Elastic Drop & Tilt** — Drop from above (`-70px`) with alternating elastic rotation tilt.
11. **Tracking Expand & Blur** — Cinematic wide tracking pull-in with Gaussian blur focus.
12. **3D Flip Cascade** — Enables `Per-Character 3D` and flips characters around X-axis (`-95 deg`).
13. **Decode / Scramble Matrix** — Random character offset scramble locking cleanly into final text.
14. **Typewriter Crisp** — Zero-fade sharp character-by-character typing (includes spaces).
15. **Scale & Skew Whip** — High-velocity horizontal whip with italic skew and blur.

### 3. LOOP (6 Seamless Presets)
16. **Golden Wave Float** — Smooth sinusoidal Y wave + slope-surfing rotation + subtle squash.
17. **Bouncy Squash & Stretch** — Baseline-anchored elastic hop with volume-preserving squash & rest beat.
18. **Rhythm Pulse** — Alternating rhythmic pulse per word/unit for maximum readability.
19. **Luxury Shimmer & Breath** — Slow line breathing paired with a sweeping `Fill Brightness` highlight.
20. **Retro Rubber Sway** — Skew + rotation + 90°-shifted orbital bob.
21. **Organic Wiggle Drift** — Multi-harmonic (`1x`, `2x`, `3x`) organic jitter that loops seamlessly.

---

## Effect Controls Reference

- **IN / OUT Controls (`TD IN - ...` / `TD OUT - ...`)**
  - `Duration (s)`: Total duration of the animation from first to last unit.
  - `Stagger (%)`: Overlap spread (`0%` = all together, `95%` = highly sequential).
  - `Direction`: `1=Forward`, `2=Reverse`, `3=Center Out`, `4=Edges In`, `5=Random`, `6=All Together`.
  - `Ease Mode`: `1=Apple Spring`, `2=Apple Expo`, `3=Cubic`, `4=In-Out`, `5=Overshoot`, `6=Elastic`, `7=Linear`.
  - `Power (%)`: Live intensity multiplier for movement, scale, blur, and rotation (`100%` default).
  - `Random Seed`: Changes shuffle order when `Direction = 5 (Random)`.
- **LOOP Controls (`TD LOOP - ...`)**
  - `Sync to Comp`: Keeps loop exact across `thisComp.duration` using integer cycles.
  - `Cycles per Loop`: Number of full cycles inside comp duration (or manual cycle duration).
  - `Power (%)` / `Height / Move` / `Tilt / Twist` / `Scale / Squash`: Direct amplitude tuning.
  - `Wave Spread`: Phase spread across units (`0` = all move in unison).
  - `Phase Offset`: Degrees (`0–360`) to offset timing between separate layers (e.g., Fill vs Shadow).
  - `Pulse Width`: Active pulse fraction (`0.05–0.95`) for presets #17, #18, and #19.

---

## Layer Marker Retiming

1. Select animated layers and click **Tools > Add IN / OUT Markers** (or add manual markers named `IN` / `OUT`).
2. Drag the `IN` marker anywhere on the layer bar to delay or shift the intro.
3. Drag the `OUT` marker to trigger the outro earlier or on a beat hit.
