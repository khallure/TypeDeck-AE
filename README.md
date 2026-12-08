# TypeDeck — Kinetic, Apple-Style & Loop Preset Deck for After Effects

*by khallure studios*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
![After Effects](https://img.shields.io/badge/Adobe%20After%20Effects-2021%E2%80%932026%2B-9999FF)
![Architecture](https://img.shields.io/badge/Architecture-CEP%2012%20HTML5%20Extension-brightgreen)

**TypeDeck** is a modern **CEP HTML5 Extension** panel for Adobe After Effects inspired by **Mister Horse Animation Composer**, **Apple keynote/commercial kinetic typography**, **Creatoroly / TryDemotion UI motion**, and expression-driven text rigs.

Apply **Auto-Reset** or **stackable IN + LOOP + OUT** animations to any text layer—from a 2-letter badge to a multi-line paragraph—or any Precomp/PNG/Shape layer in one click, with zero keyframes, true 60fps HTML5/CSS3 live previewing, and live Effect Controls.

---

## Key Features (v1.2.0)

- **True 60fps HTML5 Live Preview (`Rakha Ganteng` in Poppins):** Smooth GPU-accelerated preview directly inside the panel—rendering crisp **Poppins** glyphs with zero overlap alongside genuine CSS blur, Portal Glow shadows, Alpha Matte baseline masking, horizontal/vertical sweeps, 3D flips, scramble decode, and seamless loops.
- **Crisp SVG Ease Speed-Graph:** Visualizes velocity profile `v(t)` in solid blue alongside the eased curve `e(t)` in dashed gold with a 60fps synced playhead dot—updating live as you switch Ease modes or drag `Tension (%)`.
- **Pinned Front Reset Animation Bar + Auto-Reset ALL:** Keep **Reset IN**, **Reset LOOP**, **Reset OUT**, and **Reset ALL** always accessible at the bottom of the panel (outside tabs). **`Auto-Reset ALL on Apply`** (enabled by default) automatically clears prior IN/LOOP/OUT animators, `[TD-MATTE]` boxes, and `Per-Character 3D` state before applying a new preset—or uncheck it anytime to intentionally layer `IN + LOOP + OUT`.
- **24 Studio-Calibrated Presets Across 3 Tabs:**
  - **Apple (10 presets):** *Keynote Optical Focus*, *Portal Luminous Reveal*, *Creatoroly Tint Pop*, *Apple Whip Slide*, *Masked Baseline Reveal*, *Apple Spring Rise*, *Liquid Glass Float*, *Pro Keynote Impact*, *Kinetic Cut Pop*, and *Apple Ambient Sheen [LOOP]*.
  - **IN / OUT (8 presets):** *Slide Up & Fade*, *Overshoot Pop*, *Elastic Drop & Tilt*, *Tracking Expand & Blur*, *3D Flip Cascade*, *Decode / Scramble Matrix*, *Typewriter Crisp*, and *Scale & Skew Whip*.
  - **LOOP (6 seamless presets):** *Golden Wave Float*, *Bouncy Squash & Stretch*, *Rhythm Pulse*, *Luxury Shimmer & Breath*, *Retro Rubber Sway*, and *Organic Wiggle Drift*.
- **10-Curve Cubic-Bezier & Spring Easing Engine + Tension:** Includes `Apple Decel (25/100)`, `Apple Whip (85/85)`, `Apple UI (40/80)`, `Apple Spring`, `Apple Expo Out`, `Smooth Cubic`, `Silky In-Out`, `Overshoot (Back)`, `Elastic Pop`, and `Linear` — all tunable via `Tension (%)`.
- **Slider-Driven UI & Post-Apply Layer Sync:** Adjust settings with responsive sliders, then re-adjust already-applied layers directly in **Effect Controls (`F3`)** or via **`Read Layer` / `Update Selected`** right inside TypeDeck.
- **1-Click Node.js GitHub Auto-Updater (Instant Reload):** Check and install new updates from `khallure/TypeDeck-AE` inside **Tools > Updates** (or via optional 24-hour startup check). After downloading validated extension files with `.bak` backups, the panel reloads both ExtendScript and HTML UI in place—no manual AE reinstall needed.

---

## Installation (Windows & macOS)

### Windows (1-Click)
1. Clone or download this repository.
2. Double-click [`scripts/install-windows.bat`](scripts/install-windows.bat) (or run [`scripts/install-windows.ps1`](scripts/install-windows.ps1) in PowerShell). This automatically copies `extension/` to `%APPDATA%\Adobe\CEP\extensions\com.khallure.typedeck` (no Admin required) and enables `PlayerDebugMode = 1` for CSXS.9–CSXS.13.
3. Restart Adobe After Effects once and open **Window > Extensions > TypeDeck**.

### macOS
```bash
chmod +x scripts/install-mac.sh
./scripts/install-mac.sh
```
Restart After Effects once and open **Window > Extensions > TypeDeck**.

### Developer Live-Link Mode
Link your local Git clone directly to After Effects (NTFS Junction on Windows without Admin / Symlink on macOS) so `git pull` or local edits reflect immediately on panel reload:
- **Windows:** `powershell -ExecutionPolicy Bypass -File .\scripts\install-windows.ps1 -Link`
- **macOS:** `./scripts/install-mac.sh --link`

---

## 1-Click In-Panel Auto-Update

1. Keep TypeDeck installed in **User Scope** (the default for `install-windows.bat` and `install-mac.sh`) so it can update files cleanly without Admin prompts.
2. Open **Tools > Updates** and click **Check Update** (or keep **Auto-check for updates on launch (24h)** enabled).
3. When a release is available, click **Update Now** — TypeDeck downloads the verified extension files from `khallure/TypeDeck-AE`, creates `.bak` backups, reloads `typedeck_host.jsx`, and refreshes the panel automatically.

---

## Panel Controls & Buttons Quick Reference

| Area | Control / Button | Function |
| :--- | :--- | :--- |
| **Preview Bar** | **`Play` / `IN` / `OUT` / Scrubber** | Live 60fps `"Rakha Ganteng"` preview in Poppins; inspect entrance, exit, loop, blur, glow, 3D, or Alpha Matte clipping frame-by-frame. |
| **Curve & Motion** | **`Ease` + `Tension (%)`** | Selects from 10 Speed-Graph curves (`Apple Decel 25/100`, `Apple Whip 85/85`, `Apple UI 40/80`, `Apple Spring`, etc.) and tunes curve sharpness (`25%..150%`). |
| **Timing & Spread** | **`Dur (s)` / `Stagger (%)` / `Power (%)`** | Sets animation length, sequential delay overlap across units, and offset/blur/scale/glow multiplier. |
| **Granularity** | **`By` / `Dir`** | Chooses unit scope (`Auto (Smart)`, `Chars`, `Words`, `Lines`) and stagger order (`Forward`, `Reverse`, `Center Out`, `Edges In`, `Random`, `All Together`). |
| **Layer Sync** | **`Read Layer` / `Update Selected`** | Pulls existing Effect Controls from a Timeline layer into the panel, or pushes slider edits live back onto selected layers without re-applying. |
| **Apply Actions** | **`Apply IN` / `Apply OUT` / `IN + OUT` / `Apply LOOP`** | Applies expression-driven animations cleanly at `inPoint`, `outPoint`, both, or comp-synced seamless loops (Text & Non-Text layers). |
| **Pinned Reset Bar** | **`Auto-Reset ALL on Apply` + `Reset IN/LOOP/OUT/ALL`** | Always visible on front. Auto-cleans prior slots, `[TD-MATTE]` layers, and `Per-Character 3D` when checked (uncheck to stack `IN + LOOP + OUT`). |
| **Tools Tab** | **Utilities & Updater** | Anchor centering, motion blur toggle, Split Lines/Words, Auto Matte toggle, duration-aware IN/OUT markers, and 1-click GitHub `Update Now`. |

See the **[Complete User & Control Guide](docs/USER_GUIDE.md)** for full details and workflows.

---

## Documentation & Verification

- [Complete User & Button Guide](docs/USER_GUIDE.md)
- [Research & Motion Architecture](docs/RESEARCH_AND_MOTION.md)
- [Presets & Effect Controls Guide](docs/PRESETS_GUIDE.md)
- Run automated tests (requires Node.js):
  ```bash
  node tests/verify_typedeck.mjs
  ```

## License

MIT License — see [LICENSE](LICENSE).
