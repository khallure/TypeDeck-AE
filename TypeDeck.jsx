/*
 * TypeDeck.jsx (v1.2.0)
 * by khallure studios
 * Dockable Kinetic Typography, Apple-Style Reveal & Seamless Loop Preset Deck for After Effects
 * Repository: https://github.com/khallure/TypeDeck-AE
 *
 * Architecture & Compatibility:
 *  - Strict ES3 ExtendScript (runs as Window palette or ScriptUI Panel)
 *  - Expressions run identically in AE JavaScript & Legacy ExtendScript engines
 *  - Stackable 3-slot non-destructive system: [TD-IN], [TD-LOOP], [TD-OUT]
 *  - Calibrated 10-curve Cubic-Bezier & Spring easing engine with Tension control
 *  - Live ScriptUI animated preset preview ("Rakha Ganteng" in Poppins) & live Speed Graph
 *  - Post-apply Dropdown Controls + Read Layer / Update Selected non-destructive tweaking
 *  - Built-in 1-click GitHub Auto-Updater (via version.json manifest)
 */

(function (thisObj) {
    var SCRIPT_NAME = "TypeDeck";
    var SCRIPT_VERSION = "1.2.0";
    var WATERMARK_TEXT = "by khallure studios";
    var PREVIEW_SAMPLE_TEXT = "Rakha Ganteng";
    var REPO_RAW_BASE = "https://raw.githubusercontent.com/khallure/TypeDeck-AE/main/";
    var VERSION_URL = REPO_RAW_BASE + "version.json";
    var DEFAULT_DOWNLOAD_URL = REPO_RAW_BASE + "TypeDeck.jsx";
    var SETTINGS_SECTION = "TypeDeck";
    var CHECK_INTERVAL_MS = 86400000;
    var TRANSFORM_MARKER = "// [TYPEDECK_TRANSFORM]";
    var MATTE_MARKER = "// [TYPEDECK_MATTE]";
    var MATTE_PREFIX = "[TD-MATTE] ";

    var SLOT_CFG = {
        IN: {
            animPrefix: "[TD-IN] ",
            effectPrefix: "TD IN - ",
            markerTag: "IN"
        },
        LOOP: {
            animPrefix: "[TD-LOOP] ",
            effectPrefix: "TD LOOP - ",
            markerTag: "LOOP"
        },
        OUT: {
            animPrefix: "[TD-OUT] ",
            effectPrefix: "TD OUT - ",
            markerTag: "OUT"
        }
    };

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

    function trimStr(str) {
        return String(str).replace(/^\s+|\s+$/g, "");
    }

    function parseNum(str, fallbackVal) {
        var n = parseFloat(trimStr(str));
        if (isNaN(n)) {
            return fallbackVal;
        }
        return n;
    }

    function clampNum(v, lo, hi) {
        if (v < lo) { return lo; }
        if (v > hi) { return hi; }
        return v;
    }

    function round2(n) {
        return Math.round(n * 100) / 100;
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

    // -------------------------------------------------------------------------
    // Shared 10-Mode Cubic-Bezier & Spring Easing Evaluator (Runtime + AE)
    // -------------------------------------------------------------------------

    function bezierCoordLocal(u, p1, p2) {
        var inv = 1 - u;
        return 3 * inv * inv * u * p1 + 3 * inv * u * u * p2 + u * u * u;
    }

    function bezierSlopeXLocal(u, x1, x2) {
        var inv = 1 - u;
        return 3 * inv * inv * x1 + 6 * inv * u * (x2 - x1) + 3 * u * u * (1 - x2);
    }

    function solveCubicBezierLocal(t, x1, y1, x2, y2) {
        if (t <= 0) { return 0; }
        if (t >= 1) { return 1; }
        var u = t;
        var i;
        for (i = 0; i < 6; i++) {
            var xErr = bezierCoordLocal(u, x1, x2) - t;
            if (Math.abs(xErr) < 1e-6) {
                break;
            }
            var dx = bezierSlopeXLocal(u, x1, x2);
            if (Math.abs(dx) < 1e-6) {
                break;
            }
            u = clampNum(u - xErr / dx, 0, 1);
        }
        var lo = 0;
        var hi = 1;
        var xAtU = bezierCoordLocal(u, x1, x2);
        if (Math.abs(xAtU - t) > 1e-4) {
            u = t;
            for (i = 0; i < 14; i++) {
                xAtU = bezierCoordLocal(u, x1, x2);
                if (Math.abs(xAtU - t) < 1e-6) {
                    break;
                }
                if (t > xAtU) { lo = u; } else { hi = u; }
                u = (lo + hi) * 0.5;
            }
        }
        return bezierCoordLocal(u, y1, y2);
    }

    function evalEaseLocal(tv, mode, tensionPct) {
        if (tv <= 0) { return 0; }
        if (tv >= 1) { return 1; }
        var ten = (typeof tensionPct === "number" && !isNaN(tensionPct))
            ? clampNum(tensionPct, 25, 150) / 100
            : 1;
        var r = tv;
        if (mode === 1) {
            // Apple Decel (25/100)
            var x1a = clampNum(0.25 / ten, 0.08, 0.45);
            r = solveCubicBezierLocal(tv, x1a, 0, 0, 1);
        } else if (mode === 2) {
            // Apple Whip (85/85)
            var kW = clampNum(0.85 * (0.65 + 0.35 * ten), 0.35, 0.96);
            r = solveCubicBezierLocal(tv, kW, 0, 1 - kW, 1);
        } else if (mode === 3) {
            // Apple UI (40/80)
            var x1u = clampNum(0.40 / Math.sqrt(ten), 0.15, 0.55);
            var x2u = clampNum(0.20 / ten, 0.05, 0.45);
            r = solveCubicBezierLocal(tv, x1u, 0, x2u, 1);
        } else if (mode === 4) {
            // Apple Spring
            var damp = 7.675 * (1.25 - 0.25 * ten);
            var freq = 7.4907 * (0.65 + 0.35 * ten);
            var coef = damp / freq;
            var sp = tv * 0.95;
            var raw = 1 - Math.exp(-damp * sp) * (Math.cos(freq * sp) + coef * Math.sin(freq * sp));
            var rawEnd = 1 - Math.exp(-damp * 0.95) * (Math.cos(freq * 0.95) + coef * Math.sin(freq * 0.95));
            r = raw + (1 - rawEnd) * tv * tv;
        } else if (mode === 5) {
            // Apple Expo Out
            var kE = 10 * ten;
            var den = 1 - Math.pow(2, -kE);
            r = (den > 1e-6) ? ((1 - Math.pow(2, -kE * tv)) / den) : tv;
        } else if (mode === 6) {
            // Smooth Cubic
            var pw = Math.max(1.2, 3 * ten);
            r = 1 - Math.pow(1 - tv, pw);
        } else if (mode === 7) {
            // Silky In-Out
            var kS = clampNum(0.65 * (0.65 + 0.35 * ten), 0.35, 0.88);
            r = solveCubicBezierLocal(tv, kS, 0, 1 - kS, 1);
        } else if (mode === 8) {
            // Overshoot (Back)
            var s = 1.70158 * ten;
            var uB = tv - 1;
            r = 1 + (s + 1) * uB * uB * uB + s * uB * uB;
        } else if (mode === 9) {
            // Elastic Pop
            var eDamp = Math.max(2.5, 6.5 / Math.sqrt(ten));
            var eCyc = 3.5 * (0.7 + 0.3 * ten);
            r = 1 - Math.exp(-eDamp * tv) * Math.cos(tv * Math.PI * eCyc) * (1 - tv);
        }
        return r;
    }

    function evalEaseSpeedLocal(tv, mode, tensionPct) {
        var h = 0.004;
        var t0 = Math.max(0, tv - h);
        var t1 = Math.min(1, tv + h);
        var dt = t1 - t0;
        if (dt <= 1e-6) {
            return 0;
        }
        return (evalEaseLocal(t1, mode, tensionPct) - evalEaseLocal(t0, mode, tensionPct)) / dt;
    }

    // -------------------------------------------------------------------------
    // Text Stats & Property Helpers
    // -------------------------------------------------------------------------

    function getTextStats(textLayer) {
        var stats = {
            lines: 1,
            words: 1,
            nonSpaceChars: 1,
            fontSize: 60
        };
        try {
            var doc = textLayer.property("ADBE Text Properties").property("ADBE Text Document").value;
            var raw = String(doc.text || "");
            var splitLines = raw.split(/\r\n|\r|\n/);
            var nonEmptyLines = 0;
            var i;
            for (i = 0; i < splitLines.length; i++) {
                if (trimStr(splitLines[i]).length > 0) {
                    nonEmptyLines++;
                }
            }
            stats.lines = Math.max(1, nonEmptyLines);

            var cleanWs = trimStr(raw).replace(/\s+/g, " ");
            stats.words = (cleanWs.length > 0) ? cleanWs.split(" ").length : 1;
            stats.nonSpaceChars = Math.max(1, raw.replace(/\s+/g, "").length);
            if (doc.fontSize && doc.fontSize > 0) {
                stats.fontSize = doc.fontSize;
            }
        } catch (err) {
            // Keep defaults if unreadable
        }
        return stats;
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

    function resolveBasedOn(textLayer, unitDropdownIdx, unitHint) {
        return resolveBasedOnFromStats(getTextStats(textLayer), unitDropdownIdx, unitHint);
    }

    function basedOnToAnchorOpt(basedOnVal) {
        if (basedOnVal === 3) {
            return 2; // Word
        }
        if (basedOnVal === 4) {
            return 3; // Line
        }
        return 1; // Character
    }

    function setTextMoreOptions(textLayer, anchorOption, alignArr) {
        try {
            var textProps = textLayer.property("ADBE Text Properties");
            if (textProps === null) {
                return;
            }
            var moreOpts = textProps.property("ADBE Text More Options");
            if (moreOpts !== null) {
                var anchorOptProp = moreOpts.property("ADBE Text Anchor Point Option");
                if (anchorOptProp !== null) {
                    anchorOptProp.setValue(anchorOption);
                }
                var alignProp = moreOpts.property("ADBE Text Anchor Point Align");
                if (alignProp !== null) {
                    alignProp.setValue(alignArr);
                }
            }
        } catch (err) {
            // Safe ignore
        }
    }

    function addControl(effectsGroup, matchName, ctrlName, val) {
        var ctrl = effectsGroup.addProperty(matchName);
        ctrl.name = ctrlName;
        ctrl.property(1).setValue(val);
        return ctrl;
    }

    function addDropdownControl(effectsGroup, ctrlName, items, val) {
        var beforeCnt = effectsGroup.numProperties;
        try {
            var dd = effectsGroup.addProperty("ADBE Dropdown Control");
            var menuProp = dd.property(1).setPropertyParameters(items);
            var parentGrp = menuProp.propertyGroup(1);
            parentGrp.name = ctrlName;
            var refreshed = effectsGroup.property(ctrlName);
            if (refreshed !== null) {
                refreshed.property(1).setValue(val);
                return refreshed;
            }
            menuProp.setValue(val);
            return parentGrp;
        } catch (err) {}
        try {
            while (effectsGroup.numProperties > beforeCnt) {
                var lastEff = effectsGroup.property(effectsGroup.numProperties);
                if (lastEff !== null && lastEff.name !== ctrlName) {
                    lastEff.remove();
                } else {
                    break;
                }
            }
        } catch (eClean) {}
        return addControl(effectsGroup, "ADBE Slider Control", ctrlName, val);
    }

    function addColorControl(effectsGroup, ctrlName, rgbaVal) {
        try {
            var ctrl = effectsGroup.addProperty("ADBE Color Control");
            ctrl.name = ctrlName;
            ctrl.property(1).setValue(rgbaVal);
            return ctrl;
        } catch (err) {
            return null;
        }
    }

    function addExprAnimator(animatorsGroup, animName, basedOnVal, exprString) {
        var animator = animatorsGroup.addProperty("ADBE Text Animator");
        animator.name = animName;

        var selectors = animator.property("ADBE Text Selectors");
        var s;
        for (s = selectors.numProperties; s >= 1; s--) {
            selectors.property(s).remove();
        }

        var exprSel = selectors.addProperty("ADBE Text Expressible Selector");
        var basedOnProp = exprSel.property("ADBE Text Range Type2");
        if (basedOnProp !== null) {
            basedOnProp.setValue(basedOnVal);
        }

        var amountProp = exprSel.property("ADBE Text Expressible Amount");
        if (amountProp !== null) {
            amountProp.expression = exprString;
        }

        return animator.property("ADBE Text Animator Properties");
    }

    function setPropValOrExpr(propsGroup, matchName, exprOrVal, isExpr) {
        var prop = propsGroup.addProperty(matchName);
        if (prop !== null) {
            if (isExpr) {
                prop.expression = exprOrVal;
            } else {
                prop.setValue(exprOrVal);
            }
        }
        return prop;
    }

    // -------------------------------------------------------------------------
    // Shared Expression Builders (Strict ES3, Both AE Engines)
    // -------------------------------------------------------------------------

    function exprDirectionBlock() {
        return (
            "var n = Math.max(1, textTotal);\n" +
            "var norm = (n <= 1) ? 0 : (textIndex - 1) / (n - 1);\n" +
            "var ord = norm;\n" +
            "if (dirMode == 2) {\n" +
            "    ord = 1 - norm;\n" +
            "} else if (dirMode == 3) {\n" +
            "    ord = (n <= 1) ? 0 : Math.abs(norm - 0.5) * 2;\n" +
            "} else if (dirMode == 4) {\n" +
            "    ord = (n <= 1) ? 0 : (1 - Math.abs(norm - 0.5) * 2);\n" +
            "} else if (dirMode == 5) {\n" +
            "    var rHash = Math.sin(textIndex * 12.9898 + seed * 78.233) * 43758.5453;\n" +
            "    ord = (n <= 1) ? 0 : (rHash - Math.floor(rHash));\n" +
            "} else if (dirMode == 6) {\n" +
            "    ord = 0;\n" +
            "}\n"
        );
    }

    function exprEaseFuncSnippet() {
        return (
            "function bzC(u, p1, p2) {\n" +
            "    var inv = 1 - u;\n" +
            "    return 3 * inv * inv * u * p1 + 3 * inv * u * u * p2 + u * u * u;\n" +
            "}\n" +
            "function bzDX(u, x1, x2) {\n" +
            "    var inv = 1 - u;\n" +
            "    return 3 * inv * inv * x1 + 6 * inv * u * (x2 - x1) + 3 * u * u * (1 - x2);\n" +
            "}\n" +
            "function solveBz(t, x1, y1, x2, y2) {\n" +
            "    if (t <= 0) { return 0; }\n" +
            "    if (t >= 1) { return 1; }\n" +
            "    var u = t;\n" +
            "    var i;\n" +
            "    for (i = 0; i < 6; i++) {\n" +
            "        var err = bzC(u, x1, x2) - t;\n" +
            "        if (Math.abs(err) < 1e-6) { break; }\n" +
            "        var dx = bzDX(u, x1, x2);\n" +
            "        if (Math.abs(dx) < 1e-6) { break; }\n" +
            "        u = Math.max(0, Math.min(1, u - err / dx));\n" +
            "    }\n" +
            "    var lo = 0;\n" +
            "    var hi = 1;\n" +
            "    var xU = bzC(u, x1, x2);\n" +
            "    if (Math.abs(xU - t) > 1e-4) {\n" +
            "        u = t;\n" +
            "        for (i = 0; i < 14; i++) {\n" +
            "            xU = bzC(u, x1, x2);\n" +
            "            if (Math.abs(xU - t) < 1e-6) { break; }\n" +
            "            if (t > xU) { lo = u; } else { hi = u; }\n" +
            "            u = (lo + hi) * 0.5;\n" +
            "        }\n" +
            "    }\n" +
            "    return bzC(u, y1, y2);\n" +
            "}\n" +
            "function evalEase(tv, mode, tensionPct) {\n" +
            "    if (tv <= 0) { return 0; }\n" +
            "    if (tv >= 1) { return 1; }\n" +
            "    var ten = (typeof tensionPct == \"number\") ? Math.max(0.25, Math.min(1.5, tensionPct / 100)) : 1;\n" +
            "    var r = tv;\n" +
            "    if (mode == 1) {\n" +
            "        var x1a = Math.max(0.08, Math.min(0.45, 0.25 / ten));\n" +
            "        r = solveBz(tv, x1a, 0, 0, 1);\n" +
            "    } else if (mode == 2) {\n" +
            "        var kW = Math.max(0.35, Math.min(0.96, 0.85 * (0.65 + 0.35 * ten)));\n" +
            "        r = solveBz(tv, kW, 0, 1 - kW, 1);\n" +
            "    } else if (mode == 3) {\n" +
            "        var x1u = Math.max(0.15, Math.min(0.55, 0.40 / Math.sqrt(ten)));\n" +
            "        var x2u = Math.max(0.05, Math.min(0.45, 0.20 / ten));\n" +
            "        r = solveBz(tv, x1u, 0, x2u, 1);\n" +
            "    } else if (mode == 4) {\n" +
            "        var damp = 7.675 * (1.25 - 0.25 * ten);\n" +
            "        var freq = 7.4907 * (0.65 + 0.35 * ten);\n" +
            "        var coef = damp / freq;\n" +
            "        var sp = tv * 0.95;\n" +
            "        var raw = 1 - Math.exp(-damp * sp) * (Math.cos(freq * sp) + coef * Math.sin(freq * sp));\n" +
            "        var rawEnd = 1 - Math.exp(-damp * 0.95) * (Math.cos(freq * 0.95) + coef * Math.sin(freq * 0.95));\n" +
            "        r = raw + (1 - rawEnd) * tv * tv;\n" +
            "    } else if (mode == 5) {\n" +
            "        var kE = 10 * ten;\n" +
            "        var den = 1 - Math.pow(2, -kE);\n" +
            "        r = (den > 1e-6) ? ((1 - Math.pow(2, -kE * tv)) / den) : tv;\n" +
            "    } else if (mode == 6) {\n" +
            "        var pw = Math.max(1.2, 3 * ten);\n" +
            "        r = 1 - Math.pow(1 - tv, pw);\n" +
            "    } else if (mode == 7) {\n" +
            "        var kS = Math.max(0.35, Math.min(0.88, 0.65 * (0.65 + 0.35 * ten)));\n" +
            "        r = solveBz(tv, kS, 0, 1 - kS, 1);\n" +
            "    } else if (mode == 8) {\n" +
            "        var s = 1.70158 * ten;\n" +
            "        var uB = tv - 1;\n" +
            "        r = 1 + (s + 1) * uB * uB * uB + s * uB * uB;\n" +
            "    } else if (mode == 9) {\n" +
            "        var eD = Math.max(2.5, 6.5 / Math.sqrt(ten));\n" +
            "        var eC = 3.5 * (0.7 + 0.3 * ten);\n" +
            "        r = 1 - Math.exp(-eD * tv) * Math.cos(tv * Math.PI * eC) * (1 - tv);\n" +
            "    }\n" +
            "    return r;\n" +
            "}\n"
        );
    }

    function exprMarkerStartBlock(isOut, durVarName) {
        if (!isOut) {
            return (
                "var startT = inPoint;\n" +
                "if (marker.numKeys > 0) {\n" +
                "    var mk;\n" +
                "    for (mk = 1; mk <= marker.numKeys; mk++) {\n" +
                "        var mKey = marker.key(mk);\n" +
                "        var mTxt = String(mKey.comment).replace(/^\\s+|\\s+$/g, \"\").toUpperCase();\n" +
                "        if (mTxt == \"IN\" || mTxt.indexOf(\"IN \") == 0) {\n" +
                "            startT = mKey.time;\n" +
                "            var mDur = 0;\n" +
                "            try { mDur = mKey.duration; } catch (eMd) { mDur = 0; }\n" +
                "            if (typeof mDur == \"number\" && mDur > 0.05) {\n" +
                "                " + durVarName + " = mDur;\n" +
                "            }\n" +
                "            break;\n" +
                "        }\n" +
                "    }\n" +
                "}\n"
            );
        }
        return (
            "var hasOutMk = false;\n" +
            "var startT = inPoint;\n" +
            "if (marker.numKeys > 0) {\n" +
            "    var mk;\n" +
            "    for (mk = 1; mk <= marker.numKeys; mk++) {\n" +
            "        var mKey = marker.key(mk);\n" +
            "        var mTxt = String(mKey.comment).replace(/^\\s+|\\s+$/g, \"\").toUpperCase();\n" +
            "        if (mTxt == \"OUT\" || mTxt.indexOf(\"OUT \") == 0) {\n" +
            "            startT = mKey.time;\n" +
            "            var mDur = 0;\n" +
            "            try { mDur = mKey.duration; } catch (eMd) { mDur = 0; }\n" +
            "            if (typeof mDur == \"number\" && mDur > 0.05) {\n" +
            "                " + durVarName + " = mDur;\n" +
            "            }\n" +
            "            hasOutMk = true;\n" +
            "            break;\n" +
            "        }\n" +
            "    }\n" +
            "}\n" +
            "if (!hasOutMk) {\n" +
            "    startT = Math.max(inPoint, outPoint - " + durVarName + ");\n" +
            "}\n"
        );
    }

    function buildInOutAmountExpr(slotKey, isClampedVisual, isTypewriter, leadFrac) {
        var prefix = (slotKey === "OUT") ? "TD OUT - " : "TD IN - ";
        var isOut = (slotKey === "OUT");
        var lead = (typeof leadFrac === "number" && leadFrac > 0) ? clampNum(leadFrac, 0.05, 1.0) : 1.0;

        var headerFn = isTypewriter ? "" : exprEaseFuncSnippet();
        var preamble =
            headerFn +
            "var dur = Math.max(0.05, effect(\"" + prefix + "Duration (s)\")(1).value);\n" +
            "var staggerFrac = Math.min(0.95, Math.max(0, effect(\"" + prefix + "Stagger (%)\")(1).value / 100));\n" +
            "var dirMode = Math.round(effect(\"" + prefix + "Direction\")(1).value);\n" +
            "var easeMode = Math.round(effect(\"" + prefix + "Ease Curve\")(1).value);\n" +
            "var easeTen = effect(\"" + prefix + "Ease Tension (%)\")(1).value;\n" +
            "var seed = effect(\"" + prefix + "Random Seed\")(1).value;\n" +
            exprMarkerStartBlock(isOut, "dur") +
            exprDirectionBlock() +
            "var effStag = (n <= 1) ? 0 : (staggerFrac * Math.min(1, (n - 1) / 3));\n" +
            "var minUnit = Math.min(0.04, dur * 0.25);\n" +
            "var maxSpan = Math.max(0, dur - minUnit);\n" +
            "var span = Math.min(maxSpan, dur * effStag);\n" +
            "var unitDur = Math.max(0.001, dur - span);\n" +
            "var localT = Math.max(0, Math.min(1, (time - (startT + ord * span)) / unitDur));\n";

        var leadExpr;
        if (lead < 0.999) {
            if (isOut) {
                leadExpr = "var t = Math.max(0, Math.min(1, (localT - " + round2(1 - lead) + ") / " + round2(lead) + "));\n";
            } else {
                leadExpr = "var t = Math.max(0, Math.min(1, localT / " + round2(lead) + "));\n";
            }
        } else {
            leadExpr = "var t = localT;\n";
        }
        preamble += leadExpr;

        if (isTypewriter) {
            if (isOut) {
                return preamble + "var e = (t > 0.99) ? 1 : 0;\ne * 100;";
            }
            return preamble + "var e = (t > 0.01) ? 1 : 0;\n(1 - e) * 100;";
        }

        var calc = "";
        if (isOut) {
            calc += "var e = 1 - evalEase(1 - t, easeMode, easeTen);\n";
            if (isClampedVisual) {
                calc += "e = Math.max(0, Math.min(1, e));\n";
            }
            calc += "e * 100;";
        } else {
            calc += "var e = evalEase(t, easeMode, easeTen);\n";
            if (isClampedVisual) {
                calc += "e = Math.max(0, Math.min(1, e));\n";
            }
            calc += "(1 - e) * 100;";
        }
        return preamble + calc;
    }

    function buildGlowExpr(slotKey, isRadius) {
        var prefix = (slotKey === "OUT") ? "TD OUT - " : "TD IN - ";
        var isOut = (slotKey === "OUT");
        var mult = isRadius ? "46" : "1.15";
        return (
            "var dur = Math.max(0.05, effect(\"" + prefix + "Duration (s)\")(1).value);\n" +
            "var pwr = Math.max(0, effect(\"" + prefix + "Power (%)\")(1).value / 100);\n" +
            exprMarkerStartBlock(isOut, "dur") +
            "var tg = Math.max(0, Math.min(1, (time - startT) / dur));\n" +
            "var g = (tg <= 0 || tg >= 1) ? 0 : Math.pow(Math.sin(tg * Math.PI), 0.75);\n" +
            "g * " + mult + " * pwr;"
        );
    }

    function buildNonTextOpticalBlurExpr(slotKey, blurPx, leadFrac) {
        var prefix = (slotKey === "OUT") ? "TD OUT - " : "TD IN - ";
        var isOut = (slotKey === "OUT");
        var lead = (typeof leadFrac === "number" && leadFrac > 0) ? clampNum(leadFrac, 0.05, 1.0) : 1.0;
        var leadLine;
        if (lead < 0.999) {
            leadLine = isOut
                ? ("var t = Math.max(0, Math.min(1, (localT - " + round2(1 - lead) + ") / " + round2(lead) + "));\n")
                : ("var t = Math.max(0, Math.min(1, localT / " + round2(lead) + "));\n");
        } else {
            leadLine = "var t = localT;\n";
        }
        return (
            exprEaseFuncSnippet() +
            "var dur = Math.max(0.05, effect(\"" + prefix + "Duration (s)\")(1).value);\n" +
            "var easeMode = Math.round(effect(\"" + prefix + "Ease Curve\")(1).value);\n" +
            "var easeTen = effect(\"" + prefix + "Ease Tension (%)\")(1).value;\n" +
            "var pwr = Math.max(0, effect(\"" + prefix + "Power (%)\")(1).value / 100);\n" +
            exprMarkerStartBlock(isOut, "dur") +
            "var localT = Math.max(0, Math.min(1, (time - startT) / dur));\n" +
            leadLine +
            (isOut
                ? "var fac = Math.max(0, Math.min(1, 1 - evalEase(1 - t, easeMode, easeTen)));\n"
                : "var fac = Math.max(0, Math.min(1, 1 - evalEase(t, easeMode, easeTen)));\n") +
            "Math.max(0, " + blurPx + " * fac * pwr);"
        );
    }

    function buildLoopPreamble() {
        return (
            "var sync = effect(\"TD LOOP - Sync to Comp\")(1).value;\n" +
            "var cyc = Math.max(1, Math.round(effect(\"TD LOOP - Cycles per Loop\")(1).value));\n" +
            "var mDur = Math.max(0.2, effect(\"TD LOOP - Manual Dur (s)\")(1).value);\n" +
            "var dur = (sync == 1 && thisComp.duration > 0) ? thisComp.duration : mDur;\n" +
            "var phOff = effect(\"TD LOOP - Phase Offset\")(1).value * Math.PI / 180;\n" +
            "var dirMode = Math.round(effect(\"TD LOOP - Direction\")(1).value);\n" +
            "var seed = effect(\"TD LOOP - Random Seed\")(1).value;\n" +
            "var spread = Math.max(0, effect(\"TD LOOP - Wave Spread\")(1).value);\n" +
            "var u = (time / dur) * cyc;\n" +
            "var basePhase = u * Math.PI * 2 + phOff;\n" +
            exprDirectionBlock() +
            "var denom = Math.max(5, Math.min(n, 28));\n" +
            "var unitPhase = ord * (Math.max(1, n - 1)) * (spread * Math.PI * 2 / denom);\n"
        );
    }

    function buildLoopPulsePreamble() {
        return (
            buildLoopPreamble() +
            "var w = Math.min(0.95, Math.max(0.05, effect(\"TD LOOP - Pulse Width\")(1).value));\n" +
            "var pSpan = Math.max(0.05, spread);\n" +
            "var d = (u + phOff / (Math.PI * 2)) - ord * pSpan;\n" +
            "d = d - Math.floor(d);\n"
        );
    }

    function buildLoopPosExpr() {
        return (
            "var h = effect(\"TD LOOP - Height / Move\")(1).value * (effect(\"TD LOOP - Power (%)\")(1).value / 100);\n" +
            "(value.length == 3) ? [0, -h, 0] : [0, -h];"
        );
    }

    function buildLoopScaleExpr(xSign, ySign) {
        var xExpr = (xSign < 0) ? "100 - s" : "100 + s";
        var yExpr = (ySign < 0) ? "100 - s" : "100 + s";
        return (
            "var s = effect(\"TD LOOP - Scale / Squash\")(1).value * (effect(\"TD LOOP - Power (%)\")(1).value / 100);\n" +
            "(value.length == 3) ? [" + xExpr + ", " + yExpr + ", value[2]] : [" + xExpr + ", " + yExpr + "];"
        );
    }

    function buildLoopTiltExpr(mult) {
        var multStr = (mult !== 1) ? (" * " + mult) : "";
        return "effect(\"TD LOOP - Tilt / Twist\")(1).value * (effect(\"TD LOOP - Power (%)\")(1).value / 100)" + multStr + ";";
    }

    // -------------------------------------------------------------------------
    // Auto Matte Engine
    // -------------------------------------------------------------------------

    function findAttachedMatteLayer(comp, targetLayer) {
        try {
            if (typeof targetLayer.trackMatteLayer !== "undefined" && targetLayer.trackMatteLayer !== null) {
                if (targetLayer.trackMatteLayer.name.indexOf(MATTE_PREFIX) === 0) {
                    return targetLayer.trackMatteLayer;
                }
            }
        } catch (e1) {}

        if (targetLayer.index > 1) {
            var above = comp.layer(targetLayer.index - 1);
            if (above !== null && above.name.indexOf(MATTE_PREFIX) === 0) {
                return above;
            }
        }
        return null;
    }

    function removeAutoMatte(comp, targetLayer) {
        var matte = findAttachedMatteLayer(comp, targetLayer);
        try {
            if (typeof targetLayer.removeTrackMatte === "function") {
                targetLayer.removeTrackMatte();
            } else {
                targetLayer.trackMatteType = TrackMatteType.NO_TRACK_MATTE;
            }
        } catch (e1) {
            try {
                targetLayer.trackMatteType = TrackMatteType.NO_TRACK_MATTE;
            } catch (e2) {}
        }
        if (matte !== null) {
            matte.remove();
            return true;
        }
        return false;
    }

    function addAutoMatte(comp, targetLayer) {
        var existing = findAttachedMatteLayer(comp, targetLayer);
        if (existing !== null) {
            return existing;
        }

        var matte = comp.layers.addShape();
        var rawName = MATTE_PREFIX + targetLayer.name;
        matte.name = (rawName.length > 48) ? rawName.substring(0, 48) : rawName;
        matte.moveBefore(targetLayer);
        matte.inPoint = targetLayer.inPoint;
        matte.outPoint = targetLayer.outPoint;

        try {
            if (targetLayer.threeDLayer) {
                matte.threeDLayer = true;
            }
        } catch (e3d) {}

        var effects = matte.property("ADBE Effect Parade");
        var padCtrl = effects.addProperty("ADBE Slider Control");
        padCtrl.name = "TD Matte Padding";
        padCtrl.property(1).setValue(12);

        var rootVec = matte.property("ADBE Root Vectors Group");
        var grp = rootVec.addProperty("ADBE Vector Group");
        grp.name = "Matte Box";
        var vecs = grp.property("ADBE Vectors Group");

        var rect = vecs.addProperty("ADBE Vector Shape - Rect");
        var sizeProp = rect.property("ADBE Vector Rect Size");
        var posProp = rect.property("ADBE Vector Rect Position");
        sizeProp.expression =
            MATTE_MARKER + "\n" +
            "var t = thisComp.layer(index + 1);\n" +
            "var r = t.sourceRectAtTime(time, false);\n" +
            "var pad = effect(\"TD Matte Padding\")(1).value;\n" +
            "[Math.max(4, r.width + pad * 2), Math.max(4, r.height + pad * 2)];";
        posProp.expression =
            MATTE_MARKER + "\n" +
            "var t = thisComp.layer(index + 1);\n" +
            "var r = t.sourceRectAtTime(time, false);\n" +
            "[r.left + r.width * 0.5, r.top + r.height * 0.5];";

        var fill = vecs.addProperty("ADBE Vector Graphic - Fill");
        var colorProp = fill.property("ADBE Vector Fill Color");
        if (colorProp !== null) {
            colorProp.setValue([1, 1, 1, 1]);
        }

        matte.parent = targetLayer;
        var mTransform = matte.property("ADBE Transform Group");
        if (mTransform !== null) {
            try {
                mTransform.property("ADBE Anchor Point").setValue(targetLayer.threeDLayer ? [0, 0, 0] : [0, 0]);
                mTransform.property("ADBE Position").setValue(targetLayer.threeDLayer ? [0, 0, 0] : [0, 0]);
                mTransform.property("ADBE Scale").setValue(targetLayer.threeDLayer ? [100, 100, 100] : [100, 100]);
                mTransform.property("ADBE Rotate Z").setValue(0);
            } catch (eTr) {}
        }

        try {
            if (typeof targetLayer.setTrackMatte === "function") {
                targetLayer.setTrackMatte(matte, TrackMatteType.ALPHA);
            } else {
                targetLayer.trackMatteType = TrackMatteType.ALPHA;
                matte.enabled = false;
            }
        } catch (eSet) {
            try {
                targetLayer.trackMatteType = TrackMatteType.ALPHA;
                matte.enabled = false;
            } catch (eSet2) {}
        }

        return matte;
    }

    // -------------------------------------------------------------------------
    // Slot Cleaning & Non-Text Stackable Fallback
    // -------------------------------------------------------------------------

    function cleanSlot(layer, slotKey) {
        var keys = (slotKey === "ALL") ? ["IN", "LOOP", "OUT"] : [slotKey];
        var i, k, cfg;

        if (layer instanceof TextLayer) {
            var textProps = layer.property("ADBE Text Properties");
            if (textProps !== null) {
                var animators = textProps.property("ADBE Text Animators");
                if (animators !== null) {
                    for (i = animators.numProperties; i >= 1; i--) {
                        var anim = animators.property(i);
                        for (k = 0; k < keys.length; k++) {
                            cfg = SLOT_CFG[keys[k]];
                            if (anim.name.indexOf(cfg.animPrefix) === 0) {
                                anim.remove();
                                break;
                            }
                        }
                    }
                }
                if (slotKey === "ALL") {
                    setTextMoreOptions(layer, 1, [0, 0]);
                }
            }
        }

        var effects = layer.property("ADBE Effect Parade");
        if (effects !== null) {
            for (i = effects.numProperties; i >= 1; i--) {
                var eff = effects.property(i);
                for (k = 0; k < keys.length; k++) {
                    cfg = SLOT_CFG[keys[k]];
                    if (eff.name.indexOf(cfg.effectPrefix) === 0) {
                        eff.remove();
                        break;
                    }
                }
            }
        }

        if (!(layer instanceof TextLayer)) {
            rebuildNonTextTransform(layer);
        } else if (slotKey === "ALL") {
            clearTransformExpressions(layer);
        }
    }

    function clearTransformExpressions(layer) {
        var transform = layer.property("ADBE Transform Group");
        if (transform === null) {
            return;
        }
        var names = ["ADBE Position", "ADBE Position_0", "ADBE Position_1", "ADBE Scale", "ADBE Rotate Z", "ADBE Opacity"];
        var i;
        for (i = 0; i < names.length; i++) {
            var p = transform.property(names[i]);
            if (p !== null && p.expression && p.expression.indexOf(TRANSFORM_MARKER) === 0) {
                p.expression = "";
            }
        }
    }

    function buildSlotNonTextSnippet(slotKey, presetId) {
        var isOut = (slotKey === "OUT");
        var prefix = isOut ? "TD OUT - " : "TD IN - ";
        var preset = findPresetById(presetId);
        var opLead = (preset && typeof preset.opacityLead === "number") ? clampNum(preset.opacityLead, 0.05, 1.0) : 1.0;

        var opLeadLine;
        if (opLead < 0.999) {
            opLeadLine = isOut
                ? ("var tOp = Math.max(0, Math.min(1, (localT - " + round2(1 - opLead) + ") / " + round2(opLead) + "));\n")
                : ("var tOp = Math.max(0, Math.min(1, localT / " + round2(opLead) + "));\n");
        } else {
            opLeadLine = "var tOp = localT;\n";
        }

        var pwrExpr = "var pwr = effect(\"" + prefix + "Power (%)\")(1).value / 100;\n";
        var base =
            "var dur = Math.max(0.05, effect(\"" + prefix + "Duration (s)\")(1).value);\n" +
            "var easeMode = Math.round(effect(\"" + prefix + "Ease Curve\")(1).value);\n" +
            "var easeTen = effect(\"" + prefix + "Ease Tension (%)\")(1).value;\n" +
            exprMarkerStartBlock(isOut, "dur") +
            "var localT = Math.max(0, Math.min(1, (time - startT) / dur));\n" +
            opLeadLine +
            (isOut
                ? ("var e = 1 - evalEase(1 - localT, easeMode, easeTen);\nvar fac = e;\n" +
                   "var facClamp = Math.max(0, Math.min(1, 1 - evalEase(1 - tOp, easeMode, easeTen)));\n")
                : ("var e = evalEase(localT, easeMode, easeTen);\nvar fac = 1 - e;\n" +
                   "var facClamp = Math.max(0, Math.min(1, 1 - evalEase(tOp, easeMode, easeTen)));\n")) +
            pwrExpr;

        var sign = isOut ? -1 : 1;
        var snip = base;
        if (preset !== null && preset.isTypewriter) {
            snip =
                "var dur = Math.max(0.05, effect(\"" + prefix + "Duration (s)\")(1).value);\n" +
                exprMarkerStartBlock(isOut, "dur") +
                "var localT = Math.max(0, Math.min(1, (time - startT) / dur));\n" +
                (isOut ? "var facClamp = (localT > 0.99) ? 1 : 0;\n" : "var facClamp = (localT > 0.01) ? 0 : 1;\n") +
                "var fac = facClamp;\nvar pwr = 1;\n";
        }

        if (preset !== null) {
            if (preset.px) {
                snip += "dx += (" + (preset.px * sign) + ") * fac * pwr;\n";
            }
            if (preset.py) {
                snip += "dy += (" + (preset.py * sign) + ") * fac * pwr;\n";
            }
            if (preset.rot || preset.rotX || preset.skew) {
                var rVal = preset.rot ? preset.rot : (preset.skew ? preset.skew * 0.4 : preset.rotX * 0.12);
                snip += "rot += (" + (rVal * sign) + ") * fac * pwr;\n";
            }
            if (typeof preset.sc === "number") {
                snip += "var sDelta = (" + (preset.sc - 100) + ") * fac * pwr;\nsx += sDelta;\nsy += sDelta;\n";
            }
            if (typeof preset.op === "number") {
                snip += "opFac *= (1 - facClamp);\n";
            }
        }
        return snip;
    }

    function buildLoopNonTextSnippet(presetId) {
        var base =
            "var sync = effect(\"TD LOOP - Sync to Comp\")(1).value;\n" +
            "var cyc = Math.max(1, Math.round(effect(\"TD LOOP - Cycles per Loop\")(1).value));\n" +
            "var mDur = Math.max(0.2, effect(\"TD LOOP - Manual Dur (s)\")(1).value);\n" +
            "var dur = (sync == 1 && thisComp.duration > 0) ? thisComp.duration : mDur;\n" +
            "var phOff = effect(\"TD LOOP - Phase Offset\")(1).value * Math.PI / 180;\n" +
            "var lpPwr = effect(\"TD LOOP - Power (%)\")(1).value / 100;\n" +
            "var lh = effect(\"TD LOOP - Height / Move\")(1).value * lpPwr;\n" +
            "var lt = effect(\"TD LOOP - Tilt / Twist\")(1).value * lpPwr;\n" +
            "var lsc = effect(\"TD LOOP - Scale / Squash\")(1).value * lpPwr;\n" +
            "var bp = (time / dur) * cyc * Math.PI * 2 + phOff;\n";

        if (presetId === 20) {
            return base +
                "var pop = Math.pow((1 - Math.cos(bp)) * 0.5, 1.5);\n" +
                "dy += -pop * lh;\n" +
                "rot += Math.sin(bp) * lt * 0.5;\n" +
                "sx += Math.sin(bp) * lsc * 0.6;\n" +
                "sy += -Math.sin(bp) * lsc * 0.6;\n";
        } else if (presetId === 21) {
            return base +
                "var pls = Math.pow((1 - Math.cos(bp)) * 0.5, 2.0);\n" +
                "dy += -pls * lh;\n" +
                "rot += Math.sin(bp) * lt;\n" +
                "sx += pls * lsc;\n" +
                "sy += pls * lsc;\n";
        } else if (presetId === 22 || presetId === 10) {
            return base +
                "var br = Math.sin(bp);\n" +
                "dy += -br * lh;\n" +
                "rot += Math.cos(bp) * lt * 0.5;\n" +
                "sx += br * lsc * 0.6;\n" +
                "sy += br * lsc * 0.6;\n";
        } else if (presetId === 23) {
            return base +
                "dy += -Math.cos(bp) * lh;\n" +
                "rot += Math.sin(bp) * lt * 0.6;\n" +
                "sx += Math.cos(bp) * lsc * 0.6;\n" +
                "sy += -Math.cos(bp) * lsc * 0.6;\n";
        } else if (presetId === 24) {
            return base +
                "dy += -(Math.sin(bp) * 0.55 + Math.sin(bp * 2 + 1.1) * 0.30 + Math.cos(bp * 3 + 2.3) * 0.15) * lh;\n" +
                "rot += (Math.cos(bp + 0.7) * 0.60 + Math.sin(bp * 2 + 1.9) * 0.40) * lt;\n" +
                "var ws = (Math.sin(bp + 1.3) * 0.65 + Math.cos(bp * 2 + 0.5) * 0.35) * lsc;\n" +
                "sx += ws;\nsy += ws;\n";
        }
        return base +
            "dy += -Math.sin(bp) * lh;\n" +
            "rot += Math.cos(bp) * lt;\n" +
            "sx += -Math.sin(bp) * lsc * 0.5;\n" +
            "sy += Math.sin(bp) * lsc * 0.5;\n";
    }

    function rebuildNonTextTransform(layer) {
        var effects = layer.property("ADBE Effect Parade");
        var inIdProp = (effects !== null) ? effects.property("TD IN - Preset ID") : null;
        var loopIdProp = (effects !== null) ? effects.property("TD LOOP - Preset ID") : null;
        var outIdProp = (effects !== null) ? effects.property("TD OUT - Preset ID") : null;

        if (inIdProp === null && loopIdProp === null && outIdProp === null) {
            clearTransformExpressions(layer);
            return;
        }

        var transform = layer.property("ADBE Transform Group");
        if (transform === null) {
            return;
        }

        var header =
            TRANSFORM_MARKER + "\n" +
            ((inIdProp !== null || outIdProp !== null) ? exprEaseFuncSnippet() : "") +
            "var dx = 0;\nvar dy = 0;\nvar rot = 0;\nvar sx = 0;\nvar sy = 0;\nvar opFac = 1;\n";

        if (inIdProp !== null) {
            header += "(function () {\n" + buildSlotNonTextSnippet("IN", inIdProp.property(1).value) + "})();\n";
        }
        if (loopIdProp !== null) {
            header += "(function () {\n" + buildLoopNonTextSnippet(loopIdProp.property(1).value) + "})();\n";
        }
        if (outIdProp !== null) {
            header += "(function () {\n" + buildSlotNonTextSnippet("OUT", outIdProp.property(1).value) + "})();\n";
        }

        var posProp = transform.property("ADBE Position");
        if (posProp !== null && posProp.dimensionsSeparated) {
            var pxProp = transform.property("ADBE Position_0");
            var pyProp = transform.property("ADBE Position_1");
            if (pxProp !== null && pxProp.canSetExpression) {
                pxProp.expression = header + "value + dx;";
            }
            if (pyProp !== null && pyProp.canSetExpression) {
                pyProp.expression = header + "value + dy;";
            }
        } else if (posProp !== null && posProp.canSetExpression) {
            posProp.expression = header + "(value.length == 3) ? [value[0] + dx, value[1] + dy, value[2]] : [value[0] + dx, value[1] + dy];";
        }

        var scaleProp = transform.property("ADBE Scale");
        if (scaleProp !== null && scaleProp.canSetExpression) {
            scaleProp.expression = header + "(value.length == 3) ? [value[0] + sx, value[1] + sy, value[2]] : [value[0] + sx, value[1] + sy];";
        }

        var rotProp = transform.property("ADBE Rotate Z");
        if (rotProp !== null && rotProp.canSetExpression) {
            rotProp.expression = header + "value + rot;";
        }

        var opProp = transform.property("ADBE Opacity");
        if (opProp !== null && opProp.canSetExpression) {
            opProp.expression = header + "value * opFac;";
        }
    }

    // -------------------------------------------------------------------------
    // Apply Presets (IN, OUT, LOOP) & Post-Apply Layer Controls
    // -------------------------------------------------------------------------

    function applyInOutPreset(comp, layer, preset, slotKey, opts) {
        cleanSlot(layer, slotKey);
        var prefix = (slotKey === "OUT") ? "TD OUT - " : "TD IN - ";
        var animPrefix = (slotKey === "OUT") ? "[TD-OUT] " : "[TD-IN] ";
        var isOut = (slotKey === "OUT");
        var isText = (layer instanceof TextLayer);

        var durVal = Math.max(0.05, opts.dur);
        var stagVal = Math.min(95, Math.max(0, opts.stagger));
        var dirVal = clampNum(Math.round(opts.dir), 1, DIR_OPTIONS.length);
        var easeVal = clampNum(Math.round(opts.ease), 1, EASE_OPTIONS.length);
        var tenVal = clampNum(Math.round(typeof opts.tension === "number" ? opts.tension : 100), 25, 150);
        var pwrVal = Math.max(0, opts.power);

        var effects = layer.property("ADBE Effect Parade");
        if (!isText) {
            addControl(effects, "ADBE Slider Control", prefix + "Preset ID", preset.id);
        }
        addControl(effects, "ADBE Slider Control", prefix + "Duration (s)", durVal);
        addDropdownControl(effects, prefix + "Ease Curve", EASE_OPTIONS, easeVal);
        addControl(effects, "ADBE Slider Control", prefix + "Ease Tension (%)", tenVal);
        addControl(effects, "ADBE Slider Control", prefix + "Stagger (%)", stagVal);
        addDropdownControl(effects, prefix + "Direction", DIR_OPTIONS, dirVal);
        addControl(effects, "ADBE Slider Control", prefix + "Power (%)", pwrVal);
        if (preset.accentColor && isText) {
            addColorControl(effects, prefix + "Accent Color", preset.accentColor);
        }
        addControl(effects, "ADBE Slider Control", prefix + "Random Seed", 1);

        if (preset.glow) {
            try {
                var glowEff = effects.addProperty("ADBE Glo2");
                glowEff.name = prefix + "Portal Glow";
                var thrProp = glowEff.property("ADBE Glo2-0002");
                if (thrProp !== null) {
                    var maxThr = (typeof thrProp.maxValue === "number" && thrProp.maxValue > 100) ? thrProp.maxValue : 100;
                    thrProp.setValue(Math.round(maxThr * 0.40));
                }
                var radProp = glowEff.property("ADBE Glo2-0003");
                if (radProp !== null) {
                    radProp.expression = buildGlowExpr(slotKey, true);
                }
                var intProp = glowEff.property("ADBE Glo2-0004");
                if (intProp !== null) {
                    intProp.expression = buildGlowExpr(slotKey, false);
                }
            } catch (eGlow) {}
        }

        if (!isText) {
            if (preset.blur && preset.blur > 0) {
                try {
                    var blurEff = effects.addProperty("ADBE Gaussian Blur 2");
                    blurEff.name = prefix + "Optical Blur";
                    var bProp = blurEff.property("ADBE Gaussian Blur 2-0001");
                    if (bProp !== null) {
                        var blurLeadVal = (typeof preset.blurLead === "number") ? preset.blurLead : 0.70;
                        bProp.expression = buildNonTextOpticalBlurExpr(slotKey, preset.blur, blurLeadVal);
                    }
                } catch (eBlur) {}
            }
            rebuildNonTextTransform(layer);
            return false;
        }

        var basedOn = resolveBasedOn(layer, opts.unitIdx, preset.unitHint);
        var hasLoop = (effects.property("TD LOOP - Sync to Comp") !== null);
        if (!hasLoop) {
            setTextMoreOptions(layer, basedOnToAnchorOpt(basedOn), [0, -30]);
        }

        if (preset.is3D) {
            try {
                layer.perCharacter3D = true;
            } catch (e3d) {}
        }

        var animatorsGroup = layer.property("ADBE Text Properties").property("ADBE Text Animators");
        var pwrFactorExpr = "(effect(\"" + prefix + "Power (%)\")(1).value / 100)";
        var sign = isOut ? -1 : 1;

        var pyVal = preset.py ? preset.py : 0;
        if (preset.pyFontMult) {
            var stats = getTextStats(layer);
            pyVal = Math.round(stats.fontSize * preset.pyFontMult);
        }

        var hasMotionProps = (
            preset.px || pyVal || typeof preset.sc === "number" ||
            preset.rot || preset.rotX || preset.skew || preset.track
        );

        if (hasMotionProps) {
            var motionAmt = buildInOutAmountExpr(slotKey, false, !!preset.isTypewriter, 1.0);
            var mProps = addExprAnimator(animatorsGroup, animPrefix + "Motion", basedOn, motionAmt);

            if (preset.px || pyVal) {
                var dx = (preset.px ? preset.px : 0) * sign;
                var dy = pyVal * sign;
                setPropValOrExpr(
                    mProps,
                    "ADBE Text Position 3D",
                    "var p = " + pwrFactorExpr + ";\n(value.length == 3) ? [" + dx + " * p, " + dy + " * p, value[2]] : [" + dx + " * p, " + dy + " * p];",
                    true
                );
            }
            if (typeof preset.sc === "number") {
                setPropValOrExpr(
                    mProps,
                    "ADBE Text Scale 3D",
                    "var p = " + pwrFactorExpr + ";\nvar s = 100 + (" + (preset.sc - 100) + ") * p;\n(value.length == 3) ? [s, s, value[2]] : [s, s];",
                    true
                );
            }
            if (preset.rot) {
                setPropValOrExpr(
                    mProps,
                    "ADBE Text Rotation",
                    "(" + (preset.rot * sign) + ") * " + pwrFactorExpr + ";",
                    true
                );
            }
            if (preset.rotX) {
                setPropValOrExpr(
                    mProps,
                    "ADBE Text Rotation X",
                    "(" + (preset.rotX * sign) + ") * " + pwrFactorExpr + ";",
                    true
                );
            }
            if (preset.skew) {
                setPropValOrExpr(
                    mProps,
                    "ADBE Text Skew",
                    "(" + (preset.skew * sign) + ") * " + pwrFactorExpr + ";",
                    true
                );
            }
            if (preset.track) {
                setPropValOrExpr(
                    mProps,
                    "ADBE Text Tracking Amount",
                    preset.track + " * " + pwrFactorExpr + ";",
                    true
                );
            }
        }

        if (typeof preset.op === "number") {
            var opLead = (typeof preset.opacityLead === "number") ? preset.opacityLead : 1.0;
            var opAmt = buildInOutAmountExpr(slotKey, true, !!preset.isTypewriter, opLead);
            var opProps = addExprAnimator(animatorsGroup, animPrefix + "Opacity", basedOn, opAmt);
            setPropValOrExpr(opProps, "ADBE Text Opacity", preset.op, false);
        }

        var hasOpticalProps = (preset.blur || preset.charOff || preset.accentColor);
        if (hasOpticalProps) {
            var optLead = (typeof preset.blurLead === "number") ? preset.blurLead : 1.0;
            var optAmt = buildInOutAmountExpr(slotKey, true, !!preset.isTypewriter, optLead);
            var oProps = addExprAnimator(animatorsGroup, animPrefix + "Optical", basedOn, optAmt);

            if (preset.blur) {
                setPropValOrExpr(
                    oProps,
                    "ADBE Text Blur",
                    "var b = Math.max(0, " + preset.blur + " * " + pwrFactorExpr + ");\n[b, b];",
                    true
                );
            }
            if (preset.accentColor) {
                setPropValOrExpr(
                    oProps,
                    "ADBE Text Fill Color",
                    "var c = effect(\"" + prefix + "Accent Color\")(1).value;\n[c[0], c[1], c[2], 1];",
                    true
                );
            }
            if (preset.charOff) {
                setPropValOrExpr(
                    oProps,
                    "ADBE Text Character Offset",
                    "Math.round(" + preset.charOff + " * " + pwrFactorExpr + ");",
                    true
                );
            }
        }

        if (preset.autoMatte) {
            addAutoMatte(comp, layer);
        }

        return true;
    }

    function applyLoopPreset(layer, preset, opts) {
        cleanSlot(layer, "LOOP");
        var isText = (layer instanceof TextLayer);
        var effects = layer.property("ADBE Effect Parade");
        var pwrFactor = Math.max(0, opts.power) / 100;
        var loopId = preset.loopId ? preset.loopId : preset.id;

        if (!isText) {
            addControl(effects, "ADBE Slider Control", "TD LOOP - Preset ID", loopId);
        }
        addControl(effects, "ADBE Checkbox Control", "TD LOOP - Sync to Comp", opts.sync ? 1 : 0);
        addControl(effects, "ADBE Slider Control", "TD LOOP - Cycles per Loop", Math.max(1, Math.round(opts.cycles)));
        addControl(effects, "ADBE Slider Control", "TD LOOP - Manual Dur (s)", 3);
        addControl(effects, "ADBE Slider Control", "TD LOOP - Power (%)", Math.max(0, opts.power));
        addControl(effects, "ADBE Slider Control", "TD LOOP - Height / Move", round2(preset.height * pwrFactor));
        addControl(effects, "ADBE Slider Control", "TD LOOP - Tilt / Twist", round2(preset.tilt * pwrFactor));
        addControl(effects, "ADBE Slider Control", "TD LOOP - Scale / Squash", round2(preset.scale * pwrFactor));
        if (isText) {
            addDropdownControl(effects, "TD LOOP - Direction", DIR_OPTIONS, clampNum(Math.round(opts.dir), 1, DIR_OPTIONS.length));
            addControl(effects, "ADBE Slider Control", "TD LOOP - Wave Spread", opts.spread);
            addControl(effects, "ADBE Slider Control", "TD LOOP - Random Seed", 1);
        }
        addControl(effects, "ADBE Slider Control", "TD LOOP - Phase Offset", 0);
        if (isText && preset.hasPulse) {
            addControl(effects, "ADBE Slider Control", "TD LOOP - Pulse Width", preset.pulseWidth);
        }

        if (!isText) {
            rebuildNonTextTransform(layer);
            return false;
        }

        var basedOn = resolveBasedOn(layer, opts.unitIdx, preset.unitHint);
        var alignY = (typeof preset.alignY === "number") ? preset.alignY : -30;
        setTextMoreOptions(layer, basedOnToAnchorOpt(basedOn), [0, alignY]);

        var animatorsGroup = layer.property("ADBE Text Properties").property("ADBE Text Animators");
        var pre = buildLoopPreamble();
        var pulsePre = buildLoopPulsePreamble();
        var props;

        if (loopId === 10) {
            // Apple Ambient Sheen [LOOP]
            props = addExprAnimator(
                animatorsGroup,
                "[TD-LOOP] Ambient Drift",
                basedOn,
                pre + "Math.sin(basePhase - unitPhase) * 100;"
            );
            setPropValOrExpr(props, "ADBE Text Position 3D", buildLoopPosExpr(), true);
            setPropValOrExpr(props, "ADBE Text Scale 3D", buildLoopScaleExpr(1, 1), true);
            setPropValOrExpr(
                props,
                "ADBE Text Tracking Amount",
                (preset.track ? preset.track : 3) + " * (effect(\"TD LOOP - Power (%)\")(1).value / 100);",
                true
            );

            props = addExprAnimator(
                animatorsGroup,
                "[TD-LOOP] Sheen Pass",
                basedOn,
                pulsePre +
                "var out = 0;\n" +
                "if (d < w) {\n" +
                "    out = Math.pow(Math.sin((d / w) * Math.PI), 2) * 100;\n" +
                "}\n" +
                "out;"
            );
            setPropValOrExpr(props, "ADBE Text Fill Brightness", preset.bright ? preset.bright : 28, false);

        } else if (loopId === 19) {
            // Golden Wave Float
            props = addExprAnimator(
                animatorsGroup,
                "[TD-LOOP] Wave Y",
                basedOn,
                pre + "Math.sin(basePhase - unitPhase) * 100;"
            );
            setPropValOrExpr(props, "ADBE Text Position 3D", buildLoopPosExpr(), true);

            props = addExprAnimator(
                animatorsGroup,
                "[TD-LOOP] Wave Tilt",
                basedOn,
                pre + "Math.cos(basePhase - unitPhase) * 100;"
            );
            setPropValOrExpr(props, "ADBE Text Rotation", buildLoopTiltExpr(1), true);

            props = addExprAnimator(
                animatorsGroup,
                "[TD-LOOP] Soft Squash",
                basedOn,
                pre + "Math.sin(basePhase - unitPhase - 0.5) * 100;"
            );
            setPropValOrExpr(props, "ADBE Text Scale 3D", buildLoopScaleExpr(-1, 1), true);

        } else if (loopId === 20) {
            // Bouncy Squash & Stretch
            props = addExprAnimator(
                animatorsGroup,
                "[TD-LOOP] Bounce Jump",
                basedOn,
                pulsePre +
                "var out = 0;\n" +
                "if (d < w) {\n" +
                "    out = Math.pow(Math.sin((d / w) * Math.PI), 0.85) * 100;\n" +
                "}\n" +
                "out;"
            );
            setPropValOrExpr(props, "ADBE Text Position 3D", buildLoopPosExpr(), true);

            props = addExprAnimator(
                animatorsGroup,
                "[TD-LOOP] Squash Stretch",
                basedOn,
                pulsePre +
                "var out = 0;\n" +
                "if (d < w) {\n" +
                "    var tv = d / w;\n" +
                "    out = Math.cos(tv * Math.PI * 2) * Math.sin(tv * Math.PI) * 100;\n" +
                "}\n" +
                "out;"
            );
            setPropValOrExpr(props, "ADBE Text Scale 3D", buildLoopScaleExpr(1, -1), true);

            props = addExprAnimator(
                animatorsGroup,
                "[TD-LOOP] Pop Tilt",
                basedOn,
                pulsePre +
                "var out = 0;\n" +
                "if (d < w) {\n" +
                "    out = ((textIndex % 2 == 0) ? 1 : -1) * Math.sin((d / w) * Math.PI) * 100;\n" +
                "}\n" +
                "out;"
            );
            setPropValOrExpr(props, "ADBE Text Rotation", buildLoopTiltExpr(1), true);

        } else if (loopId === 21) {
            // Rhythm Pulse
            props = addExprAnimator(
                animatorsGroup,
                "[TD-LOOP] Unit Pulse",
                basedOn,
                pulsePre +
                "var out = 0;\n" +
                "if (d < w) {\n" +
                "    out = Math.pow(Math.sin((d / w) * Math.PI), 1.5) * 100;\n" +
                "}\n" +
                "out;"
            );
            setPropValOrExpr(props, "ADBE Text Position 3D", buildLoopPosExpr(), true);
            setPropValOrExpr(props, "ADBE Text Scale 3D", buildLoopScaleExpr(1, 1), true);

            props = addExprAnimator(
                animatorsGroup,
                "[TD-LOOP] Pulse Tilt",
                basedOn,
                pulsePre +
                "var out = 0;\n" +
                "if (d < w) {\n" +
                "    out = ((textIndex % 2 == 0) ? -1 : 1) * Math.pow(Math.sin((d / w) * Math.PI), 1.5) * 100;\n" +
                "}\n" +
                "out;"
            );
            setPropValOrExpr(props, "ADBE Text Rotation", buildLoopTiltExpr(1), true);

        } else if (loopId === 22) {
            // Luxury Shimmer & Breath
            props = addExprAnimator(
                animatorsGroup,
                "[TD-LOOP] Warm Breath",
                4,
                pre + "Math.sin(basePhase - (textIndex - 1) * 0.6) * 100;"
            );
            setPropValOrExpr(props, "ADBE Text Position 3D", buildLoopPosExpr(), true);
            setPropValOrExpr(
                props,
                "ADBE Text Tracking Amount",
                "effect(\"TD LOOP - Scale / Squash\")(1).value * 1.2 * (effect(\"TD LOOP - Power (%)\")(1).value / 100);",
                true
            );

            props = addExprAnimator(
                animatorsGroup,
                "[TD-LOOP] Luxury Shimmer",
                basedOn,
                pulsePre +
                "var out = 0;\n" +
                "if (d < w) {\n" +
                "    out = Math.pow(Math.sin((d / w) * Math.PI), 2) * 100;\n" +
                "}\n" +
                "out;"
            );
            setPropValOrExpr(props, "ADBE Text Fill Brightness", preset.bright ? preset.bright : 35, false);
            setPropValOrExpr(props, "ADBE Text Scale 3D", buildLoopScaleExpr(1, 1), true);
            setPropValOrExpr(props, "ADBE Text Rotation", buildLoopTiltExpr(1), true);

        } else if (loopId === 23) {
            // Retro Rubber Sway
            props = addExprAnimator(
                animatorsGroup,
                "[TD-LOOP] Rubber Skew",
                basedOn,
                pre + "Math.sin(basePhase - unitPhase) * 100;"
            );
            setPropValOrExpr(props, "ADBE Text Skew", buildLoopTiltExpr(1), true);
            setPropValOrExpr(props, "ADBE Text Rotation", buildLoopTiltExpr(0.35), true);

            props = addExprAnimator(
                animatorsGroup,
                "[TD-LOOP] Orbital Bob",
                basedOn,
                pre + "Math.cos(basePhase - unitPhase) * 100;"
            );
            setPropValOrExpr(props, "ADBE Text Position 3D", buildLoopPosExpr(), true);
            setPropValOrExpr(props, "ADBE Text Scale 3D", buildLoopScaleExpr(1, -1), true);

        } else if (loopId === 24) {
            // Organic Wiggle Drift
            var seedPhase = "var ph = textIndex * 2.39996 + seed * 1.7;\n";
            props = addExprAnimator(
                animatorsGroup,
                "[TD-LOOP] Wiggle Pos",
                basedOn,
                pre + seedPhase +
                "(Math.sin(basePhase + ph) * 0.55 + Math.sin(basePhase * 2 + ph * 1.7) * 0.30 + Math.cos(basePhase * 3 + ph * 2.3) * 0.15) * 100;"
            );
            setPropValOrExpr(props, "ADBE Text Position 3D", buildLoopPosExpr(), true);

            props = addExprAnimator(
                animatorsGroup,
                "[TD-LOOP] Wiggle Rot",
                basedOn,
                pre + seedPhase +
                "(Math.cos(basePhase + ph * 1.3) * 0.60 + Math.sin(basePhase * 2 + ph * 2.1) * 0.40) * 100;"
            );
            setPropValOrExpr(props, "ADBE Text Rotation", buildLoopTiltExpr(1), true);

            props = addExprAnimator(
                animatorsGroup,
                "[TD-LOOP] Wiggle Scale",
                basedOn,
                pre + seedPhase +
                "(Math.sin(basePhase + ph * 0.8 + 1.2) * 0.65 + Math.cos(basePhase * 2 + ph * 1.5) * 0.35) * 100;"
            );
            setPropValOrExpr(props, "ADBE Text Scale 3D", buildLoopScaleExpr(1, 1), true);
        }

        return true;
    }

    function mapLegacyEaseToV12(oldVal) {
        var idx = Math.round(oldVal);
        var map = [4, 5, 6, 7, 8, 9, 10];
        if (idx >= 1 && idx <= map.length) {
            return map[idx - 1];
        }
        return 1;
    }

    function mapV12EaseToLegacy(newVal) {
        var idx = Math.round(newVal);
        if (idx <= 4) { return 1; }
        if (idx >= 5 && idx <= 10) { return idx - 3; }
        return 1;
    }

    function readEffectNum(effects, name) {
        var p = effects.property(name);
        if (p !== null) {
            try {
                return Number(p.property(1).value);
            } catch (e) {}
        }
        return null;
    }

    function writeEffectNum(effects, name, val) {
        var p = effects.property(name);
        if (p !== null) {
            try {
                p.property(1).setValue(val);
                return true;
            } catch (e) {}
        }
        return false;
    }

    function readSlotControls(layer, slotKey) {
        var effects = layer.property("ADBE Effect Parade");
        if (effects === null) {
            return null;
        }
        if (slotKey === "LOOP") {
            var sync = readEffectNum(effects, "TD LOOP - Sync to Comp");
            var cyc = readEffectNum(effects, "TD LOOP - Cycles per Loop");
            var pwrL = readEffectNum(effects, "TD LOOP - Power (%)");
            if (sync === null && cyc === null && pwrL === null) {
                return null;
            }
            var spr = readEffectNum(effects, "TD LOOP - Wave Spread");
            var dirL = readEffectNum(effects, "TD LOOP - Direction");
            return {
                slot: "LOOP",
                sync: (sync === null) ? true : (sync === 1),
                cycles: (cyc === null) ? 4 : Math.max(1, Math.round(cyc)),
                power: (pwrL === null) ? 100 : Math.max(0, pwrL),
                spread: (spr === null) ? 0.45 : Math.max(0, spr),
                dir: (dirL === null) ? 1 : clampNum(Math.round(dirL), 1, DIR_OPTIONS.length)
            };
        }

        var prefix = (slotKey === "OUT") ? "TD OUT - " : "TD IN - ";
        var dur = readEffectNum(effects, prefix + "Duration (s)");
        if (dur === null) {
            return null;
        }
        var easeV = readEffectNum(effects, prefix + "Ease Curve");
        if (easeV === null) {
            var legEase = readEffectNum(effects, prefix + "Ease Mode");
            easeV = (legEase !== null) ? mapLegacyEaseToV12(legEase) : 1;
        }
        var tenV = readEffectNum(effects, prefix + "Ease Tension (%)");
        var stagV = readEffectNum(effects, prefix + "Stagger (%)");
        var dirV = readEffectNum(effects, prefix + "Direction");
        var pwrV = readEffectNum(effects, prefix + "Power (%)");

        return {
            slot: slotKey,
            dur: clampNum(dur, 0.05, 10),
            ease: clampNum(Math.round(easeV), 1, EASE_OPTIONS.length),
            tension: (tenV === null) ? 100 : clampNum(Math.round(tenV), 25, 150),
            stagger: (stagV === null) ? 48 : clampNum(Math.round(stagV), 0, 95),
            dir: (dirV === null) ? 1 : clampNum(Math.round(dirV), 1, DIR_OPTIONS.length),
            power: (pwrV === null) ? 100 : clampNum(Math.round(pwrV), 0, 200)
        };
    }

    function updateSlotControlsOnLayer(layer, slotKey, opts) {
        var effects = layer.property("ADBE Effect Parade");
        if (effects === null) {
            return false;
        }
        if (slotKey === "LOOP") {
            var hasLoop = (effects.property("TD LOOP - Sync to Comp") !== null || effects.property("TD LOOP - Cycles per Loop") !== null);
            if (!hasLoop) {
                return false;
            }
            writeEffectNum(effects, "TD LOOP - Sync to Comp", opts.sync ? 1 : 0);
            writeEffectNum(effects, "TD LOOP - Cycles per Loop", Math.max(1, Math.round(opts.cycles)));
            writeEffectNum(effects, "TD LOOP - Power (%)", Math.max(0, opts.power));
            writeEffectNum(effects, "TD LOOP - Direction", clampNum(Math.round(opts.dir), 1, DIR_OPTIONS.length));
            writeEffectNum(effects, "TD LOOP - Wave Spread", Math.max(0, opts.spread));
            return true;
        }

        var prefix = (slotKey === "OUT") ? "TD OUT - " : "TD IN - ";
        if (effects.property(prefix + "Duration (s)") === null) {
            return false;
        }
        writeEffectNum(effects, prefix + "Duration (s)", Math.max(0.05, opts.dur));
        if (!writeEffectNum(effects, prefix + "Ease Curve", clampNum(Math.round(opts.ease), 1, EASE_OPTIONS.length))) {
            writeEffectNum(effects, prefix + "Ease Mode", mapV12EaseToLegacy(opts.ease));
        }
        writeEffectNum(effects, prefix + "Ease Tension (%)", clampNum(Math.round(opts.tension), 25, 150));
        writeEffectNum(effects, prefix + "Stagger (%)", clampNum(Math.round(opts.stagger), 0, 95));
        writeEffectNum(effects, prefix + "Direction", clampNum(Math.round(opts.dir), 1, DIR_OPTIONS.length));
        writeEffectNum(effects, prefix + "Power (%)", Math.max(0, opts.power));
        return true;
    }

    // -------------------------------------------------------------------------
    // Motion Utilities (Tab 4: Tools)
    // -------------------------------------------------------------------------

    function centerLayerAnchor(comp, layer) {
        if (typeof layer.sourceRectAtTime !== "function") {
            return false;
        }
        var rect = layer.sourceRectAtTime(comp.time, false);
        if (!rect || (rect.width === 0 && rect.height === 0)) {
            return false;
        }
        var tr = layer.property("ADBE Transform Group");
        var ancProp = tr.property("ADBE Anchor Point");
        var posProp = tr.property("ADBE Position");
        var scProp = tr.property("ADBE Scale");
        var rotProp = tr.property("ADBE Rotate Z");

        var oldAnc = ancProp.value;
        var newX = rect.left + rect.width * 0.5;
        var newY = rect.top + rect.height * 0.5;
        var dx = newX - oldAnc[0];
        var dy = newY - oldAnc[1];

        var sc = scProp.value;
        var sx = sc[0] / 100;
        var sy = sc[1] / 100;
        var rad = (rotProp.value * Math.PI) / 180;
        var cosR = Math.cos(rad);
        var sinR = Math.sin(rad);

        var wx = dx * sx * cosR - dy * sy * sinR;
        var wy = dx * sx * sinR + dy * sy * cosR;

        ancProp.setValue((oldAnc.length === 3) ? [newX, newY, oldAnc[2]] : [newX, newY]);

        if (posProp.dimensionsSeparated) {
            var px = tr.property("ADBE Position_0");
            var py = tr.property("ADBE Position_1");
            px.setValue(px.value + wx);
            py.setValue(py.value + wy);
        } else {
            var oldPos = posProp.value;
            posProp.setValue((oldPos.length === 3) ? [oldPos[0] + wx, oldPos[1] + wy, oldPos[2]] : [oldPos[0] + wx, oldPos[1] + wy]);
        }
        return true;
    }

    function offsetLayerPosition(layer, wx, wy) {
        var tr = layer.property("ADBE Transform Group");
        var posProp = tr.property("ADBE Position");
        if (posProp.dimensionsSeparated) {
            var px = tr.property("ADBE Position_0");
            var py = tr.property("ADBE Position_1");
            px.setValue(px.value + wx);
            py.setValue(py.value + wy);
        } else {
            var oldPos = posProp.value;
            posProp.setValue((oldPos.length === 3) ? [oldPos[0] + wx, oldPos[1] + wy, oldPos[2]] : [oldPos[0] + wx, oldPos[1] + wy]);
        }
    }

    function splitTextToLines(comp, layer) {
        if (!(layer instanceof TextLayer)) {
            return 0;
        }
        var docProp = layer.property("ADBE Text Properties").property("ADBE Text Document");
        var origDoc = docProp.value;
        var rawLines = String(origDoc.text || "").split(/\r\n|\r|\n/);

        var validLines = [];
        var i;
        for (i = 0; i < rawLines.length; i++) {
            if (trimStr(rawLines[i]).length > 0) {
                validLines.push({ idx: i, text: rawLines[i] });
            }
        }
        if (validLines.length <= 1) {
            return 0;
        }

        var fontSize = (origDoc.fontSize && origDoc.fontSize > 0) ? origDoc.fontSize : 60;
        var lead = fontSize * 1.2;
        try {
            if (!origDoc.autoLeading && origDoc.leading > 0) {
                lead = origDoc.leading;
            }
        } catch (eLead) {}

        var tr = layer.property("ADBE Transform Group");
        var sc = tr.property("ADBE Scale").value;
        var sy = sc[1] / 100;
        var rad = (tr.property("ADBE Rotate Z").value * Math.PI) / 180;
        var sinR = Math.sin(rad);
        var cosR = Math.cos(rad);

        var created = 0;
        for (i = validLines.length - 1; i >= 0; i--) {
            var item = validLines[i];
            var dup = layer.duplicate();
            dup.name = layer.name + " [L" + (i + 1) + "]";
            var dupDocProp = dup.property("ADBE Text Properties").property("ADBE Text Document");
            var dupDoc = dupDocProp.value;
            dupDoc.text = item.text;
            dupDocProp.setValue(dupDoc);

            var dyLocal = item.idx * lead;
            var wx = -dyLocal * sy * sinR;
            var wy = dyLocal * sy * cosR;
            offsetLayerPosition(dup, wx, wy);
            created++;
        }

        layer.enabled = false;
        return created;
    }

    function splitTextToWords(comp, layer) {
        if (!(layer instanceof TextLayer)) {
            return 0;
        }
        var docProp = layer.property("ADBE Text Properties").property("ADBE Text Document");
        var origDoc = docProp.value;
        var rawLines = String(origDoc.text || "").split(/\r\n|\r|\n/);

        var wordItems = [];
        var lIdx, m;
        for (lIdx = 0; lIdx < rawLines.length; lIdx++) {
            var lineStr = rawLines[lIdx];
            var re = /\S+/g;
            var match;
            while ((match = re.exec(lineStr)) !== null) {
                wordItems.push({
                    lineIdx: lIdx,
                    lineStr: lineStr,
                    prefix: lineStr.substring(0, match.index),
                    word: match[0]
                });
            }
        }

        if (wordItems.length <= 1) {
            return 0;
        }

        var fontSize = (origDoc.fontSize && origDoc.fontSize > 0) ? origDoc.fontSize : 60;
        var lead = fontSize * 1.2;
        try {
            if (!origDoc.autoLeading && origDoc.leading > 0) {
                lead = origDoc.leading;
            }
        } catch (eLead) {}

        var tr = layer.property("ADBE Transform Group");
        var sc = tr.property("ADBE Scale").value;
        var sx = sc[0] / 100;
        var sy = sc[1] / 100;
        var rad = (tr.property("ADBE Rotate Z").value * Math.PI) / 180;
        var sinR = Math.sin(rad);
        var cosR = Math.cos(rad);
        var tNow = comp.time;

        var measLayer = layer.duplicate();
        var measDocProp = measLayer.property("ADBE Text Properties").property("ADBE Text Document");
        var lineRects = {};

        var created = 0;
        for (m = wordItems.length - 1; m >= 0; m--) {
            var wItem = wordItems[m];
            var lKey = String(wItem.lineIdx);
            if (!lineRects[lKey]) {
                var mDocFull = measDocProp.value;
                mDocFull.text = wItem.lineStr;
                measDocProp.setValue(mDocFull);
                lineRects[lKey] = measLayer.sourceRectAtTime(tNow, false);
            }
            var rFull = lineRects[lKey];

            var mDocComb = measDocProp.value;
            mDocComb.text = wItem.prefix + wItem.word;
            measDocProp.setValue(mDocComb);
            var rComb = measLayer.sourceRectAtTime(tNow, false);

            var mDocWord = measDocProp.value;
            mDocWord.text = wItem.word;
            measDocProp.setValue(mDocWord);
            var rWord = measLayer.sourceRectAtTime(tNow, false);

            var dxLocal = (rFull.left + rComb.width - rWord.width) - rWord.left;
            var dyLocal = wItem.lineIdx * lead;

            var dup = layer.duplicate();
            dup.name = layer.name + " [W" + (m + 1) + ": " + wItem.word + "]";
            var dDocProp = dup.property("ADBE Text Properties").property("ADBE Text Document");
            var dDoc = dDocProp.value;
            dDoc.text = wItem.word;
            dDocProp.setValue(dDoc);

            var wx = dxLocal * sx * cosR - dyLocal * sy * sinR;
            var wy = dxLocal * sx * sinR + dyLocal * sy * cosR;
            offsetLayerPosition(dup, wx, wy);
            created++;
        }

        measLayer.remove();
        layer.enabled = false;
        return created;
    }

    function upsertMarker(markerProp, commentTag, targetTime) {
        var i;
        var foundIdx = -1;
        for (i = 1; i <= markerProp.numKeys; i++) {
            var c = trimStr(markerProp.keyValue(i).comment).toUpperCase();
            if (c === commentTag || c.indexOf(commentTag + " ") === 0) {
                foundIdx = i;
                break;
            }
        }
        if (foundIdx > 0) {
            markerProp.removeKey(foundIdx);
        }
        markerProp.setValueAtTime(targetTime, new MarkerValue(commentTag));
    }

    function addInOutMarkers(layer) {
        var markerProp = layer.property("ADBE Marker");
        if (markerProp === null) {
            return false;
        }
        var inTime = layer.inPoint;
        var outTime = Math.max(inTime + 0.5, layer.outPoint - 0.8);
        upsertMarker(markerProp, "IN", inTime);
        upsertMarker(markerProp, "OUT", outTime);
        return true;
    }

    // -------------------------------------------------------------------------
    // Self-Updater & Settings Helpers (Strict ES3, Zero Dependencies)
    // -------------------------------------------------------------------------

    function extractJsonString(jsonText, key) {
        var re = new RegExp("\"" + key + "\"\\s*:\\s*\"((?:\\\\.|[^\"\\\\])*)\"");
        var m = re.exec(String(jsonText));
        if (!m || m.length < 2) {
            return "";
        }
        var raw = m[1];
        var out = "";
        var i;
        for (i = 0; i < raw.length; i++) {
            var ch = raw.charAt(i);
            if (ch === "\\" && i + 1 < raw.length) {
                var nx = raw.charAt(i + 1);
                i++;
                if (nx === "n") { out += "\n"; }
                else if (nx === "r") { out += "\r"; }
                else if (nx === "t") { out += "\t"; }
                else { out += nx; }
            } else {
                out += ch;
            }
        }
        return out;
    }

    function compareSemver(a, b) {
        var pa = String(a).replace(/^v/i, "").split(".");
        var pb = String(b).replace(/^v/i, "").split(".");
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

    function hasNetworkPermission() {
        try {
            return app.preferences.getPrefAsLong("Main Pref Section", "Pref_SCRIPTING_FILE_NETWORK_SECURITY") === 1;
        } catch (err) {
            return false;
        }
    }

    function getSetting(key, defaultVal) {
        try {
            if (app.settings.haveSetting(SETTINGS_SECTION, key)) {
                return String(app.settings.getSetting(SETTINGS_SECTION, key));
            }
        } catch (err) {}
        return defaultVal;
    }

    function saveSetting(key, val) {
        try {
            app.settings.saveSetting(SETTINGS_SECTION, key, String(val));
        } catch (err) {}
    }

    function readUtf8File(fileObj) {
        if (!fileObj || !fileObj.exists) {
            return "";
        }
        var content = "";
        try {
            fileObj.encoding = "UTF-8";
            if (fileObj.open("r")) {
                content = fileObj.read();
                fileObj.close();
            }
        } catch (err) {
            try { fileObj.close(); } catch (e2) {}
            return "";
        }
        return content;
    }

    function hasUnsafeShellChars(str) {
        return /["\x60$;|&\r\n]/.test(String(str));
    }

    function downloadToFile(url, destFile) {
        if (String(url).indexOf(REPO_RAW_BASE) !== 0) {
            return false;
        }
        if (hasUnsafeShellChars(url) || hasUnsafeShellChars(destFile.fsName)) {
            return false;
        }
        var sep = (url.indexOf("?") < 0) ? "?" : "&";
        var cacheBusted = url + sep + "t=" + (new Date()).getTime();
        try {
            if (destFile.exists) {
                destFile.remove();
            }
        } catch (eRm) {}

        var isWin = (typeof $ !== "undefined" && $.os && $.os.indexOf("Windows") >= 0);
        try {
            if (isWin) {
                var curlWin = new File("C:/Windows/System32/curl.exe");
                if (curlWin.exists) {
                    system.callSystem("\"" + curlWin.fsName + "\" -fsSL --connect-timeout 4 --max-time 10 \"" + cacheBusted + "\" -o \"" + destFile.fsName + "\"");
                } else {
                    var psUrl = cacheBusted.replace(/'/g, "''");
                    var psDest = destFile.fsName.replace(/'/g, "''");
                    system.callSystem("powershell -NoProfile -WindowStyle Hidden -Command \"Invoke-WebRequest -UseBasicParsing -TimeoutSec 10 -Uri '" + psUrl + "' -OutFile '" + psDest + "'\"");
                }
            } else {
                system.callSystem("/usr/bin/curl -fsSL --connect-timeout 4 --max-time 10 \"" + cacheBusted + "\" -o \"" + destFile.fsName + "\"");
            }
        } catch (err) {
            return false;
        }
        return (destFile.exists && destFile.length > 0);
    }

    function checkForUpdate(silentMode) {
        if (!hasNetworkPermission()) {
            return {
                ok: false,
                noPerm: true,
                message: silentMode
                    ? ""
                    : "Enable AE permission first: Edit > Preferences > Scripting & Expressions > Allow Scripts to Write Files and Access Network."
            };
        }

        var tmpJson = new File(Folder.temp.fsName + "/TypeDeck_version.json");
        var fetched = downloadToFile(VERSION_URL, tmpJson);
        if (!fetched) {
            try { if (tmpJson.exists) { tmpJson.remove(); } } catch (eRm1) {}
            return {
                ok: false,
                noPerm: false,
                message: "Failed to check GitHub for updates (check your internet connection)."
            };
        }

        var raw = readUtf8File(tmpJson);
        try { if (tmpJson.exists) { tmpJson.remove(); } } catch (eRm2) {}

        var remoteVer = extractJsonString(raw, "version");
        var dlUrl = extractJsonString(raw, "downloadUrl");
        var changelog = extractJsonString(raw, "changelog");
        if (!dlUrl) {
            dlUrl = DEFAULT_DOWNLOAD_URL;
        }

        if (!remoteVer) {
            return {
                ok: false,
                noPerm: false,
                message: "Invalid version.json format returned from GitHub."
            };
        }

        saveSetting("lastUpdateCheckMs", String((new Date()).getTime()));
        var hasUpd = compareSemver(remoteVer, SCRIPT_VERSION) > 0;
        return {
            ok: true,
            hasUpdate: hasUpd,
            remoteVersion: remoteVer,
            downloadUrl: dlUrl,
            changelog: changelog,
            message: hasUpd
                ? ("Update v" + remoteVer + " is available!")
                : ("Up to date (v" + SCRIPT_VERSION + ").")
        };
    }

    function isValidTypeDeckPayload(content) {
        return (
            typeof content === "string" &&
            content.length > 5000 &&
            content.indexOf("var SCRIPT_NAME = \"TypeDeck\";") >= 0 &&
            content.indexOf("function buildUI(") >= 0 &&
            content.indexOf("buildUI(thisObj);") >= 0
        );
    }

    function installUpdate(downloadUrl, remoteVersion) {
        if (!hasNetworkPermission()) {
            return {
                ok: false,
                message: "Enable AE permission first: Edit > Preferences > Scripting & Expressions > Allow Scripts to Write Files and Access Network."
            };
        }
        var targetUrl = downloadUrl ? downloadUrl : DEFAULT_DOWNLOAD_URL;
        if (targetUrl.indexOf(REPO_RAW_BASE) !== 0) {
            return {
                ok: false,
                message: "Update URL rejected (must come from official khallure/TypeDeck-AE repository)."
            };
        }

        var tmpJsx = new File(Folder.temp.fsName + "/TypeDeck_update.jsx");
        var fetched = downloadToFile(targetUrl, tmpJsx);
        if (!fetched) {
            try { if (tmpJsx.exists) { tmpJsx.remove(); } } catch (eRm1) {}
            return {
                ok: false,
                message: "Failed to download latest TypeDeck.jsx from GitHub."
            };
        }

        var newContent = readUtf8File(tmpJsx);
        try { if (tmpJsx.exists) { tmpJsx.remove(); } } catch (eRm2) {}

        if (!isValidTypeDeckPayload(newContent)) {
            return {
                ok: false,
                message: "Downloaded file is corrupted or invalid. Local TypeDeck.jsx was not overwritten."
            };
        }

        var selfPath = (typeof $ !== "undefined" && $.fileName) ? String($.fileName) : "";
        if (!selfPath) {
            return {
                ok: false,
                message: "Active script file path not detected. Please re-run the installer from the repository."
            };
        }
        var selfFile = new File(selfPath);
        if (!selfFile.exists) {
            return {
                ok: false,
                message: "Active script file not found at: " + selfPath
            };
        }

        try {
            var bakFile = new File(selfFile.fsName + ".bak");
            selfFile.copy(bakFile);
        } catch (eBak) {}

        try {
            selfFile.encoding = "UTF-8";
            if (!selfFile.open("w")) {
                return {
                    ok: false,
                    readOnly: true,
                    message: "No write permission for " + selfFile.fsName + " (may be in Program Files). Run install-windows.bat (User Scope) once to enable admin-free auto-updates."
                };
            }
            selfFile.write(newContent);
            selfFile.close();
        } catch (err) {
            try { selfFile.close(); } catch (eClose) {}
            return {
                ok: false,
                message: "Failed to save update to disk: " + err.toString()
            };
        }

        return {
            ok: true,
            version: remoteVersion
        };
    }

    // -------------------------------------------------------------------------
    // Live Preview & Speed-Graph Rendering Engine
    // -------------------------------------------------------------------------

    function computePreviewUnits(sampleStr, unitIdx, unitHint) {
        var cleanWs = trimStr(sampleStr).replace(/\s+/g, " ");
        var wordsArr = cleanWs.length > 0 ? cleanWs.split(" ") : [sampleStr];
        var stats = {
            lines: 1,
            words: wordsArr.length,
            nonSpaceChars: Math.max(1, sampleStr.replace(/\s+/g, "").length),
            fontSize: 24
        };
        var basedOn = resolveBasedOnFromStats(stats, unitIdx, unitHint);
        var tokens = [];
        var i;
        if (basedOn === 4) {
            tokens.push({ txt: sampleStr, isSpace: false });
        } else if (basedOn === 3) {
            for (i = 0; i < wordsArr.length; i++) {
                if (i > 0) {
                    tokens.push({ txt: " ", isSpace: true });
                }
                tokens.push({ txt: wordsArr[i], isSpace: false });
            }
        } else if (basedOn === 1) {
            for (i = 0; i < sampleStr.length; i++) {
                tokens.push({ txt: sampleStr.charAt(i), isSpace: false });
            }
        } else {
            for (i = 0; i < sampleStr.length; i++) {
                var ch = sampleStr.charAt(i);
                tokens.push({ txt: ch, isSpace: (ch === " ") });
            }
        }

        var activeTotal = 0;
        for (i = 0; i < tokens.length; i++) {
            if (!tokens[i].isSpace) {
                activeTotal++;
            }
        }
        return {
            basedOn: basedOn,
            tokens: tokens,
            activeTotal: Math.max(1, activeTotal)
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
            var rHash = Math.sin(idx * 12.9898 + seed * 78.233) * 43758.5453;
            return (n <= 1) ? 0 : (rHash - Math.floor(rHash));
        }
        if (dirMode === 6) {
            return 0;
        }
        return norm;
    }

    function measureTextBox(g, txt, font, fallbackSz) {
        var str = String(txt || "");
        var sz = (typeof fallbackSz === "number" && fallbackSz > 0) ? fallbackSz : 14;
        var mw = 0;
        var mh = 0;
        try {
            var m = g.measureString(str, font);
            if (m !== null && typeof m !== "undefined") {
                if (typeof m.width === "number" && m.width > 0) {
                    mw = m.width;
                } else if (typeof m[0] === "number" && m[0] > 0) {
                    mw = m[0];
                }
                if (typeof m.height === "number" && m.height > 0) {
                    mh = m.height;
                } else if (typeof m[1] === "number" && m[1] > 0) {
                    mh = m[1];
                }
            }
        } catch (eMeas) {}
        if (mw <= 0) {
            mw = Math.max(1, str.length) * sz * 0.56;
        }
        if (str === " ") {
            mw = Math.max(mw, sz * 0.34);
        }
        if (mh <= 0) {
            mh = sz * 1.25;
        }
        return { width: mw, height: mh };
    }

    function drawSpeedGraphTile(canvas, easeMode, tensionPct, playheadProgress) {
        var g = canvas.graphics;
        var w = (canvas.size && canvas.size.width) ? canvas.size.width : 104;
        var h = (canvas.size && canvas.size.height) ? canvas.size.height : 114;
        if (w < 20 || h < 20) {
            return;
        }

        try {
            var bgBrush = g.newBrush(g.BrushType.SOLID_COLOR, [0.10, 0.10, 0.12, 1]);
            g.newPath();
            g.rectPath(0, 0, w, h);
            g.fillPath(bgBrush);

            var borderPen = g.newPen(g.PenType.SOLID_COLOR, [0.24, 0.25, 0.29, 1], 1);
            g.newPath();
            g.rectPath(0.5, 0.5, w - 1, h - 1);
            g.strokePath(borderPen);

            var padL = 7;
            var padR = 7;
            var padT = 8;
            var padB = 18;
            var plotW = Math.max(10, w - padL - padR);
            var plotH = Math.max(10, h - padT - padB);

            // Subtle 25/50/75% grid lines
            var gridPen = g.newPen(g.PenType.SOLID_COLOR, [0.17, 0.18, 0.21, 1], 1);
            var gi;
            for (gi = 1; gi <= 3; gi++) {
                var gx = padL + plotW * (gi * 0.25);
                var gy = padT + plotH * (gi * 0.25);
                g.newPath();
                g.moveTo(gx, padT);
                g.lineTo(gx, padT + plotH);
                g.strokePath(gridPen);
                g.newPath();
                g.moveTo(padL, gy);
                g.lineTo(padL + plotW, gy);
                g.strokePath(gridPen);
            }

            // Sample Speed v(t) and Value e(t) across 48 steps
            var steps = 48;
            var speeds = [];
            var vals = [];
            var maxSp = 0.2;
            var minSp = 0;
            var i;
            for (i = 0; i <= steps; i++) {
                var u = i / steps;
                var sp = evalEaseSpeedLocal(u, easeMode, tensionPct);
                var vl = evalEaseLocal(u, easeMode, tensionPct);
                speeds.push(sp);
                vals.push(vl);
                if (sp > maxSp) { maxSp = sp; }
                if (sp < minSp) { minSp = sp; }
            }
            var spRange = Math.max(0.5, maxSp - minSp);
            var zeroY = padT + plotH - ((0 - minSp) / spRange) * plotH * 0.92 - plotH * 0.04;

            // Zero-speed baseline if curve dips negative (spring/elastic/overshoot)
            if (minSp < -0.05) {
                var basePen = g.newPen(g.PenType.SOLID_COLOR, [0.28, 0.30, 0.36, 1], 1);
                g.newPath();
                g.moveTo(padL, zeroY);
                g.lineTo(padL + plotW, zeroY);
                g.strokePath(basePen);
            }

            // Dashed Amber-Gold Value Curve e(t) (0% -> 100%)
            var goldPen = g.newPen(g.PenType.SOLID_COLOR, [0.80, 0.60, 0.18, 0.90], 1.5);
            for (i = 0; i < steps; i++) {
                if (i % 3 === 2) {
                    continue;
                }
                var vx0 = padL + (i / steps) * plotW;
                var vx1 = padL + ((i + 1) / steps) * plotW;
                var vy0 = padT + plotH - clampNum(vals[i], -0.15, 1.25) * plotH * 0.85 - plotH * 0.06;
                var vy1 = padT + plotH - clampNum(vals[i + 1], -0.15, 1.25) * plotH * 0.85 - plotH * 0.06;
                g.newPath();
                g.moveTo(vx0, vy0);
                g.lineTo(vx1, vy1);
                g.strokePath(goldPen);
            }

            // Solid Bright Blue Speed Curve v(t)
            var bluePen = g.newPen(g.PenType.SOLID_COLOR, [0.28, 0.65, 1.0, 1], 2.2);
            g.newPath();
            for (i = 0; i <= steps; i++) {
                var sx = padL + (i / steps) * plotW;
                var sy = padT + plotH - ((speeds[i] - minSp) / spRange) * plotH * 0.90 - plotH * 0.05;
                if (i === 0) {
                    g.moveTo(sx, sy);
                } else {
                    g.lineTo(sx, sy);
                }
            }
            g.strokePath(bluePen);

            // Live Playhead synced with Preview
            var prog = clampNum(playheadProgress, 0, 1);
            var px = padL + prog * plotW;
            var pSp = evalEaseSpeedLocal(prog, easeMode, tensionPct);
            var py = padT + plotH - ((pSp - minSp) / spRange) * plotH * 0.90 - plotH * 0.05;

            var phLinePen = g.newPen(g.PenType.SOLID_COLOR, [0.45, 0.75, 1.0, 0.30], 1);
            g.newPath();
            g.moveTo(px, padT);
            g.lineTo(px, padT + plotH);
            g.strokePath(phLinePen);

            var dotBrush = g.newBrush(g.BrushType.SOLID_COLOR, [1, 1, 1, 1]);
            g.newPath();
            g.ellipsePath(px - 2.5, py - 2.5, 5, 5);
            g.fillPath(dotBrush);

            // Micro Legend
            var legFont = null;
            try {
                legFont = ScriptUI.newFont("Arial", "REGULAR", 8);
            } catch (eLF) {
                legFont = g.font;
            }
            var blueTxtPen = g.newPen(g.PenType.SOLID_COLOR, [0.36, 0.72, 1.0, 1], 1);
            var goldTxtPen = g.newPen(g.PenType.SOLID_COLOR, [0.85, 0.65, 0.22, 1], 1);
            g.drawString("- Speed", blueTxtPen, 6, h - 13, legFont);
            g.drawString("-- Curve", goldTxtPen, Math.max(46, w - 48), h - 13, legFont);
        } catch (err) {}
    }

    // -------------------------------------------------------------------------
    // ScriptUI Dockable Panel
    // -------------------------------------------------------------------------

    function buildUI(obj) {
        var win = (obj instanceof Panel)
            ? obj
            : new Window("palette", SCRIPT_NAME + " v" + SCRIPT_VERSION, undefined, { resizeable: true });

        win.orientation = "column";
        win.alignChildren = ["fill", "top"];
        win.spacing = 6;
        win.margins = 10;
        win.minimumSize = [360, 500];

        // Font Cache for Preview ("Poppins" with clean system fallbacks)
        var previewFontCache = {};
        var resolvedFamilyName = null;
        function getPreviewFont(sz, isBold) {
            var cSize = Math.max(8, Math.min(42, Math.round(sz)));
            var style = isBold ? "BOLD" : "REGULAR";
            var key = style + "_" + cSize;
            if (previewFontCache[key]) {
                return previewFontCache[key];
            }
            var f = null;
            if (!resolvedFamilyName) {
                var candidates = ["Poppins", "Poppins-Bold", "Segoe UI", "Arial"];
                var ci;
                for (ci = 0; ci < candidates.length; ci++) {
                    try {
                        var testF = ScriptUI.newFont(candidates[ci], style, cSize);
                        if (testF) {
                            resolvedFamilyName = candidates[ci];
                            f = testF;
                            break;
                        }
                    } catch (eCand) {}
                }
            } else {
                try {
                    f = ScriptUI.newFont(resolvedFamilyName, style, cSize);
                } catch (eRF) {}
            }
            if (!f) {
                try {
                    f = win.graphics.font;
                } catch (eWF) {}
            }
            previewFontCache[key] = f;
            return f;
        }

        // Header: TypeDeck + watermark "by khallure studios" + v1.2.0
        var hdr = win.add("group");
        hdr.orientation = "row";
        hdr.alignChildren = ["fill", "center"];
        hdr.spacing = 6;

        var leftHdr = hdr.add("group");
        leftHdr.orientation = "row";
        leftHdr.alignChildren = ["left", "center"];
        leftHdr.alignment = ["left", "center"];
        leftHdr.spacing = 6;

        var titleTxt = leftHdr.add("statictext", undefined, SCRIPT_NAME);
        try {
            titleTxt.graphics.font = ScriptUI.newFont(titleTxt.graphics.font.name, "BOLD", 14);
        } catch (eFont) {}
        var wmTxt = leftHdr.add("statictext", undefined, WATERMARK_TEXT);
        try {
            wmTxt.graphics.font = ScriptUI.newFont(wmTxt.graphics.font.name, "REGULAR", 10);
            wmTxt.graphics.foregroundColor = wmTxt.graphics.newPen(wmTxt.graphics.PenType.SOLID_COLOR, [0.64, 0.68, 0.75, 1], 1);
        } catch (eFontWm) {}

        var verTxt = hdr.add("statictext", undefined, "v" + SCRIPT_VERSION);
        verTxt.alignment = ["right", "center"];
        try {
            verTxt.graphics.font = ScriptUI.newFont(verTxt.graphics.font.name, "REGULAR", 9.5);
            verTxt.graphics.foregroundColor = verTxt.graphics.newPen(verTxt.graphics.PenType.SOLID_COLOR, [0.58, 0.62, 0.68, 1], 1);
        } catch (eFontVer) {}

        // Shared Live Animated Preview Stage ("Rakha Ganteng" in Poppins)
        var previewWrap = win.add("group");
        previewWrap.orientation = "column";
        previewWrap.alignChildren = ["fill", "top"];
        previewWrap.spacing = 4;

        var previewCanvas = previewWrap.add("panel", undefined, "", { borderStyle: "none" });
        previewCanvas.name = "TD_PreviewCanvas";
        previewCanvas.preferredSize = [380, 94];
        previewCanvas.minimumSize = [320, 94];
        previewCanvas.maximumSize = [9999, 94];

        var previewBar = previewWrap.add("group");
        previewBar.orientation = "row";
        previewBar.alignChildren = ["left", "center"];
        previewBar.spacing = 4;

        var btnPrevPlay = previewBar.add("button", undefined, "Play");
        btnPrevPlay.preferredSize = [52, 22];
        btnPrevPlay.minimumSize = [52, 22];
        btnPrevPlay.maximumSize = [52, 22];
        var btnPrevIn = previewBar.add("button", undefined, "IN");
        btnPrevIn.preferredSize = [34, 22];
        btnPrevIn.minimumSize = [34, 22];
        btnPrevIn.maximumSize = [34, 22];
        var btnPrevOut = previewBar.add("button", undefined, "OUT");
        btnPrevOut.preferredSize = [38, 22];
        btnPrevOut.minimumSize = [38, 22];
        btnPrevOut.maximumSize = [38, 22];
        var scrubSlider = previewBar.add("slider", undefined, 1000, 0, 1000);
        scrubSlider.alignment = ["fill", "center"];
        scrubSlider.minimumSize = [100, 18];
        scrubSlider.preferredSize = [160, 18];
        var prevTimeTxt = previewBar.add("statictext", undefined, "0.80s");
        prevTimeTxt.preferredSize = [46, 18];
        prevTimeTxt.minimumSize = [46, 18];
        prevTimeTxt.maximumSize = [46, 18];
        prevTimeTxt.alignment = ["right", "center"];

        var previewState = {
            preset: APPLE_PRESETS[0],
            tabName: "Apple",
            mode: "IN",
            unitIdx: 0,
            dir: 1,
            ease: 1,
            tension: 100,
            dur: 0.80,
            stagger: 48,
            power: 100,
            cycles: 1,
            spread: 0.50,
            progress: 1.0,
            isPlaying: false,
            autoLoopsLeft: 0,
            holdTimer: 0,
            lastTickMs: 0,
            taskId: null
        };

        var activeTabGetters = {};
        var instanceId = "td_" + (new Date()).getTime() + "_" + Math.floor(Math.random() * 10000);

        function getGlobalRegistry() {
            var host = (typeof $ !== "undefined") ? $ : null;
            if (host !== null) {
                if (!host.global) {
                    host.global = {};
                }
                if (!host.global.__TD_PREVIEWS) {
                    host.global.__TD_PREVIEWS = {};
                }
                return host.global.__TD_PREVIEWS;
            }
            return null;
        }

        function stopPreviewTimer() {
            if (previewState.taskId !== null) {
                try {
                    app.cancelTask(previewState.taskId);
                } catch (eCancel) {}
                previewState.taskId = null;
            }
            previewState.isPlaying = false;
            previewState.autoLoopsLeft = 0;
            btnPrevPlay.text = "Play";
        }

        function updatePreviewBarReadout() {
            var isLoop = (previewState.preset && previewState.preset.slot === "LOOP");
            btnPrevIn.enabled = !isLoop;
            btnPrevOut.enabled = !isLoop;
            var totalDur = isLoop ? 2.4 : Math.max(0.1, previewState.dur);
            var curSec = round2(previewState.progress * totalDur);
            prevTimeTxt.text = curSec.toFixed(2) + "s";
            scrubSlider.value = Math.round(clampNum(previewState.progress, 0, 1) * 1000);
        }

        function repaintAllCanvases() {
            updatePreviewBarReadout();
            try { previewCanvas.notify("onDraw"); } catch (e1) {}
            if (activeTabGetters[previewState.tabName] && activeTabGetters[previewState.tabName].repaintGraph) {
                activeTabGetters[previewState.tabName].repaintGraph();
            }
        }

        function tickPreview() {
            // Clear one-shot handle immediately so next frame can always reschedule
            previewState.taskId = null;
            try {
                if (!win || win.visible === false) {
                    stopPreviewTimer();
                    return;
                }
            } catch (eVis) {
                stopPreviewTimer();
                return;
            }
            if (!previewState.isPlaying) {
                return;
            }

            var now = (new Date()).getTime();
            var dt = Math.min(0.08, Math.max(0.01, (now - previewState.lastTickMs) / 1000));
            previewState.lastTickMs = now;

            var isLoop = (previewState.preset && previewState.preset.slot === "LOOP");
            var cycleDur = isLoop ? 2.4 : Math.max(0.18, previewState.dur);

            if (previewState.holdTimer > 0) {
                previewState.holdTimer -= dt;
                if (previewState.holdTimer <= 0) {
                    previewState.progress = 0;
                }
            } else {
                previewState.progress += dt / cycleDur;
                if (previewState.progress >= 1.0) {
                    if (previewState.autoLoopsLeft > 0) {
                        previewState.autoLoopsLeft--;
                        if (previewState.autoLoopsLeft === 0) {
                            previewState.progress = isLoop ? 0 : 1.0;
                            repaintAllCanvases();
                            stopPreviewTimer();
                            return;
                        }
                    }
                    previewState.progress = isLoop ? (previewState.progress - 1.0) : 1.0;
                    if (!isLoop) {
                        previewState.holdTimer = 0.55;
                    }
                }
            }

            repaintAllCanvases();

            try {
                previewState.taskId = app.scheduleTask(
                    "if ($ && $.global && $.global.__TD_PREVIEWS && $.global.__TD_PREVIEWS['" + instanceId + "']) { $.global.__TD_PREVIEWS['" + instanceId + "'](); }",
                    40,
                    false
                );
            } catch (eSched) {
                stopPreviewTimer();
            }
        }

        var reg = getGlobalRegistry();
        if (reg !== null) {
            reg[instanceId] = tickPreview;
        }

        function startPreviewPlayback(loopsCount) {
            if (previewState.taskId !== null) {
                try { app.cancelTask(previewState.taskId); } catch (eC0) {}
                previewState.taskId = null;
            }
            previewState.autoLoopsLeft = (typeof loopsCount === "number") ? loopsCount : 0;
            previewState.isPlaying = true;
            previewState.progress = 0;
            previewState.holdTimer = 0;
            previewState.lastTickMs = (new Date()).getTime();
            btnPrevPlay.text = "Pause";
            repaintAllCanvases();
            try {
                previewState.taskId = app.scheduleTask(
                    "if ($ && $.global && $.global.__TD_PREVIEWS && $.global.__TD_PREVIEWS['" + instanceId + "']) { $.global.__TD_PREVIEWS['" + instanceId + "'](); }",
                    40,
                    false
                );
            } catch (eStart) {
                stopPreviewTimer();
            }
        }

        btnPrevPlay.onClick = function () {
            if (previewState.isPlaying) {
                stopPreviewTimer();
                repaintAllCanvases();
            } else {
                startPreviewPlayback(0); // 0 = continuous loop until paused
            }
        };

        btnPrevIn.onClick = function () {
            previewState.mode = "IN";
            startPreviewPlayback(6);
        };

        btnPrevOut.onClick = function () {
            previewState.mode = "OUT";
            startPreviewPlayback(6);
        };

        scrubSlider.onChanging = function () {
            if (previewState.isPlaying) {
                stopPreviewTimer();
            }
            previewState.progress = clampNum(scrubSlider.value / 1000, 0, 1);
            repaintAllCanvases();
        };

        // Preview Canvas Custom Draw ("Rakha Ganteng" in Poppins)
        previewCanvas.onDraw = function () {
            var g = this.graphics;
            var w = (this.size && this.size.width) ? this.size.width : 380;
            var h = (this.size && this.size.height) ? this.size.height : 94;
            if (w < 40 || h < 24) {
                return;
            }

            try {
                var bgBrush = g.newBrush(g.BrushType.SOLID_COLOR, [0.08, 0.085, 0.10, 1]);
                g.newPath();
                g.rectPath(0, 0, w, h);
                g.fillPath(bgBrush);

                var bPen = g.newPen(g.PenType.SOLID_COLOR, [0.23, 0.24, 0.28, 1], 1);
                g.newPath();
                g.rectPath(0.5, 0.5, w - 1, h - 1);
                g.strokePath(bPen);

                var preset = previewState.preset || APPLE_PRESETS[0];
                var isLoop = (preset.slot === "LOOP");
                var isOut = (!isLoop && previewState.mode === "OUT");
                var pwr = clampNum(previewState.power / 100, 0, 2);
                var prog = clampNum(previewState.progress, 0, 1);

                // Subtle center baseline guide
                var centerY = h * 0.56;
                var guidePen = g.newPen(g.PenType.SOLID_COLOR, [0.16, 0.17, 0.20, 1], 1);
                g.newPath();
                g.moveTo(14, centerY + 14);
                g.lineTo(w - 14, centerY + 14);
                g.strokePath(guidePen);

                // Top-left Mode Badge & Top-right Preset Label
                var badgeFont = getPreviewFont(9.5, false);
                var badgeColor = isLoop
                    ? [0.30, 0.82, 0.46, 1]
                    : (isOut ? [0.92, 0.64, 0.24, 1] : [0.34, 0.68, 1.0, 1]);
                var badgePen = g.newPen(g.PenType.SOLID_COLOR, badgeColor, 1);
                var badgeTxt = isLoop ? "LOOP" : (previewState.tabName.toUpperCase() + "  " + previewState.mode);
                g.drawString(badgeTxt, badgePen, 10, 6, badgeFont);

                var titlePen = g.newPen(g.PenType.SOLID_COLOR, [0.64, 0.67, 0.74, 1], 1);
                var pTitle = preset.name;
                var titleSz = measureTextBox(g, pTitle, badgeFont, 9.5);
                g.drawString(pTitle, titlePen, Math.max(96, w - titleSz.width - 10), 6, badgeFont);

                // Tokenize "Rakha Ganteng" matching AE unit resolution
                var unitData = computePreviewUnits(PREVIEW_SAMPLE_TEXT, previewState.unitIdx, preset.unitHint);
                var tokens = unitData.tokens;
                var n = unitData.activeTotal;

                var baseFontSz = 26;
                var baseFont = getPreviewFont(baseFontSz, true);
                var glyphs = [];
                var totalWidth = 0;
                var activeIdx = 0;
                var i;

                for (i = 0; i < tokens.length; i++) {
                    var tok = tokens[i];
                    var meas = measureTextBox(g, tok.txt, baseFont, baseFontSz);
                    var gw = meas.width;
                    var gh = meas.height;
                    var uIdx = 1;
                    if (!tok.isSpace) {
                        activeIdx++;
                        uIdx = activeIdx;
                    }
                    glyphs.push({
                        txt: tok.txt,
                        isSpace: tok.isSpace,
                        w: gw,
                        h: gh,
                        uIdx: uIdx
                    });
                    totalWidth += gw;
                }

                var startX = (w - totalWidth) * 0.5;
                var cursorX = startX;
                var dirMode = previewState.dir;
                var stagFrac = clampNum(previewState.stagger / 100, 0, 0.95);
                var effStag = (n <= 1) ? 0 : (stagFrac * Math.min(1, (n - 1) / 3));
                var dur = Math.max(0.05, previewState.dur);
                var minUnit = Math.min(0.04, dur * 0.25);
                var maxSpan = Math.max(0, dur - minUnit);
                var span = Math.min(maxSpan, dur * effStag);
                var unitDur = Math.max(0.001, dur - span);

                for (i = 0; i < glyphs.length; i++) {
                    var gl = glyphs[i];
                    var cxCenter = cursorX + gl.w * 0.5;
                    cursorX += gl.w;

                    if (gl.isSpace && unitData.basedOn !== 1) {
                        continue;
                    }

                    var ord = computeUnitOrd(gl.uIdx, n, dirMode, 1);
                    var dx = 0;
                    var dy = 0;
                    var scMult = 1.0;
                    var scYMult = 1.0;
                    var alpha = 1.0;
                    var blurAmt = 0;
                    var drawChar = gl.txt;
                    var col = [0.96, 0.97, 0.99];
                    var glowPass = 0;

                    if (isLoop) {
                        var lpId = preset.loopId ? preset.loopId : preset.id;
                        var cyc = Math.max(1, Math.round(previewState.cycles));
                        var uLoop = prog * cyc;
                        var basePh = uLoop * Math.PI * 2;
                        var denom = Math.max(5, Math.min(n, 28));
                        var uPh = ord * Math.max(1, n - 1) * (previewState.spread * Math.PI * 2 / denom);
                        var lHeight = (preset.height || 10) * 0.55 * pwr;
                        var lScale = (preset.scale || 4) * 0.01 * pwr;

                        if (lpId === 10 || lpId === 22) {
                            var br = Math.sin(basePh - uPh);
                            dy = -br * lHeight;
                            scMult = 1 + br * lScale * 0.6;
                            var pw = preset.pulseWidth || 0.35;
                            var dP = uLoop - ord * Math.max(0.05, previewState.spread);
                            dP = dP - Math.floor(dP);
                            if (dP < pw) {
                                var shimmer = Math.pow(Math.sin((dP / pw) * Math.PI), 2);
                                col = [1.0, 0.98 - shimmer * 0.06, 1.0 - shimmer * 0.25];
                                glowPass = shimmer * 0.45;
                            }
                        } else if (lpId === 20 || lpId === 21) {
                            var pwB = preset.pulseWidth || 0.34;
                            var dB = uLoop - ord * Math.max(0.05, previewState.spread);
                            dB = dB - Math.floor(dB);
                            if (dB < pwB) {
                                var pNorm = dB / pwB;
                                dy = -Math.pow(Math.sin(pNorm * Math.PI), 1.1) * lHeight;
                                scMult = 1 + Math.sin(pNorm * Math.PI) * lScale * 0.8;
                            }
                        } else if (lpId === 24) {
                            var phW = gl.uIdx * 2.39996;
                            dy = -(Math.sin(basePh + phW) * 0.55 + Math.sin(basePh * 2 + phW * 1.7) * 0.30) * lHeight;
                            scMult = 1 + Math.sin(basePh + phW * 0.8) * lScale * 0.6;
                        } else {
                            dy = -Math.sin(basePh - uPh) * lHeight;
                            scMult = 1 + Math.sin(basePh - uPh - 0.5) * lScale * 0.5;
                        }
                    } else {
                        var timeSec = prog * dur;
                        var localT = clampNum((timeSec - ord * span) / unitDur, 0, 1);

                        if (preset.isTypewriter) {
                            var eTw = isOut ? ((localT > 0.99) ? 1 : 0) : ((localT > 0.01) ? 1 : 0);
                            alpha = isOut ? (1 - eTw) : eTw;
                        } else {
                            var opLead = (typeof preset.opacityLead === "number") ? preset.opacityLead : 1.0;
                            var optLead = (typeof preset.blurLead === "number") ? preset.blurLead : 1.0;
                            var tOp = isOut
                                ? clampNum((localT - (1 - opLead)) / opLead, 0, 1)
                                : clampNum(localT / opLead, 0, 1);
                            var tOpt = isOut
                                ? clampNum((localT - (1 - optLead)) / optLead, 0, 1)
                                : clampNum(localT / optLead, 0, 1);

                            var eMot = isOut
                                ? (1 - evalEaseLocal(1 - localT, previewState.ease, previewState.tension))
                                : evalEaseLocal(localT, previewState.ease, previewState.tension);
                            var eOp = isOut
                                ? (1 - evalEaseLocal(1 - tOp, previewState.ease, previewState.tension))
                                : evalEaseLocal(tOp, previewState.ease, previewState.tension);
                            var eOpt = isOut
                                ? (1 - evalEaseLocal(1 - tOpt, previewState.ease, previewState.tension))
                                : evalEaseLocal(tOpt, previewState.ease, previewState.tension);

                            var facM = isOut ? eMot : (1 - eMot);
                            var facO = isOut ? clampNum(eOp, 0, 1) : (1 - clampNum(eOp, 0, 1));
                            var facOpt = isOut ? clampNum(eOpt, 0, 1) : (1 - clampNum(eOpt, 0, 1));
                            var sign = isOut ? -1 : 1;

                            if (preset.px) {
                                dx += preset.px * 0.52 * sign * facM * pwr;
                            }
                            if (preset.py) {
                                var pyP = preset.pyFontMult ? Math.round(28 * preset.pyFontMult) : preset.py;
                                dy += pyP * 0.45 * sign * facM * pwr;
                            }
                            if (typeof preset.sc === "number") {
                                scMult = 1 + ((preset.sc - 100) / 100) * facM * pwr;
                            }
                            if (preset.rot || preset.skew) {
                                var tiltDeg = (preset.rot ? preset.rot : preset.skew * 0.4) * sign * facM * pwr;
                                var rotRad = (tiltDeg * Math.PI) / 180;
                                dy += (cxCenter - w * 0.5) * Math.sin(rotRad) * 0.35;
                            }
                            if (preset.rotX) {
                                var angRad = (preset.rotX * facM * pwr * Math.PI) / 180;
                                scYMult = Math.max(0.15, Math.abs(Math.cos(angRad)));
                            }
                            if (preset.track) {
                                var rel = (cxCenter - w * 0.5) / Math.max(1, totalWidth * 0.5);
                                dx += rel * preset.track * 1.15 * facM * pwr;
                            }
                            if (typeof preset.op === "number") {
                                alpha = clampNum(1 - facO, 0, 1);
                            }
                            if (preset.blur) {
                                blurAmt = Math.max(0, preset.blur * 0.28 * facOpt * pwr);
                            }
                            if (preset.accentColor) {
                                var ac = preset.accentColor;
                                col = [
                                    0.96 + (ac[0] - 0.96) * facOpt,
                                    0.97 + (ac[1] - 0.97) * facOpt,
                                    0.99 + (ac[2] - 0.99) * facOpt
                                ];
                                if (preset.glow && facOpt > 0.05 && alpha > 0.05) {
                                    glowPass = facOpt * 0.65;
                                }
                            }
                            if (preset.charOff && facOpt > 0.04 && !gl.isSpace) {
                                var scrambleChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
                                var codeStep = Math.floor(facOpt * preset.charOff + gl.uIdx * 3);
                                drawChar = scrambleChars.charAt(Math.abs(codeStep) % scrambleChars.length);
                            }
                        }
                    }

                    if (alpha <= 0.02) {
                        continue;
                    }

                    var drawFontSz = clampNum(baseFontSz * scMult * scYMult, 8, 42);
                    var uFont = getPreviewFont(drawFontSz, true);
                    var uMeas = measureTextBox(g, drawChar, uFont, drawFontSz);
                    var uw = uMeas.width;
                    var uh = uMeas.height;
                    var gxDraw = cxCenter + dx - uw * 0.5;
                    var gyDraw = centerY + dy - uh * 0.52;

                    // Optical blur / Portal glow 4-way soft halo passes
                    if (blurAmt > 0.8 || glowPass > 0.05) {
                        var spreadPx = Math.min(7, blurAmt + glowPass * 4.5);
                        var haloAlpha = clampNum(alpha * (0.14 + glowPass * 0.28), 0.03, 0.45);
                        var haloPen = g.newPen(g.PenType.SOLID_COLOR, [col[0], col[1], col[2], haloAlpha], 1);
                        g.drawString(drawChar, haloPen, gxDraw - spreadPx, gyDraw, uFont);
                        g.drawString(drawChar, haloPen, gxDraw + spreadPx, gyDraw, uFont);
                        g.drawString(drawChar, haloPen, gxDraw, gyDraw - spreadPx * 0.55, uFont);
                        g.drawString(drawChar, haloPen, gxDraw, gyDraw + spreadPx * 0.55, uFont);
                    }

                    var mainPen = g.newPen(g.PenType.SOLID_COLOR, [col[0], col[1], col[2], alpha], 1);
                    g.drawString(drawChar, mainPen, gxDraw, gyDraw, uFont);
                }

                // Alpha Matte Mask Visualization for Masked Baseline Reveal
                if (preset.autoMatte) {
                    var matteY = centerY + 14;
                    var maskCover = g.newBrush(g.BrushType.SOLID_COLOR, [0.08, 0.085, 0.10, 1]);
                    g.newPath();
                    g.rectPath(1, matteY, w - 2, Math.max(1, h - matteY - 3));
                    g.fillPath(maskCover);

                    var matteLinePen = g.newPen(g.PenType.SOLID_COLOR, [0.30, 0.62, 0.96, 0.55], 1);
                    g.newPath();
                    g.moveTo(16, matteY);
                    g.lineTo(w - 16, matteY);
                    g.strokePath(matteLinePen);
                }

                // Bottom accent progress indicator bar
                var barFill = g.newBrush(g.BrushType.SOLID_COLOR, badgeColor);
                g.newPath();
                g.rectPath(1, h - 2.5, Math.max(0, (w - 2) * prog), 2);
                g.fillPath(barFill);
            } catch (errDraw) {}
        };

        // Tabbed Panel
        var tabs = win.add("tabbedpanel");
        tabs.alignChildren = ["fill", "fill"];

        function createSliderRow(parent, labelStr, minVal, maxVal, initVal, isInt, unitStr, onLiveChange) {
            var row = parent.add("group");
            row.orientation = "row";
            row.alignChildren = ["left", "center"];
            row.spacing = 4;

            var lbl = row.add("statictext", undefined, labelStr);
            lbl.preferredSize = [54, 18];
            lbl.minimumSize = [54, 18];
            lbl.maximumSize = [54, 18];

            var sld = row.add("slider", undefined, clampNum(initVal, minVal, maxVal), minVal, maxVal);
            sld.alignment = ["fill", "center"];
            sld.minimumSize = [80, 18];
            sld.preferredSize = [130, 18];

            var edt = row.add("edittext", undefined, isInt ? String(Math.round(initVal)) : String(round2(initVal)));
            edt.preferredSize = [48, 20];
            edt.minimumSize = [48, 20];
            edt.maximumSize = [48, 20];
            edt.alignment = ["right", "center"];

            if (unitStr) {
                var uTxt = row.add("statictext", undefined, unitStr);
                uTxt.preferredSize = [14, 18];
                uTxt.minimumSize = [14, 18];
                uTxt.maximumSize = [14, 18];
                uTxt.alignment = ["right", "center"];
            }

            function normalize(v) {
                var c = clampNum(v, minVal, maxVal);
                return isInt ? Math.round(c) : round2(c);
            }

            sld.onChanging = function () {
                var v = normalize(sld.value);
                edt.text = String(v);
                if (onLiveChange) {
                    onLiveChange(v, false);
                }
            };

            sld.onChange = function () {
                var v = normalize(sld.value);
                edt.text = String(v);
                if (onLiveChange) {
                    onLiveChange(v, true);
                }
            };

            edt.onChange = function () {
                var v = normalize(parseNum(edt.text, initVal));
                edt.text = String(v);
                sld.value = v;
                if (onLiveChange) {
                    onLiveChange(v, true);
                }
            };

            return {
                getValue: function () {
                    return normalize(parseNum(edt.text, initVal));
                },
                setValue: function (v) {
                    var nv = normalize(v);
                    edt.text = String(nv);
                    sld.value = nv;
                }
            };
        }

        function buildAnimTab(tabTitle, presets, isAppleTab) {
            var tab = tabs.add("tab", undefined, tabTitle);
            tab.orientation = "column";
            tab.alignChildren = ["fill", "top"];
            tab.spacing = 6;
            tab.margins = 8;

            var labels = [];
            var i;
            for (i = 0; i < presets.length; i++) {
                labels.push((i + 1) + ". " + presets[i].name);
            }
            var lb = tab.add("listbox", undefined, labels);
            lb.preferredSize = [360, isAppleTab ? 146 : 132];
            lb.selection = 0;

            var descTxt = tab.add("statictext", undefined, presets[0].desc, { multiline: true });
            descTxt.preferredSize = [360, 26];
            try {
                descTxt.graphics.font = ScriptUI.newFont(descTxt.graphics.font.name, "REGULAR", 9.5);
            } catch (eF) {}

            // 2-Column Split: Left = Ease Speed-Graph Tile, Right = Sliders
            var ctrlSplit = tab.add("group");
            ctrlSplit.orientation = "row";
            ctrlSplit.alignChildren = ["fill", "top"];
            ctrlSplit.spacing = 8;

            var easeCanvas = ctrlSplit.add("panel", undefined, "", { borderStyle: "none" });
            easeCanvas.name = "TD_EaseCanvas_" + tabTitle;
            easeCanvas.preferredSize = [116, 118];
            easeCanvas.minimumSize = [116, 118];
            easeCanvas.maximumSize = [116, 118];
            easeCanvas.alignment = ["left", "top"];

            var rightCol = ctrlSplit.add("group");
            rightCol.orientation = "column";
            rightCol.alignChildren = ["fill", "top"];
            rightCol.spacing = 4;

            var easeRow = rightCol.add("group");
            easeRow.orientation = "row";
            easeRow.alignChildren = ["left", "center"];
            easeRow.spacing = 4;
            var eLbl = easeRow.add("statictext", undefined, "Ease:");
            eLbl.preferredSize = [54, 18];
            eLbl.minimumSize = [54, 18];
            eLbl.maximumSize = [54, 18];
            var easeDd = easeRow.add("dropdownlist", undefined, EASE_OPTIONS);
            easeDd.selection = presets[0].ease ? (presets[0].ease - 1) : 0;
            easeDd.alignment = ["fill", "center"];
            easeDd.preferredSize = [140, 22];

            var tenCtrl, durCtrl, stagCtrl, pwrCtrl;

            function syncTabToPreview(playPreview) {
                if (tabs.selection && tabs.selection.text !== tabTitle) {
                    return;
                }
                var idx = (lb.selection !== null) ? lb.selection.index : 0;
                var p = presets[idx];
                previewState.preset = p;
                previewState.tabName = tabTitle;
                previewState.unitIdx = (unitDd.selection !== null) ? unitDd.selection.index : 0;
                previewState.dir = (dirDd.selection !== null) ? (dirDd.selection.index + 1) : 1;
                previewState.ease = (easeDd.selection !== null) ? (easeDd.selection.index + 1) : 1;
                previewState.tension = tenCtrl.getValue();
                previewState.dur = durCtrl.getValue();
                previewState.stagger = stagCtrl.getValue();
                previewState.power = pwrCtrl.getValue();
                if (p.slot === "LOOP") {
                    previewState.cycles = p.cycles ? p.cycles : 1;
                    previewState.spread = p.spread ? p.spread : 0.45;
                }
                if (playPreview) {
                    startPreviewPlayback(6);
                } else {
                    repaintAllCanvases();
                }
            }

            tenCtrl = createSliderRow(rightCol, "Tension", 25, 150, presets[0].tension || 100, true, "%", function (v, fin) {
                syncTabToPreview(fin);
            });
            durCtrl = createSliderRow(rightCol, "Dur (s)", 0.10, 2.50, presets[0].dur || 0.80, false, "s", function (v, fin) {
                syncTabToPreview(fin);
            });
            stagCtrl = createSliderRow(rightCol, "Stagger", 0, 95, (typeof presets[0].stagger === "number") ? presets[0].stagger : 48, true, "%", function (v, fin) {
                syncTabToPreview(fin);
            });
            pwrCtrl = createSliderRow(rightCol, "Power", 0, 200, 100, true, "%", function (v, fin) {
                syncTabToPreview(fin);
            });

            var uRow = tab.add("group");
            uRow.orientation = "row";
            uRow.alignChildren = ["fill", "center"];
            uRow.spacing = 8;

            var byGrp = uRow.add("group");
            byGrp.orientation = "row";
            byGrp.alignChildren = ["left", "center"];
            byGrp.alignment = ["fill", "center"];
            byGrp.spacing = 4;
            var byLbl = byGrp.add("statictext", undefined, "By:");
            byLbl.preferredSize = [24, 18];
            byLbl.minimumSize = [24, 18];
            byLbl.maximumSize = [24, 18];
            var unitDd = byGrp.add("dropdownlist", undefined, UNIT_OPTIONS);
            unitDd.selection = 0;
            unitDd.alignment = ["fill", "center"];
            unitDd.preferredSize = [120, 22];

            var dirGrp = uRow.add("group");
            dirGrp.orientation = "row";
            dirGrp.alignChildren = ["left", "center"];
            dirGrp.alignment = ["fill", "center"];
            dirGrp.spacing = 4;
            var dirLbl = dirGrp.add("statictext", undefined, "Dir:");
            dirLbl.preferredSize = [24, 18];
            dirLbl.minimumSize = [24, 18];
            dirLbl.maximumSize = [24, 18];
            var dirDd = dirGrp.add("dropdownlist", undefined, DIR_OPTIONS);
            dirDd.selection = presets[0].dir ? (presets[0].dir - 1) : 0;
            dirDd.alignment = ["fill", "center"];
            dirDd.preferredSize = [120, 22];

            var tweakRow = tab.add("group");
            tweakRow.orientation = "row";
            tweakRow.alignChildren = ["fill", "center"];
            tweakRow.spacing = 6;
            var autoDefChk = tweakRow.add("checkbox", undefined, "Auto-defaults");
            autoDefChk.value = true;
            autoDefChk.alignment = ["left", "center"];

            var tweakBtns = tweakRow.add("group");
            tweakBtns.orientation = "row";
            tweakBtns.alignChildren = ["right", "center"];
            tweakBtns.alignment = ["right", "center"];
            tweakBtns.spacing = 5;
            var btnReadLyr = tweakBtns.add("button", undefined, "Read Layer");
            btnReadLyr.preferredSize = [90, 22];
            btnReadLyr.minimumSize = [90, 22];
            var btnUpdLyr = tweakBtns.add("button", undefined, "Update Selected");
            btnUpdLyr.preferredSize = [112, 22];
            btnUpdLyr.minimumSize = [112, 22];

            var btnRow = tab.add("group");
            btnRow.orientation = "row";
            btnRow.alignChildren = ["fill", "center"];
            btnRow.spacing = 6;
            var btnIn = btnRow.add("button", undefined, "Apply IN");
            var btnOut = btnRow.add("button", undefined, "Apply OUT");
            var btnBoth = btnRow.add("button", undefined, "IN + OUT");

            easeCanvas.onDraw = function () {
                var eMode = (easeDd.selection !== null) ? (easeDd.selection.index + 1) : 1;
                var eTen = tenCtrl.getValue();
                drawSpeedGraphTile(this, eMode, eTen, previewState.progress);
            };

            function syncDefaultsFromPreset(p) {
                descTxt.text = p.desc;
                if (!autoDefChk.value) {
                    syncTabToPreview(true);
                    return;
                }
                if (p.slot === "LOOP") {
                    unitDd.selection = 0;
                    dirDd.selection = (p.dir ? p.dir - 1 : 0);
                    pwrCtrl.setValue(100);
                    syncTabToPreview(true);
                    return;
                }
                unitDd.selection = 0;
                dirDd.selection = (p.dir ? p.dir - 1 : 0);
                easeDd.selection = (p.ease ? p.ease - 1 : 0);
                tenCtrl.setValue(p.tension ? p.tension : 100);
                durCtrl.setValue(p.dur);
                stagCtrl.setValue(p.stagger);
                pwrCtrl.setValue(100);
                syncTabToPreview(true);
            }

            lb.onChange = function () {
                if (lb.selection !== null) {
                    syncDefaultsFromPreset(presets[lb.selection.index]);
                }
            };

            easeDd.onChange = function () { syncTabToPreview(true); };
            unitDd.onChange = function () { syncTabToPreview(true); };
            dirDd.onChange = function () { syncTabToPreview(true); };

            function getOpts() {
                var d = Math.max(0.05, durCtrl.getValue());
                var st = Math.min(95, Math.max(0, stagCtrl.getValue()));
                var pw = Math.max(0, pwrCtrl.getValue());
                var ten = clampNum(tenCtrl.getValue(), 25, 150);
                return {
                    unitIdx: (unitDd.selection !== null) ? unitDd.selection.index : 0,
                    dir: (dirDd.selection !== null) ? (dirDd.selection.index + 1) : 1,
                    ease: (easeDd.selection !== null) ? (easeDd.selection.index + 1) : 1,
                    tension: ten,
                    dur: d,
                    stagger: st,
                    power: pw
                };
            }

            btnReadLyr.onClick = function () {
                var comp = app.project.activeItem;
                if (!comp || !(comp instanceof CompItem) || comp.selectedLayers.length === 0) {
                    alert("Select at least 1 animated layer in the Timeline first.", SCRIPT_NAME);
                    return;
                }
                var lyr = comp.selectedLayers[0];
                var data = readSlotControls(lyr, "IN");
                var readFrom = "IN";
                if (!data) {
                    data = readSlotControls(lyr, "OUT");
                    readFrom = "OUT";
                }
                if (!data) {
                    alert("No TypeDeck IN/OUT controls found on \"" + lyr.name + "\".", SCRIPT_NAME);
                    return;
                }
                durCtrl.setValue(data.dur);
                easeDd.selection = clampNum(data.ease - 1, 0, EASE_OPTIONS.length - 1);
                tenCtrl.setValue(data.tension);
                stagCtrl.setValue(data.stagger);
                dirDd.selection = clampNum(data.dir - 1, 0, DIR_OPTIONS.length - 1);
                pwrCtrl.setValue(data.power);
                syncTabToPreview(true);
                statusTxt.text = "Loaded [" + readFrom + "] controls from \"" + lyr.name + "\".";
            };

            btnUpdLyr.onClick = function () {
                var comp = app.project.activeItem;
                if (!comp || !(comp instanceof CompItem) || comp.selectedLayers.length === 0) {
                    alert("Select at least 1 animated layer in the Timeline first.", SCRIPT_NAME);
                    return;
                }
                var opts = getOpts();
                app.beginUndoGroup(SCRIPT_NAME + ": Update Selected Layer Controls");
                var updCnt = 0;
                var k;
                try {
                    for (k = 0; k < comp.selectedLayers.length; k++) {
                        var lyr = comp.selectedLayers[k];
                        var didIn = updateSlotControlsOnLayer(lyr, "IN", opts);
                        var didOut = updateSlotControlsOnLayer(lyr, "OUT", opts);
                        if (didIn || didOut) {
                            updCnt++;
                        }
                    }
                } finally {
                    app.endUndoGroup();
                }
                statusTxt.text = (updCnt > 0)
                    ? ("Updated live controls on " + updCnt + " layer(s).")
                    : "No TypeDeck IN/OUT controls found on selected layer(s).";
            };

            function executePreset(mode) {
                var comp = app.project.activeItem;
                if (!comp || !(comp instanceof CompItem)) {
                    alert("Open a Composition before applying a preset.", SCRIPT_NAME);
                    return;
                }
                if (comp.selectedLayers.length === 0) {
                    alert("Select at least 1 layer in the Timeline.", SCRIPT_NAME);
                    return;
                }
                var idx = (lb.selection !== null) ? lb.selection.index : 0;
                var preset = presets[idx];
                var opts = getOpts();

                app.beginUndoGroup(SCRIPT_NAME + ": Apply " + preset.name);
                var textCnt = 0;
                var fbCnt = 0;
                var k;
                try {
                    for (k = 0; k < comp.selectedLayers.length; k++) {
                        var lyr = comp.selectedLayers[k];
                        var isTxt = (lyr instanceof TextLayer);

                        if (preset.slot === "LOOP") {
                            var loopOpts = {
                                sync: true,
                                cycles: preset.cycles ? preset.cycles : 1,
                                power: opts.power,
                                unitIdx: opts.unitIdx,
                                dir: opts.dir,
                                spread: preset.spread ? preset.spread : 0.45
                            };
                            applyLoopPreset(lyr, preset, loopOpts);
                        } else if (mode === "IN" || mode === "OUT") {
                            applyInOutPreset(comp, lyr, preset, mode, opts);
                        } else {
                            applyInOutPreset(comp, lyr, preset, "IN", opts);
                            applyInOutPreset(comp, lyr, preset, "OUT", opts);
                        }

                        if (isTxt) {
                            textCnt++;
                        } else {
                            fbCnt++;
                        }
                    }
                } catch (err) {
                    alert("Error applying preset: " + err.toString(), SCRIPT_NAME);
                } finally {
                    app.endUndoGroup();
                }

                var targetTag = (preset.slot === "LOOP") ? "LOOP" : mode;
                var layerInfo = (textCnt > 0 && fbCnt > 0)
                    ? (textCnt + " Text + " + fbCnt + " Non-Text")
                    : ((textCnt > 0) ? (textCnt + " Text layer") : (fbCnt + " Non-Text layer"));
                statusTxt.text = "Applied [" + targetTag + "]: " + preset.name + " -> " + layerInfo + ".";
            }

            btnIn.onClick = function () { executePreset("IN"); };
            btnOut.onClick = function () { executePreset("OUT"); };
            btnBoth.onClick = function () { executePreset("INOUT"); };

            activeTabGetters[tabTitle] = {
                activate: function () { syncTabToPreview(false); },
                repaintGraph: function () {
                    try { easeCanvas.notify("onDraw"); } catch (eRep) {}
                }
            };
        }

        // Tab 1: Apple & Tab 2: IN / OUT
        buildAnimTab("Apple", APPLE_PRESETS, true);
        buildAnimTab("IN / OUT", INOUT_PRESETS, false);

        // Tab 3: LOOP
        var loopTab = tabs.add("tab", undefined, "LOOP");
        loopTab.orientation = "column";
        loopTab.alignChildren = ["fill", "top"];
        loopTab.spacing = 6;
        loopTab.margins = 8;

        var loopLabels = [];
        var li;
        for (li = 0; li < LOOP_PRESETS.length; li++) {
            loopLabels.push((li + 1) + ". " + LOOP_PRESETS[li].name);
        }
        var loopLb = loopTab.add("listbox", undefined, loopLabels);
        loopLb.preferredSize = [360, 132];
        loopLb.selection = 0;

        var loopDescTxt = loopTab.add("statictext", undefined, LOOP_PRESETS[0].desc, { multiline: true });
        loopDescTxt.preferredSize = [360, 26];
        try {
            loopDescTxt.graphics.font = ScriptUI.newFont(loopDescTxt.graphics.font.name, "REGULAR", 9.5);
        } catch (eLF) {}

        var syncChk = loopTab.add("checkbox", undefined, "Seamless Sync to Comp Duration");
        syncChk.value = true;

        var lr1 = loopTab.add("group");
        lr1.orientation = "row";
        lr1.alignChildren = ["fill", "center"];
        lr1.spacing = 8;

        var lByGrp = lr1.add("group");
        lByGrp.orientation = "row";
        lByGrp.alignChildren = ["left", "center"];
        lByGrp.alignment = ["fill", "center"];
        lByGrp.spacing = 4;
        var lByLbl = lByGrp.add("statictext", undefined, "By:");
        lByLbl.preferredSize = [24, 18];
        lByLbl.minimumSize = [24, 18];
        lByLbl.maximumSize = [24, 18];
        var loopUnitDd = lByGrp.add("dropdownlist", undefined, UNIT_OPTIONS);
        loopUnitDd.selection = 0;
        loopUnitDd.alignment = ["fill", "center"];
        loopUnitDd.preferredSize = [120, 22];

        var lDirGrp = lr1.add("group");
        lDirGrp.orientation = "row";
        lDirGrp.alignChildren = ["left", "center"];
        lDirGrp.alignment = ["fill", "center"];
        lDirGrp.spacing = 4;
        var lDirLbl = lDirGrp.add("statictext", undefined, "Dir:");
        lDirLbl.preferredSize = [24, 18];
        lDirLbl.minimumSize = [24, 18];
        lDirLbl.maximumSize = [24, 18];
        var loopDirDd = lDirGrp.add("dropdownlist", undefined, DIR_OPTIONS);
        loopDirDd.selection = 0;
        loopDirDd.alignment = ["fill", "center"];
        loopDirDd.preferredSize = [120, 22];

        var cycCtrl, lpPwrCtrl, sprCtrl;
        function syncLoopToPreview(playPreview) {
            if (tabs.selection && tabs.selection.text !== "LOOP") {
                return;
            }
            var idx = (loopLb.selection !== null) ? loopLb.selection.index : 0;
            previewState.preset = LOOP_PRESETS[idx];
            previewState.tabName = "LOOP";
            previewState.unitIdx = (loopUnitDd.selection !== null) ? loopUnitDd.selection.index : 0;
            previewState.dir = (loopDirDd.selection !== null) ? (loopDirDd.selection.index + 1) : 1;
            previewState.cycles = cycCtrl.getValue();
            previewState.power = lpPwrCtrl.getValue();
            previewState.spread = sprCtrl.getValue();
            if (playPreview) {
                startPreviewPlayback(6);
            } else {
                repaintAllCanvases();
            }
        }

        cycCtrl = createSliderRow(loopTab, "Cycles", 1, 16, LOOP_PRESETS[0].cycles, true, "x", function (v, fin) {
            syncLoopToPreview(fin);
        });
        lpPwrCtrl = createSliderRow(loopTab, "Power", 0, 200, 100, true, "%", function (v, fin) {
            syncLoopToPreview(fin);
        });
        sprCtrl = createSliderRow(loopTab, "Spread", 0.0, 1.50, LOOP_PRESETS[0].spread, false, "", function (v, fin) {
            syncLoopToPreview(fin);
        });

        var loopTweakRow = loopTab.add("group");
        loopTweakRow.orientation = "row";
        loopTweakRow.alignChildren = ["fill", "center"];
        loopTweakRow.spacing = 6;
        var btnReadLoop = loopTweakRow.add("button", undefined, "Read Layer");
        var btnUpdLoop = loopTweakRow.add("button", undefined, "Update Selected");

        var lBtnRow = loopTab.add("group");
        lBtnRow.orientation = "row";
        lBtnRow.alignChildren = ["fill", "center"];
        lBtnRow.spacing = 6;
        var applyLoopBtn = lBtnRow.add("button", undefined, "Apply LOOP");
        var remLoopBtn = lBtnRow.add("button", undefined, "Remove LOOP");

        loopLb.onChange = function () {
            if (loopLb.selection !== null) {
                var p = LOOP_PRESETS[loopLb.selection.index];
                loopDescTxt.text = p.desc;
                cycCtrl.setValue(p.cycles);
                sprCtrl.setValue(p.spread);
                lpPwrCtrl.setValue(100);
                syncLoopToPreview(true);
            }
        };
        loopUnitDd.onChange = function () { syncLoopToPreview(true); };
        loopDirDd.onChange = function () { syncLoopToPreview(true); };

        function getLoopOpts() {
            return {
                sync: syncChk.value,
                cycles: Math.max(1, Math.round(cycCtrl.getValue())),
                power: Math.max(0, lpPwrCtrl.getValue()),
                unitIdx: (loopUnitDd.selection !== null) ? loopUnitDd.selection.index : 0,
                dir: (loopDirDd.selection !== null) ? (loopDirDd.selection.index + 1) : 1,
                spread: Math.max(0, sprCtrl.getValue())
            };
        }

        btnReadLoop.onClick = function () {
            var comp = app.project.activeItem;
            if (!comp || !(comp instanceof CompItem) || comp.selectedLayers.length === 0) {
                alert("Select at least 1 animated layer in the Timeline first.", SCRIPT_NAME);
                return;
            }
            var lyr = comp.selectedLayers[0];
            var data = readSlotControls(lyr, "LOOP");
            if (!data) {
                alert("No TypeDeck LOOP controls found on \"" + lyr.name + "\".", SCRIPT_NAME);
                return;
            }
            syncChk.value = data.sync;
            cycCtrl.setValue(data.cycles);
            lpPwrCtrl.setValue(data.power);
            sprCtrl.setValue(data.spread);
            loopDirDd.selection = clampNum(data.dir - 1, 0, DIR_OPTIONS.length - 1);
            syncLoopToPreview(true);
            statusTxt.text = "Loaded [LOOP] controls from \"" + lyr.name + "\".";
        };

        btnUpdLoop.onClick = function () {
            var comp = app.project.activeItem;
            if (!comp || !(comp instanceof CompItem) || comp.selectedLayers.length === 0) {
                alert("Select at least 1 animated layer in the Timeline first.", SCRIPT_NAME);
                return;
            }
            var lOpts = getLoopOpts();
            app.beginUndoGroup(SCRIPT_NAME + ": Update LOOP Controls");
            var updCnt = 0;
            var k;
            try {
                for (k = 0; k < comp.selectedLayers.length; k++) {
                    if (updateSlotControlsOnLayer(comp.selectedLayers[k], "LOOP", lOpts)) {
                        updCnt++;
                    }
                }
            } finally {
                app.endUndoGroup();
            }
            statusTxt.text = (updCnt > 0)
                ? ("Updated live [LOOP] controls on " + updCnt + " layer(s).")
                : "No TypeDeck LOOP controls found on selected layer(s).";
        };

        applyLoopBtn.onClick = function () {
            var comp = app.project.activeItem;
            if (!comp || !(comp instanceof CompItem)) {
                alert("Open a Composition before applying LOOP.", SCRIPT_NAME);
                return;
            }
            if (comp.selectedLayers.length === 0) {
                alert("Select at least 1 layer in the Timeline.", SCRIPT_NAME);
                return;
            }
            var idx = (loopLb.selection !== null) ? loopLb.selection.index : 0;
            var preset = LOOP_PRESETS[idx];
            var loopOpts = getLoopOpts();

            app.beginUndoGroup(SCRIPT_NAME + ": Apply LOOP " + preset.name);
            var textCnt = 0;
            var fbCnt = 0;
            var k;
            try {
                for (k = 0; k < comp.selectedLayers.length; k++) {
                    var lyr = comp.selectedLayers[k];
                    if (applyLoopPreset(lyr, preset, loopOpts)) {
                        textCnt++;
                    } else {
                        fbCnt++;
                    }
                }
            } catch (err) {
                alert("Error applying LOOP: " + err.toString(), SCRIPT_NAME);
            } finally {
                app.endUndoGroup();
            }

            var syncNote = loopOpts.sync
                ? ("Sync " + round2(comp.duration) + "s (" + loopOpts.cycles + "x = " + round2(comp.duration / loopOpts.cycles) + "s/cyc)")
                : ("Manual (" + loopOpts.cycles + " cycles)");
            statusTxt.text = "Applied [LOOP]: " + preset.name + " (" + (textCnt + fbCnt) + " layer). " + syncNote;
        };

        remLoopBtn.onClick = function () {
            var comp = app.project.activeItem;
            if (!comp || !(comp instanceof CompItem) || comp.selectedLayers.length === 0) {
                alert("Select at least 1 layer in the Timeline first.", SCRIPT_NAME);
                return;
            }
            app.beginUndoGroup(SCRIPT_NAME + ": Remove LOOP");
            var k;
            try {
                for (k = 0; k < comp.selectedLayers.length; k++) {
                    cleanSlot(comp.selectedLayers[k], "LOOP");
                }
            } finally {
                app.endUndoGroup();
            }
            statusTxt.text = "Removed [LOOP] slot from " + comp.selectedLayers.length + " layer(s).";
        };

        activeTabGetters.LOOP = {
            activate: function () { syncLoopToPreview(false); }
        };

        // Tab 4: Tools
        var toolsTab = tabs.add("tab", undefined, "Tools");
        toolsTab.orientation = "column";
        toolsTab.alignChildren = ["fill", "top"];
        toolsTab.spacing = 6;
        toolsTab.margins = 8;

        var utilPnl = toolsTab.add("panel", undefined, "Motion & Text Utilities");
        utilPnl.orientation = "column";
        utilPnl.alignChildren = ["fill", "top"];
        utilPnl.spacing = 5;
        utilPnl.margins = [8, 12, 8, 8];

        var uRow1 = utilPnl.add("group");
        uRow1.orientation = "row";
        uRow1.alignChildren = ["fill", "center"];
        var btnCenter = uRow1.add("button", undefined, "Center Anchor Point");
        var btnMBlur = uRow1.add("button", undefined, "Toggle Motion Blur");

        var uRow2 = utilPnl.add("group");
        uRow2.orientation = "row";
        uRow2.alignChildren = ["fill", "center"];
        var btnSplitLines = uRow2.add("button", undefined, "Split Text -> Lines");
        var btnSplitWords = uRow2.add("button", undefined, "Split Text -> Words");

        var uRow3 = utilPnl.add("group");
        uRow3.orientation = "row";
        uRow3.alignChildren = ["fill", "center"];
        var btnMatte = uRow3.add("button", undefined, "Toggle Auto Matte");
        var btnMarkers = uRow3.add("button", undefined, "Add IN / OUT Markers");

        var rstPnl = toolsTab.add("panel", undefined, "Reset Animation");
        rstPnl.orientation = "row";
        rstPnl.alignChildren = ["fill", "center"];
        rstPnl.spacing = 5;
        rstPnl.margins = [8, 12, 8, 8];

        var btnRstIn = rstPnl.add("button", undefined, "Reset IN");
        var btnRstLoop = rstPnl.add("button", undefined, "Reset LOOP");
        var btnRstOut = rstPnl.add("button", undefined, "Reset OUT");
        var btnRstAll = rstPnl.add("button", undefined, "Reset ALL");

        function requireSelected() {
            var comp = app.project.activeItem;
            if (!comp || !(comp instanceof CompItem)) {
                alert("Open a Composition first.", SCRIPT_NAME);
                return null;
            }
            if (comp.selectedLayers.length === 0) {
                alert("Select at least 1 layer in the Timeline.", SCRIPT_NAME);
                return null;
            }
            return comp;
        }

        function snapshotSelection(comp) {
            var arr = [];
            var i;
            for (i = 0; i < comp.selectedLayers.length; i++) {
                arr.push(comp.selectedLayers[i]);
            }
            return arr;
        }

        btnCenter.onClick = function () {
            var comp = requireSelected();
            if (!comp) { return; }
            var sel = snapshotSelection(comp);
            app.beginUndoGroup(SCRIPT_NAME + ": Center Anchor Point");
            var cnt = 0;
            var i;
            try {
                for (i = 0; i < sel.length; i++) {
                    if (centerLayerAnchor(comp, sel[i])) {
                        cnt++;
                    }
                }
            } finally {
                app.endUndoGroup();
            }
            statusTxt.text = "Centered anchor point on " + cnt + " layer(s).";
        };

        btnMBlur.onClick = function () {
            var comp = requireSelected();
            if (!comp) { return; }
            var sel = snapshotSelection(comp);
            app.beginUndoGroup(SCRIPT_NAME + ": Toggle Motion Blur");
            comp.motionBlur = true;
            var onCnt = 0;
            var i;
            try {
                for (i = 0; i < sel.length; i++) {
                    sel[i].motionBlur = !sel[i].motionBlur;
                    if (sel[i].motionBlur) {
                        onCnt++;
                    }
                }
            } finally {
                app.endUndoGroup();
            }
            statusTxt.text = "Comp Motion Blur ON. Enabled on " + onCnt + "/" + sel.length + " selected layer(s).";
        };

        btnSplitLines.onClick = function () {
            var comp = requireSelected();
            if (!comp) { return; }
            var sel = snapshotSelection(comp);
            app.beginUndoGroup(SCRIPT_NAME + ": Split Text to Lines");
            var total = 0;
            var i;
            try {
                for (i = 0; i < sel.length; i++) {
                    total += splitTextToLines(comp, sel[i]);
                }
            } finally {
                app.endUndoGroup();
            }
            statusTxt.text = (total > 0)
                ? ("Split Lines complete: created " + total + " layer(s).")
                : "No multi-line text selected to split.";
        };

        btnSplitWords.onClick = function () {
            var comp = requireSelected();
            if (!comp) { return; }
            var sel = snapshotSelection(comp);
            app.beginUndoGroup(SCRIPT_NAME + ": Split Text to Words");
            var total = 0;
            var i;
            try {
                for (i = 0; i < sel.length; i++) {
                    total += splitTextToWords(comp, sel[i]);
                }
            } finally {
                app.endUndoGroup();
            }
            statusTxt.text = (total > 0)
                ? ("Split Words complete: created " + total + " layer(s).")
                : "No multi-word text selected to split.";
        };

        btnMatte.onClick = function () {
            var comp = requireSelected();
            if (!comp) { return; }
            var sel = snapshotSelection(comp);
            app.beginUndoGroup(SCRIPT_NAME + ": Toggle Auto Matte");
            var added = 0;
            var removed = 0;
            var i;
            try {
                for (i = 0; i < sel.length; i++) {
                    var lyr = sel[i];
                    if (lyr.name.indexOf(MATTE_PREFIX) === 0) {
                        continue;
                    }
                    if (findAttachedMatteLayer(comp, lyr) !== null) {
                        removeAutoMatte(comp, lyr);
                        removed++;
                    } else {
                        addAutoMatte(comp, lyr);
                        added++;
                    }
                }
            } finally {
                app.endUndoGroup();
            }
            statusTxt.text = "Auto Matte: +" + added + " added, -" + removed + " removed.";
        };

        btnMarkers.onClick = function () {
            var comp = requireSelected();
            if (!comp) { return; }
            var sel = snapshotSelection(comp);
            app.beginUndoGroup(SCRIPT_NAME + ": Add IN/OUT Markers");
            var cnt = 0;
            var i;
            try {
                for (i = 0; i < sel.length; i++) {
                    if (addInOutMarkers(sel[i])) {
                        cnt++;
                    }
                }
            } finally {
                app.endUndoGroup();
            }
            statusTxt.text = "Added IN & OUT markers to " + cnt + " layer(s). Drag or split-drag duration to re-time.";
        };

        function runReset(slotKey) {
            var comp = requireSelected();
            if (!comp) { return; }
            var sel = snapshotSelection(comp);
            app.beginUndoGroup(SCRIPT_NAME + ": Reset " + slotKey);
            var i;
            try {
                for (i = 0; i < sel.length; i++) {
                    cleanSlot(sel[i], slotKey);
                }
            } finally {
                app.endUndoGroup();
            }
            statusTxt.text = "Reset [" + slotKey + "] complete on " + sel.length + " layer(s).";
        }

        btnRstIn.onClick = function () { runReset("IN"); };
        btnRstLoop.onClick = function () { runReset("LOOP"); };
        btnRstOut.onClick = function () { runReset("OUT"); };
        btnRstAll.onClick = function () { runReset("ALL"); };

        var updPnl = toolsTab.add("panel", undefined, "Updates (GitHub Auto-Updater)");
        updPnl.orientation = "column";
        updPnl.alignChildren = ["fill", "top"];
        updPnl.spacing = 4;
        updPnl.margins = [8, 12, 8, 8];

        var updStateTxt = updPnl.add("statictext", undefined, "Installed version: v" + SCRIPT_VERSION, { multiline: true });
        updStateTxt.preferredSize = [320, 26];
        try {
            updStateTxt.graphics.font = ScriptUI.newFont(updStateTxt.graphics.font.name, "REGULAR", 9.5);
        } catch (eUF) {}

        var autoUpdChk = updPnl.add("checkbox", undefined, "Auto-check for updates on launch (24h)");
        autoUpdChk.value = (getSetting("autoCheck", "1") === "1");
        autoUpdChk.onClick = function () {
            saveSetting("autoCheck", autoUpdChk.value ? "1" : "0");
        };

        var updBtnRow = updPnl.add("group");
        updBtnRow.orientation = "row";
        updBtnRow.alignChildren = ["fill", "center"];
        updBtnRow.spacing = 6;
        var btnCheckUpd = updBtnRow.add("button", undefined, "Check Update");
        var btnInstallUpd = updBtnRow.add("button", undefined, "Update Now");
        btnInstallUpd.enabled = false;

        var pendingUpdate = null;

        function handleUpdateCheckResult(res, silentMode) {
            if (!res.ok) {
                pendingUpdate = null;
                btnInstallUpd.enabled = false;
                if (!silentMode && res.message) {
                    updStateTxt.text = res.message;
                    statusTxt.text = res.message;
                }
                return;
            }
            if (res.hasUpdate) {
                pendingUpdate = res;
                btnInstallUpd.enabled = true;
                var infoStr = "Update v" + res.remoteVersion + " available!" + (res.changelog ? (" " + res.changelog) : "");
                updStateTxt.text = infoStr;
                statusTxt.text = "TypeDeck v" + res.remoteVersion + " available! Open Tools -> Update Now.";
            } else {
                pendingUpdate = null;
                btnInstallUpd.enabled = false;
                updStateTxt.text = "Up to date (v" + SCRIPT_VERSION + ").";
                if (!silentMode) {
                    statusTxt.text = "TypeDeck v" + SCRIPT_VERSION + " is up to date.";
                }
            }
        }

        btnCheckUpd.onClick = function () {
            updStateTxt.text = "Checking GitHub for updates...";
            var res = checkForUpdate(false);
            handleUpdateCheckResult(res, false);
        };

        btnInstallUpd.onClick = function () {
            if (!pendingUpdate || !pendingUpdate.hasUpdate) {
                var recheck = checkForUpdate(false);
                handleUpdateCheckResult(recheck, false);
                if (!pendingUpdate || !pendingUpdate.hasUpdate) {
                    return;
                }
            }
            var inst = installUpdate(pendingUpdate.downloadUrl, pendingUpdate.remoteVersion);
            if (inst.ok) {
                btnInstallUpd.enabled = false;
                pendingUpdate = null;
                var okMsg = "Updated to v" + inst.version + "! Close & reopen Window > TypeDeck.jsx.";
                updStateTxt.text = okMsg;
                statusTxt.text = okMsg;
                alert(okMsg, SCRIPT_NAME);
            } else {
                updStateTxt.text = inst.message;
                statusTxt.text = inst.message;
                alert(inst.message, SCRIPT_NAME);
            }
        };

        tabs.onChange = function () {
            if (tabs.selection && activeTabGetters[tabs.selection.text]) {
                activeTabGetters[tabs.selection.text].activate();
            }
        };

        // Status Footer
        var statusPnl = win.add("panel", undefined, "Status");
        statusPnl.orientation = "column";
        statusPnl.alignChildren = ["fill", "top"];
        statusPnl.margins = [8, 10, 8, 7];
        var statusTxt = statusPnl.add("statictext", undefined, "Ready - Select layer(s) in Timeline and choose a preset.", { multiline: true });
        statusTxt.preferredSize = [340, 28];

        win.layout.layout(true);
        win.onResizing = win.onResize = function () {
            this.layout.resize();
            repaintAllCanvases();
        };

        win.onClose = function () {
            stopPreviewTimer();
            var r = getGlobalRegistry();
            if (r && r[instanceId]) {
                delete r[instanceId];
            }
            return true;
        };

        if (win instanceof Window) {
            win.center();
            win.show();
        }

        // Initial preview paint + continuous 4-cycle demo
        startPreviewPlayback(4);

        // Silent startup update check (at most once per 24h, only when permission is granted)
        try {
            if (autoUpdChk.value && hasNetworkPermission()) {
                var lastMs = parseNum(getSetting("lastUpdateCheckMs", "0"), 0);
                var nowMs = (new Date()).getTime();
                if ((nowMs - lastMs) >= CHECK_INTERVAL_MS) {
                    var silentRes = checkForUpdate(true);
                    if (silentRes.ok) {
                        handleUpdateCheckResult(silentRes, true);
                    }
                }
            }
        } catch (eAuto) {}

        return win;
    }

    buildUI(thisObj);
})(this);
