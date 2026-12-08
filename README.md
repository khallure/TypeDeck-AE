# TypeDeck — Kinetic, Apple-Style & Loop Preset Deck for After Effects

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
![After Effects](https://img.shields.io/badge/Adobe%20After%20Effects-CC%202019%E2%80%932026%2B-9999FF)
![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero%20(Pure%20ExtendScript)-brightgreen)

**TypeDeck** is a lightweight, dockable ScriptUI panel for Adobe After Effects inspired by **Mister Horse Animation Composer**, **Apple keynote/commercial kinetic typography**, and expression-driven text rigs.

Apply **stackable IN + LOOP + OUT** animations to any text layer—from a 2-letter badge to a multi-line paragraph—or any Precomp/PNG/Shape layer in one click, with zero keyframes and 100% live Effect Controls.

---

## Key Features

- **21 Built-in Presets Across 3 Tabs:**
  - **Apple (7 presets):** *Keynote Blur & Focus*, *Apple Spring Rise*, *Masked Line Slide (Auto Matte)*, *Pro Product Slam*, *Center Split Reveal*, *Don't Blink Kinetic Pop*, and *Keynote Subtle Drift [LOOP]*.
  - **IN / OUT (8 presets):** *Slide Up & Fade*, *Overshoot Pop*, *Elastic Drop & Tilt*, *Tracking Expand & Blur*, *3D Flip Cascade*, *Decode / Scramble Matrix*, *Typewriter Crisp*, and *Scale & Skew Whip*.
  - **LOOP (6 seamless presets):** *Golden Wave Float*, *Bouncy Squash & Stretch*, *Rhythm Pulse*, *Luxury Shimmer & Breath*, *Retro Rubber Sway*, and *Organic Wiggle Drift*.
- **Stackable 3-Slot Engine (`[TD-IN]`, `[TD-LOOP]`, `[TD-OUT]`):** Mix and match any IN, LOOP, and OUT preset on the same layer without overwriting each other.
- **Universal Text-Length Adaptivity:** `Auto (Smart)` detects characters, words, and lines so staggers always complete within `Duration (s)` and wave loops never collapse on long copy.
- **Calibrated Easing Curves:** Built-in analytical `Apple Spring` (`k=115, c=15.35, m=1`), `Apple Expo Out`, `Smooth Cubic`, `Silky In-Out`, `Overshoot (Back)`, `Elastic Pop`, and `Linear`.
- **Marker Retiming:** Drop `IN` and `OUT` layer markers via the `Tools` tab and drag them to snap transitions to music beats.
- **Tools Tab Utilities:** `Center Anchor Point`, `Split Text -> Lines`, `Split Text -> Words`, `Add / Remove Auto Matte`, `Add IN / OUT Markers`, `Toggle Motion Blur`, and granular `Reset IN / LOOP / OUT / ALL`.
- **1-Click In-Panel GitHub Auto-Updater (v1.1.0):** Check and install new versions from `khallure/TypeDeck-AE` directly inside **Tools > Updates** (with optional 24-hour startup check & automatic `.bak` backup) — no manual uninstall/reinstall needed!
- **Dual Expression Engine Safe:** Pure ES3 ExtendScript & expressions compatible with both AE's JavaScript and Legacy ExtendScript engines.

---

## Installation (Windows & macOS)

### Windows (1-Click)
1. Clone or download this repository.
2. Double-click [`scripts/install-windows.bat`](scripts/install-windows.bat) (or run [`scripts/install-windows.ps1`](scripts/install-windows.ps1) in PowerShell).
3. Restart Adobe After Effects and open **Window > TypeDeck.jsx**.

### macOS
```bash
chmod +x scripts/install-mac.sh
./scripts/install-mac.sh
```
Restart After Effects and open **Window > TypeDeck.jsx**.

### Manual / Quick Run (Any OS)
- **Run once:** `File > Scripts > Run Script File...` -> select `TypeDeck.jsx`.
- **Dockable install:** Copy `TypeDeck.jsx` to your After Effects `Scripts/ScriptUI Panels/` folder and restart AE.

### Developer Live-Link Mode
Link your local Git clone directly to After Effects so `git pull` or local edits apply immediately without re-running the installer:
- **Windows:** `powershell -ExecutionPolicy Bypass -File .\scripts\install-windows.ps1 -Link`
- **macOS:** `./scripts/install-mac.sh --link`

---

## 1-Click In-Panel Auto-Update

1. In After Effects, enable once: **Edit > Preferences > Scripting & Expressions > Allow Scripts to Write Files and Access Network**.
2. Keep TypeDeck installed in **User Scope** (the default for `install-windows.bat` and `install-mac.sh`) so it can overwrite itself without Admin prompts.
3. Open **Tools > Updates** and click **Check Update** (or leave **Auto-check (1x / 24h)** enabled). When a new release is available, click **Update Now**, then reopen **Window > TypeDeck.jsx**.

**Publishing a future release:**
Update `SCRIPT_VERSION` in `TypeDeck.jsx` + `version` & `changelog` in `version.json`, then commit and push to `main`. Every machine running TypeDeck can upgrade with 1 click.

---

## Panduan Cepat (Bahasa Indonesia)

1. Install lewat `scripts/install-windows.bat` (Windows) atau `scripts/install-mac.sh` (macOS), lalu buka di After Effects lewat **Window > TypeDeck.jsx**.
2. Select 1 atau beberapa layer di Timeline (teks panjang, teks pendek, atau Precomp/PNG).
3. Pilih tab **Apple**, **IN / OUT**, atau **LOOP**, pilih preset, lalu klik **Apply IN**, **Apply OUT**, **IN + OUT**, atau **Apply LOOP**.
4. Sesuaikan kecepatan, arah, easing, dan intensitas kapan saja lewat panel **Effect Controls (`F3`)** tanpa perlu ulang keyframe.
5. Gunakan tab **Tools** untuk `Split Text -> Lines/Words`, `Center Anchor Point`, `Auto Matte`, pasang `IN / OUT Markers`, atau klik **Check Update / Update Now** di bagian **Updates** untuk upgrade otomatis dari GitHub (pastikan izin *Allow Scripts to Write Files and Access Network* aktif di Preferences AE).

---

## Documentation & Verification

- [Research & Motion Architecture](docs/RESEARCH_AND_MOTION.md)
- [Presets & Effect Controls Guide](docs/PRESETS_GUIDE.md)
- Run automated tests (requires Node.js):
  ```bash
  node tests/verify_typedeck.mjs
  ```

## License

MIT License — see [LICENSE](LICENSE).
