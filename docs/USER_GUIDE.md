# TypeDeck v1.2.0 — Complete User & Control Reference Guide

*by khallure studios*

**TypeDeck** is an Adobe After Effects **CEP 12 HTML5 Extension** that lets you preview animations at 60fps, shape easing curves with a live Speed Graph, apply expression-driven typography/UI motion in one click, and non-destructively re-time or restyle layers without keyframes.

---

## 1. Installation & Setup

### Windows (One-Click User Install)
1. Clone or download `https://github.com/khallure/TypeDeck-AE`.
2. Double-click [`scripts/install-windows.bat`](../scripts/install-windows.bat) (or run `powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\install-windows.ps1 -Scope User`).
   - Copies `extension/` to `%APPDATA%\Adobe\CEP\extensions\com.khallure.typedeck` (no Administrator prompt needed).
   - Enables `PlayerDebugMode = "1"` under `HKCU:\Software\Adobe\CSXS.9` through `CSXS.13` so After Effects loads unsigned local CEP panels automatically.
3. Restart Adobe After Effects once and open **Window > Extensions > TypeDeck**.

### macOS
```bash
chmod +x scripts/install-mac.sh
./scripts/install-mac.sh
```
Restart After Effects once and open **Window > Extensions > TypeDeck**.

### Developer Live-Link Mode (Auto-Sync with Local Git Clone)
If you develop or pull updates frequently via Git:
- **Windows:** `powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\install-windows.ps1 -Link` (creates an NTFS Directory Junction; no Admin needed).
- **macOS:** `./scripts/install-mac.sh --link` (creates a Symlink).

### Migrating from Legacy `TypeDeck.jsx` (v1.0 / v1.1)
- Legacy single-file versions opened via **Window > TypeDeck.jsx**.
- Starting with **v1.2.0**, open **Window > Extensions > TypeDeck** instead.
- If migrating another workstation (`PC B`), run `git pull`, execute `install-windows.bat` (or `install-mac.sh`) once, and restart After Effects once. Future updates can be installed directly inside **Tools > Updates** with instant panel reload.

---

## 2. Panel Layout Overview

From top to bottom, TypeDeck is organized into 6 clean areas:

1. **Header Bar:** Displays `TypeDeck by khallure studios` and the clickable version pill (`v1.2.0`) which jumps to the Updater tab when clicked.
2. **Live 60fps Preview Stage + Playback Bar:** Previews `"Rakha Ganteng"` in **Poppins** font using the exact same easing, stagger, direction, blur, glow, 3D flip, Alpha Matte mask, and loop math used in After Effects.
3. **Navigation Tabs:** `Apple` | `IN / OUT` | `LOOP` | `Tools`.
4. **Active Tab Controls:**
   - **Preset List & Description:** Click any preset to preview it immediately at 60fps.
   - **Live SVG Speed Graph + Ease & Motion Sliders** *(Apple & IN / OUT)* or **Loop Controls** *(LOOP)*.
   - **Unit & Order Selectors (`By` / `Dir`)** + **Layer Sync (`Read Layer` / `Update Selected`)** + **Apply Buttons**.
5. **Pinned Reset Animation Bar *(Always Visible at the Front)*:** Always accessible outside tabs with `Auto-Reset ALL on Apply` and one-click `Reset IN`, `Reset LOOP`, `Reset OUT`, and `Reset ALL`.
6. **Status Footer:** Color-coded indicator (`grey` = idle, `green` = success, `amber` = notice/warning, `red` = error) showing exact operation results without modal popups blocking your workflow.

---

## 3. Complete Button, Slider & Control Reference

### A. Header Controls

| Element | What It Does |
| :--- | :--- |
| **`TypeDeck`** / **`by khallure studios`** | Panel title and studio watermark. |
| **Version Pill (`v1.2.0`)** | Shows current installed version. Clicking switches straight to **Tools > Updates**. A blue dot appears automatically whenever a newer release is detected on GitHub. |

---

### B. Preview Stage & Playback Bar

| Control | Function |
| :--- | :--- |
| **Mode Badge (`APPLE IN`, `IN/OUT OUT`, `LOOP`)** | Shows which tab and entrance/exit direction is currently previewing. |
| **Preset Name Label** | Displays the name of the preset currently playing in the viewer. |
| **Matte Baseline Line** *(on Masked Baseline Reveal)* | Shows the active dynamic Alpha Matte clipping edge (`[TD-MATTE]`) so you can inspect the upward cut cleanly before applying. |
| **`Play` / `Pause`** | Loops the live 60fps preview continuously until paused (`Pause`). Changing a preset or slider automatically previews a quick cycle so you immediately see the change. |
| **`IN`** / **`OUT`** | Switches the preview viewer between the entrance (`IN`) and exit (`OUT`) motion of the selected preset and plays a sample cycle. *(Disabled when viewing `LOOP` presets.)* |
| **Timeline Scrubber Slider** | Drag left or right to scrub the animation frame-by-frame (`0%` to `100%`) synced with the white playhead dot on the Speed Graph. |
| **Time Readout (`0.80s`)** | Current preview timestamp relative to `Dur (s)` (or `2.40s` cycle preview for `LOOP` presets). |

---

### C. Ease Dropdown & Live Speed Graph (`Apple` & `IN / OUT` Tabs)

- **Solid Blue Curve (`— Speed`):** Velocity graph — higher peak means faster acceleration at that moment; sloping down to the right means smooth deceleration. Matches After Effects' Speed Graph concept.
- **Dashed Gold Curve (`-- Curve`):** Value progression (`0%` to `100%`) showing cumulative settle over time (dips slightly above `100%` for `Apple Spring`, `Overshoot`, or `Elastic Pop`).
- **Vertical Playhead & White Dot:** Moves across the graph at 60fps in lockstep with the `"Rakha Ganteng"` preview above.

| Ease Curve Option | Motion Character & Best Use |
| :--- | :--- |
| **`Apple Decel (25/100)`** | Explosive launch fading into a long, weightless Apple Keynote settle (`cubic-bezier(0.25, 0, 0, 1)`). Ideal for hero headlines and focus pulls. |
| **`Apple Whip (85/85)`** | Dramatic high-contrast center velocity spike (`cubic-bezier(0.85, 0, 0.15, 1)`). Built for fast horizontal slides and slick whip transitions. |
| **`Apple UI (40/80)`** | Balanced, crisp UI glide (`cubic-bezier(0.40, 0, 0.20, 1)`). Ideal for subtle titles, lower-thirds, captions, and Creatoroly pop motion. |
| **`Apple Spring`** | Calibrated tactile physical spring (`zeta ~ 0.72`). Adds lively organic bounce without feeling cartoonish. |
| **`Apple Expo Out`** | Sharp exponential arrival with fast initial snap (`1 - 2^(-10t)`). |
| **`Smooth Cubic`** | Gentle cubic ease-out (`1 - (1 - t)^3`) for everyday fades and slides. |
| **`Silky In-Out`** | Symmetric smooth start and smooth stop. |
| **`Overshoot (Back)`** | Punches past `100%` target before pulling back into place. Great for scale pops. |
| **`Elastic Pop`** | Multi-oscillation elastic bounce settle; works well with higher vertical drops and tilts. |
| **`Linear`** | Uniform constant speed (`0` easing). Ideal for `Typewriter Crisp` and `Decode / Scramble Matrix`. |

---

### D. Motion Sliders (`Apple` & `IN / OUT` Tabs)

| Slider | Range | Default | Function |
| :--- | :--- | :--- | :--- |
| **`Tension (%)`** | `25%` – `150%` | `100%` | Reshapes the selected `Ease` curve pull. Higher (`120%–150%`) makes velocity peaks sharper and snappier; lower (`25%–75%`) softens curves. |
| **`Dur (s)`** | `0.10s` – `2.50s` *(input up to `10s`)* | Varies (`0.28s–1.10s`) | Total duration of the animation from first unit start to final unit settle. Smaller = faster; larger = slower. *(Supports `.` and `,` decimal input.)* |
| **`Stagger (%)`** | `0%` – `95%` | Varies (`18%–92%`) | Sequential delay overlap across characters/words/lines. `0%` moves everything at once; `45%–60%` gives a silky wave cascade; `90%+` plays almost one-by-one. |
| **`Power (%)`** | `0%` – `200%` | `100%` | Master intensity multiplier for offset distance (`px`/`py`), scale depth, blur radius, tilt rotation, tracking spread, and Portal Glow. |

---

### E. Unit, Order & Layer Sync Controls (`Apple` & `IN / OUT` Tabs)

| Control | Options / Action |
| :--- | :--- |
| **`By` (Text Unit)** | **`Auto (Smart)`** automatically chooses `Characters`, `Words`, or `Lines` based on the selected text length and preset style (`unitHint`). Or override manually: `Chars (excl. spaces)`, `Chars (all)`, `Words`, `Lines`. *(Ignored on Non-Text layers.)* |
| **`Dir` (Stagger Direction)** | Playback order across units: **`Forward`** (left-to-right), **`Reverse`** (right-to-left), **`Center Out`**, **`Edges In`**, **`Random`** (controlled by `TD IN/OUT - Random Seed`), or **`All Together`**. |
| **`Auto-defaults`** *(Checkbox)* | Checked by default. Clicking a preset loads that preset's calibrated `Ease`, `Tension`, `Dur`, `Stagger`, and `Dir`. Uncheck it when auditioning multiple presets using your own fixed timing/ease settings. |
| **`Read Layer`** *(Button)* | Inspects the first selected layer in the After Effects Timeline and pulls its active `TD IN` (or `TD OUT` / `TD LOOP`) Effect Controls back into TypeDeck's sliders, dropdowns, Speed Graph, and preview. |
| **`Update Selected`** *(Button)* | Pushes your current panel values (`Ease`, `Tension`, `Dur`, `Stagger`, `Dir`, `Power`) **directly to the selected layer(s) in After Effects** without wiping or re-applying animators/stacking slots. |

---

### F. Apply Buttons

- **`Apply IN`**: Injects the entrance animation starting at layer `inPoint` (or at an `IN` layer marker if present).
  - *Smart behavior for Apple Preset #10 (`Apple Ambient Sheen [LOOP]`):* Transform buttons merge into a single **`Apply LOOP`** button.
- **`Apply OUT`**: Injects the exit animation finishing at layer `outPoint` (or starting at an `OUT` layer marker if present).
- **`IN + OUT`**: Applies matching entrance (`IN`) and exit (`OUT`) animations to the selected layer(s) in one undo step.
- **Text vs. Non-Text Support:**
  - **Text Layers:** Uses multi-phase `Expressible Selector` animators (`[TD-IN] Motion`, `Opacity`, `Optical`), native `ADBE Glo2` glow (`Portal Luminous Reveal`), `Per-Character 3D` (`3D Flip Cascade`), and dynamic Alpha Matte (`Masked Baseline Reveal`).
  - **Non-Text Layers (Shapes, Precomps, PNGs, Solids, Footage):** Automatically uses non-destructive `ADBE Transform Group` expressions plus `ADBE Gaussian Blur 2` / `ADBE Glo2` / Alpha Matte fallbacks.

---

### G. `LOOP` Tab Controls

| Control | Function |
| :--- | :--- |
| **`Seamless Sync to Comp Duration`** | Locks total loop length cleanly to `thisComp.duration` so frame `0` matches the end of the composition with zero seam jump. |
| **`By` / `Dir`** | Controls unit granularity (`Characters`/`Words`/`Lines`) and wave propagation direction (`Forward`, `Reverse`, `Center Out`, `Edges In`, `Random`, `All Together`). |
| **`Cycles`** (`1x` – `16x`) | Number of complete motion oscillations across the loop duration. |
| **`Power`** (`0%` – `200%`) | Overall loop height, tilt, squash, and shimmer intensity multiplier. |
| **`Spread`** (`0.00` – `1.50`) | Phase delay between adjacent characters/words (`0.00` = all bounce in unison; `0.45–0.65` = rolling wave). |
| **`Read Layer` / `Update Selected`** | Syncs `TD LOOP` controls back from or out to selected timeline layer(s) live. |
| **`Apply LOOP`** | Applies the selected seamless expression loop (`[TD-LOOP]`) to selected Text or Non-Text layer(s). |

---

### H. Pinned Front Reset Bar *(Always Visible Above Status)*

| Control | What It Does |
| :--- | :--- |
| **`Auto-Reset ALL on Apply`** *(Default ON)* | Automatically clears previous `[TD-IN]`, `[TD-LOOP]`, `[TD-OUT]` animators, leftover `[TD-MATTE]` track matte layers, and `Per-Character 3D` before applying a new preset. **Uncheck** only when you intentionally want to combine different presets (e.g., Apple IN + LOOP + OUT). |
| **`Reset IN`** | Removes only the `IN` slot animators and `TD IN - ...` controls; also cleans unused `[TD-MATTE]` / `perCharacter3D` if no `OUT` slot needs them. |
| **`Reset LOOP`** | Removes only the `LOOP` slot animators and `TD LOOP - ...` controls while leaving `IN` / `OUT` intact. |
| **`Reset OUT`** | Removes only the `OUT` slot animators and `TD OUT - ...` controls; also cleans unused `[TD-MATTE]` / `perCharacter3D` if no `IN` slot needs them. |
| **`Reset ALL`** | Complete cleanup: removes ALL TypeDeck `IN`/`LOOP`/`OUT` animators, Effect Controls, `[TD-MATTE]` track matte layers, resets `perCharacter3D = false`, and clears TypeDeck transform expressions cleanly. |

---

### I. `Tools` Tab & GitHub Auto-Updater

| Button / Option | Function |
| :--- | :--- |
| **`Center Anchor Point`** | Moves each selected layer's anchor point to the exact geometric center of `sourceRectAtTime()` while offsetting position so the layer stays visually frozen in place. |
| **`Toggle Motion Blur`** | Turns Composition Motion Blur ON and toggles each selected layer's Motion Blur switch. |
| **`Split Text -> Lines`** | Duplicates multi-line text into individual line-by-line Text Layers accurately positioned at their original coordinates and disables the source layer. |
| **`Split Text -> Words`** | Measures each word's horizontal bounding box via `sourceRectAtTime()` and splits text into independent per-word Text Layers at exact visual coordinates. |
| **`Toggle Auto Matte`** | Creates (or removes) a shape layer (`[TD-MATTE] <Layer>`) parented above the layer whose size/position auto-follow `sourceRectAtTime()` + `TD Matte Padding`, linked via Alpha Track Matte. |
| **`Add IN / OUT Markers`** | Drops `IN` and `OUT` markers onto selected layers. Drag a marker left/right to shift when the animation triggers; **`Alt+drag` (split-drag) a marker's duration** (`> 0.05s`) to override `Duration (s)` directly on the Timeline! |
| **`Auto-check for updates on launch (24h)`** | Silently checks `version.json` on GitHub at most once every 24 hours when the panel opens. |
| **`Check Update`** | Immediately queries GitHub `khallure/TypeDeck-AE` for new releases and displays the changelog if an update exists. |
| **`Update Now`** | Downloads validated extension files (`CSXS/`, `client/`, `host/`), backs up existing files to `.bak`, re-evaluates `typedeck_host.jsx`, and automatically reloads the panel in place. |

---

## 4. Practical Workflows & Quick Troubleshooting

### Re-Timing or Changing Ease After Applying
1. Option A (**Inside TypeDeck Panel**): Select the animated layer in the Timeline -> click **`Read Layer`** -> tweak **`Dur (s)`**, **`Ease`**, **`Tension`**, **`Stagger`**, **`Dir`**, or **`Power`** -> click **`Update Selected`**.
2. Option B (**Inside Effect Controls `F3`**): Twirl open `TD IN - ...` or `TD OUT - ...` directly on the layer and adjust sliders, `Ease Curve`, `Direction`, or `Accent Color` at any time.
3. Option C (**Timeline Markers**): Click **`Tools > Add IN / OUT Markers`**, drag markers to re-position start times, or `Alt+drag` marker duration handles to control speed visually against music beats.

### Layering `IN + LOOP + OUT` Together
1. Apply your entrance preset with `Apply IN` (or `IN + OUT`).
2. **Uncheck `Auto-Reset ALL on Apply`** in the bottom Reset bar.
3. Switch to the `LOOP` tab (or another preset for `Apply OUT`) and apply — all active slots work harmoniously together without overwriting each other.

### Customizing Glow / Accent Color
- After applying **`Portal Luminous Reveal`** or **`Creatoroly Tint Pop`**, select the layer -> open **Effect Controls (`F3`)** -> change **`TD IN - Accent Color`** (and **`TD OUT - Accent Color`**).

### Panel Does Not Appear Under `Window > Extensions`
- Re-run [`scripts/install-windows.bat`](../scripts/install-windows.bat) (Windows) or `./scripts/install-mac.sh` (macOS) to register `PlayerDebugMode = 1`, then **completely quit and restart After Effects** (CEP scans extension manifests only at AE startup).
