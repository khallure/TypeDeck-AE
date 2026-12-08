# Research & Motion Architecture

TypeDeck combines CEP 12 HTML5 panel ergonomics with calibrated Apple / Creatoroly / TryDemotion commercial motion curves and expression-driven After Effects text & transform rigs.

## 1. Hybrid CEP 12 + ExtendScript Architecture

- **Frontend Panel (`extension/client/`):** Runs inside Chromium/CEF (`--enable-nodejs`, `--mixed-context`), delivering smooth 60fps `requestAnimationFrame` animated typography previewing (`"Rakha Ganteng"` in Poppins with genuine CSS Gaussian blur, glow shadows, 3D X-flips, and baseline Alpha Matte clipping), crisp SVG Speed Graph rendering, hover tooltips, pinned Reset controls, and atomic Node.js HTTPS GitHub auto-updating.
- **Headless Host Engine (`extension/host/typedeck_host.jsx`):** Strict ES3 ExtendScript exposed via `$.global.__TD_HOST` so all preset injection, marker timing, dropdown controls, Auto Matte cleanup, and `Read Layer` / `Update Selected` sync run directly inside After Effects' native project undo stack (`app.beginUndoGroup`).

## 2. Motion Research & Calibration

- **Mhd Labs / Creatoroly Speed-Graph Curves (`25/100` & `85/85`):**
  - Forensic analysis of Apple-style UI and kinetic typography shows that default `Easy Ease` and pure `1 - 2^(-10t)` curves either feel floaty or snap too abruptly at frame `0`.
  - Both client preview (`extension/client/presets.js`) and AE expressions (`extension/host/typedeck_host.jsx`) evaluate identical analytical `cubic-bezier(x1, y1, x2, y2)` Newton-Raphson + bisection solvers across **10 easing modes**, headlined by:
    - **`Apple Decel (25/100)`** — `cubic-bezier(0.25, 0, 0, 1)`: rapid initial launch peaking early followed by an ultra-long, weightless deceleration settle.
    - **`Apple Whip (85/85)`** — `cubic-bezier(0.85, 0, 0.15, 1)`: sharp center-spike velocity transfer for directional whips and high-contrast transitions.
    - **`Apple UI (40/80)`** — `cubic-bezier(0.40, 0, 0.20, 1)` (TryDemotion Apple UI standard): crisp responsive UI timing across `0.28s–0.48s` micro-beats and `0.65s–0.95s` hero reveals.
- **Calibrated Apple Spring:**
  - Analytical damped spring centered near `damping = 15.35`, `stiffness = 115.0`, `mass = 1` (`wn = 10.7238 rad/s`, `zeta = 0.7157`, `wd = 7.4907 rad/s`) modulated live by **`Ease Tension (%)`** (`25%..150%`).
- **Multi-Phase Timing Separation (`Motion` / `Opacity` / `Optical`):**
  - Splits IN/OUT text animators into three timing phases:
    1. **`Motion` Animator (`lead = 1.0`):** Unclamped easing for authentic spring/overshoot on Position, Scale, Rotation, Skew, and Tracking.
    2. **`Opacity` Animator (`opacityLead = 0.15..0.55`):** Clamped `[0, 1]` fast lead-in so glyphs reach full crisp contrast well before motion finishes settling.
    3. **`Optical` Animator (`blurLead = 0.62..0.85`):** Clamped `[0, 1]` optical focus pull (`Blur`), `Accent Color` tint flash (`Fill Color`), and `Character Offset` scramble.
- **Native Optical Glow & Non-Text Blur:**
  - *Portal Luminous Reveal* pairs a color-animated text fill (`TD IN/OUT - Accent Color`) with native AE `Glow` (`ADBE Glo2`), ramping `Glow Radius` and `Glow Intensity` smoothly to `0` at rest.
  - Non-text layers (UI cards, shapes, PNGs, Precomps) with optical blur presets automatically receive native `Gaussian Blur` (`ADBE Gaussian Blur 2`) synchronized with `Ease Curve`, `Ease Tension (%)`, and `blurLead`.

## 3. Clean Slot Isolation & Non-Destructive Cleanup

- **`Auto-Reset ALL on Apply` (Default ON):** Before applying any preset, cleans previous `[TD-IN]` / `[TD-LOOP]` / `[TD-OUT]` animators, `TD *` effects, `[TD-MATTE]` track matte layers, and resets `perCharacter3D = false`, ensuring zero leftover matte clips or stacked glitches when browsing styles.
- **Selective Slot Stacking (Uncheck Auto-Reset ALL):** Slots tag `[TD-MATTE]` layers with `TD_MATTE_SLOTS:<slot>` and verify remaining `ADBE Text Rotation X` animators so `Reset IN`, `Reset LOOP`, or `Reset OUT` removes matte/3D state only when no active slot still requires it.
