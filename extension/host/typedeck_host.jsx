/*
 * typedeck_host.jsx (v1.2.0)
 * by khallure studios
 * Headless After Effects ExtendScript Engine for TypeDeck CEP 12 Extension
 * Repository: https://github.com/khallure/TypeDeck-AE
 *
 * Architecture & Compatibility:
 *  - Strict ES3 ExtendScript exposed via $.global.__TD_HOST
 *  - Expressions run identically in AE JavaScript & Legacy ExtendScript engines
 *  - Stackable 3-slot non-destructive system: [TD-IN], [TD-LOOP], [TD-OUT]
 *  - Calibrated 10-curve Cubic-Bezier & Spring easing engine with Tension control
 *  - Supports Auto-Reset ALL on Apply + full [TD-MATTE] & perCharacter3D cleanup
 */

(function () {
    var SCRIPT_NAME = "TypeDeck";
    var SCRIPT_VERSION = "1.2.0";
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

    // -------------------------------------------------------------------------
    // ES3 String, Math & JSON Serializer Utilities
    // -------------------------------------------------------------------------

    function trimStr(str) {
        return String(str).replace(/^\s+|\s+$/g, "");
    }

    function clampNum(v, lo, hi) {
        if (v < lo) { return lo; }
        if (v > hi) { return hi; }
        return v;
    }

    function round2(n) {
        return Math.round(n * 100) / 100;
    }

    function escJsonStr(s) {
        var str = String(s);
        var out = "";
        var i, ch;
        for (i = 0; i < str.length; i++) {
            ch = str.charAt(i);
            if (ch === "\\") { out += "\\\\"; }
            else if (ch === "\"") { out += "\\\""; }
            else if (ch === "\n") { out += "\\n"; }
            else if (ch === "\r") { out += "\\r"; }
            else if (ch === "\t") { out += "\\t"; }
            else { out += ch; }
        }
        return "\"" + out + "\"";
    }

    function toJson(val) {
        if (val === null || typeof val === "undefined") {
            return "null";
        }
        var t = typeof val;
        if (t === "boolean") {
            return val ? "true" : "false";
        }
        if (t === "number") {
            return (isNaN(val) || !isFinite(val)) ? "0" : String(val);
        }
        if (t === "string") {
            return escJsonStr(val);
        }
        if (val instanceof Array) {
            var arrParts = [];
            var ai;
            for (ai = 0; ai < val.length; ai++) {
                arrParts.push(toJson(val[ai]));
            }
            return "[" + arrParts.join(",") + "]";
        }
        var objParts = [];
        var key;
        for (key in val) {
            if (val.hasOwnProperty(key)) {
                objParts.push(escJsonStr(key) + ":" + toJson(val[key]));
            }
        }
        return "{" + objParts.join(",") + "}";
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
        } catch (err) {}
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
        } catch (err) {}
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
    // Auto Matte Engine (with slot tag tracking)
    // -------------------------------------------------------------------------

    function findAttachedMatteLayer(comp, targetLayer) {
        if (!comp) {
            return null;
        }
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

    function updateMatteSlotTag(matte, slotKey, isAdding) {
        if (!matte || !slotKey) {
            return [];
        }
        var prefix = "TD_MATTE_SLOTS:";
        var cur = String(matte.comment || "");
        var list = [];
        if (cur.indexOf(prefix) === 0) {
            var raw = cur.substring(prefix.length).split(",");
            var i;
            for (i = 0; i < raw.length; i++) {
                var tok = trimStr(raw[i]);
                if (tok && tok !== slotKey) {
                    list.push(tok);
                }
            }
        }
        if (isAdding) {
            list.push(slotKey);
        }
        try {
            matte.comment = prefix + list.join(",");
        } catch (eC) {}
        return list;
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

    function addAutoMatte(comp, targetLayer, slotTag) {
        var existing = findAttachedMatteLayer(comp, targetLayer);
        if (existing !== null) {
            if (slotTag) {
                updateMatteSlotTag(existing, slotTag, true);
            }
            return existing;
        }

        var matte = comp.layers.addShape();
        var rawName = MATTE_PREFIX + targetLayer.name;
        matte.name = (rawName.length > 48) ? rawName.substring(0, 48) : rawName;
        matte.moveBefore(targetLayer);
        matte.inPoint = targetLayer.inPoint;
        matte.outPoint = targetLayer.outPoint;
        if (slotTag) {
            try {
                matte.comment = "TD_MATTE_SLOTS:" + slotTag;
            } catch (eTag) {}
        }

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
    // Slot Cleaning, 3D / Matte Cleanup & Non-Text Stackable Fallback
    // -------------------------------------------------------------------------

    function hasRemainingTD3DAnimator(layer) {
        if (!(layer instanceof TextLayer)) {
            return false;
        }
        try {
            var textProps = layer.property("ADBE Text Properties");
            var animators = (textProps !== null) ? textProps.property("ADBE Text Animators") : null;
            if (animators !== null) {
                var i;
                for (i = 1; i <= animators.numProperties; i++) {
                    var anim = animators.property(i);
                    if (anim && anim.name && anim.name.indexOf("[TD-") === 0) {
                        var ap = anim.property("ADBE Text Animator Properties");
                        if (ap !== null && ap.property("ADBE Text Rotation X") !== null) {
                            return true;
                        }
                    }
                }
            }
        } catch (err) {}
        return false;
    }

    function cleanSlot(comp, layer, slotKey) {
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
            if (slotKey === "ALL" || !hasRemainingTD3DAnimator(layer)) {
                try {
                    layer.perCharacter3D = false;
                } catch (e3dReset) {}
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

        if (comp) {
            if (slotKey === "ALL") {
                removeAutoMatte(comp, layer);
            } else if (slotKey === "IN" || slotKey === "OUT") {
                var matte = findAttachedMatteLayer(comp, layer);
                if (matte !== null) {
                    var cStr = String(matte.comment || "");
                    if (cStr.indexOf("TD_MATTE_SLOTS:") === 0) {
                        var rem = updateMatteSlotTag(matte, slotKey, false);
                        if (rem.length === 0) {
                            removeAutoMatte(comp, layer);
                        }
                    } else {
                        var hasAnyInOut = (effects !== null) && (effects.property("TD IN - Duration (s)") !== null || effects.property("TD OUT - Duration (s)") !== null);
                        if (!hasAnyInOut) {
                            removeAutoMatte(comp, layer);
                        }
                    }
                }
            }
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

    function applyInOutPreset(comp, layer, preset, slotKey, opts, skipClean) {
        if (!skipClean) {
            cleanSlot(comp, layer, slotKey);
        }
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
            if (preset.autoMatte) {
                addAutoMatte(comp, layer, slotKey);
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
            addAutoMatte(comp, layer, slotKey);
        }

        return true;
    }

    function applyLoopPreset(comp, layer, preset, opts, skipClean) {
        if (!skipClean) {
            cleanSlot(comp, layer, "LOOP");
        }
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
    // Motion Utilities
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
    // Public CEP RPC Bridge API ($.global.__TD_HOST)
    // -------------------------------------------------------------------------

    function requireCompAndSelection(needMsg) {
        var comp = app.project ? app.project.activeItem : null;
        if (!comp || !(comp instanceof CompItem)) {
            return {
                comp: null,
                error: "Open a Composition before " + needMsg + "."
            };
        }
        if (!comp.selectedLayers || comp.selectedLayers.length === 0) {
            return {
                comp: null,
                error: "Select at least 1 layer in the Timeline first."
            };
        }
        return {
            comp: comp,
            error: ""
        };
    }

    function snapshotSelection(comp) {
        var arr = [];
        var i;
        for (i = 0; i < comp.selectedLayers.length; i++) {
            arr.push(comp.selectedLayers[i]);
        }
        return arr;
    }

    function apiPing() {
        return toJson({
            ok: true,
            name: SCRIPT_NAME,
            version: SCRIPT_VERSION
        });
    }

    function apiApplyPreset(cfg) {
        try {
            var ctx = requireCompAndSelection("applying a preset");
            if (ctx.error) {
                return toJson({ ok: false, message: ctx.error });
            }
            var comp = ctx.comp;
            var c = cfg || {};
            var preset = findPresetById(Number(c.presetId));
            if (!preset) {
                return toJson({ ok: false, message: "Unknown preset ID: " + String(c.presetId) });
            }
            var mode = c.mode ? String(c.mode) : "IN";
            var autoReset = (typeof c.autoResetAll === "boolean") ? c.autoResetAll : true;

            var opts = {
                unitIdx: (typeof c.unitIdx === "number") ? c.unitIdx : 0,
                dir: (typeof c.dir === "number") ? c.dir : 1,
                ease: (typeof c.ease === "number") ? c.ease : 1,
                tension: (typeof c.tension === "number") ? c.tension : 100,
                dur: Math.max(0.05, (typeof c.dur === "number") ? c.dur : 0.8),
                stagger: clampNum((typeof c.stagger === "number") ? c.stagger : 48, 0, 95),
                power: Math.max(0, (typeof c.power === "number") ? c.power : 100)
            };

            var sel = snapshotSelection(comp);
            var textCnt = 0;
            var fbCnt = 0;
            var k;

            app.beginUndoGroup(SCRIPT_NAME + ": Apply " + preset.name);
            try {
                for (k = 0; k < sel.length; k++) {
                    var lyr = sel[k];
                    if (lyr.name && lyr.name.indexOf(MATTE_PREFIX) === 0) {
                        continue;
                    }
                    var isTxt = (lyr instanceof TextLayer);

                    if (autoReset) {
                        cleanSlot(comp, lyr, "ALL");
                    }

                    if (preset.slot === "LOOP") {
                        var loopOpts = {
                            sync: (typeof c.sync === "boolean") ? c.sync : true,
                            cycles: (typeof c.cycles === "number") ? Math.max(1, Math.round(c.cycles)) : (preset.cycles ? preset.cycles : 1),
                            power: opts.power,
                            unitIdx: opts.unitIdx,
                            dir: opts.dir,
                            spread: (typeof c.spread === "number") ? Math.max(0, c.spread) : (preset.spread ? preset.spread : 0.50)
                        };
                        applyLoopPreset(comp, lyr, preset, loopOpts, autoReset);
                    } else if (mode === "IN" || mode === "OUT") {
                        applyInOutPreset(comp, lyr, preset, mode, opts, autoReset);
                    } else {
                        applyInOutPreset(comp, lyr, preset, "IN", opts, autoReset);
                        applyInOutPreset(comp, lyr, preset, "OUT", opts, true);
                    }

                    if (isTxt) {
                        textCnt++;
                    } else {
                        fbCnt++;
                    }
                }
            } finally {
                app.endUndoGroup();
            }

            if (textCnt + fbCnt === 0) {
                return toJson({ ok: false, message: "Select at least 1 non-matte layer in the Timeline." });
            }

            var targetTag = (preset.slot === "LOOP") ? "LOOP" : mode;
            var layerInfo = (textCnt > 0 && fbCnt > 0)
                ? (textCnt + " Text + " + fbCnt + " Non-Text")
                : ((textCnt > 0) ? (textCnt + " Text layer(s)") : (fbCnt + " Non-Text layer(s)"));
            var resetNote = autoReset ? " (Auto-Reset)" : " (Stacked)";

            return toJson({
                ok: true,
                textCount: textCnt,
                nonTextCount: fbCnt,
                slot: targetTag,
                message: "Applied [" + targetTag + "]: " + preset.name + " -> " + layerInfo + resetNote + "."
            });
        } catch (err) {
            return toJson({ ok: false, message: "Error applying preset: " + err.toString() });
        }
    }

    function apiApplyLoop(cfg) {
        try {
            var ctx = requireCompAndSelection("applying LOOP");
            if (ctx.error) {
                return toJson({ ok: false, message: ctx.error });
            }
            var comp = ctx.comp;
            var c = cfg || {};
            var preset = findPresetById(Number(c.presetId));
            if (!preset || preset.slot !== "LOOP") {
                return toJson({ ok: false, message: "Invalid LOOP preset ID: " + String(c.presetId) });
            }
            var autoReset = (typeof c.autoResetAll === "boolean") ? c.autoResetAll : true;
            var loopOpts = {
                sync: (typeof c.sync === "boolean") ? c.sync : true,
                cycles: Math.max(1, Math.round((typeof c.cycles === "number") ? c.cycles : (preset.cycles || 4))),
                power: Math.max(0, (typeof c.power === "number") ? c.power : 100),
                unitIdx: (typeof c.unitIdx === "number") ? c.unitIdx : 0,
                dir: clampNum(Math.round((typeof c.dir === "number") ? c.dir : 1), 1, DIR_OPTIONS.length),
                spread: Math.max(0, (typeof c.spread === "number") ? c.spread : (preset.spread || 0.45))
            };

            var sel = snapshotSelection(comp);
            var textCnt = 0;
            var fbCnt = 0;
            var k;

            app.beginUndoGroup(SCRIPT_NAME + ": Apply LOOP " + preset.name);
            try {
                for (k = 0; k < sel.length; k++) {
                    var lyr = sel[k];
                    if (lyr.name && lyr.name.indexOf(MATTE_PREFIX) === 0) {
                        continue;
                    }
                    if (autoReset) {
                        cleanSlot(comp, lyr, "ALL");
                    }
                    if (applyLoopPreset(comp, lyr, preset, loopOpts, autoReset)) {
                        textCnt++;
                    } else {
                        fbCnt++;
                    }
                }
            } finally {
                app.endUndoGroup();
            }

            if (textCnt + fbCnt === 0) {
                return toJson({ ok: false, message: "Select at least 1 non-matte layer in the Timeline." });
            }

            var compDur = (comp.duration && comp.duration > 0) ? comp.duration : 10;
            var syncNote = loopOpts.sync
                ? ("Sync " + round2(compDur) + "s (" + loopOpts.cycles + "x)")
                : ("Manual (" + loopOpts.cycles + "x)");
            return toJson({
                ok: true,
                textCount: textCnt,
                nonTextCount: fbCnt,
                message: "Applied [LOOP]: " + preset.name + " -> " + (textCnt + fbCnt) + " layer(s). " + syncNote
            });
        } catch (err) {
            return toJson({ ok: false, message: "Error applying LOOP: " + err.toString() });
        }
    }

    function apiReadLayer(tabGroup) {
        try {
            var ctx = requireCompAndSelection("reading layer controls");
            if (ctx.error) {
                return toJson({ ok: false, message: ctx.error });
            }
            var lyr = ctx.comp.selectedLayers[0];
            if (tabGroup === "LOOP") {
                var loopData = readSlotControls(lyr, "LOOP");
                if (!loopData) {
                    return toJson({ ok: false, message: "No TypeDeck LOOP controls found on \"" + lyr.name + "\"." });
                }
                return toJson({
                    ok: true,
                    slot: "LOOP",
                    layerName: lyr.name,
                    data: loopData,
                    message: "Loaded [LOOP] controls from \"" + lyr.name + "\"."
                });
            }

            var data = readSlotControls(lyr, "IN");
            var readFrom = "IN";
            if (!data) {
                data = readSlotControls(lyr, "OUT");
                readFrom = "OUT";
            }
            if (!data) {
                return toJson({ ok: false, message: "No TypeDeck IN/OUT controls found on \"" + lyr.name + "\"." });
            }
            return toJson({
                ok: true,
                slot: readFrom,
                layerName: lyr.name,
                data: data,
                message: "Loaded [" + readFrom + "] controls from \"" + lyr.name + "\"."
            });
        } catch (err) {
            return toJson({ ok: false, message: "Error reading layer: " + err.toString() });
        }
    }

    function apiUpdateSelected(cfg) {
        try {
            var ctx = requireCompAndSelection("updating layer controls");
            if (ctx.error) {
                return toJson({ ok: false, message: ctx.error });
            }
            var comp = ctx.comp;
            var c = cfg || {};
            var sel = snapshotSelection(comp);
            var updCnt = 0;
            var k;

            if (c.tabGroup === "LOOP") {
                var lOpts = {
                    sync: (typeof c.sync === "boolean") ? c.sync : true,
                    cycles: Math.max(1, Math.round((typeof c.cycles === "number") ? c.cycles : 4)),
                    power: Math.max(0, (typeof c.power === "number") ? c.power : 100),
                    dir: clampNum(Math.round((typeof c.dir === "number") ? c.dir : 1), 1, DIR_OPTIONS.length),
                    spread: Math.max(0, (typeof c.spread === "number") ? c.spread : 0.45)
                };
                app.beginUndoGroup(SCRIPT_NAME + ": Update LOOP Controls");
                try {
                    for (k = 0; k < sel.length; k++) {
                        if (updateSlotControlsOnLayer(sel[k], "LOOP", lOpts)) {
                            updCnt++;
                        }
                    }
                } finally {
                    app.endUndoGroup();
                }
                return toJson({
                    ok: updCnt > 0,
                    updatedCount: updCnt,
                    message: (updCnt > 0)
                        ? ("Updated live [LOOP] controls on " + updCnt + " layer(s).")
                        : "No TypeDeck LOOP controls found on selected layer(s)."
                });
            }

            var opts = {
                dur: Math.max(0.05, (typeof c.dur === "number") ? c.dur : 0.8),
                ease: clampNum(Math.round((typeof c.ease === "number") ? c.ease : 1), 1, EASE_OPTIONS.length),
                tension: clampNum(Math.round((typeof c.tension === "number") ? c.tension : 100), 25, 150),
                stagger: clampNum((typeof c.stagger === "number") ? c.stagger : 48, 0, 95),
                dir: clampNum(Math.round((typeof c.dir === "number") ? c.dir : 1), 1, DIR_OPTIONS.length),
                power: Math.max(0, (typeof c.power === "number") ? c.power : 100)
            };

            app.beginUndoGroup(SCRIPT_NAME + ": Update Selected Layer Controls");
            try {
                for (k = 0; k < sel.length; k++) {
                    var didIn = updateSlotControlsOnLayer(sel[k], "IN", opts);
                    var didOut = updateSlotControlsOnLayer(sel[k], "OUT", opts);
                    if (didIn || didOut) {
                        updCnt++;
                    }
                }
            } finally {
                app.endUndoGroup();
            }

            return toJson({
                ok: updCnt > 0,
                updatedCount: updCnt,
                message: (updCnt > 0)
                    ? ("Updated live controls on " + updCnt + " layer(s).")
                    : "No TypeDeck IN/OUT controls found on selected layer(s)."
            });
        } catch (err) {
            return toJson({ ok: false, message: "Error updating controls: " + err.toString() });
        }
    }

    function apiResetSlot(slotKey) {
        try {
            var ctx = requireCompAndSelection("resetting animation");
            if (ctx.error) {
                return toJson({ ok: false, message: ctx.error });
            }
            var comp = ctx.comp;
            var sel = snapshotSelection(comp);
            var key = (slotKey === "IN" || slotKey === "LOOP" || slotKey === "OUT" || slotKey === "ALL") ? slotKey : "ALL";
            var i;

            app.beginUndoGroup(SCRIPT_NAME + ": Reset " + key);
            try {
                for (i = 0; i < sel.length; i++) {
                    if (sel[i].name && sel[i].name.indexOf(MATTE_PREFIX) === 0) {
                        continue;
                    }
                    cleanSlot(comp, sel[i], key);
                }
            } finally {
                app.endUndoGroup();
            }

            return toJson({
                ok: true,
                slot: key,
                count: sel.length,
                message: "Reset [" + key + "] complete on " + sel.length + " layer(s)."
            });
        } catch (err) {
            return toJson({ ok: false, message: "Error resetting slot: " + err.toString() });
        }
    }

    function apiRunTool(toolName) {
        try {
            var ctx = requireCompAndSelection("running a tool");
            if (ctx.error) {
                return toJson({ ok: false, message: ctx.error });
            }
            var comp = ctx.comp;
            var sel = snapshotSelection(comp);
            var i;

            if (toolName === "centerAnchor") {
                app.beginUndoGroup(SCRIPT_NAME + ": Center Anchor Point");
                var cntC = 0;
                try {
                    for (i = 0; i < sel.length; i++) {
                        if (centerLayerAnchor(comp, sel[i])) {
                            cntC++;
                        }
                    }
                } finally {
                    app.endUndoGroup();
                }
                return toJson({ ok: cntC > 0, message: "Centered anchor point on " + cntC + " layer(s)." });

            } else if (toolName === "motionBlur") {
                app.beginUndoGroup(SCRIPT_NAME + ": Toggle Motion Blur");
                comp.motionBlur = true;
                var onCnt = 0;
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
                return toJson({ ok: true, message: "Comp Motion Blur ON. Enabled on " + onCnt + "/" + sel.length + " selected layer(s)." });

            } else if (toolName === "splitLines") {
                app.beginUndoGroup(SCRIPT_NAME + ": Split Text to Lines");
                var totalL = 0;
                try {
                    for (i = 0; i < sel.length; i++) {
                        totalL += splitTextToLines(comp, sel[i]);
                    }
                } finally {
                    app.endUndoGroup();
                }
                return toJson({
                    ok: totalL > 0,
                    message: (totalL > 0)
                        ? ("Split Lines complete: created " + totalL + " layer(s).")
                        : "No multi-line text selected to split."
                });

            } else if (toolName === "splitWords") {
                app.beginUndoGroup(SCRIPT_NAME + ": Split Text to Words");
                var totalW = 0;
                try {
                    for (i = 0; i < sel.length; i++) {
                        totalW += splitTextToWords(comp, sel[i]);
                    }
                } finally {
                    app.endUndoGroup();
                }
                return toJson({
                    ok: totalW > 0,
                    message: (totalW > 0)
                        ? ("Split Words complete: created " + totalW + " layer(s).")
                        : "No multi-word text selected to split."
                });

            } else if (toolName === "toggleMatte") {
                app.beginUndoGroup(SCRIPT_NAME + ": Toggle Auto Matte");
                var added = 0;
                var removed = 0;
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
                            addAutoMatte(comp, lyr, "");
                            added++;
                        }
                    }
                } finally {
                    app.endUndoGroup();
                }
                return toJson({ ok: true, message: "Auto Matte: +" + added + " added, -" + removed + " removed." });

            } else if (toolName === "addMarkers") {
                app.beginUndoGroup(SCRIPT_NAME + ": Add IN/OUT Markers");
                var cntM = 0;
                try {
                    for (i = 0; i < sel.length; i++) {
                        if (addInOutMarkers(sel[i])) {
                            cntM++;
                        }
                    }
                } finally {
                    app.endUndoGroup();
                }
                return toJson({ ok: cntM > 0, message: "Added IN & OUT markers to " + cntM + " layer(s). Drag or split-drag duration to re-time." });
            }

            return toJson({ ok: false, message: "Unknown tool: " + String(toolName) });
        } catch (err) {
            return toJson({ ok: false, message: "Tool error: " + err.toString() });
        }
    }

    var hostRoot = (typeof $ !== "undefined" && $.global) ? $.global : this;
    hostRoot.__TD_HOST = {
        version: SCRIPT_VERSION,
        ping: apiPing,
        applyPreset: apiApplyPreset,
        applyLoop: apiApplyLoop,
        readLayer: apiReadLayer,
        updateSelected: apiUpdateSelected,
        resetSlot: apiResetSlot,
        runTool: apiRunTool
    };
})();
