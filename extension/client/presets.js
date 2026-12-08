/*
 * presets.js (v1.2.0)
 * Shared Preset Catalog, Easing Curve Mathematics, Preview Tokenizer & Updater Validator
 * UMD Module: attaches window.TD_DATA in CEP Chromium and exports via module.exports in Node.js
 */
(function (root, factory) {
    var api = factory();
    if (root && typeof root === "object") {
        root.TD_DATA = api;
    }
    if (typeof window !== "undefined") {
        window.TD_DATA = api;
    }
    if (typeof module === "object" && module && module.exports) {
        module.exports = api;
    }
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : this), function () {
    "use strict";

    var APP_VERSION = "1.2.0";
    var BUNDLE_ID = "com.khallure.typedeck";
    var WATERMARK_TEXT = "by khallure studios";
    var PREVIEW_SAMPLE_TEXT = "Rakha Ganteng";
    var REPO_RAW_BASE = "https://raw.githubusercontent.com/khallure/TypeDeck-AE/main/";
    var EXT_RAW_BASE = REPO_RAW_BASE + "extension/";
    var VERSION_URL = REPO_RAW_BASE + "version.json";

    var DEFAULT_CEP_FILES = [
        "CSXS/manifest.xml",
        "client/index.html",
        "client/style.css",
        "client/presets.js",
        "client/app.js",
        "host/typedeck_host.jsx"
    ];

    var UNIT_OPTIONS = [
        "Auto (Smart)",
        "Chars (excl. spaces)",
        "Chars (all)",
        "Words",
        "Lines"
    ];

    var DIR_OPTIONS = [
        "Forward",
        "Reverse",
        "Center Out",
        "Edges In",
        "Random",
        "All Together"
    ];

    var EASE_OPTIONS = [
        "Apple Decel (25/100)",
        "Apple Whip (85/85)",
        "Apple UI (40/80)",
        "Apple Spring",
        "Apple Expo Out",
        "Smooth Cubic",
        "Silky In-Out",
        "Overshoot (Back)",
        "Elastic Pop",
        "Linear"
    ];

    var APPLE_PRESETS = [
        {
            id: 1,
            name: "Keynote Optical Focus",
            desc: "Signature Apple focus pull: 94% Z-depth scale, fast opacity, optical blur & tracking settle",
            tags: ["BLUR", "FOCUS"],
            slot: "INOUT",
            dur: 0.80,
            stagger: 48,
            ease: 1,
            tension: 100,
            dir: 1,
            unitHint: "auto",
            sc: 94,
            blur: 20,
            track: 16,
            op: 0,
            opacityLead: 0.38,
            blurLead: 0.68
        },
        {
            id: 2,
            name: "Portal Luminous Reveal",
            desc: "Creatoroly-style random accent-blue ignition + native AE Glow fading cleanly to zero",
            tags: ["GLOW", "TINT"],
            slot: "INOUT",
            dur: 0.95,
            stagger: 62,
            ease: 1,
            tension: 100,
            dir: 5,
            unitHint: "char",
            sc: 96,
            blur: 6,
            op: 0,
            opacityLead: 0.55,
            blurLead: 0.85,
            accentColor: [0.16, 0.58, 1.0, 1.0],
            glow: true
        },
        {
            id: 3,
            name: "Creatoroly Tint Pop",
            desc: "Tight word micro-stagger glide with snappy Apple UI curve & brief accent-color tint flash",
            tags: ["TINT", "UI"],
            slot: "INOUT",
            dur: 0.45,
            stagger: 35,
            ease: 3,
            tension: 100,
            dir: 1,
            unitHint: "word",
            py: 24,
            sc: 96,
            op: 0,
            opacityLead: 0.35,
            blurLead: 0.75,
            accentColor: [0.20, 0.62, 1.0, 1.0]
        },
        {
            id: 4,
            name: "Apple Whip Slide",
            desc: "High-contrast 85/85 center-spike directional glide with subtle tilt & velocity blur",
            tags: ["WHIP", "BLUR"],
            slot: "INOUT",
            dur: 0.62,
            stagger: 38,
            ease: 2,
            tension: 100,
            dir: 1,
            unitHint: "word",
            px: -65,
            rot: -2.5,
            sc: 95,
            blur: 16,
            op: 0,
            opacityLead: 0.35,
            blurLead: 0.65
        },
        {
            id: 5,
            name: "Masked Baseline Reveal",
            desc: "Razor-sharp line emergence out of a dynamic Alpha Matte box with instant opacity snap",
            tags: ["MATTE"],
            slot: "INOUT",
            dur: 0.72,
            stagger: 52,
            ease: 1,
            tension: 100,
            dir: 1,
            unitHint: "line",
            pyFontMult: 1.15,
            py: 68,
            op: 0,
            opacityLead: 0.15,
            autoMatte: true
        },
        {
            id: 6,
            name: "Apple Spring Rise",
            desc: "Restrained vertical rise with calibrated Apple tactile spring & subtle optical blur",
            tags: ["SPRING"],
            slot: "INOUT",
            dur: 0.65,
            stagger: 45,
            ease: 4,
            tension: 100,
            dir: 1,
            unitHint: "auto",
            py: 30,
            sc: 96,
            blur: 6,
            op: 0,
            opacityLead: 0.35,
            blurLead: 0.65
        },
        {
            id: 7,
            name: "Liquid Glass Float",
            desc: "Floating UI & headline reveal: 94% depth scale, -2 deg organic tilt & soft optical blur",
            tags: ["BLUR", "UI"],
            slot: "INOUT",
            dur: 0.78,
            stagger: 42,
            ease: 1,
            tension: 100,
            dir: 1,
            unitHint: "word",
            py: 26,
            sc: 94,
            rot: -2,
            blur: 14,
            op: 0,
            opacityLead: 0.40,
            blurLead: 0.68
        },
        {
            id: 8,
            name: "Pro Keynote Impact",
            desc: "Controlled hardware headline slam (128% -> 100%) with fast-clearing optical blur",
            tags: ["IMPACT", "BLUR"],
            slot: "INOUT",
            dur: 0.48,
            stagger: 24,
            ease: 1,
            tension: 110,
            dir: 1,
            unitHint: "word",
            sc: 128,
            blur: 24,
            track: 10,
            op: 0,
            opacityLead: 0.30,
            blurLead: 0.62
        },
        {
            id: 9,
            name: "Kinetic Cut Pop",
            desc: "Ultra-snappy 0.28s rhythmic word pop calibrated for fast Apple commercial music cuts",
            tags: ["SPRING", "FAST"],
            slot: "INOUT",
            dur: 0.28,
            stagger: 18,
            ease: 4,
            tension: 115,
            dir: 1,
            unitHint: "word",
            sc: 90,
            py: 14,
            op: 0,
            opacityLead: 0.20
        },
        {
            id: 10,
            name: "Apple Ambient Sheen [LOOP]",
            desc: "Subtle seamless micro-breath + sweeping light brightness sheen for hero titles",
            tags: ["LOOP", "SHEEN"],
            slot: "LOOP",
            loopId: 10,
            cycles: 1,
            spread: 0.50,
            dir: 1,
            unitHint: "auto",
            height: 5,
            tilt: 0,
            scale: 2.5,
            track: 3,
            bright: 28,
            hasPulse: true,
            pulseWidth: 0.38,
            alignY: -30
        }
    ];

    var INOUT_PRESETS = [
        {
            id: 11,
            name: "Slide Up & Fade",
            desc: "Clean upward glide with smooth cubic deceleration and early opacity lead-in",
            tags: ["GLIDE"],
            slot: "INOUT",
            dur: 0.70,
            stagger: 52,
            ease: 6,
            tension: 100,
            dir: 1,
            unitHint: "auto",
            py: 48,
            op: 0,
            opacityLead: 0.45
        },
        {
            id: 12,
            name: "Overshoot Pop",
            desc: "Scale 0% -> 100% punchy pop with calibrated back overshoot and upward lift",
            tags: ["POP"],
            slot: "INOUT",
            dur: 0.75,
            stagger: 52,
            ease: 8,
            tension: 100,
            dir: 1,
            unitHint: "auto",
            sc: 0,
            py: 24,
            op: 0,
            opacityLead: 0.35
        },
        {
            id: 13,
            name: "Elastic Drop & Tilt",
            desc: "Drop from above with alternating elastic rotation tilt and springy bounce settle",
            tags: ["ELASTIC"],
            slot: "INOUT",
            dur: 0.95,
            stagger: 52,
            ease: 9,
            tension: 100,
            dir: 1,
            unitHint: "auto",
            py: -68,
            rot: 14,
            op: 0,
            opacityLead: 0.35
        },
        {
            id: 14,
            name: "Tracking Expand & Blur",
            desc: "Cinematic wide letter-spacing pull-in paired with Gaussian optical blur focus",
            tags: ["BLUR", "TRACK"],
            slot: "INOUT",
            dur: 1.00,
            stagger: 45,
            ease: 7,
            tension: 100,
            dir: 1,
            unitHint: "auto",
            track: 35,
            blur: 18,
            op: 0,
            opacityLead: 0.55,
            blurLead: 0.80
        },
        {
            id: 15,
            name: "3D Flip Cascade",
            desc: "Enables Per-Character 3D and flips characters cleanly around the X-axis (-95 deg)",
            tags: ["3D"],
            slot: "INOUT",
            dur: 0.85,
            stagger: 58,
            ease: 4,
            tension: 100,
            dir: 1,
            unitHint: "auto",
            is3D: true,
            rotX: -95,
            py: 22,
            op: 0,
            opacityLead: 0.35
        },
        {
            id: 16,
            name: "Decode / Scramble Matrix",
            desc: "Random glyph offset scramble that locks sequentially into the crisp final text",
            tags: ["SCRAMBLE"],
            slot: "INOUT",
            dur: 0.90,
            stagger: 70,
            ease: 10,
            tension: 100,
            dir: 5,
            unitHint: "char",
            charOff: 14,
            track: 8,
            op: 0,
            opacityLead: 0.50
        },
        {
            id: 17,
            name: "Typewriter Crisp",
            desc: "Zero-fade sharp character-by-character typing reveal including spaces",
            tags: ["TYPE"],
            slot: "INOUT",
            dur: 1.10,
            stagger: 92,
            ease: 10,
            tension: 100,
            dir: 1,
            unitHint: "charAll",
            isTypewriter: true,
            op: 0
        },
        {
            id: 18,
            name: "Scale & Skew Whip",
            desc: "High-velocity horizontal whip from the left with italic skew and motion blur",
            tags: ["WHIP", "SKEW"],
            slot: "INOUT",
            dur: 0.60,
            stagger: 45,
            ease: 2,
            tension: 100,
            dir: 1,
            unitHint: "auto",
            px: -90,
            skew: 22,
            blur: 14,
            op: 0,
            opacityLead: 0.35,
            blurLead: 0.70
        }
    ];

    var LOOP_PRESETS = [
        {
            id: 19,
            name: "Golden Wave Float",
            desc: "Smooth sinusoidal vertical wave with slope-aligned rotation and subtle squash",
            tags: ["LOOP", "WAVE"],
            slot: "LOOP",
            loopId: 19,
            cycles: 4,
            spread: 0.45,
            dir: 1,
            unitHint: "auto",
            height: 16,
            tilt: 6,
            scale: 3,
            hasPulse: false,
            pulseWidth: 0.35,
            alignY: -30
        },
        {
            id: 20,
            name: "Bouncy Squash & Stretch",
            desc: "Baseline-anchored elastic hop with volume-preserving squash & clean rest beat",
            tags: ["LOOP", "BOUNCE"],
            slot: "LOOP",
            loopId: 20,
            cycles: 4,
            spread: 0.45,
            dir: 1,
            unitHint: "auto",
            height: 24,
            tilt: 8,
            scale: 14,
            hasPulse: true,
            pulseWidth: 0.30,
            alignY: 0
        },
        {
            id: 21,
            name: "Rhythm Pulse",
            desc: "Alternating rhythmic beat pulse per word or unit for maximum legibility",
            tags: ["LOOP", "PULSE"],
            slot: "LOOP",
            loopId: 21,
            cycles: 4,
            spread: 0.65,
            dir: 1,
            unitHint: "word",
            height: 14,
            tilt: 3.5,
            scale: 9,
            hasPulse: true,
            pulseWidth: 0.38,
            alignY: -30
        },
        {
            id: 22,
            name: "Luxury Shimmer & Breath",
            desc: "Slow warm line breathing paired with a sweeping Fill Brightness light shimmer",
            tags: ["LOOP", "SHEEN"],
            slot: "LOOP",
            loopId: 22,
            cycles: 3,
            spread: 0.55,
            dir: 1,
            unitHint: "auto",
            height: 8,
            tilt: 2,
            scale: 5,
            bright: 35,
            hasPulse: true,
            pulseWidth: 0.35,
            alignY: -30
        },
        {
            id: 23,
            name: "Retro Rubber Sway",
            desc: "Playful orbital sway combining skew, rotation and a 90-deg offset vertical bob",
            tags: ["LOOP", "SWAY"],
            slot: "LOOP",
            loopId: 23,
            cycles: 4,
            spread: 0.38,
            dir: 1,
            unitHint: "auto",
            height: 14,
            tilt: 11,
            scale: 5,
            hasPulse: false,
            pulseWidth: 0.35,
            alignY: -15
        },
        {
            id: 24,
            name: "Organic Wiggle Drift",
            desc: "Multi-harmonic (1x, 2x, 3x) organic floating jitter that loops 100% seamlessly",
            tags: ["LOOP", "DRIFT"],
            slot: "LOOP",
            loopId: 24,
            cycles: 2,
            spread: 0.60,
            dir: 1,
            unitHint: "auto",
            height: 10,
            tilt: 5,
            scale: 4,
            hasPulse: false,
            pulseWidth: 0.35,
            alignY: -30
        }
    ];

    function clampNum(v, lo, hi) {
        if (v < lo) { return lo; }
        if (v > hi) { return hi; }
        return v;
    }

    function round2(n) {
        return Math.round(n * 100) / 100;
    }

    function bezierCoord(u, p1, p2) {
        var inv = 1 - u;
        return 3 * inv * inv * u * p1 + 3 * inv * u * u * p2 + u * u * u;
    }

    function bezierSlopeX(u, x1, x2) {
        var inv = 1 - u;
        return 3 * inv * inv * x1 + 6 * inv * u * (x2 - x1) + 3 * u * u * (1 - x2);
    }

    function solveCubicBezier(t, x1, y1, x2, y2) {
        if (t <= 0) { return 0; }
        if (t >= 1) { return 1; }
        var u = t;
        var i;
        for (i = 0; i < 6; i++) {
            var xErr = bezierCoord(u, x1, x2) - t;
            if (Math.abs(xErr) < 1e-6) {
                break;
            }
            var dx = bezierSlopeX(u, x1, x2);
            if (Math.abs(dx) < 1e-6) {
                break;
            }
            u = clampNum(u - xErr / dx, 0, 1);
        }
        var lo = 0;
        var hi = 1;
        var xAtU = bezierCoord(u, x1, x2);
        if (Math.abs(xAtU - t) > 1e-4) {
            u = t;
            for (i = 0; i < 14; i++) {
                xAtU = bezierCoord(u, x1, x2);
                if (Math.abs(xAtU - t) < 1e-6) {
                    break;
                }
                if (t > xAtU) { lo = u; } else { hi = u; }
                u = (lo + hi) * 0.5;
            }
        }
        return bezierCoord(u, y1, y2);
    }

    function evalEase(tv, mode, tensionPct) {
        if (tv <= 0) { return 0; }
        if (tv >= 1) { return 1; }
        var ten = (typeof tensionPct === "number" && !isNaN(tensionPct))
            ? clampNum(tensionPct, 25, 150) / 100
            : 1;
        var r = tv;
        if (mode === 1) {
            var x1a = clampNum(0.25 / ten, 0.08, 0.45);
            r = solveCubicBezier(tv, x1a, 0, 0, 1);
        } else if (mode === 2) {
            var kW = clampNum(0.85 * (0.65 + 0.35 * ten), 0.35, 0.96);
            r = solveCubicBezier(tv, kW, 0, 1 - kW, 1);
        } else if (mode === 3) {
            var x1u = clampNum(0.40 / Math.sqrt(ten), 0.15, 0.55);
            var x2u = clampNum(0.20 / ten, 0.05, 0.45);
            r = solveCubicBezier(tv, x1u, 0, x2u, 1);
        } else if (mode === 4) {
            var damp = 7.675 * (1.25 - 0.25 * ten);
            var freq = 7.4907 * (0.65 + 0.35 * ten);
            var coef = damp / freq;
            var sp = tv * 0.95;
            var raw = 1 - Math.exp(-damp * sp) * (Math.cos(freq * sp) + coef * Math.sin(freq * sp));
            var rawEnd = 1 - Math.exp(-damp * 0.95) * (Math.cos(freq * 0.95) + coef * Math.sin(freq * 0.95));
            r = raw + (1 - rawEnd) * tv * tv;
        } else if (mode === 5) {
            var kE = 10 * ten;
            var den = 1 - Math.pow(2, -kE);
            r = (den > 1e-6) ? ((1 - Math.pow(2, -kE * tv)) / den) : tv;
        } else if (mode === 6) {
            var pw = Math.max(1.2, 3 * ten);
            r = 1 - Math.pow(1 - tv, pw);
        } else if (mode === 7) {
            var kS = clampNum(0.65 * (0.65 + 0.35 * ten), 0.35, 0.88);
            r = solveCubicBezier(tv, kS, 0, 1 - kS, 1);
        } else if (mode === 8) {
            var s = 1.70158 * ten;
            var uB = tv - 1;
            r = 1 + (s + 1) * uB * uB * uB + s * uB * uB;
        } else if (mode === 9) {
            var eD = Math.max(2.5, 6.5 / Math.sqrt(ten));
            var eC = 3.5 * (0.7 + 0.3 * ten);
            r = 1 - Math.exp(-eD * tv) * Math.cos(tv * Math.PI * eC) * (1 - tv);
        }
        return r;
    }

    function evalEaseSpeed(tv, mode, tensionPct) {
        var h = 0.004;
        var t0 = Math.max(0, tv - h);
        var t1 = Math.min(1, tv + h);
        var dt = t1 - t0;
        if (dt <= 1e-6) {
            return 0;
        }
        return (evalEase(t1, mode, tensionPct) - evalEase(t0, mode, tensionPct)) / dt;
    }

    function resolveBasedOnFromStats(stats, unitDropdownIdx, unitHint) {
        if (unitDropdownIdx === 1) {
            return 2; // Chars excl spaces
        } else if (unitDropdownIdx === 2) {
            return 1; // Chars all
        } else if (unitDropdownIdx === 3) {
            return 3; // Words
        } else if (unitDropdownIdx === 4) {
            return 4; // Lines
        }

        if (unitHint === "charAll") {
            return 1;
        }
        if (unitHint === "line") {
            if (stats.lines >= 2) {
                return 4;
            }
            if (stats.words >= 2) {
                return 3;
            }
            return 2;
        }
        if (unitHint === "word") {
            if (stats.lines > 4) {
                return 4;
            }
            if (stats.words >= 2) {
                return 3;
            }
            return 2;
        }
        if (unitHint === "char") {
            if (stats.nonSpaceChars <= 80) {
                return 2;
            }
            return 3;
        }
        if (stats.nonSpaceChars <= 26 && stats.lines <= 2) {
            return 2;
        }
        if (stats.nonSpaceChars <= 85 && stats.lines <= 4) {
            return 3;
        }
        return 4;
    }

    function computePreviewUnits(sampleStr, unitIdx, unitHint) {
        var s = String(sampleStr || PREVIEW_SAMPLE_TEXT);
        var cleanWs = s.trim().replace(/\s+/g, " ");
        var wordsArr = cleanWs.length > 0 ? cleanWs.split(" ") : [s];
        var stats = {
            lines: 1,
            words: wordsArr.length,
            nonSpaceChars: Math.max(1, s.replace(/\s+/g, "").length),
            fontSize: 28
        };
        var basedOn = resolveBasedOnFromStats(stats, unitIdx, unitHint);
        var tokens = [];
        var activeIdx = 0;
        var i;

        if (basedOn === 4) {
            activeIdx = 1;
            tokens.push({ txt: s, isSpace: false, uIdx: 1 });
        } else if (basedOn === 3) {
            for (i = 0; i < wordsArr.length; i++) {
                if (i > 0) {
                    tokens.push({ txt: " ", isSpace: true, uIdx: activeIdx });
                }
                activeIdx++;
                tokens.push({ txt: wordsArr[i], isSpace: false, uIdx: activeIdx });
            }
        } else if (basedOn === 1) {
            for (i = 0; i < s.length; i++) {
                activeIdx++;
                tokens.push({ txt: s.charAt(i), isSpace: (s.charAt(i) === " "), uIdx: activeIdx, isCharAll: true });
            }
        } else {
            for (i = 0; i < s.length; i++) {
                var ch = s.charAt(i);
                var isSp = (ch === " ");
                if (!isSp) {
                    activeIdx++;
                }
                tokens.push({ txt: ch, isSpace: isSp, uIdx: activeIdx });
            }
        }

        return {
            basedOn: basedOn,
            tokens: tokens,
            activeTotal: Math.max(1, activeIdx)
        };
    }

    function computeUnitOrd(idx, total, dirMode, seed) {
        var n = Math.max(1, total);
        var norm = (n <= 1) ? 0 : (idx - 1) / (n - 1);
        if (dirMode === 2) {
            return 1 - norm;
        }
        if (dirMode === 3) {
            return (n <= 1) ? 0 : Math.abs(norm - 0.5) * 2;
        }
        if (dirMode === 4) {
            return (n <= 1) ? 0 : (1 - Math.abs(norm - 0.5) * 2);
        }
        if (dirMode === 5) {
            var rHash = Math.sin(idx * 12.9898 + (seed || 1) * 78.233) * 43758.5453;
            return (n <= 1) ? 0 : (rHash - Math.floor(rHash));
        }
        if (dirMode === 6) {
            return 0;
        }
        return norm;
    }

    function findPresetById(id) {
        var lists = [APPLE_PRESETS, INOUT_PRESETS, LOOP_PRESETS];
        var a, b;
        for (a = 0; a < lists.length; a++) {
            for (b = 0; b < lists[a].length; b++) {
                if (lists[a][b].id === id) {
                    return lists[a][b];
                }
            }
        }
        return null;
    }

    function compareSemver(a, b) {
        var pa = String(a || "0").replace(/^v/i, "").split(".");
        var pb = String(b || "0").replace(/^v/i, "").split(".");
        var len = Math.max(pa.length, pb.length);
        var i;
        for (i = 0; i < len; i++) {
            var na = (i < pa.length) ? parseInt(pa[i], 10) : 0;
            var nb = (i < pb.length) ? parseInt(pb[i], 10) : 0;
            if (isNaN(na)) { na = 0; }
            if (isNaN(nb)) { nb = 0; }
            if (na > nb) { return 1; }
            if (na < nb) { return -1; }
        }
        return 0;
    }

    function isAllowedRelPath(relPath) {
        if (typeof relPath !== "string" || relPath.length === 0) {
            return false;
        }
        if (relPath.indexOf("..") >= 0 || relPath.indexOf("\\") >= 0 || relPath.indexOf("://") >= 0) {
            return false;
        }
        if (relPath.charAt(0) === "/" || relPath.indexOf("?") >= 0 || relPath.indexOf("#") >= 0) {
            return false;
        }
        if (!/^[A-Za-z0-9_.\-/]+$/.test(relPath)) {
            return false;
        }
        return (
            relPath.indexOf("CSXS/") === 0 ||
            relPath.indexOf("client/") === 0 ||
            relPath.indexOf("host/") === 0
        );
    }

    function validateUpdateManifest(manifest, currentVersion) {
        if (!manifest || typeof manifest !== "object") {
            return { ok: false, reason: "Manifest must be a JSON object." };
        }
        var remoteVer = (typeof manifest.version === "string") ? manifest.version.trim() : "";
        if (!/^\d+\.\d+\.\d+$/.test(remoteVer)) {
            return { ok: false, reason: "Invalid or missing semantic version in manifest." };
        }

        if (typeof manifest.downloadUrl === "string" && manifest.downloadUrl.length > 0) {
            if (manifest.downloadUrl.indexOf(REPO_RAW_BASE) !== 0) {
                return { ok: false, reason: "Unofficial downloadUrl rejected (must match khallure/TypeDeck-AE)." };
            }
        }

        var cepBase = (typeof manifest.cepBaseUrl === "string" && manifest.cepBaseUrl.length > 0)
            ? manifest.cepBaseUrl
            : EXT_RAW_BASE;
        if (cepBase.indexOf(EXT_RAW_BASE) !== 0) {
            return { ok: false, reason: "Unofficial cepBaseUrl rejected (must start with official extension/ URL)." };
        }

        var rawFiles = Array.isArray(manifest.cepFiles) ? manifest.cepFiles : DEFAULT_CEP_FILES;
        if (rawFiles.length === 0) {
            return { ok: false, reason: "Manifest cepFiles list cannot be empty." };
        }

        var files = [];
        var seen = {};
        var i;
        for (i = 0; i < rawFiles.length; i++) {
            var rel = rawFiles[i];
            if (!isAllowedRelPath(rel)) {
                return { ok: false, reason: "Rejected unsafe or non-whitelisted path in cepFiles: " + String(rel) };
            }
            if (!seen[rel]) {
                seen[rel] = true;
                files.push({
                    relPath: rel,
                    url: cepBase + (cepBase.charAt(cepBase.length - 1) === "/" ? "" : "/") + rel
                });
            }
        }

        var curVer = (typeof currentVersion === "string" && currentVersion) ? currentVersion : APP_VERSION;
        return {
            ok: true,
            hasUpdate: compareSemver(remoteVer, curVer) > 0,
            remoteVersion: remoteVer,
            cepBaseUrl: cepBase,
            files: files,
            changelog: (typeof manifest.changelog === "string") ? manifest.changelog : "",
            reason: ""
        };
    }

    function isValidDownloadedPayload(relPath, content) {
        if (typeof content !== "string" || content.length < 40) {
            return false;
        }
        if (relPath === "CSXS/manifest.xml") {
            return content.indexOf(BUNDLE_ID) >= 0 && content.indexOf("<ExtensionManifest") >= 0;
        }
        if (relPath === "host/typedeck_host.jsx") {
            return content.indexOf("__TD_HOST") >= 0 && content.indexOf("applyPreset") >= 0;
        }
        if (relPath === "client/index.html") {
            return content.indexOf("TypeDeck") >= 0 && content.indexOf(WATERMARK_TEXT) >= 0;
        }
        if (relPath === "client/presets.js") {
            return content.indexOf("TD_DATA") >= 0 && content.indexOf(PREVIEW_SAMPLE_TEXT) >= 0;
        }
        if (relPath === "client/app.js") {
            return content.indexOf("TD_DATA") >= 0 && content.indexOf("__adobe_cep__") >= 0;
        }
        if (relPath === "client/style.css") {
            return content.indexOf("Poppins") >= 0 || content.indexOf("--bg-base") >= 0;
        }
        return true;
    }

    return {
        APP_VERSION: APP_VERSION,
        BUNDLE_ID: BUNDLE_ID,
        WATERMARK_TEXT: WATERMARK_TEXT,
        PREVIEW_SAMPLE_TEXT: PREVIEW_SAMPLE_TEXT,
        REPO_RAW_BASE: REPO_RAW_BASE,
        EXT_RAW_BASE: EXT_RAW_BASE,
        VERSION_URL: VERSION_URL,
        DEFAULT_CEP_FILES: DEFAULT_CEP_FILES,
        UNIT_OPTIONS: UNIT_OPTIONS,
        DIR_OPTIONS: DIR_OPTIONS,
        EASE_OPTIONS: EASE_OPTIONS,
        APPLE_PRESETS: APPLE_PRESETS,
        INOUT_PRESETS: INOUT_PRESETS,
        LOOP_PRESETS: LOOP_PRESETS,
        clampNum: clampNum,
        round2: round2,
        solveCubicBezier: solveCubicBezier,
        evalEase: evalEase,
        evalEaseSpeed: evalEaseSpeed,
        resolveBasedOnFromStats: resolveBasedOnFromStats,
        computePreviewUnits: computePreviewUnits,
        computeUnitOrd: computeUnitOrd,
        findPresetById: findPresetById,
        compareSemver: compareSemver,
        isAllowedRelPath: isAllowedRelPath,
        validateUpdateManifest: validateUpdateManifest,
        isValidDownloadedPayload: isValidDownloadedPayload
    };
});
